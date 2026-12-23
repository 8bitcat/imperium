// Prov av självuppdateringen (app/www-app/appupdate.js): kör app/www med låtsad iPhone-brygga och låtsat släpp. Allt besvaras lokalt.
//   node tools/slapp.mjs --prova && node tools/uppdateringsprov.mjs
// 1. varje fil i fillistan finns och har rätt sha256 (som i git, det Pages publicerar)   2. nyare version hämtas och ställs på nästa kallstart
// 3. samma eller äldre version, fel sha256 och för högt minApp hämtar inget. Slutkod 0 = allt grönt.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), WWW = path.join(ROOT, 'app/www'), P = path.join(ROOT, 'tools/out/paket');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'); let fel = 0; const ok = (v, t) => { console.log(`${v ? '✓' : '✗'} ${t}`); if (!v) fel++; };
const NU = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8').match(/IM_APP = \{[^\n]*?"version":"([^"]+)"/)[1];
const lista = fs.readFileSync(path.join(P, `imperium-${NU}.json`)), filer = JSON.parse(lista);
const daliga = filer.filter(([namn, h, url]) => { try { const b = fs.readFileSync(url.startsWith('app-paket/') ? path.join(P, url.slice(10)) : path.join(ROOT, decodeURIComponent(url))); if (sha(namn.endsWith('.br') ? zlib.brotliDecompressSync(b) : b) === h) return false; return url.startsWith('app-paket/') || sha(execFileSync('git', ['show', `HEAD:${decodeURIComponent(url)}`], { cwd: ROOT, maxBuffer: 1e8 })) !== h; } catch { return true; } });
ok(!daliga.length, `${filer.length} filer i fillistan har rätt sha256${daliga.length ? ' UTOM ' + daliga.slice(0, 5).map((x) => x[0]) : ''}`);
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => srv.listen(0, r)); const BAS = `http://localhost:${srv.address().port}`, br = await chromium.launch();
const [a, b, c] = NU.split('.').map(Number), NY = `${a}.${b + 1}.0`, M = { manifest: `app-paket/imperium-${NY}.json`, sha256: sha(lista) };
for (const [vad, v, ska] of [['nyare version', { version: NY, ...M }, true], ['samma version', { version: NU, ...M }, false], ['äldre version', { version: `${a}.${b - 1}.9`, ...M }, false], ['utan fillista', { version: NY }, false], ['fel sha256', { version: NY, ...M, sha256: 'a'.repeat(64) }, false], ['kräver nyare app', { version: NY, ...M, minApp: '9.0' }, false]]) {
  const p = await br.newPage({ viewport: { width: 390, height: 844 } }), hamtat = [];
  await p.route('**/*', (r) => { const u = r.request().url(), H = { 'access-control-allow-origin': '*' }; if (u.startsWith(BAS)) return r.continue(); if (u.includes('/imperium/version.json')) { hamtat.push(u); return r.fulfill({ json: v, headers: H }); } if (u.includes('/app-paket/')) return r.fulfill({ body: lista, headers: H }); return r.abort(); });
  await p.addInitScript(() => { window.anrop = []; const U = {}; for (const n of ['notifyAppReady', 'list', 'current', 'download', 'setMultiDelay', 'next']) U[n] = async (x) => { window.anrop.push([n, x]); return n === 'list' ? { bundles: [] } : n === 'current' ? { native: '1.7' } : { id: 'p1' }; };
    const tom = new Proxy({}, { get: (_, n) => (n === 'then' ? undefined : async () => ({})) }); window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({ CapacitorUpdater: U }, { get: (o, n) => o[n] || tom }) }; });
  await p.goto(BAS + '/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForFunction(() => window.__appupdate, null, { timeout: 120000 });
  await p.evaluate(() => window.__appupdate.leta());
  const x = await p.evaluate(() => window.anrop), d = x.find((y) => y[0] === 'download')?.[1], namn = x.map((y) => y[0]);
  const rad = ska ? d?.version === NY && d.manifest.length === filer.length && d.manifest.every((f) => f.download_url.startsWith('https://8bitcat.github.io/imperium/')) && x.some((y) => y[0] === 'setMultiDelay' && y[1].delayConditions[0].kind === 'kill') && x.some((y) => y[0] === 'next' && y[1].id === 'p1') : !d && !namn.includes('next');
  ok(rad && namn[0] === 'notifyAppReady' && hamtat.length > 0, `${vad} (${v.version}, i telefonen ${NU}): ${namn.join(' → ')}`); await p.close();
}
await br.close(); srv.close(); process.exit(fel ? 1 : 0);
