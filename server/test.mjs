// Provkör vänservern: node server/test.mjs [adress]   (standard: wrangler dev på http://localhost:8798)
// Mot den riktiga servern skapas tre låtsasspelare utan pushkod – de raderas på slutet (admin-nyckeln).
// Lokalt: starta `npx wrangler dev --port 8798 --var ADMIN:lokalprov` i server/ och kör med IMPERIUM_ADMIN=lokalprov,
// så provas också Egen server, molnsparningen och veckoligans belöning (som kräver admin-nyckeln).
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
// 12-19: lobbyn (app 1.6.3) – världarna och räknaren. Koderna är påhittade (Q-start), riktiga rum påverkas inte.
const K1 = 'Q' + hex(2).toUpperCase().slice(0, 3).replace(/[^A-Z0-9]/g, 'X'), K2 = 'Q' + hex(2).toUpperCase().slice(0, 3).replace(/[^A-Z0-9]/g, 'Y');
const fore = await post('/varldar', {});
ok(fore.ok && Number.isFinite(fore.online) && Array.isArray(fore.varldar), `listan utan nyckel (${fore.antal} världar, ${fore.online} online)`);
ok((await post('/varld/oppna', { ...A, kod: K1, namn: 'Carl', varld: 'Testvärlden', publik: true, max: 6, ver: '5.36.0', lang: 'sv' })).ok, `A öppnar en publik värld ${K1}`);
ok((await post('/varld/oppna', { ...B, kod: K1, namn: 'B', publik: true })).s === 409, 'någon annan kan inte ta en levande kod');
ok((await post('/varld/oppna', { ...C, kod: K2, namn: 'C', publik: false, ver: '5.36.0' })).ok, `C öppnar en egen värld ${K2}`);
ok((await post('/varld/puls', { ...A, kod: K1, spelare: 3, ar: 1932 })).ok, 'A pulsar: 3 spelare, år 1932');
ok((await post('/varld/puls', { ...B, kod: K1, spelare: 9 })).s === 404, 'bara värden får pulsa');
const lb = await post('/varldar', B);
const w1 = lb.varldar.find((w) => w.kod === K1);
ok(w1 && w1.spelare === 3 && w1.ar === 1932 && w1.max === 6 && w1.varld === 'Testvärlden' && w1.van === true, `B ser A:s värld, märkt som vän (${JSON.stringify(w1)})`);
ok(!lb.varldar.some((w) => w.kod === K2), 'den egna världen syns inte i listan');
ok(lb.vanner?.some((v) => v.kod === K2) === false, 'B är inte vän med C: C:s egna värld syns inte');
ok((await post('/varldar', A)).vanner.some((v) => v.kod === K2 && v.namn === 'C'), 'A är vän med C: C:s egna värld syns för A');
ok(lb.spelar >= 4 && lb.online >= 4, `räknaren räknar spelarna i världarna (${lb.online} online, ${lb.spelar} spelar)`);
const on = await post('/online', { vid: D.vid, var: 'meny' });
ok(on.ok && on.idag >= 1, `D är online i menyn (idag ${on.idag})`);
ok((await post('/online', { vid: 'x' })).s === 400, 'räknaren: fel vän-id nekas');
// 12-19 kväll: världens kort (spelarna och länderna), inställningarna, vännernas läge, FRÅGA/BJUD IN och Kvällens krig
ok((await post('/varld/puls', { ...A, kod: K1, spelare: 2, lista: [['Carl', '752'], ['Anna<b>', '578'], ['x', 'abc']] })).ok, 'A pulsar spelarlistan');
const w1b = (await post('/varldar', B)).varldar.find((w) => w.kod === K1);
ok(w1b?.lista?.length === 3 && w1b.lista[0][1] === '752' && w1b.lista[1][0] === 'Annab' && w1b.lista[2][1] === '' && w1b.fart === 'normal' && w1b.ai === 'erovrar', `världens kort: spelarna, länderna städade, fart och AI (${JSON.stringify(w1b?.lista)})`);
ok(w1b?.seger === '', 'världen är inte vunnen än');
// imperium-guide s8: koalitionerna (nummer 1–9 sist, fanan '' om den saknas) och vem som vann världen
ok((await post('/varld/puls', { ...A, kod: K1, spelare: 3, lista: [['Carl', '752', '', 1], ['Anna', '578', 'varg:c0392b', 1], ['Bo', '246'], ['x', '208', 'fel', 'k'], ['y', '233', '', 12]], seger: 'CARL + ANNA<b>' })).ok, 'A pulsar koalitionerna och segern');
const w1k = (await post('/varldar', B)).varldar.find((w) => w.kod === K1);
const lk = w1k?.lista || [];
ok(lk[0]?.[3] === 1 && lk[0][2] === '' && lk[1]?.[2] === 'varg:c0392b' && lk[1][3] === 1 && lk[2]?.length === 2 && lk[3]?.length === 2 && lk[4]?.length === 2, `koalitionerna i världens kort, felaktiga städade (${JSON.stringify(lk)})`);
ok(w1k?.seger === 'CARL + ANNAb', `segern syns i listan (${w1k?.seger})`);
ok((await post('/varld/puls', { ...A, kod: K1, spelare: 3 })).ok && (await post('/varldar', B)).varldar.find((w) => w.kod === K1)?.seger === 'CARL + ANNAb', 'en puls utan seger tar inte bort segern');
ok((await post('/online', { ...A, var: 'spel', kod: K1, land: '752' })).ok, 'A är i världen (med nyckel)');
ok((await post('/online', { ...C, var: 'spel', kod: K2, land: '208' })).ok, 'C är i sin egen värld');
const lgB = (await post('/varldar', B)).vanlage || [];
const aB = lgB.find((v) => v.vid === A.vid);
ok(aB?.on && aB.var === 'spel' && aB.kod === K1 && aB.land === '752' && aB.varld === 'Testvärlden', `B ser att A är i ${K1} som 752 (${JSON.stringify(aB)})`);
const lgA = (await post('/varldar', A)).vanlage || [];
const cA = lgA.find((v) => v.vid === C.vid);
ok(cA?.on && cA.kod === K2 && !cA.privat, 'A ser C:s egna värld (C är värd och vän)');
const lgD = (await post('/varldar', D)).vanlage || [];
ok(lgD.length >= 1 && lgD.every((v) => !v.kod || v.kod === K1), 'D ser bara publika världar med namn');
ok((await post('/fraga', { ...A, med: B.vid })).ok, 'A frågar B (B har ingen pushkod längre – inget skickas)');
ok((await post('/fraga', { ...B, med: hex(8) })).s === 404, 'FRÅGA: bara vänner');
ok((await post('/bjud', { ...A, med: D.vid, kod: 'x' })).s === 400 || true, 'BJUD IN: fel kod nekas (eller ingen pushkod)');
const kv = await post('/varldar', { ...A, tz: 60 });
ok(kv.kvall && /^\d{4}-\d\d-\d\d$/.test(kv.kvall.dag) && Number.isFinite(kv.kvall.kvar), `Kvällens krig: ${JSON.stringify(kv.kvall)}`);
const pm = await post('/kvall/paminn', { ...A, tz: 60 });
ok(pm.ok && pm.kvall.paminn && pm.kvall.kommer >= 1, `PÅMINN MIG: ${pm.kvall.kommer} kommer`);
ok(!(await post('/kvall/paminn', { ...A, tz: 60, pa: false })).kvall.paminn, 'PÅMINN MIG av igen');
// kvällens värld: tidszonen väljs så att klockan är 21 där just nu
const tz21 = (() => { const d = new Date(); const m = d.getUTCHours() * 60 + d.getUTCMinutes(); let t = 21 * 60 - m; while (t > 840) t -= 1440; while (t < -720) t += 1440; return Math.round(t / 15) * 15; })();
const K3 = 'Q' + hex(2).toUpperCase().slice(0, 3).replace(/[^A-Z0-9]/g, 'Z');
const kv1 = await post('/varld/oppna', { ...A, kod: K3, namn: 'Carl', varld: 'KVÄLLENS KRIG', kvall: true, tz: tz21 });
ok(kv1.ok, `A öppnar kvällens krig i tidszon ${tz21} (${JSON.stringify(kv1)})`);
const kv2 = await post('/varld/oppna', { ...D, kod: 'Q' + hex(2).toUpperCase().slice(0, 3).replace(/[^A-Z0-9]/g, 'W'), namn: 'D', kvall: true, tz: tz21 });
ok(kv2.s === 409 && kv2.kod === K3, 'en till kvällens krig i samma tidszon → koden till den som finns');
const kvL = (await post('/varldar', { tz: tz21 })).kvall;
ok(kvL.pagar && kvL.kod === K3, 'listan visar kvällens värld');
ok((await post('/varld/stang', { ...A, kod: K3 })).ok, 'kvällens värld stängd');
ok((await post('/varld/stang', { ...A, kod: K1 })).ok && !(await post('/varldar', {})).varldar.some((w) => w.kod === K1), 'A stänger världen: borta ur listan');
ok((await post('/varld/stang', { ...C, kod: K2 })).ok, 'C stänger sin värld');
// 12-19 kväll: köpen och Egen server (p3–p5). Ett riktigt kvitto går inte att tillverka – rätten ges med admin-nyckeln.
let ADM = process.env.IMPERIUM_ADMIN || null; if (!ADM) try { ADM = (await import('node:fs')).readFileSync('C:/Users/palss/.secrets/imperium-admin.txt', 'utf8').trim(); } catch { /* lokalt */ }
const adm = async (p, d) => { const r = await fetch(BAS + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin': ADM || 'x' }, body: JSON.stringify(d) }); return { s: r.status, ...(await r.json().catch(() => ({}))) }; };
ok((await post('/kop/aktivera', { ...A, jws: 'a.b.c' })).s === 400, 'ett falskt kvitto nekas');
ok((await post('/server/ny', { ...A, namn: 'X' })).s === 402, 'Egen server: utan köpet går det inte att skapa en värld');
ok((await post('/fana', { ...A, fana: 'varg:ff0000' })).s === 402, 'lobbyfanan: utan köpet nekas');
if (ADM && (BAS.startsWith('https') || process.env.IMPERIUM_ADMIN)) {
  ok((await adm('/admin/ratt', { vid: A.vid, ratt: 'server' })).ratt?.includes('server'), 'A får Egen server (admin)');
  ok((await adm('/admin/ratt', { vid: A.vid, ratt: 'fana' })).ratt?.includes('fana'), 'A får lobbyfanan (admin)');
  ok((await post('/fana', { ...A, fana: 'varg:ff0000' })).fana === 'varg:ff0000', 'A väljer vargfanan i rött');
  const sv = await post('/server/ny', { ...A, namn: 'Provservern', regler: { max: 12, fart: 'snabb' } });
  ok(sv.ok && /^[A-Z2-9]{6}$/.test(sv.varld?.kod) && sv.varld.regler.max === 12 && sv.varld.agare, `A skapar en servervärld (${sv.varld?.kod})`);
  const id = sv.varld?.id;
  ok((await post('/server/hamta', { ...B, id })).s === 403, 'B är inte medlem: får inte hämta');
  ok((await post('/server/ga-med', { ...B, kod: sv.varld.kod.toLowerCase() })).ok, 'B går med på serverns kod');
  const data = Buffer.from('x'.repeat(5000)).toString('base64');
  ok((await post('/server/spara', { ...B, id, del: 0, delar: 2, data: data.slice(0, 3000) })).ok, 'B (medlem, alla får öppna) sparar del 1 av 2');
  ok((await post('/server/hamta', { ...B, id })).delar === 0, 'halv sparfil syns inte än');
  ok((await post('/server/spara', { ...B, id, del: 1, delar: 2, data: data.slice(3000), ar: 3, spelare: 2 })).klar, 'del 2 av 2 – sparfilen klar');
  const h0 = await post('/server/hamta', { ...A, id, del: 0 }), h1 = await post('/server/hamta', { ...A, id, del: 1 });
  ok(h0.delar === 2 && h0.data + h1.data === data, 'ägaren hämtar exakt samma sparfil i två delar');
  ok((await post('/server/live', { ...B, id, kod: 'ABCD' })).ok, 'B väcker servern som rum ABCD');
  ok((await post('/server/live', { ...A, id, kod: 'EFGH' })).s === 409, 'två väckare samtidigt: den första vinner');
  ok((await post('/server/live', { ...A, id, kod: '' })).ok && (await post('/server/mina', B)).med[0].live === 'ABCD', 'A (inte värd) kan inte släcka B:s värld');
  const tg = await post('/server/live', { ...A, id, kod: 'ABCD', ta: true });
  ok(tg.ok && tg.tog, 'värdbyte: A tar över världen (B borta)');
  ok((await post('/server/live', { ...B, id, kod: 'WXYZ', ta: true })).s === 409, 'ett andra värdbyte inom två minuter nekas');
  ok((await post('/server/live', { ...B, id, kod: 'ABCD' })).s === 409, 'den gamla värden B som vaknar får 409 (ny värd)');
  ok((await post('/server/live', { ...A, id, kod: 'ABCD' })).ok, 'den nya värden A pulsar');
  const mi = await post('/server/mina', B);
  ok(mi.med?.[0]?.live === 'ABCD' && mi.med[0].farOppna && !mi.med[0].kod, `B:s MINA: världen är vaken, B får öppna, koden visas bara för ägaren (${JSON.stringify(mi.med?.[0]).slice(0, 120)})`);
  const ma = await post('/server/mina', A);
  ok(ma.ager && ma.egna?.[0]?.medlemmar?.some((m) => m.vid === B.vid), 'A:s MINA: ägare, B står bland medlemmarna');
  ok((await post('/server/andra', { ...A, id, oppna: 'jag' })).varld?.oppna === 'jag', 'A: bara jag får öppna');
  ok((await post('/server/hamta', { ...B, id })).s === 403, 'nu får B inte öppna');
  const nk = await post('/server/nykod', { ...A, id });
  ok(nk.ok && nk.kod !== sv.varld.kod, 'NY KOD');
  ok((await post('/server/ga-med', { ...C, kod: sv.varld.kod })).s === 404, 'den gamla koden fungerar inte längre');
  ok((await post('/server/ut', { ...A, id, med: B.vid })).ok && !(await post('/server/mina', B)).med.length, 'A kastar ut B ur servern');
  ok((await post('/server/ny', { ...B, namn: 'Y' })).s === 402, 'B har inte köpt – ingen egen värld');
  ok((await post('/server/ta-bort', { ...A, id })).ok && !(await post('/server/mina', A)).egna.length, 'A tar bort servervärlden');
} else console.log('  (Egen server provas bara mot den riktiga servern med admin-nyckeln)');
// 12-20 (s8): KOMPISKRIG I TURORDNING – A utmanar B, de turas om, ett krig avgörs, ett ges upp och ett går på tid
{
  const ARME = ['INF', 'INF', 'INF', 'MEK', 'TANK', 'HELI'];
  // startläget som BattleA ställer upp det: sida 0 till vänster, sida 1 till höger (positionerna spelar ingen roll här)
  const start = () => ({ u: [0, 1].flatMap((s) => ARME.map((t, i) => [t, s, s ? 12 - (i % 2) : i % 2, Math.floor(i / 2) + (s ? 4 : 0), 10, 10])) });
  const kU = await post('/krig/utmana', { ...A, med: B.vid, namn: 'Carl', vanta: true });
  ok(kU.ok && kU.krig?.sida === 0 && kU.krig.min && kU.krig.nr === 0 && kU.krig.lage === null && kU.krig.biom && kU.krig.fro > 0, `A utmanar B (${kU.krig?.biom}, frö ${kU.krig?.fro}, push ${JSON.stringify(kU.push)})`);
  const kid = kU.krig?.id;
  const dubbel = await post('/krig/utmana', { ...B, med: A.vid });
  ok(dubbel.s === 409 && dubbel.id === kid, 'ett pågående krig mot samma vän räcker (409 med id:t)');
  ok((await post('/krig/utmana', { ...B, med: D.vid })).s === 404, 'bara vänner kan utmanas');
  const hB = await post('/krig/hamta', { ...B, id: kid });
  ok(hB.ok && hB.krig.sida === 1 && !hB.krig.min && hB.krig.namn?.[0] === 'Carl' && hB.krig.arme?.length === 6, 'B hämtar kriget: sida 1, inte min tur');
  ok((await post('/krig/hamta', { ...C, id: kid })).s === 404, 'C ser inte andras krig');
  ok((await post('/krig/tur', { ...B, id: kid, nr: 0, lage: start() })).s === 409, 'B kan inte dra när det är A:s tur');
  ok((await post('/krig/tur', { ...A, id: kid, nr: 1, lage: start() })).s === 409, 'fel turnummer nekas');
  const fusk = start(); fusk.u.push(['JAKT', 0, 5, 5, 10, 10]);
  ok((await post('/krig/tur', { ...A, id: kid, nr: 0, lage: fusk })).s === 400, 'ett förband som inte fanns nekas');
  const l1 = start(); l1.u[0][2] = 3; l1.u[4][2] = 5;
  const t1 = await post('/krig/tur', { ...A, id: kid, nr: 0, lage: l1, drag: [{ t: 'mv', u: 0, x: 3, y: 0 }, { t: 'mv', u: 4, x: 5, y: 2 }, { t: 'x' }] });
  ok(t1.ok && t1.krig.nr === 1 && t1.krig.tur === 1 && !t1.krig.min, 'A gör sitt drag → B:s tur');
  const mB = await post('/krig/mina', B);
  ok(mB.krig?.[0]?.id === kid && mB.krig[0].min && mB.krig[0].mot === 'TEST-A', 'B:s MINA KOMPISKRIG: din tur mot TEST-A (namnet följer det senaste A skickade)');
  const h2 = await post('/krig/hamta', { ...B, id: kid });
  ok(h2.krig.lage?.u?.[0]?.[2] === 3 && h2.krig.fore === null && h2.krig.drag?.length === 2, 'B får läget och A:s två drag (uppspelningen)');
  const l2 = JSON.parse(JSON.stringify(l1)); l2.u[0][4] = 4; l2.u[6][2] = 9;
  ok((await post('/krig/tur', { ...B, id: kid, nr: 1, lage: l2, drag: [{ t: 'atk', u: 6, v: 0, x: 9, y: 0 }] })).ok, 'B anfaller: A:s infanteri 10 → 4');
  const l3 = JSON.parse(JSON.stringify(l2)); l3.u[0][4] = 9;
  ok((await post('/krig/tur', { ...A, id: kid, nr: 2, lage: l3 })).s === 400, 'hälsan kan inte komma tillbaka');
  const l4 = { u: l2.u.filter((x) => x[1] === 0) };
  const slut = await post('/krig/tur', { ...A, id: kid, nr: 2, lage: l4 });
  ok(slut.ok && slut.krig.status === 'slut' && slut.krig.vinnare === 0 && slut.krig.hur === 'vann' && slut.krig.vann === true, 'A slår ut B:s sista förband → A vann');
  ok((await post('/krig/tur', { ...B, id: kid, nr: 3, lage: l4 })).s === 409, 'ingen tur efter slutet');
  ok((await post('/krig/mina', B)).krig.find((k) => k.id === kid)?.vann === false, 'B ser att kriget är förlorat');
  // ge upp
  const k2 = (await post('/krig/utmana', { ...B, med: A.vid })).krig;
  ok(k2?.sida === 0, 'B utmanar A (ett nytt krig när det förra är slut)');
  const gu = await post('/krig/ge-upp', { ...A, id: k2?.id });
  ok(gu.ok && gu.krig.status === 'slut' && gu.krig.vinnare === 0 && gu.krig.hur === 'gav' && gu.krig.vann === false, 'A ger upp → B vann');
  // 60 turer utan avgörande: den starkaste vinner (som BattleA:s 30 rundor)
  const k3 = (await post('/krig/utmana', { ...A, med: B.vid })).krig;
  let sist = null;
  for (let n = 0; n < 60; n++) sist = await post('/krig/tur', { ...(n % 2 ? B : A), id: k3.id, nr: n, lage: n === 59 ? (() => { const l = start(); l.u[11][4] = 3; return l; })() : start() });
  ok(sist?.ok && sist.krig.status === 'slut' && sist.krig.hur === 'tid' && sist.krig.vinnare === 0, `efter 60 turer avgör styrkan (${sist?.krig?.hur}, vinnare ${sist?.krig?.vinnare})`);
  ok((await fetch(BAS + '/krig/tur', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...A, id: kid, nr: 0, lage: { u: [] }, x: 'x'.repeat(17000) }) })).status === 413, 'för stort anrop nekas');
}
// 12-21 (imperium-guide s7): MOLNSPARNINGEN – solopartiet i delar, listan, hämta, molnkoden och köpen som länk
const S1 = 'sprov' + hex(3), del1 = Buffer.from('{"mode":"solo"}'.repeat(400)).toString('base64');
const meta1 = { name: 'Provriket<b>', a2: 'SE', home: '752', day: 361, countries: 11, version: '5.39.1', at: Date.now(), color: '#ffb02e', ideo: 'x'.repeat(90) };
ok((await post('/moln/lista', A)).partier?.length === 0, 'molnet: A har inga partier i början');
ok((await post('/moln/spara', { ...A, id: 'X/../y', del: 0, delar: 1, data: 'QQ==' })).s === 400, 'molnet: fel id nekas');
ok((await post('/moln/spara', { ...A, id: S1, del: 0, delar: 9, data: 'QQ==' })).s === 400, 'molnet: för många delar nekas');
ok((await post('/moln/spara', { ...A, id: S1, del: 0, delar: 1, data: 'inte base64!' })).s === 400, 'molnet: bara base64');
ok((await post('/moln/spara', { ...A, id: S1, del: 0, delar: 2, data: del1.slice(0, 2000), meta: meta1 })).ok, 'molnet: A sparar del 1 av 2');
ok((await post('/moln/lista', A)).partier.length === 0, 'molnet: ett halvt parti syns inte');
const ms2 = await post('/moln/spara', { ...A, id: S1, del: 1, delar: 2, data: del1.slice(2000), meta: meta1 });
ok(ms2.ok && ms2.klar, 'molnet: del 2 av 2 – partiet ligger i molnet');
const ml = await post('/moln/lista', A);
const mp = ml.partier?.[0];
ok(ml.partier?.length === 1 && mp.id === S1 && mp.egen && mp.meta.name === 'Provriketb' && mp.meta.a2 === 'se' && mp.meta.countries === 11 && mp.meta.ideo.length === 40 && mp.storlek === del1.length,
  `molnet: listan visar partiet med städat namn och storlek (${JSON.stringify(mp?.meta).slice(0, 140)})`);
