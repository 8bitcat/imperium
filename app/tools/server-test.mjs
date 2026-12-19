// Prov av EGEN SERVER och LOBBYFANAN (www-app/lobby-server.js + vänservern /server/*, /fana): två telefoner mot den
// riktiga servern. Ägaren (rätten ges med admin-nyckeln – ett Apple-kvitto går inte att tillverka) skapar en servervärld,
// väljer fana och väcker världen; kompisen går med på serverkoden och in i världen; värden försvinner och kompisen tar
// över världen ur molnet (s3). Låtsasspelarna och deras servrar raderas på slutet. Slutkod 0 = ALLT GRÖNT.
// Skärmbilder i .smoke/server-*.png.
//   node app/build.mjs && node app/tools/server-test.mjs [--lang en]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const SHOTS = path.join(APP, '..', '.smoke');
const SERVER = 'https://imperium.8bitcat.io';
const LANG = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : 'sv';
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
if (!fs.existsSync(path.join(WWW, 'app', 'lobby.js'))) throw new Error('app/www saknar lobby.js – kör node app/build.mjs');
fs.mkdirSync(SHOTS, { recursive: true });

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch();
let fel = 0;
const ok = (v, t) => { console.log(`${v ? '✓' : '✗'} ${t}`); if (!v) fel++; };
const vids = [];

async function telefon(namn) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((n) => { try { localStorage.setItem('imperium.app.namn', n); localStorage.setItem('imperium.app.guide', 'hoppad'); const d = new Date(), i = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!localStorage.getItem('imperium.app.svit')) localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] })); } catch { /* */ } }, namn);
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  const sidfel = [];
  page.on('pageerror', (e) => sidfel.push(e.message));
  await page.goto(`${BAS}/?lang=${LANG}`, { waitUntil: 'domcontentloaded' });
  await page.addStyleTag({ content: '#appsvit, #appnytt, #appbetyg { display: none !important; }' });   // (välkomstrutorna provas av guide-test)
  await page.waitForSelector('#btnJoin');
  await page.waitForFunction(() => !!window.__lobby && !!window.__vanner);
  vids.push(await page.evaluate(() => window.__vanner.vid()));
  return { ctx, page, sidfel };
}
// appens välkomstrutor (dagssviten, «nytt i versionen», betyget) kommer en stund efter start – stäng dem före varje tryck
const rensa = (p) => p.evaluate(() => { for (const e of document.querySelectorAll('#appsvit.show, #appnytt.show, #appbetyg.show')) { e.classList.remove('show'); e.style.display = 'none'; } });
const tryck = async (p, sel) => { await p.waitForTimeout(300); await rensa(p); await p.click(sel); };
const shot = (p, n) => p.screenshot({ path: path.join(SHOTS, `server-${n}${LANG === 'sv' ? '' : '-' + LANG}.png`) });


