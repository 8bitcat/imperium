// Prov av lobbyn (www-app/lobby.js + vänservern /varld/*, /varldar, /online): två telefoner mot den riktiga servern
// imperium.8bitcat.io och PeerJS. Värden öppnar en publik värld från lobbyn, kompisen ser den i listan och går in,
// räknaren och pulsen räknar två spelare. Låtsasspelarna raderas på slutet (admin-nyckeln). Slutkod 0 = ALLT GRÖNT.
// Skärmbilder i .smoke/lobby-*.png.
//   node app/build.mjs && node app/tools/lobby-test.mjs [--lang en]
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
  await page.waitForSelector('#btnJoin');
  await page.waitForFunction(() => !!window.__lobby && !!window.__vanner);
  vids.push(await page.evaluate(() => window.__vanner.vid()));
  return { ctx, page, sidfel };
}
// appens välkomstrutor (dagssviten, «nytt i versionen», betyget) kommer en stund efter start – stäng dem före varje tryck
const rensa = (p) => p.evaluate(() => { for (const e of document.querySelectorAll('#appsvit.show, #appnytt.show, #appbetyg.show')) { e.classList.remove('show'); e.style.display = 'none'; } });
const tryck = async (p, sel) => { await p.waitForTimeout(300); await rensa(p); await p.click(sel); };
const shot = (p, n) => p.screenshot({ path: path.join(SHOTS, `lobby-${n}${LANG === 'sv' ? '' : '-' + LANG}.png`) });

