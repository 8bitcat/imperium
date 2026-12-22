// IMPERIUM V5.33 RYMDEN — de främmande arternas förband. 5.43 (omritningen): ritade i kod som pixelgrafik i samma
// bildpunktsstorlek som jordens förband, efter arternas egna Blender-modeller (Skärvdrönaren, Rödvakten, Syravakten …),
// som fortfarande är de som syns i appens 3D-strider. Alla ritas vända åt vänster (nosen åt vänster) och speglas.
import { Pix, ramp, mix } from './pixel.js';

const KRI = ramp('#3fc4de'), IS = ramp('#a8e6f4'), DJUP = ramp('#1f5468'), SV = ramp('#2c3850'), VI = ramp('#a98cff');
const LER = ramp('#c8562f'), BEN = ramp('#e8d6b0'), KOL = ramp('#443a40'), GLOD = ramp('#ff9a2a');
const GULD = ramp('#dca828'), HINNA = ramp('#c4e88a'), SYRA = ramp('#a4f03a'), MALM = ramp('#96701c');
const VITT = '#ffffff';
const skarva = (P, x, y, dx, dy, b, R) => { P.poly([[x - b, y], [x + dx, y + dy], [x + b, y]], R[2]); P.linje(x - b + 1, y, x + dx, y + dy, R[4]); };
const ben = (P, pts, R, t = 1) => { for (let i = 1; i < pts.length; i++) P.linje(...pts[i - 1], ...pts[i], R[i === 1 ? 3 : 2], i === 1 ? t : 1); P.set(...pts[1], R[4]); };

