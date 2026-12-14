// IMPERIUM V5.30 SLAGFÄLTEN — taktikstridens kartor (BattleA, rutnätet 13 × 8).
// Carl 12-09: «rendera om kartan så det finns mångader av olika kartor baserat på vilken miljö man fightas, vi ska
// också få bonusar om vi är på kullar osv..» och «nya biomer, modeller för allt, man ska kunna fighta i stora städer
// om man fightas i staden..»
//
// Ren logik utan DOM: battleA.js spelar och ritar i 2D, appens taktik3d.js ritar samma rutor i 3D och testerna kör
// filen direkt i node.
//   • terrängkoderna 0–6 betyder samma sak som förut, 7–12 är nya (KULLE, TRÄSK, RUIN, IS, HÖGHUS, TORG/PARK)
//   • mallarna: fyra slagfält per biom (8 biomer) och tre stadsmallar. Fröet väljer mall och fyller i den, så samma
//     frö ger exakt samma karta — i PvP bygger båda spelarna kartan själva ur samma frö
//   • varje karta prövas innan den används (`checkMap`): plats att ställa upp på båda sidor, en väg som även
//     stridsvagnar kan ta mellan sidorna (floderna har broar) och inga instängda fickor. Klarar den inte provet slås
//     en ny variant, och till sist finns alltid den öppna slätten.
import { isAir, normType } from './unittypes.js';

export const COLS = 13, ROWS = 8;

// terrängkoderna
export const TR = { SLATT: 0, SKOG: 1, BERG: 2, VAG: 3, FLOD: 4, BRO: 5, STAD: 6, KULLE: 7, TRASK: 8, RUIN: 9, IS: 10, HOGHUS: 11, TORG: 12 };
// försvaret (varje steg = 12 % mindre skada); träsket gör försvararen sårbarare (12 % mer skada)
export const DEF_BONUS = { 0: 0, 1: 1, 2: 2, 3: 0, 4: 0, 5: 0, 6: 3, 7: 1, 8: -1, 9: 2, 10: 0, 11: 3, 12: 0 };
export const TERR_NAME = { 0: 'SLÄTT', 1: 'SKOG', 2: 'BERG', 3: 'VÄG', 4: 'FLOD', 5: 'BRO', 6: 'STAD', 7: 'KULLE', 8: 'TRÄSK', 9: 'RUIN', 10: 'IS', 11: 'HÖGHUS', 12: 'TORG' };
// höjdfördelen: ett markförband på en kulle som skjuter mot ett mål som inte står på en kulle
export const HILL_BONUS = 1.25;
// infanteri som skjuter ut ur ett höghus
export const TOWER_BONUS = 1.15;

// förflyttningens kostnad per ruta; Infinity = kommer inte in alls. Flyget bryr sig inte om marken.
export function moveCost(type, t) {
  if (isAir(type)) return 1;
  const tank = type === 'TANK', veh = tank || type === 'MEK';   // V5.29: lätt mekaniserat tar sig fram som en lätt vagn
  switch (t) {
    case 1: return veh ? 2 : 1;                                  // skog
    case 2: return tank ? Infinity : veh ? 3 : 2;                // berg
    case 3: case 5: return veh ? 0.5 : 1;                        // väg, bro
    case 4: return Infinity;                                     // vatten stoppar allt utom flyg — ta bron!
    case 7: return veh ? 2 : 1.5;                                // kulle: uppför
    case 8: return tank ? Infinity : veh ? 3 : 2;                // träsket sväljer stridsvagnar
    case 9: return veh ? 2 : 1;                                  // ruiner: rasmassor
    case 10: return tank ? Infinity : 1;                         // isen bär inte en stridsvagn
    case 11: return veh ? Infinity : 1;                          // höghusen: bara till fots
    default: return 1;                                           // slätt, stad, torg/park
  }
}
export const canStand = (type, t) => isFinite(moveCost(type, t));

// försvaret på rutan (flyget har inget skydd av marken)
export function terrDefOf(type, t) { return isAir(type) ? 0 : (DEF_BONUS[t] || 0); }

// skadefaktorn för den som skjuter från rutan `fromT` mot ett mål på rutan `toT`
export function edgeMul(type, fromT, targetType, toT) {
  if (isAir(type)) return 1;
  let m = 1;
  if (fromT === 7 && !isAir(targetType) && toT !== 7) m *= HILL_BONUS;
  if (normType(type) === 'INF' && fromT === 11) m *= TOWER_BONUS;
  return m;
}

// hur gärna AI:n står på rutan (skydd + höjd)
export function coverOf(type, t) {
  if (isAir(type)) return 0;
  return (DEF_BONUS[t] || 0) + (t === 7 ? 0.8 : 0) + (t === 11 && normType(type) === 'INF' ? 0.5 : 0);
}

export function mulberry(seed) {
  let a = seed | 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- provet
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const TANK_OK = (t) => canStand('TANK', t);
const FOT_OK = (t) => t !== 4;
export const MIN_PLATS = 18;   // rutor där även en stridsvagn kan stå, i de fyra kolumnerna närmast kanten

// sammanhängande områden (fyra grannar) av rutor som `ok` släpper igenom
function omraden(terr, ok) {
  const lab = terr.map((r) => r.map(() => -1));
  const storlek = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (lab[y][x] >= 0 || !ok(terr[y][x])) continue;
    const id = storlek.length, q = [[x, y]];
    lab[y][x] = id; let n = 0;
    while (q.length) {
      const [cx, cy] = q.pop(); n++;
      for (const [dx, dy] of N4) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || lab[ny][nx] >= 0 || !ok(terr[ny][nx])) continue;
        lab[ny][nx] = id; q.push([nx, ny]);
      }
    }
    storlek.push(n);
  }
  return { lab, storlek };
}

