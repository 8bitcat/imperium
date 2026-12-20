// IMPERIUM V5.33 RYMDEN — rymdvyn: ett eget klot för månen och Mars (samma Globe-motor som jorden, med NASA:s
// riktiga kartbilder och höjder) och panelen där du skjuter upp, landar, bygger utposter och anfaller.
// main.js anropar initSpaceUI(api) en gång; api ger det som behövs ur nationsmotorn.
import { Globe } from './globe.js';
import {
  BODIES, RESOURCES, PACKS, ALIENS, OUTPOST, loadBody, bodyData, spaceState, ownerOf, countOwned, yieldOf,
  launchCost, whyNotLaunch, launch, whyNotReinforce, reinforce, packCost, whyNotOutpost, outpost, outpostCost,
  whyNotFortify, fortify, fortifyCost, station, whyNotAttack, battleSetup, battleResult, compOfUnits, isUnlocked,
  alienPower, garOf, RELICS, RELIC_BONUS, RELIC_SET, relicTid, relicAt, relicMul,
} from './space.js';
import { alienIcon, ALIEN_ART_TYPES } from './aliens-art.js';

const $ = (q) => document.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const UNIT_ICON = { INF: '\u{1FA96}', MEK: '\u{1F699}', TANK: '\u{1F69C}', HELI: '\u{1F681}', JAKT: '\u{2708}\u{FE0F}' };
const TYPE_SV = {
  Mare: 'HAV (MARE)', Oceanus: 'OCEAN (OCEANUS)', Lacus: 'SJÖ (LACUS)', Sinus: 'VIK (SINUS)', Palus: 'TRÄSK (PALUS)',
  Crater: 'KRATER', Mons: 'BERG (MONS)', Vallis: 'DAL (VALLIS)', Rupes: 'BRANT (RUPES)', Promontorium: 'UDDE',
  Dorsum: 'ÅSRYGG (DORSUM)', Catena: 'KRATERKEDJA (CATENA)', Rima: 'KLYFTA (RIMA)', Planitia: 'SLÄTT (PLANITIA)',
  Vastitas: 'VIDDER (VASTITAS)', Terra: 'HÖGLAND (TERRA)', Planum: 'PLATÅ (PLANUM)', Tholus: 'KUPOLBERG (THOLUS)',
  Patera: 'VULKANKRATER (PATERA)', Chasma: 'KANJON (CHASMA)', Labyrinthus: 'LABYRINT', Chaos: 'KAOSTERRÄNG',
  Mensa: 'BORDSBERG (MENSA)', Cavus: 'SÄNKA (CAVUS)', Collis: 'KULLAR (COLLIS)', Fossa: 'SPRICKDAL (FOSSA)',
  Scopulus: 'BRANT (SCOPULUS)', 'Albedo Feature': 'KLASSISKT LANDSKAP (ALBEDO)',
  // 1.6 Venus
  Corona: 'KORONA (CORONA)', Tessera: 'VECKAT HÖGLAND (TESSERA)', Regio: 'REGION (REGIO)', Fluctus: 'LAVAFÄLT (FLUCTUS)',
  Farrum: 'PANNKAKSVULKAN (FARRUM)',
};
const comp = (units) => {
  const c = compOfUnits(units);
  return Object.entries(c).map(([t, n]) => `${UNIT_ICON[t] || ''}${n}`).join(' ') || '—';
};

