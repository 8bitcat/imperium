// IMPERIUM V5.33 RYMDEN — bygger månens och Mars territorier ur riktiga kartor.
//
// Källor (allt offentlig data):
//   • IAU/USGS Gazetteer of Planetary Nomenclature — varje namngiven plats med läge och storlek
//     https://planetarynames.wr.usgs.gov/shapefiles/{MOON,MARS}_nomenclature_center_pts.zip
//   • NASA SVS CGI Moon Kit (LRO LROC WAC-färgmosaik + LOLA-höjder), svs.gsfc.nasa.gov/4720
//   • NASA 3D Resources, Mars.jpg (Viking-mosaik)
//   • NASA Mars Trek, Mars_MGS_MOLA_DEM_mosaic_global_463m_8 (MOLA-höjder, nivå 2 = 2048×1024)
//
// Territorierna: de största riktiga platserna (hav, slätter, högländer, kratrar, vulkaner …) väljs som frön, och
// varje ruta på klotet (0,25°) går till det frö som ligger närmast — räknat med platsens storlek (additiv vikt),
// så att Mare Imbrium blir ett stort territorium och en liten krater ett litet. Alltför stora territorier delas
// i väderstreck. Kanterna spåras ur rutnätet och förenklas, och grannarna räknas ur rutnätet.
//
// Körs så här (behöver paketen i en tillfällig mapp, inte i repot):
//   cd <tmp> && npm i d3-geo d3-contour topojson-server topojson-simplify topojson-client pngjs jpeg-js
//   node tools/build-space.mjs <tmp>/node_modules <mapp med de nedladdade källorna>
// Källmappen ska innehålla moon/MOON_nomenclature_center_pts.dbf, mars/MARS_nomenclature_center_pts.dbf,
// moon2k.jpg, ldem.jpg, mars_nasa.jpg och mars_h.png.
// 1.6 VENUS: venus/VENUS_nomenclature_center_pts.dbf och venus_h.png (USGS Magellan-topografin 1024 px med
// datahålen ifyllda). Bygg bara Venus: node tools/build-space.mjs <node_modules> <källmapp> venus
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const [, , NM, SRC, ONLY] = process.argv;   // ONLY = t.ex. 'venus' (annars alla kroppar)
if (!NM || !SRC) { console.error('användning: node tools/build-space.mjs <node_modules> <källmapp>'); process.exit(1); }
const req = createRequire(path.join(NM, 'x.js'));
const d3c = req('d3-contour');
const d3g = req('d3-geo');
const { topology } = req('topojson-server');
const { presimplify, simplify, quantile } = req('topojson-simplify');
const { feature, quantize } = req('topojson-client');
const { PNG } = req('pngjs');
const jpeg = req('jpeg-js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DATA = path.join(ROOT, 'v4', 'data');

// ---------------------------------------------------------------- DBF
function readDbf(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(4), hl = b.readUInt16LE(8), rl = b.readUInt16LE(10);
  const fields = [];
  for (let o = 32; b[o] !== 0x0d; o += 32) {
    fields.push({ name: b.toString('latin1', o, o + 11).replace(/\0.*$/, ''), len: b[o + 16] });
  }
  const rows = [];
  for (let i = 0; i < n; i++) {
    const o = hl + i * rl;
    if (b[o] === 0x2a) continue;
    let p = o + 1;
    const r = {};
    for (const f of fields) { r[f.name] = b.toString('utf8', p, p + f.len).trim(); p += f.len; }
    rows.push(r);
  }
  return rows;
}

// ---------------------------------------------------------------- bilder
function readGray(file) {
  const buf = fs.readFileSync(file);
  if (file.endsWith('.png')) {
    const p = PNG.sync.read(buf);
    const g = new Uint8Array(p.width * p.height);
    for (let i = 0; i < g.length; i++) g[i] = p.data[i * 4];
    return { w: p.width, h: p.height, g };
  }
  const j = jpeg.decode(buf, { useTArray: true, maxMemoryUsageInMB: 1024 });
  const g = new Uint8Array(j.width * j.height);
  for (let i = 0; i < g.length; i++) g[i] = j.data[i * 4];
  return { w: j.width, h: j.height, g };
}
const sampleGray = (img, lon, lat) => {
  const x = Math.min(img.w - 1, Math.max(0, Math.floor(((lon + 180) / 360) * img.w)));
  const y = Math.min(img.h - 1, Math.max(0, Math.floor(((90 - lat) / 180) * img.h)));
  return img.g[y * img.w + x] / 255;
};

// ---------------------------------------------------------------- kropparna
// w = hur mycket platsens storlek väger (1 = full yta), pri = hur gärna den blir ett eget territorium
const MOON_TYPES = {
  'Oceanus, oceani': { w: 1, pri: 3, kind: 'mare' },
  'Mare, maria': { w: 1, pri: 3, kind: 'mare' },
  'Lacus, lacūs': { w: 1, pri: 2, kind: 'mare' },
  'Sinus, sinūs': { w: 1, pri: 2, kind: 'mare' },
  'Palus, paludes': { w: 1, pri: 2, kind: 'mare' },
  'Planitia, planitiae': { w: 1, pri: 2, kind: 'mare' },
  'Crater, craters': { w: 1, pri: 1, kind: 'krater' },
  'Mons, montes': { w: 0.45, pri: 1.6, kind: 'berg' },
  'Vallis, valles': { w: 0.2, pri: 0.7, kind: 'dal' },
  'Rupes, rupēs': { w: 0.2, pri: 0.6, kind: 'berg' },
  'Promontorium, promontoria': { w: 0.3, pri: 0.8, kind: 'berg' },
  'Dorsum, dorsa': { w: 0.15, pri: 0.5, kind: 'mare' },
  'Catena, catenae': { w: 0.15, pri: 0.5, kind: 'krater' },
  'Rima, rimae': { w: 0.1, pri: 0.4, kind: 'dal' },
};
const MARS_TYPES = {
  'Vastitas, vastitates': { w: 1, pri: 3, kind: 'slatt' },
  'Planitia, planitiae': { w: 1, pri: 3, kind: 'slatt' },
  'Terra, terrae': { w: 1, pri: 3, kind: 'hogland' },
  'Planum, plana': { w: 1, pri: 2.4, kind: 'hogland' },
  'Mons, montes': { w: 0.8, pri: 2.6, kind: 'vulkan' },
  'Tholus, tholi': { w: 0.8, pri: 1.6, kind: 'vulkan' },
  'Patera, paterae': { w: 0.8, pri: 1.6, kind: 'vulkan' },
  'Chasma, chasmata': { w: 0.35, pri: 2.2, kind: 'kanjon' },
  'Labyrinthus, labyrinthi': { w: 0.6, pri: 2, kind: 'kanjon' },
  'Chaos, chaoses': { w: 0.7, pri: 1.6, kind: 'kanjon' },
  'Crater, craters': { w: 1, pri: 1, kind: 'krater' },
  'Mensa, mensae': { w: 0.5, pri: 1.2, kind: 'hogland' },
  'Palus, paludes': { w: 0.8, pri: 1.2, kind: 'slatt' },
  'Cavus, cavi': { w: 0.5, pri: 0.9, kind: 'kanjon' },
  'Colles, colles': { w: 0.4, pri: 0.8, kind: 'hogland' },
  'Collis, colles': { w: 0.4, pri: 0.8, kind: 'hogland' },
  'Vallis, valles': { w: 0.15, pri: 1.1, kind: 'kanjon' },
  'Fossa, fossae': { w: 0.15, pri: 0.6, kind: 'hogland' },
  'Dorsum, dorsa': { w: 0.12, pri: 0.5, kind: 'slatt' },
  'Rupes, rupēs': { w: 0.15, pri: 0.5, kind: 'hogland' },
  'Scopulus, scopuli': { w: 0.2, pri: 0.6, kind: 'hogland' },
  'Albedo Feature': { w: 0, pri: 0.9, kind: 'albedo', fixedDeg: 3.5 },
};

// Venus (1.6): koronorna är egna territorier (de stora ringformade vulkanstrukturerna), tesserorna är det
// gamla, veckade höglandet, planitiae lavaslätterna.
const VENUS_TYPES = {
  'Terra, terrae': { w: 0.35, pri: 3, kind: 'hogland' },
  'Regio, regiones': { w: 0.5, pri: 2.8, kind: 'hogland' },
  'Planum, plana': { w: 0.7, pri: 2.6, kind: 'hogland' },
  'Planitia, planitiae': { w: 0.6, pri: 2.4, kind: 'slatt' },
  'Tessera, tesserae': { w: 0.6, pri: 1.8, kind: 'tessera' },
  'Mons, montes': { w: 0.8, pri: 2.2, kind: 'vulkan' },
  'Corona, coronae': { w: 0.8, pri: 1.6, kind: 'korona' },
  'Patera, paterae': { w: 0.7, pri: 1.2, kind: 'vulkan' },
  'Tholus, tholi': { w: 0.6, pri: 1, kind: 'vulkan' },
  'Fluctus, fluctūs': { w: 0.4, pri: 1.1, kind: 'slatt' },
  'Farrum, farra': { w: 0.6, pri: 0.9, kind: 'vulkan' },
  'Chasma, chasmata': { w: 0.3, pri: 1.4, kind: 'kanjon' },
  'Labyrinthus, labyrinthi': { w: 0.5, pri: 1, kind: 'kanjon' },
  'Crater, craters': { w: 1, pri: 0.9, kind: 'krater' },
  'Collis, colles': { w: 0.4, pri: 0.6, kind: 'hogland' },
};

const BODIES = {
  moon: {
    dbf: 'moon/MOON_nomenclature_center_pts.dbf', R: 1737.4, types: MOON_TYPES, target: 300,
    tex: 'moon2k.jpg', height: 'ldem.jpg', texOut: 'moon.jpg', hOut: 'moon-h.png',
  },
  mars: {
    dbf: 'mars/MARS_nomenclature_center_pts.dbf', R: 3389.5, types: MARS_TYPES, target: 320,
    tex: 'mars_nasa.jpg', height: 'mars_h.png', texOut: 'mars.jpg', hOut: 'mars-h.png',
  },
  venus: {
    dbf: 'venus/VENUS_nomenclature_center_pts.dbf', R: 6051.8, types: VENUS_TYPES, target: 300,
    tex: 'venus_tex.jpg', height: 'venus_h.png', texOut: 'venus.jpg', hOut: 'venus-h.png',
  },
};

const RAD = Math.PI / 180;
const toVec = (lon, lat) => { const a = lon * RAD, b = lat * RAD, c = Math.cos(b); return [c * Math.cos(a), c * Math.sin(a), Math.sin(b)]; };
const angle = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) / RAD;
const lon180 = (l) => ((l + 540) % 360) - 180;