// platsen att ställa upp på: rutor i kolumnerna närmast kanten där även en stridsvagn kan stå
export function sideRoom(terr, side, cols = 4) {
  let n = 0;
  for (let i = 0; i < cols; i++) {
    const x = side === 0 ? i : COLS - 1 - i;
    for (let y = 0; y < ROWS; y++) if (TANK_OK(terr[y][x])) n++;
  }
  return n;
}

// null = spelbar, annars varför inte
export function checkMap(terr) {
  if (sideRoom(terr, 0) < MIN_PLATS) return 'för lite plats för anfallaren';
  if (sideRoom(terr, 1) < MIN_PLATS) return 'för lite plats för försvararen';
  const vagn = omraden(terr, TANK_OK);
  if (vagn.storlek.length !== 1) return `stridsvagnarna har ${vagn.storlek.length} åtskilda områden`;
  const fot = omraden(terr, FOT_OK);
  if (fot.storlek.length !== 1) return `fotfolket har ${fot.storlek.length} åtskilda områden`;
  // en väg från vänster kant till höger kant (följer av att allt hänger ihop, men säg det rakt ut)
  let v = false, h = false;
  for (let y = 0; y < ROWS; y++) { if (TANK_OK(terr[y][0])) v = true; if (TANK_OK(terr[y][COLS - 1])) h = true; }
  return v && h ? null : 'ingen väg mellan sidorna';
}

// små instängda fickor (en glänta i träsket, en holme i sjön) fylls igen med det som stänger in dem
function lagaFickor(terr) {
  for (const [ok, fyll] of [[FOT_OK, () => 4], [TANK_OK, null]]) {
    const { lab, storlek } = omraden(terr, ok);
    if (storlek.length < 2) continue;
    const stor = storlek.indexOf(Math.max(...storlek));
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const id = lab[y][x];
      if (id < 0 || id === stor || storlek[id] > 4) continue;
      let kod = fyll ? fyll() : null;
      if (kod == null) {
        // grannen som stänger in: vanligast först (deterministiskt)
        const n = {};
        for (const [dx, dy] of N4) { const t = terr[y + dy]?.[x + dx]; if (t != null && !TANK_OK(t)) n[t] = (n[t] || 0) + 1; }
        kod = +Object.keys(n).sort((a, b) => n[b] - n[a] || a - b)[0];
        if (!isFinite(kod)) continue;
        if (kod === 4) kod = 8;   // en holme blir vass, inte vatten (fotfolket ska kunna nå den)
      }
      terr[y][x] = kod;
    }
  }
}

// ---------------------------------------------------------------- byggstenarna
class Karta {
  constructor(r) { this.r = r; this.t = Array.from({ length: ROWS }, () => Array(COLS).fill(0)); }
  in(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS; }
  get(x, y) { return this.in(x, y) ? this.t[y][x] : -1; }
  set(x, y, v) { if (this.in(x, y)) this.t[y][x] = v; }
  int(a, b) { return a + Math.floor(this.r() * (b - a + 1)); }
  p(q) { return this.r() < q; }
  val(l) { return l[Math.floor(this.r() * l.length)]; }
  // strö ut koden på rutor som har en av koderna i `pa`
  stro(v, q, { x0 = 2, x1 = COLS - 3, y0 = 0, y1 = ROWS - 1, pa = [0] } = {}) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (pa.includes(this.get(x, y)) && this.p(q)) this.set(x, y, v);
  }
  // en ellips av koden (pa = null: skriv över allt)
  blob(cx, cy, rx, ry, v, { pa = null, q = 1 } = {}) {
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
      if (pa && !pa.includes(this.t[y][x])) continue;
      if (q < 1 && !this.p(q)) continue;
      this.t[y][x] = v;
    }
  }
  rect(x0, y0, x1, y1, v, { pa = null, q = 1 } = {}) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!this.in(x, y) || (pa && !pa.includes(this.t[y][x])) || (q < 1 && !this.p(q))) continue;
      this.t[y][x] = v;
    }
  }
  // rutor intill en av koderna `nara` (t.ex. vass längs floden)
  kant(v, q, { nara = [4], pa = [0, 1] } = {}) {
    const lista = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!pa.includes(this.t[y][x])) continue;
      if (N4.some(([dx, dy]) => nara.includes(this.get(x + dx, y + dy)))) lista.push([x, y]);
    }
    for (const [x, y] of lista) if (this.p(q)) this.t[y][x] = v;
  }
  // en flod uppifrån och ner som vandrar i sidled; när den byter kolumn fylls båda rutorna så att den hänger ihop
  flodV(x, { lo = 3, hi = 9, drift = 0.45, kod = 4 } = {}) {
    let rx = x;
    for (let y = 0; y < ROWS; y++) {
      this.set(rx, y, kod);
      if (y < ROWS - 1 && this.p(drift)) {
        const nx = Math.max(lo, Math.min(hi, rx + (this.p(0.5) ? -1 : 1)));
        if (nx !== rx) { this.set(nx, y, kod); rx = nx; }
      }
    }
  }
  // vägen tvärs över; vatten och is blir bro. Nära vatten låses vägen rak så att bron får raka anslutningar.
  lagg(x, y) { const t = this.get(x, y); if (t < 0) return; this.t[y][x] = t === 4 || t === 10 || t === 5 ? 5 : 3; }
  naraVatten(x, y) {
    for (let dx = -1; dx <= 2; dx++) for (let dy = -1; dy <= 1; dy++) { const t = this.get(x + dx, y + dy); if (t === 4 || t === 10 || t === 5) return true; }
    return false;
  }
  vagH(y, { x0 = 0, x1 = COLS - 1, drift = 0.3, lo = 1, hi = ROWS - 2 } = {}) {
    let ry = y;
    for (let x = x0; x <= x1; x++) {
      this.lagg(x, ry);
      if (x < x1 && this.p(drift) && !this.naraVatten(x, ry) && !this.naraVatten(x + 1, ry)) {
        const ny = Math.max(lo, Math.min(hi, ry + (this.p(0.5) ? -1 : 1)));
        if (ny !== ry && !this.naraVatten(x, ny)) { this.lagg(x, ny); ry = ny; }
      }
    }
    return ry;
  }
  vagV(x, { y0 = 0, y1 = ROWS - 1, drift = 0.25, lo = 2, hi = COLS - 3 } = {}) {
    let rx = x;
    for (let y = y0; y <= y1; y++) {
      this.lagg(rx, y);
      if (y < y1 && this.p(drift)) {
        const nx = Math.max(lo, Math.min(hi, rx + (this.p(0.5) ? -1 : 1)));
        if (nx !== rx && !this.naraVatten(nx, y) && !this.naraVatten(rx, y)) { this.lagg(nx, y); rx = nx; }
      }
    }
    return rx;
  }
  // n rutor av koden på slätter, helst intill en väg
  hus(n, { x0 = 2, x1 = COLS - 3, y0 = 0, y1 = ROWS - 1, kod = 6 } = {}) {
    const fria = [], vid = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (this.get(x, y) !== 0) continue;
      (N4.some(([dx, dy]) => [3, 5].includes(this.get(x + dx, y + dy))) ? vid : fria).push([x, y]);
    }
    for (let i = 0; i < n; i++) {
      const l = vid.length ? vid : fria;
      if (!l.length) return;
      const [x, y] = l.splice(Math.floor(this.r() * l.length), 1)[0];
      this.t[y][x] = kod;
    }
  }
  // bergsmassor uppe och nere (ett pass i mitten), med kullar som sluttningar
  massor(x0, x1, { djup = [1, 2], slant = 0.6 } = {}) {
    for (let x = x0; x <= x1; x++) {
      const upp = this.int(djup[0], djup[1]), ner = this.int(djup[0], djup[1]);
      for (let y = 0; y < upp; y++) this.set(x, y, 2);
      for (let y = ROWS - ner; y < ROWS; y++) this.set(x, y, 2);
      if (this.p(slant)) this.set(x, upp, 7);
      if (this.p(slant)) this.set(x, ROWS - ner - 1, 7);
    }
  }
}