const STOR = {   // 48×44
  xhol: {
    INF(P) {
      ben(P, [[24, 26], [20, 34], [21, 42]], KRI, 2); ben(P, [[28, 26], [31, 34], [29, 42]], DJUP, 2); P.poly([[17, 42], [22, 38], [23, 43]], IS); P.poly([[26, 42], [30, 38], [32, 43]], KRI);
      skarva(P, 30, 14, 8, -9, 2, KRI); skarva(P, 33, 17, 9, -5, 2, DJUP); skarva(P, 29, 11, 3, -9, 1, IS);
      P.poly([[20, 13], [31, 13], [34, 17], [29, 27], [22, 27], [18, 17]], KRI); P.poly([[20, 13], [26, 14], [24, 24], [19, 17]], IS); P.poly([[25, 17], [27, 20], [25, 23], [23, 20]], VITT);
      P.poly([[22, 4], [27, 2], [29, 7], [26, 12], [22, 11], [20, 7]], KRI); P.poly([[22, 4], [25, 3], [24, 10], [20, 7]], IS); P.rect(21, 7, 3, 1, VITT); skarva(P, 26, 4, 2, -4, 1, IS);
      P.poly([[20, 15], [8, 18], [9, 21], [21, 19]], KRI); P.poly([[9, 16], [1, 19], [9, 22]], IS); P.set(3, 19, VITT).set(4, 19, VITT);
    },
    MEK(P) {
      for (const [a, b, c] of [[18, 8, 6], [26, 20, 24], [32, 36, 41], [36, 43, 45]]) ben(P, [[a, 20], [(a + b) / 2, 8 + (a % 5)], [c, 42]], DJUP, 1); for (const [a, b, c] of [[20, 14, 13], [30, 30, 33]]) ben(P, [[a, 22], [b, 11], [c, 43]], KRI, 2);
      P.poly([[8, 21], [16, 15], [34, 12], [43, 16], [36, 24], [18, 27]], KRI); P.poly([[16, 15], [34, 12], [30, 17], [14, 20]], IS); for (let i = 0; i < 5; i++) skarva(P, 20 + i * 4, 15 - i * 0.4, 2, -6, 1, IS);
      P.poly([[2, 23], [9, 17], [15, 19], [14, 25], [7, 26]], KRI, 3); P.rect(7, 20, 2, 2, VITT); P.rect(11, 21, 1, 1, VITT); P.linje(2, 24, 0, 27, IS[3]); P.linje(7, 26, 5, 29, IS[3]);
    },
    TANK(P) {
      for (const [x, y] of [[10, 40], [18, 42], [26, 41], [34, 42], [40, 39]]) P.poly([[x - 2, y], [x, y - 2], [x + 2, y], [x, y + 1]], IS[3]); P.ell(25, 38, 14, 1.4, VI[1]);
      for (const [x, h, R] of [[20, 9, SV], [25, 13, IS], [30, 10, SV], [35, 8, KRI]]) skarva(P, x, 14, 1, -h, 2, R);
      P.poly([[5, 24], [14, 14], [40, 11], [46, 18], [44, 29], [18, 36], [8, 33]], SV); P.poly([[14, 14], [40, 11], [46, 18], [20, 23]], SV[3]); P.poly([[5, 24], [14, 14], [20, 23], [18, 36], [8, 33]], SV[1]);
      P.linje(20, 23, 46, 18, IS[3]); P.linje(20, 23, 18, 35, KRI[2]); P.linje(24, 32, 30, 25, KRI[3]); P.linje(30, 25, 36, 28, KRI[3]); P.linje(36, 28, 42, 21, KRI[3]); P.ell(12, 26, 3, 3.6, KRI); P.ell(12, 26, 1.4, 1.8, VITT);
      P.kloss(4, 11, 15, 2, SV, 3); P.poly([[4, 9], [0, 12], [4, 15]], IS); for (const x of [8, 12, 16]) P.rect(x, 10, 2, 4, IS[3]);
    },
    HELI(P) {
      for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46), x = 24 + Math.cos(a) * r * 22, y = 20 + Math.sin(a) * r * 12, R = [KRI, IS, DJUP, VI][i % 4], s = i % 3; P.poly([[x - 1, y + 1], [x, y - 2 - s], [x + 1 + s, y], [x, y + 2]], R[i % 2 ? 2 : 3]); if (!s) P.set(x, y - 1, VITT); }
      P.poly([[20, 21], [24, 13], [28, 21], [24, 27]], KRI); P.poly([[20, 21], [24, 13], [24, 27]], IS); P.rect(23, 19, 2, 3, VITT);
    },
    JAKT(P) {
      P.poly([[1, 27], [22, 16], [36, 14], [46, 18], [40, 24], [20, 27]], IS); P.poly([[1, 27], [22, 16], [36, 14], [24, 21]], IS[4]); P.poly([[22, 16], [42, 3], [38, 14]], IS, 3); P.poly([[22, 26], [40, 23], [47, 30], [34, 29]], KRI); P.linje(4, 26, 38, 19, KRI[2]); P.poly([[17, 21], [24, 18], [26, 20], [19, 23]], SV[1]); P.rect(44, 17, 3, 3, VI[3]); P.set(47, 18, VITT);
    },
  },
  karmin: {
    INF(P) {
      P.linje(30, 26, 40, 35, LER[1], 2); P.linje(40, 35, 44, 33, LER[2]); P.poly([[19, 26], [25, 26], [24, 34], [22, 41], [18, 41], [20, 34]], LER, 1); P.poly([[25, 26], [31, 26], [31, 34], [30, 41], [26, 41], [27, 34]], LER); for (const x of [17, 25]) { P.rect(x, 41, 7, 2, KOL[2]); P.set(x, 42, BEN[4]).set(x + 2, 42, BEN[4]); }
      P.poly([[18, 13], [31, 12], [33, 18], [30, 27], [20, 27], [17, 18]], LER); P.rect(19, 21, 12, 1, KOL[1]); P.rect(19, 24, 12, 1, KOL[1]); P.poly([[20, 14], [28, 14], [24, 20]], BEN, 2); P.ell(32, 14, 4, 3.4, LER); P.linje(33, 11, 36, 7, BEN[3]);
      P.poly([[16, 7], [22, 4], [28, 5], [28, 11], [22, 12], [15, 10]], LER); P.rect(18, 7, 3, 1, GLOD[4]); P.rect(15, 9, 5, 1, KOL[1]); P.poly([[24, 5], [30, -3], [28, 6]], BEN, 2); P.linje(21, 4, 24, -1, BEN[4]);
      P.kloss(1, 17, 33, 2, KOL, 3); P.poly([[0, 18], [6, 15], [8, 20]], BEN); for (const x of [10, 14]) P.rect(x, 16, 2, 4, GLOD[3]); P.kloss(15, 15, 6, 3, LER, 3); P.kloss(26, 16, 5, 3, LER, 2);
    },
    MEK(P) {
      for (const [a, b, c] of [[14, 8, 5], [22, 18, 18], [30, 30, 33], [38, 42, 45]]) ben(P, [[a, 22], [b, 12], [c, 41]], KOL, 1); for (const [a, b, c] of [[18, 12, 12], [27, 25, 26], [35, 38, 40]]) ben(P, [[a, 24], [b, 14], [c, 43]], LER, 2);
      P.linje(40, 15, 46, 4, LER[2], 2); P.poly([[44, 6], [47, 0], [47, 7]], BEN); for (const [x, r, R] of [[37, 6, LER], [30, 7, KOL], [22, 7.6, LER], [14, 7, KOL]]) P.klot(x, 20, r, r, R); for (const x of [16, 23, 30, 36]) P.linje(x, 14, x + 1, 9, BEN[3]);
      P.klot(8, 22, 6, 5, LER); P.rect(4, 20, 2, 2, GLOD[4]); P.rect(8, 19, 1, 1, GLOD[4]); P.linje(3, 25, 0, 28, BEN[3]); P.linje(7, 27, 4, 30, BEN[3]); for (const x of [0, 3]) P.rect(x, 17, 2, 3, GLOD[3]);
    },
    TANK(P) {
      P.klot(29, 15, 14, 13, KOL); P.klot(37, 25, 8, 9, KOL); P.poly([[34, 30], [44, 30], [45, 41], [36, 41]], KOL); P.poly([[25, 25], [35, 25], [34, 41], [25, 41]], KOL); P.kloss(25, 34, 10, 3, LER, 3); P.kloss(35, 33, 10, 2, LER);
      P.poly([[24, 4], [36, 2], [41, 9], [30, 12]], LER); P.poly([[14, 12], [22, 14], [18, 30], [9, 31]], KOL); P.kloss(9, 25, 11, 3, LER, 3); P.rect(7, 31, 13, 9, KOL[2]); P.rect(7, 31, 13, 1, KOL[3]); P.rect(8, 37, 3, 3, GLOD[3]); P.rect(13, 37, 3, 3, GLOD[2]); P.rect(24, 40, 12, 3, KOL[1]);
      P.klot(15, 11, 8, 7, KOL); P.rect(10, 10, 2, 2, GLOD[4]); P.rect(15, 10, 2, 2, GLOD[4]); P.rect(10, 15, 8, 1, GLOD[2]); P.poly([[9, 6], [5, -2], [13, 4]], BEN); P.poly([[18, 5], [25, -2], [22, 7]], BEN); for (const [x, y] of [[24, 18], [29, 21], [27, 14]]) P.linje(x, y, x + 3, y + 2, GLOD[3]);
    },
    HELI(P) {
      P.poly([[0, 16], [16, 4], [47, 12], [30, 17], [10, 20]], LER); P.poly([[0, 16], [16, 4], [20, 13]], LER[3]); for (const [x, y] of [[16, 4], [30, 7], [42, 11]]) P.linje(12, 17, x, y, BEN[2]); P.linje(1, 16, 46, 12, LER[4]);
      for (const [x, y, r] of [[18, 22, 5], [26, 21, 6], [22, 27, 5], [30, 26, 4], [14, 26, 3]]) P.klot(x, y, r, r - 1, KOL); for (const [x, y] of [[17, 23], [25, 20], [23, 28], [30, 26]]) P.rect(x, y, 2, 1, GLOD[3]); P.poly([[3, 20], [10, 15], [12, 20], [8, 23]], LER); P.rect(6, 18, 2, 1, GLOD[4]); P.linje(3, 21, 0, 23, BEN[3]);
    },
    JAKT(P) {
      for (let i = 0; i <= 26; i++) { const a = 3.5 + i * 0.1, x = 28 + Math.cos(a) * 19, y = 22 + Math.sin(a) * 19; P.rect(x - 1, y - 1, 3, 3, BEN[i % 3 === 2 ? 1 : i % 3 ? 2 : 3]); }
      P.poly([[0, 32], [14, 24], [36, 12], [42, 11], [42, 16], [18, 29]], LER); P.linje(2, 31, 37, 12, LER[4]); P.poly([[26, 17], [38, 20], [42, 26], [30, 23]], LER, 1); P.poly([[24, 18], [22, 9], [31, 14]], LER, 3); P.rect(16, 24, 3, 2, GLOD[4]); P.rect(41, 11, 4, 4, GLOD[3]); P.rect(43, 11, 3, 2, GLOD[4]); P.linje(0, 32, 5, 29, BEN[4]);
    },
  },
  vesper: {
    INF(P) {
      P.poly([[33, 9], [42, 3], [40, 16], [33, 17]], HINNA); P.poly([[33, 18], [41, 19], [36, 27]], HINNA, 1); P.poly([[19, 27], [25, 27], [23, 41], [19, 41]], GULD, 1); P.poly([[25, 27], [31, 27], [30, 41], [26, 41]], GULD); P.rect(19, 33, 12, 1, MALM[1]); P.rect(17, 41, 7, 2, MALM[2]); P.rect(25, 41, 7, 2, MALM[2]);
      P.poly([[18, 15], [32, 15], [33, 20], [30, 27], [20, 27], [17, 20]], GULD); P.rect(20, 23, 11, 1, MALM[1]); P.poly([[18, 26], [32, 26], [34, 31], [17, 31]], MALM, 2); P.ell(25, 20, 2.4, 2.4, SYRA); P.set(24, 19, VITT);
      P.klot(25, 9, 5, 8, HINNA); P.ell(25, 11, 2.4, 3, SYRA[3]); P.set(24, 10, VITT); P.rect(19, 15, 12, 2, GULD[3]); P.linje(25, 1, 25, -2, GULD[3]); P.linje(21, 4, 21, 13, GULD[2]); P.linje(29, 4, 29, 13, GULD[1]);
      P.kloss(2, 20, 26, 2, MALM, 3); P.kloss(8, 18, 8, 5, GULD, 2); P.rect(10, 19, 4, 2, SYRA[3]); P.linje(0, 23, 6, 20, GULD[4]); P.linje(0, 18, 6, 20, GULD[4]); P.kloss(16, 18, 6, 3, GULD, 3);
    },
    MEK(P) {
      P.poly([[26, 11], [30, 1], [35, 11]], HINNA); P.poly([[30, 12], [38, 3], [38, 14]], HINNA, 1); for (const [a, b, c] of [[20, 14, 12], [30, 30, 31], [38, 43, 45]]) ben(P, [[a, 22], [b, 10], [c, 41]], MALM, 1); for (const [a, b, c] of [[24, 21, 21], [34, 37, 39]]) ben(P, [[a, 24], [b, 13], [c, 43]], GULD, 2);
      P.linje(38, 16, 46, 7, GULD[2], 2); P.linje(46, 7, 43, 4, SYRA[3]); P.klot(28, 19, 12, 7, GULD); P.linje(19, 17, 38, 17, MALM[1]); P.linje(18, 21, 38, 21, MALM[1]); P.ell(28, 13, 3, 1.6, SYRA); P.klot(14, 21, 6, 5, GULD); P.rect(10, 19, 2, 2, SYRA[4]); P.rect(14, 18, 1, 2, SYRA[4]);
      P.linje(12, 25, 7, 30, GULD[2], 2); P.poly([[1, 29], [8, 27], [9, 31], [4, 32]], GULD); P.poly([[2, 34], [8, 31], [10, 34], [5, 36]], GULD, 1); P.linje(10, 18, 3, 13, MALM[2]); P.poly([[0, 13], [5, 10], [6, 15]], GULD);
    },
    TANK(P) {
      for (let i = 0; i < 7; i++) P.poly([[8 + i * 5, 35], [12 + i * 5, 35], [11 + i * 5, 42 - (i % 2) * 2], [8 + i * 5, 41]], i % 2 ? HINNA : GULD, i % 2 ? 2 : 1); P.klot(26, 26, 19, 12, GULD); P.linje(8, 24, 44, 24, MALM[1]); P.linje(8, 30, 44, 30, MALM[1]); for (const x of [15, 22, 30, 37]) P.linje(x, 16, x + (x - 26) * 0.25, 35, MALM[2]); for (let i = 0; i < 8; i++) P.set(10 + i * 4.5, 31, GULD[4]);
      P.klot(29, 13, 9, 6, GULD); P.rect(21, 14, 17, 2, SYRA[3]); P.rect(21, 14, 12, 1, SYRA[4]); for (const x of [25, 30, 35]) P.poly([[x - 1, 8], [x, 2 + Math.abs(30 - x) * 0.4], [x + 2, 8]], GULD, 3); P.kloss(5, 10, 17, 3, MALM, 3); P.poly([[0, 6], [6, 9], [6, 14], [0, 17]], GULD); for (const x of [9, 13, 17]) P.rect(x, 9, 2, 5, GULD[3]); P.rect(0, 10, 2, 3, SYRA[4]);
    },
    HELI(P) {
      for (let i = 0; i < 8; i++) { const x = 6 + i * 5; for (let y = 22; y < 42 - (i % 3) * 3; y++) P.set(x + Math.round(Math.sin(y * 0.4 + i) * 1.4), y, (i % 2 ? HINNA : GULD)[y > 34 ? 3 : 2]); }
      P.klot(24, 20, 20, 17, HINNA, true); P.ell(24, 12, 4, 4, SYRA[3]); P.ell(24, 11, 2, 2, VITT); P.linje(24, 15, 24, 19, SYRA[2], 2); for (const k of [-16, -9, 0, 9, 16]) for (let y = 4; y <= 20; y++) { const b = Math.sqrt(Math.max(0, 1 - ((20 - y) / 17.2) ** 2)); if (k) P.set(24 + k * b, y, GULD[2]); } P.kloss(4, 19, 41, 3, GULD, 2); P.rect(19, 2, 10, 2, GULD[3]);
    },
    JAKT(P) {
      P.poly([[14, 21], [15, 2], [28, 10], [31, 19]], HINNA); P.poly([[16, 24], [30, 21], [42, 30], [30, 32]], HINNA, 1); P.linje(15, 3, 24, 20, GULD[2]); P.linje(27, 10, 26, 20, GULD[2]); P.linje(22, 23, 40, 29, GULD[2]); P.poly([[0, 28], [18, 19], [36, 14], [47, 12], [38, 19], [20, 25]], GULD); P.linje(1, 27, 36, 15, GULD[4]); P.ell(21, 20, 3, 2, SYRA); P.rect(44, 11, 3, 3, SYRA[3]); P.linje(12, 25, 10, 30, MALM[2]);
    },
  },
};

