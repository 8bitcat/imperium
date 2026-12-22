// IMPERIUM V5.24 — FLAGGSKAPARENS SYMBOLBIBLIOTEK. Carl: «Utveckla också flaggskaparen med symboler och annat
// enormt mycket annat».
// Varje symbol ritas som ren SVG i en ruta 100×100 med mitten i 50,50, i EN färg (c). Inga hål ritas med
// bakgrundsfärgen: urgröpningar görs med fill-rule="evenodd", så att symbolen kan få en kontur och ligga på
// vilken bakgrund som helst. flagmaker.js ritar de 22 gamla formerna (SHAPES) själv och resten härifrån.
//
// SYMBOLS[id] = { n: namn, cat: kategori, d: detaljnivå 0 enkel geometri · 1 måttlig · 2 detaljerad (sigillik),
//                 e: emoji för nationaldjuret (identity.js jämför med rikets djur) }

// 5.38 (Carl 12-20: «Utöka flaggskaparen enormt med mer symboler»): elva nya kategorier. Symbolerna i dem ritas i
// flagsymbols-djur.js, -natur.js, -stad.js och -tecken.js, som flagmaker.js läser in efter den här filen.
export const SYMBOL_CATS = [
  ['stjarnor', 'STJÄRNOR'], ['himmel', 'HIMLAKROPPAR'], ['kors', 'KORS'], ['djur', 'DJUR'], ['faglar', 'FÅGLAR'], ['fabel', 'FABELDJUR'],
  ['vapen', 'VAPEN & VERKTYG'], ['natur', 'NATUR'], ['vaxter', 'VÄXTER & FRUKT'], ['hav', 'HAV & SJÖFART'],
  ['heraldik', 'KRONOR & HERALDIK'], ['skoldar', 'SKÖLDAR & MÄRKEN'], ['kunskap', 'KUNSKAP & STAT'], ['vetenskap', 'VETENSKAP & TEKNIK'],
  ['byggnader', 'BYGGNADER'], ['fordon', 'FORDON & RESOR'], ['hantverk', 'HANTVERK & ARBETE'], ['sport', 'SPORT & LEK'],
  ['tecken', 'TECKEN & SYMBOLER'], ['ornament', 'ORNAMENT'], ['abstrakt', 'ABSTRAKT'],
  // 5.42 (Carl 12-22: «utöka också flaggskaparen enormt mycket med politiska symboler»): flagsymbols-politik/-rorelse/-statsmakt.js
  ['ideologi', 'IDEOLOGI & PARTIER'], ['revolution', 'REVOLUTION & ARBETE'], ['rorelse', 'RÖRELSER & PROTEST'], ['fred', 'FRED & ENIGHET'],
  ['statsmakt', 'STAT & DEMOKRATI'], ['emblem', 'STATSEMBLEM'],
];

