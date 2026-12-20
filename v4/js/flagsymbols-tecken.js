// IMPERIUM 5.38 — FLAGGSKAPARENS NYA SYMBOLER (tecken). Läses in av flagmaker.js efter flagsymbols.js.
import { def, H } from './flagsymbols.js';
const { R1, pt, starPts, polar, poly, polyS, path, circ, rect, ell, circD, ellD, ringD, polyD, rectD, bar, g, rotN, flipX, both, crescentD, qPt, qAng, sprig } = H;

// ---------- egna ritverktyg ----------
// kubisk Bézier: punkt vid t
const cPt = (a, b, c2, d, t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c2[k] + t ** 3 * d[k]);
// spetsig sköld (fransk-engelsk) i rutan l..r, t..b
function shP(l, t, r, b) {
  const W = r - l, Hh = b - t, cx = (l + r) / 2;
  return { y1: t + 0.4545 * Hh, c1: [r, t + 0.75 * Hh], c2: [l + 0.722 * W, t + 0.909 * Hh], cx, b, l, t, r };
}
function shD(l, t, r, b) {
  const p = shP(l, t, r, b), W = r - l;
  return `M${R1(l)} ${R1(t)}H${R1(r)}V${R1(p.y1)}C${R1(r)} ${R1(p.c1[1])} ${R1(p.c2[0])} ${R1(p.c2[1])} ${R1(p.cx)} ${R1(b)}`
    + `C${R1(l + 0.278 * W)} ${R1(p.c2[1])} ${R1(l)} ${R1(p.c1[1])} ${R1(l)} ${R1(p.y1)}Z`;
}
// skölden som alla "delade sköldar" använder: yttre kant och inre fält
const SO = [12, 5, 88, 96], SI = [19, 12, 81, 88];
const SHIELD_RIM = shD(...SO) + shD(...SI);
// nedre kanten av en sköld vid x (för ränder och rutor som ska följa bågen)
function shBottom(l, t, r, b) {
  const p = shP(l, t, r, b), tab = [];
  for (let i = 0; i <= 40; i++) tab.push(cPt([r, p.y1], p.c1, p.c2, [p.cx, b], i / 40));
  return (x) => {
    const dx = Math.abs(x - p.cx), X = p.cx + dx;
    if (X >= r) return p.y1;
    for (let i = 0; i < 40; i++) {
      const [xa, ya] = tab[i], [xb, yb] = tab[i + 1];
      if ((xa - X) * (xb - X) <= 0) return ya + (yb - ya) * ((X - xa) / ((xb - xa) || 1));
    }
    return b;
  };
}
const innerBot = shBottom(...SI);
// en fylld bit av det inre fältet: rektangel som klipps mot sköldens nedre båge (+ lite in i kanten, som har samma färg)
function cell(x0, y0, x1, y1, c) {
  const n = 6, top = [], bot = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    top.push([x, y0]);
    bot.push([x, Math.min(y1, innerBot(x) + 3)]);
  }
  if (bot.every(([, y]) => y <= y0)) return '';
  return poly([...top, ...bot.reverse().map(([x, y]) => [x, Math.max(y0, y)])], c);
}
// ros/blomma i polärform: n bågar
function roseD(n, R, depth, rot = -90, cx = 50, cy = 50, steps = 180) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 360, loc = (((a - rot - 90 + 360 * 4) % (360 / n)) / (360 / n));
    const r = R * (1 - depth + depth * Math.sin(Math.PI * loc));
    pts.push(polar(cx, cy, r, a));
  }
  return polyD(pts);
}
// stjärnans spetsar som polygon (för path-data)
const starD = (n, o, i, cx = 50, cy = 50, rot = -90) => `M${starPts(n, o, i, cx, cy, rot)}Z`;
// en bred kurva (bana) längs en kvadratisk Bézier, med avsmalning
function ribbonQ(p0, p1, p2, w0, w1 = w0, n = 18) {
  const L = [], Rr = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y] = qPt(p0, p1, p2, t), a = (qAng(p0, p1, p2, t) + 90) * Math.PI / 180, w = (w0 + (w1 - w0) * t) / 2;
    L.push([x + Math.cos(a) * w, y + Math.sin(a) * w]); Rr.push([x - Math.cos(a) * w, y - Math.sin(a) * w]);
  }
  return polyD([...L, ...Rr.reverse()]);
}
// liten krona (för krönt sköld, kudde, mantel)
const miniCrown = (c, x, y, s) => g(`translate(${R1(x)} ${R1(y)}) scale(${s})`, rect(-24, 10, 48, 10, c)
  + poly([[-24, 11], [-22, -8], [-12, 4], [0, -14], [12, 4], [22, -8], [24, 11]], c) + circ(-22, -10, 4, c) + circ(0, -16, 4.5, c) + circ(22, -10, 4, c));

// ================================================================== KRONOR & HERALDIK
def('he_imperialcrown', 'KEJSARKRONA', 'heraldik', 2, (c) => path(rectD(10, 72, 80, 18) + rectD(17, 78, 7, 6) + ellD(37, 81, 5, 3.5) + rectD(46, 76.5, 8, 9) + ellD(63, 81, 5, 3.5) + rectD(76, 78, 7, 6), c, true)
  + path('M13 72C13 40 30 28 50 28C70 28 87 40 87 72H79C79 46 66 36 50 36C34 36 21 46 21 72Z', c)
  + path('M30 72C30 50 38 36 50 33C62 36 70 50 70 72H64C64 54 58 43 50 40C42 43 36 54 36 72Z', c)
  + rect(46.5, 30, 7, 42, c) + circ(50, 21, 8, c) + polyS(starPts(4, 7.5, 2.6, 50, 9), c)
  + [[16, 62], [19, 48], [27, 37], [73, 37], [81, 48], [84, 62]].map(([x, y]) => circ(x, y, 3.2, c)).join(''));
def('he_tiara', 'TIARA', 'heraldik', 2, (c) => path('M7 78Q50 62 93 78L93 88Q50 72 7 88Z' + circD(28, 78.5, 2.4) + circD(50, 74, 2.6) + circD(72, 78.5, 2.4), c, true)
  + path('M10 77Q11 60 22 55Q29 62 33 70Q37 46 50 14Q63 46 67 70Q71 62 78 55Q89 60 90 77Q50 63 10 77Z'
    + 'M50 34Q57 44 56 54Q50 60 44 54Q43 44 50 34Z' + circD(22, 66, 3.4) + circD(78, 66, 3.4) + 'M41 64Q50 68 59 64L56 70Q50 68 44 70Z', c, true)
  + circ(50, 10, 4.5, c) + circ(22, 51, 3.2, c) + circ(78, 51, 3.2, c));
def('he_diadem', 'DIADEM', 'heraldik', 1, (c) => path('M5 70Q50 46 95 70L95 79Q50 56 5 79Z', c)
  + path(polyD([[50, 14], [66, 40], [50, 66], [34, 40]]) + polyD([[50, 26], [58, 40], [50, 54], [42, 40]]), c, true)
  + both(poly([[30, 60], [24, 36], [36, 56]], c) + poly([[16, 66], [8, 46], [22, 63]], c) + circ(24, 33, 3.8, c) + circ(8, 43, 3.4, c)));
def('he_ducal', 'HERTIGKRONA', 'heraldik', 1, (c) => {
  const leaf = (x) => circ(x, 42, 8.5, c) + circ(x - 9, 51, 7.5, c) + circ(x + 9, 51, 7.5, c) + poly([[x - 5, 36], [x, 24], [x + 5, 36]], c) + rect(x - 4, 50, 8, 16, c);
  return path(rectD(8, 64, 84, 20) + ellD(22, 74, 6, 4) + polyD([[50, 68], [57, 74], [50, 80], [43, 74]]) + ellD(78, 74, 6, 4), c, true) + leaf(20) + leaf(50) + leaf(80);
});
def('he_navalcrown', 'SJÖKRONA', 'heraldik', 2, (c) => {
  const stern = (x) => path(polyD([[x - 9, 68], [x - 12, 46], [x + 12, 46], [x + 9, 68]]) + rectD(x - 7, 51, 4, 5) + rectD(x - 2, 51, 4, 5) + rectD(x + 3, 51, 4, 5), c, true) + rect(x - 13, 42, 26, 5, c);
  const sail = (x) => rect(x - 1.8, 24, 3.6, 46, c) + path(`M${x - 10} 32Q${x} 36 ${x + 10} 32L${x + 10} 56Q${x} 61 ${x - 10} 56Z`, c) + poly([[x, 16], [x + 8, 20], [x, 24]], c);
  return path(rectD(8, 68, 84, 18) + rectD(14, 75, 72, 3.5), c, true) + stern(19) + stern(81) + stern(50) + sail(34.5) + sail(65.5);
});
def('he_starcrown', 'STJÄRNKRONA', 'heraldik', 1, (c) => path(rectD(8, 68, 84, 18) + circD(20, 77, 3) + circD(35, 77, 3) + circD(50, 77, 3) + circD(65, 77, 3) + circD(80, 77, 3), c, true)
  + [[14, 34], [32, 26], [50, 20], [68, 26], [86, 34]].map(([x, y]) => poly([[x - 4.5, 69], [x, y + 4], [x + 4.5, 69]], c) + polyS(starPts(5, 11, 4.4, x, y), c)).join(''));
def('he_easterncrown', 'ÖSTERLÄNDSK KRONA', 'heraldik', 0, (c) => path(rectD(8, 66, 84, 22) + rectD(14, 74, 72, 5), c, true)
  + [14, 32, 50, 68, 86].map((x, i) => poly([[x - 9, 67], [x, i === 2 ? 8 : i % 2 ? 16 : 26], [x + 9, 67]], c)).join(''));