function candidates(body) {
  const rows = readDbf(path.join(SRC, body.dbf));
  const out = [];
  for (const r of rows) {
    const T = body.types[r.type];
    if (!T) continue;
    if (!/Adopted|Approved/.test(r.approval)) continue;
    const diam = +r.diameter || 0;
    const lon = lon180(+r.center_lon), lat = +r.center_lat;
    if (!isFinite(lon) || !isFinite(lat)) continue;
    const rDeg = T.fixedDeg ?? Math.min(11, ((diam / 2) / body.R) / RAD * T.w);
    const size = T.fixedDeg ? T.fixedDeg * 50 : diam;
    if (size < 25) continue;
    out.push({ name: r.clean_name || r.name, type: r.type, kind: T.kind, diam, lon, lat, rDeg, score: size * T.pri, v: toVec(lon, lat) });
  }
  out.sort((a, b) => b.score - a.score);
  return out;
}

function pickSeeds(cands, target) {
  // minsta avstånd D0 i grader väljs så att antalet hamnar nära målet
  const run = (D0) => {
    const seeds = [];
    for (const c of cands) {
      let ok = true;
      for (const s of seeds) {
        const need = Math.max(D0, 0.55 * (s.rDeg + c.rDeg));
        if (angle(s.v, c.v) < need) { ok = false; break; }
      }
      if (ok) seeds.push(c);
    }
    return seeds;
  };
  let lo = 2, hi = 20, best = null;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    const s = run(mid);
    best = s;
    if (s.length > target) lo = mid; else hi = mid;
  }
  return run(hi);
}

