// IMPERIUM 5.42 — FLAGGSKAPARENS POLITISKA SYMBOLER: STAT & DEMOKRATI och STATSEMBLEM (prefix sm_).
// Carl 12-22: «utöka också flaggskaparen enormt mycket med politiska symboler». Läses in av flagmaker.js efter
// flagsymbols.js. Samma regler som där: rutan 100×100, mitten 50,50, EN färg, hål med fill-rule evenodd.
// Familjespel: inga vapen, inga extremistiska tecken, inga riktiga partiers eller organisationers loggor.
import { def, H } from './flagsymbols.js';
const { R1, starPts, polar, poly, polyS, path, circ, rect, ell, circD, ellD, ringD, polyD, rectD, bar, g, both, sprig } = H;

// ---------- egna ritverktyg ----------
const starD = (n, o, i, cx = 50, cy = 50, rot = -90) => `M${starPts(n, o, i, cx, cy, rot)}Z`;
// spetsig sköld i rutan l..r, t..b (samma form som i flagsymbols-tecken.js)
function shD(l, t, r, b) {
  const W = r - l, Hh = b - t, cx = (l + r) / 2, y1 = t + 0.4545 * Hh, c1 = t + 0.75 * Hh, c2x = l + 0.722 * W, c2y = t + 0.909 * Hh;
  return `M${R1(l)} ${R1(t)}H${R1(r)}V${R1(y1)}C${R1(r)} ${R1(c1)} ${R1(c2x)} ${R1(c2y)} ${R1(cx)} ${R1(b)}`
    + `C${R1(l + 0.278 * W)} ${R1(c2y)} ${R1(l)} ${R1(c1)} ${R1(l)} ${R1(y1)}Z`;
}
// kugghjul som polygon (path-data)
function gearD(cx, cy, ro, ri, n) {
  const s = 360 / n, pts = [];
  for (let i = 0; i < n; i++) {
    const a = i * s - 90;
    pts.push(polar(cx, cy, ri, a - 0.3 * s), polar(cx, cy, ro, a - 0.17 * s), polar(cx, cy, ro, a + 0.17 * s), polar(cx, cy, ri, a + 0.3 * s));
  }
  return polyD(pts);
}
// vinge: fjädrar som avlånga ellipser ut från axeln
const wing = (c, sx, sy, angs, lens, ry = 5) => angs.map((a, i) => {
  const [x, y] = polar(sx, sy, lens[i] / 2, a);
  return ell(x, y, lens[i] / 2, ry, a, c);
}).join('');
// lagerkrans: två kvistar nerifrån och upp
const wreath = (c, o = {}) => both(sprig(c, o.p0 || [46, 92], o.p1 || [2, 62], o.p2 || [28, 17], { n: 7, len: 13, wid: 4.3, ang: 40, w: 3.4, ...o }));
// en uppsträckt hand (lokala mått: handflatan -10..10, 0..20), med underarm
function hand(c, x, y, s, mirror = false, arm = 30) {
  const fx = [-10, -4.8, 0.4, 5.6], fh = [13, 17, 16, 12];
  const inner = path('M-10 0H10V14Q10 21 3 21H-3Q-10 21 -10 14Z', c)
    + fx.map((f, i) => rect(f, -fh[i], 4.4, fh[i] + 2, c) + circ(f + 2.2, -fh[i], 2.2, c)).join('')
    + ell(-11.5, 9, 3.6, 8.5, -32, c) + rect(-7.5, 19, 15, arm, c);
  return g(`translate(${R1(x)} ${R1(y)}) scale(${mirror ? -s : s} ${s})`, inner);
}
// öppen bok (sidorna böjda), centrerad på cx, i rutan w×h med överkant y
function bookD(cx, y, w, h) {
  const l = cx - w / 2, r = cx + w / 2, d = h * 0.16;
  return `M${R1(cx - 1.5)} ${R1(y + d)}Q${R1(cx - w * 0.25)} ${R1(y - d * 0.4)} ${R1(l)} ${R1(y + d * 0.3)}V${R1(y + h)}Q${R1(cx - w * 0.25)} ${R1(y + h - d * 0.6)} ${R1(cx - 1.5)} ${R1(y + h + d * 0.4)}Z`
    + `M${R1(cx + 1.5)} ${R1(y + d)}Q${R1(cx + w * 0.25)} ${R1(y - d * 0.4)} ${R1(r)} ${R1(y + d * 0.3)}V${R1(y + h)}Q${R1(cx + w * 0.25)} ${R1(y + h - d * 0.6)} ${R1(cx + 1.5)} ${R1(y + h + d * 0.4)}Z`;
}
// rosettband: snedställd bandände med urklippt snibb
const tail = (pts, c) => poly(pts, c);
// liten krona
const crownD = (cx, y, w, h) => {
  const l = cx - w / 2, r = cx + w / 2;
  return polyD([[l, y + h], [l - w * 0.04, y + h * 0.15], [l + w * 0.27, y + h * 0.5], [cx, y], [r - w * 0.27, y + h * 0.5], [r + w * 0.04, y + h * 0.15], [r, y + h]]);
};
// vågor som band (path-data) mellan x0 och x1 kring y
function waveD(x0, x1, y, amp, n, th) {
  const step = (x1 - x0) / n;
  let d = `M${R1(x0)} ${R1(y)}`;
  for (let i = 0; i < n; i++) d += `Q${R1(x0 + step * (i + 0.5))} ${R1(y + (i % 2 ? amp : -amp))} ${R1(x0 + step * (i + 1))} ${R1(y)}`;
  d += `V${R1(y + th)}`;
  for (let i = n - 1; i >= 0; i--) d += `Q${R1(x0 + step * (i + 0.5))} ${R1(y + th + (i % 2 ? amp : -amp))} ${R1(x0 + step * i)} ${R1(y + th)}`;
  return d + 'Z';
}
// tjock linje genom en följd punkter (rundade leder)
const stroke = (pts, w, c) => pts.slice(1).map((p, i) => poly(bar(...pts[i], ...p, w), c)).join('') + pts.map(([x, y]) => circ(x, y, w / 2, c)).join('');