// ---------- små ritverktyg ----------
const R1 = (n) => Math.round(n * 10) / 10;
const pt = ([x, y]) => `${R1(x)},${R1(y)}`;
export function starPts(n, outer, inner, cx = 50, cy = 50, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (rot + (i * 180) / n) * Math.PI / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}
const polar = (cx, cy, r, deg) => { const a = deg * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
const poly = (pts, c) => `<polygon points="${pts.map(pt).join(' ')}" fill="${c}"/>`;
const polyS = (s, c) => `<polygon points="${s}" fill="${c}"/>`;
const path = (d, c, eo = false) => `<path d="${d}" fill="${c}"${eo ? ' fill-rule="evenodd"' : ''}/>`;
const circ = (x, y, r, c) => `<circle cx="${R1(x)}" cy="${R1(y)}" r="${R1(r)}" fill="${c}"/>`;
const rect = (x, y, w, h, c) => `<rect x="${R1(x)}" y="${R1(y)}" width="${R1(w)}" height="${R1(h)}" fill="${c}"/>`;
const ell = (x, y, rx, ry, rot, c) => `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}"${rot ? ` transform="rotate(${R1(rot)} ${R1(x)} ${R1(y)})"` : ''} fill="${c}"/>`;
const circD = (x, y, r) => `M${R1(x - r)} ${R1(y)}a${R1(r)} ${R1(r)} 0 1 0 ${R1(2 * r)} 0a${R1(r)} ${R1(r)} 0 1 0 ${R1(-2 * r)} 0Z`;
const ellD = (x, y, rx, ry) => `M${R1(x - rx)} ${R1(y)}a${R1(rx)} ${R1(ry)} 0 1 0 ${R1(2 * rx)} 0a${R1(rx)} ${R1(ry)} 0 1 0 ${R1(-2 * rx)} 0Z`;
const ringD = (x, y, r1, r2) => circD(x, y, r1) + circD(x, y, r2);
const polyD = (pts) => 'M' + pts.map(pt).join('L') + 'Z';
const rectD = (x, y, w, h) => `M${R1(x)} ${R1(y)}h${R1(w)}v${R1(h)}h${R1(-w)}Z`;
// en tjock linje som fylld fyrhörning
function bar(x1, y1, x2, y2, w) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * w / 2, ny = (dx / L) * w / 2;
  return [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]];
}
const g = (tf, inner) => `<g transform="${tf}">${inner}</g>`;
const rotN = (inner, n, start = 0) => Array.from({ length: n }, (_, i) => g(`rotate(${R1(start + (i * 360) / n)} 50 50)`, inner)).join('');
const flipX = (inner) => g('matrix(-1 0 0 1 100 0)', inner);
const both = (inner) => inner + flipX(inner);   // vänster halva + spegelbilden
const crescentD = (cx1, r1, cx2, r2, cy = 50) => {
  const d = cx2 - cx1, a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a)), px = R1(cx1 + a);
  return `M${px} ${R1(cy - h)}A${r1} ${r1} 0 1 0 ${px} ${R1(cy + h)}A${r2} ${r2} 0 1 1 ${px} ${R1(cy - h)}Z`;
};
// en kvadratisk Bézier: punkt och riktning vid t
const qPt = (p0, p1, p2, t) => [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
const qAng = (p0, p1, p2, t) => {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return Math.atan2(dy, dx) * 180 / Math.PI;
};
// en kvist: stjälk längs en båge och blad på båda sidor
function sprig(c, p0, p1, p2, { n = 6, len = 12, wid = 4.2, ang = 38, w = 3.2, fruit = 0 } = {}) {
  let o = '';
  for (let i = 0; i < 16; i++) o += poly(bar(...qPt(p0, p1, p2, i / 16), ...qPt(p0, p1, p2, (i + 1) / 16), w * (1 - i / 22)), c);
  for (let i = 0; i < n; i++) {
    const t = 0.16 + (i / Math.max(1, n - 1)) * 0.8;
    const [x, y] = qPt(p0, p1, p2, t), a = qAng(p0, p1, p2, t);
    for (const s of [-1, 1]) {
      const aa = a + s * ang, [lx, ly] = polar(x, y, len * 0.55, aa);
      o += ell(lx, ly, len * 0.55, wid, aa, c);
    }
    if (fruit && i % 2) { const [fx, fy] = polar(x, y, len * 0.5, a + 90); o += circ(fx, fy, fruit, c); }
  }
  const [tx, ty] = p2, at = qAng(p0, p1, p2, 1), [lx, ly] = polar(tx, ty, len * 0.5, at);
  return o + ell(lx, ly, len * 0.55, wid, at, c);
}

export const SYMBOLS = {};
const DRAW = {};
export function def(id, n, cat, d, f, e) { SYMBOLS[id] = e ? { n, cat, d, e } : { n, cat, d }; if (f) DRAW[id] = f; }
// de 22 gamla formerna (ritas i flagmaker.js) får en kategori
const OLD = [['star5', 'stjarnor', 0], ['star6', 'stjarnor', 0], ['star8', 'stjarnor', 0], ['crescent', 'himmel', 0], ['crescentstar', 'himmel', 0],
  ['sun', 'himmel', 0], ['cross', 'kors', 0], ['plus', 'kors', 0], ['circle', 'abstrakt', 0], ['ring', 'abstrakt', 0], ['diamond', 'abstrakt', 0],
  ['triangle', 'abstrakt', 0], ['wheel', 'abstrakt', 1], ['crown', 'heraldik', 1], ['shield', 'heraldik', 1], ['tree', 'natur', 0],
  ['mountain', 'natur', 0], ['wave', 'natur', 0], ['leaf', 'natur', 0], ['hammer', 'vapen', 1], ['key', 'vapen', 1], ['sword', 'vapen', 0]];
export function registerOld(shapes) {
  // de gamla först i varje kategori
  const rest = Object.entries(SYMBOLS);
  for (const k of Object.keys(SYMBOLS)) delete SYMBOLS[k];
  for (const [id, cat, d] of OLD) if (shapes[id]) SYMBOLS[id] = { n: shapes[id], cat, d };
  for (const [k, v] of rest) if (!SYMBOLS[k]) SYMBOLS[k] = v;
}
export function symbolDraw(id, c) { return DRAW[id] ? DRAW[id](c) : ''; }

// ================================================================== STJÄRNOR
def('star4', 'FYRUDD', 'stjarnor', 0, (c) => polyS(starPts(4, 48, 13), c));
def('star7', 'SJUUDD', 'stjarnor', 0, (c) => polyS(starPts(7, 48, 22), c));
def('star12', 'TOLVUDD', 'stjarnor', 0, (c) => polyS(starPts(12, 48, 30), c));
def('starburst', 'STJÄRNBLOSS', 'stjarnor', 0, (c) => polyS(starPts(16, 48, 17), c));
def('star5o', 'STJÄRNKONTUR', 'stjarnor', 0, (c) => path(`M${starPts(5, 48, 19)}ZM${starPts(5, 31, 12.3, 50, 52)}Z`, c, true));
def('hexagram', 'HEXAGRAM', 'stjarnor', 0, (c) => {
  const tri = (r, rot) => [0, 1, 2].map((i) => polar(50, 50, r, rot + i * 120));
  return path(polyD(tri(48, -90)) + polyD(tri(35, -90)), c, true) + path(polyD(tri(48, 90)) + polyD(tri(35, 90)), c, true);
});
def('compass', 'KOMPASSROS', 'stjarnor', 0, (c) => polyS(starPts(4, 48, 9), c) + polyS(starPts(4, 30, 7, 50, 50, -45), c) + path(ringD(50, 50, 22, 18), c, true));
def('stars3', 'TRE STJÄRNOR', 'stjarnor', 0, (c) => polyS(starPts(5, 19, 7.5, 50, 25), c) + polyS(starPts(5, 19, 7.5, 25, 70), c) + polyS(starPts(5, 19, 7.5, 75, 70), c));
def('southern', 'SÖDERKORSET', 'stjarnor', 0, (c) => polyS(starPts(7, 13, 6, 50, 14), c) + polyS(starPts(7, 15, 7, 52, 84), c)
  + polyS(starPts(7, 12, 5.5, 22, 46), c) + polyS(starPts(7, 11, 5, 78, 40), c) + polyS(starPts(5, 7, 3, 64, 60), c));
def('starring', 'STJÄRNA I RING', 'stjarnor', 0, (c) => path(ringD(50, 50, 47, 39), c, true) + polyS(starPts(5, 33, 13, 50, 52), c));
def('starsquare', 'STJÄRNA I RUTA', 'stjarnor', 0, (c) => path(rectD(6, 6, 88, 88) + rectD(13, 13, 74, 74), c, true) + polyS(starPts(5, 33, 13, 50, 52), c));

// ================================================================== HIMLAKROPPAR
def('sunrays', 'STRÅLSOL', 'himmel', 0, (c) => circ(50, 50, 19, c)
  + Array.from({ length: 12 }, (_, i) => poly([polar(50, 50, 24, i * 30 - 8), polar(50, 50, 48, i * 30), polar(50, 50, 24, i * 30 + 8)], c)).join(''));
def('sunwreath', 'STRÅLKRANS', 'himmel', 0, (c) => circ(50, 50, 18, c)
  + Array.from({ length: 24 }, (_, i) => poly([polar(50, 50, 22, i * 15 - 4.2), polar(50, 50, i % 2 ? 37 : 48, i * 15), polar(50, 50, 22, i * 15 + 4.2)], c)).join(''));
def('sun8', 'ÅTTASTRÅLIG SOL', 'himmel', 0, (c) => {
  let o = circ(50, 50, 17, c);
  for (let k = 0; k < 8; k++) {
    const a = k * 45 - 90;
    o += poly([polar(50, 50, 20, a - 7), polar(50, 50, 48, a), polar(50, 50, 20, a + 7)], c);
    for (const s of [-13, 13]) o += poly([polar(50, 50, 21, a + s - 3.5), polar(50, 50, 37, a + s), polar(50, 50, 21, a + s + 3.5)], c);
  }
  return o;
});
def('sunrise', 'SOLUPPGÅNG', 'himmel', 0, (c) => path('M29 63A21 21 0 0 1 71 63Z', c) + rect(4, 66, 92, 6, c) + rect(16, 77, 68, 5, c) + rect(30, 87, 40, 5, c)
  + Array.from({ length: 9 }, (_, i) => { const a = 198 + i * 18; return poly([polar(50, 63, 26, a - 4.5), polar(50, 63, 46, a), polar(50, 63, 26, a + 4.5)], c); }).join(''));
def('moonstars', 'MÅNE OCH STJÄRNOR', 'himmel', 0, (c) => path(crescentD(38, 36, 50, 30), c) + polyS(starPts(5, 9, 3.6, 72, 28), c)
  + polyS(starPts(5, 9, 3.6, 80, 50), c) + polyS(starPts(5, 9, 3.6, 72, 72), c));
def('crescentup', 'LIGGANDE MÅNE', 'himmel', 0, (c) => g('rotate(-90 50 50)', path(crescentD(44, 42, 58, 35), c)));
def('planet', 'PLANET', 'himmel', 0, (c) => circ(50, 50, 22, c) + `<path transform="rotate(-20 50 50)" d="${ellD(50, 50, 47, 14) + ellD(50, 50, 41, 9)}" fill="${c}" fill-rule="evenodd"/>`);
def('globe', 'JORDGLOB', 'himmel', 1, (c) => path(ringD(50, 50, 46, 41), c, true) + path(ellD(50, 50, 21, 42) + ellD(50, 50, 16.5, 41), c, true)
  + rect(47.5, 5, 5, 90, c) + rect(5, 47.5, 90, 5, c) + rect(14, 27, 72, 4, c) + rect(14, 69, 72, 4, c));
def('comet', 'KOMET', 'himmel', 0, (c) => circ(68, 32, 15, c) + poly([[57, 21], [8, 92], [79, 43]], c) + poly([[60, 18], [30, 30], [62, 24]], c) + poly([[82, 40], [72, 72], [76, 40]], c));
def('rainbow', 'REGNBÅGE', 'himmel', 0, (c) => [[46, 38], [34, 26], [22, 14]].map(([r1, r2]) => path(`M${50 - r1} 72A${r1} ${r1} 0 0 1 ${50 + r1} 72L${50 + r2} 72A${r2} ${r2} 0 0 0 ${50 - r2} 72Z`, c)).join(''));
def('eclipse', 'FÖRMÖRKELSE', 'himmel', 0, (c) => path(ringD(50, 50, 30, 24), c, true)
  + Array.from({ length: 16 }, (_, i) => poly([polar(50, 50, 33, i * 22.5 - 5), polar(50, 50, i % 2 ? 42 : 48, i * 22.5), polar(50, 50, 33, i * 22.5 + 5)], c)).join(''));

// ================================================================== KORS
def('nordiccross', 'NORDISKT KORS', 'kors', 0, (c) => rect(27, 6, 15, 88, c) + rect(6, 42.5, 88, 15, c));
def('maltese', 'MALTESERKORS', 'kors', 1, (c) => rotN(poly([[50, 49], [33, 5], [50, 17], [67, 5]], c), 4));
def('pattee', 'RIDDARKORS', 'kors', 0, (c) => rect(42, 42, 16, 16, c) + rotN(path('M42.5 43Q45 22 30 5H70Q55 22 57.5 43Z', c), 4));
def('celtic', 'KELTISKT KORS', 'kors', 1, (c) => rect(43, 4, 14, 92, c) + rect(14, 31, 72, 14, c) + path(ringD(50, 38, 26, 19), c, true));
def('patriarchal', 'DUBBELKORS', 'kors', 0, (c) => rect(44, 4, 12, 92, c) + rect(30, 19, 40, 10, c) + rect(17, 41, 66, 11, c));
def('orthodox', 'ORTODOXT KORS', 'kors', 0, (c) => rect(45, 4, 10, 92, c) + rect(34, 15, 32, 7, c) + rect(20, 31, 60, 10, c) + poly(bar(29, 63, 71, 77, 8), c));
def('potent', 'KRYCKKORS', 'kors', 0, (c) => rect(43, 12, 14, 76, c) + rect(12, 43, 76, 14, c) + rect(29, 5, 42, 11, c) + rect(29, 84, 42, 11, c) + rect(5, 29, 11, 42, c) + rect(84, 29, 11, 42, c));
def('botonny', 'KLÖVERKORS', 'kors', 0, (c) => rect(44, 16, 12, 68, c) + rect(16, 44, 68, 12, c) + rotN(circ(50, 9, 7, c) + circ(42.5, 17, 6.5, c) + circ(57.5, 17, 6.5, c), 4));
def('saltirex', 'ANDREASKORS', 'kors', 0, (c) => g('rotate(45 50 50)', rect(42, 2, 16, 96, c) + rect(2, 42, 96, 16, c)));
def('suncross', 'SOLKORS', 'kors', 0, (c) => path(ringD(50, 50, 46, 37), c, true) + rect(45.5, 5, 9, 90, c) + rect(5, 45.5, 90, 9, c));
def('crosslet', 'KORSKORS', 'kors', 1, (c) => rect(44, 6, 12, 88, c) + rect(6, 44, 88, 12, c) + rotN(rect(32, 14, 36, 9, c), 4));
def('anchorcross', 'ANKARKORS', 'kors', 1, (c) => rect(45, 14, 10, 72, c) + rect(14, 45, 72, 10, c)
  + rotN(path('M50 14Q40 4 30 10Q38 12 42 18L50 16L58 18Q62 12 70 10Q60 4 50 14Z', c), 4));

// ================================================================== DJUR
def('eagle', 'ÖRN', 'djur', 2, (c) => {
  const wing = poly([[44, 40], [34, 30], [26, 20], [16, 9], [7, 11], [10, 19], [3, 23], [10, 29], [3, 35], [11, 39], [5, 45], [15, 47], [11, 53], [23, 53], [22, 59], [42, 56]], c);
  const leg = poly([[43, 62], [35, 71], [28, 71], [25, 76], [31, 75], [29, 80], [35, 76], [38, 79], [39, 73], [46, 66]], c);
  return both(wing + leg) + ell(50, 52, 11, 20, 0, c) + ell(49, 33, 7, 6, 0, c) + circ(47, 24, 8, c) + poly([[41, 21], [31, 26], [40, 30]], c)
    + poly([[42, 67], [58, 67], [67, 90], [57, 85], [50, 95], [43, 85], [33, 90]], c);
}, '\u{1F985}');
def('eagle2', 'DUBBELÖRN', 'djur', 2, (c) => {
  const wing = poly([[44, 42], [34, 32], [26, 24], [16, 13], [7, 15], [10, 23], [3, 27], [10, 33], [3, 39], [11, 43], [5, 49], [15, 51], [11, 57], [23, 57], [22, 63], [42, 60]], c);
  const head = circ(37, 20, 7, c) + poly([[31, 17], [22, 21], [31, 25]], c) + poly(bar(46, 38, 38, 22, 7), c);
  const leg = poly([[43, 66], [35, 74], [28, 74], [25, 79], [31, 78], [29, 83], [35, 79], [38, 82], [39, 76], [46, 70]], c);
  return both(wing + head + leg) + ell(50, 55, 11, 19, 0, c) + poly([[42, 70], [58, 70], [66, 92], [57, 87], [50, 96], [43, 87], [34, 92]], c)
    + poly([[42, 12], [44, 4], [47, 9], [50, 3], [53, 9], [56, 4], [58, 12]], c);
}, '\u{1F985}');
def('lion', 'LEJON', 'djur', 2, (c) => circ(36, 25, 13, c) + poly([[27, 19], [15, 23], [17, 30], [25, 34], [31, 31]], c) + poly([[37, 12], [45, 8], [43, 17]], c)
  + ell(52, 52, 12, 23, -28, c)
  + poly([[42, 35], [30, 31], [20, 24], [14, 25], [17, 30], [12, 32], [19, 34], [27, 38], [40, 46]], c)
  + poly([[45, 49], [33, 54], [23, 52], [18, 55], [24, 58], [21, 62], [30, 61], [48, 59]], c)
  + poly([[53, 66], [43, 80], [35, 85], [29, 92], [46, 92], [51, 84], [63, 72]], c)
  + poly([[63, 63], [73, 78], [70, 88], [65, 93], [82, 93], [80, 80], [71, 59]], c)
  + path('M65 62Q88 56 82 30Q80 20 86 15L92 20Q86 24 88 32Q94 62 67 69Z', c) + circ(89, 15, 5.5, c), '\u{1F981}');
def('bear', 'BJÖRN', 'djur', 2, (c) => path('M24 46Q30 28 52 30Q66 25 80 33Q93 40 91 56Q89 66 82 67L30 67Q21 61 24 46Z', c)
  + circ(21, 50, 11, c) + poly([[13, 47], [3, 54], [5, 59], [15, 58]], c) + circ(23, 39, 4.5, c)
  + poly([[27, 60], [38, 60], [38, 86], [26, 86]], c) + poly([[41, 60], [51, 60], [52, 84], [41, 84]], c)
  + poly([[66, 60], [77, 60], [78, 84], [67, 84]], c) + poly([[79, 58], [89, 56], [92, 86], [80, 86]], c), '\u{1F43B}');
def('wolf', 'VARG', 'djur', 2, (c) => poly([[15, 7], [24, 9], [32, 13], [37, 15], [42, 3], [47, 17], [53, 25], [59, 37], [65, 51], [71, 61], [79, 69],
  [85, 79], [94, 85], [97, 92], [84, 94], [56, 94], [54, 88], [50, 94], [33, 94], [36, 88], [41, 85], [41, 66], [37, 52], [32, 40], [27, 30], [21, 22],
  [16, 17], [22, 14], [12, 12]], c), '\u{1F43A}');
def('dragon', 'DRAKE', 'djur', 2, (c) => poly([[44, 46], [38, 10], [50, 22], [56, 6], [63, 24], [74, 11], [76, 30], [88, 24], [80, 44], [62, 48]], c)
  + ell(57, 56, 20, 10, -5, c) + poly([[39, 54], [27, 38], [23, 33], [29, 29], [37, 35], [47, 50]], c)
  + poly([[23, 26], [10, 29], [6, 35], [15, 36], [16, 39], [25, 38], [32, 32], [31, 24], [36, 16], [29, 21]], c)
  + poly([[45, 60], [39, 74], [32, 76], [34, 81], [45, 77], [51, 62]], c) + poly([[66, 60], [70, 76], [63, 78], [65, 83], [76, 79], [75, 59]], c)
  + path('M74 54Q92 58 92 72Q92 86 78 88L80 84Q87 78 84 70Q80 62 72 62Z', c) + poly([[72, 86], [82, 80], [80, 95]], c), '\u{1F409}');
def('horse', 'HÄSTHUVUD', 'djur', 2, (c) => path('M30 94L74 94L71 80Q82 60 77 40Q72 21 56 14L58 4L50 11L44 6L43 16Q29 22 21 37L10 49Q6 56 13 60Q20 63 27 58Q35 55 41 49Q45 60 35 72Q28 81 30 94Z'
  + circD(42, 27, 3.2), c, true) + poly([[56, 14], [64, 18], [62, 24], [70, 26], [67, 33], [75, 36], [70, 42], [77, 46]], c), '\u{1F40E}');
def('stag', 'HJORTHUVUD', 'djur', 2, (c) => {
  const half = poly([[34, 44], [15, 35], [26, 49]], c) + poly(bar(42, 38, 26, 10, 5), c) + poly(bar(31, 19, 17, 17, 4), c)
    + poly(bar(27, 12, 31, 1, 4), c) + poly(bar(35, 26, 42, 13, 4), c);
  return both(half) + path('M50 86Q41 86 39 73L33 47Q33 38 42 36L58 36Q67 38 67 47L61 73Q59 86 50 86Z', c);
}, '\u{1F98C}');
def('bull', 'TJURHUVUD', 'djur', 2, (c) => both(path('M33 38Q7 36 9 9Q18 27 37 30Z', c) + poly([[31, 42], [15, 47], [31, 51]], c))
  + path('M50 87Q38 87 36 75L30 45Q30 34 40 32L60 32Q70 34 70 45L64 75Q62 87 50 87Z' + circD(43, 77, 2.6) + circD(57, 77, 2.6), c, true), '\u{1F402}');
def('dove', 'DUVA', 'djur', 1, (c) => path('M9 46Q20 37 34 42Q50 47 66 54L90 50L98 58L86 61L95 71L76 67Q56 72 40 64Q24 58 9 46Z', c) + circ(16, 43, 8, c)
  + poly([[9, 40], [2, 45], [10, 46]], c) + path('M33 47Q35 21 55 6L58 15L66 4L67 15L77 6L74 20L83 14L76 30Q68 42 56 51Z', c), '\u{1F54A}\u{FE0F}');
def('fish', 'FISK', 'djur', 1, (c) => path('M8 50Q36 18 68 44L93 25L86 50L93 75L68 56Q36 82 8 50Z' + circD(25, 46, 3.5), c, true));
def('elephant', 'ELEFANT', 'djur', 2, (c) => path('M30 42Q36 23 58 24Q85 24 89 46Q91 60 85 66L85 89L75 89L73 70L47 70L47 89L37 89L37 70Q29 66 29 56Z', c)
  + circ(28, 43, 15, c) + path('M15 46Q7 60 10 82L17 82Q16 64 24 54Z', c) + poly([[89, 46], [95, 62], [91, 62]], c), '\u{1F418}');
def('owl', 'UGGLA', 'djur', 1, (c) => path('M50 94Q26 94 24 66Q22 45 30 31L22 9L40 22Q50 18 60 22L78 9L70 31Q78 45 76 66Q74 94 50 94Z'
  + circD(39, 41, 10) + circD(61, 41, 10) + polyD([[46, 50], [54, 50], [50, 59]]), c, true) + circ(39, 41, 4, c) + circ(61, 41, 4, c), '\u{1F989}');
def('rooster', 'TUPP', 'djur', 2, (c) => path('M30 34Q26 22 34 16L32 8L38 12L40 5L44 12L49 9L46 18Q50 26 46 34Q54 46 70 44Q74 28 88 20Q84 34 92 36Q84 42 90 50Q80 50 84 60Q74 74 58 76L62 90L68 92L52 92L54 76Q36 72 30 58Q26 48 30 34Z', c)
  + poly([[30, 26], [20, 30], [30, 32]], c) + poly([[32, 34], [28, 44], [35, 38]], c), '\u{1F413}');
def('serpent', 'ORM', 'djur', 1, (c) => {
  let o = '';
  const pts = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return [14 + t * 70, 50 + Math.sin(t * Math.PI * 2.4) * 22 * (1 - t * 0.3)]; });
  for (let i = 0; i < 40; i++) o += poly(bar(...pts[i], ...pts[i + 1], 15 - i * 0.22), c) + circ(...pts[i + 1], (15 - i * 0.22) / 2, c);
  return o + ell(88, pts[40][1] - 2, 10, 8, -20, c) + poly([[96, 40], [100, 36], [98, 44]], c);
}, '\u{1F40D}');

