// IMPERIUM V5.20 — FLAGGSKAPAREN (Henrys önskemål: "utveckla flaggorna man kan välja … mycket mycket mer").
// V5.24 (Carl: «Utveckla också flaggskaparen med symboler och annat enormt mycket annat»): symbolbiblioteket
// (flagsymbols.js, ~120 symboler i nio kategorier), upp till fyra symbollager, 69 mallar, sex färger, mönster,
// text och band, kant, fransar och fler format (vimplar, svalstjärt).
// En egen flagga beskrivs av en spec och ritas som SVG — skarp i alla storlekar, inget att ladda:
//   { layout, colors: [c0 … c5], layers: [lager], pat, text, edge, fringe, ratio, name,
//     sym, symColor, symPos, symSize, symCount }   ← det första lagret som förr (äldre versioner läser dem)
// lager = { s: symbol (SYMBOLS-id eller emoji), c: färg, p: plats (center | hoist | fly | canton | top | bottom | free),
//           x, y: 0–1 (fri plats), z: storlek, r: vridning (grader), m: spegla, n: antal, a: ordning (row | col | arc | ring | grid),
//           o: konturens färg, w: konturens bredd 0–10 }
// pat = { k: mönster, c, o: täckning } · text = { t, f: pixel | serif | sans, c, b: bandets färg, p: top | bottom | center | ribbon, z: 1–3 }
// edge = { c, w: 1–3 } · fringe = färg
// 5.38 UNIONSFLAGGAN (Carl 12-20: «är du också en union ska du kunna inkludera flera flaggor eller länder som är under din
// occupation»): flags = ['SE', 'NO', …] (ISO alpha-2, högst 12) är länderna i unionen. De tio mallarna i gruppen UNIONER
// (uCanton, uQuarter, uRing …) ritar dem, och ett lager kan vara ett lands flagga: s = '@SE'. Flaggan ritas som en bild
// från flagcdn.com (samma bilder som landsfakta), sparad som data-URL i en cache (localStorage), så att den syns också i
// <img> (globens banér). Innan bilden finns ritas landets färger. En flagga hänger kvar fast landet lämnar riket.
// Äldre specar (sym/symColor/symPos/symSize/symCount, fyra färger) ritas precis som förut: cleanSpec gör om dem
// till ett lager. main.js sparar den som state.solo.flag = { type: 'custom', spec } och ritar den överallt där
// flaggan syns: landsfakta, NATION-rubriken, passet och arméns banér på globen.

import { ikonSvg } from './ikoner.js';
import { SYMBOLS, SYMBOL_CATS, registerOld, symbolDraw } from './flagsymbols.js';
// 5.38: flera hundra nya symboler i elva nya kategorier (läses in efter biblioteket, före registerOld nedan)
import './flagsymbols-djur.js';
import './flagsymbols-natur.js';
import './flagsymbols-stad.js';
import './flagsymbols-tecken.js';
// 5.42: de politiska symbolerna (sex nya kategorier)
import './flagsymbols-politik.js';
import './flagsymbols-rorelse.js';
import './flagsymbols-statsmakt.js';
export { SYMBOLS, SYMBOL_CATS };

export const PALETTE = [
  '#c8102e', '#8a0303', '#dc143c', '#ff8200', '#ffcd00', '#fedf00', '#f2e6c2', '#ffffff',
  '#009b3a', '#046a38', '#00a3a3', '#74acdf', '#00a1de', '#0039a6', '#012169', '#1b1b4f',
  '#6a0dad', '#7a1010', '#7b4a12', '#ff8fb1', '#8a8d8f', '#3a3a3a', '#000000', '#d4af37',
];
// V5.24: verkliga flaggfärger (de vanligaste nyanserna i världens flaggor), i färgordning
export const FLAG_PALETTE = [
  '#ce1126', '#c8102e', '#da291c', '#ef3340', '#bf0a30', '#dc143c', '#8a0303', '#8d1b3d', '#7a1010',
  '#f77f00', '#ff8200', '#ff9933', '#fcd116', '#ffcd00', '#fedf00', '#ffd100', '#f2a900', '#d4af37',
  '#ffffff', '#f2e6c2', '#d7d2cb',
  '#78be20', '#009639', '#009b3a', '#007a3d', '#00843d', '#169b62', '#006a4e', '#046a38',
  '#00a3a3', '#00778b', '#40e0d0',
  '#74acdf', '#418fde', '#00a1de', '#0072c6', '#0057b7', '#003893', '#0039a6', '#002868', '#012169', '#1b1b4f',
  '#6a0dad', '#5b2a86', '#ff8fb1', '#7b4a12', '#8a8d8f', '#3a3a3a', '#000000',
];

// [id, namn, grupp] — ritas i flagSvg
export const LAYOUT_GROUPS = [['band', 'BAND'], ['stolpar', 'STOLPAR'], ['rander', 'RANDER'], ['kors', 'KORS'], ['delade', 'DELADE'], ['trianglar', 'TRIANGLAR'], ['former', 'FORMER'], ['union', 'UNIONER']];
export const LAYOUTS = [
  ['solid', 'ENFÄRGAD', 'band'], ['h2', 'TVÅ BAND', 'band'], ['h3', 'TRE BAND', 'band'], ['v2', 'TVÅ FÄLT', 'stolpar'], ['v3', 'TRIKOLOR', 'stolpar'],
  ['h3wide', 'BRETT MITTBAND', 'band'], ['hband', 'SMALT MITTBAND', 'band'], ['hstripes', 'RANDIG', 'rander'], ['stars', 'STJÄRNBANER', 'rander'],
  ['nordic', 'NORDISKT KORS', 'kors'], ['nordic2', 'DUBBELKORS', 'kors'], ['cross', 'KORS', 'kors'], ['saltire', 'ANDREASKORS', 'kors'],
  ['union', 'UNIONSKORS', 'kors'], ['canton', 'HÖRNFÄLT', 'delade'], ['vband', 'STÅNGBAND', 'stolpar'], ['triangle', 'TRIANGEL', 'trianglar'],
  ['chevron', 'VINKEL', 'trianglar'], ['bend', 'SNEDBAND', 'delade'], ['perbend', 'DELAD SNETT', 'delade'], ['quartered', 'KVADRERAD', 'delade'],
  ['pall', 'GAFFELKORS', 'kors'], ['border', 'BÅRD', 'former'], ['disk', 'SKIVA', 'former'], ['rays', 'SOLSTRÅLAR', 'former'], ['diamond', 'ROMB', 'trianglar'],
  // V5.24
  ['h3thin', 'TUNT MITTBAND', 'band'], ['h4', 'FYRA BAND', 'band'], ['h5', 'FEM BAND', 'band'], ['h5c', 'FEM FÄRGBAND', 'band'], ['h6c', 'SEX FÄRGBAND', 'band'],
  ['hband2', 'TVÅ SMALA BAND', 'band'], ['wavy', 'VÅGBAND', 'band'], ['serratedH', 'TANDAD GRÄNS', 'band'],
  ['v3wide', 'BRED MITTSTOLPE', 'stolpar'], ['v4', 'FYRA STOLPAR', 'stolpar'], ['vband2', 'STÅNG + TVÅ BAND', 'stolpar'], ['serrated', 'SÅGTAND', 'stolpar'],
  ['h7', 'SJU RANDER', 'rander'], ['h13', 'TRETTON RANDER', 'rander'], ['vstripes', 'STÅENDE RANDER', 'rander'], ['stripescanton', 'RANDER + HÖRN', 'rander'],
  ['stripestriangle', 'RANDER + TRIANGEL', 'rander'], ['diagstripes', 'SNEDRANDIG', 'rander'],
  ['nordicthin', 'SMALT NORDISKT', 'kors'], ['nordicwide', 'BRETT NORDISKT', 'kors'], ['nordicfim3', 'TRIPPELKORS', 'kors'], ['crossfim', 'KORS MED KANT', 'kors'],
  ['cross4', 'KORS FYRA FÄLT', 'kors'], ['saltirefim', 'ANDREASKORS MED KANT', 'kors'], ['saltirequad', 'ANDREASKORS FYRA FÄLT', 'kors'], ['pallUp', 'Y-KORS', 'kors'],
  ['cantonH2', 'HÖRN + TVÅ BAND', 'delade'], ['quarterly4', 'FYRA FÄLT', 'delade'], ['bendsin', 'SNEDBAND VÄNSTER', 'delade'], ['bendfim', 'SNEDBAND MED KANT', 'delade'],
  ['perbendsin', 'DELAD SNETT VÄNSTER', 'delade'], ['diag3', 'DIAGONAL TRIKOLOR', 'delade'], ['tri4', 'FYRA TRIANGLAR', 'delade'], ['checkered', 'SCHACKRUTOR', 'delade'],
  ['triangleR', 'TRIANGEL MOT FLYKTEN', 'trianglar'], ['triangleTall', 'LÅNG TRIANGEL', 'trianglar'], ['chevronTop', 'VINKEL UPPIFRÅN', 'trianglar'], ['chevronBottom', 'VINKEL NERIFRÅN', 'trianglar'],
  ['frame', 'DUBBEL BÅRD', 'former'], ['diskhoist', 'SKIVA VID STÅNGEN', 'former'], ['rings', 'RINGAR', 'former'], ['rays32', 'TÄTA STRÅLAR', 'former'], ['raysHoist', 'STRÅLAR FRÅN STÅNGEN', 'former'],
  // 5.38 UNIONER — ritar länderna i spec.flags
  ['uCanton', 'UNIONSHÖRN', 'union'], ['uCantonStripes', 'RANDER + UNIONSHÖRN', 'union'], ['uCantonQ', 'FYRA I HÖRNET', 'union'], ['uSide', 'FLAGGOR I STOLPAR', 'union'],
  ['uStack', 'FLAGGOR I BAND', 'union'], ['uQuarter', 'FYRA FLAGGOR', 'union'], ['uCross4', 'FYRA FLAGGOR + KORS', 'union'], ['uGrid', 'RUTNÄT AV FLAGGOR', 'union'],
  ['uRing', 'FLAGGRING', 'union'], ['uRow', 'FLAGGRAD', 'union'], ['uHoist', 'FLAGGOR VID STÅNGEN', 'union'],
];
// hur många av unionens flaggor mallen visar (0 = alla)
export const UNION_FLAGS = { uCanton: 1, uCantonStripes: 1, uCantonQ: 4, uSide: 4, uStack: 4, uQuarter: 4, uCross4: 4, uGrid: 0, uRing: 0, uRow: 0, uHoist: 6 };
export const isUnionLayout = (id) => UNION_FLAGS[id] != null;
// hur många av färgerna mallen visar (resten används inte)
export const LAYOUT_COLORS = {
  solid: 1, h2: 2, h3: 3, v2: 2, v3: 3, h3wide: 2, hband: 3, hstripes: 2, stars: 3, nordic: 2, nordic2: 3, cross: 2, saltire: 2, union: 3, canton: 2,
  vband: 4, triangle: 3, chevron: 4, bend: 2, perbend: 2, quartered: 2, pall: 4, border: 2, disk: 2, rays: 3, diamond: 2,
  h3thin: 3, h4: 4, h5: 3, h5c: 5, h6c: 6, hband2: 2, wavy: 3, serratedH: 2, v3wide: 3, v4: 4, vband2: 3, serrated: 2, h7: 2, h13: 2, vstripes: 2,
  stripescanton: 3, stripestriangle: 3, diagstripes: 2, nordicthin: 2, nordicwide: 2, nordicfim3: 4, crossfim: 3, cross4: 3, saltirefim: 3, saltirequad: 3,
  pallUp: 4, cantonH2: 3, quarterly4: 4, bendsin: 2, bendfim: 4, perbendsin: 2, diag3: 3, tri4: 2, checkered: 2, triangleR: 3, triangleTall: 2,
  chevronTop: 2, chevronBottom: 2, frame: 3, diskhoist: 2, rings: 3, rays32: 2, raysHoist: 2,
  uCanton: 1, uCantonStripes: 2, uCantonQ: 2, uSide: 1, uStack: 1, uQuarter: 1, uCross4: 1, uGrid: 1, uRing: 1, uRow: 2, uHoist: 2,
};

