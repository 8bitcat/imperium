// HANDELN (5.39) — Carl 12-20: «Utöka också handeln väldigt mycket. Om man har en fri handel pakt,
// är det fri handel som gäller!»
//
// Ren logik. main.js bygger ctx (ekonomierna, grannarna, blocket, relationerna, tullen ur budgeten,
// diktaturbandet) och läser tillbaka flödena.
//
// Varje land utanför riket har ett handelsflöde med dig (gravitation): roten ur ekonomiernas
// produkt, gånger grannskap, block, frihandelsavtal, råvaror de har som du saknar och relationen,
// delat med den ideologiska friktionen, och dämpat av tullarna åt båda håll.
//
// FRIHANDEL (eget avtal eller ett frihandelsblock): inga tullar åt något håll, omvärldens
// sanktioner gäller inte mellan er och råvaruavtalen blir billigare. EMBARGO stoppar flödet helt.
//
// Allt räknas mot startläget: varje lands eget startflöde (`f0`), så ett erövrat land försvinner ur båda
// summorna. Orörd handel = ingen effekt. Mer handel än vid start ger
// pengar varje dag (`TRADE_GAIN` av dagsinkomsten per fördubbling) och BNP; mindre kostar.

export const TRADE_V = 1;
export const FTA_PP = 14;          // ⚖️ för att föreslå ett frihandelsavtal
export const FTA_MIN_REL = -15;    // under detta säger de nej direkt
export const FTA_COOLDOWN = 30;    // dagar innan du kan fråga samma land igen
export const EMB_PP = 4;           // ⚖️ för att lägga ett embargo
export const TRADE_GAIN = 3;       // del av dagsinkomsten per «en gång till så mycket handel som vid start»
export const GAIN_MIN = -0.3, GAIN_MAX = 0.5;   // ratio − 1 kläms hit (handeln kan högst ge +150 % av dagsinkomsten)
export const DEAL_FREE_PRICE = 0.6;   // råvaruavtal med frihandel: priset
export const DEAL_FREE_UPKEEP = 0.5;  // … och den dagliga kostnaden

export function tradeState(s) {
  const h = s.handel ||= {};
  h.v = TRADE_V;
  h.fta ||= {};     // {cid: dagen avtalet slöts}
  h.emb ||= {};     // {cid: dagen embargot lades}
  h.cd ||= {};      // {cid: dagen de senast sa nej}
  h.hist ||= [];    // [[dag, index]] var 30:e dag
  return h;
}

// tullen ett land lägger på dig efter relationen (procent)
export function theirTariff(rel) {
  return rel <= -60 ? 35 : rel <= -35 ? 18 : rel <= -20 ? 8 : rel >= 40 ? 2 : 4;
}

// ett lands flöde. ctx: { myE, econ(cid), near(cid), bloc(cid), fta(cid), emb(cid), rel(cid),
//   bond(cid), fric(cid), complement(cid), myTariff, sanction (andelen 0..1 eller 0), infra }
export function flowOf(ctx, cid) {
  const emb = ctx.emb(cid);
  const bloc = ctx.bloc(cid), fta = ctx.fta(cid);
  const free = !!(bloc || fta);
  const rel = ctx.rel(cid);
  const bond = ctx.bond(cid);
  const near = ctx.near(cid);
  const comp = ctx.complement(cid);
  const theirE = ctx.econ(cid);
  let base = Math.sqrt(Math.max(0.05, ctx.myE) * Math.max(0.05, theirE)) * 0.1;
  const tags = [];
  let mul = 1;
  if (near) { mul *= 2.2; tags.push('near'); }
  if (bloc) { mul *= 1.5; tags.push('bloc'); }
  if (fta) { mul *= 1.7; tags.push('fta'); }
  if (bond) { mul *= 1.45; tags.push('bond'); }
  mul *= 1 + 0.12 * Math.min(5, comp);
  mul *= Math.max(0.35, Math.min(1.35, 1 + rel / 150));
  const fric = bond || free ? 1 : ctx.fric(cid);
  if (fric > 1.01) tags.push('fric');
  mul /= fric;
  const myT = free ? 0 : ctx.myTariff;
  let thT = free ? 0 : theirTariff(rel);
  if (bond && !free) thT = Math.min(thT, 2);   // diktaturerna håller sina marknader öppna för varandra
  if (!free && ctx.sanction && rel <= -35) { thT += 20; tags.push('sanction'); }
  if (myT > 0 || thT > 0) tags.push('tariff');
  const tariffDamp = Math.exp(-(myT + thT) / 45);
  const flow = emb ? 0 : base * mul * tariffDamp * (ctx.infra || 1);
  if (emb) tags.push('emb');
  if (free) tags.push('free');
  return { cid, flow, base, mul, myT, thT, free, emb: !!emb, bond: !!bond, near: !!near, rel, tags };
}