def('he_pearlcrown', 'GREVEKRONA', 'heraldik', 1, (c) => path(rectD(8, 64, 84, 20) + rectD(16, 71, 10, 6) + ellD(38, 74, 5, 3.4) + rectD(45, 70, 10, 8) + ellD(62, 74, 5, 3.4) + rectD(74, 71, 10, 6), c, true)
  + Array.from({ length: 9 }, (_, i) => { const x = 12 + i * 9.5, y = 46 - Math.sin((i / 8) * Math.PI) * 16; return poly([[x - 2.5, 65], [x, y + 3], [x + 2.5, 65]], c) + circ(x, y, 4.6, c); }).join(''));
def('he_crowncushion', 'KRONA PÅ KUDDE', 'heraldik', 2, (c) => path('M10 68Q50 58 90 68L93 86Q50 94 7 86Z' + 'M18 74Q50 66 82 74L83 77Q50 69 17 77Z', c, true)
  + both(circ(9, 68, 4.5, c) + poly([[6, 70], [12, 70], [14, 84], [4, 84]], c) + circ(7, 87, 3.5, c))
  + path(rectD(24, 46, 52, 12) + circD(36, 52, 2.6) + circD(50, 52, 2.8) + circD(64, 52, 2.6), c, true)
  + poly([[24, 47], [26, 22], [37, 38], [50, 14], [63, 38], [74, 22], [76, 47]], c) + circ(26, 19, 4.5, c) + circ(50, 10, 5, c) + circ(74, 19, 4.5, c));
const scepterEl = (c) => rect(47, 26, 6, 66, c) + circ(50, 19, 8.5, c) + polyS(starPts(4, 8, 2.6, 50, 5), c) + rect(42, 27, 16, 5, c) + rect(43.5, 58, 13, 4, c) + circ(50, 94, 4, c);
def('he_sceptres', 'KORSADE SPIROR', 'heraldik', 1, (c) => g('rotate(-34 50 54) translate(50 50) scale(0.92) translate(-50 -50)', scepterEl(c)) + g('rotate(34 50 54) translate(50 50) scale(0.92) translate(-50 -50)', scepterEl(c)));
def('he_orbsceptre', 'RIKSÄPPLE OCH SPIRA', 'heraldik', 2, (c) => g('translate(14 -2) rotate(28 50 50) translate(50 50) scale(0.92) translate(-50 -50)', scepterEl(c))
  + path(circD(38, 64, 28) + 'M10 60H66V62H10ZM10 66H66V68H10Z' + 'M35 36V60H37V36ZM39 36V60H41V36Z', c, true) + rect(35, 24, 6, 14, c) + circ(38, 22, 5.5, c));
def('he_throne', 'TRON', 'heraldik', 2, (c) => path('M28 54V22Q28 8 50 6Q72 8 72 22V54Z' + 'M35 50V24Q35 15 50 13Q65 15 65 24V50Z', c, true)
  + polyS(starPts(5, 12, 5, 50, 32), c) + circ(26, 12, 4.5, c) + circ(74, 12, 4.5, c)
  + rect(12, 42, 14, 6, c) + rect(74, 42, 14, 6, c) + rect(14, 46, 8, 16, c) + rect(78, 46, 8, 16, c)
  + path('M14 54H86V66H14Z' + 'M20 58H80V61H20Z', c, true) + rect(18, 66, 9, 28, c) + rect(73, 66, 9, 28, c) + rect(18, 80, 64, 5, c) + rect(14, 91, 17, 5, c) + rect(69, 91, 17, 5, c));
def('he_ermine', 'HERMELIN', 'heraldik', 0, (c) => circ(50, 13, 8, c) + circ(33, 27, 7.5, c) + circ(67, 27, 7.5, c)
  + path('M50 27Q43 54 24 88L38 80L50 96L62 80L76 88Q57 54 50 27Z', c));
def('he_mantle', 'VAPENMANTEL', 'heraldik', 2, (c) => {
  const ermD = (x, y) => circD(x, y - 4, 1.4) + circD(x - 3, y - 1.5, 1.3) + circD(x + 3, y - 1.5, 1.3) + `M${x} ${y - 1}L${x - 2.6} ${y + 6}L${x + 2.6} ${y + 6}Z`;
  const half = path('M8 30H46Q34 46 28 60Q34 78 32 95H6Z' + 'M14 40Q17 62 14 88L12 88Q15 62 12 40Z' + ermD(22, 44) + ermD(18, 72) + ermD(26, 84), c, true)
    + circ(30, 62, 4.5, c) + poly([[29, 64], [24, 80], [33, 80]], c);
  return both(half) + path(shD(38, 44, 62, 78) + shD(42, 48, 58, 72), c, true) + path('M8 22H92V32Q86 38 80 32Q74 38 68 32Q62 38 56 32Q50 38 44 32Q38 38 32 32Q26 38 20 32Q14 38 8 32Z', c) + miniCrown(c, 50, 13, 0.55);
});
def('he_barredhelm', 'GALLERHJÄLM', 'heraldik', 2, (c) => both(path('M30 40Q12 44 8 70Q16 58 24 60Q14 70 16 90Q22 74 30 72Z', c))
  + path('M30 92V54Q30 28 50 26Q70 28 70 54V92Z' + [38, 44.5, 51, 57.5].map((x) => rectD(x, 50, 3.5, 22)).join('') + 'M36 46H64V48H36Z', c, true)
  + rect(26, 86, 48, 8, c) + miniCrown(c, 50, 13, 0.6));
def('he_tudorrose', 'HERALDISK ROS', 'heraldik', 2, (c) => rotN(poly([[50, 1], [44.5, 14], [55.5, 14]], c), 5, 36)
  + path(roseD(5, 46, 0.22) + roseD(5, 37, 0.22), c, true) + path(roseD(5, 32, 0.3, -54) + roseD(5, 24, 0.3, -54), c, true)
  + path(circD(50, 50, 15) + circD(50, 50, 11), c, true) + circ(50, 50, 7, c));
def('he_sunsplendour', 'SOL MED ANSIKTE', 'heraldik', 2, (c) => {
  let o = '';
  for (let k = 0; k < 16; k++) {
    const a = k * 22.5 - 90;
    if (k % 2 === 0) o += poly([polar(50, 50, 27, a - 6), polar(50, 50, 48, a), polar(50, 50, 27, a + 6)], c);
    else {
      const L = [], Rr = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, r = 27 + t * 17, off = Math.sin(t * Math.PI * 2) * 3.4, w = 4.4 * (1 - t) + 0.4;
        const [x, y] = polar(50, 50, r, a), nx = Math.cos((a + 90) * Math.PI / 180), ny = Math.sin((a + 90) * Math.PI / 180);
        L.push([x + nx * (off + w), y + ny * (off + w)]); Rr.push([x + nx * (off - w), y + ny * (off - w)]);
      }
      o += path(polyD([...L, ...Rr.reverse()]), c);
    }
  }
  return o + path(circD(50, 50, 26) + ellD(41, 45, 3.6, 4.4) + ellD(59, 45, 3.6, 4.4) + 'M38 56Q50 68 62 56Q50 63 38 56Z', c, true);
});
def('he_chain', 'ÄMBETSKEDJA', 'heraldik', 2, (c) => {
  let o = '';
  const p0 = [10, 6], p1 = [50, 90], p2 = [90, 6];
  for (let i = 0; i <= 12; i++) {
    const t = 0.02 + (i / 12) * 0.96;
    if (t > 0.42 && t < 0.58) continue;
    const [x, y] = qPt(p0, p1, p2, t), a = qAng(p0, p1, p2, t);
    o += g(`rotate(${R1(a + (i % 2 ? 90 : 0))} ${R1(x)} ${R1(y)})`, path(ellD(x, y, 6, 4) + ellD(x, y, 3.2, 1.4), c, true));
  }
  return o + rect(46, 46, 8, 8, c) + path(circD(50, 72, 22) + circD(50, 72, 17) + starD(5, 14, 5.6, 50, 73), c, true);
});
const keyEl = (c) => path(ringD(50, 15, 12, 6), c, true) + rect(46, 26, 8, 66, c) + rect(43, 30, 14, 4, c) + path('M54 72H69V92H54Z' + 'M60 77H69V81H60Z' + 'M60 85H64V92H60Z', c, true);
def('he_keys', 'KORSADE NYCKLAR', 'heraldik', 1, (c) => g('rotate(-38 50 52) translate(50 50) scale(0.92) translate(-50 -50)', keyEl(c)) + g('rotate(38 50 52) translate(50 50) scale(0.92) translate(-50 -50)', flipX(keyEl(c))));
def('he_banner', 'BANER', 'heraldik', 1, (c) => rect(13, 10, 6, 86, c) + circ(16, 7, 5, c) + rect(9, 92, 14, 5, c)
  + path('M19 13Q56 4 94 15L80 34L94 53Q56 44 19 55Z' + starD(5, 11, 4.4, 50, 32), c, true));
const fleurEl = (c) => path('M50 3C62 17 64 33 56 52L44 52C36 33 38 17 50 3Z', c)
  + both(path('M42 54C24 54 9 42 13 24C17 34 25 39 33 37C26 29 29 18 38 16C35 27 39 41 46 52Z', c))
  + rect(27, 52, 46, 9, c) + path('M44 61L56 61L54 79C62 75 70 79 72 90C62 84 54 88 50 96C46 88 38 84 28 90C30 79 38 75 46 79Z', c);
