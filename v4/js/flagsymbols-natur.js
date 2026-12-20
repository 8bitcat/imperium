// IMPERIUM 5.38 — FLAGGSKAPARENS NYA SYMBOLER (natur). Läses in av flagmaker.js efter flagsymbols.js.
import { def, H } from './flagsymbols.js';
const { R1, pt, starPts, polar, poly, polyS, path, circ, rect, ell, circD, ellD, ringD, polyD, rectD, bar, g, rotN, flipX, both, crescentD, qPt, qAng, sprig } = H;

// ---------- egna ritverktyg ----------
const cPt = (a, b, c2, d, t) => { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c2[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c2[1] + t * t * t * d[1]]; };
const qS = (a, b, c2, n = 16) => Array.from({ length: n + 1 }, (_, i) => qPt(a, b, c2, i / n));
const cS = (a, b, c2, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => cPt(a, b, c2, d, i / n));
// ett band längs en linje, bredden som funktion av t (0..1)
function ribF(pts, wf) {
  const n = pts.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = wf(n > 1 ? i / (n - 1) : 0) / 2;
    L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); Rr.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
  }
  return polyD([...L, ...Rr.reverse()]);
}
const ribD = (pts, w0, w1 = w0) => ribF(pts, (t) => w0 + (w1 - w0) * t);
const rib = (pts, w0, w1, c) => path(ribD(pts, w0, w1 ?? w0), c);
// ett spetsigt blad från a till b, halva bredden w, bredast vid k
function leafD(a, b, w, k = 0.45) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, m = [a[0] + dx * k, a[1] + dy * k];
  return `M${pt(a)}Q${pt([m[0] + nx * w * 2, m[1] + ny * w * 2])} ${pt(b)}Q${pt([m[0] - nx * w * 2, m[1] - ny * w * 2])} ${pt(a)}Z`;
}
const leaf = (a, b, w, c, k) => path(leafD(a, b, w, k), c);
// ett böjt palmblad: bågen åt det håll som pekar uppåt
function frondD(a, b, bend, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return `M${pt(a)}Q${pt([m[0] + nx * (bend + w), m[1] + ny * (bend + w)])} ${pt(b)}Q${pt([m[0] + nx * (bend - w), m[1] + ny * (bend - w)])} ${pt(a)}Z`;
}
// en våg som fyllt band
function waveD(x0, x1, y, amp, per, th, ph = 0) {
  const top = [], bot = [];
  for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40, s = Math.sin(((x - x0) / per) * 2 * Math.PI + ph) * amp; top.push([x, y + s]); bot.push([x, y + s + th]); }
  return polyD([...top, ...bot.reverse()]);
}
const ellPts = (x, y, rx, ry, rot = 0, n = 40) => {
  const ca = Math.cos(rot * Math.PI / 180), sa = Math.sin(rot * Math.PI / 180);
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, ex = rx * Math.cos(a), ey = ry * Math.sin(a); return [x + ex * ca - ey * sa, y + ex * sa + ey * ca]; });
};
const ellRD = (x, y, rx, ry, rot = 0) => polyD(ellPts(x, y, rx, ry, rot));
// en form ur en radie per vinkel
const radD = (fn, n = 180, cx = 50, cy = 50) => polyD(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, r = fn(a); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }));
// området mellan två kurvor y = fTop(x) och y = fBot(x)
function bandD(fTop, fBot, x0, x1, n = 48) {
  const top = [], bot = [];
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, t = fTop(x); top.push([x, t]); bot.push([x, Math.max(t, fBot(x))]); }
  return polyD([...top, ...bot.reverse()]);
}
function inPoly([x, y], P) {
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
const dia = (x, y, r) => polyD([[x, y - r], [x + r, y], [x, y + r], [x - r, y]]);
// ett moln: platt botten vid y + 16·s
const cloudEl = (c, x = 50, y = 50, s = 1) => g(`translate(${R1(x)} ${R1(y)}) scale(${s})`,
  circ(-24, 4, 12, c) + circ(-6, -6, 18, c) + circ(16, -2, 15, c) + circ(28, 6, 10, c) + rect(-24, 4, 52, 12, c));
// en gran i tre våningar
function pineD(cx, y0, y1, hw) {
  let d = '';
  const Hh = y1 - y0;
  for (let k = 0; k < 3; k++) { const ty = y0 + Hh * k * 0.28, by = y0 + Hh * (0.42 + k * 0.29), w = hw * (0.5 + k * 0.25); d += polyD([[cx, ty], [cx + w, by], [cx - w, by]]); }
  return d + rectD(cx - hw * 0.14, y1 - 0.5, hw * 0.28, Hh * 0.12);
}
// en palm: stam längs en båge och blad från toppen
function palmEl(c, base, ctrl, top, s = 1, nuts = true) {
  let o = rib(qS(base, ctrl, top), 6.5 * s, 4 * s, c);
  const ends = [[-30, 6], [-24, -12], [-6, -20], [14, -18], [30, -4], [26, 12], [-22, 16]];
  for (const [ex, ey] of ends) o += path(frondD(top, [top[0] + ex * s, top[1] + ey * s], 5 * s, 3.4 * s), c);
  if (nuts) o += circ(top[0] - 3 * s, top[1] + 5 * s, 3 * s, c) + circ(top[0] + 3.5 * s, top[1] + 5 * s, 3 * s, c);
  return o;
}

// ===== NATUR
def('na_birch', 'BJÖRK', 'natur', 1, (c) => {
  const crown = [[50, 26, 20], [33, 34, 14], [67, 34, 14], [40, 16, 13], [60, 16, 13], [50, 10, 10], [38, 44, 10], [62, 44, 10]].map(([x, y, r]) => circ(x, y, r, c)).join('');
  return crown + path(rectD(44, 50, 12, 46) + rectD(44, 58, 6, 3.5) + rectD(50, 67, 6, 3.5) + rectD(44, 76, 7, 3.5) + rectD(49, 85, 7, 3.5), c, true)
    + poly(bar(50, 60, 36, 46, 3), c) + poly(bar(50, 56, 64, 44, 3), c);
});
def('na_willow', 'HÄNGPIL', 'natur', 1, (c) => {
  let o = ell(50, 26, 40, 18, 0, c) + path('M42 96L46 72Q44 58 34 46L41 43Q50 54 50 54Q52 50 60 43L66 46Q56 58 54 72L58 96Z', c);
  for (let x = 12; x <= 88; x += 6.3) {
    if (Math.abs(x - 50) < 11) continue;
    const y0 = 26 + 16 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 40) ** 2)) * 0.6, y1 = 86 - Math.abs(x - 50) * 0.32, dx = (x - 50) * 0.12;
    o += rib(qS([x, y0], [x + dx * 0.3, (y0 + y1) / 2], [x + dx, y1], 8), 5, 2, c);
  }
  return o;
});
def('na_baobab', 'BAOBAB', 'natur', 1, (c) => path('M28 96Q16 62 38 40L62 40Q84 62 72 96Z', c)
  + rib(qS([42, 42], [36, 30], [22, 22]), 7, 4, c) + rib(qS([46, 42], [44, 26], [40, 14]), 7, 4, c) + rib(qS([54, 42], [56, 26], [60, 14]), 7, 4, c) + rib(qS([58, 42], [64, 30], [78, 22]), 7, 4, c)
  + ell(18, 18, 15, 7, -8, c) + ell(39, 10, 11, 6, 0, c) + ell(61, 10, 11, 6, 0, c) + ell(82, 18, 15, 7, 8, c));
def('na_cypress', 'CYPRESS', 'natur', 0, (c) => path('M50 3C66 20 70 50 61 82L55 83V96H45V83L39 82C30 50 34 20 50 3Z', c));
def('na_bonsai', 'BONSAI', 'natur', 1, (c) => {
  const pad = (x, y, w) => ell(x, y, w, w * 0.42, 0, c) + circ(x - w * 0.45, y - w * 0.25, w * 0.38, c) + circ(x + w * 0.3, y - w * 0.3, w * 0.42, c);
  return poly([[26, 82], [74, 82], [68, 95], [32, 95]], c) + rect(20, 76, 60, 6, c)
    + rib(cS([50, 77], [32, 66], [66, 52], [48, 30]), 10, 5, c) + rib(qS([43, 64], [34, 60], [26, 50]), 5, 3, c) + rib(qS([58, 52], [66, 50], [74, 42]), 5, 3, c)
    + pad(23, 47, 17) + pad(77, 40, 16) + pad(47, 24, 22);
});
def('na_cactus', 'KAKTUS', 'natur', 0, (c) => path('M40 92V18A10 10 0 0 1 60 18V92Z' + rectD(48.5, 18, 3, 68), c, true)
  + path('M40 52V62H30Q20 62 20 52V32A5 5 0 0 1 30 32V52Z', c) + path('M60 42V52H70Q80 52 80 42V24A5 5 0 0 1 70 24V42Z', c) + rect(10, 90, 80, 6, c));
def('na_mushroom', 'SVAMP', 'natur', 1, (c) => path('M6 54Q8 10 50 8Q92 10 94 54Q72 60 50 60Q28 60 6 54Z' + circD(28, 36, 7) + circD(54, 22, 8) + circD(74, 40, 6) + circD(46, 46, 5), c, true)
  + path('M38 63H62Q63 80 68 94H32Q37 80 38 63Z', c));
def('na_island', 'ÖN MED PALM', 'natur', 1, (c) => palmEl(c, [46, 72], [44, 48], [56, 30], 1.1) + path('M12 78Q50 58 88 78Z', c)
  + path(waveD(4, 96, 84, 2.2, 16, 4.5), c) + path(waveD(16, 84, 92, 2, 16, 4), c));
def('na_waterfall', 'VATTENFALL', 'natur', 1, (c) => poly([[4, 92], [4, 12], [30, 8], [34, 20], [30, 32], [34, 48], [28, 62], [32, 78], [26, 86]], c)
  + poly([[96, 92], [96, 12], [70, 8], [66, 20], [70, 34], [66, 50], [72, 64], [68, 78], [74, 86]], c)
  + rect(37, 8, 26, 7, c) + rect(38, 14, 6, 60, c) + rect(47, 14, 6, 62, c) + rect(56, 14, 6, 60, c)
  + [[36, 80, 5], [43, 77, 6], [50, 80, 6], [57, 77, 6], [64, 80, 5]].map(([x, y, r]) => circ(x, y, r, c)).join('')
  + path(waveD(24, 76, 88, 1.8, 13, 4), c));
def('na_river', 'FLOD', 'natur', 1, (c) => poly([[6, 40], [24, 16], [34, 28], [50, 8], [66, 30], [78, 20], [94, 40]], c)
  + path(ribF(cS([50, 44], [76, 56], [16, 64], [40, 86], 30), (t) => 3 + 27 * t * t), c)
  + path(pineD(16, 58, 80, 9), c) + path(pineD(84, 54, 78, 9), c));
