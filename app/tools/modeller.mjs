// Hämtar Carls Blender-modeller från Unreal-projektet (ImperiumUE/Art/Export/Props) till app/vendor/modeller/, så att
// appens strider (www-app/strid3d.js) ritas med samma soldater, stridsvagnar, jaktplan och natur som i Unreal.
// Carl 2026-11-29: «arbetade om dem så det blev lika de i unreal, så vi fick riktiga modeller.. och animationer».
//   - enheterna (soldaterna med skelett och handlingar, stridsvagnens och jaktplanets delar) kopieras som de är
//   - naturen förenklas med meshoptimizer: Unreal-träden har upp till 80 000 trianglar, en telefon ritar en hel skog
//   - filerna checkas in och låses med sha256 i app/vendor/lås.json (build.mjs kontrollerar och kopierar dem)
//   node app/tools/modeller.mjs
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, dedup, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KALLA = process.env.IMPERIUM_UE_PROPS || 'D:/GamesProjects/ImperiumUE/Art/Export/Props';
const UT = path.join(APP, 'vendor', 'modeller');

// enheterna: som de är
// (generationerna efter forskningen: soldat_skynet, skynet_vagn, svavartank, landkryssare, helikopter, gunship, skynet_dronare)
const ENHETER = ['soldat', 'soldat_ask', 'soldat_vinter', 'soldat_stjarn', 'soldat_skynet', 'soldat_skugg', 'soldat_sol', 'soldat_varg', 'stridsvagn', 'stridsvagn_vinter', 'skynet_vagn',
  'svavartank', 'landkryssare', 'jaktplan', 'helikopter', 'gunship', 'skynet_dronare',
  // V5.29: fraktionernas egna fordon (Carl 12-08), lätt mekaniserat, stridsvagn, helikopter och stridsflygplan
  ...['mek', 'vagn', 'heli', 'jakt'].flatMap((k) => ['jarn', 'vinter', 'ask', 'stjarn', 'skugg', 'sol', 'varg'].map((f) => `${k}_${f}`)),
  // de främmande arterna (Carl 12-11): Xholsvärmen på månen och Karminväldet på Mars, egna modeller rakt igenom
  // och (1.6) Vesperhovet på Venus
  'soldat_xhol', 'soldat_karmin', 'soldat_vesper', ...['mek', 'vagn', 'heli', 'jakt'].flatMap((k) => ['xhol', 'karmin', 'vesper'].map((f) => `${k}_${f}`))];
// fraktionsfordonen är byggda för närbilder (25–60k trianglar); på telefonen räcker ungefär så här många per fordon
const FORDON_MAL = 24000;
const arFordon = (n) => /^(mek|vagn|heli|jakt)_/.test(n);
// naturen per biom, med högsta antal trianglar
const NATUR = {
  trad_gras_1: 9000, trad_gras_3: 9000, trad_gran_1: 7000, trad_akacia_1: 7000,
  trad_sno_1: 7000, trad_sno_3: 7000,
  trad_oken_1: 6400, trad_oken_3: 6400,
  trad_djungel_1: 9000, trad_djungelpalm_1: 7100,
  buske_gras_1: 1500, buske_gras_2: 1500, buske_sno_1: 1500, buske_oken_1: 1500, buske_djungel_1: 1500, buske_djungel_2: 1500,
  sten_gras_1: 1300, sten_gras_2: 1300, sten_gras_3: 1300, sten_oken_1: 1400, sten_oken_2: 1400, sten_sno_1: 1400, sten_sno_2: 1400,
  kaktus_1: 500, kaktus_2: 800,
  hus_gras_1: 9000, hus_gras_3: 6000, hus_sno_1: 6000, hus_sno_2: 9000, hus_oken_1: 6000, hus_oken_2: 9000, hus_djungel_1: 5300,
  gras_gras: 200, gras_sno: 100, gras_oken: 150, gras_djungel: 150,
  // V5.30 SLAGFÄLTEN (Carl 12-09: «nya biomer, modeller för allt … fighta i stora städer»): de nya biomernas träd,
  // ruinerna, kratrarna och storstaden (höghus, raserade hus, rasmassor, gatlyktor, bilvrak, barrikader) — se
  // www-app/taktik3d.js TERRANG och strid3d.js NATUR
  trad_akacia_2: 7000, trad_bjork_1: 7000,
  ruin_gras: 4000, krater: 1200, sandsackar: 1500,
  flerbostadshus_stad_1: 5000, hoghus_stad_1: 4000, hoghus_stad_3: 4500,
  ruinhus_stad_1: 4500, ruinhus_stad_2: 4000, rasmassor_stad_1: 2000,
  gatlykta_stad_1: 400, bilvrak_stad_1: 1500, bilvrak_stad_2: 1500, barrikad_stad_1: 1500,
  // de nya biomernas egna modeller: savannens baobab, lerhydda, klippkullar och termitstackar, taigans tallar,
  // stuga, bumlingar, stockar och myrtuvor, höglandets klippor, buskar, stenhus och stenmurar, stäppens fjädergräs,
  // jurta, stenrösen och fållor, och stadens kontorshus, busskurer, trafikljus och vägspärrar
  baobab_savann_1: 6000, lerhydda_savann_1: 4000, gras_savann_1: 1200, kopje_savann_1: 3000, kopje_savann_2: 3000, termitstack_savann_1: 1500,
  tall_taiga_2: 7000, stuga_taiga_1: 5000, bumling_taiga_1: 1500, bumling_taiga_2: 1500, stock_taiga_1: 1200, myrtuva_taiga_1: 1500,
  klippa_hogland_1: 3000, klippa_hogland_2: 3000, klippa_hogland_3: 3000, buske_hogland_2: 1500,
  stenhus_hogland_1: 5000, stenmur_hogland_1: 2000,
  fjadergras_stepp_1: 1000, jurta_stepp_1: 4000, rose_stepp_1: 2000, falla_stepp_1: 1500,
  kontor_stad_1: 4500, busskur_stad_1: 800, trafikljus_stad_1: 600, vagsparr_stad_1: 600,
  // Carl 12-09 («vadå för tungt?»): kvarteret och det andra höghuset är med — 20–30k trianglar är lite för en iPhone
  hoghus_stad_2: 30000, kvarter_stad_1: 20000,
  // de andra varianterna av de nya biomernas modeller, så att landskapet inte upprepar sig
  baobab_savann_2: 6000, gras_savann_2: 1200, termitstack_savann_2: 1500, tall_taiga_1: 7000, stock_taiga_2: 1200,
  buske_hogland_1: 1500, kulle_hogland_2: 2000, fjadergras_stepp_2: 1000, kulle_stepp_2: 2000,
  // kullarna (8,7 m, 2–2,5 m höga) står som dekor runt fältet; själva KULLE-rutorna är höjdkartan i taktik3d.js
  kulle_gras_1: 2000, kulle_sno_1: 2000, kulle_oken_1: 2000, kulle_djungel_1: 2000, kulle_hogland_1: 2000, kulle_stepp_1: 2000,
  // V5.34 RYMDEN (12-11): månens och Mars natur för de främmande arternas strider (natur_rymd.py)
  kristall_mane_1: 2000, kristall_mane_2: 2000, kristall_mane_3: 800, sten_mane_1: 300, sten_mane_2: 400, grus_mane: 200, bas_mane_1: 3000,
  basalt_mars_1: 2500, basalt_mars_2: 2000, basalt_mars_3: 1000, sten_mars_1: 300, sten_mars_2: 400, grus_mars: 200, bas_mars_1: 3000,
  // 1.6 VENUS: svavelkristaller, lavapelare, basaltklippan och tryckkupolbasen (natur_venus.py)
  kristall_venus_1: 2000, kristall_venus_2: 2000, kristall_venus_3: 800, lavapelare_venus_1: 1000, lavapelare_venus_2: 2500,
  sten_venus_1: 300, sten_venus_2: 400, klippa_venus_1: 1500, grus_venus: 200, bas_venus_1: 3500,
};

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;
const tris = (doc) => doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((t, p) => t + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0), 0);