// ---------------------------------------------------------------- mallarna
// gen(k) fyller i kartan; namnet visas i striden
const floddal = (k, { skog = 0.12, berg = 0.05, kulle = 0.05, vagar = 1, hus = 2, kod = 4, vass = 0 } = {}) => {
  k.stro(1, skog); k.stro(2, berg); k.stro(7, kulle);
  k.flodV(k.int(5, 7), { kod });
  if (vass) k.kant(8, vass);
  const ys = vagar === 2 ? [k.int(1, 3), k.int(4, 6)] : [k.int(2, 5)];
  for (const y of ys) k.vagH(y);
  k.hus(hus);
};
const by = (k, n, { skog = 0.12, kulle = 0.05, berg = 0.03 } = {}) => {
  k.stro(1, skog); k.stro(7, kulle); k.stro(2, berg);
  const y = k.int(2, 5);
  k.vagH(y, { drift: 0.15 });
  if (k.p(0.6)) k.vagV(k.int(5, 7), { drift: 0.15 });
  k.hus(n, { x0: 4, x1: 8, y0: Math.max(0, y - 2), y1: Math.min(ROWS - 1, y + 2) });
};

export const MALLAR = {
  GRAS: [
    { id: 'floddalen', namn: 'FLODDALEN', gen: (k) => floddal(k) },
    { id: 'korsvagen', namn: 'KORSVÄGEN', gen: (k) => by(k, 5) },
    { id: 'asryggen', namn: 'ÅSRYGGEN', gen: (k) => {
      let x = k.int(5, 7);
      for (let y = 0; y < ROWS; y++) {
        k.set(x, y, k.p(0.12) ? 2 : 7);
        if (k.p(0.6)) k.set(x + (k.p(0.5) ? -1 : 1), y, 7);
        if (k.p(0.35)) x = Math.max(4, Math.min(8, x + (k.p(0.5) ? -1 : 1)));
      }
      k.stro(1, 0.14); k.stro(7, 0.04);
      k.vagH(k.int(1, 6), { drift: 0.15 });
    } },
    { id: 'akrarna', namn: 'ÅKRARNA', gen: (k) => {
      for (const hy of [k.int(1, 2), k.int(5, 6)]) for (let x = 2; x <= 10; x++) if (k.p(0.68)) k.set(x, hy, 1);   // häckarna
      for (let i = 0; i < 2; i++) k.blob(k.int(3, 9), k.int(1, 6), 1.1, 0.8, 1, { pa: [0] });                   // dungarna
      k.stro(7, 0.04);
      k.vagH(k.int(3, 4), { drift: 0.2 });
      k.hus(2);
    } },
  ],
  SNO: [
    { id: 'frusna_sjon', namn: 'DEN FRUSNA SJÖN', gen: (k) => {
      k.stro(1, 0.12); k.stro(7, 0.05); k.stro(2, 0.04);
      const cy = k.int(3, 4) - 0.5 + k.r();
      k.blob(6, cy, 2.4, 1.7, 10);
      if (k.p(0.6)) k.set(6, Math.round(cy), 4);   // en vak i isen
      k.vagH(k.val([1, 6]), { drift: 0 });
    } },
    { id: 'bergspasset', namn: 'BERGSPASSET', gen: (k) => {
      k.massor(4, 8, { djup: [1, 2] });
      k.stro(1, 0.12, { x0: 0, x1: 12 });
      k.vagH(k.int(3, 4), { drift: 0.2, lo: 2, hi: 5 });
    } },
    { id: 'taigaskogen', namn: 'TAIGASKOGEN', gen: (k) => {
      k.stro(1, 0.45, { x0: 1, x1: 11 });
      if (k.p(0.5)) k.flodV(k.int(5, 7), { kod: 10, drift: 0.3 });
      k.blob(6, k.int(3, 4), 2.2, 1.5, 0, { pa: [1] });
      k.vagH(k.int(1, 6), { drift: 0.25 });
    } },
    { id: 'byn_snon', namn: 'BYN I SNÖN', gen: (k) => by(k, 6, { skog: 0.15 }) },
  ],
  OKEN: [
    { id: 'oasen', namn: 'OASEN', gen: (k) => {
      k.stro(7, 0.12); k.stro(2, 0.03);
      const cy = k.int(3, 4);
      k.blob(6, cy, 1.2, 0.9, 4);
      k.blob(6, cy, 2.4, 1.9, 1, { pa: [0, 7], q: 0.5 });   // palmerna runt vattnet
      k.hus(3, { x0: 4, x1: 8, y0: cy - 2, y1: cy + 2 });
      k.vagH(k.val([1, 6]), { drift: 0.2 });
    } },
    { id: 'sanddynerna', namn: 'SANDDYNERNA', gen: (k) => {
      const fas = k.r() * 6.3, lut = 0.9 + k.r() * 0.9;
      for (let y = 0; y < ROWS; y++) for (let x = 1; x <= 11; x++) if (Math.sin(x * 0.85 + y * lut + fas) > 0.45) k.set(x, y, 7);
      k.stro(2, 0.03); k.stro(1, 0.02);
      if (k.p(0.5)) k.vagH(k.int(1, 6), { drift: 0.3 });
    } },
    { id: 'wadin', namn: 'WADIN', gen: (k) => {
      const a = k.int(4, 5), b = a + k.int(2, 3);
      for (const cx of [a, b]) for (let y = 0; y < ROWS; y++) if (!k.p(0.18)) k.set(cx, y, 2);   // klippväggarna
      for (let y = 0; y < ROWS; y++) for (const cx of [a - 1, b + 1]) if (k.p(0.35) && k.get(cx, y) === 0) k.set(cx, y, 7);
      if (k.p(0.5)) k.set(Math.round((a + b) / 2), k.int(1, 6), 4);   // en pöl i den torra flodbädden
      k.stro(1, 0.03);
      k.vagH(k.int(2, 5), { drift: 0 });
    } },
    { id: 'ruinstaden', namn: 'RUINSTADEN', gen: (k) => {
      k.stro(7, 0.05); k.stro(2, 0.02);
      k.vagH(k.int(2, 5), { drift: 0 });
      k.vagV(k.int(5, 7), { drift: 0 });
      k.blob(6, 3.5, 3.4, 2.8, 9, { pa: [0], q: 0.42 });
      k.hus(2); k.stro(1, 0.04);
    } },
  ],
  DJUNGEL: [
    { id: 'flodlandskapet', namn: 'FLODLANDSKAPET', gen: (k) => floddal(k, { skog: 0.3, berg: 0.02, kulle: 0.03, vagar: 2, hus: 1, vass: 0.35 }) },
    { id: 'deltat', namn: 'DELTAT', gen: (k) => {
      k.flodV(k.int(3, 4), { lo: 3, hi: 5, drift: 0.35 });
      k.flodV(k.int(8, 9), { lo: 7, hi: 9, drift: 0.35 });
      k.stro(8, 0.28); k.kant(8, 0.35); k.stro(1, 0.15);
      k.vagH(k.int(2, 5), { drift: 0.15 });
    } },
    { id: 'tempelruinerna', namn: 'TEMPELRUINERNA', gen: (k) => {
      k.stro(1, 0.35);
      const cy = k.int(2, 5), vy = cy <= 3 ? cy + 2 : cy - 2;
      k.vagH(vy, { drift: 0 });
      k.set(6, cy, 7);   // tempelkullen
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && k.get(6 + dx, cy + dy) !== 3 && k.p(0.7)) k.set(6 + dx, cy + dy, 9);
      k.stro(9, 0.04, { pa: [0, 1] });
    } },
    { id: 'glantan', namn: 'GLÄNTAN', gen: (k) => {
      k.stro(1, 0.6, { x0: 1, x1: 11 });
      k.blob(6, k.int(3, 4), 2.4, 1.7, 0);
      k.stro(8, 0.08, { pa: [0, 1] }); k.stro(7, 0.04);
      if (k.p(0.5)) k.vagH(k.int(1, 6), { drift: 0.3 });
    } },
  ],
  SAVANN: [
    { id: 'vattenhalet', namn: 'VATTENHÅLET', gen: (k) => {
      k.stro(1, 0.07); k.stro(7, 0.05);
      const cx = k.int(5, 7), cy = k.int(2, 5);
      k.blob(cx, cy, 1.2, 0.9, 4);
      k.kant(8, 0.3, { pa: [0] });   // leran runt hålet
      if (k.p(0.6)) k.vagH(cy <= 3 ? 6 : 1, { drift: 0.2 });
    } },
    { id: 'akaciaslatten', namn: 'AKACIASLÄTTEN', gen: (k) => {
      k.stro(1, 0.1, { x0: 1, x1: 11 }); k.stro(7, 0.08);
      k.vagH(k.int(2, 5), { drift: 0.35 });
    } },
    { id: 'kopjes', namn: 'KLIPPKULLARNA', gen: (k) => {
      for (let i = 0, n = k.int(3, 4); i < n; i++) {
        const cx = k.int(3, 9), cy = k.int(1, 6);
        k.set(cx, cy, k.p(0.6) ? 2 : 7);
        for (const [dx, dy] of N4) if (k.p(0.6) && [0, 1].includes(k.get(cx + dx, cy + dy))) k.set(cx + dx, cy + dy, 7);
      }
      k.stro(1, 0.06);
      if (k.p(0.5)) k.vagH(k.int(1, 6), { drift: 0.3 });
    } },
    { id: 'savannbyn', namn: 'SAVANNBYN', gen: (k) => by(k, 5, { skog: 0.08, kulle: 0.05, berg: 0.02 }) },
  ],
  TAIGA: [
    { id: 'sjoarna', namn: 'SJÖARNA', gen: (k) => {
      k.stro(1, 0.35, { x0: 1, x1: 11 });
      for (let i = 0, n = k.int(2, 3); i < n; i++) k.blob(k.int(3, 9), k.int(1, 6), 1 + k.r() * 0.6, 0.8 + k.r() * 0.4, 4);
      k.vagH(k.int(1, 6), { drift: 0.3 });
      k.stro(7, 0.04);
    } },
    { id: 'myren', namn: 'MYREN', gen: (k) => {
      k.stro(1, 0.3);
      k.blob(6, k.int(3, 4), 3.3, 2.2, 8, { q: 0.85 });
      k.stro(1, 0.12, { pa: [8] });   // tallholmar i myren
      k.vagH(k.int(2, 5), { drift: 0.2 });   // spången
      k.stro(7, 0.03);
    } },
    { id: 'timmerbyn', namn: 'TIMMERBYN', gen: (k) => {
      k.stro(1, 0.3);
      k.flodV(k.int(6, 8), { lo: 5, hi: 9 });
      k.vagH(k.int(2, 5), { drift: 0.15 });
      k.hus(5, { x0: 3, x1: 9 });
    } },
    { id: 'frusna_vattendraget', namn: 'DET FRUSNA VATTENDRAGET', gen: (k) => {
      k.stro(1, 0.32); k.stro(7, 0.04);
      k.flodV(k.int(5, 7), { kod: 10 });
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (k.get(x, y) === 10 && k.p(0.15)) k.set(x, y, 4);   // öppna vakar
      k.vagH(k.int(2, 5), { drift: 0.2 });
      if (k.p(0.5)) k.vagH(k.val([1, 6]), { drift: 0.1 });
    } },
  ],
  HOGLAND: [
    { id: 'bergsdalen', namn: 'BERGSDALEN', gen: (k) => {
      k.massor(2, 10, { djup: [1, 2], slant: 0.65 });
      k.stro(1, 0.08, { x0: 0, x1: 12 });
      k.vagH(k.int(3, 4), { drift: 0.25, lo: 2, hi: 5 });
    } },
    { id: 'terrasserna', namn: 'TERRASSERNA', gen: (k) => {
      const rader = k.p(0.5) ? [1, 3, 5] : [2, 4, 6];
      for (const y of rader) for (let x = 2; x <= 10; x++) if (k.p(0.85)) k.set(x, y, 7);
      k.set(k.int(3, 4), 0, 2); k.set(k.int(8, 9), ROWS - 1, 2);
      k.vagH(k.int(1, 6), { drift: 0.4 });
      k.stro(1, 0.05);
    } },
    { id: 'hogplatan', namn: 'HÖGPLATÅN', gen: (k) => {
      const y0 = k.int(1, 2), y1 = y0 + k.int(2, 3);
      k.rect(4, y0, 8, y1, 7);
      for (let x = 4; x <= 8; x++) for (const y of [y0 - 1, y1 + 1]) if (k.p(0.45)) k.set(x, y, 2);   // branterna
      k.stro(1, 0.05); k.stro(2, 0.03);
      k.vagH(k.int(y0, y1), { drift: 0.2 });
    } },
    { id: 'bergsbyn', namn: 'BERGSBYN', gen: (k) => {
      k.stro(2, 0.12, { x0: 3, x1: 9 }); k.stro(7, 0.15); k.stro(1, 0.05);
      if (k.p(0.4)) k.flodV(k.int(5, 7), { drift: 0.3 });
      const y = k.int(2, 5);
      k.vagH(y, { drift: 0.2 });
      k.hus(4, { x0: 4, x1: 8 });
    } },
  ],
  STEPP: [
    { id: 'oppna_steppen', namn: 'DEN ÖPPNA STÄPPEN', gen: (k) => {
      k.stro(7, 0.09, { x0: 1, x1: 11 }); k.stro(1, 0.025);
      if (k.p(0.6)) k.vagH(k.int(1, 6), { drift: 0.35 });
    } },
    { id: 'steppfloden', namn: 'STÄPPFLODEN', gen: (k) => {
      k.stro(7, 0.06);
      k.flodV(k.int(5, 7), { drift: 0.5 });
      k.kant(1, 0.3, { pa: [0] });   // strandskogen
      k.vagH(k.int(1, 3), { drift: 0.2 });
      if (k.p(0.6)) k.vagH(k.int(4, 6), { drift: 0.2 });
    } },
    { id: 'nomadlagret', namn: 'NOMADLÄGRET', gen: (k) => {
      k.stro(7, 0.07); k.stro(1, 0.02);
      const cx = k.int(7, 9), cy = k.int(2, 5);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && k.p(0.65)) k.set(cx + dx, cy + dy, 6);   // jurtorna
      if (k.p(0.5)) k.vagH(cy <= 3 ? 6 : 1, { drift: 0.3 });
    } },
    { id: 'kurganerna', namn: 'KURGANERNA', gen: (k) => {
      for (let i = 0, n = k.int(5, 7), f = 0; i < n && f < 60; f++) {
        const x = k.int(2, 10), y = k.int(0, 7);
        if (N4.some(([dx, dy]) => k.get(x + dx, y + dy) === 7) || k.get(x, y) !== 0) continue;
        k.set(x, y, 7); i++;
      }
      k.stro(2, 0.015); k.stro(1, 0.02);
      k.vagH(k.int(2, 5), { drift: 0.3 });
    } },
  ],
};

