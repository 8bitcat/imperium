// OMRITNINGEN (5.43): jordglobens små bilder. Samma pixelmotor som striderna (pixel.js), en bildpunkt = en av globens
// bildpunkter. Allt ritas en gång till en duk och klistras sedan in på heltalskoordinater.
import { Pix, ramp } from './pixel.js';

const minne = new Map();
const duk = (nyckel, rita) => { if (!minne.has(nyckel)) minne.set(nyckel, rita()); return minne.get(nyckel); };
const karta = (rader, farg) => {
  const p = new Pix(Math.max(...rader.map((r) => r.length)), rader.length);
  rader.forEach((r, y) => [...r].forEach((c, x) => { if (farg[c]) p.set(x, y, farg[c]); }));
  return p.duk(1);
};
/** Klistrar en duk med mitten på (x, y). */
export const mitt = (b, d, x, y) => b.drawImage(d, Math.round(x - d.width / 2), Math.round(y - d.height / 2));

// Moln: tre toner, plan undersida och bulor uppåt (åtta former, två storlekar)
export function moln(i, stor) {
  return duk(`moln${i}${stor}`, () => {
    const w = stor ? 19 : 11, h = stor ? 10 : 6, p = new Pix(w, h);
    const n = stor ? 4 : 3, bas = h - 2;
    for (let j = 0; j < n; j++) {
      const f = (i * 7 + j * 13) % 10, r = (stor ? 1.6 : 0.9) + (f % 3) * (stor ? 0.6 : 0.4) + (j > 0 && j < n - 1 ? (stor ? 1.3 : 0.7) : 0);
      p.ell(2.5 + (j * (w - 6)) / (n - 1), bas - r * 0.55, r + 0.6, r, '#eef6ff');
    }
    p.rect(1, bas, w - 2, 1, '#eef6ff').rect(2, bas + 1, w - 5, 1, '#eef6ff');
    for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (p.get(x, y)) {
      if (!p.get(x, y + 1)) p.set(x, y, '#8fa9c8'); else if (!p.get(x, y + 2)) p.set(x, y, '#bfd2e8');
      if (!p.get(x, y - 1)) p.set(x, y, '#ffffff');
    }
    return p.duk(1);
  });
}
export const molnSkugga = (i, stor) => duk(`skugga${i}${stor}`, () => {
  const d = moln(i, stor), c = document.createElement('canvas'); c.width = d.width; c.height = d.height;
  const g = c.getContext('2d'); g.drawImage(d, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#020810'; g.fillRect(0, 0, c.width, c.height);
  return c;
});

// Månen: ett klot i fem gråtoner med hav och kratrar
export const mane = () => duk('mane', () => {
  const R = ['#4a4c5e', '#77798a', '#a9aab4', '#d2d2d0', '#f4f1e4'], p = new Pix(13, 13);
  p.klot(6, 6, 5.6, 5.6, R);
  for (const [x, y, w] of [[4, 4, 3], [3, 5, 3], [7, 7, 2], [8, 8, 2], [5, 9, 2]]) for (let i = 0; i < w; i++) if (p.get(x + i, y)) p.set(x + i, y, '#8b8c9a');
  p.set(8, 3, '#8b8c9a').set(9, 4, '#f4f1e4').set(4, 8, '#8b8c9a').set(5, 7, '#f4f1e4');
  return p.duk(1);
});

// Satelliter: solpaneler på var sida om kroppen. Rymdnationernas har panelerna i landets färg.
export const satellit = (farg = '#3d7fe0', blink = false) => duk(`sat${farg}${blink}`, () => {
  const R = ramp(farg);
  return karta(['ab.w.ab', 'bcwswbc', 'ab.w.ab'], { a: R[3], b: R[2], c: R[1], w: '#eef6ff', s: blink ? '#ffd23d' : '#9fb3c8' });
});
export const iss = () => duk('iss', () => karta(['ab.....ab', 'ab..w..ab', 'bcswwwsbc', 'ab..s..ab', 'ab.....ab'], { a: '#ffd88a', b: '#e09a3a', c: '#a8642a', w: '#ffffff', s: '#9fb3c8' }));

// Städer: huvudstaden en liten silhuett med guldspira när man är nära, annars en ruter
export function stad(tier, huvud, nara, natt) {
  return duk(`stad${tier}${huvud}${nara}${natt}`, () => {
    const F = natt
      ? { g: '#ffe9a8', G: '#ffb83d', v: '#ffd98a', V: '#7a5a34', m: '#2a2030', l: '#ffd98a' }
      : { g: '#fff3c4', G: '#ffc93d', v: '#e8dcc0', V: '#a8926a', m: '#0a1420', l: '#ffe9a8' };
    if (nara && huvud) return karta(['...g...', '...G...', '.v.G.v.', '.vVGVvV', 'vvVvVvV', 'vlVlVlV', 'mmmmmmm'], F);
    if (nara && tier === 0) return karta(['..v..', 'v.vVv', 'vVlVv', 'mmmmm'], F);
    if (huvud) return karta(['.G.', 'GgG', '.G.', '.m.'], F);
    if (tier === 0) return karta(['vv', 'vV', 'mm'], F);
    return karta(tier === 3 ? ['V'] : ['v', 'm'], F);
  });
}

// Bergen: ljus sida mot nordväst, skugga mot sydost och snö på topparna
export const berg = (stor, sno) => duk(`berg${stor}${sno}`, () => karta(stor
  ? ['...s...', '..sSd..', '.lLSdd.', 'lLLmddD', '.oooooo']
  : ['.s.', 'lmd', '.oo'], { s: sno ? '#ffffff' : '#c9b68c', S: sno ? '#dfe9f2' : '#b39d72', l: '#b8a67e', L: '#94835f', m: '#7a6a4c', d: '#5a4c3c', D: '#463a34', o: 'rgba(20,14,24,0.4)' }));

// Trafiken på rutterna när man är nära: fartyg, plan, tåg och lastbil
export function fordon(slag, farg, hoger) {
  return duk(`ford${slag}${farg}${hoger}`, () => {
    const R = ramp(farg), F = { a: R[3], b: R[2], c: R[1], w: '#ffffff', g: '#b9c8d8', m: '#141c2a' };
    const r = {
      air: ['.g..', 'gwww', '.g..'], sea: ['.ab.w', 'mccmm', '.mmm.'], rail: ['abab', 'mcmc'], road: ['aaw', 'mcm'], land: ['aaw', 'mcm'],
    }[slag] || ['aaw', 'mcm'];
    return karta(hoger ? r : r.map((q) => [...q].reverse().join('')), F);
  });
}

// Klotets ljus: fem band med rastrerade övergångar, ljust uppe till vänster och mörkt nere till höger
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
export function klotljus(w, h, cx, cy, R, gammal) {
  const nyckel = [w, h, cx | 0, cy | 0, R | 0].join();
  if (gammal?.nyckel === nyckel) return gammal;
  const c = gammal?.c || document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  const NIV = [[4, 6, 26, 118], [4, 8, 28, 76], [4, 10, 30, 36], [0, 0, 0, 0], [170, 226, 255, 18], [214, 244, 255, 38]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + 0.5 - cx) / R, v = (y + 0.5 - cy) / R, q = u * u + v * v;
    if (q > 1) continue;
    const l = -u * 0.42 - v * 0.5 + Math.sqrt(1 - q) * 0.76;      // −0,65 … 1
    const n = Math.max(0, Math.min(4.999, (l + 0.25) * 4.2)), i = Math.floor(n + (BAYER[y & 3][x & 3] + 0.5) / 16), f = NIV[Math.min(5, i)], o = (y * w + x) * 4;
    d[o] = f[0]; d[o + 1] = f[1]; d[o + 2] = f[2]; d[o + 3] = f[3];
  }
  g.putImageData(im, 0, 0);
  return { c, nyckel };
}

