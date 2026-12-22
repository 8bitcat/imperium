// IMPERIUM 5.42 — FLAGGSKAPARENS POLITISKA SYMBOLER: RÖRELSER & PROTEST, FRED & ENIGHET (prefix ro_).
// Carl 12-22: «utöka också flaggskaparen enormt mycket med politiska symboler». Läses in av flagmaker.js efter
// flagsymbols.js. Allmänna motiv: inga vapen, inga riktiga partiers eller organisationers märken, inga flaggor.
import { def, H } from './flagsymbols.js';
const { R1, polar, poly, path, circ, rect, ell, circD, ellD, ringD, polyD, rectD, bar, g, rotN, flipX, sprig } = H;

// ---------- egna ritverktyg ----------
const n1 = (v) => R1(v);
// rundad rektangel som element och som path-data (medurs)
const rr = (x, y, w, h, r, c) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(r)}" fill="${c}"/>`;
const rrD = (x, y, w, h, r) => `M${n1(x + r)} ${n1(y)}H${n1(x + w - r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + w)} ${n1(y + r)}V${n1(y + h - r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + w - r)} ${n1(y + h)}`
  + `H${n1(x + r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x)} ${n1(y + h - r)}V${n1(y + r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + r)} ${n1(y)}Z`;
// en tjock linje med runda ändar
const cap = (x1, y1, x2, y2, w, c) => poly(bar(x1, y1, x2, y2, w), c) + circ(x1, y1, w / 2, c) + circ(x2, y2, w / 2, c);
// ringsektor från vinkel a0 till a1
function arcD(cx, cy, r1, r2, a0, a1, n = 28) {
  const A = [], B = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; A.push(polar(cx, cy, r1, a)); B.push(polar(cx, cy, r2, a)); }
  return polyD([...A, ...B.reverse()]);
}
// hjärta inpassat i en ruta (mitten cx,cy, bredd w, höjd h)
function heartPts(cx, cy, w, h, n = 72) {
  const P = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    P.push([16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
  }
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return P.map(([x, y]) => [cx - w / 2 + ((x - x0) / (x1 - x0)) * w, cy - h / 2 + ((y - y0) / (y1 - y0)) * h]);
}
const heartD = (cx, cy, w, h) => polyD(heartPts(cx, cy, w, h));
// en öppen hand i egna koordinater: handflatan runt 0,0, fingrarna uppåt, tummen till vänster, handleden nedåt (wr = längd)
const HAND = (c, wr = 14) => rr(-16, -4, 32, 30, 7, c) + cap(-12, 0, -12, -23, 6.4, c) + cap(-4, 0, -4, -30, 6.4, c) + cap(4, 0, 4, -28, 6.4, c)
  + cap(12, 0, 12, -20, 6.2, c) + cap(-14, 17, -27, 1, 7, c) + rect(-12, 22, 24, wr, c);
const hand = (c, tf, wr) => g(tf, HAND(c, wr));
// en människa: huvud i x,yh; skala s; ben 'stand' | 'walk'
function person(c, x, yh, s = 1, legs = 'stand') {
  const P = (dx, dy) => `${n1(x + dx * s)} ${n1(yh + dy * s)}`;
  let o = circ(x, yh, 7 * s, c) + path(`M${P(-9, 13)}Q${P(0, 8)} ${P(9, 13)}L${P(7.5, 34)}L${P(-7.5, 34)}Z`, c);
  if (legs === 'walk') o += poly(bar(x - 2 * s, yh + 32 * s, x - 10 * s, yh + 53 * s, 6.2 * s), c) + poly(bar(x + 2 * s, yh + 32 * s, x + 9 * s, yh + 53 * s, 6.2 * s), c);
  else o += poly(bar(x - 3.6 * s, yh + 32 * s, x - 4.8 * s, yh + 53 * s, 6.2 * s), c) + poly(bar(x + 3.6 * s, yh + 32 * s, x + 4.8 * s, yh + 53 * s, 6.2 * s), c);
  return o;
}
// en flygande duva åt vänster (vingarna uppåt), i rutan ungefär 4..96
const DOVE_BODY = 'M14 54Q12 41 23 39Q32 38 37 46Q52 52 70 54L93 47L89 58L97 67L74 65Q54 73 36 67Q20 63 14 54Z';
const DOVE_WING = 'M33 49Q38 26 55 12Q66 5 84 3Q76 11 74 17Q82 15 89 16Q79 23 74 29Q81 29 86 32Q73 40 64 54Z';
const dove = (c) => path(DOVE_BODY, c) + path(DOVE_WING, c) + poly([[16, 46], [5, 50], [15, 52]], c);
// en blomma i polärform (n blad) med ett hål i mitten
function flowerD(n, R, depth, cx, cy, hole = 0, rot = -90) {
  const pts = [];
  for (let i = 0; i < 144; i++) {
    const a = (i / 144) * 360, loc = ((((a - rot) % (360 / n)) + 360) % (360 / n)) / (360 / n);
    pts.push(polar(cx, cy, R * (1 - depth + depth * Math.sin(Math.PI * loc)), a));
  }
  return polyD(pts) + (hole ? circD(cx, cy, hole) : '');
}

// ================================================================== RÖRELSER & PROTEST
def('ro_megaphone', 'MEGAFON', 'rorelse', 1, (c) => rr(6, 40, 14, 20, 3, c) + poly([[18, 38], [54, 18], [54, 82], [18, 62]], c) + rr(52, 14, 9, 72, 4, c)
  + poly([[22, 60], [33, 60], [31, 80], [20, 80]], c) + path(arcD(58, 50, 18, 24, -40, 40), c) + path(arcD(58, 50, 29, 35, -45, 45), c));
def('ro_sign', 'PROTESTSKYLT', 'rorelse', 0, (c) => path(rrD(8, 6, 84, 54, 5) + polyD([[44, 13], [56, 13], [54, 40], [46, 40]]) + circD(50, 49, 5.2), c, true)
  + rect(45, 58, 10, 38, c));
def('ro_exclaim', 'UTROPSTECKEN', 'rorelse', 0, (c) => path(ringD(50, 50, 46, 37), c, true) + poly([[42, 19], [58, 19], [55, 60], [45, 60]], c) + circ(50, 72, 7, c));
def('ro_venus', 'KVINNOSYMBOLEN', 'rorelse', 0, (c) => path(ringD(50, 35, 29, 19), c, true) + rect(44.5, 62, 11, 34, c) + rect(32, 74, 36, 10, c));
def('ro_equality', 'JÄMSTÄLLDHET', 'rorelse', 0, (c) => path(ringD(36, 60, 21, 14), c, true) + rect(32.5, 80, 7, 16, c) + rect(25, 85, 22, 7, c)
  + path(ringD(62, 42, 21, 14), c, true) + poly(bar(75, 29, 86, 18, 7), c) + poly([[94, 6], [94, 27], [73, 6]], c));
def('ro_flowerfist', 'BLOMMA I HANDEN', 'rorelse', 1, (c) => path(flowerD(5, 19, 0.45, 50, 22, 5), c) + rect(47.5, 36, 5, 26, c)
  + ell(38, 44, 9, 4, -30, c) + path(rrD(31, 54, 36, 26, 9) + rectD(44, 61, 20, 2.6) + rectD(44, 67, 20, 2.6) + rectD(44, 73, 18, 2.6), c, true)
  + rr(27, 51, 26, 9, 4.5, c) + rect(37, 78, 26, 18, c));
def('ro_globesprout', 'JORDEN SOM GRÖNSKAR', 'rorelse', 1, (c) => path(ringD(50, 61, 34, 28), c, true) + path(ellD(50, 61, 15, 30) + ellD(50, 61, 10, 30), c, true)
  + rect(20, 58, 60, 6, c) + rect(47.5, 10, 5, 18, c) + ell(37, 15, 12, 5.5, -28, c) + ell(63, 13, 12, 5.5, 28, c));
def('ro_sapling', 'PLANTA I HÄNDER', 'rorelse', 1, (c) => path('M6 58Q10 52 17 56L32 68Q50 76 68 68L83 56Q90 52 94 58Q96 66 88 75Q72 93 50 93Q28 93 12 75Q4 66 6 58Z'
  + 'M49.2 78H50.8V92H49.2Z', c, true) + ell(50, 68, 22, 7, 0, c) + rect(47.5, 30, 5, 38, c)
  + ell(33, 34, 16, 7.5, -32, c) + ell(67, 26, 16, 7.5, 32, c) + ell(50, 15, 6, 11, 0, c));
def('ro_raisedhands', 'UPPSTRÄCKTA HÄNDER', 'rorelse', 1, (c) => hand(c, 'translate(50 36) scale(0.6)', 74)
  + hand(c, 'translate(22 52) rotate(-14) scale(0.52)', 66) + hand(c, 'translate(78 52) rotate(14) scale(0.52)', 66));
def('ro_march', 'DEMONSTRATIONSTÅG', 'rorelse', 1, (c) => path(rectD(8, 6, 84, 24) + rectD(18, 15, 18, 5) + rectD(41, 15, 18, 5) + rectD(64, 15, 18, 5), c, true)
  + rect(10, 28, 5, 34, c) + rect(85, 28, 5, 34, c) + person(c, 24, 46, 0.92, 'walk') + person(c, 50, 42, 0.98, 'walk') + person(c, 76, 46, 0.92, 'walk')
  + cap(17, 59, 12.5, 48, 4.5, c) + cap(83, 59, 87.5, 48, 4.5, c) + cap(57, 56, 66, 40, 4.5, c));
def('ro_footsteps', 'FOTSPÅR', 'rorelse', 0, (c) => {
  const foot = (tf, mir) => g(tf + (mir ? ' scale(-1 1)' : ''), ell(0, 0, 10.5, 19, 0, c) + circ(-7, -26, 4.4, c) + circ(0, -28.5, 3.7, c)
    + circ(6, -27, 3.3, c) + circ(10.5, -23.5, 3, c) + circ(13, -18.5, 2.6, c));
  return foot('translate(31 73) rotate(-12) scale(1.18)', true) + foot('translate(69 45) rotate(12) scale(1.22)', false);
});
def('ro_microphone', 'MIKROFON', 'rorelse', 1, (c) => path(rrD(36, 6, 28, 46, 14) + rectD(41, 20, 18, 3) + rectD(41, 27, 18, 3) + rectD(41, 34, 18, 3), c, true)
  + path(arcD(50, 38, 20, 26, 0, 180), c) + rect(23.5, 34, 6, 6, c) + rect(70.5, 34, 6, 6, c) + rect(47, 63, 6, 20, c) + rr(28, 82, 44, 10, 5, c));
def('ro_umbrella', 'PARAPLY', 'rorelse', 1, (c) => {
  let d = 'M8 54A42 42 0 0 1 92 54';
  for (let i = 0; i < 6; i++) { const x = 92 - i * 14; d += `Q${x - 7} ${46} ${x - 14} 54`; }
  return path(d + 'Z', c) + rect(48, 4, 4, 10, c) + rect(47.5, 52, 5, 30, c) + path(arcD(41, 82, 4, 9, 0, 180), c);
});
def('ro_carnation', 'NEJLIKA', 'rorelse', 1, (c) => {
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const a = 200 + (i / 26) * 140, r = (i % 2 ? 22 : 30) + (i % 4 === 0 ? 2 : 0);
    pts.push(polar(50, 44, r, a));
  }
  pts.push([62, 44], [38, 44]);
  return poly(pts, c) + path('M38 42Q50 48 62 42L57 58H43Z', c) + poly(bar(50, 56, 50, 96, 4.4), c)
    + ell(36, 76, 16, 3.4, -32, c) + ell(64, 84, 16, 3.4, 32, c);
});
def('ro_freebird', 'FÅGELN UR BUREN', 'rorelse', 2, (c) => path(arcD(30, 54, 18, 23, 180, 360), c) + path(ringD(30, 27, 5, 2.5), c, true)
  + [9, 18.5, 28, 37.5].map((x) => rect(x, 54, 3.5, 32, c)).join('') + rect(5, 85, 50, 7, c) + rect(5, 50, 50, 5, c)
  + poly([[52, 55], [64, 45], [64, 78], [52, 86]], c)
  + g('translate(54 2) scale(0.46)', path(DOVE_BODY, c) + path(DOVE_WING, c) + poly([[16, 46], [5, 50], [15, 52]], c)));