// storstaden: kvarter med höghus, gator i rutnät, torg och parker — ritas i biomets färger
// ---------------------------------------------------------------- V5.33 RYMDEN: månen och Mars
// Samma terrängkoder, annan betydelse (namnen i TERR_NAME_BY_BIOME): kullen är en kraterrand, floden en rimadal
// eller kanjon, träsket en stoftgrop, skogen kristaller (månen) eller basaltpelare (Mars), staden en bas.
const krater = (k, cx, cy, r, { topp = true, golv = 0 } = {}) => {
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const d = Math.hypot((x - cx) / 1.15, y - cy);
    if (d <= r + 0.35 && d >= r - 0.65) { if (k.get(x, y) === 0) k.set(x, y, k.p(0.12) ? 2 : 7); }
    else if (d < r - 0.65 && golv && k.get(x, y) === 0 && k.p(0.7)) k.set(x, y, golv);
  }
  if (topp && r >= 1.8) k.set(Math.round(cx), Math.round(cy), 2);   // centralberget
};
const kratrar = (k, n, { min = 1.1, max = 2.2, golv = 0 } = {}) => {
  for (let i = 0; i < n; i++) krater(k, k.int(3, 9) + k.r() - 0.5, k.int(1, 6) + k.r() - 0.5, min + k.r() * (max - min), { golv: k.p(0.35) ? golv || 8 : 0 });
};
// en åsrygg (dorsum) som slingrar sig över havet
const ryggen = (k, kod = 7) => {
  let y = k.int(1, 6);
  for (let x = 2; x <= 10; x++) { if (k.p(0.85)) k.set(x, y, kod); if (k.p(0.4)) y = Math.max(0, Math.min(ROWS - 1, y + (k.p(0.5) ? -1 : 1))); }
};
MALLAR.MANE = [
  { id: 'kraterfaltet', namn: 'KRATERFÄLTET', gen: (k) => {
    kratrar(k, k.int(3, 4));
    k.stro(8, 0.03); k.stro(1, 0.025);
    k.vagH(k.int(2, 5), { drift: 0.25 });
  } },
  { id: 'mare_slatten', namn: 'DET STILLA HAVET', gen: (k) => {
    ryggen(k);
    if (k.p(0.6)) ryggen(k);
    kratrar(k, 2, { min: 0.9, max: 1.4 });
    k.stro(9, 0.025);
    const y = k.vagH(k.int(2, 5), { drift: 0.2 });
    k.hus(k.int(1, 3), { x0: 4, x1: 8, y0: Math.max(0, y - 1), y1: Math.min(ROWS - 1, y + 1) });
  } },
  { id: 'rimadalen', namn: 'RIMADALEN', gen: (k) => {
    k.flodV(k.int(5, 7), { drift: 0.5 });
    k.kant(7, 0.35, { nara: [4], pa: [0] });
    kratrar(k, 2, { min: 0.9, max: 1.5 });
    k.vagH(k.int(1, 3), { drift: 0.1 });
    if (k.p(0.6)) k.vagH(k.int(4, 6), { drift: 0.1 });
  } },
  { id: 'hoglandet', namn: 'HÖGLANDET', gen: (k) => {
    k.massor(4, 8, { djup: [1, 2], slant: 0.7 });
    kratrar(k, 2, { min: 1, max: 1.6 });
    k.stro(1, 0.03, { x0: 1, x1: 11 });
    k.vagH(k.int(3, 4), { drift: 0.2, lo: 2, hi: 5 });
  } },
  { id: 'polkratern', namn: 'POLKRATERN', gen: (k) => {
    const cy = k.int(3, 4);
    k.blob(6, cy, 2.6, 1.9, 10);
    krater(k, 6, cy, 3.1, { topp: false });
    k.stro(7, 0.06); k.stro(2, 0.03);
    k.vagH(k.val([0, 7]), { drift: 0 });
  } },
];
MALLAR.MARS = [
  { id: 'kanjonen', namn: 'KANJONEN', gen: (k) => {
    const a = k.int(1, 2), b = a + k.int(4, 5);
    for (let x = 2; x <= 10; x++) {
      for (let y = 0; y <= a - 1; y++) k.set(x, y, k.p(0.7) ? 2 : 7);
      for (let y = b + 1; y < ROWS; y++) k.set(x, y, k.p(0.7) ? 2 : 7);
      if (k.p(0.45)) k.set(x, a, 7);
      if (k.p(0.45)) k.set(x, b, 7);
    }
    k.stro(9, 0.08, { y0: a + 1, y1: b - 1 });   // ras från kanjonväggarna
    k.stro(1, 0.04, { y0: a + 1, y1: b - 1 });
    k.vagH(Math.round((a + b) / 2), { drift: 0.25, lo: a + 1, hi: b - 1 });
  } },
  { id: 'vulkanen', namn: 'VULKANSLUTTNINGEN', gen: (k) => {
    const cx = k.int(5, 7), cy = k.int(2, 5);
    k.blob(cx, cy, 3.2, 2.4, 7, { pa: [0] });
    krater(k, cx, cy, 1.2, { topp: false, golv: 8 });
    for (let i = 0; i < 3; i++) { let x = cx + k.int(-1, 1), y = cy; for (let n = 0; n < 4; n++) { y += k.p(0.5) ? 1 : -1; x += k.int(-1, 1); if (k.get(x, y) === 0 || k.get(x, y) === 7) k.set(x, y, 9); } }   // lavaströmmar
    k.vagH(k.val([0, 1, 6, 7]), { drift: 0.2 });
  } },
  { id: 'dynfaltet', namn: 'DYNFÄLTET', gen: (k) => {
    const fas = k.r() * 6.3, lut = 0.7 + k.r() * 0.9;
    for (let y = 0; y < ROWS; y++) for (let x = 1; x <= 11; x++) if (Math.sin(x * 0.9 + y * lut + fas) > 0.5) k.set(x, y, 7);
    k.stro(8, 0.05); k.stro(1, 0.03);
    if (k.p(0.5)) k.vagH(k.int(1, 6), { drift: 0.3 });
  } },
  { id: 'polarkappan', namn: 'POLARKAPPAN', gen: (k) => {
    for (let i = 0; i < 3; i++) k.blob(k.int(3, 9), k.int(1, 6), 1.4 + k.r(), 0.9 + k.r() * 0.6, 10, { pa: [0] });
    for (let y = 0; y < ROWS; y++) if (k.p(0.35)) for (let x = 2; x <= 10; x++) if (k.get(x, y) === 0 && k.p(0.5)) k.set(x, y, 7);   // lagren
    k.vagH(k.int(2, 5), { drift: 0.2 });
  } },
  { id: 'kraterfaltet_mars', namn: 'NEDSLAGSFÄLTET', gen: (k) => {
    kratrar(k, k.int(2, 4), { min: 1.1, max: 2.4 });
    k.stro(1, 0.03); k.stro(9, 0.03);
    k.vagH(k.int(2, 5), { drift: 0.25 });
  } },
  { id: 'hoglandet_mars', namn: 'HÖGLANDET', gen: (k) => {
    k.massor(3, 9, { djup: [1, 2], slant: 0.6 });
    kratrar(k, 1, { min: 1, max: 1.5 });
    k.stro(1, 0.05, { x0: 1, x1: 11 });
    const y = k.vagH(k.int(3, 4), { drift: 0.25, lo: 2, hi: 5 });
    k.hus(k.int(1, 2), { x0: 5, x1: 7, y0: y - 1, y1: y + 1 });
  } },
];
// 1.6 VENUS: lavaslätter, svavelkristaller, koronornas ringar och de veckade tesserorna. 4 = lavaflod (som en ravin),
// 10 = svavelsjö (som isen: tunga fordon kommer inte fram), 9 = stelnade lavablock, 1 = svavelkristaller.
MALLAR.VENUS = [
  { id: 'lavaslatten', namn: 'LAVASLÄTTEN', gen: (k) => {
    for (let i = 0; i < 2; i++) { let x = k.int(3, 9), y = k.p(0.5) ? 0 : ROWS - 1; for (let n = 0; n < 6; n++) { if (k.get(x, y) === 0) k.set(x, y, 9); y += y < 4 ? 1 : -1; x += k.int(-1, 1); } }   // stelnade lavaströmmar
    k.stro(8, 0.05); k.stro(1, 0.025);
    k.vagH(k.int(2, 5), { drift: 0.25 });
  } },
  { id: 'svavelfaltet', namn: 'SVAVELFÄLTET', gen: (k) => {
    for (let i = 0; i < 2; i++) k.blob(k.int(3, 9), k.int(1, 6), 1.2 + k.r() * 0.8, 0.8 + k.r() * 0.6, 10, { pa: [0] });
    k.stro(1, 0.09); k.stro(8, 0.04);
    k.vagH(k.int(2, 5), { drift: 0.3 });
  } },
  { id: 'vulkanen_venus', namn: 'SKÖLDVULKANEN', gen: (k) => {
    const cx = k.int(5, 7), cy = k.int(2, 5);
    k.blob(cx, cy, 3.4, 2.5, 7, { pa: [0] });
    krater(k, cx, cy, 1.1, { topp: false, golv: 10 });
    for (let i = 0; i < 4; i++) { let x = cx + k.int(-1, 1), y = cy; for (let n = 0; n < 4; n++) { y += k.p(0.5) ? 1 : -1; x += k.int(-1, 1); if (k.get(x, y) === 0 || k.get(x, y) === 7) k.set(x, y, 9); } }
    k.stro(1, 0.03);
    k.vagH(k.val([0, 1, 6, 7]), { drift: 0.2 });
  } },
  { id: 'koronan', namn: 'KORONAN', gen: (k) => {
    const cx = k.int(5, 7) + k.r() - 0.5, cy = k.int(3, 4);
    // ringen av sprickor och åsar runt en sänka
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const d = Math.hypot((x - cx) / 1.2, y - cy);
      if (d <= 3.1 && d >= 2.2) { if (k.get(x, y) === 0) k.set(x, y, k.p(0.25) ? 2 : 7); }
      else if (d < 1.4 && k.get(x, y) === 0 && k.p(0.6)) k.set(x, y, 8);
    }
    k.stro(1, 0.03);
    k.vagH(k.val([0, 7]), { drift: 0 });
  } },
  { id: 'tesseran', namn: 'TESSERAN', gen: (k) => {
    k.massor(3, 9, { djup: [1, 2], slant: 0.8 });
    const fas = k.r() * 6.3;
    for (let y = 0; y < ROWS; y++) for (let x = 2; x <= 10; x++) if (k.get(x, y) === 0 && Math.sin(x * 1.3 + y * 0.4 + fas) > 0.7) k.set(x, y, 7);   // vecken
    k.stro(9, 0.03);
    const y = k.vagH(k.int(3, 4), { drift: 0.25, lo: 2, hi: 5 });
    k.hus(k.int(1, 2), { x0: 5, x1: 7, y0: y - 1, y1: y + 1 });
  } },
  { id: 'metallberget', namn: 'METALLBERGET', gen: (k) => {
    k.massor(4, 8, { djup: [1, 2], slant: 0.6 });
    kratrar(k, 1, { min: 1, max: 1.4, golv: 10 });
    k.stro(1, 0.04, { x0: 1, x1: 11 });
    k.flodV(k.int(5, 7), { drift: 0.4 });
    k.vagH(k.int(2, 5), { drift: 0.2, lo: 2, hi: 5 });
  } },
];
export const TERR_NAME_BY_BIOME = {
  MANE: { 0: 'REGOLIT', 1: 'KRISTALLER', 2: 'MASSIV', 3: 'ROVERSPÅR', 4: 'RIMA (KLYFTA)', 5: 'BRYGGA', 6: 'BAS', 7: 'KRATERRAND', 8: 'STOFTGROP', 9: 'VRAKDELAR', 10: 'IS', 11: 'BAS', 12: 'LANDNINGSPLATTA' },
  MARS: { 0: 'STOFTSLÄTT', 1: 'BASALTPELARE', 2: 'KLIPPOR', 3: 'ROVERSPÅR', 4: 'RAVIN', 5: 'BRYGGA', 6: 'BAS', 7: 'SLUTTNING', 8: 'LÖST STOFT', 9: 'LAVABLOCK', 10: 'KOLDIOXIDIS', 11: 'BAS', 12: 'LANDNINGSPLATTA' },
  VENUS: { 0: 'LAVASLÄTT', 1: 'SVAVELKRISTALLER', 2: 'KLIPPOR', 3: 'SPÅR', 4: 'LAVAFLOD', 5: 'BRYGGA', 6: 'TRYCKKUPOL', 7: 'SLUTTNING', 8: 'ASKA', 9: 'LAVABLOCK', 10: 'SVAVELSJÖ', 11: 'BAS', 12: 'LANDNINGSPLATTA' },
};

