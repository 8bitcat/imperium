// IMPERIUM V5 — MINISTRAR. Varje post har en egen innehavare med egen ideologi.
// Krockar den med din leder det till oro; med hög partilojalitet, auktoritärt
// styre eller hårda pressregler blir ministrarna linjetrogna.
//
// V5.28 KABINETTET (Carl 12-08): «Du ska nu också kunna välja minister … mellan många olika, från alla
// ideologier och område, kan skapa debatt eller unrest! De ska också kunna levla hur mycket som helst, men
// en stor twist. Ministrar kan bli korrupta, eller bli uppköpta … deras ålder och utbildning kan också
// påverka deras jobb och stats … ditt demokratiska index kan påverka vilka val du har».
//  - 18 poster (POSTS), varje post föredrar några yrkesbakgrunder (FIELDS).
//  - Kandidaterna (makeCandidates): ideologi ur hela spannet (fria system) eller partilinjen (ofria),
//    yrke, utbildning (EDU), ålder, egenskaper (TRAITS), kompetens, heder och karisma. Äldre och
//    partibroilrar börjar på högre nivå och kostar mer.
//  - Nivåerna har inget tak (levelOf/levelMult): 45 dagar per nivå upp till 10, sedan lite längre per
//    nivå, och effekten växer +0,5 × per nivå efter tio.
//  - Twisten (ministerMonth): makt korrumperar. Låg heder, hög nivå, lågt demokratiindex och kallt krig
//    gör att ministrar blir korrupta eller köps upp av ett annat land, en koncern, ett gäng eller en
//    oligark. En korrupt minister gör sämre ifrån sig och drar upp korruptionen; en uppköpt saboterar.
//    Det syns inte förrän någon avslöjar det (händelserna i events/ministrar.js) — med fri press syns
//    rykten i kabinettet.
//  - Händelserna: fältet min väljer ministern (ministerPick), villkoren c.min (ministerCtx).
import { IDEOLOGIES, IDEOLOGY_TRACKS, trackOf } from './ideologies.js';

export const MIN_V = 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

// ---------- yrkena ----------
export const FIELDS = {
  ekonom: { name: 'EKONOM', icon: '\u{1F4CA}' },
  jurist: { name: 'JURIST', icon: '\u{2696}\u{FE0F}' },
  lakare: { name: 'LÄKARE', icon: '\u{1FA7A}' },
  officer: { name: 'OFFICER', icon: '\u{1F396}\u{FE0F}' },
  ingenjor: { name: 'INGENJÖR', icon: '\u{1F6E0}\u{FE0F}' },
  larare: { name: 'LÄRARE', icon: '\u{1F34E}' },
  diplomat: { name: 'DIPLOMAT', icon: '\u{1F54A}\u{FE0F}' },
  journalist: { name: 'JOURNALIST', icon: '\u{1F4F0}' },
  foretagare: { name: 'FÖRETAGARE', icon: '\u{1F4BC}' },
  fack: { name: 'FACKLIG LEDARE', icon: '\u{270A}' },
  forskare: { name: 'FORSKARE', icon: '\u{1F52C}' },
  polis: { name: 'POLIS', icon: '\u{1F693}' },
  bonde: { name: 'BONDE', icon: '\u{1F33E}' },
  aktivist: { name: 'AKTIVIST', icon: '\u{1F4E2}' },
  kandis: { name: 'KÄNDIS', icon: '\u{1F3A4}' },
  prast: { name: 'PRÄST', icon: '\u{26EA}' },
  partibroiler: { name: 'PARTIBROILER', icon: '\u{1F3A9}' },
};
export const FIELD_IDS = Object.keys(FIELDS);