def('he_fleurs3', 'TRE LILJOR', 'heraldik', 1, (c) => [[27, 27], [73, 27], [50, 73]].map(([x, y]) => g(`translate(${x} ${y}) scale(0.46) translate(-50 -50)`, fleurEl(c))).join(''));
def('he_portcullis', 'FÄLLGALLER', 'heraldik', 1, (c) => rect(8, 12, 84, 8, c) + both(path(ringD(20, 6, 4.5, 2), c, true))
  + [18, 34, 50, 66, 82].map((x) => rect(x - 3, 20, 6, 64, c) + poly([[x - 3, 84], [x + 3, 84], [x, 96]], c)).join('')
  + [32, 48, 64].map((y) => rect(10, y, 80, 5, c)).join('') + rect(10, 76, 80, 4, c));
def('he_victorywreath', 'SEGERKRANS', 'heraldik', 1, (c) => sprig(c, [46, 84], [4, 62], [30, 15], { n: 7, len: 13, wid: 3.8, ang: 40, w: 3 })
  + flipX(sprig(c, [46, 84], [4, 62], [30, 15], { n: 7, len: 13, wid: 3.8, ang: 40, w: 3 }))
  + path('M50 80Q38 68 30 76Q30 88 50 82Z' + 'M50 80Q62 68 70 76Q70 88 50 82Z', c) + circ(50, 81, 4.5, c) + poly([[47, 82], [36, 98], [42, 97]], c) + poly([[53, 82], [64, 98], [58, 97]], c));

// ================================================================== SKÖLDAR & MÄRKEN
def('he_shieldplain', 'SKÖLD MED KANT', 'skoldar', 0, (c) => path(SHIELD_RIM, c, true) + path(shD(24, 17, 76, 82), c));
def('he_shieldchief', 'SKÖLD MED HUVUD', 'skoldar', 0, (c) => path(SHIELD_RIM, c, true) + rect(18, 11, 64, 26, c));
def('he_shieldbend', 'SKÖLD MED BALK', 'skoldar', 0, (c) => path(SHIELD_RIM, c, true) + poly([[18, 11], [36, 11], [82, 50], [79, 69], [18, 17]], c));
def('he_shieldchevron', 'SKÖLD MED SPARRE', 'skoldar', 0, (c) => path(SHIELD_RIM, c, true) + poly([[18, 60], [50, 30], [82, 60], [80, 77], [50, 48], [20, 77]], c));
def('he_shieldpale', 'KLUVEN SKÖLD', 'skoldar', 0, (c) => path(SHIELD_RIM, c, true) + cell(18, 11, 50, 99, c));
def('he_shieldfess', 'DELAD SKÖLD', 'skoldar', 0, (c) => path(SHIELD_RIM, c, true) + rect(18, 11, 64, 39, c));
def('he_shieldquarter', 'KVADRERAD SKÖLD', 'skoldar', 0, (c) => path(SHIELD_RIM, c, true) + rect(18, 11, 32, 39, c) + cell(50, 50, 82, 99, c));
def('he_shieldpaly', 'STOLPAD SKÖLD', 'skoldar', 1, (c) => path(SHIELD_RIM, c, true) + [27.3, 43.8, 60.3].map((x) => cell(x, 11, x + 8.3, 99, c)).join('') + cell(76.8, 11, 82, 99, c));
def('he_shieldchequy', 'SCHACKRUTIG SKÖLD', 'skoldar', 1, (c) => {
  let o = path(SHIELD_RIM, c, true);
  const s = 62 / 6;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) o += cell(19 + i * s, 12 + j * s, 19 + (i + 1) * s, 12 + (j + 1) * s, c);
  return o;
});
def('he_inescutcheon', 'HJÄRTSKÖLD', 'skoldar', 1, (c) => path(SHIELD_RIM, c, true) + path(shD(31, 24, 69, 70) + shD(36, 29, 64, 63), c, true) + polyS(starPts(5, 10, 4, 50, 44), c));
def('he_roundboss', 'RUNDSKÖLD', 'skoldar', 1, (c) => path(circD(50, 50, 47) + circD(50, 50, 39) + circD(50, 50, 36) + circD(50, 50, 16) + circD(50, 50, 12.5)
  + Array.from({ length: 12 }, (_, i) => circD(...polar(50, 50, 43, i * 30 + 15), 1.9)).join('')
  + [0, 1, 2, 3].map((i) => polyD(bar(...polar(50, 50, 19, i * 90 + 45), ...polar(50, 50, 34, i * 90 + 45), 3.2))).join(''), c, true)
  + circ(50, 50, 7, c));
def('he_kite', 'DROPPSKÖLD', 'skoldar', 1, (c) => path('M50 3C72 3 86 12 86 28C86 56 66 80 50 98C34 80 14 56 14 28C14 12 28 3 50 3Z'
  + 'M50 10C67 10 79 17 79 29C79 52 63 72 50 87C37 72 21 52 21 29C21 17 33 10 50 10Z', c, true) + circ(50, 38, 11, c)
  + both(circ(32, 26, 3, c) + circ(34, 56, 3, c)) + circ(50, 72, 3, c) + circ(50, 18, 3, c));
def('he_cartouche', 'KARTUSCH', 'skoldar', 2, (c) => {
  const fan = (y, f) => g(`matrix(1 0 0 ${f} 0 ${f < 0 ? 100 : 0})`, Array.from({ length: 5 }, (_, i) => { const a = -150 + i * 30; return poly([polar(50, 18, 3, a - 12), polar(50, 18, 13, a - 8), polar(50, 18, 13, a + 8), polar(50, 18, 3, a + 12)], c); }).join('') + circ(50, 16, 4, c));
  return g('translate(50 50) scale(0.8 1) translate(-50 -50)', path(roseD(18, 42, 0.1) + circD(50, 50, 34) + circD(50, 50, 29), c, true) + circ(50, 50, 23, c))
    + fan(0, 1) + g('translate(0 -1)', fan(0, -1)) + both(path('M16 50Q6 40 2 44Q8 50 2 56Q6 60 16 50Z', c));
});
def('he_frenchshield', 'FRANSK SKÖLD', 'skoldar', 0, (c) => path('M12 5H88V72Q88 84 76 84H62Q54 84 50 96Q46 84 38 84H24Q12 84 12 72Z'
  + 'M19 12H81V70Q81 77 74 77H60Q53 77 50 86Q47 77 40 77H26Q19 77 19 70Z', c, true) + rect(19, 12, 62, 18, c) + polyS(starPts(5, 15, 6, 50, 52), c));
def('he_lozenge', 'RUTERSKÖLD', 'skoldar', 0, (c) => path(polyD([[50, 2], [90, 50], [50, 98], [10, 50]]) + polyD([[50, 13], [81, 50], [50, 87], [19, 50]]), c, true)
  + poly([[50, 26], [70, 50], [50, 74], [30, 50]], c));
def('he_awardrosette', 'PRISROSETT', 'skoldar', 1, (c) => both(poly([[38, 56], [22, 97], [31, 90], [36, 99], [48, 62]], c))
  + path(roseD(16, 40, 0.14, -90, 50, 40) + circD(50, 40, 27) + circD(50, 40, 22), c, true) + polyS(starPts(5, 15, 6, 50, 41), c));
def('he_orderstar', 'ORDENSSTJÄRNA', 'skoldar', 2, (c) => {
  let o = '';
  for (let k = 0; k < 8; k++) for (const s of [-1, 0, 1]) { const a = k * 45 - 90 + s * 9; o += poly([polar(50, 50, 18, a - 4.5), polar(50, 50, s ? 38 : 48, a), polar(50, 50, 18, a + 4.5)], c); }
  return o + path(circD(50, 50, 22) + circD(50, 50, 17) + starD(5, 13, 5.2, 50, 51), c, true);
});
def('he_sheriff', 'STJÄRNBRICKA', 'skoldar', 1, (c) => path(starD(6, 40, 22) + ringD(50, 50, 16, 13), c, true) + polyS(starPts(5, 9, 3.6, 50, 51), c)
  + Array.from({ length: 6 }, (_, i) => circ(...polar(50, 50, 41, i * 60 - 90), 6, c)).join(''));
def('he_wreathbadge', 'KRANSMÄRKE', 'skoldar', 1, (c) => path(circD(50, 46, 26) + circD(50, 46, 21), c, true) + polyS(starPts(5, 15, 6, 50, 47), c)
  + sprig(c, [44, 92], [6, 74], [18, 18], { n: 6, len: 12, wid: 3.6, ang: 42, w: 2.8 }) + flipX(sprig(c, [44, 92], [6, 74], [18, 18], { n: 6, len: 12, wid: 3.6, ang: 42, w: 2.8 })));
def('he_scrollbanner', 'BANDROLL', 'skoldar', 1, (c) => path('M18 30Q50 22 82 30V58Q50 50 18 58Z', c)
  + both(path('M24 42H6L14 54L6 66H30V52Z' + 'M18 58L24 54L24 64Z', c, true) + poly([[18, 58], [24, 66], [24, 53]], c)));
def('he_cockade', 'KOKARD', 'skoldar', 1, (c) => path(roseD(24, 47, 0.08) + circD(50, 50, 38) + circD(50, 50, 32) + circD(50, 50, 22), c, true)
  + Array.from({ length: 24 }, (_, i) => poly(bar(...polar(50, 50, 33, i * 15), ...polar(50, 50, 37, i * 15), 1.2), c)).join('') + circ(50, 50, 14, c));
def('he_crownedshield', 'KRÖNT VAPEN', 'skoldar', 1, (c) => miniCrown(c, 50, 17, 0.78) + path(shD(20, 34, 80, 98) + shD(26, 40, 74, 91), c, true) + polyS(starPts(5, 13, 5.2, 50, 60), c));
def('he_medal', 'MEDALJ', 'skoldar', 1, (c) => path('M26 4H44L58 46H44Z', c) + path('M74 4H56L42 46H56Z' + 'M66 8H58L56 14H64Z', c, true)
  + path(circD(50, 68, 26) + circD(50, 68, 21) + starD(5, 15, 6, 50, 69), c, true) + rect(42, 40, 16, 6, c));
