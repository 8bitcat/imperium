// IMPERIUM-appen: realtidsstriden (webbspelets BattleB) ritad i 3D med Carls Unreal-modeller.
// Carl 2026-11-29: «arbetade om dem så det blev lika de i unreal, så vi fick riktiga modeller.. och animationer».
//
// Webbspelets regler ändras inte: BattleB räknar som förut (förflyttning, räckvidd, skada, skogen, AI) i sina
// 480×270 bildpunkter. Här byts bara bilden:
//   • en WebGL-duk bakom stridsduken visar slagfältet i 3D: marken med väg och skogsdungar, biomets träd, stenar,
//     buskar och hus, soldaterna med skelett och handlingar (springa, sikta, skjuta, falla), stridsvagnen med torn
//     som vrider sig mot målet och jaktplanet i luften. Modellerna kommer ur ImperiumUE (tools/modeller.mjs).
//   • stridsduken blir genomskinlig och ritar bara det man läser: hälsobrickorna, dragrutan och marschlinjerna.
//   • ett tryck på duken räknas om från skärmen till marken (strålen mot markplanet), och ett tryck nära en enhet
//     träffar enheten, även flygplanet uppe i luften.
// Går något fel (ingen WebGL, en modell saknas) ritar BattleB sin vanliga bild.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BattleB } from '../js/battleB.js';
import { BIOMES, drawHpBadge, UNIT_TYPES, isAir, normType } from '../js/units.js';
import { ALIENS } from '../js/space-data.js';
import { ljud } from '../js/ljud.js';

const W = 480, H = 270;          // BattleB:s värld i bildpunkter
const S = 0.15;                  // meter per bildpunkt: slagfältet blir 72 × 40,5 m
const M = 'vendor/modeller/';
const FARG = ['#ff4f4f', '#4fa8ff'];   // samma sidfärger som webbspelet (du röd, fienden blå)
const SKALA = { INF: 1.9 };   // större än verkligheten, som i ett strategispel: de ska synas på en telefon
// flyghöjden: helikoptern lägre än jaktplanet (V5.29: FLYG delades i HELI och JAKT; gamla FLYG räknas som JAKT)
const HOJD = { INF: 0, MEK: 0, TANK: 0, HELI: 5.6, JAKT: 7.5, FLYG: 7.5 };
const MARKFORDON = (typ) => typ === 'MEK' || typ === 'TANK';
// a14: siffrornas duk i HUD_K gånger BattleB:s upplösning; etiketten 3/4 så stor som förr, bredvid förbandet
const HUD_K = 2, ETIKETT = 1.5;
// a7: segerns tider (ms och s): SEGER! kommer efter `band` ms och står `visas` ms, sedan kraven. Stången reses vid
// `stang` s och duken hissas vid `hissa` s.
const SEGER = { band: 450, visas: 1500, stang: 0.45, hissa: 0.95 };
// fraktionernas egna fordon (Carl 12-08: «varje faktion måste få helt egna enheter»): <klass>_<fraktion>
export const KORT = { jarngardet: 'jarn', vintergardet: 'vinter', askgardet: 'ask', stjarnsamvaldet: 'stjarn', skuggkaren: 'skugg', sollegionen: 'sol', vargharen: 'varg' };
const KLASS = { MEK: 'mek', TANK: 'vagn', HELI: 'heli', JAKT: 'jakt' };
// fienden (länder utan fraktion) får en fraktions fordon efter biomet, aldrig samma som dina
const FIENDE = { GRAS: 'jarn', SNO: 'vinter', OKEN: 'sol', DJUNGEL: 'ask', SAVANN: 'sol', TAIGA: 'vinter', HOGLAND: 'stjarn', STEPP: 'varg' };
export const SOLDAT = { jarngardet: 'soldat', vintergardet: 'soldat_vinter', askgardet: 'soldat_ask', stjarnsamvaldet: 'soldat_stjarn',
  // köpfaktionerna (Carl 12-08): deras soldater byts inte mot forskningens modeller – utrustningen är det man köpt
  skuggkaren: 'soldat_skugg', sollegionen: 'soldat_sol', vargharen: 'soldat_varg', xhol: 'soldat_xhol', karmin: 'soldat_karmin', vesper: 'soldat_vesper' };
