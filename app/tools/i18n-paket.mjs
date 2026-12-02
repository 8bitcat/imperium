// Delar texterna som saknar översättning i paket för översättarna: tools/i18n/del/<nn>.json = [nyckel, …]
//   paket 00 = kärnan (menyer, knappar, begrepp: index.html, main.js, app/*, statistiken, forskningen, lagarnas namn …).
//   Det översätts först och ger språkets ordlista (tools/i18n/ordlista.<id>.json) som de andra paketen följer.
//   Resten i filordning (en händelsefil hålls ihop), högst MAX tecken per paket.
//   node app/tools/i18n-paket.mjs [--max 80000]     (kör node app/build.mjs först; skriver om del/ helt)
//   node app/tools/i18n-paket.mjs --saknas <id>     paket med bara det som saknas för ett språk → del/<id>-saknas-<nn>.json
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const I18N = path.join(path.dirname(fileURLToPath(import.meta.url)), 'i18n');
const nycklar = JSON.parse(fs.readFileSync(path.join(I18N, 'nycklar.json'), 'utf8'));
const mi = process.argv.indexOf('--max');
const MAX = mi > 0 ? +process.argv[mi + 1] : 80000;
const KARNA = /^(index\.html|app\/|js\/(main|statistics|stats|research|ideologies|modifiers|laws|buildings|units|war|blocs|diplomacy|stance|factions|resources|bank|ministers|faith|integration|development|tuning|geopolitics|realism|ranking|passport|flagmaker|saves|identity|media|agencies|battleA|battleB|globe|globe3d|real|data|names|economy|leaders)\.js$)/;
const DEL = path.join(I18N, 'del');
const si = process.argv.indexOf('--saknas');

function packa(lista, prefix, karnaForst) {
  const paket = [];
  let akt = [], tecken = 0;
  const tryck = () => { if (akt.length) paket.push(akt); akt = []; tecken = 0; };
  if (karnaForst) {
    paket.push(lista.filter((k) => nycklar[k].some((f) => KARNA.test(f)) && k.length <= 60));
    lista = lista.filter((k) => !paket[0].includes(k));
  }
  let fil = null;
  for (const k of lista) {
    const f = nycklar[k][0];
    if (tecken + k.length > MAX || (f !== fil && tecken > MAX * 0.6)) tryck();
    akt.push(k); tecken += k.length; fil = f;
  }
  tryck();
  paket.forEach((p, i) => fs.writeFileSync(path.join(DEL, `${prefix}${String(i).padStart(2, '0')}.json`), JSON.stringify(p, null, 1)));
  for (const [i, p] of paket.entries()) console.log(`${prefix}${String(i).padStart(2, '0')}: ${p.length} texter, ${p.reduce((s, k) => s + k.length, 0)} tecken, ${[...new Set(p.map((k) => nycklar[k][0]))].slice(0, 3).join(' ')}`);
}

if (si > 0) {
  const id = process.argv[si + 1];
  const ut = fs.existsSync(path.join(I18N, 'ut', id + '.json')) ? JSON.parse(fs.readFileSync(path.join(I18N, 'ut', id + '.json'), 'utf8')) : {};
  for (const f of fs.readdirSync(DEL).filter((f) => f.startsWith(id + '-saknas-'))) fs.unlinkSync(path.join(DEL, f));
  packa(Object.keys(nycklar).filter((k) => ut[k] == null), `${id}-saknas-`, false);
} else {
  fs.rmSync(DEL, { recursive: true, force: true });
  fs.mkdirSync(DEL, { recursive: true });
  packa(Object.keys(nycklar), '', true);
}
