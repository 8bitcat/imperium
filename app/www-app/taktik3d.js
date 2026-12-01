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
// Går något fel (ingen WebGL) ritar BattleA sin vanliga bild.
import * as THREE from 'three';
import { BattleA } from '../js/battleA.js';
import { BIOMES, drawHpBadge } from '../js/units.js';
import { Vy, NATUR, FARG, slump, instanser, mx, duk, brusTextur, vanta, soldatMall, vagnMall, luftMall } from './strid3d.js';

const COLS = 13, ROWS = 8, AW = COLS * 32, AH = ROWS * 32;   // BattleA:s duk: 416 × 256
const T = 5;                                                 // meter per ruta: fältet blir 65 × 40 m
const FLYG = 4.2;
const KAM = { pos: new THREE.Vector3(0, 72, 34), mal: new THREE.Vector3(0, 0, 4) };
const ruta = (tx, ty, h = 0) => new THREE.Vector3((tx + 0.5 - COLS / 2) * T, h, (ty + 0.5 - ROWS / 2) * T);

// marken: biomets färg, vägen, floden med strandkant och ett tunt rutnät (64 bildpunkter per ruta)
function markTextur(b, B) {
  const k = 64, c = document.createElement('canvas');
  c.width = COLS * k; c.height = ROWS * k;
  const g = c.getContext('2d'), r = slump(5), terr = b.terr;
  const inne = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
  const vag = (x, y) => inne(x, y) && (terr[y][x] === 3 || terr[y][x] === 5);
  g.fillStyle = B.ground; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? B.ground2 : B.tuft; g.globalAlpha = 0.3 + r() * 0.4; g.fillRect(r() * c.width, r() * c.height, 2 + r() * 7, 2 + r() * 3); }
  // skogsrutorna lite mörkare, bergen lite stenigare
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (terr[y][x] !== 1 && terr[y][x] !== 2) continue;
    g.fillStyle = terr[y][x] === 1 ? B.ground2 : B.roadEdge; g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse((x + 0.5) * k, (y + 0.5) * k, k * 0.62, k * 0.55, 0, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  // vägen: från rutans mitt till varje grannruta med väg (och ut över kanten i vänster och höger ände)
  const vagar = (bredd, farg) => {
    g.strokeStyle = farg; g.lineWidth = bredd * k; g.lineCap = 'round';
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!vag(x, y)) continue;
      const cx = (x + 0.5) * k, cy = (y + 0.5) * k;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const ut = (x + dx < 0 || x + dx >= COLS) && dy === 0;
        if (!vag(x + dx, y + dy) && !ut) continue;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + dx * k * (ut ? 1 : 0.5), cy + dy * k * 0.5); g.stroke();
      }
    }
  };
  vagar(0.5, B.roadEdge); vagar(0.36, B.road);
  // floden: en ruta per rad, ihopbunden mellan raderna
  const flod = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (terr[y][x] === 4 || terr[y][x] === 5) flod.push([(x + 0.5) * k, (y + 0.5) * k]);
  if (flod.length) {
    const linje = (bredd, farg) => {
      g.strokeStyle = farg; g.lineWidth = bredd * k; g.lineJoin = 'round'; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(flod[0][0], -k);
      for (const [x, y] of flod) g.lineTo(x, y);
      g.lineTo(flod[flod.length - 1][0], c.height + k); g.stroke();
    };
    linje(1.25, B.roadEdge);
    g.fillStyle = B.water;
    for (const [x, y] of flod) g.fillRect(x - k / 2, y - k / 2, k, k);
    linje(1.0, B.water);
    g.strokeStyle = B.water2; g.lineWidth = 3; g.globalAlpha = 0.7;
    for (const [x, y] of flod) for (let i = 0; i < 4; i++) { const wx = x - k * 0.35 + r() * k * 0.5, wy = y - k * 0.4 + r() * k * 0.8; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + 10 + r() * 8, wy); g.stroke(); }
    g.globalAlpha = 1;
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

