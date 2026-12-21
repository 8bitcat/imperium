// Språken i IMPERIUM-appen: hittar texterna som spelaren ser i webbspelets kod (v4/js) och byter dem mot
// uppslag i språkets ordlista när appen byggs. Webbspelet ändras inte; svenskan är källan och nyckeln.
//   strängar  'SLÅ NER UPPRORET'                 → __t("SLÅ NER UPPRORET")
//   mallar    `TAGET AV ${namn.toUpperCase()}`   → __tt(["TAGET AV {0}"], namn.toUpperCase())   (nyckel med {0}, {1} …)
// Texter som logiken jämför, slår upp eller skickar till DOM-väljare rörs inte (se hoppa()). Används av
// tools/i18n-nycklar.mjs (vilka texter finns) och build.mjs (bytet). Läs docs/SPRAK.md.
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import MagicString from 'magic-string';

// egenskaper vars värde alltid är text för spelaren, också när det är ett enda ord
export const VISNING = new Set(['name', 'title', 'text', 'desc', 'label', 'short', 'long', 'hint', 'tip', 'msg', 'message',
  'headline', 'head', 'body', 'sub', 'subtitle', 'caption', 'note', 'win', 'lose', 'lead', 'quote', 'flavor', 'story',
  'summary', 'help', 'info', 'tag', 'tagline', 'motto', 'plural', 'adj', 'verb', 'noun', 'who', 'what', 'why', 'effect',
  'pro', 'con', 'pros', 'cons', 'reason', 'result', 'outcome', 'news', 'ticker', 'line', 'lines', 'speech', 'slogan',
  'button', 'btn', 'confirm', 'cancel', 'ok', 'question', 'answer', 'warning', 'warn', 'error', 'status', 'state_name',
  'svname', 'sv', 'nameSv', 'title_sv', 'phase', 'stage', 'rank', 'role', 'party', 'faction', 'leader', 'unit', 'at']);
// metoder vars strängargument är nycklar, väljare eller kod – aldrig text
const NYCKELMETOD = new Set(['querySelector', 'querySelectorAll', 'getElementById', 'getElementsByClassName',
  'getElementsByTagName', 'closest', 'matches', 'addEventListener', 'removeEventListener', 'dispatchEvent', 'getAttribute',
  'setAttribute', 'removeAttribute', 'hasAttribute', 'toggleAttribute', 'add', 'remove', 'toggle', 'contains', 'includes',
  'startsWith', 'endsWith', 'indexOf', 'lastIndexOf', 'split', 'replace', 'replaceAll', 'match', 'search', 'getItem', 'setItem',
  'removeItem', 'createElement', 'createElementNS', 'fetch', 'get', 'has', 'delete', 'on', 'off', 'once', 'emit', 'send',
  'postMessage', 'getContext', 'setProperty', 'getPropertyValue', 'insertAdjacentElement', 'scrollIntoView', 'toLocaleString',
  'localeCompare', 'padStart', 'padEnd', 'animate', 'play', 'load', 'require', 'importScripts', 'connect', 'call', 'apply',
  'bind', 'hasOwnProperty', 'defineProperty', 'some', 'find', 'filter', 'every', 'findIndex']);
const SOKMETOD = new Set(['includes', 'indexOf', 'lastIndexOf', 'some', 'find', 'findIndex', 'filter', 'every', 'has']);
const NYCKELFUNK = new Set(['$', '$$', 'qs', 'qsa', 'byId', 'el', 'fetch', 'RegExp', 'Number', 'parseInt', 'parseFloat',
  'Symbol', 'require', 'setTimeout', 'setInterval', 'flag', 'flagUrl', 'sfx', 'play', 'playSound', 'sound', 'icon', 'img',
  'sprite', 'loadImage', 'css', 'cls', 'hasLaw', 'lawOpt', 'law', 'getLaw', 'stat', 'ind', 'mod', 'flagOf', 'hex',
  '__t', '__tt']);   // redan ett uppslag (build.mjs lappar in __t('…') på några ställen)