// ---------------------------------------------------------------- klotet
const SPACE_BG = '#030711';
class BodyGlobe extends Globe {
  constructor(canvas, key, tex, height) {
    super(canvas);
    this.bodyMode = true;
    this.bodyKey = key;
    this.texImg = tex;
    this.hImg = height;
    this.showCities = false;
    this.showTrade = false;
    // pixelläget: kartbilden som pixlar, så att klotet kan ritas ruta för ruta
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    g.drawImage(tex, 0, 0, c.width, c.height);
    this.texData = g.getImageData(0, 0, c.width, c.height);
    this.sceneDirty = true;
  }
  _makeHeightField() {
    const c = document.createElement('canvas');
    const W = c.width = this.hImg.naturalWidth || 1024, H = c.height = this.hImg.naturalHeight || 512;
    const g = c.getContext('2d');
    g.drawImage(this.hImg, 0, 0);
    // sömmen vid 180° och polerna: samma höjd på båda sidor, annars blir det en spricka i klotet
    const d = g.getImageData(0, 0, W, H), px = d.data;
    for (let y = 0; y < H; y++) {
      const a = (y * W) * 4, b = (y * W + W - 1) * 4;
      const v = (px[a] + px[b]) >> 1;
      for (const o of [a, b]) { px[o] = px[o + 1] = px[o + 2] = v; }
    }
    for (const y of [0, 1, H - 2, H - 1]) {
      let sum = 0;
      for (let x = 0; x < W; x++) sum += px[(y * W + x) * 4];
      const v = Math.round(sum / W);
      for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; px[o] = px[o + 1] = px[o + 2] = v; }
    }
    g.putImageData(d, 0, 0);
    return c;
  }
  _init3D() {
    const ok = super._init3D();
    if (ok) {
      this.g3.setBody({ ...BODIES[this.bodyKey].globe });
      this.canvas3d.id = '';                 // jordens #globe3d får inte dubbleras
      this.canvas3d.className = 'spaceglobe3d';
    }
    return ok;
  }
  // solen står alltid lite snett bakom betraktaren: framsidan är upplyst, kanten får en terminator
  _computeSun() {
    const c = this._viewCenter();
    this._sun = [c[0] - 38, Math.max(-60, Math.min(60, c[1] + 18))];
    return true;
  }
  _texOrtho(s, W, H) {
    const img = s.createImageData(W, H);
    const D = this.texData, TW = D.width, TH = D.height, src = D.data, out = img.data;
    const sun = this._sun || this._viewCenter();
    const sl = sun[0] * Math.PI / 180, sp = sun[1] * Math.PI / 180;
    const sx = Math.cos(sp) * Math.cos(sl), sy = Math.cos(sp) * Math.sin(sl), sz = Math.sin(sp);
    const [cx, cy] = this.proj.translate(), R = this.proj.scale();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy > R * R) continue;
        const ll = this.proj.invert([x + 0.5, y + 0.5]);
        if (!ll) continue;
        const tx = Math.min(TW - 1, Math.max(0, Math.floor(((ll[0] + 180) / 360) * TW)));
        const ty = Math.min(TH - 1, Math.max(0, Math.floor(((90 - ll[1]) / 180) * TH)));
        const i = (ty * TW + tx) * 4, o = (y * W + x) * 4;
        const lo = ll[0] * Math.PI / 180, la = ll[1] * Math.PI / 180;
        const lam = Math.cos(la) * Math.cos(lo) * sx + Math.cos(la) * Math.sin(lo) * sy + Math.sin(la) * sz;
        const k = 0.42 + 0.68 * Math.max(0, Math.min(1, lam * 1.4 + 0.25));
        out[o] = src[i] * k; out[o + 1] = src[i + 1] * k; out[o + 2] = src[i + 2] * k; out[o + 3] = 255;
      }
    }
    (this._tmp ||= document.createElement('canvas'));
    this._tmp.width = W; this._tmp.height = H;
    this._tmp.getContext('2d').putImageData(img, 0, 0);
    s.drawImage(this._tmp, 0, 0);
  }
  _renderScene() {
    const s = this.sctx;
    const W = this.scene.width, H = this.scene.height;
    const flat = this.mode3d;
    if (flat) {
      s.drawImage(this.texImg, 0, 0, W, H);
    } else {
      s.fillStyle = SPACE_BG; s.fillRect(0, 0, W, H);
      for (const st of this.stars) { s.fillStyle = st.c; s.fillRect(st.x, st.y, st.s, st.s); }
      this._computeSun();
      this._texOrtho(s, W, H);
    }
    // ägarnas färger: genomskinliga så att den riktiga ytan syns igenom
    for (const c of this.countries) {
      const cl = this.claims[c.id];
      if (!cl) continue;
      s.beginPath(); this.spath(c.feature);
      s.globalAlpha = cl.work ? 0.2 : 0.4;
      s.fillStyle = cl.color; s.fill();
    }
    s.globalAlpha = 1;
    // alla gränser tunt, ägarnas kanter i ägarens färg
    s.beginPath();
    for (const c of this.countries) this.spath(c.feature);
    s.strokeStyle = 'rgba(230,240,255,0.22)'; s.lineWidth = flat ? 1.2 : 0.5; s.stroke();
    const byCol = {};
    for (const c of this.countries) { const cl = this.claims[c.id]; if (cl && !cl.work) (byCol[cl.color] ||= []).push(c); }
    for (const [col, list] of Object.entries(byCol)) {
      s.beginPath();
      for (const c of list) this.spath(c.feature);
      s.strokeStyle = col; s.lineWidth = flat ? 2.4 : 1; s.stroke();
    }
    if (!flat) this._computeLabels();
  }
  _computeLabels() {
    super._computeLabels();
    // på rymdklotet syns fler namn när man zoomar in (311 och 345 territorier)
    if (this.zoom > 1.6) {
      const n = Math.min(90, Math.round(28 * this.zoom));
      const keep = new Set(this._labels.map((l) => l.text));
      const extra = [];
      const LW = this.buf.width, LH = this.buf.height;
      for (const c of this.countries) {
        const text = c.name.toUpperCase();
        if (keep.has(text)) continue;
        if (!this._front(c.centroid, 1.2)) continue;
        const p = this._project(c.centroid);
        if (!p || p[0] < 0 || p[1] < 0 || p[0] > LW || p[1] > LH) continue;
        extra.push({ area: c.size, x: p[0], y: p[1], text, kind: 'country', claimed: !!this.claims[c.id] });
      }
      extra.sort((a, b) => b.area - a.area);
      this._labels.push(...extra.slice(0, Math.max(0, n - this._labels.length)));
    }
    // inga namn ovanpå varandra: de största territorierna får sina namn först
    const ps = this.pixelSize || 1;
    const boxes = [];
    this._labels = this._labels.filter((L) => {
      const w = (L.text.length * 10 + 8) / ps, h = 16 / ps;
      const b = [L.x - w / 2, L.y - h / 2, L.x + w / 2, L.y + h / 2];
      if (boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false;
      boxes.push(b);
      return true;
    });
  }
}