// ---------------------------------------------------------------- rutnätet
const GW = 1440, GH = 720, STEP = 360 / GW;
const cellLL = (x, y) => [-180 + (x + 0.5) * STEP, 90 - (y + 0.5) * STEP];

function assign(seeds) {
  const lab = new Int32Array(GW * GH);
  const sv = seeds.map((s) => s.v), sw = seeds.map((s) => 0.85 * s.rDeg);
  // grov sökning: kandidaterna per rad sorteras inte — 300 frön × 1 M rutor går på några sekunder
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      const [lon, lat] = cellLL(x, y);
      const v = toVec(lon, lat);
      let best = -1, bs = Infinity;
      for (let i = 0; i < sv.length; i++) {
        const d = sv[i][0] * v[0] + sv[i][1] * v[1] + sv[i][2] * v[2];
        // snabb gallring: längre bort än 60° kan aldrig vinna mot ett närmare frö med vikt ≤ 11°
        const sc = Math.acos(Math.max(-1, Math.min(1, d))) / RAD - sw[i];
        if (sc < bs) { bs = sc; best = i; }
      }
      lab[y * GW + x] = best;
    }
  }
  return lab;
}

// varje territoriums riktiga yta (steradianer) ur rutnätet
const cellArea = (y) => (STEP * RAD) * (Math.sin((90 - y * STEP) * RAD) - Math.sin((90 - (y + 1) * STEP) * RAD));