def('na_lake', 'SJÖ', 'natur', 1, (c) => poly([[8, 56], [34, 18], [46, 32], [62, 14], [92, 56]], c)
  + path(polyD([[34, 18], [40, 27], [35, 25], [31, 30], [28, 27]]), c) + path(ellD(50, 76, 46, 16) + rectD(24, 70, 22, 3) + rectD(54, 77, 20, 3) + rectD(36, 83, 14, 2.5), c, true));
def('na_iceberg', 'ISBERG', 'natur', 1, (c) => poly([[28, 46], [36, 24], [44, 28], [54, 6], [62, 22], [70, 28], [76, 46]], c)
  + path(waveD(2, 98, 49, 1.8, 16, 4.5), c)
  + path(polyD([[18, 60], [84, 60], [94, 72], [80, 88], [58, 96], [34, 94], [14, 82], [8, 68]]) + polyD([[22, 65], [81, 65], [88, 72], [77, 83], [57, 90], [36, 89], [19, 79], [14, 69]]), c, true));
def('na_dunes', 'ÖKENDYNER', 'natur', 1, (c) => {
  const dune = (x, px, top, base, wl, wr) => base - (base - top) * Math.exp(-(((x - px) / (x < px ? wl : wr)) ** 2));
  const f1 = (x) => dune(x, 36, 34, 70, 26, 12), f2 = (x) => dune(x, 70, 52, 84, 30, 14), f3 = (x) => dune(x, 24, 76, 92, 30, 18);
  return circ(76, 22, 12, c) + path(bandD(f1, (x) => Math.min(f2(x), f3(x)) - 4, 4, 96), c) + path(bandD(f2, (x) => f3(x) - 4, 4, 96), c) + path(bandD(f3, () => 96, 4, 96), c);
});
def('na_canyon', 'KANJON', 'natur', 1, (c) => path(polyD([[4, 92], [4, 26], [22, 24], [27, 33], [31, 34], [34, 48], [39, 51], [41, 66], [45, 70], [44, 92]])
  + polyD([[4, 38], [27, 38], [28, 41], [4, 41]]) + polyD([[4, 56], [37, 56], [38, 59], [4, 59]]) + polyD([[4, 76], [42, 76], [42, 79], [4, 79]]), c, true)
  + path(polyD([[96, 92], [96, 34], [80, 32], [75, 42], [70, 43], [67, 56], [62, 59], [60, 72], [56, 75], [56, 92]])
  + polyD([[96, 46], [72, 46], [71, 49], [96, 49]]) + polyD([[96, 64], [63, 64], [62, 67], [96, 67]]), c, true)
  + path(waveD(4, 96, 92, 1.2, 12, 4), c) + circ(54, 16, 10, c));
def('na_hills', 'KULLAR', 'natur', 1, (c) => {
  const f1 = (x) => 62 - 30 * Math.exp(-(((x - 30) / 24) ** 2)), f2 = (x) => 70 - 26 * Math.exp(-(((x - 74) / 22) ** 2)), f3 = (x) => 84 - 14 * Math.exp(-(((x - 46) / 30) ** 2));
  return circ(78, 18, 10, c) + path(bandD(f1, (x) => Math.min(f2(x), f3(x)) - 4, 4, 96), c) + path(bandD(f2, (x) => f3(x) - 4, 4, 96), c) + path(bandD(f3, () => 96, 4, 96), c);
});
def('na_forest', 'SKOG', 'natur', 0, (c) => path(pineD(50, 4, 82, 24) + pineD(22, 26, 84, 17) + pineD(78, 22, 84, 17), c) + rect(6, 92, 88, 4, c));
def('na_cloud', 'MOLN', 'natur', 0, (c) => cloudEl(c, 50, 54, 1.25));
def('na_raincloud', 'REGNMOLN', 'natur', 0, (c) => cloudEl(c, 50, 36, 1.2)
  + [[28, 64], [46, 64], [64, 64], [37, 80], [55, 80], [73, 80]].map(([x, y]) => poly(bar(x, y, x - 5, y + 12, 5), c)).join(''));
def('na_thunder', 'ÅSKMOLN', 'natur', 0, (c) => cloudEl(c, 50, 34, 1.2) + poly([[58, 58], [38, 80], [50, 80], [42, 98], [68, 72], [56, 72], [64, 58]], c));
def('na_wind', 'VIND', 'natur', 0, (c) => {
  const gust = (x0, x1, y, r, w) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) pts.push([x0 + (x1 - x0) * i / 10, y]);
    for (let i = 1; i <= 16; i++) { const a = (90 - i * 15) * Math.PI / 180, rr = r * (1 - i * 0.02); pts.push([x1 + rr * Math.cos(a), y - r + rr * Math.sin(a)]); }
    return path(ribD(pts, w, w * 0.55), c) + circ(x0, y, w / 2, c);
  };
  return gust(8, 64, 32, 10, 7) + gust(6, 78, 56, 11, 7) + gust(14, 56, 80, 9, 6.5);
});
def('na_snowpeak', 'SNÖTÄCKT BERG', 'natur', 0, (c) => {
  const xL = (y) => 50 - (y - 8) * 48 / 86, xR = (y) => 50 + (y - 8) * 48 / 86;
  const up = [[xL(36), 36], [40, 41], [46, 33], [52, 42], [58, 34], [xR(36), 36]], lo = up.map(([x, y], i) => (i === 0 ? [xL(41), 41] : i === up.length - 1 ? [xR(41), 41] : [x, y + 5]));
  return path(polyD([[2, 94], [50, 8], [98, 94]]) + polyD([...up, ...lo.reverse()]), c, true);
});
def('na_campfire', 'LÄGERELD', 'natur', 1, (c) => path('M50 6C60 22 76 34 74 54C73 66 64 72 50 72C36 72 27 66 26 54C26 42 34 36 38 26C42 36 44 40 48 42C47 30 46 20 50 6Z'
  + 'M50 46C55 54 60 58 59 64C58 69 42 69 41 64C40 58 46 54 50 46Z', c, true) + poly(bar(14, 92, 86, 78, 8), c) + poly(bar(14, 78, 86, 92, 8), c));
def('na_crystal', 'KRISTALL', 'natur', 1, (c) => {
  const cry = (x, w, top, bot) => path(polyD([[x, top], [x + w / 2, top + w * 0.7], [x + w / 2, bot], [x - w / 2, bot], [x - w / 2, top + w * 0.7]])
    + polyD([[x - w / 2, top + w * 0.7], [x, top + w * 1.0], [x + w / 2, top + w * 0.7], [x + w / 2, top + w * 0.7 + 3], [x, top + w * 1.0 + 3], [x - w / 2, top + w * 0.7 + 3]]) + rectD(x - 1.2, top + w + 7, 2.4, bot - top - w - 12), c, true);
  return g('rotate(-24 30 88)', cry(30, 15, 34, 88)) + g('rotate(22 70 88)', cry(70, 15, 28, 88)) + cry(50, 22, 4, 88) + path('M10 96Q14 84 30 86H70Q86 84 90 96Z', c);
});
def('na_arch', 'KLIPPVALV', 'natur', 1, (c) => path('M4 96L8 60Q6 30 22 20Q50 6 78 18Q94 28 92 60L96 96Z' + 'M30 88L32 62Q36 40 50 38Q64 40 68 62L70 88Z', c, true) + circ(50, 66, 8, c));
def('na_oasis', 'OAS', 'natur', 1, (c) => palmEl(c, [36, 76], [38, 52], [30, 30], 0.9) + palmEl(c, [62, 76], [60, 54], [70, 38], 0.8, false)
  + path(ellD(50, 84, 40, 9) + rectD(34, 82, 14, 2.5) + rectD(56, 85, 12, 2.5), c, true));
def('na_geyser', 'GEJSER', 'natur', 1, (c) => path('M4 96Q50 74 96 96Z', c) + path('M45 84Q44 54 40 34L60 34Q56 54 55 84Z', c)
  + [[36, 30, 10], [50, 20, 13], [64, 30, 10], [42, 10, 7], [58, 10, 7]].map(([x, y, r]) => circ(x, y, r, c)).join('')
  + [[24, 46, 3.5], [76, 46, 3.5], [20, 62, 3], [80, 62, 3], [30, 58, 2.5], [70, 58, 2.5]].map(([x, y, r]) => circ(x, y, r, c)).join(''));

// ===== VÄXTER & FRUKT
// ett blad med en nerv (hål) längs mitten
const vleafD = (a, b, w, k = 0.45) => leafD(a, b, w, k) + ribD([[a[0] + (b[0] - a[0]) * 0.1, a[1] + (b[1] - a[1]) * 0.1], [a[0] + (b[0] - a[0]) * 0.84, a[1] + (b[1] - a[1]) * 0.84]], 2.4, 1.2);
// murgrönans blad, spetsen uppåt, skaftet vid 0,12
const IVY = 'M0 -17Q8 -9 7 -4Q15 -7 17 1Q13 9 4 12L0 10L-4 12Q-13 9 -17 1Q-15 -7 -7 -4Q-8 -9 0 -17Z';
const ivyLeaf = (c, x, y, ang, s) => g(`translate(${R1(x)} ${R1(y)}) rotate(${R1(ang + 90)}) scale(${s})`, path(IVY, c));
// en form av överlappande cirklar runt 0,0 (blomblad): längsta strålen i varje riktning
const lobes = (centers, R) => (t) => { const ux = Math.cos(t), uy = Math.sin(t); let m = 0; for (const [cx, cy] of centers) { const b = ux * cx + uy * cy, q = R * R - (cx * cx + cy * cy - b * b); m = Math.max(m, b + Math.sqrt(Math.max(0, q))); } return m; };
const slitsD = (angs, r0, r1, w = 2, cx = 50, cy = 50) => angs.map((a) => polyD([polar(cx, cy, r0, a - w), polar(cx, cy, r1, a), polar(cx, cy, r0, a + w)])).join('');

def('na_tulip', 'TULPAN', 'vaxter', 0, (c) => path('M27 12Q36 20 40 30Q44 16 50 6Q56 16 60 30Q64 20 73 12Q80 42 66 52Q58 57 50 57Q42 57 34 52Q20 42 27 12Z', c)
  + rect(48, 56, 4, 40, c) + leaf([49, 96], [22, 56], 7, c) + leaf([51, 96], [80, 64], 7, c));