const gator = (k, rader, kolumner, { flod = false } = {}) => {
  k.rect(0, 0, COLS - 1, ROWS - 1, 11);
  if (flod) { k.flodV(6, { drift: 0, lo: 6, hi: 6 }); kolumner = kolumner.filter((x) => Math.abs(x - 6) > 1); }
  for (const x of kolumner) for (let y = 0; y < ROWS; y++) k.lagg(x, y);
  for (const y of rader) k.vagH(y, { drift: 0 });
  // kanterna: torg och låga hus, där arméerna ställer upp
  for (let y = 0; y < ROWS; y++) for (const x of [0, COLS - 1]) if (k.get(x, y) === 11) k.set(x, y, 12);
  for (let y = 0; y < ROWS; y++) for (const x of [1, COLS - 2]) if (k.get(x, y) === 11) k.set(x, y, k.p(0.55) ? 6 : k.p(0.5) ? 12 : 11);
};
export const URBAN = [
  { id: 'stad_centrum', namn: 'STADSKÄRNAN', gen: (k) => {
    gator(k, k.val([[2, 5], [1, 4, 6], [3, 6]]), k.val([[3, 6, 9], [2, 5, 8, 10], [3, 7, 10]]), { flod: k.p(0.4) });
    // stora torget och en park
    const tx = k.int(4, 7), ty = k.int(1, 5);
    k.rect(tx, ty, tx + 1, ty + 1, 12, { pa: [11] });
    k.stro(12, 0.08, { pa: [11] }); k.stro(9, 0.05, { pa: [11] });
  } },
  { id: 'stad_forort', namn: 'FÖRORTEN', gen: (k) => {
    k.rect(0, 0, COLS - 1, ROWS - 1, 6);
    k.stro(12, 0.3, { x0: 0, x1: 12, pa: [6] });
    k.stro(0, 0.12, { x0: 0, x1: 12, pa: [6] });
    for (let i = 0; i < 3; i++) { const x = k.int(3, 9), y = k.int(0, 6); k.rect(x, y, x + k.int(0, 1), y + k.int(0, 1), 11); }   // lamellhusen
    for (const x of [k.int(2, 4), k.int(8, 10)]) for (let y = 0; y < ROWS; y++) k.lagg(x, y);
    k.vagH(k.int(1, 3), { drift: 0 }); k.vagH(k.int(4, 6), { drift: 0 });
    k.stro(1, 0.06, { x0: 0, x1: 12, pa: [12, 0] });   // träden i parkerna
    if (k.p(0.4)) k.blob(k.int(4, 8), k.int(2, 5), 1.2, 0.8, 9, { pa: [6] });   // ett nedbrunnet industriområde
  } },
  { id: 'stad_bombad', namn: 'DEN SÖNDERBOMBADE STADEN', gen: (k) => {
    gator(k, k.val([[2, 5], [1, 4, 6]]), k.val([[3, 6, 9], [2, 5, 8, 10]]), { flod: k.p(0.3) });
    k.stro(9, 0.5, { x0: 1, x1: 11, pa: [11, 6] });   // raserade kvarter
    k.stro(0, 0.12, { x0: 1, x1: 11, pa: [11, 9] });  // kratrar och tomma tomter
    k.stro(9, 0.12, { x0: 2, x1: 10, pa: [3] });      // gator fulla av rasmassor
  } },
];