const A = await telefon('PROVVÄRD'), B = await telefon('PROVKOMPIS');
// 1) startmenyn: räknaren
await A.page.evaluate(() => window.__lobby.pinga());
await A.page.waitForFunction(() => (document.querySelector('#lbraknare')?.textContent || '').length > 3, null, { timeout: 20000 }).catch(() => {});
ok(((await A.page.textContent('#lbraknare').catch(() => '')) || '').length > 3, `startmenyn visar räknaren: «${await A.page.textContent('#lbraknare').catch(() => '')}»`);
await shot(A.page, '1-meny');
// 2) värden: SPELA MED KOMPISAR → lobbyn → SKAPA VÄRLD → ALLA → ÖPPNA VÄRLDEN
await tryck(A.page, '#btnJoin');
ok(await A.page.isVisible('#applobby'), 'SPELA MED KOMPISAR öppnar lobbyn');
ok(!(await A.page.isVisible('#join')), 'webbens ruta visas inte');
await A.page.waitForFunction(() => window.__lobby.las()?.ok !== undefined, null, { timeout: 20000 }).catch(() => {});
await shot(A.page, '2-lobby');
await tryck(A.page, '#lbskapa');
ok(await A.page.isVisible('#lbform'), 'SKAPA VÄRLD visar formuläret med ett namnförslag');
const varldNamn = 'PROVVÄRLD ' + Math.floor(Math.random() * 900 + 100);
await A.page.fill('#lbvarld', varldNamn);
await tryck(A.page, '#lballa');
await shot(A.page, '3-skapa');
await tryck(A.page, '#lbstarta');
await A.page.waitForFunction(() => /^[A-Z0-9]{4}$/.test((document.querySelector('#qrcodeTxt')?.textContent || '').trim()) && window.IMPERIUM?.hosting, null, { timeout: 60000 });
const kod = (await A.page.textContent('#qrcodeTxt')).trim();
ok(/^[A-Z0-9]{4}$/.test(kod), `värden har rummet ${kod}`);
await A.page.waitForFunction(() => !!window.__lobby.min(), null, { timeout: 20000 }).catch(() => {});
ok(!!(await A.page.evaluate(() => window.__lobby.min())), 'världen är anmäld hos servern');
// 3) kompisen: lobbyn visar världen → GÅ IN
await tryck(B.page, '#btnJoin');
await B.page.waitForFunction((k) => !!document.querySelector(`#lblista [data-kod="${k}"]`), kod, { timeout: 30000 }).catch(() => {});
ok(await B.page.isVisible(`#lblista [data-kod="${kod}"]`), `kompisen ser ${varldNamn} i listan med GÅ IN`);
const radText = await B.page.textContent(`#lblista .lbv:has([data-kod="${kod}"])`).catch(() => '');
ok(/PROVVÄRLD/.test(radText) && /PROVVÄRD/.test(radText) && /1\/8/.test(radText), `raden: «${radText.replace(/\s+/g, ' ').trim()}»`);
await shot(B.page, '4-listan');
await tryck(B.page, `#lblista [data-kod="${kod}"]`);
await B.page.waitForFunction(() => window.IMPERIUM?.mode === 'player', null, { timeout: 60000 }).catch(() => {});
ok(await B.page.evaluate(() => window.IMPERIUM?.mode === 'player'), 'kompisen är inne i världen');
// 4) pulsen: två spelare
await A.page.waitForFunction(() => (window.IMPERIUM.players || []).filter((p) => !p.offline).length >= 2, null, { timeout: 30000 }).catch(() => {});
await A.page.evaluate(() => window.__lobby.puls());
await new Promise((r) => setTimeout(r, 1500));
const lista = await (await fetch(SERVER + '/varldar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
const w = lista.varldar.find((x) => x.kod === kod);
ok(w && w.spelare === 2 && w.publik !== 0, `servern: ${kod} har 2 spelare (${JSON.stringify(w)})`);
ok(lista.spelar >= 2, `räknaren: ${lista.online} online, ${lista.spelar} spelar, ${lista.antal} världar`);
await shot(A.page, '5-varden');
// 5) den tomma lobbyn (ingen värld)
const C = await telefon('PROVTOM');
await C.page.route(`${SERVER}/varldar`, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, online: 1, spelar: 0, antal: 0, idag: 7, varldar: [], vanner: [] }) }));
await tryck(C.page, '#btnJoin');
await C.page.waitForSelector('#lblista [data-lbtom]', { timeout: 20000 }).catch(() => {});
ok(await C.page.isVisible('#lblista [data-lbtom]'), 'tom lobby: ÖPPNA EN PUBLIK VÄRLD och BJUD IN');
ok(/7/.test(await C.page.textContent('#lbrad')), `under 3 online: «${await C.page.textContent('#lbrad')}»`);
await shot(C.page, '6-tom');
// knapparna ska rymmas och inte ligga bakom något
const bakom = await C.page.evaluate(() => ['#lbnu', '#lbskapa', '#lbvanner', '#lbgo', '#lbtillbaka'].filter((s) => {
  const e = document.querySelector(s); const r = e.getBoundingClientRect();
  if (r.right > innerWidth + 1 || r.width < 40) return true;
  e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect();
  const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !(t === e || e.contains(t));
}));
ok(!bakom.length, `lobbyns knappar syns och går att trycka (${bakom.join(', ') || 'alla'})`);
for (const t of [A, B, C]) ok(!t.sidfel.length, `inga sidfel ${t.sidfel.join(' | ')}`);

// städa: världen stängs och låtsasspelarna raderas
await A.page.evaluate(async (k) => { const v = JSON.parse(localStorage.getItem('imperium.app.van')); await fetch('https://imperium.8bitcat.io/varld/stang', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: v.vid, hemlig: v.hemlig, kod: k }) }); }, kod);
try {
  const adm = fs.readFileSync('C:/Users/palss/.secrets/imperium-admin.txt', 'utf8').trim();
  for (const v of vids) await fetch(SERVER + '/admin/radera', { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin': adm }, body: JSON.stringify({ vid: v }) });
  console.log(`(städat: ${vids.length} låtsasspelare)`);
} catch (e) { console.log('(ingen städning:', e.message, ')'); }
await browser.close();
srv.close();
console.log(fel ? `\n${fel} FEL` : '\nALLT GRÖNT');
process.exit(fel ? 1 : 0);