// former som färgas — ritade i en ruta 100×100 med mitten i 50,50. De 22 första (pass, statsvapen och myndigheter
// använder dem också); hela biblioteket finns i SYMBOLS (flagsymbols.js).
export const SHAPES = {
  star5: 'STJÄRNA', star6: 'SEXUDD', star8: 'ÅTTAUDD', crescent: 'HALVMÅNE', crescentstar: 'MÅNE OCH STJÄRNA',
  circle: 'CIRKEL', ring: 'RING', sun: 'SOL', cross: 'KORS', plus: 'PLUS', diamond: 'ROMB', triangle: 'TRIANGEL',
  wheel: 'HJUL', crown: 'KRONA', shield: 'SKÖLD', tree: 'TRÄD', mountain: 'BERG', wave: 'VÅG', hammer: 'HAMMARE OCH SKÄRA',
  leaf: 'LÖV', key: 'NYCKEL', sword: 'SVÄRD',
};
registerOld(SHAPES);
export const EMOJI = ['\u{1F985}', '\u{1F981}', '\u{1F409}', '\u{1F43B}', '\u{1F43A}', '\u{1F418}', '\u{1F40D}', '\u{1F98C}',
  '\u{1F332}', '\u{1F341}', '\u{1F339}', '\u{1F338}', '\u{1F33E}', '\u{1F340}', '\u{2694}\u{FE0F}', '\u{1F5E1}\u{FE0F}',
  '\u{1F6E1}\u{FE0F}', '\u{1F451}', '\u{1F525}', '\u{2693}', '\u{1F3D4}\u{FE0F}', '\u{1F30A}', '\u{1F30D}', '\u{2699}\u{FE0F}',
  '\u{1F54A}\u{FE0F}', '\u{270A}', '\u{1F3DB}\u{FE0F}', '\u{1F531}', '\u{269C}\u{FE0F}', '\u{1F984}', '\u{1F41F}', '\u{1F426}',
  '\u{1F31F}', '\u{1F319}', '\u{2600}\u{FE0F}', '\u{1F4DA}', '\u{1F680}', '\u{1F52C}', '\u{1F3F0}', '\u{1F48E}'];

// [W, H] i flaggans egna enheter. Vimplarna och svalstjärten klipps till sin form (SHAPED).
const RATIOS = { '3:2': [60, 40], '2:1': [60, 30], '1:1': [40, 40], '5:3': [60, 36], '4:3': [56, 42], '19:10': [76, 40],
  swallow: [60, 40], pennon: [64, 36], pennant: [44, 54], banner: [40, 60] };
export const RATIO_LIST = [['3:2', '3:2'], ['2:1', '2:1'], ['5:3', '5:3'], ['4:3', '4:3'], ['19:10', '19:10'], ['1:1', '1:1'],
  ['swallow', 'SVALSTJÄRT'], ['pennon', 'VIMPEL'], ['pennant', 'DUBBELVIMPEL'], ['banner', 'BANÉR']];
const SHAPED = {
  swallow: (W, H) => [[0, 0], [W, 0], [W * 0.74, H / 2], [W, H], [0, H]],
  pennon: (W, H) => [[0, 0], [W, H / 2], [0, H]],
  pennant: (W, H) => [[0, 0], [W, H * 0.46], [W * 0.34, H * 0.46], [W, H], [0, H]],
  banner: (W, H) => [[0, 0], [W, 0], [W, H * 0.8], [W / 2, H], [0, H * 0.8]],
};
export const MAX_LAYERS = 4;
export const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 15, 20, 24, 50];
export const ARRANGE = [['row', 'RAD'], ['col', 'KOLUMN'], ['arc', 'BÅGE'], ['ring', 'RING'], ['grid', 'RUTNÄT']];
export const POSITIONS = [['center', 'MITTEN'], ['hoist', 'VID STÅNGEN'], ['fly', 'MOT FLYKTEN'], ['canton', 'I HÖRNET'], ['top', 'UPPE'], ['bottom', 'NERE'], ['free', 'FRITT']];
export const PATTERNS = [['stripes', 'RANDER'], ['vstripes', 'STÅENDE'], ['diag', 'SNEDA'], ['checks', 'RUTOR'], ['dots', 'PRICKAR'], ['grid', 'NÄT'], ['waves', 'VÅGOR'], ['zigzag', 'SICKSACK']];
export const FONTS = [['pixel', 'PIXEL', "'Press Start 2P',monospace"], ['serif', 'ANTIKVA', "Georgia,'Times New Roman',serif"], ['sans', 'FET', "'Arial Black',Arial,Helvetica,sans-serif"]];
export const TEXT_POS = [['top', 'UPPE'], ['bottom', 'NERE'], ['center', 'MITTEN'], ['ribbon', 'BAND']];
const SIZE_K = [0.42, 0.56, 0.72];   // de gamla storlekarna LITEN, MELLAN, STOR

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// bara riktiga färger kommer in i SVG:n (en spec kan komma från ett annat rum)
const safeColor = (c, d) => (/^#[0-9a-fA-F]{3,8}$/.test(String(c || '')) || /^hsl\(\s*[\d.]+\s*,\s*[\d.]+%\s*,\s*[\d.]+%\s*\)$/.test(String(c || '')) ? c : d);
const num = (v, a, b, d) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : d);
const r3 = (v) => Math.round(v * 1000) / 1000;
const F = (v) => +(+v).toFixed(2);