def('he_badge', 'BRICKA', 'skoldar', 1, (c) => path('M50 3Q62 13 78 10Q84 22 90 26Q88 66 50 97Q12 66 10 26Q16 22 22 10Q38 13 50 3Z'
  + 'M50 12Q60 20 73 18Q77 26 82 30Q79 62 50 87Q21 62 18 30Q23 26 27 18Q40 20 50 12Z', c, true) + polyS(starPts(5, 19, 7.6, 50, 48), c));
def('he_pennant', 'VIMPEL', 'skoldar', 0, (c) => rect(10, 6, 6, 90, c) + circ(13, 6, 5, c) + path('M16 12L94 34L16 56Z' + 'M24 26L58 34L24 42Z', c, true));

// ================================================================== STJÄRNOR
def('he_starrays', 'STRÅLANDE STJÄRNA', 'stjarnor', 1, (c) => polyS(starPts(5, 42, 17, 50, 53), c)
  + Array.from({ length: 5 }, (_, k) => { const a = -54 + k * 72; return poly([polar(50, 53, 22, a - 6), polar(50, 53, 46, a), polar(50, 53, 22, a + 6)], c); }).join(''));
def('he_star9', 'NIOUDD', 'stjarnor', 0, (c) => polyS(starPts(9, 48, 24), c));
def('he_star10', 'TIOUDD', 'stjarnor', 0, (c) => polyS(starPts(10, 48, 27), c));
def('he_star16', 'SEXTONUDDIG ROS', 'stjarnor', 0, (c) => {
  const pts = [];
  for (let i = 0; i < 32; i++) { const a = -90 + i * 11.25; pts.push(polar(50, 50, i % 2 ? 15 : i % 4 === 0 ? 48 : 33, a)); }
  return path(polyD(pts) + circD(50, 50, 8), c, true);
});
def('he_starfaceted', 'FASETTSTJÄRNA', 'stjarnor', 1, (c) => path(starD(5, 48, 19, 50, 53)
  + Array.from({ length: 10 }, (_, k) => { const a = -90 + k * 36, r = k % 2 ? 15 : 40; return polyD(bar(...polar(50, 53, 5, a), ...polar(50, 53, r, a), 2.4)); }).join(''), c, true));
def('he_nautical', 'SJÖSTJÄRNA', 'stjarnor', 1, (c) => {
  let o = path(starD(5, 48, 20, 50, 53) + starD(5, 41.5, 16.2, 50, 53.3), c, true);
  for (let k = 0; k < 5; k++) { const a = -90 + k * 72; o += poly([[50, 53], polar(50, 53, 48, a), polar(50, 53, 20, a - 36)], c); }
  return o;
});
def('he_starpair', 'STJÄRNPAR', 'stjarnor', 1, (c) => path(starD(5, 36, 14.5, 36, 44, -100) + starD(5, 27, 10.8, 36, 44.6, -100), c, true) + polyS(starPts(5, 27, 11, 68, 66, -80), c));
def('he_starband', 'STJÄRNBAND', 'stjarnor', 1, (c) => path(rectD(4, 34, 92, 32) + [18, 34, 50, 66, 82].map((x) => starD(5, 10, 4, x, 51)).join(''), c, true) + rect(4, 24, 92, 5, c) + rect(4, 71, 92, 5, c));
def('he_starcircle', 'STJÄRNKRETS', 'stjarnor', 1, (c) => polyS(starPts(5, 24, 9.6, 50, 52), c)
  + Array.from({ length: 10 }, (_, i) => polyS(starPts(5, 8, 3.2, ...polar(50, 50, 40, -90 + i * 36)), c)).join(''));
def('he_risingstar', 'STIGANDE STJÄRNA', 'stjarnor', 1, (c) => polyS(starPts(5, 32, 13, 50, 36), c)
  + [[34, 24], [50, 34], [66, 24]].map(([x, L]) => poly([[x - 4, 66], [x + 4, 66], [x + 1, 66 + L], [x - 1, 66 + L]], c)).join(''));
def('he_shootingstar', 'STJÄRNFALL', 'stjarnor', 1, (c) => polyS(starPts(5, 27, 11, 68, 34, -72), c)
  + [[-8, 9, 50], [0, 10, 62], [8, 9, 50]].map(([o, w, L]) => { const s = [60 + o * 0.7, 46 + o * 0.7], e = [s[0] - L * 0.72, s[1] + L * 0.72]; return path(ribbonQ(s, [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2], e, w, 1), c); }).join(''));
def('he_stararc', 'STJÄRNBÅGE', 'stjarnor', 0, (c) => Array.from({ length: 7 }, (_, i) => { const [x, y] = polar(50, 80, 40, 180 + 15 + i * 25); return polyS(starPts(5, 10.5, 4.2, x, y), c); }).join('')
  + polyS(starPts(5, 16, 6.4, 50, 72), c));
def('he_starsky', 'STJÄRNHIMMEL', 'stjarnor', 0, (c) => [[30, 28, 20], [72, 22, 12], [76, 62, 16], [40, 72, 13], [14, 62, 8], [56, 46, 7], [86, 88, 7], [16, 10, 6], [60, 88, 6]]
  .map(([x, y, r], i) => polyS(starPts(i % 3 === 2 ? 4 : 5, r, r * (i % 3 === 2 ? 0.32 : 0.4), x, y), c)).join(''));
def('he_sparkle', 'GNISTA', 'stjarnor', 0, (c) => {
  const sp = (x, y, r) => path(`M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`, c);
  return sp(42, 56, 40) + sp(80, 20, 15) + sp(82, 80, 10);
});

// ================================================================== KUNSKAP & STAT
def('he_scroll', 'PERGAMENTRULLE', 'kunskap', 1, (c) => path(rectD(18, 26, 64, 48) + rectD(26, 36, 48, 4) + rectD(26, 46, 48, 4) + rectD(26, 56, 34, 4), c, true)
  + both(path('M8 22Q8 16 15 16Q22 16 22 22V78Q22 84 15 84Q8 84 8 78Z' + ellD(15, 22, 3.4, 2.4), c, true)));
def('he_charter', 'URKUND MED SIGILL', 'kunskap', 2, (c) => path('M16 10H84V22H78V62H22V22H16Z' + rectD(30, 30, 40, 4) + rectD(30, 39, 40, 4) + rectD(30, 48, 26, 4), c, true)
  + path('M45 60L41 84L48 80Z', c) + path('M55 60L59 84L52 80Z', c) + path(roseD(12, 17, 0.12, -90, 50, 80) + circD(50, 80, 11) + starD(5, 9, 3.6, 50, 80.5), c, true));
def('he_inkwell', 'BLÄCKHORN', 'kunskap', 1, (c) => path('M86 4Q50 14 38 58L35 66L42 60Q76 48 86 4Z' + 'M78 14Q58 28 44 54L46 55Q62 30 80 16Z', c, true)
  + path('M18 96H70Q76 96 76 90V76Q76 70 70 68L58 64V58H30V64L18 68Q12 70 12 76V90Q12 96 18 96Z' + rectD(20, 78, 48, 4), c, true) + rect(27, 54, 34, 6, c));
def('he_gavel', 'DOMARKLUBBA', 'kunskap', 1, (c) => g('rotate(-40 46 40)', path('M24 22H68V24H72V50H68V52H24V50H20V24H24Z' + rectD(28, 22, 3, 30) + rectD(61, 22, 3, 30), c, true) + rect(42, 52, 8, 50, c))
  + path('M50 80H94V90H50Z', c) + rect(56, 74, 32, 7, c));
def('he_column', 'KOLONN', 'kunskap', 1, (c) => path('M14 10H86V18H14Z', c) + both(path(ringD(26, 24, 8, 3.5), c, true) + path('M26 16H50V24H34Z', c))
  + path('M30 28H70V34H30Z', c) + path(rectD(33, 34, 34, 48) + rectD(39, 38, 3, 40) + rectD(48.5, 38, 3, 40) + rectD(58, 38, 3, 40), c, true)
  + rect(28, 82, 44, 5, c) + rect(20, 87, 60, 8, c));
def('he_gradcap', 'STUDENTMÖSSA', 'kunskap', 1, (c) => poly([[50, 14], [96, 34], [50, 54], [4, 34]], c)
  + path('M24 46V68Q50 82 76 68V46L50 58Z', c) + rect(82, 36, 3, 34, c) + poly([[80, 68], [87, 68], [90, 84], [77, 84]], c) + circ(50, 34, 3.5, c));
def('he_bell', 'SKOLKLOCKA', 'kunskap', 1, (c) => rect(46, 4, 8, 16, c) + ell(50, 6, 9, 5, 0, c) + path('M50 18Q28 20 26 46Q24 66 12 76H88Q76 66 74 46Q72 20 50 18Z' + 'M34 60H66V64H34Z', c, true)
  + rect(8, 74, 84, 8, c) + circ(50, 90, 7, c));
def('he_abacus', 'KULRAM', 'kunskap', 1, (c) => path(rectD(8, 8, 84, 84) + rectD(15, 15, 70, 70), c, true)
  + [26, 42, 58, 74].map((y, j) => rect(15, y - 1.2, 70, 2.4, c) + Array.from({ length: 4 }, (_, i) => ell((j % 2 ? 22 : 34) + i * 11 + (i > 1 ? (j % 2 ? 22 : 14) : 0), y, 5.4, 6, 0, c)).join('')).join(''));
