// Före- och efterbilder till omritningen (OMRITNING.md), i 390×844.
//   node tools/omritning-foto.mjs <fore|efter> <web|strid|rymd|app> [--rot <repots mapp>] [--bara a,b]
// Bilderna hamnar i tools/out/omritning/<scen>-<fas>.png. Delarna går att köra samtidigt.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const HAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [fas, del] = process.argv.slice(2);
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ROT = arg('--rot') || HAR, BARA = arg('--bara')?.split(',');
const UT = path.join(HAR, 'tools/out/omritning'); fs.mkdirSync(UT, { recursive: true });
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const BAS = del === 'app' ? path.join(ROT, 'app/www') : ROT;
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, s) => {
  const p = path.join(BAS, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const URL0 = `http://localhost:${srv.address().port}${del === 'app' ? '/' : '/v4/'}`;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' });
await ctx.addInitScript(() => { let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); });
const page = await ctx.newPage();
const fel = []; page.on('pageerror', (e) => fel.push(e.message));
const vila = (ms) => page.waitForTimeout(ms);
const med = (n) => !BARA || BARA.some((b) => n.startsWith(b));
const foto = async (n, el) => {
  if (!med(n)) return;
  await page.evaluate(() => document.querySelectorAll('.toast, #appjul').forEach((t) => t.remove()));
  const f = path.join(UT, `${n}-${fas}.png`);
  el ? await page.locator(el).screenshot({ path: f }) : await page.screenshot({ path: f });
};
const stang = () => page.evaluate(() => ['#eventovl', '#modovl', '#chooser', '#bresult', '#demands', '#blocask', '#flagpick', '#waralert'].forEach((o) => document.querySelector(o)?.classList.remove('show')));
if (del === 'app') await page.addInitScript(() => { const i = new Date().toISOString().slice(0, 10); localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] })); localStorage.setItem('imperium.jul.visad', i); addEventListener('DOMContentLoaded', () => { document.documentElement.style.setProperty('--sat', '47px'); document.documentElement.style.setProperty('--sab', '34px'); }); });
await page.goto(URL0, { waitUntil: 'domcontentloaded' });
await vila(1800);

