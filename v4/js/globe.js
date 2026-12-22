import { Globe3D, llToVec } from './globe3d.js';

// små vektorhjälpare för 3D-effekterna
const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// IMPERIUM v3 — pixelerad jordglob med städer, skarpa etiketter, levande handel
// och arméer som markörer med truppsammansättning + antal.
import { drawUnit, UNIT_ORDER, normType } from './units.js';
import { moln, molnSkugga, mane, satellit, iss, stad, berg, fordon, klotljus, ram, mitt } from './globfx.js';

const LAND_SHADES = ['#123f4c', '#15464f', '#0f3a49', '#174b52', '#113844', '#1a4f57'];
const OCEAN = '#07243a';
const SPACE = '#030711';
const BORDER = '#2b8fae';
const RIM = '#39d7ff';
const STAR_COLORS = ['#ffffff', '#9fd8ff', '#6fc3e8', '#ffe9c4'];

function hashId(id) {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

// V5.8: spelaren kan välja vilken färg som helst, från vitt till svart.
// Mättade färger mörkas som förut, men gråskalor behåller sin ljushet — annars
// blir ett vitt land grått. Mycket mörka riken får en ljus kantlinje så de syns.
function ownerFill(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const sat = mx ? (mx - mn) / mx : 0;
  return shade(hex, sat < 0.2 ? 0.85 : 0.45);
}
function ownerEdge(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum < 60 ? '#9fb4c4' : hex;
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Större bergskedjor som polylines (lon/lat) — ger terrängläget höjd och djup.
// snow = vita toppar, big = bredare massiv.
const MOUNTAIN_RANGES = [
  { pts: [[-72, -40], [-70, -33], [-68, -27], [-66, -20], [-70, -14], [-75, -9], [-78, -2], [-77, 4]], snow: true, big: true },  // Anderna
  { pts: [[-114, 49], [-111, 44], [-107, 39], [-105, 35]], snow: true, big: true },   // Klippiga bergen
  { pts: [[-152, 63], [-146, 62], [-141, 61]], snow: true },                          // Alaska Range
  { pts: [[-106, 28], [-103, 23], [-99, 19]] },                                       // Sierra Madre
  { pts: [[-79, 36], [-76, 39], [-73, 43]] },                                         // Appalacherna
  { pts: [[7, 60], [12, 64], [16, 67], [20, 69]], snow: true },                       // Skanderna
  { pts: [[6, 45.5], [8, 46], [10, 46.5], [13, 47]], snow: true, big: true },         // Alperna
  { pts: [[-1, 42.8], [1, 42.6]] },                                                   // Pyrenéerna
  { pts: [[22, 49], [25, 47.5], [26, 46]] },                                          // Karpaterna
  { pts: [[16, 44], [19, 43], [21, 42]] },                                            // Dinariderna
  { pts: [[41, 43.5], [44, 43], [47, 42.5]], snow: true },                            // Kaukasus
  { pts: [[59, 66], [59, 61], [58, 56], [59, 52]] },                                  // Ural
  { pts: [[30, 37.5], [34, 37.5], [38, 38.5]] },                                      // Taurus/Anatolien
  { pts: [[45, 37], [48, 34], [51, 31], [54, 29]] },                                  // Zagros
  { pts: [[65, 36], [68, 35.5], [71, 36]], snow: true },                              // Hindukush
  { pts: [[74, 35], [78, 33], [82, 29.5], [86, 28.5], [90, 28], [95, 29]], snow: true, big: true }, // Himalaya
  { pts: [[80, 32], [84, 33], [88, 32], [92, 32]], snow: true, big: true },           // Tibetanska platån
  { pts: [[72, 42], [76, 42], [80, 42.5], [84, 43]], snow: true },                    // Tien Shan
  { pts: [[86, 49], [90, 48.5], [94, 48]] },                                          // Altai
  { pts: [[128, 66], [132, 64], [136, 62]] },                                         // Verchojansk
  { pts: [[158, 54], [160, 56]] },                                                    // Kamtjatka
  { pts: [[137.5, 36], [138.5, 35.2]] },                                              // Japanska alperna
  { pts: [[-7, 31], [-4, 32.5], [0, 34], [5, 35.5]] },                                // Atlas
  { pts: [[37, 8], [39, 10], [38, 12]] },                                             // Etiopiska höglandet
  { pts: [[35, -3], [33, -8]] },                                                      // Östafrikanska riften
  { pts: [[28, -30], [29.5, -28.5]] },                                                // Drakensberg
  { pts: [[148, -37], [150, -33], [152, -28]] },                                      // Great Dividing Range
  { pts: [[138, -4], [142, -5], [145, -6]] },                                         // Nya Guineas högland
  { pts: [[168, -45], [170.5, -43.5]], snow: true },                                  // Sydalperna NZ
  { pts: [[-44, -20], [-42, -22]] },                                                  // Brasilianska höglandet
];

const SATELLITES = [
  { inc: 38, spdLon: 0.011, spdLat: 0.0016, phase: 0 },
  { inc: 62, spdLon: -0.008, spdLat: 0.0011, phase: 140 },
  { inc: 20, spdLon: 0.016, spdLat: 0.0021, phase: 260 },
];

export class Globe {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.buf = document.createElement('canvas');
    this.bctx = this.buf.getContext('2d');
    this.scene = document.createElement('canvas');
    this.sctx = this.scene.getContext('2d');
    this.scene2d = this.scene;      // pixelläget ritar klotvyn hit
    this.sctx2d = this.sctx;
    this.mode3d = false;            // 3D-läget ritar i stället en världstextur
    this.g3 = null;

    this.rot = [-15, -30];
    this.zoom = 1;
    this.minZoom = 0.85;
    this.maxZoom = 80;

    this.countries = [];
    this.byId = new Map();
    this.cities = [];         // platt lista {n, ll, p, c, country, tier}
    this.routes = [];         // {interp, mid, color, dur, phase, intl}
    this.claims = {};
    this.selectedId = null;
    this.autoRotate = false;
    this.onSelect = null;

    this.showCities = true;
    this.showTrade = true;

    this.sceneDirty = true;
    this.anim = null;
    this.pixelSize = 3;

    this.proj = d3.geoOrthographic().clipAngle(90);
    this.mpath = d3.geoPath(this.proj);
    this.grat = d3.geoGraticule10();
    this.stars = [];
    this._labels = [];        // {x, y, text, kind} i buffertkoordinater (byggs per scen)
    this._visCities = [];     // städer synliga i senaste scenen {x, y, city}

    this._pointers = new Map();
    this._pinchDist = 0;
    this._down = null;

    this._bindInput();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    requestAnimationFrame((t) => this._frame(t));
  }

  // ---------- publikt API ----------
  setCountries(list) {
    this.countries = list;
    this.byId = new Map(list.map((c) => [c.id, c]));
    this.sceneDirty = true;
  }

  getCountry(id) { return this.byId.get(id) || null; }

  setCities(byCountry) {
    this.cities = [];
    for (const [country, list] of Object.entries(byCountry)) {
      for (const c of list) {
        this.cities.push({
          ...c, country,
          tier: c.tier ?? (c.c ? 0 : (c.p >= 3e6 ? 0 : c.p >= 800e3 ? 1 : 2)),
        });
      }
    }
    this.cities.sort((a, b) => b.p - a.p);
    this.sceneDirty = true;
    this._pushCities3D();   // småstäderna genereras efter start — håll 3D i takt
  }

  // routes: {a, b, kind: 'road'|'rail'|'land'|'sea'|'air', color, dur, phase, intl}
  setRoutes(routes) {
    this.routes = routes.map((r) => ({
      ...r,
      interp: d3.geoInterpolate(r.a, r.b),
      mid: d3.geoInterpolate(r.a, r.b)(0.5),
    }));
    this.refreshRouteLines();
  }

  // bygger MultiLineString per ruttyp så hela nätet ritas med ett fåtal path-anrop
  refreshRouteLines() {
    const byKind = {};
    for (const r of this.routes) {
      (byKind[r.kind || 'road'] ||= []).push([r.a, r.b]);
    }
    this._routeLines = {};
    for (const [kind, coords] of Object.entries(byKind)) {
      this._routeLines[kind] = { type: 'MultiLineString', coordinates: coords };
    }
    this.sceneDirty = true;
    this._buildRoutes3D();
  }

  // vilket land ligger en lon/lat i? (används också för sjöruttklassning)
  countryAtLL(ll) {
    const [lon, lat] = ll;
    const e = 0.2;
    for (const c of this.countries) {
      const [[x0, y0], [x1, y1]] = c.bounds;
      if (lat < y0 - e || lat > y1 + e) continue;
      const lonIn = x0 <= x1
        ? (lon >= x0 - e && lon <= x1 + e)
        : (lon >= x0 - e || lon <= x1 + e);
      if (!lonIn) continue;
      if (d3.geoContains(c.feature, ll)) return c;
    }
    return null;
  }

  setClaims(claims) { this.claims = claims || {}; this._rebuildBorderMesh(); this.sceneDirty = true; }

  // cid → { poly: GeoJSON-polygon | null, discs: [{ll, deg}], color }
  // Ett land i den här listan är BARA delvis ditt: kartan färgar den ritade
  // ytan (eller cirklarna runt de städer du tog), inte hela landet.
  setPartials(map) {
    this.partials = map || {};
    this._meshSig = null;          // delvis ägda länder får inte smälta ihop i riket
    this._rebuildBorderMesh();
    this.sceneDirty = true;
  }

  // ---------- GRÄNSPENNAN ----------
  // Med pennan aktiv roterar inte klotet: draget ritar i stället en slinga på
  // ytan. Punkterna sparas som lon/lat, så gränsen sitter kvar på jorden när
  // man sedan vrider — den är ritad PÅ planeten, inte på skärmen.
  startPen(onDone, onUpdate) {
    this.pen = { path: [], drawing: false, onDone, onUpdate };
    this.canvas.style.cursor = 'crosshair';
  }

  stopPen() {
    this.pen = null;
    this.penPath = null;
    this.canvas.style.cursor = 'grab';
  }

  setPenPath(coords) { this.penPath = coords || null; }

  _penAdd(e) {
    const rect = this.canvas.getBoundingClientRect();
    const bx = (e.clientX - rect.left) / this.pixelSize;
    const by = (e.clientY - rect.top) / this.pixelSize;
    const ll = this.mode3d ? this.g3.unproject(bx, by) : this.proj.invert([bx, by]);
    if (!ll || !isFinite(ll[0]) || !isFinite(ll[1])) return;
    const last = this.pen.path[this.pen.path.length - 1];
    // gles punktsamling: en punkt per ~0,4° räcker och håller polygonen lätt
    if (last && d3.geoDistance(last, ll) < 0.007) return;
    this.pen.path.push(ll);
    this.penPath = this.pen.path;
    this.pen.onUpdate?.(this.pen.path);
  }

  // ritas i kompositpasset så slingan syns direkt under draget
  _drawPen(b) {
    const p = this.penPath;
    if (!p || p.length < 2) return;
    b.save();
    b.strokeStyle = 'rgba(255,176,46,0.95)';
    b.lineWidth = this.mode3d ? 2 : 1;
    b.setLineDash([4, 3]);
    this._strokeGeoLine(b, this.pen?.drawing ? p : [...p, p[0]]);
    b.restore();
  }

  // cid → namn som ska visas i stället för landets eget (erövrade provinser)
  setLabelOverride(map) {
    const sig = JSON.stringify(map || {});
    if (sig === this._lblSig) return;
    this._lblSig = sig;
    this.labelOverride = map || {};
    this.sceneDirty = true;
  }

  setTopology(topo) {
    this.topology = topo;
    this._meshSig = null;
    this._buildNeighbors();
    this._rebuildBorderMesh();
    this.sceneDirty = true;
  }

  // vilka länder delar landgräns? (topojson.neighbors, byggs en gång per karta)
  _buildNeighbors() {
    this.neighbors = {};
    if (!this.topology || typeof topojson === 'undefined') return;
    const geoms = this.topology.objects.countries.geometries;
    const ids = geoms.map((g) => String(g.id ?? g.properties?.name ?? ''));
    const nb = topojson.neighbors(geoms);
    ids.forEach((id, i) => {
      if (!id) return;
      this.neighbors[id] = new Set((nb[i] || []).map((j) => ids[j]).filter(Boolean));
    });
  }

  // gränsar landet till något av dessa länder?
  bordersAny(cid, others) {
    const set = this.neighbors?.[cid];
    if (!set) return false;
    for (const o of others) if (set.has(o)) return true;
    return false;
  }

  // Gränser mellan länder med SAMMA ägare suddas ut — riket blir ett enda område.
  // Basmeshen innehåller kuster + gränser mellan olika ägare; per ägare byggs en
  // yttre kontur som ritas i ägarens färg. Meshbygget är dyrt — signaturkontrollen
  // ser till att det bara sker när ägandet faktiskt ändrats, inte varje AI-tick.
  _rebuildBorderMesh() {
    if (!this.topology || typeof topojson === 'undefined') {
      this._borderMesh = null;
      this._ownerMeshes = [];
      return;
    }
    const sig = Object.entries(this.claims).map(([k, v]) => k + ':' + v.color).sort().join(',')
      + '|' + Object.keys(this.partials || {}).sort().join(',');
    if (sig === this._meshSig) return;
    this._meshSig = sig;
    this._borderMesh = null;
    this._ownerMeshes = [];
    const obj = this.topology.objects.countries;
    const owner = (g) => {
      // samma id-härledning som data.js — vissa länder (Kosovo m.fl.) saknar id och identifieras via namn
      const id = String(g.id ?? g.properties?.name ?? '');
      if (this.partials?.[id]) return 'part:' + id;   // delvis ägt = eget område
      return this.claims[id]?.color || 'free:' + id;
    };
    this._borderMesh = topojson.mesh(this.topology, obj, (a, b) => a === b || owner(a) !== owner(b));
    const colors = [...new Set(Object.values(this.claims).map((c) => c.color))];
    for (const col of colors) {
      const mine = (g) => owner(g) === col;
      const geoms = obj.geometries.filter(mine);
      this._ownerMeshes.push({
        color: col,
        mesh: topojson.mesh(this.topology, obj, (a, b) => (a === b ? mine(a) : mine(a) !== mine(b))),
        // rikets landmassa som EN yta — då finns ingen söm mellan provinserna
        fill: geoms.length ? topojson.merge(this.topology, geoms) : null,
        ids: geoms.map((g) => String(g.id ?? g.properties?.name ?? '')),
      });
    }
  }
  select(id) { this.selectedId = id; this.sceneDirty = true; }
  setArmy(army) { this.army = army; } // {ll:[lon,lat], comp:{INF,TANK,FLYG}, color} | null

  // marscherande AI-arméer: {fromLL, toLL, start, dur, color, name, units, a2}
  setMovingArmies(list) {
    this.movingArmies = (list || []).map((m) => ({ ...m, interp: d3.geoInterpolate(m.fromLL, m.toLL) }));
  }

  setGarrisons(list) { this.garrisons = list || []; }
  setGarrison(g) { this.garrisons = g ? [g] : []; } // bakåtkompatibelt
  setCountryArmies(list) { this.countryArmies = list || []; }
  setWarZones(list) { this.warZones = list || []; } // {ll} — krigsrök över anfallna länder
  setPlayerLaunch(ll) { this.playerLaunch = ll; } // spelarens ramp när rymdforskning finns
  setSatCoverage(c) { this.satCov = c; } // {center, ang (rad), tier 0-5} — satellitforskningen
  setSpaceNations(list) { this.spaceNations = list || []; } // AI-länder med rymdprogram

  // fyrverkerier över en punkt (valsegrar, rikesutrop)
  addFireworks(ll, durMs = 6000) {
    (this._fireworks ||= []).push({ ll, until: performance.now() + durMs, born: performance.now() });
  }

  // Årstider: snötäcket vandrar med kalendern (1 spelår = 120 dagar, dag 0 = midvinter)
  setDayFloat(f) {
    this.dayFloat = f;
    const YEAR = 120;
    const phase = ((f % YEAR) + YEAR) % YEAR / YEAR;
    const wN = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2); // 1 = midvinter i norr
    const snowN = 68 - 26 * wN;
    const snowS = -68 + 26 * (1 - wN);
    if (this._snowN == null || Math.abs(snowN - this._snowN) > 0.75) {
      this._snowN = snowN;
      this._snowS = snowS;
      this.sceneDirty = true;
    }
  }

  // V5.20: en spelares egna flagga (data-URL) ersätter landets flagga på banéren
  setCustomFlag(a2, url) {
    if (!a2) return;
    this._flags ||= {};
    this._custom ||= {};
    if ((this._custom[a2] || null) === (url || null)) return;
    this._custom[a2] = url || null;
    delete this._flags[a2];
    if (url) { const img = new Image(); img.src = url; this._flags[a2] = img; }
  }
  _flagImg(a2) {
    if (!a2) return null;
    this._flags ||= {};
    if (!this._flags[a2]) {
      const img = new Image();
      img.src = `https://flagcdn.com/w20/${a2.toLowerCase()}.png`;
      this._flags[a2] = img;
    }
    const img = this._flags[a2];
    return img.complete && img.naturalWidth ? img : null;
  }
  setShowCities(on) { this.showCities = on; this.sceneDirty = true; }
  setShowTrade(on) { this.showTrade = on; }
  setShowTerrain(on) { this.showTerrain = on; this.sceneDirty = true; }
  setTerrainColors(map) { this.terrainColors = map || {}; this.sceneDirty = true; } // cid → naturfärg
  setResourceMarkers(list) { this.resourceMarkers = list || []; } // {ll, icons} — tillgångar på kartan

  animateTo(lonlat, zoom, dur = 1600, cb = null) {
    const from = [this.rot[0], this.rot[1], this.zoom];
    let tl = -lonlat[0];
    const dl = ((tl - from[0] + 540) % 360) - 180;
    tl = from[0] + dl;
    const tp = Math.max(-89, Math.min(89, -lonlat[1]));
    this.anim = { from, to: [tl, tp, zoom], t0: null, dur, cb };
  }

  // ---------- geometri ----------
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = w;
    this.canvas.height = h;
    this.pixelSize = Math.max(2, Math.floor(Math.min(w, h) / 220));
    this.buf.width = Math.max(96, Math.ceil(w / this.pixelSize));
    this.buf.height = Math.max(96, Math.ceil(h / this.pixelSize));
    this.scene2d.width = this.buf.width;
    this.scene2d.height = this.buf.height;
    this.spath2d = d3.geoPath(this.proj, this.sctx2d);
    this.bpath = d3.geoPath(this.proj, this.bctx);
    this.spath = this.mode3d ? this.tpath : this.spath2d;
    if (this.mode3d && this.g3) this.g3.resize(w, h, this.buf.width, this.buf.height);
    this._makeStars();
    this._applyProjection();
  }

  _applyProjection() {
    const r = Math.min(this.buf.width, this.buf.height) / 2 - 4;
    this.proj
      .rotate([this.rot[0], this.rot[1], 0])
      .scale(Math.max(10, r * this.zoom))
      .translate([this.buf.width / 2, this.buf.height / 2]);
    if (this.mode3d && this.g3) {
      const c = this._viewCenter();
      this.g3.setCamera(c[0], c[1], Math.max(10, r * this.zoom));
      // världstexturen beror INTE på vridningen — bygg bara om den när
      // innehållet faktiskt ändras, annars kostar varje musdrag en omritning
      const bucket = [1.6, 1.8, 2.2, 2.6, 3.8, 5, 6.5].reduce((a, z) => a + (this.zoom >= z ? 1 : 0), 0);
      if (bucket !== this._zbucket) { this._zbucket = bucket; this.sceneDirty = true; }
      return;
    }
    this.sceneDirty = true;
  }

  _makeStars() {
    this.stars = [];
    const n = Math.round((this.buf.width * this.buf.height) / 900);
    for (let i = 0; i < n; i++) {
      this.stars.push({
        x: Math.floor(Math.random() * this.buf.width),
        y: Math.floor(Math.random() * this.buf.height),
        s: Math.random() < 0.12 ? 2 : 1,
        c: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      });
    }
  }

  _viewCenter() { return [-this.rot[0], -this.rot[1]]; }

  _front(ll, slack = 1.45) {
    if (this.mode3d) return this.g3.visible(ll, slack);
    return d3.geoDistance(ll, this._viewCenter()) < slack;
  }

  // Enda stället som vet vilket läge vi är i — allt markörritande går här.
  _project(ll) {
    if (this.mode3d) return this.g3.project(ll);
    return this.proj(ll);
  }

  // klotets radie i buffertpixlar — effekter som skalar mot klotet frågar den
  _sphereR() { return this.mode3d ? this.g3.screenRadius() : this.proj.scale(); }

  _zoomBy(f) {
    this.anim = null;
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom * f));
    this._applyProjection();
  }

  _rotateByPx(dx, dy) {
    this.anim = null;
    const k = 57 / this._sphereR();
    this.rot[0] += dx * k;
    this.rot[1] = Math.max(-89, Math.min(89, this.rot[1] - dy * k));
    this._applyProjection();
  }

  pickAt(screenX, screenY) {
    const bx = screenX / this.pixelSize;
    const by = screenY / this.pixelSize;
    if (this.mode3d) {
      const hit = this.g3.unproject(bx, by);
      return hit ? this.countryAtLL(hit) : null;
    }
    const ll = this.proj.invert([bx, by]);
    if (!ll || !isFinite(ll[0]) || !isFinite(ll[1])) return null;
    const rp = this._project(ll);
    if (!rp || Math.hypot(rp[0] - bx, rp[1] - by) > 1.5) return null;
    return this.countryAtLL(ll);
  }

  // ---------- input ----------
  _bindInput() {
    const cv = this.canvas;
    cv.addEventListener('pointerdown', (e) => {
      cv.setPointerCapture(e.pointerId);
      this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pen && this._pointers.size === 1) {
        this.pen.path = [];
        this.pen.drawing = true;
        this._penAdd(e);
        this._down = null;
        return;
      }
      if (this._pointers.size === 1) {
        this._down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
      } else if (this._pointers.size === 2) {
        const [a, b] = [...this._pointers.values()];
        this._pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        this._down = null;
      }
    });
    cv.addEventListener('pointermove', (e) => {
      const p = this._pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (this.pen?.drawing) { this._penAdd(e); return; }
      if (this._pointers.size === 1) {
        if (this._down) this._down.moved += Math.abs(dx) + Math.abs(dy);
        this._rotateByPx(dx / this.pixelSize, dy / this.pixelSize);
      } else if (this._pointers.size === 2) {
        const [a, b] = [...this._pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (this._pinchDist > 0) this._zoomBy(d / this._pinchDist);
        this._pinchDist = d;
      }
    });
    const up = (e) => {
      this._pointers.delete(e.pointerId);
      if (this._pointers.size < 2) this._pinchDist = 0;
      if (this.pen?.drawing) {
        this.pen.drawing = false;
        this.pen.onDone?.(this.pen.path.slice());
        return;
      }
      if (this._down && this._pointers.size === 0) {
        const dt = performance.now() - this._down.t;
        if (this._down.moved < 10 && dt < 600) {
          const rect = cv.getBoundingClientRect();
          const px = e.clientX - rect.left, py = e.clientY - rect.top;
          // egen armé har högsta klickprioritet (välj armé → genskjut)
          const ah = this._armyHit;
          const hit = (this._movingHits || []).find((h) => Math.hypot(h.x - px, h.y - py) < 16);
          if (ah && !hit && Math.hypot(ah.x - px, ah.y - py) < 18 && this.onSelectOwnArmy) {
            this.onSelectOwnArmy();
          } else if (hit && this.onSelectArmy) {
            this.onSelectArmy(hit.m);
          } else {
            const c = this.pickAt(px, py);
            this.select(c ? c.id : null);
            this.onSelect?.(c);
          }
        }
        this._down = null;
      }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      this._zoomBy(Math.exp(-e.deltaY * 0.0012));
    }, { passive: false });
  }

  // ---------- rendering ----------
  _frame(t) {
    // V5.9: rummets dolda värd behöver världen men ingen bild
    if (this.sleeping) { requestAnimationFrame((tt) => this._frame(tt)); return; }
    if (this.anim) {
      if (this.anim.t0 == null) this.anim.t0 = t;
      const a = this.anim;
      const k = easeInOut(Math.min(1, (t - a.t0) / a.dur));
      this.rot[0] = a.from[0] + (a.to[0] - a.from[0]) * k;
      this.rot[1] = a.from[1] + (a.to[1] - a.from[1]) * k;
      this.zoom = a.from[2] + (a.to[2] - a.from[2]) * k;
      this._applyProjection();
      if (k >= 1) { const cb = a.cb; this.anim = null; cb?.(); }
    } else if (this.autoRotate && this._pointers.size === 0) {
      this.rot[0] += 0.045;
      this._applyProjection();
    }

    if (this.sceneDirty) {
      this._renderScene();
      this.sceneDirty = false;
      if (this.mode3d) this.g3.setDayTexture(this.tex);
    }

    const b = this.bctx;
    b.clearRect(0, 0, this.buf.width, this.buf.height);
    if (this.mode3d) {
      // klotet ritas i WebGL bakom; här ovanpå ligger bara pixelkonsten
      this._computeSun();
      if (this._sun) this.g3.setSun(this._sun);
      this._updateSelTex();
      this.g3.setSelAlpha(this.selectedId ? 0.55 + 0.35 * Math.sin(t / 180) : 0);
      this.g3.setLayers({ cities: this.showCities && !this.bodyMode, aurora: this.dayFloat != null && !this.bodyMode });
      if (!this.bodyMode) this._fx3D(t);   // V5.33: månen och Mars har inga rutter, satelliter eller städer
      this.g3.render(t);
      this._computeOverlay(null, this.buf.width, this.buf.height);
      this._computeLabels();
    } else {
      b.drawImage(this.scene, 0, 0);
      const [kx, ky] = this.proj.translate();
      this._ljus = klotljus(this.buf.width, this.buf.height, kx, ky, this._sphereR(), this._ljus);
      b.drawImage(this._ljus.c, 0, 0);
      // hela världslagret ritas som pixlar bara i pixelläget — i 3D ligger
      // samma effekter i rummet i stället (se _fx3D)
      if (this.bodyMode) { this._drawBodyFx?.(b, t); } else {
      this._drawWarSmoke(b, t);
      this._drawClouds(b, t);
      this._drawNight(b);
      this._drawAurora(b, t);
      this._drawShootingStars(b, t);
      this._drawMoon(b, t);
      this._drawLightning(b, t);
      this._drawShipLights(b, t);
      this._drawRockets(b, t);
      this._drawFireworks(b, t);
      this._drawSatCoverage(b, t);
      if (this.showTrade && this.routes.length) this._drawTrade(b, t);
      if (this.showCities) this._drawCityLife(b, t);
      this._drawSatellites(b, t);
      }
    }

    this._drawPen(b);

    if (this.selectedId && !this.mode3d) {
      const c = this.byId.get(this.selectedId);
      if (c) {
        const pulse = 0.35 + 0.3 * Math.sin(t / 180);
        b.beginPath();
        this.bpath(c.feature);
        b.fillStyle = `rgba(255,176,46,${0.18 + 0.12 * Math.sin(t / 180)})`;
        b.fill();
        b.strokeStyle = `rgba(255,176,46,${0.6 + pulse * 0.4})`;
        b.lineWidth = 1.2;
        b.stroke();
      }
    }

    const x = this.ctx;
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, this.canvas.width, this.canvas.height);
    x.drawImage(this.buf, 0, 0, this.buf.width, this.buf.height, 0, 0, this.canvas.width, this.canvas.height);

    this._drawLabels(x);
    if (this.resourceMarkers?.length) this._drawResourceMarkers(x);
    this._armyHit = null;
    if (this.army) this._drawArmy(x, t);
    if (this.garrisons?.length) this._drawGarrisons(x, t);
    this._drawCountryArmies(x);
    this._drawMovingArmies(x, t);

    requestAnimationFrame((tt) => this._frame(tt));
  }

  // garnisoner: banér med landets flagga + enhet + antal vid huvudstaden
  _drawGarrisons(x, t) {
    const ps = this.pixelSize;
    for (const g of this.garrisons) {
      if (!this._front(g.ll, 1.5)) continue;
      const p = this._project(g.ll);
      if (!p) continue;
      const n = String(Object.values(g.comp).reduce((a, b) => a + b, 0));
      const w = 57 + n.length * 8, bx = Math.round(p[0] * ps - w / 2), by = Math.round(p[1] * ps + 8);
      ram(x, bx, by, w, 22, g.color);
      this._flagga(x, g.a2, bx + 4, by + 7);
      drawUnit(x, 'INF', g.color, bx + 20, by + 4, 1, 1);
      this._siffra(x, '\u{1F3E0}', bx + 38, by + 13); this._siffra(x, n, bx + 53, by + 12);
    }
  }

  _flagga(x, a2, fx, fy) {
    x.fillStyle = '#04080f'; x.fillRect(fx - 1, fy - 1, 14, 10);
    const flag = this._flagImg(a2);
    if (flag) { x.imageSmoothingEnabled = false; x.drawImage(flag, fx, fy, 12, 8); return true; }
    this._siffra(x, '?', fx + 2, fy + 5, '#8a97a5');
    return false;
  }

  _siffra(x, text, tx, ty, farg = '#fff') {
    x.font = '8px "Press Start 2P", monospace';
    x.textAlign = 'left';
    x.textBaseline = 'middle';
    x.fillStyle = '#04080f'; x.fillText(text, Math.round(tx) + 1, Math.round(ty) + 1);
    x.fillStyle = farg; x.fillText(text, Math.round(tx), Math.round(ty));
  }

  // Ritar en armés sammansättning: en liten figur + antal per truppslag,
  // så man ser om det är infanteri, pansar eller flyg — inte bara en siffra.
  _drawComp(x, comp, color, sx, sy) {
    let ox = Math.round(sx);
    for (const t of UNIT_ORDER) {
      const n = comp?.[t] || 0;
      if (n <= 0) continue;
      drawUnit(x, t, color, ox + 1, sy - 7, 1, 1);
      this._siffra(x, String(n), ox + 20, sy + 1);
      ox += 24 + String(n).length * 8;
    }
    return ox - sx;
  }

  _compWidth(comp) {
    return UNIT_ORDER.reduce((w, t) => w + ((comp?.[t] || 0) > 0 ? 24 + String(comp[t]).length * 8 : 0), 0);
  }

  // stående arméer i kända länder: flagga + vilka truppslag som står där
  _drawCountryArmies(x) {
    if (this.zoom < 1.2) return;
    const ps = this.pixelSize;
    for (const a of this.countryArmies || []) {
      if (!this._front(a.ll, 1.5)) continue;
      const p = this._project(a.ll);
      if (!p) continue;
      // utan spionage T4 syns ingen sammansättning — bara en figur och antal (eller ?)
      const comp = a.comp || { INF: a.n == null ? '?' : a.n };
      const w = 21 + (a.comp ? this._compWidth(comp) : 24 + String(comp.INF).length * 8);
      const bx = Math.round(p[0] * ps - w / 2), by = Math.round(p[1] * ps) - 25;
      ram(x, bx, by, w, 22, a.color);
      this._flagga(x, a.a2, bx + 4, by + 7);
      if (a.comp) this._drawComp(x, comp, a.color, bx + 19, by + 11);
      else { drawUnit(x, 'INF', a.color, bx + 20, by + 4, 1, 1); this._siffra(x, String(comp.INF), bx + 39, by + 12); }
    }
  }

  // marscherande arméer: banér med landets FLAGGA + armébild + antal
  _drawMovingArmies(x, t) {
    this._movingHits = [];
    const ps = this.pixelSize;
    for (const m of this.movingArmies || []) {
      const k = Math.max(0, Math.min(1, (performance.now() - m.start) / m.dur));
      const ll = m.interp(k);
      if (!this._front(ll, 1.5)) continue;
      const p = this._project(ll);
      if (!p) continue;
      const sx = p[0] * ps, sy = p[1] * ps;
      const mcomp = m.comp || (m.units || []).reduce((a, u) => (a[normType(u.type)] = (a[normType(u.type)] || 0) + 1, a), {});
      // med spionage T4 syns exakt sammansättning, annars bara antal (eller ?)
      const syns = !m.intel || m.intel.comp;
      const antal = syns ? '' : (m.intel.num ? String(m.units?.length ?? '') : '?');
      const w = 23 + (syns ? Math.max(28, this._compWidth(mcomp)) : 24 + antal.length * 8);
      const bx = Math.round(sx - w / 2), by = Math.round(sy - 12);
      ram(x, bx, by, w, 24, m.color, 2);
      this._flagga(x, m.a2, bx + 5, by + 8);
      if (syns) this._drawComp(x, mcomp, m.color, bx + 20, by + 12);
      else { drawUnit(x, 'INF', m.color, bx + 21, by + 5, 1, 1); this._siffra(x, antal, bx + 40, by + 13); }
      this._movingHits.push({ x: sx, y: sy, m });
    }
  }

  // Armémarkör: pulserande ring + banér som visar truppslag och antal
  _drawArmy(x, t) {
    const a = this.army;
    if (!this._front(a.ll, 1.5)) return;
    const p = this._project(a.ll);
    if (!p) return;
    const ps = this.pixelSize;
    const sx = p[0] * ps, sy = p[1] * ps;

    this._armyHit = { x: sx, y: sy };
    // markören: fyra hörn som andas runt en ruter
    const ax = Math.round(sx), ay = Math.round(sy), r = 9 + Math.round(1.5 + 1.5 * Math.sin(t / 260));
    for (const [fx, fy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const hx = ax + fx * r, hy = ay + fy * r;
      x.fillStyle = '#04080f'; x.fillRect(hx - (fx > 0 ? 6 : 1), hy - 1, 7, 4); x.fillRect(hx - 1, hy - (fy > 0 ? 6 : 1), 4, 7);
      x.fillStyle = '#ff4f4f'; x.fillRect(hx - (fx > 0 ? 4 : 0), hy, 6, 2); x.fillRect(hx, hy - (fy > 0 ? 4 : 0), 2, 6);
    }
    for (const [c, k] of [['#04080f', 6], [a.color, 4], ['#ffffff', 1]]) { x.fillStyle = c; for (let q = -k; q <= k; q++) x.fillRect(ax - (k - Math.abs(q)), ay + q, 2 * (k - Math.abs(q)) + 1, 1); }

    // banér ovanför
    const parts = Object.entries(a.comp).filter(([, n]) => n > 0);
    const w = parts.reduce((q, [, n]) => q + 42 + String(n).length * 8, 8);
    const bx = Math.round(sx - w / 2), by = Math.round(sy) - 62;
    x.fillStyle = '#04080f'; x.fillRect(ax - 2, by + 42, 5, 10);
    x.fillStyle = a.color; x.fillRect(ax - 1, by + 42, 3, 9);
    ram(x, bx, by, w, 42, a.color, 2);
    let ox = bx + 6;
    for (const [type, n] of parts) {
      drawUnit(x, type, a.color, ox + 2, by + 7, 2, 1);
      this._siffra(x, String(n), ox + 37, by + 22);
      ox += 42 + String(n).length * 8;
    }
    if (a.warn) {
      const blink = Math.floor(t / 350) % 2 === 0;
      x.font = '8px "Press Start 2P", monospace';
      x.textAlign = 'center';
      x.fillStyle = blink ? '#ff4f4f' : '#7a2020';
      x.fillText('\u{26A0} LOGISTIK!', sx, by - 8);
    }
  }

  // Flödande resurspartiklar längs handelsrutterna ("fram och tillbaka")
  // Vid utzoomad vy visas bara internationella rutter — inrikesrutterna dyker
  // upp när man zoomar in, annars dränks kartan i partiklar.
  _drawTrade(b, t) {
    const showDomestic = this.zoom >= 1.8;
    for (const r of this.routes) {
      if ((r.kind === 'road' || r.kind === 'rail') && !showDomestic) continue;
      if (!this._front(r.mid, 1.9) && !this._front(r.a, 1.6) && !this._front(r.b, 1.6)) continue;
      const frac = ((t + r.phase) % r.dur) / r.dur;
      const positions = r.intl
        ? [[frac, 1], [1 - frac, 0.55]]   // internationella rutter: trafik åt båda håll
        : [[frac, 1]];
      for (const [f, alpha] of positions) {
        const ll = r.interp(f);
        if (!this._front(ll)) continue;
        const p = this._project(ll);
        if (!p) continue;
        b.globalAlpha = alpha;
        b.fillStyle = r.kind === 'air' ? '#f2fbff' : r.color;
        const dir = r.intl && alpha < 1 ? -1 : 1;
        if (this.zoom >= (r.intl ? 2.6 : 5)) {   // nära: riktiga små fartyg, plan, tåg och lastbilar
          const ll1 = r.interp(Math.max(0, Math.min(1, f + 0.01 * dir))), p1 = this._project(ll1);
          b.globalAlpha = 1;
          mitt(b, fordon(r.kind, r.kind === 'air' ? '#e8f4ff' : r.color, !p1 || p1[0] >= p[0]), p[0], p[1]);
        } else b.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1);
        if (r.kind === 'air') {
          // contrail: avtagande kondensstrimma bakom planet
          for (let j = 1; j <= 4; j++) {
            const llc = r.interp(Math.max(0, Math.min(1, f - 0.016 * j * dir)));
            const pc = this._front(llc) ? this._project(llc) : null;
            if (!pc) break;
            b.globalAlpha = alpha * 0.5 * (1 - j / 5);
            b.fillStyle = '#dff4ff';
            b.fillRect(Math.round(pc[0]), Math.round(pc[1]), 1, 1);
          }
        } else {
          // liten svans
          const ll2 = r.interp(Math.max(0, Math.min(1, f - 0.025 * dir)));
          const p2 = this._front(ll2) ? this._project(ll2) : null;
          if (p2) { b.globalAlpha = alpha * 0.35; b.fillRect(Math.round(p2[0]), Math.round(p2[1]), 1, 1); }
        }
      }
    }
    b.globalAlpha = 1;
  }

  // Dag & natt: solen vandrar runt globen med speltiden — natthalvan mörknar
  _drawNight(b) {
    if (!this._computeSun()) return;
    const center = this._viewCenter();
    const cp = this._project(center);
    if (!cp) return;
    const toward = d3.geoInterpolate(center, this._sun)(0.12);
    const tp = this._project(toward);
    if (!tp) return;
    let dx = cp[0] - tp[0], dy = cp[1] - tp[1]; // bort från solen
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const R = this._sphereR();
    const lit = Math.cos(d3.geoDistance(center, this._sun)); // 1 = mitt på dagen
    const off = -lit * R;
    const g = b.createLinearGradient(
      cp[0] + dx * (off - R * 0.45), cp[1] + dy * (off - R * 0.45),
      cp[0] + dx * (off + R * 0.45), cp[1] + dy * (off + R * 0.45));
    for (let i = 0; i < 10; i++) {   // skymningen i tio tydliga band, inte en mjuk toning
      const f = `rgba(${3 - i * 0.4 | 0},${6 - i * 0.4 | 0},${26 - i * 2},${(0.66 * i / 9).toFixed(3)})`;
      g.addColorStop(i / 10, f); g.addColorStop((i + 1) / 10, f);
    }
    b.save();
    b.beginPath();
    b.arc(cp[0], cp[1], R + 2, 0, Math.PI * 2);
    b.clip();
    b.fillStyle = g;
    b.fillRect(0, 0, this.buf.width, this.buf.height);
    // sol-glint: varmt sken där solen träffar klotet
    if (this._front(this._sun, 1.4)) {
      const sp = this._project(this._sun);
      if (sp) {
        const g2 = b.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], R * 0.5);
        for (const [i, al] of [0.11, 0.08, 0.05, 0.025].entries()) { g2.addColorStop(i / 4, `rgba(255,238,190,${al})`); g2.addColorStop((i + 1) / 4, `rgba(255,238,190,${al})`); }
        b.fillStyle = g2;
        b.fillRect(0, 0, this.buf.width, this.buf.height);
      }
    }
    b.restore();
  }

  _isNight(ll) {
    return this._sun ? Math.cos(d3.geoDistance(ll, this._sun)) < -0.03 : false;
  }

  // Drivande pixelmoln som sakta vandrar västerut över klotet
  _drawClouds(b, t) {
    if (!this._clouds) {
      this._clouds = Array.from({ length: 26 }, (_, i) => {
        const h = hashId('cl' + i);
        return { lat: ((h % 120) - 60) * 0.9, lon0: (h >> 2) % 360, spd: 0.00025 + ((h >> 4) % 10) * 0.00004, form: h % 8, stor: (h >> 3) % 3 !== 0 };
      });
    }
    const stort = this._sphereR() > 90;
    for (const c of this._clouds) {
      const lon = ((c.lon0 - t * c.spd) % 360 + 540) % 360 - 180;
      const ll = [lon, c.lat];
      if (!this._front(ll, 1.35)) continue;
      const p = this._project(ll);
      if (!p) continue;
      const night = this._isNight(ll), stor = stort && c.stor;
      b.globalAlpha = night ? 0.12 : 0.28;
      mitt(b, molnSkugga(c.form, stor), p[0] + 2, p[1] + 4);
      b.globalAlpha = night ? 0.22 : 0.72;
      mitt(b, moln(c.form, stor), p[0], p[1]);
    }
    b.globalAlpha = 1;
  }

  // Norrsken & sydsken: vajande gröna band på natthalvans höga breddgrader
  _drawAurora(b, t) {
    if (this.dayFloat == null) return;
    for (const baseLat of [67, -65]) {
      for (let lon = -180; lon < 180; lon += 3) {
        const lat = baseLat + 3.5 * Math.sin(lon * 0.09 + t / 1100) + 1.5 * Math.sin(lon * 0.23 - t / 700);
        const ll = [lon, lat];
        if (!this._front(ll) || !this._isNight(ll)) continue;
        const p = this._project(ll);
        if (!p) continue;
        const a = 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(lon * 0.4 + t / 480));
        b.globalAlpha = a;
        b.fillStyle = (lon / 3 | 0) % 5 === 0 ? '#b48cff' : '#59ffa8';
        b.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 3);
        b.globalAlpha = a * 0.4;
        b.fillRect(Math.round(p[0]), Math.round(p[1]) - 2, 1, 2);
      }
    }
    b.globalAlpha = 1;
  }

  // Stjärnfall i rymden runt klotet, ungefär var 7:e sekund
  _drawShootingStars(b, t) {
    const cyc = 7200, life = 750;
    const idx = Math.floor(t / cyc);
    const k = (t % cyc) / life;
    if (k > 1) return;
    const h = hashId('ss' + idx);
    const W = this.buf.width, H = this.buf.height;
    const [cx, cy] = this.proj.translate();
    const R = this._sphereR();
    const x0 = h % W, y0 = (h >> 4) % Math.max(20, H >> 2);
    const dx = 1 + ((h >> 7) % 2), dy = 0.5 + ((h >> 9) % 2) * 0.4;
    for (let i = 0; i < 5; i++) {
      const px = x0 + (k * 34 - i * 2.2) * dx, py = y0 + (k * 34 - i * 2.2) * dy;
      if (Math.hypot(px - cx, py - cy) < R + 5) continue; // aldrig framför klotet
      b.globalAlpha = (1 - k) * (1 - i / 5);
      b.fillStyle = i === 0 ? '#ffffff' : '#bfe8ff';
      b.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
    b.globalAlpha = 1;
  }

  // Månen kretsar sakta runt klotet ute i rymden
  _drawMoon(b, t) {
    const [cx, cy] = this.proj.translate();
    const R = this._sphereR();
    const ang = t / 42000;
    const mx = cx + Math.cos(ang) * (R + 17), my = cy + Math.sin(ang) * (R + 17) * 0.98;
    if (mx < -6 || my < -6 || mx > this.buf.width + 6 || my > this.buf.height + 6) return;
    mitt(b, mane(), mx, my);
  }

  // Raketuppskjutningar: rymdnationernas ramper + spelarens (vid rymdforskning)
  _drawRockets(b, t) {
    const SITES = [
      [-80.6, 28.5],  // Cape Canaveral
      [63.3, 45.9],   // Bajkonur
      [100.3, 41.1],  // Jiuquan
      [80.2, 13.7],   // Sriharikota
      [131.0, 30.4],  // Tanegashima
      [-52.8, 5.2],   // Kourou
      [21.1, 67.9],   // Esrange
    ];
    const cyc = 26000, dur = 4200;
    const idx = Math.floor(t / cyc);
    const k = (t % cyc) / dur;
    if (k > 1) return;
    // rampvalet fryses per cykel så en pågående raket aldrig byter plats
    if (this._rk?.idx !== idx) {
      const sites = this.playerLaunch ? [...SITES, this.playerLaunch] : SITES;
      this._rk = { idx, site: sites[hashId('rk' + idx) % sites.length] };
    }
    const site = this._rk.site;
    if (!this._front(site, 1.15)) return;
    const p = this._project(site);
    if (!p) return;
    const [cx, cy] = this.proj.translate();
    let dx = p[0] - cx, dy = p[1] - cy; // radiellt utåt = "uppåt"
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const ease = k * k * (3 - 2 * k);
    const h = ease * 17;
    const rx = p[0] + dx * h, ry = p[1] + dy * h;
    // punkt på raketens axel: a = längs färden, o = åt sidan
    const pkt = (a, o, c) => { b.fillStyle = c; b.fillRect(Math.round(rx + dx * a - dy * o), Math.round(ry + dy * a + dx * o), 1, 1); };
    // rökpelaren växer och ljusnar mot raketen
    for (let i = 0; i < 9; i++) {
      const hh = h * i / 9, br = (i % 3 === 0 ? 2 : 1) + (k > 0.5 && i < 4 ? 1 : 0);
      b.globalAlpha = 0.7 * (1 - k) * (0.4 + i / 14);
      b.fillStyle = i % 2 ? '#aab4c4' : '#dfe6ee';
      b.fillRect(Math.round(p[0] + dx * hh - br / 2), Math.round(p[1] + dy * hh - br / 2), br, br);
    }
    // raketen: röd nos, vit kropp, fenor och en flamma som fladdrar
    b.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    const fl = Math.floor(t / 90) % 2;
    pkt(4, 0, '#ff5a4a'); pkt(3, 0, '#ffffff'); pkt(2, 0, '#8fd6ff'); pkt(1, 0, '#ffffff'); pkt(0, 0, '#c4d0dc');
    pkt(0, -1, '#e04a3a'); pkt(0, 1, '#b03030'); pkt(1, 1, '#aebccc');
    pkt(-1, 0, '#fff3c4'); pkt(-2, 0, '#ffb83d'); if (fl) pkt(-3, 0, '#ff7a2d'); else { pkt(-1, 1, '#ff9b3d'); pkt(-1, -1, '#ff9b3d'); }
    b.globalAlpha = 1;
  }

  // Fyrverkerier: expanderande färgringar över huvudstaden vid segrar och utrop
  _drawFireworks(b, t) {
    if (!this._fireworks?.length) return;
    this._fireworks = this._fireworks.filter((f) => t < f.until);
    for (const f of this._fireworks) {
      if (!this._front(f.ll, 1.2)) continue;
      const p = this._project(f.ll);
      if (!p) continue;
      // två samtidiga skurar med olika fas och offset
      for (let s = 0; s < 2; s++) {
        const cyc = 800;
        const local = (t - f.born + s * 400) % cyc;
        const burst = Math.floor((t - f.born + s * 400) / cyc);
        const k = local / cyc;
        const bh = hashId('fw' + burst + '_' + s);
        const ox = (bh % 11) - 5, oy = ((bh >> 3) % 7) - 6;
        const r = 1 + k * 10;
        const colors = ['#ffd23d', '#ff5a7a', '#59ffa8', '#6db4ff', '#ffffff'];
        b.globalAlpha = (1 - k) * 0.95;
        b.fillStyle = colors[bh % colors.length];
        const n = 12;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + (bh % 10) / 10;
          const fall = k * k * 3;   // gnistorna faller när de slocknar, med en svans inåt
          b.globalAlpha = (1 - k) * 0.95;
          b.fillRect(Math.round(p[0] + ox + Math.cos(a) * r), Math.round(p[1] + oy - 5 + Math.sin(a) * r + fall), 1, 1);
          b.globalAlpha = (1 - k) * 0.4;
          b.fillRect(Math.round(p[0] + ox + Math.cos(a) * r * 0.7), Math.round(p[1] + oy - 5 + Math.sin(a) * r * 0.7 + fall * 0.6), 1, 1);
        }
        if (k < 0.25) { // ljus kärna i explosionsögonblicket
          b.globalAlpha = 1 - k * 4;
          b.fillStyle = '#ffffff';
          b.fillRect(Math.round(p[0] + ox) - 1, Math.round(p[1] + oy - 5) - 1, 2, 2);
        }
      }
    }
    b.globalAlpha = 1;
  }

  // Åskväder: korta dubbelblixtar i tropikbandet
  _drawLightning(b, t) {
    const cyc = 3400;
    const idx = Math.floor(t / cyc);
    const local = t % cyc;
    if (local > 320) return;
    const on = local < 90 || (local > 150 && local < 260);
    if (!on) return;
    const h = hashId('li' + idx);
    const ll = [(h % 360) - 180, ((h >> 5) % 36) - 18];
    if (!this._front(ll, 1.1)) return;
    const p = this._project(ll);
    if (!p) return;
    const bx = Math.round(p[0]), by = Math.round(p[1]);
    // molnet lyser upp och blixten slår ned i sicksack
    b.globalAlpha = 0.85;
    mitt(b, moln(h % 8, true), bx, by - 6);
    b.globalAlpha = 0.35; b.fillStyle = '#9db8ff'; b.fillRect(bx - 3, by - 2, 7, 9);
    b.globalAlpha = 1;
    [[1, -2], [0, -1], [0, 0], [-1, 1], [1, 1], [0, 1], [1, 2], [0, 3], [0, 4], [-1, 5]].forEach(([i, j], n) => { b.fillStyle = n % 3 ? '#ffffff' : '#fff3a8'; b.fillRect(bx + i, by + j, 1, 1); });
    b.globalAlpha = 1;
  }

  // Fartygsljus: varma punkter som glider längs sjörutterna på natthalvan
  _drawShipLights(b, t) {
    if (this.dayFloat == null || !this.routes?.length) return;
    for (const r of this.routes) {
      if (r.kind !== 'sea') continue;
      const frac = ((t / 70000) + (r.phase % 1000) / 1000) % 1;
      const ll = r.interp(frac);
      if (!this._front(ll) || !this._isNight(ll)) continue;
      const p = this._project(ll);
      if (!p) continue;
      b.globalAlpha = 0.85;
      b.fillStyle = '#ffd9a0';
      b.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1);
      const ll2 = r.interp(Math.max(0, frac - 0.02));
      const p2 = this._front(ll2) ? this._project(ll2) : null;
      if (p2) { b.globalAlpha = 0.3; b.fillRect(Math.round(p2[0]), Math.round(p2[1]), 1, 1); }
    }
    b.globalAlpha = 1;
  }

  // Satellittäckningens gräns: diskret streckad cirkel runt hemlandet
  _drawSatCoverage(b, t) {
    const c = this.satCov;
    if (!c || !c.tier || c.ang === Infinity || !c.center) return;
    // LineString, inte Polygon — annars stänger d3:s clipping ringen med
    // falska bågar längs globkanten när cirkeln korsar horisonten
    const ring0 = d3.geoCircle().center(c.center).radius(c.ang * 180 / Math.PI)().coordinates[0];
    const ring = { type: 'LineString', coordinates: ring0 };
    b.save();
    b.setLineDash([3, 4]);
    b.lineDashOffset = -(t / 200) % 7;
    b.strokeStyle = 'rgba(57,215,255,0.5)';
    b.lineWidth = 1;
    if (this.mode3d) {
      this._strokeGeoLine(b, ring0);
    } else {
      b.beginPath();
      this.bpath(ring);
      b.stroke();
    }
    b.restore();

    // dina egna satelliter patrullerar längs täckningsgränsen
    const path = ring0 || [];
    if (path.length > 3) {
      const n = Math.min(8, 2 + c.tier * 2);
      for (let i = 0; i < n; i++) {
        const k = ((t / 26000) + i / n) % 1;
        const pt = path[Math.floor(k * path.length) % path.length];
        if (!pt || !this._front(pt, 1.2)) continue;
        const p = this._project(pt);
        if (!p) continue;
        mitt(b, satellit('#37c8e8', Math.floor(t / 300 + i) % 4 === 0), p[0], p[1]);
      }
    }
  }

  // Krigsrök: stigande rökpuffar + eldflimmer över länder som invaderas
  _drawWarSmoke(b, t) {
    for (const z of this.warZones || []) {
      if (!this._front(z.ll, 1.2)) continue;
      const p = this._project(z.ll);
      if (!p) continue;
      const bx = Math.round(p[0]), by = Math.round(p[1]);
      for (let i = 0; i < 5; i++) {   // röken: runda puffar som växer, ljusnar och driver bort
        const ph = ((t / 1900) + i / 5) % 1, rr = 1 + Math.round(ph * 2.4);
        const qx = bx + Math.round(ph * ph * 6) + (i % 2), qy = by - 2 - Math.round(ph * 13);
        b.globalAlpha = 0.8 * (1 - ph);
        b.fillStyle = ph < 0.3 ? '#4a4858' : '#7c8290';
        b.fillRect(qx - rr, qy - rr + 1, rr * 2 + 1, rr * 2 - 1); b.fillRect(qx - rr + 1, qy - rr, rr * 2 - 1, rr * 2 + 1);
        b.fillStyle = '#b4bcc8'; b.fillRect(qx - rr + 1, qy - rr, rr, 1);
      }
      // elden: tre bildrutor
      const el = [['..g..', '.gog.', 'rgyor'], ['.g...', '.oyg.', 'rgygr'], ['...g.', '.gyo.', 'royor']][Math.floor(t / 130) % 3];
      const ef = { g: '#ff9b3d', o: '#ff6a2d', y: '#fff0a0', r: '#c23a28' };
      b.globalAlpha = 1;
      el.forEach((rad, y) => [...rad].forEach((c, x) => { if (ef[c]) { b.fillStyle = ef[c]; b.fillRect(bx - 2 + x, by - 2 + y, 1, 1); } }));
    }
    b.globalAlpha = 1;
  }

  // Blinkande stadsljus + NATTLJUS på mörka sidan + radar-ping
  _drawCityLife(b, t) {
    const slot = Math.floor(t / 300);
    for (let i = 0; i < this._visCities.length; i++) {
      const v = this._visCities[i];
      if (this._isNight(v.city.ll)) {
        // nattens stadsljus: ett svagt sken och fönster som lyser
        const d = stad(v.city.tier, !!v.city.c, this.zoom >= 2.6, true);
        if (v.city.tier === 0 || v.city.c) { b.fillStyle = 'rgba(255,190,90,0.16)'; b.fillRect(v.x - 2, v.y - 1, 5, 3); b.fillRect(v.x - 1, v.y - 2, 3, 5); }
        this._stadPa(b, d, v);
        continue;
      }
      if ((hashId(i + '' + slot) % 19) === 0) {
        b.fillStyle = v.city.c ? '#fff3c4' : '#e8fbff';
        b.fillRect(v.x, v.y, 1, 1);
      }
    }
    // ping-ripple: en slumpad synlig storstad var 3,6:e sekund
    if (this._visCities.length) {
      const cyc = 3600;
      const idx = hashId('ping' + Math.floor(t / cyc)) % this._visCities.length;
      const v = this._visCities[idx];
      const k = (t % cyc) / cyc;
      if (k < 0.4 && v.city.tier === 0) {
        const rr = 2 + Math.round(k * 16), n = rr * 6;
        b.fillStyle = `rgba(55,224,255,${0.6 * (1 - k / 0.4)})`;
        let sist = '';
        for (let q = 0; q < n; q++) {
          const qx = v.x + Math.round(Math.cos(q / n * 6.2832) * rr), qy = v.y + Math.round(Math.sin(q / n * 6.2832) * rr);
          if (qx + ',' + qy !== sist) { sist = qx + ',' + qy; b.fillRect(qx, qy, 1, 1); }
        }
      }
    }
  }

  // stadens duk står med foten på platsen
  _stadPa(b, d, v) { b.drawImage(d, v.x - (d.width >> 1), v.y - (d.height > 3 ? d.height - 2 : d.height >> 1)); }

  _drawSatellites(b, t) {
    for (const s of SATELLITES) {
      const lon = ((t * s.spdLon + s.phase) % 360 + 540) % 360 - 180;
      const lat = s.inc * Math.sin(t * s.spdLat + s.phase);
      const ll = [lon, lat];
      if (!this._front(ll, 1.35)) continue;
      const p = this._project(ll);
      if (!p) continue;
      mitt(b, satellit('#3d7fe0', Math.floor(t / 500) % 3 === 0), p[0], p[1] - 3); // strax "ovanför" ytan
    }
    // extra spaningssatelliter per forskningsnivå
    const tier = this.satCov?.tier || 0;
    for (let i = 0; i < tier * 2 && tier < 5; i++) {
      const inc = 24 + ((i * 37) % 50);
      const dir = i % 2 ? 1 : -1;
      const lon = ((t * (0.006 + (i % 5) * 0.002) * dir + i * 47) % 360 + 540) % 360 - 180;
      const lat = inc * Math.sin(t * 0.0013 + i * 1.7);
      const ll = [lon, lat];
      if (!this._front(ll, 1.35)) continue;
      const p = this._project(ll);
      if (!p) continue;
      mitt(b, satellit('#37c8e8', Math.floor(t / 400 + i) % 3 === 0), p[0], p[1] - 3);
    }
    // T5: globalt satellitnätverk — en kedja i bana runt hela jorden
    if (tier >= 5) {
      const N = 12, inc = 53 * Math.PI / 180, node = t * 0.0045;
      const pts = [];
      for (let k = 0; k < N; k++) {
        const u = t * 0.0011 + (k / N) * Math.PI * 2;
        const lat = Math.asin(Math.sin(inc) * Math.sin(u)) * 180 / Math.PI;
        const lon = ((node + Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * 180 / Math.PI) % 360 + 540) % 360 - 180;
        const ll = [lon, lat];
        pts.push(this._front(ll, 1.3) ? this._project(ll) : null);
      }
      b.strokeStyle = 'rgba(57,215,255,0.22)';
      b.lineWidth = 0.5;
      for (let k = 0; k < N; k++) {
        const a = pts[k], c = pts[(k + 1) % N];
        if (a && c && Math.hypot(a[0] - c[0], a[1] - c[1]) < this.buf.width / 2) {
          b.beginPath(); b.moveTo(a[0], a[1] - 2); b.lineTo(c[0], c[1] - 2); b.stroke();
        }
        if (a) {
          mitt(b, satellit('#37c8e8', Math.floor(t / 300 + k) % 4 === 0), a[0], a[1] - 2);
        }
      }
    }
    // rymdnationernas egna satelliter — en per land, i landets färg
    for (let i = 0; i < (this.spaceNations?.length || 0); i++) {
      const sn = this.spaceNations[i];
      const inc = Math.abs(sn.ll?.[1] || 30) + 8;
      const lon = ((t * (0.007 + (i % 4) * 0.002) + i * 83) % 360 + 540) % 360 - 180;
      const lat = inc * Math.sin(t * 0.0009 + i);
      const ll = [lon, Math.max(-80, Math.min(80, lat))];
      if (!this._front(ll, 1.35)) continue;
      const p = this._project(ll);
      if (!p) continue;
      mitt(b, satellit(/^#[0-9a-f]{6}$/i.test(sn.color) ? sn.color : '#c8d4e0', Math.floor(t / 350 + i) % 4 === 0), p[0], p[1] - 4);
    }
    // ISS: snabb flyover med cyan släpljus
    const issAt = (tt) => [((tt * 0.011) % 360 + 540) % 360 - 180, 51.6 * Math.sin(tt * 0.00045)];
    for (let i = 5; i >= 0; i--) {
      const ll = issAt(t - i * 300);
      if (!this._front(ll, 1.35)) continue;
      const p = this._project(ll);
      if (!p) continue;
      if (i === 0) {
        b.globalAlpha = 1;
        mitt(b, iss(), p[0], p[1] - 2);
      } else {
        b.globalAlpha = 0.55 * (1 - i / 6);
        b.fillStyle = '#7fe8ff';
        b.fillRect(Math.round(p[0]), Math.round(p[1]) - 2, 1, 1);
      }
    }
    b.globalAlpha = 1;
  }

  // Skarpa etiketter i skärmupplösning ovanpå den pixelerade globen
  _drawLabels(x) {
    if (!this._labels.length) return;
    const ps = this.pixelSize;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (const L of this._labels) {
      const sx = L.x * ps, sy = L.y * ps;
      if (L.kind === 'country') {
        x.font = '10px "Press Start 2P", monospace';
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(2,10,16,0.9)';
        x.strokeText(L.text, sx, sy);
        x.fillStyle = L.claimed ? '#ffe9c4' : '#d8f4ff';
        x.fillText(L.text, sx, sy);
      } else {
        x.font = '8px "Press Start 2P", monospace';
        x.lineWidth = 3;
        x.strokeStyle = 'rgba(2,10,16,0.9)';
        const dy = L.dy ?? -6;   // u10: under pricken när platsen ovanför är tagen
        x.strokeText(L.text, sx, sy + dy);
        x.fillStyle = L.capital ? '#ffd24f' : '#bfeaff';
        x.fillText(L.text, sx, sy + dy);
      }
    }
  }

  // liten repeterbar brusplatta för landstruktur i terrängläget
  _makeTerrainPattern(ctx) {
    // små tuvor och fåror i ett glest, oregelbundet mönster (32×32) i stället för brus
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const g = c.getContext('2d');
    for (let i = 0; i < 26; i++) {
      const h = hashId('tuva' + i), x = (i % 5) * 6 + (h % 5), y = Math.floor(i / 5) * 6 + ((h >> 4) % 4);
      if (h % 3) { g.fillStyle = 'rgba(255,250,226,0.13)'; g.fillRect(x, y, 2, 1); g.fillStyle = 'rgba(16,14,34,0.20)'; g.fillRect(x, y + 1, 3, 1); }
      else { g.fillStyle = 'rgba(16,14,34,0.16)'; g.fillRect(x, y, 1, 2); g.fillRect(x + 1, y + 1, 1, 1); }
    }
    return ctx.createPattern(c, 'repeat');
  }

  // Bergskedjor med hillshade: mörk skugga i sydost, ljus kant i nordväst, snötoppar
  _drawRelief(s) {
    if (!this._reliefPts) {
      this._reliefPts = [];
      for (const r of MOUNTAIN_RANGES) {
        for (let i = 0; i < r.pts.length - 1; i++) {
          const [a, b] = [r.pts[i], r.pts[i + 1]];
          const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const n = Math.max(2, Math.ceil(segLen / 1.1));
          for (let j = 0; j < n; j++) {
            const k = j / n;
            const h = hashId('mt' + r.pts[0][0] + '_' + i + '_' + j);
            this._reliefPts.push({
              ll: [
                a[0] + (b[0] - a[0]) * k + ((h % 9) - 4) * 0.11,
                a[1] + (b[1] - a[1]) * k + (((h >> 4) % 9) - 4) * 0.11,
              ],
              big: r.big && h % 3 === 0,
              snow: r.snow && h % 2 === 0,
            });
          }
        }
      }
    }
    for (const [i, pt] of this._reliefPts.entries()) {
      if (this.zoom < 1.6 && i % 2) continue;   // utzoomat: glesare, annars blir kedjan en klump
      if (!this._front(pt.ll)) continue;
      const p = this._project(pt.ll);
      if (!p) continue;
      const px = Math.round(p[0]), py = Math.round(p[1]);
      mitt(s, berg(pt.big && this.zoom >= 1.6, pt.snow), px, py);
    }
    s.globalAlpha = 1;
  }

  // Tillgångsikoner på respektive land (TILLGÅNGAR-toggeln) — skarpa i skärmupplösning
  _drawResourceMarkers(x) {
    const ps = this.pixelSize;
    const iconPx = this.zoom >= 2 ? 13 : 10;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `${iconPx}px "Press Start 2P", "Segoe UI Emoji", sans-serif`;
    for (const m of this.resourceMarkers) {
      if (!this._front(m.ll, 1.02)) continue;
      const p = this._project(m.ll);
      if (!p) continue;
      const sx = p[0] * ps, sy = p[1] * ps + 14;
      if (sx < -30 || sy < -30 || sx > this.canvas.width + 30 || sy > this.canvas.height + 30) continue;
      x.lineWidth = 3;
      x.strokeStyle = 'rgba(2,10,16,0.8)';
      x.strokeText(m.icons, sx, sy);
      x.fillStyle = '#ffffff';
      x.fillText(m.icons, sx, sy);
    }
  }


  // ---------- 3D-läget ----------
  // Klotet renderas i WebGL med världskartan som ekvirektangulär textur.
  // Misslyckas WebGL stannar vi kvar i pixelläget och säger ifrån.
  setMode3D(on) {
    on = !!on;
    if (on === this.mode3d) return on;
    if (on && !this._init3D()) return false;
    this.mode3d = on;
    if (this.canvas3d) this.canvas3d.style.display = on ? 'block' : 'none';
    this.canvas.style.imageRendering = 'pixelated';
    if (on) { this.scene = this.tex; this.sctx = this.texCtx; }
    else { this.scene = this.scene2d; this.sctx = this.sctx2d; }
    this._selTexId = undefined;
    this._zbucket = undefined;
    this.resize();
    this.sceneDirty = true;
    return on;
  }

  _init3D() {
    if (this.g3) return this.g3.ok;
    const cv = document.createElement('canvas');
    cv.id = 'globe3d';
    this.canvas.parentNode.insertBefore(cv, this.canvas);
    const g3 = new Globe3D(cv);
    if (!g3.ok) { cv.remove(); return false; }
    this.canvas3d = cv;
    this.g3 = g3;
    // världstexturen: samma ritkod som pixelläget, fast utrullad platt
    const TW = g3.texSize, TH = g3.texSize / 2;
    this.tex = document.createElement('canvas');
    this.tex.width = TW; this.tex.height = TH;
    this.texCtx = this.tex.getContext('2d');
    this.texProj = d3.geoEquirectangular().scale(TW / (2 * Math.PI)).translate([TW / 2, TH / 2]);
    this.tpath = d3.geoPath(this.texProj, this.texCtx);
    // markeringen ligger i en egen mask så den kan pulsera utan omritning
    const SW = 1024, SH = 512;
    this.selCanvas = document.createElement('canvas');
    this.selCanvas.width = SW; this.selCanvas.height = SH;
    this.selCtx = this.selCanvas.getContext('2d');
    this.selPath = d3.geoPath(
      d3.geoEquirectangular().scale(SW / (2 * Math.PI)).translate([SW / 2, SH / 2]), this.selCtx);
    const hf = this._makeHeightField();
    this._hfData = hf.getContext('2d').getImageData(0, 0, hf.width, hf.height);
    g3.setHeightField(hf);
    this._buildRoutes3D();
    this._pushCities3D();
    return true;
  }

  // Bergskedjorna som höjdfält — samma data som terrängrelieffen i 2D, så
  // Anderna och Himalaya reser sig verkligen ur klotet i 3D.
  _makeHeightField() {
    const W = 2048, H = 1024;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, W, H);
    // Varje kedja ritas som EN linje i några koncentriskt smalnande drag.
    // (Staplade cirklar längs linjen mättade fältet till 1.0 över hela
    // Alp-Karpaterna-Kaukasus-klustret, och då lade shadern snö över halva
    // Europa.) Med ett fast antal drag per kedja är toppvärdet förutsägbart,
    // och där kedjor verkligen korsas — Tibet — blir det högre. Precis rätt.
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = '#ffffff';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const PASSES = 6;
    for (const r of MOUNTAIN_RANGES) {
      const rad = r.big ? 30 : 19;
      const line = () => {
        g.beginPath();
        r.pts.forEach(([lon, lat], i) => {
          const x = ((lon + 180) / 360) * W, y = ((90 - lat) / 180) * H;
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        });
        g.stroke();
      };
      g.globalAlpha = (r.big ? 0.115 : 0.09);
      for (let p = 0; p < PASSES; p++) {
        g.lineWidth = Math.max(2, rad * (1 - p / PASSES));
        line();
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  // terränghöjden i en punkt (0–1) ur samma fält som klotgeometrin använder
  _sampleHeight(lon, lat) {
    const d = this._hfData;
    if (!d) return 0;
    const x = Math.min(d.width - 1, Math.max(0, Math.round(((lon + 180) / 360) * (d.width - 1))));
    const y = Math.min(d.height - 1, Math.max(0, Math.round(((90 - lat) / 180) * (d.height - 1))));
    return d.data[(y * d.width + x) * 4] / 255;
  }

  // Städerna blir riktiga ljuspunkter i 3D i stället för pixelprickar
  _pushCities3D() {
    if (!this.g3?.ok) return;
    this.g3.setCities(this.cities.map((c) => ({
      ll: c.ll, tier: c.tier || 0, cap: !!c.c, h: this._sampleHeight(c.ll[0], c.ll[1]),
    })));
  }

  // solens läge — i pixelläget ritar _drawNight skuggan, i 3D gör shadern det,
  // men BÅDA behöver _sun för att veta var det är natt (stadsljus, fartyg)
  _computeSun() {
    if (this.dayFloat == null) return false;
    const SUN_LAP_DAYS = 10;
    this._sun = [-((this.dayFloat / SUN_LAP_DAYS) % 1) * 360 + 180, 0];
    return true;
  }

  _updateSelTex() {
    if (this._selTexId === this.selectedId) return;
    this._selTexId = this.selectedId;
    const c = this.selectedId ? this.byId.get(this.selectedId) : null;
    this.selCtx.clearRect(0, 0, this.selCanvas.width, this.selCanvas.height);
    if (c) {
      this.selCtx.beginPath();
      this.selPath(c.feature);
      this.selCtx.fillStyle = '#fff';
      this.selCtx.fill();
    }
    this.g3.setSelTexture(this.selCanvas);
  }

  // ---------- 3D-effekterna ----------
  // I pixelläget ritas handel, satelliter, raketer, månen och allt annat
  // rörligt som 1×1-pixlar i bufferten. I 3D ligger de i stället på riktigt i
  // rummet: glödande punkter och linjer som klotet döljer när de hamnar bakom
  // det, och som följer med när man vrider. Samma banor och samma tider — bara
  // uträknade i tre dimensioner i stället för två.
  _rgb(hex) {
    const c = (this._rgbCache ||= {});
    if (c[hex]) return c[hex];
    const h = String(hex || '#ffffff').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16) || 0xffffff;
    return (c[hex] = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
  }

  _v(ll, alt = 0.0025) {
    const v = llToVec(ll[0], ll[1]);
    const r = 1 + alt;
    return [v[0] * r, v[1] * r, v[2] * r];
  }

  // Rutterna som riktiga bågar i rummet. Byggs om bara när rutterna ändras —
  // internationella först, inrikes (väg/järnväg) sist så de kan gate:as på zoom.
  _buildRoutes3D() {
    if (!this.g3?.ok) { this._fxRoutes = null; return; }
    const STYLE = {
      road: { col: '#c9b389', a: 0.14, alt: 0.003 },
      rail: { col: '#c9d2dc', a: 0.22, alt: 0.003 },
      land: { col: '#c9b389', a: 0.10, alt: 0.003, dash: 2 },
      sea: { col: '#5ab4e6', a: 0.16, alt: 0.004, dash: 2 },
      air: { col: '#e8f6ff', a: 0.07, alt: 0.022, dash: 2 },
    };
    const intl = [], dom = [];
    for (const r of this.routes || []) {
      const st = STYLE[r.kind] || STYLE.road;
      const col = this._rgb(st.col);
      const steps = Math.max(2, Math.min(40, Math.ceil(d3.geoDistance(r.a, r.b) / 0.05)));
      const into = (r.kind === 'road' || r.kind === 'rail') ? dom : intl;
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        // flygrutterna böjer sig uppåt på mitten — en riktig båge, inte en linje
        const lift = r.kind === 'air' ? st.alt * (0.35 + Math.sin(f * Math.PI) * 0.65) : st.alt;
        const p = this._v(r.interp(f), lift);
        if (prev && (!st.dash || i % st.dash)) {
          into.push(prev[0], prev[1], prev[2], col[0], col[1], col[2], st.a,
            p[0], p[1], p[2], col[0], col[1], col[2], st.a);
        }
        prev = p;
      }
    }
    const arr = new Float32Array(intl.length + dom.length);
    arr.set(intl, 0);
    arr.set(dom, intl.length);
    this._fxRoutes = arr;
    this._fxRoutesIntl = intl.length / 7;      // linjeändar före inrikesdelen
    this.g3.setFxStatic(arr);
  }

  // Bygger alla rörliga effekter för en bildruta.
  _fx3D(t) {
    const P = [], L = [];
    const zk = Math.max(0.75, this._sphereR() / 250);   // allt växer när man zoomar in
    const pt = (v, size, col, a, kind = 0) => {
      P.push(v[0], v[1], v[2], size * zk, col[0], col[1], col[2], a, kind);
    };
    const ln = (va, vb, col, a) => {
      L.push(va[0], va[1], va[2], col[0], col[1], col[2], a,
        vb[0], vb[1], vb[2], col[0], col[1], col[2], a);
    };
    const WHITE = [1, 1, 1], CYAN = [0.22, 0.84, 1];

    // HANDEL: partiklar som glider längs rutterna
    const showDomestic = this.zoom >= 1.8;
    for (const r of this.routes || []) {
      if ((r.kind === 'road' || r.kind === 'rail') && !showDomestic) continue;
      const frac = ((t + r.phase) % r.dur) / r.dur;
      const alt = r.kind === 'air' ? 0.022 : 0.004;
      const col = r.kind === 'air' ? this._rgb('#f2fbff') : this._rgb(r.color);
      const positions = r.intl ? [[frac, 1], [1 - frac, 0.55]] : [[frac, 1]];
      for (const [f, alpha] of positions) {
        const lift = r.kind === 'air' ? alt * (0.35 + Math.sin(f * Math.PI) * 0.65) : alt;
        pt(this._v(r.interp(f), lift), r.kind === 'air' ? 3.4 : 3.0, col, alpha * 0.9);
        if (r.kind === 'air') {
          const dir = r.intl && alpha < 1 ? -1 : 1;
          for (let j = 1; j <= 4; j++) {   // kondensstrimma bakom planet
            const fc = Math.max(0, Math.min(1, f - 0.016 * j * dir));
            pt(this._v(r.interp(fc), alt * (0.35 + Math.sin(fc * Math.PI) * 0.65)),
              2.6, this._rgb('#dff4ff'), alpha * 0.45 * (1 - j / 5), 1);
          }
        }
      }
    }

    // FARTYGSLJUS på nattsidans sjörutter
    if (this.dayFloat != null) {
      for (const r of this.routes || []) {
        if (r.kind !== 'sea') continue;
        const frac = ((t / 70000) + (r.phase % 1000) / 1000) % 1;
        const ll = r.interp(frac);
        if (!this._isNight(ll)) continue;
        pt(this._v(ll, 0.004), 2.8, this._rgb('#ffd9a0'), 0.85);
        pt(this._v(r.interp(Math.max(0, frac - 0.02)), 0.004), 2.2, this._rgb('#ffd9a0'), 0.3);
      }
    }

    // SATELLITER: fasta banor, forskningens spaningssatelliter, rymdnationerna
    const SAT_ALT = 0.055;
    for (const s of SATELLITES) {
      const lon = ((t * s.spdLon + s.phase) % 360 + 540) % 360 - 180;
      const lat = s.inc * Math.sin(t * s.spdLat + s.phase);
      pt(this._v([lon, lat], SAT_ALT), 3.0, Math.floor(t / 500) % 3 !== 0 ? WHITE : CYAN, 0.95);
    }
    const tier = this.satCov?.tier || 0;
    for (let i = 0; i < tier * 2 && tier < 5; i++) {
      const inc = 24 + ((i * 37) % 50);
      const dir = i % 2 ? 1 : -1;
      const lon = ((t * (0.006 + (i % 5) * 0.002) * dir + i * 47) % 360 + 540) % 360 - 180;
      const lat = inc * Math.sin(t * 0.0013 + i * 1.7);
      pt(this._v([lon, lat], SAT_ALT), 3.0,
        Math.floor(t / 400 + i) % 3 ? this._rgb('#cfe8ff') : CYAN, 0.95);
    }
    if (tier >= 5) {   // T5: det globala nätet med länkar hela vägen runt
      const N = 12, inc = 53 * Math.PI / 180, node = t * 0.0045;
      const chain = [];
      for (let k = 0; k < N; k++) {
        const u = t * 0.0011 + (k / N) * Math.PI * 2;
        const lat = Math.asin(Math.sin(inc) * Math.sin(u)) * 180 / Math.PI;
        const lon = ((node + Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * 180 / Math.PI) % 360 + 540) % 360 - 180;
        chain.push(this._v([lon, lat], SAT_ALT + 0.01));
      }
      for (let k = 0; k < N; k++) {
        ln(chain[k], chain[(k + 1) % N], CYAN, 0.22);
        pt(chain[k], 3.0, Math.floor(t / 300 + k) % 4 ? this._rgb('#e8f7ff') : CYAN, 0.95);
      }
    }
    for (let i = 0; i < (this.spaceNations?.length || 0); i++) {
      const sn = this.spaceNations[i];
      const inc = Math.abs(sn.ll?.[1] || 30) + 8;
      const lon = ((t * (0.007 + (i % 4) * 0.002) + i * 83) % 360 + 540) % 360 - 180;
      const lat = Math.max(-80, Math.min(80, inc * Math.sin(t * 0.0009 + i)));
      pt(this._v([lon, lat], SAT_ALT), 3.0,
        Math.floor(t / 350 + i) % 4 ? this._rgb(sn.color) : WHITE, 0.95);
    }

    // SATELLITTÄCKNING: streckad lysande ring + patrullerande satelliter
    const cov = this.satCov;
    if (cov?.tier && cov.ang !== Infinity && cov.center) {
      const ring = d3.geoCircle().center(cov.center).radius(cov.ang * 180 / Math.PI)().coordinates[0];
      const dash = Math.floor(t / 90);
      for (let i = 0; i < ring.length - 1; i++) {
        if ((i + dash) % 3 === 0) continue;
        ln(this._v(ring[i], 0.006), this._v(ring[i + 1], 0.006), CYAN, 0.5);
      }
      const n = Math.min(8, 2 + cov.tier * 2);
      for (let i = 0; i < n; i++) {
        const k = ((t / 26000) + i / n) % 1;
        const q = ring[Math.floor(k * ring.length) % ring.length];
        if (q) pt(this._v(q, 0.008), 2.8, Math.floor(t / 300 + i) % 4 ? this._rgb('#cfe8ff') : CYAN, 0.9);
      }
    }

    // KRIGSRÖK: stigande puffar och eldflimmer över anfallna länder
    for (const z of this.warZones || []) {
      for (let i = 0; i < 3; i++) {
        const ph = ((t / 1400) + i / 3) % 1;
        pt(this._v([z.ll[0] + i * 0.9 + ph * 2.2, z.ll[1] + ph * 1.4], 0.004 + ph * 0.045),
          5 + ph * 9, this._rgb('#aab0b8'), 0.55 * (1 - ph), 1);
      }
      if (Math.floor(t / 180) % 3 !== 0) {
        pt(this._v(z.ll, 0.004), 5.5, this._rgb(Math.floor(t / 180) % 2 ? '#ff9b3d' : '#ffd23d'), 0.95);
        pt(this._v(z.ll, 0.004), 11, this._rgb('#ff5a2d'), 0.4, 1);
      }
    }

    // RAKETER: stiger radiellt ut från rampen med rökpelaren kvar nere
    {
      const SITES = [[-80.6, 28.5], [63.3, 45.9], [100.3, 41.1], [80.2, 13.7],
        [131.0, 30.4], [-52.8, 5.2], [21.1, 67.9]];
      const cyc = 26000, dur = 4200;
      const idx = Math.floor(t / cyc);
      const k = (t % cyc) / dur;
      if (k <= 1) {
        if (this._rk?.idx !== idx) {
          const sites = this.playerLaunch ? [...SITES, this.playerLaunch] : SITES;
          this._rk = { idx, site: sites[hashId('rk' + idx) % sites.length] };
        }
        const site = this._rk.site;
        const top = (k * k * (3 - 2 * k)) * 0.13;
        for (let i = 1; i <= 3; i++) {
          const hh = Math.max(0, top - i * 0.018);
          pt(this._v(site, 0.003 + hh), 4 + i * 2, this._rgb('#c9cdd4'), 0.4 * (1 - k) * (1 - i / 4), 1);
        }
        const fade = k > 0.85 ? (1 - k) / 0.15 : 1;
        pt(this._v(site, 0.003 + top), 3.4, WHITE, fade);
        pt(this._v(site, 0.003 + Math.max(0, top - 0.006)), 5, this._rgb('#ff9b3d'), fade * 0.8, 1);
      }
    }

    // FYRVERKERIER vid segrar och riksutrop — skalet sprids i ytplanet
    for (const f of this.fireworks || []) {
      if (t > f.until) continue;
      const up = llToVec(f.ll[0], f.ll[1]);
      const east = norm3([-up[2], 0, up[0]]);
      const north = cross3(up, east);
      const base = 1.02;
      for (let s = 0; s < 2; s++) {
        const cyc = 800;
        const k = ((t - f.born + s * 400) % cyc) / cyc;
        const bh = hashId('fw' + Math.floor((t - f.born + s * 400) / cyc) + '_' + s);
        const col = this._rgb(['#ffd23d', '#ff5a7a', '#59ffa8', '#6db4ff', '#ffffff'][bh % 5]);
        const rad = (1 + k * 7) * 0.0016;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + (bh % 10) / 10;
          const dx = Math.cos(a) * rad, dy = Math.sin(a) * rad;
          pt([up[0] * base + east[0] * dx + north[0] * dy,
            up[1] * base + east[1] * dx + north[1] * dy,
            up[2] * base + east[2] * dx + north[2] * dy], 3.2, col, (1 - k) * 0.95);
        }
        if (k < 0.25) pt([up[0] * base, up[1] * base, up[2] * base], 8, WHITE, 1 - k * 4, 1);
      }
    }

    // ÅSKVÄDER i tropikbandet
    {
      const cyc = 3400;
      const local = t % cyc;
      if (local <= 320 && (local < 90 || (local > 150 && local < 260))) {
        const h = hashId('lt' + Math.floor(t / cyc));
        const ll = [(h % 360) - 180, ((h >> 5) % 36) - 18];
        pt(this._v(ll, 0.012), 17, this._rgb('#9db8ff'), 0.35, 1);
        pt(this._v(ll, 0.012), 5, WHITE, 0.95);
      }
    }

    // STJÄRNFALL långt utanför klotet — korsar aldrig planeten
    {
      const cyc = 7200, life = 750;
      const k = (t % cyc) / life;
      if (k <= 1) {
        const h = hashId('ss' + Math.floor(t / cyc));
        const lon = (h % 360) - 180, lat = ((h >> 6) % 140) - 70;
        for (let i = 0; i < 5; i++) {
          const f = k * 40 - i * 2.5;
          pt(this._v([lon + f, lat + f * 0.45], 0.55 + i * 0.004),
            3.2 - i * 0.4, i === 0 ? WHITE : this._rgb('#bfe8ff'), (1 - k) * (1 - i / 5));
        }
      }
    }

    // MÅNEN: en riktig belyst klotskiva i egen bana runt jorden
    {
      const ang = t / 42000;
      const mLon = ((ang * 180 / Math.PI) % 360 + 540) % 360 - 180;
      pt(this._v([mLon, 12 * Math.sin(ang * 1.7)], 1.35), 26, this._rgb('#e2e2d6'), 1, 2);
    }

    this.g3.setFx(new Float32Array(P), new Float32Array(L));
    // inrikesrutterna syns först när man zoomat in, precis som i pixelläget
    this.g3.setFxStaticCount(showDomestic ? -1 : (this._fxRoutesIntl || 0));
  }

  // geo-linje som polyline via _project — ersätter d3-path i 3D
  _strokeGeoLine(b, coords) {
    let pen = false;
    b.beginPath();
    for (const ll of coords) {
      const p = this._front(ll, 1.4) ? this._project(ll) : null;
      if (!p) { pen = false; continue; }
      if (pen) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]);
      pen = true;
    }
    b.stroke();
  }

  _renderScene() {
    const s = this.sctx;
    const W = this.scene.width, H = this.scene.height;
    const flat = this.mode3d;   // 3D: hela världen rullas ut som textur
    if (flat) {
      // ingen rymd och ingen klotkontur i texturen — WebGL äger bakgrunden
      s.fillStyle = OCEAN;
      s.fillRect(0, 0, W, H);
    } else {
      s.fillStyle = SPACE;
      s.fillRect(0, 0, W, H);
      for (const st of this.stars) { s.fillStyle = st.c; s.fillRect(st.x, st.y, st.s, st.s); }
      s.beginPath(); this.spath({ type: 'Sphere' });
      s.fillStyle = OCEAN; s.fill();
      s.strokeStyle = 'rgba(57,215,255,0.22)'; s.lineWidth = 3; s.stroke();
      s.beginPath(); this.spath({ type: 'Sphere' });
      s.strokeStyle = RIM; s.lineWidth = 1; s.stroke();
    }

    s.beginPath(); this.spath(this.grat);
    s.strokeStyle = 'rgba(45,140,170,0.20)'; s.lineWidth = 0.5; s.stroke();

    const useMesh = !!this._borderMesh;
    for (const c of this.countries) {
      const claim = this.claims[c.id];
      const part = this.partials?.[c.id];
      const terr = this.showTerrain ? this.terrainColors?.[c.id] : null;
      s.beginPath(); this.spath(c.feature);
      if (part) {
        // DELVIS ÄGT: resten av landet är ett eget, självständigt land i sin
        // egen färg. Den yta du tog fylls EXAKT som rikets övriga länder (samma
        // nyans, samma terrängtint) och får rikets kantlinje. Klippbanan är
        // landet självt, så färgen aldrig svämmar över gränsen.
        s.fillStyle = terr || LAND_SHADES[hashId(c.id) % LAND_SHADES.length];
        s.fill();
        const color = part.color || (claim?.color ?? '#ffb02e');
        const shapes = [
          ...(part.polys || (part.poly ? [part.poly] : [])),
          ...(part.discs || []).map((d) => d3.geoCircle().center(d.ll).radius(d.deg)()),
        ];
        s.save();
        s.clip();
        // kantlinjen först och dubbelt så bred: fyllningen ovanpå täcker den
        // inre halvan och alla bågar där bitarna överlappar, så bara den
        // yttre gränsen mot resten av landet syns
        s.strokeStyle = ownerEdge(color); s.lineWidth = 2.2;
        for (const g of shapes) { s.beginPath(); this.spath(g); s.stroke(); }
        for (const g of shapes) {
          s.beginPath(); this.spath(g);
          if (terr) {
            s.fillStyle = terr; s.fill();
            s.globalAlpha = 0.32; s.fillStyle = color; s.fill(); s.globalAlpha = 1;
          } else {
            s.fillStyle = ownerFill(color); s.fill();
          }
        }
        s.restore();
        // konturen runt landet stannar i landets egen färg
        s.beginPath(); this.spath(c.feature);
        s.strokeStyle = BORDER; s.lineWidth = 0.55; s.stroke();
        continue;
      }
      if (claim) {
        if (terr) {
          // terrängläge: naturfärg i botten + halvgenomskinlig ägartint ovanpå
          s.fillStyle = terr; s.fill();
          s.globalAlpha = 0.32;
          s.fillStyle = claim.color; s.fill();
          s.globalAlpha = 1;
        } else {
          s.fillStyle = ownerFill(claim.color);
          s.fill();
        }
        // med mesh fylls hela riket som EN yta efteråt (se _ownerMeshes.fill),
        // så inga inre gränser eller sömmar syns mellan provinserna
        if (!useMesh) { s.strokeStyle = ownerEdge(claim.color); s.lineWidth = 1; s.stroke(); }
      } else {
        s.fillStyle = terr || LAND_SHADES[hashId(c.id) % LAND_SHADES.length];
        s.fill();
        if (!useMesh) { s.strokeStyle = BORDER; s.lineWidth = 0.55; s.stroke(); }
      }
      // terrängläge: subtil bruskstruktur ger landmassorna djup i pixelläget.
      // I 3D gör bergsgeometrin samma jobb, och uppskalat brus blir bara gröt.
      if (terr && !flat) {
        s.fillStyle = (this._terrPattern ||= this._makeTerrainPattern(s));
        s.fill();
      }
      // säsongssnö: länder norr/söder om snögränsen får ett vitt täcke.
      // I pixelläget dämpas täcket av nattgradienten som läggs ovanpå — i 3D
      // lyser dagsidan rakt igenom, så där måste det vara betydligt tunnare
      // annars bleks hela norra halvklotet vitt.
      if (this._snowN != null) {
        const lat = c.centroid[1];
        let a = 0;
        if (lat > this._snowN) a = Math.min(0.55, ((lat - this._snowN) / 18) * 0.55 + 0.12);
        else if (lat < this._snowS) a = Math.min(0.55, ((this._snowS - lat) / 18) * 0.55 + 0.12);
        if (flat) a *= 0.4;
        if (a > 0.03) { s.fillStyle = `rgba(235,244,252,${a})`; s.fill(); }
      }
    }

    // gränsmesh: kuster + gränser mellan OLIKA ägare (inre gränser är utsuddade),
    // sedan varje ägares yttre kontur i ägarfärgen
    if (useMesh) {
      // rikets landmassa fylls som EN sammanhängande yta → sömlöst inuti
      for (const om of this._ownerMeshes) {
        if (!om.fill) continue;
        s.beginPath(); this.spath(om.fill);
        if (this.showTerrain) {
          s.globalAlpha = 0.32;
          s.fillStyle = om.color; s.fill();
          s.globalAlpha = 1;
        } else {
          s.fillStyle = ownerFill(om.color); s.fill();
        }
      }
      s.beginPath(); this.spath(this._borderMesh);
      s.strokeStyle = BORDER; s.lineWidth = 0.55; s.stroke();
      for (const om of this._ownerMeshes) {
        s.beginPath(); this.spath(om.mesh);
        s.strokeStyle = ownerEdge(om.color); s.lineWidth = 1.1; s.stroke();
        // 1.6 RIKETS GLANS (glans.js): ditt rike får en glödande kant i den valda glansen
        const gl = this.realmGlow;
        if (gl && om.color === gl.color) {
          s.save();
          s.shadowColor = gl.glow; s.shadowBlur = gl.blur;
          s.strokeStyle = gl.glow; s.lineWidth = 2.6; s.stroke();
          s.shadowBlur = 0; s.strokeStyle = gl.edge; s.lineWidth = 0.9; s.stroke();
          s.restore();
        }
      }
    }

    // bergskedjor med hillshade ovanpå naturfärgerna. I 3D behövs de inte —
    // där reser sig samma bergskedjor som riktig geometri ur klotet.
    if (this.showTerrain && !flat) this._drawRelief(s);

    // transportnätet: vägar, järnvägar, sjörutter, flygrutter
    if (this.showTrade && this._routeLines && !flat) {
      const L = this._routeLines;
      const domestic = this.zoom >= 1.8;
      const stroke = (geo, color, width, dash) => {
        if (!geo) return;
        s.beginPath();
        this.spath(geo);
        s.strokeStyle = color;
        s.lineWidth = width;
        s.setLineDash(dash || []);
        s.stroke();
        s.setLineDash([]);
      };
      if (domestic) {
        stroke(L.road, 'rgba(201,179,137,0.5)', 0.55);
        // järnväg: mörk banvall + ljusa "slipers" (tvåfärgad streckning)
        stroke(L.rail, '#39424e', 0.9);
        stroke(L.rail, '#c9d2dc', 0.5, [2, 2]);
      }
      stroke(L.land, 'rgba(201,179,137,0.35)', 0.5);
      stroke(L.sea, 'rgba(90,180,230,0.45)', 0.55, [3, 3]);
      stroke(L.air, 'rgba(232,246,255,0.20)', 0.5, [1, 3]);
    }

    // städer: i pixelläget ritas prickarna in i scenen, i 3D ritas de skarpt
    // per bildruta i kompositpasset (_computeOverlay) i stället
    if (!flat) this._computeOverlay(s, W, H);
    if (!flat) this._computeLabels();
  }

  // Stadsprickar + synlighet. ctx = dit prickarna ska ritas (scenen i pixelläget,
  // bufferten i 3D där de måste följa med när klotet vrids).
  _computeOverlay(ctx, W, H) {
    const s = ctx;
    this._visCities = [];
    if (this.showCities) {
      const maxTier = this.zoom < 1.6 ? 0 : this.zoom < 2.6 ? 1 : this.zoom < 3.8 ? 2 : 3;
      for (const city of this.cities) {
        if (city.tier > maxTier && !city.c) continue;
        if (!this._front(city.ll, 1.5)) continue;
        const p = this._project(city.ll);
        if (!p || p[0] < -4 || p[1] < -4 || p[0] > W + 4 || p[1] > H + 4) continue;
        const px = Math.round(p[0]), py = Math.round(p[1]);
        this._visCities.push({ x: px, y: py, city });
        if (!s) continue;   // 3D: stadsljusen ritas som riktiga punkter i WebGL
        this._stadPa(s, stad(city.tier, !!city.c, this.zoom >= 2.6, false), { x: px, y: py });
      }
    }

  }

  // etikettlistan (ritas skarpt i skärmupplösning i kompositpasset).
  // Bara länder vars mittpunkt faktiskt SYNS på skärmen kandiderar — annars
  // äter jättar utanför bild upp alla platser och inzoomade vyer blir namnlösa.
  _computeLabels() {
    this._labels = [];
    const entries = [];
    const LW = this.buf.width, LH = this.buf.height;
    for (const c of this.countries) {
      const area = this.mpath.area(c.feature);
      if (area < 550) continue;
      const p = this._project(c.centroid);
      if (!p) continue;
      if (p[0] < -6 || p[1] < -6 || p[0] > LW + 6 || p[1] > LH + 6) continue;
      if (!this.mode3d) {
        const rp = this._project(this.proj.invert(p));
        if (!rp || Math.hypot(rp[0] - p[0], rp[1] - p[1]) > 1.5) continue;
      }
      // erövrade länder bär erövrarens namn — under integrationen visas hur långt den kommit
      const lbl = this.labelOverride?.[c.id];
      entries.push({
        area, x: p[0], y: p[1],
        text: (lbl || c.name).toUpperCase(),
        kind: 'country', claimed: !!this.claims[c.id],
      });
    }
    entries.sort((a, b) => b.area - a.area);

    // u10 (21 dec): två namn får inte ligga på varandra – det större landet eller den större staden får platsen och det
    // mindre namnet döljs. En stad prövar först ovanför pricken och sedan under den. Rutorna räknas i buffertens
    // bildpunkter ur teckensnittets bredd (Press Start 2P: ett tecken = 1 em), samma mått som _drawLabels ritar med.
    const ps = this.pixelSize || 1;
    const boxes = [];
    const ledig = (b) => !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    this._labels = [];
    for (const e of entries) {
      if (this._labels.length >= 28) break;
      const w = (e.text.length * 10 + 6) / ps / 2, h = 7 / ps;
      const b = [e.x - w, e.y - h, e.x + w, e.y + h];
      if (!ledig(b)) continue;
      boxes.push(b);
      this._labels.push(e);
    }

    if (this.showCities && this.zoom >= 2.2) {
      const vis = this._visCities.filter((v) => !(v.city.tier === 2 && this.zoom < 5) && !(v.city.tier === 3 && this.zoom < 6.5));
      // huvudstäderna väger fyra gånger sin folkmängd, annars störst först (samma stad före samma stad: stabil ordning)
      const vikt = (c) => (c.p || 0) * (c.c ? 4 : 1);
      vis.sort((a, b) => vikt(b.city) - vikt(a.city));
      let count = 0;
      for (const v of vis) {
        if (count >= 28) break;
        const text = v.city.n.toUpperCase();
        const w = (text.length * 8 + 4) / ps / 2, h = 5.5 / ps;
        let dy = null;
        for (const d of [-6, 8]) {
          const cy = v.y + d / ps;
          const b = [v.x - w, cy - h, v.x + w, cy + h];
          if (ledig(b)) { boxes.push(b); dy = d; break; }
        }
        if (dy === null) continue;
        this._labels.push({ x: v.x, y: v.y, dy, text, kind: 'city', capital: !!v.city.c });
        count++;
      }
    }
  }
}
