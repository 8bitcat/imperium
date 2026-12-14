// Prov av Game Center-delen (www-app/gamecenter.js): knapparna, tyst inloggning, prestationerna och topplistorna.
// Capacitor är en attrapp där GameCenter räknar anropen. Slutkod 0 = ALLT GRÖNT. Skärmbild i .smoke/gc-*.png.
//   node app/tools/gamecenter-test.mjs      (kör node app/build.mjs först)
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
if (!fs.existsSync(path.join(WWW, 'app', 'gamecenter.js'))) throw new Error('app/www saknar gamecenter.js – kör node app/build.mjs');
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
const browser = await chromium.launch();
let fel = 0;
const ok = (v, t) => { console.log(`${v ? '✓' : '✗'} ${t}`); if (!v) fel++; };

const ATTRAPP = (inloggad) => {
  window.__gc = { signIn: 0, show: 0, ach: [], lb: [] };
  window.Capacitor = {
    isNativePlatform: () => true,
    Plugins: {
      InAppReview: { requestReview: () => Promise.resolve() },
      App: { addListener: () => Promise.resolve({ remove() {} }), getLaunchUrl: () => Promise.resolve({}) },
      GameCenter: {
        signIn: () => { window.__gc.signIn++; return Promise.resolve({ inloggad }); },
        show: () => { window.__gc.show++; return Promise.resolve(inloggad ? { ok: true } : { ok: false, inloggad: false }); },
        reportAchievement: (o) => { window.__gc.ach.push(o.id); return Promise.resolve({ ok: true }); },
        submitScore: (o) => { window.__gc.lb.push([o.leaderboardId, o.score]); return Promise.resolve({ ok: true }); },
      },
    },
  };
  try { localStorage.setItem('imperium.app.svit', JSON.stringify({ dagar: 8, basta: 8 })); localStorage.setItem('imperium.app.jul', JSON.stringify({ gavor: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] })); } catch { /* */ }
};

async function sida(inloggad, lang = 'sv') {
  const ctx = await browser.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  await ctx.addInitScript(ATTRAPP, inloggad);
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  const sidfel = [];
  page.on('pageerror', (e) => sidfel.push(e.message));
  await page.goto(`${BAS}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btnGC', { state: 'attached' });
  await page.waitForTimeout(1500);
  return { ctx, page, sidfel };
}

{ // inloggad: knappar, inloggning, svit/jul direkt, sedan ett rike
  const { ctx, page, sidfel } = await sida(true);
  await page.evaluate(() => document.querySelectorAll('.overlay.show').forEach((o) => { if (o.id !== 'menu') o.classList.remove('show'); }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, 'gc-start.png') });
  ok(await page.evaluate(() => document.querySelector('#btnBetyg')?.nextElementSibling?.id === 'btnGC'), 'GAME CENTER står direkt efter BETYGSÄTT i startmenyn');
  ok(await page.evaluate(() => document.querySelector('#appmeny [data-g="betyg"]')?.nextElementSibling?.dataset.g === 'gc'), 'GAME CENTER står efter BETYGSÄTT i ☰-menyn');
  ok(await page.evaluate(() => window.__gc.signIn >= 1), 'tyst inloggning vid start');
  await page.waitForTimeout(500);
  const a1 = await page.evaluate(() => window.__gc);
  ok(a1.ach.includes('imperium.ach.svit_7') && !a1.ach.includes('imperium.ach.svit_30'), 'svit 8 dagar → «En vecka i rad», inte månaden');
  ok(a1.ach.includes('imperium.ach.julfreden'), 'tolv julgåvor → Julfreden');
  ok(a1.lb.some(([id, v]) => id === 'imperium.lb.langsta_svit' && v === 8), 'längsta svit 8 till topplistan');
  // ett påhittat rike: hemland Sverige + 10 länder, 3 år, 12 forskningsnivåer, 10 lagändringar, 26 byggnader
  await page.evaluate(() => {
    const claims = { 752: {} };
    ['578', '208', '246', '233', '428', '440', '616', '276', '528', '056'].forEach((c) => { claims[c] = {}; });
    window.IMPERIUM = { mode: 'solo', solo: { res: {}, home: '752', claims, nation: { research: { a: 5, b: 4, c: 3 } },
      clock: { day: 365 }, lawLog: new Array(10).fill({}), cityB: { '752:0': new Array(20).fill('x'), '578:0': new Array(6).fill('x') } } };
  });
  await page.evaluate(() => window.__imperiumGC.vakt());
  await page.waitForTimeout(300);
  const a2 = await page.evaluate(() => window.__gc);
  for (const x of ['forsta_landet', 'land_5', 'land_10', 'ar_1', 'forskning_10', 'lagar_10', 'byggnader_25']) ok(a2.ach.includes('imperium.ach.' + x), `prestation ${x}`);
  for (const x of ['land_25', 'ar_10', 'europa', 'svit_30']) ok(!a2.ach.includes('imperium.ach.' + x), `inte ${x}`);
  ok(a2.lb.some(([id, v]) => id === 'imperium.lb.storsta_imperiet' && v === 11), 'största imperiet 11 länder');
  ok(a2.lb.some(([id, v]) => id === 'imperium.lb.ar_vid_makten' && v === 3), 'tre år vid makten');
  // en prestation rapporteras bara en gång, och topplistan bara när resultatet blir bättre
  const fore = a2.ach.length + a2.lb.length;
  await page.evaluate(() => window.__imperiumGC.vakt());
  await page.waitForTimeout(300);
  const a3 = await page.evaluate(() => window.__gc);
  ok(a3.ach.length + a3.lb.length === fore, 'inget skickas två gånger');
  // hela Europa
  await page.evaluate(() => { for (const c of window.__imperiumGC.EUROPA) window.IMPERIUM.solo.claims[c] = {}; });
  await page.evaluate(() => window.__imperiumGC.vakt());
  await page.waitForTimeout(300);
  ok((await page.evaluate(() => window.__gc.ach)).includes('imperium.ach.europa'), 'hela Europa → Herre över Europa');
  await page.evaluate(() => { document.querySelectorAll('.overlay.show').forEach((o) => o.classList.remove('show')); document.querySelector('#btnGC').click(); });
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => window.__gc.show === 1), 'knappen öppnar Game Center');
  await page.screenshot({ path: path.join(SHOTS, 'gc-meny.png') });
  ok(!sidfel.length, `inga sidfel ${sidfel.join(' | ')}`);
  await ctx.close();
}
{ // inte inloggad: inget skickas, knappen säger var man loggar in (på engelska)
  const { ctx, page, sidfel } = await sida(false, 'en');
  await page.waitForTimeout(500);
  const a = await page.evaluate(() => window.__gc);
  ok(!a.ach.length && !a.lb.length, 'utan inloggning skickas ingenting');
  await page.evaluate(() => { document.querySelectorAll('.overlay.show').forEach((o) => o.classList.remove('show')); document.querySelector('#btnGC').click(); });
  await page.waitForTimeout(400);
  const msg = await page.evaluate(() => document.querySelector('#appmsg')?.textContent || '');
  ok(/GAME CENTER/.test(msg) && /SETTINGS/.test(msg), `meddelandet om inloggning, översatt: «${msg}»`);
  ok(!sidfel.length, `inga sidfel ${sidfel.join(' | ')}`);
  await ctx.close();
}
await browser.close();
srv.close();
console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT');
process.exit(fel ? 1 : 0);