// ---------- posterna ----------
// mods = grundeffekten på nivå 1 · fields = yrken som passar (×1,25 effekt, snabbare inlärning)
export const POSTS = {
  finance: { name: 'FINANSMINISTER', sv: 'finansminister', icon: '\u{1F4B0}', mods: { income: 7, gdp: 4 }, fields: ['ekonom', 'foretagare'] },
  foreign: { name: 'UTRIKESMINISTER', sv: 'utrikesminister', icon: '\u{1F30D}', mods: { stability: 3, polpower: 2, approval: 1 }, fields: ['diplomat', 'jurist'], rel: true },
  defence: { name: 'FÖRSVARSMINISTER', sv: 'försvarsminister', icon: '\u{1F396}\u{FE0F}', mods: { milpower: 7, readiness: 4 }, fields: ['officer'] },
  justice: { name: 'JUSTITIEMINISTER', sv: 'justitieminister', icon: '\u{2696}\u{FE0F}', mods: { safety: 4, statepower: 2, corruption: -3 }, fields: ['jurist', 'polis'] },
  interior: { name: 'INRIKESMINISTER', sv: 'inrikesminister', icon: '\u{1F693}', mods: { safety: 4, stability: 3, unrest: -3 }, fields: ['polis', 'jurist', 'officer'] },
  health: { name: 'SJUKVÅRDSMINISTER', sv: 'sjukvårdsminister', icon: '\u{1FA7A}', mods: { qol: 6, hdi: 4 }, fields: ['lakare', 'forskare'] },
  education: { name: 'UTBILDNINGSMINISTER', sv: 'utbildningsminister', icon: '\u{1F393}', mods: { research: 6, hdi: 3 }, fields: ['larare', 'forskare'] },
  migration: { name: 'MIGRATIONSMINISTER', sv: 'migrationsminister', icon: '\u{1F6C2}', mods: { integration: 6, safety: 3 }, fields: ['jurist', 'diplomat', 'aktivist'] },
  labour: { name: 'ARBETSMARKNADSMINISTER', sv: 'arbetsmarknadsminister', icon: '\u{1F477}', mods: { welfare: 3, factory: 3, unrest: -2 }, fields: ['fack', 'ekonom'] },
  trade: { name: 'NÄRINGSMINISTER', sv: 'näringsminister', icon: '\u{1F3ED}', mods: { factory: 6, gdp: 3 }, fields: ['foretagare', 'ingenjor', 'ekonom'] },
  climate: { name: 'KLIMATMINISTER', sv: 'klimatminister', icon: '\u{1F331}', mods: { qol: 4, hdi: 2, approval: 1 }, fields: ['forskare', 'aktivist'] },
  culture: { name: 'KULTURMINISTER', sv: 'kulturminister', icon: '\u{1F3AD}', mods: { qol: 3, approval: 3, ideopower: 2 }, fields: ['kandis', 'journalist', 'larare'] },
  energy: { name: 'ENERGIMINISTER', sv: 'energiminister', icon: '\u{26A1}', mods: { factory: 4, income: 2 }, fields: ['ingenjor', 'forskare'] },
  infra: { name: 'INFRASTRUKTURMINISTER', sv: 'infrastrukturminister', icon: '\u{1F684}', mods: { gdp: 3, factory: 2, qol: 2 }, fields: ['ingenjor', 'ekonom'] },
  social: { name: 'SOCIALMINISTER', sv: 'socialminister', icon: '\u{1F91D}', mods: { welfare: 6, unrest: -2 }, fields: ['fack', 'lakare', 'prast'] },
  digital: { name: 'DIGITALISERINGSMINISTER', sv: 'digitaliseringsminister', icon: '\u{1F4BB}', mods: { research: 4, gdp: 2 }, fields: ['ingenjor', 'forskare', 'foretagare'] },
  rural: { name: 'LANDSBYGDSMINISTER', sv: 'landsbygdsminister', icon: '\u{1F69C}', mods: { factory: 2, stability: 2, qol: 1, approval: 1 }, fields: ['bonde', 'ekonom'] },
  info: { name: 'INFORMATIONSMINISTER', sv: 'informationsminister', icon: '\u{1F4E3}', mods: { ideopower: 5, approval: 3, freedom: -3 }, fields: ['journalist', 'partibroiler', 'kandis'] },
};
export const POST_IDS = Object.keys(POSTS);

export const MINISTER_COST = 40;    // political power för att tillsätta (nivå 1)
export const REROLL_COST = 6;       // nya kandidater
export const FIRE_COST = 10;        // avskeda

