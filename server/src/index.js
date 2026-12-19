// IMPERIUM – vänservern (imperium.8bitcat.io). Carl 12-10: «sätt upp en server» för «kompis väntar».
// Spelet har ingen egen spelserver: rummen går över PeerJS. Den här lilla servern håller bara reda på vilka som är
// vänner och telefonernas pushkoder, och skickar en notis när en vän öppnar ett rum: «⚔️ CARL VÄNTAR PÅ DIG – RUM ABCD».
// Ett tryck på notisen öppnar appen och går in i rummet (app/www-app/vanner.js).
//
// Varje telefon har ett vän-id (vid, 16 hex) och en hemlig nyckel (32 hex) som aldrig lämnar telefonen utom hit.
// Servern sparar bara nyckelns sha256. Vänner blir man genom inbjudningslänken (rum/?k=KOD&v=VID): den som öppnar den
// blir vän med den som bjöd in, åt båda hållen.
//
//   GET  /                                       { ok, spelare, vanskap }
//   POST /registrera  {vid, hemlig, namn, token?, lang}   skapar spelaren första gången, sedan namn/pushkod/språk
//   POST /avregistrera {vid, hemlig}                      tar bort pushkoden (notiserna av)
//   POST /bli-vanner  {vid, hemlig, med}                  vän med spelaren `med` åt båda hållen → { ok, namn }
//                     {vid, hemlig, kod}                  (12-15, app 1.6.2) samma sak med kompisens VÄNKOD i stället
//   POST /vankod      {vid, hemlig, namn?, lang?}         (12-15) min vänkod (6 tecken, skapas första gången, och
//                                                         spelaren skapas om den inte finns) → { ok, kod }
//     Vänkoden finns för att inbjudan sedan app 1.6.1 är App Store-länken (inte rum/?k=…&v=<vid>): koden står i
//     delningstexten och skrivs in under 🤝 VÄNNER. Gamla appar och länkar (med) fungerar precis som förut.
//   POST /vanner      {vid, hemlig}                       → { ok, vanner: [{ vid, namn, push }] }
//   POST /ta-bort     {vid, hemlig, med}                  vänskapen tas bort åt båda hållen
//   POST /vantar      {vid, hemlig, namn, kod}            rummet är öppet → notis till alla vänner med pushkod
//                                                         (högst en gång per 10 min per rum och en var
//                                                         5:e min per spelare) → { ok, skickade }
//   POST /admin/nyhet {id, texter: {sv: [titel, text], en, …}, torr?}  (x-admin) en nyhet som push till alla med
//                     pushkod, på deras språk (torr = bara räkna). Skickas med server/nyhet.mjs <nyhets-id> [--skicka]
//   POST /admin/radera {vid}  (huvudet x-admin = hemligheten ADMIN) raderar spelaren och vänskaperna direkt – för den
//                     som mejlar och ber om det (integritet.html). Nyckeln: C:\Users\palss\.secrets\imperium-admin.txt
//
// LOBBYN (12-19, lobbyrapporten p2 – app 1.6.3): världarnas lista och räknaren i startmenyn. Rummen går fortfarande
// över PeerJS; servern vet bara att ett rum finns, hur många som är inne och om det är publikt.
//   POST /varld/oppna {vid, hemlig, kod, namn, varld?, publik, max?, ver, lang}  värden öppnar en värld → { ok }
//   POST /varld/puls  {vid, hemlig, kod, spelare, ar?, max?}   värden en gång i minuten (världen syns 3 min efter sista pulsen)
//   POST /varld/stang {vid, hemlig, kod}
//   POST /varldar     {vid?, hemlig?}   publika världar (vänners först, märkta) + räknaren:
//                     → { ok, online, spelar, idag, varldar: [{ kod, varld, vard, spelare, max, ar, ver, lang, van }],
//                         vanner: [{ namn, kod }] }  (vänner som är värd för en egen, icke-publik värld – bara med nyckel)
//   POST /online      {vid, var: 'meny'|'lobby'|'spel'}   räknaren: «● 14 ONLINE». Sparar sha256(vid) i 24 timmar, inget mer.
// Sparar: vid, sha256(hemlig), namnet man skrev i rummet (högst 16 tecken), pushkoden, språket, vänskaperna.
// Spelare som inte hörts av på 180 dagar raderas.
// Hemlighet: APNS_KEY (Apples .p8, teamnyckeln LSUKCX663J). Variabler: TEAM_ID, APNS_KEY_ID, TOPIC, APNS_HOST (test).

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' };
const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });
const ren = (v, n = 16) => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const VID = /^[0-9a-f]{16}$/, HEMLIG = /^[0-9a-f]{32}$/, KOD = /^[A-Z0-9]{4}$/, TOKEN = /^[0-9a-f]{64,200}$/i;
// vänkoden: 6 tecken utan de som förväxlas (0/O, 1/I/L) – 31^6 ≈ 900 miljoner koder
const VK_ALFA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', VANKOD = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;
const nyVankod = () => [...crypto.getRandomValues(new Uint8Array(6))].map((x) => VK_ALFA[x % VK_ALFA.length]).join('');
const tvatta = (k) => String(k || '').toUpperCase().replace(/[\s-]/g, '');   // (mellanslag och bindestreck får skrivas)
const MAX_FORSOK = 30;   // felaktiga vänkoder per spelare och timme
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const MAX_VANNER = 100, VANTA_MS = 10 * 60 * 1000, PAUS_MS = 5 * 60 * 1000, GLOM_MS = 180 * 864e5;
const LEVER_MS = 3 * 60 * 1000, ONLINE_MS = 2 * 60 * 1000;   // lobbyn: en värld syns 3 min efter sista pulsen