def('ro_pen', 'FRIA PENNAN', 'rorelse', 1, (c) => path('M30 6H70V28L82 52Q72 72 50 95Q28 72 18 52L30 28Z' + circD(50, 50, 6.5) + 'M48.6 56H51.4V95H48.6Z' + rectD(30, 26, 40, 3), c, true));
def('ro_dandelion', 'MASKROSBOLL', 'rorelse', 1, (c) => {
  let o = poly(bar(43, 95, 44, 52, 3.4), c) + circ(44, 42, 6, c);
  for (let i = 0; i < 14; i++) {
    const a = -90 + i * (360 / 14);
    if (a > 60 && a < 120) continue;
    const [x1, y1] = polar(44, 42, 6, a), [x2, y2] = polar(44, 42, 25, a);
    o += poly(bar(x1, y1, x2, y2, 2.4), c) + path(arcD(x2, y2, 0, 7, a - 50, a + 50, 8), c);
  }
  for (const [x, y, a] of [[78, 30, -30], [88, 52, 10], [72, 10, -60]]) {
    const [x1, y1] = polar(x, y, 9, a + 180);
    o += poly(bar(x1, y1, x, y, 2.2), c) + path(arcD(x, y, 0, 6, a - 50, a + 50, 8), c) + circ(x1, y1, 1.8, c);
  }
  return o;
});
def('ro_ribbon', 'KAMPANJBAND', 'rorelse', 0, (c) => path(arcD(50, 28, 10, 22, 138, 402), c)
  + poly([[33.6, 42.7], [48.6, 31.5], [80, 90], [69, 96], [64, 84]], c) + poly([[66.4, 42.7], [51.4, 31.5], [20, 90], [31, 96], [36, 84]], c));