// ---------- formerna (100×100, mitten 50,50) ----------
function starPts(n, outer, inner, cx = 50, cy = 50, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (rot + (i * 180) / n) * Math.PI / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}
// V5.24: halvmånen ritas som en egen form (inte med bakgrundens färg), så den kan få kontur och ligga var som helst
function crescentPath(cx1, r1, cx2, r2, cy = 50) {
  const d = cx2 - cx1, a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a), px = (cx1 + a).toFixed(2);
  return `M${px} ${(cy - h).toFixed(2)}A${r1} ${r1} 0 1 0 ${px} ${(cy + h).toFixed(2)}A${r2} ${r2} 0 1 1 ${px} ${(cy - h).toFixed(2)}Z`;
}
const ringPath = (x, y, r1, r2) => [r1, r2].map((r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('');
// bg används inte längre (finns kvar i anropet för passet, statsvapnet och myndigheterna)
export function shapeSvg(id, c, bg) {
  switch (id) {
    case 'star5': return `<polygon points="${starPts(5, 48, 19)}" fill="${c}"/>`;
    case 'star6': return `<polygon points="${starPts(6, 48, 26)}" fill="${c}"/>`;
    case 'star8': return `<polygon points="${starPts(8, 48, 28)}" fill="${c}"/>`;
    case 'crescent': return `<path d="${crescentPath(46, 40, 58, 33)}" fill="${c}"/>`;
    case 'crescentstar': return `<path d="${crescentPath(40, 38, 51, 31)}" fill="${c}"/><polygon points="${starPts(5, 17, 7, 72, 50)}" fill="${c}"/>`;
    case 'circle': return `<circle cx="50" cy="50" r="40" fill="${c}"/>`;
    case 'ring': return `<path d="${ringPath(50, 50, 42, 30)}" fill="${c}" fill-rule="evenodd"/>`;
    case 'sun': return `<polygon points="${starPts(16, 49, 34)}" fill="${c}"/><circle cx="50" cy="50" r="26" fill="${c}"/>`;
    case 'cross': return `<rect x="42" y="6" width="16" height="88" fill="${c}"/><rect x="18" y="26" width="64" height="16" fill="${c}"/>`;
    case 'plus': return `<rect x="38" y="10" width="24" height="80" fill="${c}"/><rect x="10" y="38" width="80" height="24" fill="${c}"/>`;
    case 'diamond': return `<polygon points="50,4 84,50 50,96 16,50" fill="${c}"/>`;
    case 'triangle': return `<polygon points="50,8 94,88 6,88" fill="${c}"/>`;
    case 'wheel': {
      let sp = '';
      for (let i = 0; i < 8; i++) sp += `<rect x="47.5" y="10" width="5" height="40" transform="rotate(${i * 45} 50 50)" fill="${c}"/>`;
      return `<path d="${ringPath(50, 50, 44, 36)}" fill="${c}" fill-rule="evenodd"/>${sp}<circle cx="50" cy="50" r="9" fill="${c}"/>`;
    }
    case 'crown': return `<polygon points="10,78 14,30 32,52 50,20 68,52 86,30 90,78" fill="${c}"/><rect x="10" y="80" width="80" height="12" fill="${c}"/>`;
    case 'shield': return `<path d="M14 10 H86 V48 C86 74 66 88 50 96 C34 88 14 74 14 48 Z" fill="${c}"/>`;
    case 'tree': return `<polygon points="50,4 82,48 64,48 88,80 12,80 36,48 18,48" fill="${c}"/><rect x="43" y="80" width="14" height="16" fill="${c}"/>`;
    case 'mountain': return `<polygon points="4,90 36,30 52,56 66,38 96,90" fill="${c}"/>`;
    case 'wave': return `<path d="M4 44 Q 20 28 36 44 T 68 44 T 100 44 V58 Q 84 42 68 58 T 36 58 T 4 58 Z" fill="${c}"/><path d="M4 70 Q 20 54 36 70 T 68 70 T 100 70 V82 Q 84 66 68 82 T 36 82 T 4 82 Z" fill="${c}"/>`;
    case 'hammer': return `<path d="M58 14 A 36 36 0 1 1 18 66 L 28 60 A 26 26 0 1 0 58 24 Z" fill="${c}"/><rect x="12" y="70" width="20" height="10" transform="rotate(-40 22 75)" fill="${c}"/><rect x="38" y="30" width="9" height="60" transform="rotate(-45 42 60)" fill="${c}"/><rect x="24" y="14" width="32" height="14" transform="rotate(-45 40 21)" fill="${c}"/>`;
    case 'leaf': return `<path d="M50 4 L58 26 L76 18 L70 40 L92 40 L76 56 L86 70 L58 64 L54 94 L46 94 L42 64 L14 70 L24 56 L8 40 L30 40 L24 18 L42 26 Z" fill="${c}"/>`;
    case 'key': return `<path d="${ringPath(34, 50, 25, 15)}" fill="${c}" fill-rule="evenodd"/><rect x="50" y="45" width="44" height="10" fill="${c}"/><rect x="78" y="55" width="8" height="16" fill="${c}"/><rect x="64" y="55" width="8" height="12" fill="${c}"/>`;
    case 'sword': return `<polygon points="50,2 57,14 57,66 43,66 43,14" fill="${c}"/><rect x="26" y="66" width="48" height="8" fill="${c}"/><rect x="45" y="74" width="10" height="16" fill="${c}"/><circle cx="50" cy="94" r="5" fill="${c}"/>`;
    default: return symbolDraw(id, c);
  }
}
export const isSymbol = (id) => !!SYMBOLS[id];
export function symbolInfo(id) { return SYMBOLS[id] || null; }

// ---------- 5.38: riktiga flaggor (unionsflaggan) ----------
export const MAX_FLAGS = 12;
const A2_RE = /^[A-Z]{2}$/;
const REAL_KEY = 'imperium.realflags';
const REAL = {};          // a2 → data-URL (flagcdn.com, 160 px bred)
const realTried = new Set();
let realColorsOf = null;  // (a2) → [färg, färg] — flagdesigner.js sätter den (blocs.js FLAG_COLORS)
export function setRealFlagColors(fn) { realColorsOf = fn; }
try { const c = JSON.parse(globalThis.localStorage?.getItem(REAL_KEY) || '{}'); for (const [k, v] of Object.entries(c)) if (A2_RE.test(k) && /^data:image\//.test(v)) REAL[k] = v; } catch (e) { /* ingen cache */ }
const realUrl = (a2) => `https://flagcdn.com/w160/${a2.toLowerCase()}.png`;
let realNote = null;
// hämtar flaggan en gång och sparar den som data-URL; sidan får händelsen 'imperium-realflags' när nya bilder finns
export function loadRealFlag(a2) {
  if (!A2_RE.test(a2 || '') || REAL[a2] || realTried.has(a2) || typeof fetch !== 'function' || typeof FileReader === 'undefined') return;
  realTried.add(a2);
  fetch(realUrl(a2)).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
    .then((b) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); }))
    .then((url) => {
      if (!/^data:image\//.test(String(url))) return;
      REAL[a2] = url;
      try { if (Object.keys(REAL).length <= 150) globalThis.localStorage?.setItem(REAL_KEY, JSON.stringify(REAL)); } catch (e) { /* fullt */ }
      clearTimeout(realNote);
      realNote = setTimeout(() => globalThis.dispatchEvent?.(new CustomEvent('imperium-realflags')), 80);
    })
    .catch(() => {});
}
export const hasRealFlag = (a2) => !!REAL[a2];
// landets flagga i rutan x, y, w, h (fyller rutan, beskärs i mitten). Innan bilden finns: landets färger.
function realFlagSvg(a2, x, y, w, h) {
  const cached = REAL[a2];
  if (!cached) loadRealFlag(a2);
  let fb = '';
  if (!cached) {
    const [c1, c2] = (realColorsOf && realColorsOf(a2)) || ['#8a8d8f', '#d7d2cb'];
    fb = `<rect width="${F(w)}" height="${F(h)}" fill="${safeColor(c1, '#8a8d8f')}"/><rect y="${F(h / 3)}" width="${F(w)}" height="${F(h / 3)}" fill="${safeColor(c2, '#d7d2cb')}"/>`;
  }
  return `<svg x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" viewBox="0 0 ${F(w)} ${F(h)}" preserveAspectRatio="none" overflow="hidden">${fb}`
    + `<image href="${cached || realUrl(a2)}" x="0" y="0" width="${F(w)}" height="${F(h)}" preserveAspectRatio="xMidYMid slice"/></svg>`;
}
// en mall i gruppen UNIONER: fl(i, …) ritar unionens i:te flagga (eller ett tomt fält i mallens färger)
function unionSvg(L, cs, W, H, flags) {
  const [a, b] = cs;
  const r = (x, y, w, h, fl) => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${fl}"/>`;
  const fl = (i, x, y, w, h) => (flags[i] ? realFlagSvg(flags[i], x, y, w, h)
    : r(x, y, w, h, cs[1 + (i % 5)]) + `<path d="M${F(x)} ${F(y)}L${F(x + w)} ${F(y + h)}M${F(x + w)} ${F(y)}L${F(x)} ${F(y + h)}" stroke="#000" stroke-opacity="0.18" stroke-width="${F(Math.min(w, h) * 0.06)}"/>`);
  const nAll = Math.max(2, flags.length);
  const gap = H * 0.025;
  switch (L) {
    case 'uCanton': return r(0, 0, W, H, a) + fl(0, 0, 0, W / 2, H / 2);
    case 'uCantonStripes': { let o = ''; for (let i = 0; i < 7; i++) o += r(0, (H * i) / 7, W, H / 7 + 0.5, i % 2 ? b : a); return o + fl(0, 0, 0, W * 0.45, H * 4 / 7); }
    case 'uCantonQ': {
      let o = r(0, 0, W, H, a) + r(0, 0, W / 2, H / 2, b);
      const cw = (W / 2 - gap) / 2, ch = (H / 2 - gap) / 2;
      for (let i = 0; i < 4; i++) o += fl(i, (i % 2) * (cw + gap), Math.floor(i / 2) * (ch + gap), cw, ch);
      return o;
    }
    case 'uSide': case 'uStack': {
      const n = Math.min(4, nAll);
      let o = '';
      for (let i = 0; i < n; i++) o += L === 'uSide' ? fl(i, (W * i) / n, 0, W / n + (i < n - 1 ? 0.3 : 0), H) : fl(i, 0, (H * i) / n, W, H / n + (i < n - 1 ? 0.3 : 0));
      return o;
    }
    case 'uQuarter': return fl(0, 0, 0, W / 2, H / 2) + fl(1, W / 2, 0, W / 2, H / 2) + fl(2, 0, H / 2, W / 2, H / 2) + fl(3, W / 2, H / 2, W / 2, H / 2);
    case 'uCross4': { const t = H * 0.16; return unionSvg('uQuarter', cs, W, H, flags) + r(W / 2 - t / 2, 0, t, H, a) + r(0, H / 2 - t / 2, W, t, a); }
    case 'uGrid': {
      const n = nAll, cols = Math.max(1, Math.ceil(Math.sqrt((n * W) / H / 1.5))), rows = Math.ceil(n / cols);
      const cw = (W - gap * (cols + 1)) / cols, ch = (H - gap * (rows + 1)) / rows;
      let o = r(0, 0, W, H, a);
      for (let i = 0; i < n; i++) {
        const ri = Math.floor(i / cols), inRow = ri === rows - 1 ? n - ri * cols : cols, ci = i % cols, off = ((cols - inRow) * (cw + gap)) / 2;
        o += fl(i, gap + off + ci * (cw + gap), gap + ri * (ch + gap), cw, ch);
      }
      return o;
    }
    case 'uRing': {
      const n = Math.max(3, flags.length || 6), R = H * 0.34, fw = Math.min(H * 0.3, (2 * Math.PI * R) / n * 0.82), fh = fw * 2 / 3;
      let o = r(0, 0, W, H, a);
      for (let i = 0; i < n; i++) { const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n; o += fl(i, W / 2 + Math.cos(ang) * R - fw / 2, H / 2 + Math.sin(ang) * R - fh / 2, fw, fh); }
      return o;
    }
    case 'uRow': {
      const n = nAll, bh = H * 0.42, fw = Math.min(bh * 0.78 * 1.5, (W * 0.92 - gap * (n - 1)) / n), fh = Math.min(bh * 0.78, fw * 2 / 3), x0 = (W - (n * fw + (n - 1) * gap)) / 2;
      let o = r(0, 0, W, H, a) + r(0, H / 2 - bh / 2, W, bh, b);
      for (let i = 0; i < n; i++) o += fl(i, x0 + i * (fw + gap), H / 2 - fh / 2, fw, fh);
      return o;
    }
    case 'uHoist': {
      const n = Math.min(6, nAll), cw = W * 0.3, ch = (H - gap * (n + 1)) / n;
      let o = r(0, 0, W, H, a) + r(0, 0, cw, H, b);
      for (let i = 0; i < n; i++) o += fl(i, gap, gap + i * (ch + gap), cw - 2 * gap, ch);
      return o;
    }
    default: return r(0, 0, W, H, a);
  }
}

// ---------- bakgrunden ----------
function layoutSvg(L, cs, W, H, flags = []) {
  if (UNION_FLAGS[L] != null) return unionSvg(L, cs, W, H, flags);
  const [a, b, c, d, e, f] = cs;
  const r = (x, y, w, h, fl) => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${fl}"/>`;
  const p = (pts, fl) => `<polygon points="${pts}" fill="${fl}"/>`;
  const pp = (arr, fl) => p(arr.map(([x, y]) => `${F(x)},${F(y)}`).join(' '), fl);
  const line = (dd, fl, w) => `<path d="${dd}" stroke="${fl}" stroke-width="${F(w)}" fill="none"/>`;
  const t = Math.round(H * 0.2), cx = Math.round(W * 0.36);
  const bands = (cols, weights = null) => {
    const ws = weights || cols.map(() => 1), sum = ws.reduce((s, x) => s + x, 0);
    let y = 0, o = '';
    cols.forEach((col, i) => { const h = H * ws[i] / sum; o += r(0, y, W, h + (i < cols.length - 1 ? 0.5 : 0), col); y += h; });
    return o;
  };
  const vbands = (cols, weights = null) => {
    const ws = weights || cols.map(() => 1), sum = ws.reduce((s, x) => s + x, 0);
    let x = 0, o = '';
    cols.forEach((col, i) => { const w = W * ws[i] / sum; o += r(x, 0, w + (i < cols.length - 1 ? 0.5 : 0), H, col); x += w; });
    return o;
  };
  const stripes = (n, c1, c2) => { let o = ''; for (let i = 0; i < n; i++) o += r(0, (H * i) / n, W, H / n + 0.5, i % 2 ? c2 : c1); return o; };
  const nordicX = (k1, k2 = 0, col1 = b, col2 = c) => r(cx - t * k1 / 2, 0, t * k1, H, col1) + r(0, H / 2 - t * k1 / 2, W, t * k1, col1)
    + (k2 ? r(cx - t * k2 / 2, 0, t * k2, H, col2) + r(0, H / 2 - t * k2 / 2, W, t * k2, col2) : '');
  const zig = (n, x0, amp) => {   // sågtand längs en lodrät linje x0
    const pts = [[0, 0], [x0, 0]];
    for (let i = 0; i < n; i++) pts.push([x0 + amp, (H * (i + 0.5)) / n], [x0, (H * (i + 1)) / n]);
    pts.push([0, H]);
    return pts;
  };
  switch (L) {
    case 'solid': return r(0, 0, W, H, a);
    case 'h2': return r(0, 0, W, H / 2, a) + r(0, H / 2, W, H / 2, b);
    case 'h3': return r(0, 0, W, H / 3 + 0.5, a) + r(0, H / 3, W, H / 3 + 0.5, b) + r(0, 2 * H / 3, W, H / 3, c);
    case 'v2': return r(0, 0, W / 2, H, a) + r(W / 2, 0, W / 2, H, b);
    case 'v3': return r(0, 0, W / 3 + 0.5, H, a) + r(W / 3, 0, W / 3 + 0.5, H, b) + r(2 * W / 3, 0, W / 3, H, c);
    case 'h3wide': return r(0, 0, W, H, a) + r(0, H / 4, W, H / 2, b);
    case 'hband': return r(0, 0, W, H, a) + r(0, H * 0.3, W, H * 0.4, c) + r(0, H * 0.38, W, H * 0.24, b);
    case 'hstripes': { let o = ''; for (let i = 0; i < 9; i++) o += r(0, (H * i) / 9, W, H / 9 + 0.5, i % 2 ? b : a); return o; }
    case 'stars': { let o = ''; for (let i = 0; i < 13; i++) o += r(0, (H * i) / 13, W, H / 13 + 0.5, i % 2 ? b : a); return o + r(0, 0, W * 0.42, H * 7 / 13, c); }
    case 'nordic': return r(0, 0, W, H, a) + r(cx - t / 2, 0, t, H, b) + r(0, H / 2 - t / 2, W, t, b);
    case 'nordic2': return r(0, 0, W, H, a) + r(cx - t * 0.8, 0, t * 1.6, H, b) + r(0, H / 2 - t * 0.8, W, t * 1.6, b) + r(cx - t * 0.4, 0, t * 0.8, H, c) + r(0, H / 2 - t * 0.4, W, t * 0.8, c);
    case 'cross': return r(0, 0, W, H, a) + r(W / 2 - t / 2, 0, t, H, b) + r(0, H / 2 - t / 2, W, t, b);
    case 'saltire': return r(0, 0, W, H, a) + `<path d="M0 0 L${W} ${H} M${W} 0 L0 ${H}" stroke="${b}" stroke-width="${t}"/>`;
    case 'union': return r(0, 0, W, H, a) + `<path d="M0 0 L${W} ${H} M${W} 0 L0 ${H}" stroke="${b}" stroke-width="${t * 0.8}"/>` + r(W / 2 - t * 0.6, 0, t * 1.2, H, c) + r(0, H / 2 - t * 0.6, W, t * 1.2, c);
    case 'canton': return r(0, 0, W, H, a) + r(0, 0, W / 2, H / 2, b);
    case 'vband': return r(0, 0, W, H / 3 + 0.5, a) + r(0, H / 3, W, H / 3 + 0.5, b) + r(0, 2 * H / 3, W, H / 3, c) + r(0, 0, W * 0.26, H, d);
    case 'triangle': return r(0, 0, W, H / 2, a) + r(0, H / 2, W, H / 2, b) + p(`0,0 ${W * 0.45},${H / 2} 0,${H}`, c);
    case 'chevron': return r(0, 0, W, H / 3 + 0.5, a) + r(0, H / 3, W, H / 3 + 0.5, b) + r(0, 2 * H / 3, W, H / 3, c) + p(`0,0 ${W * 0.33},${H / 2} 0,${H}`, d);
    case 'bend': return r(0, 0, W, H, a) + p(`0,${H} 0,${H * 0.72} ${W * 0.86},0 ${W},0 ${W},${H * 0.28} ${W * 0.14},${H}`, b);
    case 'perbend': return p(`0,0 ${W},0 0,${H}`, a) + p(`${W},0 ${W},${H} 0,${H}`, b);
    case 'quartered': return r(0, 0, W / 2, H / 2, a) + r(W / 2, 0, W / 2, H / 2, b) + r(0, H / 2, W / 2, H / 2, b) + r(W / 2, H / 2, W / 2, H / 2, a);
    case 'pall': return r(0, 0, W, H / 2, a) + r(0, H / 2, W, H / 2, b) + `<path d="M0 0 L${W * 0.4} ${H / 2} L0 ${H} M${W * 0.4} ${H / 2} H${W}" stroke="${c}" stroke-width="${H * 0.22}" fill="none"/>` + p(`0,${H * 0.14} ${W * 0.26},${H / 2} 0,${H * 0.86}`, d);
    case 'border': { const k = H * 0.12; return r(0, 0, W, H, b) + r(k, k, W - 2 * k, H - 2 * k, a); }
    case 'disk': return r(0, 0, W, H, a) + `<circle cx="${W / 2}" cy="${H / 2}" r="${H * 0.3}" fill="${b}"/>`;
    case 'rays': {
      let o = r(0, 0, W, H, a);
      for (let i = 0; i < 16; i += 2) {
        const a1 = (i * Math.PI) / 8, a2 = ((i + 1) * Math.PI) / 8, R = W;
        o += p(`${W / 2},${H / 2} ${(W / 2 + R * Math.cos(a1)).toFixed(1)},${(H / 2 + R * Math.sin(a1)).toFixed(1)} ${(W / 2 + R * Math.cos(a2)).toFixed(1)},${(H / 2 + R * Math.sin(a2)).toFixed(1)}`, b);
      }
      return o + `<circle cx="${W / 2}" cy="${H / 2}" r="${H * 0.2}" fill="${c}"/>`;
    }
    case 'diamond': return r(0, 0, W, H, a) + p(`${W / 2},${H * 0.06} ${W * 0.94},${H / 2} ${W / 2},${H * 0.94} ${W * 0.06},${H / 2}`, b);
    // ----- V5.24 -----
    case 'h3thin': return bands([a, b, c], [2, 1, 2]);
    case 'h4': return bands([a, b, c, d]);
    case 'h5': return bands([a, b, c, b, a], [1, 1, 2, 1, 1]);
    case 'h5c': return bands([a, b, c, d, e]);
    case 'h6c': return bands([a, b, c, d, e, f]);
    case 'hband2': return r(0, 0, W, H, a) + r(0, H * 0.1, W, H * 0.15, b) + r(0, H * 0.75, W, H * 0.15, b);
    case 'wavy': {
      const wv = (y0, up) => {
        let dd = `M0 ${up ? 0 : H}V${F(y0)}`;
        const n = 4, seg = W / n;
        for (let i = 0; i < n; i++) dd += `Q${F(seg * i + seg / 4)} ${F(y0 - H * 0.07)} ${F(seg * i + seg / 2)} ${F(y0)}T${F(seg * (i + 1))} ${F(y0)}`;
        return `<path d="${dd}V${up ? 0 : H}Z" fill="${up ? a : c}"/>`;
      };
      return r(0, 0, W, H, b) + wv(H * 0.34, true) + wv(H * 0.66, false);
    }
    case 'serratedH': {
      const n = Math.max(5, Math.round(W / 7)), pts = [[0, 0], [W, 0], [W, H / 2]];
      for (let i = n; i > 0; i--) pts.push([(W * (i - 0.5)) / n, H / 2 + H * 0.1], [(W * (i - 1)) / n, H / 2]);
      return r(0, 0, W, H, b) + pp(pts, a);
    }
    case 'v3wide': return vbands([a, b, c], [1, 2, 1]);
    case 'v4': return vbands([a, b, c, d]);
    case 'vband2': return r(0, 0, W, H / 2, a) + r(0, H / 2, W, H / 2, b) + r(0, 0, W * 0.3, H, c);
    case 'serrated': return r(0, 0, W, H, a) + pp(zig(9, W * 0.28, W * 0.07), b);
    case 'h7': return stripes(7, a, b);
    case 'h13': return stripes(13, a, b);
    case 'vstripes': { let o = ''; for (let i = 0; i < 7; i++) o += r((W * i) / 7, 0, W / 7 + 0.5, H, i % 2 ? b : a); return o; }
    case 'stripescanton': return stripes(5, a, b) + r(0, 0, H * 3 / 5, H * 3 / 5, c);
    case 'stripestriangle': return stripes(5, a, b) + p(`0,0 ${W * 0.42},${H / 2} 0,${H}`, c);
    case 'diagstripes': {
      const L2 = Math.hypot(W, H), dx = W / L2, dy = -H / L2, nx = H / L2, ny = W / L2, n = 9, sw = (W * H * 2 / L2) / n;
      let o = r(0, 0, W, H, a);
      for (let j = 1; j < n; j += 2) {
        const s = (j - (n - 1) / 2) * sw, mx = W / 2 + nx * s, my = H / 2 + ny * s;
        o += line(`M${F(mx - dx * L2)} ${F(my - dy * L2)}L${F(mx + dx * L2)} ${F(my + dy * L2)}`, b, sw);
      }
      return o;
    }
    case 'nordicthin': return r(0, 0, W, H, a) + nordicX(0.55);
    case 'nordicwide': return r(0, 0, W, H, a) + nordicX(1.6);
    case 'nordicfim3': return r(0, 0, W, H, a) + nordicX(2.1, 1.45, b, c) + nordicX(0.75, 0, d);
    case 'crossfim': return r(0, 0, W, H, a) + r(W / 2 - t * 0.8, 0, t * 1.6, H, b) + r(0, H / 2 - t * 0.8, W, t * 1.6, b) + r(W / 2 - t * 0.45, 0, t * 0.9, H, c) + r(0, H / 2 - t * 0.45, W, t * 0.9, c);
    case 'cross4': return r(0, 0, W / 2, H / 2, a) + r(W / 2, 0, W / 2, H / 2, c) + r(0, H / 2, W / 2, H / 2, c) + r(W / 2, H / 2, W / 2, H / 2, a)
      + r(W / 2 - t / 2, 0, t, H, b) + r(0, H / 2 - t / 2, W, t, b);
    case 'saltirefim': return r(0, 0, W, H, a) + line(`M0 0L${W} ${H}M${W} 0L0 ${H}`, b, t * 1.25) + line(`M0 0L${W} ${H}M${W} 0L0 ${H}`, c, t * 0.6);
    case 'saltirequad': return pp([[0, 0], [W, 0], [W / 2, H / 2]], a) + pp([[0, H], [W, H], [W / 2, H / 2]], a)
      + pp([[0, 0], [0, H], [W / 2, H / 2]], c) + pp([[W, 0], [W, H], [W / 2, H / 2]], c) + line(`M0 0L${W} ${H}M${W} 0L0 ${H}`, b, t * 0.9);
    case 'pallUp': return pp([[0, 0], [W, 0], [W / 2, H / 2]], a) + pp([[0, 0], [W / 2, H / 2], [W / 2, H], [0, H]], b) + pp([[W, 0], [W / 2, H / 2], [W / 2, H], [W, H]], c)
      + `<path d="M0 0L${F(W / 2)} ${F(H / 2)}L${W} 0M${F(W / 2)} ${F(H / 2)}V${H}" stroke="${d}" stroke-width="${F(H * 0.2)}" fill="none"/>`;
    case 'cantonH2': return r(0, 0, W, H / 2, a) + r(0, H / 2, W, H / 2, b) + r(0, 0, W * 0.4, H / 2, c);
    case 'quarterly4': return r(0, 0, W / 2, H / 2, a) + r(W / 2, 0, W / 2, H / 2, b) + r(0, H / 2, W / 2, H / 2, c) + r(W / 2, H / 2, W / 2, H / 2, d);
    case 'bendsin': return r(0, 0, W, H, a) + p(`${W},${H} ${W},${H * 0.72} ${W * 0.14},0 0,0 0,${H * 0.28} ${W * 0.86},${H}`, b);
    case 'bendfim': return pp([[0, 0], [W, 0], [0, H]], a) + pp([[W, 0], [W, H], [0, H]], d) + line(`M0 ${H}L${W} 0`, b, H * 0.42) + line(`M0 ${H}L${W} 0`, c, H * 0.26);
    case 'perbendsin': return p(`0,0 ${W},0 ${W},${H}`, a) + p(`0,0 ${W},${H} 0,${H}`, b);
    case 'diag3': return r(0, 0, W, H, b) + pp([[0, 0], [W * 0.78, 0], [0, H * 0.78]], a) + pp([[W, H], [W * 0.22, H], [W, H * 0.22]], c);
    case 'tri4': return pp([[0, 0], [W, 0], [W / 2, H / 2]], a) + pp([[0, H], [W, H], [W / 2, H / 2]], a) + pp([[0, 0], [0, H], [W / 2, H / 2]], b) + pp([[W, 0], [W, H], [W / 2, H / 2]], b);
    case 'checkered': {
      const cols = 6, rows = Math.max(2, Math.round((cols * H) / W)), cw = W / cols, ch = H / rows;
      let o = r(0, 0, W, H, a);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if ((i + j) % 2) o += r(i * cw, j * ch, cw + 0.3, ch + 0.3, b);
      return o;
    }
    case 'triangleR': return r(0, 0, W, H / 2, a) + r(0, H / 2, W, H / 2, b) + p(`${W},0 ${W * 0.55},${H / 2} ${W},${H}`, c);
    case 'triangleTall': return r(0, 0, W, H, a) + p(`0,0 ${W},${H / 2} 0,${H}`, b);
    case 'chevronTop': return r(0, 0, W, H, a) + p(`0,0 ${W / 2},${H * 0.62} ${W},0`, b);
    case 'chevronBottom': return r(0, 0, W, H, a) + p(`0,${H} ${W / 2},${H * 0.38} ${W},${H}`, b);
    case 'frame': { const k = H * 0.1; return r(0, 0, W, H, c) + r(k, k, W - 2 * k, H - 2 * k, b) + r(2 * k, 2 * k, W - 4 * k, H - 4 * k, a); }
    case 'diskhoist': return r(0, 0, W, H, a) + `<circle cx="${F(W * 0.45)}" cy="${H / 2}" r="${F(H * 0.3)}" fill="${b}"/>`;
    case 'rings': return r(0, 0, W, H, a) + [[0.46, b], [0.36, c], [0.26, b], [0.16, c]].map(([k, col]) => `<circle cx="${W / 2}" cy="${H / 2}" r="${F(H * k)}" fill="${col}"/>`).join('');
    case 'rays32': {
      let o = r(0, 0, W, H, a);
      for (let i = 0; i < 32; i += 2) {
        const a1 = (i * Math.PI) / 16, a2 = ((i + 1) * Math.PI) / 16, R = W;
        o += pp([[W / 2, H / 2], [W / 2 + R * Math.cos(a1), H / 2 + R * Math.sin(a1)], [W / 2 + R * Math.cos(a2), H / 2 + R * Math.sin(a2)]], b);
      }
      return o;
    }
    case 'raysHoist': {
      let o = r(0, 0, W, H, a);
      for (let i = 0; i < 12; i += 2) {
        const a1 = -Math.PI / 2 + (i * Math.PI) / 12, a2 = -Math.PI / 2 + ((i + 1) * Math.PI) / 12, R = W * 1.3;
        o += pp([[0, H / 2], [R * Math.cos(a1), H / 2 + R * Math.sin(a1)], [R * Math.cos(a2), H / 2 + R * Math.sin(a2)]], b);
      }
      return o;
    }
    default: return r(0, 0, W, H, a);
  }
}

// ---------- mönster ovanpå fälten ----------
function patternSvg(pat, W, H) {
  if (!pat) return '';
  const s = H / 10, c = pat.c;
  let o = '';
  switch (pat.k) {
    case 'stripes': for (let y = s / 2; y < H; y += s) o += `<rect x="0" y="${F(y)}" width="${W}" height="${F(s / 2)}"/>`; break;
    case 'vstripes': for (let x = s / 2; x < W; x += s) o += `<rect x="${F(x)}" y="0" width="${F(s / 2)}" height="${H}"/>`; break;
    case 'diag': for (let x = -H; x < W + H; x += s) o += `<path d="M${F(x)} ${H}L${F(x + H)} 0" stroke-width="${F(s * 0.38)}"/>`; break;
    case 'checks': for (let x = 0, i = 0; x < W; x += s, i++) for (let y = 0, j = 0; y < H; y += s, j++) if ((i + j) % 2) o += `<rect x="${F(x)}" y="${F(y)}" width="${F(s)}" height="${F(s)}"/>`; break;
    case 'dots': for (let x = s / 2, i = 0; x < W; x += s, i++) for (let y = s / 2; y < H; y += s) o += `<circle cx="${F(x)}" cy="${F(y + (i % 2 ? s / 2 : 0))}" r="${F(s * 0.2)}"/>`; break;
    case 'grid': for (let x = s; x < W; x += s) o += `<rect x="${F(x)}" y="0" width="${F(s * 0.14)}" height="${H}"/>`; for (let y = s; y < H; y += s) o += `<rect x="0" y="${F(y)}" width="${W}" height="${F(s * 0.14)}"/>`; break;
    case 'waves': for (let y = s; y < H + s; y += s * 1.4) { let dd = `M0 ${F(y)}`; for (let x = 0; x < W; x += s * 2) dd += `q${F(s / 2)} ${F(-s / 2)} ${F(s)} 0t${F(s)} 0`; o += `<path d="${dd}" stroke-width="${F(s * 0.22)}" fill="none"/>`; } break;
    case 'zigzag': for (let y = s; y < H + s; y += s * 1.4) { let dd = `M0 ${F(y)}`; for (let x = 0; x < W; x += s) dd += `l${F(s / 2)} ${F(-s / 2)}l${F(s / 2)} ${F(s / 2)}`; o += `<path d="${dd}" stroke-width="${F(s * 0.22)}" fill="none"/>`; } break;
    default: return '';
  }
  return `<g fill="${c}" stroke="${c}" opacity="${pat.o}">${o}</g>`;
}

// var symbolen sitter och hur stor den är: [mitt x, mitt y, storlek]
const CANTON_T = { nordic: 0.5, nordicthin: 0.28, nordicwide: 0.8, nordic2: 0.8, nordicfim3: 1.05 };
// i vimplarna, svalstjärten och banéret: [x, y, storlek] som andelar av W, H och höjden (banéret: bredden)
const SHAPE_POS = {
  pennant: { center: [0.3, 0.64, 0.7], top: [0.3, 0.24, 0.5], bottom: [0.3, 0.76, 0.5], hoist: [0.15, 0.5, 0.55], fly: [0.52, 0.76, 0.42] },
  pennon: { center: [0.3, 0.5, 0.8], top: [0.24, 0.3, 0.45], bottom: [0.24, 0.7, 0.45], hoist: [0.15, 0.5, 0.6], fly: [0.56, 0.5, 0.34] },
  swallow: { fly: [0.6, 0.5, 0.75], center: [0.43, 0.5, 1] },
  banner: { center: [0.5, 0.42, 1, 'W'], top: [0.5, 0.2, 0.62, 'W'], bottom: [0.5, 0.66, 0.62, 'W'], hoist: [0.25, 0.42, 0.75, 'W'], fly: [0.75, 0.42, 0.75, 'W'] },
};
function symBox(layout, pos, k, W, H, lx = 0.5, ly = 0.5, ratio = null) {
  if (pos === 'free') return [lx * W, ly * H, Math.min(H, ratio === 'banner' ? W : H) * k];
  const sp = SHAPE_POS[ratio]?.[pos];
  if (sp) return [W * sp[0], H * sp[1], (sp[3] === 'W' ? W : H) * k * sp[2]];
  if (pos === 'top' || pos === 'bottom') return [W / 2, H * (pos === 'top' ? 0.25 : 0.75), H * k * 0.6];
  if (pos === 'fly') {
    const fx = ['triangleR'].includes(layout) ? W * 0.86 : W * 0.8;
    return [fx, H / 2, H * k * 0.75];
  }
  if (pos === 'canton' || layout === 'stars') {
    // hörnfältet: korsens övre vänstra ruta, stjärnbanerets blå fält, annars en fjärdedel
    const t = H * 0.2;
    const [cw, ch] = layout === 'stars' ? [W * 0.42, H * 7 / 13]
      : layout === 'stripescanton' ? [H * 3 / 5, H * 3 / 5]
        : layout === 'cantonH2' ? [W * 0.4, H / 2]
          : CANTON_T[layout] != null ? [W * 0.36 - t * CANTON_T[layout], H / 2 - t * CANTON_T[layout]]
            : ['cross', 'union', 'saltire', 'crossfim', 'cross4', 'saltirefim', 'saltirequad'].includes(layout) ? [W / 2 - t * 0.6, H / 2 - t * 0.6] : [W / 2, H / 2];
    return [cw / 2, ch / 2, Math.min(cw, ch) * k * 1.15];
  }
  if (pos === 'hoist') {
    const hx = ['triangle', 'chevron', 'pall', 'stripestriangle', 'triangleTall', 'raysHoist'].includes(layout) ? W * 0.14
      : ['nordic', 'nordic2', 'nordicthin', 'nordicwide', 'nordicfim3'].includes(layout) ? W * 0.18 : ['vband', 'serrated'].includes(layout) ? W * 0.13
        : layout === 'vband2' ? W * 0.15 : W * 0.2;
    return [hx, H / 2, H * k * 0.75];
  }
  if (layout === 'diskhoist') return [W * 0.45, H / 2, H * k];
  return [W / 2, H / 2, H * k];
}

// var de flera symbolerna står: rad, kolumn, båge, ring eller rutnät — samma platser som förr för ×3 rad, ×5 båge och ×12 ring
function spotsOf(n, arr, x, y, size) {
  if (n <= 1) return [[x, y, size]];
  if (arr === 'row' || arr === 'col') {
    const item = size * (n <= 3 ? 0.5 : 1.5 / n), step = item * 1.24;
    return Array.from({ length: n }, (_, i) => { const o = (i - (n - 1) / 2) * step; return arr === 'row' ? [x + o, y, item] : [x, y + o, item]; });
  }
  if (arr === 'arc') {
    const m = (n - 1) / 2, step = size * Math.min(0.6, 1.6 / (n - 1)), item = size * Math.min(0.36, 1.8 / n);
    return Array.from({ length: n }, (_, j) => { const i = j - m; return [x + i * step, y - Math.cos(i / m) * size * 0.25 + size * 0.1, item]; });
  }
  if (arr === 'grid') {
    const cols = Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / cols), cw = (size * 1.6) / cols, ch = size / rows, item = Math.min(cw, ch) * 0.86;
    const out = [];
    for (let i = 0; i < n; i++) {
      const rI = Math.floor(i / cols), inRow = rI === rows - 1 ? n - rI * cols : cols, cI = i % cols;
      out.push([x + (cI - (inRow - 1) / 2) * cw, y + (rI - (rows - 1) / 2) * ch, item]);
    }
    return out;
  }
  // ring
  const item = size * Math.min(0.3, 2.16 / n);
  return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / n; return [x + Math.cos(a) * size * 0.42, y + Math.sin(a) * size * 0.42, item]; });
}

