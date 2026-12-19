// KVITTOT (lobbyrapporten p3, 12-19): Apples signerade köp (StoreKit 2 jwsRepresentation) kontrolleras här, utan nyckel
// och utan anrop till Apple. JWS:en bär certifikatkedjan i huvudet (x5c: [löv, mellanled, rot]):
//   • roten ska vara Apple Root CA - G3 (sha256 av DER-filen, hämtad från apple.com/certificateauthority 12-19),
//   • mellanledet ska vara signerat av roten och lövet av mellanledet (ECDSA, P-256/P-384, SHA-256/384),
//   • lövet ska ha Apples märke för App Store-kvitton (1.2.840.113635.100.6.11.1) och mellanledet 1.2.840.113635.100.6.2.1,
//   • JWS-signaturen (ES256) ska stämma med lövets nyckel.
// Sedan läses köpet: bundleId, productId, transactionId, originalTransactionId, environment, revocationDate.
export const APPLE_ROT_G3 = '63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179';

const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

// ---------- DER: precis så mycket som behövs för ett X.509-certifikat ----------
function tlv(b, o) {
  const tag = b[o];
  let len = b[o + 1], p = o + 2;
  if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + b[p + i]; p += n; }
  return { tag, start: o, inner: p, end: p + len };
}
const barn = (b, t) => { const ut = []; for (let o = t.inner; o < t.end;) { const c = tlv(b, o); ut.push(c); o = c.end; } return ut; };
const OID = {
  ecSha256: '2a8648ce3d040302', ecSha384: '2a8648ce3d040303',
  p256: '2a8648ce3d030107', p384: '2b81040022',
  lov: '2a864886f76364060b01', mellan: '2a864886f76364060201',
};
function cert(der) {
  const c = tlv(der, 0), [tbs, alg, sig] = barn(der, c);
  const f = barn(der, tbs), i = f[0].tag === 0xa0 ? 1 : 0;   // (version [0] finns i v3)
  const spki = f[i + 5];
  const algOid = hex(der.slice(barn(der, alg)[0].inner, barn(der, alg)[0].end));
  const kurvOid = hex(der.slice(barn(der, barn(der, spki)[0])[1].inner, barn(der, barn(der, spki)[0])[1].end));
  return { tbs: der.slice(tbs.start, tbs.end), spki: der.slice(spki.start, spki.end), algOid, kurvOid, sig: der.slice(sig.inner + 1, sig.end), hex: hex(der) };
}
// DER-signaturen SEQ { INTEGER r, INTEGER s } → r‖s med kurvans längd
function rs(sig, n) {
  const s = tlv(sig, 0), [r, t] = barn(sig, s);
  const fyll = (x) => { let v = sig.slice(x.inner, x.end); while (v.length > n && v[0] === 0) v = v.slice(1); const u = new Uint8Array(n); u.set(v, n - v.length); return u; };
  const ut = new Uint8Array(2 * n); ut.set(fyll(r), 0); ut.set(fyll(t), n); return ut;
}
const kurva = (oid) => (oid === OID.p384 ? ['P-384', 48] : oid === OID.p256 ? ['P-256', 32] : null);
async function nyckel(c) {
  const k = kurva(c.kurvOid);
  if (!k) throw new Error('okänd kurva');
  return { key: await crypto.subtle.importKey('spki', c.spki, { name: 'ECDSA', namedCurve: k[0] }, false, ['verify']), n: k[1] };
}
async function signeradAv(barnCert, foralder) {
  const hash = barnCert.algOid === OID.ecSha384 ? 'SHA-384' : barnCert.algOid === OID.ecSha256 ? 'SHA-256' : null;
  if (!hash) return false;
  const { key, n } = await nyckel(foralder);
  return crypto.subtle.verify({ name: 'ECDSA', hash }, key, rs(barnCert.sig, n), barnCert.tbs);
}

// → { ok, fel?, kop? }   (rot = fingeravtrycket som godtas – bara testerna byter det)
export async function kontrollera(jws, { rot = APPLE_ROT_G3, markOid = true } = {}) {
  try {
    const [h, p, s] = String(jws || '').split('.');
    if (!h || !p || !s) return { ok: false, fel: 'inte en JWS' };
    const huvud = JSON.parse(new TextDecoder().decode(b64(h)));
    if (huvud.alg !== 'ES256' || !Array.isArray(huvud.x5c) || huvud.x5c.length < 3) return { ok: false, fel: 'fel huvud' };
    const [lov, mellan, rotc] = huvud.x5c.slice(0, 3).map((x) => cert(b64(x)));
    if (hex(await crypto.subtle.digest('SHA-256', b64(huvud.x5c[2]))) !== rot) return { ok: false, fel: 'okänd rot' };
    if (markOid && (!lov.hex.includes(OID.lov) || !mellan.hex.includes(OID.mellan))) return { ok: false, fel: 'saknar Apples märken' };
    if (!(await signeradAv(mellan, rotc))) return { ok: false, fel: 'mellanledet stämmer inte' };
    if (!(await signeradAv(lov, mellan))) return { ok: false, fel: 'lövet stämmer inte' };
    const { key } = await nyckel(lov);
    const sigRaw = b64(s);
    if (sigRaw.length !== 64) return { ok: false, fel: 'fel signaturlängd' };
    if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sigRaw, new TextEncoder().encode(`${h}.${p}`)))) return { ok: false, fel: 'signaturen stämmer inte' };
    const kop = JSON.parse(new TextDecoder().decode(b64(p)));
    return { ok: true, kop };
  } catch (e) { return { ok: false, fel: 'trasig: ' + String(e?.message || e).slice(0, 80) }; }
}