// notisens text på telefonens språk (engelska för övriga)
const TEXT = {
  sv: (n, k) => [`⚔️ ${n} VÄNTAR PÅ DIG`, `RUM ${k} ÄR ÖPPET – TRYCK FÖR ATT GÅ IN`],
  en: (n, k) => [`⚔️ ${n} IS WAITING FOR YOU`, `ROOM ${k} IS OPEN – TAP TO JOIN`],
  da: (n, k) => [`⚔️ ${n} VENTER PÅ DIG`, `RUM ${k} ER ÅBENT – TRYK FOR AT GÅ IND`],
  nb: (n, k) => [`⚔️ ${n} VENTER PÅ DEG`, `ROM ${k} ER ÅPENT – TRYKK FOR Å BLI MED`],
  de: (n, k) => [`⚔️ ${n} WARTET AUF DICH`, `RAUM ${k} IST OFFEN – TIPPEN ZUM BEITRETEN`],
  fr: (n, k) => [`⚔️ ${n} T'ATTEND`, `LA SALLE ${k} EST OUVERTE – TOUCHE POUR REJOINDRE`],
  es: (n, k) => [`⚔️ ${n} TE ESPERA`, `LA SALA ${k} ESTÁ ABIERTA – TOCA PARA ENTRAR`],
  it: (n, k) => [`⚔️ ${n} TI ASPETTA`, `LA STANZA ${k} È APERTA – TOCCA PER ENTRARE`],
  pt: (n, k) => [`⚔️ ${n} ESTÁ ESPERANDO VOCÊ`, `A SALA ${k} ESTÁ ABERTA – TOQUE PARA ENTRAR`],
  nl: (n, k) => [`⚔️ ${n} WACHT OP JE`, `KAMER ${k} IS OPEN – TIK OM MEE TE DOEN`],
  pl: (n, k) => [`⚔️ ${n} CZEKA NA CIEBIE`, `POKÓJ ${k} JEST OTWARTY – DOTKNIJ, ABY DOŁĄCZYĆ`],
  tr: (n, k) => [`⚔️ ${n} SENİ BEKLİYOR`, `${k} ODASI AÇIK – KATILMAK İÇİN DOKUN`],
  id: (n, k) => [`⚔️ ${n} MENUNGGUMU`, `RUANG ${k} TERBUKA – KETUK UNTUK BERGABUNG`],
  vi: (n, k) => [`⚔️ ${n} ĐANG CHỜ BẠN`, `PHÒNG ${k} ĐANG MỞ – CHẠM ĐỂ VÀO`],
  ar: (n, k) => [`⚔️ ${n} ينتظرك`, `الغرفة ${k} مفتوحة – اضغط للانضمام`],
};
const text = (lang, namn, kod) => (TEXT[String(lang || '').slice(0, 2).toLowerCase()] || TEXT.en)(namn, kod);

