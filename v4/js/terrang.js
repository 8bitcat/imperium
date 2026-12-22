// OMRITNINGEN (5.43): stridens mark, ritad i kod (pixel.js). rutan() = en 16×16-ruta på kartan i biomets färger,
// panoraman() = klinchens bakgrund (105×85) efter biomet och rutan förbandet står på. Reglerna finns i battlemaps.js.
import { Pix, ramp, mix, STAL, MORK, GUMMI, VIT, TRA } from './pixel.js';

const BLAD = (B) => [mix(B.tree3, '#120c22', 0.35), B.tree3, B.tree2, B.tree1, mix(B.tree1, '#fff6c0', 0.4)];
const STEN = (B) => [mix(B.mountShade, '#120c22', 0.35), B.mountShade, B.mount, B.mount2, mix(B.mount2, '#fff8ec', 0.45)];
const slump = (f) => { let s = (f * 9301 + 49297) % 233280; return (n) => { s = (s * 9301 + 49297) % 233280; return Math.floor((s / 233280) * n); }; };
const FONSTER = '#ffd98a', RUTA = '#8fdcf0';

// ---------- småsaker (används i rutorna och i panoramat) ----------
function trad(P, x, y, B, key, r = 4) {   // x,y = stammens fot
  const L = BLAD(B), T = ramp(B.trunk);
  if (key === 'OKEN') {   // kaktus eller palm
    if (r % 2) { P.kloss(x - 1, y - r * 2, 2, r * 2, L, 2); P.rect(x - 1, y - r * 2, 1, r * 2, L[3]); P.rect(x - 3, y - r - 1, 1, 3, L[2]); P.rect(x - 3, y - r + 1, 2, 1, L[2]); P.rect(x + 2, y - r - 2, 1, 3, L[1]); P.rect(x + 1, y - r, 2, 1, L[1]); }
    else { P.linje(x, y - 1, x + 1, y - r * 2, T[2]); for (const [dx, dy, c] of [[-4, 1, 2], [-3, -2, 3], [4, 1, 1], [3, -2, 3], [0, -3, 4]]) P.linje(x + 1, y - r * 2, x + 1 + dx, y - r * 2 + dy, L[c]); }
    return;
  }
  if (key === 'SAVANN') { P.linje(x, y - 1, x, y - r * 1.5, T[2]); P.linje(x, y - 4, x + 2, y - r * 1.6, T[1]); P.ell(x, y - r * 1.8, r + 1, 1.6, L); P.rect(x - r + 1, y - Math.round(r * 1.8) - 1, r, 1, L[3]); return; }
  if (B.pine) {
    P.rect(x, y - 2, 1, 2, T[1]); const h = r * 2 + 2, topp = y - h - 1;
    for (let j = 0; j < h; j++) { const w = 1 + Math.floor(((j % 4) + Math.floor(j / 4) * 2.2) * 0.62); for (let i = -w; i <= w; i++) P.set(x + i, topp + j, L[i < 0 ? (j % 4 === 3 ? 1 : 3) : i === 0 ? 2 : 1]); }
    if (key === 'SNO') for (let j = 0; j < h; j += 4) { const w = Math.max(0, Math.floor(j / 4)); P.rect(x - w, topp + j, w + 1, 1, '#ffffff'); P.set(x + 1, topp + j + 1, '#dceaf6'); }
    return;
  }
  P.rect(x, y - 3, 1, 3, T[2]); P.set(x + 1, y - 1, T[1]);
  P.klot(x, y - r - 2, r, r - 0.3, L);
  if (key === 'DJUNGEL') { P.linje(x - r, y - r - 1, x - r - 1, y - 2, L[3]); P.linje(x + r, y - r, x + r, y - 2, L[1]); P.set(x - 1, y - r - 3, '#ff9ac0'); }
  else { P.set(x - 2, y - r - 3, L[4]).set(x - 1, y - r - 4, L[4]).set(x + 1, y - r, L[1]); }
}
function hus(P, x, y, w, h, B, fram = true, f = 0) {   // x,y = nedre vänstra hörnet
  const V = ramp(B.wall), T = ramp(B.roof), tak = Math.max(3, Math.round(w * 0.4));
  P.rect(x + 1, y - h, w - 2, h, V[2]); P.rect(x + w - 3, y - h, 2, h, V[1]); P.rect(x + 1, y - h, w - 2, 1, V[1]); P.rect(x + 1, y - 1, w - 2, 1, V[1]);
  for (let j = 0; j < tak; j++) { const s = Math.min(j, Math.floor(w / 2) - 1); P.rect(x + s, y - h - 1 - j, w - s * 2, 1, T[j === 0 ? 1 : j === tak - 1 ? 3 : 2]); P.set(x + s, y - h - 1 - j, T[3]); }
  if (fram) { P.rect(x + 2, y - 3, 2, 3, TRA[1]); for (let i = x + 5; i < x + w - 2; i += 3) P.rect(i, y - h + 2, 2, 2, (i + f) % 2 ? FONSTER : RUTA); }
}
function torn(P, x, y, w, h, R, f = 0) {   // höghus med tak och fönster
  P.rect(x, y - h, w, h, R[2]); P.rect(x, y - h, 1, h, R[3]); P.rect(x + w - 2, y - h, 2, h, R[1]); P.rect(x, y - h, w, 1, R[4]); P.rect(x, y - h + 1, w, 1, R[3]);
  for (let j = y - h + 3; j < y - 1; j += 2) for (let i = x + 1; i < x + w - 2; i += 2) P.set(i, j, (i * 7 + j * 3 + f) % 5 === 0 ? FONSTER : (i + j + f) % 7 === 0 ? RUTA : R[0]);
}
function topp(P, x, y, w, h, R, sno) {   // bergstopp, x = mitten, y = foten
  for (let j = 0; j < h; j++) {
    const b = ((j + 1) / h) * (w / 2), rygg = x + Math.round(Math.sin(j * 1.3) * Math.min(1.6, j * 0.3));
    for (let i = Math.round(x - b); i < Math.round(x + b); i++) { const l = i < rygg; P.set(i, y - h + j, sno && j < h * 0.34 + ((i * 5 + 3) % 3) ? (l ? '#ffffff' : mix(sno, '#6a7ab0', 0.28)) : R[l ? ((i + j * 2) % 7 === 0 ? 2 : 3) : (i + j) % 6 === 0 ? 2 : 1]); }
    P.set(Math.round(x - b), y - h + j, sno && j < h * 0.34 ? '#ffffff' : R[4]);
  }
}
function krater(P, x, y, r, B) { P.ell(x, y, r, r * 0.6, B.tuft); P.ell(x, y, r - 1, r * 0.6 - 0.8, B.pit); P.linje(x - r + 1, y + Math.round(r * 0.6), x + r - 1, y + Math.round(r * 0.6), B.speck); }
function kristall(P, x, y, h, B) { P.poly([[x - 2, y], [x - 2, y - h * 0.6], [x, y - h], [x + 2, y - h * 0.6], [x + 2, y]], B.tree2); P.linje(x - 1, y - 1, x - 1, y - Math.round(h * 0.7), B.tree1); P.linje(x + 1, y - 1, x + 1, y - Math.round(h * 0.6), B.tree3); P.set(x - 1, y - Math.round(h * 0.7), '#ffffff'); }
function pelare(P, x, y, h, B) { P.rect(x, y - h, 4, h, B.tree1); P.rect(x + 2, y - h, 2, h, B.tree3); P.rect(x, y - h, 4, 1, mix(B.tree1, '#ffb080', 0.5)); P.rect(x + 1, y - h + 1, 1, h - 1, B.tree2); }
function kupol(P, x, y, r, B) { const V = ramp(B.wall); P.klot(x, y, r, r, V, true); P.rect(x - r, y, r * 2 + 1, 1, V[1]); P.rect(x - 1, y - 3, 3, 4, MORK[1]); P.set(x, y - 2, FONSTER); P.rect(x - Math.round(r * 0.6), y - Math.round(r * 0.5), 2, 1, RUTA); P.rect(x + Math.round(r * 0.4), y - Math.round(r * 0.4), 2, 1, RUTA); }