function layerSvg(L, layout, W, H, ratio) {
  if (!L?.s) return '';
  const [x, y, size] = symBox(layout, L.p, L.z, W, H, L.x, L.y, ratio);
  const isShape = !!SYMBOLS[L.s];
  const a2 = L.s[0] === '@' ? L.s.slice(1) : null;
  return spotsOf(L.n, L.a, x, y, size).map(([sx, sy, sz]) => {
    const rot = L.r ? ` rotate(${L.r})` : '', mir = L.m ? -1 : 1;
    if (a2) {   // 5.38: ett lands flagga som lager, 3:2, med ram i konturens färg
      const fw = sz * 1.05, fh = fw * 2 / 3, k = L.o && L.w > 0 ? (L.w * sz) / 100 : 0;
      return `<g transform="translate(${F(sx)} ${F(sy)})${rot}${L.m ? ' scale(-1 1)' : ''}">${k ? `<rect x="${F(-fw / 2 - k)}" y="${F(-fh / 2 - k)}" width="${F(fw + 2 * k)}" height="${F(fh + 2 * k)}" fill="${L.o}"/>` : ''}`
        + `${realFlagSvg(a2, -fw / 2, -fh / 2, fw, fh)}</g>`;
    }
    if (isShape) {
      const s = sz / 100;
      const out = L.o && L.w > 0 ? `<g stroke="${L.o}" stroke-width="${L.w * 2}" stroke-linejoin="round">${shapeSvg(L.s, L.o)}</g>` : '';
      return `<g transform="translate(${F(sx)} ${F(sy)})${rot} scale(${(mir * s).toFixed(4)} ${s.toFixed(4)}) translate(-50 -50)">${out}${shapeSvg(L.s, L.c)}</g>`;
    }
    return `<g transform="translate(${F(sx)} ${F(sy)})${rot}${L.m ? ' scale(-1 1)' : ''}">${ikonSvg(L.s, sz) || `<text x="0" y="${F(sz * 0.05)}" font-size="${F(sz * 0.82)}" text-anchor="middle" dominant-baseline="central" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${esc(L.s)}</text>`}</g>`;
  }).join('');
}