def('na_sunflower', 'SOLROS', 'vaxter', 1, (c) => {
  let o = '', holes = '';
  for (let i = 0; i < 20; i++) { const a = i * 18; o += leaf(polar(50, 50, 21, a), polar(50, 50, 48, a), 4.2, c); }
  for (let j = -3; j <= 3; j++) for (let x = -15; x <= 15; x += 6) { const y = j * 5.2, xx = x + (j % 2 ? 3 : 0); if (xx * xx + y * y < 14.5 * 14.5) holes += circD(50 + xx, 50 + y, 1.6); }
  return o + path(circD(50, 50, 18) + holes, c, true);
});
def('na_lilyvalley', 'LILJEKONVALJ', 'vaxter', 1, (c) => {
  const p0 = [40, 96], p1 = [36, 2], p2 = [90, 30];
  let o = leaf([36, 96], [8, 40], 9, c, 0.5) + rib(qS(p0, p1, p2), 4, 2.5, c);
  for (const t of [0.5, 0.64, 0.78, 0.92]) {
    const [x, y] = qPt(p0, p1, p2, t), s = 1.55 - t * 0.5, by = y + 7 * s, f = (dx, dy) => `${R1(x + dx * s)} ${R1(by + dy * s)}`;
    o += poly(bar(x, y, x, by, 2), c) + path(`M${f(-6, 3)}Q${f(-7, -3)} ${f(0, -3)}Q${f(7, -3)} ${f(6, 3)}L${f(8, 10)}L${f(4, 8)}L${f(0, 11)}L${f(-4, 8)}L${f(-8, 10)}Z`, c);
  }
  return o;
});
def('na_daisy', 'PRÄSTKRAGE', 'vaxter', 0, (c) => circ(50, 50, 13, c) + Array.from({ length: 18 }, (_, i) => { const a = i * 20; return ell(...polar(50, 50, 32, a), 14, 4.3, a, c); }).join(''));
def('na_orchid', 'ORKIDÉ', 'vaxter', 1, (c) => leaf([50, 42], [50, 4], 9, c, 0.5) + leaf([46, 56], [16, 90], 8, c, 0.5) + leaf([54, 56], [84, 90], 8, c, 0.5)
  + ell(28, 40, 18, 12, -20, c) + ell(72, 40, 18, 12, 20, c) + path('M41 60Q28 72 38 84Q44 92 50 86Q56 92 62 84Q72 72 59 60Q50 66 41 60Z', c) + circ(50, 49, 6, c));
def('na_thistle', 'TISTEL', 'vaxter', 1, (c) => {
  let o = '', holes = '';
  for (let i = 0; i < 13; i++) { const a = -160 + i * 140 / 12; o += poly([polar(50, 46, 6, a - 90), polar(50, 44, 40, a), polar(50, 46, 6, a + 90)], c); }
  for (let r = 0; r < 3; r++) for (let x = 36; x <= 64; x += 8) { const y = 52 + r * 7, xx = x + (r % 2 ? 4 : 0); if (((xx - 50) / 14) ** 2 + ((y - 59) / 11) ** 2 < 0.8) holes += dia(xx, y, 2.6); }
  const lf = poly([[50, 84], [44, 78], [40, 82], [34, 74], [30, 79], [22, 70], [18, 76], [10, 68], [20, 88], [50, 90]], c);
  return o + path(ellD(50, 59, 17, 13) + holes, c, true) + rect(48, 70, 4, 26, c) + lf + flipX(lf);
});
def('na_lavender', 'LAVENDEL', 'vaxter', 1, (c) => {
  const stalk = (tip, ctrl) => {
    const p0 = [50, 96]; let o = rib(qS(p0, ctrl, tip), 3, 2, c);
    for (let t = 0.5; t <= 0.98; t += 0.07) {
      const [x, y] = qPt(p0, ctrl, tip, t), a = qAng(p0, ctrl, tip, t);
      for (const s of [-1, 1]) { const [bx, by] = polar(x, y, 3.2, a + s * 70); o += ell(bx, by, 4, 2.6, a + s * 40, c); }
    }
    const at = qAng(p0, ctrl, tip, 1);
    return o + ell(...polar(...tip, 2, at), 4, 2.6, at, c);
  };
  return stalk([50, 7], [50, 50]) + stalk([19, 16], [44, 56]) + stalk([81, 16], [56, 56]) + rect(43, 78, 14, 6, c)
    + path(ellRD(35, 80, 9, 5, -15) + ellRD(35, 80, 5, 1.8, -15), c, true) + path(ellRD(65, 80, 9, 5, 15) + ellRD(65, 80, 5, 1.8, 15), c, true);
});
def('na_cherryblossom', 'KÖRSBÄRSBLOM', 'vaxter', 1, (c) => rotN(path('M50 40C35 34 30 16 41 5L50 13L59 5C70 16 65 34 50 40Z', c), 5)
  + circ(50, 50, 4, c) + Array.from({ length: 5 }, (_, i) => { const a = i * 72 - 54; return poly(bar(50, 50, ...polar(50, 50, 8, a), 1.6), c) + circ(...polar(50, 50, 8.5, a), 1.8, c); }).join(''));
def('na_poppy', 'VALLMO', 'vaxter', 1, (c) => path(radD(lobes([45, 135, 225, 315].map((a) => polar(0, 0, 17, a)), 30)) + slitsD([0, 90, 180, 270], 15, 34) + circD(50, 50, 12), c, true)
  + circ(50, 50, 6, c) + Array.from({ length: 8 }, (_, i) => circ(...polar(50, 50, 9.3, i * 45 + 22.5), 1.4, c)).join(''));
def('na_edelweiss', 'EDELWEISS', 'vaxter', 1, (c) => Array.from({ length: 9 }, (_, i) => { const a = i * 40 - 90; const len = i % 2 ? 41 : 47; return leaf(polar(50, 50, 13, a), polar(50, 50, len, a), 6.5, c, 0.55); }).join('')
  + [[50, 50, 5], [44, 46, 4], [56, 46, 4], [44, 55, 4], [56, 55, 4], [50, 42, 3.2], [50, 59, 3.2]].map(([x, y, r]) => circ(x, y, r, c)).join(''));
def('na_hibiscus', 'HIBISKUS', 'vaxter', 1, (c) => path(radD(lobes([0, 1, 2, 3, 4].map((i) => polar(0, 0, 16, i * 72 - 54)), 25), 180, 46, 54) + slitsD([-90, -18, 54, 126, 198], 10, 27, 2, 46, 54) + circD(46, 54, 7), c, true)
  + rib([[46, 54], [70, 28], [84, 14]], 4, 3, c) + [[88, 9], [81, 7], [91, 16], [86, 19], [77, 12]].map(([x, y]) => circ(x, y, 3.2, c)).join(''));
def('na_bamboo', 'BAMBU', 'vaxter', 1, (c) => {
  let o = '';
  for (const [x, top] of [[28, 14], [50, 4], [72, 22]]) for (let y = 96; y > top + 3; y -= 19) { const h = Math.min(16.5, y - top); o += rect(x - 5, y - h, 10, h, c) + rect(x - 6.5, y - h, 13, 2.2, c); }
  return o + leaf([23, 42], [4, 26], 4.5, c) + leaf([23, 62], [5, 58], 4, c) + leaf([77, 48], [96, 34], 4.5, c) + leaf([77, 70], [96, 68], 4, c) + leaf([55, 26], [68, 8], 4, c) + leaf([45, 30], [36, 8], 3.6, c);
});
def('na_fern', 'ORMBUNKE', 'vaxter', 1, (c) => {
  const p0 = [34, 96], p1 = [30, 36], p2 = [80, 8];
  let o = rib(qS(p0, p1, p2), 4, 2, c);
  for (let i = 0; i < 12; i++) {
    const t = 0.1 + i * 0.075, [x, y] = qPt(p0, p1, p2, t), a = qAng(p0, p1, p2, t), len = 24 * (1 - t) + 5;
    for (const s of [-1, 1]) o += leaf([x, y], polar(x, y, len, a + s * 62), 2.6 + len * 0.07, c, 0.4);
  }
  return o;
});
def('na_ivy', 'MURGRÖNA', 'vaxter', 1, (c) => {
  const P = [[10, 84], [30, 56], [62, 80], [84, 12]];
  let o = rib(cS(...P, 30), 4, 2.5, c);
  for (const [t, s, sc] of [[0.12, -1, 0.72], [0.34, 1, 0.95], [0.55, 1, 1], [0.76, -1, 0.9], [0.95, -1, 0.72]]) {
    const [x, y] = cPt(...P, t), [x2, y2] = cPt(...P, Math.min(1, t + 0.01)), [x0, y0] = cPt(...P, Math.max(0, t - 0.01));
    const ta = Math.atan2(y2 - y0, x2 - x0) * 180 / Math.PI, cand = [1, -1].map((k) => { const da = ta + k * 90, [px, py] = polar(x, y, 6, da), [lx, ly] = polar(px, py, 12 * sc, da); return { da, px, py, lx, ly, d: Math.hypot(lx - 50, ly - 50) }; });
    const ok = (q) => q.lx > 15 && q.lx < 85 && q.ly > 15 && q.ly < 85, pref = s > 0 ? cand[0] : cand[1], alt = s > 0 ? cand[1] : cand[0];
    const { da, px, py, lx, ly } = ok(pref) || !ok(alt) ? pref : alt;
    o += poly(bar(x, y, px, py, 2.2), c) + ivyLeaf(c, lx, ly, da, sc);
  }
  return g('translate(8 2) scale(0.88)', o);
});
def('na_grapes', 'VINDRUVOR', 'vaxter', 1, (c) => {
  let o = '';
  [[4, 38], [3, 50], [2, 62], [1, 74]].forEach(([n, y]) => { for (let i = 0; i < n; i++) o += circ(44 + (i - (n - 1) / 2) * 13.5, y, 6.6, c); });
  const tendril = []; for (let i = 0; i <= 18; i++) { const a = (200 - i * 24) * Math.PI / 180, r = 9 - i * 0.32; tendril.push([22 + r * Math.cos(a), 18 + r * Math.sin(a)]); }
  return o + rib(qS([44, 32], [44, 20], [54, 12]), 4.5, 3.5, c) + ivyLeaf(c, 72, 27, -20, 1.15) + rib([[44, 20], [30, 18], ...tendril], 2.6, 1.6, c);
});
def('na_apple', 'ÄPPLE', 'vaxter', 0, (c) => path('M50 30C38 20 12 24 12 54C12 78 30 96 43 94C47 93 53 93 57 94C70 96 88 78 88 54C88 24 62 20 50 30Z' + ellRD(28, 50, 3.6, 9, 20), c, true)
  + rib(qS([50, 30], [49, 18], [55, 8]), 4.5, 3.5, c) + leaf([54, 20], [80, 10], 6, c));