// ---------- marken ----------
function mark(P, B, key, f, x0 = 0, y0 = 0, w = 16, h = 16, tat = 1) {
  const G = ramp(B.ground), r = slump(f + 3); P.rect(x0, y0, w, h, G[2]);
  const n = Math.round(((w * h) / 256) * 5 * tat), t1 = B.tuft, t2 = mix(B.ground, '#fff0b0', 0.22);
  for (let i = 0; i < n; i++) {
    const x = x0 + 1 + r(w - 5), y = y0 + 2 + r(h - 4), k = i % 3;
    if (key === 'SNO') { P.rect(x, y, 3 + r(3), 1, k === 1 ? '#f4f9fd' : B.ground2); if (!k) P.set(x + 1, y + 1, B.tuft); }
    else if (key === 'OKEN') { P.rect(x, y, 4 + r(3), 1, k ? t1 : t2); P.rect(x + 2, y - 1, 2, 1, k ? t1 : t2); }
    else if (key === 'MANE' || key === 'MARS') { if (k) P.set(x, y, B.speck).set(x + 1, y + 1, B.tuft); else if (key === 'MARS') P.rect(x, y, 5, 1, B.speck); else krater(P, x + 2, y + 1, 2, B); }
    else if (key === 'VENUS') { if (k) { P.linje(x, y, x + 3, y + 1, B.pit); P.set(x + 4, y + 2, B.pit); } else { P.linje(x, y, x + 3, y - 1, '#ff8a2a'); P.set(x + 1, y, '#ffd05a'); } }
    else if (key === 'HOGLAND' && !k) { P.rect(x, y, 2, 1, B.mount2); P.rect(x, y + 1, 2, 1, B.mountShade); }
    else if (key === 'SAVANN' || key === 'STEPP') { P.set(x, y, k ? t1 : t2).set(x, y - 1, k ? t1 : t2).set(x + 1, y, t1).set(x + 2, y - 1, k ? t1 : t2); }
    else { P.set(x, y, t1).set(x + 1, y - 1, t1).set(x + 2, y, t1); if (k) P.set(x + 1, y, t2); if (key === 'GRAS' && i === 0 && f % 5 === 0) P.set(x + 4, y, '#ffe27a').set(x + 4, y + 1, t1); if (key === 'DJUNGEL' && !k) P.rect(x, y + 1, 4, 1, G[1]); }
  }
}