// ---------- utbildningen och egenskaperna ----------
// comp = kompetens (effekten) · xp = hur fort ministern lär sig
export const EDU = [
  { name: 'GRUNDSKOLA', comp: 0.75, xp: 0.8 },
  { name: 'GYMNASIUM', comp: 0.85, xp: 0.9 },
  { name: 'KANDIDATEXAMEN', comp: 0.95, xp: 1 },
  { name: 'MASTEREXAMEN', comp: 1.05, xp: 1.1 },
  { name: 'DOKTORSEXAMEN', comp: 1.15, xp: 1.2 },
  { name: 'PROFESSOR', comp: 1.25, xp: 1.15 },
];
// int = heder ± · xp = inlärning × · eff = effekt × · mods = egna nationsvärden · gaffe = klantighet
export const TRAITS = {
  karisma: { name: 'KARISMATISK', icon: '\u{2728}', mods: { approval: 2 }, desc: 'Folk lyssnar när hen pratar.' },
  arbets: { name: 'ARBETSNARKOMAN', icon: '\u{23F0}', xp: 1.3, desc: 'Lär sig ämbetet dubbelt så fort som alla andra — nästan.' },
  klantig: { name: 'KLANTIG', icon: '\u{1F926}', gaffe: true, eff: 0.95, desc: 'Säger fel saker i fel mikrofon. Ofta.' },
  hederlig: { name: 'HEDERLIG', icon: '\u{1F607}', int: 30, desc: 'Går nästan inte att muta.' },
  girig: { name: 'GIRIG', icon: '\u{1F911}', int: -30, desc: 'Gillar pengar. Mycket.' },
  folkkar: { name: 'FOLKKÄR', icon: '\u{1F496}', mods: { unrest: -2, approval: 1 }, desc: 'Folkets favorit — svår att sparka.' },
  brakig: { name: 'BRÅKIG', icon: '\u{1F4A5}', eff: 1.1, mods: { unrest: 1 }, desc: 'Får saker gjorda och ovänner på köpet.' },
  lojal: { name: 'LOJAL', icon: '\u{1F91E}', loyal: true, desc: 'Följer din linje även när hen tycker annat.' },
  mediavan: { name: 'MEDIEVAN', icon: '\u{1F4FA}', mods: { approval: 1 }, desc: 'Vet exakt vad man säger i tv.' },
  visionar: { name: 'VISIONÄR', icon: '\u{1F52D}', eff: 1.15, xp: 1.1, desc: 'Ser saker som andra inte ser. Ibland saker som inte finns.' },
  lat: { name: 'LAT', icon: '\u{1F634}', eff: 0.85, xp: 0.8, desc: 'Lunchar länge. Mycket länge.' },
  skandal: { name: 'SKANDALOMSUSAD', icon: '\u{1F4F8}', gaffe: true, int: -10, desc: 'Tidningarna har en egen mapp om hen.' },
};
export const TRAIT_IDS = Object.keys(TRAITS);

// ---------- namnen ----------
const FIRST = ['Alva', 'Gustav', 'Elsa', 'Nils', 'Signe', 'Otto', 'Vera', 'Hugo', 'Maja', 'Folke', 'Ines', 'Ragnar', 'Tyra',
  'Sixten', 'Alma', 'Valdemar', 'Ester', 'Konrad', 'Amanda', 'Johan', 'Sara', 'Ali', 'Leila', 'Mohammed', 'Fatima', 'Erik',
  'Linnea', 'Oskar', 'Ebba', 'Viktor', 'Hanna', 'Ahmed', 'Sofia', 'Daniel', 'Yasmin', 'Karl', 'Ida', 'Lars', 'Agnes', 'Per',
  'Selma', 'Björn', 'Nora', 'Arvid', 'Wilma', 'Ludvig', 'Klara', 'Edvin', 'Astrid', 'Dragan', 'Mirja', 'Tomas', 'Greta',
  'Rasmus', 'Hedda', 'Pontus', 'Zara', 'Göran', 'Lovisa', 'Kenneth', 'Birgitta', 'Ulf', 'Ylva', 'Jesper', 'Henry'];
