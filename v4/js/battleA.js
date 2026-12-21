// IMPERIUM v3 — PROTOTYP A: turbaserad taktikstrid à la Advance Wars
// Karta med vägar (snabb förflyttning), flod med bro, skog/berg/städer
// (försvarsbonus), klinch-skärm där antalet sprites speglar HP.
// V5.30 SLAGFÄLTEN: kartan kommer ur mallarna i battlemaps.js (biomets slagfält eller storstaden), med kullar
// (höjdfördel), träsk, ruiner, is, höghus och torg.
import { UNIT_TYPES, attackDamage, drawUnit, drawHpBadge, BIOMES, drawTree, drawHouse, drawMountain, tint, lighten, warSprite, consolidate, isAir, UNIT_W, enemySkin, ownSkin } from './units.js';
import { COLS, ROWS, DEF_BONUS, TERR_NAME, TERR_NAME_BY_BIOME, moveCost as terrMoveCost, terrDefOf, edgeMul, coverOf, canStand, genBattleMap } from './battlemaps.js';
import { ljud } from './ljud.js';   // V5.34

const TILE = 32;
const P_COL = '#ff4f4f', E_COL = '#4fa8ff';

// terrängkoder: 0 slätt, 1 skog, 2 berg, 3 väg, 4 flod, 5 bro, 6 stad — och sedan V5.30 7 kulle, 8 träsk, 9 ruin,
// 10 is, 11 höghus, 12 torg/park. Reglerna och kartmallarna ligger i battlemaps.js.
function tileHash(x, y) { return Math.abs((x * 73856093) ^ (y * 19349663)) % 997; }

// Kenney Tiny Battle (CC0) — 16px-tiles uppskalade till 32px-rutor.
// Biomer får en färgtvätt ovanpå (snö/öken/djungel).
const TILEIMG = new Image();
TILEIMG.src = 'assets/tiles/tilemap.png';
const BIOME_WASH = {
  SNO: 'rgba(224,238,248,0.50)',
  OKEN: 'rgba(216,178,104,0.45)',
  DJUNGEL: 'rgba(16,86,40,0.35)',
  SAVANN: 'rgba(214,178,92,0.38)',
  TAIGA: 'rgba(34,70,58,0.32)',
  HOGLAND: 'rgba(150,146,128,0.34)',
  STEPP: 'rgba(206,192,112,0.34)',
};

export class BattleA {
  // opts: {canvas, klinchCanvas, klinchEl, biome, atk, def, seed, urban, onEnd, setStatus}
  // V5.30: urban = striden står i en storstad (stadsmallarna i biomets färger), mapId = tvinga en mall (test),
  // quick = inga pauser i AI:ns drag och ingen klinch (test)
  constructor(opts) {
    // V5.34: fanfaren när striden avgörs (min sida vann eller förlorade; ingen vid reträtt)
    this.o = { ...opts, onEnd: (r) => { if (!r.retreat && !opts.quick && !r.fanfarKlar) ljud.fanfar(r.winner === (this.mySide < 0 ? 0 : this.mySide) ? 'seger' : 'nederlag'); opts.onEnd?.(r); } };
    this.canvas = opts.canvas;
    this.ctx = this.canvas.getContext('2d');
    this.kcv = opts.klinchCanvas;
    this.kctx = this.kcv.getContext('2d');
    this.biomeKey = opts.biome in BIOMES ? opts.biome : 'GRAS';
    this.biome = BIOMES[this.biomeKey];
    this.canvas.width = COLS * TILE;
    this.canvas.height = ROWS * TILE;
    this.kcv.width = 420; this.kcv.height = 170;

    this._genMap();

    // KARTAN bestämmer hur många brickor som får plats. Vi räknar de faktiskt
    // farbara rutorna på varje sida och slår ihop förbanden tills de ryms —
    // så det finns inget hårt tak på arméstorleken, hur stor den än blir.
    // V5.30: bara rutor där även en stridsvagn kan stå räknas (inte berg, vatten, träsk, is eller höghus), så att
    // varje förband alltid får en ruta det kan stå på
    const atkCols = [0, 1, 2, 3, 4, 5];
    const defCols = [COLS - 1, COLS - 2, COLS - 3, COLS - 4, COLS - 5, COLS - 6];
    const capacity = (cols) => {
      let n = 0;
      for (const tx of cols) {
        for (let ty = 0; ty < ROWS; ty++) if (canStand('TANK', this.terr[ty][tx])) n++;
      }
      return Math.max(1, n);
    };
    // sikta på fyra kolumner så det finns luft att manövrera i — placeringen
    // får sedan använda sex kolumner om terrängen kräver det
    const atkFit = consolidate(opts.atk || [], capacity(atkCols.slice(0, 4)));
    const defFit = consolidate(opts.def || [], capacity(defCols.slice(0, 4)));

    this.units = [];
    atkFit.forEach((u) => this.units.push({ ...u, side: 0, tx: 0, ty: 0, moved: false }));
    defFit.forEach((u) => this.units.push({ ...u, side: 1, tx: COLS - 1, ty: 0, moved: false }));
    const seen = new Set();
    // en ruta förbandet kan stå på (fordonen inte i träsket, på isen eller i höghusen); berg och vatten aldrig
    const ok = (u, t) => t !== 2 && t !== 4 && canStand(u.type, t);
    const place = (u, cols) => {
      for (const tx of cols) {
        for (let ty = 0; ty < ROWS; ty++) {
          const key = tx + ',' + ty;
          if (seen.has(key) || !ok(u, this.terr[ty][tx])) continue;
          u.tx = tx; u.ty = ty; seen.add(key);
          return;
        }
      }
      // nödfall: första lediga rutan förbandet kan stå på, var som helst
      for (let tx = 0; tx < COLS; tx++) {
        for (let ty = 0; ty < ROWS; ty++) {
          const key = tx + ',' + ty;
          if (!seen.has(key) && canStand(u.type, this.terr[ty][tx]) && this.terr[ty][tx] !== 4) { u.tx = tx; u.ty = ty; seen.add(key); return; }
        }
      }
    };
    // fordonen först (de kan stå på minst), sedan fotfolket och flyget — ordningen i listan rörs inte (PvP-synken
    // pekar ut förbanden med sitt nummer)
    const veh = (u) => u.type === 'TANK' || u.type === 'MEK';
    for (const u of this.units) if (veh(u)) place(u, u.side === 0 ? atkCols : defCols);
    for (const u of this.units) if (!veh(u)) place(u, u.side === 0 ? atkCols : defCols);
    // V5.15: läkning fyller aldrig på mer än förbandet hade när striden började
    for (const u of this.units) u.max = u.hp;

    // PvP: båda spelarna styr sin egen sida — ingen AI spelar åt någon.
    // opts.pvp = { role: 'att' | 'def', send(action) }
    // role 'spec' = åskådare (TV:n) som bara ser striden spelas upp
    this.pvp = opts.pvp || null;
    this.mySide = this.pvp?.role === 'def' ? 1 : (this.pvp?.role === 'spec' ? -1 : 0);
    this._remoteQ = [];

    this.turn = 0;
    this.sel = null;
    this.reach = new Map();
    this.attackFrom = new Map();
    this.klinch = null;
    this.busy = false;
    this.done = false;
    this.floats = [];

    this.canvas.addEventListener('pointerdown', (e) => {
      const r = this.canvas.getBoundingClientRect();
      const tx = Math.floor((e.clientX - r.left) / r.width * COLS);
      const ty = Math.floor((e.clientY - r.top) / r.height * ROWS);
      this.tapTile(tx, ty);
    });

    this._status(`${this.mapName} — DIN TUR — TRYCK PÅ EN ENHET`);   // V5.30: slagfältets namn
    this._raf = requestAnimationFrame((t) => this._frame(t));
  }