const EGEN_SOLDAT = new Set(['skuggkaren', 'sollegionen', 'vargharen', 'xhol', 'karmin', 'vesper']);
// de främmande arterna (Carl 12-11: «här får allt vara utomjordiskt.. ska vara egna blendermodeller»): Xholsvärmen
// (månen) och Karminväldet (Mars) har egna modeller rakt igenom: soldat_<art> och <klass>_<art>, ingen forskning byter dem.
// Fienden i rymden känns igen på förbandsnamnen som webbspelet skickar med (BattleA enemyNames), annars på biomet.
// 1.6: Vesperhovet på Venus (soldat_fx_vesper.py, alien_fordon.py vesper_*)
const ARTER = { xhol: 'xhol', karmin: 'karmin', vesper: 'vesper' };
const ART_BIOM = { MANE: 'xhol', MARS: 'karmin', VENUS: 'vesper' };
export function artFor(o, biom) {
  const n = o?.enemyNames?.INF;
  if (n) for (const [k, a] of Object.entries(ALIENS)) if (a.unitNames?.INF === n) return k;
  return ART_BIOM[biom] || null;
}
// Rödvakten är tre meter lång: modellen är 2,1 m som de andra soldaterna och skalas upp en fjärdedel till
// Syravakten (Vesperhovet) är ungefär 2,4 m: modellen är 2,05 m och skalas upp en sjättedel
const SOLDAT_SKALA = { soldat_karmin: 1.25, soldat_vesper: 1.15 };
export const fiendeKort = (biom) => { const f = FIENDE[biom] || 'jarn', min = KORT[window.IMPERIUM?.solo?.faction]; return f === min ? (f === 'jarn' ? 'ask' : 'jarn') : f; };
const NATUR = {
  GRAS: { trad: ['trad_gras_1', 'trad_gras_3', 'trad_gran_1'], buske: ['buske_gras_1', 'buske_gras_2'], sten: ['sten_gras_1', 'sten_gras_2', 'sten_gras_3'], hus: ['hus_gras_1', 'hus_gras_3'], gras: 'gras_gras', rand: [['kulle_gras_1', 0.9]] },
  SNO: { trad: ['trad_sno_1', 'trad_sno_3', 'trad_gran_1'], buske: ['buske_sno_1'], sten: ['sten_sno_1', 'sten_sno_2'], hus: ['hus_sno_1', 'hus_sno_2'], gras: 'gras_sno', rand: [['kulle_sno_1', 0.9]] },
  OKEN: { trad: ['trad_oken_1', 'trad_oken_3', 'trad_akacia_1', 'kaktus_1', 'kaktus_2'], buske: ['buske_oken_1'], sten: ['sten_oken_1', 'sten_oken_2'], hus: ['hus_oken_1', 'hus_oken_2'], gras: 'gras_oken', rand: [['kulle_oken_1', 0.9]] },
  DJUNGEL: { trad: ['trad_djungel_1', 'trad_djungelpalm_1'], buske: ['buske_djungel_1', 'buske_djungel_2'], sten: ['sten_gras_1', 'sten_gras_2'], hus: ['hus_djungel_1'], gras: 'gras_djungel', rand: [['kulle_djungel_1', 0.9]] },
  // V5.30 (Carl 12-09: «nya biomer, modeller för allt»): de nya biomerna med sina egna modeller. Nya modeller läggs in
  // här (och i app/tools/modeller.mjs NATUR) — taktik3d.js och realtidsstriden läser bara den här tabellen.
  //   klippa (valfri): [modell, skala] — stora block som ersätter stenklungan på bergen och står på någon kulle
  //   extra (valfri):  [modell, skala] — biomets småsaker som strös glest på slätten (stockar, rösen, myrtuvor)
  //   rand (valfri):   [modell, skala] — det större som bara står runt fältet (kullar, stenmurar, fållor)
  SAVANN: { trad: ['trad_akacia_1', 'trad_akacia_2', 'baobab_savann_2', 'baobab_savann_1'], buske: ['buske_oken_1', 'gras_savann_1', 'gras_savann_2'], sten: ['sten_oken_1', 'sten_oken_2'], hus: ['lerhydda_savann_1', 'lerhydda_savann_1', 'hus_oken_1'], gras: 'gras_oken',
    klippa: [['kopje_savann_1', 0.55], ['kopje_savann_2', 0.62]], extra: [['termitstack_savann_1', 0.42], ['termitstack_savann_2', 0.42], ['gras_savann_1', 0.7]], rand: [['kopje_savann_1', 0.7], ['baobab_savann_1', 0.5], ['kulle_stepp_1', 0.9]] },
  TAIGA: { trad: ['tall_taiga_2', 'trad_gran_1', 'tall_taiga_1', 'trad_bjork_1'], buske: ['buske_gras_1', 'buske_sno_1'], sten: ['sten_gras_1', 'sten_sno_1', 'sten_gras_3'], hus: ['stuga_taiga_1', 'stuga_taiga_1', 'hus_sno_1'], gras: 'gras_gras',
    klippa: [['bumling_taiga_1', 1.0], ['bumling_taiga_2', 0.9]], extra: [['stock_taiga_1', 0.38], ['stock_taiga_2', 0.38], ['myrtuva_taiga_1', 0.45], ['bumling_taiga_1', 0.45]], rand: [['bumling_taiga_2', 1.1], ['stock_taiga_1', 0.5], ['kulle_gras_1', 0.9]] },
  HOGLAND: { trad: ['trad_gran_1', 'trad_sno_3', 'tall_taiga_2'], buske: ['buske_hogland_1', 'buske_hogland_2', 'buske_gras_2'], sten: ['sten_gras_1', 'sten_gras_2', 'sten_sno_2'], hus: ['stenhus_hogland_1', 'stenhus_hogland_1', 'hus_sno_2'], gras: 'gras_gras',
    klippa: [['klippa_hogland_1', 0.55], ['klippa_hogland_2', 0.55], ['klippa_hogland_3', 0.5]], extra: [['buske_hogland_2', 0.7]], rand: [['stenmur_hogland_1', 0.5], ['klippa_hogland_2', 0.7], ['kulle_hogland_1', 0.9], ['kulle_hogland_2', 0.9]] },
  STEPP: { trad: ['trad_gras_1', 'trad_bjork_1'], buske: ['fjadergras_stepp_1', 'fjadergras_stepp_2', 'buske_gras_1'], sten: ['sten_gras_2', 'sten_gras_3'], hus: ['jurta_stepp_1', 'jurta_stepp_1', 'hus_gras_1'], gras: 'gras_oken',
    extra: [['rose_stepp_1', 0.36], ['fjadergras_stepp_1', 1.0]], rand: [['falla_stepp_1', 0.55], ['rose_stepp_1', 0.5], ['kulle_stepp_1', 0.9], ['kulle_stepp_2', 0.9]] },
  // V5.34 RYMDEN (12-11): månens kristaller och baser, Mars basaltpelare (natur_rymd.py i ImperiumUE). Terrängnamnen i
  // battlemaps.js: MANE 1 KRISTALLER, 6 BAS, 7 KRATERRAND; MARS 1 BASALTPELARE, 2 KLIPPOR, 6 BAS
  MANE: { trad: ['kristall_mane_1', 'kristall_mane_2'], buske: ['kristall_mane_3', 'sten_mane_2'], sten: ['sten_mane_1', 'sten_mane_2'], hus: ['bas_mane_1'], gras: 'grus_mane',
    extra: [['sten_mane_2', 0.6], ['kristall_mane_3', 0.45]], rand: [['kristall_mane_1', 0.45], ['kristall_mane_2', 0.5], ['sten_mane_2', 1.8], ['bas_mane_1', 0.42]] },
  MARS: { trad: ['basalt_mars_1', 'basalt_mars_2'], buske: ['basalt_mars_3', 'sten_mars_2'], sten: ['sten_mars_1', 'sten_mars_2'], hus: ['bas_mars_1'], gras: 'grus_mars',
    extra: [['sten_mars_2', 0.6], ['basalt_mars_3', 0.5]], rand: [['basalt_mars_1', 0.55], ['basalt_mars_2', 0.5], ['sten_mars_2', 1.8], ['bas_mars_1', 0.42]] },
  // 1.6 VENUS (natur_venus.py): svavelkristaller, lavapelare, basaltklippor och tryckkupolbasen. Terrängnamnen i
  // battlemaps.js: 1 SVAVELKRISTALLER, 2 KLIPPOR, 6 TRYCKKUPOL, 7 SLUTTNING, 9 LAVABLOCK, 11 BAS
  VENUS: { trad: ['kristall_venus_1', 'kristall_venus_2'], buske: ['lavapelare_venus_1', 'kristall_venus_3'], sten: ['sten_venus_1', 'sten_venus_2'], hus: ['bas_venus_1'], gras: 'grus_venus',
    klippa: [['klippa_venus_1', 0.45]], extra: [['sten_venus_2', 0.6], ['kristall_venus_3', 0.45], ['lavapelare_venus_1', 0.45]],
    rand: [['kristall_venus_1', 0.45], ['lavapelare_venus_2', 0.5], ['sten_venus_2', 1.8], ['bas_venus_1', 0.42]] },
};

const varld = (x, y, h = 0) => new THREE.Vector3((x - W / 2) * S, h, (y - H / 2) * S);
const bv = ([x, y, z]) => new THREE.Vector3(x, z, -y);   // Blender (Z upp) → glTF/three (Y upp)
function slump(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------- modellerna
const loader = new GLTFLoader();
const glbCache = new Map(), jsonCache = new Map();
const glb = (p) => { if (!glbCache.has(p)) glbCache.set(p, loader.loadAsync(M + p)); return glbCache.get(p); };
const manifest = (n) => { if (!jsonCache.has(n)) jsonCache.set(n, fetch(`${M}${n}/manifest.json`).then((r) => r.json())); return jsonCache.get(n); };

// slår ihop alla nät i en grupp till ett nät per material (en stridsvagn är annars hundratals bandlänkar)
function baka(rot) {
  rot.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(rot.matrixWorld).invert();
  const hinkar = new Map();
  rot.traverse((m) => {
    if (!m.isMesh) return;
    let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const mat = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    g.applyMatrix4(mat);
    if (mat.determinant() < 0) {   // speglad del: vänd trianglarna
      const p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i += 3) for (const a of [p, n]) { const t = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)]; a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, ...t); }
    }
    const nyckel = m.material.name || m.material.uuid;
    if (!hinkar.has(nyckel)) hinkar.set(nyckel, { mat: m.material, geos: [] });
    hinkar.get(nyckel).geos.push(g);
  });
  const ut = new THREE.Group();
  for (const { mat, geos } of hinkar.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    ut.add(mesh);
  }
  return ut;
}

async function delar(namn) {
  const m = await manifest(namn);
  const out = {};
  await Promise.all(m.parts.filter((p) => p.part !== 'landstall').map(async (p) => {   /* landstället kopieras inte */ out[p.part] = { scene: (await glb(`${namn}/${p.file}`)).scene, pivot: p.pivot_model, bounds: p.bounds_model }; }));
  return { m, d: out };
}

// största vågräta mått (meter) – varje modell skalas till sin storlek på slagfältet
const matt = (m) => { const b = m.bounds_model; return b ? Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1]) : 8; };

