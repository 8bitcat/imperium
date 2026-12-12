// Bygger v4/data/towns.json: riktiga småstäder per land ur GeoNames (CC BY 4.0).
//
//   node tools/build-towns.mjs <mapp>
//
// <mapp> ska innehålla (hämta dem till en egen tom mapp, aldrig i repot):
//   cities1000.txt      https://download.geonames.org/export/dump/cities1000.zip (uppackad)
//   countries-50m.json  https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json
//   countryInfo.txt     https://download.geonames.org/export/dump/countryInfo.txt (valfri:
//                       reserv för orter precis utanför kartans förenklade kust)
//
// Varje ort läggs i det land vars polygon den ligger i (samma kartdata och samma id
// som spelet: ISO 3166-1 numeriskt som sträng, annars landets namn). Orter som redan
// finns i cities.json (samma namn eller inom 15 km, för storstäder upp till 45 km) och
// orter som är större än landets minsta stad i cities.json (× 1,3) hoppas över.
// Per land: de största orterna, först startlistan (n = samma formel som spelet, 2–90
// efter befolkningen i facts.json) och sedan en reserv som växer fram under partiet
// (lika många till, minst 8), högst 180.
// Fält: n (namn), ll [lon, lat] med två decimaler, p (verklig befolkning).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.argv[2];
if (!dir) { console.error('användning: node tools/build-towns.mjs <mapp med cities1000.txt och countries-50m.json>'); process.exit(1); }

const cities = JSON.parse(fs.readFileSync(path.join(ROOT, 'v4/data/cities.json'), 'utf8'));
const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'v4/data/facts.json'), 'utf8'));
const topo = JSON.parse(fs.readFileSync(path.join(dir, 'countries-50m.json'), 'utf8'));

const MAX_PER = 180, NEAR_KM = 15, SELF_KM = 4;
const startCount = (cid) => Math.max(2, Math.min(90, Math.round((facts[cid]?.p || 3e6) / 2.2e6)));

