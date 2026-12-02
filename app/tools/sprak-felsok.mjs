// Felsökning av ett språk: öppnar appen på ?lang=<id>, startar solospelet och skriver ut sidfel och konsolfel.
//   node app/tools/sprak-felsok.mjs xx
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const lang = process.argv[2] || 'xx';
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const browser = await chromium.launch({ args: ['--use-angle=d3d11'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => console.log('SIDFEL', e.stack?.split('\n').slice(0, 4).join(' | ')));
page.on('response', (r) => { if (r.status() >= 400) console.log('404', r.url()); });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('KONSOL', m.type(), m.text().slice(0, 300)); });
await page.goto(`http://localhost:${srv.address().port}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
await page.click('#btnSolo').catch((e) => console.log('btnSolo', e.message));
await page.waitForTimeout(8000);
console.log(await page.evaluate(() => ({ lang: window.IM_LANG, land: window.__imperium?.globe?.countries?.length, sverige: window.__imperium?.globe?.getCountry?.('752')?.name, stader: Object.keys(window.IMPERIUM?.cities || {}).length })));
await browser.close();
srv.close();