def('he_hourglass', 'TIMGLAS', 'kunskap', 1, (c) => rect(16, 4, 68, 9, c) + rect(16, 87, 68, 9, c) + rect(20, 13, 5, 74, c) + rect(75, 13, 5, 74, c)
  + path('M30 13H70Q70 36 54 50Q70 64 70 87H30Q30 64 46 50Q30 36 30 13Z' + 'M35 18H65Q64 34 51 46L49 46Q36 34 35 18Z' + 'M49 54Q48 64 38 82H62Q52 64 51 54Z', c, true) + path('M41 30H59Q56 38 50 44Q44 38 41 30Z', c) + rect(48.8, 48, 2.4, 22, c));
def('he_mappin', 'KARTA OCH NÅL', 'kunskap', 1, (c) => path(polyD([[4, 56], [34, 46], [66, 56], [96, 46], [96, 88], [66, 98], [34, 88], [4, 98]]) + polyD([[32, 51], [36, 51], [36, 88], [32, 88]]) + polyD([[64, 60], [68, 60], [68, 94], [64, 94]]), c, true)
  + path('M58 70Q40 46 40 28A18 18 0 0 1 76 28Q76 46 58 70Z' + circD(58, 27, 7), c, true));
def('he_magnifier', 'FÖRSTORINGSGLAS', 'kunskap', 0, (c) => path(ringD(40, 40, 33, 24), c, true) + poly(bar(62, 62, 90, 90, 14), c) + circ(90, 90, 7, c) + path('M24 36Q26 26 36 22L37 26Q30 29 28 37Z', c));
def('he_books', 'BOKTRAVE', 'kunskap', 1, (c) => path('M10 72H86Q92 72 92 78V84Q92 90 86 90H10Z' + rectD(14, 77, 66, 3), c, true)
  + path('M16 52H84Q90 52 90 58V64Q90 70 84 70H16Z' + rectD(22, 57, 60, 3), c, true) + path('M14 32H78Q84 32 84 38V44Q84 50 78 50H14Z' + rectD(18, 37, 58, 3), c, true)
  + g('rotate(-14 50 20)', path('M22 10H74V28H22Z' + rectD(28, 15, 40, 3), c, true)));
def('he_booksun', 'UPPLYST BOK', 'kunskap', 1, (c) => path('M47 62Q30 52 6 56L6 92Q30 88 47 98Z' + 'M53 62Q70 52 94 56L94 92Q70 88 53 98Z', c)
  + path('M30 50A20 20 0 0 1 70 50Z', c) + Array.from({ length: 9 }, (_, i) => { const a = 180 + 10 + i * 20; return poly([polar(50, 50, 24, a - 5), polar(50, 50, 44, a), polar(50, 50, 24, a + 5)], c); }).join(''));
def('he_lectern', 'TALARSTOL', 'kunskap', 1, (c) => poly([[10, 40], [90, 40], [80, 54], [20, 54]], c) + path('M28 54H72L66 92H34Z' + polyD([[44, 62], [56, 62], [53, 84], [47, 84]]), c, true)
  + rect(22, 92, 56, 6, c) + path('M60 40Q60 24 50 18L52 15Q64 22 64 40Z', c) + ell(48, 12, 5.5, 8, -35, c));
def('he_stamp', 'STÄMPEL', 'kunskap', 1, (c) => circ(50, 14, 11, c) + path('M44 22H56L58 46H42Z', c) + path('M22 46H78Q84 46 84 52V62H16V52Q16 46 22 46Z', c)
  + rect(12, 64, 76, 8, c) + path(rectD(10, 80, 80, 16) + rectD(15, 85, 70, 6), c, true));

// ================================================================== VETENSKAP & TEKNIK
def('he_microscope', 'MIKROSKOP', 'vetenskap', 2, (c) => g('rotate(-28 46 40)', path('M38 4H54V12H52V48H40V12H38Z', c) + rect(41, 48, 10, 10, c) + rect(43, 58, 6, 6, c))
  + path('M60 32A26 26 0 0 1 72 78H64A20 20 0 0 0 56 38Z', c) + rect(30, 62, 32, 6, c) + rect(44, 68, 6, 12, c)
  + path('M14 80H86Q90 80 90 86V94H10V86Q10 80 14 80Z', c) + circ(60, 34, 6, c));
def('he_telescope', 'TELESKOP', 'vetenskap', 1, (c) => g('rotate(-30 50 44)', path('M8 34H22V54H8Z', c) + path('M24 31H66V57H24Z' + rectD(30, 36, 30, 3), c, true) + path('M68 27H92V61H68Z', c))
  + poly(bar(50, 54, 28, 94, 6), c) + poly(bar(50, 54, 72, 94, 6), c) + poly(bar(50, 54, 50, 94, 6), c) + circ(50, 54, 7, c));
def('he_flask', 'KOLV', 'vetenskap', 1, (c) => path('M36 6H64V12H60V38L88 84Q92 94 80 94H20Q8 94 12 84L40 38V12H36Z' + 'M45 12H55V40L82 86H18L45 40Z', c, true)
  + path('M30 62Q50 56 70 62L82 86H18Z', c) + path(circD(44, 76, 4) + circD(58, 70, 3), c, true) + circ(52, 50, 3, c) + circ(48, 30, 2.5, c));
def('he_testtubes', 'PROVRÖR', 'vetenskap', 1, (c) => {
  const tube = (x, lvl) => path(`M${x - 8} 12H${x + 8}V78A8 8 0 0 1 ${x - 8} 78Z` + `M${x - 4} 16H${x + 4}V78A4 4 0 0 1 ${x - 4} 78Z`, c, true) + path(`M${x - 4} ${lvl}H${x + 4}V78A4 4 0 0 1 ${x - 4} 78Z`, c);
  return tube(24, 50) + tube(50, 36) + tube(76, 60) + path(rectD(6, 30, 88, 8) + rectD(14, 32, 12, 4) + rectD(44, 32, 12, 4) + rectD(70, 32, 12, 4), c, true) + rect(8, 88, 84, 6, c) + rect(8, 38, 4, 56, c) + rect(88, 38, 4, 56, c);
});
def('he_dna', 'DNA-SPIRAL', 'vetenskap', 1, (c) => {
  let o = '';
  const A = [], B = [];
  for (let i = 0; i <= 48; i++) { const y = 4 + i * 1.92, ph = (i / 48) * Math.PI * 3; A.push([50 + Math.sin(ph) * 26, y]); B.push([50 - Math.sin(ph) * 26, y]); }
  for (const P of [A, B]) for (let i = 0; i < 48; i++) o += poly(bar(...P[i], ...P[i + 1], 7), c);
  for (let i = 2; i < 48; i += 4) { const [ax, y] = A[i], bx = B[i][0]; if (Math.abs(ax - bx) > 8) o += rect(Math.min(ax, bx), y - 1.6, Math.abs(ax - bx), 3.2, c); }
  return o;
});
def('he_magnet', 'MAGNET', 'vetenskap', 1, (c) => path('M14 8H38V50A12 12 0 0 0 62 50V8H86V50A36 36 0 0 1 14 50Z' + 'M14 22H38V26H14ZM62 22H86V26H62Z', c, true));
def('he_bulb', 'GLÖDLAMPA', 'vetenskap', 1, (c) => path('M50 6A30 30 0 0 1 68 60Q64 64 64 72H36Q36 64 32 60A30 30 0 0 1 50 6Z' + 'M44 66L40 40L46 44L50 36L54 44L60 40L56 66H54L57 46L53 49L50 43L47 49L43 46L46 66Z', c, true)
  + path(rectD(36, 74, 28, 6) + rectD(36, 82, 28, 6), c) + path('M40 90H60L56 96H44Z', c));
def('he_gears3', 'TRE KUGGHJUL', 'vetenskap', 1, (c) => {
  const gear = (cx, cy, R, n, rot = 0) => {
    const step = 360 / n, pts = [];
    for (let i = 0; i < n; i++) { const a = rot + i * step; pts.push(polar(cx, cy, R * 0.76, a - step * 0.32), polar(cx, cy, R, a - step * 0.18), polar(cx, cy, R, a + step * 0.18), polar(cx, cy, R * 0.76, a + step * 0.32)); }
    return path(polyD(pts) + circD(cx, cy, R * 0.32), c, true);
  };
  return gear(38, 38, 33, 10, 0) + gear(76, 70, 22, 8, 12) + gear(28, 80, 17, 7, 10);
});
def('he_chip', 'DATORCHIP', 'vetenskap', 1, (c) => path(rectD(22, 22, 56, 56) + rectD(32, 32, 36, 36), c, true) + rect(38, 38, 24, 24, c)
  + [28, 39, 50, 61, 72].map((v) => rect(v - 2.5, 6, 5, 16, c) + rect(v - 2.5, 78, 5, 16, c) + rect(6, v - 2.5, 16, 5, c) + rect(78, v - 2.5, 16, 5, c)).join(''));
def('he_dish', 'PARABOL', 'vetenskap', 1, (c) => g('rotate(-40 40 50)', path('M12 26A38 38 0 0 0 88 26Z', c)) + poly(bar(44, 46, 70, 22, 3.5), c) + circ(72, 20, 5, c)
  + path('M80 8A16 16 0 0 1 92 20L88 22A12 12 0 0 0 79 12Z' + 'M82 0A24 24 0 0 1 100 18L96 20A20 20 0 0 0 81 4Z', c)
  + poly([[40, 62], [52, 62], [62, 94], [30, 94]], c) + rect(22, 92, 56, 5, c));
