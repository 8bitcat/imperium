// Hur mycket av det som syns blir översatt? Öppnar appen på låtsasspråket xx («text»), startar ett solospel och går
// igenom menyn, butiken, nationens alla flikar, städerna, en händelse och forskningen. Listar synliga texter utan «»
// – de har extraheraren missat (eller de är namn/siffror). Kör node app/build.mjs + sprak-test.mjs (skriver xx.js) först.
//   node app/tools/sprak-tackning.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
// varje textbit mellan taggarna får «», så att också texten inne i en HTML-mall syns som översatt
const pseudo = (k) => (/<[^>]+>/.test(k) ? k.replace(/(^|>)([^<]+)/g, (m, a, t) => a + (/[A-Za-zÅÄÖåäö]/.test(t) ? '«' + t + '»' : t)) : '«' + k + '»');
const nycklar = JSON.parse(fs.readFileSync(path.join(APP, 'tools', 'i18n', 'nycklar.json'), 'utf8'));
const xx = {}; for (const k of Object.keys(nycklar)) xx[k] = pseudo(k);
fs.writeFileSync(path.join(WWW, 'i18n', 'xx.js'), `window.__I18N(${JSON.stringify(xx)});\n`);
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const browser = await chromium.launch({ args: ['--use-angle=d3d11'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const fel = [];
page.on('pageerror', (e) => fel.push(e.message));
// appens egna rutor (sviten, notisfrågan, nytt i appen) skulle annars ligga över knapparna (som i sprak-test.mjs)
await page.addInitScript(() => setInterval(() => { for (const id of ['appsvit', 'appnotisfraga', 'appnytt']) document.getElementById(id)?.classList.remove('show'); }, 50));
await page.goto(`http://localhost:${srv.address().port}/?lang=xx`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);

const missar = new Map();
async function samla(var_) {
  const ut = await page.evaluate(() => {
    const r = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const el = n.parentElement;
      if (!el || !el.offsetParent || ['SCRIPT', 'STYLE'].includes(el.nodeName)) continue;
      const t = n.nodeValue.trim();
      if (!t || /[«»]/.test(t)) continue;
      // text som någon «»-förälder redan omsluter (t.ex. <b> inne i en översatt mall) räknas inte
      if (/[«»]/.test(el.closest('div,p,li,button,td,section,span')?.textContent || '')) continue;
      if (/[A-Za-zÅÄÖåäö]{3,}/.test(t)) r.push(t.slice(0, 100));
    }
    return r;
  });
  for (const t of ut) if (!missar.has(t)) missar.set(t, var_);
}
const klick = (sel, text) => page.evaluate(([sel, text]) => {
  const b = [...document.querySelectorAll(sel)].find((x) => x.offsetParent && (!text || x.textContent.includes(text)));
  if (b) b.click(); return !!b;
}, [sel, text]);

await samla('menyn');
await klick('#btnShop'); await page.waitForTimeout(500); await samla('butiken'); await klick('#abclose');
await page.click('#btnSolo');
await page.waitForFunction(() => Object.keys(window.IMPERIUM?.cities || {}).length > 0, null, { timeout: 90000 });
await page.waitForTimeout(2000);
await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
await page.waitForTimeout(600); await samla('landrutan');
await page.click('#claimbtn');
await page.waitForSelector('#factionpick.show'); await samla('fraktionerna');
await page.click('#factionlist .cbcard');
await page.waitForTimeout(1500);
await page.evaluate(() => { const s = window.IMPERIUM; if (s.solo?.clock) s.solo.clock.paused = true; const I = window.__imperium; for (let i = 0; i < 30; i++) I.tickDay(); });
await page.evaluate(() => ['#eventovl', '#modovl'].forEach((o) => document.querySelector(o)?.classList.remove('show')));
await samla('spelet');
await page.evaluate(() => { const I = window.__imperium; I.openEventDialog(I.eventInstance ? I.eventInstance(I.EVENTS[5]) : I.EVENTS[5]); });
await page.waitForTimeout(400); await samla('händelsen');
await page.evaluate(() => document.querySelector('#eventovl')?.classList.remove('show'));
await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
await page.waitForTimeout(400); await samla('hemlandet');
// nationspanelen: alla flikar
const natKnapp = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && /NATION/.test(x.textContent)); if (b) { b.click(); return true; } return false; });
await page.waitForTimeout(800);
if (natKnapp) {
  const flikar = await page.evaluate(() => [...document.querySelectorAll('#nation button')].filter((b) => b.offsetParent).map((b, i) => i));
  for (const i of flikar.slice(0, 40)) {
    await page.evaluate((i) => { const b = [...document.querySelectorAll('#nation button')].filter((b) => b.offsetParent)[i]; if (b && !/STÄNG|«STÄNG»/.test(b.textContent)) b.click(); }, i);
    await page.waitForTimeout(250);
    await samla(`nationen flik ${i}`);
  }
}
await page.evaluate(() => document.querySelectorAll('.overlay.show').forEach((o) => o.classList.remove('show')));
await page.evaluate(() => window.__imperium.openCityPanel?.('752'));
await page.waitForTimeout(500); await samla('städerna');

console.log(`${missar.size} synliga texter utan översättning:`);
for (const [t, v] of missar) console.log(`  [${v}] ${t}`);
if (fel.length) console.log('sidfel:', [...new Set(fel)].slice(0, 8).join(' | '));
await browser.close();
srv.close();