// alla flöden + summan. cids = länderna utanför riket
export function tradeFlows(ctx, cids) {
  const list = [];
  let total = 0, free = 0, emb = 0;
  for (const cid of cids) {
    const f = flowOf(ctx, cid);
    list.push(f);
    total += f.flow;
    if (f.free) free += f.flow;
    if (f.emb) emb++;
  }
  list.sort((a, b) => b.flow - a.flow);
  return { list, total, freeShare: total ? free / total : 0, embargoes: emb };
}

// förhållandet mot start (1 = som vid start), klämt. f0 = {cid: startflöde}; nya länder räknas från nu
export function tradeRatio(list, f0) {
  let now = 0, base = 0;
  for (const f of list) { const b = f0[f.cid]; now += f.flow; base += b != null ? b : f.flow; }
  return base > 0 ? Math.max(0.2, Math.min(5, now / base)) : 1;
}

// pengarna per dag mot start
export const tradeIncome = (ratio, mpd) => mpd * TRADE_GAIN * Math.max(GAIN_MIN, Math.min(GAIN_MAX, ratio - 1));

// nationsvärdena mot start
export function tradeMods(ratio, freeShare) {
  const r = Math.max(GAIN_MIN, Math.min(GAIN_MAX, ratio - 1));
  if (Math.abs(r) < 0.005 && freeShare < 0.01) return {};
  const m = { gdp: 40 * r, factory: 16 * r, qol: 6 * r, income: 12 * r };
  if (freeShare > 0) { m.gdp += 8 * freeShare; m.research = 5 * freeShare; m.qol += 3 * freeShare; }
  for (const k of Object.keys(m)) m[k] = Math.round(m[k] * 10) / 10;
  return m;
}

// statistiken: exporten och importen följer handeln, frihandeln sänker priserna lite
export function tradeIndMul(ratio, freeShare) {
  const r = Math.max(0.3, Math.min(4, ratio));
  return {
    exports: Math.pow(r, 0.85), imports: Math.pow(r, 0.8), gdpgrowth: 1 + 0.1 * (r - 1),
    foodprice: 1 - 0.06 * freeShare, smuggling: 1 - 0.25 * freeShare,
  };
}

// säger landet ja till ett frihandelsavtal? (bond = båda diktaturer)
export function ftaChance(rel, { bond = false, near = false, bloc = false, war = false } = {}) {
  if (war || rel < FTA_MIN_REL - (bond ? 25 : 0)) return 0;
  let p = (rel - FTA_MIN_REL) / 70 + 0.1;   // relation 0 ≈ 31 %, +40 ≈ 89 %
  if (bond) p += 0.35;
  if (near) p += 0.1;
  if (bloc) p += 0.5;
  return Math.max(0.05, Math.min(0.95, p));
}

export const TAG_INFO = {
  near: ['\u{1F3D8}\u{FE0F}', 'GRANNE', '#9fd3ff'],
  bloc: ['\u{1F91D}', 'BLOCK', '#4ae37a'],
  fta: ['\u{1F4DC}', 'FRIHANDEL', '#4ae37a'],
  free: ['\u{1F7E2}', 'TULLFRITT', '#4ae37a'],
  bond: ['\u{1F985}', 'DIKTATURBAND', '#ffb03a'],
  fric: ['\u{26A0}\u{FE0F}', 'FRIKTION', '#ff6a5a'],
  tariff: ['\u{1F4B8}', 'TULL', '#ffcf5a'],
  sanction: ['\u{2620}\u{FE0F}', 'SANKTION', '#ff6a5a'],
  emb: ['\u{1F6AB}', 'EMBARGO', '#ff6a5a'],
};