def('na_pear', 'PÄRON', 'vaxter', 0, (c) => path('M50 20C40 20 38 32 38 42C38 52 22 58 22 74C22 88 36 95 50 95C64 95 78 88 78 74C78 58 62 52 62 42C62 32 60 20 50 20Z' + ellRD(34, 74, 3.4, 8, 15), c, true)
  + rib(qS([50, 21], [50, 12], [56, 5]), 4.5, 3.5, c) + leaf([54, 14], [78, 8], 5.5, c));
def('na_cherry', 'KÖRSBÄR', 'vaxter', 0, (c) => path(circD(28, 72, 18) + ellRD(21, 66, 3, 6, 30), c, true) + path(circD(70, 70, 18) + ellRD(63, 64, 3, 6, 30), c, true)
  + rib(qS([30, 55], [34, 28], [58, 10]), 3.5, 3, c) + rib(qS([68, 53], [62, 30], [58, 10]), 3.5, 3, c) + leaf([58, 12], [88, 22], 7, c));
def('na_lemon', 'CITRON', 'vaxter', 0, (c) => g('rotate(-20 50 58)', path('M5 58L13 54C18 28 82 28 87 54L95 58L87 62C82 88 18 88 13 62Z' + ellRD(34, 46, 11, 3.2, -8), c, true))
  + rib(qS([62, 40], [64, 30], [70, 26]), 3.5, 3, c) + leaf([68, 28], [92, 12], 6, c));
def('na_orangeslice', 'APELSINSKIVA', 'vaxter', 1, (c) => {
  let seg = '';
  for (let i = 0; i < 10; i++) { const a = i * 36; seg += polyD([polar(50, 50, 6, a + 18), ...Array.from({ length: 7 }, (_, k) => polar(50, 50, 37, a + 5 + (k * 26) / 6))]); }
  return path(ringD(50, 50, 47, 41), c, true) + path(seg, c);
});
def('na_pineapple', 'ANANAS', 'vaxter', 1, (c) => {
  let holes = '', crown = '';
  for (let r = 0; r < 7; r++) for (let x = 30; x <= 70; x += 10) { const y = 44 + r * 8, xx = x + (r % 2 ? 5 : 0); if (((xx - 50) / 18) ** 2 + ((y - 66) / 26) ** 2 < 0.78) holes += dia(xx, y, 3); }
  for (const [a, l] of [[-90, 34], [-112, 30], [-68, 30], [-135, 24], [-45, 24], [-155, 16], [-25, 16]]) crown += leaf([50, 40], polar(50, 40, l, a), 4.2, c, 0.35);
  return crown + path(ellD(50, 66, 22, 29) + holes, c, true);
});
def('na_banana', 'BANANER', 'vaxter', 1, (c) => {
  const ban = (dx, dy) => path(`M${12 + dx} ${50 + dy}Q${50 + dx} ${94 + dy} ${88 + dx} ${38 + dy}Q${91 + dx} ${35 + dy} ${90 + dx} ${32 + dy}Q${50 + dx} ${70 + dy} ${12 + dx} ${43 + dy}Z`, c);
  return g('translate(2 4)', ban(-4, -18) + ban(0, 0) + ban(4, 18) + rib([[7, 22], [6, 40], [12, 60]], 7, 6, c) + rect(3, 16, 8, 8, c));
});
def('na_coconut', 'KOKOSNÖT', 'vaxter', 1, (c) => {
  const half = (r) => `M${60 - r} 58A${r} ${r} 0 0 0 ${60 + r} 58Z`;
  const seg = Array.from({ length: 41 }, (_, i) => polar(36, 36, 28, 90 + i * 9)).filter(([, y]) => y <= 53.5);
  const fib = [[14, 34, 112], [16, 46, 130], [56, 30, 70], [58, 42, 52], [24, 50, 150], [48, 48, 30]].map(([x, y, a]) => polyD(bar(...polar(x, y, 3.5, a), ...polar(x, y, 3.5, a + 180), 1.6))).join('');
  return path(polyD(seg) + circD(30, 22, 3) + circD(40, 21, 3) + circD(35, 29, 3) + fib, c, true) + path(half(36) + half(32.5) + half(30.5) + half(20), c, true);
});
def('na_pomegranate', 'GRANATÄPPLE', 'vaxter', 1, (c) => path(circD(50, 60, 35) + ellRD(32, 52, 4, 10, 25), c, true)
  + poly([[38, 29], [33, 8], [43, 17], [50, 4], [57, 17], [67, 8], [62, 29]], c));
def('na_datepalm', 'DADELPALM', 'vaxter', 1, (c) => {
  let o = palmEl(c, [50, 96], [46, 62], [50, 32], 1.35, false);
  for (const sx of [-1, 1]) {
    const cx = 50 + sx * 15;
    o += poly(bar(50, 34, cx, 42, 2.2), c);
    [[3, 44], [3, 51], [2, 58], [1, 65]].forEach(([n, y]) => { for (let i = 0; i < n; i++) o += ell(cx + (i - (n - 1) / 2) * 6, y, 2.8, 3.8, 0, c); });
  }
  return o;
});
def('na_corn', 'MAJS', 'vaxter', 1, (c) => {
  let holes = '';
  for (let y = 14; y <= 56; y += 7) for (let x = 40; x <= 60; x += 7) if (((x - 50) / 14) ** 2 + ((y - 44) / 36) ** 2 < 0.6) holes += rectD(x - 2.4, y - 2, 4.8, 4);
  return path(ellD(50, 44, 15, 38) + holes, c, true) + leaf([50, 96], [18, 28], 9, c, 0.42) + leaf([50, 96], [82, 28], 9, c, 0.42);
});
def('na_rice', 'RISPLANTA', 'vaxter', 1, (c) => {
  const p0 = [36, 96], p1 = [34, 4], p2 = [86, 40];
  let o = rib(qS(p0, p1, p2), 3.5, 2, c) + leaf([36, 96], [8, 44], 4.5, c) + leaf([37, 96], [72, 66], 4.5, c);
  for (let t = 0.5; t <= 1.001; t += 0.055) {
    const [x, y] = qPt(p0, p1, p2, t), a = qAng(p0, p1, p2, t);
    for (const s of [-1, 1]) { const [gx, gy] = polar(x, y, 4, a + s * 60); o += ell(gx, gy, 4.2, 2.4, a + s * 30, c); }
  }
  return o;
});
def('na_coffee', 'KAFFEBÖNOR', 'vaxter', 0, (c) => {
  const bean = (x, y, rot) => {
    const ca = Math.cos(rot * Math.PI / 180), sa = Math.sin(rot * Math.PI / 180);
    const s = Array.from({ length: 13 }, (_, i) => { const t = i / 12, lx = 3.5 * Math.sin(t * Math.PI * 2), ly = -18 + t * 36; return [x + lx * ca - ly * sa, y + lx * sa + ly * ca]; });
    return path(ellRD(x, y, 14, 22, rot) + ribD(s, 3.2), c, true);
  };
  return bean(28, 50, 15) + bean(72, 50, 15);
});
def('na_tea', 'TEBLAD', 'vaxter', 1, (c) => rib(qS([50, 96], [50, 72], [50, 48]), 4, 3, c) + path(vleafD([48, 72], [8, 40], 12), c, true) + path(vleafD([52, 62], [92, 30], 12), c, true)
  + leaf([50, 50], [54, 6], 6.5, c, 0.4));
def('na_cotton', 'BOMULL', 'vaxter', 1, (c) => path(radD(lobes([0, 1, 2, 3, 4].map((i) => polar(0, 0, 15, i * 72 - 90)), 17), 180, 50, 42) + slitsD([-54, 18, 90, 162, 234], 4, 20, 3, 50, 42), c, true)
  + leaf([50, 72], [22, 82], 6, c) + leaf([50, 72], [78, 82], 6, c) + rib([[50, 72], [50, 96]], 4.5, 3.5, c));
def('na_acorn', 'EKOLLON', 'vaxter', 1, (c) => {
  let h = '';
  for (let r = 0; r < 3; r++) for (let x = 26; x <= 74; x += 8) { const y = 30 + r * 6, xx = x + (r % 2 ? 4 : 0); if (Math.abs(xx - 50) < 26 - (42 - y) * 0.6) h += dia(xx, y, 2); }
  return path('M18 46Q20 20 50 18Q80 20 82 46Q50 54 18 46Z' + h, c, true) + path('M26 52Q50 58 74 52Q74 82 50 96Q26 82 26 52Z', c) + rib(qS([50, 20], [50, 12], [56, 5]), 5, 4, c);
});
def('na_pinecone', 'KOTTE', 'vaxter', 1, (c) => {
  const P = Array.from({ length: 60 }, (_, i) => { const t = (i / 60) * 2 * Math.PI; return [50 + 28 * Math.sin(t) * (0.78 + 0.22 * Math.cos(t)), 56 - 40 * Math.cos(t)]; });
  let h = '';
  for (let r = 0; r < 9; r++) for (let x = 22; x <= 78; x += 11) {
    const y = 22 + r * 8, xx = x + (r % 2 ? 5.5 : 0), ch = [[xx - 5, y], [xx, y + 4], [xx + 5, y], [xx + 5, y + 2.6], [xx, y + 6.6], [xx - 5, y + 2.6]];
    if (ch.every(([px, py]) => inPoly([50 + (px - 50) * 1.15, 56 + (py - 56) * 1.08], P))) h += polyD(ch);
  }
  return path(polyD(P) + h, c, true) + rect(46.5, 6, 7, 12, c);
});
def('na_oakleaf', 'EKLÖV', 'vaxter', 1, (c) => {
  const L = [], Rr = [], N = 80;
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = 84 - t * 78, env = 26 * Math.sin(Math.PI * Math.min(1, t * 1.04)) ** 0.7, lob = (p) => 0.5 + 0.5 * Math.abs(Math.sin((t + p) * Math.PI * 4.5)) ** 0.5;
    L.push([50 - env * lob(0), y]); Rr.push([50 + env * lob(0.11), y]);
  }
  return path(polyD([...L, ...Rr.reverse()]) + ribD([[50, 80], [50, 16]], 2.6, 1.2), c, true) + rib([[50, 82], [48, 96]], 4, 3.5, c);
});
def('na_birchleaf', 'BJÖRKLÖV', 'vaxter', 1, (c) => {
  const env = (t) => 30 * Math.sin(Math.PI * Math.min(1, t)) ** 0.75 * (1 - 0.45 * t), L = [], Rr = [], N = 96;
  for (let i = 0; i <= N; i++) { const t = i / N, y = 82 - t * 78, w = env(t) * (1 - 0.12 * ((t * 13) % 1)); L.push([50 - w, y]); Rr.push([50 + w, y]); }
  let v = ribD([[50, 78], [50, 12]], 2.6, 1.2);
  for (let k = 0; k < 5; k++) { const t = 0.14 + k * 0.15, y = 82 - t * 78; for (const s of [-1, 1]) v += ribD([[50 + s * 2, y], [50 + s * env(t + 0.08) * 0.72, y - 9]], 1.8, 1); }
  return path(polyD([...L, ...Rr.reverse()]) + v, c, true) + rib([[50, 80], [52, 96]], 4, 3.5, c);
});
def('na_ginkgo', 'GINKGOBLAD', 'vaxter', 1, (c) => {
  const A = [50, 78], pts = [A];
  for (let i = 0; i <= 30; i++) { const a = -150 + i * 4, r = 50 + 1.6 * Math.sin(i * 1.7) - (i === 15 ? 18 : Math.abs(i - 15) === 1 ? 5 : 0); pts.push(polar(...A, r, a)); }
  return path(polyD(pts) + slitsD([-136, -122, -108, -72, -58, -44], 12, 40, 1.2, ...A), c, true) + rib(qS([50, 78], [49, 88], [45, 97]), 4, 3, c);
});
def('na_carrot', 'MOROT', 'vaxter', 1, (c) => path('M33 34Q50 26 67 34L54 94Q50 99 46 94Z' + rectD(37, 44, 9, 2.6) + rectD(52, 54, 9, 2.6) + rectD(41, 66, 8, 2.6) + rectD(50, 76, 6, 2.6), c, true)
  + leaf([50, 32], [28, 4], 6, c) + leaf([50, 32], [50, 2], 6, c) + leaf([50, 32], [72, 4], 6, c));
