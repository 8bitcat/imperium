// IMPERIUM — SOCIALA MEDIER (fliken SOCIALA i NATION). Carl: «Lägg också till sociala medier och gör det
// till en rätt stor grej.»
//
// Landet har sex påhittade plattformar (FLIKK kortvideo, KVITTER mikroblogg, BILDBOKEN bilder och vänner,
// STRÖMMEN video och poddar, PRATBUBBLAN chatt, TRÅDEN forum) och regeringen kan starta en sjunde, statens
// superapp. Hur många som använder dem följer internet, befolkningens ålder och tiden (digitaliseringen).
//
// MÅTTEN (S.m): users (% av folket), screen (timmar per dag), pol (polarisering 0–100), desinfo (0–100),
// sent (folkets verkliga stämning om regeringen online, −100…100), follow (% av användarna som följer
// regeringen), vpn (% av användarna), viral (hur hett det är på nätet just nu, 0–100). Allt glider mot ett
// mål som räknas MOT STARTLÄGET (S.m0, S.t0): en orörd politik i ett orört land ändrar ingenting — samma
// tanke som medierna, budgeten och straffen.
//
// VERKTYGEN (S.tools, social-data.js TOOLS): regeringens konto och dess ton, kampanjer, samarbeten med
// influencers, faktagranskning, presstöd, algoritmkrav, modereringskrav, åldersgräns, skärmtidslag och
// plattformsskatt — och i ofria lägen censur, trollfabrik, övervakning, statens superapp, blockering av
// plattformar och att stänga av internet. Vilka steg som går att välja beror på demokratiindexet, och vad de
// kostar och hur mycket folket protesterar beror på ideologins auktoritetsaxel.
//
// FLÖDET (S.feed): inlägg från medborgare, influencers, oppositionen, utländska ledare, ministrarna,
// regeringens konto och trollen, som reagerar på allt som blir en nyhet (socialReact kopplas in i newsFor).
//
// API FÖR ANDRA MODULER (kabinettet, händelserna …):
//   socialState()            det aktuella partiets tillstånd (state.solo.social) eller null
//   socialViral()            0–100, hur hett det är på nätet just nu
//   socialPush({ pol, desinfo, sent, follow, viral, vpn })   en chock som klingar av (sent/pol/desinfo/follow/vpn)
//                            eller en puff i viraliteten (viral)
//   socialPost({ who, handle, kind, plat, text, tone, likes, young })   lägg ett inlägg i flödet
//   socialTrend('#Tagg', hetta)                                          lägg en hashtag i trendlistan
// Händelserna har c.soc.* och valnycklarna soc / plattform / influencer / verktyg (se events.js).
import { PLATFORMS, PLATFORM_IDS, STATE_APP_NAMES, TONES, CAMPAIGNS, CAMPAIGN_DAYS, TOOLS, TOOL_IDS, BLOCK_PP, UNBLOCK_PP,
  BLOCK_MAX_DEMO, SHUTDOWN_PP, SHUTDOWN_DAYS, SHUTDOWN_MAX_DEMO, BAN_INFL_MAX_DEMO, POST_PP, POST_COOLDOWN, REPLY_PP,
  CAMPAIGN_PP, CAMPAIGN_INCOME_DAYS, DEAL_DAYS, FIRST, HANDLE_A, HANDLE_B, BOT_NAMES, INFLUENCERS, INFL_HON, OPP_FIRST, OPP_LAST } from './social-data.js';
import { TOPIC_GROUP, HOT_GROUPS, POSTS, GENZ_TAIL, GENZ_SELF, AMBIENT, TROLL, FACTCHECK, RUMOR, REMOVED, INFL_POSTS, INFL_PRO,
  INFL_ANTI, GOV_TONE_POSTS, GOV_POLICY_POSTS, REPLY, TAGS, EVERGREEN_TAGS } from './social-news.js';
import { FEED_SOCIAL } from './laws511/part25.js';

export const SOCIAL_V = 1;
const FEED_MAX = 80;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- det aktuella partiet (andra moduler läser och puttar här) ----------
let CUR = null;
export function bindSocial(S) { CUR = S || null; return CUR; }
export function socialState() { return CUR; }
export function socialViral() { return CUR ? Math.round(CUR.m.viral) : 0; }
export function socialPush(d = {}) {
  const S = CUR;
  if (!S) return;
  for (const k of ['pol', 'desinfo', 'sent', 'follow', 'vpn']) if (Number.isFinite(d[k])) S.shock[k] = cl((S.shock[k] || 0) + d[k], -60, 60);
  if (Number.isFinite(d.viral)) S.m.viral = cl(S.m.viral + d.viral, 0, 100);
}
export function socialPost(p = {}) {
  const S = CUR;
  if (!S || !p.text) return null;
  return addPost(S, {
    k: p.kind || 'citizen', a: String(p.who || 'Okänd'), h: p.handle || handleOf(p.who || 'okand'), p: PLATFORMS[p.plat] ? p.plat : 'kvitter',
    t: String(p.text), tone: p.tone || 'neu', l: p.likes ?? null, y: !!p.young, d: S.day,
  });
}
export function socialTrend(tag, heat = 25) { if (CUR && tag) addTrend(CUR, String(tag), heat); }

