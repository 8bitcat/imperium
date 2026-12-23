// Ritar app/ikon/glob3d.png (1024×1024) ur webbspelets 3D-klot, utan etiketter och knappar. Kör sedan app/tools/ikon.py.
//   node app/tools/ikon-glob.mjs [zoom=0.9]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, s) => { const p = path.join(ROT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
await new Promise((r) => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
await p.goto(`http://localhost:${srv.address().port}/v4/`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await p.evaluate(() => document.querySelector('#btnSolo').click());
await p.waitForFunction(() => Object.keys(window.IMPERIUM?.cities || {}).length > 0, null, { timeout: 60000 });
await p.waitForTimeout(1500);
await p.evaluate((z) => {
  const g = window.IMPERIUM.globe; g.autoRotate = false; g.setMode3D(true); g.setDayFloat?.(4.6);
  g._drawLabels = () => {}; g.animateTo([22, 24], z, 10);
  const s = document.createElement('style'); s.textContent = 'body > *:not(:has(canvas)):not(canvas) { display: none !important; } body::before, body::after { display: none !important; }'; document.head.append(s);
}, Number(process.argv[2]) || 0.9);
await p.waitForTimeout(3000);
await p.screenshot({ path: path.join(ROT, 'app/ikon/glob3d.png') });
console.log('klart'); process.exit(0);