def('he_radiomast', 'RADIOMAST', 'vetenskap', 1, (c) => {
  const w = (r) => path(`M${50 - r} 30A${r} ${r} 0 0 1 ${50 - r * 0.42} ${30 - r * 0.9}L${50 - r * 0.42 + 2.6} ${30 - r * 0.9 + 3}A${r - 4} ${r - 4} 0 0 0 ${50 - r + 4} 30Z`, c);
  return poly(bar(50, 34, 32, 96, 5), c) + poly(bar(50, 34, 68, 96, 5), c) + [50, 64, 78].map((y) => { const k = (y - 34) / 62; return rect(50 - 18 * k, y, 36 * k, 4, c); }).join('')
    + poly(bar(50 - 18 * (64 - 34) / 62, 66, 50 + 18 * (80 - 34) / 62, 80, 3), c) + circ(50, 30, 7, c) + both(w(20) + w(31));
});
def('he_plug', 'STICKPROPP', 'vetenskap', 1, (c) => rect(34, 4, 7, 22, c) + rect(59, 4, 7, 22, c) + path('M24 24H76V48Q76 66 58 68V80Q58 92 46 96L40 92Q46 88 46 80V68Q24 66 24 48Z' + polyD([[54, 30], [40, 48], [50, 48], [44, 62], [60, 42], [50, 42], [56, 30]]), c, true));
def('he_solarpanel', 'SOLPANEL', 'vetenskap', 1, (c) => {
  let o = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const q = (u, v) => [10 + u * 80 + (1 - v) * 6, 40 + v * 36];
    const u0 = i / 4 + 0.008, u1 = (i + 1) / 4 - 0.008, v0 = j / 3 + 0.03, v1 = (j + 1) / 3 - 0.03;
    o += poly([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)].map(([x, y], k) => [x - (k === 0 || k === 3 ? 0 : 0) - (1 - (k < 2 ? v0 : v1)) * 0, y]), c);
  }
  return o + rect(46, 76, 8, 14, c) + rect(30, 90, 40, 6, c) + circ(80, 18, 9, c)
    + Array.from({ length: 6 }, (_, i) => poly(bar(...polar(80, 18, 12, 120 + i * 36), ...polar(80, 18, 17, 120 + i * 36), 3), c)).join('');
});
def('he_robot', 'ROBOTHUVUD', 'vetenskap', 1, (c) => rect(48, 8, 4, 12, c) + circ(50, 8, 5, c)
  + path('M22 22H78Q86 22 86 30V70Q86 78 78 78H22Q14 78 14 70V30Q14 22 22 22Z' + circD(36, 44, 8) + circD(64, 44, 8) + 'M34 60H66V68H34Z', c, true)
  + circ(36, 44, 3.5, c) + circ(64, 44, 3.5, c) + rect(42, 60, 2.5, 8, c) + rect(49, 60, 2.5, 8, c) + rect(56, 60, 2.5, 8, c)
  + rect(6, 38, 8, 22, c) + rect(86, 38, 8, 22, c) + rect(36, 78, 28, 6, c) + path('M24 84H76L80 96H20Z', c));
def('he_monitor', 'BILDSKÄRM', 'vetenskap', 1, (c) => path('M8 12H92V70H8Z' + 'M15 19H85V63H15Z', c, true)
  + path('M22 54L36 38L46 48L60 30L78 54Z', c) + circ(28, 30, 5, c) + poly([[42, 70], [58, 70], [62, 86], [38, 86]], c) + rect(26, 86, 48, 7, c));
def('he_battery', 'BATTERI', 'vetenskap', 0, (c) => path('M10 26H84V74H10Z' + 'M16 32H78V68H16Z', c, true) + rect(84, 40, 8, 20, c)
  + rect(21, 37, 12, 26, c) + rect(36, 37, 12, 26, c) + rect(51, 37, 12, 26, c));
def('he_molecule', 'MOLEKYL', 'vetenskap', 1, (c) => {
  const P = [[50, 48, 14], [22, 24, 10], [82, 26, 9], [20, 78, 9], [76, 80, 11], [50, 10, 6]];
  return [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5]].map(([a, b]) => poly(bar(P[a][0], P[a][1], P[b][0], P[b][1], 5), c)).join('')
    + P.map(([x, y, r]) => circ(x, y, r, c)).join('')
});
def('he_prism', 'PRISMA', 'vetenskap', 1, (c) => path(polyD([[42, 12], [72, 78], [12, 78]]) + polyD([[42, 26], [62, 71], [22, 71]]), c, true)
  + poly(bar(0, 56, 30, 48, 4), c) + [0, 1, 2, 3, 4].map((i) => poly([[56, 46 + i * 1.4], [99, 30 + i * 11], [99, 37 + i * 11], [56, 48 + i * 1.4]], c)).join(''));
def('he_rulersquare', 'LINJAL OCH VINKEL', 'vetenskap', 1, (c) => path(polyD([[8, 8], [8, 92], [92, 92]]) + polyD([[18, 36], [18, 82], [64, 82]]), c, true)
  + g('rotate(-45 50 50)', path(rectD(4, 40, 92, 16) + Array.from({ length: 9 }, (_, i) => rectD(12 + i * 9.5, 40, 2.4, i % 2 ? 5 : 8)).join(''), c, true)));
def('he_thermometer', 'TERMOMETER', 'vetenskap', 0, (c) => path('M42 70V14A8 8 0 0 1 58 14V70A15 15 0 1 1 42 70Z' + 'M46 72V14A4 4 0 0 1 54 14V72A11 11 0 1 1 46 72Z', c, true)
  + path('M47.5 40H52.5V74A9 9 0 1 1 47.5 74Z', c) + [22, 32, 42, 52, 62].map((y) => rect(62, y, y % 20 === 2 ? 14 : 9, 3, c)).join(''));

// ================================================================== TECKEN & SYMBOLER
// en båge (ringsektor) från vinkel a0 till a1
function arcBandD(cx, cy, r1, r2, a0, a1, n = 24) {
  const A = [], B = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; A.push(polar(cx, cy, r1, a)); B.push(polar(cx, cy, r2, a)); }
  return polyD([...A, ...B.reverse()]);
}
// två kupade händer (skål) under något
const cupHands = (c) => path('M4 60Q8 54 15 58L30 72Q40 78 50 78Q60 78 70 72L85 58Q92 54 96 60Q97 66 90 74Q74 94 50 94Q26 94 10 74Q3 66 4 60Z'
  + 'M18 72L26 80L25 81L17 73ZM82 72L74 80L75 81L83 73Z' + 'M49.2 80H50.8V93H49.2Z', c, true);
const finger = (x, top, w, bot = 62) => `M${x} ${bot}V${top + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${top + w / 2}V${bot}Z`;
def('he_openhand', 'ÖPPEN HAND', 'tecken', 1, (c) => path(finger(29, 16, 11) + finger(42, 6, 11.5) + finger(55.5, 10, 11) + finger(68.5, 24, 10), c)
  + path('M29 50H78.5V70Q78.5 95 54 95H47Q32 95 26 82L10 60Q8 52 15 51Q20 51 24 56L29 63Z', c));
def('he_handshake', 'HANDSLAG', 'tecken', 2, (c) => g('rotate(-30 15 64)', path(rectD(6, 51, 18, 26) + rectD(19, 51, 2.6, 26), c, true)) + g('rotate(30 85 64)', path(rectD(76, 51, 18, 26) + rectD(78.4, 51, 2.6, 26), c, true))
  + path('M22 46Q34 36 50 36Q66 36 78 46L80 62Q74 66 66 64L28 64Z', c)
  + [30, 39, 48, 57].map((x, i) => path(`M${x} 56H${x + 8}V${74 - i * 1.5}A4 4 0 0 1 ${x} ${74 - i * 1.5}Z`, c)).join('')
  + path('M64 58H76Q78 66 72 70L64 68Z', c) + path('M34 40Q46 26 62 30L60 37Q48 35 40 46Z', c));
def('he_peace', 'FREDSMÄRKE', 'tecken', 0, (c) => path(ringD(50, 50, 46, 37), c, true) + rect(45.5, 6, 9, 88, c)
  + poly(bar(50, 50, ...polar(50, 50, 40, 135), 9), c) + poly(bar(50, 50, ...polar(50, 50, 40, 45), 9), c));
def('he_recycle', 'KRETSLOPP', 'tecken', 1, (c) => rotN(path(arcBandD(50, 50, 44, 32, -150, -52, 20), c) + poly([polar(50, 50, 48, -52), polar(50, 50, 28, -52), polar(50, 50, 38, -32)], c), 3));
def('he_rings2', 'TVÅ RINGAR', 'tecken', 1, (c) => path(arcBandD(37, 50, 31, 22, 62.5 + 16, 62.5 + 360 - 16, 64), c) + path(arcBandD(63, 50, 31, 22, -117.5 + 16, -117.5 + 360 - 16, 64), c));
def('he_family', 'FAMILJ', 'tecken', 1, (c) => {
  const fig = (x, top, s) => circ(x, top + 8 * s, 8 * s, c) + path(`M${x - 13 * s} ${R1(top + 62 * s)}V${R1(top + 30 * s)}Q${x - 13 * s} ${R1(top + 19 * s)} ${x} ${R1(top + 19 * s)}Q${x + 13 * s} ${R1(top + 19 * s)} ${x + 13 * s} ${R1(top + 30 * s)}V${R1(top + 62 * s)}Z`, c)
    + rect(x - 9 * s, top + 60 * s, 7.5 * s, 34 * s, c) + rect(x + 1.5 * s, top + 60 * s, 7.5 * s, 34 * s, c);
  return fig(24, 6, 0.96) + fig(76, 8, 0.94) + fig(50, 40, 0.6);
});
def('he_heartinhands', 'HJÄRTA I HÄNDER', 'tecken', 1, (c) => cupHands(c) + path('M50 70C24 52 20 36 30 26C38 18 47 22 50 30C53 22 62 18 70 26C80 36 76 52 50 70Z', c));
def('he_note', 'NOTER', 'tecken', 0, (c) => ell(28, 78, 13, 9.5, -22, c) + ell(72, 70, 13, 9.5, -22, c) + rect(36, 16, 6, 62, c) + rect(80, 8, 6, 62, c)
  + poly([[36, 16], [86, 8], [86, 20], [36, 28]], c));
