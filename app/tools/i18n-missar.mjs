// visar svenska-liknande strängar som INTE tas med, med förälderns typ – för att justera i18n-lib
import fs from 'fs';
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import { hitta, samlaLogik } from './i18n-lib.mjs';
import { jsFiler } from './i18n-nycklar.mjs';
samlaLogik(jsFiler().map((f) => fs.readFileSync(f, 'utf8')));
const fil = process.argv[2];
const kod = fs.readFileSync('D:/GamesProjects/imperium/v4/' + fil, 'utf8');
const med = new Set(hitta(kod, fil).map((x) => x.start));
const ast = acorn.parse(kod, { ecmaVersion: 'latest', sourceType: 'module' });
const per = {};
walk.fullAncestor(ast, (node, _s, anc) => {
  let t = null;
  if (node.type === 'Literal' && typeof node.value === 'string') t = node.value;
  else if (node.type === 'TemplateLiteral') t = node.quasis.map((q) => q.value.cooked).join('{}');
  if (t == null || med.has(node.start)) return;
  if (!(/[åäöÅÄÖ]/.test(t) || /[A-Za-z]{2,} [A-Za-z]{2,}/.test(t) || /^[A-ZÅÄÖ][a-zåäö]{3,}$/.test(t) || /^[A-ZÅÄÖ]{4,}$/.test(t))) return;
  const p = anc[anc.length - 2];
  let k = p.type;
  if (p.type === 'CallExpression' || p.type === 'NewExpression') { const c = p.callee; k += ':' + (c.name || c.property?.name); }
  if (p.type === 'BinaryExpression') k += p.operator;
  if (p.type === 'Property') k += ':' + (p.key === node ? 'KEY' : (p.key.name ?? p.key.value));
  (per[k] ||= []).push(t.slice(0, 70));
});
for (const [k, v] of Object.entries(per).sort((a, b) => b[1].length - a[1].length)) console.log(v.length, k, '|', [...new Set(v)].slice(0, 6).join(' ¦ '));
