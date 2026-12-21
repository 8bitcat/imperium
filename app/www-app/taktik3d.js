// IMPERIUM-appen: TAKTIK-striden (webbspelets BattleA, rutnätet 13 × 8) i 3D med Unreal-modellerna.
// Carl 2026-12-01: «den ska bara gå i 3d inte pixalt».
//
// BattleA:s regler ändras inte: rutorna, förflyttningen, terrängens försvar, skadan, AI:n och PvP-synken räknar som
// förut. Här byts bara bilden:
//   • rutnätet blir ett landskap: biomets mark, vägen, floden med strandkant och en träbro, skogsrutorna får träd,
//     bergen stenblock och städerna hus. Rutorna syns som ett tunt rutnät.
//   • förbanden är samma modeller som i realtidsstriden (strid3d.js), efter din forskning. De går mellan rutorna.
//   • klinch-skärmen (den pixlade närbilden) försvinner: kameran åker i stället ner till de två förbanden, som skjuter
//     på varandra på kartan, och åker tillbaka när det är avgjort. Tiderna är BattleA:s, så PvP håller takten.
//   • rutorna du når lyser blått, fienden du kan anfalla har en röd ram och den valda enheten en vit.
//   • ett tryck räknas om från skärmen till rutan (strålen mot marken), och ett tryck nära ett förband träffar det,
//     även flygplanet i luften.
// V5.30 SLAGFÄLTEN (Carl 12-09): marken har höjd — kullarna är riktiga upphöjningar (1,5–2 m) och förbanden går upp på
// dem —, träsket har vattenpölar och vass, ruinerna raserade hus och rasmassor, isen är blank, och storstaden har
// höghus i kvarter, gator med gatlyktor och bilvrak, torg och parker. Höghusen blir genomskinliga när ett förband står
// i eller bakom dem. Modellerna per terräng står samlade i TERRANG (och biomernas i strid3d.js NATUR).
// Går något fel (ingen WebGL) ritar BattleA sin vanliga bild.
import * as THREE from 'three';
import { BattleA } from '../js/battleA.js';
import { BIOMES, drawHpBadge, isAir, normType } from '../js/units.js';
import { Vy, NATUR, FARG, slump, instanser, mx, duk, brusTextur, vanta, soldatMall, vagnMall, luftMall, SOLDAT, mallFor, fiendeKort, artFor, naturMall } from './strid3d.js';

const COLS = 13, ROWS = 8, AW = COLS * 32, AH = ROWS * 32;   // BattleA:s duk: 416 × 256
const T = 5;                                                 // meter per ruta: fältet blir 65 × 40 m
const FLYG = 4.2;
const KAM = { pos: new THREE.Vector3(0, 72, 34), mal: new THREE.Vector3(0, 0, 4) };
// STÅENDE TELEFON (apprapporten u5, Carl 12-17): kameran vrids 90° så att fältets 13 rutor går på höjden – dina förband
// nere vid tummen, fienden överst – och fältet tar ~60–70 % av höjden i stället för en remsa på 27 %. Reglerna och
// rutorna är desamma; trycken räknas om med samma stråle mot marken. Duken för siffrorna (HUD) får stående mått.
const KAM_ST = { pos: new THREE.Vector3(-50, 114, 0), mal: new THREE.Vector3(-4, 0, 0) };
const staende = () => document.body.classList.contains('svp');
// a14: siffrornas duk ritas i HUD_K gånger BattleA:s upplösning. I översikten är etiketten 3/4 så stor som förr och står
// bredvid förbandet (till höger om ringen), så att modellen syns; i närstriden står den som förr över förbandet.
const HUD_K = 2, ETIKETT_LITEN = 1.5, ETIKETT_NARA = 2;
const SEGER_UT = 1.16;   // a7: hur långt kameran går ut vid segern (gånger översiktens avstånd)
const ruta = (tx, ty, h = 0) => new THREE.Vector3((tx + 0.5 - COLS / 2) * T, h, (ty + 0.5 - ROWS / 2) * T);
const hash = (x, y) => Math.abs((x * 73856093) ^ (y * 19349663)) % 997;

// V5.30: modellerna per terräng på ett ställe. Byt in nya här (de måste också finnas i app/tools/modeller.mjs NATUR).
//   [namn, mål-fotavtryck i meter, högsta höjd i meter (höga hus trycks ihop på höjden så att de inte skymmer kartan)]
export const TERRANG = {
  hoghus: [['flerbostadshus_stad_1', 4.3, 10.5], ['hoghus_stad_1', 3.9, 14], ['kontor_stad_1', 3.9, 13], ['flerbostadshus_stad_1', 4.1, 9.5], ['hoghus_stad_3', 3.9, 15], ['hoghus_stad_2', 3.9, 15], ['kvarter_stad_1', 4.4, 9]],
  ruinStad: [['ruinhus_stad_1', 4.2, 8], ['ruinhus_stad_2', 4.4, 7]],
  ruin: ['ruin_gras'],                    // landsbygdens ruiner (öknens ruinstad, djungelns tempel)
  rasmassor: ['rasmassor_stad_1'],
  krater: ['krater'],
  sandsackar: ['sandsackar'],
  gata: { lykta: 'gatlykta_stad_1', vrak: ['bilvrak_stad_1', 'bilvrak_stad_2'], barrikad: 'barrikad_stad_1', sparr: 'vagsparr_stad_1',
    trafikljus: 'trafikljus_stad_1', busskur: 'busskur_stad_1' },
};

// ---------------------------------------------------------------- höjden
// kullarna: en mjuk upphöjning på varje KULLE-ruta (2,1–2,6 m), som flyter ihop med grannkullar; fältets kant är platt
function hojdKarta(terr) {
  const kullar = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (terr[y][x] === 7) { const p = ruta(x, y); kullar.push([p.x, p.z, 2.1 + (hash(x, y) % 6) / 10]); }
  const kantX = COLS * T / 2, kantZ = ROWS * T / 2;
  return (x, z) => {
    if (!kullar.length) return 0;
    let max = 0, sum = 0;
    for (const [cx, cz, H] of kullar) {
      const k = Math.max(0, Math.hypot(x - cx, z - cz) - 0.12 * T) / (0.8 * T);
      if (k >= 1) continue;
      const b = H * (Math.cos(Math.PI * k) + 1) / 2;
      sum += b; if (b > max) max = b;
    }
    const kant = Math.min(1, (kantX - Math.abs(x)) / (0.3 * T), (kantZ - Math.abs(z)) / (0.3 * T));
    return (max + 0.3 * (sum - max)) * Math.max(0, kant);
  };
}

