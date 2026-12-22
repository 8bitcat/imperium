// OMRITNINGEN (5.43): förbanden i striderna, ritade i kod (pixel.js). Åtta arméer × fem typer, i två storlekar:
// 16×16 på kartan (forbandRuta) och stora i klinchen (forbandStor). Alla ritas vända åt höger och speglas.
import { Pix, ramp, mix, STAL, MORK, GUMMI, HUD, VIT, TRA } from './pixel.js';

// skrov, andrafärg, detalj/glöd
export const ARMEER = {
  jarngardet: { s: ramp('#4f9a4a'), a: ramp('#d9c27a'), g: ramp('#ffd24a') },
  vintergardet: { s: ramp('#c8362f'), a: ramp('#efe9df'), g: ramp('#ffcf45') },
  askgardet: { s: ramp('#858e97'), a: ramp('#b08a5c'), g: ramp('#ff9a3c') },
  stjarnsamvaldet: { s: ramp('#ee8a2e'), a: ramp('#f3e6cf'), g: ramp('#5fe6ff') },
  skuggkaren: { s: ramp('#54467e'), a: ramp('#2f2a48'), g: ramp('#c08cff') },
  sollegionen: { s: ramp('#e3b23c'), a: ramp('#f5ead0'), g: ramp('#2fc0b0') },
  vargharen: { s: ramp('#6fa9c4'), a: ramp('#d8cdb8'), g: ramp('#aef0ff') },
  fienden: { s: ramp('#3b6fcb'), a: ramp('#b9d0f2'), g: ramp('#fff2c0') },
};
const RUTA = ramp('#6fd0f0');

// ---------- delar ----------
function band(P, x, y, w, h, n) {   // larvband med bärhjul
  P.rect(x + 2, y, w - 4, h, GUMMI[1]).rect(x + 1, y + 1, w - 2, h - 2, GUMMI[1]).rect(x, y + 2, w, h - 4, GUMMI[1]);
  for (let i = x + 2; i < x + w - 2; i += 2) P.set(i, y, GUMMI[3]).set(i + 1, y + h - 1, GUMMI[3]);
  const r = (h - 4) / 2, st = (w - 5 - r * 2) / (n - 1);
  for (let i = 0; i < n; i++) { const cx = Math.round(x + 2.5 + r + i * st), cy = y + Math.floor(h / 2); P.ell(cx, cy, r, r, STAL); P.set(cx, cy, STAL[0]); }
}
function hjul(P, x, y, r, R = STAL) { P.ell(x, y, r, r, GUMMI[1]); P.ell(x, y - 1, r - 1, r - 1.6, GUMMI[2]); P.ell(x, y, r - 1.8, r - 1.8, R[2]); P.set(x, y, R[4]).set(x - 1, y - 1, R[3]); }
const niter = (P, x, y, n, d, c) => { for (let i = 0; i < n; i++) P.set(x + i * d, y, c); };
const kjol = (P, x, y, w, h, R, d) => { P.kloss(x, y, w, h, R); for (let i = d; i < w; i += d) P.rect(x + i, y, 1, h, R[1]); };
const glod = (P, x, y, w, h, R) => { P.rect(x, y, w, h, R[3]); P.rect(x, y, Math.max(1, w - 1), 1, R[4]); };

