// Spelpaketet till iPhone-appen (självuppdateringen, app/www-app/appupdate.js): bygger app/www och skriver fillistan
// app-paket/imperium-<version>.json = [[filnamn, sha256, adress på Pages], …]. En fil som ligger byte för byte likadan i repot
// (3D-modellerna, flaggorna, bilderna) hämtas därifrån. De övriga packas med brotli i app-paket/f/<sha>.br, som tillägget packar
// upp (filnamnet får .br). Telefonen hämtar bara det som skiljer sig från appen den redan har.
//   node app/paket.mjs [mapp]     mapp = app-paket (standard) eller en provmapp. Sista raden: { manifest, sha256 } som JSON
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto';
import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const APP = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(APP, '..'), WWW = path.join(APP, 'www');
const UT = path.resolve(ROOT, process.argv[2] || 'app-paket'), F = path.join(UT, 'f');
const V = fs.readFileSync(path.join(ROOT, 'v4/js/main.js'), 'utf8').match(/export const VERSION = '([^']+)'/)[1];
const sha = (b, a = 'sha256') => crypto.createHash(a).update(b).digest('hex');
execFileSync(process.execPath, [path.join(APP, 'build.mjs')], { stdio: 'inherit' });
if (!fs.readFileSync(path.join(WWW, 'index.html'), 'utf8').includes(`"version":"${V}"`)) throw new Error('app/www/index.html saknar IM_APP.version ' + V);
// det som är incheckat, efter git-hash (git räknar på innehållet som Pages publicerar, inte på CRLF i Windows)
const repo = new Map();
for (const rad of execFileSync('git', ['ls-tree', '-r', 'HEAD', '--', 'v4', 'app/vendor'], { cwd: ROOT, maxBuffer: 1e8, encoding: 'utf8' }).split('\n')) {
  const m = rad.match(/^\S+ blob (\w+)\t([\x20-\x7e]+)$/); if (m && !m[2].startsWith('"') && !/(^|\/)[_.#~]/.test(m[2])) repo.set(m[1], m[2]);   // (Pages hoppar över namn som börjar med _ och .)
}
const gitHash = (b) => sha(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b]), 'sha1');
fs.mkdirSync(F, { recursive: true });
const lista = []; let nya = 0, byte = 0, delade = 0;
(function ga(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const p = path.join(dir, e.name); if (e.isDirectory()) { ga(p); continue; }
    const b = fs.readFileSync(p), namn = path.relative(WWW, p).split(path.sep).join('/'), h = sha(b), iRepo = repo.get(gitHash(b));
    if (iRepo) { delade++; lista.push([namn, h, iRepo.split('/').map(encodeURIComponent).join('/')]); continue; }
    const f = path.join(F, h.slice(0, 24) + '.br');
    if (!fs.existsSync(f)) { fs.writeFileSync(f, zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } })); nya++; }
    byte += fs.statSync(f).size;
    lista.push([namn + '.br', h, 'app-paket/f/' + path.basename(f)]);
  }
})(WWW);
if (!lista.some((x) => x[0] === 'index.html.br')) throw new Error('index.html saknas');
const buf = Buffer.from(JSON.stringify(lista)), namn = `imperium-${V}.json`;
fs.writeFileSync(path.join(UT, namn), buf);
// städa: filerna till den här och den förra versionen ligger kvar (en telefon kan hålla på att hämta den förra)
const listor = fs.readdirSync(UT).filter((f) => /^imperium-.*\.json$/.test(f) && f !== namn).sort((a, b) => fs.statSync(path.join(UT, b)).mtimeMs - fs.statSync(path.join(UT, a)).mtimeMs);
for (const f of listor.splice(1)) fs.rmSync(path.join(UT, f));
const behall = new Set([namn, ...listor].flatMap((f) => JSON.parse(fs.readFileSync(path.join(UT, f), 'utf8')).map((x) => path.basename(x[2]))));
for (const f of fs.readdirSync(F)) if (!behall.has(f)) fs.rmSync(path.join(F, f));
console.log(`paket ${V}: ${lista.length} filer, ${delade} ligger redan i repot, ${lista.length - delade} packade (${(byte / 1e6).toFixed(1)} MB, ${nya} nya)`);
console.log(JSON.stringify({ version: V, manifest: `app-paket/${namn}`, sha256: sha(buf) }));