// marken: biomets färg, vägen, vattnet och isen med strandkant, träsket, ruinerna, asfalten och torgen, och ett tunt
// rutnät (64 bildpunkter per ruta)
function markTextur(b, B) {
  const k = 64, c = document.createElement('canvas');
  c.width = COLS * k; c.height = ROWS * k;
  const g = c.getContext('2d'), r = slump(5), terr = b.terr;
  const stad = b.urban;
  const inne = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
  const kod = (x, y) => (inne(x, y) ? terr[y][x] : -1);
  const vag = (x, y) => kod(x, y) === 3 || kod(x, y) === 5;
  g.fillStyle = B.ground; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? B.ground2 : B.tuft; g.globalAlpha = 0.3 + r() * 0.4; g.fillRect(r() * c.width, r() * c.height, 2 + r() * 7, 2 + r() * 3); }
  const asfalt = '#6f7276', trottoar = '#a7a69d';
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const t = terr[y][x], cx = (x + 0.5) * k, cy = (y + 0.5) * k, h = hash(x, y);
    const ell = (rx, ry, farg, a) => { g.fillStyle = farg; g.globalAlpha = a; g.beginPath(); g.ellipse(cx, cy, rx * k, ry * k, 0, 0, Math.PI * 2); g.fill(); };
    if (t === 1) ell(0.62, 0.55, B.ground2, 0.55);                      // skogen lite mörkare
    else if (t === 2) ell(0.62, 0.55, B.roadEdge, 0.55);                // bergen stenigare
    else if (t === 7) { ell(0.6, 0.6, B.ground2, 0.3); ell(0.3, 0.26, B.tuft, 0.18); }
    else if (B.space && (t === 8 || t === 9)) {                         // månen och Mars: stoftgropen, vraket/lavan
      ell(0.62, 0.55, B.pit, 0.35); ell(0.34, 0.3, B.pit, 0.25);
    } else if (t === 8) {                                                  // träsket: gyttja och pölar
      // mjuk kant, så att grannrutornas träsk flyter ihop i stället för att bli runda fläckar
      const gr = g.createRadialGradient(cx, cy, k * 0.2, cx, cy, k * 0.78);
      gr.addColorStop(0, 'rgba(61,66,34,0.6)'); gr.addColorStop(0.6, 'rgba(61,66,34,0.45)'); gr.addColorStop(1, 'rgba(61,66,34,0)');
      g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(cx - k * 0.8, cy - k * 0.8, k * 1.6, k * 1.6);
      for (let i = 0; i < 4; i++) { g.fillStyle = '#2b3a33'; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(cx + (r() - 0.5) * k * 0.7, cy + (r() - 0.5) * k * 0.7, k * (0.08 + r() * 0.12), k * (0.05 + r() * 0.07), r() * 3, 0, Math.PI * 2); g.fill(); }
    } else if (t === 9) {                                                // ruinerna: rasmassor
      ell(0.6, 0.55, stad ? '#7d7a72' : B.roadEdge, 0.6);
      for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? '#8f8b80' : '#5f5b52'; g.globalAlpha = 0.8; g.fillRect(cx + (r() - 0.5) * k * 0.9, cy + (r() - 0.5) * k * 0.9, 2 + r() * 5, 2 + r() * 4); }
    } else if (t === 11 || (stad && t === 6)) {                         // kvarteren: asfalt och trottoar
      g.globalAlpha = 1; g.fillStyle = trottoar; g.fillRect(x * k, y * k, k, k);
      g.fillStyle = t === 11 ? '#8b8a84' : B.ground2; g.fillRect(x * k + 5, y * k + 5, k - 10, k - 10);
    } else if (t === 12) {                                               // torg eller park
      g.globalAlpha = 1;
      if (h % 3 === 0) { g.fillStyle = B.ground; g.fillRect(x * k, y * k, k, k); g.fillStyle = trottoar; g.fillRect(x * k, cy - 4, k, 8); }
      else {
        g.fillStyle = '#c9c3b2'; g.fillRect(x * k, y * k, k, k);
        g.strokeStyle = '#a49e8c'; g.lineWidth = 1;
        for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x * k + i * 8, y * k); g.lineTo(x * k + i * 8, y * k + k); g.moveTo(x * k, y * k + i * 8); g.lineTo(x * k + k, y * k + i * 8); g.stroke(); }
      }
    }
  }
  g.globalAlpha = 1;
  // vägen: från rutans mitt till varje grannruta med väg (och ut över kanten i alla fyra ändar). I staden asfalt med
  // vita streck.
  const vagar = (bredd, farg) => {
    g.strokeStyle = farg; g.lineWidth = bredd * k; g.lineCap = 'round';
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!vag(x, y)) continue;
      const cx = (x + 0.5) * k, cy = (y + 0.5) * k;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const ut = !inne(x + dx, y + dy);
        if (!vag(x + dx, y + dy) && !ut) continue;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + dx * k * (ut ? 1 : 0.5), cy + dy * k * (ut ? 1 : 0.5)); g.stroke();
      }
    }
  };
  if (stad) { vagar(0.9, trottoar); vagar(0.74, asfalt); g.setLineDash([7, 9]); vagar(0.035, '#e8e4d8'); g.setLineDash([]); }
  else { vagar(0.5, B.roadEdge); vagar(0.36, B.road); }
  // vattnet och isen: varje ruta ett rundat stycke, ihopbundet med grannarna (och ut över kanten), strandkanten först
  const yta = (ar, bredd, farg) => {
    g.fillStyle = farg; g.globalAlpha = 1;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!ar(kod(x, y))) continue;
      const cx = (x + 0.5) * k, cy = (y + 0.5) * k, rad = bredd * k / 2;
      g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const ut = !inne(x + dx, y + dy);
        if (!ut && !ar(kod(x + dx, y + dy))) continue;
        const l = ut ? k : k / 2;
        if (dx) g.fillRect(dx > 0 ? cx : cx - l, cy - rad, l, rad * 2);
        else g.fillRect(cx - rad, dy > 0 ? cy : cy - l, rad * 2, l);
      }
    }
  };
  const vatten = (t) => t === 4 || t === 5, is = (t) => t === 10;
  if (terr.some((rad) => rad.some(vatten))) {
    yta(vatten, 1.24, B.roadEdge); yta(vatten, 1.0, B.water);
    g.strokeStyle = B.water2; g.lineWidth = 3; g.globalAlpha = 0.7;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (vatten(terr[y][x])) for (let i = 0; i < 4; i++) { const wx = (x + 0.15 + r() * 0.5) * k, wy = (y + 0.1 + r() * 0.8) * k; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + 10 + r() * 8, wy); g.stroke(); }
    g.globalAlpha = 1;
  }
  if (terr.some((rad) => rad.some(is))) {
    yta(is, 1.2, '#8fa9bb'); yta(is, 1.0, '#dcecf6');
    g.strokeStyle = 'rgba(90,140,180,0.7)'; g.lineWidth = 2;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!is(terr[y][x])) continue;
      let px = (x + r()) * k, py = (y + r()) * k;
      g.beginPath(); g.moveTo(px, py);
      for (let i = 0; i < 4; i++) { px += (r() - 0.5) * k * 0.5; py += (r() - 0.5) * k * 0.5; g.lineTo(px, py); }
      g.stroke();
    }
  }
  // rutnätet
  g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 2;
  for (let x = 1; x < COLS; x++) { g.beginPath(); g.moveTo(x * k, 0); g.lineTo(x * k, c.height); g.stroke(); }
  for (let y = 1; y < ROWS; y++) { g.beginPath(); g.moveTo(0, y * k); g.lineTo(c.width, y * k); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// träbron över floden, längs vägen
function bro(liggande) {
  const g = new THREE.Group();
  const tra = new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 0.85 }), mork = new THREE.MeshStandardMaterial({ color: 0x5a4330, roughness: 0.9 });
  const dack = new THREE.Mesh(new THREE.BoxGeometry(T * 1.04, 0.22, T * 0.46), tra);
  dack.position.y = 0.32; g.add(dack);
  for (const z of [-1, 1]) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(T * 1.04, 0.12, 0.12), mork);
    rack.position.set(0, 0.95, z * T * 0.22); g.add(rack);
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.14), mork); s.position.set(-T * 0.48 + i * T * 0.24, 0.62, z * T * 0.22); g.add(s); }
  }
  for (const x of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, T * 0.46), mork); p.position.set(x * T * 0.3, 0, 0); g.add(p); }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  if (!liggande) g.rotation.y = Math.PI / 2;
  return g;
}