const STOR = {
  TANK(P, F, id) {
    const { s, a, g } = F;
    if (id === 'stjarnsamvaldet') {   // svävartank med rälskanon
      P.ell(32, 35, 24, 1.6, mix(g[2], '#0b2030', 0.35)); glod(P, 12, 31, 8, 2, g); glod(P, 28, 31, 8, 2, g); glod(P, 44, 31, 8, 2, g);
      P.poly([[4, 25], [12, 20], [50, 20], [61, 26], [54, 31], [10, 31]], s); P.poly([[8, 26], [56, 26], [54, 29], [10, 29]], a);
      P.poly([[16, 20], [21, 12], [38, 12], [45, 20]], s, 2); P.poly([[24, 14], [36, 14], [40, 18], [22, 18]], a, 3);
      P.kloss(38, 13, 25, 2, STAL, 3); P.kloss(38, 17, 25, 2, STAL, 2); glod(P, 40, 15, 22, 2, g); P.kloss(48, 12, 3, 8, STAL); P.rect(26, 10, 5, 2, g[2]); P.linje(18, 13, 15, 4, STAL[2]);
      return;
    }
    if (id === 'askgardet') {   // belägringsvagn: högt torn och kort grov mörsare
      band(P, 3, 24, 56, 12, 6); P.poly([[4, 25], [6, 18], [54, 18], [60, 24], [58, 26], [4, 26]], s); kjol(P, 8, 22, 46, 5, s, 8); niter(P, 10, 24, 6, 8, s[4]);
      P.poly([[12, 18], [14, 5], [36, 3], [42, 18]], s); P.rect(15, 7, 8, 10, s[1]); P.rect(16, 8, 6, 8, s[2]); niter(P, 26, 7, 4, 3, s[4]);
      P.poly([[36, 7], [54, 1], [57, 7], [40, 14]], MORK, 3); P.kloss(53, 0, 5, 9, STAL); P.ell(57, 4, 1, 3, MORK[0]);
      P.kloss(6, 12, 7, 6, TRA); P.rect(6, 14, 7, 1, TRA[1]); P.kloss(24, 1, 6, 3, a); P.rect(17, 19, 14, 2, a[2]); P.kloss(2, 14, 3, 6, MORK); P.set(3, 12, '#a8a8b0').set(2, 10, '#c8c8d0').set(4, 9, '#d8d8e0');
      return;
    }
    if (id === 'skuggkaren') {   // låg, kantig smygvagn
      band(P, 5, 26, 52, 10, 6); P.poly([[2, 28], [12, 21], [48, 21], [62, 27], [56, 30], [4, 30]], s); P.poly([[12, 21], [48, 21], [62, 27], [30, 24]], s[3]); P.poly([[2, 28], [16, 25], [58, 28], [56, 30], [4, 30]], a, 2);
      P.poly([[17, 21], [25, 13], [37, 13], [47, 19], [45, 21]], s); P.poly([[25, 13], [37, 13], [47, 19], [30, 17]], s[3]); P.kloss(43, 16, 20, 2, MORK, 3); P.kloss(58, 15, 4, 4, MORK); glod(P, 34, 17, 6, 1, g); glod(P, 52, 26, 5, 1, g); P.rect(20, 28, 12, 1, g[2]); P.kloss(27, 11, 5, 2, a, 3);
      return;
    }
    band(P, 3, 25, 56, 11, 6);
    P.poly([[4, 26], [8, 20], [48, 20], [60, 25], [57, 28], [4, 28]], s); P.poly([[48, 20], [60, 25], [50, 25]], s[3]);
    if (id === 'sollegionen') {   // falanxvagn: guld, sköldplåtar och dubbelkanon
      kjol(P, 5, 23, 50, 6, a, 7); for (let i = 0; i < 7; i++) P.ell(8 + i * 7, 26, 1.5, 1.5, s[3]);
      P.klot(29, 19, 13, 11, s, true); P.rect(17, 17, 25, 2, a[3]); P.rect(17, 19, 25, 1, a[1]); P.kloss(40, 11, 22, 2, STAL, 3); P.kloss(40, 15, 22, 2, STAL); P.kloss(58, 10, 4, 8, s, 3);
      P.ell(29, 12, 3, 3, g); P.set(29, 12, g[4]); for (const [x, y] of [[29, 6], [23, 8], [35, 8]]) P.rect(x, y - 2, 1, 3, s[4]); return;
    }
    kjol(P, 7, 23, 46, 5, s, 8);
    if (id === 'vintergardet') { P.poly([[13, 20], [17, 9], [38, 8], [46, 14], [44, 20]], s); P.poly([[17, 9], [38, 8], [46, 14], [30, 12]], a, 3); P.rect(15, 16, 30, 2, g[2]); P.rect(15, 16, 30, 1, g[4]); P.rect(9, 25, 42, 1, g[2]); P.poly([[4, 26], [8, 20], [20, 20], [15, 23]], a, 3); }
    else P.poly([[14, 20], [18, 10], [37, 9], [45, 14], [43, 20]], s);
    P.kloss(44, 13, 18, 3, id === 'fienden' ? STAL : s, 2); P.kloss(51, 12, 4, 5, s, 2); P.kloss(60, 12, 3, 5, MORK, 3);
    P.kloss(24, 7, 8, 3, s, 3); P.rect(25, 7, 6, 1, s[4]); P.linje(18, 10, 15, 1, STAL[2]); P.kloss(8, 16, 8, 5, a); P.rect(8, 18, 8, 1, a[1]); P.kloss(33, 5, 6, 2, MORK, 3); P.rect(38, 5, 4, 1, STAL[3]);
    P.rect(55, 23, 3, 2, g[4]);
    if (id === 'jarngardet') { P.ell(28, 15, 3, 3, a[3]); P.ell(28, 15, 1.5, 1.5, s[1]); niter(P, 9, 25, 6, 8, s[4]); P.rect(36, 12, 1, 7, s[1]); }
    if (id === 'fienden') { P.poly([[23, 13], [33, 13], [33, 17], [28, 19], [23, 17]], a, 3); P.rect(36, 12, 1, 7, s[1]); P.rect(9, 25, 42, 1, a[2]); }
    if (id === 'vargharen') {   // isbrytare: plog, päls och huggtänder
      P.poly([[54, 18], [63, 24], [63, 34], [57, 32], [55, 26]], STAL, 3); P.linje(57, 21, 62, 26, STAL[4]); for (let i = 0; i < 9; i++) P.rect(14 + i * 3, 18 + (i % 2), 3, 3, a[2 + (i % 2)]);
      for (let i = 0; i < 4; i++) P.poly([[40 + i * 4, 24], [43 + i * 4, 24], [41 + i * 4, 28]], VIT, 3); P.rect(24, 13, 5, 2, g[3]); P.rect(28, 13, 1, 1, g[4]);
    }
  },
  MEK(P, F, id) {
    const { s, a, g } = F;
    if (id === 'stjarnsamvaldet') {
      P.ell(29, 35, 20, 1.6, mix(g[2], '#0b2030', 0.35)); glod(P, 10, 31, 9, 2, g); glod(P, 38, 31, 9, 2, g); P.poly([[4, 28], [8, 17], [36, 15], [52, 22], [55, 28], [48, 31], [8, 31]], s); P.poly([[10, 19], [30, 17], [30, 24], [9, 25]], a, 3); P.poly([[36, 16], [50, 22], [38, 23]], RUTA, 3); P.kloss(18, 11, 9, 4, s, 3); P.kloss(26, 12, 14, 2, STAL, 3); P.rect(7, 27, 44, 1, a[2]); return;
    }
    if (id === 'askgardet' || id === 'vintergardet') {   // bandvagnar
      band(P, id === 'askgardet' ? 3 : 4, 26, id === 'askgardet' ? 32 : 48, 10, id === 'askgardet' ? 4 : 5); if (id === 'askgardet') hjul(P, 47, 31, 5);
      P.poly([[4, 28], [4, 14], [30, 14], [34, 18], [50, 21], [55, 27], [50, 29], [5, 29]], s); P.rect(4, 20, 28, 1, s[1]); P.poly([[31, 15], [35, 18], [35, 22], [31, 22]], RUTA, 3); P.kloss(14, 9, 9, 5, s, 3); P.kloss(22, 10, 15, 2, MORK, 3);
      if (id === 'askgardet') { P.kloss(6, 11, 6, 3, TRA); niter(P, 7, 17, 6, 4, s[4]); P.rect(40, 23, 9, 3, a[2]); P.kloss(7, 22, 10, 5, a); }
      else { P.rect(5, 23, 46, 2, a[3]); P.rect(5, 25, 46, 1, g[2]); P.ell(12, 18, 2, 2, g); P.poly([[5, 14], [29, 14], [30, 16], [5, 16]], a, 3); }
      P.rect(51, 23, 2, 2, g[4]); return;
    }
    const y = id === 'sollegionen' ? 31 : 30;
    P.poly([[3, 27], [6, 16], [38, 15], [50, 20], [57, 25], [54, 29], [5, 29]], s); P.poly([[38, 15], [50, 20], [57, 25], [44, 21]], s[3]); P.rect(6, 23, 46, 1, s[1]);
    if (id === 'sollegionen') { for (const x of [11, 28, 47]) hjul(P, x, y, 5, F.a); P.rect(6, 20, 32, 2, a[3]); P.ell(20, 18, 2, 2, g); P.poly([[36, 16], [47, 20], [38, 21]], RUTA, 3); }
    else { for (const x of [10, 22, 36, 48]) hjul(P, x, 31, 4); P.poly([[40, 17], [48, 20], [42, 21]], RUTA, 3); }
    P.poly([[15, 16], [17, 9], [28, 9], [31, 15]], s, 2); P.kloss(29, 11, 17, 2, id === 'skuggkaren' ? MORK : STAL, 3); P.rect(44, 10, 2, 4, MORK[2]); P.linje(9, 16, 7, 6, STAL[2]); P.rect(52, 24, 3, 2, g[4]);
    if (id === 'jarngardet') { P.kloss(5, 18, 9, 4, a); P.ell(23, 13, 1.6, 1.6, a[4]); niter(P, 16, 25, 5, 6, s[4]); }
    if (id === 'fienden') { P.rect(7, 25, 44, 1, a[2]); P.rect(20, 11, 5, 3, a[3]); P.kloss(5, 18, 8, 3, a, 1); }
    if (id === 'skuggkaren') { P.poly([[6, 16], [38, 15], [44, 19], [8, 20]], a, 3); glod(P, 20, 12, 7, 1, g); glod(P, 48, 23, 5, 1, g); P.rect(8, 26, 14, 1, g[2]); }
    if (id === 'vargharen') { for (let i = 0; i < 10; i++) P.rect(5 + i * 3, 15 + (i % 2), 3, 4 - (i % 2), a[2 + (i % 2)]); for (let i = 0; i < 3; i++) P.poly([[46 + i * 3, 25], [49 + i * 3, 25], [47 + i * 3, 29]], VIT, 3); P.rect(43, 21, 3, 1, g[4]); P.poly([[16, 9], [14, 5], [19, 8]], a); P.poly([[24, 9], [27, 5], [28, 9]], a); }
  },
  HELI(P, F, id) {
    const { s, a, g } = F, ROT = '#aab6c4';
    if (id === 'stjarnsamvaldet') {   // fläktskepp: två inkapslade fläktar
      P.poly([[14, 20], [22, 11], [42, 11], [57, 19], [48, 25], [20, 25]], s); P.poly([[40, 12], [55, 19], [42, 20]], RUTA, 3); P.poly([[18, 21], [46, 21], [44, 24], [21, 24]], a, 3);
      for (const x of [9, 33]) { P.ell(x + 2, 9, 9, 2.6, STAL); P.ell(x + 2, 9, 7, 1.4, g[2]); P.kloss(x, 11, 4, 5, s); } P.linje(12, 14, 17, 19, s[1], 2); glod(P, 24, 25, 6, 2, g); P.kloss(40, 24, 14, 2, STAL, 3); return;
    }
    P.poly([[2, 14], [22, 15], [24, 20], [4, 17]], s); P.poly([[1, 7], [6, 7], [9, 15], [3, 16]], s); P.ell(4, 13, 4, 4, mix(ROT, '#5a6676', 0.5)); P.ell(4, 13, 2.5, 2.5, s[2]); P.set(4, 13, STAL[4]);
    P.poly([[19, 14], [25, 9], [41, 9], [53, 16], [55, 21], [48, 25], [24, 25], [19, 20]], s); P.poly([[40, 10], [52, 16], [54, 19], [42, 19]], RUTA, 3); P.linje(46, 12, 46, 19, s[1]);
    P.kloss(27, 6, 9, 4, s, 1); P.rect(31, 3, 2, 3, STAL[2]); P.rect(6, 2, 52, 1, ROT); P.rect(12, 1, 18, 1, '#dfe8f0'); P.rect(34, 3, 18, 1, mix(ROT, '#5a6676', 0.5)); P.kloss(29, 1, 6, 2, STAL);
    P.kloss(26, 20, 14, 3, s, 1); P.kloss(28, 23, 11, 3, MORK, 3); P.rect(38, 24, 2, 1, g[3]); P.kloss(47, 25, 4, 3, MORK, 3); P.rect(50, 27, 7, 1, STAL[3]);
    if (id === 'skuggkaren') { P.poly([[25, 9], [41, 9], [46, 13], [22, 13]], a, 3); glod(P, 30, 17, 7, 1, g); }
    else { P.linje(24, 29, 46, 29, STAL[2]); P.linje(28, 25, 27, 29, STAL[1]); P.linje(42, 25, 43, 29, STAL[1]); }
    if (id === 'jarngardet') { P.ell(29, 15, 2.4, 2.4, a[3]); P.rect(9, 15, 8, 1, a[2]); }
    if (id === 'vintergardet') { P.poly([[22, 12], [38, 12], [40, 15], [20, 15]], a, 3); P.rect(20, 16, 20, 1, g[2]); P.rect(2, 9, 5, 2, a[3]); }
    if (id === 'askgardet') { niter(P, 24, 12, 5, 4, s[4]); P.kloss(24, 15, 9, 4, MORK); P.rect(30, 16, 8, 1, STAL[3]); P.rect(3, 9, 4, 3, a[2]); }
    if (id === 'sollegionen') { P.poly([[21, 13], [35, 13], [28, 19]], a, 3); P.ell(28, 14, 1.6, 1.6, g); P.poly([[54, 18], [60, 20], [54, 21]], s, 3); }
    if (id === 'vargharen') { for (let i = 0; i < 6; i++) P.rect(20 + i * 3, 9 + ((i + 1) % 2), 3, 4, a[2 + (i % 2)]); P.poly([[52, 20], [55, 20], [53, 24]], VIT, 3); P.rect(37, 16, 3, 1, g[4]); }
    if (id === 'fienden') { P.rect(21, 17, 18, 1, a[3]); P.poly([[26, 11], [33, 11], [33, 14], [29, 16], [26, 14]], a, 3); }
  },
  JAKT(P, F, id) {
    const { s, a, g } = F;
    if (id === 'stjarnsamvaldet' || id === 'skuggkaren') {   // flygande vinge
      P.poly([[4, 16], [20, 12], [44, 13], [62, 19], [44, 21], [18, 22]], s); P.poly([[8, 7], [16, 7], [26, 14], [14, 15]], s, 1); P.poly([[16, 19], [38, 20], [18, 28], [8, 28]], id === 'skuggkaren' ? a : s, 2);
      P.poly([[36, 13], [50, 16], [38, 16]], RUTA, 3); glod(P, 1, 15, 4, 3, g); P.rect(20, 17, 24, 1, id === 'skuggkaren' ? g[2] : a[3]); if (id === 'stjarnsamvaldet') { P.poly([[20, 20], [34, 21], [20, 26]], a, 3); glod(P, 24, 13, 6, 1, g); } return;
    }
    glod(P, 0, 16, 4, 3, ramp('#ff9a3c')); P.kloss(3, 14, 6, 7, MORK, 3);
    P.poly([[7, 13], [36, 12], [50, 15], [63, 18], [50, 21], [8, 22]], s); P.poly([[36, 12], [44, 13], [48, 16], [36, 16]], RUTA, 3); P.linje(41, 13, 41, 16, s[1]);
    P.poly([[7, 3], [13, 3], [22, 13], [9, 14]], s); P.poly([[20, 18], [38, 18], [20, 29], [11, 29]], s, 1); P.linje(20, 18, 37, 18, s[3]); P.kloss(20, 23, 13, 2, VIT); P.rect(32, 23, 2, 2, g[2]); P.poly([[8, 19], [15, 19], [8, 25], [4, 25]], s, 1);
    P.rect(10, 17, 38, 1, s[1]); P.poly([[56, 17], [63, 18], [56, 20]], MORK, 3);
    if (id === 'jarngardet') { P.ell(26, 15, 2, 2, a[3]); P.rect(9, 5, 5, 2, a[2]); }
    if (id === 'vintergardet') { P.rect(9, 5, 5, 2, g[2]); P.poly([[22, 19], [32, 19], [20, 26], [16, 26]], a, 3); P.rect(14, 14, 20, 1, g[3]); }
    if (id === 'askgardet') { P.ell(60, 18, 1, 5, STAL); P.rect(60, 11, 1, 15, '#c8d2dc'); P.kloss(12, 14, 9, 2, a); niter(P, 24, 14, 4, 3, s[4]); P.rect(28, 25, 3, 3, MORK[2]); }
    if (id === 'sollegionen') { P.poly([[24, 13], [34, 13], [29, 17]], a, 3); P.poly([[8, 3], [13, 3], [17, 8], [9, 8]], g, 2); for (let i = 0; i < 4; i++) P.linje(20 + i * 4, 19, 14 + i * 4, 27 - i * 2, s[3]); }
    if (id === 'vargharen') { for (let i = 0; i < 5; i++) P.rect(16 + i * 3, 13 + (i % 2), 3, 2, a[3]); P.rect(48, 16, 3, 1, g[4]); for (let i = 0; i < 3; i++) P.poly([[50 + i * 3, 19], [53 + i * 3, 19], [51 + i * 3, 22]], VIT, 3); }
    if (id === 'fienden') { P.rect(9, 5, 5, 2, a[3]); P.rect(14, 14, 20, 1, a[2]); P.poly([[22, 24], [16, 28], [13, 28], [18, 24]], a, 2); }
  },
};