// den öppna slätten: alltid spelbar, nödfallet om inget annat går
const OPPEN = { id: 'oppet_falt', namn: 'DET ÖPPNA FÄLTET', gen: (k) => { k.stro(1, 0.1); k.stro(7, 0.05); k.vagH(k.int(2, 5), { drift: 0.2 }); } };

// kanterna där arméerna ställer upp: berg blir kullar, träsk slätt (vatten och is lämnas, de prövas)
function kanter(k) {
  for (let y = 0; y < ROWS; y++) for (const x of [0, 1, COLS - 2, COLS - 1]) {
    const t = k.t[y][x];
    if (t === 2) k.t[y][x] = 7; else if (t === 8) k.t[y][x] = 0; else if (t === 11 && (x === 0 || x === COLS - 1)) k.t[y][x] = 12;
  }
}

// kartan för en strid: { terr, id, namn }. Samma (biom, frö, stad) ger alltid samma karta.
// `mall` (test): tvinga en viss mall.
export function genBattleMap(biome, seed, urban = false, mall = null) {
  const r = mulberry(seed || 7);
  const lista = urban ? URBAN : (MALLAR[biome] || MALLAR.GRAS);
  let start = Math.floor(r() * lista.length);
  if (mall) { const i = lista.findIndex((m) => m.id === mall); if (i >= 0) start = i; }
  for (let i = 0; i < lista.length; i++) {
    const m = lista[(start + i) % lista.length];
    for (let f = 0; f < 6; f++) {
      const k = new Karta(r);
      m.gen(k);
      kanter(k);
      lagaFickor(k.t);
      if (!checkMap(k.t)) return { terr: k.t, id: m.id, namn: m.namn, urban: !!urban };
    }
  }
  for (;;) {
    const k = new Karta(r);
    OPPEN.gen(k);
    if (!checkMap(k.t)) return { terr: k.t, id: OPPEN.id, namn: OPPEN.namn, urban: false };
  }
}
