// Släpp webbspelets version till iPhone-appen som självuppdatering (inget nytt App Store-bygge):
//   1. Höj VERSION i v4/js/main.js och committa som vanligt.   2. node tools/slapp.mjs "Vad som är nytt"
// Skriptet bygger paketet (app/paket.mjs), skriver version.json, committar och pushar. Appen hämtar det i bakgrunden och byter vid
// nästa kallstart. --prova bygger i tools/out/paket och publicerar aldrig. --minapp 1.7 = paketet behöver tillägg från app 1.7.
// Medan en version ligger hos App Review stoppar skriptet sig självt (regeln i appstore.md).
// Når bara appar som är byggda med app/www-app/appupdate.js (1.6.4 och äldre har den inte).
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), a = process.argv.slice(2);
const PROVA = a.includes('--prova'), mi = a.indexOf('--minapp'), minApp = mi < 0 ? undefined : a.splice(mi, 2)[1], title = a.filter((x) => x !== '--prova')[0] || '';
const kor = (c, x, o = {}) => execFileSync(c, x, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8, ...o });
if (!PROVA) {
  let lage = ''; try { lage = kor(process.execPath, ['app/tools/asc-app.mjs', 'koll']); } catch { /* stoppas nedan */ }
  const hinder = !/^\s*version \S+ [A-Z_]+ /m.test(lage) ? 'läget i App Store Connect gick inte att läsa' : /^\s*version \S+ (WAITING_FOR_REVIEW|IN_REVIEW) /m.test(lage) ? 'en version ligger hos App Review, släpp när den är godkänd' : '';
  if (hinder) { console.error(`STOPP: ${hinder}.`); process.exit(1); }
  if (kor('git', ['status', '--porcelain', '--', 'v4', 'app/www-app', 'app/vendor', 'app/build.mjs', 'app/tools/i18n'])) { console.error('STOPP: det finns ändringar som inte är committade i spelet.'); process.exit(1); }
}
const ut = kor(process.execPath, ['app/paket.mjs', PROVA ? 'tools/out/paket' : 'app-paket'], { stdio: ['ignore', 'pipe', 'inherit'] });
process.stdout.write(ut);
const { version, manifest, sha256 } = JSON.parse(ut.trim().split('\n').pop());
if (PROVA) process.exit(0);
fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify({ version, title, manifest, sha256, ...(minApp ? { minApp } : {}) }, null, 2) + '\n');
kor('git', ['add', '-A', 'app-paket', 'version.json'], { stdio: 'inherit' });
kor('git', ['commit', '-q', '-m', `chore(release): ${version} som självuppdatering${title ? ' – ' + title : ''}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, '--', 'app-paket', 'version.json'], { stdio: 'inherit' });
kor('git', ['push', '-q', 'origin', 'HEAD:main'], { stdio: 'inherit' });
console.log(`✓ ${version}: Pages om ~1 min, appen hämtar i bakgrunden och byter vid nästa kallstart`);