// soldaten 20×24: hjälm och utrustning per armé, gemensamma ben
function soldat(P, F, id, ram = 0) {
  const { s, a, g } = F, B = id === 'fienden' || id === 'vargharen' ? MORK : id === 'sollegionen' ? a : s;
  P.poly([[6, 15], [10, 15], [8 - ram, 21], [4 - ram, 21]], B, 1); P.poly([[9, 15], [13, 15], [14 + ram, 21], [11 + ram, 21]], B, 2); P.rect(4 - ram, 21, 5, 2, TRA[0]); P.rect(11 + ram, 21, 5, 2, TRA[1]);
  if (id === 'vargharen') P.poly([[4, 8], [9, 7], [7, 19], [2, 20]], a, 2); if (id === 'sollegionen') P.poly([[4, 8], [8, 7], [6, 19], [1, 20]], g, 1);
  P.kloss(5, 8, 8, 8, s); P.rect(5, 13, 8, 1, s[1]); P.rect(6, 14, 6, 1, TRA[2]);
  if (id === 'askgardet') P.poly([[5, 13], [13, 13], [14, 18], [4, 18]], s, 1);
  if (id === 'vintergardet') { P.rect(8, 8, 2, 6, g[2]); P.rect(5, 8, 2, 1, g[3]); P.rect(11, 8, 2, 1, g[3]); } else if (id === 'sollegionen') { P.kloss(6, 9, 6, 4, a, 3); P.ell(9, 11, 1, 1, g[2]); } else if (id === 'stjarnsamvaldet') { P.kloss(5, 8, 8, 3, a, 3); P.rect(8, 12, 2, 2, g[3]); } else P.kloss(6, 9, 6, 4, a, id === 'skuggkaren' ? 2 : 1);
  P.kloss(2, 8, 3, 6, id === 'askgardet' ? TRA : a, 1);
  // huvudet
  P.rect(7, 3, 6, 5, HUD[2]); P.rect(7, 7, 6, 1, HUD[1]); P.rect(11, 5, 1, 1, '#2a1c30');
  if (id === 'jarngardet' || id === 'fienden') { P.poly([[5, 4], [7, 1], [12, 1], [14, 4]], s, 2); P.rect(5, 4, 10, 1, s[1]); if (id === 'fienden') P.rect(7, 2, 5, 1, a[2]); }
  if (id === 'vintergardet') { P.kloss(6, -1, 8, 5, GUMMI, 3); P.rect(7, 0, 5, 1, GUMMI[4]); P.rect(11, 1, 2, 2, g[3]); }
  if (id === 'askgardet') { P.poly([[5, 4], [7, 1], [12, 1], [14, 4]], s, 2); P.rect(5, 4, 9, 1, s[1]); P.kloss(8, 5, 6, 3, MORK, 3); P.rect(10, 5, 2, 1, g[3]); P.kloss(13, 7, 2, 2, MORK, 4); }
  if (id === 'stjarnsamvaldet') { P.klot(9, 4, 4, 4, a); P.rect(9, 4, 5, 2, g[2]); P.rect(9, 4, 3, 1, g[4]); P.rect(5, 1, 1, 4, s[2]); }
  if (id === 'skuggkaren') { P.poly([[5, 5], [6, 1], [12, 0], [14, 4], [13, 8], [6, 8]], a, 2); glod(P, 11, 4, 3, 1, g); P.kloss(10, 2, 4, 2, MORK, 3); }
  if (id === 'sollegionen') { P.poly([[6, 8], [6, 2], [9, 0], [13, 2], [13, 4], [9, 5], [8, 8]], s, 3); for (let i = 0; i < 6; i++) P.rect(4 + i, i < 3 ? 1 - i + 1 : -1, 2, 3, g[2 + (i % 2)]); }
  if (id === 'vargharen') { P.poly([[4, 8], [5, 2], [12, 0], [15, 3], [13, 4], [8, 5], [7, 8]], a, 2); P.poly([[6, 2], [6, -1], [9, 1]], a, 3); P.set(12, 2, '#2a1c30').set(15, 3, '#2a1c30'); P.rect(9, 7, 4, 2, '#c88a4a'); }
  // vapnet och armen
  const V = id === 'sollegionen' ? s : MORK;
  P.kloss(9, 11, 9, 2, V, 3); P.rect(17, 11, id === 'askgardet' || id === 'vintergardet' ? 5 : 3, 1, STAL[3]); P.rect(11, 13, 2, 2, V[2]); P.rect(6, 11, 3, 2, V === s ? s[1] : TRA[2]); if (id === 'stjarnsamvaldet' || id === 'skuggkaren') P.rect(12, 11, 4, 1, g[3]);
  P.kloss(7, 10, 4, 2, s, 3); P.rect(11, 11, 2, 2, HUD[2]); P.rect(15, 12, 2, 1, HUD[1]);
  if (id === 'vargharen') { P.linje(3, 18, 3, 7, TRA[2]); P.poly([[0, 6], [5, 5], [6, 10], [2, 10]], STAL, 3); }
}