const LAST = ['Lindqvist', 'Berg', 'Ahlström', 'Wikner', 'Sandell', 'Rydberg', 'Hallgren', 'Öberg', 'Falk', 'Norling',
  'Ekdahl', 'Stjärna', 'Holm', 'Vinter', 'Andersson', 'Karlsson', 'Nilsson', 'Eriksson', 'Larsson', 'Olsson', 'Persson',
  'Svensson', 'Gustafsson', 'Pettersson', 'Jonsson', 'Hassan', 'Yilmaz', 'Nowak', 'Korhonen', 'Lundgren', 'Sjöberg',
  'Wallin', 'Engström', 'Danielsson', 'Håkansson', 'Lind', 'Bergström', 'Fors', 'Strand', 'Ek', 'Nyberg', 'Blom', 'Dahl',
  'Sundberg', 'Hellström', 'Åberg', 'Ström', 'Lilja', 'Rask', 'Mäkinen', 'Kovač', 'Popescu', 'Ibrahim', 'Grönlund'];

// Hur linjetrogen blir kabinettet? Auktoritärt styre ger ministrar med din egen linje.
export function loyaltyLevel(nation) {
  const loyal = nation?.laws?.partyloyalty;
  const gov = nation?.laws?.government;
  const press = nation?.laws?.press;
  let v = 0;
  if (['high', 'maximum', 'onlyrep'].includes(loyal)) v += 2;
  if (['authoritarian', 'totalitarianism'].includes(gov)) v += 2;
  if (['highstate', 'propaganda'].includes(press)) v += 1;
  return v;                      // 0 = fritt, 5 = helt linjetroget
}

// ---------- erfarenheten: inget tak ----------
// XP = dagar i ämbetet (gånger inlärningstakten). 45 per nivå upp till tio, sedan 15 % längre per nivå.
export const SOFT_LEVEL = 10;
export const MAX_LEVEL = Infinity;      // V5.28: oändligt (behålls för gamla anrop)
export const XP_PER_LEVEL = 45;
export const xpStep = (lv) => (lv < SOFT_LEVEL ? XP_PER_LEVEL : Math.round(XP_PER_LEVEL * (1 + 0.15 * (lv - SOFT_LEVEL + 1))));
export function levelOf(m) {
  let xp = Math.max(0, m?.xp || 0), lv = 1;
  while (lv < 999 && xp >= xpStep(lv)) { xp -= xpStep(lv); lv++; }
  return lv;
}
// xp som krävs för att nå nivå lv
export function xpFor(lv) {
  let x = 0;
  for (let i = 1; i < lv; i++) x += xpStep(i);
  return x;
}
// nivå 1 = 1,0 × → nivå 10 = 8,0 × → sedan +0,5 × per nivå, utan slut
export function levelMult(level) {
  return level <= SOFT_LEVEL ? 1 + (level - 1) * (7 / (SOFT_LEVEL - 1)) : 8 + (level - SOFT_LEVEL) * 0.5;
}
export function xpToNext(m) {
  return Math.max(0, Math.ceil(xpFor(levelOf(m) + 1) - (m?.xp || 0)));
}
export const LEVEL_TITLES = [
  'NYUTNÄMND', 'INARBETAD', 'ERFAREN', 'RUTINERAD', 'SKICKLIG',
  'DRIVEN', 'RESPEKTERAD', 'INFLYTELSERIK', 'LEGENDARISK', 'STATSBÄRARE',
];
export function levelTitle(lv) {
  if (lv <= SOFT_LEVEL) return LEVEL_TITLES[lv - 1];
  if (lv < 15) return 'LEVANDE LEGEND';
  if (lv < 22) return 'MYTOMSPUNNEN';
  if (lv < 32) return 'ODÖDLIG';
  return 'HALVGUD';
}