// egenskaper vars värde aldrig översätts: koder, passens ord på landets språk, personnamn i ledarlistan
export const BEHALL = new Set(['a3', 'word', 'abbr', 'code', 'id', 'key', 'kind', 'icon', 'emoji', 'color', 'col', 'cover',
  'ink', 'font', 'css', 'cls', 'class', 'style', 'src', 'img', 'url', 'href', 'sfx', 'sound', 'type', 'axis', 'dir', 'stat',
  'law', 'opt', 'req', 'need', 'unlock', 'slot', 'biome', 'shape', 'layout', 'pattern', 'emblem', 'logo', 'native', 'latin',
  'translit', 'local', 'orig', 'n']);
// filer med egna regler: myndigheternas rader är [slag, riktigt namn, SVENSKA, förkortning, …] – bara den svenska
// regeln svarar true (översätt), false (rör inte) eller null (vanliga regler)
// ord som social.js jämför (influencerns nisch: niche === 'POLITIK') men som också är rubriker för spelaren: RIKETs grupp
// POLITIK (meny.js) och nationsvärdenas grupp SAMHÄLLE (stats.js). De översätts överallt utom i nischerna i social-data.js.
const NISCH = new Set(['POLITIK', 'SAMHÄLLE']);
const FILREGEL = {
  'js/social-data.js': (node) => (NISCH.has(node.value) ? false : null),
  'js/agencies-data.js': (node, anc) => { const p = forfader(anc, 1); return p?.type === 'ArrayExpression' && p.elements.indexOf(node) === 2; },
  'js/minister-names.js': () => false,   // namnlistorna (personnamn) översätts aldrig
  'js/city-names.js': () => false,       // u10: stadsnamnen står redan på alla 15 språk (cityName väljer efter IM_LANG)
  'js/agencies-data2.js': (node, anc) => { const p = forfader(anc, 1); return p?.type === 'ArrayExpression' && p.elements.indexOf(node) === 2; },
  // talens enheter: [1e9, 'MDR'] → "12,5 MDR"
  // ledarna: riktiga personnamn behålls, arketyperna (Spionmästaren, Järnkanslern …) översätts
  'js/leaders.js': (node, anc) => (anc.some((a) => a.type === 'VariableDeclarator' && a.id?.name === 'GENERIC_LEADERS') && egenskapsnamn(forfader(anc, 1)) === 'n' ? true : null),
  'js/real.js': (node, anc) => { const p = forfader(anc, 1); return p?.type === 'ArrayExpression' && p.elements.length === 2 && p.elements.indexOf(node) === 1 && /^[A-ZÅÄÖ]{2,}$/.test(node.value) ? true : null; },
};

// ser strängen ut som något spelaren läser? (inte css, html utan text, id, url, färg, väljare, shader)
// kodvärden som hamnar i visningsfält (reason, role, unit, party …) men som logiken, nätet eller sparfilerna läser
const ALDRIG = new Set(['imperium.save.', 'taken', 'att', 'def', 'left', 'right', 'green', 'nat', 'liberal', 'center',
  'pts', 'yrs', 'pp', 'ABCDEFGHJKLMNPRSTUVWXYZ', 'ABCD', 'feedrow live', ' class="neg"', ' class="pos"']);
