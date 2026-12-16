// IMPERIUM V5.34 — ljudet: musiken per vy och stridsljuden.
//   • Menyn: krigsrummet. Jordgloben (och rymden): tio episka låtar som turas om (fem syntlåtar + fem AI-låtar).
//     Striden: stridsmusiken med klinch-lagret, som tonas upp när två förband drabbar samman.
//   • Stridsljuden är AI-inspelningar (Stable Audio Open), sex varianter per ljud, som slumpas varje gång.
//   • Allt ligger i assets/ljud/ med ljud.json som innehållsförteckning (tools/ljudpaket.py bygger det).
//     Appen sätter window.IM_LJUD = { bas: '<webbens assets/ljud/>' } och hämtar paketet därifrån, med appens
//     egen kopia som reserv – så nya ljud och ny musik når appen utan ett nytt bygge.
//   • Ljudet startar vid första trycket (webbläsarnas regel). MUSIK- och LJUD-knapparna sparas i localStorage.
const HAR_DOM = typeof window !== 'undefined' && typeof document !== 'undefined';
const CFG = (HAR_DOM && window.IM_LJUD) || {};
const LOKAL = new URL('../assets/ljud/', import.meta.url).href;
const LAME_FORE = 1105;   // mp3-kodarens tystnad i början (sampel), om webbläsaren inte redan tagit bort den

const las = (k) => { try { return localStorage.getItem(k) !== '0'; } catch (e) { return true; } };
const spara = (k, on) => { try { localStorage.setItem(k, on ? '1' : '0'); } catch (e) { /* privat läge */ } };

let ctx = null, musBus = null, sfxBus = null;
let manifest = null, bas = LOKAL, manP = null;
let musikPa = las('imperium.musik'), ljudPa = las('imperium.ljud');
let scenFn = null, scen = null, gen = 0, vantaTill = 0, forsokIgen = 0, klinchTill = 0, klinchNu = false;
let spelar = null;             // { stopp(fade) , klinch(on) }
let globEl = null, globGain = null, globPase = [], globSist = null;
const sfxBuf = new Map();      // fil → Promise<AudioBuffer|null> (stridsljuden ligger kvar)
const musBuf = new Map();      // fil → Promise<AudioBuffer|null> (bara den aktuella vyns slingor)
const strypt = {};             // namn → senaste starttid
const sistVariant = {};
let aktiva = 0;

// ---------------------------------------------------------------- filerna
function hamtaManifest() {
  if (manP) return manP;
  manP = (async () => {
    for (const b of [CFG.bas, LOKAL].filter(Boolean)) {
      try {
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const t = setTimeout(() => ctl?.abort(), 6000);
        const r = await fetch(b + 'ljud.json', { cache: 'no-cache', signal: ctl?.signal });
        clearTimeout(t);
        if (!r.ok && r.status !== 0) continue;   // iPhone: appens egen kopia kan svara med status 0
        manifest = await r.json(); bas = b;
        return manifest;
      } catch (e) { /* nästa källa */ }
    }
    manP = null;   // försök igen nästa gång
    return null;
  })();
  return manP;
}
const adress = (f, b = bas) => b + f + '?v=' + (manifest?.v || 0);
const kallor = (f) => (bas === LOKAL ? [adress(f)] : [adress(f), adress(f, LOKAL)]);
const avkoda = (ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej));   // Safaris äldre form

function hamtaBuf(karta, f) {
  if (!karta.has(f)) {
    karta.set(f, (async () => {
      for (const u of kallor(f)) {
        try {
          const r = await fetch(u);
          // iPhone: Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93).
          if (!r.ok && r.status !== 0) continue;
          const ab = await r.arrayBuffer();
          if (!ab.byteLength) continue;   // status 0 utan innehåll = filen fanns inte
          return await avkoda(ab);
        } catch (e) { /* reserven */ }
      }
      karta.delete(f);
      return null;
    })());
  }
  return karta.get(f);
}

// ---------------------------------------------------------------- start (första trycket)
function tystWav() {
  // 0,05 s tystnad som data-URI: låser upp <audio>-elementet i Safari inom trycket
  const n = 2205, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
  const s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 44100, true); v.setUint32(28, 88200, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true);
  let bin = ''; const u8 = new Uint8Array(b);
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return 'data:audio/wav;base64,' + btoa(bin);
}