  // V5.30: kartan ur mallarna (battlemaps.js). Samma frö + biom + stad ger samma karta hos båda spelarna i PvP.
  _genMap() {
    const m = genBattleMap(this.biomeKey, this.o.seed || 7, !!this.o.urban, this.o.mapId || null);
    this.terr = m.terr;
    this.mapId = m.id;
    this.mapName = m.namn;
    this.urban = m.urban;
  }

  destroy() { this.done = true; cancelAnimationFrame(this._raf); }
  _status(s) { this.o.setStatus?.(s); }
  unitAt(tx, ty) { return this.units.find((u) => u.tx === tx && u.ty === ty && u.hp > 0); }
  terrDef(u) { return terrDefOf(u.type, this.terr[u.ty][u.tx]); }
  // V5.30: höjdfördelen (kulle) och skottläget ur höghusen — skadefaktorn för `u` på rutan (x, y) mot `target`
  edge(u, x, y, target) { return edgeMul(u.type, this.terr[y][x], target.type, this.terr[target.ty][target.tx]); }

  // V5.15: forskningen ger förbanden hälsa (hp %), räckvidd (rng), rörlighet (mv)
  // och läkning (heal) — boost.up[typ] från anfallarens/försvararens forskning
  up(u) { return ((u.side === 0 ? this.o.atkBoost : this.o.defBoost)?.up?.[u.type]) || {}; }
  rangeOf(u) { return 1 + (this.up(u).rng || 0); }
  // skada efter mottagarens hälsa: +100 % hälsa = hälften så stor skada
  _soak(dmg, u) { return Math.max(1, Math.round(dmg / (1 + (this.up(u).hp || 0) / 100))); }

  _heal(side) {
    for (const u of this.units) {
      if (u.side !== side || u.hp <= 0) continue;
      const h = this.up(u).heal || 0;
      const room = (u.max ?? u.hp) - u.hp;
      if (!h || room <= 0) continue;
      const add = Math.min(h, room);
      u.hp += add;
      this.floats.push({ x: u.tx, y: u.ty, txt: '+' + add, ttl: 1100, heal: true });
    }
  }

  moveCost(type, terr) { return terrMoveCost(type, terr); }   // V5.30: reglerna i battlemaps.js