// markfordonen (stridsvagnen, Skynets bandvagn, svävartanken, landkryssaren): skrov/kropp + hjul + band bakas
// ihop, tornet och kanonen vrids för sig (landkryssaren har inget torn)
const vagnCache = new Map();
function vagnMall(namn) {
  if (vagnCache.has(namn)) return vagnCache.get(namn);
  const p = (async () => {
    const { m, d } = await delar(namn);
    const skrov = new THREE.Group();
    skrov.add((d.skrov || d.kropp).scene.clone());
    for (const [typ, lista] of Object.entries(m.hjul || {})) {
      if (!d[typ]) continue;
      for (const pos of lista) { const h = d[typ].scene.clone(); h.position.copy(bv(pos)); skrov.add(h); }
    }
    if (m.band && d.bandlank) {
      const xz = m.band.xz;
      for (const y of m.band.y) {
        for (let i = 0; i < xz.length; i++) {
          const a = xz[i], b = xz[(i + 1) % xz.length];
          const l = d.bandlank.scene.clone();
          l.position.copy(bv([a[0], y, a[1]]));
          l.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
          skrov.add(l);
        }
      }
    }
    // svävarna: några modeller är byggda redan svävande (bounds.min över marken) – lyft bara resten
    const t = { skrov: baka(skrov), langd: matt(m), svav: m.svav ? Math.max(0.001, (m.svav_hojd || 0.6) - Math.max(0, m.bounds_model?.min?.[2] || 0)) : 0 };
    if (d.torn && d.kanon) {
      t.torn = baka(d.torn.scene.clone());
      t.kanon = baka(d.kanon.scene.clone());
      t.tornPos = bv(m.torn_pivot || d.torn.pivot);
      t.kanonPos = bv(m.kanon_pivot || d.kanon.pivot);
      t.mynning = (m.mynning_x ? m.mynning_x - (m.kanon_pivot || d.kanon.pivot)[0] : d.kanon.bounds?.max[0]) || 5;
    } else {
      const b = m.bounds_model;   // utan torn: skjuter från fören
      t.fore = new THREE.Vector3(b.max[0], (b.min[2] + b.max[2]) / 2, 0);
    }
    return t;
  })();
  vagnCache.set(namn, p);
  return p;
}
async function nyVagn(namn, sida) {
  const t = await vagnMall(namn);
  const rot = new THREE.Group();
  rot.add(lagfarg(t.skrov.clone(), sida));
  const v = { rot, mynning: t.mynning, fore: t.fore, svav: t.svav, langd: t.langd };
  if (t.torn) {
    v.torn = new THREE.Group(); v.torn.position.copy(t.tornPos); v.torn.add(lagfarg(t.torn.clone(), sida));
    v.kanon = new THREE.Group(); v.kanon.position.copy(t.kanonPos).sub(t.tornPos); v.kanon.add(lagfarg(t.kanon.clone(), sida));
    v.torn.add(v.kanon);
    rot.add(v.torn);
  }
  return v;
}

// flygarna. Jaktplanet: kropp, huv, höjdroder (speglat), robotarna på balkarna, dysorna. Helikoptern, gunshipen och
// drönaren: kroppen + det som snurrar (rotorer, propellrar) enligt manifestets «snurr» (axel, varv per sekund)
const luftCache = new Map();
function luftMall(namn) {
  if (luftCache.has(namn)) return luftCache.get(namn);
  const p = (async () => {
    const { m, d } = await delar(namn);
    const g = new THREE.Group();
    g.add(d.kropp.scene.clone());
    const satt = (del, pos, spegla) => { if (!d[del]) return; const o = d[del].scene.clone(); o.position.copy(bv(pos)); if (spegla) { o.position.z *= -1; o.scale.z = -1; } g.add(o); };
    if (namn === 'jaktplan') {
      satt('huv', m.huv_pivot || d.huv.pivot);
      satt('hojdroder', m.hojd_pivot || d.hojdroder.pivot);
      satt('hojdroder', m.hojd_pivot || d.hojdroder.pivot, true);
      for (const b of m.balkar || []) satt('robot', b);
      for (const b of m.dysor || []) satt('dysa', b);
    }
    const delMall = {};
    const snurr = (m.snurr || []).filter((s) => d[s.del]).map((s) => ({
      mall: (delMall[s.del] ||= baka(d[s.del].scene.clone())), pos: bv(s.pos), axel: bv(s.axel).normalize(), fart: (s.varv || 5) * Math.PI * 2,
    }));
    return { kropp: baka(g), snurr, mitt: m.mittlinje_z || 2, langd: matt(m) };
  })();
  luftCache.set(namn, p);
  return p;
}
async function nyFlygare(namn, sida) {
  const t = await luftMall(namn);
  const inre = new THREE.Group();
  inre.position.y = -t.mitt;
  inre.add(lagfarg(t.kropp.clone(), sida));
  const snurr = t.snurr.map((s) => {
    const nav = new THREE.Group(); nav.position.copy(s.pos); nav.add(lagfarg(s.mall.clone(), sida));
    inre.add(nav);
    return { nav, axel: s.axel, fart: s.fart };
  });
  const rot = new THREE.Group(); rot.add(inre);
  return { rot, snurr, langd: t.langd };
}

// generationerna: forskningssteget i varje militär gren väljer modell (Carl 2026-11-29: «olika stridsvagnar och
// gubbar beroende på ju mer man forskat fram»). null = grundmodellen (fraktionens soldat, vintervagnen i snön).
// Stegen följer forskningens namn: exoskelett → Stjärnsamväldets soldat, «Autonomous Infantry Squads» → stridsroboten,
// «Unmanned Ground Vehicles» → Skynets bandvagn, «Rail-Tanks» → svävartanken med rälskanon, «Walker Assault
// Platforms» → landkryssaren, «Jet Fighter Fleets» → jaktplanet, gunshipen, «Autonomous Air Fleets» → drönaren.
// Fiendeländerna forskar inte i spelet och får grundmodellerna (helikoptern i luften).
// V5.29 (12-08): fordonen är fraktionens egna (mek/vagn/heli/jakt_<fraktion>). Forskningen byter dem bara i sista
// steget: «Walker Assault Platforms» → landkryssaren, «Autonomous Air Fleets» → drönaren. Köpfaktionerna behåller sina.
const GREN = { INF: 'infantry', MEK: 'tanks', TANK: 'tanks', HELI: 'aircraft', JAKT: 'aircraft', FLYG: 'aircraft' };
const GEN = {
  INF: [[6, 'soldat_skynet'], [4, 'soldat_stjarn'], [0, null]],
  MEK: [[0, null]],
  TANK: [[7, 'landkryssare'], [0, null]],
  HELI: [[0, null]],
  JAKT: [[7, 'skynet_dronare'], [0, null]],
};
// storleken på slagfältet (största vågräta mått i meter, större än verkligheten så att de syns på en telefon)
const STORLEK = { stridsvagn: 6, stridsvagn_vinter: 6, skynet_vagn: 6, svavartank: 6.2, landkryssare: 9, jaktplan: 6.2, helikopter: 6.6, gunship: 9.5, skynet_dronare: 4.6 };
const KLASS_STORLEK = { mek: 5.2, vagn: 6.2, heli: 6.8, jakt: 6.6 };
const storlek = (namn) => STORLEK[namn] || KLASS_STORLEK[namn.split('_')[0]] || 6;
// spårljusets färg: Skynets maskiner skjuter rött, Stjärnsamväldets cyan
const ELD = { soldat_skynet: 0xff4a3a, skynet_vagn: 0xff4a3a, skynet_dronare: 0xff4a3a, soldat_stjarn: 0x8ff6ff, svavartank: 0x8ff6ff, landkryssare: 0x8ff6ff };
const eld = (namn, typ) => ELD[namn] ?? (namn.endsWith('_stjarn') || namn.endsWith('_xhol') ? 0x8ff6ff : namn.endsWith('_karmin') ? (typ === 'INF' ? 0xffc04a : 0xff6a2a) : namn.endsWith('_vesper') ? (typ === 'TANK' ? 0xffd23a : 0xb6ff3a) : typ === 'INF' ? 0xffd24f : MARKFORDON(typ) ? 0xffa23c : 0xff7a3c);
const forskat = (typ) => window.IMPERIUM?.solo?.nation?.research?.[GREN[typ]] || 0;
// mallen för en enhetstyp: soldat, markfordon eller flygare
export const mallFor = (typ) => (typ === 'INF' ? soldatMall : MARKFORDON(typ) ? vagnMall : luftMall);
// vilken modell: din forskning och fraktion för dina, biomets fraktion för fienden
export function modellFor(typ, sida, soldat, fiende) {
  typ = normType(typ);
  const f = window.IMPERIUM?.solo?.faction;
  const art = sida === 0 ? ARTER[f] : ARTER[fiende];
  if (art) return typ === 'INF' ? `soldat_${art}` : `${KLASS[typ] || 'vagn'}_${art}`;
  // VINTEROFFENSIVEN (vinter.js, apprapporten s9): vinterdräkten klär dina förband i Vintergardets modeller
  if (sida === 0 && window.__imperiumDrakt === 'vinter') return typ === 'INF' ? 'soldat_vinter' : `${KLASS[typ] || 'vagn'}_vinter`;
  if (typ === 'INF') {
    if (sida === 0 && EGEN_SOLDAT.has(f)) return soldat[0];
    const n = sida === 0 ? GEN.INF.find(([min]) => forskat('INF') >= min)?.[1] : null;
    return n || soldat[sida];
  }
  if (sida === 0 && !EGEN_SOLDAT.has(f)) { const n = (GEN[typ] || []).find(([min]) => forskat(typ) >= min)?.[1]; if (n) return n; }
  return `${KLASS[typ] || 'vagn'}_${sida === 0 ? (KORT[f] || 'jarn') : fiende}`;
}

