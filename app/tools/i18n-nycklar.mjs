// Alla texter i webbspelet som appen översätter → tools/i18n/nycklar.json  {nyckel: [fil…]}
// och hur långt varje språk kommit (tools/i18n/ut/<id>.json).
//   node app/tools/i18n-nycklar.mjs            sammanfattning per fil + täckning per språk
//   node app/tools/i18n-nycklar.mjs --prov fil  visar texterna i en fil (för att granska vad som tas med)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hitta, byt, samlaLogik } from './i18n-lib.mjs';
import * as acorn from 'acorn';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const V4 = path.resolve(APP, '..', 'v4');
const I18N = path.join(APP, 'tools', 'i18n');
export const SPRAK = ['en', 'es', 'de', 'fr', 'pl', 'it', 'pt', 'nl', 'nb', 'da', 'id', 'tr', 'vi', 'ar'];

export function jsFiler() {
  const ut = [];
  const gå = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) gå(p); else if (f.name.endsWith('.js')) ut.push(p); } };
  gå(path.join(V4, 'js'));
  return ut;
}

export function allaNycklar() {
  samlaLogik(jsFiler().map((f) => fs.readFileSync(f, 'utf8')));
  const nycklar = new Map();
  const perFil = [];
  for (const f of jsFiler()) {
    const rel = path.relative(V4, f).replace(/\\/g, '/');
    const kod = fs.readFileSync(f, 'utf8');
    const fynd = hitta(kod, rel);
    let tecken = 0;
    for (const x of fynd) { if (!nycklar.has(x.nyckel)) { nycklar.set(x.nyckel, new Set()); tecken += x.nyckel.length; } nycklar.get(x.nyckel).add(rel); }
    perFil.push([rel, fynd.length, tecken]);
  }
  return { nycklar, perFil };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const prov = process.argv.indexOf('--prov');
  if (prov > 0) {
    const rel = process.argv[prov + 1];
    samlaLogik(jsFiler().map((f) => fs.readFileSync(f, 'utf8')));
    for (const x of hitta(fs.readFileSync(path.join(V4, rel), 'utf8'), rel)) console.log(x.typ, JSON.stringify(x.nyckel).slice(0, 160));
    process.exit(0);
  }
  const { nycklar, perFil } = allaNycklar();
  // bytet måste ge giltig kod
  for (const f of jsFiler()) {
    const { kod } = byt(fs.readFileSync(f, 'utf8'));
    try { acorn.parse(kod, { ecmaVersion: 'latest', sourceType: 'module' }); } catch (e) { console.log('✗ bytet ger trasig kod:', f, e.message); }
  }
  perFil.sort((a, b) => b[2] - a[2]);
  for (const [f, n, t] of perFil.slice(0, 15)) console.log(String(n).padStart(6), String(t).padStart(9), f);
  const tot = [...nycklar.keys()].reduce((s, k) => s + k.length, 0);
  console.log(`\n${nycklar.size} nycklar, ${tot} tecken`);
  fs.mkdirSync(I18N, { recursive: true });
  fs.writeFileSync(path.join(I18N, 'nycklar.json'), JSON.stringify(Object.fromEntries([...nycklar].map(([k, v]) => [k, [...v]])), null, 0));
  for (const id of SPRAK) {
    const p = path.join(I18N, 'ut', id + '.json');
    const ut = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
    const har = [...nycklar.keys()].filter((k) => ut[k] != null).length;
    console.log(`${id}: ${har}/${nycklar.size} (${(100 * har / nycklar.size).toFixed(1)} %)`);
  }
}