function textSvg(T, W, H) {
  if (!T?.t) return '';
  const font = (FONTS.find(([k]) => k === T.f) || FONTS[0])[2];
  const pix = T.f === 'pixel' || !T.f;
  const fs = H * [0.085, 0.115, 0.15][T.z - 1] * (pix ? 0.85 : 1);
  const y = { top: 0.15, bottom: 0.85, center: 0.5, ribbon: 0.83 }[T.p] * H;
  let o = '';
  const maxW = T.p === 'ribbon' ? W * 0.58 : W * 0.88;
  if (T.p === 'ribbon') {
    const hh = H * 0.17, x0 = W * 0.18, x1 = W * 0.82, tail = (sx, dir) => [[sx, y - hh * 0.25], [sx + dir * W * 0.11, y - hh * 0.25], [sx + dir * W * 0.07, y + hh * 0.22], [sx + dir * W * 0.11, y + hh * 0.7], [sx, y + hh * 0.7]];
    const pts = (a) => a.map(([px, py]) => `${F(px)},${F(py)}`).join(' ');
    o += `<polygon points="${pts(tail(x0 + W * 0.03, -1))}" fill="${T.b}"/><polygon points="${pts(tail(x0 + W * 0.03, -1))}" fill="#000" opacity="0.28"/>`
      + `<polygon points="${pts(tail(x1 - W * 0.03, 1))}" fill="${T.b}"/><polygon points="${pts(tail(x1 - W * 0.03, 1))}" fill="#000" opacity="0.28"/>`
      + `<rect x="${F(x0)}" y="${F(y - hh / 2)}" width="${F(x1 - x0)}" height="${F(hh)}" fill="${T.b}"/>`;
  }
  const est = T.t.length * fs * (pix ? 1.0 : T.f === 'sans' ? 0.72 : 0.6);
  const fit = est > maxW ? ` textLength="${F(maxW)}" lengthAdjust="spacingAndGlyphs"` : '';
  return o + `<text x="${F(W / 2)}" y="${F(y + fs * 0.06)}" font-size="${F(fs)}" font-family="${esc(font)}" font-weight="${T.f === 'sans' ? 900 : 400}" fill="${T.c}" text-anchor="middle" dominant-baseline="central"${fit}>${esc(T.t)}</text>`;
}