// ---------- en minister ----------
const fieldFit = (m, post) => (POSTS[post]?.fields?.includes(m?.field) ? 1.25 : m?.field === 'partibroiler' ? 0.95 : 0.88);
const traitsOf = (m) => (m?.traits || []).map((t) => TRAITS[t]).filter(Boolean);
// kompetensen: utbildning × yrke × talang × egenskaper (0,5–2)
export function competence(m, post) {
  let c = (EDU[m?.edu ?? 2]?.comp ?? 1) * fieldFit(m, post) * (m?.tal ?? 1);
  for (const T of traitsOf(m)) if (T.eff) c *= T.eff;
  return clamp(c, 0.5, 2);
}
// inlärningstakten: utbildning × ålder × yrke × egenskaper
export function xpRate(m, post) {
  const a = m?.age ?? 50;
  let r = (EDU[m?.edu ?? 2]?.xp ?? 1) * (a < 35 ? 1.3 : a < 50 ? 1.1 : a < 65 ? 1 : 0.8) * (fieldFit(m, post) > 1 ? 1.25 : 1);
  for (const T of traitsOf(m)) if (T.xp) r *= T.xp;
  if (m?.corrupt > 0.1) r *= 0.8;
  return clamp(r, 0.4, 2.5);
}
export function integrity(m) {
  let v = m?.int ?? 50;
  for (const T of traitsOf(m)) if (T.int) v += T.int;
  return clamp(v, 0, 100);
}
// gamla ministrar (V5.27 och äldre: bara n, ideo, xp) får en bakgrund
export function cleanMinister(m, post, seed = Math.random) {
  if (!m || typeof m !== 'object' || !m.n) return null;
  if (m.v === MIN_V) return m;
  const r = seed;
  m.id ||= 'm' + Math.floor(r() * 1e9).toString(36);
  m.first ||= String(m.n).split(' ')[0];
  m.age ??= 38 + Math.floor(r() * 24);
  m.edu ??= 2 + Math.floor(r() * 3);
  m.field ||= POSTS[post]?.fields?.[0] || 'partibroiler';
  m.tal ??= 1;
  m.int ??= 40 + Math.floor(r() * 40);
  m.cha ??= 30 + Math.floor(r() * 50);
  m.traits ||= [];
  m.corrupt ??= 0;
  m.bought ??= null;
  m.exposed ??= false;
  m.scandals ??= 0;
  m.since ??= 0;
  m.v = MIN_V;
  return m;
}