// ---------------------------------------------------------------- vyn
let API = null;
let cur = null;              // 'moon' | 'mars' | 'venus'
const globes = {};           // key → BodyGlobe
const imgs = {};
let sel = null;              // valt territorium
let pack = 'kar';
let mode3d = true;
let tab = 'kropp';           // kropp | arter | reliker

function loadImg(src) {
  return new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
}

async function ensureGlobe(key) {
  if (globes[key]) return globes[key];
  const B = BODIES[key];
  const [D, tex, h] = await Promise.all([loadBody(key), loadImg(B.tex), loadImg(B.height)]);
  imgs[key] = { tex, h };
  const cv = document.createElement('canvas');
  cv.className = 'spaceglobe';
  $('#spacestage').appendChild(cv);
  const g = new BodyGlobe(cv, key, tex, h);
  const feats = topojson.feature(D.topo, D.topo.objects.territories).features;
  g.setCountries(feats.map((f) => {
    const t = D.byId.get(String(f.id));
    return { id: String(f.id), feature: f, name: t.n, bounds: d3.geoBounds(f), centroid: t.c, size: t.a };
  }));
  g.rot = [-B.globe.start[0], -B.globe.start[1]];
  g.zoom = 1;
  g._applyProjection();
  g.onSelect = (c) => { sel = c ? c.id : null; if (sel) tab = 'kropp'; renderPanel(); };
  if (mode3d) g.setMode3D(true);
  globes[key] = g;
  return g;
}

function showGlobe(key) {
  for (const [k, g] of Object.entries(globes)) {
    const on = k === key;
    g.sleeping = !on;
    g.canvas.style.display = on ? 'block' : 'none';
    if (g.canvas3d) g.canvas3d.style.display = on && g.mode3d ? 'block' : 'none';
    if (on) { g.resize(); g.sceneDirty = true; }
  }
}

function claimsFor(key) {
  const s = API.s(), b = spaceState(s).bodies[key], D = bodyData(key);
  const out = {};
  if (!D) return out;
  const me = API.myColor();
  for (const t of D.list) {
    const o = ownerOf(s, key, t.id);
    if (o === 'me') out[t.id] = { color: me };
    else if (o) out[t.id] = { color: ALIENS[o].color };
    else if (b.work[t.id]) out[t.id] = { color: me, work: true };
  }
  return out;
}
function markersFor(key) {
  const s = API.s(), b = spaceState(s).bodies[key], D = bodyData(key);
  if (!D) return [];
  const at = (tid) => D.byId.get(tid)?.c;
  const out = [];
  if (b.alien.capital && !b.alien.defeated && (b.alien.arrived || BODIES[key].occupied)) out.push({ ll: at(b.alien.capital), icons: '\u{1F451}' + ALIENS[BODIES[key].alien].icon });
  for (const tr of b.trips) if (tr.tid) out.push({ ll: at(tr.tid), icons: '\u{1F6F0}\u{FE0F}' });
  if (b.pending) out.push({ ll: at(b.pending.tid), icons: '\u{1F680}\u{2694}\u{FE0F}' });
  for (const tid of Object.keys(b.work)) out.push({ ll: at(tid), icons: '\u{1F3D7}\u{FE0F}' });
  // 1.6 relikerna: platsen syns med ✨ tills reliken är funnen
  const got = spaceState(s).relics;
  for (const r of RELICS) if (r.body === key && !got.includes(r.id)) out.push({ ll: at(relicTid(r)), icons: '\u{2728}' });
  return out.filter((m) => m.ll);
}

export function refreshSpace() {
  if (!cur || !$('#spaceview').classList.contains('show')) return;
  placeTabs();
  const g = globes[cur];
  if (g) {
    g.setClaims(claimsFor(cur));
    g.resourceMarkers = markersFor(cur);
  }
  renderPanel();
}