function splitHuge(lab, seeds) {
  const n = seeds.length;
  const area = new Float64Array(n);
  for (let y = 0; y < GH; y++) { const a = cellArea(y); for (let x = 0; x < GW; x++) area[lab[y * GW + x]] += a; }
  const mean = (4 * Math.PI) / n;
  const out = [...seeds];
  for (let i = 0; i < n; i++) {
    const k = Math.round(area[i] / (mean * 1.6));
    if (k < 2) continue;
    // k-means på rutornas enhetsvektorer
    const cells = [];
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (lab[y * GW + x] === i) cells.push([y * GW + x, toVec(...cellLL(x, y))]);
    let cent = [];
    for (let j = 0; j < k; j++) cent.push(cells[Math.floor((j + 0.5) * cells.length / k)][1]);
    const asg = new Int32Array(cells.length);
    for (let it = 0; it < 12; it++) {
      cells.forEach(([, v], ci) => {
        let b = 0, bd = -2;
        cent.forEach((c, j) => { const d = c[0] * v[0] + c[1] * v[1] + c[2] * v[2]; if (d > bd) { bd = d; b = j; } });
        asg[ci] = b;
      });
      const sum = cent.map(() => [0, 0, 0]);
      cells.forEach(([, v], ci) => { const s = sum[asg[ci]]; s[0] += v[0]; s[1] += v[1]; s[2] += v[2]; });
      cent = sum.map((s) => { const l = Math.hypot(...s) || 1; return [s[0] / l, s[1] / l, s[2] / l]; });
    }
    // del 0 behåller numret, de andra får nya
    const base = seeds[i];
    const toLL = (v) => [Math.atan2(v[1], v[0]) / RAD, Math.asin(v[2]) / RAD];
    const ids = [i];
    for (let j = 1; j < k; j++) { ids.push(out.length); out.push({ ...base, v: cent[j], part: true }); }
    cells.forEach(([idx], ci) => { lab[idx] = ids[asg[ci]]; });
    // väderstreck ur delens läge mot hela territoriets mitt
    const all = cent.reduce((s, c) => [s[0] + c[0], s[1] + c[1], s[2] + c[2]], [0, 0, 0]);
    const [clon, clat] = toLL(all);
    ids.forEach((id, j) => {
      const [lon, lat] = toLL(cent[j]);
      const dl = lon180(lon - clon) * Math.cos(clat * RAD), dp = lat - clat;
      const dir = Math.abs(dp) >= Math.abs(dl) ? (dp > 0 ? 'NORRA' : 'SÖDRA') : (dl > 0 ? 'ÖSTRA' : 'VÄSTRA');
      out[id] = { ...out[id], suffix: dir, v: cent[j] };
    });
    // två delar på samma håll: numrera
    const seen = {};
    for (const id of ids) { const s = out[id].suffix; seen[s] = (seen[s] || 0) + 1; }
    const cnt = {};
    for (const id of ids) { const s = out[id].suffix; if (seen[s] > 1) { cnt[s] = (cnt[s] || 0) + 1; out[id].suffix = s + ' ' + ['I', 'II', 'III', 'IV', 'V'][cnt[s] - 1]; } }
  }
  return out;
}