def('ro_hashtag', 'HASHTAGG', 'rorelse', 0, (c) => poly(bar(42, 8, 32, 92, 11), c) + poly(bar(70, 8, 60, 92, 11), c) + rect(14, 29, 76, 11, c) + rect(10, 59, 76, 11, c));
def('ro_drum', 'TRUMMA', 'rorelse', 1, (c) => path(ellD(50, 40, 34, 10) + ellD(50, 40, 28, 6.5), c, true)
  + path('M16 44V80A34 10 0 0 0 84 80V44Q50 56 16 44Z' + polyD([[22, 54], [34, 56], [28, 78]]) + polyD([[40, 57], [52, 57], [46, 82]])
    + polyD([[58, 56], [70, 54], [64, 80]]) + polyD([[30, 84], [38, 64], [44, 86]]) + polyD([[48, 87], [55, 64], [62, 86]]), c, true)
  + cap(20, 7, 44, 30, 5, c) + cap(80, 7, 56, 30, 5, c) + circ(20, 7, 5, c) + circ(80, 7, 5, c));
def('ro_dropleaf', 'DROPPE OCH LÖV', 'rorelse', 0, (c) => path('M50 4C56 18 84 44 84 64A34 34 0 0 1 16 64C16 44 44 18 50 4Z'
  + 'M34 80Q32 56 66 46Q68 76 34 80Z', c, true) + poly(bar(36, 79, 52, 62, 2.6), c));