function fringeSvg(c, W, H) {
  if (!c) return '';
  const k = H * 0.05;
  return `<g fill="none" stroke="${c}"><path d="M0 ${F(k / 2)}H${F(W - k / 2)}V${F(H - k / 2)}H0" stroke-width="${F(k)}" stroke-dasharray="${F(k * 0.5)} ${F(k * 0.35)}"/>`
    + `<path d="M0 ${F(k * 1.1)}H${F(W - k * 1.1)}V${F(H - k * 1.1)}H0" stroke-width="${F(k * 0.3)}"/></g>`;
}

export function ratioOf(spec) { return RATIOS[spec?.ratio] || RATIOS['3:2']; }
function hashStr(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

// Flaggan som en SVG-sträng i pixelstorlek w × h (h räknas ur formatet om det saknas)
export function flagSvg(spec, w = 60, h = null) {
  if (!spec) return '';
  const S = cleanSpec(spec);
  const [W, H] = ratioOf(S);
  const hh = h ?? Math.round(w * H / W);
  const cs = S.colors;
  const shaped = SHAPED[S.ratio] ? SHAPED[S.ratio](W, H).map(([x, y]) => `${F(x)},${F(y)}`).join(' ') : null;
  // klippets id räknas ur specen: samma flagga får samma id (globens banér laddar inte om bilden i onödan)
  const cid = shaped ? 'fmc' + hashStr(JSON.stringify(S)) : null;
  const body = layoutSvg(S.layout, cs, W, H, S.flags || []) + patternSvg(S.pat, W, H) + S.layers.map((L) => layerSvg(L, S.layout, W, H, S.ratio)).join('')
    + textSvg(S.text, S.ratio === 'pennant' || S.ratio === 'pennon' ? W * 0.6 : W, H) + fringeSvg(S.fringe, W, H);
  const ew = S.edge ? H * 0.025 * S.edge.w : 0;
  const edge = S.edge ? (shaped ? `<polygon points="${shaped}" fill="none" stroke="${S.edge.c}" stroke-width="${F(ew * 2)}"/>` : `<rect x="${F(ew / 2)}" y="${F(ew / 2)}" width="${F(W - ew)}" height="${F(H - ew)}" fill="none" stroke="${S.edge.c}" stroke-width="${F(ew)}"/>`) : '';
  const frame = shaped ? `<polygon points="${shaped}" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="0.5"/>` : `<rect x="0.25" y="0.25" width="${W - 0.5}" height="${H - 0.5}" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="0.5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${w}" height="${hh}" preserveAspectRatio="${shaped ? 'xMidYMid meet' : 'none'}" style="display:block">`
    + (shaped ? `<defs><clipPath id="${cid}"><polygon points="${shaped}"/></clipPath></defs><g clip-path="url(#${cid})">${body}${edge}</g>` : body + edge)
    + frame + '</svg>';
}
export function flagDataUrl(spec, w = 60) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(flagSvg(spec, w));
}