// ================================================================== VAPEN & VERKTYG
const swordEl = (c) => poly([[50, 2], [55.5, 13], [55.5, 64], [44.5, 64], [44.5, 13]], c) + rect(31, 64, 38, 7, c) + rect(46, 71, 8, 16, c) + circ(50, 91, 5, c);
def('swords', 'KORSADE SVÄRD', 'vapen', 1, (c) => g('rotate(-40 50 50) translate(50 50) scale(0.93) translate(-50 -50)', swordEl(c)) + g('rotate(40 50 50) translate(50 50) scale(0.93) translate(-50 -50)', swordEl(c)));
def('spear', 'SPJUT', 'vapen', 0, (c) => rect(47.5, 30, 5, 66, c) + poly([[50, 2], [61, 20], [54, 30], [46, 30], [39, 20]], c) + rect(41, 30, 18, 5, c));
def('spears', 'KORSADE SPJUT', 'vapen', 1, (c) => {
  const s = rect(47.8, 26, 4.4, 72, c) + poly([[50, 1], [59, 17], [53.5, 26], [46.5, 26], [41, 17]], c);
  return g('rotate(-35 50 50)', s) + g('rotate(35 50 50)', s);
});
def('axe', 'YXA', 'vapen', 0, (c) => rect(46, 8, 8, 88, c) + path('M47 18L33 18Q11 38 33 62L47 46Z', c) + poly([[53, 23], [68, 30], [53, 37]], c));
def('smith', 'HAMMARE', 'vapen', 0, (c) => poly([[18, 12], [70, 12], [82, 18], [82, 30], [70, 36], [18, 36]], c) + rect(44, 36, 12, 58, c));
def('crosshammers', 'KORSADE HAMMARE', 'vapen', 1, (c) => {
  const h = poly([[26, 8], [64, 8], [72, 13], [72, 22], [64, 27], [26, 27]], c) + rect(45, 27, 10, 68, c);
  return g('rotate(-38 50 50)', h) + g('rotate(38 50 50) matrix(-1 0 0 1 100 0)', h);
});
def('anvil', 'STÄD', 'vapen', 0, (c) => path('M4 28L84 28L84 42L70 47L64 60L79 64L79 78L21 78L21 64L36 60L32 49Q16 47 4 28Z', c));
def('torch', 'FACKLA', 'vapen', 0, (c) => poly([[43, 54], [57, 54], [53, 95], [47, 95]], c) + poly([[34, 43], [66, 43], [59, 56], [41, 56]], c)
  + path('M50 3Q66 19 64 31Q62 41 50 42Q38 41 36 31Q36 21 45 15Q45 26 52 28Q57 18 50 3Z', c));
