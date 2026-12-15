// Provkör vänservern: node server/test.mjs [adress]   (standard: wrangler dev på http://localhost:8798)
// Mot den riktiga servern skapas tre låtsasspelare utan pushkod – de raderas på slutet (admin-nyckeln).
const BAS = (process.argv[2] || 'http://localhost:8798').replace(/\/+$/, '');
const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => x.toString(16).padStart(2, '0')).join('');
const post = async (p, d) => { const r = await fetch(BAS + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }); return { s: r.status, ...(await r.json()) }; };
let fel = 0;
const ok = (v, t) => { console.log(v ? '  ok ' : '  FEL', t); if (!v) fel++; };
const ny = (namn) => ({ vid: hex(8), hemlig: hex(16), namn });
const A = ny('TEST-A'), B = ny('TEST-B'), C = ny('TEST-C');

const g = await (await fetch(BAS + '/')).json();
ok(g.ok, `GET / → ${JSON.stringify(g)}`);
const o = await fetch(BAS + '/vantar', { method: 'OPTIONS' });
ok(o.status === 204 && o.headers.get('access-control-allow-origin') === '*', 'CORS-förfrågan');
for (const p of [A, B, C]) ok((await post('/registrera', { ...p, lang: 'sv' })).ok, `registrera ${p.namn}`);
ok((await post('/registrera', { ...A, hemlig: hex(16) })).s === 403, 'fel nyckel nekas');
ok((await post('/vanner', ny('X'))).s === 403, 'okänd spelare nekas');
const bv = await post('/bli-vanner', { ...B, med: A.vid });
ok(bv.ok && bv.namn === 'TEST-A', 'B blir vän med A (namnet tillbaka)');
ok((await post('/bli-vanner', { ...C, med: A.vid })).ok, 'C blir vän med A');
ok((await post('/bli-vanner', { ...C, med: C.vid })).s === 400, 'inte vän med sig själv');
ok((await post('/bli-vanner', { ...C, med: hex(8) })).s === 404, 'okänd vän');
const va = await post('/vanner', A);
ok(va.vanner?.length === 2 && va.vanner.every((v) => !v.push), `A har två vänner utan pushkod: ${va.vanner?.map((v) => v.namn)}`);
ok((await post('/vanner', B)).vanner?.[0]?.vid === A.vid, 'vänskapen gäller åt båda hållen');
ok((await post('/registrera', { ...B, token: 'a'.repeat(64), lang: 'en' })).push === true, 'B registrerar en pushkod');
ok((await post('/vanner', A)).vanner.find((v) => v.vid === B.vid)?.push === true, 'A ser att B har notiser');
const w = await post('/vantar', { ...A, namn: 'Carl', kod: 'ABCD', vanta: true });
ok(w.ok && w.skickade === 1, `A öppnar rum ABCD → notis till 1 vän (${JSON.stringify(w.svar)})`);
const w2 = await post('/vantar', { ...A, namn: 'Carl', kod: 'ABCD' });
ok(w2.ok && w2.redan, 'samma rum igen inom 10 min → ingen ny notis');
ok((await post('/vantar', { ...A, kod: 'abc' })).s === 400, 'fel rumskod nekas');
ok((await post('/ta-bort', { ...A, med: C.vid })).ok && (await post('/vanner', C)).vanner.length === 0, 'A tar bort C åt båda hållen');
ok((await post('/avregistrera', B)).ok && !(await post('/vanner', A)).vanner[0].push, 'B stänger av notiserna');
// 12-15: vänkoden (app 1.6.2) – gamla /bli-vanner med `med` ovan fungerar som förut
const kA = await post('/vankod', A), kA2 = await post('/vankod', A);
ok(kA.ok && /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(kA.kod) && kA2.kod === kA.kod, `A får en vänkod, samma varje gång (${kA.kod})`);
const D = ny('TEST-D');
const kD = await post('/vankod', { ...D, lang: 'sv' });
ok(kD.ok && kD.kod !== kA.kod, 'en ny telefon skapas av /vankod och får en egen kod');
ok((await post('/vankod', { ...D, hemlig: hex(16) })).s === 403, 'vänkoden: fel nyckel nekas');
const vk = await post('/bli-vanner', { ...D, kod: kA.kod.toLowerCase().replace(/(...)/, '$1-') });
ok(vk.ok && vk.namn === 'Carl','D blir vän med A genom att skriva A:s kod (gemener och bindestreck går bra)');
ok((await post('/vanner', A)).vanner.some((v) => v.vid === D.vid), 'vänkoden: vänskapen gäller åt båda hållen');
ok((await post('/bli-vanner', { ...D, kod: kD.kod })).s === 400, 'inte vän med sin egen kod');
ok((await post('/bli-vanner', { ...D, kod: 'ZZZZZZ' })).s === 404, 'okänd vänkod');
ok((await post('/bli-vanner', { ...C, med: A.vid })).ok, 'det gamla sättet (med) fungerar fortfarande');
// städa: låtsasspelarna raderas (admin-nyckeln i .secrets, finns den inte får de ligga kvar tills de glöms)
try {
  const adm = (await import('node:fs')).readFileSync('C:/Users/palss/.secrets/imperium-admin.txt', 'utf8').trim();
  for (const p of [A, B, C, D]) {
    const r = await (await fetch(BAS + '/admin/radera', { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin': adm }, body: JSON.stringify({ vid: p.vid }) })).json();
    ok(r.ok && r.fanns, `${p.namn} raderad`);
  }
  ok((await post('/vanner', A)).s === 403, 'raderad spelare är okänd');
} catch (e) { console.log('  (ingen städning:', e.message, ')'); }
console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT');
process.exit(fel ? 1 : 0);
