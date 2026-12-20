// IMPERIUM 5.38 — FLAGGSKAPARENS NYA SYMBOLER (stad). Läses in av flagmaker.js efter flagsymbols.js.
import { def, H } from './flagsymbols.js';
const { R1, pt, starPts, polar, poly, polyS, path, circ, rect, ell, circD, ellD, ringD, polyD, rectD, bar, g, rotN, flipX, both, crescentD, qPt, qAng, sprig } = H;

// ---------- egna småverktyg ----------
// rektangel medurs (kropp) och moturs (hål) — i en path utan evenodd blir moturs ett hål där bara en kropp ligger
const cw = (x, y, w, h) => `M${R1(x)} ${R1(y)}h${R1(w)}v${R1(h)}h${R1(-w)}Z`;
const ccw = (x, y, w, h) => `M${R1(x)} ${R1(y)}v${R1(h)}h${R1(w)}v${R1(-h)}Z`;
// valvbåge i rutan x,y,w,h (rundad överkant): archH = hål (moturs), archB = kropp (medurs)
const archH = (x, y, w, h) => { const r = w / 2; return `M${R1(x + w)} ${R1(y + h)}V${R1(y + r)}A${R1(r)} ${R1(r)} 0 0 0 ${R1(x)} ${R1(y + r)}V${R1(y + h)}Z`; };
const archB = (x, y, w, h) => { const r = w / 2; return `M${R1(x)} ${R1(y + h)}V${R1(y + r)}A${R1(r)} ${R1(r)} 0 0 1 ${R1(x + w)} ${R1(y + r)}V${R1(y + h)}Z`; };
// cirkel medurs (kropp; circD är moturs)
const circCW = (x, y, r) => `M${R1(x - r)} ${R1(y)}a${R1(r)} ${R1(r)} 0 1 1 ${R1(2 * r)} 0a${R1(r)} ${R1(r)} 0 1 1 ${R1(-2 * r)} 0Z`;
// en våglinje som band (path-data)
const wave = (x0, x1, y, amp, per, th) => {
  const top = [], bot = [], n = Math.max(8, Math.round((x1 - x0) / 2));
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, yy = y + amp * Math.sin(((x - x0) / per) * Math.PI * 2); top.push([x, yy]); bot.push([x, yy + th]); }
  return polyD([...top, ...bot.reverse()]);
};
// en tjock böjd linje som EN sluten kontur (path-data) — duger som urgröpning i en evenodd-path
const slitD = (p0, p1, p2, w, n = 14) => {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) { const [x, y] = qPt(p0, p1, p2, i / n), a = (qAng(p0, p1, p2, i / n) + 90) * Math.PI / 180; L.push([x + Math.cos(a) * w / 2, y + Math.sin(a) * w / 2]); R.push([x - Math.cos(a) * w / 2, y - Math.sin(a) * w / 2]); }
  return polyD([...L, ...R.reverse()]);
};
// en tjock böjd linje (kvadratisk Bézier) som egna element
const curveS = (c, p0, p1, p2, w, n = 16) => {
  let o = '';
  for (let i = 0; i < n; i++) { const a = qPt(p0, p1, p2, i / n), b = qPt(p0, p1, p2, (i + 1) / n); o += poly(bar(...a, ...b, w), c) + circ(...b, w / 2, c); }
  return o + circ(...p0, w / 2, c);
};
// hjul: ring + nav
const wheelS = (c, x, y, r, t = 4, hub = 0) => path(circD(x, y, r) + circD(x, y, r - t), c, true) + (hub ? circ(x, y, hub, c) : '');
// ekerhjul
const spokeWheel = (c, x, y, r, n = 8, t = 3.5, w = 2.2, hub = 3.5) => wheelS(c, x, y, r, t, hub)
  + Array.from({ length: n }, (_, i) => poly(bar(x, y, ...polar(x, y, r - t / 2, (i * 360) / n), w), c)).join('');
// fönsterrutnät (hål)
const grid = (x0, y0, cols, rows, w, h, gx, gy) => {
  let d = '';
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) d += ccw(x0 + k * (w + gx), y0 + r * (h + gy), w, h);
  return d;
};

// ===== BYGGNADER
def('bu_house', 'HUS', 'byggnader', 0, (c) => path(polyD([[50, 8], [94, 48], [84, 48], [84, 94], [16, 94], [16, 48], [6, 48]]) + cw(66, 14, 10, 24)
  + ccw(43, 64, 14, 30) + ccw(23, 56, 14, 14) + ccw(63, 56, 14, 14) + circD(50, 33, 5), c));

def('bu_cottage', 'STUGA', 'byggnader', 1, (c) => path(cw(12, 48, 76, 44) + polyD([[24, 16], [76, 16], [96, 50], [4, 50]]) + cw(64, 6, 9, 14)
  + archH(43.5, 62, 13, 30) + grid(18, 59, 2, 2, 6, 6, 2, 2) + grid(68, 59, 2, 2, 6, 6, 2, 2), c) + rect(8, 92, 84, 4, c));

def('bu_barn', 'LADA', 'byggnader', 1, (c) => path(polyD([[8, 94], [8, 46], [22, 24], [50, 8], [78, 24], [92, 46], [92, 94]]) + ccw(28, 54, 44, 40) + ccw(42, 26, 16, 16), c)
  + poly(bar(30, 56, 70, 93, 5), c) + poly(bar(70, 56, 30, 93, 5), c) + rect(48, 54, 4, 40, c) + rect(49, 26, 2, 16, c));

def('bu_windmill', 'VÄDERKVARN', 'byggnader', 2, (c) => {
  const blade = poly(bar(50, 40, 50, 3, 4), c) + path(cw(52, 5, 11, 28) + ccw(54, 7, 7, 7) + ccw(54, 16, 7, 7) + ccw(54, 25, 7, 6), c);
  return path(polyD([[40, 44], [60, 44], [67, 94], [33, 94]]) + archH(44.5, 76, 11, 18) + ccw(47, 56, 6, 8), c) + path('M36 47Q36 30 50 30Q64 30 64 47Z', c)
    + [45, 135, 225, 315].map((a) => g(`rotate(${a} 50 40)`, blade)).join('') + circ(50, 40, 4.5, c);
});

def('bu_turbine', 'VINDKRAFTVERK', 'byggnader', 0, (c) => poly([[47, 93], [53, 93], [51.5, 34], [48.5, 34]], c) + rect(30, 91, 40, 5, c)
  + [0, 120, 240].map((a) => g(`rotate(${a} 50 32)`, path('M47.5 30Q45 16 50 2Q55 6 55 18Q55 26 52.5 31Z', c))).join('') + circ(50, 32, 5, c));

def('bu_factory', 'FABRIK', 'byggnader', 1, (c) => path(polyD([[6, 94], [6, 52], [24, 38], [24, 52], [42, 38], [42, 52], [60, 38], [60, 52], [94, 52], [94, 94]])
  + cw(66, 18, 9, 36) + cw(80, 28, 9, 26) + grid(11, 61, 5, 1, 10, 9, 6.5, 0) + ccw(43, 78, 14, 16) + ccw(13, 78, 12, 8) + ccw(75, 78, 12, 8), c)
  + circ(70, 11, 5.5, c) + circ(79, 6, 4.5, c) + circ(86, 20, 4, c) + circ(93, 14, 3.2, c));

def('bu_skyscraper', 'SKYSKRAPA', 'byggnader', 1, (c) => path(cw(28, 34, 44, 60) + cw(34, 18, 32, 16) + cw(41, 8, 18, 10) + cw(48.5, 1, 3, 7)
  + grid(32, 38, 4, 5, 6, 6, 4, 3.5) + ccw(44, 84, 12, 10) + grid(38, 22, 3, 2, 5, 3.5, 4.5, 3), c));

def('bu_skyline', 'STADSSILHUETT', 'byggnader', 1, (c) => path(cw(4, 54, 16, 40) + cw(20, 32, 14, 62) + cw(34, 16, 16, 78) + cw(40.5, 4, 3, 12)
  + cw(50, 44, 16, 50) + archB(50, 36, 16, 8) + cw(66, 26, 14, 68) + cw(80, 46, 16, 48)
  + grid(8, 60, 2, 3, 3, 4, 3, 5) + grid(23, 38, 2, 5, 3, 5, 2.5, 5) + grid(38, 22, 2, 7, 3, 5, 2.5, 5) + grid(54, 50, 2, 4, 3, 5, 3, 5)
  + grid(69, 32, 2, 6, 3, 5, 2.5, 5) + grid(84, 52, 2, 3, 3, 5, 3, 5), c) + rect(2, 93, 96, 4, c));

def('bu_bridge', 'STENBRO', 'byggnader', 1, (c) => path(cw(4, 32, 92, 50) + archH(32, 48, 36, 34) + archH(8, 62, 16, 20) + archH(76, 62, 16, 20), c)
  + rect(2, 22, 96, 4, c) + Array.from({ length: 9 }, (_, i) => rect(3 + i * 11.25, 25, 4, 8, c)).join('')
  + path(wave(4, 96, 87, 1.8, 16, 3.5), c) + path(wave(10, 90, 93, 1.8, 16, 3), c));

def('bu_suspbridge', 'HÄNGBRO', 'byggnader', 2, (c) => {
  const P0 = [26, 14], P1 = [50, 98], P2 = [74, 14], L0 = [26, 14], L1 = [16, 46], L2 = [2, 54];
  let o = rect(22, 12, 8, 76, c) + rect(70, 12, 8, 76, c) + rect(20, 9, 12, 5, c) + rect(68, 9, 12, 5, c) + rect(22, 30, 8, 2, c) + rect(2, 58, 96, 7, c)
    + curveS(c, P0, P1, P2, 3) + curveS(c, L0, L1, L2, 3) + curveS(c, [74, 14], [84, 46], [98, 54], 3);
  for (const t of [0.17, 0.33, 0.5, 0.67, 0.83]) { const [x, y] = qPt(P0, P1, P2, t); o += rect(x - 0.9, y, 1.8, 58 - y, c); }
  for (const t of [0.4, 0.75]) { const [x, y] = qPt(L0, L1, L2, t); o += rect(x - 0.9, y, 1.8, 58 - y, c) + rect(100 - x - 0.9, y, 1.8, 58 - y, c); }
  return o + path(wave(4, 96, 78, 1.8, 16, 3.5), c) + path(wave(10, 90, 88, 1.8, 16, 3), c);
});