export function arText(s, iVisning) {
  if (!s || s.length < 2) return false;
  if (ALDRIG.has(s) || /^var\(--[\w-]+\)$/.test(s.trim()) || /^[a-z][\w-]*( [a-z][\w-]*)+$/.test(s.trim()) && !/[åäö]/.test(s) && /^(dz|feed|ab-|cb|ev|b3)/.test(s.trim())) return false;
  if (/\b(uniform|varying|attribute|precision|gl_\w+|void main)\b/.test(s)) return false;
  if (!/\s/.test(s.trim()) && (/[\/\\]/.test(s) || /\.[a-z0-9]{2,5}$/i.test(s) || /^\w+(\.\w+)+$/.test(s.trim()))) return false; // sökvägar, filnamn, io.x.y
  if (/^(https?:|data:|blob:|\.?\/|#[0-9a-f]{3,8}$|rgba?\(|hsla?\()/i.test(s)) return false;
  if (/^[#.][\w-]+([ >.#:[\]-][\w-]*)*$/.test(s)) return false;                       // väljare
  if (/^[\w-]+\s*:\s*[^;]+;?(\s*[\w-]+\s*:\s*[^;]+;?)*$/.test(s) && !/[A-ZÅÄÖ]{3}/.test(s) && /;|px|%|#|var\(/.test(s)) return false; // css
  const ren = s.replace(/<[^>]*>/g, ' ').replace(/&[#\w]+;/g, ' ').replace(/\{\d+\}/g, ' ').replace(/\\u\{?[0-9a-f]+\}?/gi, ' ');
  const ord = ren.match(/[A-Za-zÅÄÖåäöÉéÜü]{2,}/g);
  if (!ord) return false;
  if (/[åäöÅÄÖ]/.test(ren)) return true;
  const t = s.trim();
  if (/^\s|\s$/.test(s) && /[A-ZÅÄÖ]{2,}/.test(t) && !/[a-z]{2}/.test(t)) return true;   // 'DAG ' + n, x + ' MDR $' (inte ' amber': css-klasser)
  if (!iVisning && /^[A-Z0-9]{1,3}$/.test(t)) return false;                           // förkortningar: MOF, AFG (inte i visningsfält)
  const ensamt = /^[\w-]+$/.test(t);                                                  // ett ord utan mellanslag eller markup
  if (ensamt) {
    if (/^[a-z0-9_]+$/.test(t) || /^[a-z]+[A-Z]/.test(t)) return !!iVisning && !/_/.test(t) && !/^[a-z]+[A-Z]/.test(t); // id: frihet, snake_case, camelCase
    if (t.includes('_')) return false;                                                // KONSTANT_ID
    if (/^[A-Z]{4,}$/.test(t)) return true;                                           // VERSALER: STÄNG, LAGAR
    return !!iVisning;                                                                // Sverige, Finansministeriet bara som visningsfält
  }
  if (ord.length >= 2) return true;                                                   // flera ord
  return ord.some((o) => /^[A-ZÅÄÖ]{3,}$/.test(o)) || !!iVisning;                     // DAG {0}, TIDIGARE: {0}
}

const forfader = (anc, n) => anc[anc.length - 1 - n];
function egenskapsnamn(p) { return p?.type === 'Property' ? (p.key.name ?? p.key.value) : null; }

// ska noden lämnas orörd? anc = förfäderna (sista = noden själv)
function hoppa(node, anc) {
  const p = forfader(anc, 1), pp = forfader(anc, 2);
  if (!p) return true;
  if (p.type === 'ExpressionStatement' && p.directive) return true;   // 'use strict'
  switch (p.type) {
    case 'ImportDeclaration': case 'ExportNamedDeclaration': case 'ExportAllDeclaration': case 'ImportExpression': return true;
    case 'Property': if (p.key === node) return true; break;
    case 'MemberExpression': if (p.property === node) return true; break;
    case 'BinaryExpression': if (['===', '!==', '==', '!=', 'in', 'instanceof'].includes(p.operator)) return true; break;
    case 'SwitchCase': if (p.test === node) return true; break;
    case 'TaggedTemplateExpression': return true;
    case 'AssignmentExpression': {
      // el.className = '…', el.id = '…', style.x = '…', location.hash = '…'
      const l = p.left; const nm = l.type === 'MemberExpression' && !l.computed ? l.property.name : null;
      if (['className', 'id', 'cssText', 'src', 'href', 'hash', 'font', 'fillStyle', 'strokeStyle', 'textAlign', 'textBaseline',
        'display', 'background', 'color', 'cursor', 'type', 'value', 'key', 'kind', 'mode', 'dataset', 'globalCompositeOperation',
        'lineCap', 'lineJoin', 'filter', 'transform', 'width', 'height', 'left', 'top', 'right', 'bottom', 'opacity', 'border',
        'borderColor', 'backgroundColor', 'boxShadow', 'animation', 'transition', 'pointerEvents', 'visibility', 'zIndex'].includes(nm)) return true;
      if (l.type === 'MemberExpression' && l.object?.type === 'MemberExpression' && ['style', 'dataset'].includes(l.object.property?.name)) return true;
      break;
    }
    case 'CallExpression': case 'NewExpression': {
      if (p.callee === node) return true;
      const c = p.callee;
      const fn = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && !c.computed ? c.property.name : null;
      const obj = c.type === 'MemberExpression' ? (c.object.name ?? c.object.property?.name) : null;
      if (obj === 'console' || obj === 'localStorage' || obj === 'sessionStorage' || obj === 'JSON' || obj === 'Object') return true;
      if (p.type === 'NewExpression' && ['Error', 'TypeError', 'RangeError', 'RegExp', 'Worker', 'URL', 'Image', 'Audio', 'Map', 'Set', 'Event', 'CustomEvent'].includes(fn)) return true;
      if (fn && (NYCKELMETOD.has(fn) || NYCKELFUNK.has(fn))) return true;
      break;
    }
    case 'ArrayExpression': {
      // ['a','b'].includes(x) – listor som logiken söker i
      if (pp?.type === 'MemberExpression' && pp.object === p && SOKMETOD.has(pp.property?.name)) return true;
      if (pp?.type === 'NewExpression' && ['Set', 'Map'].includes(pp.callee?.name)) return true;
      break;
    }
  }
  return false;
}

// närmaste egenskapsnamn som texten ligger under: 'visa' (VISNING), 'behall' (BEHALL) eller null
function plats(anc) {
  for (let i = anc.length - 2; i >= Math.max(0, anc.length - 6); i--) {
    const a = anc[i];
    if (a.type === 'Property') { const n = egenskapsnamn(a); return BEHALL.has(n) ? 'behall' : VISNING.has(n) ? 'visa' : null; }
    if (a.type === 'CallExpression' || a.type === 'FunctionExpression' || a.type === 'ArrowFunctionExpression') return null;
  }
  return null;
}

const MALL_NYCKEL = (q) => q.map((x, i) => (i ? `{${i - 1}}` : '') + x.value.cooked).join('');
const tolka = (kod) => {
  try { return acorn.parse(kod, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true }); }
  catch { return acorn.parse(kod, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true }); }
};

// Strängar som logiken någonstans i spelet jämför, slår upp eller söker efter (=== 'TANK', case 'KRISTEN', KRISTEN: 0.1,
// ['GULD','JARN'].includes(x)) översätts ingenstans: annars skulle 'FINNS REDAN' bli något annat där den sätts men inte
// där den jämförs. Samlas ur hela webbspelet före bytet (samlaLogik).
let LOGIK = new Set();
export function samlaLogik(koder) {
  const s = new Set();
  for (const kod of koder) {
    walk.fullAncestor(tolka(kod), (node, _st, anc) => {
      const p = anc[anc.length - 2];
      if (node.type === 'Property' && !node.computed && node.key.type === 'Identifier' && /^[A-ZÅÄÖ][A-ZÅÄÖ0-9_]+$/.test(node.key.name)) s.add(node.key.name);
      if (!(node.type === 'Literal' && typeof node.value === 'string') && !(node.type === 'TemplateLiteral' && !node.expressions.length)) return;
      const v = node.type === 'Literal' ? node.value : node.quasis[0].value.cooked;
      if (!p) return;
      const pp = anc[anc.length - 3];
      if ((p.type === 'BinaryExpression' && ['===', '!==', '==', '!=', 'in'].includes(p.operator)) ||
        (p.type === 'SwitchCase' && p.test === node) || (p.type === 'Property' && p.key === node) ||
        (p.type === 'MemberExpression' && p.property === node) ||
        (p.type === 'ArrayExpression' && ((pp?.type === 'MemberExpression' && pp.object === p && SOKMETOD.has(pp.property?.name)) ||
          (pp?.type === 'NewExpression' && ['Set', 'Map'].includes(pp.callee?.name)))) ||
        (p.type === 'CallExpression' && p.callee.type === 'MemberExpression' && SOKMETOD.has(p.callee.property?.name))) s.add(v);
    });
  }
  for (const n of NISCH) s.delete(n);
  LOGIK = s;
  return s;
}

// alla texter i en fil: [{nyckel, start, end, typ:'s'|'m', uttryck:[[start,end]…]}]
export function hitta(kod, fil = '') {
  const ast = tolka(kod);
  const ut = [];
  const regel = FILREGEL[fil];
  walk.fullAncestor(ast, (node, _st, anc) => {
    if (node.type === 'Literal' && typeof node.value === 'string') {
      const r = regel ? regel(node, anc) : null;
      if (r === true) { ut.push({ nyckel: node.value, start: node.start, end: node.end, typ: 's' }); return; }
      if (r === false || (regel && /^js\/agencies-data2?\.js$/.test(fil))) return;
      if (LOGIK.has(node.value) || hoppa(node, anc)) return;
      const pl = plats(anc);
      if (pl === 'behall' || !arText(node.value, pl === 'visa')) return;
      ut.push({ nyckel: node.value, start: node.start, end: node.end, typ: 's' });
    } else if (node.type === 'TemplateLiteral') {
      if (/^js\/agencies-data2?\.js$/.test(fil)) return;
      if (hoppa(node, anc)) return;
      if (node.quasis.some((q) => q.value.cooked == null)) return;
      const nyckel = MALL_NYCKEL(node.quasis);
      if (!node.expressions.length && LOGIK.has(nyckel)) return;
      const pl = plats(anc);
      if (pl === 'behall' || !arText(nyckel, pl === 'visa')) return;
      // bara de bokstavliga delarna har text? (t.ex. `${a}${b}`) → hoppa
      if (!node.quasis.some((q) => /[A-Za-zÅÄÖåäö]{2}/.test(q.value.cooked.replace(/<[^>]*>/g, '')))) return;
      ut.push({ nyckel, start: node.start, end: node.end, typ: 'm', uttryck: node.expressions.map((e) => [e.start, e.end]) });
    }
  });
  return ut;
}

// byter texterna i en fil mot uppslag. Mallar inuti mallar byts inifrån och ut, därför bygger vi uttrycken rekursivt.
export function byt(kod, fil = '') {
  const fynd = hitta(kod, fil).sort((a, b) => a.start - b.start);
  const nycklar = [...new Set(fynd.map((f) => f.nyckel))];
  if (!fynd.length) return { kod, n: 0, nycklar };
  const ms = new MagicString(kod);
  // ytterst först; en mall som innehåller andra fynd skrivs om med de inre redan bytta (MagicString klarar nästling
  // så länge vi bara skriver över mallens egna delar, inte uttrycken)
  for (const f of fynd) {
    if (f.typ === 's') {
      ms.overwrite(f.start, f.end, `__t(${JSON.stringify(f.nyckel)})`);
    } else {
      // `a${x}b${y}c` → __tt(["a{0}b{1}c"], x, y): skriv över allt utom uttrycken
      const n = f.uttryck.length;
      if (!n) { ms.overwrite(f.start, f.end, `__t(${JSON.stringify(f.nyckel)})`); continue; }
      ms.overwrite(f.start, f.uttryck[0][0], `__tt(${JSON.stringify(f.nyckel)}, `);
      for (let i = 0; i < n - 1; i++) ms.overwrite(f.uttryck[i][1], f.uttryck[i + 1][0], ', ');
      ms.overwrite(f.uttryck[n - 1][1], f.end, ')');
    }
  }
  return { kod: ms.toString(), n: fynd.length, nycklar };
}

// index.html:s fasta texter som i18n-dom.js byter: textnoder (utom <script>/<style>) och title/placeholder/aria-label
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', aring: 'å', auml: 'ä', ouml: 'ö', eacute: 'é', uuml: 'ü', mdash: '—', ndash: '–', hellip: '…', bull: '•', middot: '·', rarr: '→', larr: '←', times: '×' };
const avkoda = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? (/^[AOUE][a-z]+$/.test(e) && ENT[e.toLowerCase()] ? ENT[e.toLowerCase()].toUpperCase() : ENT[e.toLowerCase()])) ?? m);
export function htmlTexter(html) {
  const ut = new Set();
  const utan = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  for (const m of utan.matchAll(/>([^<]+)</g)) { const t = avkoda(m[1]).trim(); if (arText(t, true) && !/^[\d\s.,:%+\-–—/×·]+$/.test(t)) ut.add(t); }
  for (const m of utan.matchAll(/\s(?:title|placeholder|aria-label|data-tip)="([^"]+)"/g)) { const t = avkoda(m[1]).trim(); if (arText(t, true)) ut.add(t); }
  return [...ut];
}