// ================================================================== STAT & DEMOKRATI
def('sm_parliament', 'PARLAMENTET', 'statsmakt', 2, (c) => rect(4, 86, 92, 7, c) + rect(9, 80, 82, 6, c)
  + path(rectD(8, 50, 25, 29) + [12, 19.5, 27].map((x) => rectD(x, 55, 4, 8) + rectD(x, 67, 4, 8)).join(''), c, true)
  + path(rectD(67, 50, 25, 29) + [69, 76.5, 84].map((x) => rectD(x, 55, 4, 8) + rectD(x, 67, 4, 8)).join(''), c, true)
  + rect(6, 45, 29, 5, c) + rect(65, 45, 29, 5, c)
  + path(rectD(35, 45, 30, 34) + rectD(39.5, 49, 4, 30) + rectD(48, 49, 4, 30) + rectD(56.5, 49, 4, 30), c, true)
  + poly([[33, 46], [50, 37], [67, 46]], c) + rect(38, 31, 24, 5, c)
  + path('M37 31.5A13 17 0 0 1 63 31.5Z', c) + rect(47.5, 5, 5, 11, c) + circ(50, 5, 3, c));

def('sm_pillars3', 'TRE STATSMAKTER', 'statsmakt', 1, (c) => path(polyD([[6, 30], [50, 8], [94, 30]]) + polyD([[22, 26], [50, 14], [78, 26]]), c, true)
  + rect(8, 31, 84, 6, c) + rect(4, 86, 92, 7, c)
  + [21, 50, 79].map((x) => rect(x - 10, 40, 20, 5, c) + rect(x - 6.5, 45, 13, 35, c) + rect(x - 10, 80, 20, 4, c)).join(''));

def('sm_envelope', 'VALKUVERTET', 'statsmakt', 1, (c) => path(rectD(10, 48, 80, 44) + polyD([[14, 52], [50, 76], [86, 52], [86, 57], [50, 81], [14, 57]]), c, true)
  + path(rectD(26, 6, 48, 38) + polyD(bar(37, 15, 63, 37, 6)) + polyD(bar(63, 15, 37, 37, 6)), c, true));