// ett höghus av lådor med fönster, om modellen saknas (biomets fasadfärg)
let _fonster = null;
function fonsterTextur() {
  if (_fonster) return _fonster;
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 128);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x * 7 + y * 3) % 5 ? '#3d5a78' : '#e8cf7a'; g.fillRect(5 + x * 15, 6 + y * 15, 9, 9); }
  _fonster = new THREE.CanvasTexture(c); _fonster.colorSpace = THREE.SRGBColorSpace; _fonster.wrapS = _fonster.wrapT = THREE.RepeatWrapping;
  return _fonster;
}
function ladhus(B, r) {
  const hoj = 7 + r() * 6, w = 3.4 + r() * 0.5;
  const g = new THREE.Group();
  const tex = fonsterTextur().clone(); tex.needsUpdate = true; tex.repeat.set(1, hoj / 4);
  const fasad = new THREE.Mesh(new THREE.BoxGeometry(w, hoj, w), new THREE.MeshStandardMaterial({ color: new THREE.Color(B.wall), map: tex, roughness: 0.8 }));
  fasad.position.y = hoj / 2; g.add(fasad);
  const tak = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.35, w + 0.2), new THREE.MeshStandardMaterial({ color: new THREE.Color(B.roof).multiplyScalar(0.7), roughness: 0.9 }));
  tak.position.y = hoj + 0.17; g.add(tak);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.7), tak.material); box.position.set(w * 0.2, hoj + 0.6, -w * 0.15); g.add(box);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// en modell (bakad i strid3d.js) som egen kopia med egna material, så att den kan tonas bort; skalad till fotavtrycket
async function enModell(namn, fot, maxHoj) {
  const mall = await naturMall(namn);
  const g = new THREE.Group();
  for (const m of mall.children) { const c = m.clone(); c.material = m.material.clone(); g.add(c); }
  const box = new THREE.Box3().setFromObject(g), s = new THREE.Vector3(); box.getSize(s);
  const k = fot / Math.max(s.x, s.z, 0.01);
  g.scale.set(k, Math.min(k, maxHoj / Math.max(s.y, 0.01)), k);
  return g;
}

// vass: smala strån i en InstancedMesh
function vass(scen, platser) {
  if (!platser.length) return;
  const geo = new THREE.ConeGeometry(0.05, 1.3, 4).translate(0, 0.65, 0);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), platser.length);
  const farger = [new THREE.Color('#6b7d34'), new THREE.Color('#556b2a'), new THREE.Color('#8a7a3a')];
  platser.forEach(([x, y, z, lut, s], i) => {
    im.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lut[0], 0, lut[1])), new THREE.Vector3(s, s, s)));
    im.setColorAt(i, farger[i % 3]);
  });
  im.castShadow = true; im.receiveShadow = true;
  scen.add(im);
}