// 16×16 på kartan
const S16 = {
  INF(P, F, id) {   // en soldat i kliv, med arméns hjälm
    const { s, a, g } = F, B = id === 'fienden' || id === 'vargharen' ? ramp('#5a6076') : id === 'sollegionen' ? a : s;
    P.rect(5, 11, 3, 2, B[1]); P.rect(4, 13, 2, 1, B[1]); P.rect(8, 11, 3, 2, B[2]); P.rect(9, 13, 2, 1, B[2]); P.rect(3, 14, 3, 1, TRA[1]); P.rect(9, 14, 3, 1, TRA[1]);
    P.kloss(2, 7, 3, 4, a, 1); P.kloss(5, 6, 6, 5, s); P.rect(6, 7, 4, 2, id === 'skuggkaren' ? a[3] : a[2]); P.rect(5, 10, 6, 1, TRA[2]);
    P.rect(6, 3, 5, 3, HUD[2]); P.rect(6, 5, 5, 1, HUD[1]); P.set(9, 4, '#2a1c30');
    P.rect(8, 8, 7, 1, id === 'sollegionen' ? s[3] : STAL[2]); P.rect(8, 9, 3, 1, STAL[0]); P.rect(10, 8, 2, 1, HUD[3]);
    if (id === 'vintergardet') { P.rect(5, 0, 7, 3, GUMMI[3]); P.rect(6, 0, 5, 1, GUMMI[4]); P.set(10, 1, g[3]); P.rect(7, 6, 2, 4, g[2]); }
    else if (id === 'sollegionen') { P.rect(5, 1, 6, 2, s[3]); P.rect(5, 3, 2, 3, s[2]); P.rect(4, 0, 6, 1, g[3]); P.rect(3, 1, 2, 3, g[2]); P.rect(2, 9, 2, 5, g[1]); }
    else if (id === 'vargharen') { P.rect(5, 1, 7, 2, a[2]); P.rect(4, 2, 2, 6, a[1]); P.set(5, 0, a[3]).set(9, 0, a[3]); P.rect(7, 5, 4, 1, '#c88a4a'); P.rect(2, 7, 3, 6, a[2]); }
    else if (id === 'skuggkaren') { P.rect(5, 1, 7, 5, a[3]); P.rect(5, 1, 6, 1, a[4]); P.rect(9, 3, 3, 1, g[4]); }
    else if (id === 'stjarnsamvaldet') { P.rect(5, 1, 7, 5, a[2]); P.rect(6, 1, 5, 1, a[4]); P.rect(9, 3, 3, 2, g[2]); P.set(9, 3, g[4]); }
    else { P.rect(5, 1, 6, 1, s[3]); P.rect(4, 2, 8, 1, s[2]); P.rect(4, 3, 2, 1, s[1]); if (id === 'askgardet') { P.rect(8, 4, 3, 2, MORK[3]); P.set(9, 4, g[3]); } if (id === 'fienden') P.rect(6, 1, 4, 1, a[2]); }
  },
  TANK(P, F, id) {
    const { s, a, g } = F, sv = id === 'stjarnsamvaldet';
    if (sv) { P.rect(2, 13, 11, 1, g[2]); P.poly([[1, 10], [3, 8], [12, 8], [15, 10], [13, 13], [2, 13]], s); P.rect(3, 11, 10, 1, a[3]); } else { P.rect(1, 10, 14, 4, GUMMI[1]); P.rect(2, 14, 12, 1, GUMMI[1]); for (const x of [3, 6, 9, 12]) P.rect(x, 11, 2, 2, STAL[2]).set(x, 11, STAL[4]); P.poly([[1, 10], [2, 7], [12, 7], [15, 10]], s); }
    P.kloss(4, id === 'askgardet' ? 2 : 4, 7, id === 'askgardet' ? 5 : 4, s, 2); P.kloss(11, id === 'askgardet' ? 2 : 5, id === 'askgardet' ? 4 : 5, id === 'askgardet' ? 3 : 1, id === 'sollegionen' ? s : STAL, 3); if (id === 'sollegionen') P.rect(11, 7, 5, 1, STAL[3]);
    P.rect(5, 6, 4, 1, id === 'skuggkaren' || sv ? g[3] : a[3]); if (id === 'vintergardet') P.rect(4, 4, 7, 1, a[4]); if (id === 'vargharen') { P.rect(4, 7, 7, 1, a[3]); P.rect(14, 8, 2, 5, STAL[3]); } P.rect(6, id === 'askgardet' ? 1 : 3, 3, 1, s[1]);
  },
  MEK(P, F, id) {
    const { s, a, g } = F, sv = id === 'stjarnsamvaldet';
    P.poly([[1, 11], [2, 6], [10, 6], [15, 10], [14, 12], [1, 12]], s); P.poly([[10, 7], [13, 9], [10, 9]], RUTA[3]); P.kloss(4, 3, 5, 3, s, 2); P.rect(9, 4, 5, 1, STAL[3]); P.rect(2, 9, 7, 1, a[3]);
    if (sv) { P.rect(2, 13, 4, 1, g[3]); P.rect(9, 13, 4, 1, g[3]); } else if (id === 'askgardet' || id === 'vintergardet') { P.rect(1, 11, 13, 4, GUMMI[1]); for (const x of [2, 5, 8, 11]) P.rect(x, 12, 2, 2, STAL[2]).set(x, 12, STAL[4]); } else for (const x of [3, 7, 12]) { P.ell(x, 12, 1.5, 1.6, GUMMI[1]); P.set(x, 12, STAL[4]); }
    if (id === 'skuggkaren') P.rect(5, 4, 3, 1, g[3]); if (id === 'vargharen') P.rect(2, 6, 8, 1, a[3]); if (id === 'sollegionen') P.rect(5, 7, 2, 1, g[2]);
  },
  HELI(P, F, id) {
    const { s, a, g } = F;
    if (id === 'stjarnsamvaldet') { P.poly([[3, 9], [6, 6], [11, 6], [15, 10], [12, 12], [5, 12]], s); P.poly([[10, 7], [14, 10], [10, 10]], RUTA[3]); P.rect(0, 4, 7, 2, STAL[3]); P.rect(1, 4, 5, 1, g[3]); P.rect(8, 3, 7, 2, STAL[3]); P.rect(9, 3, 5, 1, g[3]); P.rect(6, 11, 5, 1, a[3]); return; }
    P.rect(0, 7, 7, 2, s[2]); P.rect(0, 4, 2, 4, s[1]); P.poly([[5, 9], [7, 5], [11, 5], [15, 9], [13, 12], [7, 12]], s); P.poly([[11, 6], [14, 9], [11, 9]], RUTA[3]); P.rect(1, 2, 14, 1, '#c4d0dc'); P.rect(8, 3, 2, 2, STAL[1]); P.rect(7, 14, 7, 1, STAL[2]); P.rect(8, 13, 1, 1, STAL[1]); P.rect(12, 13, 1, 1, STAL[1]);
    P.rect(6, 9, 5, 1, id === 'skuggkaren' ? g[3] : a[3]); P.rect(7, 11, 4, 1, MORK[2]); if (id === 'vargharen') P.rect(7, 5, 4, 1, a[4]); if (id === 'vintergardet') P.rect(0, 4, 2, 1, g[3]);
  },
  JAKT(P, F, id) {
    const { s, a, g } = F, vinge = id === 'stjarnsamvaldet' || id === 'skuggkaren';
    P.rect(0, 7, 1, 2, vinge ? g[3] : '#ffb04a'); P.poly([[1, 6], [9, 5], [15, 7], [15, 8], [9, 10], [1, 10]], s); P.poly([[1, 1], [3, 1], [7, 5], [2, 6]], s, 2); P.poly([[4, 8], [10, 8], [4, 14], [1, 14]], s, 1); P.linje(4, 8, 9, 8, s[3]); P.rect(9, 6, 3, 1, RUTA[3]); P.rect(3, 7, 5, 1, vinge ? g[2] : a[3]); P.rect(1, 2, 2, 1, vinge ? s[3] : a[3]); if (!vinge) P.rect(5, 11, 4, 1, VIT[3]);
  },
};