// ---------- förslag ----------
const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
// ett lager med standardvärden
export function newLayer(s = 'star5', c = '#ffffff', extra = {}) {
  return { s, c, p: 'center', x: 0.5, y: 0.5, z: 0.56, r: 0, m: false, n: 1, a: 'row', o: null, w: 0, ...extra };
}
// En slumpad flagga — oftast i landets egna färger så den känns som deras
export function randomSpec(nationColors = null) {
  const pal = nationColors?.length ? [...nationColors, ...FLAG_PALETTE] : FLAG_PALETTE;
  const cols = [];
  while (cols.length < 6) {
    const c = pick(cols.length < 2 && nationColors?.length ? nationColors : pal);
    if (!cols.includes(c) || cols.length >= 4) cols.push(c);
  }
  const ids = Object.keys(SYMBOLS);
  const nl = Math.random() < 0.15 ? 0 : Math.random() < 0.7 ? 1 : Math.random() < 0.7 ? 2 : 3;
  const layers = [];
  for (let i = 0; i < nl; i++) {
    const useShape = Math.random() < 0.85;
    const n = Math.random() < 0.18 ? pick([3, 5, 7, 12]) : 1;
    layers.push(newLayer(useShape ? pick(ids) : pick(EMOJI), pick(['#ffffff', '#ffcd00', '#000000', cols[0], cols[1]]), {
      p: i === 0 ? pick(['center', 'center', 'hoist', 'canton']) : pick(['top', 'bottom', 'fly', 'canton', 'hoist']),
      z: i === 0 ? pick([0.42, 0.56, 0.56, 0.72]) : pick([0.3, 0.42]), n, a: n === 12 || n === 7 ? 'ring' : n === 5 ? 'arc' : 'row',
      o: Math.random() < 0.2 ? pick(['#000000', '#ffffff', '#ffcd00']) : null, w: 0,
    }));
    if (layers[i].o) layers[i].w = pick([3, 5]);
  }
  return cleanSpec({
    layout: pick(LAYOUTS)[0], colors: cols, layers,
    pat: Math.random() < 0.08 ? { k: pick(PATTERNS)[0], c: pick(['#000000', '#ffffff']), o: 0.18 } : null,
    edge: Math.random() < 0.08 ? { c: pick(['#ffffff', '#ffcd00', '#000000']), w: 1 } : null,
    fringe: Math.random() < 0.05 ? '#d4af37' : null,
    ratio: pick(['3:2', '3:2', '3:2', '2:1', '5:3', '1:1', '4:3', 'swallow']), name: '',
  });
}
// Färdiga mallar att börja från, i landets färger (stilar som är vanliga i världen — inga kopior av riktiga flaggor)
export function presetSpecs(nc) {
  const [a, b] = nc?.length ? nc : ['#0039a6', '#ffcd00'];
  const c = nc?.[2] || '#ffffff';
  const L = newLayer;
  return [
    { name: 'TRIKOLOREN', layout: 'v3', colors: [a, '#ffffff', b, a], sym: null, symPos: 'center', symSize: 2, symCount: 1, ratio: '3:2' },
    { name: 'NORDISKA KORSET', layout: 'nordic', colors: [a, b, c, a], sym: null, symPos: 'center', symSize: 2, symCount: 1, ratio: '3:2' },
    { name: 'STJÄRNBANERET', layout: 'stars', colors: [a, '#ffffff', b, a], sym: 'star5', symColor: '#ffffff', symPos: 'canton', symSize: 2, symCount: 12, ratio: '2:1' },
    { name: 'SOLFLAGGAN', layout: 'rays', colors: ['#ffffff', a, b, a], sym: null, symPos: 'center', symSize: 2, symCount: 1, ratio: '3:2' },
    { name: 'HALVMÅNEN', layout: 'solid', colors: [a, b, c, a], sym: 'crescentstar', symColor: '#ffffff', symPos: 'center', symSize: 2, symCount: 1, ratio: '3:2' },
    { name: 'UNIONEN', layout: 'union', colors: [a, '#ffffff', b, a], sym: null, symPos: 'center', symSize: 2, symCount: 1, ratio: '2:1' },
    { name: 'STJÄRNRINGEN', layout: 'solid', colors: [a, b, c, a], sym: 'star5', symColor: b, symPos: 'center', symSize: 3, symCount: 12, ratio: '3:2' },
    { name: 'STÅNGTRIANGELN', layout: 'triangle', colors: [a, '#ffffff', b, a], sym: 'star5', symColor: '#ffffff', symPos: 'hoist', symSize: 1, symCount: 1, ratio: '2:1' },
    // V5.24
    { name: 'ÖRNFANAN', layout: 'h3wide', colors: [a, b, a, a, '#ffffff', '#000000'], layers: [L('eagle', a, { z: 0.6, o: b, w: 0 }), L('crown2', '#d4af37', { p: 'free', x: 0.5, y: 0.18, z: 0.18 })], ratio: '3:2' },
    { name: 'LEJONFANAN', layout: 'vband2', colors: [a, b, '#ffffff', a, a, a], layers: [L('lion', a, { p: 'hoist', z: 0.6 })], ratio: '2:1' },
    { name: 'SÅGTANDEN', layout: 'serrated', colors: [a, '#ffffff', a, a, a, a], layers: [L('star5', '#ffffff', { p: 'fly', z: 0.42 })], ratio: '19:10' },
    { name: 'VÅGORNA', layout: 'wavy', colors: [a, '#ffffff', b, a, a, a], layers: [L('sunrays', '#ffcd00', { p: 'top', z: 0.5 })], ratio: '3:2' },
    { name: 'KUNGARIKET', layout: 'quarterly4', colors: [a, b, b, a, a, a], layers: [L('crown2', '#d4af37', { z: 0.52, o: '#000000', w: 3 })], edge: { c: '#d4af37', w: 2 }, ratio: '3:2' },
    { name: 'REPUBLIKEN', layout: 'cantonH2', colors: ['#ffffff', a, b, a, a, a], layers: [L('star5', '#ffffff', { p: 'canton', z: 0.56 })], ratio: '3:2' },
    { name: 'SÖDERHIMLEN', layout: 'solid', colors: [a, a, a, a, a, a], layers: [L('southern', '#ffffff', { p: 'fly', z: 0.8 }), L('star7', '#ffffff', { p: 'canton', z: 0.5 })], ratio: '2:1' },
    { name: 'FOLKETS FANA', layout: 'diag3', colors: [a, b, c, a, a, a], layers: [L('gear', '#ffffff', { p: 'canton', z: 0.6 }), L('wheat', '#ffffff', { p: 'canton', z: 0.36 })], ratio: '3:2' },
    { name: 'DRAKFANAN', layout: 'bendfim', colors: [a, '#ffffff', b, a, a, a], layers: [L('dragon', '#ffffff', { z: 0.62, o: '#000000', w: 3 })], ratio: 'swallow' },
    { name: 'FJÄLLRIKET', layout: 'h2', colors: [a, b, a, a, a, a], layers: [L('peaks', '#ffffff', { z: 0.55, p: 'free', x: 0.36, y: 0.32 }), L('sun8', '#ffcd00', { p: 'free', x: 0.36, y: 0.74, z: 0.3 })], edge: { c: '#0039a6', w: 2 }, ratio: 'pennant' },
    { name: 'LAGERKRANSEN', layout: 'v3wide', colors: [a, '#ffffff', a, a, a, a], layers: [L('laurel', b, { z: 0.72 }), L('star5', b, { z: 0.3 })], ratio: '2:1' },
    { name: 'VALSPRÅKET', layout: 'h3thin', colors: [a, '#ffffff', a, a, a, a], layers: [L('shieldcross', b, { z: 0.5, p: 'free', x: 0.5, y: 0.42 })], text: { t: 'FRIHET', f: 'serif', c: a, b: '#ffffff', p: 'ribbon', z: 2 }, ratio: '3:2' },
  ];
}
// En gammal fana (ideologi- eller rikesfana i blocs.js-format) som spec — så att den går att bygga vidare på
export function specFromFlag(f) {
  if (!f) return null;
  const stripes = f.stripes || null;
  return {
    name: f.name || '',
    layout: stripes ? (stripes.length >= 7 ? 'stars' : stripes.length === 2 ? 'h2' : 'h3') : f.band ? 'hband' : 'solid',
    colors: stripes ? [stripes[0], stripes[1] || f.bg, stripes[2] || stripes[0], f.cornerBg || f.bg] : [f.bg, f.band || f.bg, f.band || f.bg, f.bg],
    sym: f.sym || null, symColor: f.symColor || '#ffffff', symPos: f.corner ? 'canton' : 'center', symSize: 2, symCount: 1, ratio: '3:2',
  };
}