def('sm_checkbox', 'RÖSTKRYSS', 'statsmakt', 0, (c) => path(rectD(10, 10, 80, 80) + rectD(19, 19, 62, 62), c, true)
  + poly(bar(31, 31, 69, 69, 12), c) + poly(bar(69, 31, 31, 69, 12), c));

def('sm_hands', 'RÖSTANDE HÄNDER', 'statsmakt', 1, (c) => hand(c, 22, 44, 1, false, 50) + hand(c, 50, 28, 1.05, false, 62) + hand(c, 78, 44, 1, true, 50));

def('sm_handvote', 'HANDEN MED VALSEDELN', 'statsmakt', 1, (c) => path(rectD(24, 4, 52, 33) + polyD(bar(39, 12, 61, 29, 5)) + polyD(bar(61, 12, 39, 29, 5)), c, true)
  + hand(c, 52, 62, 1.6, false, 6));

def('sm_citykey', 'STADENS NYCKEL', 'statsmakt', 1, (c) => g('rotate(-38 50 50)',
  path(ringD(24, 50, 15, 8), c, true) + [[24, 31], [5, 50], [24, 69]].map(([x, y]) => circ(x, y, 5.5, c)).join('')
  + rect(37, 46, 56, 8, c) + rect(41, 41, 5, 18, c) + rect(48, 43, 3, 14, c)
  + path(rectD(72, 54, 21, 15) + rectD(78, 58, 5, 11), c, true)));

def('sm_libertybell', 'FRIHETSKLOCKAN', 'statsmakt', 1, (c) => rect(16, 6, 68, 9, c) + rect(43, 15, 14, 9, c)
  + path('M31 31Q31 24 38 24H62Q69 24 69 31C69 52 74 68 86 76V84H14V76C26 68 31 52 31 31Z'
    + rectD(33, 36, 34, 3) + rectD(23, 70, 54, 3)
    + polyD([[51, 84], [47, 74], [52, 65], [48, 56], [51, 56], [55, 65], [50, 74], [55, 84]]), c, true)
  + circ(50, 90, 6, c));

def('sm_lawbook', 'LAGBOKEN', 'statsmakt', 1, (c) => path(rectD(13, 10, 9, 80) + rectD(15, 20, 5, 3) + rectD(15, 77, 5, 3), c, true)
  + path(rectD(24, 8, 62, 84) + rectD(30, 14, 50, 72), c, true)
  + stroke([[61, 25], [57, 20.5], [50, 20.5], [45.5, 25], [46.5, 31], [53, 35], [60, 39], [63, 45], [61, 51], [55, 54], [48.5, 55.5]], 5.2, c)
  + stroke([[49, 75], [53, 79.5], [60, 79.5], [64.5, 75], [63.5, 69], [57, 65], [50, 61], [47, 55], [49, 49], [55, 46], [61.5, 44.5]], 5.2, c));

def('sm_scalesbook', 'VÅGEN PÅ LAGBOKEN', 'statsmakt', 1, (c) => path(rectD(12, 72, 76, 9) + rectD(16, 75.5, 68, 2.2), c, true)
  + path(rectD(16, 83, 68, 9) + rectD(20, 86.5, 60, 2.2), c, true)
  + rect(47.5, 18, 5, 50, c) + poly([[38, 72], [62, 72], [55, 64], [45, 64]], c) + circ(50, 14, 5.5, c)
  + poly(bar(14, 24, 86, 24, 4.5), c)
  + [18, 82].map((x) => poly(bar(x, 25, x - 11, 54, 2.2), c) + poly(bar(x, 25, x + 11, 54, 2.2), c)
    + path(`M${x - 15} 53A15 9 0 0 0 ${x + 15} 53Z`, c)).join(''));