// 16×16 på kartan: samma varelser, förenklade
const LITEN = {
  xhol: {
    INF(P) { P.linje(7, 9, 5, 14, KRI[2]); P.linje(9, 9, 11, 14, DJUP[2]); P.poly([[5, 5], [10, 5], [11, 7], [9, 11], [6, 11]], KRI); P.poly([[5, 5], [8, 5], [6, 10]], IS[2]); P.poly([[6, 1], [9, 1], [9, 4], [6, 4]], IS); P.rect(6, 2, 2, 1, VITT); P.linje(10, 5, 14, 1, IS[2]); P.linje(5, 7, 0, 8, IS[3]); P.linje(10, 6, 14, 5, KRI[2]); },
    MEK(P) { for (const [a, b] of [[5, 2], [8, 7], [11, 12], [13, 15]]) P.linje(a, 7, b, 14, DJUP[3]); P.poly([[3, 7], [6, 4], [13, 4], [15, 6], [11, 9], [5, 9]], KRI); P.rect(6, 4, 6, 1, IS[3]); for (const x of [8, 11]) P.linje(x, 4, x + 1, 1, IS[3]); P.poly([[0, 8], [3, 5], [6, 7], [4, 10]], IS); P.rect(2, 7, 1, 1, VITT); },
    TANK(P) { P.poly([[1, 8], [5, 4], [13, 4], [15, 7], [14, 11], [5, 13], [2, 11]], SV, 3); P.poly([[5, 4], [13, 4], [15, 7], [6, 8]], SV[4]); P.linje(6, 8, 15, 7, KRI[3]); P.ell(4, 9, 1, 1.4, VITT); for (const [x, h] of [[7, 3], [9, 4], [12, 3]]) P.linje(x, 4, x, 4 - h, IS[3]); P.rect(0, 5, 5, 1, IS[2]); P.rect(4, 14, 2, 1, VI[3]); P.rect(9, 14, 3, 1, VI[3]); },
    HELI(P) { for (const [x, y, k] of [[2, 4, 0], [6, 2, 1], [11, 3, 0], [14, 6, 2], [1, 9, 1], [4, 12, 2], [9, 13, 0], [13, 11, 1], [5, 7, 2], [11, 8, 2]]) { const R = [KRI, IS, VI][k]; P.set(x, y - 1, R[4]).set(x, y, R[3]).set(x + 1, y, R[2]).set(x, y + 1, R[2]); } P.poly([[6, 8], [8, 4], [10, 8], [8, 11]], IS); P.set(8, 7, VITT); },
    JAKT(P) { P.poly([[0, 10], [8, 6], [13, 5], [15, 7], [12, 9], [6, 10]], IS); P.poly([[8, 6], [14, 1], [12, 6]], IS, 3); P.poly([[7, 9], [13, 9], [15, 13]], KRI); P.rect(6, 7, 2, 1, SV[2]); P.rect(14, 6, 1, 2, VI[3]); },
  },
  karmin: {
    INF(P) { P.linje(10, 10, 14, 13, LER[1]); P.rect(5, 10, 2, 4, LER[1]); P.rect(8, 10, 2, 4, LER[2]); P.rect(4, 14, 3, 1, BEN[2]); P.rect(8, 14, 3, 1, BEN[2]); P.poly([[4, 5], [10, 5], [11, 8], [9, 11], [5, 11]], LER); P.rect(5, 6, 3, 2, BEN[2]); P.poly([[3, 2], [8, 1], [9, 4], [4, 5]], LER, 3); P.rect(4, 3, 2, 1, GLOD[4]); P.linje(8, 1, 10, -1, BEN[4]); P.rect(0, 7, 12, 1, KOL[4]); P.rect(0, 7, 2, 1, BEN[4]); P.rect(3, 6, 1, 3, GLOD[3]); },
    MEK(P) { for (const [a, b] of [[3, 1], [6, 5], [9, 9], [12, 13]]) P.linje(a, 8, b, 14, LER[3]); P.klot(12, 7, 3, 3, LER); P.klot(8, 7, 3, 3, KOL); P.klot(4, 8, 3, 3, LER); P.rect(2, 7, 1, 1, GLOD[4]); P.linje(13, 5, 15, 1, BEN[3]); P.set(7, 3, BEN[3]).set(10, 3, BEN[3]); P.set(0, 10, BEN[4]).set(1, 11, BEN[4]); },
    TANK(P) { P.klot(10, 6, 5, 5, KOL.slice(1).concat(KOL[4])); P.rect(9, 9, 5, 5, KOL[3]); P.rect(9, 12, 5, 1, LER[3]); P.rect(2, 8, 4, 6, KOL[3]); P.rect(2, 10, 4, 1, LER[3]); P.poly([[9, 1], [13, 1], [14, 4], [10, 4]], LER, 3); P.klot(5, 5, 3, 3, KOL.slice(1).concat(KOL[4])); P.set(3, 5, GLOD[4]).set(5, 5, GLOD[4]); P.linje(3, 2, 2, 0, BEN[4]); P.linje(6, 2, 8, 0, BEN[4]); P.set(9, 7, GLOD[3]).set(10, 8, GLOD[3]).set(2, 13, GLOD[3]).set(4, 13, GLOD[3]); },
    HELI(P) { P.poly([[0, 6], [5, 2], [15, 4], [10, 7], [3, 8]], LER); P.linje(4, 7, 5, 2, BEN[3]); P.linje(4, 7, 11, 4, BEN[3]); P.klot(7, 10, 3, 2.6, KOL.slice(1).concat(KOL[4])); P.klot(10, 9, 2, 2, KOL.slice(1).concat(KOL[4])); P.set(6, 10, GLOD[3]).set(8, 11, GLOD[3]).set(10, 9, GLOD[3]); P.rect(1, 7, 3, 2, LER[3]); P.set(1, 7, GLOD[4]); },
    JAKT(P) { for (let i = 0; i <= 12; i++) { const a = 3.5 + i * 0.22; P.rect(9 + Math.cos(a) * 6, 8 + Math.sin(a) * 6.4, 2, 1, BEN[i % 2 ? 2 : 4]); } P.poly([[0, 12], [5, 9], [12, 4], [14, 4], [14, 6], [6, 11]], LER, 3); P.poly([[8, 8], [13, 9], [14, 11]], LER, 1); P.rect(5, 9, 1, 1, GLOD[4]); P.rect(13, 4, 2, 1, GLOD[4]); },
  },
  vesper: {
    INF(P) { P.poly([[10, 4], [14, 1], [13, 9]], HINNA); P.rect(5, 11, 2, 3, GULD[1]); P.rect(8, 11, 2, 3, GULD[2]); P.rect(4, 14, 3, 1, MALM[2]); P.rect(8, 14, 3, 1, MALM[2]); P.poly([[4, 6], [10, 6], [10, 11], [5, 11]], GULD); P.set(7, 8, SYRA[4]); P.klot(7, 3, 2, 3, HINNA); P.rect(7, 3, 1, 2, SYRA[2]); P.rect(5, 6, 5, 1, GULD[4]); P.rect(0, 8, 8, 1, MALM[3]); P.rect(2, 7, 3, 2, GULD[3]); P.set(3, 7, SYRA[4]); },
    MEK(P) { P.poly([[8, 4], [10, 0], [12, 4]], HINNA); for (const [a, b] of [[6, 4], [9, 9], [12, 14]]) P.linje(a, 8, b, 14, GULD[3]); P.klot(9, 7, 4, 3, GULD); P.rect(6, 7, 7, 1, MALM[1]); P.klot(4, 8, 2, 2, GULD); P.set(3, 7, SYRA[4]); P.linje(12, 6, 15, 2, GULD[3]); P.set(15, 1, SYRA[4]); P.rect(0, 10, 3, 1, GULD[3]); P.rect(1, 12, 3, 1, GULD[2]); },
    TANK(P) { for (const x of [3, 6, 9, 12]) P.rect(x, 12, 2, 2, HINNA[x % 2 ? 2 : 3]); P.klot(8, 9, 6, 4, GULD); P.rect(2, 9, 13, 1, MALM[1]); P.klot(9, 5, 3, 2.4, GULD); P.rect(6, 6, 7, 1, SYRA[3]); P.rect(9, 1, 1, 2, GULD[4]); P.rect(2, 4, 5, 1, MALM[3]); P.rect(0, 3, 2, 3, GULD[3]); P.set(0, 4, SYRA[4]); },
    HELI(P) { for (const [x, l] of [[2, 4], [5, 6], [8, 5], [11, 6], [13, 4]]) for (let y = 8; y < 8 + l; y++) P.set(x + (y % 3 === 0 ? 1 : 0), y, (x % 2 ? GULD : HINNA)[3]); P.klot(8, 7, 7, 6, HINNA, true); P.rect(7, 3, 2, 3, SYRA[3]); P.set(7, 3, VITT); P.rect(1, 7, 14, 1, GULD[3]); P.rect(6, 1, 4, 1, GULD[3]); P.linje(4, 3, 3, 6, GULD[2]); P.linje(12, 3, 13, 6, GULD[1]); },
    JAKT(P) { P.poly([[5, 8], [5, 1], [10, 4], [11, 8]], HINNA); P.poly([[6, 9], [11, 8], [14, 12], [10, 13]], HINNA, 1); P.linje(5, 1, 8, 7, GULD[2]); P.poly([[0, 11], [7, 7], [15, 4], [12, 8], [7, 10]], GULD, 3); P.set(7, 8, SYRA[4]).set(14, 5, SYRA[4]); },
  },
};