function lasUpp() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const master = ctx.createGain(); master.connect(ctx.destination);
      musBus = ctx.createGain(); musBus.gain.value = 0.55; musBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8;
      const komp = ctx.createDynamicsCompressor();   // många skott på en gång ska inte spräcka ljudet
      komp.threshold.value = -14; komp.ratio.value = 4;
      sfxBus.connect(komp); komp.connect(master);
      // ett enda <audio>-element för globlåtarna (strömmas, avkodas inte i minnet), upplåst här i trycket
      globEl = new Audio();
      globEl.crossOrigin = 'anonymous';
      globEl.preload = 'auto';
      globGain = ctx.createGain(); globGain.gain.value = 0;
      ctx.createMediaElementSource(globEl).connect(globGain); globGain.connect(musBus);
      globEl.src = tystWav();
      globEl.play()?.then(() => globEl.pause(), () => {});
      globEl.addEventListener('ended', () => { if (scen === 'glob') spelaGlob(); });
      globEl.addEventListener('error', () => { if (scen === 'glob' && globEl.src.startsWith('http')) globFel(); });
      const tyst = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
      s.buffer = tyst; s.connect(ctx.destination); s.start(0);
    }
    if (ctx.state !== 'running') ctx.resume?.();
    hamtaManifest();
  } catch (e) { console.warn('ljudet kunde inte starta', e); }
}

if (HAR_DOM) {
  for (const h of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(h, lasUpp, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { ctx.suspend?.(); globEl?.pause(); }
    else { ctx.resume?.(); if (scen === 'glob' && globEl?.src.startsWith('http')) globEl.play()?.catch(() => {}); }
  });
}

// ---------------------------------------------------------------- musiken
function tona(g, till, sek) {
  const t = ctx.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(g.gain.value, t);
  g.gain.linearRampToValueAtTime(till, t + sek);
}

function slinga(b, sek, vol) {
  const g = ctx.createGain(); g.gain.value = 0; g.connect(musBus);
  const s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
  // hoppa över kodarens tystnad: om den avkodade filen är längre än slingan ligger tystnaden i början
  const fore = b.duration - sek > 0.01 ? LAME_FORE / b.sampleRate : 0;
  s.loopStart = fore; s.loopEnd = Math.min(b.duration, fore + sek);
  s.connect(g);
  return { s, g, fore, vol };
}

async function startaSlingor(namn, minGen) {
  const m = manifest.musik;
  const bufs = await Promise.all(namn.map((n) => hamtaBuf(musBuf, m[n].f)));
  if (minGen !== gen || bufs.some((b) => !b)) return;
  const sl = namn.map((n, i) => slinga(bufs[i], m[n].sek, n === 'klinch' ? 0 : 1));
  const t = ctx.currentTime + 0.05;
  for (const x of sl) x.s.start(t, x.fore);
  tona(sl[0].g, 1, 1.5);
  const klinchG = sl[1]?.g;
  spelar = {
    stopp(f = 1.2) { for (const x of sl) { tona(x.g, 0, f); try { x.s.stop(ctx.currentTime + f + 0.05); } catch (e) { /* redan stoppad */ } } },
    klinch(on) { if (klinchG) tona(klinchG, on ? 1 : 0, on ? 0.35 : 0.9); },
  };
}

function globFel() {
  // webbens fil gick inte att hämta: appens egen kopia, annars nästa låt
  const lok = globSist && adress(globSist.f, LOKAL);
  if (lok && globEl.src !== lok && bas !== LOKAL) { globEl.src = lok; globEl.play()?.catch(() => {}); return; }
  setTimeout(() => { if (scen === 'glob') spelaGlob(); }, 2000);
}

function spelaGlob() {
  const lista = manifest.musik.glob || [];
  if (!lista.length) return;
  if (!globPase.length) {
    globPase = lista.slice().sort(() => Math.random() - 0.5);
    if (globPase.length > 1 && globPase[0] === globSist) globPase.push(globPase.shift());
  }
  globSist = globPase.shift();
  globEl.src = adress(globSist.f);
  globEl.play()?.catch(() => {});
}

async function byt(ny) {
  const minGen = ++gen;
  const gammal = scen;
  scen = ny;
  if (spelar) { spelar.stopp(); spelar = null; }
  if (gammal === 'glob' && globEl) {
    tona(globGain, 0, 1.2);
    setTimeout(() => { if (scen !== 'glob') globEl.pause(); }, 1300);
  }
  // släpp slingorna som den nya vyn inte behöver (de tar 30–40 MB var i minnet)
  const behov = ny === 'strid' ? ['strid', 'klinch'] : ny === 'meny' ? ['krigsrum'] : [];
  for (const f of [...musBuf.keys()]) if (!behov.some((n) => manifest?.musik?.[n]?.f === f)) musBuf.delete(f);
  if (!ny) return;
  if (!(await hamtaManifest())) {   // inget nät och ingen kopia: försök igen om tio sekunder
    if (minGen === gen) { scen = null; forsokIgen = Date.now() + 10000; }
    return;
  }
  if (minGen !== gen) return;
  const vanta = Math.max(0, vantaTill - ctx.currentTime);   // segerfanfaren får klinga ut först
  if (vanta) { await new Promise((r) => setTimeout(r, vanta * 1000)); if (minGen !== gen) return; }
  if (ny === 'glob') {
    if (!globEl.src.startsWith('http') || globEl.ended) spelaGlob();
    else globEl.play()?.catch(() => {});
    tona(globGain, 1, 2);
  } else if (ny === 'strid') {
    for (const n of ['gevar_skur', 'kulspruta', 'kanon_vagn', 'nedslag_kula', 'explosion_liten', 'explosion_stor', 'robot_flyg']) forladda(n);
    await startaSlingor(['strid', 'klinch'], minGen);
  } else if (ny === 'meny') {
    await startaSlingor(['krigsrum'], minGen);
  }
}