// soldaterna: skelett + handlingar
const soldatCache = new Map();
const soldatMall = (namn) => { if (!soldatCache.has(namn)) soldatCache.set(namn, glb(`${namn}/${namn}.glb`)); return soldatCache.get(namn); };

// lagets färg på det som heter Team i Blender (armbindeln, hjälmmärket, vagnens nummerplåt)
const lagMat = [new Map(), new Map()];
function lagfarg(obj, sida) {
  obj.traverse((m) => {
    if (!m.isMesh) return;
    const byt = (mat) => {
      if (mat.name !== 'Team') return mat;
      if (!lagMat[sida].has(mat.uuid)) { const c = mat.clone(); c.color = new THREE.Color(FARG[sida]); c.emissive = new THREE.Color(FARG[sida]).multiplyScalar(0.25); lagMat[sida].set(mat.uuid, c); }
      return lagMat[sida].get(mat.uuid);
    };
    m.material = Array.isArray(m.material) ? m.material.map(byt) : byt(m.material);
    m.castShadow = true;
  });
  return obj;
}

// naturen: en InstancedMesh per material och modell
const naturCache = new Map();
const naturMall = (n) => { if (!naturCache.has(n)) naturCache.set(n, glb(`${n}/${n}.glb`).then((g) => baka(g.scene))); return naturCache.get(n); };
async function instanser(scen, namn, matriser, skugga = true) {
  if (!matriser.length) return;
  const mall = await naturMall(namn);
  for (const mesh of mall.children) {
    const im = new THREE.InstancedMesh(mesh.geometry, mesh.material, matriser.length);
    matriser.forEach((mx, i) => im.setMatrixAt(i, mx));
    im.castShadow = skugga; im.receiveShadow = true;
    scen.add(im);
  }
}
const mx = (x, y, z, rot, s) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(s, s, s));