const cache = new Map();
/** Rutan som duk 32×32. nar(dx,dy) = terrängkoden på grannrutan (null utanför), f = rutans fasta slumptal. */
export function rutan(B, key, t, f, nar, stad, s = 2) {
  const v = f % 12, vag = (dx, dy) => { const n = nar(dx, dy); return n === 3 || n === 5; }, vat = (dx, dy) => { const n = nar(dx, dy); return n === null || n === 4 || n === 5; };
  const N = [[0, -1], [1, 0], [0, 1], [-1, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]];
  const m = t === 3 ? N.slice(0, 4).map(([x, y]) => +vag(x, y)).join('') : t === 4 || t === 5 ? N.map(([x, y]) => +vat(x, y)).join('') + N.slice(0, 4).map(([x, y]) => +vag(x, y)).join('') : t === 10 ? N.map(([x, y]) => +(nar(x, y) === null || [4, 5, 10].includes(nar(x, y)))).join('') : '';
  const nyckel = [key, t, v, m, stad ? 1 : 0, s].join('|');
  if (!cache.has(nyckel)) cache.set(nyckel, rita(B, key, t, v, m, stad).duk(s));
  return cache.get(nyckel);
}
function rita(B, key, t, v, m, stad) {
  const P = new Pix(16, 16), G = ramp(B.ground), S = B.space, W = ramp(B.water), sk = mix(B.ground, '#1a1440', 0.32);
  const vagfarg = stad ? ramp('#7d828e') : ramp(B.road);
  if (t === 4 || t === 5 || t === 10) {   // vatten, klyfta, lava, is
    const is = t === 10, A = is ? ramp('#cfe6f4') : W;
    P.rect(0, 0, 16, 16, A[2]);
    if (is) { P.rect(2 + v % 4, 3, 6, 1, '#ffffff'); P.rect(9 - v % 3, 11, 5, 1, '#ffffff'); P.linje(3 + v % 5, 6, 8, 9, A[1]); P.linje(8, 9, 6, 13, A[1]); P.linje(8, 9, 13, 8 - v % 3, A[1]); }
    else if (S && key !== 'VENUS') { P.rect(1 + v % 6, 4 + v % 3, 5, 1, B.water2); P.rect(8 - v % 4, 11, 6, 1, B.water2); }
    else { const L = B.water2, D = A[1]; for (const [x, y] of [[1 + v % 5, 3], [9 - v % 4, 8], [3 + v % 6, 13]]) { P.rect(x + 1, y, 3, 1, L); P.set(x, y + 1, L).set(x + 4, y + 1, L); P.rect(x + 1, y + 2, 3, 1, D); } if (key === 'VENUS') P.rect(5, 6, 3, 1, '#fff2a0'); }
    const e = [...m].map(Number), skum = is ? '#ffffff' : S ? (key === 'VENUS' ? '#5a2a10' : B.mountShade) : mix(B.water2, '#ffffff', 0.55), kant = G[1];
    // stranden: två punkter mark och en skumkant, med rundade hörn
    if (!e[0]) { P.rect(0, 0, 16, 2, G[2]); P.rect(0, 2, 16, 1, S || is ? kant : mix(B.ground, '#6a4a2a', 0.45)); P.rect(0, 3, 16, 1, skum); }
    if (!e[2]) { P.rect(0, 14, 16, 2, G[2]); P.rect(0, 13, 16, 1, skum); P.rect(0, 14, 16, 1, G[3]); }
    if (!e[3]) { P.rect(0, 0, 2, 16, G[2]); P.rect(2, e[0] ? 0 : 3, 1, (e[0] ? 16 : 13) - (e[2] ? 0 : 3), skum); }
    if (!e[1]) { P.rect(14, 0, 2, 16, G[2]); P.rect(13, e[0] ? 0 : 3, 1, (e[0] ? 16 : 13) - (e[2] ? 0 : 3), skum); }
    if (e[0] && e[3] && !e[4]) { P.rect(0, 0, 2, 2, G[2]); P.set(2, 0, skum).set(2, 1, skum).set(0, 2, skum).set(1, 2, skum); }
    if (e[0] && e[1] && !e[5]) { P.rect(14, 0, 2, 2, G[2]); P.set(13, 0, skum).set(13, 1, skum).set(14, 2, skum).set(15, 2, skum); }
    if (e[2] && e[1] && !e[6]) { P.rect(14, 14, 2, 2, G[2]); P.set(13, 15, skum).set(13, 14, skum).set(14, 13, skum).set(15, 13, skum); }
    if (e[2] && e[3] && !e[7]) { P.rect(0, 14, 2, 2, G[2]); P.set(2, 15, skum).set(2, 14, skum).set(0, 13, skum).set(1, 13, skum); }
    if (t === 5) {
      const [n, o, sy, ve] = e.slice(8), vag = o || ve || !(n || sy), K = S ? STAL : ramp(mix(B.road, '#8a5a34', 0.45));
      for (let i = 0; i < 16; i++) { const f1 = K[i % 4 === 3 ? 1 : i % 4 === 0 ? 3 : 2]; if (vag) P.rect(i, 4, 1, 8, f1); else P.rect(4, i, 8, 1, f1); }
      if (vag) { P.rect(0, 3, 16, 1, K[4]); P.rect(0, 12, 16, 1, K[0]); P.rect(0, 13, 16, 1, mix(B.water, '#120c22', 0.45)); for (const x of [1, 8, 14]) { P.rect(x, 2, 1, 2, K[4]); P.rect(x, 11, 1, 2, K[4]); } }
      else { P.rect(3, 0, 1, 16, K[4]); P.rect(12, 0, 1, 16, K[0]); P.rect(13, 0, 1, 16, mix(B.water, '#120c22', 0.45)); for (const y of [1, 8, 14]) { P.rect(2, y, 2, 1, K[4]); P.rect(12, y, 2, 1, K[1]); } }
    }
    return P;
  }
  if ((t === 11 || t === 6 || t === 12) && stad) { P.rect(0, 0, 16, 16, vagfarg[3]); for (const i of [0, 8]) { P.rect(0, i, 16, 1, vagfarg[2]); P.rect(i, 0, 1, 16, vagfarg[2]); } } else mark(P, B, key, v * 7 + 1);
  if (t === 3) {
    const [n, o, sy, ve] = [...m].map(Number), K = vagfarg, kant = S ? B.roadEdge : stad ? K[4] : B.roadEdge, ensam = !(n || o || sy || ve), D = [];
    if (o || ensam) D.push([4, 4, 12, 8]); if (ve || ensam) D.push([0, 4, 12, 8]); if (n) D.push([4, 0, 8, 12]); if (sy) D.push([4, 4, 8, 12]);
    for (const [x, y, w, h] of D) P.rect(x ? x - 1 : 0, y ? y - 1 : 0, w + (x ? 1 : 0) + (x + w < 16 ? 1 : 0), h + (y ? 1 : 0) + (y + h < 16 ? 1 : 0), kant);
    for (const [x, y, w, h] of D) P.rect(x, y, w, h, K[2]);
    if (stad) { if (!n && !sy) for (const x of [1, 6, 11]) P.rect(x, 7, 3, 1, '#fff2c0'); if (!o && !ve && !ensam) for (const y of [1, 6, 11]) P.rect(7, y, 1, 3, '#fff2c0'); }
    else { if (!n && !sy) { P.rect(0, 6, 16, 1, K[1]); P.rect(0, 9, 16, 1, K[1]); P.rect(0, 4, 16, 1, K[3]); } else if (!o && !ve) { P.rect(6, 0, 1, 16, K[1]); P.rect(9, 0, 1, 16, K[1]); P.rect(4, 0, 1, 16, K[3]); } P.set(5 + v % 6, 5 + v % 5, K[3]).set(10 - v % 5, 10 - v % 4, K[1]); }
    // rundade ytterhörn i kurvorna
    for (const [a, b, x, y] of [[n, ve, 11, 11], [n, o, 4, 11], [sy, ve, 11, 4], [sy, o, 4, 4]]) if (a && b && n + o + sy + ve === 2) { P.set(x, y, kant); const ux = x > 8 ? 12 : 3, uy = y > 8 ? 12 : 3; P.set(ux, uy, G[2]); }
    return P;
  }
  if (t === 1) {
    const Q = new Pix(16, 16);
    if (key === 'MARS') { P.ell(9, 14, 7, 1.4, sk); pelare(Q, 2, 13, 8, B); pelare(Q, 6, 12, 11, B); pelare(Q, 10, 14, 9, B); }
    else if (S) { P.ell(9, 14, 7, 1.4, sk); kristall(Q, 4, 13, 8, B); kristall(Q, 11, 12, 11, B); kristall(Q, 8, 15, 6, B); }
    else {
      P.ell(5, 9, 4, 1.3, sk); P.ell(12, 11, 3.6, 1.3, sk); P.ell(6, 15, 4, 1.2, sk);
      const r = key === 'SAVANN' ? 4 : B.pine ? 3 : 3; trad(Q, 5 - v % 2, 8, B, key, r); trad(Q, 11 + v % 2, 10, B, key, key === 'OKEN' ? 4 : r + (key === 'DJUNGEL' ? 1 : 0)); if (key !== 'SAVANN') trad(Q, 5 + v % 3, 15, B, key, 3);
    }
    P.klistra(Q.kontur(0.55), 0, 0);
  } else if (t === 2) {
    const Q = new Pix(16, 16), R = STEN(B); P.ell(9, 14, 7, 1.6, sk); const sn = S ? (key === 'VENUS' ? '#ff9a3a' : null) : ['OKEN', 'SAVANN', 'DJUNGEL', 'STEPP'].includes(key) ? null : B.snowcap;
    topp(Q, 11, 14, 9, 8, R, sn); topp(Q, 6, 15, 12, 13, R, sn); P.klistra(Q.kontur(0.55), 0, 0);
  } else if (t === 6) {
    const Q = new Pix(16, 16); P.rect(2, 14, 14, 1, stad ? vagfarg[1] : sk);
    if (S) { kupol(Q, 7, 13, 5, B); Q.kloss(11, 5, 4, 3, ramp('#3f6fb0')); Q.rect(13, 8, 1, 5, STAL[2]); }
    else if (stad && v % 4 === 0) { Q.kloss(1, 7, 13, 7, ramp('#a4705a')); for (const x of [2, 6, 10]) Q.poly([[x, 7], [x + 3, 4], [x + 4, 7]], STAL, 2); Q.kloss(11, 1, 2, 6, ramp('#8a5648')); Q.set(12, 0, '#d8d8e0'); Q.rect(3, 10, 2, 2, FONSTER); Q.rect(7, 10, 2, 2, RUTA); Q.rect(10, 11, 3, 3, MORK[2]); }
    else { hus(Q, 6, 9, 9, 4, B, true, 1); hus(Q, 0, 14, 10, 5, B, true, v); if (v % 2) Q.rect(11, 11, 1, 3, TRA[2]).rect(10, 9, 3, 2, B.tree2); else hus(Q, 10, 14, 5, 3, B, false); }
    P.klistra(Q.kontur(0.55), 0, 0);
  } else if (t === 7) {   // kullen: tre höjdsteg med ljus rygg och skuggad sida
const L = mix(B.ground, '#fff0b8', 0.34), L2 = mix(B.ground, '#fff0b8', 0.17);
    P.ell(9, 13, 7, 2, sk);
    // en rundad ås: ljus krön, solsida åt vänster, skuggsida åt höger och en mörk fot
    [[6, 11], [4, 12], [3, 13], [2, 14], [1, 14], [1, 15], [0, 15], [0, 15], [0, 15], [1, 14]].forEach(([x0, x1], j) => {
      for (let x = x0; x < x1; x++) { const k = (x - x0) / (x1 - x0), d = j / 9; P.set(x, 4 + j, j === 0 ? L : k < 0.12 ? L : k + d * 0.5 < 0.62 ? L2 : k + d * 0.5 < 0.98 ? G[2] : G[1]); }
    });
    P.rect(1, 13, 13, 1, G[1]); P.rect(3, 14, 10, 1, G[0]); P.set(1, 12, G[1]).set(14, 11, G[0]).set(14, 12, G[0]).set(13, 13, G[0]); P.set(5, 8, B.tuft).set(6, 7, B.tuft).set(7, 8, B.tuft).set(9, 11, G[0]).set(10, 10, G[0]).set(11, 11, G[0]).set(3, 11, G[1]).set(4, 10, G[1]).set(5, 11, G[1]);
  } else if (t === 8) {
    if (S) { P.ell(8, 8, 6, 4, B.pit); P.ell(8, 7, 5, 3, G[1]); P.ell(7, 7, 3, 1.6, G[0]); P.rect(5, 10, 6, 1, B.speck); }
    else { const M = mix(B.ground, '#3a3a1c', 0.55); P.ell(8, 8, 8, 7.6, M); P.rect(1, 2, 14, 12, M); P.set(1, 2, G[2]).set(14, 13, G[2]).set(14, 2, G[2]); for (const [x, y, r] of [[4 + v % 3, 4, 3], [11, 9 + v % 2, 3.6], [4, 12, 2.6]]) { P.ell(x, y, r + 0.8, r * 0.6 + 0.6, mix(M, '#120c22', 0.35)); P.ell(x, y, r, r * 0.55, mix(B.water, '#4a5a2a', 0.45)); P.rect(x - 1, y - 1, 2, 1, mix(B.water2, '#d0e0a0', 0.4)); } for (const [x, y] of [[8, 5], [1, 8], [13, 5], [7, 14], [14, 14]]) { P.rect(x, y - 3, 1, 4, '#7d8f3a'); P.rect(x + 1, y - 1, 1, 2, '#56682a'); P.set(x, y - 3, '#a8683a'); } }
  } else if (t === 9) {
    const Q = new Pix(16, 16), V = ramp(B.wall); P.ell(8, 13, 7, 2, sk); const r = slump(v + 9);
    Q.rect(1, 5, 3, 9, V[2]); Q.rect(1, 5, 1, 9, V[3]); Q.rect(3, 7, 1, 7, V[1]); Q.set(1, 4, V[3]).set(3, 5, null); Q.rect(4, 10, 4, 4, V[1]); Q.rect(2, 8, 1, 2, MORK[0]); Q.rect(10, 3, 4, 11, V[2]); Q.rect(10, 3, 1, 11, V[3]); Q.rect(13, 5, 1, 9, V[1]); Q.set(10, 2, V[3]).set(13, 3, null); Q.rect(11, 6, 2, 2, MORK[0]); Q.rect(11, 10, 2, 2, MORK[0]); Q.linje(4, 8, 10, 12, TRA[1]);
    for (let i = 0; i < 8; i++) Q.rect(2 + r(11), 12 + r(3), 2, 1, i % 2 ? '#9a9488' : '#6f6a62'); P.klistra(Q.kontur(0.55), 0, 0);
  } else if (t === 11) {
    const Q = new Pix(16, 16), F = [ramp('#8d9bb2'), ramp('#b89a86'), ramp('#6f8f9a'), ramp('#a8a49a')];
    if (S) { kupol(Q, 5, 14, 4, B); torn(Q, 9, 14, 5, 11, ramp(B.wall), v); } else { P.rect(3, 14, 13, 1, vagfarg[1]); torn(Q, 8, 14, 7, 9 + v % 3, F[(v + 1) % 4], v); torn(Q, 1, 14, 8, 11 + v % 3, F[v % 4], v + 2); Q.rect(4, 0, 1, 2, STAL[3]); } P.klistra(Q.kontur(0.5), 0, 0);
  } else if (t === 12) {
    if (S) { P.rect(1, 1, 14, 14, MORK[3]); P.rect(2, 2, 12, 12, STAL[1]); P.rect(5, 4, 1, 8, '#ffd23a'); P.rect(10, 4, 1, 8, '#ffd23a'); P.rect(6, 7, 4, 1, '#ffd23a'); for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) P.set(x, y, '#ff6a4a'); }
    else if (v % 3 === 0) { const Q = new Pix(16, 16); mark(P, B, key, v + 4); P.rect(0, 11, 16, 3, vagfarg[3]); P.rect(0, 13, 16, 1, vagfarg[2]); P.ell(5, 9, 4, 1.2, sk); trad(Q, 5, 9, B, key, 3); Q.rect(10, 8, 5, 1, TRA[3]); Q.rect(10, 9, 1, 2, TRA[1]); Q.rect(14, 9, 1, 2, TRA[1]); P.klistra(Q.kontur(0.55), 0, 0); }
    else { const K = stad ? vagfarg : ramp(B.road); P.rect(0, 0, 16, 16, K[3]); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) P.rect(i * 4 + (j % 2) * 2, j * 4, 1, 4, K[2]).rect(0, j * 4, 16, 1, K[2]); if (v % 3 === 1) { P.ell(8, 9, 5, 3.4, STAL[1]); P.ell(8, 8, 5, 3.2, STAL[3]); P.ell(8, 8, 4, 2.3, S ? '#5aa0d8' : W[2]); P.rect(7, 4, 2, 5, STAL[4]); P.set(6, 5, '#e8f8ff').set(9, 5, '#e8f8ff').set(5, 7, '#e8f8ff').set(10, 7, '#e8f8ff'); } }
  }
  return P;
}