function tick() {
  if (!ctx || ctx.state !== 'running') return;
  let v = null;
  try { v = scenFn?.() || null; } catch (e) { v = null; }
  const ny = musikPa && v ? v.scen : null;
  if (ny !== scen && Date.now() >= forsokIgen) { klinchNu = false; byt(ny); }
  // klinch-lagret hålls uppe två sekunder efter sista skottet, så att det inte fladdrar mellan salvorna
  if (v && v.klinch) klinchTill = ctx.currentTime + 2;
  const k = ctx.currentTime < klinchTill;
  if (k !== klinchNu && spelar) { klinchNu = k; spelar.klinch(k); }
}

// ---------------------------------------------------------------- ljuden
function forladda(namn) {
  if (!manifest || !ctx) return;
  for (const f of manifest.sfx?.[namn] || []) hamtaBuf(sfxBuf, f);
}

function sfx(namn, o = {}) {
  if (!ljudPa || !ctx || ctx.state !== 'running' || !manifest) return;
  const lista = manifest.sfx?.[namn] || (manifest.fx?.[namn] ? [manifest.fx[namn]] : null);
  if (!lista?.length) return;
  const nu = ctx.currentTime;
  if (nu - (strypt[namn] ?? -9) < (o.gap ?? 0.08) || aktiva >= 12) return;
  strypt[namn] = nu;
  let i = Math.floor(Math.random() * lista.length);
  if (lista.length > 1 && i === sistVariant[namn]) i = (i + 1 + Math.floor(Math.random() * (lista.length - 1))) % lista.length;
  sistVariant[namn] = i;
  const bett = nu;
  hamtaBuf(sfxBuf, lista[i]).then((b) => {
    if (!b || !ljudPa || ctx.currentTime - bett > 0.5) return;   // för sent – hellre tyst än ur takt
    const s = ctx.createBufferSource(); s.buffer = b;
    s.playbackRate.value = o.tonhojd ?? (0.94 + Math.random() * 0.12);
    const g = ctx.createGain(); g.gain.value = o.vol ?? 1;
    let ut = g;
    if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); ut = p; }
    s.connect(g); ut.connect(sfxBus);
    aktiva++;
    s.onended = () => { aktiva--; };
    s.start(ctx.currentTime + (o.om || 0));
  });
}

// vapnet per förbandstyp (units.js: INF, MEK, TANK, HELI, JAKT; FLYG = JAKT)
const SKOTT = {
  INF: () => (Math.random() < 0.18 ? 'handgranat' : 'gevar_skur'),
  MEK: () => 'kulspruta',
  TANK: () => 'kanon_vagn',
  HELI: () => (Math.random() < 0.5 ? 'robot_flyg' : 'kulspruta'),
  JAKT: () => 'robot_flyg',
  FLYG: () => 'robot_flyg',
};
const FORDON = new Set(['MEK', 'TANK', 'HELI', 'JAKT', 'FLYG']);

export const ljud = {
  // scenFn() → { scen: 'meny' | 'glob' | 'strid' | null, klinch: bool }
  start(fn) { scenFn = fn; if (HAR_DOM) setInterval(tick, 300); },
  sfx,
  skott(typ, o = {}) {
    if (typ === 'JAKT' || typ === 'FLYG') sfx('jet_forbi', { vol: 0.6, gap: 1.5, pan: o.pan });
    sfx((SKOTT[typ] || SKOTT.INF)(), o);
  },
  // träffen: kulor mot infanteri, smällar mot fordon, en stor explosion när ett fordon går sönder
  traff(typ, dod, o = {}) {
    if (dod) sfx(FORDON.has(typ) ? 'explosion_stor' : 'explosion_liten', { ...o, vol: FORDON.has(typ) ? 0.9 : 0.6 });
    else sfx(FORDON.has(typ) ? 'explosion_liten' : 'nedslag_kula', { ...o, vol: 0.7 });
  },
  fanfar(namn) {   // 'seger' | 'nederlag'
    if (!ctx) return;
    vantaTill = ctx.currentTime + 4.5;
    sfx(namn, { gap: 2, tonhojd: 1, vol: 0.9 });
  },
  get musik() { return musikPa; },
  get ljud() { return ljudPa; },
  setMusik(on) { musikPa = !!on; spara('imperium.musik', musikPa); tick(); },
  setLjud(on) { ljudPa = !!on; spara('imperium.ljud', ljudPa); },
};
if (HAR_DOM) window.__ljud = ljud;