class VyA extends Vy {
  async bygg() {
    const b = this.b, nyckel = b.biomeKey in BIOMES ? b.biomeKey : 'GRAS', B = BIOMES[nyckel], N = NATUR[nyckel] || NATUR.GRAS;
    this.tak = 4.6;            // ett förband ryms i sin ruta
    this.flyg = FLYG;
    this.wrap = duk(b.canvas);
    this.wrap.classList.add('b3a');
    this.st = staende();
    this.K = this.st ? KAM_ST : KAM;
    this.wrap.classList.toggle('b3st', this.st);
    if (this.st) { b.canvas.width = ROWS * 32; b.canvas.height = COLS * 32; }
    // trycken tas här, före BattleA:s egen lyssnare (som räknar rutor rakt över den platta duken)
    this.lyss = (e) => {
      if (this.trasig || this.borta) return;
      e.stopPropagation();
      if (!this.klar) return;   // slagfältet laddas
      const [tx, ty] = this.tryck(e);
      b.tapTile(tx, ty);
    };
    this.wrap.addEventListener('pointerdown', this.lyss, true);

    const scen = this.scen = new THREE.Scene();
    scen.background = new THREE.Color(B.sky);
    scen.fog = this.st ? new THREE.Fog(B.sky, 150, 270) : new THREE.Fog(B.sky, 95, 190);
    this.kam = new THREE.PerspectiveCamera(34, this.cw() / this.ch(), 0.5, 400);
    this.kamPos = this.K.pos.clone(); this.kamMal = this.K.mal.clone();
    this.kam.position.copy(this.kamPos); this.kam.lookAt(this.kamMal);
    scen.add(new THREE.HemisphereLight(new THREE.Color(B.sky), new THREE.Color(B.ground).multiplyScalar(0.6), 1.5));
    const sol = new THREE.DirectionalLight(0xfff1d8, 2.6);
    sol.position.set(-30, 60, 25);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -42, right: 42, top: 30, bottom: -30, near: 10, far: 150 });
    sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
    scen.add(sol);

    // marken med höjd: kullarna lyfts ur rutnätet
    const hv = this.hv = hojdKarta(b.terr);
    const geo = new THREE.PlaneGeometry(COLS * T, ROWS * T, COLS * 10, ROWS * 10).rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, hv(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();
    const falt = this.falt = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: markTextur(b, B), roughness: 0.95 }));
    falt.receiveShadow = true; scen.add(falt);
    const ute = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: brusTextur(B), roughness: 1 }));
    ute.rotation.x = -Math.PI / 2; ute.position.y = -0.02; ute.receiveShadow = true; scen.add(ute);
    // vattnet glänser, isen är blank
    const vatten = new THREE.MeshStandardMaterial({ color: B.water, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.5 });
    const isMat = new THREE.MeshStandardMaterial({ color: 0xe6f4fc, roughness: 0.06, metalness: 0.25, transparent: true, opacity: 0.55 });
    const pol = new THREE.MeshStandardMaterial({ color: 0x2b3f3a, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.85 });
    const r = slump((b.o.seed || 7) * 13 + 1);
    const val = (l) => l[Math.floor(r() * l.length)];
    const grupp = {};
    const lagg = (namn, m) => (grupp[namn] ||= []).push(m);
    const p3 = (x, z, rot, s) => mx(x, hv(x, z), z, rot, s);   // en modell på marken (på kullen)
    const gras = [], strå = [];
    const vantar = [];   // modeller som byggs en och en (höghusen, ruinerna i staden)
    this.torn = [];      // det som tonas bort när ett förband står i eller bakom det
    const stad = b.urban;
    const rymd = !!B.space;   // månen och Mars (V5.34): inget träsk och inga husruiner, bara stoft, sten och kristall/basalt
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const t = b.terr[y][x], p = ruta(x, y), h = hash(x, y);
      const o = () => (r() - 0.5) * T * 0.55;
      if (t === 4 || t === 5) {
        const v = new THREE.Mesh(new THREE.PlaneGeometry(T, T), vatten); v.rotation.x = -Math.PI / 2; v.position.set(p.x, 0.03, p.z); scen.add(v);
        if (t === 5) { const br = bro(b._roadish(x - 1, y) || b._roadish(x + 1, y)); br.position.copy(p); scen.add(br); }
      } else if (t === 10) {
        const v = new THREE.Mesh(new THREE.PlaneGeometry(T, T), isMat); v.rotation.x = -Math.PI / 2; v.position.set(p.x, 0.035, p.z); scen.add(v);
      } else if (t === 1) {
        for (let i = 0; i < 3; i++) lagg(val(N.trad), p3(p.x + o(), p.z + o(), r() * 6.3, 0.36 + r() * 0.1));
        lagg(val(N.buske), p3(p.x + o(), p.z + o(), r() * 6.3, 0.7 + r() * 0.3));
      } else if (t === 2 && N.klippa) {
        // berget i de nya biomerna: biomets eget stora block (klippkulle, bumling, höglandsklippa) och några stenar
        const [kn, ks] = val(N.klippa);
        lagg(kn, mx(p.x + (r() - 0.5) * 0.4, 0, p.z + (r() - 0.5) * 0.4, r() * 6.3, ks * (0.9 + r() * 0.2)));
        for (let i = 0; i < 2; i++) { const a = r() * 6.3; lagg(val(N.sten), mx(p.x + Math.cos(a) * T * 0.36, 0, p.z + Math.sin(a) * T * 0.36, r() * 6.3, 0.8 + r() * 0.4)); }
      } else if (t === 2) {
        // berget: en klunga block, det största i mitten
        lagg(val(N.sten), mx(p.x + (r() - 0.5) * 0.6, 0, p.z + (r() - 0.5) * 0.6, r() * 6.3, 1.7 + r() * 0.3));
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + r() * 0.8; lagg(val(N.sten), mx(p.x + Math.cos(a) * T * 0.3, 0, p.z + Math.sin(a) * T * 0.3, r() * 6.3, 0.8 + r() * 0.5)); }
      } else if (t === 6) {
        lagg(val(N.hus), mx(p.x, 0, p.z, (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.2, 0.42));
        if (!stad || r() < 0.5) lagg(val(N.buske), mx(p.x + T * 0.38, 0, p.z + T * 0.3, r() * 6.3, 0.6));
      } else if (t === 7) {
        // kullen: gräs och en buske eller sten uppe på
        for (let i = 0; i < 6; i++) { const gx = p.x + (r() - 0.5) * T * 1.1, gz = p.z + (r() - 0.5) * T * 1.1; gras.push(mx(gx, hv(gx, gz), gz, r() * 6.3, 0.7 + r() * 0.5)); }
        if (N.klippa && r() < 0.25) { const [kn, ks] = val(N.klippa), gx = p.x + o() * 0.6, gz = p.z - T * 0.18; lagg(kn, p3(gx, gz, r() * 6.3, ks * 0.45)); }
        else if (r() < 0.6) { const gx = p.x + o() * 0.8, gz = p.z + o() * 0.8; lagg(r() < 0.5 ? val(N.buske) : val(N.sten), p3(gx, gz, r() * 6.3, 0.6 + r() * 0.3)); }
      } else if (rymd && (t === 8 || t === 9)) {
        // STOFTGROPEN / LÖST STOFT: grus och några stenar; VRAKDELAR / LAVABLOCK: en stenklunga och biomets småblock
        for (let i = 0; i < 8; i++) gras.push(mx(p.x + (r() - 0.5) * T, 0, p.z + (r() - 0.5) * T, r() * 6.3, 0.8 + r() * 0.6));
        const n = t === 9 ? 3 : 1;
        for (let i = 0; i < n; i++) lagg(val(N.sten), p3(p.x + o(), p.z + o(), r() * 6.3, t === 9 ? 1.1 + r() * 0.6 : 0.6 + r() * 0.3));
        if (t === 9) lagg(val(N.buske), p3(p.x + o() * 0.6, p.z + o() * 0.6, r() * 6.3, 0.6 + r() * 0.2));
      } else if (t === 8) {
        // träsket: blanka pölar, vass och någon buske
        for (let i = 0; i < 3; i++) {
          const d = new THREE.Mesh(new THREE.CircleGeometry(0.6 + r() * 0.6, 14), pol);
          d.rotation.x = -Math.PI / 2; d.scale.y = 0.6 + r() * 0.4; d.position.set(p.x + o(), 0.04, p.z + o()); scen.add(d);
        }
        for (let i = 0; i < 26; i++) strå.push([p.x + (r() - 0.5) * T * 0.95, 0, p.z + (r() - 0.5) * T * 0.95, [(r() - 0.5) * 0.4, (r() - 0.5) * 0.4], 0.6 + r() * 0.7]);
        if (r() < 0.5) lagg(val(N.buske), mx(p.x + o(), 0, p.z + o(), r() * 6.3, 0.6));
      } else if (t === 9) {
        if (stad) {
          if (h % 3) vantar.push({ x, y, modell: TERRANG.ruinStad[h % TERRANG.ruinStad.length], tona: true });
          lagg(val(TERRANG.rasmassor), p3(p.x + o() * 0.5, p.z + T * 0.22, r() * 6.3, 0.42 + r() * 0.1));
        } else {
          lagg(val(TERRANG.ruin), p3(p.x + (r() - 0.5) * 0.4, p.z - T * 0.08, (h % 4) * Math.PI / 2 + (r() - 0.5) * 0.3, 0.42));
          lagg(val(TERRANG.rasmassor), p3(p.x + o(), p.z + T * 0.25, r() * 6.3, 0.32));
        }
        if (r() < 0.3) lagg(val(TERRANG.sandsackar), p3(p.x + o() * 0.4, p.z + T * 0.32, r() * 6.3, 0.36));
        for (let i = 0; i < 2; i++) lagg(val(N.sten), p3(p.x + o(), p.z + o(), r() * 6.3, 0.35 + r() * 0.3));
      } else if (t === 11) {
        // höghusen står längst bak i rutan, så att förbandet i rutan syns framför dem
        vantar.push({ x, y, modell: TERRANG.hoghus[h % TERRANG.hoghus.length], tona: true });
      } else if (t === 12) {
        if (h % 3 === 0) {
          // parken: ett träd och buskar
          lagg(val(N.trad), mx(p.x - T * 0.2, 0, p.z - T * 0.2, r() * 6.3, 0.34));
          for (let i = 0; i < 2; i++) lagg(val(N.buske), mx(p.x + o(), 0, p.z + o(), r() * 6.3, 0.6));
          for (let i = 0; i < 4; i++) gras.push(mx(p.x + (r() - 0.5) * T, 0, p.z + (r() - 0.5) * T, r() * 6.3, 0.7));
        } else if (h % 3 === 1) {
          // torget: en fontän
          const sten = new THREE.MeshStandardMaterial({ color: 0x9a968c, roughness: 0.8 });
          const kar = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.5, 20), sten); kar.position.set(p.x, 0.25, p.z);
          const yta = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20), vatten); yta.rotation.x = -Math.PI / 2; yta.position.set(p.x, 0.52, p.z);
          const pelare = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.4, 8), sten); pelare.position.set(p.x, 0.7, p.z);
          for (const m of [kar, pelare]) { m.castShadow = true; m.receiveShadow = true; }
          scen.add(kar, yta, pelare);
        }
      } else if (t === 0) {
        for (let i = 0; i < 5; i++) gras.push(mx(p.x + (r() - 0.5) * T, 0, p.z + (r() - 0.5) * T, r() * 6.3, 0.7 + r() * 0.5));
        if (b.mapId === 'stad_bombad' && r() < 0.5) lagg(val(TERRANG.krater), mx(p.x + o() * 0.5, 0.05, p.z + o() * 0.5, r() * 6.3, 0.42));
        else if (N.extra && !stad && r() < 0.14) { const [en, es] = val(N.extra); lagg(en, mx(p.x + (r() < 0.5 ? -1 : 1) * T * 0.3, 0, p.z + (r() < 0.5 ? -1 : 1) * T * 0.3, r() * 6.3, es)); }
      } else if (t === 3 && stad) {
        // gatorna: lyktor, bilvrak och (i den sönderbombade staden) barrikader
        const G = TERRANG.gata, horis = b._roadish(x - 1, y) || b._roadish(x + 1, y);
        if (r() < 0.3) lagg(G.lykta, mx(p.x + (horis ? 0 : T * 0.42), 0, p.z + (horis ? T * 0.42 : 0), horis ? -Math.PI / 2 : 0, 0.5));
        const bombad = b.mapId === 'stad_bombad';
        if (r() < (bombad ? 0.2 : 0.07)) lagg(val(G.vrak), mx(p.x + (horis ? o() : T * 0.18), 0, p.z + (horis ? T * 0.18 : o()), (horis ? Math.PI / 2 : 0) + (r() - 0.5) * (bombad ? 1.2 : 0.2), 0.55));
        if (bombad && r() < 0.1) lagg(r() < 0.5 ? G.barrikad : G.sparr, mx(p.x, 0, p.z, horis ? 0 : Math.PI / 2, 0.5));
        else if (!bombad && r() < 0.1) lagg(r() < 0.5 ? G.trafikljus : G.busskur, mx(p.x + (horis ? o() : -T * 0.4), 0, p.z + (horis ? -T * 0.4 : o()), horis ? 0 : Math.PI / 2, 0.42));
      }
    }
    // skogsranden runt fältet (inte framför kameran); runt storstaden fler hus
    for (let i = 0; i < 70; i++) {
      const sida = Math.floor(r() * 3);
      let x, z;
      if (sida === 0) { x = (r() - 0.5) * 120; z = -ROWS * T / 2 - 3 - r() * 24; }
      else { x = (sida === 1 ? -1 : 1) * (COLS * T / 2 + 3 + r() * 20); z = (r() - 0.5) * (ROWS * T + 30); }
      if (stad && r() < 0.45) lagg(val(N.hus), mx(x, 0, z, r() < 0.5 ? 0 : Math.PI / 2, 0.42));
      else if (N.rand && r() < 0.15) { const [rn, rs] = val(N.rand); lagg(rn, mx(x, 0, z, r() * 6.3, rs)); }
      else lagg(r() < 0.75 ? val(N.trad) : val(N.buske), mx(x, 0, z, r() * 6.3, 0.45 + r() * 0.2));
    }
    vass(scen, strå);
    // modellerna: en grupp i taget; saknas en (gammal app/vendor) hoppas den över i stället för att hela 3D-vyn faller
    const tyst = (p) => p.catch((e) => console.warn('TAKTIK 3D: modell saknas', e?.message || e));
    await Promise.all([...Object.entries(grupp).map(([n, l]) => tyst(instanser(scen, n, l))), tyst(instanser(scen, N.gras, gras, false))]);
    // höghusen och stadens ruiner: egna kopior, så att de kan tonas bort
    await Promise.all(vantar.map(async (v) => {
      const p = ruta(v.x, v.y);
      let o;
      try { o = await enModell(v.modell[0], v.modell[1], v.modell[2]); } catch { o = ladhus(B, slump(hash(v.x, v.y) + 3)); }
      o.position.set(p.x + (hash(v.x, v.y) % 3 - 1) * 0.25, 0, p.z - T * 0.16);
      o.rotation.y = (hash(v.x, v.y) % 4) * Math.PI / 2;
      o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      scen.add(o);
      if (v.tona) { const mats = []; o.traverse((m) => { if (m.isMesh) mats.push(...[].concat(m.material)); }); this.torn.push({ x: v.x, y: v.y, mats, a: 1 }); }
    }));

    // lagren ovanpå marken: rutorna du når, ramarna (formade efter marken)
    this.lager = new THREE.Group(); scen.add(this.lager);
    this.rutGeo = new Map(); this.ramGeo = new Map();
    this.rutMat = new THREE.MeshBasicMaterial({ color: 0x78dcff, transparent: true, opacity: 0.32, depthWrite: false });
    this.lagerNyckel = '';

    const min = SOLDAT[window.IMPERIUM?.solo?.faction] || 'soldat';
    this.soldat = [min, nyckel === 'SNO' ? 'soldat_vinter' : (min === 'soldat' ? 'soldat_stjarn' : 'soldat')];
    this.fiende = artFor(b.o, nyckel) || fiendeKort(nyckel);   // de främmande arterna i rymden (Carl 12-11)
    const behov = new Set(b.units.map((u) => `${normType(u.type)}:${this.modell(u.type, u.side)}`));
    await Promise.all([...behov].map((k) => { const [typ, n] = k.split(':'); return mallFor(typ)(n); }));
    for (const u of b.units) await this.skapa(u);
    this.ringGeo = new THREE.RingGeometry(0.95, 1.2, 28).rotateX(-Math.PI / 2);
    this.ringar(b.units);
    // a14 (apprapporten 12-21): siffrorna ritas i dubbel upplösning, så att översiktens etiketter kan vara mindre och
    // ändå skarpa. Duken skalas med CSS till samma ruta; trycken räknas i andelar av den (tryck(), BattleA:s lyssnare).
    this.hk = HUD_K;
    b.canvas.width = this.cw() * HUD_K; b.canvas.height = this.ch() * HUD_K;
  }

  // markens höjd under rutan (där förbanden står och lagren ligger)
  hojd(tx, ty) { const p = ruta(tx, ty); return this.hv ? this.hv(p.x, p.z) : 0; }
  // ett lager format efter marken på rutan (plattan eller ramen), cachat per ruta
  formad(cache, mall, tx, ty, lyft) {
    const key = tx + ',' + ty;
    if (cache.has(key)) return cache.get(key);
    const g = mall().clone(), p = ruta(tx, ty), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + (this.hv ? this.hv(p.x + pos.getX(i), p.z + pos.getZ(i)) : 0) + lyft);
    cache.set(key, g);
    return g;
  }
  rutGeoPa(tx, ty) { return this.formad(this.rutGeo, () => (this._ruta ||= new THREE.PlaneGeometry(T * 0.9, T * 0.9, 6, 6).rotateX(-Math.PI / 2)), tx, ty, 0.08); }
  ramGeoPa(tx, ty) { return this.formad(this.ramGeo, () => (this._ram ||= new THREE.RingGeometry(T * 0.62, T * 0.7, 4, 2, Math.PI / 4).rotateX(-Math.PI / 2)), tx, ty, 0.1); }

  async skapa(u) {
    const v = await super.skapa(u);
    v.rot.position.copy(ruta(u.tx, u.ty, isAir(u.type) ? 0 : this.hojd(u.tx, u.ty)));
    v.max = u.max || u.hp || 10;
    // soldaterna lite större än i realtidsstriden: kameran står högre över rutnätet
    for (const s of v.man || []) { s.o.scale.multiplyScalar(1.3); s.o.position.multiplyScalar(1.1); }
    return v;
  }
  ringar(units) {
    super.ringar(units);
    for (const u of units) { const v = this.vis.get(u); if (v?.ring) v.ring.scale.setScalar(1.95); }
  }

  // närstriden: hur långt den kommit, vem som skjuter och hur mycket hälsa som syns (samma tider som BattleA)
  klinch(k, t) {
    const va = this.vis.get(k.att), vd = this.vis.get(k.def);
    // klockan startar först när båda står på sina rutor
    if (k.t0 == null || (va && va.gar) || (vd && vd.gar)) k.t0 = t;
    const el = (t - k.t0) * (k.fart || 1);   // guidens strid: fiendens tur och generalen går fortare (BattleA._fart)
    const p1 = Math.max(0, Math.min(1, (el - 500) / 900));
    const p2 = k.dD ? Math.max(0, Math.min(1, (el - 1900) / 900)) : 0;
    return {
      el, p1, p2,
      hp: (u) => (u === k.att ? u.hp - Math.round((k.dD || 0) * p2) : u === k.def ? u.hp - Math.round(k.dA * p1) : u.hp),
      skjuter: (u) => (u === k.att ? p1 > 0 && p1 < 1 : u === k.def ? p2 > 0 && p2 < 1 : false),
      motstandare: (u) => (u === k.att ? k.def : u === k.def ? k.att : null),
    };
  }

  uppdatera(t) {
    const b = this.b;
    const dt = this.forra == null ? 0.016 : Math.min(0.06, (t - this.forra) / 1000);
    this.forra = t; this.t = t;
    const k = b.klinch;
    const kl = this.kl = k ? this.klinch(k, t) : null;
    const levande = new Set(b.units);
    for (const u of b.units) {
      const v = this.vis.get(u);
      if (!v) { if (!this.skapas?.has(u)) { (this.skapas ||= new Set()).add(u); this.skapa(u).then(() => this.ringar([u])); } continue; }
      // gå till rutan (upp och ner för kullarna)
      const mal = ruta(u.tx, u.ty), d = mal.sub(v.rot.position); d.y = 0;
      const l = d.length();
      v.gar = l > 0.05;
      let rikt = null;
      if (v.gar) { rikt = Math.atan2(-d.z, d.x); v.rot.position.addScaledVector(d.normalize(), Math.min(l, dt * (u.type === 'INF' ? 11 : u.type === 'TANK' || u.type === 'MEK' ? 13 : 16))); }
      v.rot.position.y = isAir(u.type) || !this.hv ? 0 : this.hv(v.rot.position.x, v.rot.position.z);
      const o = kl?.motstandare(u), ov = o && this.vis.get(o);
      if (!v.gar && ov) { const dd = ov.rot.position.clone().sub(v.rot.position); rikt = Math.atan2(-dd.z, dd.x); }
      if (rikt != null) { let dr = rikt - v.riktning; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.riktning += dr * Math.min(1, dt * 8); }
      v.rot.rotation.y = v.riktning;
      const hp = kl ? kl.hp(u) : u.hp;
      const skjuter = kl?.skjuter(u) && ov;
      let skot = false;
      if (skjuter && t >= (v.nasta || 0)) { skot = true; v.nasta = t + (u.type === 'INF' ? 150 : u.type === 'TANK' ? 430 : u.type === 'MEK' ? 260 : 230); }
      const tpos = ov ? ov.rot.position.clone().add(new THREE.Vector3(0, (ov.hojd || 0) + 1.4, 0)) : null;
      if (v.man) {
        const kvar = hp > 0 ? Math.max(1, Math.ceil(3 * hp / v.max)) : 0;
        v.man.forEach((s, i) => {
          if (s.dod) return;
          if (i >= kvar && kvar > 0) { s.dod = true; this.spela(s, s.akt.falla_fram ? 'falla_fram' : 'falla', 0.1); s.dodT = 0; return; }
          if (skot && tpos && (i === 0 || Math.random() < 0.6)) {
            this.spela(s, 'skjut', 0.05); s.akt.skjut && (s.akt.skjut.reset().play());
            const fran = s.o.localToWorld(new THREE.Vector3(0.75, 1.4, 0)).clone();
            this.skott(fran, tpos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0, (Math.random() - 0.5) * 0.8)), v.eld, 0.03);
          } else if (v.gar) this.spela(s, 'spring');
          else if (ov) { if (s.nu !== 'skjut' || !s.akt.skjut?.isRunning()) this.spela(s, 'sikta'); }
          else this.spela(s, 'sta');
        });
        for (const s of v.man) s.mixer.update(dt);
      } else if (v.vagn) {
        const vg = v.vagn;
        if (vg.torn) {
          let tmal = 0;
          if (ov && !v.gar) { const dd = ov.rot.position.clone().sub(v.rot.position); tmal = Math.atan2(-dd.z, dd.x) - v.riktning; }
          let dr = tmal - vg.torn.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
          vg.torn.rotation.y += dr * Math.min(1, dt * 5);
          vg.kanon.position.x += ((vg.kanonX ??= vg.kanon.position.x) - vg.kanon.position.x) * Math.min(1, dt * 6);
        }
        vg.rot.position.y = vg.svav ? vg.svav * vg.skala + Math.sin(t / 400 + u.ty) * 0.08 : v.gar ? Math.sin(t / 90) * 0.02 : 0;
        if (skot && tpos) {
          let fran;
          if (vg.torn) { vg.kanon.position.x = vg.kanonX - 0.45; fran = vg.kanon.localToWorld(new THREE.Vector3(vg.mynning, 0, 0)).clone(); }
          else fran = vg.rot.localToWorld(vg.fore.clone()).clone();
          this.skott(fran, tpos, v.eld, 0.09, 0.16);
          this.small(tpos.clone().setY(isAir(o.type) ? (ov?.hojd || FLYG) : ov.rot.position.y + 0.3), 0.4);
        }
      } else if (v.plan) {
        v.plan.position.y = (v.hojd || FLYG) + Math.sin(t / 600 + u.tx) * 0.2;
        for (const s of v.snurr || []) s.nav.rotateOnAxis(s.axel, s.fart * dt);
        if (skot && tpos) {
          const fran = v.plan.localToWorld(new THREE.Vector3(1.5, -0.3, 0)).clone();
          this.skott(fran, tpos, v.eld, 0.07, 0.22);
          this.small(tpos.clone().setY(isAir(o.type) ? (ov?.hojd || FLYG) : ov.rot.position.y + 0.3), 0.32);
        }
      }
      // ringen: vit på den valda, grå på den som redan gjort sitt drag, annars sidans färg
      if (v.ring) {
        const gjort = u.side === b.mySide && u.moved && b.turn === b.mySide;
        const vald = u === b.sel;
        v.ring.material.color.set(vald ? '#ffffff' : gjort ? '#8a8f96' : FARG[u.side]);
        v.ring.material.opacity = vald ? 0.6 + 0.35 * (Math.floor(t / 250) % 2) : gjort ? 0.35 : 0.6;
      }
    }
    this.stad(dt, levande);
    this.rutor(t);
    this.tona(dt);
    // kameran: ner till närstriden och tillbaka
    const K = this.K || KAM;
    let pos = K.pos, mal = K.mal;
    if (k) {
      const va = this.vis.get(k.att), vd = this.vis.get(k.def);
      if (va && vd) {
        mal = va.rot.position.clone().add(vd.rot.position).multiplyScalar(0.5);
        mal.y += 1;
        pos = mal.clone().add(K.pos.clone().sub(K.mal).multiplyScalar(this.st ? 0.3 : 0.42));
      }
    }
    // a7: segern – kameran går ut förbi översikten, så att hela slagfältet, jublet och flaggan syns
    if (this.seger) pos = K.mal.clone().add(K.pos.clone().sub(K.mal).multiplyScalar(SEGER_UT));
    const f = 1 - Math.exp(-dt * (this.seger ? 2.2 : 3.2));
    this.kamPos.lerp(pos, f); this.kamMal.lerp(mal, f);
    this.kam.position.copy(this.kamPos); this.kam.lookAt(this.kamMal);
    // närstriden slut: samma avslut som BattleA:s klinch-skärm
    if (k && kl.el >= k.dur) { this.b.klinch = null; k.resolve(); }
  }

  // höghusen tonas bort när ett förband står i rutan eller rutan bakom (sett från kameran), eller rutorna du når
  // ligger där
  tona(dt) {
    if (!this.torn?.length) return;
    const b = this.b, upptagen = new Set();
    for (const u of b.units) if (u.hp > 0) { upptagen.add(u.tx + ',' + u.ty); upptagen.add(u.tx + ',' + (u.ty - 1)); }
    if (b.sel) for (const key of b.reach.keys()) { const [x, y] = key.split(',').map(Number); upptagen.add(x + ',' + (y - 1)); }
    for (const h of this.torn) {
      const mal = upptagen.has(h.x + ',' + h.y) ? 0.3 : 1;
      if (Math.abs(h.a - mal) < 0.01 && h.klar === mal) continue;
      h.a += (mal - h.a) * Math.min(1, dt * 6);
      if (Math.abs(h.a - mal) < 0.01) h.a = mal;
      h.klar = h.a === mal ? mal : null;
      for (const m of h.mats) { m.transparent = h.a < 0.999; m.opacity = h.a; m.depthWrite = h.a > 0.6; }
    }
  }

  // rutorna du når (blå), fienderna du kan anfalla (röd ram), den valda enheten (vit ram)
  rutor(t) {
    const b = this.b;
    const nyckel = b.sel ? `${b.units.indexOf(b.sel)}|${[...b.reach.keys()].join(';')}|${[...b.attackFrom.keys()].map((e) => e.tx + ',' + e.ty).join(';')}` : '';
    if (nyckel !== this.lagerNyckel) {
      this.lagerNyckel = nyckel;
      for (const c of [...this.lager.children]) { this.lager.remove(c); if (c.material !== this.rutMat) c.material.dispose(); }
      this.ramar = [];
      if (b.sel) {
        for (const key of b.reach.keys()) {
          const [x, y] = key.split(',').map(Number);
          const m = new THREE.Mesh(this.rutGeoPa(x, y), this.rutMat); m.position.copy(ruta(x, y)); this.lager.add(m);
        }
        for (const e of b.attackFrom.keys()) {
          const m = new THREE.Mesh(this.ramGeoPa(e.tx, e.ty), new THREE.MeshBasicMaterial({ color: 0xff4f4f, transparent: true, depthWrite: false }));
          m.position.copy(ruta(e.tx, e.ty)); this.lager.add(m); this.ramar.push(m);
        }
        const s = new THREE.Mesh(this.ramGeoPa(b.sel.tx, b.sel.ty), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
        s.position.copy(ruta(b.sel.tx, b.sel.ty)); this.lager.add(s); this.valRam = s;
      }
    }
    for (const m of this.ramar || []) m.material.color.set(Math.floor(t / 180) % 2 ? 0xff4f4f : 0xffb02e);
    if (b.sel && this.valRam) this.valRam.material.color.set(Math.floor(t / 250) % 2 ? 0xffffff : 0xffd24f);
  }

  segerKamera() { /* kameran sköts i uppdatera() */ }
  cw() { return this.st ? ROWS * 32 : AW; }
  ch() { return this.st ? COLS * 32 : AH; }
  proj(p) { const q = p.clone().project(this.kam); return [(q.x + 1) / 2 * this.cw(), (1 - q.y) / 2 * this.ch()]; }
  // rutan (tx, ty) på skärmen, i fönstrets punkter (guidens hand i första striden, m13)
  skarm(tx, ty) {
    const r = this.b.canvas.getBoundingClientRect();
    if (!r.width) return null;
    const [x, y] = this.proj(ruta(tx, ty, 0.6));
    return [r.left + x / this.cw() * r.width, r.top + y / this.ch() * r.height];
  }

  hud() {
    const b = this.b, c = b.ctx, kl = this.kl, k = this.hk || 1;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, b.canvas.width, b.canvas.height);
    c.imageSmoothingEnabled = false;
    // närbild = närstriden pågår eller kameran är på väg dit/tillbaka; annars översikten
    const K = this.K || KAM;
    const nara = !!kl || (!this.seger && this.kamPos.distanceTo(K.pos) > 12);
    this.etikettLage = nara ? 'over' : 'bredvid';
    const hoger = nara ? null : new THREE.Vector3().setFromMatrixColumn(this.kam.matrixWorld, 0).setY(0).normalize();
    for (const u of b.units) {
      const v = this.vis.get(u);
      const hp = kl ? kl.hp(u) : u.hp;
      if (!v || hp <= 0) continue;
      const topp = v.rot.position.y + (v.hojd || 0);
      if (nara) {
        const [x, y] = this.proj(v.rot.position.clone().setY(topp + (u.type === 'INF' ? 3.4 : 2.9)));
        drawHpBadge(c, hp, Math.round(x * k) + 3 * k, Math.round(y * k) - 4 * k, ETIKETT_NARA * k / 2);
        continue;
      }
      // bredvid: ringens högra kant (sett från kameran), i förbandets mitthöjd
      const mitt = v.rot.position.clone().setY(topp + (isAir(u.type) ? 0.4 : 1.1));
      const [, y] = this.proj(mitt);
      const [x] = this.proj(mitt.clone().addScaledVector(hoger, (v.ring?.scale.x || 1.95) * 1.2));
      const s = ETIKETT_LITEN * k / 2, hb = 11 * s;
      drawHpBadge(c, hp, Math.round(x * k + s), Math.round(y * k - hb / 2), s);
    }
    // skadan och läkningen som stiger upp ur rutan (BattleA:s floats)
    const dt = this.forraHud == null ? 16 : Math.min(60, this.t - this.forraHud);
    this.forraHud = this.t;
    c.font = `${9 * k}px "Press Start 2P", monospace`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    for (const f of b.floats) {
      f.ttl -= dt;
      const [x, y] = this.proj(ruta(f.x, f.y, 4 + this.hojd(f.x, f.y)));
      const upp = (1100 - f.ttl) / 60;
      c.fillStyle = '#0a0f16'; c.fillText(f.txt, (x + 1) * k, (y + 1 - upp) * k);
      c.fillStyle = f.heal ? '#4ae37a' : '#ff6b5e'; c.fillText(f.txt, x * k, (y - upp) * k);
    }
    b.floats = b.floats.filter((f) => f.ttl > 0);
  }

  // tryck → ruta (apprapporten m8: «trycket där handen pekar ska alltid ta»). Ett tryck på förbandets figur räknas som
  // ett tryck på dess ruta: avståndet mäts till hela figuren (från foten till huvudet, flygplanet i luften), inte bara
  // till en punkt vid foten. Står förbanden tätt väljs det förband eller den ruta som går att använda just nu (ett eget
  // förband som inte gjort sitt drag, en fiende som blinkar, en ljus ruta) före det som inget gör.
  tryck(e) {
    const b = this.b, r = b.canvas.getBoundingClientRect();
    const W = this.cw(), H = this.ch();
    const sx = (e.clientX - r.left) / r.width * W, sy = (e.clientY - r.top) / r.height * H;
    // rutan under fingret (strålen mot marken, kullarna med)
    this.ray.setFromCamera(new THREE.Vector2(sx / W * 2 - 1, -(sy / H * 2 - 1)), this.kam);
    const hit = this.falt ? this.ray.intersectObject(this.falt, false)[0] : null;
    const p = hit ? hit.point : new THREE.Vector3();
    const mark = hit || this.ray.ray.intersectPlane(this.mark, p) ? [Math.floor(p.x / T + COLS / 2), Math.floor(p.z / T + ROWS / 2)] : [-1, -1];
    const me = b.mySide;
    const nytta = (u) => (b.sel ? (u.side !== me && b.attackFrom.has(u)) || (u.side === me && !u.moved && u !== b.sel) : u.side === me && !u.moved);
    const markU = b.unitAt?.(mark[0], mark[1]);
    if (markU && nytta(markU)) return mark;
    // figurerna: avståndet till sträckan fot–huvud på skärmen
    const nara = [];
    for (const u of b.units) {
      const v = this.vis.get(u);
      if (!v || u.hp <= 0) continue;
      const luft = isAir(u.type), y0 = v.rot.position.y;
      const [ax, ay] = this.proj(v.rot.position.clone().setY(luft ? (v.hojd || FLYG) - 0.8 : y0 + 0.2));
      const [bx, by] = this.proj(v.rot.position.clone().setY(luft ? (v.hojd || FLYG) + 1.2 : y0 + (u.type === 'INF' ? 3.4 : 2.9)));
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((sx - ax) * dx + (sy - ay) * dy) / l2));
      const d = Math.hypot(sx - (ax + k * dx), sy - (ay + k * dy));
      if (d < 18) nara.push({ u, d });
    }
    nara.sort((x, y) => x.d - y.d);
    const bra = nara.find((x) => nytta(x.u));
    if (bra) return [bra.u.tx, bra.u.ty];
    if (markU || (b.sel && b.reach.has(mark[0] + ',' + mark[1]))) return mark;
    if (nara.length && nara[0].d < 12) return [nara[0].u.tx, nara[0].u.ty];
    return mark;
  }

  stang() {
    this.wrap?.removeEventListener('pointerdown', this.lyss, true);
    if (this.st) this.wrap?.classList.remove('b3st');
    this.b.canvas.width = AW; this.b.canvas.height = AH;
    super.stang();
  }
}