// ---------------------------------------------------------------- duken
let renderer = null, glDuk = null;
function duk(bcanvas) {
  let wrap = bcanvas.parentElement;
  if (!wrap.classList.contains('b3wrap')) {
    wrap = document.createElement('div');
    wrap.className = 'b3wrap';
    bcanvas.before(wrap);
    wrap.appendChild(bcanvas);
  }
  if (!renderer) {
    glDuk = document.createElement('canvas');
    glDuk.className = 'b3gl';
    renderer = new THREE.WebGLRenderer({ canvas: glDuk, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
  }
  if (glDuk.parentElement !== wrap) wrap.prepend(glDuk);
  return wrap;
}

// marken: biomets färg med strån, vägen och skogsdungarna, ritad i fyra gånger BattleB:s upplösning
function markTextur(b, B) {
  const k = 4, c = document.createElement('canvas');
  c.width = W * k; c.height = H * k;
  const g = c.getContext('2d');
  g.fillStyle = B.ground; g.fillRect(0, 0, c.width, c.height);
  const r = slump(7);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? B.ground2 : B.tuft; g.globalAlpha = 0.35 + r() * 0.4; g.fillRect(r() * c.width, r() * c.height, 2 + r() * 7, 2 + r() * 3); }
  g.globalAlpha = 1;
  for (const f of b.forests) {
    g.fillStyle = B.ground2; g.globalAlpha = 0.85;
    g.beginPath(); g.ellipse((f.x + f.w / 2) * k, (f.y + f.h / 2) * k, (f.w / 2 + 10) * k, (f.h / 2 + 8) * k, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = B.tuft; g.globalAlpha = 0.35;
    g.beginPath(); g.ellipse((f.x + f.w / 2) * k, (f.y + f.h / 2) * k, (f.w / 2) * k, (f.h / 2) * k, 0, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  const vag = (bredd, farg) => {
    g.strokeStyle = farg; g.lineWidth = bredd * k; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-20 * k, b.road[0].y * k);
    for (const p of b.road) g.lineTo((p.x + 12) * k, p.y * k);
    g.lineTo((W + 20) * k, b.road[b.road.length - 1].y * k); g.stroke();
  };
  vag(19, B.roadEdge); vag(13, B.road);
  g.strokeStyle = B.roadEdge; g.globalAlpha = 0.35; g.lineWidth = 1.2 * k; g.setLineDash([6 * k, 7 * k]);
  g.beginPath(); for (const p of b.road) g.lineTo((p.x + 12) * k, p.y * k); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function brusTextur(B) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = B.ground; g.fillRect(0, 0, 256, 256);
  const r = slump(3);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? B.ground2 : B.tuft; g.globalAlpha = 0.3 + r() * 0.4; g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30);
  return t;
}
// ett mjukt, lite tuggat rökmoln (vitt; färgen sätts per moln), ritas en gång och delas
let _rok = null;
function rokTextur() {
  if (_rok) return _rok;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = slump(11);
  for (let i = 0; i < 9; i++) {
    const x = 64 + (r() - 0.5) * 44, y = 64 + (r() - 0.5) * 44, rad = 22 + r() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  _rok = new THREE.CanvasTexture(c); _rok.colorSpace = THREE.SRGBColorSpace;
  return _rok;
}

// ---------------------------------------------------------------- en strid
class Vy {
  constructor(b) {
    this.b = b;
    this.klar = false;
    this.borta = false;
    this.vis = new Map();
    this.doende = [];
    this.fx = [];
    this.forra = null;
    this.ray = new THREE.Raycaster();
    this.mark = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    // a7 SEGERÖGONBLICKET: när sista fienden faller väntar kraven tills segern har synts på slagfältet
    const slut = b.o?.onEnd;
    if (b.o) b.o.onEnd = (r) => this.slutet(r, slut);
    this.bygg().then(() => { if (!this.borta) { this.klar = true; this.wrap.classList.add('b3on'); } })
      .catch((e) => { console.warn('3D-striden kunde inte byggas, ritar 2D', e); this.trasig = true; });
  }

  async bygg() {
    const b = this.b, nyckel = b.o.biome in BIOMES ? b.o.biome : 'GRAS', B = BIOMES[nyckel], N = NATUR[nyckel];
    this.wrap = duk(b.canvas);
    const scen = this.scen = new THREE.Scene();
    scen.background = new THREE.Color(B.sky);
    scen.fog = new THREE.Fog(B.sky, 75, 170);
    this.kam = new THREE.PerspectiveCamera(34, W / H, 0.5, 400);
    this.kam.position.set(0, 47, 44);
    this.kam.lookAt(0, 0, 2.5);
    scen.add(new THREE.HemisphereLight(new THREE.Color(B.sky), new THREE.Color(B.ground).multiplyScalar(0.6), 1.5));
    const sol = new THREE.DirectionalLight(0xfff1d8, 2.6);
    sol.position.set(-30, 55, 25);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -46, right: 46, top: 34, bottom: -34, near: 10, far: 140 });
    sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
    scen.add(sol);

    // marken: slagfältet med väg och dungar, runt om biomets mark
    const falt = new THREE.Mesh(new THREE.PlaneGeometry(W * S, H * S), new THREE.MeshStandardMaterial({ map: markTextur(b, B), roughness: 0.95 }));
    falt.rotation.x = -Math.PI / 2; falt.receiveShadow = true; scen.add(falt);
    const ute = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: brusTextur(B), roughness: 1 }));
    ute.rotation.x = -Math.PI / 2; ute.position.y = -0.02; ute.receiveShadow = true; scen.add(ute);

    // naturen: BattleB:s dungar, stenar och hus på sina platser, och mer runt slagfältet
    const r = slump((b.o.seed || 11) * 7 + 3);
    const val = (l) => l[Math.floor(r() * l.length)];
    const grupp = {};
    const lagg = (namn, m) => (grupp[namn] ||= []).push(m);
    for (const f of b.forests) for (const t of f.trees) { const p = varld(t.x + 8, t.y + 14); lagg(val(N.trad), mx(p.x, 0, p.z, r() * 6.3, 0.42 + r() * 0.16)); }
    for (const f of b.forests) for (let i = 0; i < 3; i++) { const p = varld(f.x + r() * f.w, f.y + r() * f.h); lagg(val(N.buske), mx(p.x, 0, p.z, r() * 6.3, 0.7 + r() * 0.4)); }
    for (const s of b.rocks) { const p = varld(s.x, s.y); lagg(val(N.sten), mx(p.x, 0, p.z, r() * 6.3, s.s * S * 1.1)); }
    for (const h of b.houses) { const p = varld(h.x + 12, h.y + 14); lagg(val(N.hus), mx(p.x, 0, p.z, (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.3, 0.5)); }
    // en skogsrand runt slagfältet (inte framför kameran, där den skulle skymma)
    for (let i = 0; i < 70; i++) {
      const sida = Math.floor(r() * 3);
      let x, z;
      if (sida === 0) { x = (r() - 0.5) * 110; z = -H * S / 2 - 3 - r() * 22; }
      else { x = (sida === 1 ? -1 : 1) * (W * S / 2 + 3 + r() * 18); z = (r() - 0.5) * (H * S + 30); }
      if (N.rand && r() < 0.15) { const [rn, rs] = val(N.rand); lagg(rn, mx(x, 0, z, r() * 6.3, rs)); continue; }
      lagg(r() < 0.75 ? val(N.trad) : val(N.buske), mx(x, 0, z, r() * 6.3, 0.45 + r() * 0.2));
    }
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 110, z = (r() - 0.5) * 70; if (Math.abs(x) < W * S / 2 && Math.abs(z) < H * S / 2) continue; lagg(val(N.sten), mx(x, 0, z, r() * 6.3, 0.8 + r())); }
    const gras = [];
    for (let i = 0; i < 260; i++) { const p = varld(r() * W, r() * H); gras.push(mx(p.x, 0, p.z, r() * 6.3, 0.8 + r() * 0.6)); }
    await Promise.all([
      ...Object.entries(grupp).map(([n, l]) => instanser(scen, n, l)),
      instanser(scen, N.gras, gras, false),
    ]);

    // enheterna: din fraktions soldat, fiendens efter biomet; vintervagnen i snön
    const min = SOLDAT[window.IMPERIUM?.solo?.faction] || 'soldat';
    this.soldat = [min, nyckel === 'SNO' ? 'soldat_vinter' : (min === 'soldat' ? 'soldat_stjarn' : 'soldat')];
    this.fiende = artFor(b.o, nyckel) || fiendeKort(nyckel);
    const behov = new Set(b.units.map((u) => `${normType(u.type)}:${this.modell(u.type, u.side)}`));
    await Promise.all([...behov].map((k) => { const [typ, n] = k.split(':'); return mallFor(typ)(n); }));
    for (const u of b.units) await this.skapa(u);
    this.ringGeo = new THREE.RingGeometry(0.95, 1.2, 28).rotateX(-Math.PI / 2);
    this.ringar(b.units);
    // a14 (apprapporten 12-21): siffrorna i dubbel upplösning, mindre och bredvid förbanden (se hud())
    this.hk = HUD_K;
    b.canvas.width = W * HUD_K; b.canvas.height = H * HUD_K;
  }

  ringar(units) {
    for (const u of units) {
      const v = this.vis.get(u);
      if (!v || v.ring) continue;
      v.ring = new THREE.Mesh(this.ringGeo || new THREE.RingGeometry(0.95, 1.2, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: FARG[u.side], transparent: true, opacity: 0.6, depthWrite: false }));
      v.ring.position.y = 0.04;
      v.ring.scale.setScalar(u.type === 'INF' ? 2.6 : 3.3);
      v.mark.add(v.ring);
    }
  }

  // vilken modell enheten får: din forskning för dina, grundmodellen för fienden
  modell(typ, sida) { return modellFor(typ, sida, this.soldat, this.fiende || 'jarn'); }

  async skapa(u) {
    const namn = this.modell(u.type, u.side);
    const typ = normType(u.type);
    const v = { typ, namn, eld: eld(namn, typ), hojd: HOJD[typ] || 0, sida: u.side, rot: new THREE.Group(), mark: new THREE.Group(), riktning: u.side === 0 ? 0 : Math.PI, fx: u.x, fy: u.y, cd: u.cd, hp0: u.hp || 10 };
    v.rot.add(v.mark);
    if (u.type === 'INF') {
      const mall = await soldatMall(namn);
      v.man = [];
      const plats = [[0.7, 0], [-0.9, 1.4], [-0.9, -1.4]];
      for (const [px, pz] of plats) {
        const o = lagfarg(SkeletonUtils.clone(mall.scene), u.side);
        o.traverse((m) => { if (m.isMesh) m.frustumCulled = false; });
        o.position.set(px, 0, pz);
        o.scale.setScalar(SKALA.INF * (SOLDAT_SKALA[namn] || 1));
        const mixer = new THREE.AnimationMixer(o);
        const akt = {};
        for (const c of mall.animations) akt[c.name] = mixer.clipAction(c);
        for (const k of ['skjut', 'falla_fram', 'falla']) if (akt[k]) { akt[k].setLoop(THREE.LoopOnce, 1); akt[k].clampWhenFinished = true; }
        const s = { o, mixer, akt, nu: null, dod: false };
        this.spela(s, 'sta', 0, Math.random());
        v.man.push(s);
        v.rot.add(o);
      }
    } else if (MARKFORDON(typ)) {
      const t = await nyVagn(namn, u.side);
      t.skala = Math.min(storlek(namn), (this.tak || 99) * (typ === 'MEK' ? 0.9 : 1)) / t.langd;   // tak: TAKTIK-rutan är 5 m
      t.rot.scale.setScalar(t.skala);
      v.vagn = t; v.rot.add(t.rot);
    } else {
      const f = await nyFlygare(namn, u.side);
      f.rot.scale.setScalar(Math.min(storlek(namn), (this.tak || 99) * 1.1) / f.langd);
      // TAKTIK-striden har en egen flyghöjd (this.flyg): helikoptern flyger lägre än planet där också
      v.hojd = this.flyg != null ? this.flyg * (typ === 'HELI' ? 0.75 : 1) : v.hojd;
      v.plan = new THREE.Group(); v.plan.add(f.rot); v.plan.position.y = v.hojd;
      v.snurr = f.snurr;
      v.rot.add(v.plan);
    }
    v.rot.position.copy(varld(u.x, u.y));
    v.rot.rotation.y = v.riktning;
    this.scen.add(v.rot);
    this.vis.set(u, v);
    return v;
  }

  spela(s, namn, fade = 0.2, start) {
    if (s.nu === namn || !s.akt[namn]) return;
    const ny = s.akt[namn];
    ny.reset();
    if (start != null) ny.time = start * ny.getClip().duration;
    ny.play();
    if (s.nu && s.akt[s.nu]) s.akt[s.nu].crossFadeTo(ny, fade, false);
    s.nu = namn;
  }

  // mynningsblixt, spårljus och träffar
  skott(fran, till, farg, tjock, liv = 0.12) {
    const d = new THREE.Vector3().subVectors(till, fran), l = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(tjock, tjock, l, 5, 1, true), new THREE.MeshBasicMaterial({ color: farg, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    this.scen.add(m);
    this.fx.push({ o: m, liv, max: liv, typ: 'skott' });
    const bl = new THREE.Mesh(new THREE.SphereGeometry(tjock * 4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    bl.position.copy(fran); this.scen.add(bl);
    this.fx.push({ o: bl, liv: 0.08, max: 0.08, typ: 'blixt' });
  }
  small(p, stor) {
    const eld = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    eld.position.copy(p); this.scen.add(eld);
    this.fx.push({ o: eld, liv: 0.6, max: 0.6, typ: 'eld', stor });
    const ljus = new THREE.PointLight(0xff9a3c, 60 * stor, 14 * stor);
    ljus.position.copy(p).y += 1.5; this.scen.add(ljus);
    this.fx.push({ o: ljus, liv: 0.5, max: 0.5, typ: 'ljus', styrka: 60 * stor });
    // röken: mjuka moln som vänder sig mot kameran (förr massiva klot, som såg ut som svarta bollar)
    for (let i = 0; i < 6 * stor; i++) {
      const gra = 0.42 + Math.random() * 0.18;
      const rok = new THREE.Sprite(new THREE.SpriteMaterial({ map: rokTextur(), color: new THREE.Color(gra, gra * 0.97, gra * 0.93), transparent: true, opacity: 0, depthWrite: false, rotation: Math.random() * Math.PI * 2 }));
      rok.position.copy(p).add(new THREE.Vector3((Math.random() - 0.5) * stor * 1.5, 0.6, (Math.random() - 0.5) * stor * 1.5));
      rok.scale.setScalar((1.2 + Math.random() * 1.2) * Math.max(0.6, stor));
      this.scen.add(rok);
      const liv = 1.8 + Math.random();
      this.fx.push({ o: rok, liv, max: liv, typ: 'rok', upp: 0.8 + Math.random() * 0.8 });
    }
  }

  uppdatera(t) {
    const b = this.b;
    const dt = this.forra == null ? 0.016 : Math.min(0.06, (t - this.forra) / 1000);
    this.forra = t;
    const levande = new Set(b.units);
    for (const u of b.units) {
      const v = this.vis.get(u);
      if (!v) { if (!this.skapas?.has(u)) { (this.skapas ||= new Set()).add(u); this.skapa(u).then(() => this.ringar([u])); } continue; }
      const dx = u.x - v.fx, dy = u.y - v.fy;
      const rorlig = Math.hypot(dx, dy) > 0.02;
      v.fx = u.x; v.fy = u.y;
      const pos = varld(u.x, u.y);
      v.rot.position.x = pos.x; v.rot.position.z = pos.z;
      // riktningen: mot målet när enheten skjuter, annars dit den går
      let mal = null;
      if (u.target && u.target.hp > 0) mal = Math.atan2(-(u.target.y - u.y), u.target.x - u.x);
      else if (rorlig) mal = Math.atan2(-dy, dx);
      const sikta = u.target && Math.hypot(u.target.x - u.x, u.target.y - u.y) <= (UNIT_TYPES[normType(u.type)]?.range || 74) + 1;
      if (mal != null && (rorlig || !v.vagn)) {
        let d = mal - v.riktning; d = Math.atan2(Math.sin(d), Math.cos(d));
        v.riktning += d * Math.min(1, dt * (isAir(u.type) ? 3 : 7));
        if (v.plan) v.plan.rotation.x = THREE.MathUtils.lerp(v.plan.rotation.x, -Math.sign(d) * Math.min(0.7, Math.abs(d)), dt * 4);
      }
      v.rot.rotation.y = v.riktning;
      const skot = u.cd > v.cd + 100;   // BattleB sätter cd = 800 när enheten skjuter
      v.cd = u.cd;
      const tpos = u.target ? varld(u.target.x, u.target.y, (this.vis.get(u.target)?.hojd ?? HOJD[normType(u.target.type)] ?? 0) + 1.8) : null;
      if (v.man) {
        const kvar = Math.max(1, Math.ceil(3 * u.hp / v.hp0));
        v.man.forEach((s, i) => {
          if (s.dod) return;
          if (i >= kvar) { s.dod = true; this.spela(s, s.akt.falla_fram ? 'falla_fram' : 'falla', 0.1); s.dodT = 0; return; }
          if (skot && tpos && (i === 0 || Math.random() < 0.6)) {
            this.spela(s, 'skjut', 0.05); s.akt.skjut && (s.akt.skjut.reset().play());
            const fran = s.o.localToWorld(new THREE.Vector3(0.75, 1.4, 0)).clone();
            this.skott(fran, tpos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0, (Math.random() - 0.5) * 0.8)), v.eld, 0.03);
          } else if (rorlig) this.spela(s, 'spring');
          else if (sikta) { if (s.nu !== 'skjut' || !s.akt.skjut?.isRunning()) this.spela(s, 'sikta'); }
          else this.spela(s, 'sta');
        });
        for (const s of v.man) s.mixer.update(dt);
      } else if (v.vagn) {
        const vg = v.vagn;
        if (vg.torn) {
          const tmal = mal != null && sikta ? mal - v.riktning : 0;
          let d = tmal - vg.torn.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
          vg.torn.rotation.y += d * Math.min(1, dt * 5);
          vg.kanon.position.x += ((vg.kanonX ??= vg.kanon.position.x) - vg.kanon.position.x) * Math.min(1, dt * 6);
        }
        // svävarna svävar och gungar, bandvagnarna skakar lite när de kör
        vg.rot.position.y = vg.svav ? vg.svav * vg.skala + Math.sin(t / 400 + u.y) * 0.08 : rorlig ? Math.sin(t / 90) * 0.02 : 0;
        if (skot && tpos) {
          let fran;
          if (vg.torn) { vg.kanon.position.x = vg.kanonX - 0.45; fran = vg.kanon.localToWorld(new THREE.Vector3(vg.mynning, 0, 0)).clone(); }
          else fran = vg.rot.localToWorld(vg.fore.clone()).clone();
          this.skott(fran, tpos, v.eld, 0.09, 0.16);
          this.small(tpos.clone().setY(0.3), 0.35);
        }
      } else if (v.plan) {
        v.plan.position.y = v.hojd + Math.sin(t / 600 + u.x) * 0.25;
        for (const s of v.snurr || []) s.nav.rotateOnAxis(s.axel, s.fart * dt);
        if (skot && tpos) {
          const fran = v.plan.localToWorld(new THREE.Vector3(1.5, -0.3, 0)).clone();
          this.skott(fran, tpos, v.eld, 0.07, 0.22);
          this.small(tpos.clone().setY(0.3), 0.3);
        }
      }
      v.ring && (v.ring.material.color.set(u.sel ? '#ffffff' : FARG[u.side]), v.ring.material.opacity = u.sel ? 0.95 : 0.55);
      if (v.plan && v.ring) v.ring.position.y = 0.04;
    }
    this.stad(dt, levande);
  }

  // de som dött faller, vagnarna blir vrak och flygarna störtar; skotten, eldklotet och röken klingar av
  stad(dt, levande) {
    for (const [u, v] of this.vis) {
      if (levande.has(u)) continue;
      this.vis.delete(u);
      v.dodT = 0;
      if (v.ring) v.ring.visible = false;
      if (v.man) for (const s of v.man) if (!s.dod) { s.dod = true; this.spela(s, Math.random() < 0.5 && s.akt.falla_fram ? 'falla_fram' : 'falla', 0.1); }
      if (v.vagn) this.small(v.rot.position.clone().setY(1), 1.3);
      if (v.plan) v.faller = true;
      this.doende.push(v);
    }
    for (const v of this.doende) {
      v.dodT += dt;
      if (v.man) for (const s of v.man) s.mixer.update(dt);
      if (v.faller) {
        v.plan.position.y -= dt * 9; v.plan.rotation.x += dt * 3;
        if (v.plan.position.y <= 0.3 && !v.smallt) { v.smallt = true; this.small(v.rot.position.clone().setY(0.5), 1.4); v.plan.visible = false; }
      }
      if (v.vagn && !v.vrak && (v.vrak = true)) v.vagn.rot.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.25); } });
      if (v.dodT > 2.2) v.rot.position.y -= dt * 0.8;
      if (v.dodT > 4.5) { this.scen.remove(v.rot); v.ute = true; }
    }
    this.doende = this.doende.filter((v) => !v.ute);
    // döda soldater i levande grupper sjunker undan
    for (const v of this.vis.values()) if (v.man) for (const s of v.man) if (s.dod) { s.dodT = (s.dodT || 0) + dt; if (s.dodT > 2.5) s.o.position.y -= dt * 0.6; if (s.dodT > 5) s.o.visible = false; }
    // effekterna
    for (const f of this.fx) {
      f.liv -= dt;
      const k = Math.max(0, f.liv / f.max);
      if (f.typ === 'skott' || f.typ === 'blixt') f.o.material.opacity = k;
      else if (f.typ === 'eld') { f.o.scale.setScalar(f.stor * (0.4 + (1 - k) * 2.6)); f.o.material.opacity = k; f.o.material.color.setHSL(0.08 * k, 1, 0.45 + 0.2 * k); }
      else if (f.typ === 'ljus') f.o.intensity = f.styrka * k;
      else if (f.typ === 'rok') { f.o.position.y += dt * f.upp; f.o.scale.multiplyScalar(1 + dt * 0.45); f.o.material.opacity = 0.5 * Math.min(1, (f.max - f.liv) / 0.25, f.liv / 1.2); }
      if (f.liv <= 0) { this.scen.remove(f.o); if (!f.o.isSprite) f.o.geometry?.dispose(); f.o.material?.dispose?.(); }   // sprites delar geometri
    }
    this.fx = this.fx.filter((f) => f.liv > 0);
  }

  // ---------------------------------------------------------------- a7 SEGERÖGONBLICKET
  // Apprapporten 12-21: «Sista fienden faller, och bilden klipps hårt till FREDSVILLKOR». Nu: kameran zoomar ut, dina
  // förband jublar (hoppar, skjuter salut och snurrar), din flagga reses där den sista fienden föll och SEGER! står i
  // 1,5 s. Sedan kommer kraven (FREDSVILLKOR tonas in, app.css). Bara när du själv vann och alla fiender är borta –
  // reträtt, tidsgräns, åskådare och provkörningar (o.quick) går direkt vidare som förut.
  slutet(r, slut) {
    const b = this.b, me = Math.max(0, b.mySide ?? 0);
    const kvar = (b.units || []).some((u) => u.side !== me && u.hp > 0);
    if (this.seger || r?.winner !== me || r.retreat || r.foeRetreat || r.timeout || kvar || (b.mySide ?? 0) < 0 || b.o?.quick
      || !this.klar || this.trasig || this.borta) return slut?.(r);
    this.segra(r, slut);
  }
  segra(r, slut) {
    const t0 = performance.now();
    // var föll den sista fienden? (den som just försvann ur striden, annars mitt bland dina förband)
    const me = Math.max(0, this.b.mySide ?? 0);
    let plats = null;
    for (const [u, v] of this.vis) if (u.side !== me) plats = v.rot.position.clone();
    for (const v of this.doende) if (v.sida !== me) plats = v.rot.position.clone();
    if (!plats) {
      const mina = [...this.vis.values()].filter((v) => v.sida === me);
      plats = mina.reduce((a, v) => a.add(v.rot.position), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, mina.length));
    }
    plats.y = this.hv ? this.hv(plats.x, plats.z) : 0;
    this.seger = { t0, plats };
    this.flagga = this.byggFlagga(plats);
    try { ljud.fanfar('seger'); } catch { /* */ }
    const html = document.documentElement;
    html.classList.add('b3seger');
    const band = this.segerBand = document.createElement('div');
    band.className = 'b3seger';
    band.innerHTML = '<b></b>';
    band.firstChild.textContent = 'SEGER!';
    setTimeout(() => { if (!this.borta) this.wrap.appendChild(band); }, SEGER.band);
    // BattleA slutar rita när striden är slut: segern ritas här
    const loop = (t) => { if (this.borta || !this.seger) return; this.rita(t); this.segerRaf = requestAnimationFrame(loop); };
    this.segerRaf = requestAnimationFrame(loop);
    setTimeout(() => {
      html.classList.remove('b3seger');
      html.classList.add('b3kravin');   // FREDSVILLKOR tonas in
      setTimeout(() => html.classList.remove('b3kravin'), 900);
      this.seger = null;
      cancelAnimationFrame(this.segerRaf);
      slut?.({ ...r, fanfarKlar: true });
    }, SEGER.band + SEGER.visas);
  }
  // en flaggstång med din flagga (eget märke eller landets) som reses ur marken
  byggFlagga(p) {
    const g = new THREE.Group(), hoj = (this.tak || 5) * 1.6;
    const metall = new THREE.MeshStandardMaterial({ color: 0xd8d2c0, roughness: 0.35, metalness: 0.7 });
    const stang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, hoj, 8).translate(0, hoj / 2, 0), metall);
    const knopp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffd24f, roughness: 0.3, metalness: 0.8 }));
    knopp.position.y = hoj + 0.12;
    const fot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.25, 10), new THREE.MeshStandardMaterial({ color: 0x6b6358, roughness: 0.9 }));
    fot.position.y = 0.12;
    const bw = hoj * 0.56, bh = bw * 2 / 3;
    const dukGeo = new THREE.PlaneGeometry(bw, bh, 14, 4).translate(bw / 2, -bh / 2, 0);
    const dukMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide });
    const duk = new THREE.Mesh(dukGeo, dukMat);
    duk.userData.x0 = Float32Array.from(dukGeo.attributes.position.array);
    // färgen tills bilden laddats (och om den inte finns): rikets färg
    const S = window.IMPERIUM, s = S?.solo, hem = s?.home;
    const farg = (S?.mode === 'player' ? S?.me?.color : s?.color) || s?.claims?.[hem]?.color || FARG[0];
    dukMat.color.set(farg);
    const a2 = S?.facts?.[hem]?.a2?.toLowerCase();
    const url = (a2 && window.__imperium?.globe?._custom?.[a2.toUpperCase()]) || (a2 && `vendor/flags/w80/${a2}.png`);
    if (url) new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; dukMat.map = t; dukMat.color.set(0xffffff); dukMat.needsUpdate = true; }, undefined, () => {});
    const lyft = new THREE.Group(); lyft.add(duk);
    lyft.position.y = 0.6;
    for (const m of [stang, knopp, fot, duk]) { m.castShadow = true; m.receiveShadow = true; }
    g.add(fot, stang, knopp, lyft);
    g.position.copy(p);
    g.scale.set(1, 0.001, 1);
    // dukens yta vänd mot kameran (lite snett), och lyft uppåt mot den: kameran ser striden snett uppifrån, så en lodrät
    // duk syns annars bara som en kant
    const mot = this.kam.position.clone().sub(p); g.rotation.y = Math.atan2(mot.x, mot.z) - 0.4;
    duk.rotation.x = -Math.asin(Math.min(1, mot.y / Math.max(1e-6, mot.length()))) * 0.7;
    this.scen.add(g);
    return { g, lyft, duk, hoj, bh };
  }
  // jublet, flaggan och kameran, varje bildruta under segern (efter uppdatera())
  jubla(t) {
    const sg = this.seger; if (!sg) return;
    const e = (performance.now() - sg.t0) / 1000, me = Math.max(0, this.b.mySide ?? 0);
    const mjuk = (x) => { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); };
    let i = 0;
    for (const [u, v] of this.vis) {
      if (u.side !== me || u.hp <= 0) continue;
      const fas = i++ * 1.7, hopp = Math.max(0, Math.sin(e * 9 + fas));
      if (v.man) {
        v.man.forEach((s, j) => { if (!s.dod) s.o.position.y = Math.max(0, Math.sin(e * 10 + fas + j * 1.1)) * 0.6; });
        // salut: ett skott rakt upp då och då
        if (e > 0.3 && t >= (v.salut || 0)) {
          v.salut = t + 450 + Math.random() * 500;
          const s = v.man.find((x) => !x.dod);
          if (s) { const fran = s.o.localToWorld(new THREE.Vector3(0.6, 1.5, 0)); this.skott(fran, fran.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 9, (Math.random() - 0.5) * 2)), v.eld, 0.035, 0.2); }
        }
      } else if (v.vagn) {
        v.vagn.rot.position.y += hopp * 0.22;
        if (v.vagn.torn) v.vagn.torn.rotation.y = Math.sin(e * 3 + fas) * 0.7;
      } else if (v.plan) {
        v.riktning += 0.035; v.rot.rotation.y = v.riktning;            // ett ärevarv
        v.plan.position.y += Math.sin(e * 4 + fas) * 0.5;
      }
      if (v.ring) { v.ring.material.color.set(Math.floor(e * 4) % 2 ? '#ffd24f' : FARG[me]); v.ring.material.opacity = 0.85; }
    }
    // flaggan: stången reses (0,5–1,1 s), duken hissas (1,0–1,6 s) och vajar
    const f = this.flagga;
    if (f) {
      f.g.scale.y = Math.max(0.001, mjuk((e - SEGER.stang) / 0.6));
      f.lyft.position.y = 0.6 + (f.hoj - 0.6) * mjuk((e - SEGER.hissa) / 0.6) - 0.05;
      const pos = f.duk.geometry.attributes.position, x0 = f.duk.userData.x0;
      for (let k = 0; k < pos.count; k++) { const x = x0[k * 3]; pos.setZ(k, Math.sin(x * 2.2 - e * 7) * 0.12 * x); }
      pos.needsUpdate = true; f.duk.geometry.computeVertexNormals();
    }
    this.segerKamera?.(e, mjuk);
  }
  // realtidsstriden: kameran står still i striden – zooma ut från den
  segerKamera(e, mjuk) {
    this.kam0 ||= this.kam.position.clone();
    const k = 1 + 0.16 * mjuk(e / 1.4);
    this.kam.position.copy(this.kam0).multiplyScalar(k);
    this.kam.lookAt(0, 0, 2.5);
  }

  rita(t) {
    const r = this.wrap.getBoundingClientRect();
    const bw = Math.round(r.width), bh = Math.round(r.height);
    // skarpt på iPhone (devicePixelRatio 3): full täthet så länge duken håller sig under ~2,8 Mpx, annars så tätt det går
    const pr = bw && bh ? Math.max(1, Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(2.8e6 / (bw * bh)))) : 1;
    if (Math.abs(renderer.getPixelRatio() - pr) > 0.01) renderer.setPixelRatio(pr);
    if (bw && bh && (glDuk.width !== Math.round(bw * renderer.getPixelRatio()) || glDuk.height !== Math.round(bh * renderer.getPixelRatio()))) {
      renderer.setSize(bw, bh, false);
      this.kam.aspect = bw / bh; this.kam.updateProjectionMatrix();
    }
    this.uppdatera(t);
    if (this.seger) this.jubla(t);
    renderer.render(this.scen, this.kam);
    this.hud();
  }

  // skärm (BattleB:s 480×270) ← världen
  skarm(x, y, h = 0) {
    const p = varld(x, y, h).project(this.kam);
    return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H];
  }
  hud() {
    const b = this.b, c = b.ctx, k = this.hk || 1;
    c.setTransform(k, 0, 0, k, 0, 0);   // allt nedan i BattleB:s 480×270
    c.clearRect(0, 0, W, H);
    c.imageSmoothingEnabled = false;
    for (const u of b.units) {
      if (u.side === 0 && u.sel && u.order === 'move') {
        const [ax, ay] = this.skarm(u.x, u.y), [bx, by] = this.skarm(u.ox, u.oy);
        c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1; c.setLineDash([3, 3]);
        c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.setLineDash([]);
        c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 3, 3);
      }
    }
    // a14: etiketten bredvid förbandet (ringens högra kant sett från kameran), i förbandets mitthöjd
    const hoger = new THREE.Vector3().setFromMatrixColumn(this.kam.matrixWorld, 0).setY(0).normalize();
    for (const u of b.units) {
      if (u.hp <= 0) continue;
      const v = this.vis.get(u), typ = normType(u.type);
      const mitt = varld(u.x, u.y, (HOJD[typ] || 0) + (HOJD[typ] ? 0.4 : 1.1));
      const [, y] = this.proj3(mitt);
      const [x] = this.proj3(mitt.addScaledVector(hoger, (v?.ring?.scale.x || 3) * 1.2));
      drawHpBadge(c, u.hp, Math.round(x * k + ETIKETT) / k, Math.round(y * k - 11 * ETIKETT / 2) / k, ETIKETT / k);
    }
    if (b.box) {
      const { x0, y0, x1, y1 } = b.box;
      const hörn = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => this.skarm(x, y));
      c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath();
      hörn.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  proj3(p) { const q = p.clone().project(this.kam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }

  // tryck → världen: nära en enhet = enheten (även flygplanet i luften), annars punkten på marken
  tillVarld(e) {
    const r = this.b.canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) / r.width * W, sy = (e.clientY - r.top) / r.height * H;
    let bast = null, bd = 13;
    for (const u of this.b.units) {
      if (u.hp <= 0) continue;
      const [x, y] = this.skarm(u.x, u.y, HOJD[u.type] + 0.9);
      const d = Math.hypot(x - sx, y - sy);
      if (d < bd) { bd = d; bast = u; }
    }
    if (bast && !this.b.box) return [bast.x, bast.y];
    this.ray.setFromCamera(new THREE.Vector2(sx / W * 2 - 1, -(sy / H * 2 - 1)), this.kam);
    const p = new THREE.Vector3();
    if (!this.ray.ray.intersectPlane(this.mark, p)) return [sx, sy];
    return [p.x / S + W / 2, p.z / S + H / 2];
  }

  stang() {
    this.borta = true;
    this.seger = null; cancelAnimationFrame(this.segerRaf);
    this.segerBand?.remove();
    document.documentElement.classList.remove('b3seger');
    this.wrap?.classList.remove('b3on', 'b3vant', 'b3a');
    if (this.scen) {
      this.scen.traverse((o) => { if (o.isMesh && o.geometry && !o.isInstancedMesh) { /* mallarnas geometrier delas – rör dem inte */ } });
      this.scen.clear();
    }
    renderer?.renderLists.dispose();
  }
}