// ---- TopoJSON → ringar [lon, lat] (egen avkodning, inga beroenden) ----
const [sx, sy] = topo.transform.scale, [tx, ty] = topo.transform.translate;
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; });
});
function ring(ids) {
  const out = [];
  for (const i of ids) {
    const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
    for (let k = out.length ? 1 : 0; k < a.length; k++) out.push(a[k]);
  }
  return out;
}
const countries = [];
for (const g of topo.objects.countries.geometries) {
  const id = String(g.id ?? g.properties?.name ?? '');
  if (!id || !g.arcs) continue;
  const polys = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
  const rings = polys.map((p) => p.map(ring));
  let x0 = 180, y0 = 90, x1 = -180, y1 = -90;
  for (const p of rings) for (const [lo, la] of p[0]) { x0 = Math.min(x0, lo); x1 = Math.max(x1, lo); y0 = Math.min(y0, la); y1 = Math.max(y1, la); }
  countries.push({ id, name: g.properties?.name || id, polys: rings.map((p) => ({ rings: p, box: boxOf(p[0]) })), box: [x0, y0, x1, y1] });
}
function boxOf(r) {
  let x0 = 180, y0 = 90, x1 = -180, y1 = -90;
  for (const [lo, la] of r) { x0 = Math.min(x0, lo); x1 = Math.max(x1, lo); y0 = Math.min(y0, la); y1 = Math.max(y1, la); }
  return [x0, y0, x1, y1];
}
const inBox = (b, lo, la, m = 0) => lo >= b[0] - m && lo <= b[2] + m && la >= b[1] - m && la <= b[3] + m;
function inRing(r, lo, la) {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > la) !== (yj > la) && lo < ((xj - xi) * (la - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function contains(c, lo, la) {
  if (!inBox(c.box, lo, la)) return false;
  for (const p of c.polys) {
    if (!inBox(p.box, lo, la)) continue;
    let inside = false;   // jämn–udda över yttre ring och hål
    for (const r of p.rings) if (inRing(r, lo, la)) inside = !inside;
    if (inside) return true;
  }
  return false;
}
const byId = new Map(countries.map((c) => [c.id, c]));

// GeoNames landskod → kartans id (bara som reserv)
const iso = new Map();
try {
  for (const line of fs.readFileSync(path.join(dir, 'countryInfo.txt'), 'utf8').split('\n')) {
    if (!line || line[0] === '#') continue;
    const f = line.split('\t');
    if (f[0] && f[2]) iso.set(f[0], String(parseInt(f[2], 10)).padStart(3, '0'));
  }
} catch (e) { /* valfri */ }
iso.set('XK', 'Kosovo');

// ---- avstånd och namn ----
const R = 6371;
function km(a, b) {
  const r = Math.PI / 180, dLa = (b[1] - a[1]) * r, dLo = (b[0] - a[0]) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const LATIN = /^[\p{Script=Latin}\p{M}0-9 '’.,()\-\/&]+$/u;

// ---- orterna ----
const SKIP = new Set(['PPLX', 'PPLH', 'PPLQ', 'PPLW', 'PPLCH']);
const per = new Map();   // id → [{n, ll, p}]
let read = 0, placed = 0, fallback = 0;
const text = fs.readFileSync(path.join(dir, 'cities1000.txt'), 'utf8');
for (const line of text.split('\n')) {
  if (!line) continue;
  const f = line.split('\t');
  if (f[6] !== 'P' || SKIP.has(f[7])) continue;
  const p = parseInt(f[14], 10) || 0;
  if (p < 1000) continue;
  read++;
  const la = +f[4], lo = +f[5];
  let name = (f[1] || '').trim();
  if (!LATIN.test(name)) name = (f[2] || '').trim();
  if (!name || !LATIN.test(name)) continue;
  // landskodens land först, sedan alla andra
  const guess = byId.get(iso.get(f[8]));
  let home = guess && contains(guess, lo, la) ? guess : null;
  if (!home) for (const c of countries) if (c !== guess && contains(c, lo, la)) { home = c; break; }
  if (!home && guess && inBox(guess.box, lo, la, 0.5)) { home = guess; fallback++; }
  if (!home) continue;
  placed++;
  if (!per.has(home.id)) per.set(home.id, []);
  per.get(home.id).push({ n: name, ll: [lo, la], p, k: norm(name) });
}

const out = {};
let total = 0, totalStart = 0;
const ids = [...per.keys()].sort((a, b) => a.localeCompare(b));
for (const id of ids) {
  const own = cities[id] || [];
  // under de befintliga städernas storlek (lite marginal, så att t.ex. Norrköping kommer med)
  const cap = own.length ? Math.min(...own.map((c) => c.p || Infinity)) * 1.3 : Infinity;
  // stadsdelar i storstäderna räknas inte: radien växer med storstaden (15–45 km)
  const near = own.map((c) => Math.max(NEAR_KM, Math.min(45, NEAR_KM * Math.sqrt((c.p || 0) / 1e6))));
  const ownKeys = new Set(own.map((c) => norm(c.n)));
  const list = per.get(id).filter((t) => t.p < cap).sort((a, b) => b.p - a.p);
  const n = startCount(id);
  const want = Math.min(MAX_PER, n + Math.max(n, 8));
  const chosen = [], keys = new Set();
  for (const t of list) {
    if (chosen.length >= want) break;
    if (ownKeys.has(t.k) || keys.has(t.k)) continue;
    if (own.some((c, i) => km(c.ll, t.ll) < near[i])) continue;
    if (chosen.some((c) => km(c.ll, t.ll) < SELF_KM || (km(c.ll, t.ll) < 12 && c.k.slice(0, 5) === t.k.slice(0, 5)))) continue;
    chosen.push(t);
    keys.add(t.k);
  }
  if (!chosen.length) continue;
  out[id] = chosen.map((t) => ({ n: t.n, ll: [Math.round(t.ll[0] * 100) / 100, Math.round(t.ll[1] * 100) / 100], p: t.p }));
  total += chosen.length;
  totalStart += Math.min(n, chosen.length);
}

const json = JSON.stringify(out);
fs.writeFileSync(path.join(ROOT, 'v4/data/towns.json'), json);
console.log(`GeoNames: ${read} orter lästa, ${placed} placerade i ett land (${fallback} via landskoden)`);
console.log(`towns.json: ${Object.keys(out).length} länder, ${total} orter (${totalStart} i startlistorna), ${(json.length / 1024).toFixed(0)} kB`);
const short = ['752', '276', '566'].map((id) => `${id}: ${(out[id] || []).slice(0, 8).map((t) => t.n).join(', ')}`);
console.log(short.join('\n'));