// ---------------------------------------------------------------- koppla in i BattleA
const A = BattleA.prototype;
const drawA = A._draw, klinchA = A._drawKlinch, spelaA = A._playKlinch, destroyA = A.destroy;
const aktiv = (v) => v?.klar && !v.trasig && !v.borta;
A._draw = function (t) {
  if (!this._v3) { try { this._v3 = new VyA(this); } catch (e) { console.warn(e); this._v3 = { trasig: true }; } }
  const v = this._v3;
  if (aktiv(v)) { try { v.wrap.classList.remove('b3vant'); return v.rita(t); } catch (e) { console.warn('TAKTIK i 3D föll, ritar 2D', e); v.trasig = true; v.wrap?.classList.remove('b3on'); } }
  if (!v.trasig && !v.borta) { v.wrap?.classList.add('b3vant'); return vanta(this.canvas, t); }
  v.wrap?.classList.remove('b3vant');
  if (this.canvas.width !== AW || this.canvas.height !== AH) { v.wrap?.classList.remove('b3st'); this.canvas.width = AW; this.canvas.height = AH; }   // 2D ritar liggande i sin egen upplösning
  return drawA.call(this, t);   // nödfallet: ingen WebGL
};
// närstriden spelas på kartan i 3D – den pixlade klinch-skärmen visas bara i nödfallet
A._playKlinch = function (...a) {
  const p = spelaA.apply(this, a);
  if (aktiv(this._v3)) this.o.klinchEl.style.display = 'none';
  return p;
};
A._drawKlinch = function (t) { if (aktiv(this._v3)) return; return klinchA.call(this, t); };
A.destroy = function () { destroyA.call(this); this._v3?.stang?.(); };

window.__taktik3d = { VyA, BattleA, TERRANG };