async function openBody(key) {
  cur = key;
  sel = null;
  for (const b of document.querySelectorAll('#spacetabs [data-body]')) b.classList.toggle('on', b.dataset.body === key);
  $('#spacepanel').innerHTML = '<div class="sploading">LADDAR ' + BODIES[key].name + ' …</div>';
  try {
    const g = await ensureGlobe(key);
    if (cur !== key) return;
    showGlobe(key);
    g.setClaims(claimsFor(key));
    g.resourceMarkers = markersFor(key);
  } catch (e) {
    console.warn(e);
    $('#spacepanel').innerHTML = '<div class="sploading">KARTAN KUNDE INTE LADDAS. FÖRSÖK IGEN.</div>';
    return;
  }
  const s = API.s();
  const sp = spaceState(s);
  if (!sp.seenIntro[key]) { sp.seenIntro[key] = true; tab = 'kropp'; }
  if (key === 'venus') markSeen();
  renderPanel();
}
// 1.6 «NYTT»: Venus-fliken och 🚀 bär märket tills Venus har öppnats en gång (utanför sparfilerna, gäller alla partier)
const NYTT_KEY = 'imperium.nytt.venus';
const NY = { tag: 'NYTT' };   // (en egenskap med text: appens språkverktyg tar med ordet)
const seenNew = () => { try { return localStorage.getItem(NYTT_KEY) === '1'; } catch { return true; } };
function markSeen() { try { localStorage.setItem(NYTT_KEY, '1'); } catch { /* fullt */ } updateNewBadge(); }
export function updateNewBadge() {
  const on = !seenNew();
  // märket ritas av CSS (content: attr(data-ny)), så att texten följer spelarens språk i appen
  for (const el of document.querySelectorAll('#spacebtn, #spacetabs [data-body="venus"], #mrail [data-v="rymden"]')) el.dataset.ny = NY.tag;
  $('#spacebtn')?.classList.toggle('spnew', on);
  $('#spacetabs [data-body="venus"]')?.classList.toggle('spnew', on);
  document.querySelector('#mrail [data-v="rymden"]')?.classList.toggle('spnew', on);   // appens sidomeny
}