def('ro_dialog', 'SAMTALET', 'rorelse', 0, (c) => path(ellD(36, 30, 30, 21) + circD(23, 30, 4.2) + circD(36, 30, 4.2) + circD(49, 30, 4.2), c, true)
  + poly([[18, 44], [10, 62], [32, 49]], c) + path(ellD(64, 67, 30, 19) + rectD(50, 59, 28, 4) + rectD(50, 68, 20, 4), c, true) + poly([[78, 80], [92, 96], [70, 84]], c));

// ================================================================== FRED & ENIGHET
def('ro_doveolive', 'DUVA MED KVIST', 'fred', 1, (c) => g('translate(4 6) scale(0.94)', dove(c) + sprig(c, [10, 51], [6, 66], [17, 82], { n: 4, len: 9, wid: 3.2, w: 2.4, ang: 42 })));
def('ro_heartwreath', 'HJÄRTA I OLIVKRANS', 'fred', 1, (c) => sprig(c, [46, 94], [6, 76], [30, 10], { n: 7, len: 12, wid: 3.6, w: 3 })
  + flipX(sprig(c, [46, 94], [6, 76], [30, 10], { n: 7, len: 12, wid: 3.6, w: 3 })) + path(heartD(50, 52, 34, 30), c));
def('ro_handheart', 'HÄNDERNAS HJÄRTA', 'fred', 1, (c) => path(heartD(50, 40, 84, 66) + heartD(50, 41, 50, 36) + rectD(48.6, 6, 2.8, 20) + rectD(48.6, 58, 2.8, 18)
  + polyD(bar(22, 16, 26, 26, 2.4)) + polyD(bar(13, 26, 21, 32, 2.4)) + polyD(bar(78, 16, 74, 26, 2.4)) + polyD(bar(87, 26, 79, 32, 2.4)), c, true)
  + poly([[16, 54], [32, 66], [34, 96], [14, 96]], c) + poly([[84, 54], [68, 66], [66, 96], [86, 96]], c));