// ---------- kandidaterna ----------
// ctx = { demo: demokratiindex 0–10, day } → n kandidater till posten, olika ideologier och bakgrunder
export function makeCandidates(nation, post, n = 5, ctx = {}, r = Math.random) {
  const P = POSTS[post];
  const loyalty = loyaltyLevel(nation);
  const demo = ctx.demo ?? 6;
  const own = nation?.ideology;
  const t = trackOf(own);
  const track = t ? IDEOLOGY_TRACKS[t.track].ids.filter((x) => IDEOLOGIES[x]) : [];
  const all = Object.keys(IDEOLOGIES);
  // hur fritt kandidaterna väljs: 0 = bara partilinjen … 1 = hela spannet
  const free = clamp((demo - 2) / 7 - loyalty * 0.12, 0, 1);
  const out = [];
  const used = new Set();
  for (let i = 0; i < n; i++) {
    let ideo = own;
    const x = r();
    if (x > 0.25 + (1 - free) * 0.6) ideo = r() < 0.45 + free * 0.4 ? pick(all, r) : pick(track.length ? track : all, r);
    else if (x > 0.12 + (1 - free) * 0.4 && track.length) ideo = pick(track, r);
    // minst en från en helt annan riktning i ett fritt land
    if (i === n - 1 && free > 0.45 && out.every((c) => c.ideo === own || track.includes(c.ideo))) ideo = pick(all.filter((a) => !track.includes(a)), r) || ideo;
    // ytterlighetsideologierna är sällsynta bland kandidaterna (men finns)
    if (EXTREME.has(ideo) && ideo !== own && r() < 0.7) ideo = pick(all.filter((a) => !EXTREME.has(a)), r);
    if (!IDEOLOGIES[ideo]) ideo = own || pick(all, r);
    // yrket: mest de som passar posten; i ofria länder fler partibroilrar och kändisar
    const crony = clamp((5 - demo) / 5, 0, 1);
    const field = r() < 0.55 ? pick(P.fields, r) : r() < crony * 0.6 ? pick(['partibroiler', 'officer', 'kandis'], r) : pick(FIELD_IDS, r);
    const eduBias = { lakare: 2, forskare: 2.5, jurist: 1.6, ekonom: 1.3, ingenjor: 1.2, diplomat: 1.3, larare: 1, officer: 0.6, polis: 0.3, journalist: 0.8, foretagare: 0.4,
      fack: 0, bonde: -0.6, aktivist: 0.2, kandis: -0.8, prast: 0.9, partibroiler: 0.3 }[field] ?? 0.5;
    const edu = clamp(Math.round(1.6 + eduBias + (r() - 0.5) * 2.4 - crony * 0.6), 0, 5);
    const age = Math.round(clamp(26 + (r() + r() + r()) / 3 * 52, 26, 79));
    const traits = [];
    const nt = r() < 0.25 ? 0 : r() < 0.75 ? 1 : 2;
    while (traits.length < nt) {
      const tr = pick(TRAIT_IDS, r);
      if (traits.includes(tr) || (tr === 'hederlig' && traits.includes('girig')) || (tr === 'girig' && traits.includes('hederlig'))) continue;
      traits.push(tr);
    }
    let name;
    for (let k = 0; k < 20; k++) { name = `${pick(FIRST, r)} ${pick(LAST, r)}`; if (!used.has(name)) break; }
    used.add(name);
    // erfarenheten: äldre och partibroilrar har suttit förut
    const exp = Math.max(0, (age - 30) / 46) * (field === 'partibroiler' ? 1.6 : 1) * (0.4 + r());
    const startLv = clamp(1 + Math.floor(exp * 4.5), 1, 7);
    const m = {
      v: MIN_V, id: 'm' + Math.floor(r() * 1e9).toString(36), n: name, first: name.split(' ')[0], ideo, field, edu, age,
      tal: Math.round((0.85 + r() * 0.3) * 100) / 100,
      int: Math.round(clamp(55 + (r() - 0.5) * 80 - crony * 15, 3, 97)),
      cha: Math.round(clamp(50 + (r() - 0.5) * 90 + (field === 'kandis' ? 30 : 0), 3, 99)),
      traits, xp: xpFor(startLv), corrupt: 0, bought: null, exposed: false, scandals: 0, since: ctx.day || 0,
    };
    // en skandalomsusad eller girig kandidat kan redan vara på glid
    if (integrity(m) < 25 && r() < 0.3) m.corrupt = 0.2;
    out.push(m);
  }
  return out;
}
// priset för att tillsätta: grundpriset + 6 per nivå hen redan har
export function appointCost(m) {
  return MINISTER_COST + 6 * (levelOf(m) - 1);
}

// Krockar ministern med regeringens linje? (0 = samma, 1 = granne, 2 = långt, 3 = annan riktning)
export function clashOf(nation, minister) {
  if (!minister || minister.ideo === nation?.ideology) return 0;
  const a = trackOf(nation?.ideology), b = trackOf(minister.ideo);
  let c;
  if (!a || !b) c = 1;
  else c = a.track === b.track ? Math.min(3, Math.abs(a.step - b.step)) : 3;
  if (minister.traits?.includes('lojal')) c = Math.max(0, c - 1);
  return c;
}
// lojaliteten: hur mycket av effekten en minister ger efter avståndet från din linje (V5.28: mjukare —
// en skicklig minister från ett annat läger ska kunna vara värd oron)
export const clashEff = (clash) => [1, 0.8, 0.55, 0.3][clash] ?? 0.3;
const EXTREME = new Set(['fascism', 'natsoc', 'communism', 'anarchism', 'stratocracy', 'theocracy']);

