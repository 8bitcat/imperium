// IMPERIUM 5.42 — FLAGGSKAPARENS POLITISKA SYMBOLER (ideologi + revolution), prefix po_. Läses in av flagmaker.js
// efter flagsymbols.js. Carl 12-22: «utöka också flaggskaparen enormt mycket med politiska symboler».
// Allmänna motiv, inga riktiga partiers loggor, inga vapen och inga extremistiska tecken (familjespel).
import { def, H } from './flagsymbols.js';
const { R1, starPts, polar, poly, polyS, path, circ, rect, ell, circD, ellD, ringD, polyD, rectD, bar, g, both, sprig } = H;

// ---------- egna ritverktyg ----------
// rundad rektangel som path-data
const rrD = (x, y, w, h, r) => `M${R1(x + r)} ${R1(y)}h${R1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${R1(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}`
  + `h${R1(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${R1(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const rr = (x, y, w, h, r, c) => path(rrD(x, y, w, h, r), c);
// en bit av en ring (band) mellan vinklarna a0 och a1 (grader, medurs)
function arcBandD(cx, cy, r1, r2, a0, a1) {
  const big = (a1 - a0) % 360 > 180 ? 1 : 0, P = (r, a) => polar(cx, cy, r, a).map(R1).join(' ');
  return `M${P(r2, a0)}A${r2} ${r2} 0 ${big} 1 ${P(r2, a1)}L${P(r1, a1)}A${r1} ${r1} 0 ${big} 0 ${P(r1, a0)}Z`;
}
// kugghjul: n kuggar mellan ri och ro, med hål (radie hole, 0 = inget)
function gearD(cx, cy, ro, ri, n, hole = 0) {
  const pts = [], st = 360 / n, hw = st * 0.25;
  for (let i = 0; i < n; i++) {
    const a = i * st - 90;
    pts.push(polar(cx, cy, ri, a - hw * 1.25), polar(cx, cy, ro, a - hw * 0.8), polar(cx, cy, ro, a + hw * 0.8), polar(cx, cy, ri, a + hw * 1.25));
  }
  return polyD(pts) + (hole ? circD(cx, cy, hole) : '');
}
const gear = (c, cx, cy, ro, ri, n, hole) => path(gearD(cx, cy, ro, ri, n, hole), c, true);
// ett veteax: rot i (x, y), växer uppåt, vridet ang grader, längd L
function ear(c, x, y, ang, L, k = 6) {
  const s = (L * 0.62) / k;
  let o = rect(-1.4, -L * 0.42, 2.8, L * 0.42, c);
  for (let i = 0; i < k; i++) {
    const yy = -L * 0.4 - i * s - s * 0.55;
    o += ell(-2.9, yy, 2.7, s * 0.78, -22, c) + ell(2.9, yy, 2.7, s * 0.78, 22, c);
  }
  o += ell(0, -L * 0.4 - k * s - s * 0.2, 2.4, s * 0.8, 0, c);
  return g(`translate(${R1(x)} ${R1(y)}) rotate(${R1(ang)})`, o);
}
// lagerkrans: två kvistar nedifrån och upp på båda sidor
const wreath = (c, o = {}) => both(sprig(c, o.p0 || [46, 92], o.p1 || [6, 62], o.p2 || [30, 12], { n: 6, len: 13, wid: 4.4, ang: 36, w: 3.4, ...(o.s || {}) }));
// knuten hand (höjd näve) i rutan ungefär x 24..74, y 18..96
const FIST = (c) => [[28, 22], [40, 18], [52, 19], [64, 24]].map(([x, y]) => rr(x, y, 10, 50 - y, 5, c)).join('')
  + rr(24, 52, 44, 12, 6, c) + rect(70, 44, 4, 24, c)
  + poly([[28, 66], [74, 66], [74, 74], [68, 82], [34, 82], [28, 74]], c) + rect(34, 80, 34, 16, c);
// rosens huvud (mitt i 0,0, ungefär ±17)
const ROSE = 'M-16 -4Q-17 12 0 15Q17 12 16 -4Q12 -1 9 -8Q4 -15 0 -17Q-4 -15 -9 -8Q-12 -1 -16 -4Z'
  + 'M-12 -1Q-6 10 7 5Q-4 5 -12 -1Z' + 'M1 -13Q11 -7 8 4Q7 -6 1 -13Z' + 'M-7 -9Q-3 -3 2 -5Q-3 -6 -7 -9Z';
const rose = (c, x, y, s = 1) => g(`translate(${R1(x)} ${R1(y)}) scale(${s})`, path(ROSE, c, true));
// krona (bas i y, bredd från x0 till x1)
const crownAt = (c, x0, x1, y, h) => {
  const w = x1 - x0, X = (f) => x0 + w * f, Y = (f) => y - h * f;
  return rect(x0, y, w, h * 0.24, c) + poly([[X(0), y], [X(-0.03), Y(0.78)], [X(0.25), Y(0.36)], [X(0.5), Y(0.98)], [X(0.75), Y(0.36)], [X(1.03), Y(0.78)], [X(1), y]], c)
    + circ(X(-0.03), Y(0.86), h * 0.09, c) + circ(X(0.5), Y(1.06), h * 0.1, c) + circ(X(1.03), Y(0.86), h * 0.09, c);
};

// ================================================================== IDEOLOGI & PARTIER
def('po_rosefist', 'ROS I KNUTEN HAND', 'ideologi', 1, (c) => rose(c, 50, 21, 1.1) + rect(47.5, 36, 5, 16, c) + ell(39, 43, 8, 3.6, -28, c)
  + path(rrD(22, 56, 50, 26, 9) + rectD(30, 61.5, 34, 2) + rectD(30, 68, 34, 2) + rectD(30, 74.5, 34, 2), c, true)
  + rr(28, 49, 34, 6, 3, c) + rect(68, 59, 28, 20, c) + rect(47.5, 82, 5, 12, c));
def('po_rosering', 'ROS I RING', 'ideologi', 1, (c) => path(ringD(50, 50, 47, 40), c, true) + rose(c, 50, 36, 1.25)
  + rect(47.5, 52, 5, 30, c) + ell(38, 64, 9, 4, -30, c) + ell(62, 70, 9, 4, 30, c));
def('po_phrygian', 'FRIHETSMÖSSA', 'ideologi', 1, (c) => path('M22 68Q22 44 34 30Q48 16 66 20Q84 26 84 50V68Z', c)
  + path('M36 30Q24 22 13 30Q6 39 13 50Q17 41 26 41Q31 41 36 45Z', c)
  + path(rrD(18, 70, 70, 15, 4) + circD(72, 77.5, 4.5), c, true) + circ(72, 77.5, 1.8, c));
def('po_oakroots', 'EK MED RÖTTER', 'ideologi', 1, (c) => [[50, 28, 18], [31, 36, 13], [69, 36, 13], [37, 20, 12], [63, 20, 12], [50, 14, 11], [40, 46, 11], [60, 46, 11], [22, 44, 9], [78, 44, 9]].map(([x, y, r]) => circ(x, y, r, c)).join('')
  + poly([[44, 52], [56, 52], [58, 70], [42, 70]], c) + rect(10, 68, 80, 4, c)
  + [[20, 88], [33, 93], [50, 95], [67, 93], [80, 88]].map(([x, y]) => poly(bar(50, 72, x, y, 4.2), c)).join('')
  + poly(bar(33, 80, 16, 79, 2.6), c) + poly(bar(67, 80, 84, 79, 2.6), c));
def('po_crownbook', 'KRONA PÅ BOK', 'ideologi', 1, (c) => crownAt(c, 26, 74, 46, 32)
  + path(polyD([[6, 60], [48, 66], [48, 92], [6, 86]]) + polyD(bar(13, 67, 41, 71, 2.2)) + polyD(bar(13, 74, 41, 78, 2.2)) + polyD(bar(13, 81, 41, 85, 2.2)), c, true)
  + path(polyD([[94, 60], [52, 66], [52, 92], [94, 86]]) + polyD(bar(87, 67, 59, 71, 2.2)) + polyD(bar(87, 74, 59, 78, 2.2)) + polyD(bar(87, 81, 59, 85, 2.2)), c, true));
def('po_plantinhand', 'PLANTA I HAND', 'ideologi', 1, (c) => rect(48, 30, 4, 34, c) + ell(36, 36, 14, 6.5, 25, c) + ell(64, 26, 15, 7, -30, c) + ell(50, 16, 4.5, 9, 0, c)
  + path('M8 62Q10 82 32 88L72 88Q88 86 94 72L92 64Q82 72 70 70L60 70Q68 66 64 64L40 64Q26 66 18 60Q10 56 8 62Z'
    + polyD(bar(70, 77, 88, 72, 2)) + polyD(bar(64, 82, 84, 80, 2)), c, true));
def('po_balance', 'BALANSPUNKT', 'ideologi', 0, (c) => rr(8, 50, 84, 7, 3.5, c) + poly([[50, 58], [34, 84], [66, 84]], c) + rr(24, 86, 52, 7, 3, c)
  + circ(21, 34, 13, c) + circ(79, 34, 13, c));
def('po_anarchy', 'A I RING', 'ideologi', 0, (c) => path(ringD(50, 52, 42, 34), c, true) + poly(bar(50, 6, 20, 94, 10), c) + poly(bar(50, 6, 80, 94, 10), c)
  + rect(4, 58, 92, 8, c));
def('po_cogpen', 'KUGGHJUL OCH PENNA', 'ideologi', 1, (c) => gear(c, 50, 50, 48, 41, 14, 34)
  + g('rotate(40 50 50)', rr(44, 50, 12, 28, 4, c) + rect(44, 42, 12, 6, c)
    + path('M44 40L44 30Q50 18 50 16Q50 18 56 30L56 40Z' + rectD(49.2, 24, 1.6, 10) + circD(50, 34, 2.2), c, true)));
def('po_twinstars', 'TVILLINGSTJÄRNOR', 'ideologi', 0, (c) => polyS(starPts(5, 27, 10.5, 30, 38), c) + polyS(starPts(5, 27, 10.5, 70, 64), c));
def('po_laurelstar', 'LAGERKRANS MED STJÄRNA', 'ideologi', 1, (c) => wreath(c) + polyS(starPts(5, 24, 9.5, 50, 48), c));
def('po_torchwreath', 'FACKLA I KRANS', 'ideologi', 1, (c) => wreath(c) + poly([[46, 86], [54, 86], [57, 56], [43, 56]], c) + poly([[37, 48], [63, 48], [58, 57], [42, 57]], c)
  + path('M50 12Q65 28 61 39Q59 46 50 46Q41 46 39 39Q37 30 45 25Q45 34 50 35Q53 25 50 12Z', c));
def('po_sunfield', 'SOL ÖVER FÄLTET', 'ideologi', 0, (c) => path('M35 50A15 15 0 0 1 65 50Z', c)
  + Array.from({ length: 9 }, (_, i) => { const a = 196 + i * 18.5; return poly([polar(50, 50, 20, a - 4.5), polar(50, 50, 42, a), polar(50, 50, 20, a + 4.5)], c); }).join('')
  + rect(4, 53, 92, 4, c)
  + [[-14, 4], [18, 32], [44, 56], [68, 82], [96, 114]].map(([b0, b1]) => { const t = (b) => 50 + (b - 50) * 0.3; return poly([[t(b0), 61], [t(b1), 61], [b1, 94], [b0, 94]].map(([x, y]) => [Math.max(4, Math.min(96, x)), y]), c); }).join(''));
def('po_atomgear', 'ATOM I KUGGHJUL', 'ideologi', 1, (c) => gear(c, 50, 50, 48, 41, 14, 34)
  + [0, 60, 120].map((a) => g(`rotate(${a} 50 50)`, path(ellD(50, 50, 28, 9.5) + ellD(50, 50, 24, 6), c, true))).join('') + circ(50, 50, 6, c));
def('po_greenearth', 'JORD MED LÖV', 'ideologi', 1, (c) => path(ringD(42, 60, 34, 28) + ellD(42, 60, 13, 30) + ellD(42, 60, 9, 29), c, true)
  + rect(10, 58, 64, 4, c) + rect(14, 44, 56, 3.5, c) + rect(14, 74, 56, 3.5, c)
  + poly(bar(62, 32, 70, 22, 3), c) + path('M66 26Q68 4 94 6Q94 30 66 26Z' + polyD(bar(70, 23, 88, 10, 1.8)), c, true));
def('po_freebird', 'FÅGEL UR BUREN', 'ideologi', 2, (c) => path(arcBandD(30, 60, 18, 22, 180, 360), c) + circ(30, 34, 4.5, c)
  + [10, 19.5, 29, 38.5].map((x) => rect(x, 59, 3.2, 28, c)).join('') + rr(6, 86, 50, 7, 2, c) + poly(bar(50, 62, 60, 82, 3.4), c)
  + path('M54 36Q62 26 70 33Q74 18 92 10Q86 26 78 34Q86 32 94 38Q84 42 74 42Q64 44 54 36Z', c));
def('po_pinwheel', 'VINDSNURRA', 'ideologi', 0, (c) => [0, 90, 180, 270].map((a) => g(`rotate(${a} 50 40)`, poly([[51, 39], [51, 8], [79, 22], [58, 33]], c))).join('')
  + rect(48, 46, 4, 50, c) + circ(50, 40, 4, c));
def('po_crownlaurel', 'KRONA I LAGERKRANS', 'ideologi', 1, (c) => wreath(c) + crownAt(c, 32, 68, 58, 30));
def('po_links3', 'FÖRBUNDETS LÄNKAR', 'ideologi', 0, (c) => path(ellD(24, 50, 21, 16) + ellD(24, 50, 13, 8), c, true)
  + path(ellD(50, 50, 13, 26) + ellD(50, 50, 6, 18), c, true) + path(ellD(76, 50, 21, 16) + ellD(76, 50, 13, 8), c, true));
def('po_ears3', 'TRE AX', 'ideologi', 1, (c) => ear(c, 48, 96, -30, 84) + ear(c, 50, 96, 0, 90) + ear(c, 52, 96, 30, 84));
def('po_growth', 'TILLVÄXT', 'ideologi', 0, (c) => rect(12, 68, 18, 24, c) + rect(41, 52, 18, 40, c) + rect(70, 36, 18, 56, c) + rect(8, 92, 84, 4, c)
  + poly(bar(12, 56, 72, 18, 7), c) + poly([[88, 8], [76.6, 25.5], [67.4, 11]], c));
def('po_welfarehome', 'FOLKHEMMET', 'ideologi', 1, (c) => path(polyD([[50, 8], [94, 46], [84, 46], [84, 92], [16, 92], [16, 46], [6, 46]]) + polyD([[50, 22], [74, 43], [74, 84], [26, 84], [26, 43]]), c, true)
  + rect(68, 14, 9, 18, c) + path('M50 80C30 66 31 50 41 50C46 50 50 54 50 57C50 54 54 50 59 50C69 50 70 66 50 80Z', c));
def('po_human', 'MÄNNISKAN', 'ideologi', 0, (c) => circ(50, 15, 10, c) + poly(bar(45, 40, 16, 14, 9), c) + poly(bar(55, 40, 84, 14, 9), c)
  + poly([[39, 32], [61, 32], [58, 64], [42, 64]], c) + poly(bar(46, 60, 30, 94, 10), c) + poly(bar(54, 60, 70, 94, 10), c));

// ================================================================== REVOLUTION & ARBETE
def('po_fist', 'HÖJD KNYTNÄVE', 'revolution', 0, (c) => FIST(c));
def('po_brokenchain', 'BRUTEN KEDJA', 'revolution', 1, (c) => {
  const half = path(ellD(16, 50, 13, 9) + ellD(16, 50, 7.5, 3.5), c, true) + rr(24, 46.5, 20, 7, 3.5, c) + path(arcBandD(48, 50, 5, 10, 110, 250), c);
  const spark = poly(bar(50, 37, 50, 30, 3), c) + poly(bar(44, 39, 39, 33, 2.6), c) + poly(bar(56, 39, 61, 33, 2.6), c);
  return g('rotate(-28 50 50)', half + g('rotate(180 50 50)', half) + spark + g('rotate(180 50 50)', spark));
});
def('po_gearwheat', 'KUGGHJUL OCH VETE', 'revolution', 1, (c) => gear(c, 50, 42, 28, 22, 10, 9)
  + both(sprig(c, [46, 94], [8, 72], [18, 24], { n: 8, len: 9, wid: 3.4, ang: 26, w: 3 })));
def('po_hammergear', 'HAMMARE I KUGGHJUL', 'revolution', 1, (c) => gear(c, 50, 50, 48, 42, 14, 35) + rr(34, 24, 32, 14, 2, c) + rect(46.5, 38, 7, 42, c));
def('po_anvilhammer', 'STÄD OCH HAMMARE', 'revolution', 1, (c) => poly([[4, 54], [86, 54], [86, 65], [76, 65], [68, 74], [70, 82], [80, 93], [22, 93], [32, 82], [34, 74], [26, 65], [22, 65], [12, 60]], c)
  + g('rotate(35 60 30)', rr(44, 14, 32, 13, 2, c) + rect(57, 27, 6, 24, c))
  + poly(bar(22, 44, 16, 38, 2.6), c) + poly(bar(30, 41, 30, 33, 2.6), c));
def('po_spadewheat', 'SPADE OCH AX', 'revolution', 1, (c) => rect(39, 6, 22, 6, c) + rect(47, 10, 6, 48, c) + path('M34 58H66V73Q66 89 50 95Q34 89 34 73Z', c)
  + ear(c, 24, 96, -10, 80) + ear(c, 76, 96, 10, 80));
def('po_harvestwreath', 'SKÖRDEKRANS', 'revolution', 1, (c) => both(sprig(c, [44, 88], [2, 54], [38, 8], { n: 10, len: 10, wid: 3.6, ang: 24, w: 3 }))
  + poly([[50, 86], [36, 97], [38, 84]], c) + poly([[50, 86], [64, 97], [62, 84]], c) + circ(50, 86, 4.5, c) + ear(c, 50, 74, 0, 56, 5));
def('po_factorysun', 'FABRIKEN I GRYNINGEN', 'revolution', 1, (c) => circ(26, 30, 11, c)
  + Array.from({ length: 10 }, (_, i) => { const a = i * 36 - 90; return poly([polar(26, 30, 14, a - 9), polar(26, 30, 22, a), polar(26, 30, 14, a + 9)], c); }).join('')
  + path(polyD([[6, 92], [6, 62], [20, 52], [20, 62], [34, 52], [34, 62], [48, 52], [48, 58], [94, 58], [94, 92]])
    + rectD(12, 72, 8, 9) + rectD(26, 72, 8, 9) + rectD(40, 72, 8, 9) + rectD(54, 72, 8, 9) + rectD(68, 72, 8, 9) + rectD(82, 72, 6, 9), c, true)
  + rect(60, 22, 9, 38, c) + rect(78, 30, 9, 30, c) + circ(66, 14, 5, c) + circ(74, 9, 4, c) + circ(84, 22, 4.5, c));
def('po_hardhat', 'ARBETARHJÄLM', 'revolution', 0, (c) => path('M16 66Q16 22 50 20Q84 22 84 66Z' + rectD(40, 26, 3.5, 38) + rectD(56.5, 26, 3.5, 38), c, true)
  + rr(6, 68, 88, 11, 5, c));
def('po_stargear', 'STJÄRNA I KUGGHJUL', 'revolution', 0, (c) => gear(c, 50, 50, 48, 41, 14, 34) + polyS(starPts(5, 30, 12, 50, 52), c));
def('po_barricade', 'BARRIKAD', 'revolution', 2, (c) => [[6, 82, 20], [28, 82, 22], [52, 82, 20], [74, 82, 20], [14, 68, 22], [38, 68, 22], [62, 68, 24]].map(([x, y, w]) => rr(x, y, w, 12, 3, c)).join('')
  + poly(bar(14, 64, 40, 40, 6), c) + poly(bar(86, 64, 60, 40, 6), c) + rect(48, 10, 4, 56, c) + circ(50, 8, 3.5, c)
  + path('M52 12C62 8 70 18 82 12V34C70 40 62 30 52 34Z', c));
def('po_redflag', 'RÖD FANA', 'revolution', 0, (c) => rect(14, 12, 5, 86, c) + circ(16.5, 8, 5, c) + path('M19 14C40 3 58 25 90 12V56C58 68 40 46 19 58Z', c));
def('po_megaphone', 'MEGAFON', 'revolution', 0, (c) => poly([[4, 40], [18, 40], [54, 18], [54, 82], [18, 60], [4, 60]], c) + rr(56, 14, 8, 72, 3, c)
  + poly([[24, 62], [34, 62], [30, 80], [22, 80]], c)
  + path(arcBandD(62, 50, 14, 19, -45, 45), c) + path(arcBandD(62, 50, 25, 30, -40, 40), c));
def('po_brokencrown', 'BRUTEN KRONA', 'revolution', 1, (c) => {
  const zig = [[50, 24], [45, 38], [54, 50], [45, 62], [54, 72], [48, 82]];
  const L = poly([[14, 82], [12, 32], [30, 50], ...zig], c) + circ(12, 28, 4.5, c) + circ(50, 19, 5, c);
  const R = poly([[86, 82], [88, 32], [70, 50], [50, 24], ...zig.slice(1)].concat([[48, 82]]).reverse(), c) + circ(88, 28, 4.5, c);
  return g('translate(-5 4) rotate(-9 30 82)', L) + g('translate(5 4) rotate(9 70 82)', R);
});
def('po_scytherake', 'LIE OCH RÄFSA', 'revolution', 1, (c) => poly(bar(22, 94, 72, 16, 5.5), c) + poly(bar(38, 64, 50, 72, 4), c)
  + path('M76 10Q44 -2 10 26Q44 12 78 22Z', c)
  + poly(bar(80, 94, 30, 18, 5.5), c) + poly(bar(16, 28, 44, 10, 5), c)
  + [0, 0.25, 0.5, 0.75, 1].map((t) => { const x = 16 + 28 * t, y = 28 - 18 * t; return poly(bar(x, y, x - 4.6, y - 7, 3.2), c); }).join(''));
def('po_cogfist', 'NÄVE I KUGGHJUL', 'revolution', 1, (c) => gear(c, 50, 50, 48, 41, 14, 35) + g('translate(50 50) scale(0.6) translate(-49 -57)', FIST(c)));
def('po_strikesign', 'STREJKSKYLT', 'revolution', 0, (c) => g('rotate(-14 30 40)', rr(8, 12, 40, 28, 3, c) + rect(26, 40, 5, 20, c))
  + path(rrD(36, 22, 56, 40, 4) + rrD(60, 28, 8, 20, 3) + circD(64, 54, 4), c, true) + rect(61, 62, 6, 34, c));
def('po_pickshovel', 'HACKA OCH SPADE', 'revolution', 1, (c) => g('rotate(38 50 50)', path('M14 26Q50 2 86 26Q50 16 14 26Z', c) + rect(47, 14, 6, 80, c))
  + g('rotate(-38 50 50)', path('M38 34V16Q38 6 50 4Q62 6 62 16V34Z', c) + rect(46, 34, 8, 6, c) + rect(47, 38, 6, 48, c) + rect(40, 86, 20, 6, c)));
def('po_crossbanners', 'KORSADE FANOR', 'revolution', 1, (c) => both(poly(bar(74, 96, 28, 10, 4.5), c) + circ(26.5, 7, 4, c)
  + path('M28.5 11L41.5 35C32 30 22 42 12 38C8 28 10 22 4 15C12 19 20 7 28.5 11Z', c)));
def('po_gearsun', 'ARBETETS SOL', 'revolution', 0, (c) => gear(c, 50, 50, 26, 21, 10, 9)
  + Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 - 90; return poly([polar(50, 50, 31, a - 4.5), polar(50, 50, i % 2 ? 41 : 48, a), polar(50, 50, 31, a + 4.5)], c); }).join(''));
def('po_manifesto', 'MANIFESTET', 'revolution', 1, (c) => rr(14, 8, 72, 13, 6.5, c) + rr(14, 79, 72, 13, 6.5, c)
  + path(rectD(20, 23, 60, 54) + `M${starPts(5, 12, 4.8, 50, 38)}Z` + rectD(28, 53, 44, 4) + rectD(28, 61, 44, 4) + rectD(28, 69, 30, 4), c, true));
def('po_eighthours', 'ÅTTATIMMARSDAGEN', 'revolution', 1, (c) => path(ringD(50, 54, 42, 35), c, true) + rr(42, 4, 16, 6, 2, c) + rect(47, 9, 6, 4, c)
  + Array.from({ length: 12 }, (_, i) => poly(bar(...polar(50, 54, 31, i * 30 - 90), ...polar(50, 54, i % 3 ? 27 : 24, i * 30 - 90), i % 3 ? 2.5 : 4), c)).join('')
  + poly(bar(50, 54, ...polar(50, 54, 19, 150), 6), c) + poly(bar(50, 54, ...polar(50, 54, 26, -90), 4), c) + circ(50, 54, 5, c));
def('po_drum', 'REVOLUTIONSTRUMMA', 'revolution', 1, (c) => {
  let holes = '';
  const xs = [22, 33, 44, 56, 67, 78];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1], m = (a + b) / 2;
    holes += polyD([[a + 2.6, 82], [m, 70.5], [b - 2.6, 82]]);
    if (i < xs.length - 2) holes += polyD([[m + 2.6, 70], [b, 81.5], [(b + xs[i + 2]) / 2 - 2.6, 70]]);
  }
  return path(ellD(50, 50, 32, 9) + ellD(50, 50, 27, 5.5), c, true)
    + path('M18 55Q50 70 82 55V84Q50 98 18 84Z' + holes, c, true)
    + poly(bar(18, 8, 56, 38, 4), c) + poly(bar(82, 8, 44, 38, 4), c) + circ(17, 7, 4.5, c) + circ(83, 7, 4.5, c);
});
