// IMPERIUM V5.33 RYMDEN — logiken: uppskjutningar, landningar, utposter, de främmande arternas krig och
// avkastningen. Ren logik på state.solo.space; main.js skickar in en ctx med det som behövs ur nationsmotorn.
//
// state.solo.space = {
//   v: 1,
//   bodies: { moon: Body, mars: Body, venus: Body },   // venus från app 1.6
//   unlocked: ['xhol', …],      // besegrade arter vars faktion du kan ta över
//   seenIntro: { moon, mars, venus },
//   relics: ['apollo', …],      // 1.6: funna reliker (space-data.js RELICS), relicsDone = dagen samlingen blev hel
// }
// Body = {
//   landed, firstDay,            // första landningen
//   trips: [{ arrive, tid, units, kind: 'land' | 'reinforce' }],
//   owner: { tid: 'me' | 'xhol' | 'karmin' | 'vesper' },   // saknas = fritt (eller artens, på en ockuperad kropp)
//   gar: { tid: [units] },       // garnisonerna (främmande skapas först när de behövs)
//   corps: [units],              // rymdkåren som anfaller (står i dina territorier)
//   work: { tid: dag },          // utposter som byggs
//   pending: { tid, units } | null,   // en landning som väntar på sin strid
//   alien: { arrive, warned, arrived, capital, since, lastSpread, lastRaid, defeated },
//   income: { money, rp },       // senaste dagens avkastning (visas)
//   stats: { won, lost, raidsWon, raidsLost },
// }
import { BODIES, RESOURCES, PACKS, UNIT_PRICE, OUTPOST, FORTIFY, ALIENS, CAPITAL_HINT, STRONGHOLDS, BATTLE_MAPS, RELICS, RELIC_BONUS, RELIC_SET } from './space-data.js';

// ---------------------------------------------------------------- territorierna (data/moon.json, data/mars.json)
const DATA = {};          // key → { list, byId, meanA, topo }
const LOADING = {};
export function bodyData(key) { return DATA[key] || null; }
export function loadBody(key) {
  if (DATA[key]) return Promise.resolve(DATA[key]);
  if (LOADING[key]) return LOADING[key];
  LOADING[key] = fetch(BODIES[key].file).then((r) => { if (!r.ok) throw new Error(key + ' ' + r.status); return r.json(); }).then((topo) => {
    const list = topo.objects.territories.geometries.map((g) => ({ id: String(g.id), ...g.properties }));
    const meanA = list.reduce((a, t) => a + t.a, 0) / list.length;
    DATA[key] = { list, byId: new Map(list.map((t) => [t.id, t])), meanA, topo };
    return DATA[key];
  }).catch((e) => { delete LOADING[key]; throw e; });
  return LOADING[key];
}

// ---------------------------------------------------------------- tillståndet
const newBody = () => ({
  landed: false, firstDay: null, trips: [], owner: {}, gar: {}, corps: [], work: {}, pending: null,
  alien: { arrive: null, warned: false, arrived: false, capital: null, since: null, lastSpread: 0, lastRaid: 0, defeated: false },
  income: { money: 0, rp: 0 }, stats: { won: 0, lost: 0, raidsWon: 0, raidsLost: 0 },
});
export function spaceState(s) {
  s.space ||= { v: 1, bodies: {}, unlocked: [], seenIntro: {} };
  for (const k of Object.keys(BODIES)) s.space.bodies[k] ||= newBody();
  s.space.unlocked ||= [];
  s.space.seenIntro ||= {};
  s.space.relics ||= [];
  return s.space;
}
// Mars och Venus är ockuperade från början (BODIES.occupied): varje territorium som inte är ditt tillhör arten
export function ownerOf(s, key, tid) {
  const b = spaceState(s).bodies[key];
  const o = b.owner[tid];
  if (o) return o;
  if (BODIES[key].occupied && !b.freed?.[tid]) return BODIES[key].alien;
  return null;
}
const mine = (s, key, tid) => ownerOf(s, key, tid) === 'me';