// ---------- APNs (som Earn Your Time) ----------
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let jwt = null, jwtT = 0;
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
async function skickaPush(env, token, title, body, data) {
  if (!env.APNS_KEY || !token) return { status: 0 };
  const host = env.APNS_HOST || 'https://api.push.apple.com';
  const r = await fetch(`${host}/3/device/${token}`, {
    method: 'POST',
    headers: {
      authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '10',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 3600), 'apns-collapse-id': data.kod ? `rum-${data.kod}` : `nyhet-${data.nyhet || 'x'}`, 'content-type': 'application/json',
    },
    body: JSON.stringify({ aps: { alert: { title, body }, sound: 'default' }, ...data }),
  });
  if (r.status === 200) return { status: 200 };
  const f = await r.json().catch(() => ({}));
  return { status: r.status, reason: f.reason || '' };
}

// ---------- Vännerna: en enda SQLite-Durable Object ----------
export class Vanner {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelare (vid TEXT PRIMARY KEY, h TEXT NOT NULL, namn TEXT, token TEXT, lang TEXT, t INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS van (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER, PRIMARY KEY (a, b))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS vantat (vid TEXT NOT NULL, kod TEXT NOT NULL, t INTEGER, PRIMARY KEY (vid, kod))`);
    // 12-15: vänkoden (kolumnen läggs till i den befintliga tabellen; gamla spelare får sin kod första gången de frågar)
    if (!this.rader('PRAGMA table_info(spelare)').some((c) => c.name === 'vk')) this.sql.exec('ALTER TABLE spelare ADD COLUMN vk TEXT');
    this.sql.exec('CREATE UNIQUE INDEX IF NOT EXISTS spelare_vk ON spelare (vk)');
    this.sql.exec(`CREATE TABLE IF NOT EXISTS forsok (vid TEXT NOT NULL, t INTEGER NOT NULL)`);
    // 12-19: lobbyn
    this.sql.exec(`CREATE TABLE IF NOT EXISTS varld (kod TEXT PRIMARY KEY, vid TEXT NOT NULL, vard TEXT, varld TEXT, publik INTEGER,
      spelare INTEGER, max INTEGER, ar INTEGER, ver TEXT, lang TEXT, t0 INTEGER, t INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS online (h TEXT PRIMARY KEY, var TEXT, t INTEGER)`);
  }
  rad(q, ...a) { return this.sql.exec(q, ...a).toArray()[0] || null; }
  rader(q, ...a) { return this.sql.exec(q, ...a).toArray(); }

  // vem är det? (första gången skapas spelaren, sedan måste nyckeln stämma)
  async jag(d, skapa = false) {
    const vid = String(d.vid || ''), hemlig = String(d.hemlig || '');
    if (!VID.test(vid) || !HEMLIG.test(hemlig)) return null;
    const h = await sha(hemlig), p = this.rad('SELECT * FROM spelare WHERE vid = ?', vid);
    if (p) return p.h === h ? p : null;
    if (!skapa) return null;
    this.sql.exec('INSERT INTO spelare (vid, h, namn, token, lang, t) VALUES (?, ?, ?, NULL, ?, ?)', vid, h, ren(d.namn) || null, ren(d.lang, 8) || null, Date.now());
    return this.rad('SELECT * FROM spelare WHERE vid = ?', vid);
  }

  async fetch(req) {
    const url = new URL(req.url), nu = Date.now();
    if (req.method === 'GET') {
      if (Math.random() < 0.05) this.stada(nu);
      return svar({ ok: true, spelare: this.rad('SELECT COUNT(*) AS n FROM spelare').n, vanskap: this.rad('SELECT COUNT(*) AS n FROM van').n / 2 });
    }
    const d = await req.json().catch(() => ({}));
    if (url.pathname === '/admin/radera') {
      // (nyckeln kontrolleras av Workern nedan innan anropet når hit)
      const v = String(d.vid || '').toLowerCase();
      const fanns = !!this.rad('SELECT 1 AS j FROM spelare WHERE vid = ?', v);
      this.sql.exec('DELETE FROM van WHERE a = ? OR b = ?', v, v); this.sql.exec('DELETE FROM vantat WHERE vid = ?', v); this.sql.exec('DELETE FROM forsok WHERE vid = ?', v); this.sql.exec('DELETE FROM varld WHERE vid = ?', v); this.sql.exec('DELETE FROM spelare WHERE vid = ?', v);
      return svar({ ok: true, fanns });
    }
    if (url.pathname === '/admin/nyhet') {
      // en nyhet till alla med pushkod, på var och ens språk: {id, texter: {sv: [titel, text], en: […], …}, torr?}
      // (de har sagt ja till «när det kommit nytt i Imperium»; den som stängt av notiserna har ingen pushkod)
      const id = ren(d.id, 32), T = d.texter && typeof d.texter === 'object' ? d.texter : {};
      const till = this.rader('SELECT vid, token, lang FROM spelare WHERE token IS NOT NULL');
      const per = {};
      for (const t of till) per[t.lang || '?'] = (per[t.lang || '?'] || 0) + 1;
      if (!id || !T.en) return svar({ ok: false, fel: 'id och texter.en krävs' }, 400);
      if (d.torr) return svar({ ok: true, torr: true, mottagare: till.length, per });
      const res = await Promise.allSettled(till.map((t) => {
        const [ti, bo] = (T[t.lang] || T.en).map((x) => String(x).slice(0, 400));
        return skickaPush(this.env, t.token, ti, bo, { nyhet: id });
      }));
      let ok = 0;
      res.forEach((r, i) => {
        if (r.status === 'fulfilled' && r.value.status === 200) ok++;
        else if (r.status === 'fulfilled' && (r.value.status === 410 || /BadDeviceToken|Unregistered|DeviceTokenNotForTopic/.test(r.value.reason || ''))) this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', till[i].vid);
      });
      return svar({ ok: true, mottagare: till.length, skickade: ok, per, fel: res.filter((r) => r.status !== 'fulfilled' || r.value.status !== 200).map((r) => r.value?.reason || r.value?.status || 'fel').slice(0, 10) });
    }
    // ---------- lobbyn: räknaren och listan (utan nyckel går det också, då utan vänner) ----------
    if (url.pathname === '/online') {
      const v = String(d.vid || '');
      if (!VID.test(v)) return svar({ ok: false, fel: 'fel vän-id' }, 400);
      const var_ = ['meny', 'lobby', 'spel'].includes(d.var) ? d.var : 'meny';
      this.sql.exec('INSERT OR REPLACE INTO online (h, var, t) VALUES (?, ?, ?)', await sha('o:' + v), var_, nu);
      if (Math.random() < 0.02) this.stada(nu);
      return svar({ ok: true, ...this.raknare(nu) });
    }
    if (url.pathname === '/varldar') {
      const ja = d.vid ? await this.jag(d) : null;
      const vanSet = new Set(ja ? this.rader('SELECT b FROM van WHERE a = ?', ja.vid).map((x) => x.b) : []);
      const levande = this.rader('SELECT * FROM varld WHERE t > ? ORDER BY t0 DESC LIMIT 200', nu - LEVER_MS);
      const varldar = levande.filter((w) => w.publik).map((w) => ({
        kod: w.kod, varld: w.varld || '', vard: w.vard || '', spelare: w.spelare || 1, max: w.max || 8, ar: w.ar || 0,
        ver: w.ver || '', lang: w.lang || '', van: vanSet.has(w.vid), min: ja && w.vid === ja.vid,
      })).sort((a, b) => (b.van - a.van) || ((b.spelare < b.max) - (a.spelare < a.max)) || (b.spelare - a.spelare)).slice(0, 60);
      // vänner som har en egen (inte publik) värld: bara namnet och koden, och bara till deras vänner
      const vanner = levande.filter((w) => !w.publik && vanSet.has(w.vid)).map((w) => ({ namn: w.vard || '', kod: w.kod }));
      return svar({ ok: true, ...this.raknare(nu), varldar, vanner });
    }

    const jag = await this.jag(d, url.pathname === '/registrera' || url.pathname === '/bli-vanner' || url.pathname === '/vankod' || url.pathname === '/varld/oppna');
    if (!jag) return svar({ ok: false, fel: 'okänd spelare' }, 403);
    const vid = jag.vid;
    this.sql.exec('UPDATE spelare SET t = ? WHERE vid = ?', nu, vid);

    if (url.pathname === '/registrera') {
      const namn = ren(d.namn) || jag.namn, lang = ren(d.lang, 8) || jag.lang;
      const token = d.token === undefined ? jag.token : (TOKEN.test(String(d.token)) ? String(d.token) : null);
      if (token) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ? AND vid != ?', token, vid);   // (en telefon = en spelare)
      this.sql.exec('UPDATE spelare SET namn = ?, token = ?, lang = ? WHERE vid = ?', namn, token, lang, vid);
      return svar({ ok: true, push: !!token });
    }
    if (url.pathname === '/avregistrera') { this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', vid); return svar({ ok: true }); }
    if (url.pathname === '/vankod') {
      if (ren(d.namn) && !jag.namn) this.sql.exec('UPDATE spelare SET namn = ? WHERE vid = ?', ren(d.namn), vid);
      if (ren(d.lang, 8) && !jag.lang) this.sql.exec('UPDATE spelare SET lang = ? WHERE vid = ?', ren(d.lang, 8), vid);
      if (jag.vk) return svar({ ok: true, kod: jag.vk });
      for (let i = 0; i < 20; i++) {
        const k = nyVankod();
        if (this.rad('SELECT 1 AS j FROM spelare WHERE vk = ?', k)) continue;
        this.sql.exec('UPDATE spelare SET vk = ? WHERE vid = ?', k, vid);
        return svar({ ok: true, kod: k });
      }
      return svar({ ok: false, fel: 'ingen ledig kod' }, 503);
    }
    if (url.pathname === '/bli-vanner') {
      let med = String(d.med || '');
      if (d.kod != null && !d.med) {
        // vänkoden (12-15): högst MAX_FORSOK fel per timme, så att ingen kan gissa sig fram till andras koder
        const kod = tvatta(d.kod);
        if ((this.rad('SELECT COUNT(*) AS n FROM forsok WHERE vid = ? AND t > ?', vid, nu - 3600e3)?.n || 0) >= MAX_FORSOK) return svar({ ok: false, fel: 'för många försök' }, 429);
        const hit = VANKOD.test(kod) ? this.rad('SELECT vid FROM spelare WHERE vk = ?', kod) : null;
        if (!hit) { this.sql.exec('INSERT INTO forsok (vid, t) VALUES (?, ?)', vid, nu); return svar({ ok: false, fel: 'okänd kod' }, 404); }
        med = hit.vid;
        if (med === vid) return svar({ ok: false, fel: 'din egen kod' }, 400);
      }
      if (!VID.test(med) || med === vid) return svar({ ok: false, fel: 'fel vän-id' }, 400);
      const v = this.rad('SELECT vid, namn FROM spelare WHERE vid = ?', med);
      if (!v) return svar({ ok: false, fel: 'okänd vän' }, 404);
      const antal = (x) => this.rad('SELECT COUNT(*) AS n FROM van WHERE a = ?', x).n;
      if (!this.rad('SELECT 1 AS j FROM van WHERE a = ? AND b = ?', vid, med) && (antal(vid) >= MAX_VANNER || antal(med) >= MAX_VANNER)) return svar({ ok: false, fel: 'för många vänner' }, 409);
      this.sql.exec('INSERT OR IGNORE INTO van (a, b, t) VALUES (?, ?, ?)', vid, med, nu);
      this.sql.exec('INSERT OR IGNORE INTO van (a, b, t) VALUES (?, ?, ?)', med, vid, nu);
      return svar({ ok: true, namn: v.namn || '' });
    }
    if (url.pathname === '/vanner') {
      const l = this.rader('SELECT s.vid, s.namn, s.token IS NOT NULL AS push FROM van v JOIN spelare s ON s.vid = v.b WHERE v.a = ? ORDER BY v.t', vid);
      return svar({ ok: true, vanner: l.map((x) => ({ vid: x.vid, namn: x.namn || '', push: !!x.push })) });
    }
    if (url.pathname === '/ta-bort') {
      const med = String(d.med || '');
      this.sql.exec('DELETE FROM van WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', vid, med, med, vid);
      return svar({ ok: true });
    }
    if (url.pathname === '/vantar') {
      const kod = String(d.kod || '').toUpperCase(), namn = ren(d.namn) || jag.namn || '?';
      if (!KOD.test(kod)) return svar({ ok: false, fel: 'fel rumskod' }, 400);
      if (ren(d.namn) && ren(d.namn) !== jag.namn) this.sql.exec('UPDATE spelare SET namn = ? WHERE vid = ?', ren(d.namn), vid);
      const sist = this.rad('SELECT t FROM vantat WHERE vid = ? AND kod = ?', vid, kod);
      if (sist && nu - sist.t < VANTA_MS) return svar({ ok: true, skickade: 0, redan: true });
      const senast = this.rad('SELECT MAX(t) AS t FROM vantat WHERE vid = ?', vid);
      if (senast?.t && nu - senast.t < PAUS_MS) return svar({ ok: true, skickade: 0, redan: true });   // (nytt rum direkt efter)
      const till = this.rader('SELECT s.vid, s.token, s.lang FROM van v JOIN spelare s ON s.vid = v.b WHERE v.a = ? AND s.token IS NOT NULL', vid);
      if (!till.length) return svar({ ok: true, skickade: 0 });   // (inga vänner med notiser – spärren rörs inte)
      this.sql.exec('INSERT OR REPLACE INTO vantat (vid, kod, t) VALUES (?, ?, ?)', vid, kod, nu);
      const jobb = Promise.allSettled(till.map((t) => { const [ti, bo] = text(t.lang, namn.toUpperCase(), kod); return skickaPush(this.env, t.token, ti, bo, { kod, fran: namn }); }))
        .then((res) => {
          res.forEach((r, i) => { if (r.status === 'fulfilled' && (r.value.status === 410 || /BadDeviceToken|Unregistered|DeviceTokenNotForTopic/.test(r.value.reason || ''))) this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', till[i].vid); });
          return res.map((r) => (r.status === 'fulfilled' ? r.value : { status: -1 }));
        });
      if (d.vanta) return svar({ ok: true, skickade: till.length, svar: await jobb });   // (testet väntar in svaren)
      this.ctx.waitUntil(jobb);
      return svar({ ok: true, skickade: till.length });
    }
    if (url.pathname.startsWith('/varld/')) {
      const kod = String(d.kod || '').toUpperCase();
      if (!KOD.test(kod)) return svar({ ok: false, fel: 'fel rumskod' }, 400);
      const w = this.rad('SELECT * FROM varld WHERE kod = ?', kod);
      const tal = (x, lo, hi, def) => (Number.isFinite(+x) ? Math.max(lo, Math.min(hi, Math.round(+x))) : def);
      if (url.pathname === '/varld/oppna') {
        if (w && w.vid !== vid && nu - w.t < LEVER_MS) return svar({ ok: false, fel: 'koden används' }, 409);
        if (this.rad('SELECT COUNT(*) AS n FROM varld WHERE vid = ? AND t > ? AND kod != ?', vid, nu - LEVER_MS, kod).n >= 3) return svar({ ok: false, fel: 'för många världar' }, 429);
        const vard = ren(d.namn) || jag.namn || '';
        if (vard && vard !== jag.namn) this.sql.exec('UPDATE spelare SET namn = ? WHERE vid = ?', vard, vid);
        this.sql.exec('INSERT OR REPLACE INTO varld (kod, vid, vard, varld, publik, spelare, max, ar, ver, lang, t0, t) VALUES (?, ?, ?, ?, ?, 1, ?, 0, ?, ?, ?, ?)',
          kod, vid, vard, ren(d.varld, 24) || null, d.publik ? 1 : 0, tal(d.max, 2, 12, 8), ren(d.ver, 16), ren(d.lang, 8) || jag.lang, nu, nu);
        return svar({ ok: true });
      }
      if (!w || w.vid !== vid) return svar({ ok: false, fel: 'okänd värld' }, 404);
      if (url.pathname === '/varld/puls') {
        this.sql.exec('UPDATE varld SET spelare = ?, ar = ?, max = ?, t = ? WHERE kod = ?', tal(d.spelare, 1, 12, w.spelare), tal(d.ar, 0, 9999, w.ar), tal(d.max, 2, 12, w.max), nu, kod);
        return svar({ ok: true });
      }
      if (url.pathname === '/varld/stang') { this.sql.exec('DELETE FROM varld WHERE kod = ?', kod); return svar({ ok: true }); }
    }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  }

  // räknaren: online = hörts av senaste 2 min (meny, lobby eller i en värld), spelar = i en värld, idag = senaste 24 h
  raknare(nu) {
    const n = (q, ...a) => this.rad(q, ...a)?.n || 0;
    const ivarld = n('SELECT COALESCE(SUM(spelare), 0) AS n FROM varld WHERE t > ?', nu - LEVER_MS);
    return {
      online: Math.max(n('SELECT COUNT(*) AS n FROM online WHERE t > ?', nu - ONLINE_MS), ivarld),
      spelar: ivarld,
      antal: n('SELECT COUNT(*) AS n FROM varld WHERE t > ? AND publik = 1', nu - LEVER_MS),
      idag: n('SELECT COUNT(*) AS n FROM online WHERE t > ?', nu - 864e5),
    };
  }

  stada(nu) {
    this.sql.exec('DELETE FROM varld WHERE t < ?', nu - 3600e3);
    this.sql.exec('DELETE FROM online WHERE t < ?', nu - 864e5);
    const gamla = this.rader('SELECT vid FROM spelare WHERE t < ?', nu - GLOM_MS).map((x) => x.vid);
    for (const v of gamla) { this.sql.exec('DELETE FROM van WHERE a = ? OR b = ?', v, v); this.sql.exec('DELETE FROM spelare WHERE vid = ?', v); }
    this.sql.exec('DELETE FROM vantat WHERE t < ?', nu - 864e5);
    this.sql.exec('DELETE FROM forsok WHERE t < ?', nu - 3600e3);
  }
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (req.method !== 'GET' && req.method !== 'POST') return svar({ ok: false }, 405);
    const url = new URL(req.url);
    if (req.method === 'GET' && url.pathname !== '/') return svar({ ok: false, fel: 'okänd adress' }, 404);
    const admin = url.pathname.startsWith('/admin/');
    if (req.method === 'POST' && Number(req.headers.get('content-length') || 0) > (admin ? 32768 : 4096)) return svar({ ok: false, fel: 'för stort' }, 413);
    if (admin && (!env.ADMIN || req.headers.get('x-admin') !== env.ADMIN)) return svar({ ok: false }, 403);
    return env.VANNER.get(env.VANNER.idFromName('alla')).fetch(req);
  },
};