def('sm_podium', 'TALARSTOL MED MIKROFON', 'statsmakt', 1, (c) => poly([[12, 50], [88, 50], [82, 59], [18, 59]], c)
  + path('M24 61H76L70 94H30Z' + starD(5, 12, 4.8, 50, 76), c, true)
  + path('M40 15A10 10 0 0 1 60 15V24A10 10 0 0 1 40 24Z' + rectD(44, 13, 12, 2.6) + rectD(43, 18.5, 14, 2.6) + rectD(43, 24, 14, 2.6), c, true)
  + path('M35 23H39Q39 37 50 37Q61 37 61 23H65Q65 41 50 41Q35 41 35 23Z', c) + rect(48, 40, 4, 10, c));

def('sm_waxseal', 'SIGILL MED BAND', 'statsmakt', 2, (c) => tail([[38, 60], [51, 66], [37, 97], [30, 88], [20, 94]], c) + tail([[62, 60], [49, 66], [63, 97], [70, 88], [80, 94]], c)
  + path(polyD(Array.from({ length: 96 }, (_, i) => polar(50, 40, 34 + 3 * Math.sin((i / 96) * Math.PI * 2 * 14), (i / 96) * 360)))
    + circD(50, 40, 24) + circD(50, 40, 20.5) + starD(5, 15, 6, 50, 41.5), c, true));

def('sm_pennib', 'RESERVOARPENNAN', 'statsmakt', 1, (c) => g('rotate(28 50 50)', path('M32 4H68V26C68 46 60 64 50 96C40 64 32 46 32 26Z'
  + rectD(32, 19, 36, 3.5) + circD(50, 49, 5.5) + polyD([[49, 53], [51, 53], [50.4, 90], [49.6, 90]]), c, true)));

def('sm_gate', 'PALATSGRINDEN', 'statsmakt', 1, (c) => {
  const top = (x) => { const t = (x - 18) / 64; return 34 - 56 * t * (1 - t); };
  let o = rect(6, 22, 12, 72, c) + rect(82, 22, 12, 72, c) + circ(12, 16, 6, c) + circ(88, 16, 6, c)
    + path('M18 34Q50 4 82 34V41Q50 13 18 41Z', c) + rect(18, 86, 64, 6, c) + rect(18, 58, 64, 4, c);
  for (const x of [25, 33, 41, 59, 67, 75]) o += rect(x - 2, top(x) + 3, 4, 88 - top(x), c) + circ(x, top(x) - 1.5, 3, c);
  o += rect(44, 24, 4, 26, c) + rect(52, 24, 4, 26, c) + rect(44, 70, 4, 18, c) + rect(52, 70, 4, 18, c);
  return o + path(ringD(50, 60, 11, 6.5), c, true);
});

def('sm_gearbook', 'KUGGHJUL OCH BOK', 'statsmakt', 1, (c) => path(gearD(50, 50, 47, 39, 14) + circD(50, 50, 29), c, true)
  + path(bookD(50, 38, 38, 22), c) + polyS(starPts(5, 7, 2.8, 50, 30), c));

def('sm_hemicycle', 'KAMMAREN', 'statsmakt', 1, (c) => {
  let o = '';
  for (const [r, n] of [[18, 6], [26, 9], [34, 12], [42, 15]]) {
    for (let i = 0; i < n; i++) { const [x, y] = polar(50, 68, r, 180 + (i * 180) / (n - 1)); o += circ(x, y, 3.4, c); }
  }
  return o + rect(40, 74, 20, 6, c) + rect(44, 80, 12, 10, c) + rect(4, 90, 92, 4, c);
});

def('sm_flag', 'FLAGGA I VIND', 'statsmakt', 0, (c) => rect(12, 10, 6, 80, c) + circ(15, 8, 5, c) + rect(6, 88, 18, 6, c)
  + path('M18 14C38 4 58 24 88 12V56C58 68 38 48 18 58Z', c));

def('sm_ballotpaper', 'VALSEDELN', 'statsmakt', 1, (c) => {
  let d = polyD([[16, 6], [68, 6], [84, 22], [84, 94], [16, 94]]) + rectD(26, 14, 34, 5);
  for (const y of [30, 50, 70]) d += rectD(25, y, 14, 14) + rectD(45, y + 5, 30, 4);
  return path(d, c, true) + poly(bar(28, 53, 36, 61, 3.4), c) + poly(bar(36, 53, 28, 61, 3.4), c);
});