// medan modellerna laddas: en mörk duk med texten, inte pixelbilden (Carl 12-01: «den ska bara gå i 3d inte pixalt»)
function vanta(canvas, t) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#04080f'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.font = '8px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#37e0ff';
  c.fillText('LADDAR SLAGFÄLTET' + '.'.repeat(1 + Math.floor(t / 400) % 3), canvas.width / 2, canvas.height / 2);
}

// ---------------------------------------------------------------- koppla in i BattleB
const P = BattleB.prototype;
const draw2d = P._draw, toWorld2d = P._toWorld, destroy2d = P.destroy;
P._draw = function (t) {
  if (!this._v3) { try { this._v3 = new Vy(this); } catch (e) { console.warn(e); this._v3 = { trasig: true }; } }
  const v = this._v3;
  if (v.klar && !v.trasig && !v.borta) { try { v.wrap.classList.remove('b3vant'); return v.rita(t); } catch (e) { console.warn('3D-striden föll, ritar 2D', e); v.trasig = true; v.wrap?.classList.remove('b3on'); } }
  if (!v.trasig && !v.borta) { v.wrap?.classList.add('b3vant'); return vanta(this.canvas, t); }
  v.wrap?.classList.remove('b3vant');
  if (this.canvas.width !== W) { this.canvas.width = W; this.canvas.height = H; }   // siffrornas dubbla upplösning (a14) bort
  return draw2d.call(this, t);   // nödfallet: ingen WebGL på telefonen
};
P._toWorld = function (e) {
  const v = this._v3;
  return v?.klar && !v.trasig ? v.tillVarld(e) : toWorld2d.call(this, e);
};
P.destroy = function () { destroy2d.call(this); this._v3?.stang?.(); };
// BattleB slutar rita när striden är slut och explosionerna klingat av – 3D-vyn får rita färdigt fallen
const frame2d = P._frame;
P._frame = function (t) {
  // striden står still tills slagfältet är laddat, så att fienden inte hinner anfalla bakom laddningstexten
  const w = this._v3;
  if (w && !w.klar && !w.trasig && !this.done) { this.lastT = null; this._draw(t); this._raf = requestAnimationFrame((tt) => this._frame(tt)); return; }
  frame2d.call(this, t);
  const v = this._v3;
  if (this.done && v?.klar && !v.borta && !v.seger && (v.doende.length || v.fx.length) && !this.booms.length) {
    this._raf = requestAnimationFrame((tt) => this._frame(tt));
  }
};

// förladda enheterna en stund efter starten, så att första striden inte väntar
setTimeout(() => {
  for (const n of ['soldat', 'soldat_vinter', 'soldat_ask', 'soldat_stjarn']) soldatMall(n).catch(() => {});
  const egen = SOLDAT[window.IMPERIUM?.solo?.faction]; if (egen) soldatMall(egen).catch(() => {});
  const ego = SOLDAT[window.IMPERIUM?.solo?.faction] || 'soldat';
  for (const typ of ['INF', 'MEK', 'TANK', 'HELI', 'JAKT']) mallFor(typ)(modellFor(typ, 0, [ego, 'soldat'], 'jarn')).catch(() => {});
}, 8000);
window.__strid3d = { Vy, BattleB, SOLDAT };
// TAKTIK-striden (taktik3d.js) bygger på samma vy och samma modeller
export { Vy, NATUR, FARG, HOJD, slump, instanser, naturMall, mx, duk, brusTextur, vanta, soldatMall, vagnMall, luftMall };