def('bu_pagoda', 'PAGOD', 'byggnader', 2, (c) => {
  const roof = (y, hw) => path(`M${50 - hw} ${y - 4}Q${50 - hw + 4} ${y + 2} ${50 - hw + 10} ${y + 2}H${50 + hw - 10}Q${50 + hw - 4} ${y + 2} ${50 + hw} ${y - 4}L${50 + hw * 0.45} ${y - 13}H${50 - hw * 0.45}Z`, c);
  return path(cw(31, 66, 38, 28) + archH(43, 76, 14, 18) + ccw(35, 76, 5, 10) + ccw(60, 76, 5, 10), c) + path(cw(37, 44, 26, 16) + ccw(45.5, 49, 9, 7), c)
    + path(cw(41, 22, 18, 14) + ccw(47, 27, 6, 5), c) + roof(70, 46) + roof(46, 36) + roof(24, 26) + rect(48.5, 3, 3, 10, c) + circ(50, 8, 3.5, c) + rect(26, 93, 48, 4, c);
});

def('bu_pyramid', 'PYRAMIDER', 'byggnader', 0, (c) => poly([[36, 12], [4, 88], [41, 88]], c) + poly([[38.5, 15], [44, 88], [70, 88]], c)
  + poly([[84, 50], [72, 88], [86, 88]], c) + poly([[85.5, 53], [88.5, 88], [97, 88]], c) + rect(2, 90, 96, 5, c) + circ(76, 22, 9, c));

def('bu_temple', 'GREKISKT TEMPEL', 'byggnader', 1, (c) => {
  let o = path(polyD([[6, 30], [50, 8], [94, 30]]) + polyD([[20, 27], [50, 14], [80, 27]]), c, true) + rect(6, 30, 88, 9, c) + rect(4, 81, 92, 6, c) + rect(1, 87, 98, 7, c);
  for (let i = 0; i < 6; i++) { const x = 14 + i * 14.4; o += rect(x - 4.8, 39, 9.6, 4, c) + rect(x - 3.3, 43, 6.6, 35, c) + rect(x - 4.8, 78, 9.6, 3, c); }
  return o;
});

def('bu_arch', 'TRIUMFBÅGE', 'byggnader', 1, (c) => path(polyD([[6, 10], [94, 10], [94, 22], [88, 22], [88, 94], [12, 94], [12, 22], [6, 22]])
  + archH(35, 44, 30, 50) + archH(18, 62, 11, 20) + archH(71, 62, 11, 20) + ccw(30, 26, 40, 10), c) + rect(32, 3, 36, 7, c)
  + rect(18, 52, 11, 3, c) + rect(71, 52, 11, 3, c));

def('bu_citygate', 'STADSPORT', 'byggnader', 1, (c) => {
  let o = path(cw(6, 36, 24, 58) + cw(70, 36, 24, 58) + polyD([[18, 6], [32, 38], [4, 38]]) + polyD([[82, 6], [96, 38], [68, 38]]) + cw(30, 44, 40, 50)
    + [30, 41, 52, 63].map((x) => cw(x, 37, 7, 7)).join('') + archH(38, 58, 24, 36) + ccw(15, 50, 6, 12) + ccw(79, 50, 6, 12) + ccw(15, 72, 6, 10) + ccw(79, 72, 6, 10), c);
  for (const x of [41.5, 46.8, 52.2, 57.5]) o += rect(x - 1.2, 62, 2.4, 18, c) + poly([[x - 1.8, 80], [x + 1.8, 80], [x, 84]], c);
  return o + rect(39.5, 66, 21, 2.4, c) + rect(39, 73, 22, 2.4, c);
});

def('bu_starfort', 'STJÄRNFORT', 'byggnader', 1, (c) => {
  const out = [], inn = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 72 - 90;
    out.push(polar(50, 52, 30, a - 24), polar(50, 52, 47, a), polar(50, 52, 30, a + 24), polar(50, 52, 26, a + 36));
    inn.push(polar(50, 52, 18, a + 36));
  }
  return path(polyD(out) + polyD(inn), c, true) + rect(43, 45, 14, 14, c);
});

def('bu_clocktower', 'KLOCKTORN', 'byggnader', 1, (c) => path(cw(34, 32, 32, 52) + cw(28, 84, 44, 10) + polyD([[50, 4], [70, 30], [30, 30]]) + cw(31, 29, 38, 5)
  + circD(50, 46, 10) + archH(44, 70, 12, 24) + ccw(46.5, 16, 7, 9), c) + rect(49, 39, 2.2, 8, c) + poly(bar(50, 46, 56, 50, 2.2), c) + circ(50, 46, 2, c));

def('bu_observatory', 'OBSERVATORIUM', 'byggnader', 1, (c) => path(cw(14, 54, 72, 40) + archB(20, 24, 60, 30) + ccw(46, 27, 8, 25) + archH(44, 72, 12, 22)
  + ccw(22, 64, 12, 10) + ccw(66, 64, 12, 10), c) + poly(bar(52, 44, 76, 10, 8), c) + rect(10, 52, 80, 4, c)
  + polyS(starPts(5, 7, 2.8, 15, 14), c) + polyS(starPts(5, 5, 2, 90, 30), c) + polyS(starPts(5, 4.5, 1.8, 28, 4.5), c));

def('bu_palace', 'PALATS', 'byggnader', 2, (c) => path(cw(4, 50, 92, 44) + cw(30, 34, 40, 16) + polyD([[26, 36], [50, 18], [74, 36]]) + cw(4, 45, 26, 5) + cw(70, 45, 26, 5)
  + grid(8, 58, 2, 2, 7, 10, 4, 8) + grid(73, 58, 2, 2, 7, 10, 4, 8) + archH(42, 66, 16, 28) + ccw(33, 58, 6, 12) + ccw(61, 58, 6, 12)
  + grid(36, 39, 3, 1, 6, 7, 5, 0) + circD(50, 29, 3), c) + rect(49, 4, 2.5, 15, c) + poly([[51.5, 4], [64, 8], [51.5, 12]], c));

def('bu_igloo', 'IGLOO', 'byggnader', 1, (c) => {
  const cy = 94, rx = 46, ry = 56, hw = (y) => rx * Math.sqrt(Math.max(0, 1 - ((cy - y) / ry) ** 2));
  const archHW = (y) => (y >= 74 ? 18 : y >= 56 ? Math.sqrt(324 - (74 - y) ** 2) : 0);
  const brick = (xa, xb, y0, y1) => {
    const ys = Array.from({ length: 9 }, (_, i) => y0 + ((y1 - y0) * i) / 8).filter((y) => Math.max(xa, 50 - hw(y)) < Math.min(xb, 50 + hw(y)) - 0.6);
    if (ys.length < 2) return '';
    return poly([...ys.map((y) => [Math.min(xb, 50 + hw(y)), y]), ...ys.slice().reverse().map((y) => [Math.max(xa, 50 - hw(y)), y])], c);
  };
  let o = '';
  [[94, 83], [81, 70], [68, 57.5], [55, 46]].forEach(([y0, y1], k) => {
    const off = k % 2 ? 9 : 0, e = archHW(y0) > 0 ? archHW(y0) + 2.5 : 0;
    const cuts = [0]; for (let j = -6; j <= 6; j++) { const x = 50 + off + j * 18; if (x > 6 && x < 94) cuts.push(x); } cuts.push(100);
    for (let i = 0; i < cuts.length - 1; i++) {
      let xa = cuts[i] + 1, xb = cuts[i + 1] - 1;
      if (e && xb > 50 - e && xa < 50 + e) { if (50 - e - xa > 2) o += brick(xa, 50 - e, y0, y1); if (xb - (50 + e) > 2) o += brick(50 + e, xb, y0, y1); }
      else o += brick(xa, xb, y0, y1);
    }
  });
  return o + brick(0, 100, 44, 38) + path('M32 94V74A18 18 0 0 1 68 74V94Z' + 'M59 94V76A9 9 0 0 0 41 76V94Z', c, true);
});

def('bu_yurt', 'JURTA', 'byggnader', 1, (c) => path(polyD([[50, 20], [93, 54], [88, 58], [88, 94], [12, 94], [12, 58], [7, 54]]) + rectD(14, 59, 72, 3) + rectD(42, 70, 16, 24)
  + [20, 31, 69, 80].map((x) => [69, 82].map((y) => polyD([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]])).join('')).join('')
  + polyD([[50, 29], [80, 52], [76, 52], [50, 33], [24, 52], [20, 52]]), c, true) + rect(44, 14, 12, 7, c));

def('bu_tent', 'TÄLT', 'byggnader', 0, (c) => path(polyD([[50, 12], [94, 89], [6, 89]]) + polyD([[50, 36], [66, 89], [38, 89]]), c, true)
  + rect(48.5, 4, 3, 10, c) + poly([[51.5, 4], [61, 7.5], [51.5, 11]], c) + poly(bar(22, 61, 3, 90, 2.2), c) + poly(bar(78, 61, 97, 90, 2.2), c)
  + poly([[50, 38], [44, 70], [41, 88], [38, 88]], c) + rect(2, 89, 96, 4, c));

def('bu_stilthouse', 'PÅLHUS', 'byggnader', 1, (c) => path(polyD([[50, 6], [94, 40], [6, 40]]) + cw(16, 40, 68, 26) + ccw(44, 46, 12, 20) + ccw(23, 46, 13, 10) + ccw(64, 46, 13, 10)
  + polyD([[50, 14], [70, 30], [30, 30]]), c, true) + rect(10, 66, 80, 5, c)
  + [16, 34, 61, 79].map((x) => rect(x, 71, 5, 23, c)).join('') + rect(45, 71, 2.5, 23, c) + rect(52.5, 71, 2.5, 23, c)
  + [76, 82, 88].map((y) => rect(45, y, 10, 2, c)).join('') + path(wave(4, 96, 84, 1.6, 14, 3), c) + path(wave(4, 96, 92, 1.6, 14, 3), c));

def('bu_dam', 'DAMM', 'byggnader', 1, (c) => {
  const top = Array.from({ length: 21 }, (_, i) => [4 + i * 1.95, 30 + 2 * Math.sin((i * 1.95 / 13) * Math.PI * 2)]);
  return path(polyD([[46, 14], [60, 14], [88, 90], [46, 90]]) + ccw(50, 22, 6, 9), c) + rect(42, 10, 22, 5, c)
    + path(polyD([...top, [43, 90], [4, 90]]) + wave(8, 40, 44, 1.6, 11, 3) + wave(8, 40, 58, 1.6, 11, 3) + wave(8, 40, 72, 1.6, 11, 3), c, true)
    + path(wave(72, 98, 80, 1.4, 10, 3), c) + rect(2, 90, 96, 6, c);
});