/** Ram i skärmupplösning: mörk kontur, färgad kant med avskurna hörn och ljus överkant. */
export function ram(x, bx, by, w, h, farg, tjock = 1) {
  bx = Math.round(bx); by = Math.round(by); w = Math.round(w); h = Math.round(h);
  const R = ramp(/^#[0-9a-f]{6}$/i.test(farg) ? farg : '#39d7ff');
  x.fillStyle = '#04080f'; x.fillRect(bx - 1, by, w + 2, h); x.fillRect(bx, by - 1, w, h + 2);
  x.fillStyle = R[2]; x.fillRect(bx, by, w, h);
  x.fillStyle = R[3]; x.fillRect(bx, by, w, tjock);
  x.fillStyle = R[1]; x.fillRect(bx, by + h - tjock, w, tjock);
  x.fillStyle = '#0a1420'; x.fillRect(bx + tjock, by + tjock, w - 2 * tjock, h - 2 * tjock);
  x.fillStyle = '#132335'; x.fillRect(bx + tjock, by + tjock, w - 2 * tjock, Math.floor((h - 2 * tjock) / 2));
  x.fillStyle = '#04080f'; for (const [i, j] of [[0, 0], [w - tjock, 0], [0, h - tjock], [w - tjock, h - tjock]]) x.fillRect(bx + i, by + j, tjock, tjock);
}
