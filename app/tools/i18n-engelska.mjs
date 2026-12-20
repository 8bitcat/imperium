// Webbspelets källtexter är svenska, men lagarna, forskningen, nationsvärdena och ideologierna är skrivna på engelska.
// De syns på engelska i den svenska appen om de inte finns i tools/i18n/ut/sv.json (svenskans ordlista, bara för dem).
// Det här listar engelska källtexter som saknas i sv.json (gissat ur orden: ord som bara finns i engelska översättningar
// räknas mot ord som bara finns i svenska nycklar), och kontrollerar sv.json ({0}, taggar). Texter som är likadana på
// svenska (Socialism, Public service, egennamn, css) står i sv.json med sig själva som värde: granskade, build.mjs hoppar över dem.
//   node app/tools/i18n-engelska.mjs [--alla]     (kör node app/build.mjs först; --alla visar hela listan)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fel } from './i18n-kolla.mjs';

const I18N = path.join(path.dirname(fileURLToPath(import.meta.url)), 'i18n');
const las = (f) => JSON.parse(fs.readFileSync(path.join(I18N, f), 'utf8'));
const nycklar = las('nycklar.json');
const en = las('ut/en.json');
const sv = fs.existsSync(path.join(I18N, 'ut', 'sv.json')) ? las('ut/sv.json') : {};
// egennamn och data som aldrig översätts till svenska: sångtitlar och valspråk, främmande arters ritningar, flaggsymboler
const HOPPA = /^js\/(identity-data|aliens-art|agencies-data2?|flagsymbols(-\w+)?)\.js$/;

const ORD = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\{[^}]*\}/g, ' ').toLowerCase().match(/[a-zåäöéü]+/g) || [];
const svOrd = new Map(), enOrd = new Map();
for (const k of Object.keys(nycklar)) {
  if (!/[åäöÅÄÖ]/.test(k)) continue;
  for (const w of ORD(k)) svOrd.set(w, (svOrd.get(w) || 0) + 1);
  if (en[k] && en[k] !== k) for (const w of ORD(en[k])) enOrd.set(w, (enOrd.get(w) || 0) + 1);
}
export function arEngelska(k) {
  if (/[åäöÅÄÖ]/.test(k)) return false;
  let s = 0, e = 0;
  for (const w of ORD(k)) { const a = svOrd.get(w) || 0, b = enOrd.get(w) || 0; if (a > b * 1.5) s++; else if (b > a * 1.5) e++; }
  return e > s;
}

const engelska = Object.keys(nycklar).filter((k) => !nycklar[k].every((f) => HOPPA.test(f)) && arEngelska(k));
const saknas = engelska.filter((k) => sv[k] == null);
const dåliga = Object.entries(sv).filter(([k, v]) => nycklar[k] && fel(k, v));
const okanda = Object.keys(sv).filter((k) => !nycklar[k]);
console.log(`engelska källtexter: ${engelska.length}, i sv.json: ${engelska.length - saknas.length}, saknas: ${saknas.length}`);
console.log(`sv.json: ${Object.keys(sv).length} texter, ${dåliga.length} fel, ${okanda.length} okända nycklar`);
const perFil = {};
for (const k of saknas) for (const f of nycklar[k]) perFil[f] = (perFil[f] || 0) + 1;
for (const [f, n] of Object.entries(perFil).sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(String(n).padStart(5), f);
for (const k of saknas.slice(0, process.argv.includes('--alla') ? 1e9 : 40)) console.log('  SAKNAS', JSON.stringify(k).slice(0, 120), '|', nycklar[k][0]);
for (const [k, v] of dåliga.slice(0, 10)) console.log('  FEL', fel(k, v), '|', JSON.stringify(k).slice(0, 100));