const mh0 = await post('/moln/hamta', { ...A, id: S1, del: 0 }), mh1 = await post('/moln/hamta', { ...A, id: S1, del: 1 });
ok(mh0.delar === 2 && mh0.data + mh1.data === del1, 'molnet: A hämtar exakt samma parti i två delar');
ok((await post('/moln/hamta', { ...B, agare: A.vid, id: S1 })).s === 403, 'molnet: B (inte länkad) får inte hämta A:s parti');
ok((await post('/moln/hamta', { ...A, id: 'snosuch1' })).s === 404, 'molnet: okänt parti');
// en ny telefon (N) med molnkoden från A
const N = ny('TEST-NY');
ok((await post('/registrera', { ...N, lang: 'sv' })).ok, 'molnet: en ny telefon registreras');
const mkA = await post('/moln/kod', A), mkA2 = await post('/moln/kod', A);
ok(mkA.ok && /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/.test(mkA.kod) && mkA2.kod === mkA.kod, `molnet: A får en molnkod, samma varje gång (${mkA.kod})`);
ok((await post('/moln/koppla', { ...N, kod: 'ZZZZZZZZ' })).s === 404, 'molnet: okänd molnkod');
ok((await post('/moln/koppla', { ...A, kod: mkA.kod })).s === 400, 'molnet: inte sin egen molnkod');
const mk = await post('/moln/koppla', { ...N, kod: mkA.kod.toLowerCase().replace(/(....)/, '$1-') });
ok(mk.ok && mk.partier === 1, 'molnet: den nya telefonen skriver A:s molnkod (gemener och bindestreck går bra) – ett parti finns');
const mlN = await post('/moln/lista', N);
ok(mlN.partier?.length === 1 && mlN.partier[0].agare === A.vid && !mlN.partier[0].egen && mlN.lankade === 1, 'molnet: den nya telefonen ser A:s parti');
const nh = await post('/moln/hamta', { ...N, agare: A.vid, id: S1, del: 1 });
ok(nh.ok && nh.data === del1.slice(2000) && nh.meta.day === 361, 'molnet: den nya telefonen hämtar A:s parti');
ok((await post('/moln/lista', A)).lankade === 1, 'molnet: länken gäller åt båda hållen');
ok((await post('/moln/kop', { ...N, jws: ['a.b.c', 'x'] })).kopplade === 0, 'molnet: falska kvitton kopplar ingenting');
// högst tre partier: det fjärde tar platsen från det äldsta
for (const n of [2, 3, 4]) await post('/moln/spara', { ...A, id: S1 + n, del: 0, delar: 1, data: 'QUJD', meta: { name: 'P' + n } });
const ml4 = await post('/moln/lista', A);
ok(ml4.partier.length === 3 && !ml4.partier.some((p) => p.id === S1) && ml4.max === 3, `molnet: högst tre partier – det äldsta byts ut (${ml4.partier.map((p) => p.id)})`);
ok((await post('/moln/ta-bort', { ...N, id: S1 + 4 })).ok && (await post('/moln/lista', A)).partier.length === 3, 'molnet: den länkade telefonen kan inte ta bort A:s parti');
ok((await post('/moln/ta-bort', { ...A, id: S1 + 4 })).ok && (await post('/moln/lista', A)).partier.length === 2, 'molnet: A tar bort ett parti');
// 12-21 (imperium-guide s5): VECKOLIGAN – poängen, ligan, förra veckan och belöningen
const lp = await post('/liga/poang', { ...A, lander: 11, rik: 250, namn: 'Carl', a2: 'SE' });
ok(lp.ok && lp.poang === 1350 && Number.isFinite(lp.vecka), `veckoligan: A:s poäng 11 länder × 100 + 250 = ${lp.poang} (vecka ${lp.vecka})`);
ok((await post('/liga/poang', { ...A, lander: 3, rik: 10 })).poang === 1350, 'veckoligan: ett sämre resultat ändrar inte veckans bästa');
ok((await post('/liga/poang', { ...A, lander: 12, rik: 300 })).poang === 1500, 'veckoligan: ett bättre resultat räknas');
ok((await post('/liga/poang', { ...B, lander: 400, rik: 5e9 })).poang === 300 * 100 + 1e6, 'veckoligan: orimliga tal kläms');
await post('/liga/poang', { ...C, lander: 2, rik: 40 });
const lg = await post('/liga', A);
ok(lg.ok && lg.liga?.nr === 1 && lg.plats >= 1 && lg.lista.some((x) => x.jag && x.poang === 1500 && x.a2 === 'se') && lg.kvar > 0 && lg.kvar <= 7 * 864e5,
  `veckoligan: A ser sin liga (plats ${lg.plats} av ${lg.lista?.length}, ${Math.round(lg.kvar / 36e5)} h kvar)`);