def('anchor', 'ANKARE', 'vapen', 0, (c) => path(ringD(50, 13, 9, 4.5), c, true) + rect(46, 21, 8, 66, c) + rect(30, 28, 40, 7, c)
  + path('M8 66L16 48L26 64L21 64Q26 80 50 84Q74 80 79 64L74 64L84 48L92 66L86 64Q82 88 50 93Q18 88 14 64Z', c));
def('gear', 'KUGGHJUL', 'vapen', 0, (c) => {
  const n = 10, step = 360 / n, pts = [];
  for (let i = 0; i < n; i++) { const a = i * step; pts.push(polar(50, 50, 35, a - step * 0.33), polar(50, 50, 47, a - step * 0.2), polar(50, 50, 47, a + step * 0.2), polar(50, 50, 35, a + step * 0.33)); }
  return path(polyD(pts) + circD(50, 50, 14), c, true);
});
def('trident', 'TREUDD', 'vapen', 0, (c) => rect(46.5, 46, 7, 50, c) + poly([[50, 3], [57, 16], [53.5, 16], [53.5, 48], [46.5, 48], [46.5, 16], [43, 16]], c)
  + path('M22 11L28 22L25.5 22L25.5 36Q25.5 44 34 44L66 44Q74.5 44 74.5 36L74.5 22L72 22L78 11L84 22L81.5 22L81.5 38Q81.5 52 66 52L34 52Q18.5 52 18.5 38L18.5 22L16 22Z', c));