def('bu_crane', 'HAMNKRAN', 'byggnader', 2, (c) => poly(bar(20, 92, 27, 26, 6), c) + poly(bar(58, 92, 52, 26, 6), c) + rect(21, 54, 36, 5, c) + poly(bar(25, 58, 54, 30, 3), c)
  + rect(4, 20, 92, 7, c) + rect(36, 4, 6, 17, c) + poly(bar(39, 5, 8, 20, 2.6), c) + poly(bar(39, 5, 94, 20, 2.6), c) + rect(4, 13, 14, 8, c)
  + rect(72, 27, 10, 4, c) + rect(73.5, 31, 1.8, 22, c) + rect(78.7, 31, 1.8, 22, c) + rect(64, 53, 28, 3, c)
  + path(rectD(63, 56, 30, 18) + [67, 73, 79, 85].map((x) => rectD(x, 59, 2, 12)).join(''), c, true) + rect(12, 91, 16, 4, c) + rect(50, 91, 16, 4, c));

def('bu_stadium', 'ARENA', 'byggnader', 1, (c) => path(ellD(50, 60, 46, 28) + ellD(50, 62, 34, 18) + ellD(50, 61, 41, 23.5) + ellD(50, 61, 39.5, 22), c, true)
  + path(ellD(50, 63, 27, 13) + rectD(49, 51, 2, 5.5) + rectD(49, 70.5, 2, 5.5) + ringD(50, 63, 7, 4.5), c, true)
  + rect(9, 10, 3, 38, c) + rect(88, 10, 3, 38, c) + path(rectD(4, 5, 13, 8) + rectD(6.5, 7.5, 3, 3) + rectD(11.5, 7.5, 3, 3), c, true) + path(rectD(83, 5, 13, 8) + rectD(85.5, 7.5, 3, 3) + rectD(90.5, 7.5, 3, 3), c, true)
  + [30, 50, 70].map((x) => rect(x - 1, 20 + Math.abs(x - 50) * 0.18, 2, 12, c) + poly([[x + 1, 20 + Math.abs(x - 50) * 0.18], [x + 9, 23 + Math.abs(x - 50) * 0.18], [x + 1, 26 + Math.abs(x - 50) * 0.18]], c)).join(''));

def('bu_colosseum', 'KOLOSSEUM', 'byggnader', 1, (c) => {
  const xs = [8, 20.5, 33, 45.5, 58, 70.5, 83];
  return path(polyD([[4, 20], [66, 12], [66, 32], [82, 32], [82, 50], [96, 50], [96, 92], [4, 92]]) + xs.map((x) => archH(x, 68, 8, 20)).join('')
    + xs.slice(0, 6).map((x) => archH(x, 46, 8, 16)).join('') + xs.slice(0, 4).map((x) => archH(x, 26, 8, 14)).join(''), c) + rect(2, 92, 96, 4, c);
});

def('bu_watchtower', 'VAKTTORN', 'byggnader', 1, (c) => poly(bar(24, 94, 33, 41, 5), c) + poly(bar(76, 94, 67, 41, 5), c) + poly(bar(27, 84, 70, 58, 3), c) + poly(bar(73, 84, 30, 58, 3), c)
  + rect(22, 38, 56, 5, c) + path(rectD(30, 22, 40, 16) + rectD(36, 26, 28, 8), c, true) + poly([[18, 25], [50, 4], [82, 25]], c) + rect(26, 64, 48, 3, c));

def('bu_gabled', 'GAVELHUS', 'byggnader', 2, (c) => {
  const house = (x, w, ys, h, cols) => {
    const s = w / 7, P = [[x, 94], [x, ys]];
    for (let i = 1; i <= 3; i++) P.push([x + s * i, ys - h * (i - 1)], [x + s * i, ys - h * i]);
    for (let i = 4; i <= 6; i++) P.push([x + s * i, ys - h * (7 - i)], [x + s * i, ys - h * (6 - i)]);
    P.push([x + w, ys], [x + w, 94]);
    const ww = 6, gx = (w - cols * ww) / (cols + 1);
    let d = polyD(P) + ccw(x + w / 2 - 2.5, ys - 2 * h + 2, 5, 6);
    for (let r = 0; ys + 6 + r * 13 + 10 < 80; r++) for (let k = 0; k < cols; k++) d += ccw(x + gx + k * (ww + gx), ys + 6 + r * 13, ww, 9);
    return path(d + archH(x + w / 2 - 5, 80, 10, 14), c);
  };
  return house(4, 29, 40, 8, 2) + house(35.5, 29, 30, 8, 2) + house(67, 29, 44, 8, 2);
});

def('bu_ferris', 'PARIHJUL', 'byggnader', 2, (c) => poly(bar(50, 42, 24, 93, 5), c) + poly(bar(50, 42, 76, 93, 5), c) + rect(14, 91, 72, 5, c)
  + path(ringD(50, 42, 35, 31), c, true) + Array.from({ length: 8 }, (_, i) => poly(bar(50, 42, ...polar(50, 42, 33, i * 45 + 22.5), 2.2), c)).join('')
  + Array.from({ length: 8 }, (_, i) => { const [x, y] = polar(50, 42, 35, i * 45 + 22.5); return path(`M${R1(x - 5)} ${R1(y + 2)}h10v5q0 4 -5 4q-5 0 -5 -4Z`, c) + rect(x - 0.8, y, 1.6, 2.5, c); }).join('')
  + circ(50, 42, 6, c));

def('bu_aqueduct', 'AKVEDUKT', 'byggnader', 1, (c) => path(cw(2, 12, 96, 82) + [7.1, 22.3, 37.4, 52.6, 67.7, 82.9].map((x) => archH(x, 26, 10, 20)).join('')
  + [7.6, 30.2, 52.8, 75.4].map((x) => archH(x, 54, 17, 40)).join('') + ccw(4, 15, 92, 3), c) + rect(0, 8, 100, 4, c));

def('bu_well', 'BRUNN', 'byggnader', 1, (c) => path(rectD(16, 62, 68, 32) + rectD(18, 71, 64, 2) + rectD(18, 82, 64, 2)
  + [32, 50, 68].map((x) => rectD(x, 62, 2, 9)).join('') + [24, 41, 59, 76].map((x) => rectD(x, 73, 2, 9)).join('') + [32, 50, 68].map((x) => rectD(x, 84, 2, 8)).join(''), c, true)
  + rect(20, 24, 5, 38, c) + rect(75, 24, 5, 38, c) + poly([[8, 29], [50, 5], [92, 29], [86, 31], [50, 12], [14, 31]], c) + rect(20, 36, 60, 4, c)
  + rect(49, 40, 2, 10, c) + poly([[42, 49], [58, 49], [56, 59], [44, 59]], c) + rect(80, 34, 8, 3, c) + rect(86, 34, 3, 10, c));

def('bu_tvtower', 'TV-TORN', 'byggnader', 0, (c) => poly([[45.5, 94], [54.5, 94], [52.5, 40], [47.5, 40]], c) + rect(36, 90, 28, 5, c)
  + path('M32 34Q32 25 50 25Q68 25 68 34Q68 44 50 46Q32 44 32 34Z' + rectD(35, 33, 30, 3), c, true) + rect(47.8, 8, 4.4, 18, c) + ell(50, 18, 7, 2.6, 0, c) + rect(48.75, 1, 2.5, 9, c));

// ===== FORDON
// trafikflygplan uppifrån (nosen uppåt, i rutan 100×100)
const airliner = (c) => path('M50 3Q56 3 56 15V68L50 95L44 68V15Q44 3 50 3Z', c)
  + both(poly([[44.5, 34], [4, 57], [4, 64], [44.5, 52]], c) + poly([[45, 76], [30, 88], [30, 93], [46, 88]], c) + ell(26, 52, 3.4, 7, 0, c));

def('bu_car', 'BIL', 'fordon', 1, (c) => path('M4 70V56Q4 48 12 47L28 45L38 30Q41 26 46 26H66Q71 26 74 31L83 45Q96 47 96 56V70H84A13 13 0 0 0 58 70H42A13 13 0 0 0 16 70Z'
  + polyD([[56, 30], [66, 30], [70, 32], [77, 44], [56, 44]]) + polyD([[33, 44], [41, 32], [44, 30], [52, 30], [52, 44]]) + rectD(90, 52, 4, 4), c, true)
  + wheelS(c, 29, 70, 11, 4.5, 3.5) + wheelS(c, 71, 70, 11, 4.5, 3.5));

def('bu_truck', 'LASTBIL', 'fordon', 1, (c) => path(rectD(4, 20, 58, 42) + rectD(16, 25, 2.5, 32) + rectD(31.75, 25, 2.5, 32) + rectD(47.5, 25, 2.5, 32), c, true)
  + path(polyD([[64, 32], [80, 32], [94, 50], [94, 69], [64, 69]]) + polyD([[68, 36], [78, 36], [89, 50], [68, 50]]), c, true) + rect(4, 62, 90, 7, c)
  + wheelS(c, 18, 76, 9, 4, 3) + wheelS(c, 36, 76, 9, 4, 3) + wheelS(c, 80, 76, 9, 4, 3));

def('bu_bus', 'BUSS', 'fordon', 1, (c) => path('M6 27Q6 20 13 20H88Q96 20 96 28V72H86.5A10.5 10.5 0 0 0 65.5 72H34.5A10.5 10.5 0 0 0 13.5 72H6Z'
  + grid(10, 27, 5, 1, 11.5, 15, 3, 0) + rectD(84, 27, 9, 24) + rectD(52, 49, 10, 19) + rectD(10, 49, 40, 2.4), c, true)
  + wheelS(c, 24, 73, 8.5, 4, 3) + wheelS(c, 76, 73, 8.5, 4, 3));

def('bu_tractor', 'TRAKTOR', 'fordon', 1, (c) => path(polyD([[14, 14], [46, 14], [50, 44], [14, 44]]) + polyD([[19, 19], [41, 19], [44, 39], [19, 39]]), c, true)
  + poly([[44, 44], [84, 46], [90, 66], [44, 66]], c) + rect(72, 20, 4, 26, c) + rect(70.5, 18, 7, 4, c) + rect(10, 42, 40, 4, c)
  + wheelS(c, 28, 68, 21, 7, 6) + Array.from({ length: 14 }, (_, i) => poly(bar(...polar(28, 68, 20, i * 25.7), ...polar(28, 68, 25, i * 25.7), 5), c)).join('')
  + wheelS(c, 78, 77, 12, 5, 4));