// Vad händer när ministern tillsätts? ctx = { demo } → { unrest, approval, stability, griev: [[slag, x]], debate, text }
// Ett fritt land debatterar (godkännandet och oron), ett ofritt land muttrar i korridorerna (eliten och kuppen).
export function appointReaction(nation, m, ctx = {}) {
  const demo = ctx.demo ?? 6, clash = clashOf(nation, m);
  const out = { unrest: 0, approval: 0, stability: 0, griev: [], debate: false, text: '' };
  const ext = EXTREME.has(m.ideo) && m.ideo !== nation?.ideology;
  if (demo >= 6) {
    if (clash >= 2 || ext) {
      out.debate = true;
      out.approval -= clash * 1.5 + (ext ? 4 : 0);
      out.unrest += clash + (ext ? 6 : 0);
      if (ext) out.griev.push(['frihet', 4]);
      out.text = ext ? 'MASSPROTESTER — EN EXTREMIST I REGERINGEN!' : 'HÖGLJUDD DEBATT I PARLAMENTET';
    } else if (clash === 1) { out.debate = true; out.approval -= 0.5; out.text = 'DEBATT I PARLAMENTET — MEN DET LUGNAR SIG'; }
    if (m.field === 'kandis') { out.approval += 2; out.text ||= 'KÄNDISEN GÖR FOLK GLADA — EXPERTERNA SUCKAR'; }
  } else if (demo >= 4) {
    if (clash >= 2 || ext) { out.debate = true; out.unrest += clash + (ext ? 3 : 0); out.approval -= clash * 0.7; out.text = 'GRÄL I PARTIET OCH PÅ GATORNA'; }
  } else if (clash >= 2 || ext) {
    out.stability -= clash; out.unrest += clash * 0.6;
    out.text = 'GENERALERNA OCH PARTIETS ÄLDRE MUTTRAR I KORRIDORERNA';
  }
  if (m.cha >= 80) { out.approval += 2; out.text ||= 'FOLKET GILLAR DET NYA ANSIKTET'; }
  return out;
}

// ---------- verkan ----------
// Samlade effekter av kabinettet
export function cabinetMods(nation) {
  const out = {};
  const add = (k, v) => { if (v) out[k] = (out[k] || 0) + v; };
  for (const [post, m] of Object.entries(nation?.cabinet || {})) {
    const def = POSTS[post];
    if (!def || !m) continue;
    const clash = clashOf(nation, m);
    const eff = clashEff(clash);
    const mult = levelMult(levelOf(m)) * competence(m, post);
    // korrupt: gör ett sämre jobb · uppköpt: saboterar (en fjärdedel åt fel håll)
    const crook = m.bought ? -0.25 : 1 - 0.35 * clamp(m.corrupt || 0, 0, 1);
    for (const [k, v] of Object.entries(def.mods)) add(k, Math.round(v * eff * mult * crook));
    for (const T of traitsOf(m)) for (const [k, v] of Object.entries(T.mods || {})) add(k, v);
    if (clash >= 2) add('unrest', clash * 2);      // en minister på tvärs skapar oro
    if ((m.corrupt || 0) > 0.05) add('corruption', Math.round(2 + 5 * m.corrupt));
    if (m.bought) { add('corruption', 3); add('stability', -2); }
  }
  return out;
}
// utrikesministern: relationerna till omvärlden (läggs i naturalRelTo) — uppköpt = åt fel håll
export function cabinetRelBonus(nation) {
  const m = nation?.cabinet?.foreign;
  if (!m) return 0;
  const clash = clashOf(nation, m);
  const eff = clashEff(clash);
  const v = Math.min(20, 1.2 * levelMult(levelOf(m)) * competence(m, 'foreign') * eff);
  return m.bought ? -v / 2 : v * (1 - 0.4 * (m.corrupt || 0));
}