const minne = new Map();
const typ = (t) => (t === 'FLYG' ? 'JAKT' : S16[t] ? t : 'INF');
const arme = (id) => (ARMEER[id] ? id : 'fienden');
function klar(nyckel, bygg) { if (!minne.has(nyckel)) minne.set(nyckel, bygg()); return minne.get(nyckel); }
/** Förbandet som Pix, 18×18 med kontur (16×16 inuti). */
export function forbandPix(t, id) { return klar('p' + t + id, () => { const P = new Pix(18, 18), Q = new Pix(16, 16); S16[typ(t)](Q, ARMEER[arme(id)], arme(id)); P.klistra(Q, 1, 1); return P.kontur(); }); }
const spegel = (p, s, f) => { const q = new Pix(p.w, p.h).klistra(p, 0, 0, f === -1); return q.duk(s); };
/** Kartans ruta: duk 18·s × 18·s, ritas en bildpunkt utanför rutan. facing -1 = vänd åt vänster. */
export function forbandRuta(t, id, facing = 1, s = 2) { return klar('r' + t + id + facing + s, () => spegel(forbandPix(t, id), s, facing)); }
/** Klinchens förband i s pixlar per bildpunkt. Fordon 66×40, soldater 26×28. */
export function forbandStor(t, id, facing = 1, s = 2) {
  t = typ(t); id = arme(id);
  return klar('s' + t + id + facing + s, () => {
    const inf = t === 'INF', P = inf ? new Pix(26, 28) : new Pix(66, 40), Q = inf ? new Pix(24, 26) : new Pix(64, 38);
    if (inf) { const R = new Pix(24, 26); R.set = (x, y, c) => Pix.prototype.set.call(R, x, y + 2, c); soldat(R, ARMEER[id], id); Q.b = R.b; } else STOR[t](Q, ARMEER[id], id);
    return spegel(P.klistra(Q, 1, 1).kontur(), s, facing);
  });
}
/** Fiendens modell i en valfri färg (ländernas och spelarnas banér på jordgloben). */
export function forbandFarg(t, color, facing = 1, s = 1) {
  const h = /^#[0-9a-f]{6}$/i.test(color) ? color : '#6fa9c4';
  return klar('f' + t + h + facing + s, () => { const P = new Pix(18, 18), Q = new Pix(16, 16); S16[typ(t)](Q, { ...ARMEER.fienden, s: ramp(h), a: ramp(mix(h, '#fff8ec', 0.6)) }, 'fienden'); return spegel(P.klistra(Q, 1, 1).kontur(), s, facing); });
}