def('bow', 'PILBÅGE', 'vapen', 1, (c) => path('M30 5Q82 50 30 95L35 95Q90 50 35 5Z', c) + rect(29.5, 5, 2.2, 90, c) + poly(bar(6, 50, 88, 50, 3.5), c)
  + poly([[97, 50], [84, 42], [84, 58]], c) + poly([[6, 44], [18, 50], [6, 56], [10, 50]], c));
def('pickaxe', 'HACKA', 'vapen', 0, (c) => rect(46, 24, 8, 72, c) + path('M4 36Q50 2 96 36L92 38Q50 16 8 38Z', c) + rect(43, 18, 14, 14, c));
def('helmet', 'HJÄLM', 'vapen', 1, (c) => path('M18 58Q18 20 50 17Q82 20 82 58L82 88L62 92L60 66Q60 58 56 56L56 44L44 44L44 56Q40 58 40 66L38 92L18 88Z'
  + 'M24 44L44 44L44 50L24 50ZM56 44L76 44L76 50L56 50Z', c, true) + path('M28 20Q50 -6 72 20Q50 10 28 20Z', c));
def('cannon', 'KANON', 'vapen', 1, (c) => poly([[12, 40], [82, 24], [87, 36], [17, 58]], c) + circ(84, 30, 7, c) + path(ringD(38, 64, 22, 15), c, true) + circ(38, 64, 5, c)
  + rotN(poly(bar(38, 64, 38, 46, 3), c), 6).replace(/50 50\)/g, '38 64)'));
def('shieldswords', 'SKÖLD OCH SVÄRD', 'vapen', 2, (c) => g('rotate(-40 50 50)', swordEl(c)) + g('rotate(40 50 50)', swordEl(c))
  + path('M28 26H72V52C72 68 60 78 50 83C40 78 28 68 28 52Z', c));