def('bu_steamtrain', 'ÅNGLOK', 'fordon', 2, (c) => path('M30 34H80Q87 34 87 46Q87 58 80 58H30Z' + archB(46, 28, 12, 6), c)
  + poly([[65, 16], [79, 16], [75, 23], [74.5, 35], [69.5, 35], [69, 23]], c) + circ(62, 9, 5, c) + circ(52, 6, 4, c) + circ(43, 5, 3, c)
  + path(cw(8, 20, 24, 40) + ccw(13, 26, 14, 12), c) + rect(5, 16, 30, 5, c) + rect(6, 58, 84, 6, c) + rect(87, 52, 6, 5, c) + poly([[84, 64], [97, 85], [84, 85]], c)
  + spokeWheel(c, 25, 74, 11, 6, 3.5, 2.2, 3) + spokeWheel(c, 51, 74, 11, 6, 3.5, 2.2, 3) + wheelS(c, 74, 78, 7, 3, 2.5) + rect(25, 72, 26, 3.5, c) + rect(2, 86, 96, 3.5, c));

def('bu_hst', 'SNABBTÅG', 'fordon', 1, (c) => g('translate(0 -6)', path('M4 36H62Q86 36 97 66V72H4Z' + grid(9, 43, 5, 1, 7.5, 8, 3.5, 0)
  + polyD([[66, 42], [75, 42], [83, 53], [66, 53]]) + rectD(6, 59, 78, 3), c, true)
  + [14, 25, 68, 79].map((x) => circ(x, 75, 4.5, c)).join('') + rect(2, 81, 96, 3.5, c)
  + rect(0, 30, 14, 2.5, c) + rect(0, 24, 22, 2.5, c)));

def('bu_tram', 'SPÅRVAGN', 'fordon', 1, (c) => path('M10 38Q10 31 17 31H83Q90 31 90 38V76H10Z' + grid(15, 37, 4, 1, 13, 15, 4.3, 0) + rectD(14, 59, 72, 3)
  + rectD(44, 59 + 6, 12, 11), c, true) + poly(bar(43, 31, 56, 20, 2.6), c) + poly(bar(56, 20, 45, 10, 2.6), c) + rect(36, 8, 26, 3, c) + rect(2, 3, 96, 2, c)
  + [24, 36, 64, 76].map((x) => circ(x, 80, 4.5, c)).join('') + rect(2, 85, 96, 3.5, c));

def('bu_bicycle', 'CYKEL', 'fordon', 1, (c) => wheelS(c, 23, 64, 19, 3.8, 3) + wheelS(c, 77, 64, 19, 3.8, 3)
  + [[23, 64, 48, 64], [23, 64, 41, 37], [41, 36, 48, 64], [42, 38, 69, 38], [48, 64, 69, 38], [68, 32, 77, 64]].map((b) => poly(bar(...b, 3.6), c)).join('')
  + ell(39, 31, 9, 3.2, 0, c) + rect(39, 31, 3, 6, c) + poly(bar(68, 33, 63, 25, 3.4), c) + poly(bar(63, 25, 55, 25, 3.4), c)
  + poly(bar(48, 64, 54, 73, 3), c) + rect(51, 72, 9, 3, c));

def('bu_motorbike', 'MOTORCYKEL', 'fordon', 1, (c) => wheelS(c, 20, 68, 15, 6, 4) + wheelS(c, 80, 68, 15, 6, 4)
  + path('M26 48Q32 40 46 41L58 42Q64 36 72 40L76 48L64 56H40Q30 56 26 48Z', c) + rect(40, 52, 22, 14, c) + poly(bar(80, 68, 70, 34, 5.5), c)
  + poly(bar(70, 34, 60, 28, 4), c) + circ(76, 42, 5, c) + poly(bar(20, 68, 40, 54, 5), c) + poly(bar(40, 66, 8, 58, 4.5), c)
  + path('M8 44Q8 38 16 38H36L34 46H12Z', c));

def('bu_plane', 'FLYGPLAN', 'fordon', 0, (c) => airliner(c));

def('bu_biplane', 'DUBBELDÄCKARE', 'fordon', 1, (c) => path('M8 50Q16 42 30 42H76Q84 44 86 50Q84 56 76 58H30Q16 58 8 50Z', c)
  + poly([[8, 50], [4, 30], [14, 30], [24, 44]], c) + rect(6, 48, 18, 4, c) + rect(34, 25, 40, 5, c) + rect(32, 58, 42, 5, c)
  + rect(41, 30, 2.4, 28, c) + rect(65, 30, 2.4, 28, c) + path('M46 42Q46 34 54 34Q60 34 60 42Z', c)
  + rect(86, 48, 4, 4, c) + ell(92, 50, 3.2, 17, 0, c) + poly(bar(46, 62, 54, 74, 2.6), c) + poly(bar(62, 62, 54, 74, 2.6), c) + wheelS(c, 54, 77, 7, 3, 2));

def('bu_heli', 'HELIKOPTER', 'fordon', 1, (c) => path('M30 46Q30 31 50 31H62Q78 31 82 47Q84 60 70 61H38Q30 61 30 52Z' + 'M64 36Q76 37 78 48H64Z' + rectD(44, 38, 14, 10), c, true)
  + poly([[33, 41], [6, 37], [6, 43], [33, 52]], c) + poly([[2, 24], [9, 24], [11, 43], [5, 43]], c) + rect(52, 22, 5, 10, c) + rect(10, 18, 86, 4.5, c)
  + rect(48, 16, 13, 6, c) + poly(bar(42, 60, 38, 74, 3), c) + poly(bar(66, 60, 70, 74, 3), c) + path('M26 73H82Q90 73 90 66L93 66Q93 77 82 77H26Z', c));

def('bu_balloon', 'LUFTBALLONG', 'fordon', 1, (c) => path('M50 3C79 3 92 24 87 45C82 61 63 69 59 76H41C37 69 18 61 13 45C8 24 21 3 50 3Z'
  + 'M35 9Q23 38 44 73L46.5 73Q27 38 38 8Z' + 'M65 9Q77 38 56 73L53.5 73Q73 38 62 8Z' + rectD(16, 40, 68, 3), c, true)
  + poly(bar(42, 76, 43.5, 85, 1.8), c) + poly(bar(58, 76, 56.5, 85, 1.8), c) + path(rectD(40, 84, 20, 12) + rectD(42, 87, 16, 2), c, true));

def('bu_airship', 'LUFTSKEPP', 'fordon', 1, (c) => path(ellD(52, 40, 44, 21) + rectD(32, 23, 2.4, 34) + rectD(62, 21.5, 2.4, 37), c, true)
  + poly([[16, 40], [2, 20], [12, 20], [26, 33]], c) + poly([[16, 40], [2, 60], [12, 60], [26, 47]], c) + rect(42, 59, 2.4, 8, c) + rect(58, 59, 2.4, 8, c)
  + path('M36 66H66Q68 66 68 70Q66 78 60 78H42Q36 78 34 70Q34 66 36 66Z' + grid(41, 69, 3, 1, 5, 4, 3, 0), c, true) + rect(30, 70, 4, 3, c) + ell(28, 71.5, 1.6, 6, 0, c));

def('bu_rocket', 'RAKET', 'fordon', 1, (c) => path('M50 2Q66 18 64 46V72H36V46Q34 18 50 2Z' + circD(50, 34, 7) + rectD(36, 56, 28, 2.5), c, true)
  + both(poly([[36, 50], [20, 70], [20, 82], [36, 72]], c)) + poly([[40, 72], [60, 72], [57, 78], [43, 78]], c)
  + path('M42 80H58Q60 90 50 99Q40 90 42 80Z' + 'M47 82H53Q54 88 50 93Q46 88 47 82Z', c, true));

def('bu_satellite', 'SATELLIT', 'fordon', 1, (c) => g('rotate(-30 50 50)', path(rectD(40, 38, 20, 24) + rectD(44, 42, 12, 3) + rectD(44, 55, 12, 3), c, true)
  + path(rectD(3, 40, 33, 20) + grid(6, 43, 3, 2, 8, 6, 2, 2), c, true) + path(rectD(64, 40, 33, 20) + grid(67, 43, 3, 2, 8, 6, 2, 2), c, true)
  + rect(36, 48, 4, 4, c) + rect(60, 48, 4, 4, c) + path('M34 30Q50 42 66 30Z', c) + rect(49, 22, 2.4, 16, c) + circ(50, 21, 3, c) + rect(48, 62, 4, 6, c)));

def('bu_shuttle', 'RYMDFÄRJA', 'fordon', 1, (c) => path('M50 3Q58 13 58 34L60 54L91 79L91 88L60 86L58 92H42L40 86L9 88L9 79L40 54L42 34Q42 13 50 3Z'
  + polyD([[46, 14], [49, 12], [49, 19], [45, 19]]) + polyD([[54, 14], [51, 12], [51, 19], [55, 19]]) + rectD(48.8, 32, 2.4, 46) + polyD([[64, 79], [84, 82], [84, 85], [64, 83]]) + polyD([[36, 79], [16, 82], [16, 85], [36, 83]]), c, true)
  + [43, 50, 57].map((x) => poly([[x - 3, 92], [x + 3, 92], [x + 4, 97], [x - 4, 97]], c)).join(''));

def('bu_canoe', 'KANOT', 'fordon', 1, (c) => path('M2 54Q50 74 98 54Q94 62 86 66Q50 80 14 66Q6 62 2 54Z', c) + circ(54, 30, 6.5, c)
  + path('M45 60Q44 40 54 39Q64 40 63 60Z', c) + poly(bar(72, 20, 40, 82, 3.4), c) + ell(38, 85, 4, 9, 27, c) + path(wave(4, 96, 88, 1.8, 16, 3.2), c));

def('bu_wagon', 'TÄCKT VAGN', 'fordon', 1, (c) => path('M18 54Q13 30 22 22Q50 13 78 22Q87 30 82 54Z' + rectD(34.5, 22, 3, 29) + rectD(48.5, 20, 3, 31) + rectD(62.5, 22, 3, 29), c, true)
  + rect(12, 54, 76, 13, c) + poly(bar(86, 63, 98, 72, 3), c) + spokeWheel(c, 27, 75, 14, 8, 3.6, 2.4, 3.5) + spokeWheel(c, 73, 75, 14, 8, 3.6, 2.4, 3.5));

