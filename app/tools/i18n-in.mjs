// Tar in översättarnas svar (tools/i18n/svar/<id>-<nn>*.json) i språkets ordlista tools/i18n/ut/<id>.json.
// Bara texter som klarar kontrollen (i18n-kolla.mjs: {0}, {STAD}, taggar) tas in; resten listas och visas på svenska
// tills de rättats. build.mjs gör sedan www/i18n/<id>.js av ut/<id>.json.
//   node app/tools/i18n-in.mjs [id …]      (utan id: alla språk som har svar)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fel } from './i18n-kolla.mjs';

const I18N = path.join(path.dirname(fileURLToPath(import.meta.url)), 'i18n');
const SV = path.join(I18N, 'svar');
const UT = path.join(I18N, 'ut');
fs.mkdirSync(UT, { recursive: true });
const nycklar = JSON.parse(fs.readFileSync(path.join(I18N, 'nycklar.json'), 'utf8'));
const filer = fs.existsSync(SV) ? fs.readdirSync(SV).filter((f) => f.endsWith('.json')) : [];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : [...new Set(filer.map((f) => f.split('-')[0]))];

for (const id of ids) {
  const p = path.join(UT, id + '.json');
  const ut = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
  let nya = 0, dåliga = 0, trasiga = 0, okanda = 0;
  const exempel = [];
  // i namnordning: -z (rättelser) sist, så att de vinner
  for (const f of filer.filter((f) => f.startsWith(id + '-')).sort()) {
    let d;
    try { d = JSON.parse(fs.readFileSync(path.join(SV, f), 'utf8')); } catch (e) { trasiga++; console.log(`  ✗ ${f}: ${e.message}`); continue; }
    for (const [k, v] of Object.entries(d)) {
      if (!nycklar[k]) { okanda++; continue; }
      const f2 = fel(k, v);
      if (f2) { dåliga++; if (exempel.length < 5) exempel.push(`${f2} | ${k.slice(0, 80)}`); continue; }
      if (ut[k] !== v) { ut[k] = v; nya++; }
    }
  }
  fs.writeFileSync(p, JSON.stringify(ut, null, 0));
  const har = Object.keys(nycklar).filter((k) => ut[k] != null).length;
  console.log(`${id}: ${har}/${Object.keys(nycklar).length} (${(100 * har / Object.keys(nycklar).length).toFixed(1)} %), ${nya} nya, ${dåliga} underkända, ${okanda} okända, ${trasiga} trasiga filer`);
  for (const e of exempel) console.log('   ', e);
}