// ================================================================== NATUR
def('pine', 'GRAN', 'natur', 0, (c) => poly([[50, 3], [73, 33], [62, 33], [82, 58], [67, 58], [89, 83], [11, 83], [33, 58], [18, 58], [38, 33], [27, 33]], c) + rect(44, 83, 12, 14, c));
def('palm', 'PALM', 'natur', 1, (c) => path('M47 96Q43 64 51 40L58 40Q52 64 58 96Z', c)
  + path('M55 38Q32 18 5 30Q30 28 52 44Z', c) + path('M55 38Q78 18 96 30Q74 28 58 44Z', c) + path('M54 37Q44 8 20 6Q42 16 52 40Z', c)
  + path('M56 37Q66 8 88 8Q68 18 58 40Z', c) + path('M55 40Q36 46 22 66Q40 52 56 44Z', c) + path('M57 40Q76 46 86 66Q70 52 56 44Z', c));
def('cedar', 'CEDER', 'natur', 1, (c) => rect(46, 62, 8, 33, c) + poly([[50, 6], [66, 19], [34, 19]], c) + poly([[50, 17], [78, 33], [22, 33]], c)
  + poly([[50, 30], [88, 50], [12, 50]], c) + poly([[50, 46], [96, 69], [4, 69]], c));
def('oak', 'EK', 'natur', 1, (c) => rect(44, 60, 12, 34, c) + circ(50, 36, 22, c) + circ(30, 46, 16, c) + circ(70, 46, 16, c) + circ(36, 24, 14, c) + circ(64, 24, 14, c) + circ(50, 58, 12, c));
def('olive', 'OLIVKVIST', 'natur', 1, (c) => sprig(c, [16, 92], [30, 48], [84, 12], { n: 6, len: 15, wid: 4.6, ang: 40, fruit: 3.6 }));
def('wheat', 'VETEKÄRVE', 'natur', 1, (c) => {
  const ear = (c2) => rect(48.8, 34, 2.4, 62, c2) + Array.from({ length: 5 }, (_, i) => ell(45.5, 10 + i * 6, 3.6, 6, -28, c2) + ell(54.5, 10 + i * 6, 3.6, 6, 28, c2)).join('') + ell(50, 6, 3, 6, 0, c2);
  return g('rotate(-22 50 92)', ear(c)) + ear(c) + g('rotate(22 50 92)', ear(c)) + rect(38, 64, 24, 7, c);
});
def('lotus', 'LOTUS', 'natur', 1, (c) => {
  const pet = (rot, s) => g(`rotate(${rot} 50 74)`, path(`M50 ${74 - 56 * s}Q${50 + 15 * s} ${74 - 28 * s} 50 74Q${50 - 15 * s} ${74 - 28 * s} 50 ${74 - 56 * s}Z`, c));
  return pet(0, 1) + pet(-34, 0.9) + pet(34, 0.9) + pet(-66, 0.72) + pet(66, 0.72) + path('M18 78Q50 90 82 78Q76 92 50 92Q24 92 18 78Z', c);
});
def('flower', 'BLOMMA', 'natur', 0, (c) => circ(50, 50, 8, c) + rotN(ell(50, 22, 11.5, 17, 0, c), 5));
def('rose', 'ROS', 'natur', 1, (c) => polyS(starPts(5, 47, 18, 50, 50, -54), c) + rotN(circ(50, 30, 15, c), 5) + circ(50, 50, 18, c));
def('clover', 'KLÖVER', 'natur', 0, (c) => circ(50, 28, 16, c) + circ(31, 52, 16, c) + circ(69, 52, 16, c) + path('M48 56Q52 78 42 96L48 96Q58 78 54 56Z', c));
def('snowflake', 'SNÖFLINGA', 'natur', 0, (c) => rotN(poly(bar(50, 50, 50, 5, 6), c) + poly(bar(50, 22, 39, 12, 5), c) + poly(bar(50, 22, 61, 12, 5), c)
  + poly(bar(50, 35, 42, 28, 4), c) + poly(bar(50, 35, 58, 28, 4), c), 6) + polyS(starPts(6, 10, 10), c));
def('volcano', 'VULKAN', 'natur', 0, (c) => poly([[3, 94], [37, 42], [44, 42], [50, 49], [56, 42], [63, 42], [97, 94]], c) + circ(42, 28, 8, c) + circ(55, 20, 10, c) + circ(46, 8, 6, c));
def('drop', 'DROPPE', 'natur', 0, (c) => path('M50 4C50 4 18 44 18 64C18 82 32 95 50 95C68 95 82 82 82 64C82 44 50 4 50 4Z', c));
def('peaks', 'FJÄLLKEDJA', 'natur', 0, (c) => path(polyD([[2, 88], [26, 42], [37, 58], [54, 18], [72, 52], [82, 38], [98, 88]])
  + polyD([[54, 18], [62, 33], [57, 30], [54, 36], [50, 30], [46, 33]]) + polyD([[26, 42], [31, 52], [26, 49], [22, 52]]), c, true));
def('sprout', 'GRODD', 'natur', 0, (c) => path('M47 96Q47 70 50 52L54 52Q51 70 53 96Z', c) + path('M50 56Q20 58 12 28Q42 26 50 56Z', c) + path('M52 46Q62 14 92 12Q88 42 52 46Z', c));
def('mapleleaf', 'LÖNNLÖV', 'natur', 1, (c) => path('M50 4L57 18L66 14L64 34L78 22L82 30L94 28L88 44L96 48L76 62L80 70L56 66L54 92L46 92L44 66L20 70L24 62L4 48L12 44L6 28L18 30L22 22L36 34L34 14L43 18Z', c));

// ================================================================== KRONOR & HERALDIK
def('crown2', 'KUNGAKRONA', 'heraldik', 2, (c) => path('M14 76L14 52Q28 28 50 24Q72 28 86 52L86 76Z' + 'M22 72L22 54Q32 39 46 35L46 72Z' + 'M78 72L78 54Q68 39 54 35L54 72Z', c, true)
  + rect(10, 76, 80, 14, c) + circ(50, 17, 6, c) + rect(48, 3, 4, 10, c) + rect(44, 6, 12, 4, c));
// kropp medurs (rectD), hål moturs — nonzero ger hål där bara kroppen finns
def('muralcrown', 'MURKRONA', 'heraldik', 1, (c) => path(rectD(10, 56, 80, 30) + [10, 31, 52, 73].map((x) => rectD(x, 40, 17, 18)
  + rectD(x, 32, 4, 10) + rectD(x + 6.5, 32, 4, 10) + rectD(x + 13, 32, 4, 10)).join('')
  + [18.5, 39.5, 60.5, 81.5].map((x) => `M${x + 4} 86V76A4 4 0 0 0 ${x - 4} 76V86Z`).join(''), c));
def('coronet', 'ÖPPEN KRONA', 'heraldik', 1, (c) => rect(10, 66, 80, 16, c) + poly([[10, 67], [14, 36], [23, 56], [32, 30], [41, 56], [50, 22], [59, 56], [68, 30], [77, 56], [86, 36], [90, 67]], c)
  + [[14, 34], [32, 28], [50, 20], [68, 28], [86, 34]].map(([x, y]) => circ(x, y, 5, c)).join(''));