def('bu_signpost', 'VÄGVISARE', 'fordon', 0, (c) => rect(46, 14, 8, 78, c) + rect(43, 10, 14, 5, c)
  + path(polyD([[54, 20], [84, 20], [95, 30], [84, 40], [54, 40]]) + rectD(60, 28.5, 22, 3), c, true)
  + path(polyD([[46, 46], [16, 46], [5, 56], [16, 66], [46, 66]]) + rectD(18, 54.5, 22, 3), c, true) + path('M22 96Q50 82 78 96Z', c));

def('bu_road', 'VÄG', 'fordon', 0, (c) => {
  const w = (y) => 1.2 + ((y - 30) / 64) * 7;
  const dash = (a, b) => polyD([[50 - w(a) / 2, a], [50 + w(a) / 2, a], [50 + w(b) / 2, b], [50 - w(b) / 2, b]]);
  return path(polyD([[44, 30], [56, 30], [96, 94], [4, 94]]) + dash(33, 37) + dash(42, 50) + dash(57, 69) + dash(77, 93), c, true)
    + path('M32 30A18 18 0 0 1 68 30Z', c) + rect(2, 28, 96, 3, c) + [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = 180 + 18 + i * 24; return poly([polar(50, 30, 21, a - 4.5), polar(50, 30, 29, a), polar(50, 30, 21, a + 4.5)], c); }).join('');
});

def('bu_worldtrip', 'JORDEN RUNT', 'fordon', 1, (c) => {
  let o = path(ringD(42, 58, 34, 29.5) + ellD(42, 58, 13, 29.5) + ellD(42, 58, 9, 29.5), c, true) + rect(8, 56, 68, 4, c) + rect(14, 41, 56, 3, c) + rect(14, 74, 56, 3, c);
  const P0 = [6, 30], P1 = [30, -6], P2 = [74, 16];
  for (let i = 0; i < 6; i++) { const a = qPt(P0, P1, P2, i / 6 + 0.02), b = qPt(P0, P1, P2, i / 6 + 0.1); o += poly(bar(...a, ...b, 3.2), c); }
  return o + g('translate(83 21) rotate(115) scale(0.27) translate(-50 -50)', airliner(c));
});

def('bu_parachute', 'FALLSKÄRM', 'fordon', 1, (c) => path('M5 40Q6 4 50 4Q94 4 95 40Q87 34 79 40Q71 34 64.5 40Q57 34 50 40Q43 34 35.5 40Q29 34 21 40Q13 34 5 40Z'
  + 'M34 9Q26 22 25 34L28 34Q30 22 37 9Z' + 'M66 9Q74 22 75 34L72 34Q70 22 63 9Z' + rectD(48.8, 8, 2.4, 26), c, true)
  + poly(bar(6, 40, 45, 70, 1.8), c) + poly(bar(35, 38, 47, 70, 1.8), c) + poly(bar(65, 38, 53, 70, 1.8), c) + poly(bar(94, 40, 55, 70, 1.8), c)
  + circ(50, 66, 5.5, c) + path('M43 72H57L55.5 86H44.5Z', c) + poly(bar(47, 85, 43, 96, 3.6), c) + poly(bar(53, 85, 57, 96, 3.6), c)
  + poly(bar(44, 73, 40, 64, 3), c) + poly(bar(56, 73, 60, 64, 3), c));

def('bu_scooter', 'SPARKCYKEL', 'fordon', 0, (c) => wheelS(c, 18, 82, 9, 4, 3) + wheelS(c, 82, 82, 9, 4, 3) + rect(16, 72, 56, 6, c)
  + poly(bar(70, 75, 82, 82, 4.5), c) + poly(bar(82, 82, 71, 16, 5), c) + rect(58, 12, 24, 5.5, c) + path('M8 82Q8 70 22 70L22 75Q13 75 13 82Z', c));

def('bu_cablecar', 'LINBANA', 'fordon', 1, (c) => poly(bar(0, 14, 100, 34, 3), c) + poly(bar(0, 6, 100, 26, 1.6), c) + circ(45, 22.5, 3.6, c) + circ(55, 24.5, 3.6, c)
  + rect(48.5, 24, 3, 16, c) + rect(40, 38, 20, 4, c)
  + path('M28 46Q28 42 34 42H66Q72 42 72 46L76 86Q76 92 70 92H30Q24 92 24 86Z' + grid(31, 48, 3, 1, 10, 14, 3, 0) + rectD(28, 68, 44, 2.6), c, true));

def('bu_steering', 'RATT', 'fordon', 1, (c) => path(ringD(50, 50, 46, 38), c, true) + path(circD(50, 50, 12) + circD(50, 50, 5), c, true)
  + poly([[38, 48], [8, 44], [8, 56], [38, 56]], c) + poly([[62, 48], [92, 44], [92, 56], [62, 56]], c) + poly([[45, 60], [55, 60], [57, 90], [43, 90]], c));

def('bu_trafficlight', 'TRAFIKLJUS', 'fordon', 0, (c) => path('M30 12Q30 4 38 4H62Q70 4 70 12V82Q70 90 62 90H38Q30 90 30 82Z' + circD(50, 22, 9) + circD(50, 47, 9) + circD(50, 72, 9), c, true)
  + circ(50, 22, 6, c) + path(ringD(50, 47, 6, 4.5), c, true) + path(ringD(50, 72, 6, 4.5), c, true)
  + both(poly([[30, 14], [18, 14], [30, 28]], c) + poly([[30, 39], [18, 39], [30, 53]], c) + poly([[30, 64], [18, 64], [30, 78]], c)) + rect(45, 90, 10, 8, c));

def('bu_suitcase', 'RESVÄSKA', 'fordon', 0, (c) => path('M14 32Q14 26 20 26H80Q86 26 86 32V82Q86 88 80 88H20Q14 88 14 82Z' + rectD(28, 30, 4, 54) + rectD(68, 30, 4, 54), c, true)
  + path('M36 26V16Q36 10 42 10H58Q64 10 64 16V26H58V16H42V26Z', c) + circ(24, 92, 4, c) + circ(76, 92, 4, c));

def('bu_caravan', 'HUSVAGN', 'fordon', 1, (c) => path('M8 34Q8 20 24 20H70Q86 20 88 40L90 66H8Z' + rectD(16, 30, 22, 14) + rectD(66, 32, 6, 34) + rectD(50, 34, 10, 6), c, true)
  + poly(bar(88, 62, 98, 66, 3), c) + rect(94, 66, 3, 10, c) + wheelS(c, 34, 70, 11, 4.5, 3.5));

// ===== HANTVERK & ARBETE
// lodräta verktyg (mitt x = 50) som kan vridas och korsas
const hammerEl = (c) => poly([[28, 8], [70, 8], [75, 12], [75, 20], [70, 24], [28, 24], [15, 31], [21, 16], [15, 2]], c) + path('M45 24H55V90Q55 96 50 96Q45 96 45 90Z', c);
const chiselEl = (c) => poly([[46, 4], [54, 9], [54, 54], [46, 54]], c) + path('M44 54H56V60H58V91Q58 96 50 96Q42 96 42 91V60H44Z', c);
const jawPts = (cx, cy, r, hw, depth) => {
  const a0 = -90 + Math.asin(hw / r) * 180 / Math.PI, a1 = 270 - Math.asin(hw / r) * 180 / Math.PI, P = [];
  for (let i = 0; i <= 24; i++) P.push(polar(cx, cy, r, a0 + ((a1 - a0) * i) / 24));
  return [...P, [cx - hw, depth], [cx + hw, depth]];
};
const hexPts = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => polar(cx, cy, r, i * 60));
const wrenchEl = (c) => poly(jawPts(50, 17, 14, 5.5, 16), c) + rect(45, 26, 10, 52, c) + path(circD(50, 84, 12) + polyD(hexPts(50, 84, 6.5)), c, true);
const screwEl = (c) => path('M40 7Q40 2 45 2H55Q60 2 60 7V44Q60 50 54 52H46Q40 50 40 44Z' + rectD(44, 9, 3, 34) + rectD(53, 9, 3, 34), c, true)
  + rect(43.5, 52, 13, 5, c) + rect(47, 57, 6, 31, c) + poly([[47, 88], [53, 88], [52, 97], [48, 97]], c);
const cross2 = (a, b, s = 0.85) => g(`rotate(-38 50 50) translate(50 50) scale(${s}) translate(-50 -50)`, a) + g(`rotate(38 50 50) translate(50 50) scale(${s}) translate(-50 -50)`, b);

def('bu_hammerchisel', 'HAMMARE OCH MEJSEL', 'hantverk', 1, (c) => cross2(hammerEl(c), chiselEl(c)));
def('bu_wrench', 'SKRUVNYCKEL', 'hantverk', 0, (c) => g('rotate(45 50 50) translate(50 50) scale(1.05) translate(-50 -50)', wrenchEl(c)));
def('bu_screwdriver', 'SKRUVMEJSEL', 'hantverk', 0, (c) => g('rotate(40 50 50)', screwEl(c)));
def('bu_tools', 'KORSADE VERKTYG', 'hantverk', 1, (c) => cross2(wrenchEl(c), screwEl(c)));

def('bu_saw', 'SÅG', 'hantverk', 1, (c) => poly([[4, 48], [66, 34], [66, 62], [4, 62]], c)
  + Array.from({ length: 14 }, (_, i) => { const x = 4 + i * 4.4; return poly([[x, 61], [x + 4.4, 61], [x + 1.5, 67]], c); }).join('')
  + path('M62 26H88Q96 26 96 34V72Q96 80 88 80H70Q63 80 62 72Z' + 'M71 36H86V68H74Z', c, true));

def('bu_trowel', 'MURSLEV', 'hantverk', 0, (c) => g('rotate(35 50 50)', path('M50 3Q60 18 74 52Q76 58 70 58H30Q24 58 26 52Q40 18 50 3Z', c)
  + poly(bar(50, 56, 50, 68, 4), c) + path('M44 66H56V92Q56 97 50 97Q44 97 44 92Z', c)));

def('bu_brush', 'PENSEL', 'hantverk', 0, (c) => g('rotate(35 50 50)', path('M39 34Q38 14 50 2Q62 14 61 34Z', c)
  + path(rectD(38, 34, 24, 14) + rectD(38, 39.5, 24, 2.5), c, true) + path('M42 48H58L55 90Q50 98 45 90Z', c)));

def('bu_palette', 'PALETT', 'hantverk', 1, (c) => path('M50 8C76 8 96 24 96 46C96 62 84 66 74 62C64 58 57 66 61 76C65 88 56 94 44 92C20 88 4 70 4 48C4 24 24 8 50 8Z'
  + circD(28, 34, 7) + circD(50, 24, 7) + circD(72, 28, 7) + circD(84, 46, 5.5) + circD(18, 56, 6) + circD(38, 72, 8), c, true));