// ---------- markeringar på kartan ----------
const marken = (nyckel, bygg) => { if (!cache.has(nyckel)) { const P = new Pix(16, 16); bygg(P); cache.set(nyckel, P.duk(2)); } return cache.get(nyckel); };
const horn = (P, i, l, c) => { for (const [x, y, a, b] of [[i, i, 1, 1], [15 - i, i, -1, 1], [i, 15 - i, 1, -1], [15 - i, 15 - i, -1, -1]]) for (let k = 0; k < l; k++) P.set(x + a * k, y, c).set(x, y + b * k, c); };
export const kanGa = () => marken('ga', (P) => { P.rect(1, 1, 14, 14, 'rgba(70,214,255,0.34)'); for (let i = 1; i < 15; i++) for (const [x, y] of [[i, 1], [i, 14], [1, i], [14, i]]) P.set(x, y, 'rgba(170,244,255,0.85)'); });
export const vald = (i) => marken('v' + i, (P) => { horn(P, i, 5, '#fff2c0'); horn(P, i + 1, 3, '#ffb02e'); });
export const mal = (i) => marken('m' + i, (P) => { horn(P, i, 5, '#ffd0c0'); horn(P, i + 1, 3, '#ff4a3a'); });

// ---------- klinchens panorama ----------
/** Bakgrunden bakom förbandet som duk 210×170 (105×85 bildpunkter). */
export function panoraman(B, key, terr, stad, f = 0) {
  const nyckel = ['pan', key, terr, stad ? 1 : 0, f % 3].join('|');
  if (cache.has(nyckel)) return cache.get(nyckel);
  const P = new Pix(105, 85), H = 57, S = B.space, r = slump(f * 13 + terr + 5), G = ramp(B.ground), rymd = key === 'MANE';
  const sky = rymd ? ['#04060c', '#070a14', '#0b1020'] : [mix(B.sky, '#2a4a9a', 0.3), mix(B.sky, '#5a7ac0', 0.12), B.sky, mix(B.sky, '#fff4d8', 0.35), mix(B.sky, '#fff4d8', 0.6)];
  const bh = Math.ceil(H / sky.length); sky.forEach((c, i) => { P.rect(0, i * bh, 105, bh, c); if (i) for (let x = (i % 2) * 3; x < 105; x += 9) P.rect(x, i * bh - 1, 5, 1, c); });
  if (rymd) { for (let i = 0; i < 46; i++) P.set(r(105), r(H - 8), i % 5 ? '#8a98b8' : '#ffffff'); P.klot(78, 15, 9, 9, ramp('#3f7fd0')); P.rect(73, 11, 6, 3, '#6ac06a'); P.rect(79, 16, 5, 4, '#6ac06a'); P.rect(75, 20, 6, 1, '#f4fbff'); P.rect(80, 9, 4, 1, '#f4fbff'); }
  else if (S) { P.klot(20, 14, 5, 5, ramp(key === 'MARS' ? '#ffe6c0' : '#fff0a0')); for (let i = 0; i < 5; i++) P.rect(r(80), 24 + i * 6, 24 + r(20), 2, mix(B.sky, '#fff0c0', 0.3)); }
  else {
    P.klot(84, 12, 6, 6, [0, 0, '#ffe9a0', '#fff4c8', '#ffffff'].map((c) => c || '#ffd86a'));
    for (const [x, y, w] of [[8, 12, 20], [44, 7, 15], [58, 24, 22]]) { const m0 = mix(B.sky, '#ffffff', 0.82), m1 = mix(B.sky, '#ffffff', 0.5); P.ell(x + w * 0.35, y, w * 0.24, 4, m0); P.ell(x + w * 0.62, y + 1, w * 0.26, 3, m0); P.rect(x, y + 2, w, 3, m0); P.rect(x + 1, y + 5, w - 2, 1, m1); }
  }
  // fjärran: två lager som bleknar mot himlen
  const fj = (c, k) => mix(c, rymd ? '#0a0e1a' : B.sky, k), lager = (y, amp, c, c2, per) => { for (let x = 0; x < 105; x++) { const h = Math.round(Math.sin((x + f * 9) / per) * amp + Math.sin((x + 20) / (per * 0.43)) * amp * 0.45); P.rect(x, y - h, 1, H - y + h, c); P.set(x, y - h, c2); } };
  if (['SNO', 'TAIGA', 'HOGLAND', 'MANE', 'VENUS'].includes(key) || terr === 2) { const R = STEN(B).map((c) => fj(c, 0.45)), sn = S || ['OKEN', 'SAVANN', 'DJUNGEL', 'STEPP'].includes(key) ? null : '#f4f8fc'; for (const [x, w, h] of [[18, 44, 24], [88, 50, 27], [54, 46, terr === 2 ? 34 : 20]]) topp(P, x, H, w, h, R, sn); }
  else lager(H - 13, 4, fj(key === 'OKEN' || key === 'MARS' ? G[1] : B.tree3, 0.55), fj(key === 'OKEN' || key === 'MARS' ? G[2] : B.tree2, 0.5), 15);
  lager(H - 5, 2.4, fj(G[1], 0.22), fj(G[3], 0.2), 11);
  // mellan: det rutan består av
  const Q = new Pix(105, 85);
  if (terr === 6 || terr === 11 || terr === 12 || (stad && terr !== 1)) {
    if (S) { kupol(Q, 24, H + 1, 13, B); kupol(Q, 74, H + 1, 10, B); torn(Q, 45, H + 1, 9, 26, ramp(B.wall)); }
    else if (terr === 6 && !stad) for (const [x, w, h, d] of [[2, 20, 9, 0], [26, 16, 8, 1], [46, 22, 11, 0], [72, 15, 8, 1], [86, 18, 10, 0]]) hus(Q, x, H + 1 + d, w, h, B, true, x);
    else for (const [x, w, h, c] of [[0, 13, 30, '#8d9bb2'], [12, 15, 42, '#7a88a4'], [28, 11, 25, '#b89a86'], [40, 16, 36, '#6f8f9a'], [57, 12, 46, '#8d9bb2'], [70, 15, 28, '#a8a49a'], [84, 13, 39, '#7a88a4'], [96, 10, 24, '#b89a86']]) torn(Q, x, H + 1, w, h - (stad ? 0 : 8), ramp(mix(c, B.sky, 0.12)), x);
  } else if (terr === 9) for (const [x, w, h] of [[4, 14, 22], [30, 11, 14], [52, 16, 26], [82, 14, 18]]) { const V = ramp(B.wall); for (let i = 0; i < w; i++) { const d = (i * 7 + x) % 6; Q.rect(x + i, H + 1 - h + d, 1, h - d, V[i < 2 ? 3 : i > w - 3 ? 1 : 2]); } for (let j = 5; j < h - 4; j += 6) for (let i = 3; i < w - 3; i += 4) Q.rect(x + i, H - h + j + 3, 2, 3, MORK[0]); Q.ell(x + w / 2, H + 1, w / 2 + 2, 2, '#8a857a'); }
  else if ((terr === 1 && !S) || (!S && [0, 3, 7, 8].includes(terr))) {
    const n = terr === 1 ? 13 : 4;
    for (let i = 0; i < n; i++) { const x = terr === 1 ? i * 8 + 2 + r(4) : [7, 21, 88, 99][i], y = H + 1 + (i % 2) * 2; trad(Q, x, y, B, key, terr === 1 ? 7 + r(3) : 5 + r(2)); }
  }
  if (S && terr === 1) for (let i = 0; i < 8; i++) key === 'MARS' ? pelare(Q, 4 + i * 13, H + 2, 14 + r(16), B) : kristall(Q, 6 + i * 13, H + 2, 14 + r(16), B);
  P.klistra(Q.kontur(0.5), 0, 0);
  // marken: en ljus kant och glesare detaljer längre bort
  mark(P, B, key, f + 11, 0, H, 105, 28, 0.9); P.rect(0, H, 105, 1, G[4]); P.rect(0, H + 1, 105, 1, G[3]); P.rect(0, 80, 105, 5, G[1]); for (let x = 0; x < 105; x += 7) P.rect(x + (x % 3), 79, 4, 1, G[1]);
  if (terr === 7) { P.ell(52, H + 6, 60, 9, G); P.ell(46, H + 3, 40, 4, G[3]); P.ell(50, H + 5, 42, 4, G[2]); mark(P, B, key, 3, 4, H + 10, 97, 14, 0.7); }
  if (terr === 3 || stad) { const K = stad ? ramp('#7d828e') : ramp(B.road); P.rect(0, 64, 105, 14, K[2]); P.rect(0, 63, 105, 1, K[4]); P.rect(0, 64, 105, 1, K[3]); P.rect(0, 78, 105, 1, K[0]); if (stad) for (let x = 2; x < 105; x += 14) P.rect(x, 71, 8, 1, '#fff2c0'); else { P.rect(0, 68, 105, 1, K[1]); P.rect(0, 74, 105, 1, K[1]); } }
  if (terr === 4 || terr === 5 || terr === 8 || terr === 10) { const W = terr === 10 ? ramp('#cfe6f4') : ramp(terr === 8 ? mix(B.water, '#4a5a2a', 0.5) : B.water); P.rect(0, 62, 105, 23, W[2]); P.rect(0, 62, 105, 1, W[4]); for (let i = 0; i < 16; i++) P.rect(r(95), 65 + r(18), 5 + r(6), 1, i % 2 ? W[3] : W[1]); if (terr === 8) for (let i = 0; i < 14; i++) { const x = r(104), y = 63 + r(20); P.rect(x, y - 6, 1, 7, '#7d8f3a'); P.rect(x, y - 6, 1, 2, '#a8683a'); } if (terr === 5) { const K = S ? STAL : ramp(mix(B.road, '#8a5a34', 0.45)); for (let x = 0; x < 105; x++) P.rect(x, 66, 1, 11, K[x % 6 === 5 ? 1 : 2]); P.rect(0, 65, 105, 1, K[4]); P.rect(0, 77, 105, 2, K[0]); for (let x = 3; x < 105; x += 16) P.rect(x, 59, 2, 7, K[3]); P.rect(0, 60, 105, 1, K[3]); } }
  const d = P.duk(2); cache.set(nyckel, d); return d;
}