def('laurel', 'LAGERKRANS', 'heraldik', 1, (c) => {
  let o = '';
  for (let i = 0; i < 9; i++) {
    const a = 112 + i * 18, [x, y] = polar(50, 50, 37, a);
    o += ell(...polar(50, 50, 42, a + 3), 9, 3.6, a + 90 + 30, c) + ell(...polar(50, 50, 32, a + 3), 9, 3.6, a + 90 - 30, c);
    if (i < 8) o += poly(bar(x, y, ...polar(50, 50, 37, a + 18), 2.4), c);
  }
  return both(o);
});
def('fleur', 'LILJA', 'heraldik', 1, (c) => path('M50 3C62 17 64 33 56 52L44 52C36 33 38 17 50 3Z', c)
  + both(path('M42 54C24 54 9 42 13 24C17 34 25 39 33 37C26 29 29 18 38 16C35 27 39 41 46 52Z', c))
  + rect(27, 52, 46, 9, c) + path('M44 61L56 61L54 79C62 75 70 79 72 90C62 84 54 88 50 96C46 88 38 84 28 90C30 79 38 75 46 79Z', c));
def('castle', 'BORG', 'heraldik', 1, (c) => {
  // kropp medurs, hål moturs — nonzero ger hål där bara kroppen finns
  const cw = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, ccw = (x, y, w, h) => `M${x} ${y}v${h}h${w}v${-h}Z`;
  const merl = (x0, x1, y, n) => Array.from({ length: n }, (_, i) => cw(x0 + i * ((x1 - x0) / (n - 0.5) ), y, (x1 - x0) / (n - 0.5) / 2, 7)).join('');
  return path(cw(6, 32, 24, 62) + cw(70, 32, 24, 62) + cw(30, 52, 40, 42) + cw(40, 20, 20, 32) + merl(6, 30, 25, 3) + merl(70, 94, 25, 3) + merl(40, 60, 13, 3) + merl(30, 70, 45, 4)
    + 'M58 94V78A8 8 0 0 0 42 78V94Z' + ccw(15, 44, 6, 10) + ccw(79, 44, 6, 10) + ccw(47.5, 28, 5, 10), c);
});
def('tower', 'TORN', 'heraldik', 1, (c) => {
  const cw = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, ccw = (x, y, w, h) => `M${x} ${y}v${h}h${w}v${-h}Z`;
  return path(cw(28, 26, 44, 60) + cw(22, 84, 56, 11) + cw(24, 12, 52, 16) + cw(24, 4, 10, 9) + cw(45, 4, 10, 9) + cw(66, 4, 10, 9)
    + 'M57 84V70A7 7 0 0 0 43 70V84Z' + ccw(46.5, 36, 7, 14), c);
});
def('orb', 'RIKSÄPPLE', 'heraldik', 1, (c) => path(circD(50, 62, 31) + 'M21 59V62H79V59Z' + 'M48.5 33V59H51.5V33Z', c, true) + rect(46, 6, 8, 26, c) + rect(38, 12, 24, 7, c));
def('pillars', 'PELARNA', 'heraldik', 1, (c) => {
  const col = (x) => rect(x - 11, 14, 22, 6, c) + rect(x - 8, 20, 16, 4, c) + rect(x - 6, 24, 12, 56, c) + rect(x - 9, 80, 18, 4, c) + rect(x - 12, 84, 24, 7, c) + circ(x, 9, 5, c);
  return col(22) + col(78) + path('M22 44Q50 54 78 44L78 56Q50 66 22 56Z', c);
});
def('seal', 'SIGILL', 'heraldik', 2, (c) => path(`M${starPts(30, 48, 44)}Z` + circD(50, 50, 38) + circD(50, 50, 34), c, true) + polyS(starPts(5, 24, 10, 50, 52), c)
  + Array.from({ length: 12 }, (_, i) => circ(...polar(50, 50, 30, i * 30), 1.6, c)).join(''));
def('shield2', 'RUND SKÖLD', 'heraldik', 1, (c) => path('M14 8H86V54A36 36 0 0 1 14 54Z', c));
def('shieldcross', 'SKÖLD MED KORS', 'heraldik', 1, (c) => path('M14 8H86V48C86 74 66 88 50 96C34 88 14 74 14 48Z' + 'M45 16V86H55V16Z' + 'M22 38V48H78V38Z', c, true));
def('scepter', 'SPIRA', 'heraldik', 1, (c) => g('rotate(30 50 50)', rect(47, 24, 6, 68, c) + circ(50, 18, 9, c) + poly([[50, 1], [55, 10], [45, 10]], c) + rect(42, 26, 16, 5, c) + circ(50, 94, 4, c)));
def('knot', 'KNUT', 'heraldik', 1, (c) => path(ringD(36, 36, 22, 14) + ringD(64, 36, 22, 14), c, true) + path(ringD(36, 64, 22, 14) + ringD(64, 64, 22, 14), c, true));

// ================================================================== KUNSKAP & STAT
def('book', 'BOK', 'kunskap', 1, (c) => path('M48 28Q30 18 6 22L6 80Q30 76 48 86Z' + 'M12 34Q26 32 40 38L40 42Q26 36 12 38Z' + 'M12 48Q26 46 40 52L40 56Q26 50 12 52Z' + 'M12 62Q26 60 40 66L40 70Q26 64 12 66Z', c, true)
  + path('M52 28Q70 18 94 22L94 80Q70 76 52 86Z' + 'M88 34Q74 32 60 38L60 42Q74 36 88 38Z' + 'M88 48Q74 46 60 52L60 56Q74 50 88 52Z' + 'M88 62Q74 60 60 66L60 70Q74 64 88 66Z', c, true));
def('scales', 'VÅGEN', 'kunskap', 1, (c) => {
  const pan = (x) => path(`M${x - 17} 62A17 17 0 0 0 ${x + 17} 62Z`, c) + poly(bar(x, 24, x - 15, 62, 2), c) + poly(bar(x, 24, x + 15, 62, 2), c);
  return poly(bar(14, 24, 86, 24, 5), c) + rect(47, 16, 6, 70, c) + poly([[30, 94], [70, 94], [62, 85], [38, 85]], c) + circ(50, 13, 6, c) + pan(18) + pan(82);
});
def('quill', 'GÅSPENNA', 'kunskap', 1, (c) => path('M86 4Q40 18 27 70L23 80L31 72Q74 54 86 4Z' + 'M78 14Q52 30 36 62L39 63Q56 32 80 16Z', c, true) + poly(bar(27, 72, 15, 94, 3.2), c));
def('atom', 'ATOM', 'kunskap', 1, (c) => [0, 60, 120].map((r) => `<path transform="rotate(${r} 50 50)" d="${ellD(50, 50, 47, 16) + ellD(50, 50, 42, 11)}" fill="${c}" fill-rule="evenodd"/>`).join('') + circ(50, 50, 8, c));
def('lamp', 'KUNSKAPENS LAMPA', 'kunskap', 1, (c) => path('M10 62Q18 46 48 46Q70 46 82 54L96 50L91 59Q80 74 48 74Q20 74 10 62Z', c) + path(ringD(12, 56, 9, 5), c, true)
  + rect(30, 76, 36, 6, c) + rect(24, 84, 48, 6, c) + path('M90 46Q80 34 86 22Q88 32 92 30Q96 38 90 46Z', c));