def('bu_scissors', 'SAX', 'hantverk', 1, (c) => both(poly([[26, 3], [32, 4], [55, 46], [49, 52]], c) + poly(bar(50, 48, 62, 66, 6.5), c)
  + path(ringD(66, 77, 13, 7.5), c, true)) + circ(50, 48, 4.5, c));

def('bu_needle', 'NÅL OCH TRÅD', 'hantverk', 1, (c) => g('rotate(40 50 50)', path('M50 4Q54 4 54 12V80L50 96L46 80V12Q46 4 50 4Z' + ellD(50, 14, 1.5, 5), c, true))
  + curveS(c, [74, 22], [100, 46], [66, 62], 3) + curveS(c, [66, 62], [34, 80], [14, 60], 3) + curveS(c, [14, 60], [4, 46], [18, 40], 3));

def('bu_sewing', 'SYMASKIN', 'hantverk', 2, (c) => path('M14 30Q14 20 24 20H78Q88 20 88 30V80H68V38H32V56H14Z' + rectD(40, 26, 22, 4), c, true)
  + rect(4, 80, 92, 9, c) + rect(10, 89, 8, 5, c) + rect(82, 89, 8, 5, c) + rect(20.5, 56, 3, 14, c) + rect(16, 68, 12, 3, c)
  + path(ringD(90, 38, 9, 4), c, true) + rect(46, 12, 3.5, 9, c) + path(rectD(41, 6, 14, 7) + rectD(41, 8.5, 14, 2), c, true));

def('bu_spinning', 'SPINNROCK', 'hantverk', 2, (c) => spokeWheel(c, 36, 40, 29, 10, 4, 2.2, 5) + poly(bar(8, 78, 94, 68, 6), c)
  + poly(bar(28, 75, 36, 40, 4), c) + poly(bar(44, 74, 36, 40, 4), c) + poly(bar(14, 78, 8, 97, 4.5), c) + poly(bar(88, 70, 94, 97, 4.5), c) + poly(bar(52, 74, 56, 97, 4.5), c)
  + rect(78, 36, 4.5, 33, c) + rect(70, 32, 22, 5, c) + poly(bar(66, 27, 97, 27, 3), c) + ell(84, 27, 6, 4, 0, c) + poly(bar(36, 11, 82, 29, 1.6), c));

def('bu_loom', 'VÄVSTOL', 'hantverk', 2, (c) => rect(8, 4, 8, 92, c) + rect(84, 4, 8, 92, c) + rect(8, 6, 84, 7, c) + rect(8, 80, 84, 7, c)
  + Array.from({ length: 10 }, (_, i) => rect(20.5 + i * 6.4, 13, 2.2, 45, c)).join('') + rect(14, 52, 72, 4, c)
  + path(rectD(16, 58, 68, 22) + [0, 1].map((r) => Array.from({ length: 6 }, (_, k) => rectD(20 + k * 10.6 + (r ? 5.3 : 0), 61 + r * 8, 4.5, 4)).join('')).join(''), c, true)
  + poly([[28, 34], [38, 29], [62, 29], [72, 34], [62, 39], [38, 39]], c));

def('bu_pottery', 'KRUKMAKARHJUL', 'hantverk', 1, (c) => path('M38 6H62V12Q56 14 58 20Q76 32 74 50Q72 62 60 66H40Q28 62 26 50Q24 32 42 20Q44 14 38 12Z' + rectD(28, 42, 44, 3), c, true)
  + ell(50, 72, 42, 7, 0, c) + poly([[44, 78], [56, 78], [60, 90], [40, 90]], c) + ell(50, 92, 28, 4.5, 0, c));

def('bu_plough', 'PLOG', 'hantverk', 2, (c) => poly(bar(10, 50, 62, 64, 5), c) + poly(bar(56, 67, 88, 22, 4.5), c) + poly(bar(86, 21, 96, 25, 4), c)
  + poly(bar(68, 66, 94, 34, 3.5), c) + path('M44 61L66 58L76 80L34 84Q40 72 44 61Z', c) + poly(bar(11, 52, 14, 72, 3.5), c)
  + spokeWheel(c, 14, 74, 11, 6, 3, 2, 2.5) + path(wave(2, 98, 89, 1.6, 14, 3.5), c));

def('bu_scythe', 'LIE', 'hantverk', 1, (c) => curveS(c, [76, 96], [62, 50], [40, 8], 4.5) + path('M44 4Q18 4 2 30Q22 16 44 14Z', c)
  + poly(bar(52, 54, 64, 48, 4.5), c) + poly(bar(63, 76, 76, 71, 4.5), c));

def('bu_sickle', 'SKÄRA', 'hantverk', 1, (c) => path('M36 72Q8 52 22 26Q38 2 70 10Q86 15 90 28Q80 18 66 18Q44 20 36 40Q30 56 42 68Z', c)
  + poly(bar(38, 70, 32, 76, 6), c) + path('M28 72L38 80L22 97Q18 99 15 96Q13 93 16 89Z', c));

def('bu_pitchfork', 'HÖGAFFEL', 'hantverk', 0, (c) => g('rotate(20 50 50) translate(50 50) scale(0.93) translate(-50 -50)', rect(47.5, 40, 5, 57, c) + path('M30 44Q30 36 50 36Q70 36 70 44V48Q70 42 50 42Q30 42 30 48Z', c)
  + rect(47.5, 8, 5, 34, c) + poly(bar(32.5, 44, 30, 8, 4.5), c) + poly(bar(67.5, 44, 70, 8, 4.5), c)
  + poly([[47.5, 8], [52.5, 8], [50, 2]], c) + poly([[27.8, 8], [32.2, 8], [29.5, 1]], c) + poly([[67.8, 8], [72.2, 8], [70.5, 1]], c)));

def('bu_shovel', 'SPADE', 'hantverk', 0, (c) => g('rotate(25 50 50)', path('M38 3H62V17H55V21H45V17H38Z' + 'M43 7H57V13H43Z', c, true) + rect(46.5, 20, 7, 42, c)
  + path('M33 58H67V80Q67 90 50 97Q33 90 33 80Z', c)));

def('bu_rake', 'KRATTA', 'hantverk', 0, (c) => g('rotate(-15 50 50)', rect(47.5, 3, 5, 72, c) + rect(14, 74, 72, 6, c)
  + Array.from({ length: 10 }, (_, i) => rect(15.5 + i * 7.3, 80, 3, 14, c)).join('')));

def('bu_wateringcan', 'VATTENKANNA', 'hantverk', 1, (c) => path('M22 42Q22 36 28 36H64Q70 36 70 42V86Q70 92 64 92H28Q22 92 22 86Z' + rectD(26, 50, 40, 3), c, true)
  + path('M26 36Q26 12 46 12Q64 12 64 36H58Q58 18 46 18Q32 18 32 36Z', c) + poly(bar(66, 78, 88, 40, 6.5), c) + poly([[80, 34], [94, 26], [99, 38], [90, 44]], c)
  + ell(93, 52, 2, 3.5, 0, c) + ell(87, 58, 2, 3.5, 0, c) + ell(96, 64, 2, 3.5, 0, c));

def('bu_bucket', 'HINK', 'hantverk', 0, (c) => path(polyD([[18, 40], [82, 40], [74, 94], [26, 94]]) + polyD([[21.5, 55], [78.5, 55], [78, 58], [22, 58]]) + polyD([[23.5, 76], [76.5, 76], [76, 79], [24, 79]]), c, true)
  + rect(14, 34, 72, 7, c) + path('M14 38Q14 4 50 4Q86 4 86 38H80Q80 10 50 10Q20 10 20 38Z', c));

def('bu_beehive', 'BIKUPA', 'hantverk', 1, (c) => {
  const band = (y, hw) => `M${R1(50 - hw)} ${y}h${R1(2 * hw)}a5.5 5.5 0 0 1 0 11h${R1(-2 * hw)}a5.5 5.5 0 0 1 0 -11Z`;
  return path(band(81, 35) + archH(43, 84, 14, 8), c, true)
    + [[68.5, 34], [56, 31], [43.5, 26], [31, 19]].map(([y, hw]) => path(band(y, hw), c)).join('') + path('M38 30Q40 16 50 16Q60 16 62 30Z', c) + rect(6, 92, 80, 4, c)
    + ell(86, 22, 5.5, 4, 0, c) + ell(83, 15, 3, 5, -25, c) + ell(89, 15, 3, 5, 25, c);
});

def('bu_barrel', 'TUNNA', 'hantverk', 1, (c) => path('M24 6H76Q88 50 76 94H24Q12 50 24 6Z' + rectD(22, 19, 56, 3.5) + rectD(22, 78, 56, 3.5)
  + rectD(36, 26, 2.5, 48) + rectD(61.5, 26, 2.5, 48) + rectD(48.75, 26, 2.5, 48), c, true));

def('bu_bread', 'BRÖD', 'hantverk', 0, (c) => path('M6 64Q4 34 30 28Q50 22 70 28Q96 34 94 64Q94 76 80 76H20Q6 76 6 64Z'
  + polyD(bar(22, 56, 32, 38, 4)) + polyD(bar(42, 54, 52, 35, 4)) + polyD(bar(62, 55, 72, 37, 4)), c, true) + rect(8, 82, 84, 4, c));

def('bu_cheese', 'OST', 'hantverk', 0, (c) => path(polyD([[4, 44], [66, 18], [96, 44]]) + ellD(62, 33, 6, 3.5), c, true)
  + path(rectD(4, 48, 92, 38) + circD(22, 62, 6) + circD(44, 74, 4.5) + circD(68, 60, 7.5) + circD(86, 77, 4) + circD(30, 79, 3), c, true));

def('bu_fishingrod', 'METSPÖ', 'hantverk', 1, (c) => curveS(c, [6, 96], [30, 50], [46, 38], 5) + curveS(c, [46, 38], [64, 24], [92, 8], 3)
  + path(circD(26, 70, 8) + circD(26, 70, 3), c, true) + poly(bar(26, 70, 33, 77, 2.5), c) + rect(90.8, 8, 1.6, 64, c) + ell(91.6, 48, 3.5, 6, 0, c)
  + path('M90.8 72H92.4V82Q92.4 90 86 90Q80 90 80 84L83 84Q83 87 86 87Q89.5 87 89.5 82V72Z', c) + poly([[80, 84], [83, 84], [79.5, 79]], c));