// små öar av en etikett inne i en annan (k-means-gränser, polerna) slås ihop med omgivningen
function cleanIslands(lab, n) {
  const seen = new Uint8Array(GW * GH);
  const comps = Array.from({ length: n }, () => []);
  const nbr = (i) => {
    const x = i % GW, y = (i - x) / GW, o = [];
    o.push(y * GW + ((x + 1) % GW), y * GW + ((x - 1 + GW) % GW));
    if (y > 0) o.push(i - GW);
    if (y < GH - 1) o.push(i + GW);
    return o;
  };
  for (let i = 0; i < GW * GH; i++) {
    if (seen[i]) continue;
    const L = lab[i], q = [i], cells = [];
    seen[i] = 1;
    while (q.length) { const c = q.pop(); cells.push(c); for (const m of nbr(c)) if (!seen[m] && lab[m] === L) { seen[m] = 1; q.push(m); } }
    comps[L].push(cells);
  }
  let fixed = 0;
  for (let L = 0; L < n; L++) {
    if (comps[L].length < 2) continue;
    comps[L].sort((a, b) => b.length - a.length);
    for (const cells of comps[L].slice(1)) {
      const cnt = {};
      for (const c of cells) for (const m of nbr(c)) if (lab[m] !== L) cnt[lab[m]] = (cnt[lab[m]] || 0) + 1;
      const to = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
      if (isFinite(to)) { for (const c of cells) lab[c] = to; fixed++; }
    }
  }
  return fixed;
}

function neighbors(lab, n) {
  const nb = Array.from({ length: n }, () => new Set());
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const a = lab[y * GW + x];
    const r = lab[y * GW + ((x + 1) % GW)];
    if (r !== a) { nb[a].add(r); nb[r].add(a); }
    if (y < GH - 1) { const d = lab[(y + 1) * GW + x]; if (d !== a) { nb[a].add(d); nb[d].add(a); } }
  }
  // polerna: alla territorier i översta/nedersta raden möts i polpunkten
  for (const y of [0, GH - 1]) {
    const row = new Set(); for (let x = 0; x < GW; x++) row.add(lab[y * GW + x]);
    if (row.size <= 4) for (const a of row) for (const b of row) if (a !== b) nb[a].add(b);
  }
  return nb.map((s) => [...s]);
}

