// Prov av JULFREDEN (www-app/jul.js, app 1.5): nedräkningen, luckorna, juluppdraget, att ta igen en missad dag,
// länken imperium://jul och att allt försvinner efter nyår. Dagen sätts med window.__julIdag. Slutkod 0 = ALLT GRÖNT.
// Skärmbilderna hamnar i .smoke/jul-*.png – titta på dem.
//   node app/tools/jul-test.mjs      (kör node app/build.mjs först)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const SHOTS = path.join(APP, '..', '.smoke');
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
if (!fs.existsSync(path.join(WWW, 'app', 'jul.js'))) throw new Error('app/www/app/jul.js saknas – kör node app/build.mjs');
fs.mkdirSync(SHOTS, { recursive: true });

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

let fel = 0;
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel++; };

const ATTRAPP = (dag) => {
  window.__julIdag = dag;
  window.__stat = [];
  window.__imperiumStatTest = true;
  window.Capacitor = {
    isNativePlatform: () => true,
    Plugins: {
      InAppReview: { requestReview: () => Promise.resolve() },
      App: { addListener: (n, f) => { if (n === 'appUrlOpen') (window.__urlLyss ||= []).push(f); return Promise.resolve({ remove() {} }); }, getLaunchUrl: () => Promise.resolve({}) },
    },
  };
  window.__appUrlOpen = (e) => (window.__urlLyss || []).forEach((f) => f(e));
};