def('he_check', 'BOCK', 'tecken', 0, (c) => poly([[8, 54], [22, 40], [40, 58], [80, 14], [94, 28], [40, 86]], c));
def('he_handsglobe', 'VÄRLDEN I HÄNDER', 'tecken', 1, (c) => cupHands(c) + path(circD(50, 40, 32) + ellD(50, 40, 14, 31) + ellD(50, 40, 10, 30) + 'M19 38H81V42H19Z' + 'M48 9H52V71H48Z', c, true));
def('he_hearts2', 'TVÅ HJÄRTAN', 'tecken', 0, (c) => {
  const hD = (x, y, s) => `M${x} ${y + 30 * s}C${x - 30 * s} ${y + 8 * s} ${x - 34 * s} ${y - 14 * s} ${x - 20 * s} ${y - 24 * s}C${x - 10 * s} ${y - 31 * s} ${x - 2 * s} ${y - 24 * s} ${x} ${y - 16 * s}C${x + 2 * s} ${y - 24 * s} ${x + 10 * s} ${y - 31 * s} ${x + 20 * s} ${y - 24 * s}C${x + 34 * s} ${y - 14 * s} ${x + 30 * s} ${y + 8 * s} ${x} ${y + 30 * s}Z`;
  return path(hD(36, 44, 1.15) + hD(36, 45, 0.82), c, true) + path(hD(64, 58, 1.1), c);
});
def('he_community', 'FOLKET', 'tecken', 1, (c) => {
  const fig = (x, y, s) => circ(x, y, 8 * s, c) + path(`M${R1(x - 10 * s)} ${R1(y + 46 * s)}V${R1(y + 20 * s)}Q${R1(x - 10 * s)} ${R1(y + 11 * s)} ${x} ${R1(y + 11 * s)}Q${R1(x + 10 * s)} ${R1(y + 11 * s)} ${R1(x + 10 * s)} ${R1(y + 20 * s)}V${R1(y + 46 * s)}Z`, c)
    + poly(bar(x - 7 * s, y + 17 * s, x - 20 * s, y - 8 * s, 6 * s), c) + poly(bar(x + 7 * s, y + 17 * s, x + 20 * s, y - 8 * s, 6 * s), c)
    + rect(x - 8 * s, y + 44 * s, 6.5 * s, 26 * s, c) + rect(x + 1.5 * s, y + 44 * s, 6.5 * s, 26 * s, c);
  return fig(22, 32, 0.9) + fig(78, 32, 0.9) + fig(50, 20, 1.05);
});
def('he_equal', 'JÄMLIKHET', 'tecken', 0, (c) => path(ringD(50, 50, 46, 37), c, true) + rect(24, 32, 52, 12, c) + rect(24, 56, 52, 12, c));
def('he_padlock', 'HÄNGLÅS', 'tecken', 1, (c) => path('M26 44V32A24 24 0 0 1 74 32V44H64V32A14 14 0 0 0 36 32V44Z', c)
  + path('M16 44H84Q88 44 88 48V90Q88 95 84 95H16Q12 95 12 90V48Q12 44 16 44Z' + circD(50, 62, 7) + 'M46 64H54L56 82H44Z', c, true));
def('he_speech', 'PRATBUBBLA', 'tecken', 0, (c) => path('M50 8C76 8 94 24 94 44C94 64 76 80 50 80Q42 80 36 78L12 94L20 72Q6 60 6 44C6 24 24 8 50 8Z' + circD(30, 44, 6) + circD(50, 44, 6) + circD(70, 44, 6), c, true));
def('he_home', 'HEMMET', 'tecken', 0, (c) => path('M50 6L96 46H84V94H16V46H4Z' + 'M50 84C30 70 26 58 32 50C37 44 46 46 50 52C54 46 63 44 68 50C74 58 70 70 50 84Z', c, true) + rect(70, 10, 10, 22, c));

// ================================================================== ORNAMENT
// arkimedisk spiral som band: från radie r0 till r1 på `turns` varv, bredd w0→w1
function spiralD(cx, cy, r0, r1, turns, w0, w1, a0 = 0, dir = 1, n = 60) {
  const A = [], B = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + dir * t * turns * 360, r = r0 + (r1 - r0) * t, w = (w0 + (w1 - w0) * t) / 2;
    A.push(polar(cx, cy, r + w, a)); B.push(polar(cx, cy, Math.max(0, r - w), a));
  }
  return polyD([...A, ...B.reverse()]);
}
// en öppen linje (punkter) som fylld bana med bredden w
function strokeD(P, w) {
  const L = [], Rr = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    L.push([P[i][0] - (dy / n) * w / 2, P[i][1] + (dx / n) * w / 2]); Rr.push([P[i][0] + (dy / n) * w / 2, P[i][1] - (dx / n) * w / 2]);
  }
  return polyD([...L, ...Rr.reverse()]);
}
def('he_knotband', 'FLÄTBAND', 'ornament', 1, (c) => {
  let o = rect(2, 16, 96, 5, c) + rect(2, 79, 96, 5, c);
  const P = 64, A = 20, X0 = 4, X1 = 96;
  const cross = []; for (let k = -2; k < 6; k++) cross.push(2 + k * (P / 2));
  for (const s of [1, -1]) {
    let run = [];
    const flush = () => { if (run.length > 1) o += path(strokeD(run, 8), c); run = []; };
    for (let x = X0; x <= X1; x += 1) {
      const xc = cross.reduce((m, v) => (Math.abs(v - x) < Math.abs(m - x) ? v : m)), k = Math.round((xc - 2) / (P / 2));
      const under = ((k % 2 + 2) % 2 === 0) === (s === 1);
      if (under && Math.abs(x - xc) < 7) { flush(); continue; }
      run.push([x, 50 + s * A * Math.sin((2 * Math.PI * (x - 2)) / P)]);
    }
    flush();
  }
  return o;
});
def('he_meander', 'MEANDERBAND', 'ornament', 1, (c) => {
  let o = rect(2, 22, 96, 5, c) + rect(2, 73, 96, 5, c);
  for (const x of [6, 30, 54, 78]) {
    const P = [[x, 75], [x, 34], [x + 18, 34], [x + 18, 62], [x + 8, 62], [x + 8, 46]];
    for (let i = 0; i < P.length - 1; i++) o += rect(Math.min(P[i][0], P[i + 1][0]) - 2.5, Math.min(P[i][1], P[i + 1][1]) - 2.5, Math.abs(P[i][0] - P[i + 1][0]) + 5, Math.abs(P[i][1] - P[i + 1][1]) + 5, c);
  }
  return o;
});
def('he_rosettegeo', 'GEOMETRISK ROSETT', 'ornament', 1, (c) => {
  const vD = (a, r) => { const [x, y] = polar(50, 50, r, a), [mx, my] = polar(50, 50, r / 2, a), [lx, ly] = polar(mx, my, r * 0.2, a - 90), [rx, ry] = polar(mx, my, r * 0.2, a + 90); return `M50 50Q${R1(lx)} ${R1(ly)} ${R1(x)} ${R1(y)}Q${R1(rx)} ${R1(ry)} 50 50Z`; };
  return path(ringD(50, 50, 48, 43), c, true) + Array.from({ length: 12 }, (_, i) => path(vD(i * 30 - 90, 40), c)).join('') + path(ringD(50, 50, 14, 9), c, true)
    + Array.from({ length: 12 }, (_, i) => circ(...polar(50, 50, 40, i * 30 - 75), 2.6, c)).join('');
});
def('he_floweroflife', 'LIVETS BLOMMA', 'ornament', 2, (c) => path(ringD(50, 50, 47, 42.5), c, true) + [[50, 50], ...Array.from({ length: 6 }, (_, i) => polar(50, 50, 20, i * 60 - 90))]
  .map(([x, y]) => path(ringD(x, y, 21.6, 18.4), c, true)).join(''));
def('he_loopsquare', 'SEVÄRDHETSMÄRKE', 'ornament', 1, (c) => {
  const lp = (x, y) => path(ringD(x, y, 16, 9), c, true);
  return lp(24, 24) + lp(76, 24) + lp(24, 76) + lp(76, 76) + rect(34.5, 24, 8, 52, c) + rect(57.5, 24, 8, 52, c) + rect(24, 34.5, 52, 8, c) + rect(24, 57.5, 52, 8, c);
});
def('he_guilloche', 'GUILLOCHE', 'ornament', 2, (c) => Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 15} 50 50)" d="${ellD(50, 50, 47, 15) + ellD(50, 50, 44.5, 12.5)}" fill="${c}" fill-rule="evenodd"/>`).join('')
  + path(ringD(50, 50, 9, 5), c, true));
def('he_girih', 'GIRIHSTJÄRNA', 'ornament', 2, (c) => path(starD(10, 48, 32) + starD(10, 41.5, 28.5), c, true)
  + path(polyD(Array.from({ length: 10 }, (_, i) => polar(50, 50, 24, -90 + 18 + i * 36))) + polyD(Array.from({ length: 10 }, (_, i) => polar(50, 50, 20, -90 + 18 + i * 36))), c, true)
  + polyS(starPts(10, 16, 7), c) + Array.from({ length: 10 }, (_, i) => poly(bar(...polar(50, 50, 22, -90 + i * 36), ...polar(50, 50, 31, -90 + i * 36), 2.6), c)).join(''));