if (del === 'strid') {
  await page.setViewportSize({ width: 390, height: 1200 });   // hela duken i bild, sidan är fast i fönstrets höjd
  await page.evaluate(() => { document.body.innerHTML = '<div id="duk" style="display:flex;flex-direction:column;gap:6px;background:#04080f;width:390px"></div>'; });
  const visa = (o) => page.evaluate(async (o) => {
    const { BattleA } = await import(new URL('js/battleA.js', location.href).href);
    const U = await import(new URL('js/units.js', location.href).href);
    const A = await import(new URL('js/aliens-art.js', location.href).href);
    const { FACTIONS } = await import(new URL('js/factions.js', location.href).href);
    const F = FACTIONS[o.fak || 'jarngardet'];
    U.applyFaction(F);
    U.setEnemySkin(o.art ? { tile: (t, f) => A.alienTile(o.art, t, f), big: (t, f) => A.alienBig(o.art, t, f) } : null);
    if (o.art) for (const t of U.UNIT_ORDER) { A.alienTile(o.art, t, -1); A.alienBig(o.art, t, -1); }
    await new Promise((r) => setTimeout(r, 350));
    const duk = document.querySelector('#duk'); duk.innerHTML = '';
    const ny = () => { const c = document.createElement('canvas'); c.style.cssText = 'width:390px;image-rendering:pixelated'; duk.append(c); return c; };
    const mk = (hp) => U.UNIT_ORDER.map((type) => ({ type, hp }));
    const kart = ny(), dummy = document.createElement('canvas'), kel = document.createElement('div');
    const b = new BattleA({ canvas: kart, klinchCanvas: dummy, klinchEl: kel, biome: o.biom, atk: mk(10), def: mk(8), seed: o.seed || 11, urban: !!o.urban, mapId: o.mapId || null, kenneyRow: F.kenneyRow, faction: o.fak || 'jarngardet', setStatus() {}, onEnd() {} });
    cancelAnimationFrame(b._raf); b._frame = () => {}; b._draw(0);
    for (const t of o.kl || []) {
      const k = ny(); k.width = dummy.width; k.height = dummy.height; b.kcv = k; b.kctx = k.getContext('2d');
      b.klinch = { att: b.units.find((u) => u.side === 0 && u.type === t), def: b.units.find((u) => u.side === 1 && u.type === t), dA: 4, dD: 2, t0: 1000, dur: 3000, fart: 1, resolve() {} };
      b._drawKlinch(1000 + (o.nar || 300));
    }
    b.done = true;
  }, o);
  for (const biom of ['GRAS', 'SNO', 'OKEN', 'DJUNGEL', 'SAVANN', 'TAIGA', 'HOGLAND', 'STEPP']) if (med('strid-' + biom)) { await visa({ biom, kl: ['TANK', 'INF'] }); await foto('strid-' + biom.toLowerCase(), '#duk'); }
  for (const [i, seed] of [3, 14, 29].entries()) if (med('stad')) { await visa({ biom: ['GRAS', 'OKEN', 'TAIGA'][i], seed, urban: true, kl: ['MEK'] }); await foto('stad-' + (i + 1), '#duk'); }
  for (const [biom, art] of [['MANE', 'xhol'], ['MARS', 'karmin'], ['VENUS', 'vesper']]) if (med('art')) { await visa({ biom, art, kl: ['INF', 'MEK', 'TANK', 'HELI', 'JAKT'] }); await foto('art-' + art, '#duk'); }
  for (const fak of ['jarngardet', 'vintergardet', 'askgardet', 'stjarnsamvaldet', 'skuggkaren', 'sollegionen', 'vargharen']) if (med('fraktion')) { await visa({ biom: 'GRAS', fak, kl: ['INF', 'MEK', 'TANK', 'HELI', 'JAKT'], nar: 950 }); await foto('fraktion-' + fak, '#duk'); }
} else {
  await page.evaluate(() => document.querySelector('#appjul')?.remove());
  await foto(del + '-meny');
  await page.evaluate(() => document.querySelector('#btnSolo').click());
  await page.waitForFunction(() => Object.keys(window.IMPERIUM?.cities || {}).length > 0, null, { timeout: 60000 });
  await vila(2500);
  await page.evaluate(() => { document.querySelector('#appguide .hoppa, #guidehoppa')?.click(); window.__guide?.stang?.(); document.querySelector('#appguide')?.remove(); });
  await page.evaluate(() => { const g = window.IMPERIUM.globe; g.autoRotate = false; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await vila(1800); await foto(del + '-land');
  await page.evaluate(() => document.querySelector('#claimbtn').click()); await vila(600); await foto(del + '-fraktion');
  await page.evaluate(() => document.querySelector('#factionlist .cbcard').click()); await vila(600);
  await page.evaluate(() => { const s = window.IMPERIUM; s.solo.clock.paused = true; for (let i = 0; i < 24; i++) { s.debug.tickDay(); if (i % 4 === 0) s.debug.aiTick(); } });
  await stang(); await vila(300); await stang();
  if (del === 'rymd') {
    for (const k of ['earth', 'moon', 'mars', 'venus']) { await page.evaluate((k) => window.__imperium.space.open(k === 'earth' ? null : k), k).catch(() => {}); await vila(1600); await foto('rymd-' + k); }
  } else {
    await page.evaluate(() => { document.querySelector('#infoclose')?.click(); const g = window.IMPERIUM.globe; g.animateTo([18, 52], 1.0, 10); g.setDayFloat?.(4.2); }); await vila(1500); await foto(del + '-glob');
    await page.evaluate(() => window.IMPERIUM.globe.animateTo([14, 50], 3.2, 10)); await vila(1500); await foto(del + '-glob-nara');
    if (med(del + '-arme')) { await page.evaluate(() => { const g = window.IMPERIUM.globe, C = { INF: 3, TANK: 2, HELI: 1 }; window.__spar = [g.army, g.garrisons, g.countryArmies, g.movingArmies, g.warZones, g._fireworks];
      g.army = { ll: [15, 47], color: '#ff4f4f', comp: { INF: 4, MEK: 2, TANK: 3 }, warn: true };
      g.garrisons = [{ ll: [18, 59.3], a2: 'SE', color: '#ff4f4f', comp: { INF: 5 } }]; g.countryArmies = [{ ll: [30, 50.4], a2: 'UA', color: '#6db4ff', comp: C }, { ll: [2.3, 48.8], a2: 'FR', color: '#59ffa8', n: 12 }];
      g.movingArmies = [{ start: performance.now() - 50000, dur: 100000, interp: d3.geoInterpolate([-3.7, 40.4], [12.5, 41.9]), a2: 'ES', color: '#ffb02e', comp: { INF: 2, JAKT: 1 }, units: [] }];
      g.warZones = [{ ll: [10, 53] }, { ll: [21, 37] }]; g._fireworks = [{ ll: [18, 59.3], born: performance.now(), until: 1e12 }]; }); await vila(1500); await foto(del + '-arme');
      await page.evaluate(() => { const g = window.IMPERIUM.globe; [g.army, g.garrisons, g.countryArmies, g.movingArmies, g.warZones, g._fireworks] = window.__spar; }); }
    await page.evaluate(() => document.querySelector('#tgTerrain')?.click()); await vila(900); await foto(del + '-terrang'); await page.evaluate(() => document.querySelector('#tgTerrain')?.click());
    if (del === 'web') { await page.evaluate(() => { document.querySelector('#tg3d')?.click(); window.IMPERIUM.globe.animateTo([18, 52], 1.0, 10); }); await vila(2200); await foto('web-3d'); await page.evaluate(() => document.querySelector('#tg3d')?.click()); }
    await page.evaluate(() => window.__imperium.openCityPanel('752')); await vila(600); await foto(del + '-stader');
    await page.evaluate(() => { document.querySelector('#citypanel .close, #cityclose')?.click(); const p = document.querySelector('#citypanel'); if (p) p.style.display = 'none'; });
    await page.evaluate(() => document.querySelector('#nationbtn').click()); await vila(500);
    for (const t of await page.$$eval('.nattab', (e) => e.map((x) => x.dataset.tab))) { if (!med(del + '-nation-' + t)) continue; await page.evaluate((t) => document.querySelector(`.nattab[data-tab="${t}"]`).click(), t); await stang(); await vila(350); await foto(del + '-nation-' + t); }
  }
}
if (fel.length) console.log('FEL', [...new Set(fel)].slice(0, 6));
console.log('klar', del);
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 2500))]); process.exit(0);