def('ro_links', 'TRE LÄNKAR', 'fred', 0, (c) => g('rotate(-30 50 50)', path(rrD(2, 39, 38, 22, 11) + rrD(9, 45, 24, 10, 5), c, true)
  + path(rrD(31, 39, 38, 22, 11) + rrD(38, 45, 24, 10, 5), c, true) + path(rrD(60, 39, 38, 22, 11) + rrD(67, 45, 24, 10, 5), c, true)));
def('ro_handinhand', 'HAND I HAND', 'fred', 1, (c) => person(c, 18, 28, 1.12) + person(c, 50, 28, 1.12) + person(c, 82, 28, 1.12)
  + cap(27, 44, 34, 14, 5.5, c) + cap(41, 44, 34, 14, 5.5, c) + cap(59, 44, 66, 14, 5.5, c) + cap(73, 44, 66, 14, 5.5, c)
  + cap(9.5, 44, 6, 66, 5.5, c) + cap(90.5, 44, 94, 66, 5.5, c));
def('ro_ringdance', 'RINGDANS', 'fred', 1, (c) => path(ringD(50, 50, 31.5, 28), c, true)
  + rotN(circ(50, 8, 7, c) + path('M40 18Q50 13 60 18L58 32H42Z', c) + poly(bar(46, 31, 43, 42, 4.6), c) + poly(bar(54, 31, 57, 42, 4.6), c), 6));
def('ro_handring', 'HÄNDER I RING', 'fred', 1, (c) => rotN(hand(c, 'translate(50 17) scale(0.36)', 10), 8) + path(heartD(50, 51, 24, 21), c));
def('ro_puzzle', 'PUSSLET', 'fred', 1, (c) => g('rotate(-8 50 50)', path('M8 26H48V39.5A8.5 8.5 0 1 1 48 60.5V74H8V60A8 8 0 1 0 8 40Z', c)
  + path('M51 26H70A8 8 0 1 1 78 26H92V74H78A8 8 0 1 0 70 74H51V61A11 11 0 0 0 51 39Z', c)));
def('ro_whiteflag', 'VITA FLAGGAN', 'fred', 0, (c) => rect(14, 8, 6, 88, c) + circ(17, 7, 5, c)
  + path('M20 12Q36 4 52 12T88 12V54Q72 46 56 54T20 54Z', c) + rr(8, 90, 18, 6, 2, c));
def('ro_earthheart', 'JORDENS HJÄRTA', 'fred', 1, (c) => path(heartD(50, 50, 92, 82) + ellD(50, 50, 16, 24) + ellD(50, 50, 11, 24)
  + rectD(14, 47.5, 20, 5) + rectD(66, 47.5, 20, 5) + rectD(24, 30, 14, 4) + rectD(62, 30, 14, 4) + rectD(31, 66, 7, 4) + rectD(62, 66, 7, 4), c, true));
def('ro_twodoves', 'TVÅ DUVOR', 'fred', 1, (c) => g('translate(49 36) scale(-0.5 0.5)', dove(c)) + g('translate(51 36) scale(0.5)', dove(c))
  + path(heartD(50, 75, 26, 22), c));
def('ro_peacecandle', 'FREDSLJUS', 'fred', 1, (c) => rr(40, 42, 20, 48, 3, c) + path('M50 6Q62 22 60 30A10 10 0 0 1 40 30Q38 22 50 6Z' + 'M50 20Q55 28 54 31A4 4 0 0 1 46 31Q45 28 50 20Z', c, true)
  + rect(48.8, 38, 2.4, 5, c) + sprig(c, [36, 94], [12, 84], [14, 46], { n: 5, len: 10, wid: 3.2, w: 2.6 })
  + flipX(sprig(c, [36, 94], [12, 84], [14, 46], { n: 5, len: 10, wid: 3.2, w: 2.6 })));