// ---------- slump med frö ----------
function rng(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const slug = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'konto';
function handleOf(name, r = Math.random) {
  return '@' + slug(name) + (r() < 0.5 ? Math.floor(r() * 90 + 10) : '');
}
function citizen(ctx, r = Math.random) {
  const f = FIRST[Math.floor(r() * FIRST.length)];
  const style = r();
  const h = style < 0.4 ? '@' + HANDLE_A[Math.floor(r() * HANDLE_A.length)] + HANDLE_B[Math.floor(r() * HANDLE_B.length)]
    : style < 0.7 ? '@' + slug(f) + '_' + Math.floor(r() * 900 + 100) : '@' + slug(f) + slug(pickCity(ctx, r)).slice(0, 6);
  const a = style < 0.4 ? f + ' ' + (r() < 0.5 ? 'från ' + pickCity(ctx, r) : String.fromCharCode(65 + Math.floor(r() * 26)) + '.') : f;
  return { a, h };
}
const pickCity = (ctx, r = Math.random) => {
  const c = ctx?.cities?.length ? ctx.cities : [ctx?.huvudstad || 'stan'];
  return c[Math.floor(r() * c.length)];
};
// 1 234 → 1,2K · 2 300 000 → 2,3M
export function fmtK(n) {
  if (!Number.isFinite(n)) return '0';
  const a = Math.abs(n);
  const d = (x) => (x >= 100 ? String(Math.round(x)) : x.toFixed(1).replace('.', ',').replace(',0', ''));
  return a >= 1e9 ? d(a / 1e9) + ' MDR' : a >= 1e6 ? d(a / 1e6) + 'M' : a >= 1e3 ? d(a / 1e3) + 'K' : String(Math.round(a));
}
// en mall med {platshållare}; {Lag} med versal = versal första bokstav utan mellanslag (för hashtaggar)
export function fill(t, v = {}) {
  let miss = false;
  const out = String(t || '').replace(/\{(\w+)\}/g, (m, k) => {
    const val = v[k.toLowerCase()];
    if (val == null || val === '') { miss = true; return m; }
    if (k[0] === k[0].toUpperCase() && k !== k.toUpperCase()) return String(val).split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
    return k === k.toUpperCase() ? String(val).toUpperCase() : String(val);
  });
  return miss ? null : out;
}
function fillAny(list, v, tries = 6) {
  for (let i = 0; i < tries && list?.length; i++) {
    const t = fill(pick(list), v);
    if (t) return t;
  }
  return null;
}

// ---------- startläget ----------
// ctx (main.js socialCtx): { day, seed, rike, cities, huvudstad, ledare, land(), demo, auth, econ, ideo, approval,
//   griev, atWar, internet, medianAge, pop, gini, pressfree, cabinet: [{n, first, post, sv, age, cha}], lastLaw: {lag, val}, opp }
const ageF = (ctx) => cl((40 - (ctx.medianAge || 32)) / 20, -0.6, 1);
function startTools(demo, internet) {
  const t = { konto: demo < 4 ? 5 : 1, fakta: demo >= 7.5 ? 1 : 0, presstod: demo >= 7.5 ? 1 : 0, algoritm: 0,
    moder: demo >= 7.5 ? 1 : 0, alder: internet >= 50 && demo >= 6 ? 1 : 0, skarmtid: 0, skatt: 0,
    censur: demo < 1.5 ? 3 : demo < 2.5 ? 2 : demo < 4 ? 1 : 0,
    troll: demo < 3 ? 2 : demo < 5 ? 1 : 0,
    overv: demo < 1.5 ? 3 : demo < 3 ? 2 : demo < 5 ? 1 : 0,
    riksapp: demo < 2.5 ? 1 : 0 };
  return t;
}
export function initSocial(ctx) {
  const r = rng('social:' + (ctx.seed || ''));
  const demo = ctx.demo ?? 5, net = cl(ctx.internet ?? 60, 1, 100), a = ageF(ctx);
  const tools = startTools(demo, net);
  const S = {
    v: SOCIAL_V, day: ctx.day || 1,
    tools, t0: { ...tools },
    blocked: [], blocked0: [], gone: [],
    plat: {}, infl: [], feed: [], trends: [], hist: [],
    shock: { pol: 0, desinfo: 0, sent: 0, follow: 0, vpn: 0 },
    fx: {}, camp: null, lastPost: -99, postBoost: 0, shutdown: 0, seq: 0,
    opp: { n: OPP_FIRST[Math.floor(r() * OPP_FIRST.length)] + ' ' + OPP_LAST[Math.floor(r() * OPP_LAST.length)] },
    ctx0: { approval: ctx.approval || 0, griev: ctx.griev || 0, demo, day0: ctx.day || 1 },
  };
  S.opp.h = '@' + slug(S.opp.n.split(' ')[1]) + '_opp';
  // i de ofriaste länderna är några utländska plattformar blockerade från start
  if (demo < 2) S.blocked.push('kvitter', 'flikk');
  if (demo < 1.2) S.blocked.push('bildboken', 'strommen');
  S.blocked0 = [...S.blocked];
  for (const id of PLATFORM_IDS) S.plat[id] = { share: 0, share0: 0, hue: PLATFORMS[id].hue };
  // startmåtten — samma skattning som statistiken gör för andra länder
  const free = cl(55 + (demo - 5) * 9, 3, 96);
  const users = cl(net * (0.84 + a * 0.08), 1, 97);
  S.m = {
    users,
    screen: cl(1.6 + a * 0.9 + net / 100 * 0.7, 0.6, 4.5),
    pol: cl(28 + ((ctx.gini || 34) - 30) * 0.7 + (free > 35 && free < 75 ? 10 : 0) - (free < 25 ? 8 : 0), 8, 85),
    desinfo: cl(18 + (100 - (ctx.pressfree ?? free)) * 0.38, 5, 88),
    sent: cl((ctx.approval || 0) * 0.6, -80, 80),
    follow: cl(demo < 4 ? 22 : 7 + (ctx.approval || 0) * 0.05, 1, 60),
    vpn: cl(free < 30 ? 30 - free * 0.5 : 4, 1, 45),
    viral: 15,
  };
  S.m0 = { ...S.m };
  updateShares(S, ctx, true);
  // influencerna: åtta av de tjugo, följare efter folkmängd och användare
  const pool = [...INFLUENCERS].sort(() => r() - 0.5).slice(0, 8);
  for (const [n, niche, plat] of pool) S.infl.push(newInfluencer(S, ctx, r, n, niche, plat));
  for (const t of EVERGREEN_TAGS.slice().sort(() => r() - 0.5).slice(0, 4)) addTrend(S, t, 12 + r() * 16);
  for (let i = 0; i < 6; i++) ambientPost(S, ctx);
  return S;
}
function newInfluencer(S, ctx, r, n, niche, plat) {
  const pop = ctx.pop || 1e6;
  const pol = niche === 'POLITIK' || niche === 'SAMHÄLLE';
  return {
    id: 'i' + Math.floor(r() * 1e9).toString(36), n, niche, plat,
    h: '@' + slug(n),
    f: Math.round(pop * (S.m.users / 100) * (0.004 + r() * r() * 0.085)),
    st: Math.round((r() - 0.5) * (pol ? 140 : 70)),
    deal: 0, banned: false, party: false, hue: Math.floor(r() * 360),
  };
}

// gamla partier och nya fält
export function cleanSocial(S, ctx) {
  if (!S || typeof S !== 'object' || !S.m || !S.tools) return initSocial(ctx);
  S.v = SOCIAL_V;
  for (const id of TOOL_IDS) { S.tools[id] ??= 0; S.t0[id] ??= 0; }
  S.tools.konto ??= 1; S.t0.konto ??= 1;
  S.blocked ||= []; S.blocked0 ||= []; S.gone ||= []; S.plat ||= {}; S.infl ||= []; S.feed ||= []; S.trends ||= []; S.hist ||= [];
  S.shock ||= { pol: 0, desinfo: 0, sent: 0, follow: 0, vpn: 0 }; S.fx ||= {};
  for (const id of PLATFORM_IDS) S.plat[id] ||= { share: 0, share0: 0, hue: PLATFORMS[id].hue };
  S.opp ||= { n: 'Oppositionsledaren', h: '@oppositionen' };
  S.ctx0 ||= { approval: ctx.approval || 0, griev: ctx.griev || 0, demo: ctx.demo ?? 5 };
  return S;
}

// ---------- plattformarna ----------
export function platformName(S, id, ideo) {
  if (id === 'riksappen') return STATE_APP_NAMES[ideo] || PLATFORMS.riksappen.name;
  return PLATFORMS[id]?.name || id;
}
export const platStatus = (S, id) => (S.gone.includes(id) ? 'gone' : S.blocked.includes(id) ? 'blocked' : id === 'riksappen' && !S.tools.riksapp ? 'off' : 'on');
function updateShares(S, ctx, first = false) {
  const net = cl(ctx.internet ?? 60, 1, 100) / 100, a = ageF(ctx);
  const years = Math.max(0, ((ctx.day || 1) - (S.ctx0?.day0 ?? 1)) / 120);
  const grow = 1 + Math.min(0.25, years * 0.012);   // digitaliseringen: lite mer varje spelår
  const vpn = S.m.vpn / 100;
  const blocked = S.blocked.filter((id) => !S.gone.includes(id)).length;
  for (const id of PLATFORM_IDS) {
    const P = PLATFORMS[id];
    let sh;
    if (P.state) sh = S.tools.riksapp ? cl(0.3 + blocked * 0.12 + (S.tools.censur || 0) * 0.04, 0, 0.92) : 0;
    else sh = P.base * (1 + P.young * a) * grow;
    sh *= net;
    // åldersgränsen tar bort de yngsta, mest på de unga plattformarna
    if (!P.state) sh *= 1 - (S.tools.alder || 0) * 0.025 * (1 + Math.max(0, P.young));
    const st = platStatus(S, id);
    if (st === 'blocked') sh *= vpn * 0.75;
    else if (st === 'gone') sh *= 0.03;
    if (S.shutdown > (ctx.day || 0)) sh *= vpn * 0.5;
    S.plat[id].share = cl(sh * 100, 0, 98);
    if (first) S.plat[id].share0 = S.plat[id].share;
  }
}
const activePlats = (S) => PLATFORM_IDS.filter((id) => (S.plat[id]?.share || 0) >= 1 && platStatus(S, id) === 'on');

// ---------- målet: allt mot startläget ----------
const d = (S, k) => (S.tools[k] || 0) - (S.t0[k] || 0);
// V5.31 ALGORITMLAGEN (lagen feeds, ctx.feeds = valet): tillägg till målen. Startlagen ger noll.
export const feedLaw = (ctx) => FEED_SOCIAL[ctx?.feeds] || {};
function sumPlat(S, f) {
  let x = 0;
  for (const id of PLATFORM_IDS) x += ((S.plat[id]?.share || 0) - (S.plat[id]?.share0 || 0)) / 100 * (PLATFORMS[id][f] ?? 0);
  return x;
}
function targets(S, ctx) {
  const T = TONES[S.tools.konto] || TONES[0], T0 = TONES[S.t0.konto] || TONES[0];
  const C = S.camp && S.camp.until > (ctx.day || 0) ? CAMPAIGNS[S.camp.id] : null;
  const L = feedLaw(ctx);
  const m = S.m, m0 = S.m0;
  const dAp = (ctx.approval || 0) - (S.ctx0.approval || 0), dGr = (ctx.griev || 0) - (S.ctx0.griev || 0);
  const dBlock = S.blocked.length - S.blocked0.length;
  const deals = S.infl.filter((i) => i.deal > (ctx.day || 0)).length;
  const party = S.infl.some((i) => i.party) ? 1 : 0;
  const off = S.shutdown > (ctx.day || 0) ? 1 : 0;
  const net = cl(ctx.internet ?? 60, 1, 100);
  const a = ageF(ctx);
  let users = net * (0.84 + a * 0.08);
  // blockerade plattformar: en del flyttar till andra, en del tar sig runt med VPN, resten slutar (mot startläget)
  const w = (id) => Math.max(0, PLATFORMS[id].base * (1 + PLATFORMS[id].young * a));
  const all = PLATFORM_IDS.reduce((x, id) => x + w(id), 0) || 1;
  const lostOf = (list) => list.filter((id) => !S.gone.includes(id)).reduce((x, id) => x + w(id), 0) / all;
  users *= 1 - (lostOf(S.blocked) - lostOf(S.blocked0)) * (1 - m.vpn / 100) * 0.45;
  users *= 1 - d(S, 'alder') * 0.012;
  if (off) users = Math.min(users, m.vpn * 0.5);
  const scr0 = PLATFORM_IDS.reduce((x, id) => x + (S.plat[id]?.share0 || 0) * PLATFORMS[id].hours, 0) || 1;
  const scr1 = PLATFORM_IDS.reduce((x, id) => x + (S.plat[id]?.share || 0) * PLATFORMS[id].hours, 0);
  const screen = m0.screen * cl(scr1 / scr0, 0.2, 2) - (S.tools.skarmtid || 0) * 0.22 + (S.t0.skarmtid || 0) * 0.22 - d(S, 'alder') * 0.1 + (C?.screen || 0) + (L.screen || 0);
  const pol = m0.pol + sumPlat(S, 'pol') * 25 + (m.users - m0.users) * 0.12 + dGr * 0.15 + (ctx.atWar ? 5 : 0)
    + (T.pol - T0.pol) * 3 + d(S, 'troll') * 6 + d(S, 'censur') * 2 - d(S, 'fakta') * 3 - d(S, 'algoritm') * 6 - d(S, 'presstod') * 2
    + (C?.pol || 0) + (m.desinfo - m0.desinfo) * 0.2 + party * 5 + (L.pol || 0) + S.shock.pol;
  const desinfo = m0.desinfo + sumPlat(S, 'desinfo') * 25 + d(S, 'troll') * 7 + d(S, 'censur') * 2 + dBlock * 2 - d(S, 'fakta') * 6
    - d(S, 'moder') * 5 - d(S, 'presstod') * 4 - d(S, 'algoritm') * 2 + (T.desinfo - T0.desinfo) * 3 + (C?.desinfo || 0) + (L.desinfo || 0) + S.shock.desinfo;
  const sent = m0.sent + dAp * 0.6 - dGr * 0.45 - (m.pol - m0.pol) * 0.15 + (T.sent - T0.sent) * 4 + deals * 2.5 + (C?.sent || 0)
    - d(S, 'censur') * 5 - dBlock * 4 - d(S, 'overv') * 3 - d(S, 'alder') * 1.5 - d(S, 'skarmtid') * 1 - off * 20 + (L.sent || 0) + S.shock.sent;
  const follow = m0.follow + (T.follow - T0.follow) * 3 + dAp * 0.06 + (C?.follow || 0) + deals * 1.2 + d(S, 'riksapp') * 12
    + d(S, 'troll') * 5 + (L.follow || 0) + S.postBoost + S.shock.follow;
  const vpn = m0.vpn + d(S, 'censur') * 6 + dBlock * 8 + d(S, 'overv') * 4 + off * 20 + (L.vpn || 0) + S.shock.vpn;
  return {
    users: cl(users, 0.5, 98), screen: cl(screen, 0.3, 6), pol: cl(pol, 2, 98), desinfo: cl(desinfo, 2, 98),
    sent: cl(sent, -100, 100), follow: cl(follow, 0.2, 95), vpn: cl(vpn, 0.5, 85),
  };
}

// ---------- läget (det fliken, händelserna och statistiken läser) ----------
export function socialSummary(S, ctx) {
  if (!S) return null;
  const day = ctx.day || 0;
  const bots = (S.tools.troll || 0) * 0.09 + (S.tools.konto === 5 ? 0.05 : 0);
  const shown = cl(S.m.sent + (S.tools.censur || 0) * 12 + (S.tools.troll || 0) * 7, -100, 100);
  const deals = S.infl.filter((i) => i.deal > day && !i.banned).length;
  const critics = S.infl.filter((i) => !i.banned && i.deal <= day && i.st <= -25).length;
  const friends = S.infl.filter((i) => !i.banned && (i.deal > day || i.st >= 25)).length;
  const foreign = activePlats(S).filter((id) => PLATFORMS[id].foreign).length;
  const netfree = cl(96 - (S.tools.censur || 0) * 16 - S.blocked.length * 7 - (S.tools.overv || 0) * 9 - (S.tools.troll || 0) * 3
    - (S.tools.riksapp || 0) * 4 - (S.shutdown > day ? 30 : 0) + (S.tools.presstod || 0) * 2 - Math.max(0, 5 - (S.ctx0.demo ?? 5)) * 4 + (feedLaw(ctx).netfree || 0), 2, 98);
  return {
    users: S.m.users, screen: S.m.screen, pol: S.m.pol, desinfo: S.m.desinfo, sent: S.m.sent, shown, follow: S.m.follow,
    followers: Math.round((ctx.pop || 1e6) * S.m.users / 100 * S.m.follow / 100), bots, vpn: S.m.vpn, viral: S.m.viral, netfree,
    plats: activePlats(S).length, blocked: S.blocked.filter((id) => !S.gone.includes(id)).length, gone: S.gone.length, foreign,
    deals, critics, friends, banned: S.infl.filter((i) => i.banned).length, party: S.infl.some((i) => i.party) ? 1 : 0,
    camp: S.camp && S.camp.until > day ? S.camp.id : null, shutdown: S.shutdown > day ? S.shutdown - day : 0,
    trend: (k) => { const h = S.hist; const old = h.length ? h[Math.max(0, h.length - 2)] : null; return old ? (S.m[k] ?? 0) - (old[k] ?? 0) : 0; },
  };
}

// ---------- nationsvärdena (källan `social` i computeStats) — mot startläget ----------
export function socialMods(S, sum, ctx) {
  const out = {};
  if (!S || !sum) return out;
  const add = (k, v) => { if (v) out[k] = (out[k] || 0) + v; };
  const m = S.m, m0 = S.m0;
  const dc = d(S, 'censur'), db = sum.blocked - S.blocked0.length, dt = d(S, 'troll'), dov = d(S, 'overv');
  add('freedom', -dc * 4 - db * 3 - dov * 3 - d(S, 'riksapp') * 2 + d(S, 'presstod') * 2 + d(S, 'fakta') * 0.5 - (d(S, 'moder') >= 2 ? 1 : 0));
  add('statepower', dc * 2 + dov * 3 + d(S, 'riksapp') * 3);
  add('unrest', -dc * 1 + db * 1 + (m.pol - m0.pol) * 0.1);
  add('stability', dc * 1 - (m.pol - m0.pol) * 0.12 - (m.desinfo - m0.desinfo) * 0.06 + d(S, 'algoritm') * 1.5 + d(S, 'fakta') * 0.5);
  add('ideopower', dt * 3 + d(S, 'riksapp') * 2 + (m.follow - m0.follow) * 0.08 + ((TONES[S.tools.konto]?.viral || 0) - (TONES[S.t0.konto]?.viral || 0)) * 0.6);
  add('approval', (m.sent - m0.sent) * 0.06 + (sum.shown - m.sent - ((S.t0.censur || 0) * 12 + (S.t0.troll || 0) * 7)) * 0.03
    - d(S, 'alder') * 0.7 - d(S, 'skarmtid') * 0.5);
  add('corruption', dt * 1 - d(S, 'fakta') * 1 - d(S, 'presstod') * 2);
  add('safety', dov * 1 + d(S, 'moder') * 1);
  add('gdp', -db * 1 - d(S, 'algoritm') * 0.5 - d(S, 'skatt') * 0.4 + (m.users - m0.users) * 0.04);
  add('research', -db * 1 + d(S, 'skarmtid') * 0.7 + (m.users - m0.users) * 0.05 - (m.desinfo - m0.desinfo) * 0.04);
  add('qol', d(S, 'alder') * 1.5 + d(S, 'skarmtid') * 1 - (m.screen - m0.screen) * 1.2);
  add('income', d(S, 'skatt') * 1.2 * (m.users / 60));
  if (S.camp && S.camp.until > (ctx.day || 0)) {
    const C = CAMPAIGNS[S.camp.id];
    if (C?.ideo) add('ideopower', C.ideo);
    if (C?.ready) add('readiness', C.ready);
  }
  if (sum.shutdown) { add('gdp', -8); add('income', -10); add('research', -5); add('unrest', -4); add('freedom', -6); }
  for (const k of Object.keys(out)) { out[k] = Math.round(cl(out[k], -25, 25)); if (!out[k]) delete out[k]; }
  return out;
}

// pengar per dag i % av dagsinkomsten
export function socialCostPct(S) {
  if (!S) return 0;
  let p = 0;
  for (const id of TOOL_IDS) p += (TOOLS[id].money || 0) * Math.max(0, (S.tools[id] || 0) - (S.t0[id] || 0));
  if (S.tools.konto && !S.t0.konto) p += 0.05;
  return Math.max(0, p);
}

// statistiken glider mot det här (main.js lägger på S.fx i applyGameToIndicators)
export function socialIndTargets(S, sum, ctx) {
  if (!S || !sum) return {};
  const m = S.m, m0 = S.m0;
  const dc = d(S, 'censur'), db = sum.blocked - S.blocked0.length, dov = d(S, 'overv');
  const C = S.camp && S.camp.until > (ctx.day || 0) ? CAMPAIGNS[S.camp.id] : null;
  return {
    mentalill: (m.screen - m0.screen) * 0.8 - d(S, 'alder') * 0.25 - d(S, 'skarmtid') * 0.2,
    trustgov: (m.sent - m0.sent) * 0.08,
    turnout: (m.users - m0.users) * 0.05 - (m.desinfo - m0.desinfo) * 0.05 - dc * 1.2 + (C?.turnout || 0),
    voice: -dc * 0.12 - db * 0.08 - dov * 0.08 + d(S, 'presstod') * 0.05,
    pressfree: -dc * 3 - db * 1.5 + d(S, 'presstod') * 4 + d(S, 'fakta') * 0.8,
    demo_civ: -dc * 0.25 - dov * 0.2 - db * 0.15,
    demo_cult: -(m.pol - m0.pol) * 0.012,
    demo_part: (m.users - m0.users) * 0.004 - dc * 0.05 + (C?.turnout ? 0.1 : 0),
    happiness: -(m.pol - m0.pol) * 0.004 - (m.screen - m0.screen) * 0.05,
  };
}

// ---------- dagen ----------
// Returnerar { msgs: [{t, cls}], news: [{topic, vars}] } — main.js visar och skickar vidare.
export function tickSocialDay(S, ctx) {
  const out = { msgs: [], news: [] };
  if (!S) return out;
  const day = ctx.day || 0;
  S.day = day;
  S.ctx0.day0 ??= day;
  updateShares(S, ctx);
  const T = targets(S, ctx);
  const glide = (k, rate) => { S.m[k] += (T[k] - S.m[k]) * rate; };
  glide('users', 0.02); glide('screen', 0.03); glide('pol', 0.035); glide('desinfo', 0.04); glide('sent', 0.05); glide('follow', 0.04); glide('vpn', 0.03);
  for (const k of Object.keys(S.shock)) S.shock[k] = Math.abs(S.shock[k]) < 0.2 ? 0 : S.shock[k] * 0.97;
  S.postBoost = Math.abs(S.postBoost) < 0.1 ? 0 : S.postBoost * 0.985;
  S.m.viral = cl(S.m.viral * 0.9 + Math.max(0.2, 1.5 + (feedLaw(ctx).viral || 0)) + S.m.users / 100, 0, 100);
  for (const t of S.trends) t.heat *= 0.93;
  S.trends = S.trends.filter((t) => t.heat >= 3).sort((a, b) => b.heat - a.heat).slice(0, 10);
  if (S.trends.length < 5 && Math.random() < 0.3) addTrend(S, pick(EVERGREEN_TAGS), 8 + Math.random() * 12);
  // flödet lever
  if (Math.random() < 0.5) ambientPost(S, ctx);
  if (S.tools.troll && Math.random() < S.tools.troll * 0.22) trollPost(S, ctx);
  if (S.m.desinfo > 35 && Math.random() < (S.m.desinfo - 30) / 260) rumorPost(S, ctx);
  if (S.tools.konto && day % 9 === 0) govAutoPost(S, ctx);
  const young = (ctx.cabinet || []).filter((x) => x.age < 30);
  if (young.length && Math.random() < 0.08 * young.length) {
    const mi = pick(young);
    const t = fillAny(GENZ_SELF, vars(S, ctx, { post: mi.sv }));
    if (t) {
      addPost(S, { k: 'min', a: mi.n, h: minHandle(mi), p: Math.random() < 0.7 ? 'flikk' : 'kvitter', t, tone: 'pos', y: true, l: likesFor(S, ctx, 'min', mi) * 3, d: day });
      S.m.viral = cl(S.m.viral + 3 + (mi.cha || 50) / 25, 0, 100);
      S.postBoost += 0.15;
    }
  }
  // kampanjen, samarbetena och avstängningen tar slut
  if (S.camp && S.camp.until === day) out.msgs.push({ t: `\u{1F4E3} KAMPANJEN «${fill(CAMPAIGNS[S.camp.id].name, vars(S, ctx)) || ''}» ÄR SLUT`, cls: 'amber' });
  for (const i of S.infl) if (i.deal === day) out.msgs.push({ t: `\u{1F91D} SAMARBETET MED ${i.n} ÄR SLUT`, cls: '' });
  if (S.shutdown && S.shutdown === day) {
    out.msgs.push({ t: '\u{1F310} INTERNET ÄR TILLBAKA I HELA LANDET — FOLK HAR MYCKET ATT SÄGA', cls: 'amber' });
    S.shock.sent -= 6; S.shock.pol += 4; S.m.viral = cl(S.m.viral + 30, 0, 100);
  }
  // en gång i månaden: historiken, influencerna växer och nya stjärnor
  if (day % 30 === 0) {
    S.hist.push({ d: day, users: +S.m.users.toFixed(1), pol: +S.m.pol.toFixed(1), desinfo: +S.m.desinfo.toFixed(1), sent: +S.m.sent.toFixed(1), follow: +S.m.follow.toFixed(1), vpn: +S.m.vpn.toFixed(1) });
    if (S.hist.length > 40) S.hist.shift();
    for (const i of S.infl) {
      if (i.banned) { i.f = Math.round(i.f * 0.93); continue; }
      i.f = Math.round(i.f * (1 + (Math.random() - 0.4) * 0.12 + (i.deal > day ? 0.02 : 0)));
      if (i.deal <= day) i.st = Math.round(i.st + (S.m.sent / 10 - i.st * 0.05) + (Math.random() - 0.5) * 8);
      i.st = cl(i.st, -100, 100);
    }
    if (Math.random() < 0.18) {
      const taken = new Set(S.infl.map((i) => i.n));
      const free = INFLUENCERS.filter(([n]) => !taken.has(n));
      if (free.length) {
        const [n, niche, plat] = pick(free);
        const fresh = newInfluencer(S, ctx, Math.random, n, niche, plat);
        fresh.f = Math.round(fresh.f * 0.6);
        const weakest = [...S.infl].filter((i) => i.deal <= day && !i.party).sort((a, b) => a.f - b.f)[0];
        if (S.infl.length >= 10 && weakest) S.infl.splice(S.infl.indexOf(weakest), 1);
        S.infl.push(fresh);
        addPost(S, { k: 'infl', a: fresh.n, h: fresh.h, p: fresh.plat, t: `Hej allihop! Nytt konto, ny start. Följ för mer ${fresh.niche.toLowerCase()} ✨`, tone: 'neu', d: day, l: Math.round(fresh.f * 0.08) });
        out.msgs.push({ t: `\u{2B50} NY STJÄRNA PÅ NÄTET: ${fresh.n} (${fresh.niche})`, cls: '' });
      }
    }
  }
  // flödet påminner om läget ibland
  if (day % 6 === 3) moodPost(S, ctx);
  if (day % 5 === 0 && S.infl.length && Math.random() < 0.8) inflPost(S, ctx, pick(S.infl.filter((i) => !i.banned)));
  return out;
}

// ---------- flödet ----------
function addPost(S, p) {
  p.id = 'p' + (S.seq = (S.seq || 0) + 1);
  p.d ??= S.day;
  if (p.l == null) p.l = Math.round(20 + Math.random() * 400);
  p.r = Math.round(p.l * (0.05 + Math.random() * 0.25));
  S.feed.unshift(p);
  if (S.feed.length > FEED_MAX) S.feed.length = FEED_MAX;
  return p;
}
export function addTrend(S, tag, heat) {
  if (!tag) return;
  const t = S.trends.find((x) => x.tag.toLowerCase() === tag.toLowerCase());
  if (t) t.heat = Math.min(100, t.heat + heat * 0.7);
  else S.trends.push({ tag, heat: Math.min(100, heat), d: S.day });
  S.trends.sort((a, b) => b.heat - a.heat);
  if (S.trends.length > 10) S.trends.length = 10;
}
function vars(S, ctx, extra = {}) {
  const pl = activePlats(S);
  const big = [...pl].sort((a, b) => S.plat[b].share - S.plat[a].share)[0] || 'kvitter';
  return {
    rike: ctx.rike, ledare: ctx.ledare, stad: pickCity(ctx), huvudstad: ctx.huvudstad, land: ctx.land?.() || 'grannlandet',
    opp: S.opp?.n, lag: ctx.lastLaw?.lag, val: ctx.lastLaw?.val, plattform: platformName(S, big, ctx.ideo), ...extra,
  };
}
const minHandle = (mi) => '@' + slug(mi.first || mi.n) + '_' + slug(mi.sv || 'minister').slice(0, 8);
function platFor(S, kind) {
  const pref = { opp: ['kvitter', 'strommen'], foreign: ['kvitter'], min: ['kvitter', 'flikk', 'bildboken'], gov: ['kvitter', 'bildboken', 'flikk', 'riksappen'],
    meme: ['flikk', 'traden', 'bildboken'], troll: ['kvitter', 'bildboken', 'pratbubblan'], rumor: ['pratbubblan', 'bildboken'] }[kind];
  const act = activePlats(S);
  if (pref) { const ok = pref.filter((p) => act.includes(p)); if (ok.length) return pick(ok); }
  if (!act.length) return 'pratbubblan';
  let r = Math.random() * act.reduce((a, id) => a + S.plat[id].share, 0);
  for (const id of act) { r -= S.plat[id].share; if (r <= 0) return id; }
  return act[0];
}
function likesFor(S, ctx, kind, who) {
  const pop = ctx.pop || 1e6, u = S.m.users / 100, hot = 0.5 + S.m.viral / 60;
  const base = { citizen: 0.00002 + Math.random() ** 3 * 0.0008, meme: 0.0001 + Math.random() ** 2 * 0.004, opp: 0.0008, foreign: 0.0006,
    min: 0.0004 * (1 + (who?.cha || 50) / 60) * (who?.age < 30 ? 2.5 : 1), gov: 0.0003 + S.m.follow / 100 * 0.004, troll: 0.00004, rumor: 0.0003, infl: 0 }[kind] ?? 0.0001;
  if (kind === 'infl') return Math.round((who?.f || 1e4) * (0.02 + Math.random() * 0.08) * hot);
  return Math.round(pop * u * base * hot * (0.6 + Math.random() * 0.8));
}
function ambientPost(S, ctx) {
  const c = citizen(ctx);
  const t = fillAny(AMBIENT, vars(S, ctx));
  if (t) addPost(S, { k: 'citizen', a: c.a, h: c.h, p: platFor(S), t, tone: 'neu', l: likesFor(S, ctx, 'citizen'), d: ctx.day });
}
function trollPost(S, ctx) {
  const t = fillAny(TROLL, vars(S, ctx));
  if (!t) return;
  const n = pick(BOT_NAMES) + Math.floor(Math.random() * 90000 + 10000);
  addPost(S, { k: 'troll', a: n, h: '@' + slug(n), p: platFor(S, 'troll'), t, tone: 'troll', l: likesFor(S, ctx, 'troll'), d: ctx.day });
}
function rumorPost(S, ctx) {
  const c = citizen(ctx);
  const t = fillAny(RUMOR, vars(S, ctx));
  if (!t) return;
  const p = addPost(S, { k: 'citizen', a: c.a, h: c.h, p: platFor(S, 'rumor'), t, tone: 'rumor', l: likesFor(S, ctx, 'rumor'), d: ctx.day });
  if (S.tools.fakta && Math.random() < 0.2 + S.tools.fakta * 0.22) p.fc = pick(FACTCHECK);
}
function govAutoPost(S, ctx) {
  const tone = TONES[S.tools.konto]?.id;
  const t = fillAny(GOV_TONE_POSTS[tone], vars(S, ctx));
  if (t) addPost(S, { k: 'gov', a: 'REGERINGEN', h: govHandle(ctx), p: platFor(S, 'gov'), t, tone: 'gov', v: true, l: likesFor(S, ctx, 'gov'), d: ctx.day });
}
const govHandle = (ctx) => '@regeringen_' + slug(ctx.rike).slice(0, 10);
function inflPost(S, ctx, i) {
  if (!i) return;
  const day = ctx.day || 0;
  const v = vars(S, ctx);
  let t, tone = 'neu';
  if (i.deal > day && Math.random() < 0.6) { t = fillAny(INFL_PRO, v); tone = 'pos'; }
  else if (i.st <= -40 && Math.random() < 0.45) { t = fillAny(INFL_ANTI, v); tone = 'neg'; }
  else if (i.st >= 40 && Math.random() < 0.3) { t = fillAny(INFL_PRO.filter((x) => !x.includes('#reklam')), v); tone = 'pos'; }
  else t = fillAny(INFL_POSTS[i.niche] || INFL_POSTS.HUMOR, v);
  if (t) addPost(S, { k: 'infl', a: i.n, h: i.h, p: i.plat, t, tone, l: likesFor(S, ctx, 'infl', i), v: true, d: day, ad: i.deal > day && tone === 'pos' });
}
function moodPost(S, ctx) {
  const c = citizen(ctx);
  const v = vars(S, ctx);
  let t = null, tone = 'neu';
  if (S.shutdown > (ctx.day || 0)) { t = 'Skriver det här via en VPN från en kompis dator. Internet är avstängt i hela landet.'; tone = 'neg'; }
  else if (S.m.pol > 65) { t = pick(['Gruppchatten "Släkten" har splittrats i två. Igen.', 'Det går inte att prata politik med någon längre. Alla bara skriker.', 'Kommentarsfälten är ett krigsområde i dag.']); tone = 'neg'; }
  else if (ctx.atWar) { t = fill(pick(['Tänker på alla soldater i kväll. 🕯️', 'Har ni också svårt att sova? Nyheterna hela tiden…']), v); tone = 'neu'; }
  else if (S.m.sent > 35) { t = fill(pick(['Ärligt, det går rätt bra för {rike} just nu.', 'Första gången på länge jag är optimistisk om framtiden.']), v); tone = 'pos'; }
  else if (S.m.sent < -35) { t = fill(pick(['Är det bara jag som är trött på allt?', 'Vad håller regeringen på med?', 'Jag orkar inte med nyheterna längre.']), v); tone = 'neg'; }
  if (!t) return;
  const p = addPost(S, { k: 'citizen', a: c.a, h: c.h, p: platFor(S), t, tone, l: likesFor(S, ctx, 'citizen'), d: ctx.day });
  censorMaybe(S, p);
}
// censuren tar bort kritiska inlägg (det syns i flödet)
function censorMaybe(S, p) {
  if (p.tone !== 'neg' || !S.tools.censur) return p;
  if (Math.random() < S.tools.censur * 0.28) { p.rm = true; p.t = pick(REMOVED); p.l = 0; p.r = 0; }
  return p;
}

// ---------- reaktionerna på nyheterna (kopplas in i newsFor) ----------
const SENT_SHOCK = { law_good: 1.5, law_bad: -2.5, law_hard: -3, law_utopia: 2, war: -2, war_won: 4, war_lost: -6, peace: 4, econ_up: 2, econ_down: -3,
  crime_up: -2, crime_down: 1.5, protest: -2, election_won: 3, election_lost: -2, disaster: -1, approval_up: 1, approval_down: -1, media: -2,
  minister_bad: -3, minister: 0.5, research: 1.5, identity: 0.8, net: -1.5 };
export function socialReact(S, topic, nv = {}, ctx) {
  if (!S || !topic) return;
  const g = TOPIC_GROUP[topic] || (String(topic).startsWith('social_') ? 'net' : 'generic');
  const P = POSTS[g] || POSTS.generic;
  const hot = HOT_GROUPS.has(g);
  const v = vars(S, ctx, nv);
  if (nv.land) v.land = nv.land;
  if (nv.lag) v.lag = nv.lag;
  if (nv.val) v.val = nv.val;
  const posW = cl((S.m.sent + 100) / 200, 0.1, 0.9);
  const voices = [
    ['pos', 1.2 * posW], ['neg', 1.2 * (1 - posW)], ['meme', 0.55 + S.m.viral / 200], ['opp', (ctx.demo ?? 5) >= 3 ? 0.45 : 0.15],
    ['foreign', hot || g === 'world' ? 0.55 : 0.12], ['min', (ctx.cabinet || []).length ? 0.45 : 0], ['gov', S.tools.konto ? 0.45 : 0],
    ['infl', S.infl.length ? 0.35 : 0], ['troll', (S.tools.troll || 0) * 0.35],
  ];
  const n = hot ? 3 + (Math.random() < 0.5 ? 1 : 0) : 1 + (Math.random() < 0.55 ? 1 : 0);
  const used = new Set();
  for (let i = 0; i < n; i++) {
    const avail = voices.filter(([k, w]) => w > 0 && !used.has(k));
    if (!avail.length) break;
    let r = Math.random() * avail.reduce((a, [, w]) => a + w, 0);
    let voice = avail[0][0];
    for (const [k, w] of avail) { r -= w; if (r <= 0) { voice = k; break; } }
    used.add(voice);
    reactPost(S, ctx, voice, P, v, g);
  }
  // spridningen, stämningen och trendlistan
  S.m.viral = cl(S.m.viral + (hot ? 9 : 3) * (0.5 + S.m.users / 120), 0, 100);
  if (SENT_SHOCK[g]) S.shock.sent = cl(S.shock.sent + SENT_SHOCK[g], -60, 60);
  const tags = TAGS[g];
  if (tags && Math.random() < (hot ? 0.95 : 0.55)) {
    const tg = fillAny(tags, { ...v, lag: v.lag, stad: v.stad });
    if (tg) addTrend(S, tg, hot ? 30 + Math.random() * 30 : 12 + Math.random() * 14);
  }
  if (S.m.desinfo > 45 && Math.random() < (S.m.desinfo - 40) / 150) rumorPost(S, ctx);
}
function reactPost(S, ctx, voice, P, v, g) {
  const day = ctx.day || 0;
  if (voice === 'troll') return trollPost(S, ctx);
  if (voice === 'infl') {
    const i = pick(S.infl.filter((x) => !x.banned)) || null;
    if (!i) return;
    const t = fillAny(i.deal > day || i.st >= 30 ? INFL_PRO : i.st <= -30 ? INFL_ANTI : (P.meme || []), v);
    if (t) addPost(S, { k: 'infl', a: i.n, h: i.h, p: i.plat, t, tone: i.deal > day || i.st >= 30 ? 'pos' : i.st <= -30 ? 'neg' : 'neu', v: true, l: likesFor(S, ctx, 'infl', i), d: day, ad: i.deal > day });
    return;
  }
  const list = P[voice]?.length ? P[voice] : POSTS.generic[voice];
  if (voice === 'min') {
    const mi = pick(ctx.cabinet || []);
    if (!mi) return;
    let t = fillAny(list, { ...v, minister: mi.n, post: mi.sv });
    if (!t) return;
    const young = mi.age < 30;
    if (young) t += pick(GENZ_TAIL);
    addPost(S, { k: 'min', a: mi.n, h: minHandle(mi), p: young ? 'flikk' : platFor(S, 'min'), t, tone: 'pos', y: young, v: true, l: likesFor(S, ctx, 'min', mi), d: day, sub: mi.sv?.toUpperCase() });
    if (young) S.m.viral = cl(S.m.viral + 4, 0, 100);
    return;
  }
  const t = fillAny(list, v);
  if (!t) return;
  if (voice === 'opp') {
    const exile = (ctx.demo ?? 5) < 3;
    addPost(S, { k: 'opp', a: S.opp.n + (exile ? ' (I EXIL)' : ''), h: S.opp.h, p: platFor(S, 'opp'), t, tone: 'neg', v: true, l: likesFor(S, ctx, 'opp'), d: day, sub: 'OPPOSITIONSLEDARE' });
  } else if (voice === 'foreign') {
    const land = v.land || 'grannlandet';
    addPost(S, { k: 'foreign', a: 'LEDAREN I ' + String(land).toUpperCase(), h: '@' + slug(land) + '_gov', p: 'kvitter', t, tone: g === 'disaster' || g === 'peace' ? 'pos' : 'neu', v: true, l: likesFor(S, ctx, 'foreign'), d: day });
  } else if (voice === 'gov') {
    addPost(S, { k: 'gov', a: 'REGERINGEN', h: govHandle(ctx), p: platFor(S, 'gov'), t, tone: 'gov', v: true, l: likesFor(S, ctx, 'gov'), d: day });
  } else {
    const c = citizen(ctx);
    const p = addPost(S, { k: voice === 'meme' ? 'meme' : 'citizen', a: c.a, h: c.h, p: platFor(S, voice === 'meme' ? 'meme' : null), t,
      tone: voice === 'pos' ? 'pos' : voice === 'neg' ? 'neg' : 'neu', l: likesFor(S, ctx, voice === 'meme' ? 'meme' : 'citizen'), d: day });
    censorMaybe(S, p);
  }
}

// ---------- spelarens verktyg ----------
// Varje funktion returnerar { ok, err?, pp, money, griev: [[slag, n]], rel, news: {topic, vars}, msg, cls } — main.js
// betalar (mediaPay), lägger på missnöjet och relationerna och visar notisen. Ingenting ändras om ok är false.
export function toolLock(id, lvl, demo) {
  const T = TOOLS[id];
  if (!T || lvl <= 0) return null;
  const max = T.maxDemo?.[lvl], min = T.minDemo?.[lvl];
  if (max != null && demo > max) return `KRÄVER DEMOKRATIINDEX UNDER ${String(max).replace('.', ',')}`;
  if (min != null && demo < min) return `KRÄVER DEMOKRATIINDEX ÖVER ${String(min).replace('.', ',')}`;
  return null;
}
export function toneLock(i, demo) {
  const T = TONES[i];
  return T?.maxDemo != null && demo > T.maxDemo ? `KRÄVER DEMOKRATIINDEX UNDER ${T.maxDemo}` : null;
}
// ⚖️ för ett steg: styrda ideologier betalar mindre för makten och mer för det fria samtalet
export function toolStepPP(id, auth = 40) {
  const T = TOOLS[id];
  const f = T.auth ? 0.5 + (100 - auth) / 100 : T.good ? 0.6 + auth / 100 : 1;
  return Math.max(1, Math.round(T.pp * f));
}
export function setTool(S, id, lvl, ctx) {
  const T = TOOLS[id];
  if (!S || !T) return { ok: false, err: 'FINNS INTE' };
  lvl = cl(Math.round(lvl), 0, T.levels.length - 1);
  const was = S.tools[id] || 0;
  if (lvl === was) return { ok: false, err: null };
  const demo = ctx.demo ?? 5, auth = ctx.auth ?? 40;
  if (lvl > was) { const lock = toolLock(id, lvl, demo); if (lock) return { ok: false, err: lock }; }
  const up = lvl > was, steps = Math.abs(lvl - was);
  const res = { ok: true, pp: toolStepPP(id, auth) * steps, money: 0, griev: [], rel: 0, cls: 'amber' };
  if (id === 'riksapp' && up) res.money = Math.round((T.startDays || 40) * (ctx.moneyPerDay || 10));
  const freeLand = cl(demo / 10, 0.1, 1);
  if (T.auth) {
    // fria länder och fria ideologier reagerar mest
    const f = (0.6 + (100 - auth) / 110) * (0.4 + freeLand);
    if (up) {
      res.griev.push(['frihet', Math.round(3 * steps * f + 1)]);
      if (id !== 'riksapp') res.rel = -Math.round(steps * (id === 'censur' ? 3 : 2) * (0.5 + freeLand));
      S.shock.sent -= 3 * steps;
      S.shock.vpn += (id === 'overv' ? 3 : id === 'censur' ? 4 : 1) * steps;
    } else { res.griev.push(['frihet', -2 * steps]); S.shock.sent += 2 * steps; }
  }
  if ((id === 'alder' || id === 'skarmtid') && up) { res.griev.push(['frihet', steps]); S.m.viral = cl(S.m.viral + 10, 0, 100); }
  if (id === 'skatt' && up) res.griev.push(['ekonomi', steps]);
  if (T.good && up && auth > 60) res.ideoCost = steps;   // styrda ideologier tycker illa om fritt samtal
  S.tools[id] = lvl;
  const N = T.levels[lvl];
  res.msg = `${T.icon} ${T.name}: ${N}`;
  res.news = { censur: 'social_censor', troll: up ? 'social_troll' : null, overv: 'social_surveil', fakta: 'social_fakta', presstod: 'social_fakta',
    alder: 'social_kids', skarmtid: 'social_kids', skatt: 'social_tax', riksapp: up ? 'social_app' : null }[id] || null;
  if (res.news) res.news = { topic: res.news, vars: { val: N.toLowerCase(), plattform: platformName(S, 'riksappen', ctx.ideo) } };
  if (id === 'riksapp' && up) { S.plat.riksappen.share0 ||= 0; addPost(S, { k: 'gov', a: 'REGERINGEN', h: govHandle(ctx), p: 'kvitter', t: `Ladda ner ${platformName(S, 'riksappen', ctx.ideo)} i dag! Allt du behöver i en app 📲`, tone: 'gov', v: true, d: ctx.day, l: likesFor(S, ctx, 'gov') }); }
  if (id === 'troll' && up) S.shock.follow += 3 * steps;
  return res;
}
export function setTone(S, i, ctx) {
  if (!S || !TONES[i] || S.tools.konto === i) return { ok: false };
  const lock = toneLock(i, ctx.demo ?? 5);
  if (lock) return { ok: false, err: lock };
  S.tools.konto = i;
  return { ok: true, pp: 4, money: 0, griev: [], rel: 0, msg: `${TONES[i].icon} REGERINGENS KONTO: ${TONES[i].name}`, cls: 'amber' };
}
export function blockPlatform(S, id, on, ctx) {
  const P = PLATFORMS[id];
  if (!S || !P || P.state) return { ok: false };
  if (on) {
    if (S.blocked.includes(id)) return { ok: false };
    if ((ctx.demo ?? 5) > BLOCK_MAX_DEMO) return { ok: false, err: `KRÄVER DEMOKRATIINDEX UNDER ${String(BLOCK_MAX_DEMO).replace('.', ',')}` };
    S.blocked.push(id);
    const big = (S.plat[id]?.share || 0) / 20;
    S.shock.sent -= 4 + big * 2; S.shock.vpn += 5; S.m.viral = cl(S.m.viral + 25, 0, 100);
    addTrend(S, '#' + PLATFORMS[id].name.charAt(0) + PLATFORMS[id].name.slice(1).toLowerCase() + 'Blockad', 45);
    const auth = ctx.auth ?? 40;
    return { ok: true, pp: Math.round(BLOCK_PP * (0.5 + (100 - auth) / 100)), money: 0, griev: [['frihet', Math.round(4 + big * 2)]],
      rel: P.foreign ? -3 : -1, msg: `\u{26D4} ${P.name} ÄR BLOCKERAD — MILJONER LETAR EFTER EN VPN`, cls: 'red',
      news: { topic: 'social_block', vars: { plattform: P.name } } };
  }
  if (!S.blocked.includes(id)) return { ok: false };
  S.blocked = S.blocked.filter((x) => x !== id);
  S.shock.sent += 4; S.m.viral = cl(S.m.viral + 15, 0, 100);
  return { ok: true, pp: UNBLOCK_PP, money: 0, griev: [['frihet', -3]], rel: P.foreign ? 1 : 0, msg: `\u{1F513} ${P.name} GÅR ATT ANVÄNDA IGEN`, cls: 'amber',
    news: { topic: 'social_unblock', vars: { plattform: P.name } } };
}
export function shutdownInternet(S, ctx) {
  if (!S || S.shutdown > (ctx.day || 0)) return { ok: false };
  if ((ctx.demo ?? 5) > SHUTDOWN_MAX_DEMO) return { ok: false, err: `KRÄVER DEMOKRATIINDEX UNDER ${SHUTDOWN_MAX_DEMO}` };
  S.shutdown = (ctx.day || 0) + SHUTDOWN_DAYS;
  S.shock.vpn += 10; S.shock.pol += 3;
  return { ok: true, pp: SHUTDOWN_PP, money: 0, griev: [['frihet', 12], ['ekonomi', 6]], rel: -8,
    msg: `\u{1F50C} INTERNET ÄR AVSTÄNGT I ${SHUTDOWN_DAYS} DAGAR — BANKER, BUTIKER OCH SKOLOR STÅR STILL`, cls: 'red',
    news: { topic: 'social_shutdown', vars: {} } };
}
export function startCampaign(S, id, ctx) {
  const C = CAMPAIGNS[id];
  if (!S || !C) return { ok: false };
  if (S.camp && S.camp.until > (ctx.day || 0)) return { ok: false, err: 'EN KAMPANJ PÅGÅR REDAN' };
  if (C.minDemo != null && (ctx.demo ?? 5) < C.minDemo) return { ok: false, err: `KRÄVER DEMOKRATIINDEX ÖVER ${C.minDemo}` };
  S.camp = { id, until: (ctx.day || 0) + CAMPAIGN_DAYS, start: ctx.day || 0 };
  const name = fill(C.name, vars(S, ctx)) || C.name;
  S.m.viral = cl(S.m.viral + 12, 0, 100);
  addTrend(S, '#' + name.split(/\s+/).map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join('').replace(/[^\p{L}\p{N}]/gu, ''), 40);
  addPost(S, { k: 'gov', a: 'REGERINGEN', h: govHandle(ctx), p: platFor(S, 'gov'), t: `${C.icon} Kampanjen «${name}» startar i dag! Dela gärna 🙏`, tone: 'gov', v: true, d: ctx.day, l: likesFor(S, ctx, 'gov') * 2 });
  return { ok: true, pp: CAMPAIGN_PP, money: Math.round(CAMPAIGN_INCOME_DAYS * (ctx.moneyPerDay || 10)), griev: [], rel: 0,
    msg: `${C.icon} KAMPANJEN «${name}» SPRIDS I ${CAMPAIGN_DAYS} DAGAR`, cls: 'amber', news: { topic: 'social_campaign', vars: { val: name } } };
}
export const campaignCost = (ctx) => Math.round(CAMPAIGN_INCOME_DAYS * (ctx.moneyPerDay || 10));
export function postCooldown(S, ctx) { return Math.max(0, (S.lastPost ?? -99) + POST_COOLDOWN - (ctx.day || 0)); }
// POSTA OM DIN POLITIK — tonen avgör hur det går
export function govPost(S, ctx) {
  if (!S || !S.tools.konto) return { ok: false, err: 'REGERINGEN HAR INGET KONTO — VÄLJ EN TON FÖRST' };
  if (postCooldown(S, ctx)) return { ok: false, err: `VÄNTA ${postCooldown(S, ctx)} DAGAR TILL — FÖLJARNA BEHÖVER ANDAS` };
  const T = TONES[S.tools.konto];
  const v = vars(S, ctx, { lag: ctx.lastLaw?.lag || 'vår politik' });
  const t = fillAny(GOV_POLICY_POSTS[T.id], v) || fillAny(GOV_TONE_POSTS[T.id], v);
  S.lastPost = ctx.day || 0;
  const ap = ctx.approval || 0;
  const cringe = T.id === 'memes' ? Math.random() < 0.18 : T.id === 'angrip' ? Math.random() < 0.1 : Math.random() < 0.04;
  const viral = !cringe && Math.random() < 0.08 + T.viral * 0.07 + S.m.viral / 400;
  let l = likesFor(S, ctx, 'gov') * (viral ? 8 : 1);
  S.postBoost += (viral ? 4 : 1.2) * T.follow;
  S.shock.sent += cringe ? -5 : (ap >= 0 ? 1 : -0.5) * T.sent * (viral ? 2.5 : 1);
  S.shock.pol += T.pol * (viral ? 1.5 : 0.6);
  S.shock.desinfo += T.desinfo * 0.5;
  S.m.viral = cl(S.m.viral + (viral ? 35 : cringe ? 25 : 6 * T.viral), 0, 100);
  const p = addPost(S, { k: 'gov', a: 'REGERINGEN', h: govHandle(ctx), p: platFor(S, 'gov'), t: t || 'Vår politik, för hela landet.', tone: 'gov', v: true, d: ctx.day, l });
  if (viral) p.hot = true;
  // svaren under
  const c = citizen(ctx);
  const replyT = cringe ? pick(['Vem skrev det här? 😬', 'Radera. Radera nu.', 'Det här är det pinsammaste jag sett i år 💀'])
    : viral ? pick(['HAHA okej regeringen, den var bra 😂', 'Delar till alla jag känner', 'Okej jag följer er nu'])
      : ap >= 0 ? pick(['Bra!', 'Äntligen någon som förklarar', 'Tack för infon 👍']) : pick(['Och vem betalar?', 'Snälla sluta posta och gör något i stället.', 'Ratio.']);
  addPost(S, { k: 'citizen', a: c.a, h: c.h, p: p.p, t: replyT, tone: cringe || ap < 0 ? 'neg' : 'pos', d: ctx.day, l: Math.round(l * (cringe ? 1.5 : 0.2)), re: p.id });
  if (cringe) addTrend(S, pick(['#RegeringenPinsam', '#RaderaDet', '#Cringe']), 45);
  else if (viral) addTrend(S, '#' + slug(ctx.rike).charAt(0).toUpperCase() + slug(ctx.rike).slice(1) + 'Regeringen', 40);
  return { ok: true, pp: POST_PP, money: 0, griev: [], rel: 0, cringe, viral,
    msg: cringe ? '\u{1F62C} INLÄGGET BLEV PINSAMT — HELA NÄTET SKRATTAR ÅT REGERINGEN' : viral ? '\u{1F525} REGERINGENS INLÄGG GÅR VIRALT!' : '\u{1F4E3} REGERINGEN HAR POSTAT',
    cls: cringe ? 'red' : 'amber', news: cringe ? { topic: 'social_cringe', vars: {} } : viral ? { topic: 'social_viral', vars: {} } : null };
}
// SVARA PÅ KRITIKEN — sakligt eller angripande, på det senaste kritiska inlägget
export function govReply(S, ctx, style) {
  if (!S || !S.tools.konto) return { ok: false, err: 'REGERINGEN HAR INGET KONTO' };
  const target = S.feed.find((p) => (p.tone === 'neg' || p.k === 'opp') && !p.rm && !p.replied);
  if (!target) return { ok: false, err: 'INGEN KRITIK ATT SVARA PÅ JUST NU' };
  target.replied = true;
  const t = fillAny(REPLY[style] || REPLY.saklig, vars(S, ctx)) || 'Vi hör dig.';
  addPost(S, { k: 'gov', a: 'REGERINGEN', h: govHandle(ctx), p: target.p, t: `${target.h} ${t}`, tone: 'gov', v: true, d: ctx.day, l: likesFor(S, ctx, 'gov'), re: target.id });
  if (style === 'angrip') { S.shock.pol += 2.5; S.postBoost += 1.5; S.shock.sent -= 1; S.m.viral = cl(S.m.viral + 12, 0, 100); }
  else { S.shock.sent += 2; S.shock.pol -= 1; S.shock.desinfo -= 0.5; S.postBoost += 0.5; }
  return { ok: true, pp: REPLY_PP, money: 0, griev: [], rel: 0, msg: style === 'angrip' ? '\u{1F94A} REGERINGEN GER IGEN — ANHÄNGARNA JUBLAR, KRITIKERNA RASAR' : '\u{1F4AC} REGERINGEN SVARAR SAKLIGT PÅ KRITIKEN', cls: 'amber' };
}
export function dealCost(S, i, ctx) {
  const reach = (i.f || 0) / Math.max(1, ctx.pop || 1e6) * 100;
  return Math.round((ctx.moneyPerDay || 10) * (1.5 + reach * 0.8));
}
export function dealInfluencer(S, id, ctx) {
  const i = S?.infl.find((x) => x.id === id);
  if (!i || i.banned || i.deal > (ctx.day || 0)) return { ok: false };
  // en kritiker säger ofta nej i ett fritt land
  if (i.st <= -50 && (ctx.demo ?? 5) >= 5 && Math.random() < 0.6) {
    addPost(S, { k: 'infl', a: i.n, h: i.h, p: i.plat, t: 'Regeringen ville betala mig för att säga snälla saker om dem. Svaret är nej. 🙅', tone: 'neg', v: true, d: ctx.day, l: likesFor(S, ctx, 'infl', i) * 2 });
    S.shock.sent -= 3; S.m.viral = cl(S.m.viral + 20, 0, 100);
    return { ok: true, pp: 0, money: 0, griev: [], rel: 0, msg: `\u{1F645} ${i.n} SÄGER NEJ — OCH BERÄTTAR DET FÖR ALLA FÖLJARE`, cls: 'red' };
  }
  i.deal = (ctx.day || 0) + DEAL_DAYS;
  addPost(S, { k: 'infl', a: i.n, h: i.h, p: i.plat, t: fillAny(INFL_PRO, vars(S, ctx)) || 'Kolla regeringens nya satsning!', tone: 'pos', v: true, d: ctx.day, l: likesFor(S, ctx, 'infl', i), ad: true });
  return { ok: true, pp: 0, money: dealCost(S, i, ctx), griev: [], rel: 0, msg: `\u{1F91D} ${i.n} SAMARBETAR MED REGERINGEN I ${DEAL_DAYS} DAGAR`, cls: 'amber',
    news: { topic: 'social_deal', vars: { influencer: i.n } } };
}
export function banInfluencer(S, id, on, ctx) {
  const i = S?.infl.find((x) => x.id === id);
  if (!i) return { ok: false };
  if (on) {
    if (i.banned) return { ok: false };
    if ((ctx.demo ?? 5) > BAN_INFL_MAX_DEMO) return { ok: false, err: `KRÄVER DEMOKRATIINDEX UNDER ${BAN_INFL_MAX_DEMO}` };
    i.banned = true; i.deal = 0; i.party = false;
    const big = (i.f || 0) / Math.max(1, ctx.pop || 1e6) * 100;
    S.shock.sent -= 2 + big; S.shock.vpn += 1 + big * 0.5; S.m.viral = cl(S.m.viral + 20, 0, 100);
    addTrend(S, '#Fria' + i.n.split(/[\s-]/)[0].charAt(0) + i.n.split(/[\s-]/)[0].slice(1).toLowerCase(), 35);
    return { ok: true, pp: Math.round(10 * (0.5 + (100 - (ctx.auth ?? 40)) / 100)), money: 0, griev: [['frihet', Math.round(3 + big)]], rel: -1,
      msg: `\u{1F507} ${i.n} ÄR AVSTÄNGD — FÖLJARNA RASAR`, cls: 'red', news: { topic: 'social_ban', vars: { influencer: i.n } } };
  }
  if (!i.banned) return { ok: false };
  i.banned = false;
  S.shock.sent += 2;
  return { ok: true, pp: 4, money: 0, griev: [['frihet', -2]], rel: 0, msg: `\u{1F50A} ${i.n} FÅR POSTA IGEN`, cls: 'amber' };
}

// ---------- händelserna ----------
// c.soc — se events.js. Alla tal är avrundade så villkoren blir enkla att skriva.
export function socialEventCtx(S, sum) {
  if (!S || !sum) return null;
  const t = S.tools;
  return {
    users: Math.round(sum.users), screen: +sum.screen.toFixed(1), pol: Math.round(sum.pol), desinfo: Math.round(sum.desinfo),
    sent: Math.round(sum.sent), shown: Math.round(sum.shown), follow: Math.round(sum.follow), vpn: Math.round(sum.vpn), viral: Math.round(sum.viral),
    bots: Math.round(sum.bots * 100), netfree: Math.round(sum.netfree),
    polD: Math.round(sum.pol - S.m0.pol), desinfoD: Math.round(sum.desinfo - S.m0.desinfo), sentD: Math.round(sum.sent - S.m0.sent),
    plats: sum.plats, blocked: sum.blocked, gone: sum.gone, foreign: sum.foreign, deals: sum.deals, critics: sum.critics, friends: sum.friends,
    banned: sum.banned, party: sum.party, camp: sum.camp ? 1 : 0, shutdown: sum.shutdown ? 1 : 0, infl: S.infl.filter((i) => !i.banned).length,
    konto: t.konto || 0, fakta: t.fakta || 0, presstod: t.presstod || 0, algoritm: t.algoritm || 0, moder: t.moder || 0, alder: t.alder || 0,
    skarmtid: t.skarmtid || 0, skatt: t.skatt || 0, censur: t.censur || 0, troll: t.troll || 0, overv: t.overv || 0, riksapp: t.riksapp || 0,
  };
}
export const SOC_CTX_KEYS = ['users', 'screen', 'pol', 'desinfo', 'sent', 'shown', 'follow', 'vpn', 'viral', 'bots', 'netfree', 'polD', 'desinfoD', 'sentD',
  'plats', 'blocked', 'gone', 'foreign', 'deals', 'critics', 'friends', 'banned', 'party', 'camp', 'shutdown', 'infl', ...TOOL_IDS, 'konto'];
// {plattform} {influencer} {hashtag} — händelsens fält plat ('any' | 'foreign' | 'blocked' | 'chat' | 'video') och infl
// ('any' | 'critic' | 'friend' | 'deal' | 'banned') väljer vem det gäller
export function socialEventVars(S, ev, ctx) {
  if (!S) return { plattform: 'FLIKK', influencer: 'MEMEKUNGEN', hashtag: '#Snackisen', han: 'han', hans: 'hans', honom: 'honom' };
  const day = ctx.day || 0;
  const act = activePlats(S);
  const byShare = (l) => [...l].sort((a, b) => S.plat[b].share - S.plat[a].share);
  let plist = act;
  if (ev?.plat === 'foreign') plist = act.filter((id) => PLATFORMS[id].foreign);
  else if (ev?.plat === 'blocked') plist = S.blocked.filter((id) => !S.gone.includes(id));
  else if (ev?.plat === 'chat') plist = act.filter((id) => PLATFORMS[id].enc);
  else if (ev?.plat === 'video') plist = act.filter((id) => id === 'flikk' || id === 'strommen');
  const pl = ev?.plat === 'blocked' ? plist[0] : (Math.random() < 0.6 ? byShare(plist)[0] : pick(plist.length ? plist : act));
  const live = S.infl.filter((i) => !i.banned);
  let ilist = live;
  if (ev?.infl === 'critic') ilist = live.filter((i) => i.deal <= day && i.st <= -25);
  else if (ev?.infl === 'friend') ilist = live.filter((i) => i.deal > day || i.st >= 25);
  else if (ev?.infl === 'deal') ilist = live.filter((i) => i.deal > day);
  else if (ev?.infl === 'banned') ilist = S.infl.filter((i) => i.banned);
  const inf = [...(ilist.length ? ilist : live)].sort((a, b) => b.f - a.f)[Math.random() < 0.6 ? 0 : Math.floor(Math.random() * Math.min(3, ilist.length || 1))] || S.infl[0];
  const tag = S.trends[0]?.tag || pick(EVERGREEN_TAGS);
  return { plattform: pl ? platformName(S, pl, ctx.ideo) : 'FLIKK', platId: pl || null, influencer: inf?.n || 'MEMEKUNGEN', inflId: inf?.id || null, hashtag: tag,
    ...(INFL_HON.has(inf?.n) ? { han: 'hon', hans: 'hennes', honom: 'henne' } : { han: 'han', hans: 'hans', honom: 'honom' }) };
}
// valens nycklar: soc { pol, desinfo, sent, follow, viral, vpn } · plattform 'block' | 'unblock' | 'leave' | 'back'
// influencer 'deal' | 'ban' | 'unban' | 'friend' | 'foe' | 'party' | 'unparty' · verktyg ['id', ±1] (ett steg, gratis, inom demokratiindexets ram)
export function applySocialChoice(S, ch, ctx) {
  const out = [];
  if (!S || !ch) return out;
  if (ch.soc) {
    const s = ch.soc;
    for (const k of ['pol', 'desinfo', 'sent', 'follow', 'vpn']) if (s[k]) S.shock[k] = cl((S.shock[k] || 0) + s[k], -60, 60);
    if (s.viral) S.m.viral = cl(S.m.viral + s.viral, 0, 100);
    if (ch.vars?.hashtag && Math.random() < 0.6) addTrend(S, ch.vars.hashtag, 20);
  }
  const pid = ch.vars?.platId;
  if (ch.plattform && pid && PLATFORMS[pid]) {
    if (ch.plattform === 'block' && !S.blocked.includes(pid) && !PLATFORMS[pid].state) { S.blocked.push(pid); out.push(`\u{26D4} ${PLATFORMS[pid].name} BLOCKERAS`); }
    else if (ch.plattform === 'unblock') { S.blocked = S.blocked.filter((x) => x !== pid); out.push(`\u{1F513} ${PLATFORMS[pid].name} ÖPPNAS IGEN`); }
    else if (ch.plattform === 'leave' && !S.gone.includes(pid) && !PLATFORMS[pid].state) { S.gone.push(pid); out.push(`\u{1F44B} ${PLATFORMS[pid].name} LÄMNAR LANDET`); }
    else if (ch.plattform === 'back') { S.gone = S.gone.filter((x) => x !== pid); out.push(`\u{1F44B} ${PLATFORMS[pid].name} ÄR TILLBAKA`); }
  }
  const iid = ch.vars?.inflId;
  const i = iid && S.infl.find((x) => x.id === iid);
  if (ch.influencer && i) {
    const day = ctx.day || 0;
    if (ch.influencer === 'deal') i.deal = day + DEAL_DAYS;
    else if (ch.influencer === 'ban') { i.banned = true; i.deal = 0; i.party = false; }
    else if (ch.influencer === 'unban') i.banned = false;
    else if (ch.influencer === 'friend') i.st = cl(i.st + 45, -100, 100);
    else if (ch.influencer === 'foe') { i.st = cl(i.st - 45, -100, 100); i.deal = Math.min(i.deal, day); }
    else if (ch.influencer === 'party') i.party = true;
    else if (ch.influencer === 'unparty') i.party = false;
  }
  if (Array.isArray(ch.verktyg)) {
    const [id, step] = ch.verktyg;
    const T = TOOLS[id];
    if (T) {
      const now = S.tools[id] || 0, to = cl(now + step, 0, T.levels.length - 1);
      if (to !== now && (to < now || !toolLock(id, to, ctx.demo ?? 5))) { S.tools[id] = to; out.push(`${T.icon} ${T.name}: ${T.levels[to]}`); }
    }
  }
  return out;
}
const SOC_NAMES = { pol: 'POLARISERING', desinfo: 'DESINFORMATION', sent: 'STÄMNINGEN PÅ NÄTET', follow: 'REGERINGENS FÖLJARE', viral: 'VIRALITET', vpn: 'VPN-ANVÄNDNING' };
const SOC_GOOD = { pol: -1, desinfo: -1, sent: 1, follow: 1, viral: 0, vpn: 0 };
// raderna i händelserutan: [klass, text]
export function socialEffectBits(ch) {
  const bits = [];
  for (const [k, v] of Object.entries(ch?.soc || {})) {
    if (!v || !SOC_NAMES[k]) continue;
    const g = SOC_GOOD[k] * v;
    bits.push([g > 0 ? 'ep' : g < 0 ? 'en' : 'ec', `\u{1F4F1} ${SOC_NAMES[k]} ${v > 0 ? '+' : ''}${v}`]);
  }
  const P = { block: '\u{26D4} PLATTFORMEN BLOCKERAS', unblock: '\u{1F513} PLATTFORMEN ÖPPNAS', leave: '\u{1F44B} PLATTFORMEN LÄMNAR LANDET', back: '\u{1F44B} PLATTFORMEN KOMMER TILLBAKA' };
  if (ch?.plattform && P[ch.plattform]) bits.push([ch.plattform === 'block' || ch.plattform === 'leave' ? 'en' : 'ep', P[ch.plattform] + (ch.vars?.plattform ? ` (${ch.vars.plattform})` : '')]);
  const I = { deal: '\u{1F91D} SAMARBETE', ban: '\u{1F507} STÄNGS AV', unban: '\u{1F50A} FÅR POSTA IGEN', friend: '\u{1F60A} BLIR VÄNLIGARE', foe: '\u{1F620} BLIR FIENTLIG', party: '\u{1F6A9} STARTAR ETT PARTI', unparty: '\u{1F6A9} LÄGGER NER PARTIET' };
  if (ch?.influencer && I[ch.influencer]) bits.push(['ec', `${ch.vars?.influencer || 'INFLUENCERN'}: ${I[ch.influencer]}`]);
  if (Array.isArray(ch?.verktyg) && TOOLS[ch.verktyg[0]]) bits.push(['ec', `${TOOLS[ch.verktyg[0]].icon} ${TOOLS[ch.verktyg[0]].name} ${ch.verktyg[1] > 0 ? 'SKÄRPS' : 'MILDRAS'} ETT STEG`]);
  return bits;
}
export { PLATFORMS, PLATFORM_IDS, TONES, CAMPAIGNS, TOOLS, TOOL_IDS };
