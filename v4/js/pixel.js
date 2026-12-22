// OMRITNINGEN (5.43): spelets egen pixelmotor. Allt i striderna och på jordgloben ritas i kod med den:
// en bildpunkt är lika stor överallt, ljuset kommer uppifrån, varje material har en ramp i fem toner och konturen
// är en mörkare ton av grannfärgen (aldrig svart).
const klamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => '#' + a.map((v) => klamp(v).toString(16).padStart(2, '0')).join('');
/** Blandar färg a med b (k = andelen b). */
export function mix(a, b, k) { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); }
const ramper = new Map();
/** Fem toner: 0 djupast … 2 grundfärgen … 4 ljusast. Skuggan drar mot blåviolett och ljuset mot varmt gult. */
export function ramp(h) {
  if (!ramper.has(h)) {
    ramper.set(h, [mix(mix(h, '#000000', 0.5), '#1c1440', 0.3), mix(mix(h, '#000000', 0.26), '#2a2258', 0.18), h, mix(h, '#fff0b8', 0.34), mix(h, '#fff8ec', 0.68)]);
  }
  return ramper.get(h);
}
export const STAL = ramp('#6d7a8c'), MORK = ramp('#3a4050'), GUMMI = ramp('#2c2c38'), HUD = ramp('#e2ac80'), VIT = ramp('#e8e2d6'), TRA = ramp('#8a5a34');

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.b = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.b[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.b[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  /** Klossen: ljus överkant, mörk underkant. */
  kloss(x, y, w, h, R, t = 2) { this.rect(x, y, w, h, R[t]); this.rect(x, y, w, 1, R[Math.min(4, t + 1)]); if (h > 2) this.rect(x, y + h - 1, w, 1, R[Math.max(0, t - 1)]); return this; }
  linje(x0, y0, x1, y1, c, tjock = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n); this.rect(x, y, Math.abs(y1 - y0) > Math.abs(x1 - x0) ? tjock : 1, Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 1 : tjock, c); }
    return this;
  }
  /** Fylld månghörning. c = en färg, eller en ramp: då skuggas den uppifrån och ned (ljus kant överst, mörk underst). */
  poly(p, c, t = 2) {
    const ys = p.map((q) => q[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys)), fyllt = [];
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.5 > y1 ? y1 - 0.01 : y + 0.5;
      for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + ((yy - ay) * (bx - ax)) / (by - ay)); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) fyllt.push([x, y]);
    }
    return this._fyll(fyllt, c, t);
  }
  ell(cx, cy, rx, ry, c, t = 2) {
    const f = [];
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + 0.2)) ** 2 + ((y - cy) / (ry + 0.2)) ** 2 <= 1) f.push([x, y]);
    return this._fyll(f, c, t);
  }
  /** Klot/kupol: tonen efter var ljuset träffar. */
  klot(cx, cy, rx, ry, R, halv = false) {
    for (let y = Math.floor(cy - ry); y <= (halv ? cy : cy + ry); y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / (rx + 0.2), v = (y - cy) / (ry + 0.2); if (u * u + v * v > 1) continue;
      const l = -u * 0.45 - v * 0.8 + Math.sqrt(Math.max(0, 1 - u * u - v * v)) * 0.55;
      this.set(x, y, R[l > 0.98 ? 4 : l > 0.66 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0]);
    }
    return this;
  }
  _fyll(f, c, t) {
    if (typeof c === 'string') { for (const [x, y] of f) this.set(x, y, c); return this; }
    const S = new Set(f.map(([x, y]) => x + ',' + y));
    for (const [x, y] of f) this.set(x, y, c[!S.has(x + ',' + (y - 1)) ? Math.min(4, t + 1) : !S.has(x + ',' + (y + 1)) ? Math.max(0, t - 1) : t]);
    return this;
  }
  /** Teckenkarta: rader med tecken → färger i pal (. = tomt). */
  karta(x, y, rader, pal) { rader.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) this.set(x + i, y + j, pal[ch]); })); return this; }
  klistra(p, x, y, spegla = false) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.b[j * p.w + (spegla ? p.w - 1 - i : i)]; if (c) this.set(x + i, y + j, c); } return this; }
  /** Konturen: tomma punkter intill figuren får en mörk ton av grannens färg. */
  kontur(k = 0.66) {
    const n = this.b.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      const g = this.get(x, y + 1) || this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1);
      if (g) n[y * this.w + x] = mix(g, '#120c22', k);
    }
    this.b = n; return this;
  }
  rita(c, x = 0, y = 0, s = 1) {
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w;) {
      const f = this.b[j * this.w + i]; let n = 1;
      while (i + n < this.w && this.b[j * this.w + i + n] === f) n++;
      if (f) { c.fillStyle = f; c.fillRect(x + i * s, y + j * s, n * s, s); }
      i += n;
    }
    return this;
  }
  duk(s = 1) { const cv = document.createElement('canvas'); cv.width = this.w * s; cv.height = this.h * s; this.rita(cv.getContext('2d'), 0, 0, s); return cv; }
}
