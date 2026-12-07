// Kontrollerar översättarnas svar: tools/i18n/svar/<id>-<nn>*.json mot paketet tools/i18n/del/<nn>.json.
//   node app/tools/i18n-kolla.mjs <id> <nn>     → saknade texter, trasig JSON, {0}/{STAD}/taggar som inte stämmer
// Används av översättaragenterna innan de lämnar ifrån sig, och av i18n-in.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const I18N = path.join(path.dirname(fileURLToPath(import.meta.url)), 'i18n');
const sortera = (a) => [...a].sort().join('\u0001');
export const delar = (s) => ({
  nr: sortera(s.match(/\{\d+\}/g) || []),
  ord: sortera(s.match(/\{[A-Za-zÅÄÖåäö_]+\}/g) || []),
  tagg: sortera(s.match(/<[^>]+>/g) || []),
});
export function fel(k, v) {
  if (typeof v !== 'string' || !v.trim()) return 'tom';
  const a = delar(k), b = delar(v);
  if (a.nr !== b.nr) return `platshållarna {0}… skiljer: ${a.nr.replace(/\u0001/g, ' ')} ≠ ${b.nr.replace(/\u0001/g, ' ')}`;
  if (a.ord !== b.ord) return `orden i klamrar skiljer: ${a.ord.replace(/\u0001/g, ' ')} ≠ ${b.ord.replace(/\u0001/g, ' ')}`;
  if (a.tagg !== b.tagg) return 'html-taggarna skiljer (ska vara exakt samma, med samma attribut)';
  // en radbrytning i originalet som kommit tillbaka som bokstäverna \n syns som «\n» i spelet (arabiska budgeten 5.26)
  const bs = (s) => (s.match(/\\n/g) || []).length;
  if (bs(v) > bs(k)) return 'bokstavligt \\n i översättningen – använd en riktig radbrytning som i originalet';
  return null;
}
export function lasSvar(id, nn) {
  const svar = {}, trasiga = [];
  const SV = path.join(I18N, 'svar');
  if (!fs.existsSync(SV)) return { svar, trasiga };
  for (const f of fs.readdirSync(SV)) {
    if (!f.startsWith(`${id}-${nn}`) || !f.endsWith('.json')) continue;
    const rest = f.slice(`${id}-${nn}`.length, -5);
    if (rest && !/^-[a-z]$/.test(rest)) continue;
    try { Object.assign(svar, JSON.parse(fs.readFileSync(path.join(SV, f), 'utf8'))); } catch (e) { trasiga.push(`${f}: ${e.message}`); }
  }
  return { svar, trasiga };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [id, nn] = process.argv.slice(2);
  const paket = JSON.parse(fs.readFileSync(path.join(I18N, 'del', `${nn}.json`), 'utf8'));
  const { svar, trasiga } = lasSvar(id, nn);
  for (const t of trasiga) console.log('TRASIG JSON', t);
  const saknas = paket.filter((k) => svar[k] == null);
  const dåliga = paket.filter((k) => svar[k] != null && fel(k, svar[k])).map((k) => [k, fel(k, svar[k])]);
  const extra = Object.keys(svar).filter((k) => !paket.includes(k));
  console.log(`${id}-${nn}: ${paket.length - saknas.length}/${paket.length} översatta, ${saknas.length} saknas, ${dåliga.length} fel, ${extra.length} okända nycklar`);
  for (const k of saknas.slice(0, 15)) console.log('  SAKNAS', JSON.stringify(k).slice(0, 140));
  for (const [k, f] of dåliga.slice(0, 15)) console.log('  FEL', f, '|', JSON.stringify(k).slice(0, 120));
  for (const k of extra.slice(0, 5)) console.log('  OKÄND NYCKEL (stavad annorlunda än i paketet?)', JSON.stringify(k).slice(0, 120));
  process.exit(saknas.length || dåliga.length || trasiga.length ? 1 : 0);
}