def('bu_lantern', 'LYKTA', 'hantverk', 1, (c) => path(ringD(50, 9, 6.5, 3), c, true) + poly([[30, 27], [50, 14], [70, 27]], c) + rect(28, 26, 44, 5, c)
  + path(rectD(32, 31, 36, 49) + rectD(37, 35, 26, 41), c, true) + path('M50 46Q57 55 55 63Q53 70 50 70Q47 70 45 63Q43 55 50 46Z', c)
  + rect(26, 80, 48, 6, c) + rect(33, 86, 34, 7, c));

def('bu_candle', 'LJUS', 'hantverk', 0, (c) => path('M38 38Q38 34 44 34H56Q62 34 62 38V86H38Z' + rectD(42, 38, 3, 30), c, true) + rect(49, 26, 2, 9, c)
  + path('M50 4Q60 14 58 22Q56 28 50 28Q44 28 42 22Q40 14 50 4Z' + 'M50 14Q54 19 53 22Q52 25 50 25Q48 25 47 22Q46 19 50 14Z', c, true)
  + ell(50, 88, 30, 6, 0, c) + path(ringD(84, 84, 8, 4), c, true));

def('bu_keyring', 'NYCKELKNIPPA', 'hantverk', 1, (c) => {
  const key = (k) => path(circD(50, 46, 9) + circD(50, 46, 4.5), c, true) + rect(47.5, 54, 5, 38, c) + rect(52.5, 76, 9, 4.5, c) + rect(52.5, 84, 7, 4.5, c);
  return path(ringD(50, 22, 18, 13), c, true) + g('rotate(32 50 38)', key()) + key() + g('rotate(-32 50 38)', key());
});

def('bu_padlock', 'HÄNGLÅS', 'hantverk', 0, (c) => path('M27 48V30Q27 7 50 7Q73 7 73 30V48H63V30Q63 17 50 17Q37 17 37 30V48Z', c)
  + path('M16 50Q16 44 22 44H78Q84 44 84 50V88Q84 94 78 94H22Q16 94 16 88Z' + 'M46.5 68A7 7 0 1 1 53.5 68L56 82H44Z', c, true));

def('bu_gears', 'KUGGHJULSPAR', 'hantverk', 1, (c) => {
  const gear = (cx, cy, R, r, n, hole, rot) => {
    const step = 360 / n, P = [];
    for (let i = 0; i < n; i++) { const a = rot + i * step; P.push(polar(cx, cy, r, a - step * 0.33), polar(cx, cy, R, a - step * 0.18), polar(cx, cy, R, a + step * 0.18), polar(cx, cy, r, a + step * 0.33)); }
    return path(polyD(P) + circD(cx, cy, hole), c, true);
  };
  return gear(38, 60, 33, 26, 12, 11, 0) + gear(75.5, 31, 20, 14.5, 8, 6, 12);
});

def('bu_ladder', 'STEGE', 'hantverk', 0, (c) => poly(bar(24, 97, 33, 3, 6), c) + poly(bar(76, 97, 67, 3, 6), c)
  + [14, 28, 42, 56, 70, 84].map((y) => { const k = (97 - y) / 94 * 9; return rect(24 + k, y, 52 - 2 * k, 5, c); }).join(''));

def('bu_square', 'VINKELHAKE', 'hantverk', 0, (c) => path(polyD([[8, 6], [24, 6], [24, 76], [94, 76], [94, 92], [8, 92]])
  + [12, 22, 32, 42, 52, 62].map((y, i) => rectD(18, y, 6 - (i % 2 ? 0 : 0), 2)).join('') + [32, 42, 52, 62, 72, 82].map((x) => rectD(x, 76, 2, 6)).join(''), c, true));

def('bu_spool', 'TRÅDRULLE', 'hantverk', 1, (c) => ell(50, 14, 34, 9, 0, c) + ell(50, 86, 34, 9, 0, c)
  + path(rectD(24, 16, 52, 68) + [26, 38, 50, 62].map((y) => polyD([[26, y + 6], [74, y], [74, y + 2.6], [26, y + 8.6]])).join(''), c, true)
  + curveS(c, [74, 70], [92, 74], [88, 92], 2.6));

def('bu_toolbox', 'VERKTYGSLÅDA', 'hantverk', 0, (c) => path('M30 34V22Q30 14 38 14H62Q70 14 70 22V34H63V22H37V34Z', c)
  + path(rectD(6, 34, 88, 56) + rectD(6, 52, 88, 3) + rectD(44, 47, 12, 13), c, true) + rect(46.5, 49.5, 7, 8, c));

// ===== SPORT & LEK
def('bu_football', 'FOTBOLL', 'sport', 1, (c) => {
  let o = path(ringD(50, 50, 46, 41), c, true) + poly(Array.from({ length: 5 }, (_, i) => polar(50, 50, 15, i * 72 - 90)), c);
  for (let i = 0; i < 5; i++) {
    const a = i * 72 - 90, b = a + 36;
    o += poly(bar(...polar(50, 50, 14, a), ...polar(50, 50, 28, a), 3.2), c) + poly(bar(...polar(50, 50, 28, a), ...polar(50, 50, 33, a + 22), 3.2), c)
      + poly(bar(...polar(50, 50, 28, a), ...polar(50, 50, 33, a - 22), 3.2), c) + circ(...polar(50, 50, 28, a), 1.6, c)
      + poly([polar(50, 50, 32, b - 14), polar(50, 50, 32, b + 14), polar(50, 50, 43, b + 24), polar(50, 50, 43, b - 24)], c);
  }
  return o;
});

def('bu_basketball', 'BASKETBOLL', 'sport', 0, (c) => path(ringD(50, 50, 46, 41), c, true) + rect(47.5, 5, 5, 90, c) + rect(5, 47.5, 90, 5, c)
  + curveS(c, [20, 14], [42, 50], [20, 86], 4.5) + curveS(c, [80, 14], [58, 50], [80, 86], 4.5));

def('bu_tennis', 'TENNIS', 'sport', 1, (c) => {
  const hx = 50, hy = 31, rx = 20, ry = 26;
  let s = '';
  for (let x = hx - 14; x <= hx + 14.1; x += 7) { const h = ry * Math.sqrt(1 - ((x - hx) / rx) ** 2); s += rect(x - 0.9, hy - h, 1.8, 2 * h, c); }
  for (let y = hy - 21; y <= hy + 21.1; y += 7) { const w = rx * Math.sqrt(1 - ((y - hy) / ry) ** 2); s += rect(hx - w, y - 0.9, 2 * w, 1.8, c); }
  return g('rotate(-35 50 50) translate(0 -2)', path(ellD(hx, hy, 25, 31) + ellD(hx, hy, rx, ry), c, true) + s + poly([[44, 60], [56, 60], [53, 70], [47, 70]], c)
    + path('M46 70H54V94Q54 98 50 98Q46 98 46 94Z', c)) + path(circD(80, 80, 12) + 'M70 73Q80 80 70 87L71.5 89Q83 80 71.5 71Z', c, true);
});

def('bu_hockey', 'ISHOCKEY', 'sport', 1, (c) => both(poly(bar(14, 4, 60, 76, 6.5), c) + poly([[55.5, 71], [62.5, 78], [86, 80], [88, 85], [85, 90], [60, 90], [54, 84]], c))
  + path('M36 13Q36 8 50 8Q64 8 64 13V19Q64 24 50 24Q36 24 36 19Z', c));

def('bu_skis', 'SKIDOR', 'sport', 1, (c) => {
  const ski = path('M46.5 16Q46 4 52 2Q55 6 53.5 16V97H46.5Z', c) + rect(43, 54, 14, 8, c);
  const pole = rect(48.7, 10, 2.6, 82, c) + rect(47.5, 4, 5, 12, c) + path(ringD(50, 84, 7, 4), c, true);
  return g('rotate(-40 50 52)', pole) + g('rotate(40 50 52)', pole) + g('rotate(-18 50 52)', ski) + g('rotate(18 50 52)', ski);
});

def('bu_skijump', 'BACKHOPP', 'sport', 2, (c) => poly(bar(38, 56, 66, 30, 11), c) + circ(73, 22, 8, c) + poly(bar(60, 37, 38, 50, 5), c)
  + poly(bar(40, 55, 26, 64, 9), c) + poly(bar(8, 66, 88, 34, 4), c) + poly(bar(12, 74, 94, 50, 4), c)
  + path('M2 98Q36 74 98 86V98Z', c) + polyS(starPts(5, 6, 2.4, 16, 16), c));

def('bu_skate', 'SKRIDSKO', 'sport', 1, (c) => path('M24 8H50V42Q50 50 58 52L80 58Q92 62 92 72V78H20V12Q20 8 24 8Z' + circD(40, 22, 2.2) + circD(40, 32, 2.2) + circD(46, 42, 2.2) + circD(54, 50, 2.2)
  + rectD(22, 70, 68, 2.5), c, true) + rect(26, 78, 7, 8, c) + rect(78, 78, 7, 8, c) + path('M14 86H90Q96 86 98 80L99 82Q98 92 90 92H14Z', c));

def('bu_golf', 'GOLF', 'sport', 0, (c) => rect(40, 6, 3.5, 78, c) + poly([[43.5, 6], [78, 17], [43.5, 29]], c)
  + path(ellD(50, 86, 47, 9) + ellD(41.7, 85, 6, 2.4), c, true) + path(circD(70, 70, 6) + circD(68, 68, 1) + circD(72, 70, 1) + circD(69, 72.5, 1), c, true));

def('bu_trophy', 'POKAL', 'sport', 1, (c) => path('M27 6H73V28Q73 52 50 56Q27 52 27 28Z' + `M${starPts(5, 11, 4.4, 50, 28)}Z`, c, true)
  + both(path('M28 12H16Q7 12 7 23Q8 40 29 45L30 39Q14 35 13.5 23Q13.5 18 18 18H28Z', c)) + poly([[46, 55], [54, 55], [57, 70], [43, 70]], c)
  + rect(36, 70, 28, 6, c) + path(rectD(26, 76, 48, 18) + rectD(34, 82, 32, 6), c, true));

def('bu_medal', 'MEDALJ', 'sport', 1, (c) => both(poly([[20, 3], [37, 3], [57, 45], [45, 50]], c)) + path(circD(50, 68, 28) + circD(50, 68, 23), c, true)
  + polyS(starPts(5, 17, 7, 50, 69), c) + rect(42, 37, 16, 6, c));