// ---------- städning ----------
const POS_IDS = POSITIONS.map(([k]) => k);
const ARR_IDS = ARRANGE.map(([k]) => k);
const symOk = (s) => !!s && (!!SYMBOLS[s] || EMOJI.includes(s) || /^@[A-Z]{2}$/.test(s));
// 5.38: unionens länder — två stora bokstäver (ISO alpha-2), inga dubbletter, högst MAX_FLAGS
export function cleanFlags(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const v of list) { const a = String(v || '').toUpperCase(); if (A2_RE.test(a) && !out.includes(a)) out.push(a); if (out.length >= MAX_FLAGS) break; }
  return out;
}
// alla länder vars flagga syns i specen (unionens mall + flagglager)
export function specFlagCodes(spec) {
  if (!spec) return [];
  const S = cleanSpec(spec);
  const n = UNION_FLAGS[S.layout];
  const out = n == null ? [] : (S.flags || []).slice(0, n || MAX_FLAGS);
  for (const L of S.layers) if (L.s[0] === '@' && !out.includes(L.s.slice(1))) out.push(L.s.slice(1));
  return out;
}
function cleanLayer(L) {
  if (!L || typeof L !== 'object' || !symOk(L.s)) return null;
  const n = COUNTS.includes(+L.n) ? +L.n : 1;
  const o = L.o ? safeColor(L.o, null) : null;
  return {
    s: L.s, c: safeColor(L.c, '#ffffff'), p: POS_IDS.includes(L.p) ? L.p : 'center',
    x: r3(num(L.x, 0, 1, 0.5)), y: r3(num(L.y, 0, 1, 0.5)), z: r3(num(L.z, 0.08, 1.4, 0.56)),
    r: Math.round(num(L.r, -180, 180, 0)), m: !!L.m, n, a: ARR_IDS.includes(L.a) ? L.a : 'row',
    o, w: o ? Math.round(num(L.w, 0, 10, 0) * 2) / 2 : 0,
  };
}
// de gamla fälten (sym, symColor …) → ett lager
function legacyLayer(x) {
  if (!symOk(x.sym) || x.symPos === 'none') return null;
  const n = [1, 3, 5, 12].includes(x.symCount) ? x.symCount : 1;
  return cleanLayer({ s: x.sym, c: x.symColor, p: ['center', 'hoist', 'canton'].includes(x.symPos) ? x.symPos : 'center',
    z: SIZE_K[([1, 2, 3].includes(x.symSize) ? x.symSize : 2) - 1], n, a: n === 5 ? 'arc' : n === 12 ? 'ring' : 'row' });
}
const plainText = (t, max) => String(t || '').replace(/[<>"&]/g, '').slice(0, max);
// städa en spec som kommer från ett sparat parti eller ett annat rum
export function cleanSpec(x) {
  if (!x || typeof x !== 'object') return null;
  const layers = (Array.isArray(x.layers) ? x.layers.map(cleanLayer) : [legacyLayer(x)]).filter(Boolean).slice(0, MAX_LAYERS);
  const first = layers[0];
  const tx = x.text && typeof x.text === 'object' ? plainText(x.text.t, 24).trim() : '';
  const out = {
    layout: LAYOUTS.some(([id]) => id === x.layout) ? x.layout : 'h3',
    colors: [0, 1, 2, 3, 4, 5].map((i) => safeColor(x.colors?.[i], [...PALETTE.slice(0, 4), '#ffffff', '#000000'][i])),
    layers,
    // det första lagret också som förr — äldre versioner i samma rum ritar då flaggan nästan som den är
    sym: first && first.s[0] !== '@' ? first.s : null,
    symColor: first ? first.c : safeColor(x.symColor, '#ffffff'),
    symPos: first ? (['center', 'hoist', 'canton'].includes(first.p) ? first.p : 'center') : 'center',
    symSize: first ? 1 + SIZE_K.reduce((bi, k, i) => (Math.abs(k - first.z) < Math.abs(SIZE_K[bi] - first.z) ? i : bi), 0) : 2,
    symCount: first && [1, 3, 5, 12].includes(first.n) ? first.n : 1,
    ratio: RATIOS[x.ratio] ? x.ratio : '3:2',
    name: plainText(x.name, 28),
  };
  if (x.pat && PATTERNS.some(([k]) => k === x.pat.k)) out.pat = { k: x.pat.k, c: safeColor(x.pat.c, '#000000'), o: r3(num(x.pat.o, 0.05, 0.6, 0.2)) };
  if (tx) out.text = { t: tx, f: FONTS.some(([k]) => k === x.text.f) ? x.text.f : 'pixel', c: safeColor(x.text.c, '#ffffff'), b: safeColor(x.text.b, '#c8102e'),
    p: TEXT_POS.some(([k]) => k === x.text.p) ? x.text.p : 'bottom', z: [1, 2, 3].includes(x.text.z) ? x.text.z : 2 };
  if (x.edge && typeof x.edge === 'object' && safeColor(x.edge.c, null)) out.edge = { c: x.edge.c, w: [1, 2, 3].includes(x.edge.w) ? x.edge.w : 1 };
  if (x.fringe && safeColor(x.fringe, null)) out.fringe = x.fringe;
  const flags = cleanFlags(x.flags);
  if (flags.length) out.flags = flags;
  return out;
}
// lagren i en spec (äldre specar utan lager ger det gamla symbolfältet som ett lager)
export function specLayers(spec) { return cleanSpec(spec)?.layers || []; }