def('dome', 'KUPOLEN', 'kunskap', 1, (c) => rect(8, 82, 84, 10, c) + [15, 27, 39, 55, 67, 79].map((x) => rect(x, 56, 6, 26, c)).join('') + poly([[10, 56], [50, 44], [90, 56]], c)
  + rect(28, 34, 44, 8, c) + path('M30 34A20 20 0 0 1 70 34Z', c) + rect(47, 6, 6, 10, c) + circ(50, 5, 3.5, c));
def('ballot', 'VALURNA', 'kunskap', 0, (c) => path('M10 44H90V94H10Z' + 'M30 52H70V58H30Z', c, true) + g('rotate(-8 50 30)', path('M32 6H68V44H32Z' + 'M38 14H62V17H38ZM38 22H62V25H38ZM38 30H54V33H38Z', c, true)));
def('dividers', 'PASSARE', 'kunskap', 0, (c) => path(ringD(50, 13, 9, 4.5), c, true) + poly([[46, 19], [54, 19], [30, 92], [26, 90]], c) + poly([[46, 19], [54, 19], [74, 90], [70, 92]], c)
  + path('M14 64Q50 44 86 64L84 69Q50 50 16 69Z', c));
def('triskele', 'TRISKELION', 'abstrakt', 1, (c) => rotN(path('M50 50C39 30 49 7 75 9C66 15 61 25 63 38C60 45 56 49 50 50Z', c), 3) + circ(50, 50, 8, c));
def('eye', 'ÖGA', 'abstrakt', 1, (c) => path('M3 50Q50 -2 97 50Q50 102 3 50Z' + circD(50, 50, 21), c, true) + circ(50, 50, 10, c));
def('eyepyramid', 'ÖGAT I TRIANGELN', 'abstrakt', 2, (c) => path(polyD([[50, 4], [96, 90], [4, 90]]) + polyD([[50, 20], [83, 82], [17, 82]]), c, true)
  + path('M28 60Q50 36 72 60Q50 84 28 60Z' + circD(50, 60, 8), c, true) + circ(50, 60, 4, c));
def('bolt', 'BLIXT', 'abstrakt', 0, (c) => poly([[62, 2], [22, 56], [46, 56], [34, 98], [79, 40], [55, 40], [72, 2]], c));
def('flame', 'LÅGA', 'abstrakt', 0, (c) => path('M50 3C62 21 83 33 79 62C77 84 63 96 50 96C36 96 21 86 21 64C21 48 31 40 36 27C40 39 44 44 48 46C48 30 46 18 50 3Z'
  + 'M50 57C56 65 62 72 60 82C58 90 42 90 40 82C38 74 44 67 50 57Z', c, true));
def('spiral', 'SPIRAL', 'abstrakt', 0, (c) => {
  const out = [], inn = [], N = 90, turns = 2.6;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = t * turns * Math.PI * 2, r = 4 + t * 42;
    out.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
    inn.push([50 + Math.max(0, r - 8 * Math.min(1, t * 4 + 0.15)) * Math.cos(a), 50 + Math.max(0, r - 8 * Math.min(1, t * 4 + 0.15)) * Math.sin(a)]);
  }
  return path(polyD([...out, ...inn.reverse()]), c);
});
def('heart', 'HJÄRTA', 'abstrakt', 0, (c) => path('M50 90C10 60 2 36 18 20C32 8 46 14 50 28C54 14 68 8 82 20C98 36 90 60 50 90Z', c));
def('hexagon', 'SEXHÖRNING', 'abstrakt', 0, (c) => poly(Array.from({ length: 6 }, (_, i) => polar(50, 50, 47, i * 60 - 90)), c));
def('square', 'KVADRAT', 'abstrakt', 0, (c) => rect(13, 13, 74, 74, c));
def('chevrons', 'TRE VINKLAR', 'abstrakt', 0, (c) => [4, 32, 60].map((y) => poly([[50, y], [92, y + 26], [92, y + 40], [50, y + 14], [8, y + 40], [8, y + 26]], c)).join(''));
def('bullseye', 'MÅLTAVLA', 'abstrakt', 0, (c) => path(ringD(50, 50, 47, 37) + ringD(50, 50, 27, 17), c, true) + circ(50, 50, 8, c));
def('triangleo', 'TRIANGELKONTUR', 'abstrakt', 0, (c) => path(polyD([[50, 6], [95, 88], [5, 88]]) + polyD([[50, 26], [79, 79], [21, 79]]), c, true));
def('arrows', 'PILAR', 'abstrakt', 0, (c) => rotN(poly([[50, 4], [62, 18], [54, 18], [54, 40], [46, 40], [46, 18], [38, 18]], c), 4) + circ(50, 50, 9, c));
def('infinity', 'OÄNDLIGHET', 'abstrakt', 0, (c) => path('M50 50C40 30 10 28 8 50C10 72 40 70 50 50C60 30 90 28 92 50C90 72 60 70 50 50Z' + 'M47 50C39 36 18 36 17 50C18 64 39 64 47 50ZM53 50C61 36 82 36 83 50C82 64 61 64 53 50Z', c, true));
def('yinyang', 'TVÅ DROPPAR', 'abstrakt', 0, (c) => path(circD(50, 50, 47) + 'M50 3A23.5 23.5 0 0 1 50 50A23.5 23.5 0 0 0 50 97A47 47 0 0 1 50 3Z' + circD(50, 26.5, 6), c, true) + circ(50, 73.5, 6, c));
def('crossring', 'RING OCH STRECK', 'abstrakt', 0, (c) => path(ringD(50, 50, 32, 24), c, true) + rect(46, 2, 8, 96, c));
def('dots3', 'TRE PUNKTER', 'abstrakt', 0, (c) => circ(50, 22, 14, c) + circ(25, 70, 14, c) + circ(75, 70, 14, c));
def('wavesym', 'VÅGOR', 'abstrakt', 0, (c) => [24, 46, 68].map((y) => path(`M4 ${y}Q20 ${y - 14} 36 ${y}T68 ${y}T100 ${y}V${y + 9}Q84 ${y - 5} 68 ${y + 9}T36 ${y + 9}T4 ${y + 9}Z`, c)).join(''));

// 5.38: ritverktygen för de nya symbolfilerna (flagsymbols-*.js)
export const H = { R1, pt, starPts, polar, poly, polyS, path, circ, rect, ell, circD, ellD, ringD, polyD, rectD, bar, g, rotN, flipX, both, crescentD, qPt, qAng, sprig };