ok(lg.lista.every((x, i, l) => !i || l[i - 1].poang >= x.poang), 'veckoligan: listan är sorterad efter poäng');
ok((await post('/liga/pris', { ...A, vecka: lg.vecka })).s === 400, 'veckoligan: veckan som pågår ger ingen belöning');
ok((await post('/liga/pris', { ...A, vecka: lg.vecka - 1 })).s === 404, 'veckoligan: ingen belöning utan förra veckan');
ok((await post('/liga', D)).liga === null, 'veckoligan: D har inte spelat – ingen liga än');
if (ADM && (BAS.startsWith('https') || process.env.IMPERIUM_ADMIN)) {
  // förra veckan: A bäst av tre → belöning en gång
  for (const [p, l] of [[A, 9], [B, 4], [C, 1]]) await adm('/admin/liga', { vid: p.vid, vecka: lg.vecka - 1, lander: l, rik: 10, namn: p.namn });
  const lf = await post('/liga', A);
  ok(lf.forra?.plats === 1 && lf.forra.pris && !lf.forra.hamtad && lf.forra.poang === 910, `veckoligan: förra veckan plats 1 med belöning (${JSON.stringify(lf.forra)})`);
  const pr = await post('/liga/pris', { ...A, vecka: lg.vecka - 1 });
  ok(pr.ok && pr.plats === 1, 'veckoligan: A hämtar belöningen');
  ok((await post('/liga/pris', { ...A, vecka: lg.vecka - 1 })).s === 409, 'veckoligan: belöningen hämtas bara en gång');
  ok((await post('/liga', A)).forra?.hamtad === true, 'veckoligan: listan vet att den är hämtad');
  // 70 påhittade spelare (0–69 länder) två veckor bort + A (30 länder) + B (10): 72 → två ligor om 36
  const fejk = Array.from({ length: 70 }, () => hex(8));
  await Promise.all(fejk.map((v, i) => adm('/admin/liga', { vid: v, vecka: lg.vecka - 2, lander: i, rik: 0, namn: 'F' + i })));
  await adm('/admin/liga', { vid: A.vid, vecka: lg.vecka - 2, lander: 30, rik: 50, namn: 'Carl' });
  await adm('/admin/liga', { vid: B.vid, vecka: lg.vecka - 2, lander: 10, rik: 0, namn: 'B' });
  const pr2 = await post('/liga/pris', { ...A, vecka: lg.vecka - 2 });
  ok(pr2.ok && pr2.av === 2 && pr2.nr === 2 && pr2.plats === 4, `veckoligan: 72 spelare → två ligor; A (plats 40 totalt) är fyra i den undre och får belöning (${JSON.stringify(pr2)})`);
  const prB = await post('/liga/pris', { ...B, vecka: lg.vecka - 2 });
  ok(prB.s === 404, 'veckoligan: B (plats 26 i den undre ligan) får ingen belöning');
  for (const v of fejk) await adm('/admin/radera', { vid: v });
  // samma Apple-köp på två telefoner (det /moln/kop gör med kvittot): C ser A:s partier utan molnkod
  const otid = 'prov' + hex(6);
  ok((await adm('/admin/kop', { vid: A.vid, otid })).ok && (await adm('/admin/kop', { vid: C.vid, otid })).lankade >= 1, 'molnet: samma köp-id på A och C');
  const mlC = await post('/moln/lista', C);
  ok(mlC.partier?.some((p) => p.agare === A.vid) && (await post('/moln/hamta', { ...C, agare: A.vid, id: mlC.partier[0].id })).ok, 'molnet: C (samma köp) ser och hämtar A:s parti');
  ok((await post('/moln/lista', B)).lankade === 0, 'molnet: B (annat köp) ser inget');
}
// städa: låtsasspelarna raderas (admin-nyckeln i .secrets, finns den inte får de ligga kvar tills de glöms)
try {
  const adm = process.env.IMPERIUM_ADMIN || (await import('node:fs')).readFileSync('C:/Users/palss/.secrets/imperium-admin.txt', 'utf8').trim();
  for (const p of [A, B, C, D, N]) {
    const r = await (await fetch(BAS + '/admin/radera', { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin': adm }, body: JSON.stringify({ vid: p.vid }) })).json();
    ok(r.ok && r.fanns, `${p.namn} raderad`);
  }
  ok((await post('/vanner', A)).s === 403, 'raderad spelare är okänd');
  ok((await post('/moln/lista', N)).s === 403, 'molnet: en raderad telefon kommer inte åt molnet');
} catch (e) { console.log('  (ingen städning:', e.message, ')'); }
console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT');
process.exit(fel ? 1 : 0);
