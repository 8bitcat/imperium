// Bilder till App Store-händelsen (tools/asc-event.mjs): eventkortet 1920×1080 (kort.jpg) och detaljsidan 1080×1920
// (sida.jpg) per språk, eftersom spelets text följer språket. Spelet öppnas på samma ställe som händelsens länk
// (imperium://budget → nationspanelens BUDGET, www-app/app.js DJUPLÄNKAR) i ett solospel med Sverige. Inga rubriker i
// bilden: App Store skriver händelsens namn själv på kortet.
//   node app/tools/event-snap.mjs budget|jul [locale,locale…]   (kör node app/build.mjs först)
// jul: julafton (lucka 5) med fyra öppnade luckor, kalendern över kartan med snön (www-app/jul.js).
//     → app/store/event/budget/<locale>/kort.jpg + sida.jpg
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
const ID = process.argv[2];
const LANKAR = { budget: 'imperium://budget', jul: 'imperium://jul', venus: 'imperium://venus', kris: 'imperium://kris' };
if (!LANKAR[ID]) throw new Error('node event-snap.mjs budget|jul|venus|kris [locale,…]');
const SPRAK = { sv: 'sv', 'en-US': 'en', 'es-ES': 'es', 'es-MX': 'es', 'de-DE': 'de', 'fr-FR': 'fr', pl: 'pl', it: 'it', 'pt-BR': 'pt', 'nl-NL': 'nl', no: 'nb', da: 'da', id: 'id', tr: 'tr', vi: 'vi', 'ar-SA': 'ar' };
const valda = (process.argv[3] || Object.keys(SPRAK).join(',')).split(',');
const UT = path.join(APP, 'store', 'event', ID);

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

for (const locale of valda) {
  const lang = SPRAK[locale];
  if (!lang) throw new Error(`okänt språk ${locale}`);
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  await ctx.addInitScript(() => { try { const d = new Date(), i = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!localStorage.getItem('imperium.app.svit')) localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] })); } catch { /* */ } });   // ingen svitruta över bilden
  if (ID === 'jul') await ctx.addInitScript(() => { window.__julIdag = '2026-12-24'; try { localStorage.setItem('imperium.app.jul', JSON.stringify({ gavor: [1, 2, 3, 4], uppdrag: [1, 3], vantar: [], visad: '2026-12-24' })); } catch { /* */ } });
  if (ID === 'kris') await ctx.addInitScript(() => { window.__julIdag = '2027-02-05'; });   // ingen julkalender över bilden
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  const fel = [];
  page.on('pageerror', (e) => fel.push(e.message));
  await page.goto(`${BAS}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
  await page.addStyleTag({ content: '#toasts,#appmsg{display:none!important}' });
  await page.waitForTimeout(2000);
  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.waitForTimeout(500);
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  await page.click('#factionlist .cbcard');
  await page.waitForTimeout(1500);
  // ett halvår in i partiet, pausat, inga rutor öppna
  await page.evaluate(() => { const I = window.__imperium; for (let i = 0; i < 60; i++) I.tickDay(); });
  await page.evaluate(() => { const s = window.IMPERIUM.solo; if (s?.clock) s.clock.paused = true; document.querySelectorAll('.overlay.show').forEach((o) => o.classList.remove('show')); });
  const dir = path.join(UT, locale);
  fs.mkdirSync(dir, { recursive: true });
  // venus (1.6): Rymden IX klar, länken öppnar rymden på fliken VENUS; klotet vänt mot Ishtar Terra (Molntronen)
  if (ID === 'venus') {
    await page.evaluate(() => { const s = window.IMPERIUM.solo; s.nation.research.space = 9; });
    await page.evaluate((l) => window.__imperiumLank(l), LANKAR[ID]);
    await page.waitForFunction(() => document.querySelector('#spaceview.show') && window.__imperium?.space?.ui?.globe()?.countries?.length === 322, null, { timeout: 60000 });
    await page.evaluate(() => { const g = window.__imperium.space.ui.globe(); g?.animateTo?.([0, 45], 1.1, 10); });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(dir, 'kort.jpg'), type: 'jpeg', quality: 92 });
    await page.setViewportSize({ width: 540, height: 960 });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(dir, 'sida.jpg'), type: 'jpeg', quality: 92 });
    console.log(`${locale}: ${path.relative(process.cwd(), dir)} (kort.jpg, sida.jpg)${fel.length ? ' – sidfel: ' + fel[0] : ''}`);
    await ctx.close();
    continue;
  }
  // kris (1.6.4): länken visar DAGENS KRIS-kortet (landet, hotet, poängen) över klotet
  if (ID === 'kris') {
    await page.evaluate((l) => window.__imperiumLank(l), LANKAR[ID]);
    await page.waitForFunction(() => document.querySelector('#appscenkort.show'), null, { timeout: 20000 });
    // dagens datum hör inte hemma i en bild som visas hela februari
    await page.evaluate(() => { const b = document.querySelector('#appscenkort .ogband'); if (b) b.textContent = b.textContent.replace(/\s*·\s*\d{4}-\d{2}-\d{2}/, ''); });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(dir, 'kort.jpg'), type: 'jpeg', quality: 92 });
    await page.setViewportSize({ width: 540, height: 960 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(dir, 'sida.jpg'), type: 'jpeg', quality: 92 });
    console.log(`${locale}: ${path.relative(process.cwd(), dir)} (kort.jpg, sida.jpg)${fel.length ? ' – sidfel: ' + fel[0] : ''}`);
    await ctx.close();
    continue;
  }
  if (ID === 'jul') {
    await page.evaluate(() => window.__jul.visa());
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(dir, 'kort.jpg'), type: 'jpeg', quality: 92 });
    await page.setViewportSize({ width: 540, height: 960 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(dir, 'sida.jpg'), type: 'jpeg', quality: 92 });
    console.log(`${locale}: ${path.relative(process.cwd(), dir)} (kort.jpg, sida.jpg)${fel.length ? ' – sidfel: ' + fel[0] : ''}`);
    await ctx.close();
    continue;
  }
  await page.evaluate((l) => window.__imperiumLank(l), LANKAR[ID]);
  await page.waitForFunction(() => document.querySelector('.nattab.on')?.dataset.tab === 'budget', null, { timeout: 15000 });
  await page.waitForTimeout(800);
  // kortet: reglagen (utgifterna) i stället för sammanfattningens text
  await page.evaluate(() => { const b = document.querySelector('#natbody'); const r = b.querySelector('input[type=range]'); if (r) b.scrollTop += r.getBoundingClientRect().top - b.getBoundingClientRect().top - 90; });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(dir, 'kort.jpg'), type: 'jpeg', quality: 92 });
  // detaljsidan: samma vy med telefonen stående
  await page.setViewportSize({ width: 540, height: 960 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { document.querySelector('#natbody').scrollTop = 0; });
  await page.screenshot({ path: path.join(dir, 'sida.jpg'), type: 'jpeg', quality: 92 });
  console.log(`${locale}: ${path.relative(process.cwd(), dir)} (kort.jpg, sida.jpg)${fel.length ? ' – sidfel: ' + fel[0] : ''}`);
  await ctx.close();
}
await browser.close();
srv.close();