def('na_strawberry', 'JORDGUBBE', 'vaxter', 1, (c) => {
  const P = [...cS([50, 94], [30, 84], [14, 62], [17, 44], 12), ...cS([17, 44], [19, 31], [35, 30], [50, 34], 12), ...cS([50, 34], [65, 30], [81, 31], [83, 44], 12), ...cS([83, 44], [86, 62], [70, 84], [50, 94], 12)];
  let h = '';
  for (let r = 0; r < 5; r++) for (let x = 22; x <= 78; x += 11) { const y = 46 + r * 9, xx = x + (r % 2 ? 5.5 : 0); if (inPoly([50 + (xx - 50) * 1.25, 60 + (y - 60) * 1.25], P)) h += ellRD(xx, y, 1.7, 2.8, 0); }
  return path(polyD(P) + h, c, true) + leaf([50, 36], [22, 28], 5.5, c) + leaf([50, 36], [34, 16], 5, c) + leaf([50, 36], [66, 16], 5, c) + leaf([50, 36], [78, 28], 5.5, c)
    + rib(qS([50, 34], [50, 14], [56, 4]), 4, 3, c);
});
def('na_watermelon', 'VATTENMELON', 'vaxter', 1, (c) => {
  const h = [[32, 40, 30], [44, 46, 15], [56, 46, -15], [68, 40, -30], [38, 56, 25], [50, 59, 0], [62, 56, -25]].map(([x, y, r]) => ellRD(x, y, 2, 3.6, r)).join('');
  return path('M4 30A46 46 0 0 0 96 30L90 30A40 40 0 0 1 10 30Z', c) + path('M14 30A36 36 0 0 0 86 30Z' + h, c, true);
});

// ===== HIMLAKROPPAR
// månens fas: ph 0 ny · 0.25 halv (ljus till höger) · 0.5 full · 0.75 halv (ljus till vänster)
const moonPhaseD = (cx, cy, r, ph) => {
  const k = Math.cos(ph * 2 * Math.PI), side = ph < 0.5 ? 1 : -1, A = [], B = [];
  for (let i = 0; i <= 24; i++) { const y = -r + (2 * r * i) / 24, w = Math.sqrt(Math.max(0, r * r - y * y)); A.push([cx + side * w, cy + y]); B.push([cx + side * k * w, cy + y]); }
  return polyD([...A, ...B.reverse()]);
};
// cirkel 1 där cirkel 2 (åt höger, mest utanför) har tagit ett bett
const biteD = (cx1, r1, cx2, r2, cy) => {
  const d = cx2 - cx1, a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a)), px = R1(cx1 + a);
  return `M${px} ${R1(cy - h)}A${r1} ${r1} 0 1 0 ${px} ${R1(cy + h)}A${r2} ${r2} 0 0 1 ${px} ${R1(cy - h)}Z`;
};
const sparkleD = (x, y, r) => { const k = r * 0.1; return `M${R1(x)} ${R1(y - r)}Q${R1(x + k)} ${R1(y - k)} ${R1(x + r)} ${R1(y)}Q${R1(x + k)} ${R1(y + k)} ${R1(x)} ${R1(y + r)}Q${R1(x - k)} ${R1(y + k)} ${R1(x - r)} ${R1(y)}Q${R1(x - k)} ${R1(y - k)} ${R1(x)} ${R1(y - r)}Z`; };
const star5 = (x, y, r, c) => polyS(starPts(5, r, r * 0.42, x, y), c);
const constel = (c, pts, lines, rs, w = 2.6) => lines.map(([a, b]) => poly(bar(...pts[a], ...pts[b], w), c)).join('') + pts.map(([x, y], i) => star5(x, y, rs[i], c)).join('');

def('na_fullmoon', 'FULLMÅNE', 'himmel', 0, (c) => path(circD(50, 50, 46) + circD(34, 36, 9) + circD(62, 26, 6) + circD(64, 60, 11) + circD(36, 68, 6) + circD(50, 48, 4) + circD(80, 42, 4), c, true));
def('na_halfmoon', 'HALV MÅNE', 'himmel', 0, (c) => path(moonPhaseD(51, 50, 46, 0.25) + circD(66, 32, 6) + circD(74, 60, 8) + circD(60, 80, 4.5), c, true)
  + path('M48 4A46 46 0 0 0 48 96L48 91.5A41.5 41.5 0 0 1 48 8.5Z', c));
def('na_moonphases', 'MÅNFASER', 'himmel', 1, (c) => {
  let o = polyS(starPts(4, 12, 3.5), c);
  for (let i = 0; i < 8; i++) {
    const [x, y] = polar(50, 50, 37, -90 + i * 45), ph = (i / 8 + 0.5) % 1;
    o += ph === 0 ? path(ringD(x, y, 10, 7.5), c, true) : ph === 0.5 ? circ(x, y, 10, c) : path(moonPhaseD(x, y, 10, ph), c);
  }
  return o;
});
def('na_suncloud', 'SOL BAKOM MOLN', 'himmel', 0, (c) => {
  const S = [66, 39], A = [40, 63], d = Math.hypot(A[0] - S[0], A[1] - S[1]), ang = Math.atan2(A[1] - S[1], A[0] - S[0]) * 180 / Math.PI;
  let o = g(`rotate(${R1(ang)} ${S[0]} ${S[1]})`, path(biteD(S[0], 18, S[0] + d, 24, S[1]), c));
  for (const a of [-180, -150, -120, -90, -60, -30, 0, 30, 60]) o += poly([polar(...S, 22, a - 6), polar(...S, 31, a), polar(...S, 22, a + 6)], c);
  return o + circ(40, 63, 20, c) + circ(22, 77, 14, c) + circ(62, 75, 14, c) + circ(78, 81, 10, c) + rect(22, 77, 56, 14, c);
});
def('na_pleiades', 'SJUSTJÄRNAN', 'himmel', 0, (c) => [[30, 26, 13], [56, 16, 10], [76, 34, 11], [46, 48, 9], [66, 60, 12], [26, 68, 9], [80, 80, 8]].map(([x, y, r]) => star5(x, y, r, c)).join(''));
def('na_bigdipper', 'KARLAVAGNEN', 'himmel', 1, (c) => constel(c, [[10, 26], [25, 31], [38, 39], [50, 48], [54, 72], [84, 76], [89, 51]],
  [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], [8, 7, 7, 6.5, 7, 8, 8.5]));
def('na_orion', 'ORION', 'himmel', 1, (c) => constel(c, [[26, 16], [72, 22], [40, 50], [50, 47], [60, 44], [32, 84], [74, 82]],
  [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]], [10, 8, 6, 6, 6, 8, 10]));