const TYPER = ['INF', 'MEK', 'TANK', 'HELI', 'JAKT'];
const typAv = (t) => (t === 'FLYG' ? 'JAKT' : TYPER.includes(t) ? t : 'INF');
const cache = new Map();
function duken(art, type, liten, facing, s) {
  const t = typAv(type), D = (liten ? LITEN : STOR)[art];
  if (!D) return null;
  const key = [art, t, liten, facing, s].join('|');
  if (cache.has(key)) return cache.get(key);
  const w = liten ? 16 : 48, h = liten ? 16 : 47, d = liten ? 0 : 3, Q = new Pix(w, h), satt = Q.set;
  if (d) Q.set = (x, y, c) => satt.call(Q, x, y + d, c);   // horn och taggar får sticka upp ovanför ritytan
  D[t](Q);
  const P = new Pix(w + 2, h + 2).klistra({ w, h, b: Q.b }, 1, 1).kontur(0.72);
  const cv = new Pix(P.w, P.h).klistra(P, 0, 0, facing === 1).duk(s);
  cache.set(key, cv);
  return cv;
}
// på kartan: 36×36 (18×18 bildpunkter med kontur), vänd mot vänster (fienden står till höger)
export function alienTile(faction, type, facing = -1) { return duken(faction, type, true, facing, 2); }
// i klinchen: 100×98
export function alienBig(faction, type, facing = -1) { return duken(faction, type, false, facing, 2); }
// till panelerna: ikonens adress
const adress = new Map();
export function alienIcon(faction, type, scale = 2) {
  const k = faction + type;
  if (!adress.has(k)) adress.set(k, duken(faction, type, false, -1, 2)?.toDataURL() || '');
  return adress.get(k);
}
export const ALIEN_ART_TYPES = TYPER;