// ---------------------------------------------------------------- hjälpare
const mk = (type) => ({ type, hp: 10 });
function rnd(seed) { let h = seed >>> 0; return () => { h = (h + 0x6d2b79f5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hashStr(str) { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
export function compOfUnits(units) { const c = {}; for (const u of units || []) c[u.type] = (c[u.type] || 0) + 1; return c; }
export const unitCount = (units) => (units || []).length;

// 5.38.1 (apprapporten s7): PROVA RYMDEN – appen kan ge en gratis landning (s.space.trial[key] = 'free'). Under och
// efter provet syns kroppen som upplåst, men fler uppskjutningar kräver forskningen ('used').
export function isUnlocked(ctx, key) { return ctx.hasUnlock(BODIES[key].unlock) || !!ctx.s?.space?.trial?.[key]; }
const trialFree = (ctx, key) => ctx.s?.space?.trial?.[key] === 'free';

// kostnaden för en uppskjutning (och för förstärkningar: bara förbanden)
export function packCost(key, packId) {
  const p = PACKS.find((x) => x.id === packId) || PACKS[0];
  const mul = BODIES[key].unitMul;
  let money = 0, man = 0;
  for (const [t, n] of Object.entries(p.units)) { money += UNIT_PRICE[t].money * mul * n; man += UNIT_PRICE[t].man * n; }
  return { money, man, units: Object.entries(p.units).flatMap(([t, n]) => Array.from({ length: n }, () => mk(t))) };
}
export function launchCost(ctx, key, packId) {
  const B = BODIES[key];
  const pc = packCost(key, packId);
  if (trialFree(ctx, key)) return { money: 0, man: 0, units: pc.units, free: true };
  return { money: Math.round(Math.max(B.launchMin, B.launchDays * ctx.mpd) + pc.money), man: pc.man, units: pc.units };
}
export function outpostCost(ctx) { return Math.round(Math.max(OUTPOST.costMin, OUTPOST.costDays * ctx.mpd)); }
export function fortifyCost(key, type = 'INF') { return { money: UNIT_PRICE[type].money * BODIES[key].unitMul * FORTIFY.costMul, man: UNIT_PRICE[type].man }; }

// grannar som är dina — ett territorium går bara att ta från ett du redan har (eller från landningen)
export function bordersMine(s, key, tid) {
  const t = DATA[key]?.byId.get(tid);
  return !!t && t.nb.some((n) => mine(s, key, n));
}
export function countOwned(s, key) {
  const D = DATA[key];
  if (!D) return { me: 0, alien: 0, free: 0, total: 0 };
  let me = 0, alien = 0, free = 0;
  for (const t of D.list) { const o = ownerOf(s, key, t.id); if (o === 'me') me++; else if (o) alien++; else free++; }
  return { me, alien, free, total: D.list.length };
}

// ---------------------------------------------------------------- avkastningen
export function techMul(ctx) { return 1 + 0.15 * Math.max(0, (ctx.research?.space || 0) - 5); }
// 1.6 relikerna: +3 % per relik och +25 % för hela samlingen
export function relicMul(s) {
  const n = (s?.space?.relics || []).length;
  return 1 + RELIC_BONUS * n + (n >= RELICS.length ? RELIC_SET.yield : 0);
}
export function yieldOf(ctx, key, tid) {
  const D = DATA[key], t = D?.byId.get(tid);
  if (!t) return { money: 0, rp: 0 };
  const R = RESOURCES[t.k] || RESOURCES.METALL;
  const size = Math.max(0.5, Math.min(2.2, Math.sqrt(t.a / D.meanA)));
  const m = size * techMul(ctx) * relicMul(ctx.s);
  return { money: R.money * m, rp: R.rp * m };
}

// ---------------------------------------------------------------- relikerna (1.6)
const RAD = Math.PI / 180;
const relicCache = {};
// territoriet vars mitt ligger närmast relikens riktiga plats
export function relicTid(r) {
  if (relicCache[r.id]) return relicCache[r.id];
  const D = DATA[r.body];
  if (!D) return null;
  const [lo, la] = r.ll;
  let best = null, bd = -2;
  for (const t of D.list) {
    const [tl, ta] = t.c;
    const d = Math.sin(la * RAD) * Math.sin(ta * RAD) + Math.cos(la * RAD) * Math.cos(ta * RAD) * Math.cos((lo - tl) * RAD);
    if (d > bd) { bd = d; best = t.id; }
  }
  return (relicCache[r.id] = best);
}
export function relicAt(key, tid) { return RELICS.find((r) => r.body === key && relicTid(r) === tid) || null; }
export function relicsDone(s) { return (s?.space?.relics || []).length >= RELICS.length; }
// anropas varje gång ett territorium blir ditt; svarar med reliken om det fanns en
function claimRelic(ctx, key, tid) {
  const sp = spaceState(ctx.s);
  const r = relicAt(key, tid);
  if (!r || sp.relics.includes(r.id)) return null;
  sp.relics.push(r.id);
  const n = sp.relics.length;
  ctx.toast(`${r.icon} RELIK FUNNEN: ${r.name} (${n}/${RELICS.length}) — +${Math.round(RELIC_BONUS * 100)} % AVKASTNING I RYMDEN`, 'amber', 9000);
  ctx.news?.(`${r.icon} RELIK FUNNEN: ${r.name}`);
  if (n >= RELICS.length && !sp.relicsDone) {
    sp.relicsDone = ctx.day;
    ctx.toast(`\u{1F3DB}\u{FE0F} RELIKERNAS VÄKTARE! HELA SAMLINGEN ÄR DIN — +${Math.round(RELIC_SET.yield * 100)} % I RYMDEN, +${RELIC_SET.rp} \u{1F52C} OM DAGEN OCH DEN GYLLENE GLANSEN`, 'amber', 14000);
  }
  ctx.onRelic?.(r, n);
  return r;
}

// ---------------------------------------------------------------- de främmande arterna
// hur stark arten är just nu: växer med tiden sedan den kom (och för Mars: sedan du landade)
export function alienPower(s, key, day) {
  const b = spaceState(s).bodies[key];
  const A = ALIENS[BODIES[key].alien];
  const since = b.alien.since ?? day;
  return 1 + A.growth * Math.max(0, day - since);
}
export function alienBoost(key) {
  const A = ALIENS[BODIES[key].alien];
  return { ...A.combat, up: A.up };
}
function pickType(A, r) {
  const tot = Object.values(A.mix).reduce((a, b) => a + b, 0);
  let x = r() * tot;
  for (const [t, w] of Object.entries(A.mix)) { x -= w; if (x <= 0) return t; }
  return 'INF';
}
export function alienArmy(key, n, seed) {
  const A = ALIENS[BODIES[key].alien];
  const r = rnd(seed);
  const out = [];
  for (let i = 0; i < n; i++) out.push(mk(i === 0 ? 'INF' : pickType(A, r)));
  return out;
}
function isStronghold(key, t) {
  const A = BODIES[key].alien;
  return (STRONGHOLDS[A] || []).some((n) => t.n === n || t.n.startsWith(n + ' '));
}
// garnisonen i ett främmande territorium skapas först när någon behöver den (Mars har 345 territorier)
export function garOf(s, key, tid, day) {
  const b = spaceState(s).bodies[key];
  if (b.gar[tid]) return b.gar[tid];
  const o = ownerOf(s, key, tid);
  if (!o || o === 'me') return (b.gar[tid] = []);
  const D = DATA[key], t = D.byId.get(tid);
  const A = ALIENS[o];
  const size = Math.sqrt(t.a / D.meanA);
  let n = Math.round((2 + size * 2.2) * alienPower(s, key, day));
  if (isStronghold(key, t)) n = Math.round(n * 2.2);
  if (b.alien.capital === tid) n = Math.round(A.capitalGarrison * alienPower(s, key, day));
  return (b.gar[tid] = alienArmy(key, Math.max(2, n), hashStr(tid + key) + day));
}

// var arten slår ner: huvudstaden på en riktig plats (CAPITAL_HINT), annars på baksidan
function chooseCapital(s, key) {
  const D = DATA[key];
  const A = BODIES[key].alien;
  for (const name of CAPITAL_HINT[A] || []) {
    const t = D.list.find((x) => (x.n === name || x.n.startsWith(name + ' ')) && !mine(s, key, x.id));
    if (t) return t.id;
  }
  const far = D.list.filter((t) => Math.abs(t.c[0]) > 110 && !mine(s, key, t.id));
  return (far[0] || D.list.find((t) => !mine(s, key, t.id)))?.id || null;
}

// närmaste territorier runt en punkt (bredden först), bara de som går att ta
function around(s, key, start, n, ok) {
  const D = DATA[key];
  const seen = new Set([start]), q = [start], out = [];
  while (q.length && out.length < n) {
    const id = q.shift();
    if (ok(id)) out.push(id);
    for (const nb of D.byId.get(id)?.nb || []) if (!seen.has(nb)) { seen.add(nb); q.push(nb); }
  }
  return out;
}

// ---------------------------------------------------------------- handlingar (anropas från panelen)
// svarar null om det gick, annars varför inte (texten visas på knappen)
export function whyNotLaunch(ctx, key, tid, packId) {
  const s = ctx.s, b = spaceState(s).bodies[key];
  if (!isUnlocked(ctx, key) || (s.space?.trial?.[key] === 'used' && !ctx.hasUnlock(BODIES[key].unlock))) return BODIES[key].needText;
  if (b.trips.some((t) => t.kind === 'land') || b.pending) return 'EN EXPEDITION ÄR REDAN PÅ VÄG';
  if (!tid) return 'VÄLJ EN LANDNINGSPLATS PÅ KLOTET';
  if (mine(s, key, tid)) return 'DU HAR REDAN DET TERRITORIET';
  const c = launchCost(ctx, key, packId);
  if (!ctx.canAfford(c.money)) return `KOSTAR ${ctx.money(c.money)} — DU HAR INTE RÅD`;
  if ((s.res.man || 0) < c.man) return `KRÄVER ${c.man} REKRYTER`;
  return null;
}
export function launch(ctx, key, tid, packId) {
  const why = whyNotLaunch(ctx, key, tid, packId);
  if (why) return why;
  const s = ctx.s, b = spaceState(s).bodies[key];
  const c = launchCost(ctx, key, packId);
  s.res.money -= c.money;
  s.res.man -= c.man;
  b.trips.push({ arrive: ctx.day + BODIES[key].travel, tid, units: c.units, kind: 'land' });
  if (c.free) s.space.trial[key] = 'used';
  return null;
}
export function whyNotReinforce(ctx, key, packId) {
  const s = ctx.s, b = spaceState(s).bodies[key];
  if (!b.landed) return 'LANDA FÖRST';
  if (b.trips.some((t) => t.kind === 'reinforce')) return 'FÖRSTÄRKNINGEN ÄR REDAN PÅ VÄG';
  const c = packCost(key, packId);
  if (!ctx.canAfford(c.money)) return `KOSTAR ${ctx.money(c.money)} — DU HAR INTE RÅD`;
  if ((s.res.man || 0) < c.man) return `KRÄVER ${c.man} REKRYTER`;
  return null;
}
export function reinforce(ctx, key, packId) {
  const why = whyNotReinforce(ctx, key, packId);
  if (why) return why;
  const s = ctx.s, b = spaceState(s).bodies[key];
  const c = packCost(key, packId);
  s.res.money -= c.money;
  s.res.man -= c.man;
  b.trips.push({ arrive: ctx.day + BODIES[key].travel, tid: null, units: c.units, kind: 'reinforce' });
  return null;
}
export function whyNotOutpost(ctx, key, tid) {
  const s = ctx.s, b = spaceState(s).bodies[key];
  if (!b.landed) return 'LANDA FÖRST';
  if (ownerOf(s, key, tid)) return mine(s, key, tid) ? 'DET ÄR REDAN DITT' : 'OCKUPERAT — ANFALL I STÄLLET';
  if (b.work[tid]) return 'UTPOSTEN BYGGS REDAN';
  if (!bordersMine(s, key, tid)) return 'MÅSTE GRÄNSA TILL ETT AV DINA TERRITORIER';
  const cost = outpostCost(ctx);
  if (!ctx.canAfford(cost)) return `KOSTAR ${ctx.money(cost)} — DU HAR INTE RÅD`;
  return null;
}
export function outpost(ctx, key, tid) {
  const why = whyNotOutpost(ctx, key, tid);
  if (why) return why;
  const b = spaceState(ctx.s).bodies[key];
  ctx.s.res.money -= outpostCost(ctx);
  b.work[tid] = ctx.day + OUTPOST.days;
  return null;
}
export function whyNotFortify(ctx, key, tid, type = 'INF') {
  const s = ctx.s, b = spaceState(s).bodies[key];
  if (!mine(s, key, tid)) return 'BARA I DINA EGNA TERRITORIER';
  if ((b.gar[tid] || []).length >= FORTIFY.max) return `GARNISONEN ÄR FULL (${FORTIFY.max})`;
  const c = fortifyCost(key, type);
  if (!ctx.canAfford(c.money)) return `KOSTAR ${ctx.money(c.money)} — DU HAR INTE RÅD`;
  if ((s.res.man || 0) < c.man) return `KRÄVER ${c.man} REKRYTER`;
  return null;
}
export function fortify(ctx, key, tid, type = 'INF') {
  const why = whyNotFortify(ctx, key, tid, type);
  if (why) return why;
  const s = ctx.s, b = spaceState(s).bodies[key];
  const c = fortifyCost(key, type);
  s.res.money -= c.money; s.res.man -= c.man;
  (b.gar[tid] ||= []).push(mk(type));
  return null;
}
// lämna ett förband ur kåren som garnison (gratis — kåren blir mindre)
export function station(s, key, tid) {
  const b = spaceState(s).bodies[key];
  if (!mine(s, key, tid) || !b.corps.length) return 'INGET FÖRBAND I KÅREN';
  if ((b.gar[tid] || []).length >= FORTIFY.max) return 'GARNISONEN ÄR FULL';
  const i = Math.max(0, b.corps.findIndex((u) => u.type === 'INF'));
  (b.gar[tid] ||= []).push(b.corps.splice(i, 1)[0]);
  return null;
}
export function whyNotAttack(ctx, key, tid) {
  const s = ctx.s, b = spaceState(s).bodies[key];
  const o = ownerOf(s, key, tid);
  if (!o || o === 'me') return null;   // (gäller bara ockuperade)
  if (b.pending) return 'LANDNINGSSTRIDEN VÄNTAR — UTKÄMPA DEN FÖRST';
  if (!b.landed) return 'LANDA FÖRST';
  if (!b.corps.length) return 'RYMDKÅREN ÄR SLUT — SKICKA FÖRSTÄRKNING';
  if (!bordersMine(s, key, tid)) return 'MÅSTE GRÄNSA TILL ETT AV DINA TERRITORIER';
  return null;
}

// striden: allt BattleA/autoResolve behöver
export function battleSetup(ctx, key, tid, landing = false) {
  const s = ctx.s, b = spaceState(s).bodies[key];
  const t = DATA[key].byId.get(tid);
  const maps = BATTLE_MAPS[key][t.k] || [];
  const h = hashStr(tid) + ctx.day;
  return {
    key, tid, landing, name: t.n,
    atk: (landing ? b.pending.units : b.corps).map((u) => ({ ...u })),
    def: garOf(s, key, tid, ctx.day).map((u) => ({ ...u })),
    biome: BODIES[key].biome,
    mapId: maps.length ? maps[h % maps.length] : null,
    seed: (h % 2147483646) + 1,
    defBoost: alienBoost(key),
    alien: ownerOf(s, key, tid),
  };
}
// resultatet: { winner, survivors, defSurvivors, retreat }
export function battleResult(ctx, setup, r) {
  const s = ctx.s, b = spaceState(s).bodies[setup.key];
  const A = ALIENS[setup.alien];
  const won = r.winner === 0 && !r.retreat;
  const surv = (r.survivors || []).map(({ type, hp }) => ({ type, hp }));
  const out = { won, captured: false, defeated: false, name: setup.name };
  if (setup.landing) b.pending = null;
  if (won) {
    b.owner[setup.tid] = 'me';
    out.relic = claimRelic(ctx, setup.key, setup.tid);
    b.gar[setup.tid] = [mk('INF')];   // ett lätt förband stannar och håller territoriet
    b.corps = setup.landing ? [...b.corps, ...surv] : surv;
    b.stats.won++;
    out.captured = true;
    if (setup.landing && !b.landed) { b.landed = true; b.firstDay = ctx.day; }
    if (!b.alien.since) b.alien.since = ctx.day;
    if (b.alien.capital === setup.tid && !b.alien.defeated) {
      b.alien.defeated = true;
      out.defeated = true;
      // den besegrade arten: garnisonerna halveras och anfallen upphör
      for (const [tid, units] of Object.entries(b.gar)) if (ownerOf(s, setup.key, tid) === setup.alien) b.gar[tid] = units.slice(0, Math.ceil(units.length / 2));
      if (!s.space.unlocked.includes(setup.alien)) s.space.unlocked.push(setup.alien);
    }
  } else {
    if (r.defSurvivors) b.gar[setup.tid] = r.defSurvivors.map(({ type, hp }) => ({ type, hp }));
    if (setup.landing) { /* landningsstyrkan är förlorad */ } else b.corps = r.retreat ? surv : [];
    b.stats.lost++;
  }
  void A;
  return out;
}

// ---------------------------------------------------------------- en dag i rymden
// ctx = { s, day, mpd, research, hasUnlock, canAfford, money, toast, news, autoResolve, myBoost }
export function tickSpace(ctx) {
  const s = ctx.s;
  if (!s.space) return;
  const sp = spaceState(s);
  let money = 0, rp = 0;
  for (const key of Object.keys(BODIES)) {
    const b = sp.bodies[key];
    const active = b.landed || b.trips.length || b.pending;
    if (!active) continue;
    const D = DATA[key];
    if (!D) { loadBody(key).catch(() => {}); continue; }
    const B = BODIES[key], A = ALIENS[B.alien];
    const nm = (tid) => (D.byId.get(tid)?.n || '?').toUpperCase();

    // resorna
    for (const trip of [...b.trips]) {
      if (ctx.day < trip.arrive) continue;
      b.trips.splice(b.trips.indexOf(trip), 1);
      if (trip.kind === 'reinforce') {
        b.corps.push(...trip.units);
        ctx.toast(`${B.icon} FÖRSTÄRKNINGEN HAR LANDAT PÅ ${B.name} — RYMDKÅREN HAR NU ${b.corps.length} FÖRBAND`, 'amber', 6000);
        continue;
      }
      const o = ownerOf(s, key, trip.tid);
      if (!o || o === 'me') {
        b.owner[trip.tid] = 'me';
        claimRelic(ctx, key, trip.tid);
        b.gar[trip.tid] = [mk('INF')];
        b.corps.push(...trip.units);
        if (!b.landed) { b.landed = true; b.firstDay = ctx.day; }
        ctx.toast(`${B.icon} LANDNINGEN LYCKADES! DIN FLAGGA STÅR PÅ ${nm(trip.tid)} — ${B.name}`, 'amber', 9000);
        ctx.news?.(`${B.icon} LANDNING PÅ ${B.name}: ${nm(trip.tid)}`);
      } else {
        b.pending = { tid: trip.tid, units: trip.units };
        ctx.toast(`${B.icon} EXPEDITIONEN NÅR ${nm(trip.tid)} — ${ALIENS[o].name} VÄNTAR PÅ YTAN. ÖPPNA \u{1F680} RYMDEN OCH UTKÄMPA LANDNINGEN`, 'red', 10000);
      }
    }

    // utposterna
    for (const [tid, done] of Object.entries(b.work)) {
      if (ctx.day < done) continue;
      delete b.work[tid];
      if (ownerOf(s, key, tid)) continue;   // någon hann före
      b.owner[tid] = 'me';
      b.gar[tid] = [mk('INF')];
      ctx.toast(`${B.icon} NY UTPOST: ${nm(tid)}`, 'amber', 4500);
      claimRelic(ctx, key, tid);
    }

    // de främmande
    const al = b.alien;
    if (!al.defeated) {
      if (key === 'moon' && b.landed && al.arrive == null) {
        const [lo, hi] = B.alienArrives;
        al.arrive = (b.firstDay ?? ctx.day) + lo + Math.floor(Math.random() * (hi - lo));
      }
      if (key === 'moon' && al.arrive != null && !al.arrived) {
        if (!al.warned && ctx.day >= al.arrive - 12) { al.warned = true; ctx.toast(`\u{1F4E1} ${A.arrival.warn}`, 'red', 10000); }
        if (ctx.day >= al.arrive) {
          al.arrived = true; al.since = ctx.day;
          al.capital = chooseCapital(s, key);
          if (al.capital) {
            const taken = around(s, key, al.capital, A.startTerr, (id) => !ownerOf(s, key, id) && !b.work[id]);
            for (const id of [al.capital, ...taken]) { b.owner[id] = B.alien; delete b.gar[id]; }
            ctx.toast(`${A.icon} ${A.arrival.land.replace('{land}', nm(al.capital))}`, 'red', 12000);
            ctx.news?.(`${A.icon} ${A.name} HAR LANDAT PÅ MÅNEN`);
          }
        }
      }
      if (B.occupied && b.landed && !al.arrived) {
        al.arrived = true; al.since ??= ctx.day;
        al.capital = chooseCapital(s, key);
        ctx.toast(`${A.icon} ${A.arrival.land.replace('{land}', nm(al.capital))}`, 'red', 10000);
      }
      if (al.arrived) {
        // de breder ut sig över tomma territorier (bara på månen — Mars är redan deras)
        if (A.spreadEvery && ctx.day - al.lastSpread >= A.spreadEvery) {
          al.lastSpread = ctx.day;
          const theirs = D.list.filter((t) => ownerOf(s, key, t.id) === B.alien);
          const fronts = theirs.flatMap((t) => t.nb.filter((n) => !ownerOf(s, key, n) && !b.work[n]));
          const n = 1 + (Math.random() < 0.5 ? 1 : 0);
          for (let i = 0; i < n && fronts.length; i++) {
            const id = fronts.splice(Math.floor(Math.random() * fronts.length), 1)[0];
            if (ownerOf(s, key, id)) continue;
            b.owner[id] = B.alien; delete b.gar[id];
          }
        }
        // och anfaller dina territorier
        if (b.landed && ctx.day - al.lastRaid >= A.raidEvery + Math.floor(Math.random() * 3)) {
          al.lastRaid = ctx.day;
          const targets = D.list.filter((t) => mine(s, key, t.id) && t.nb.some((n) => ownerOf(s, key, n) === B.alien));
          if (targets.length) {
            const t = targets[Math.floor(Math.random() * targets.length)];
            const size = Math.max(3, Math.round((3 + Math.random() * 3) * alienPower(s, key, ctx.day)));
            const raid = alienArmy(key, size, hashStr(t.id) + ctx.day);
            const def = (b.gar[t.id] ||= [mk('INF')]);
            const r = ctx.autoResolve(raid, def, alienBoost(key), ctx.myBoost);
            if (r.winner === 0) {
              b.owner[t.id] = B.alien;
              b.gar[t.id] = r.survivorsA.map(({ type, hp }) => ({ type, hp }));
              b.stats.raidsLost++;
              ctx.toast(`${A.icon} ${A.name} TOG ${t.n.toUpperCase()} — ${B.name}. FÖRSTÄRK GARNISONERNA VID FRONTEN!`, 'red', 9000);
            } else {
              b.gar[t.id] = r.survivorsD.map(({ type, hp }) => ({ type, hp }));
              if (!b.gar[t.id].length) b.gar[t.id] = [{ type: 'INF', hp: 3 }];
              b.stats.raidsWon++;
              ctx.toast(`${B.icon} GARNISONEN PÅ ${t.n.toUpperCase()} SLOG TILLBAKA ${A.name} (${raid.length} FÖRBAND)`, 'amber', 6000);
            }
          }
        }
      }
    }

    // avkastningen
    let bm = 0, br = 0;
    for (const t of D.list) {
      if (!mine(s, key, t.id)) continue;
      const y = yieldOf(ctx, key, t.id);
      bm += y.money; br += y.rp;
    }
    b.income = { money: Math.round(bm * 10) / 10, rp: Math.round(br * 10) / 10 };
    money += bm; rp += br;
    // allt är ditt
    const c = countOwned(s, key);
    if (c.me === c.total && !b.allMine) { b.allMine = true; ctx.toast(`${B.icon} HELA ${B.name} ÄR DITT — ${c.total} TERRITORIER`, 'amber', 12000); }
  }
  // avkastningen landar i statskassan som hela tal (resten sparas till nästa dag)
  sp.acc ||= { money: 0, rp: 0 };
  if (relicsDone(s)) rp += RELIC_SET.rp;
  sp.acc.money += money; sp.acc.rp += rp;
  const wm = Math.floor(sp.acc.money), wr = Math.floor(sp.acc.rp);
  sp.acc.money -= wm; sp.acc.rp -= wr;
  s.res.money += wm; s.res.rp += wr;
}

export { BODIES, RESOURCES, PACKS, ALIENS, OUTPOST, RELICS, RELIC_BONUS, RELIC_SET };