export function openSpace(key = null) {
  const s = API.s();
  if (!s?.nation) return;
  spaceState(s);
  $('#spaceview').classList.add('show');
  API.setEarthSleeping(true);
  placeTabs();
  openBody(key || cur || 'moon');
}
// V5.34.1 (Carl 12-11): på telefonen låg resursraden över flikarna MÅNEN och MARS, så Mars gick inte att nå.
// Flikarna läggs alltid strax under resursraden, och en låst himlakropp får ett lås på sin flik.
function placeTabs() {
  const tabs = $('#spacetabs'), rb = $('#resbar')?.getBoundingClientRect();
  if (tabs) tabs.style.top = rb && rb.height ? Math.round(rb.bottom + 8) + 'px' : '';
  const ctx = API.ctx?.();
  for (const b of document.querySelectorAll('#spacetabs [data-body]')) {
    const k = b.dataset.body;
    b.classList.toggle('splocked', k !== 'earth' && !!ctx && (!isUnlocked(ctx, k) || spaceGateLocked(k)));
  }
  updateNewBadge();
}
addEventListener('resize', () => { if ($('#spaceview')?.classList.contains('show')) placeTabs(); });
// V5.34.1 KÖPET (Carl 12-11: «lägg det som ett ingame köp, att öppna upp dem för 1.99$»): i iPhone-appen öppnas
// rymden med ett engångsköp (app/www-app/app.js sätter window.__imperiumSpaceGate). På webben finns inget lås.
// 1.6: Venus är ett eget köp – locked(key) och open(key, klar). Webben har inget lås.
const spaceGateLocked = (key = cur) => { try { return !!window.__imperiumSpaceGate?.locked(key); } catch { return false; } };
const buyLabel = (key) => key === 'venus' ? '\u{1F512} \u{1F7E1} ÖPPNA VENUS OCH VESPERHOVET' : '\u{1F512} \u{1F680} ÖPPNA RYMDEN: MÅNEN OCH MARS';
// V5.34.1 (Carl 12-11: «vinner man mot dem ska man kunna börja som dem i framtida spel»): en besegrad art sparas
// utanför sparfilerna och kan väljas i faktionsvalet i alla nya spel (main.js openFactionPick).
export const ARTER_KEY = 'imperium.arter';
export function beatenAliens() { try { const a = JSON.parse(localStorage.getItem(ARTER_KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => ALIENS[x]) : []; } catch { return []; } }
function rememberBeaten(akey) { const a = beatenAliens(); if (!a.includes(akey)) { a.push(akey); try { localStorage.setItem(ARTER_KEY, JSON.stringify(a)); } catch { /* fullt */ } } }
export function closeSpace() {
  $('#spaceview').classList.remove('show');
  for (const g of Object.values(globes)) g.sleeping = true;
  API.setEarthSleeping(false);
}

// ---------------------------------------------------------------- panelen
function btn(label, why, act, cls = '') {
  return `<button class="btn spbtn ${cls}" data-act="${act}" ${why ? 'disabled' : ''}>${label}${why ? `<span class="spwhy">${esc(why)}</span>` : ''}</button>`;
}
function alienCard(akey, ctx) {
  const A = ALIENS[akey];
  const s = API.s();
  const unlocked = spaceState(s).unlocked.includes(akey);
  const isMine = s.faction === akey;
  return `<div class="spalien" style="--ac:${A.color}">
    <div class="spah">${A.icon} ${A.name} <span>${BODIES[A.body].icon} ${BODIES[A.body].name}</span></div>
    <div class="spad">${esc(A.desc)}</div>
    <div class="spak">HEMVÄRLD: ${esc(A.home)}</div>
    <div class="spak">KRIGFÖRING: ${esc(A.tactics)}</div>
    <div class="spunits">${ALIEN_ART_TYPES.map((t) => `<div class="spu"><img src="${alienIcon(akey, t, 3)}" alt="">
      <div><b>${A.unitNames[t]}</b> <i>+${A.combat[t]} I STRID${A.up[t]?.hp ? ` · +${A.up[t].hp} % HÄLSA` : ''}${A.up[t]?.heal ? ` · LÄKER ${A.up[t].heal}` : ''}${A.up[t]?.rng ? ` · +${A.up[t].rng} RÄCKVIDD` : ''}${A.up[t]?.mv ? ` · +${A.up[t].mv} RÖRLIGHET` : ''}</i><br>${esc(A.unitDesc[t])}</div></div>`).join('')}</div>
    <details><summary>VAD VI VET OM DEM</summary>${A.lore.map((l) => `<p>${esc(l)}</p>`).join('')}</details>
    ${unlocked ? (isMine ? '<div class="spok">DIN ARMÉ ÄR NU ' + A.name + '</div>' : btn(`${A.icon} TA ÖVER ${A.name}S TEKNIK — BYT FAKTION`, null, 'faction:' + akey, 'amber'))
      : `<div class="spak">BESEGRA ${A.capitalName} FÖR ATT KUNNA TA ÖVER DERAS FAKTION.</div>`}
    ${beatenAliens().includes(akey) ? `<div class="spok">${A.icon} KAN VÄLJAS SOM FAKTION I NYA SPEL</div>` : `<div class="spak">BESEGRA DEM EN GÅNG SÅ KAN DU BÖRJA SOM ${A.name} I ALLA NYA SPEL.</div>`}
  </div>`;
}

function renderPanel() {
  if (!cur || !API) return;
  const el = $('#spacepanel');
  const s = API.s();
  if (!s?.nation) return;
  const ctx = API.ctx();
  const key = cur, B = BODIES[key], b = spaceState(s).bodies[key], D = bodyData(key);
  const A = ALIENS[B.alien];
  const money = API.money;
  if (!D) { el.innerHTML = '<div class="sploading">LADDAR …</div>'; return; }
  const c = countOwned(s, key);
  const got = spaceState(s).relics;
  let h = `<div class="sptabs2"><button data-tab="kropp" class="${tab === 'kropp' ? 'on' : ''}">${B.icon} ${B.name}</button><button data-tab="arter" class="${tab === 'arter' ? 'on' : ''}">\u{1F47D} DE FRÄMMANDE</button><button data-tab="reliker" class="${tab === 'reliker' ? 'on' : ''}">\u{1F3FA} RELIKER ${got.length}/${RELICS.length}</button></div>`;
  if (tab === 'arter') {
    h += `<div class="spintro">Tre främmande arter, en på varje värld, och var och en starkare än den förra. Vi vinner på antal, forskning (rymden, infanteriet, pansaret och flyget gör dina förband starkare) och terräng. Den som tar en arts huvudstad kan ta över dess teknik.</div>`;
    h += alienCard('xhol', ctx) + alienCard('karmin', ctx) + alienCard('vesper', ctx);
    el.innerHTML = h;
    bindPanel();
    return;
  }
  if (tab === 'reliker') {
    el.innerHTML = h + relicsHtml();
    bindPanel();
    return;
  }
  const unlocked = isUnlocked(ctx, key);
  h += `<div class="spstat">
    <div><b style="color:${API.myColor()}">\u{25A0}</b> DINA <b>${c.me}</b> · <b style="color:${A.color}">\u{25A0}</b> ${A.short} <b>${c.alien}</b>${!B.occupied ? ` · FRIA <b>${c.free}</b>` : ''} <span class="spdim">/ ${c.total} TERRITORIER</span></div>
    ${b.landed ? `<div>AVKASTNING: <b>+${b.income.money} \u{1F4B0}</b> <b>+${b.income.rp} \u{1F52C}</b> PER DAG</div>` : ''}
    ${b.landed || b.corps.length ? `<div>RYMDKÅREN: <b>${comp(b.corps)}</b> <span class="spdim">(${b.corps.length} FÖRBAND)</span></div>` : ''}
    ${b.trips.map((t) => `<div class="spamber">\u{1F680} ${t.kind === 'land' ? 'EXPEDITIONEN' : 'FÖRSTÄRKNINGEN'} LANDAR DAG ${t.arrive} (OM ${Math.max(0, t.arrive - ctx.day)} DAGAR)${t.tid ? ' PÅ ' + esc(D.byId.get(t.tid)?.n.toUpperCase()) : ''}</div>`).join('')}
    ${alienLine(key, b, A, ctx, D)}
  </div>`;

  if (!unlocked) {
    h += `<div class="spintro">${esc(B.blurb)}</div><div class="splock">\u{1F512} ${B.needText}<br><span class="spdim">DIN RYMDFORSKNING: NIVÅ ${ctx.research?.space || 0}</span></div>`;
    if (spaceGateLocked()) h += btn(buyLabel(key), null, 'buyspace', 'amber');
  } else if (b.pending) {
    const t = D.byId.get(b.pending.tid);
    const o = ownerOf(s, key, b.pending.tid);
    h += `<div class="spalert">\u{1F680}\u{2694}\u{FE0F} LANDNINGEN VID ${esc(t.n.toUpperCase())}<br>${ALIENS[o].name} FÖRSVARAR YTAN MED ${comp(garOf(s, key, b.pending.tid, ctx.day))}.<br>DIN LANDNINGSSTYRKA: ${comp(b.pending.units)}</div>
      ${btn('\u{2694}\u{FE0F} UTKÄMPA LANDNINGEN (TAKTISK STRID)', null, 'land:tactic', 'warbtn')}${btn('\u{26A1} SNABBSTRID', null, 'land:auto')}`;
  } else if (!b.landed && !b.trips.length) {
    h += `<div class="spintro">${esc(B.blurb)}</div>`;
    h += `<div class="sph">1. VÄLJ STYRKA</div><div class="sppacks">${PACKS.map((p) => {
      const lc = launchCost(ctx, key, p.id);
      return `<div class="sppack ${pack === p.id ? 'on' : ''}" data-pack="${p.id}"><b>${p.name}</b><span>${comp(lc.units)}</span><span>${lc.free ? '\u{1F381} GRATIS – PROVA RYMDEN' : `${money(lc.money)} · ${lc.man} \u{1F9CD}`}</span><i>${esc(p.desc)}</i></div>`;
    }).join('')}</div>`;
    h += `<div class="sph">2. VÄLJ LANDNINGSPLATS PÅ KLOTET</div>`;
    if (spaceGateLocked()) h += btn(buyLabel(key), null, 'buyspace', 'amber');
    else h += btn(`\u{1F680} SKJUT UPP — RESAN TAR ${B.travel} DAGAR`, whyNotLaunch(ctx, key, sel, pack), 'launch', 'amber');
  }

  // det valda territoriet
  if (sel && D.byId.get(sel)) h += terrInfo(key, sel, ctx);
  else if (unlocked && (b.landed || b.trips.length)) h += `<div class="spdim spinfo">KLICKA PÅ ETT TERRITORIUM PÅ KLOTET.</div>`;

  if (b.landed) {
    h += `<div class="sph">FÖRSTÄRKNING FRÅN JORDEN</div><div class="sppacks">${PACKS.map((p) => {
      const pc = packCost(key, p.id);
      return `<div class="sppack ${pack === p.id ? 'on' : ''}" data-pack="${p.id}"><b>${p.name}</b><span>${comp(pc.units)}</span><span>${money(pc.money)} · ${pc.man} \u{1F9CD}</span></div>`;
    }).join('')}</div>${btn(`\u{1F680} SKICKA FÖRSTÄRKNING (${B.travel} DAGAR)`, whyNotReinforce(ctx, key, pack), 'reinforce')}`;
    h += `<div class="spdim spinfo">SEGRAR: ${b.stats.won} · FÖRLUSTER: ${b.stats.lost} · ANFALL AVVÄRJDA: ${b.stats.raidsWon} · TERRITORIER FÖRLORADE: ${b.stats.raidsLost}</div>`;
  }
  el.innerHTML = h;
  bindPanel();
}

function alienLine(key, b, A, ctx, D) {
  const al = b.alien;
  if (al.defeated) return `<div class="spok">${A.icon} ${A.name} ÄR BESEGRAT.</div>`;
  if (key === 'moon') {
    if (!b.landed) return `<div class="spdim">INGEN ANNAN FINNS PÅ MÅNEN … ÄN.</div>`;
    if (!al.arrived) return al.warned ? `<div class="spred">\u{1F4E1} NÅGOT NÄRMAR SIG MÅNEN. FÖRBERED FÖRSVARET.</div>` : `<div class="spdim">\u{1F4E1} RADIOTELESKOPEN LYSSNAR. ALLT ÄR TYST.</div>`;
  } else if (!b.landed) {
    return `<div class="spred">${A.icon} ${A.name} HÅLLER HELA ${BODIES[key].name}.</div>`;
  }
  const cap = al.capital ? D.byId.get(al.capital)?.n.toUpperCase() : '?';
  return `<div class="spred">${A.icon} ${A.name} · ${A.capitalName}: ${esc(cap)} · STYRKA ×${alienPower(API.s(), key, ctx.day).toFixed(2)}</div>`;
}

function terrInfo(key, tid, ctx) {
  const s = API.s(), b = spaceState(s).bodies[key], D = bodyData(key), t = D.byId.get(tid);
  const R = RESOURCES[t.k];
  const o = ownerOf(s, key, tid);
  const y = yieldOf(ctx, key, tid);
  const owner = o === 'me' ? `<b style="color:${API.myColor()}">DITT</b>` : o ? `<b style="color:${ALIENS[o].color}">${ALIENS[o].icon} ${ALIENS[o].name}</b>` : b.work[tid] ? `<b>UTPOST BYGGS (KLAR DAG ${b.work[tid]})</b>` : '<b>FRITT</b>';
  let h = `<div class="spterr">
    <div class="spth">${esc(t.n.toUpperCase())}</div>
    <div class="spdim">${TYPE_SV[t.t] || esc(t.t.toUpperCase())}${t.d ? ` · ${t.d.toLocaleString('sv-SE')} KM` : ''} · ${t.a.toLocaleString('sv-SE')} KM² · ${Math.abs(t.c[1]).toFixed(1)}°${t.c[1] >= 0 ? 'N' : 'S'} ${Math.abs(t.c[0]).toFixed(1)}°${t.c[0] >= 0 ? 'Ö' : 'V'}</div>
    <div>${R.icon} ${R.name}: <b>+${y.money.toFixed(1)} \u{1F4B0} +${y.rp.toFixed(1)} \u{1F52C}</b> PER DAG</div>
    <div class="spdim">${esc(R.why)}</div>
    <div>ÄGARE: ${owner}</div>`;
  const rel = relicAt(key, tid);
  if (rel) h += spaceState(s).relics.includes(rel.id) ? `<div class="spok">${rel.icon} RELIKEN ${rel.name} ÄR DIN</div>` : `<div class="spamber">\u{2728} HÄR FINNS EN RELIK: ${rel.icon} ${rel.name} — TA TERRITORIET</div>`;
  if (o === 'me') {
    h += `<div>GARNISON: <b>${comp(b.gar[tid])}</b></div>`;
    const fc = fortifyCost(key, 'INF');
    h += btn(`\u{1F6E1}\u{FE0F} FÖRSTÄRK GARNISONEN (+${UNIT_ICON.INF}, ${API.money(fc.money)})`, whyNotFortify(ctx, key, tid, 'INF'), 'fortify:INF');
    h += btn(`\u{1F6E1}\u{FE0F} +${UNIT_ICON.TANK} STRIDSVAGN (${API.money(fortifyCost(key, 'TANK').money)})`, whyNotFortify(ctx, key, tid, 'TANK') || (API.hasTanks() ? null : 'KRÄVER FORSKNING I PANSAR'), 'fortify:TANK');
    if (b.corps.length) h += btn('\u{2B07}\u{FE0F} LÄMNA ETT FÖRBAND UR KÅREN HÄR (GRATIS)', null, 'station');
  } else if (o) {
    const gar = garOf(s, key, tid, ctx.day);
    h += `<div>FÖRSVARARE: <b>${comp(gar)}</b> <span class="spdim">(${gar.length} FÖRBAND${b.alien.capital === tid ? ', HUVUDSTADEN' : ''})</span></div>`;
    if (b.landed || b.trips.length || b.pending) {
      const why = whyNotAttack(ctx, key, tid);
      h += btn('\u{2694}\u{FE0F} ANFALL — TAKTISK STRID', why, 'attack:tactic', 'warbtn') + btn('\u{26A1} ANFALL — SNABBSTRID', why, 'attack:auto');
    }
  } else if (b.landed) {
    h += btn(`\u{1F3D7}\u{FE0F} ANLÄGG UTPOST (${API.money(outpostCost(ctx))}, ${OUTPOST.days} DAGAR)`, whyNotOutpost(ctx, key, tid), 'outpost', 'amber');
  }
  h += '</div>';
  return h;
}

function bindPanel() {
  const el = $('#spacepanel');
  for (const p of el.querySelectorAll('[data-pack]')) p.addEventListener('click', () => { pack = p.dataset.pack; renderPanel(); });
  for (const t of el.querySelectorAll('[data-tab]')) t.addEventListener('click', () => { tab = t.dataset.tab; renderPanel(); });
  for (const b of el.querySelectorAll('[data-act]')) b.addEventListener('click', () => act(b.dataset.act));
}

function act(a) {
  const s = API.s(), ctx = API.ctx(), key = cur, B = BODIES[key];
  const fail = (why) => { if (why) API.toast(why, 'red'); };
  const [verb, arg] = a.split(':');
  if (verb === 'buyspace') {
    window.__imperiumSpaceGate?.open(key, () => { placeTabs(); refreshSpace(); });
    return;
  }
  if (verb === 'launch') {
    if (spaceGateLocked()) return act('buyspace');
    const why = launch(ctx, key, sel, pack);
    if (why) return fail(why);
    API.toast(`\u{1F680} ${B.name}: UPPSKJUTNINGEN LYCKADES — LANDNING OM ${B.travel} DAGAR`, 'amber', 7000);
    API.news?.(`\u{1F680} RAKETEN MOT ${B.name} HAR LYFT`);
  } else if (verb === 'reinforce') {
    fail(reinforce(ctx, key, pack));
  } else if (verb === 'outpost') {
    fail(outpost(ctx, key, sel));
  } else if (verb === 'fortify') {
    fail(fortify(ctx, key, sel, arg));
  } else if (verb === 'station') {
    fail(station(s, key, sel));
  } else if (verb === 'attack' || verb === 'land') {
    const landing = verb === 'land';
    const tid = landing ? spaceState(s).bodies[key].pending?.tid : sel;
    if (!tid) return;
    if (!landing) { const why = whyNotAttack(ctx, key, tid); if (why) return fail(why); }
    const setup = battleSetup(ctx, key, tid, landing);
    API.fight(setup, arg === 'tactic', (r) => {
      const out = battleResult(API.ctx(), setup, r);
      const A = ALIENS[setup.alien];
      if (out.won) {
        API.toast(`${B.icon} SEGER! ${out.name.toUpperCase()} ÄR DITT`, 'amber', 7000);
        API.onCapture?.(key, out);
        if (out.defeated) {
          API.toast(`${A.icon} ${A.defeated}`, 'amber', 14000);
          API.toast(`${A.icon} DU KAN NU TA ÖVER ${A.name}S TEKNIK — SE \u{1F47D} DE FRÄMMANDE`, 'amber', 12000);
          rememberBeaten(setup.alien);
          API.toast(`${A.icon} ${A.name} KAN NU VÄLJAS SOM FAKTION I ALLA NYA SPEL`, 'amber', 12000);
          API.news?.(`${A.icon} ${A.name} ÄR BESEGRAT`);
        }
      } else {
        API.toast(landing ? `${B.icon} LANDNINGEN VID ${out.name.toUpperCase()} SLOGS TILLBAKA. SKJUT UPP EN NY EXPEDITION.` : `${B.icon} ANFALLET MOT ${out.name.toUpperCase()} MISSLYCKADES`, 'red', 8000);
      }
      API.renderRes();
      refreshSpace();
    });
    return;
  } else if (verb === 'faction') {
    API.setFaction(arg);
  }
  API.renderRes();
  refreshSpace();
}

// 1.6 RELIKERNA: samlingen med alla tolv, var de finns och vad de ger
function relicsHtml() {
  const s = API.s(), got = spaceState(s).relics;
  const pct = Math.round((relicMul(s) - 1) * 100);
  let h = `<div class="spintro">Tolv reliker ligger på riktiga platser: fyra på månen, fyra på Mars och fyra på Venus. Ta territoriet så är reliken din (✨ på klotet visar var). Varje relik ger +${Math.round(RELIC_BONUS * 100)} % avkastning i hela rymden. Hela samlingen gör dig till RELIKERNAS VÄKTARE: +${Math.round(RELIC_SET.yield * 100)} % till, +${RELIC_SET.rp} \u{1F52C} om dagen och den gyllene glansen på ditt rike.</div>`;
  h += `<div class="sph">SAMLINGEN ${got.length}/${RELICS.length} · +${pct} % I RYMDEN</div><div class="sprelicbar"><div style="width:${Math.round(got.length / RELICS.length * 100)}%"></div></div>`;
  h += '<div class="sprelics">';
  for (const r of RELICS) {
    const has = got.includes(r.id);
    const B = BODIES[r.body], tid = relicTid(r), t = tid && bodyData(r.body)?.byId.get(tid);
    const where = `${B.icon} ${B.name}${t ? ' · ' + esc(t.n.toUpperCase()) : ''}`;
    h += `<div class="sprelic ${has ? 'got' : ''}"><b>${has ? r.icon : '\u{2753}'} ${r.name}</b><i>${where}</i>${has ? esc(r.text) : 'INTE FUNNEN ÄN.'}</div>`;
  }
  h += '</div>';
  if (got.length >= RELICS.length) h += `<div class="spok">\u{1F3DB}\u{FE0F} DU ÄR RELIKERNAS VÄKTARE. DEN GYLLENE GLANSEN KAN VÄLJAS UNDER RIKETS FÄRG.</div>`;
  return h;
}

// ---------------------------------------------------------------- start
export function initSpaceUI(api) {
  API = api;
  mode3d = localStorage.getItem('imperium.space2d') !== '1';
  for (const b of document.querySelectorAll('#spacetabs [data-body]')) {
    b.addEventListener('click', () => { if (b.dataset.body === 'earth') closeSpace(); else openBody(b.dataset.body); });
  }
  $('#space3d').classList.toggle('on', mode3d);
  $('#space3d').addEventListener('click', () => {
    mode3d = !mode3d;
    try { localStorage.setItem('imperium.space2d', mode3d ? '0' : '1'); } catch (e) { /* strunt samma */ }
    $('#space3d').classList.toggle('on', mode3d);
    for (const g of Object.values(globes)) { const got = g.setMode3D(mode3d); if (mode3d && got === false) mode3d = false; }
    showGlobe(cur);
  });
  $('#spacezoomin').addEventListener('click', () => globes[cur]?._zoomBy(1.35));
  $('#spacezoomout').addEventListener('click', () => globes[cur]?._zoomBy(1 / 1.35));
}
export const spaceIsOpen = () => $('#spaceview')?.classList.contains('show');
// testkrokar (tools/check-space.mjs)
export const spaceDebug = {
  globe: () => globes[cur], cur: () => cur,
  select(tid) { sel = tid; if (tid) tab = 'kropp'; globes[cur]?.select(tid); renderPanel(); },
  render: () => renderPanel(),
  tab(t) { tab = t; renderPanel(); },
};