def('sm_treaty', 'FÖRDRAGET', 'statsmakt', 1, (c) => {
  const x0 = 54, y0 = 74, x1 = 93, y1 = 6, a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, L = Math.hypot(x1 - x0, y1 - y0);
  const A = [], B = [];
  for (let i = 0; i <= 16; i++) {
    const t = 0.3 + (i / 16) * 0.7, k = Math.max(0, Math.sin(Math.PI * ((t - 0.3) / 0.7) ** 0.6)) ** 0.5, p = polar(x0, y0, L * t, a);
    A.push(polar(...p, 12 * k * (i % 4 === 3 ? 0.6 : 1), a - 90)); B.push(polar(...p, 5 * k, a + 90));
  }
  return path(rectD(6, 24, 52, 70) + rectD(13, 32, 38, 3.5) + rectD(13, 41, 38, 3.5) + rectD(13, 50, 26, 3.5)
    + 'M13 78Q20 68 26 76Q31 82 36 74L37 76Q31 86 25 79Q20 73 14 80Z' + circD(46, 82, 6), c, true) + circ(46, 82, 3.4, c)
    + poly(bar(x0, y0, ...polar(x0, y0, L * 0.98, a), 2.6), c) + poly([...A, ...B.reverse()], c);
});

def('sm_idcard', 'ID-KORTET', 'statsmakt', 1, (c) => path('M14 16H86Q92 16 92 22V78Q92 84 86 84H14Q8 84 8 78V22Q8 16 14 16Z'
  + rectD(15, 26, 28, 48) + rectD(50, 30, 34, 6) + rectD(50, 44, 28, 4) + rectD(50, 54, 34, 4) + rectD(50, 64, 20, 4), c, true)
  + circ(29, 42, 7, c) + path('M18 72Q18 54 29 54Q40 54 40 72Z', c));

def('sm_passport', 'PASSET', 'statsmakt', 1, (c) => path('M24 6H80Q84 6 84 10V90Q84 94 80 94H24Q20 94 20 90V10Q20 6 24 6Z'
  + circD(52, 40, 18) + circD(52, 40, 14) + ellD(52, 40, 7, 14) + ellD(52, 40, 3.5, 14)
  + rectD(34, 68, 36, 4.5) + rectD(40, 77, 24, 3.5), c, true)
  + rect(38, 38.5, 28, 3, c));

def('sm_pie', 'VALRESULTATET', 'statsmakt', 0, (c) => {
  const C = [46, 54], R = 38, a1 = polar(...C, R, -30), a0 = polar(...C, R, -90);
  const D = polar(...C, 7, -60), b0 = polar(...D, R, -90), b1 = polar(...D, R, -30);
  return path(`M${R1(C[0])} ${R1(C[1])}L${R1(a1[0])} ${R1(a1[1])}A${R} ${R} 0 1 1 ${R1(a0[0])} ${R1(a0[1])}Z`
    + polyD(bar(...C, ...polar(...C, R + 2, 80), 3)) + polyD(bar(...C, ...polar(...C, R + 2, 190), 3)), c, true)
    + path(`M${R1(D[0])} ${R1(D[1])}L${R1(b0[0])} ${R1(b0[1])}A${R} ${R} 0 0 1 ${R1(b1[0])} ${R1(b1[1])}Z`, c);
});

def('sm_bars', 'OPINIONEN', 'statsmakt', 0, (c) => rect(8, 8, 6, 84, c) + rect(8, 86, 86, 6, c)
  + rect(20, 58, 14, 24, c) + rect(39, 40, 14, 42, c) + rect(58, 50, 14, 32, c) + rect(77, 20, 14, 62, c)
  + polyS(starPts(5, 9, 3.6, 84, 9), c));