// ---------- tiden: åldern, erfarenheten och frestelserna ----------
// En dag: erfarenhet och ålder → [{ post, m, from, to }] för de som gått upp en nivå
export function ministerDay(nation, yearDays = 120) {
  const ups = [];
  for (const [post, m] of Object.entries(nation?.cabinet || {})) {
    if (!m) continue;
    const before = levelOf(m);
    m.xp = (m.xp || 0) + xpRate(m, post);
    m.age = (m.age ?? 50) + 1 / yearDays;
    if ((m.corrupt || 0) > 0.05) m.corrupt = Math.min(1, m.corrupt + 0.001);   // det blir lättare för varje gång
    const after = levelOf(m);
    if (after > before) ups.push({ post, m, from: before, to: after });
  }
  return ups;
}
// En månad: korruption och uppköp. ctx = { demo, press (0–4), corruption (nationsvärdet), coldWar, buyers: [{by, kind, cid}] }
// → [{ post, m, what: 'corrupt' | 'bought' }] (spelaren får inte veta — händelserna avslöjar det)
export function ministerMonth(nation, ctx = {}, r = Math.random) {
  const out = [];
  const demo = ctx.demo ?? 6;
  const demoF = demo >= 8 ? 0.5 : demo >= 6 ? 0.8 : demo >= 4 ? 1.3 : 2;
  const corrF = 1 + clamp(ctx.corruption || 0, -50, 100) / 100;
  for (const [post, m] of Object.entries(nation?.cabinet || {})) {
    if (!m) continue;
    const lv = levelOf(m), hon = integrity(m);
    // makt korrumperar: högre nivå, lägre heder, ofriare land
    const pc = 0.006 * (1 + 0.1 * lv) * (1.6 - hon / 100) * demoF * corrF;
    if ((m.corrupt || 0) < 0.95 && r() < pc) {
      m.corrupt = Math.min(1, (m.corrupt || 0) + 0.25);
      out.push({ post, m, what: 'corrupt' });
    }
    const pb = 0.003 * (1 + 0.08 * lv) * (1.5 - hon / 100) * demoF * (ctx.coldWar ? 1.6 : 1);
    if (!m.bought && ctx.buyers?.length && r() < pb) {
      const b = pick(ctx.buyers, r);
      m.bought = { ...b, day: ctx.day || 0 };
      out.push({ post, m, what: 'bought' });
    }
  }
  return out;
}
// Syns det? Fri press och en stark underrättelsetjänst ser rykten (UI)
export function rumorOf(m, press = 2) {
  if (m?.exposed) return m.bought ? 'bought' : (m.corrupt || 0) > 0.1 ? 'corrupt' : null;
  if (press >= 3 && ((m?.corrupt || 0) > 0.3 || m?.bought)) return 'rumor';
  return null;
}

// ---------- händelserna ----------
// filtret i fältet min: vilka ministrar en händelse kan handla om
export const MIN_FILTERS = {
  any: () => true,
  low: (m) => levelOf(m) <= 3 || m.traits?.includes('klantig') || m.traits?.includes('skandal'),
  high: (m) => levelOf(m) >= 8,
  corrupt: (m) => (m.corrupt || 0) > 0.15 && !m.bought,
  bought: (m) => !!m.bought,
  clash: (m, n) => clashOf(n, m) >= 2,
  old: (m) => (m.age ?? 50) >= 68,
  young: (m) => (m.age ?? 50) <= 35,
  fresh: (m, n, day) => day - (m.since || 0) < 90,
  smart: (m) => (m.edu ?? 2) >= 4,
  uneducated: (m) => (m.edu ?? 2) <= 1,
  honest: (m) => integrity(m) >= 75 && (m.corrupt || 0) < 0.1,
  celeb: (m) => m.field === 'kandis' || (m.cha ?? 50) >= 85,
};
export const MIN_FILTER_IDS = Object.keys(MIN_FILTERS);
// c.min: antal ministrar per filter + snittnivå, högsta nivå, vakanser, skandaler
export function ministerCtx(nation, day = 0) {
  const list = Object.entries(nation?.cabinet || {}).filter(([p, m]) => m && POSTS[p]);
  const o = { count: list.length, vacant: POST_IDS.length - list.length, avgLevel: 0, maxLevel: 0, exposed: 0, scandals: 0 };
  for (const f of MIN_FILTER_IDS) if (f !== 'any') o[f] = 0;
  for (const [, m] of list) {
    const lv = levelOf(m);
    o.avgLevel += lv / Math.max(1, list.length);
    o.maxLevel = Math.max(o.maxLevel, lv);
    if (m.exposed) o.exposed++;
    o.scandals += m.scandals || 0;
    for (const f of MIN_FILTER_IDS) if (f !== 'any' && MIN_FILTERS[f](m, nation, day)) o[f]++;
  }
  o.avgLevel = Math.round(o.avgLevel * 10) / 10;
  return o;
}
// välj en minister för en händelse
export function ministerPick(nation, filter = 'any', day = 0, r = Math.random) {
  const f = MIN_FILTERS[filter] || MIN_FILTERS.any;
  const list = Object.entries(nation?.cabinet || {}).filter(([p, m]) => m && POSTS[p] && f(m, nation, day));
  if (!list.length) return null;
  const [post, m] = pick(list, r);
  return { post, m };
}