def('ro_crane', 'PAPPERSTRANA', 'fred', 1, (c) => path(polyD([[26, 66], [50, 54], [76, 64], [50, 82]]) + polyD([[50, 58], [50, 78], [40, 68]]), c, true)
  + poly([[49, 53], [74, 6], [64, 60]], c) + poly([[46, 55], [30, 14], [52, 50]], c) + poly([[27, 64], [11, 28], [32, 60]], c) + poly([[11, 28], [3, 39], [14, 34]], c)
  + poly([[74, 62], [97, 34], [70, 58]], c));
def('ro_olivetree', 'OLIVTRÄD', 'fred', 1, (c) => {
  const o = { n: 5, len: 9.5, wid: 3.2, w: 3.2, fruit: 2.4 };
  return path('M38 96Q46 84 44 70Q40 60 46 52H54Q60 60 56 70Q54 84 62 96Z', c)
    + sprig(c, [48, 54], [32, 48], [14, 38], o) + sprig(c, [52, 54], [68, 48], [86, 38], o) + sprig(c, [48, 52], [38, 34], [30, 16], o)
    + sprig(c, [52, 52], [62, 34], [70, 16], o) + sprig(c, [50, 52], [50, 32], [50, 12], o);
});
def('ro_meetinghands', 'MÖTANDE HÄNDER', 'fred', 1, (c) => hand(c, 'translate(23 54) rotate(90) scale(0.74)', 30) + flipX(hand(c, 'translate(23 54) rotate(90) scale(0.74)', 30)));
def('ro_gathering', 'SAMLINGEN', 'fred', 0, (c) => rotN(rect(46, 4, 8, 18, c) + poly([[37, 20], [63, 20], [50, 35]], c), 6) + circ(50, 50, 10, c));
def('ro_roundtable', 'RUNDA BORDET', 'fred', 0, (c) => path(circD(50, 50, 25) + circD(50, 50, 8), c, true) + rotN(rr(41, 5, 18, 13, 4, c), 8, 22.5));
def('ro_dovheart', 'DUVA I HJÄRTA', 'fred', 1, (c) => path(heartD(50, 50, 94, 84) + heartD(50, 47.5, 78, 64), c, true) + g('translate(23 22) scale(0.56)', dove(c)));
def('ro_peacebell', 'FREDSKLOCKAN', 'fred', 1, (c) => path(ringD(50, 10, 7, 3.5), c, true)
  + path('M50 16C30 16 26 32 26 48C26 64 22 72 12 78H88C78 72 74 64 74 48C74 32 70 16 50 16Z' + heartD(50, 48, 22, 19), c, true)
  + rr(8, 77, 84, 8, 4, c) + circ(50, 91, 6, c));
def('ro_shelter', 'SKYDDANDE HÄNDER', 'fred', 1, (c) => hand(c, 'translate(24 66) rotate(28) scale(0.7)', 26) + flipX(hand(c, 'translate(24 66) rotate(28) scale(0.7)', 26))
  + path('M50 18Q62 34 60 44A10 10 0 0 1 40 44Q38 34 50 18Z', c));
def('ro_earthbranch', 'JORDEN OCH KVISTEN', 'fred', 1, (c) => path(circD(50, 42, 34) + ellD(50, 42, 14, 33) + ellD(50, 42, 9.5, 32) + rectD(17, 39.5, 25, 5) + rectD(58, 39.5, 25, 5)
  + rectD(24, 22, 15, 4) + rectD(61, 22, 15, 4) + rectD(24, 58, 15, 4) + rectD(61, 58, 15, 4), c, true)
  + sprig(c, [10, 74], [44, 100], [86, 70], { n: 6, len: 11, wid: 3.4, w: 3, ang: 40 }));
def('ro_friendbridge', 'VÄNSKAPSBRON', 'fred', 1, (c) => path('M3 94Q50 22 97 94H83Q50 46 17 94Z', c)
  + person(c, 39, 17, 0.84) + person(c, 61, 17, 0.84) + cap(45, 31, 50, 39, 4.6, c) + cap(55, 31, 50, 39, 4.6, c));