// ================================================================== STATSEMBLEM
def('sm_wreathstar', 'KRANS MED STJÄRNA', 'emblem', 1, (c) => wreath(c) + polyS(starPts(5, 24, 9.6, 50, 50), c));

def('sm_gearwheat', 'KUGGHJUL OCH VETE', 'emblem', 2, (c) => wreath(c, { p0: [46, 88], p1: [4, 64], p2: [30, 18], n: 11, len: 10, wid: 2.4, ang: 32, w: 2.4 })
  + path(gearD(50, 52, 23, 18.5, 10) + circD(50, 52, 8), c, true) + polyS(starPts(5, 11, 4.4, 50, 13), c)
  + path('M22 80Q50 94 78 80L80 88Q50 102 20 88Z', c));

def('sm_eagleshield', 'ÖRN MED SKÖLD', 'emblem', 2, (c) => wing(c, 40, 40, [-145, -162, -179, 164, 148], [32, 36, 35, 30, 24], 5.5)
  + wing(c, 60, 40, [-35, -18, -1, 16, 32], [32, 36, 35, 30, 24], 5.5)
  + wing(c, 50, 72, [70, 90, 110], [24, 26, 24], 5.5)
  + path(ellD(50, 52, 15, 25) + shD(40, 40, 60, 68) + shD(43.5, 43.5, 56.5, 64), c, true)
  + circ(50, 18, 9, c) + poly([[56, 13], [66, 16], [64, 24], [57, 23]], c) + rect(44.5, 22, 11, 10, c));

def('sm_sunshield', 'SKÖLD MED SOL', 'emblem', 1, (c) => path(shD(12, 5, 88, 96) + shD(19, 12, 81, 89), c, true)
  + circ(50, 46, 12, c) + Array.from({ length: 12 }, (_, i) => {
    const a = i * 30 - 90;
    return poly([polar(50, 46, 15, a - 7), polar(50, 46, 24, a), polar(50, 46, 15, a + 7)], c);
  }).join(''));

def('sm_starshield', 'STJÄRNA PÅ SKÖLD', 'emblem', 0, (c) => path(shD(12, 5, 88, 96) + starD(5, 28, 11.2, 50, 46), c, true));

def('sm_riksorden', 'RIKSORDEN', 'emblem', 2, (c) => {
  let o = '';
  for (let i = 0; i < 8; i++) {
    const a = i * 45 - 90;
    for (const [da, len, w] of [[0, 47, 7], [-9, 40, 5], [9, 40, 5]]) o += poly([polar(50, 50, 17, a + da - w), polar(50, 50, len, a + da), polar(50, 50, 17, a + da + w)], c);
  }
  return o + path(circD(50, 50, 20) + circD(50, 50, 16) + circD(50, 50, 13.5) + starD(5, 10, 4, 50, 51), c, true);
});

def('sm_meritmedal', 'FÖRTJÄNSTMEDALJEN', 'emblem', 1, (c) => path('M32 4H68V30L56 40H44L32 30Z' + rectD(41, 4, 4, 28) + rectD(55, 4, 4, 28), c, true)
  + rect(45, 38, 10, 8, c)
  + path(circD(50, 69, 26) + circD(50, 69, 21) + circD(50, 69, 18) + starD(5, 13, 5.2, 50, 70.5), c, true));

def('sm_closedwreath', 'SLUTEN KRANS MED ROSETT', 'emblem', 1, (c) => both(sprig(c, [44, 84], [-2, 52], [46, 8], { n: 8, len: 12, wid: 4, ang: 40, w: 3 }))
  + ell(40, 88, 9, 5, -20, c) + ell(60, 88, 9, 5, 20, c) + circ(50, 89, 4.5, c)
  + poly([[47, 90], [42, 99], [38, 95]], c) + poly([[53, 90], [58, 99], [62, 95]], c));

def('sm_crownwreath', 'KRONA I KRANS', 'emblem', 2, (c) => wreath(c)
  + path(crownD(50, 30, 34, 26) + rectD(31, 58, 38, 9) + circD(50, 62.5, 2.6), c, true)
  + circ(32, 32, 3.5, c) + circ(50, 26, 4, c) + circ(68, 32, 3.5, c));