def('na_cassiopeia', 'KASSIOPEJA', 'himmel', 1, (c) => constel(c, [[10, 36], [29, 66], [49, 40], [70, 70], [90, 30]], [[0, 1], [1, 2], [2, 3], [3, 4]], [7.5, 8.5, 9.5, 8.5, 7.5], 3));
def('na_ringplanet', 'RINGPLANET', 'himmel', 1, (c) => {
  const R = 24, gap = 3.5, rxo = 46, ryo = 13, rxi = 36, ryi = 8, cx = 50, cy = 50;
  const eo = (x) => ryo * Math.sqrt(Math.max(0, 1 - ((x - cx) / rxo) ** 2)), ei = (x) => ryi * Math.sqrt(Math.max(0, 1 - ((x - cx) / rxi) ** 2));
  const xs = (a, b, n = 30) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const front = polyD([...xs(cx - rxo, cx + rxo, 48).map((x) => [x, cy + eo(x)]), ...xs(cx + rxi, cx - rxi, 40).map((x) => [x, cy + ei(x)])]);
  const cut = R + gap;
  const backL = polyD([...xs(cx - rxo, cx - cut, 16).map((x) => [x, cy - eo(x)]), ...xs(cx - cut, cx - rxi, 8).map((x) => [x, cy - ei(x)])]);
  const backR = polyD([...xs(cx + cut, cx + rxo, 16).map((x) => [x, cy - eo(x)]), ...xs(cx + rxi, cx + cut, 8).map((x) => [x, cy - ei(x)])]);
  const circY = (x) => Math.sqrt(Math.max(0, R * R - (x - cx) ** 2));
  const top = polyD([...xs(cx - R, cx + R, 40).map((x) => [x, cy - circY(x)]), ...xs(cx + R, cx - R, 40).map((x) => [x, Math.max(cy - circY(x), Math.min(cy + circY(x), cy + ei(x) - gap))])]);
  const bx = Array.from({ length: 41 }, (_, i) => cx - 20 + i).filter((x) => cy + circY(x) > cy + eo(x) + gap + 0.3);
  const bottom = bx.length > 2 ? polyD([...bx.map((x) => [x, cy + eo(x) + gap]), ...bx.slice().reverse().map((x) => [x, cy + circY(x)])]) : '';
  return g('rotate(-18 50 50)', path(front, c) + path(backL, c) + path(backR, c) + path(top + rectD(cx - 19, cy - 12, 38, 3), c, true) + (bottom ? path(bottom, c) : ''));
});
def('na_galaxy', 'GALAX', 'himmel', 1, (c) => {
  const arm = (k) => Array.from({ length: 40 }, (_, i) => { const th = (i / 39) * 1.7 * Math.PI, r = 7 + (22 * th) / Math.PI; return [50 + r * Math.cos(th + k * Math.PI), 50 + r * Math.sin(th + k * Math.PI) * 0.62]; });
  return g('rotate(-25 50 50)', path(ribF(arm(0), (t) => 12 * (1 - t) + 2), c) + path(ribF(arm(1), (t) => 12 * (1 - t) + 2), c) + ell(50, 50, 13, 9, 0, c))
    + [[12, 14, 6], [88, 86, 6], [86, 16, 4.5], [14, 84, 4.5]].map(([x, y, r]) => polyS(starPts(4, r, r * 0.3, x, y), c)).join('');
});
def('na_shootingstar', 'STJÄRNFALL', 'himmel', 0, (c) => {
  const d = [-Math.SQRT1_2, Math.SQRT1_2], n = [Math.SQRT1_2, Math.SQRT1_2];
  let o = star5(70, 30, 24, c);
  for (const [k, len] of [[-1, 54], [0, 70], [1, 52]]) { const s = [56 + n[0] * 9 * k, 44 + n[1] * 9 * k]; o += poly([[s[0] + n[0] * 3, s[1] + n[1] * 3], [s[0] - n[0] * 3, s[1] - n[1] * 3], [s[0] + d[0] * len, s[1] + d[1] * len]], c); }
  return o;
});
def('na_aurora', 'NORRSKEN', 'himmel', 1, (c) => {
  let o = '';
  const top = (x) => 22 + 11 * Math.sin(x / 15) + 4 * Math.sin(x / 6);
  for (let x = 7; x <= 93; x += 4.3) { const t0 = top(x), len = 26 + 12 * Math.sin(x / 10 + 1); o += poly([[x - 1.7, t0], [x + 1.7, t0], [x + 0.5, t0 + len], [x - 0.5, t0 + len]], c); }
  o += path(ribD(Array.from({ length: 41 }, (_, i) => { const x = 5 + i * 2.25; return [x, top(x)]; }), 4.5), c);
  return o + path([[10, 74], [22, 66], [34, 76], [48, 64], [60, 74], [74, 68], [88, 76]].map(([x, y]) => pineD(x, y, 92, 8)).join(''), c) + rect(4, 92, 92, 4, c)
    + [[14, 8, 2], [50, 6, 2.4], [84, 10, 2]].map(([x, y, r]) => circ(x, y, r, c)).join('');
});
def('na_sunmoon', 'SOL OCH MÅNE', 'himmel', 0, (c) => circ(33, 33, 15, c) + [-180, -135, -90, -45, 0, 90, 135].map((a) => poly([polar(33, 33, 19, a - 9), polar(33, 33, 29, a), polar(33, 33, 19, a + 9)], c)).join('')
  + g('rotate(45 66 66)', path(crescentD(66, 26, 80, 22, 66), c)));
def('na_moonsea', 'MÅNE ÖVER HAVET', 'himmel', 0, (c) => circ(50, 30, 22, c) + rect(4, 57, 92, 3.5, c)
  + [[34, 65], [26, 72], [20, 79], [14, 86], [8, 93]].map(([w, y]) => rect(50 - w / 2, y, w, 3.5, c)).join('')
  + path(waveD(6, 30, 72, 1.4, 8, 3) + waveD(70, 94, 72, 1.4, 8, 3) + waveD(12, 32, 84, 1.4, 8, 3) + waveD(68, 88, 84, 1.4, 8, 3), c));
def('na_sun32', 'SOLSKIVA', 'himmel', 0, (c) => circ(50, 50, 20, c) + Array.from({ length: 32 }, (_, i) => { const a = i * 11.25; return poly([polar(50, 50, 24, a - 2.8), polar(50, 50, i % 2 ? 40 : 48, a), polar(50, 50, 24, a + 2.8)], c); }).join(''));
def('na_sundrops', 'RUND SOL', 'himmel', 0, (c) => circ(50, 50, 21, c) + Array.from({ length: 10 }, (_, i) => { const a = i * 36 - 90; return poly([polar(50, 50, 26, a), polar(50, 50, 39.6, a - 8.5), polar(50, 50, 39.6, a + 8.5)], c) + circ(...polar(50, 50, 39.6, a), 5.9, c); }).join(''));
def('na_starsky', 'STJÄRNHIMMEL', 'himmel', 0, (c) => [[26, 26, 17], [70, 18, 9], [76, 60, 15], [34, 72, 10], [54, 40, 6], [12, 54, 5], [56, 88, 6], [90, 88, 5], [90, 36, 4]].map(([x, y, r]) => path(sparkleD(x, y, r), c)).join('')
  + [[46, 12, 2], [12, 86, 2.2], [64, 76, 2], [90, 8, 1.8]].map(([x, y, r]) => circ(x, y, r, c)).join(''));
def('na_sparkle', 'STJÄRNGLANS', 'himmel', 0, (c) => path(sparkleD(44, 56, 40), c) + path(sparkleD(80, 20, 14), c) + path(sparkleD(84, 84, 7), c));

// ===== HAV & SJÖFART
const sailD = (x, y, w, h) => `M${R1(x - w / 2)} ${R1(y)}Q${R1(x)} ${R1(y + 3)} ${R1(x + w / 2)} ${R1(y)}L${R1(x + w / 2 + 2)} ${R1(y + h)}Q${R1(x)} ${R1(y + h + 5)} ${R1(x - w / 2 - 2)} ${R1(y + h)}Z`;
const pennant = (x, y, c, len = 9) => poly([[x, y], [x + len, y + 3], [x, y + 6]], c);
const seaD = (y = 90) => waveD(4, 96, y, 1.6, 14, 4);

def('na_sailship', 'SEGELFARTYG', 'hav', 2, (c) => {
  let o = path('M6 66H94L86 84Q50 88 14 84Z', c) + path(seaD(), c);
  for (const [x, top, n, w] of [[26, 18, 2, 16], [50, 8, 3, 18], [74, 18, 2, 16]]) {
    o += rect(x - 1.5, top, 3, 66 - top, c) + pennant(x + 1.5, top, c);
    for (let k = 0; k < n; k++) o += path(sailD(x, top + 9 + k * 15, w, 11), c);
  }
  return o;
});
def('na_galleon', 'GALEON', 'hav', 2, (c) => {
  let o = path('M4 42H24V54H82L96 48L88 78Q50 86 12 80Z' + [28, 39, 50, 61, 72].map((x) => rectD(x, 60, 5, 4.5)).join('') + rectD(9, 47, 4, 4) + rectD(16, 47, 4, 4), c, true) + path(seaD(), c);
  o += rect(14, 12, 3, 30, c) + pennant(17, 12, c) + path('M18 16L36 38H18Z', c);
  for (const [x, top, n, w] of [[52, 6, 3, 22], [78, 16, 2, 16]]) {
    o += rect(x - 1.5, top, 3, 54 - top, c) + pennant(x + 1.5, top, c);
    for (let k = 0; k < n; k++) o += path(sailD(x, top + 9 + k * 13.5, w, 9.5), c);
  }
  return o + poly(bar(88, 52, 98, 40, 3), c);
});
def('na_longship', 'LÅNGSKEPP', 'hav', 2, (c) => path('M4 30Q4 46 12 54Q20 68 34 70H66Q80 68 88 54Q96 46 96 30Q90 34 88 46Q84 60 66 60H34Q16 60 12 46Q10 34 4 30Z', c)
  + path(ringD(7, 27, 5, 2.2) + ringD(93, 27, 5, 2.2), c, true) + [25, 35, 45, 55, 65, 75].map((x) => circ(x, 60, 4.6, c)).join('')
  + rect(48.5, 6, 3, 56, c) + rect(20, 10, 60, 3, c) + path('M22 13H78L82 50Q50 55 18 50Z' + [26, 37, 57, 68].map((x) => rectD(x, 16, 5, 32)).join(''), c, true)
  + path(waveD(4, 96, 80, 1.6, 14, 4), c));
def('na_sailboat', 'SEGELBÅT', 'hav', 0, (c) => path('M12 72H90L80 86H24Z', c) + rect(49, 6, 3, 66, c) + path('M47 8Q40 40 14 67H47Z', c) + path('M54 14Q66 44 86 67H54Z', c)
  + pennant(52, 6, c, 8) + path(seaD(91), c));
def('na_steamship', 'ÅNGFARTYG', 'hav', 1, (c) => {
  const fun = (x) => path(polyD([[x, 20], [x + 12, 20], [x + 14, 44], [x + 2, 44]]) + polyD([[x + 0.5, 25], [x + 12.4, 25], [x + 12.7, 29], [x + 0.8, 29]]), c, true);
  return path('M4 58H96L88 82H14Z' + [26, 40, 54, 68].map((x) => circD(x, 67, 3)).join(''), c, true)
    + path(rectD(20, 44, 58, 12) + [25, 37, 49, 61].map((x) => rectD(x, 47, 6, 5)).join(''), c, true) + rect(62, 34, 16, 10, c)
    + fun(28) + fun(46) + circ(22, 14, 6, c) + circ(12, 8, 4.5, c) + circ(40, 12, 5, c) + circ(31, 6, 3.5, c) + path(seaD(), c);
});
def('na_lighthouse', 'FYR', 'hav', 1, (c) => {
  const xl = (y) => 38 - ((y - 32) * 6) / 54, xr = (y) => 62 + ((y - 32) * 6) / 54, band = (a, b) => polyD([[xl(a), a], [xr(a), a], [xr(b), b], [xl(b), b]]);
  return path(polyD([[38, 32], [62, 32], [68, 86], [32, 86]]) + band(46, 54) + band(64, 72), c, true) + rect(30, 28, 40, 4, c)
    + path(rectD(40, 14, 20, 14) + rectD(44, 17, 12, 8), c, true) + poly([[36, 14], [50, 3], [64, 14]], c)
    + poly([[36, 19], [4, 8], [4, 30]], c) + poly([[64, 19], [96, 8], [96, 30]], c) + path('M18 96Q22 84 34 85H66Q78 84 82 96Z', c);
});
def('na_shipwheel', 'SKEPPSRATT', 'hav', 1, (c) => path(ringD(50, 50, 32, 25.5), c, true) + path(circD(50, 50, 10) + circD(50, 50, 4), c, true)
  + Array.from({ length: 8 }, (_, i) => { const a = i * 45; return poly(bar(...polar(50, 50, 9, a), ...polar(50, 50, 38, a), 4.5), c) + ell(...polar(50, 50, 42, a), 5.5, 3.8, a, c); }).join(''));