  // Avståndskarta FRAM till en punkt över faktiskt framkomlig mark. Utan den
  // går AI:n rakt mot fienden i fågelvägen och FASTNAR vid floden i stället för
  // att söka sig till bron — striden kunde då aldrig ta slut.
  // V5.30: avståndet räknas till närmaste ruta varifrån förbandet kan SKJUTA på målet (inom räckvidd och där det
  // kan stå), inte till målets egen ruta — en stridsvagn kommer aldrig in i ett höghus, men kan skjuta in från gatan.
  _flowField(u, tx, ty) {
    const R = this.rangeOf(u);
    const dist = new Map();
    const q = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const d = Math.abs(x - tx) + Math.abs(y - ty);
      if (d < 1 || d > R || !isFinite(this.moveCost(u.type, this.terr[y][x]))) continue;
      dist.set(x + ',' + y, 0); q.push([x, y, 0]);
    }
    if (!q.length) { dist.set(tx + ',' + ty, 0); q.push([tx, ty, 0]); }
    while (q.length) {
      const [x, y, d] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const step = this.moveCost(u.type, this.terr[ny][nx]);
        if (!isFinite(step)) continue;
        const nd = d + step;
        const key = nx + ',' + ny;
        if (dist.has(key) && dist.get(key) <= nd) continue;
        dist.set(key, nd);
        q.push([nx, ny, nd]);
      }
    }
    return dist;
  }

  _computeReach(u) {
    this.reach.clear();
    this.attackFrom.clear();
    const mv = UNIT_TYPES[u.type].mv + (this.up(u).mv || 0);   // V5.15: +rörlighet
    const dist = new Map([[u.tx + ',' + u.ty, 0]]);
    const q = [[u.tx, u.ty, 0]];
    while (q.length) {
      const [x, y, d] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const occ = this.unitAt(nx, ny);
        if (occ && occ !== u) continue;
        const nd = d + this.moveCost(u.type, this.terr[ny][nx]);
        if (nd > mv) continue;
        const key = nx + ',' + ny;
        if (dist.has(key) && dist.get(key) <= nd) continue;
        dist.set(key, nd);
        q.push([nx, ny, nd]);
      }
    }
    for (const key of dist.keys()) this.reach.set(key, true);
    // V5.15: räckvidden ur forskningen — förbandet kan slå från längre håll
    const R = this.rangeOf(u);
    for (const e of this.units) {
      if (e.side === u.side || e.hp <= 0) continue;
      for (const key of this.reach.keys()) {
        const [fx, fy] = key.split(',').map(Number);
        const d = Math.abs(fx - e.tx) + Math.abs(fy - e.ty);
        if (d < 1 || d > R) continue;
        const occ = this.unitAt(fx, fy);
        if (occ && occ !== u) continue;
        const prev = this.attackFrom.get(e);
        const better = !prev || (Math.abs(fx - u.tx) + Math.abs(fy - u.ty)) < (Math.abs(prev.tx - u.tx) + Math.abs(prev.ty - u.ty));
        if (better) this.attackFrom.set(e, { tx: fx, ty: fy });
      }
    }
  }

  async tapTile(tx, ty) {
    if (this.busy || this.done || this.turn !== this.mySide) return;
    if (tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS) this.o.setTerrain?.(this.terr[ty][tx]);
    const me = this.mySide, foe = 1 - this.mySide;
    const target = this.unitAt(tx, ty);
    if (this.sel) {
      if (target && target.side === foe && this.attackFrom.has(target)) {
        const from = this.attackFrom.get(target);
        this.sel.tx = from.tx; this.sel.ty = from.ty;
        this._sendAct({ t: 'atk', u: this.units.indexOf(this.sel), v: this.units.indexOf(target), x: from.tx, y: from.ty });
        await this._attack(this.sel, target);
        this._deselect();
        this._checkAllMoved();
        return;
      }
      if (target && target.side === me && !target.moved && target !== this.sel) {
        this.sel = target; this._computeReach(target);
        this._selStatus(target);
        return;
      }
      if (!target && this.reach.has(tx + ',' + ty)) {
        this._sendAct({ t: 'mv', u: this.units.indexOf(this.sel), x: tx, y: ty });
        this.sel.tx = tx; this.sel.ty = ty;
        this.sel.moved = true;
        this._deselect();
        this._checkAllMoved();
        return;
      }
      this._deselect();
      return;
    }
    if (target && target.side === me && !target.moved) {
      this.sel = target;
      this._computeReach(target);
      this._selStatus(target);
    }
  }

  // ---------- PvP-synk: varje drag speglas till motståndaren ----------
  _sendAct(act) { if (this.pvp) this.pvp.send?.(act); }

  // motståndarens drag kommer in via värden — kön ser till att inget tappas
  // medan en klinch-animation spelas
  applyRemote(act) {
    this._remoteQ.push(act);
    this._drainRemote();
  }

  async _drainRemote() {
    if (this._draining || this.done) return;
    this._draining = true;
    while (this._remoteQ.length && !this.done) {
      if (this.busy) { await new Promise((r) => setTimeout(r, 120)); continue; }
      const act = this._remoteQ.shift();
      if (act.t === 'mv') {
        const u = this.units[act.u];
        if (u) { u.tx = act.x; u.ty = act.y; u.moved = true; }
      } else if (act.t === 'atk') {
        const u = this.units[act.u], v = this.units[act.v];
        if (u && v) { u.tx = act.x; u.ty = act.y; await this._attack(u, v); }
      } else if (act.t === 'end') {
        this._beginTurn(1 - this.turn);
      } else if (act.t === 'retreat') {
        this._foeRetreated();
      }
    }
    this._draining = false;
  }

  _beginTurn(side) {
    this.turn = side;
    for (const u of this.units) u.moved = false;
    this._heal(side);   // V5.15
    this._deselect();
    this._status(this.mySide < 0
      ? (side === 0 ? 'ANFALLARENS TUR' : 'FÖRSVARARENS TUR')
      : (side === this.mySide ? 'DIN TUR' : 'MOTSTÅNDARENS TUR…'));
    this._roundGuard();
  }

  _foeRetreated() {
    if (this.done) return;
    this.done = true;
    this.o.onEnd?.({
      winner: this.mySide === 0 ? 0 : 1,
      foeRetreat: true,
      survivors: this.units.filter((u) => u.side === 0).map(({ type, hp }) => ({ type, hp })),
      defSurvivors: this.units.filter((u) => u.side === 1).map(({ type, hp }) => ({ type, hp })),
    });
  }

  _selStatus(u) {
    const tt = this.terr[u.ty][u.tx], t = TERR_NAME_BY_BIOME[this.biomeKey]?.[tt] || TERR_NAME[tt];   // V5.33: månens och Mars namn
    const d = this.terrDef(u);
    const R = this.rangeOf(u);   // V5.15
    // V5.30: kullens höjdfördel och skottläget i höghusen
    const extra = isAir(u.type) ? '' : tt === 7 ? ' • HÖJDFÖRDEL +25 %' : tt === 11 && u.type === 'INF' ? ' • SKOTTLÄGE +15 %' : '';
    this._status(`${u.side === 1 && this.o.enemyNames?.[u.type] ? this.o.enemyNames[u.type] : UNIT_TYPES[u.type].name} HP ${u.hp} • ${t}${d ? ` (FÖRSVAR ${d > 0 ? '+' : ''}${d})` : ''}${extra}${R > 1 ? ` • RÄCKVIDD ${R}` : ''} — VÄLJ RUTA/FIENDE`);
  }

  _deselect() { this.sel = null; this.reach.clear(); this.attackFrom.clear(); if (this.turn === this.mySide) this._status('DIN TUR'); }

  _checkAllMoved() {
    if (this.units.every((u) => u.side !== this.mySide || u.hp <= 0 || u.moved)) this.endTurn();
  }

  endTurn() {
    if (this.busy || this.done || this.turn !== this.mySide) return;
    this._deselect();
    if (this.pvp) {
      // PvP: motståndaren spelar sin egen tur på sin skärm
      this._sendAct({ t: 'end' });
      this._beginTurn(1 - this.mySide);
      return;
    }
    this.turn = 1;
    this._status('FIENDENS TUR…');
    this._enemyTurn();
  }

  // gemensam rundräknare — ingen strid får pågå i evighet
  _roundGuard() {
    if (this.turn !== 0) return;
    this.round = (this.round || 0) + 1;
    if (this.round < 30 || this.done) return;
    const atk = this.units.filter((u) => u.side === 0);
    const def = this.units.filter((u) => u.side === 1);
    const val = (l) => l.reduce((a, u) => a + (UNIT_W[u.type] || 1) * (u.hp / 10), 0);
    this.done = true;
    this._status('STRIDEN HAR DRAGIT UT PÅ TIDEN — AVGÖRS PÅ STYRKEFÖRHÅLLANDET');
    this.o.onEnd?.({
      winner: val(atk) >= val(def) ? 0 : 1,
      survivors: atk.map(({ type, hp }) => ({ type, hp })),
      defSurvivors: def.map(({ type, hp }) => ({ type, hp })),
      timeout: true,
    });
  }

  async _attack(att, def) {
    this.busy = true;
    att.moved = true;
    // sida 0 får anfallarens bonus, sida 1 försvararens (PvP) — annars ingen
    const b0 = this.o.atkBoost || {};
    const b1 = this.o.defBoost || {};
    const bonus = (u) => ((u.side === 0 ? b0 : b1)[u.type] || 0);
    // stora förband (sammanslagna armékårer) slår proportionellt hårdare —
    // skadan kan aldrig överstiga vad motståndaren har kvar
    // V5.30: höjdfördelen på kullen (+25 %) och infanteriet i höghusen (+15 %) gäller både anfallet och motanfallet
    const dA = Math.min(def.hp, this._soak(attackDamage(att, def, this.terrDef(def), this.edge(att, att.tx, att.ty, def)) + bonus(att), def));
    const hpAfter = def.hp - dA;
    // V5.15: motanfall bara om försvararen når fram (dess egen räckvidd)
    const dist = Math.abs(att.tx - def.tx) + Math.abs(att.ty - def.ty);
    const dD = hpAfter > 0 && dist <= this.rangeOf(def)
      ? Math.min(att.hp, this._soak(attackDamage({ ...def, hp: hpAfter }, att, this.terrDef(att), this.edge(def, def.tx, def.ty, att)) + bonus(def), att))
      : 0;
    await this._playKlinch(att, def, dA, dD);
    def.hp = Math.max(0, def.hp - dA);
    if (def.hp > 0 && dD) att.hp = Math.max(0, att.hp - dD);
    this.floats.push({ x: def.tx, y: def.ty, txt: '-' + dA, ttl: 1100 });
    if (dD) this.floats.push({ x: att.tx, y: att.ty, txt: '-' + dD, ttl: 1100 });
    this.units = this.units.filter((u) => u.hp > 0);
    this.busy = false;
    this._checkEnd();
  }

  _checkEnd() {
    if (this.done) return true;
    const a = this.units.some((u) => u.side === 0);
    const d = this.units.some((u) => u.side === 1);
    if (a && d) return false;
    this.done = true;
    this.o.onEnd?.({
      winner: a ? 0 : 1,
      survivors: this.units.filter((u) => u.side === 0).map(({ type, hp }) => ({ type, hp })),
      defSurvivors: this.units.filter((u) => u.side === 1).map(({ type, hp }) => ({ type, hp })),
    });
    return true;
  }

  retreat() {
    if (this.done) return;
    this._sendAct({ t: 'retreat' });
    this.done = true;
    this.o.onEnd?.({
      winner: this.mySide === 0 ? 1 : 0, retreat: true,
      survivors: this.units.filter((u) => u.side === 0).map(({ type, hp }) => ({ type, hp })),
      defSurvivors: this.units.filter((u) => u.side === 1).map(({ type, hp }) => ({ type, hp })),
    });
  }

  _sleep(ms, side = this.turn) { return new Promise((r) => setTimeout(r, this.o.quick ? 0 : ms / this._fart(side))); }
  // appens guide (www-app/guide.js): fiendens drag i första striden går fortare (o.fiendeFart), och när generalen spelar
  // dina förband (o.generalFart) går de också fortare. Pauserna och närstriden kortas, inget annat ändras.
  _fart(side) {
    const f = side === (this.mySide < 0 ? 0 : this.mySide) ? this.o.generalFart : this.o.fiendeFart;
    return f > 1 ? Math.min(f, 6) : 1;
  }

  // AI:n flyttar och anfaller med alla förband på sidan `side`. V5.30: den väljer rutan att skjuta ifrån efter
  // skadan (med höjdfördelen) och skyddet, söker sig fram över faktiskt farbar mark (broarna, gatorna) och ställer
  // sig hellre på kullar, i skog, ruiner och höghus än på öppen mark.
  async _aiTurn(side) {
    const foe = 1 - side;
    for (const u of [...this.units]) {
      if (this.done) return;
      if (u.side !== side || u.hp <= 0) continue;
      this._computeReach(u);
      const R = this.rangeOf(u);
      let best = null, bestScore = -Infinity;
      for (const key of this.reach.keys()) {
        const [fx, fy] = key.split(',').map(Number);
        const occ = this.unitAt(fx, fy);
        if (occ && occ !== u) continue;
        const cover = coverOf(u.type, this.terr[fy][fx]);
        for (const e of this.units) {
          if (e.side !== foe || e.hp <= 0) continue;
          const d = Math.abs(fx - e.tx) + Math.abs(fy - e.ty);
          if (d < 1 || d > R) continue;
          const dmg = attackDamage(u, e, this.terrDef(e), edgeMul(u.type, this.terr[fy][fx], e.type, this.terr[e.ty][e.tx]));
          const score = Math.min(dmg, e.hp) * 10 + (dmg >= e.hp ? 15 : 0) + cover * 2 - (Math.abs(fx - u.tx) + Math.abs(fy - u.ty)) * 0.05;
          if (score > bestScore) { bestScore = score; best = { enemy: e, from: { tx: fx, ty: fy } }; }
        }
      }
      if (best) {
        u.tx = best.from.tx; u.ty = best.from.ty;
        await this._attack(u, best.enemy);
      } else {
        const targets = this.units.filter((x) => x.side === foe && x.hp > 0);
        if (targets.length) {
          // målet som går fortast att nå över riktig mark (inte fågelvägen — floden, träsket och höghusen)
          let field = null, here = Infinity;
          for (const t of targets) {
            const f = this._flowField(u, t.tx, t.ty);
            const h = f.get(u.tx + ',' + u.ty) ?? Infinity;
            if (!field || h < here) { field = f; here = h; }
          }
          let bt = null, bd = Infinity;
          for (const key of this.reach.keys()) {
            const [x, y] = key.split(',').map(Number);
            if (this.unitAt(x, y) && this.unitAt(x, y) !== u) continue;
            const d = field.get(key) ?? Infinity;
            if (!(d < here)) continue;   // bara rutor som för förbandet närmare
            const score = d - coverOf(u.type, this.terr[y][x]) * 0.35;
            if (score < bd) { bd = score; bt = [x, y]; }
          }
          if (bt) { u.tx = bt[0]; u.ty = bt[1]; }
        }
      }
      this.reach.clear(); this.attackFrom.clear();
      await this._sleep(320);
      if (this._checkEnd()) return;
    }
  }

  async _enemyTurn() {
    this._heal(1);   // V5.15
    await this._sleep(500);
    await this._aiTurn(1);
    if (this.done) return;
    this.turn = 0;
    for (const u of this.units) u.moved = false;
    this._heal(0);   // V5.15
    // Ingen strid får pågå i evighet (t.ex. om båda sidor sitter fast bakom en
    // flod) — efter 30 rundor avgörs resten på styrkeförhållandet.
    this.round = (this.round || 0) + 1;
    if (this.round >= 30 && !this.done) {
      const atk = this.units.filter((u) => u.side === 0);
      const def = this.units.filter((u) => u.side === 1);
      const val = (l) => l.reduce((a, u) => a + (UNIT_W[u.type] || 1) * (u.hp / 10), 0);
      const attWon = val(atk) >= val(def);
      this.done = true;
      this._status('STRIDEN HAR DRAGIT UT PÅ TIDEN — AVGÖRS PÅ STYRKEFÖRHÅLLANDET');
      this.o.onEnd?.({
        winner: attWon ? 0 : 1,
        survivors: atk.map(({ type, hp }) => ({ type, hp })),
        defSurvivors: def.map(({ type, hp }) => ({ type, hp })),
        timeout: true,
      });
      return;
    }
    this._status('DIN TUR');
  }

  // ---------- klinch-skärmen ----------
  _playKlinch(att, def, dA, dD) {
    if (this.o.quick) return Promise.resolve();
    // V5.34: skotten och träffarna i takt med klinchen (samma tider i appens 3D-vy): anfallaren skjuter vid 0,5 s,
    // försvararen svarar vid 1,9 s. Egna förband låter från vänster, fiendens från höger.
    const mine = this.mySide < 0 ? 0 : this.mySide;
    const panA = att.side === mine ? -0.45 : 0.45;
    const fart = this._fart(att.side);
    const ljudOm = (ms, f) => setTimeout(() => { if (!this.done || ms < 2000) f(); }, ms / fart);
    ljudOm(520, () => ljud.skott(att.type, { pan: panA }));
    ljudOm(1250, () => ljud.traff(def.type, dA >= def.hp, { pan: -panA }));
    if (dD) {
      ljudOm(1920, () => ljud.skott(def.type, { pan: -panA }));
      ljudOm(2650, () => ljud.traff(att.type, dD >= att.hp, { pan: panA }));
    }
    return new Promise((resolve) => {
      this.o.klinchEl.style.display = 'flex';
      this.klinch = { att, def, dA, dD, t0: null, dur: dD ? 3000 : 2100, fart, resolve };
    });
  }

  _drawKlinch(t) {
    const k = this.klinch;
    if (!k) return;
    if (k.t0 == null) k.t0 = t;
    const el = (t - k.t0) * (k.fart || 1);
    const c = this.kctx, W = this.kcv.width, H = this.kcv.height;
    const B = this.biome;
    c.imageSmoothingEnabled = false;

    // himmel + moln + mark
    c.fillStyle = B.sky; c.fillRect(0, 0, W, H);
    c.fillStyle = lighten(B.sky, 0.5);
    c.fillRect(30, 22, 34, 7); c.fillRect(44, 16, 18, 7);
    c.fillRect(W - 90, 30, 40, 8); c.fillRect(W - 76, 24, 20, 7);
    c.fillStyle = lighten(B.ground, 0.15); c.fillRect(0, H - 46, W, 6);
    c.fillStyle = B.ground; c.fillRect(0, H - 40, W, 40);
    c.fillStyle = tint(B.ground, 0.8);
    for (let i = 0; i < 12; i++) c.fillRect((i * 37 + 12) % W, H - 34 + (i % 3) * 9, 7, 2);
    c.fillStyle = '#0a0f16'; c.fillRect(W / 2 - 2, 0, 4, H);

    const phase1 = Math.max(0, Math.min(1, (el - 500) / 900));
    const phase2 = k.dD ? Math.max(0, Math.min(1, (el - 1900) / 900)) : 0;
    const attackerFiring = phase1 > 0 && phase1 < 1;
    const defenderFiring = phase2 > 0 && phase2 < 1;

    // Spelaren står ALLTID till vänster (röd), fienden till höger (blå).
    // Vem som skjuter först styrs av vem som anfaller — på fiendens tur
    // skjuter fienden först och dina trupper tar skadan först.
    const hpOf = (u) => Math.floor(u === k.att
      ? u.hp - Math.round((k.dD || 0) * phase2)
      : u.hp - Math.round(k.dA * phase1));
    const firingNow = (u) => (u === k.att ? attackerFiring : defenderFiring);
    const flashingNow = (u) => (u === k.att ? defenderFiring : attackerFiring);
    // egna trupper alltid till vänster (åskådare ser anfallaren till vänster)
    const mine = this.mySide < 0 ? 0 : this.mySide;
    const leftU = k.att.side === mine ? k.att : k.def;
    const rightU = leftU === k.att ? k.def : k.att;

    const panel = (u, hpShown, x0, facing, color, flashing, firing) => {
      const ws = warSprite(u.type, u.side, facing);
      if (ws) {
        // riktiga sprites (BerkleyToreno): 1–3 fordon beroende på HP
        const n2 = Math.max(hpShown > 0 ? 1 : 0, Math.min(3, Math.ceil(hpShown / 4)));
        const sc = 1.15;
        const offs = [[16, 0], [78, -22], [44, 12]];
        for (let i = n2 - 1; i >= 0; i--) {
          const recoil = firing ? facing * (Math.floor(t / 90) % 2 ? 2 : 0) : 0;
          const dw = Math.round(ws.width * sc), dh = Math.round(ws.height * sc);
          const px = x0 + (facing === 1 ? offs[i][0] : W / 2 - offs[i][0] - dw) + recoil;
          const py = H - 44 - dh + offs[i][1];
          if (flashing && Math.floor(t / 60) % 2 === 0) c.globalAlpha = 0.5;
          c.drawImage(ws, px, py, dw, dh);
          c.globalAlpha = 1;
        }
      } else {
        const n = Math.max(hpShown > 0 ? 1 : 0, Math.ceil(hpShown / 2));
        for (let i = 0; i < n; i++) {
          const recoil = firing && i < 3 ? facing * (Math.floor(t / 90) % 2 ? 2 : 0) : 0;
          const px = x0 + (i % 3) * 52 + (facing === 1 ? 8 : 16) + recoil;
          const py = H - 96 + Math.floor(i / 3) * 34 + (i % 2) * 4;
          if (flashing && Math.floor(t / 60) % 2 === 0) c.globalAlpha = 0.5;
          drawUnit(c, u.type, color, px, py, 4, facing);
          c.globalAlpha = 1;
        }
      }
      c.font = '16px "Press Start 2P", monospace';
      c.textAlign = facing === 1 ? 'left' : 'right';
      c.textBaseline = 'top';
      c.fillStyle = '#0a0f16';
      c.fillText(String(Math.max(0, hpShown)), x0 + (facing === 1 ? 10 : 192) + 2, 12 + 2);
      c.fillStyle = hpShown > 6 ? '#fff' : hpShown > 3 ? '#ffd24f' : '#ff6b5e';
      c.fillText(String(Math.max(0, hpShown)), x0 + (facing === 1 ? 10 : 192), 12);
      const uLabel = u.side === 0 ? UNIT_TYPES[u.type].name : (this.o.enemyNames?.[u.type] || UNIT_TYPES[u.type].baseName);   // V5.33: de främmandes namn
      c.font = '7px "Press Start 2P", monospace';
      c.fillStyle = '#0a0f16';
      c.fillText(uLabel, x0 + (facing === 1 ? 10 : 192) + 1, 35);
      c.fillStyle = color;
      c.fillText(uLabel, x0 + (facing === 1 ? 10 : 192), 34);
    };

    panel(leftU, hpOf(leftU), 0, 1, leftU.side === 0 ? P_COL : E_COL, flashingNow(leftU), firingNow(leftU));
    panel(rightU, hpOf(rightU), W / 2, -1, rightU.side === 0 ? P_COL : E_COL, flashingNow(rightU), firingNow(rightU));

    const flash = (x, y) => {
      c.fillStyle = Math.floor(t / 50) % 2 ? '#fff' : '#ffd24f';
      c.fillRect(x, y, 8, 5);
      c.fillRect(x + 6, y - 4, 5, 4);
      c.fillRect(x + 3, y + 4, 4, 3);
    };
    if (firingNow(leftU)) flash(W / 2 - 34, H - 78);
    if (firingNow(rightU)) flash(W / 2 + 26, H - 78);

    // skadesiffran visas över den som TAR skadan
    const sideX = (u) => (u === leftU ? W * 0.25 : W * 0.75);
    if (phase1 > 0.1) {
      c.font = '12px "Press Start 2P", monospace';
      c.fillStyle = '#ff6b5e';
      c.textAlign = 'center';
      c.fillText('-' + k.dA, sideX(k.def), 60 - phase1 * 16);
    }
    if (phase2 > 0.1) {
      c.font = '12px "Press Start 2P", monospace';
      c.fillStyle = '#ff6b5e';
      c.textAlign = 'center';
      c.fillText('-' + k.dD, sideX(k.att), 60 - phase2 * 16);
    }

    if (el >= k.dur) {
      this.o.klinchEl.style.display = 'none';
      const r = k.resolve;
      this.klinch = null;
      r();
    }
  }

  // ---------- kartritning ----------
  _frame(t) {
    if (this.done) { this._draw(t); return; }
    this._draw(t);
    if (this.klinch) this._drawKlinch(t);
    this._raf = requestAnimationFrame((tt) => this._frame(tt));
  }

  _roadish(x, y) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
    return this.terr[y][x] === 3 || this.terr[y][x] === 5;
  }
  _waterish(x, y) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return true;
    return this.terr[y][x] === 4 || this.terr[y][x] === 5;
  }

  // Kenney-tiles när arket laddats; annars den gamla programmatiska ritningen
  _drawTileKenney(c, x, y, t) {
    const px = x * TILE, py = y * TILE;
    const h = tileHash(x, y);
    const T = (cx, cy) => c.drawImage(TILEIMG, cx * 16, cy * 16, 16, 16, px, py, TILE, TILE);
    const water = t === 4 || t === 5;

    if (water) {
      T(1, 2); // öppet vatten
    } else if (t === 10 || t === 12) {
      this._drawExtra(c, x, y, t, true);   // V5.30: isen och torget har egen yta
    } else if (t === 11) {
      c.fillStyle = lighten(this.biome.road, 0.2); c.fillRect(px, py, TILE, TILE);   // höghusen står på asfalt
    } else {
      T(h % 11 === 0 ? 2 : h % 3 === 0 ? 1 : 0, 0); // gräs med varierad dekor
    }

    if (t === 1) { T(4, 6); }            // skog (två träd)
    else if (t === 2) { T(5, 0); }       // berg
    else if (t === 6) { T(this.mapId === 'stad_forort' && h % 4 === 0 ? 12 : 8, 0); }   // stad (kvarter; fabriker i förorten)
    else if (t === 11) {                 // V5.30: höghus — Kenneys höga grå hus, med skugga
      c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(px + 4, py + TILE - 6, TILE - 4, 5);
      T([9, 10, 15, 9][h % 4], 0);
    }
    else if (t === 7 || t === 8 || t === 9) this._drawExtra(c, x, y, t, true);

    if (t === 5) {
      // bro: Kenneys brotiles (horisontell/vertikal efter väggrannarna)
      const E = this._roadish(x + 1, y), Wn = this._roadish(x - 1, y);
      if (E || Wn) T(4, 7); else T(4, 9);
    } else if (t === 3) {
      // full autotiling: mask N=1 E=2 S=4 W=8 → rätt Kenney-tile
      const mask = (this._roadish(x, y - 1) ? 1 : 0)
        + (this._roadish(x + 1, y) ? 2 : 0)
        + (this._roadish(x, y + 1) ? 4 : 0)
        + (this._roadish(x - 1, y) ? 8 : 0);
      const ROAD_TILES = {
        0: [0, 6],                 // ensam vägplatta
        2: [1, 6], 8: [3, 6], 10: [2, 6],   // väst-ände / öst-ände / rak horisontell
        1: [0, 9], 4: [0, 7], 5: [0, 8],    // syd-ände / nord-ände / rak vertikal
        3: [1, 9], 9: [3, 9], 6: [1, 7], 12: [3, 7],   // kurvor
        11: [2, 9], 14: [2, 7], 7: [1, 8], 13: [3, 8], // T-korsningar
        15: [2, 8],                // fyrvägskryss
      };
      const rt = ROAD_TILES[mask] || [2, 6];
      T(rt[0], rt[1]);
    }

    if (water) { // strandkanter mot land
      c.fillStyle = 'rgba(20,60,90,0.55)';
      if (!this._waterish(x - 1, y)) c.fillRect(px, py, 2, TILE);
      if (!this._waterish(x + 1, y)) c.fillRect(px + TILE - 2, py, 2, TILE);
      if (!this._waterish(x, y - 1)) c.fillRect(px, py, TILE, 2);
      if (!this._waterish(x, y + 1)) c.fillRect(px, py + TILE - 2, TILE, 2);
    }

    const wash = BIOME_WASH[this.biomeKey];
    if (wash) { c.fillStyle = wash; c.fillRect(px, py, TILE, TILE); }
  }

  // V5.30: de nya terrängerna ritade med canvas-former i samma pixelstil (kenney = ovanpå Kenneys gräs)
  _drawExtra(c, x, y, t, kenney) {
    const B = this.biome;
    const px = x * TILE, py = y * TILE;
    const h = tileHash(x, y);
    const R = (ax, ay, w, hh, col) => { c.fillStyle = col; c.fillRect(px + ax, py + ay, w, hh); };
    const ell = (cx, cy, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(px + cx, py + cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
    if (t === 7) {
      // kulle: en rundad upphöjning med skugga åt sydost och ljus från nordväst
      ell(18, 21, 14, 9, 'rgba(0,0,0,0.34)');
      ell(16, 18, 14, 10, kenney ? 'rgba(120,150,60,0.55)' : tint(B.ground, 0.92));
      c.strokeStyle = 'rgba(30,40,10,0.45)'; c.lineWidth = 1;
      c.beginPath(); c.ellipse(px + 16, py + 18, 14, 10, 0, 0.15, Math.PI - 0.15); c.stroke();
      ell(16, 17, 12, 8, kenney ? 'rgba(255,255,220,0.16)' : B.ground);
      ell(13, 14, 7, 4, kenney ? 'rgba(255,255,230,0.22)' : lighten(B.ground, 0.18));
      R(9 + h % 9, 18 + h % 3, 3, 1, kenney ? 'rgba(40,70,20,0.5)' : B.tuft);
      R(18 + h % 5, 13 + h % 4, 3, 1, kenney ? 'rgba(40,70,20,0.5)' : B.tuft);
    } else if (t === 8) {
      // träsk: mörk gyttja, vattenpölar och vass
      R(0, 0, TILE, TILE, 'rgba(48,56,24,0.42)');
      ell(10 + h % 5, 11 + h % 4, 7, 4, tint(B.water, 0.62));
      ell(21 - h % 4, 22 - h % 3, 8, 4, tint(B.water, 0.7));
      ell(10 + h % 5, 10 + h % 4, 4, 1.5, 'rgba(255,255,255,0.18)');
      for (let i = 0; i < 7; i++) {
        const rx = (h * (i + 3) * 7) % 28 + 2, ry = (h * (i + 5) * 3) % 20 + 6;
        R(rx, ry, 1, 5, i % 2 ? '#4f6b2a' : '#6b7d34');
        R(rx, ry - 1, 1, 2, '#8a6a3a');
      }
    } else if (t === 9) {
      // ruin: rasmassor och sönderskjutna murar
      for (let i = 0; i < 10; i++) R((h * (i + 2) * 5) % 28 + 1, (h * (i + 7) * 3) % 26 + 4, 3, 2, i % 3 ? '#8b8577' : '#6e695e');
      const mur = B.wall, skugga = tint(B.wall, 0.6);
      R(4, 9, 3, 16, mur); R(4, 9, 3, 2, lighten(mur, 0.3)); R(7, 21, 10, 4, mur);
      R(7, 8, 2, 3, mur); R(10, 19, 3, 2, mur); R(6, 24, 12, 2, skugga);
      R(20, 6, 3, 12, mur); R(23, 6, 6, 3, mur); R(26, 9, 3, 4, mur); R(20, 17, 9, 2, skugga);
      R(5, 13, 2, 3, '#2a2f36'); R(21, 9, 2, 3, '#2a2f36');   // fönsterhål
      R(13, 26, 11, 2, '#5a4632');   // en nedfallen bjälke
    } else if (t === 10) {
      // is: ljusblå blank yta med sprickor
      R(0, 0, TILE, TILE, '#d6eaf6');
      R(0, (h % 5) * 6 + 2, TILE, 3, '#e8f4fb'); R(0, ((h >> 3) % 4) * 7 + 5, TILE, 2, '#c4deee');
      c.strokeStyle = 'rgba(90,140,180,0.65)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(px + 3 + h % 7, py + 4); c.lineTo(px + 12, py + 14 + h % 5); c.lineTo(px + 9, py + 24); c.moveTo(px + 12, py + 14 + h % 5); c.lineTo(px + 26, py + 18 - h % 6); c.stroke();
      R(18, 6, 6, 1, '#ffffff'); R(6, 27, 5, 1, '#ffffff');
      c.fillStyle = 'rgba(70,110,140,0.5)';   // strandkant mot land
      const land = (xx, yy) => xx >= 0 && yy >= 0 && xx < COLS && yy < ROWS && ![4, 5, 10].includes(this.terr[yy][xx]);
      if (land(x - 1, y)) c.fillRect(px, py, 2, TILE);
      if (land(x + 1, y)) c.fillRect(px + TILE - 2, py, 2, TILE);
      if (land(x, y - 1)) c.fillRect(px, py, TILE, 2);
      if (land(x, y + 1)) c.fillRect(px, py + TILE - 2, TILE, 2);
    } else if (t === 11) {
      // höghus sett snett ovanifrån: tak, fasad med fönster och skugga
      R(6, 24, 26, 6, 'rgba(0,0,0,0.25)');
      const fasad = tint(B.wall, 0.7), tak = lighten(B.wall, 0.2);
      R(4, 10, 22, 20, fasad);
      R(4, 3, 22, 8, tak); R(4, 3, 22, 1, lighten(B.wall, 0.5));
      R(26, 6, 3, 22, tint(B.wall, 0.5));
      for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 4; wx++) R(6 + wx * 5, 12 + wy * 4, 3, 2, (h + wx * 3 + wy) % 5 ? '#9fd8ff' : '#ffe08a');
    } else if (t === 12) {
      if (h % 3 === 0) {
        // park: gräs, en gång och ett träd
        R(0, 0, TILE, TILE, kenney ? '#5aa847' : B.ground);
        R(0, 14, TILE, 4, lighten(B.road, 0.25));
        drawTree(c, B, px + 3, py + 1, 1.05);
        R(21, 21, 7, 5, tint(B.ground2, 0.8));
      } else {
        // torg: stenläggning med fogar och en fontän
        R(0, 0, TILE, TILE, lighten(B.road, 0.35));
        c.fillStyle = tint(B.road, 0.85);
        for (let i = 0; i < 4; i++) { c.fillRect(px, py + i * 8, TILE, 1); c.fillRect(px + i * 8 + ((i % 2) * 4), py, 1, TILE); }
        if (h % 3 === 1) { ell(16, 16, 7, 5, '#8a8f96'); ell(16, 16, 5, 3.4, B.water); R(15, 13, 2, 3, '#dfe9f1'); }
      }
    }
  }

  // V5.33 RYMDEN: månens regolit och Mars stoft — egna rutor i samma pixelstil, inga Kenney-gräsrutor
  _drawTileSpace(c, x, y, t) {
    const B = this.biome;
    const px = x * TILE, py = y * TILE;
    const h = tileHash(x, y);
    const R = (ax, ay, w, hh, col) => { c.fillStyle = col; c.fillRect(px + ax, py + ay, w, hh); };
    const ell = (cx, cy, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(px + cx, py + cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
    const mars = this.biomeKey === 'MARS';
    if (t === 4 || t === 5) {
      // klyftan: svart djup med ljusa kanter (rimadalen på månen, ravinen på Mars)
      R(0, 0, TILE, TILE, B.water);
      R(3 + h % 7, 8 + h % 9, 9, 2, B.water2); R(16 - h % 5, 20 + h % 5, 10, 2, B.water2);
      c.fillStyle = lighten(B.ground, 0.15);
      const open = (xx, yy) => xx < 0 || yy < 0 || xx >= COLS || yy >= ROWS || this.terr[yy][xx] === 4 || this.terr[yy][xx] === 5;
      if (!open(x - 1, y)) c.fillRect(px, py, 3, TILE);
      if (!open(x + 1, y)) c.fillRect(px + TILE - 3, py, 3, TILE);
      if (!open(x, y - 1)) c.fillRect(px, py, TILE, 3);
      if (!open(x, y + 1)) c.fillRect(px, py + TILE - 3, TILE, 3);
    } else {
      R(0, 0, TILE, TILE, (x + y) % 2 ? B.ground : B.ground2);
      // regolitens små kratrar och stenar
      for (let i = 0; i < 5; i++) R((h * (i + 3) * 7) % 29 + 1, (h * (i + 5) * 11) % 29 + 1, 1 + (i % 2), 1, i % 2 ? B.speck : B.tuft);
      if (h % 5 === 0) { ell(10 + h % 11, 9 + h % 13, 4, 3, B.tuft); ell(10 + h % 11, 8 + h % 13, 3, 2, B.pit); }
      if (mars && h % 4 === 1) R(4 + h % 9, 22 + h % 5, 14, 1, B.speck);   // vindstrimmor i stoftet
      if (this.biomeKey === 'VENUS' && h % 3 === 1) {
        // sprickor i den stelnade lavan – var tredje glöder
        const glod = h % 9 === 4 ? B.water : B.pit;
        R(3 + h % 11, 6 + h % 17, 9, 1, glod); R(8 + h % 7, 7 + h % 17, 1, 5, glod);
      }
    }
    if (t === 1) {
      if (mars) {
        // basaltpelare: sexkantiga stenstoder
        for (const [ox, oy, hh] of [[5, 10, 16], [13, 6, 20], [21, 12, 14]]) {
          R(ox, oy, 6, hh, B.tree1); R(ox, oy, 6, 2, lighten(B.tree1, 0.35)); R(ox + 4, oy + 2, 2, hh - 2, B.tree3);
        }
      } else {
        // Xhols kristaller som vuxit upp ur regoliten
        for (const [ox, oy, hh] of [[6, 8, 18], [15, 4, 22], [23, 12, 14]]) {
          c.fillStyle = B.tree2;
          c.beginPath(); c.moveTo(px + ox, py + oy + hh); c.lineTo(px + ox + 3, py + oy); c.lineTo(px + ox + 6, py + oy + hh); c.fill();
          c.fillStyle = B.tree1; c.fillRect(px + ox + 2, py + oy + 4, 1, hh - 6);
        }
      }
    } else if (t === 2) {
      drawMountain(c, B, px + 2, py + 2, 1.8);
    } else if (t === 3 || t === 5) {
      // roverspår: två hjulspår, och bryggan över klyftan är ett gallerverk
      const E = this._roadish(x + 1, y), Wn = this._roadish(x - 1, y);
      const N = this._roadish(x, y - 1), S = this._roadish(x, y + 1);
      const horiz = E || Wn || (!N && !S), vert = N || S;
      if (t === 5) {
        R(horiz ? 0 : 9, horiz ? 9 : 0, horiz ? TILE : 14, horiz ? 14 : TILE, '#5f6b78');
        c.fillStyle = '#3a434d';
        for (let i = 0; i < 6; i++) horiz ? c.fillRect(px + i * 6, py + 9, 1, 14) : c.fillRect(px + 9, py + i * 6, 14, 1);
      }
      c.fillStyle = B.roadEdge;
      if (horiz) { c.fillRect(px, py + 11, TILE, 2); c.fillRect(px, py + 19, TILE, 2); }
      if (vert) { c.fillRect(px + 11, py, 2, TILE); c.fillRect(px + 19, py, 2, TILE); }
    } else if (t === 6 || t === 11) {
      // basen: en kupol med luftsluss och solpanel
      ell(16, 24, 13, 4, 'rgba(0,0,0,0.35)');
      c.fillStyle = B.wall; c.beginPath(); c.ellipse(px + 15, py + 22, 11, 11, 0, Math.PI, 0); c.fill();
      c.fillStyle = lighten(B.wall, 0.4); c.fillRect(px + 8, py + 14, 5, 2);
      R(5, 21, 21, 2, B.roof); R(13, 17, 4, 5, '#2a323c'); R(14, 18, 2, 2, '#ffe08a');
      R(25, 6, 6, 4, '#2c4e7a'); R(27, 10, 2, 8, '#8a96a6');
    } else if (t === 7 || t === 9 || t === 10) {
      this._drawExtra(c, x, y, t, false);
    } else if (t === 8) {
      // stoftgrop: mjukt, djupt stoft som fordonen fastnar i
      ell(16, 17, 12, 8, B.pit); ell(15, 15, 9, 5, tint(B.ground, 0.8)); ell(13, 13, 4, 2, B.speck);
    } else if (t === 12) {
      R(3, 3, 26, 26, '#5a626b'); R(5, 5, 22, 22, '#6e7781'); R(14, 6, 4, 20, '#e8c84a'); R(6, 14, 20, 4, '#e8c84a');
    }
  }

  _drawTile(c, x, y, t) {
    if (this.biome.space) { this._drawTileSpace(c, x, y, t); return; }   // V5.33
    if (TILEIMG.complete && TILEIMG.naturalWidth) { this._drawTileKenney(c, x, y, t); return; }
    const B = this.biome;
    const px = x * TILE, py = y * TILE;
    const h = tileHash(x, y);

    if (t === 4 || t === 5) {
      // vatten med vågor + mörkare strandkanter
      c.fillStyle = B.water;
      c.fillRect(px, py, TILE, TILE);
      c.fillStyle = B.water2;
      c.fillRect(px + 4 + h % 9, py + 6 + h % 5, 7, 2);
      c.fillRect(px + 14 - h % 6, py + 20 + h % 4, 8, 2);
      const bank = tint(B.water, 0.6);
      c.fillStyle = bank;
      if (!this._waterish(x - 1, y)) c.fillRect(px, py, 2, TILE);
      if (!this._waterish(x + 1, y)) c.fillRect(px + TILE - 2, py, 2, TILE);
      if (!this._waterish(x, y - 1)) c.fillRect(px, py, TILE, 2);
      if (!this._waterish(x, y + 1)) c.fillRect(px, py + TILE - 2, TILE, 2);
    } else {
      c.fillStyle = (x + y) % 2 ? B.ground : B.ground2;
      c.fillRect(px, py, TILE, TILE);
      if (t === 0) {
        c.fillStyle = B.tuft;
        c.fillRect(px + 4 + h % 8, py + 5 + h % 9, 3, 1);
        c.fillRect(px + 18 + h % 6, py + 14 + h % 7, 3, 1);
        c.fillRect(px + 9 + h % 5, py + 22 + h % 5, 3, 1);
      }
    }

    if (t === 3 || t === 5) {
      const E = this._roadish(x + 1, y), Wn = this._roadish(x - 1, y);
      const N = this._roadish(x, y - 1), S = this._roadish(x, y + 1);
      const horiz = E || Wn || (!N && !S);
      const vert = N || S;
      c.fillStyle = B.roadEdge;
      if (horiz) c.fillRect(px, py + 8, TILE, 16);
      if (vert) c.fillRect(px + 8, py, 16, TILE);
      c.fillStyle = B.road;
      if (horiz) c.fillRect(px, py + 10, TILE, 12);
      if (vert) c.fillRect(px + 10, py, 12, TILE);
      if (t === 5) {
        // broplankor + räcke
        c.fillStyle = tint(B.road, 0.7);
        if (horiz) for (let i = 0; i < 5; i++) c.fillRect(px + 2 + i * 7, py + 10, 2, 12);
        else for (let i = 0; i < 5; i++) c.fillRect(px + 10, py + 2 + i * 7, 12, 2);
        c.fillStyle = '#39424e';
        if (horiz) { c.fillRect(px, py + 8, TILE, 2); c.fillRect(px, py + 22, TILE, 2); }
        else { c.fillRect(px + 8, py, 2, TILE); c.fillRect(px + 22, py, 2, TILE); }
      }
    } else if (t === 1) {
      c.fillStyle = tint(B.ground2, 0.85);
      c.fillRect(px + 2, py + 24, 26, 5);
      drawTree(c, B, px + 1, py + 14, 1.1);
      drawTree(c, B, px + 16, py + 4, 1.1);
    } else if (t === 2) {
      drawMountain(c, B, px + 2, py + 2, 1.8);
    } else if (t === 6) {
      drawHouse(c, B, px + 3, py + 4, 1.6);
      c.fillStyle = tint(B.wall, 0.6);
      c.fillRect(px + 26, py + 22, 5, 8);
      c.fillStyle = B.roof;
      c.fillRect(px + 25, py + 20, 7, 3);
    } else if (t >= 7) {
      this._drawExtra(c, x, y, t, false);   // V5.30
    }
  }

  _draw(t) {
    const c = this.ctx;
    c.imageSmoothingEnabled = false;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) this._drawTile(c, x, y, this.terr[y][x]);

    c.strokeStyle = 'rgba(0,0,0,0.13)';
    c.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) { c.beginPath(); c.moveTo(x * TILE, 0); c.lineTo(x * TILE, ROWS * TILE); c.stroke(); }
    for (let y = 0; y <= ROWS; y++) { c.beginPath(); c.moveTo(0, y * TILE); c.lineTo(COLS * TILE, y * TILE); c.stroke(); }

    if (this.sel) {
      const useTiles = TILEIMG.complete && TILEIMG.naturalWidth;
      for (const key of this.reach.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (useTiles) {
          c.globalAlpha = 0.75;
          c.drawImage(TILEIMG, 7 * 16, 4 * 16, 16, 16, x * TILE, y * TILE, TILE, TILE);
          c.globalAlpha = 1;
        } else {
          c.fillStyle = 'rgba(120,220,255,0.30)';
          c.fillRect(x * TILE, y * TILE, TILE, TILE);
        }
      }
    }

    const KENNEY_UNIT = { INF: 16, MEK: 7, TANK: 8, HELI: 11, JAKT: 10, FLYG: 10 };
    for (const u of this.units) {
      const px = u.tx * TILE, py = u.ty * TILE + 2;
      if (u.side === this.mySide && u.moved && this.turn === this.mySide) c.globalAlpha = 0.5;
      const skin = u.side === 1 ? enemySkin() : ownSkin();   // V5.33: de främmande arternas egna förband
      if (skin?.tile) {
        c.drawImage(skin.tile(u.type, u.side === 1 ? -1 : 1), u.tx * TILE, u.ty * TILE, TILE, TILE);
      } else if (TILEIMG.complete && TILEIMG.naturalWidth) {
        // Kenney-enheter: spelaren röd (rad 8), fienden blå (rad 7, speglad)
        const col = KENNEY_UNIT[u.type], row = u.side === 0 ? (this.o.kenneyRow ?? 8) : 7;
        if (u.side === 1) {
          c.save();
          c.translate(u.tx * TILE + TILE, u.ty * TILE);
          c.scale(-1, 1);
          c.drawImage(TILEIMG, col * 16, row * 16, 16, 16, 0, 0, TILE, TILE);
          c.restore();
        } else {
          c.drawImage(TILEIMG, col * 16, row * 16, 16, 16, u.tx * TILE, u.ty * TILE, TILE, TILE);
        }
      } else {
        drawUnit(c, u.type, u.side === 0 ? P_COL : E_COL, px, py, 2, u.side === 0 ? 1 : -1);
      }
      c.globalAlpha = 1;
      drawHpBadge(c, u.hp, u.tx * TILE + TILE - 12, u.ty * TILE + TILE - 10, 1);
      if (u === this.sel) {
        if (TILEIMG.complete && TILEIMG.naturalWidth && Math.floor(t / 250) % 2 === 0) {
          c.drawImage(TILEIMG, 7 * 16, 3 * 16, 16, 16, u.tx * TILE, u.ty * TILE, TILE, TILE);
        } else {
          c.strokeStyle = Math.floor(t / 250) % 2 ? '#fff' : '#ffd24f';
          c.lineWidth = 2;
          c.strokeRect(u.tx * TILE + 1, u.ty * TILE + 1, TILE - 2, TILE - 2);
        }
      }
    }
    if (this.sel) {
      for (const e of this.attackFrom.keys()) {
        c.strokeStyle = Math.floor(t / 180) % 2 ? '#ff4f4f' : '#ffb02e';
        c.lineWidth = 2;
        c.strokeRect(e.tx * TILE + 2, e.ty * TILE + 2, TILE - 4, TILE - 4);
      }
    }
    for (const f of this.floats) {
      f.ttl -= 16;
      c.font = '9px "Press Start 2P", monospace';
      c.textAlign = 'center';
      c.fillStyle = f.heal ? '#4ae37a' : '#ff6b5e';   // V5.15: läkning i grönt
      c.fillText(f.txt, f.x * TILE + TILE / 2, f.y * TILE - 2 - (1100 - f.ttl) / 90);
    }
    this.floats = this.floats.filter((f) => f.ttl > 0);
  }
}