function polygons(lab, n) {
  const geoms = [];
  const gen = d3c.contours().size([GW, GH]).smooth(false).thresholds([0.5]);
  for (let L = 0; L < n; L++) {
    let x0 = GW, x1 = -1, y0 = GH, y1 = -1;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (lab[y * GW + x] === L) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { geoms.push(null); continue; }
    // beskuren mask med en tom ram runt; i x-led går masken över hela bredden om territoriet går över 180°
    const bx0 = Math.max(0, x0 - 1), bx1 = Math.min(GW - 1, x1 + 1), by0 = Math.max(0, y0 - 1), by1 = Math.min(GH - 1, y1 + 1);
    const W = bx1 - bx0 + 3, H = by1 - by0 + 3;
    const m = new Float64Array(W * H);
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (lab[y * GW + x] === L) m[(y - by0 + 1) * W + (x - bx0 + 1)] = 1;
    const c = gen.size([W, H])(m)[0];
    // rutnätets kanter (pixelkanter) → lon/lat; kanten vid x=0/GW blir exakt ±180, vid y=0/GH exakt ±90
    const conv = ([px, py]) => {
      const gx = px - 1 + bx0, gy = py - 1 + by0;
      return [Math.round((-180 + gx * STEP) * 1e4) / 1e4, Math.round((90 - gy * STEP) * 1e4) / 1e4];
    };
    const coords = c.coordinates.map((poly) => poly.map((ring) => ring.map(conv)));
    let g = { type: 'MultiPolygon', coordinates: coords };
    // d3-geo vill ha medurs ytterring: blir ytan större än ett halvklot är ringarna åt fel håll
    if (d3g.geoArea(g) > 2 * Math.PI) g = { type: 'MultiPolygon', coordinates: coords.map((p) => p.map((r) => [...r].reverse())) };
    geoms.push(g);
  }
  return geoms;
}

// ---------------------------------------------------------------- resurser
function kindOf(bodyKey, s, lat, lon, h, hMed) {
  const al = Math.abs(lat);
  if (bodyKey === 'moon') {
    if (al >= 72) return 'IS';                                  // vattenis i de eviga skuggorna vid polerna
    if (s.kind === 'mare') return 'HE3';                          // helium-3 och titan i havens regolit
    if (lon > -70 && lon < 10 && lat > -35 && lat < 55) return 'KREEP'; // Procellarum KREEP-området: sällsynta jordartsmetaller
    return 'METALL';
  }
  if (bodyKey === 'venus') {
    if (s.kind === 'vulkan') return 'SVAVEL';                     // svavel och svavelsyra ur de aktiva vulkanerna
    if (s.kind === 'korona') return 'GEOTERMI';                   // koronorna: varma plymer under skorpan
    if (h > hMed * 1.18) return 'TUNGMETALL';                     // «metallsnön» på de höga bergen (blysulfid, vismut)
    if (s.kind === 'tessera' || s.kind === 'hogland') return 'METALL';
    return 'KOL';                                                 // kol ur den täta koldioxiden på lavaslätterna
  }
  if (al >= 62) return 'IS';                                      // polarkapporna och den grunda isen
  if (s.kind === 'vulkan') return 'GEOTERMI';
  if (s.kind === 'kanjon') return 'MINERAL';                      // blottade lager i kanjonväggarna
  if (s.kind === 'slatt' && al >= 35) return 'IS';                // is under ytan på nordslätterna
  return h > hMed ? 'JARN' : 'MINERAL';
}