async function sida(dag, lang = 'sv') {
  const ctx = await browser.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  await ctx.addInitScript(ATTRAPP, dag);
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  const sidfel = [];
  page.on('pageerror', (e) => sidfel.push(e.message));
  await page.goto(`${BAS}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btnFler', { state: 'attached' });
  await page.waitForTimeout(2500);
  return { ctx, page, sidfel };
}
const stang = (page) => page.evaluate(() => document.querySelectorAll('#appsvit, #appnytt, #appnotis, #appjul').forEach((o) => o.classList.remove('show')));
async function solo(page) {
  await stang(page);
  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.waitForTimeout(500);
  await stang(page);
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  await page.click('#factionlist .cbcard');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const s = window.IMPERIUM.solo; if (s?.clock) s.clock.paused = true; document.querySelectorAll('.overlay.show').forEach((o) => o.classList.remove('show')); });
}
const jul = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('imperium.app.jul') || '{}'));
const pengar = (page) => page.evaluate(() => window.IMPERIUM.solo.res.money);
const satDag = (page, d) => page.evaluate((d) => { window.__julIdag = d; }, d);

// ---- 1. veckan före: nedräkning i knappen, snö i menyn, kalendern låst ----
{
  const { ctx, page, sidfel } = await sida('2026-12-15');
  const knapp = await page.textContent('#btnJul').catch(() => '');
  ok(/OM 5 DAGAR/.test(knapp), `före: knappen räknar ner («${knapp}»)`);
  ok(await page.evaluate(() => !!document.querySelector('#menu > .julsno')), 'före: snö i startmenyn');
  await stang(page);
  await page.screenshot({ path: path.join(SHOTS, 'jul-1-meny.png') });
  await page.click('#btnJul');
  await page.waitForTimeout(500);
  const t = await page.textContent('#appjul');
  ok(/BÖRJAR 20 DECEMBER/.test(t) && !(await page.$('#appjul .jd.idag')), 'före: kalendern visar startdagen, ingen lucka går att öppna');
  await page.screenshot({ path: path.join(SHOTS, 'jul-2-fore.png') });
  ok(!sidfel.length, `före: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// ---- 2. lucka 1, juluppdraget, missad dag, länken ----
{
  const { ctx, page, sidfel } = await sida('2026-12-20');
  await solo(page);
  // kalendern kommer av sig själv (sviten stängd utan att hämtas → efter 25 s)
  await page.waitForSelector('#appjul.show', { timeout: 40000 }).catch(() => {});
  ok(await page.evaluate(() => document.querySelector('#appjul')?.classList.contains('show')), 'lucka 1: kalendern visas av sig själv');
  await page.screenshot({ path: path.join(SHOTS, 'jul-3-lucka1.png') });
  const p0 = await pengar(page);
  await page.click('#appjul .jd.idag', { force: true });
  await page.waitForTimeout(400);
  const p1 = await pengar(page);
  ok((await jul(page)).gavor?.join() === '1' && p1 > p0, `lucka 1: öppnad, pengar ${Math.round(p0)} → ${Math.round(p1)}`);
  await page.screenshot({ path: path.join(SHOTS, 'jul-4-oppnad.png') });
  await stang(page);
  // juluppdrag 1: vinn ett nytt land (vakten mäter varannan sekund: först grundläget, sedan skillnaden)
  await page.waitForTimeout(2500);
  await page.evaluate(() => { const s = window.IMPERIUM.solo; s.claims['578'] = { color: s.claims[s.home].color, playerName: 'DU' }; });
  await page.waitForTimeout(2600);
  const p2 = await pengar(page);
  ok((await jul(page)).uppdrag?.join() === '1' && p2 > p1, `juluppdrag 1 klart (pengar ${Math.round(p1)} → ${Math.round(p2)})`);
  // dag 3 (dag 2 missad): båda går att öppna, men bara en igentagning om dagen
  await satDag(page, '2026-12-22');
  await page.evaluate(() => window.__jul.visa());
  const kan = await page.$$eval('#appjul .jd.idag', (e) => e.map((x) => x.dataset.lucka));
  ok(kan.join() === '2,3', `dag 3: lucka 2 (missad) och 3 kan öppnas (${kan.join()})`);
  await page.click('#appjul .jd[data-lucka="2"]', { force: true });
  await page.click('#appjul .jd[data-lucka="3"]', { force: true });
  ok((await jul(page)).gavor?.join() === '1,2,3', `dag 3: luckorna ${(await jul(page)).gavor?.join()}`);
  await page.screenshot({ path: path.join(SHOTS, 'jul-5-tagit-igen.png') });
  // dag 6: lucka 4 och 5 missade – bara gårdagens (5) går att ta igen
  await satDag(page, '2026-12-25');
  await page.evaluate(() => window.__jul.visa());
  const kan6 = await page.$$eval('#appjul .jd.idag', (e) => e.map((x) => x.dataset.lucka));
  ok(kan6.join() === '5,6', `dag 6: bara gårdagen tas igen (${kan6.join()})`);
  await stang(page);
  // länken imperium://jul
  await page.evaluate(() => window.__appUrlOpen({ url: 'imperium://jul' }));
  await page.waitForTimeout(800);
  ok(await page.evaluate(() => document.querySelector('#appjul')?.classList.contains('show')), 'länken imperium://jul öppnar kalendern');
  ok(!sidfel.length, `luckorna: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// ---- 3. engelska + nyårsafton ----
{
  const { ctx, page, sidfel } = await sida('2026-12-31', 'en');
  await page.waitForTimeout(2000);
  await stang(page);
  await page.click('#btnJul', { force: true });   // knappen pulserar när en lucka väntar
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, 'jul-6-en.png') });
  ok(await page.$('#appjul .jd.idag[data-lucka="12"]'), 'nyårsafton: lucka 12 går att öppna');
  ok(!sidfel.length, `engelska: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// ---- 4. efter nyår: allt borta ----
{
  const { ctx, page, sidfel } = await sida('2027-01-02');
  ok(!(await page.$('#btnJul')) && !(await page.evaluate(() => !!document.querySelector('#menu > .julsno'))), 'efter nyår: ingen knapp och ingen snö');
  ok(!sidfel.length, `efter nyår: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

await browser.close();
srv.close();
console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT');
process.exit(fel ? 1 : 0);