def('bu_winner', 'SEGRARE', 'sport', 1, (c) => both(sprig(c, [42, 94], [2, 66], [24, 13], { n: 7, len: 12, wid: 4, ang: 38, w: 3 }))
  + poly([[43, 30], [56, 24], [56, 70], [64, 70], [64, 77], [37, 77], [37, 70], [46, 70], [46, 38], [40, 40]], c));

def('bu_knight', 'SPRINGARE', 'sport', 2, (c) => path('M30 82C30 70 40 62 46 52C38 52 31 57 25 57C18 57 13 50 18 44L35 24C38 18 42 14 47 12L49 3L56 11C71 15 79 30 79 48C79 62 73 72 73 82Z'
  + circD(45, 27, 3) + polyD([[60, 22], [70, 40], [66, 40], [57, 24]]), c, true) + rect(22, 82, 56, 6, c) + rect(17, 89, 66, 7, c));

def('bu_king', 'SCHACKKUNG', 'sport', 1, (c) => rect(47, 2, 6, 16, c) + rect(41, 6, 18, 6, c) + path('M29 28Q50 14 71 28L63 46H37Z', c) + rect(33, 46, 34, 6, c)
  + poly([[39, 52], [61, 52], [65, 80], [35, 80]], c) + rect(28, 80, 44, 6, c) + rect(22, 87, 56, 8, c));

def('bu_rook', 'SCHACKTORN', 'sport', 1, (c) => path(cw(26, 8, 12, 14) + cw(44, 8, 12, 14) + cw(62, 8, 12, 14) + cw(26, 20, 48, 10) + polyD([[34, 30], [66, 30], [64, 76], [36, 76]])
  + ccw(46, 38, 8, 12), c) + rect(28, 76, 44, 6, c) + rect(22, 83, 56, 10, c));

def('bu_dice', 'TÄRNINGAR', 'sport', 1, (c) => {
  const die = (x, y, s, pips) => path(`M${x + 6} ${y}H${x + s - 6}Q${x + s} ${y} ${x + s} ${y + 6}V${y + s - 6}Q${x + s} ${y + s} ${x + s - 6} ${y + s}H${x + 6}Q${x} ${y + s} ${x} ${y + s - 6}V${y + 6}Q${x} ${y} ${x + 6} ${y}Z`
    + pips.map(([px, py]) => circD(x + px * s, y + py * s, s * 0.09)).join(''), c, true);
  return die(4, 42, 52, [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]]) + g('rotate(18 74 27)', die(56, 9, 36, [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]]));
});

def('bu_kite', 'PAPPERSDRAKE', 'sport', 1, (c) => {
  const T = [52, 3], R = [82, 28], B = [46, 66], L = [20, 32], X = [51, 30];
  const hole = (p, q) => { const m = [(p[0] + q[0] + X[0]) / 3, (p[1] + q[1] + X[1]) / 3]; return polyD([p, q, X].map(([x, y]) => [m[0] + (x - m[0]) * 0.62, m[1] + (y - m[1]) * 0.62])); };
  const bow = (x, y) => poly([[x - 6, y - 4], [x + 6, y + 4], [x + 6, y - 4], [x - 6, y + 4]], c);
  return path(polyD([T, R, B, L]) + hole(T, R) + hole(R, B) + hole(B, L) + hole(L, T), c, true) + curveS(c, [46, 66], [60, 78], [48, 86], 2.2)
    + curveS(c, [48, 86], [38, 92], [50, 98], 2.2) + bow(55, 77) + bow(45, 90);
});

def('bu_swim', 'SIMNING', 'sport', 1, (c) => circ(28, 40, 8, c) + curveS(c, [36, 50], [54, 12], [80, 30], 6.5) + ell(82, 32, 5, 4, 30, c)
  + path(wave(2, 98, 56, 3, 20, 5.5), c) + path(wave(2, 98, 70, 3, 20, 5.5), c) + path(wave(2, 98, 84, 3, 20, 5.5), c));

def('bu_runner', 'LÖPARE', 'sport', 1, (c) => circ(62, 12, 8, c) + poly(bar(57, 24, 46, 52, 11), c) + poly(bar(55, 28, 71, 40, 6), c) + poly(bar(71, 40, 82, 30, 5.5), c)
  + poly(bar(53, 28, 37, 37, 6), c) + poly(bar(37, 37, 30, 50, 5.5), c) + poly(bar(46, 52, 63, 64, 9), c) + poly(bar(63, 64, 58, 86, 7.5), c)
  + poly([[54, 83], [62, 83], [70, 88], [70, 92], [54, 92]], c) + poly(bar(46, 52, 32, 68, 9), c) + poly(bar(32, 68, 12, 70, 7.5), c) + poly([[12, 64], [16, 74], [6, 78], [4, 72]], c));

def('bu_boxing', 'BOXHANDSKE', 'sport', 1, (c) => path('M30 76Q13 73 11 57Q10 42 24 40L26 31Q28 9 54 9H64Q89 9 89 36V58Q89 76 70 76Z'
  + slitD([29, 43], [22, 56], [32, 68], 3.2) + slitD([40, 30], [56, 26], [74, 30], 3), c, true)
  + path(rectD(30, 78, 42, 18) + rectD(36, 84, 30, 2.6) + rectD(36, 89.5, 30, 2.6), c, true));

def('bu_volleyball', 'VOLLEYBOLL', 'sport', 0, (c) => path(ringD(50, 50, 46, 41), c, true)
  + rotN(curveS(c, [50, 50], [36, 30], [42, 6], 4.5) + curveS(c, [62, 46], [52, 24], [62, 7], 4), 3));

def('bu_rugby', 'RUGBYBOLL', 'sport', 0, (c) => g('rotate(-35 50 50)', path('M4 50Q20 22 50 22Q80 22 96 50Q80 78 50 78Q20 78 4 50Z' + [35, 41, 47, 53, 59].map((x) => rectD(x, 42, 2.6, 16)).join('')
  + 'M18 36Q12 50 18 64L21 63Q15 50 21 37Z' + 'M82 36Q88 50 82 64L79 63Q85 50 79 37Z', c, true)));

def('bu_bowling', 'BOWLING', 'sport', 1, (c) => path('M34 4Q43 4 43 15Q43 23 40 29Q49 42 49 60Q49 82 42 96H26Q19 82 19 60Q19 42 28 29Q25 23 25 15Q25 4 34 4Z' + rectD(26, 30, 16, 2.5) + rectD(25.5, 34.5, 17, 2.5), c, true)
  + path(circD(71, 73, 24) + circD(64, 63, 3.5) + circD(74, 60, 3.5) + circD(70, 72, 3.5), c, true));

def('bu_darts', 'DARTTAVLA', 'sport', 1, (c) => path(ringD(46, 54, 44, 37) + ringD(46, 54, 30, 23) + ringD(46, 54, 16, 9), c, true) + circ(46, 54, 4, c)
  + poly(bar(49, 51, 82, 18, 3.2), c) + poly([[80, 14], [92, 4], [90, 14], [96, 16], [86, 22]], c));

def('bu_whistle', 'VISSELPIPA', 'sport', 0, (c) => path(cw(18, 34, 40, 18) + circCW(62, 62, 26) + circD(62, 64, 9), c) + poly([[52, 34], [62, 34], [56, 46], [48, 46]], c)
  + path(ringD(12, 30, 9, 4.5), c, true));

def('bu_stopwatch', 'STOPPUR', 'sport', 1, (c) => path(ringD(50, 57, 40, 33), c, true) + rect(46, 9, 8, 9, c) + rect(40, 3, 20, 7, c) + g('rotate(45 50 57)', rect(46, 11, 8, 8, c))
  + Array.from({ length: 12 }, (_, i) => poly(bar(...polar(50, 57, 26, i * 30), ...polar(50, 57, i % 3 ? 29 : 31, i * 30), i % 3 ? 2 : 3.2), c)).join('')
  + poly(bar(50, 57, 64, 36, 3.6), c) + circ(50, 57, 4.5, c));

def('bu_podium', 'PRISPALL', 'sport', 0, (c) => path(cw(36, 38, 28, 56) + circD(50, 52, 4.5), c) + path(cw(6, 56, 29, 38) + circD(15, 68, 4) + circD(26, 68, 4), c)
  + path(cw(65, 66, 29, 28) + circD(72, 76, 3.5) + circD(79.5, 76, 3.5) + circD(87, 76, 3.5), c) + polyS(starPts(5, 15, 6, 50, 18), c));

def('bu_sled', 'KÄLKE', 'sport', 1, (c) => path(rectD(10, 40, 70, 8) + rectD(10, 50, 70, 6), c) + [16, 44, 72].map((x) => rect(x, 56, 5, 14, c)).join('')
  + path('M6 76H80Q96 76 96 60Q96 50 88 50L87 55Q91 56 91 61Q91 70 80 70H6Z', c) + poly(bar(80, 44, 96, 28, 2.4), c) + rect(4, 38, 4, 12, c));

def('bu_badminton', 'BADMINTON', 'sport', 1, (c) => path(polyD([[36, 62], [64, 62], [88, 6], [12, 6]])
  + [-2, -1, 0, 1, 2].map((k) => polyD([[50 + k * 5 - 0.8, 58], [50 + k * 5 + 0.8, 58], [50 + k * 15 + 1.8, 10], [50 + k * 15 - 1.8, 10]])).join(''), c, true) + path('M35 64H65V72Q65 94 50 94Q35 94 35 72Z', c));

def('bu_pingpong', 'BORDTENNIS', 'sport', 0, (c) => g('rotate(-30 42 46)', circ(42, 36, 30, c) + path('M36 62H48V94Q48 98 42 98Q36 98 36 94Z', c)) + circ(82, 78, 9, c));

def('bu_skateboard', 'SKATEBOARD', 'sport', 0, (c) => path('M14 42H86Q98 42 98 34L95 33Q95 37 86 37H14Q5 37 5 33L2 34Q2 42 14 42Z', c) + rect(8, 42, 84, 6, c)
  + rect(22, 48, 10, 6, c) + rect(68, 48, 10, 6, c) + circ(20, 60, 7, c) + circ(34, 60, 7, c) + circ(66, 60, 7, c) + circ(80, 60, 7, c));

def('bu_puzzle', 'PUSSELBIT', 'sport', 0, (c) => path('M14 22H40Q34 4 50 4Q66 4 60 22H86V48Q96 42 96 56Q96 70 86 64V92H60Q66 76 50 76Q34 76 40 92H14V62Q4 68 4 54Q4 40 14 46Z', c));