const ADM = fs.readFileSync('C:/Users/palss/.secrets/imperium-admin.txt', 'utf8').trim();
const adm = (p, d) => fetch(SERVER + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin': ADM }, body: JSON.stringify(d) }).then((r) => r.json());
const A = await telefon('SERVERÄGARE'), B = await telefon('SERVERVÄN');
const rA = await adm('/admin/ratt', { vid: vids[0], ratt: 'server' });
await adm('/admin/ratt', { vid: vids[0], ratt: 'fana' });
ok(rA?.ratt?.includes('server'), 'ägaren har Egen server (admin)');

// 1) kompisen: MINA visar erbjudandet (u7) och fanan som köp
await tryck(B.page, '#btnJoin');
await tryck(B.page, '#lbmina');
await B.page.waitForSelector('#lbminalista .svbjud', { timeout: 20000 }).catch(() => {});
ok(await B.page.isVisible('#lbminalista .svbjud'), 'kompisen utan köp ser erbjudandet EGEN SERVER under MINA');
await shot(B.page, '1-erbjudande');

// 2) ägaren: MINA → ny servervärld → fana
await tryck(A.page, '#btnJoin');
await tryck(A.page, '#lbmina');
await A.page.waitForSelector('#svnamn', { timeout: 20000 });
const namn = 'PROVSERVERN ' + Math.floor(Math.random() * 900 + 100);
await A.page.fill('#svnamn', namn);
await tryck(A.page, '[data-sv="ny"]');
await A.page.waitForSelector('#lbminalista .svkod b', { timeout: 20000 }).catch(() => {});
const skod = ((await A.page.textContent('#lbminalista .svkod b').catch(() => '')) || '').trim();
ok(/^[A-Z2-9]{6}$/.test(skod), `ägaren har en servervärld med serverkoden ${skod}`);
await tryck(A.page, '[data-sv="emb"][data-v="orn"]');
await A.page.waitForTimeout(800);
await tryck(A.page, '[data-sv="farg"][data-v="2980b9"]');
await A.page.waitForFunction(() => window.__imperiumFana === 'orn:2980b9', null, { timeout: 10000 }).catch(() => {});
ok(await A.page.evaluate(() => window.__imperiumFana === 'orn:2980b9'), 'ägaren valde örnen i blått som fana');
await shot(A.page, '2-mina-agare');

// 3) kompisen går med på serverkoden
await B.page.fill('#svkod', skod.toLowerCase());
await tryck(B.page, '[data-sv="gamed"]');
await B.page.waitForFunction((n) => (document.querySelector('#lbminalista')?.textContent || '').includes(n), namn, { timeout: 20000 }).catch(() => {});
ok((await B.page.textContent('#lbminalista')).includes(namn), 'kompisen är med i servern (SERVRAR JAG ÄR MED I)');
await shot(B.page, '3-mina-medlem');

// 4) ägaren väcker världen (ny: en ny värld som sparas i molnet)
await tryck(A.page, '[data-sv="vack"]');
await A.page.waitForFunction(() => /^[A-Z0-9]{4}$/.test((document.querySelector('#qrcodeTxt')?.textContent || '').trim()) && window.IMPERIUM?.hosting, null, { timeout: 90000 });
const kod = (await A.page.textContent('#qrcodeTxt')).trim();
ok(/^[A-Z0-9]{4}$/.test(kod), `ägaren är värd för servervärlden i rum ${kod}`);
await A.page.waitForFunction(() => !!localStorage.getItem('imperium.room'), null, { timeout: 30000 }).catch(() => {});
await A.page.evaluate(async () => { await window.__lobbyServer.vardVarv(); await window.__lobbyServer.laddaUpp(true); });
const m1 = await A.page.evaluate(() => window.__lobby.post('/server/mina', {}));
const w1 = m1?.egna?.find((x) => x.namn === namn);
ok(w1?.live === kod && w1.sparad > 0 && w1.storlek > 200, `servern: vaken i ${kod}, sparfilen ${w1?.storlek || 0} tecken`);

// 5) kompisen: MINA → GÅ IN
await tryck(B.page, '#lbmina');
await B.page.evaluate(() => window.__lobby.visaFlik('mina'));
await B.page.waitForFunction(() => !!document.querySelector('#lbminalista .lbvan [data-sv="vack"]'), null, { timeout: 20000 }).catch(() => {});
await shot(B.page, '4-vaken');
await tryck(B.page, '#lbminalista .lbvan [data-sv="vack"]');
await B.page.waitForFunction(() => window.IMPERIUM?.mode === 'player', null, { timeout: 60000 }).catch(() => {});
ok(await B.page.evaluate(() => window.IMPERIUM?.mode === 'player'), 'kompisen är inne i servervärlden');
await A.page.waitForFunction(() => (window.IMPERIUM.players || []).filter((p) => !p.offline).length >= 2, null, { timeout: 30000 }).catch(() => {});
const fanaHos = await B.page.evaluate(() => (window.IMPERIUM.players || []).find((p) => p.name === 'SERVERÄGARE')?.fana || '');
ok(fanaHos === 'orn:2980b9', `kompisen ser ägarens fana i världen (${fanaHos})`);
await B.page.evaluate(() => { const r = document.querySelector('#roster'); if (r) { r.dataset.closed = ''; r.style.display = ''; } });
await shot(B.page, '5-fanan-i-varlden');
// en dag går, och ägaren sparar
await A.page.waitForTimeout(4000);
await A.page.evaluate(async () => { await window.__lobbyServer.laddaUpp(true); });
const dagA = await A.page.evaluate(() => window.IMPERIUM.players.length);

// 6) värdbytet (s3): ägarens telefon försvinner, kompisen tar över världen ur molnet
await A.ctx.close();
console.log('  (väntar på värdbytet – upp till 4 minuter)');
const logg = setInterval(async () => { try { console.log('   ·', JSON.stringify(await B.page.evaluate(() => ({ nu: window.__lobbyServer?.nu?.(), byte: window.__lobbyServer?.byte?.(), rejoin: !!window.IMPERIUM?.rejoin, mode: window.IMPERIUM?.mode, host: !!window.IMPERIUM?.hosting, rc: window.__imperiumRejoinCode })))); } catch (e) { console.log('   · (sidan laddas)'); } }, 15000);
await B.page.waitForFunction(() => window.IMPERIUM?.hosting && window.IMPERIUM?.mode === 'player' && /^[A-Z0-9]{4}$/.test((document.querySelector('#qrcodeTxt')?.textContent || '').trim()), null, { timeout: 260000, polling: 2000 }).catch(() => {});
clearInterval(logg);
ok(await B.page.evaluate(() => !!window.IMPERIUM?.hosting), 'kompisen tog över och är värd för världen');
const kod2 = ((await B.page.textContent('#qrcodeTxt').catch(() => '')) || '').trim();
const spelareB = await B.page.evaluate(() => (window.IMPERIUM.players || []).map((p) => `${p.name}${p.offline ? '(borta)' : ''}`).join(', '));
ok(/SERVERÄGARE/.test(spelareB), `världen kom ur molnet med ägarens plats kvar (${spelareB}), rum ${kod2}`);
await B.page.evaluate(async () => { window.__lobbyServer.vardVarv(); });
await B.page.waitForTimeout(2500);
const m2 = await B.page.evaluate(() => window.__lobby.post('/server/mina', {}));
ok(m2?.med?.find((x) => x.namn === namn)?.live === kod2, `servern pekar på den nya värden (${kod2})`);
await shot(B.page, '6-ny-vard');
console.log(`  (dag hos ägaren före bytet: ${dagA})`);
ok(!A.sidfel.length && !B.sidfel.length, `inga sidfel ${[...A.sidfel, ...B.sidfel].join(' | ')}`);

for (const v of vids) await adm('/admin/radera', { vid: v });
console.log(`(städat: ${vids.length} låtsasspelare och deras servrar)`);
await browser.close();
srv.close();
console.log(fel ? `\n${fel} FEL` : '\nALLT GRÖNT');
process.exit(fel ? 1 : 0);