def('sm_oakwreath', 'EKLÖVSKRANS', 'emblem', 2, (c) => {
  const p0 = [46, 92], p1 = [0, 58], p2 = [34, 10];
  const qp = (t) => [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k]);
  const qa = (t) => Math.atan2(2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])) * 180 / Math.PI;
  const leaf = (x, y, a, L) => {
    const A = [], B = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, w = 6 * Math.sin(Math.PI * t) ** 0.7 * (0.72 + 0.28 * Math.cos(Math.PI * 2 * 3.5 * t)), p = polar(x, y, L * t, a);
      A.push(polar(...p, w, a + 90)); B.push(polar(...p, w, a - 90));
    }
    return poly([...A, ...B.reverse()], c);
  };
  let o = '';
  for (let i = 0; i < 16; i++) o += poly(bar(...qp(i / 16), ...qp((i + 1) / 16), 3), c);
  for (let i = 0; i < 5; i++) {
    const t = 0.12 + i * 0.2, [x, y] = qp(t), a = qa(t);
    o += leaf(x, y, a - 50, 19) + leaf(x, y, a + 42, 16);
    if (i % 2 === 0 && i < 4) { const [ax, ay] = polar(x, y, 7, a + 100); o += ell(ax, ay, 3, 4, a, c) + ell(...polar(ax, ay, 3.5, a - 90 + 180), 3.6, 2, a + 90, c); }
  }
  const [tx, ty] = qp(1);
  return both(o + leaf(tx, ty, qa(1), 16));
});

def('sm_palms', 'PALMKVISTAR', 'emblem', 1, (c) => both(sprig(c, [64, 96], [24, 66], [18, 6], { n: 12, len: 15, wid: 2.1, ang: 52, w: 2.8 })));

def('sm_mountainsun', 'BERG OCH SOL', 'emblem', 1, (c) => path(ringD(50, 50, 47, 41), c, true)
  + circ(50, 34, 9, c) + Array.from({ length: 12 }, (_, i) => {
    const a = i * 30 - 90;
    return poly([polar(50, 34, 12, a - 8), polar(50, 34, 19, a), polar(50, 34, 12, a + 8)], c);
  }).join('')
  + path('M11.2 60L26 49L37 58L56 44L71 57L79 51L88.8 60A40 40 0 0 1 11.2 60Z', c));

def('sm_lighthouse', 'FYREN I EMBLEMET', 'emblem', 1, (c) => path(ringD(50, 50, 47, 41), c, true)
  + path(polyD([[44, 30], [56, 30], [60, 76], [40, 76]]) + polyD([[42.6, 44], [57.4, 44], [57.8, 49], [42.2, 49]]) + polyD([[41.6, 58], [58.4, 58], [58.8, 63], [41.2, 63]]), c, true)
  + rect(43, 22, 14, 7, c) + poly([[40, 22], [50, 13], [60, 22]], c)
  + poly([[41, 24], [18, 18], [18, 32]], c) + poly([[59, 24], [82, 18], [82, 32]], c)
  + path('M20.5 78Q29 72 37 78Q45 84 53 78Q61 72 69 78L79.5 78A41 41 0 0 1 20.5 78Z', c));

def('sm_starwreath', 'STJÄRNKRANS', 'emblem', 1, (c) => wreath(c) + polyS(starPts(5, 17, 6.8, 50, 56), c)
  + polyS(starPts(5, 8, 3.2, 33, 32), c) + polyS(starPts(5, 9, 3.6, 50, 24), c) + polyS(starPts(5, 8, 3.2, 67, 32), c));

def('sm_rikssigill', 'RIKSSIGILLET', 'emblem', 2, (c) => path(circD(50, 50, 48) + circD(50, 50, 44) + circD(50, 50, 33) + circD(50, 50, 30.5), c, true)
  + Array.from({ length: 24 }, (_, i) => circ(...polar(50, 50, 38.5, i * 15), 2.3, c)).join('')
  + poly([[30, 42], [50, 30], [70, 42]], c) + rect(31, 43, 38, 3.5, c) + rect(29, 68, 42, 4, c)
  + [36.5, 46, 54, 63.5].map((x) => rect(x - 2, 48, 4, 19, c)).join(''));

