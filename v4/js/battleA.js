// IMPERIUM v3 — PROTOTYP A: turbaserad taktikstrid à la Advance Wars
// Karta med vägar (snabb förflyttning), flod med bro, skog/berg/städer
// (försvarsbonus), klinch-skärm där antalet sprites speglar HP.
// V5.30 SLAGFÄLTEN: kartan kommer ur mallarna i battlemaps.js (biomets slagfält eller storstaden), med kullar
// (höjdfördel), träsk, ruiner, is, höghus och torg.
import { UNIT_TYPES, attackDamage, drawHpBadge, BIOMES, consolidate, isAir, UNIT_W, enemySkin, ownSkin, activeFaction } from './units.js';
import { forbandRuta, forbandStor, ARMEER } from './forband.js';
import { rutan, panoraman, kanGa, vald, mal, flamma, small } from './terrang.js';   // 5.43: spelets egen pixelgrafik
import { COLS, ROWS, DEF_BONUS, TERR_NAME, TERR_NAME_BY_BIOME, moveCost as terrMoveCost, terrDefOf, edgeMul, coverOf, canStand, genBattleMap } from './battlemaps.js';
import { ljud } from './ljud.js';   // V5.34

const TILE = 32;

// terrängkoder: 0 slätt, 1 skog, 2 berg, 3 väg, 4 flod, 5 bro, 6 stad — och sedan V5.30 7 kulle, 8 träsk, 9 ruin,
// 10 is, 11 höghus, 12 torg/park. Reglerna och kartmallarna ligger i battlemaps.js.
function tileHash(x, y) { return Math.abs((x * 73856093) ^ (y * 19349663)) % 997; }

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

  // 5.43: klinchen i spelets egen pixelgrafik (1 bildpunkt = 2 i duken). Bakgrunden visar rutan förbandet står på.
  _drawKlinch(t) {
    const k = this.klinch;
    if (!k) return;
    if (k.t0 == null) k.t0 = t;
    const el = (t - k.t0) * (k.fart || 1);
    const c = this.kctx, W = this.kcv.width, H = this.kcv.height;
    const B = this.biome;
    c.imageSmoothingEnabled = false;

    const phase1 = Math.max(0, Math.min(1, (el - 500) / 900));
    const phase2 = k.dD ? Math.max(0, Math.min(1, (el - 1900) / 900)) : 0;
    const attackerFiring = phase1 > 0 && phase1 < 1;
    const defenderFiring = phase2 > 0 && phase2 < 1;

    // Spelaren står ALLTID till vänster, fienden till höger. Vem som skjuter först styrs av vem som anfaller —
    // på fiendens tur skjuter fienden först och dina trupper tar skadan först.
    const hpOf = (u) => Math.floor(u === k.att
      ? u.hp - Math.round((k.dD || 0) * phase2)
      : u.hp - Math.round(k.dA * phase1));
    const firingNow = (u) => (u === k.att ? attackerFiring : defenderFiring);
    // träffen: från skottet når fram tills röken har skingrats
    const hitAt = (u) => (u === k.att ? el - 2150 : el - 750);
    // egna trupper alltid till vänster (åskådare ser anfallaren till vänster)
    const mine = this.mySide < 0 ? 0 : this.mySide;
    const leftU = k.att.side === mine ? k.att : k.def;
    const rightU = leftU === k.att ? k.def : k.att;
    const G = 2, HALV = W / 2;   // G = bildpunktens storlek
    const steg = (v) => Math.round(v / G) * G;

    const panel = (u, x0, facing) => {
      const hp = hpOf(u), vit = facing === 1;
      c.save(); c.beginPath(); c.rect(x0, 0, HALV, H); c.clip();
      c.drawImage(panoraman(B, this.biomeKey, this.terr[u.ty]?.[u.tx] ?? 0, this.urban, vit ? 0 : 1), x0, 0);
      const skin = u.side === 1 ? enemySkin() : ownSkin();
      const inf = u.type === 'INF' && !skin?.big, luft = u.type === 'HELI' || u.type === 'JAKT';
      const bild = skin?.big ? skin.big(u.type, facing) : forbandStor(u.type, this._arme(u), facing, G);
      const start = inf ? Math.ceil(u.hp / 2) : Math.min(3, Math.ceil(u.hp / 4)), kvar = hp <= 0 ? 0 : inf ? Math.ceil(hp / 2) : Math.min(3, Math.ceil(hp / 4));
      // (avstånd från kanten, höjd över nederkanten); de som står längst bort ritas först
      const plats = inf ? [[64, 12], [16, 16], [98, 24], [40, 34], [4, 40]] : [[52, 12], [8, 28], [76, 44]];
      const eld = firingNow(u), tr = hitAt(u), ordn = [...plats.keys()].filter((i) => i < start).sort((a, b) => plats[b][1] - plats[a][1]);
      for (const i of ordn) {
        const [ux, uy] = plats[i], bort = i >= kvar;
        if (bort && tr > 260) { if (tr < 900) this._rok(c, x0 + (vit ? ux : HALV - ux - bild.width) + bild.width / 2, H - uy - bild.height / 2, tr - 80 - i * 40); continue; }
        const rekyl = eld && !luft ? -facing * (Math.floor((t + i * 70) / 90) % 2 ? G : 0) : 0;
        const gung = luft ? steg(Math.sin((t + i * 500) / 260) * 3) - 14 : 0;
        const skak = tr > 0 && tr < 320 ? (Math.floor(tr / 50) % 2 ? G : -G) : 0;
        const px = x0 + (vit ? ux : HALV - ux - bild.width) + rekyl + skak, py = H - uy - bild.height + gung;
        c.fillStyle = 'rgba(18,12,34,0.30)'; const sw = steg(bild.width * 0.78), sy = H - uy - 4 + (luft ? 4 : 0);
        c.fillRect(px + (bild.width - sw) / 2, sy, sw, G); c.fillRect(px + (bild.width - sw) / 2 + 6, sy + G, sw - 12, G); c.fillRect(px + (bild.width - sw) / 2 + 6, sy - G, sw - 12, G);
        if (tr > 0 && tr < 260 && Math.floor(tr / 60) % 2 === 0) c.globalAlpha = 0.45;
        c.drawImage(bild, px, py);
        c.globalAlpha = 1;
        if (eld) {   // mynningsflamman vid vapnets mynning
          const fas = Math.floor((t + i * 130) / 60) % 5;
          if (fas < 3) { const f = flamma(fas, facing), my = { INF: 0.45, MEK: 0.3, TANK: 0.36, HELI: 0.68, JAKT: 0.58 }[u.type] ?? 0.4; c.drawImage(f, vit ? px + bild.width - 6 : px - f.width + 6, steg(py + bild.height * my - f.height / 2)); }
        }
      }
      if (tr > 0 && tr < 620) for (const [dx, dy, d] of [[0, 0, 0], [-34, 18, 110], [30, -14, 190]]) this._rok(c, x0 + HALV * (vit ? 0.42 : 0.58) + dx, H - 58 + dy - (luft ? 22 : 0), tr - d);
      // skylten: styrkan och namnet
      const namn = u.side === 0 ? UNIT_TYPES[u.type].name : (this.o.enemyNames?.[u.type] || UNIT_TYPES[u.type].baseName);   // V5.33: de främmandes namn
      const farg = u.side === 0 && !skin ? ARMEER[this._arme(u)].s[3] : u.side === 0 ? '#ffd24f' : '#8fc0ff';
      const v = String(Math.max(0, hp));
      c.font = '8px "Press Start 2P", monospace'; c.textBaseline = 'top';
      const nb = Math.min(HALV - 20, Math.max(c.measureText(namn).width, 80) + 12), sx = vit ? x0 + 6 : x0 + HALV - 6 - nb;
      c.fillStyle = 'rgba(6,14,24,0.82)'; c.fillRect(sx, 6, nb, 38); c.fillStyle = farg; c.fillRect(sx, 6, nb, G); c.fillRect(vit ? sx : sx + nb - G, 6, G, 38);
      c.textAlign = vit ? 'left' : 'right';
      const tx = vit ? sx + 8 : sx + nb - 8;
      c.fillStyle = hp > 6 ? '#ffffff' : hp > 3 ? '#ffd24f' : '#ff6b5e';
      c.font = '16px "Press Start 2P", monospace'; c.fillText(v, tx, 12);
      const bx = vit ? tx + 38 : tx - 38 - 40;   // tio små rutor = styrkan
      for (let i = 0; i < 10; i++) { c.fillStyle = i < hp ? (hp > 6 ? '#4ae37a' : hp > 3 ? '#ffd24f' : '#ff6b5e') : '#26323f'; c.fillRect(bx + (i % 5) * 8, 12 + Math.floor(i / 5) * 8, 6, 6); }
      c.font = '8px "Press Start 2P", monospace'; c.fillStyle = farg; c.fillText(namn, tx, 32);
      c.restore();
    };
    panel(leftU, 0, 1);
    panel(rightU, HALV, -1);
    c.fillStyle = '#0a0f16'; c.fillRect(HALV - 3, 0, 6, H);
    c.fillStyle = '#37e0ff'; c.fillRect(HALV - 1, 0, 2, H);

    // skadesiffran visas över den som TAR skadan
    const skada = (u, n, fas) => {
      if (fas <= 0.25) return;
      const x = steg(u === leftU ? W * 0.27 : W * 0.73), y = steg(78 - fas * 18);
      c.font = '16px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillStyle = '#120c22'; for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) c.fillText('-' + n, x + dx, y + dy);
      c.fillStyle = '#ff6b5e'; c.fillText('-' + n, x, y);
    };
    skada(k.def, k.dA, phase1);
    skada(k.att, k.dD, phase2);

    if (el >= k.dur) {
      this.o.klinchEl.style.display = 'none';
      const r = k.resolve;
      this.klinch = null;
      r();
    }
  }
  // explosionen: fyra bilder, `ms` efter att den började
  _rok(c, x, y, ms) {
    const i = Math.floor(ms / 110);
    if (i < 0 || i > 3) return;
    const d = small(i);
    c.drawImage(d, Math.round((x - d.width / 2) / 2) * 2, Math.round((y - d.height / 2) / 2) * 2);
  }
  // armén vars förband sidan visar: min fraktion till vänster, den blå fienden till höger
  _arme(u) { return u.side === 0 ? (ARMEER[this.o.faction] ? this.o.faction : ARMEER[activeFaction()] ? activeFaction() : 'vintergardet') : 'fienden'; }

  // ---------- kartritning ----------
  _frame(t) {
    if (this.done) { this._draw(t); return; }
    this._draw(t);
    if (this.klinch) this._drawKlinch(t);
    this._raf = requestAnimationFrame((tt) => this._frame(tt));
  }

  _draw(t) {
    const c = this.ctx;
    c.imageSmoothingEnabled = false;
    if (!this._karta) {   // marken ändras aldrig under striden: ritas en gång
      this._karta = document.createElement('canvas');
      this._karta.width = this.canvas.width; this._karta.height = this.canvas.height;
      const m = this._karta.getContext('2d');
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) m.drawImage(rutan(this.biome, this.biomeKey, this.terr[y][x], tileHash(x, y), (dx, dy) => this.terr[y + dy]?.[x + dx] ?? null, this.urban), x * TILE, y * TILE);
      m.fillStyle = 'rgba(18,12,34,0.20)';   // rutnätet: en punkt i varje hörn
      for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) m.fillRect(x * TILE - 2, y * TILE - 2, 4, 4);
    }
    c.drawImage(this._karta, 0, 0);

    if (this.sel) for (const key of this.reach.keys()) {
      const [x, y] = key.split(',').map(Number);
      c.drawImage(kanGa(), x * TILE, y * TILE);
    }

    for (const u of this.units) {
      const px = u.tx * TILE, py = u.ty * TILE;
      const luft = u.type === 'HELI' || u.type === 'JAKT', upp = luft ? 4 + (Math.floor(t / 420 + u.tx) % 2) * 2 : u === this.sel && Math.floor(t / 220) % 2 ? 2 : 0;
      const dov = u.side === this.mySide && u.moved && this.turn === this.mySide;
      c.fillStyle = 'rgba(18,12,34,0.32)'; c.fillRect(px + 6, py + TILE - 4, 20, 2); c.fillRect(px + 4, py + TILE - 6, 24, 2);
      if (dov) c.globalAlpha = 0.55;
      const skin = u.side === 1 ? enemySkin() : ownSkin();   // V5.33: de främmande arternas egna förband
      c.drawImage(skin?.tile ? skin.tile(u.type, u.side === 1 ? -1 : 1) : forbandRuta(u.type, this._arme(u), u.side === 1 ? -1 : 1), px - 2, py - 4 - upp);
      c.globalAlpha = 1;
      drawHpBadge(c, u.hp, px + TILE - 12, py + TILE - 10, 1);
      if (u === this.sel) c.drawImage(vald(Math.floor(t / 250) % 2), px, py);
    }
    if (this.sel) for (const e of this.attackFrom.keys()) c.drawImage(mal(Math.floor(t / 180) % 2), e.tx * TILE, e.ty * TILE);
    for (const f of this.floats) {
      f.ttl -= 16;
      c.font = '8px "Press Start 2P", monospace';
      c.textAlign = 'center';
      const fx = f.x * TILE + TILE / 2, fy = Math.round(f.y * TILE - 2 - (1100 - f.ttl) / 90);
      c.fillStyle = '#120c22'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.fillText(f.txt, fx + dx, fy + dy);
      c.fillStyle = f.heal ? '#4ae37a' : '#ff6b5e';   // V5.15: läkning i grönt
      c.fillText(f.txt, fx, fy);
    }
    this.floats = this.floats.filter((f) => f.ttl > 0);
  }
}