def('he_damask', 'DAMASK', 'ornament', 2, (c) => path('M50 4C60 18 72 30 72 50C72 70 60 82 50 96C40 82 28 70 28 50C28 30 40 18 50 4Z' + 'M50 16C57 27 65 37 65 50C65 63 57 73 50 84C43 73 35 63 35 50C35 37 43 27 50 16Z', c, true)
  + path('M50 26C55 34 58 42 58 50C58 58 55 66 50 74C45 66 42 58 42 50C42 42 45 34 50 26Z', c)
  + both(path(spiralD(13, 30, 2, 9, 1.1, 2.5, 5, 90, -1), c) + path(ribbonQ([18, 38], [24, 48], [28, 50], 5, 2), c) + path(spiralD(13, 70, 2, 9, 1.1, 2.5, 5, 270, 1), c) + path(ribbonQ([18, 62], [24, 52], [28, 50], 5, 2), c))
  + circ(50, 2.5, 2.5, c) + circ(50, 97.5, 2.5, c));
def('he_zigzag', 'SICKSACK', 'ornament', 0, (c) => [14, 42, 70].map((y) => {
  const T = [], B = [];
  for (let i = 0; i <= 6; i++) { const x = 2 + i * 16, yy = y + (i % 2 ? 16 : 0); T.push([x, yy]); B.push([x, yy + 10]); }
  return poly([...T, ...B.reverse()], c);
}).join(''));
def('he_lattice', 'ROMBGALLER', 'ornament', 1, (c) => path(rectD(6, 6, 88, 88) + rectD(12, 12, 76, 76), c, true)
  + [-1, 1].map((s) => [-38, -19, 0, 19, 38].map((k) => {
    // diagonal genom (50+k, 50) med lutning s, klippt mot rutan 12..88
    const pts = [];
    for (const t of [-60, 60]) pts.push([50 + k + t, 50 + s * t]);
    const clip = ([x1, y1], [x2, y2]) => {
      let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
      for (const [p, q] of [[-dx, x1 - 11], [dx, 89 - x1], [-dy, y1 - 11], [dy, 89 - y1]]) { if (p === 0) continue; const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
      return t0 < t1 ? [[x1 + dx * t0, y1 + dy * t0], [x1 + dx * t1, y1 + dy * t1]] : null;
    };
    const cl = clip(...pts);
    return cl ? poly(bar(...cl[0], ...cl[1], 4.5), c) : '';
  }).join('')).join(''));
// pass (fyrpass, trepass …): unionen av n cirklar som en stjärnformad kontur sedd från mitten
function foilD(n, d, rl, rot = -90, cx = 50, cy = 50, core = 0) {
  const pts = [];
  for (let i = 0; i < 240; i++) {
    const th = (i / 240) * 360;
    let r = core;
    for (let k = 0; k < n; k++) {
      const ph = rot + (k * 360) / n, dd = ((th - ph) * Math.PI) / 180, s2 = rl * rl - d * d * Math.sin(dd) ** 2;
      if (s2 >= 0) r = Math.max(r, d * Math.cos(dd) + Math.sqrt(s2));
    }
    pts.push(polar(cx, cy, r, th));
  }
  return polyD(pts);
}
def('he_quatrefoil', 'FYRPASS', 'ornament', 0, (c) => path(foilD(4, 25, 22, -90) + foilD(4, 25, 15, -90, 50, 50, 24), c, true) + poly([[50, 34], [66, 50], [50, 66], [34, 50]], c));
def('he_trefoil', 'TREPASS', 'ornament', 0, (c) => path(foilD(3, 22, 25, -90, 50, 54) + foilD(3, 22, 18, -90, 50, 54, 18), c, true) + polyS(starPts(3, 15, 6, 50, 54, -90), c));
def('he_cinquefoil', 'FEMPASS', 'ornament', 0, (c) => path(foilD(5, 28, 19, -90) + foilD(5, 28, 12, -90, 50, 50, 24), c, true) + circ(50, 50, 12, c));
def('he_volutes', 'VOLUTER', 'ornament', 1, (c) => both(path(spiralD(24, 40, 3, 20, 1.6, 3, 10, 90, 1), c)) + rect(24, 54.5, 52, 9, c) + rect(30, 64, 40, 5, c)
  + path('M40 69H60L56 90H44Z', c) + rect(34, 90, 32, 6, c));
def('he_hearttree', 'HJÄRTTRÄD', 'ornament', 2, (c) => {
  const heart = (x, y, s, rot = 0) => g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, path('M0 10C-12 2 -14 -6 -8 -10C-4 -13 -1 -11 0 -7C1 -11 4 -13 8 -10C14 -6 12 2 0 10Z', c));
  return heart(50, 82, 1.5) + rect(47.5, 24, 5, 52, c) + path(ribbonQ([50, 64], [30, 60], [22, 44], 4.5, 3), c) + path(ribbonQ([50, 64], [70, 60], [78, 44], 4.5, 3), c)
    + path(ribbonQ([50, 46], [36, 40], [32, 26], 4, 2.6), c) + path(ribbonQ([50, 46], [64, 40], [68, 26], 4, 2.6), c)
    + heart(22, 38, 1.05, 180) + heart(78, 38, 1.05, 180) + heart(32, 21, 0.85, 180) + heart(68, 21, 0.85, 180) + heart(50, 14, 1.15, 180)
    + ell(36, 56, 5, 2.4, -30, c) + ell(64, 56, 5, 2.4, 30, c);
});
def('he_eightrose', 'ÅTTABLADSROS', 'ornament', 1, (c) => {
  const pet = (a) => { const [x, y] = polar(50, 50, 40, a), [lx, ly] = polar(50, 50, 22, a - 22), [rx, ry] = polar(50, 50, 22, a + 22); return `M50 50Q${R1(lx)} ${R1(ly)} ${R1(x)} ${R1(y)}Q${R1(rx)} ${R1(ry)} 50 50Z`; };
  return path(ringD(50, 50, 48, 43), c, true) + Array.from({ length: 8 }, (_, i) => path(pet(i * 45 - 90), c)).join('') + Array.from({ length: 8 }, (_, i) => circ(...polar(50, 50, 33, i * 45 - 67.5), 3, c)).join('');
});
def('he_filigree', 'FILIGRAN', 'ornament', 2, (c) => both(path(spiralD(22, 30, 2, 11, 1.3, 2.4, 5, 0, -1), c) + path(ribbonQ([32, 30], [44, 34], [48, 50], 5, 4), c)
  + path(spiralD(22, 70, 2, 11, 1.3, 2.4, 5, 0, 1), c) + path(ribbonQ([32, 70], [44, 66], [48, 50], 5, 4), c) + path(spiralD(14, 50, 1.5, 7, 1.2, 2, 4, 180, 1), c) + path(ribbonQ([20, 52], [34, 56], [47, 50], 3.5, 3), c))
  + circ(50, 50, 6, c) + poly([[50, 6], [56, 22], [50, 36], [44, 22]], c) + poly([[50, 94], [56, 78], [50, 64], [44, 78]], c));
def('he_decofan', 'ART DECO-SOLFJÄDER', 'ornament', 1, (c) => {
  let o = path(arcBandD(50, 88, 46, 40, 180, 360, 40), c) + path('M38 88A12 12 0 0 1 62 88Z', c) + rect(4, 88, 92, 6, c);
  for (let i = 0; i < 9; i++) { const a = 180 + 10 + i * 20; o += poly([polar(50, 88, 15, a - 3), polar(50, 88, 37, a - 5.5), polar(50, 88, 37, a + 5.5), polar(50, 88, 15, a + 3)], c); }
  return o + path(arcBandD(50, 88, 31, 28, 180, 360, 30), c);
});
def('he_medallion', 'MEDALJONG', 'ornament', 2, (c) => path(ringD(50, 50, 38, 33), c, true) + Array.from({ length: 24 }, (_, i) => circ(...polar(50, 50, 43, i * 15), 3.6, c)).join('')
  + rotN(ell(50, 34, 4.6, 11, 0, c), 8) + path(ringD(50, 50, 9, 5), c, true));
def('he_tulips', 'TULPANER', 'ornament', 2, (c) => {
  const tulip = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, path('M-12 -10Q-14 6 0 12Q14 6 12 -10L6 -4L0 -14L-6 -4Z', c));
  return path('M28 78H72L66 96H34Z' + rectD(34, 84, 32, 3), c, true) + rect(24, 74, 52, 5, c)
    + rect(48, 26, 4, 50, c) + path(ribbonQ([50, 72], [30, 62], [22, 34], 4, 3), c) + path(ribbonQ([50, 72], [70, 62], [78, 34], 4, 3), c)
    + tulip(50, 18, 1.15) + tulip(21, 26, 1) + tulip(79, 26, 1)
    + path('M48 62Q36 54 34 42Q44 48 48 56Z', c) + path('M52 62Q64 54 66 42Q56 48 52 56Z', c);
});
def('he_hearts4', 'FYRA HJÄRTAN', 'ornament', 0, (c) => rotN(path('M50 45C35 36 31 25 35 15C39 7 46 8 50 15C54 8 61 7 65 15C69 25 65 36 50 45Z', c), 4, 0));
def('he_scales', 'FJÄLLMÖNSTER', 'ornament', 0, (c) => {
  let o = '';
  for (let j = 0; j < 6; j++) for (const x of j % 2 ? [26, 50, 74] : [14, 38, 62, 86]) o += path(arcBandD(x, 12 + j * 13, 12, 7.5, 0, 180, 16), c);
  return o + rect(2, 88, 96, 6, c) + rect(2, 6, 96, 6, c);
});