def('sm_shieldribbon', 'SKÖLD MED VALSPRÅKSBAND', 'emblem', 1, (c) => path(shD(26, 4, 74, 72) + shD(31, 9, 69, 66), c, true)
  + polyS(starPts(5, 15, 6, 50, 34), c)
  + path('M16 74Q50 86 84 74V86Q50 98 16 86Z' + 'M26 82Q50 90 74 82V83.5Q50 91.5 26 83.5Z', c, true)
  + poly([[16, 76], [3, 78], [9, 83], [3, 90], [16, 87]], c) + poly([[84, 76], [97, 78], [91, 83], [97, 90], [84, 87]], c));

def('sm_wheatsun', 'VETE OCH SOL', 'emblem', 2, (c) => wreath(c, { p0: [46, 92], p1: [2, 66], p2: [26, 16], n: 11, len: 10, wid: 2.4, ang: 32, w: 2.4 })
  + path('M32 60A18 18 0 0 1 68 60Z', c) + rect(26, 62, 48, 4, c) + rect(32, 69, 36, 3, c)
  + Array.from({ length: 9 }, (_, i) => {
    const a = 180 + i * 22.5;
    return poly([polar(50, 60, 21, a - 5), polar(50, 60, 32, a), polar(50, 60, 21, a + 5)], c);
  }).join(''));

def('sm_bookwreath', 'BOK I KRANS', 'emblem', 1, (c) => wreath(c) + path(bookD(50, 46, 40, 22), c)
  + polyS(starPts(5, 10, 4, 50, 30), c));

def('sm_wingedshield', 'BEVINGAD SKÖLD', 'emblem', 2, (c) => wing(c, 36, 40, [195, 210, 225, 240], [34, 38, 34, 26], 5)
  + wing(c, 64, 40, [-15, -30, -45, -60], [34, 38, 34, 26], 5)
  + path(shD(33, 24, 67, 86) + starD(5, 11, 4.4, 50, 50), c, true) + path(crownD(50, 8, 22, 12) + rectD(39, 18, 22, 4), c));

def('sm_wingedstar', 'BEVINGAD STJÄRNA', 'emblem', 1, (c) => wing(c, 36, 52, [168, 185, 202, 219], [28, 34, 32, 24], 4.6)
  + wing(c, 64, 52, [12, -5, -22, -39], [28, 34, 32, 24], 4.6)
  + polyS(starPts(5, 21, 8.4, 50, 52), c));

def('sm_rayshield', 'STRÅLANDE SKÖLD', 'emblem', 1, (c) => Array.from({ length: 24 }, (_, i) => {
  const a = i * 15 - 90;
  return poly([polar(50, 50, 32, a - 3.5), polar(50, 50, i % 2 ? 41 : 48, a), polar(50, 50, 32, a + 3.5)], c);
}).join('') + path(shD(30, 18, 70, 84) + shD(34.5, 22.5, 65.5, 78.5) + shD(37.5, 25.5, 62.5, 74.5), c, true));

def('sm_anchorwreath', 'ANKARE I KRANS', 'emblem', 1, (c) => wreath(c) + g('translate(50 50) scale(0.78) translate(-50 -50)',
  path(ringD(50, 18, 7.5, 3.8), c, true) + rect(46.5, 25, 7, 54, c) + rect(34, 32, 32, 6, c)
  + path('M20 60Q24 84 50 86Q76 84 80 60L73 63Q70 77 50 78Q30 77 27 63Z', c)
  + poly([[16, 66], [22, 54], [28, 64]], c) + poly([[84, 66], [78, 54], [72, 64]], c)));

def('sm_cogstar', 'KUGGHJULSSTJÄRNA', 'emblem', 1, (c) => path(gearD(50, 50, 47, 39, 16) + circD(50, 50, 31), c, true)
  + polyS(starPts(5, 27, 10.8, 50, 52), c));