// ---------- eld och rök ----------
/** Mynningsflamman (steg 0–2) och träffen (steg 0–3), som dukar i 2×. Flamman pekar åt höger. */
export function flamma(i, dir = 1) {
  const k = 'fl' + i + dir;
  if (!cache.has(k)) { const P = new Pix(20, 13), Q = new Pix(20, 13), l = [17, 11, 6][i]; P.poly([[0, 4], [l * 0.6, 2 + i], [l, 6], [l * 0.6, 11 - i], [0, 9]], '#ff8a2a'); P.poly([[0, 5], [l * 0.55, 4], [l * 0.8, 6], [l * 0.55, 9], [0, 8]], '#ffd24a'); P.rect(0, 5, Math.round(l * 0.4), 3, '#fffbe6'); if (!i) for (const [x, y] of [[8, 0], [12, 12], [18, 3], [19, 9]]) P.set(x, y, '#ffd24a'); Q.klistra(P, 0, 0, dir < 0); cache.set(k, Q.duk(2)); }
  return cache.get(k);
}
export function small(i) {
  const k = 'sm' + i;
  if (!cache.has(k)) {
    const P = new Pix(30, 30), n = [5, 10, 12, 13][i], c = 15;
    if (i < 2) { P.klot(c, c, n, n, ['#a82a1a', '#e8501e', '#ff8a2a', '#ffc23a', '#fff0b0']); P.klot(c - 1, c - 1, n * 0.55, n * 0.55, ['#ffb02e', '#ffd24a', '#ffe98a', '#fff6d0', '#ffffff']); if (i) for (let a = 0; a < 8; a++) P.rect(c + Math.cos(a * 0.79) * 13, c + Math.sin(a * 0.79) * 13, 2, 2, '#ffd24a'); }
    else for (const [x, y, r] of [[c - 5, c + 2, 6], [c + 5, c + 1, 6], [c, c - 5, 7], [c - 1, c + 5, 5]]) { P.klot(x, y - (i - 2) * 3, r - (i - 2), r - (i - 2), ramp(i === 2 ? '#7a6a6a' : '#9a92a0')); if (i === 2) P.rect(x - 1, y - 1, 3, 3, '#ff8a2a'); }
    cache.set(k, P.duk(2));
  }
  return cache.get(k);
}