fs.rmSync(UT, { recursive: true, force: true });
let fore = 0, efter = 0;
for (const namn of [...ENHETER, ...Object.keys(NATUR)]) {
  const dir = path.join(KALLA, namn);
  if (!fs.existsSync(dir)) throw new Error(`saknas i Unreal-exporten: ${dir}`);
  fs.mkdirSync(path.join(UT, namn), { recursive: true });
  fs.copyFileSync(path.join(dir, 'manifest.json'), path.join(UT, namn, 'manifest.json'));
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.glb'))) {
    if ((namn.startsWith('jaktplan') || /^(heli|jakt)_/.test(namn)) && f.includes('landstall')) continue;   // flygplanen flyger
    const src = path.join(dir, f), dst = path.join(UT, namn, f);
    // fordonen: varje del förenklas lika mycket, så att hela fordonet hamnar kring FORDON_MAL
    let mal = NATUR[namn];
    if (arFordon(namn)) {
      const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
      const kvot = Math.min(1, FORDON_MAL / (man.tris || FORDON_MAL));
      if (kvot < 0.97) { const d0 = await io.read(src); mal = Math.max(40, Math.round(tris(d0) * kvot)); }
    }
    if (!mal) { fs.copyFileSync(src, dst); continue; }
    const doc = await io.read(src);
    const t0 = tris(doc);
    if (t0 > mal) {
      await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: mal / t0, error: 0.02, lockBorder: false }), dedup(), prune());
    }
    await io.write(dst, doc);
    fore += t0; efter += tris(doc);
    console.log(`${namn}/${f}: ${Math.round(t0)} → ${Math.round(tris(doc))} trianglar`);
  }
}

// låset: ersätt modeller/* i app/vendor/lås.json
const LAS = path.join(APP, 'vendor', 'lås.json');
const las = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(LAS, 'utf8'))).filter(([k]) => !k.startsWith('modeller/')));
(function ga(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) ga(p);
    else las[path.relative(path.join(APP, 'vendor'), p).replace(/\\/g, '/')] = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  }
})(UT);
fs.writeFileSync(LAS, JSON.stringify(Object.fromEntries(Object.entries(las).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n');
const mb = (function storlek(d) { let s = 0; for (const e of fs.readdirSync(d, { withFileTypes: true })) s += e.isDirectory() ? storlek(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size; return s; })(UT) / 1e6;
console.log(`naturen: ${Math.round(fore)} → ${Math.round(efter)} trianglar · app/vendor/modeller ${mb.toFixed(1)} MB · lås.json uppdaterad`);