// ---------------------------------------------------------------- huvudprogrammet
const swe = { 'Oceanus Procellarum': 'Oceanus Procellarum' };
for (const [key, body] of Object.entries(BODIES)) {
  if (ONLY && key !== ONLY) continue;
  const t0 = Date.now();
  const cands = candidates(body);
  let seeds = pickSeeds(cands, body.target);
  const lab = assign(seeds);
  seeds = splitHuge(lab, seeds);
  const fixed = cleanIslands(lab, seeds.length);
  // tomma etiketter (helt uppslukade) tas bort och numreras om
  const used = new Set(lab);
  const keep = seeds.map((_, i) => used.has(i));
  const remap = new Int32Array(seeds.length).fill(-1);
  let nn = 0;
  keep.forEach((k, i) => { if (k) remap[i] = nn++; });
  for (let i = 0; i < lab.length; i++) lab[i] = remap[lab[i]];
  seeds = seeds.filter((_, i) => keep[i]);
  const n = seeds.length;

  const hImg = readGray(path.join(SRC, body.height));
  const area = new Float64Array(n), hs = new Float64Array(n), hc = new Float64Array(n);
  for (let y = 0; y < GH; y++) {
    const a = cellArea(y);
    for (let x = 0; x < GW; x++) {
      const L = lab[y * GW + x];
      area[L] += a;
      if ((x + y) % 3 === 0) { const [lon, lat] = cellLL(x, y); hs[L] += sampleGray(hImg, lon, lat); hc[L]++; }
    }
  }
  const hMed = [...hs].map((v, i) => (hc[i] ? v / hc[i] : 0.5)).sort((a, b) => a - b)[Math.floor(n / 2)];
  const nb = neighbors(lab, n);
  const geoms = polygons(lab, n);
  const pre = { moon: 'L', mars: 'M', venus: 'V' }[key];
  const objs = {};
  const feats = [];
  seeds.forEach((s, i) => {
    const toLL = (v) => [Math.atan2(v[1], v[0]) / RAD, Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD];
    const [lon, lat] = s.part ? toLL(s.v) : [s.lon, s.lat];
    const h = hc[i] ? hs[i] / hc[i] : 0.5;
    const name = (s.name + (s.suffix ? ' ' + s.suffix : '')).replace(/\s+/g, ' ').trim();
    feats.push({
      type: 'Feature', id: pre + String(i + 1).padStart(3, '0'),
      properties: {
        n: name, t: s.type.split(',')[0], k: kindOf(key, s, lat, lon, h, hMed),
        d: Math.round(s.diam), a: Math.round(area[i] * body.R * body.R),          // km²
        c: [Math.round(lon * 100) / 100, Math.round(lat * 100) / 100],
        h: Math.round(h * 100) / 100,
        nb: nb[i].map((j) => pre + String(j + 1).padStart(3, '0')),
      },
      geometry: geoms[i],
    });
  });
  objs.territories = { type: 'FeatureCollection', features: feats };
  let topo = topology(objs, 2e4);
  topo = presimplify(topo);
  topo = quantize(simplify(topo, quantile(topo, 0.62)), 2e4);
  // kontroll: ingen yta får ha vänts ut och in av förenklingen
  const back = feature(topo, topo.objects.territories).features;
  let bad = 0;
  for (const f of back) if (d3g.geoArea(f) > 2 * Math.PI || d3g.geoArea(f) === 0) bad++;
  topo.meta = {
    body: key, built: new Date().toISOString().slice(0, 10), n,
    src: key === 'venus' ? 'IAU/USGS Gazetteer of Planetary Nomenclature; NASA Magellan (radar och topografi, USGS)'
      : 'IAU/USGS Gazetteer of Planetary Nomenclature; NASA LRO/LOLA (månen), NASA Viking + MGS MOLA (Mars)',
  };
  fs.writeFileSync(path.join(OUT_DATA, key + '.json'), JSON.stringify(topo));
  const kinds = {};
  for (const f of feats) kinds[f.properties.k] = (kinds[f.properties.k] || 0) + 1;
  console.log(`${key}: ${n} territorier (${cands.length} kandidater, ${fixed} öar ihopslagna, ${bad} trasiga), ${(fs.statSync(path.join(OUT_DATA, key + '.json')).size / 1024).toFixed(0)} kB, ${((Date.now() - t0) / 1000).toFixed(1)} s`, kinds);
}
void swe;