def('na_windrose', 'VINDROS', 'hav', 1, (c) => {
  const pt3 = (a, len, w) => {
    const C = [50, 50], T = polar(50, 50, len, a), L = polar(50, 50, w, a - 45), Rr = polar(50, 50, w, a + 45);
    const cen = [(C[0] + T[0] + Rr[0]) / 3, (C[1] + T[1] + Rr[1]) / 3], sh = (p) => [cen[0] + (p[0] - cen[0]) * 0.55, cen[1] + (p[1] - cen[1]) * 0.55];
    return path(polyD([C, L, T]), c) + path(polyD([C, T, Rr]) + polyD([sh(C), sh(T), sh(Rr)]), c, true);
  };
  return [45, 135, 225, 315].map((a) => pt3(a, 32, 9)).join('') + path(ringD(50, 50, 24, 20.5), c, true) + [-90, 0, 90, 180].map((a) => pt3(a, 48, 12)).join('');
});
def('na_sextant', 'SEXTANT', 'hav', 2, (c) => {
  const P = [50, 10], arcP = (r) => Array.from({ length: 25 }, (_, i) => polar(...P, r, 60 + i * 2.5));
  const ticks = Array.from({ length: 13 }, (_, i) => { const a = 63 + i * 4.5; return polyD([polar(...P, 71, a - 0.6), polar(...P, 75, a - 0.6), polar(...P, 75, a + 0.6), polar(...P, 71, a + 0.6)]); }).join('');
  return path(polyD([...arcP(78), ...arcP(69).reverse()]) + ticks, c, true) + poly(bar(...P, ...polar(...P, 72, 60), 5), c) + poly(bar(...P, ...polar(...P, 72, 120), 5), c)
    + poly(bar(...polar(...P, 42, 60), ...polar(...P, 42, 120), 4), c) + poly(bar(...P, ...polar(...P, 84, 80), 4), c) + rect(...polar(...P, 84, 80).map((v, i) => v - (i ? 3 : 4)), 8, 6, c)
    + rect(26, 28, 42, 7, c) + rect(20, 26.5, 7, 10, c) + rect(43, 4, 14, 10, c);
});
def('na_ropeknot', 'REPKNUT', 'hav', 1, (c) => {
  const f = (t) => [50 + 26 * Math.sin(2 * t), 50 - 40 * Math.cos(t)], d0 = 0.17, N = 90, pts = [], slits = [];
  for (let i = 0; i <= N; i++) pts.push(f(1.5 * Math.PI + d0 + ((2 * Math.PI - 2 * d0) * i) / N));
  for (let i = 4; i < N - 3; i += 4) {
    const [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 55;
    slits.push(polyD(bar(...polar(x, y, 4, a), ...polar(x, y, 4, a + 180), 1.4)));
  }
  return path(ribD(pts, 11) + slits.join(''), c, true);
});
def('na_buoy', 'BOJ', 'hav', 1, (c) => {
  const xl = (y) => 36 - ((y - 42) * 6) / 36, xr = (y) => 64 + ((y - 42) * 6) / 36;
  return path(polyD([[36, 42], [64, 42], [70, 78], [30, 78]]) + polyD([[xl(54), 54], [xr(54), 54], [xr(62), 62], [xl(62), 62]]), c, true)
    + path(rectD(43, 22, 14, 20) + rectD(46.5, 25, 7, 14), c, true) + circ(50, 15, 6, c)
    + poly(bar(38, 12, 30, 8, 2.6), c) + poly(bar(62, 12, 70, 8, 2.6), c) + poly(bar(36, 18, 28, 19, 2.6), c) + poly(bar(64, 18, 72, 19, 2.6), c)
    + path(waveD(4, 96, 76, 2.2, 16, 5) + waveD(14, 86, 88, 2, 16, 4), c);
});
def('na_pier', 'BRYGGA', 'hav', 1, (c) => rect(4, 50, 84, 6, c) + [10, 30, 50, 70].map((x) => rect(x, 56, 5, 34, c)).join('')
  + path(waveD(4, 96, 70, 1.8, 14, 4.5) + waveD(4, 96, 84, 1.8, 14, 4.5, Math.PI), c)
  + rect(75, 40, 8, 10, c) + rect(73, 37, 12, 4, c) + rect(17, 16, 3, 34, c) + path('M12 16H25L23 7H14Z', c) + circ(18.5, 5, 2.5, c));
def('na_whale', 'VAL', 'hav', 2, (c) => path('M6 58C6 38 26 30 46 32C62 34 72 40 80 36L85 39C82 50 76 64 60 70C42 76 10 76 6 58Z' + circD(22, 52, 2.8) + ribD(qS([10, 62], [22, 67], [34, 63]), 2.2), c, true)
  + rib([[81, 39], [86, 27]], 7, 5, c) + leaf([86, 29], [71, 17], 5.5, c, 0.5) + leaf([86, 29], [95, 13], 5.5, c, 0.5)
  + rib([[30, 31], [30, 16]], 3.4, 2.6, c) + leaf([30, 18], [18, 5], 4, c) + leaf([30, 18], [42, 5], 4, c) + path(waveD(14, 86, 86, 1.6, 14, 4), c));
def('na_dolphin', 'DELFIN', 'hav', 2, (c) => {
  const P = [[16, 86], [18, 42], [52, 20], [92, 42]], N = 40, pts = cS(...P, N);
  const wf = (t) => (t < 0.84 ? 3 + 18 * Math.sin(Math.PI * Math.min(1, t / 0.95)) ** 0.6 : t < 0.9 ? 12.7 - ((t - 0.84) / 0.06) * 7.5 : 5.2 - ((t - 0.9) / 0.1) * 2);
  const at = (t) => { const i = Math.round(t * N), a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; let n = [dy, -dx]; if (n[0] + n[1] > 0) n = [-n[0], -n[1]]; return { p: pts[i], d: [dx, dy], n, w: wf(i / N) / 2 }; };
  const A = at(0.46), B = at(0.58), F = at(0.44), Q = at(0.62), T = at(0), E = at(0.8);
  const fin = poly([[A.p[0] + A.n[0] * A.w, A.p[1] + A.n[1] * A.w], [B.p[0] + B.n[0] * B.w, B.p[1] + B.n[1] * B.w], [F.p[0] + F.n[0] * (F.w + 14) - F.d[0] * 6, F.p[1] + F.n[1] * (F.w + 14) - F.d[1] * 6]], c);
  const flip = poly([[Q.p[0] - Q.n[0] * Q.w * 0.6, Q.p[1] - Q.n[1] * Q.w * 0.6], [Q.p[0] - Q.d[0] * 9 - Q.n[0] * Q.w * 0.6, Q.p[1] - Q.d[1] * 9 - Q.n[1] * Q.w * 0.6], [Q.p[0] - Q.d[0] * 10 - Q.n[0] * (Q.w + 11), Q.p[1] - Q.d[1] * 10 - Q.n[1] * (Q.w + 11)]], c);
  const fl = (s) => leaf(T.p, [T.p[0] + T.n[0] * 13 * s - T.d[0] * 5, T.p[1] + T.n[1] * 13 * s - T.d[1] * 5], 4.2, c, 0.5);
  return path(ribF(pts, wf) + circD(E.p[0] + E.n[0] * 2, E.p[1] + E.n[1] * 2, 1.8), c, true) + fin + flip + fl(1) + fl(-1);
});
def('na_octopus', 'BLÄCKFISK', 'hav', 2, (c) => {
  const tent = (p0, p1, p2, cd) => {
    const pts = qS(p0, p1, p2, 14), a = (qAng(p0, p1, p2, 1) * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
    const nx = cd > 0 ? -dy : dy, ny = cd > 0 ? dx : -dx, C = [p2[0] + nx * 5, p2[1] + ny * 5], a0 = Math.atan2(p2[1] - C[1], p2[0] - C[0]);
    for (let i = 1; i <= 10; i++) { const aa = a0 + cd * i * 0.42, r = 5 * (1 - i * 0.04); pts.push([C[0] + r * Math.cos(aa), C[1] + r * Math.sin(aa)]); }
    return path(ribD(pts, 8, 2.2), c);
  };
  return tent([32, 48], [12, 54], [16, 76], 1) + tent([38, 52], [24, 72], [28, 90], 1) + tent([45, 54], [42, 78], [40, 92], 1)
    + tent([55, 54], [58, 78], [60, 92], -1) + tent([62, 52], [76, 72], [72, 90], -1) + tent([68, 48], [88, 54], [84, 76], -1)
    + path('M24 46Q22 6 50 6Q78 6 76 46Q70 56 50 56Q30 56 24 46Z' + circD(40, 34, 4.5) + circD(60, 34, 4.5), c, true);
});
def('na_crab', 'KRABBA', 'hav', 2, (c) => ell(50, 62, 25, 15, 0, c) + both(poly(bar(44, 50, 41, 38, 3), c) + circ(41, 35, 3.8, c)
  + rib([[30, 56], [20, 46], [17, 38]], 6, 5, c) + leaf([17, 40], [5, 16], 5.5, c) + leaf([19, 40], [25, 17], 4.5, c)
  + [0, 1, 2].map((k) => rib([[30, 62 + k * 5], [15, 64 + k * 7], [9, 74 + k * 7]], 4, 3, c)).join('')));
def('na_conch', 'SNÄCKSKAL', 'hav', 1, (c) => {
  // ett spiralskal (en enda spiral, som nautilus): bandet mellan varven, skiljeväggar som hål
  const R = (t) => 4.2 * 3 ** (t / (2 * Math.PI)), gap = 2.6, t0 = 0.6 * Math.PI, t1 = 4 * Math.PI, N = 120, rot = 150;
  const P = (t, r) => polar(0, 0, r, (t * 180) / Math.PI + rot);
  const out = [], inn = [];
  for (let i = 0; i <= N; i++) { const t = t0 + ((t1 - t0) * i) / N, r = R(t); out.push(P(t, r)); inn.push(P(t, Math.min(r * 0.45, Math.max(r / 3 + gap, r * 0.3)))); }
  const septa = [];
  for (let t = 2.35 * Math.PI; t < 3.95 * Math.PI; t += 0.24 * Math.PI) { const r0 = R(t) / 3 + gap + 1.8, r1 = R(t) - 2.2; septa.push(polyD([P(t - 0.025, r0), P(t - 0.05, r1), P(t + 0.05, r1), P(t + 0.025, r0)])); }
  const all = [...out, ...inn], xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = 88 / Math.max(x1 - x0, y1 - y0);
  return g(`translate(${R1(50 - ((x0 + x1) / 2) * k)} ${R1(50 - ((y0 + y1) / 2) * k)}) scale(${R1(k * 100) / 100})`, path(polyD([...out, ...inn.reverse()]) + septa.join(''), c, true));
});
def('na_scallop', 'MUSSLA', 'hav', 1, (c) => {
  const Hh = [50, 82], C = [50, 46], pts = [];
  for (let i = 0; i <= 72; i++) { const u = i / 72, a = 150 + u * 240, r = 42 + 2.6 * Math.cos(u * 9 * 2 * Math.PI); pts.push(polar(...C, r, a)); }
  const ribs = Array.from({ length: 9 }, (_, k) => { const u = (k + 0.5) / 9, [ex, ey] = polar(...C, 34, 150 + u * 240), a = Math.atan2(ey - Hh[1], ex - Hh[0]) * 180 / Math.PI, L = Math.hypot(ex - Hh[0], ey - Hh[1]);
    return polyD([polar(...Hh, 12, a - 3), polar(...Hh, L, a - 0.9), polar(...Hh, L, a + 0.9), polar(...Hh, 12, a + 3)]); }).join('');
  return path(polyD([Hh, ...pts]) + ribs, c, true) + poly([[30, 82], [50, 88], [70, 82], [73, 94], [27, 94]], c);
});
def('na_starfish', 'SJÖSTJÄRNA', 'hav', 1, (c) => path(radD((t) => 18 + 28 * ((1 + Math.cos(5 * (t + Math.PI / 2))) / 2) ** 1.8, 200)
  + Array.from({ length: 5 }, (_, k) => { const a = -90 + k * 72; return circD(...polar(50, 50, 12, a), 2.6) + circD(...polar(50, 50, 22, a), 2.2) + circD(...polar(50, 50, 31, a), 1.7); }).join('') + circD(50, 50, 3), c, true));
def('na_coral', 'KORALL', 'hav', 1, (c) => {
  const br = [[[50, 94], [50, 70], [46, 52], [40, 30], [38, 12], 9, 5], [[48, 62], [34, 50], [24, 40], [22, 22], 6, 4.5], [[24, 42], [12, 32], [10, 20], 5, 4],
    [[50, 72], [64, 58], [70, 40], [74, 16], 6.5, 4.5], [[68, 48], [84, 38], [88, 24], 5, 4], [[42, 36], [52, 24], [56, 10], 5, 4], [[60, 62], [80, 62], [90, 50], 5, 4]];
  let o = '';
  for (const b of br) { const w1 = b.pop(), w0 = b.pop(); o += rib(b, w0, w1, c) + circ(...b[b.length - 1], w1 / 2 + 0.6, c); }
  return o + path('M24 96Q30 86 50 88Q70 86 76 96Z', c);
});
def('na_seahorse', 'SJÖHÄST', 'hav', 2, (c) => {
  const tail = [...qS([56, 68], [60, 88], [48, 92], 10)], C = [46, 84];
  for (let i = 1; i <= 9; i++) { const a = Math.atan2(92 - C[1], 48 - C[0]) + i * 0.5, r = 8 - i * 0.45; tail.push([C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]); }
  return path(ellRD(46, 20, 13, 10, -10) + circD(46, 17, 2.6), c, true) + rib([[38, 24], [13, 27]], 8, 5.5, c) + circ(13, 27, 3.4, c) + poly([[40, 11], [43, 2], [48, 9], [52, 3], [55, 12]], c)
    + rib(cS([54, 22], [66, 36], [48, 46], [56, 70], 20), 15, 11, c) + ell(46, 56, 12, 16, -8, c) + rib(tail, 11, 3, c)
    + path('M62 43Q81 43 81 54Q81 65 62 65Z' + rectD(66, 48, 10, 1.8) + rectD(66, 53, 11, 1.8) + rectD(66, 58, 10, 1.8), c, true);
});
def('na_greatwave', 'STOR VÅG', 'hav', 2, (c) => {
  const crest = [...cS([70, 94], [90, 40], [66, 4], [38, 14], 24).slice(0, -1), ...qS([38, 14], [22, 22], [28, 38], 10)];
  const N = crest.length, wf = (t) => 24 * (1 - t) ** 0.8 + 3, C = [54, 46];
  let o = path(ribF(crest, wf), c) + path('M2 96Q24 88 46 84Q62 80 72 72L80 96Z', c);
  for (let i = 21; i < N - 1; i += 2) {
    const p = crest[i], dx = p[0] - C[0], dy = p[1] - C[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], w = wf(i / (N - 1)) / 2;
    const E = [p[0] + u[0] * (w - 1), p[1] + u[1] * (w - 1)], a = Math.atan2(u[1], u[0]) * 180 / Math.PI;
    o += poly([polar(...E, 3.2, a + 90), polar(...E, 10, a - 35), polar(...E, 3.2, a - 90)], c);
  }
  return g('translate(2 5) scale(0.94)', o + [[18, 14, 2.6], [12, 24, 2.2], [24, 6, 2], [10, 36, 1.8]].map(([x, y, r]) => circ(x, y, r, c)).join('') + path(waveD(4, 44, 72, 1.6, 10, 3.5), c));
});
def('na_anchorrope', 'ANKARE MED REP', 'hav', 2, (c) => {
  const R = [];
  for (let i = 0; i <= 110; i++) { const y = 19.25 + i * 0.5; R.push([50 - 27 * Math.sin((2 * Math.PI * (y - 19)) / 48), y]); }
  const X = [];
  for (let i = 2; i < R.length - 1; i++) if ((R[i][0] - 50) * (R[i + 1][0] - 50) < 0) X.push(i);
  let a = X[0], b = X[0];
  while (a > 0 && Math.abs(R[a][0] - 50) < 8.5) a--;
  while (b < R.length - 1 && Math.abs(R[b][0] - 50) < 8.5) b++;
  const yc = R[X[1]][1];
  const ropeP = (pts) => {
    let sl = '';
    for (let i = 6; i < pts.length - 3; i += 6) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], an = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 55; sl += polyD(bar(...polar(x, y, 1.9, an), ...polar(x, y, 1.9, an + 180), 1.1)); }
    return path(ribD(pts, 5.4) + sl, c, true);
  };
  return path(ringD(50, 12, 8, 4), c, true) + rect(46, 20, 8, yc - 5.8 - 20, c) + rect(46, yc + 5.8, 8, 84 - yc - 5.8, c) + rect(26, 24, 48, 6, c) + circ(26, 27, 4.2, c) + circ(74, 27, 4.2, c)
    + path('M10 64L18 48L26 64L21 64Q26 80 50 84Q74 80 79 64L74 64L82 48L90 64L85 64Q80 90 50 94Q20 90 15 64Z', c) + ropeP(R.slice(0, a + 1)) + ropeP(R.slice(b));
});
def('na_oars', 'ÅROR', 'hav', 0, (c) => {
  const oar = rect(47.5, 10, 5, 52, c) + path('M50 58Q61 63 60 80Q59 94 50 96Q41 94 40 80Q39 63 50 58Z', c) + rect(46, 3, 8, 10, c);
  return g('rotate(-35 50 50)', oar) + g('rotate(35 50 50)', oar);
});
def('na_lifebuoy', 'LIVBOJ', 'hav', 1, (c) => path(ringD(50, 50, 38, 20) + [45, 135, 225, 315].map((a) => polyD([polar(50, 50, 20, a - 5), polar(50, 50, 38, a - 2.6), polar(50, 50, 38, a + 2.6), polar(50, 50, 20, a + 5)])).join(''), c, true)
  + [45, 135, 225, 315].map((a0) => rib(Array.from({ length: 17 }, (_, i) => { const u = i / 16; return polar(50, 50, 36 + 8 * Math.sin(Math.PI * u), a0 + 9 + u * 72); }), 3, 3, c)).join(''));