class VyA extends Vy {
  async bygg() {
    const b = this.b, nyckel = b.biomeKey in BIOMES ? b.biomeKey : 'GRAS', B = BIOMES[nyckel], N = NATUR[nyckel];
    this.tak = 4.6;            // ett förband ryms i sin ruta
    this.flyg = FLYG;
    this.wrap = duk(b.canvas);
    this.wrap.classList.add('b3a');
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
    scen.fog = new THREE.Fog(B.sky, 95, 190);
    this.kam = new THREE.PerspectiveCamera(34, AW / AH, 0.5, 400);
    this.kamPos = KAM.pos.clone(); this.kamMal = KAM.mal.clone();
    this.kam.position.copy(this.kamPos); this.kam.lookAt(this.kamMal);
    scen.add(new THREE.HemisphereLight(new THREE.Color(B.sky), new THREE.Color(B.ground).multiplyScalar(0.6), 1.5));
    const sol = new THREE.DirectionalLight(0xfff1d8, 2.6);
    sol.position.set(-30, 60, 25);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -42, right: 42, top: 30, bottom: -30, near: 10, far: 150 });
    sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
    scen.add(sol);

    const falt = new THREE.Mesh(new THREE.PlaneGeometry(COLS * T, ROWS * T), new THREE.MeshStandardMaterial({ map: markTextur(b, B), roughness: 0.95 }));
    falt.rotation.x = -Math.PI / 2; falt.receiveShadow = true; scen.add(falt);
    const ute = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: brusTextur(B), roughness: 1 }));
    ute.rotation.x = -Math.PI / 2; ute.position.y = -0.02; ute.receiveShadow = true; scen.add(ute);
    // vattnet glänser
    const vatten = new THREE.MeshStandardMaterial({ color: B.water, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.5 });
    const r = slump((b.o.seed || 7) * 13 + 1);
    const val = (l) => l[Math.floor(r() * l.length)];
    const grupp = {};
    const lagg = (namn, m) => (grupp[namn] ||= []).push(m);
    const gras = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const t = b.terr[y][x], p = ruta(x, y);
      const o = () => (r() - 0.5) * T * 0.55;
      if (t === 4 || t === 5) {
        const v = new THREE.Mesh(new THREE.PlaneGeometry(T, T), vatten); v.rotation.x = -Math.PI / 2; v.position.set(p.x, 0.03, p.z); scen.add(v);
        if (t === 5) { const br = bro(b._roadish(x - 1, y) || b._roadish(x + 1, y)); br.position.copy(p); scen.add(br); }
      } else if (t === 1) {
        for (let i = 0; i < 3; i++) lagg(val(N.trad), mx(p.x + o(), 0, p.z + o(), r() * 6.3, 0.36 + r() * 0.1));
        lagg(val(N.buske), mx(p.x + o(), 0, p.z + o(), r() * 6.3, 0.7 + r() * 0.3));
      } else if (t === 2) {
        // berget: en klunga block, det största i mitten
        lagg(val(N.sten), mx(p.x + (r() - 0.5) * 0.6, 0, p.z + (r() - 0.5) * 0.6, r() * 6.3, 1.7 + r() * 0.3));
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + r() * 0.8; lagg(val(N.sten), mx(p.x + Math.cos(a) * T * 0.3, 0, p.z + Math.sin(a) * T * 0.3, r() * 6.3, 0.8 + r() * 0.5)); }
      } else if (t === 6) {
        lagg(val(N.hus), mx(p.x, 0, p.z, (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.2, 0.42));
        lagg(val(N.buske), mx(p.x + T * 0.38, 0, p.z + T * 0.3, r() * 6.3, 0.6));
      } else if (t === 0) {
        for (let i = 0; i < 5; i++) gras.push(mx(p.x + (r() - 0.5) * T, 0, p.z + (r() - 0.5) * T, r() * 6.3, 0.7 + r() * 0.5));
      }
    }
    // skogsranden runt fältet (inte framför kameran)
    for (let i = 0; i < 70; i++) {
      const sida = Math.floor(r() * 3);
      let x, z;
      if (sida === 0) { x = (r() - 0.5) * 120; z = -ROWS * T / 2 - 3 - r() * 24; }
      else { x = (sida === 1 ? -1 : 1) * (COLS * T / 2 + 3 + r() * 20); z = (r() - 0.5) * (ROWS * T + 30); }
      lagg(r() < 0.75 ? val(N.trad) : val(N.buske), mx(x, 0, z, r() * 6.3, 0.45 + r() * 0.2));
    }
    await Promise.all([...Object.entries(grupp).map(([n, l]) => instanser(scen, n, l)), instanser(scen, N.gras, gras, false)]);

    // lagren ovanpå marken: rutorna du når, ramarna
    this.lager = new THREE.Group(); scen.add(this.lager);
    this.rutGeo = new THREE.PlaneGeometry(T * 0.9, T * 0.9).rotateX(-Math.PI / 2);
    this.ramGeo = new THREE.RingGeometry(T * 0.62, T * 0.7, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2);
    this.rutMat = new THREE.MeshBasicMaterial({ color: 0x78dcff, transparent: true, opacity: 0.32, depthWrite: false });
    this.lagerNyckel = '';

    const min = { jarngardet: 'soldat', vintergardet: 'soldat_vinter', askgardet: 'soldat_ask', stjarnsamvaldet: 'soldat_stjarn' }[window.IMPERIUM?.solo?.faction] || 'soldat';
    this.soldat = [min, nyckel === 'SNO' ? 'soldat_vinter' : (min === 'soldat' ? 'soldat_stjarn' : 'soldat')];
    this.vagn = nyckel === 'SNO' ? 'stridsvagn_vinter' : 'stridsvagn';
    const behov = new Set(b.units.map((u) => `${u.type}:${this.modell(u.type, u.side)}`));
    await Promise.all([...behov].map((k) => { const [typ, n] = k.split(':'); return typ === 'INF' ? soldatMall(n) : typ === 'TANK' ? vagnMall(n) : luftMall(n); }));
    for (const u of b.units) await this.skapa(u);
    this.ringGeo = new THREE.RingGeometry(0.95, 1.2, 28).rotateX(-Math.PI / 2);
    this.ringar(b.units);
  }

  async skapa(u) {
    const v = await super.skapa(u);
    v.rot.position.copy(ruta(u.tx, u.ty));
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
    const el = t - k.t0;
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
      // gå till rutan
      const mal = ruta(u.tx, u.ty), d = mal.sub(v.rot.position); d.y = 0;
      const l = d.length();
      v.gar = l > 0.05;
      let rikt = null;
      if (v.gar) { rikt = Math.atan2(-d.z, d.x); v.rot.position.addScaledVector(d.normalize(), Math.min(l, dt * (u.type === 'INF' ? 11 : u.type === 'TANK' ? 13 : 16))); }
      const o = kl?.motstandare(u), ov = o && this.vis.get(o);
      if (!v.gar && ov) { const dd = ov.rot.position.clone().sub(v.rot.position); rikt = Math.atan2(-dd.z, dd.x); }
      if (rikt != null) { let dr = rikt - v.riktning; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.riktning += dr * Math.min(1, dt * 8); }
      v.rot.rotation.y = v.riktning;
      const hp = kl ? kl.hp(u) : u.hp;
      const skjuter = kl?.skjuter(u) && ov;
      let skot = false;
      if (skjuter && t >= (v.nasta || 0)) { skot = true; v.nasta = t + (u.type === 'INF' ? 150 : u.type === 'TANK' ? 430 : 230); }
      const tpos = ov ? ov.rot.position.clone().add(new THREE.Vector3(0, (o.type === 'FLYG' ? FLYG : 0) + 1.4, 0)) : null;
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
          this.small(tpos.clone().setY(o.type === 'FLYG' ? FLYG : 0.3), 0.4);
        }
      } else if (v.plan) {
        v.plan.position.y = FLYG + Math.sin(t / 600 + u.tx) * 0.2;
        for (const s of v.snurr || []) s.nav.rotateOnAxis(s.axel, s.fart * dt);
        if (skot && tpos) {
          const fran = v.plan.localToWorld(new THREE.Vector3(1.5, -0.3, 0)).clone();
          this.skott(fran, tpos, v.eld, 0.07, 0.22);
          this.small(tpos.clone().setY(o.type === 'FLYG' ? FLYG : 0.3), 0.32);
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
    // kameran: ner till närstriden och tillbaka
    let pos = KAM.pos, mal = KAM.mal;
    if (k) {
      const va = this.vis.get(k.att), vd = this.vis.get(k.def);
      if (va && vd) {
        mal = va.rot.position.clone().add(vd.rot.position).multiplyScalar(0.5).setY(1);
        pos = mal.clone().add(KAM.pos.clone().sub(KAM.mal).multiplyScalar(0.42));
      }
    }
    const f = 1 - Math.exp(-dt * 3.2);
    this.kamPos.lerp(pos, f); this.kamMal.lerp(mal, f);
    this.kam.position.copy(this.kamPos); this.kam.lookAt(this.kamMal);
    // närstriden slut: samma avslut som BattleA:s klinch-skärm
    if (k && kl.el >= k.dur) { this.b.klinch = null; k.resolve(); }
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
          const m = new THREE.Mesh(this.rutGeo, this.rutMat); m.position.copy(ruta(x, y, 0.07)); this.lager.add(m);
        }
        for (const e of b.attackFrom.keys()) {
          const m = new THREE.Mesh(this.ramGeo, new THREE.MeshBasicMaterial({ color: 0xff4f4f, transparent: true, depthWrite: false }));
          m.position.copy(ruta(e.tx, e.ty, 0.09)); this.lager.add(m); this.ramar.push(m);
        }
        const s = new THREE.Mesh(this.ramGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
        s.position.copy(ruta(b.sel.tx, b.sel.ty, 0.09)); this.lager.add(s); this.valRam = s;
      }
    }
    for (const m of this.ramar || []) m.material.color.set(Math.floor(t / 180) % 2 ? 0xff4f4f : 0xffb02e);
    if (b.sel && this.valRam) { this.valRam.position.copy(this.vis.get(b.sel)?.rot.position || ruta(b.sel.tx, b.sel.ty)).setY(0.09); this.valRam.material.color.set(Math.floor(t / 250) % 2 ? 0xffffff : 0xffd24f); }
  }

  proj(p) { const q = p.clone().project(this.kam); return [(q.x + 1) / 2 * AW, (1 - q.y) / 2 * AH]; }

  hud() {
    const b = this.b, c = b.ctx, kl = this.kl;
    c.clearRect(0, 0, AW, AH);
    c.imageSmoothingEnabled = false;
    for (const u of b.units) {
      const v = this.vis.get(u);
      const hp = kl ? kl.hp(u) : u.hp;
      if (!v || hp <= 0) continue;
      const [x, y] = this.proj(v.rot.position.clone().setY((u.type === 'FLYG' ? FLYG : 0) + (u.type === 'INF' ? 3.4 : 2.9)));
      drawHpBadge(c, hp, Math.round(x) + 3, Math.round(y) - 4, 1);
    }
    // skadan och läkningen som stiger upp ur rutan (BattleA:s floats)
    const dt = this.forraHud == null ? 16 : Math.min(60, this.t - this.forraHud);
    this.forraHud = this.t;
    c.font = '9px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    for (const f of b.floats) {
      f.ttl -= dt;
      const [x, y] = this.proj(ruta(f.x, f.y, 4));
      c.fillStyle = '#0a0f16'; c.fillText(f.txt, x + 1, y + 1 - (1100 - f.ttl) / 60);
      c.fillStyle = f.heal ? '#4ae37a' : '#ff6b5e'; c.fillText(f.txt, x, y - (1100 - f.ttl) / 60);
    }
    b.floats = b.floats.filter((f) => f.ttl > 0);
  }

  // tryck → ruta: nära ett förband = förbandets ruta (även flygplanet i luften), annars rutan under fingret
  tryck(e) {
    const r = this.b.canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) / r.width * AW, sy = (e.clientY - r.top) / r.height * AH;
    let bast = null, bd = 12;
    for (const u of this.b.units) {
      const v = this.vis.get(u);
      if (!v || u.hp <= 0) continue;
      const [x, y] = this.proj(v.rot.position.clone().setY(u.type === 'FLYG' ? FLYG : 0.9));
      const d = Math.hypot(x - sx, y - sy);
      if (d < bd) { bd = d; bast = u; }
    }
    if (bast) return [bast.tx, bast.ty];
    this.ray.setFromCamera(new THREE.Vector2(sx / AW * 2 - 1, -(sy / AH * 2 - 1)), this.kam);
    const p = new THREE.Vector3();
    if (!this.ray.ray.intersectPlane(this.mark, p)) return [-1, -1];
    return [Math.floor(p.x / T + COLS / 2), Math.floor(p.z / T + ROWS / 2)];
  }

  stang() {
    this.wrap?.removeEventListener('pointerdown', this.lyss, true);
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

window.__taktik3d = { VyA, BattleA };