def('na_net', 'FISKENÄT', 'hav', 1, (c) => {
  const P = [[10, 21], [90, 21], [84, 64], [74, 88], [50, 95], [26, 88], [16, 64]];
  let h = '';
  for (let j = 0; j < 16; j++) for (let x = 0; x <= 100; x += 10) {
    const cx = x + (j % 2 ? 5 : 0), cy = 27 + j * 5, r = 3.6, V = [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
    if (V.every((p) => inPoly([50 + (p[0] - 50) * 1.06, 56 + (p[1] - 56) * 1.05], P))) h += polyD(V);
  }
  return path(polyD(P) + h, c, true) + rect(4, 16, 92, 5, c) + [14, 32, 50, 68, 86].map((x) => ell(x, 18.5, 5.5, 4.2, 0, c)).join('');
});
def('na_gull', 'MÅS ÖVER VÅGOR', 'hav', 1, (c) => {
  const gull = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, path('M-46 -4Q-24 -20 -4 2Q0 6 4 2Q24 -20 46 -4Q24 -12 6 8Q0 14 -6 8Q-24 -12 -46 -4Z', c));
  return gull(46, 32, 0.95) + gull(78, 58, 0.4) + path(waveD(4, 96, 76, 2.2, 16, 5) + waveD(14, 86, 88, 2, 16, 4.5), c);
});
def('na_turtle', 'HAVSSKÖLDPADDA', 'hav', 2, (c) => {
  const hex = (r) => Array.from({ length: 6 }, (_, i) => polar(50, 52, r, i * 60 - 90));
  const sl = hex(11.5).map((p, i) => { const a = i * 60 - 90; return polyD([polar(50, 52, 11.5, a - 3), polar(50, 52, 22, a - 1.5), polar(50, 52, 22, a + 1.5), polar(50, 52, 11.5, a + 3)].map(([x, y]) => [x, 52 + (y - 52) * 1.15])); }).join('');
  return path(ellD(50, 52, 22, 28) + polyD(hex(10)) + polyD(hex(7.5)) + sl, c, true) + ell(50, 16, 8, 9.5, 0, c)
    + both(leaf([33, 40], [6, 22], 8, c, 0.4) + leaf([35, 72], [20, 90], 5.5, c, 0.4)) + poly([[46, 79], [54, 79], [50, 89]], c);
});
def('na_jellyfish', 'MANET', 'hav', 1, (c) => {
  const wav = (x, amp, w0, w1, y1, ph) => path(ribD(Array.from({ length: 21 }, (_, i) => { const y = 52 + i * (y1 - 52) / 20; return [x + amp * Math.sin((y - 52) / 6 + ph), y]; }), w0, w1), c);
  return path('M14 50Q14 8 50 8Q86 8 86 50Q80 45 74 51Q68 45 62 51Q56 45 50 51Q44 45 38 51Q32 45 26 51Q20 45 14 50Z' + circD(36, 30, 3) + circD(50, 22, 3) + circD(64, 30, 3), c, true)
    + wav(22, 3, 3.6, 1.6, 90, 0) + wav(34, 3, 3.6, 1.6, 94, 1.5) + wav(66, 3, 3.6, 1.6, 94, 3) + wav(78, 3, 3.6, 1.6, 90, 4.5) + wav(45, 4, 7, 3, 86, 0.8) + wav(56, 4, 7, 3, 88, 2.4);
});

// ===== SLUT
