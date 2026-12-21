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
//
// KABINETTET V2 (Carl 12-09): «man ska nu kunna ha väldigt unga ministrar, allt från 18–29 år, de ger mycket
// mer XP och stats bättre men kan vara rätt kaxiga, trotsiga och bli lätt kränkta … De blir korrupta mycket
// lättare och kan ställa till med massa bus … de levlar mycket snabbare och är ofta mer lojala generellt.»
//  - GEN Z (GENZ): ungefär var tredje kandidat är 18–29 år (minst en i varje lista). Generationen (m.gen)
//    följer med livet ut, så en ung minister som fyller 30 är fortfarande gen z.
//  - Humöret (m.hum 0–100 + m.kansla, MOODS): glad, nöjd, sur, kränkt, ledsen, arg — gör jobbet bättre eller
//    sämre (moodEff). Unga svänger mycket mer (ministerMood), och egenskaperna styr hur mycket (vol).
//  - Lojaliteten (m.loy 0–100): ±15 % effekt (loyEff), och en trogen minister är svårare att köpa.
//  - Samtalen (TALK, talkTo): PEPPA, TILLRÄTTAVISA, SAMTAL och GE LEDIGT, med följder.
//  - Sex nya poster (24), fyra nya yrken och tolv nya personlighetsdrag.
//
// KABINETTET V3 (5.35, Carl 12-12): «de unga ministrarna kommer att ge mycket mer XP, men de kommer att fucka upp
// det mer. Är det en kille … gör klart saker snabbare och levlar snabbare, men de är mer impulsiva … ofta mindre
// lojala … men kan fortfarande vara mycket lojala. Om ministern är en tjej kommer de vara mer lojala men kan vara
// mycket mycket mer pinsamma och känslomässiga. Och de kan sabotera med mening om du gör dem mycket ledsna, arga
// eller kränkta, så alltså ännu en känslonivå … alla ministrar … har olika buffs and cons, kön och ålder spelar
// roll och deras personlighet och lojalitet och ideologi.»
//  - UNG (kön × de unga): killarna lär sig fortare och gör impulsiva tabbar (IMPULS), lojaliteten spretar;
//    tjejerna är lojalare och svårare att köpa, men pinsammare, känsligare och hämndlystna.
//  - De djupa känslorna (DEEP): under DEEP_AT blir arg RASANDE, ledsen FÖRKROSSAD och kränkt DJUPT KRÄNKT.
//    Då kan ministern sabotera med flit (SABOTAGE, ministerMood → out.sab), oftast de unga tjejerna.
//  - Profilen (profileOf): buffarna och nackdelarna av kön, ålder, lojalitet och ideologi, på kortet.
import { IDEOLOGIES, IDEOLOGY_TRACKS, trackOf } from './ideologies.js';
import { MINISTER_RULES } from './laws511/part25.js';
import { rollName, femaleNames } from './minister-names.js';

export const MIN_V = 4;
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
  // KABINETTET V2: de unga kommer ofta härifrån
  influencer: { name: 'INFLUENCER', icon: '\u{1F4F1}' },
  idrott: { name: 'IDROTTSSTJÄRNA', icon: '\u{1F3C5}' },
  student: { name: 'STUDENTPOLITIKER', icon: '\u{1F392}' },
  esport: { name: 'E-SPORTARE', icon: '\u{1F3AE}' },
};
export const FIELD_IDS = Object.keys(FIELDS);
const YOUNG_FIELDS = ['influencer', 'student', 'esport', 'idrott', 'aktivist', 'kandis', 'ingenjor', 'journalist'];
const YOUTH_ONLY = new Set(['student', 'esport']);   // en 70-årig studentpolitiker blir konstigt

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
  // KABINETTET V2
  youth: { name: 'UNGDOMSMINISTER', sv: 'ungdomsminister', icon: '\u{1F9D1}', mods: { approval: 2, ideopower: 2, unrest: -2 }, fields: ['student', 'aktivist', 'influencer'] },
  comms: { name: 'KOMMUNIKATIONSMINISTER', sv: 'kommunikationsminister', icon: '\u{1F4F2}', mods: { approval: 3, stability: 1, research: 1 }, fields: ['influencer', 'journalist', 'kandis'] },
  sport: { name: 'IDROTTSMINISTER', sv: 'idrottsminister', icon: '\u{26BD}', mods: { qol: 3, approval: 2, unrest: -1 }, fields: ['idrott', 'larare', 'esport'] },
  housing: { name: 'BOSTADSMINISTER', sv: 'bostadsminister', icon: '\u{1F3E0}', mods: { qol: 4, welfare: 2, factory: 1 }, fields: ['ingenjor', 'ekonom', 'fack'] },
  equality: { name: 'JÄMSTÄLLDHETSMINISTER', sv: 'jämställdhetsminister', icon: '\u{2696}\u{FE0F}', mods: { hdi: 3, freedom: 2, integration: 2 }, fields: ['aktivist', 'jurist', 'forskare'] },
  elderly: { name: 'ÄLDREMINISTER', sv: 'äldreminister', icon: '\u{1F9D3}', mods: { welfare: 4, qol: 2, approval: 1 }, fields: ['lakare', 'fack', 'prast'] },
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
  karisma: { name: 'KARISMATISK', icon: '\u{2728}', mods: { approval: 2 }, desc: 'Folk lyssnar när ministern pratar.' },
  arbets: { name: 'ARBETSNARKOMAN', icon: '\u{23F0}', xp: 1.3, desc: 'Lär sig ämbetet dubbelt så fort som alla andra — nästan.' },
  klantig: { name: 'KLANTIG', icon: '\u{1F926}', gaffe: true, eff: 0.95, desc: 'Säger fel saker i fel mikrofon. Ofta.' },
  hederlig: { name: 'HEDERLIG', icon: '\u{1F607}', int: 30, desc: 'Går nästan inte att muta.' },
  girig: { name: 'GIRIG', icon: '\u{1F911}', int: -30, desc: 'Gillar pengar. Mycket.' },
  folkkar: { name: 'FOLKKÄR', icon: '\u{1F496}', mods: { unrest: -2, approval: 1 }, desc: 'Folkets favorit — svår att sparka.' },
  brakig: { name: 'BRÅKIG', icon: '\u{1F4A5}', eff: 1.1, mods: { unrest: 1 }, desc: 'Får saker gjorda och ovänner på köpet.' },
  lojal: { name: 'LOJAL', icon: '\u{1F91E}', loyal: true, desc: 'Följer din linje även när ministern tycker annat.' },
  mediavan: { name: 'MEDIEVAN', icon: '\u{1F4FA}', mods: { approval: 1 }, desc: 'Vet exakt vad man säger i tv.' },
  visionar: { name: 'VISIONÄR', icon: '\u{1F52D}', eff: 1.15, xp: 1.1, desc: 'Ser saker som andra inte ser. Ibland saker som inte finns.' },
  lat: { name: 'LAT', icon: '\u{1F634}', eff: 0.85, xp: 0.8, desc: 'Lunchar länge. Mycket länge.' },
  skandal: { name: 'SKANDALOMSUSAD', icon: '\u{1F4F8}', gaffe: true, int: -10, desc: 'Tidningarna har en egen mapp om ministern.' },
  // KABINETTET V2: personlighetsdrag. vol = hur mycket humöret svänger · loy = lojalitet ± · gz = hur mycket
  // vanligare draget är bland de unga (de äldre får det mer sällan)
  kaxig: { name: 'KAXIG', icon: '\u{1F60F}', eff: 1.08, vol: 1.4, gaffe: true, gz: 3, desc: 'Svarar «ok boomer» på frågor från oppositionen.' },
  trotsig: { name: 'TROTSIG', icon: '\u{1F624}', loy: -15, vol: 1.3, gz: 3, desc: 'Gör tvärtom. Särskilt när du ber snällt.' },
  lattkrankt: { name: 'LÄTTKRÄNKT', icon: '\u{1F97A}', vol: 2, gz: 3, desc: 'En sur emoji i en kommentar förstör hela veckan.' },
  viral: { name: 'VIRAL', icon: '\u{1F4F1}', mods: { approval: 2 }, gaffe: true, gz: 4, desc: 'Allt ministern gör blir ett klipp. Allt.' },
  teknik: { name: 'TEKNIKGENI', icon: '\u{1F4BB}', xp: 1.2, eff: 1.05, gz: 2.5, desc: 'Fixar skrivaren och hela statens it på en eftermiddag.' },
  empatisk: { name: 'EMPATISK', icon: '\u{1FAF6}', mods: { unrest: -1 }, gz: 1.5, desc: 'Lyssnar på riktigt. Folk märker det.' },
  perfekt: { name: 'PERFEKTIONIST', icon: '\u{1F4D0}', eff: 1.1, xp: 0.9, desc: 'Allt blir rätt. Allt tar tid.' },
  impulsiv: { name: 'IMPULSIV', icon: '\u{26A1}', xp: 1.15, gaffe: true, vol: 1.3, gz: 2, desc: 'Gör först, tänker sen. Ibland aldrig.' },
  diplomatisk: { name: 'DIPLOMATISK', icon: '\u{1F54A}\u{FE0F}', vol: 0.6, mods: { stability: 1 }, desc: 'Lugnar alla rum ministern går in i.' },
  nattuggla: { name: 'NATTUGGLA', icon: '\u{1F989}', xp: 1.1, gz: 2, desc: 'Skickar mejl klockan tre på natten. Sover på morgonmötet.' },
  gamer: { name: 'GAMER', icon: '\u{1F3AE}', xp: 1.15, gz: 3, desc: 'Ser budgeten som ett strategispel. Vinner oftast.' },
  stadig: { name: 'STADIG', icon: '\u{1FAA8}', vol: 0.5, loy: 10, desc: 'Ingenting rubbar ministern. Inte ens oppositionen.' },
};
export const TRAIT_IDS = Object.keys(TRAITS);

// ---------- KABINETTET V2: generationerna, de unga och humöret ----------
// Alla siffror för de unga ministrarna (18–29 år) på ett ställe:
export const GENZ = {
  share: 0.3,          // andel unga bland kandidaterna (minst en i varje lista)
  ageMin: 18, ageMax: 29,
  xp: 3,               // 5.35: lär sig tre gånger så fort (utöver åldern; var 2,2)
  level: 1.3,          // varje nivå ger 30 % mer (levelMultOf)
  tal: [0.95, 1.3],    // talangen (andra: 0,85–1,15)
  loy: [65, 95],       // lojaliteten från start (andra: 35–85)
  corrupt: 2.5,        // risken att bli korrupt per månad
  bought: 1.8,         // risken att bli uppköpt per månad
  swing: 0.06,         // chans per dag att humöret svänger (andra: 0,012)
  dip: [15, 40],       // hur hårt ett dåligt humör slår (andra: 5–15) × egenskapernas vol
  recover: 2.5,        // humörpoäng per dag tillbaka mot det normala (andra: 1)
  vol: 1.6,            // allt som rör humöret slår 1,6 gånger hårdare
  bus: 0.012,          // chans per dag till bus eller en pinsamhet (andra: 0,0015 och bara klantiga)
  glad: 1.25,          // effekten när ministern är glad (andra: 1,15)
};
export const GENS = {
  genz: { name: 'GEN Z', icon: '\u{1F9E2}' },
  millennial: { name: 'MILLENNIAL', icon: '\u{1F951}' },
  genx: { name: 'GEN X', icon: '\u{1F4FC}' },
  boomer: { name: 'BOOMER', icon: '\u{1F4FB}' },
};
export const genOf = (age) => (age <= GENZ.ageMax ? 'genz' : age <= 44 ? 'millennial' : age <= 60 ? 'genx' : 'boomer');
export const isGenz = (m) => (m?.gen ? m.gen === 'genz' : (m?.age ?? 50) < 30);
// humöret: hum ≥ 75 glad, ≥ 45 nöjd, annars det dåliga humör ministern senast fick (kansla)
export const MOODS = {
  glad: { name: 'GLAD', icon: '\u{1F604}', eff: 1.15 },
  nojd: { name: 'NÖJD', icon: '\u{1F642}', eff: 1 },
  sur: { name: 'SUR', icon: '\u{1F612}', eff: 0.88 },
  krankt: { name: 'KRÄNKT', icon: '\u{1F616}', eff: 0.82 },
  ledsen: { name: 'LEDSEN', icon: '\u{1F622}', eff: 0.78 },
  arg: { name: 'ARG', icon: '\u{1F621}', eff: 0.72, unrest: 1 },
};
// KABINETTET V3: den djupa nivån av varje känsla (humöret under DEEP_AT)
MOODS.rasande = { name: 'RASANDE', icon: '\u{1F92C}', eff: 0.55, unrest: 2, deep: 'arg' };
MOODS.forkrossad = { name: 'FÖRKROSSAD', icon: '\u{1F62D}', eff: 0.6, deep: 'ledsen' };
MOODS.djupkrankt = { name: 'DJUPT KRÄNKT', icon: '\u{1F494}', eff: 0.62, deep: 'krankt' };
// V5.38 (Carl 12-20): en ny känsla — PINSAM efter en tabbe inför alla, VÄLDIGT PINSAM när det gått för långt
MOODS.pinsam = { name: 'PINSAM', icon: '\u{1F633}', eff: 0.8 };
MOODS.jattepinsam = { name: 'VÄLDIGT PINSAM', icon: '\u{1FAE3}', eff: 0.58, unrest: 1, deep: 'pinsam' };
export const BAD_MOODS = ['sur', 'krankt', 'ledsen', 'arg', 'pinsam'];
export const DEEP = { arg: 'rasande', ledsen: 'forkrossad', krankt: 'djupkrankt', pinsam: 'jattepinsam' };
// V5.38: ministrarna åldras så här många gånger långsammare än spelets år
export const AGE_SLOW = 5;
export const DEEP_MOODS = Object.values(DEEP);
export const BAD_ALL = [...BAD_MOODS, ...DEEP_MOODS];
export const DEEP_AT = 20;
export const MOOD_BASE = 62;
export function moodOf(m) {
  const h = m?.hum ?? MOOD_BASE;
  if (h >= 75) return 'glad';
  if (h >= 45) return 'nojd';
  const k = BAD_MOODS.includes(m?.kansla) ? m.kansla : 'sur';
  return h < DEEP_AT && DEEP[k] ? DEEP[k] : k;
}
export const isBad = (m) => BAD_ALL.includes(moodOf(m));
export const isDeep = (m) => DEEP_MOODS.includes(moodOf(m));

// ---------- KABINETTET V3: kön och ålder ----------
// De unga (gen z) skiljer sig åt efter kön, de vuxna lite grann. Alla siffror på ett ställe:
//  xp = inlärning × · bus = pinsamheter × · swing = humörsvängar × · loy = lojaliteten från start
//  bought = risken att bli uppköpt × · sab = sabotage när känslan är djup × · impuls = chans per dag till en impulsiv tabbe
export const UNG = {
  m: { xp: 1.4, bus: 0.8, swing: 0.9, loy: [40, 96], bought: 1.1, sab: 0.6, impuls: 0.018 },
  k: { xp: 1, bus: 1.9, swing: 1.5, loy: [74, 100], bought: 0.55, sab: 2.4, impuls: 0.004 },
};
// Profilen: buffarna och nackdelarna. good = buff, txt = vad det gör (visas när man håller över).
const PROF = {
  snabb: { icon: '\u{26A1}', name: 'SNABBLÄRD', good: true, txt: 'Lär sig ämbetet 40 % fortare än andra unga.' },
  impulsiv: { icon: '\u{1F3A2}', name: 'IMPULSIV', good: false, txt: 'Gör saker i stunden. Ibland lysande, oftast dumt.' },
  hjarta: { icon: '\u{1F91D}', name: 'HJÄRTLOJAL', good: true, txt: 'Mycket lojal och nästan omöjlig att köpa.' },
  pinsam: { icon: '\u{1F633}', name: 'PINSAM', good: false, txt: 'Hamnar i pinsamma situationer dubbelt så ofta. Inför alla.' },
  kanslig: { icon: '\u{1F97A}', name: 'KÄNSLOSAM', good: false, txt: 'Humöret svänger mycket mer än hos andra.' },
  hamnd: { icon: '\u{1F525}', name: 'HÄMNDLYSTEN', good: false, txt: 'Rasande, förkrossad eller djupt kränkt kan hon sabotera med flit.' },
  beslutsam: { icon: '\u{1F9ED}', name: 'BESLUTSAM', good: true, txt: 'Får saker gjorda: +5 % effekt.' },
  noggrann: { icon: '\u{1F4CB}', name: 'NOGGRANN', good: true, txt: 'Håller ordning på pengarna: 20 % mindre risk att bli korrupt.' },
  rav: { icon: '\u{1F3A9}', name: 'GAMMAL RÄV', good: true, txt: 'Har sett allt förut: +8 % kompetens.' },
  klok: { icon: '\u{1F989}', name: 'KLOK', good: true, txt: 'Lugnar landet: +1 stabilitet.' },
  langsam: { icon: '\u{1F422}', name: 'LÅNGSAM', good: false, txt: 'Lär sig nya saker långsamt.' },
  trogen: { icon: '\u{1F6E1}\u{FE0F}', name: 'TROGEN', good: true, txt: 'Följer dig i vått och torrt. Svår att köpa.' },
  illojal: { icon: '\u{1F5E1}\u{FE0F}', name: 'OPÅLITLIG', good: false, txt: 'Låg lojalitet: kan sabotera när det känns djupt fel.' },
  partitrogen: { icon: '\u{1F3AF}', name: 'PARTILINJEN', good: true, txt: 'Delar din ideologi helt.' },
  tvars: { icon: '\u{2694}\u{FE0F}', name: 'PÅ TVÄRS', good: false, txt: 'En annan ideologi: oro i landet.' },
  ytter: { icon: '\u{1F30B}', name: 'YTTERLIGHET', good: false, txt: 'Extrem ideologi: +8 % effekt men mer oro.' },
};
export const PROFILE = PROF;
const ageGroup = (m) => (isGenz(m) ? 'ung' : (m?.age ?? 50) >= 60 ? 'gammal' : 'vuxen');
export function profileOf(m, nation) {
  const kon = konOf(m), g = ageGroup(m), out = [];
  if (g === 'ung' && kon === 'm') out.push('snabb', 'impulsiv');
  if (g === 'ung' && kon === 'k') out.push('hjarta', 'pinsam', 'kanslig', 'hamnd');
  if (g === 'vuxen') out.push(kon === 'm' ? 'beslutsam' : 'noggrann');
  if (g === 'gammal') out.push(kon === 'm' ? 'rav' : 'klok', 'langsam');
  const loy = m?.loy ?? 60;
  if (loy >= 85 && !out.includes('hjarta')) out.push('trogen');
  if (loy < 35) out.push('illojal');
  if (nation) {
    const c = clashOf(nation, m);
    if (c === 0) out.push('partitrogen'); else if (c >= 2) out.push('tvars');
  }
  if (EXTREME.has(m?.ideo)) out.push('ytter');
  return out.map((id) => ({ id, ...PROF[id] }));
}
const ungOf = (m) => (isGenz(m) ? UNG[konOf(m)] : null);
export function moodEff(m) {
  const k = moodOf(m);
  return k === 'glad' && isGenz(m) ? GENZ.glad : MOODS[k].eff;
}
// hur hårt humöret svänger: unga 1,6 × egenskaperna (lättkränkt 2, stadig 0,5 …)
export function volOf(m) {
  let v = isGenz(m) ? GENZ.vol : 1;
  for (const T of traitsOf(m)) if (T.vol) v *= T.vol;
  return v;
}
// lojaliteten (0–100) → 0,85–1,15 × effekten
export const loyEff = (m) => 0.85 + 0.3 * clamp(m?.loy ?? 60, 0, 100) / 100;
// humöret ändras: d < 0 med en känsla (sur/krankt/ledsen/arg), d > 0 gör ministern gladare
export function moodShift(m, d, kansla, r = Math.random) {
  if (!m || !d) return;
  const x = d < 0 ? d * volOf(m) : d;
  m.hum = clamp((m.hum ?? MOOD_BASE) + x, 0, 100);
  if (d < 0) m.kansla = BAD_MOODS.includes(kansla) ? kansla : pick(BAD_MOODS, r);
}
export function loyShift(m, d) {
  if (m && d) m.loy = clamp((m.loy ?? 60) + d, 0, 100);
}

// ---------- namnen ----------
const FIRST = ['Alva', 'Gustav', 'Elsa', 'Nils', 'Signe', 'Otto', 'Vera', 'Hugo', 'Maja', 'Folke', 'Ines', 'Ragnar', 'Tyra',
  'Sixten', 'Alma', 'Valdemar', 'Ester', 'Konrad', 'Amanda', 'Johan', 'Sara', 'Ali', 'Leila', 'Mohammed', 'Fatima', 'Erik',
  'Linnea', 'Oskar', 'Ebba', 'Viktor', 'Hanna', 'Ahmed', 'Sofia', 'Daniel', 'Yasmin', 'Karl', 'Ida', 'Lars', 'Agnes', 'Per',
  'Selma', 'Björn', 'Nora', 'Arvid', 'Wilma', 'Ludvig', 'Klara', 'Edvin', 'Astrid', 'Dragan', 'Mirja', 'Tomas', 'Greta',
  'Rasmus', 'Hedda', 'Pontus', 'Zara', 'Göran', 'Lovisa', 'Kenneth', 'Birgitta', 'Ulf', 'Ylva', 'Jesper', 'Henry'];
// KABINETTET V2: namn som är vanligare bland dem som är födda efter 1997
const FIRST_YOUNG = ['Ida', 'Elvin', 'Alice', 'Liam', 'Elsa', 'Noah', 'Wilma', 'Melvin', 'Ella', 'Theo', 'Saga', 'Vincent', 'Ebba',
  'Alvin', 'Nova', 'Milo', 'Leia', 'Casper', 'Juni', 'Lucas', 'Tilde', 'Adam', 'Molly', 'Isak', 'Felicia', 'Neo', 'Selma', 'Kevin',
  'Amira', 'Malte', 'Stella', 'Omar', 'Tuva', 'William', 'Nellie', 'Love', 'Meja', 'Jamie', 'Sixten', 'Yara', 'Charlie', 'Aya',
  'Leah', 'Hugo', 'Lova', 'Elias', 'Majken', 'Ludde', 'Siri', 'Otis'];
// Carl 12-09: «använd inte hen, bara han eller hon». Kvinnonamnen — alla andra är män.
// (Charlie räknas som hon och Jamie som han, så att samma minister alltid får samma ord.)
export const HON = new Set(['Alva', 'Elsa', 'Signe', 'Vera', 'Maja', 'Ines', 'Tyra', 'Alma', 'Ester', 'Amanda', 'Sara', 'Leila',
  'Fatima', 'Linnea', 'Ebba', 'Hanna', 'Sofia', 'Yasmin', 'Ida', 'Agnes', 'Selma', 'Nora', 'Wilma', 'Klara', 'Astrid', 'Mirja',
  'Greta', 'Hedda', 'Zara', 'Lovisa', 'Birgitta', 'Ylva', 'Alice', 'Ella', 'Saga', 'Nova', 'Leia', 'Juni', 'Tilde', 'Molly',
  'Felicia', 'Amira', 'Stella', 'Tuva', 'Nellie', 'Meja', 'Yara', 'Charlie', 'Aya', 'Margareta', 'Ulrika', 'Ingrid', 'Cecilia',
  'Leah', 'Lova', 'Majken', 'Siri']);
// V5.38: kvinnonamnen ur hela världens namnlistor (minister-names.js) — ett namn som också är ett mansnamn någonstans räknas inte
for (const n of femaleNames()) HON.add(n);
// 'k' (kvinna) eller 'm' (man), ur förnamnet om m.kon saknas (gamla sparfiler)
export function konOf(m) {
  if (m?.kon === 'k' || m?.kon === 'm') return m.kon;
  const first = m?.first || String(m?.n || '').split(' ')[0];
  return HON.has(first) ? 'k' : 'm';
}
// platshållarna {han} {hans} {honom} (och {Han} …) för en person av könet kon
export function pronVars(kon) {
  return kon === 'k' ? { han: 'hon', hans: 'hennes', honom: 'henne' } : { han: 'han', hans: 'hans', honom: 'honom' };
}
export function fillPron(str, kon) {
  const v = pronVars(kon);
  return String(str).replace(/\{(han|hans|honom)\}/gi, (x, k) => {
    const w = v[k.toLowerCase()];
    return k === k.toUpperCase() ? w.toUpperCase() : k[0] === k[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w;
  });
}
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

// V5.31 MINISTERREGLERNA (lagen minister_rules, laws511/part25.js): vem som får bli minister.
// → { id, minAge, young, crony, loy, corrupt, bought, edu, lot, txt } (startlagen = inga regler)
export function ministerRule(nation) {
  const id = nation?.laws?.minister_rules || null;
  return { id, ...(MINISTER_RULES[id] || {}) };
}
// får regeringen ha ministrar under 30? (lagen kan sätta en lägsta ålder)
export const youngAllowed = (nation) => !((ministerRule(nation).minAge || 0) > GENZ.ageMax) && (ministerRule(nation).young ?? 1) > 0;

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
function traitsOf(m) { return (m?.traits || []).map((t) => TRAITS[t]).filter(Boolean); }
// kompetensen: utbildning × yrke × talang × egenskaper (0,5–2)
export function competence(m, post) {
  let c = (EDU[m?.edu ?? 2]?.comp ?? 1) * fieldFit(m, post) * (m?.tal ?? 1);
  for (const T of traitsOf(m)) if (T.eff) c *= T.eff;
  // V3: kön, ålder och ideologi (profileOf)
  const g = ageGroup(m), kon = konOf(m);
  if (g === 'vuxen' && kon === 'm') c *= 1.05;
  if (g === 'gammal' && kon === 'm') c *= 1.08;
  if (EXTREME.has(m?.ideo)) c *= 1.08;
  return clamp(c, 0.5, 2);
}
// inlärningstakten: utbildning × ålder × yrke × egenskaper
export function xpRate(m, post) {
  const a = m?.age ?? 50;
  let r = (EDU[m?.edu ?? 2]?.xp ?? 1) * (a < 35 ? 1.3 : a < 50 ? 1.1 : a < 65 ? 1 : 0.8) * (fieldFit(m, post) > 1 ? 1.25 : 1);
  for (const T of traitsOf(m)) if (T.xp) r *= T.xp;
  if (m?.corrupt > 0.1) r *= 0.8;
  if (isGenz(m)) r *= GENZ.xp * ungOf(m).xp;      // V2: de unga levlar mycket snabbare (V3: killarna ännu fortare)
  if (moodOf(m) === 'glad') r *= 1.1;
  return clamp(r, 0.4, 9);
}
// V2: nivåns kraft — de unga får 30 % mer av varje nivå
export function levelMultOf(m) {
  const b = levelMult(levelOf(m));
  return isGenz(m) ? 1 + (b - 1) * GENZ.level : b;
}
// V2: allt som avgör hur mycket av postens effekt ministern ger (kabinettet och kortet läser samma)
export function ministerMult(nation, m, post) {
  if (!m || (m.off || 0) > 0) return 0;             // ledig: departementet står still
  const crook = m.bought ? -0.25 : 1 - 0.35 * clamp(m.corrupt || 0, 0, 1);
  return clashEff(clashOf(nation, m)) * levelMultOf(m) * competence(m, post) * crook * moodEff(m) * loyEff(m);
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
  if (m.kon !== 'k' && m.kon !== 'm') m.kon = konOf(m);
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
  // V2: generation, humör, lojalitet, ledighet och senaste samtalet
  m.gen ||= genOf(Math.floor(m.age));
  m.hum ??= MOOD_BASE;
  m.kansla ??= null;
  m.loy ??= 45 + Math.floor(r() * 35);
  m.off ??= 0;
  m.talk ??= -999;
  m.leave ??= -999;
  m.v = MIN_V;
  return m;
}

// ---------- kandidaterna ----------
// ctx = { demo: demokratiindex 0–10, day } → n kandidater till posten, olika ideologier och bakgrunder
// V2: ctx.young = bara unga (18–29). Annars är ungefär var tredje ung, och minst en i varje lista.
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
  // V5.31: ministerreglerna — lägsta ålder, andelen unga, partibroilrar, lottade
  const R = ministerRule(nation);
  const minAge = Math.max(30, R.minAge || 0), yMul = R.young ?? 1, yOk = youngAllowed(nation);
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
    // V2: ung (18–29)?
    const young = yOk && (ctx.young || r() < GENZ.share * yMul || (yMul >= 1 && i === n - 1 && !out.some(isGenz)));
    // yrket: mest de som passar posten; i ofria länder fler partibroilrar och kändisar
    const crony = clamp((5 - demo) / 5, 0, 1);
    let field = r() < 0.55 ? pick(P.fields, r) : r() < crony * 0.6 ? pick(['partibroiler', 'officer', 'kandis'], r) : pick(FIELD_IDS, r);
    if (young && r() < 0.45) field = pick(YOUNG_FIELDS, r);
    if (R.crony && r() < R.crony) field = 'partibroiler';
    if (R.lot) field = pick(FIELD_IDS, r);              // lottad: vilket yrke som helst
    if (!young && YOUTH_ONLY.has(field)) field = pick(P.fields.filter((f) => !YOUTH_ONLY.has(f)), r) || 'partibroiler';
    const eduBias = { lakare: 2, forskare: 2.5, jurist: 1.6, ekonom: 1.3, ingenjor: 1.2, diplomat: 1.3, larare: 1, officer: 0.6, polis: 0.3, journalist: 0.8, foretagare: 0.4,
      fack: 0, bonde: -0.6, aktivist: 0.2, kandis: -0.8, prast: 0.9, partibroiler: 0.3, influencer: -0.6, idrott: -0.4, student: 0.6, esport: -0.5 }[field] ?? 0.5;
    const age = young ? GENZ.ageMin + Math.floor(r() * (GENZ.ageMax - GENZ.ageMin + 1)) : Math.round(clamp(minAge + (r() + r() + r()) / 3 * (79 - minAge), minAge, 79));
    // de unga har inte hunnit läsa så länge: 18–21 högst gymnasium, 22–24 kandidat, 25–27 master
    const eduCap = age < 22 ? 1 : age < 25 ? 2 : age < 28 ? 3 : 5;
    const edu = R.lot ? Math.floor(r() * (eduCap + 1))
      : clamp(Math.round(1.6 + eduBias + (r() - 0.5) * 2.4 - crony * 0.6 + (R.edu || 0)), 0, eduCap);
    const traits = [];
    const nt = r() < (young ? 0.1 : 0.25) ? 0 : r() < (young ? 0.55 : 0.75) ? 1 : 2;
    // V2: dragen väljs med vikt — de unga får oftare kaxig, trotsig, lättkränkt, viral …
    const tw = TRAIT_IDS.map((t) => (young ? TRAITS[t].gz || 0.6 : TRAITS[t].gz ? 0.5 : 1));
    const tsum = tw.reduce((a, b) => a + b, 0);
    for (let guard = 0; traits.length < nt && guard < 50; guard++) {
      let x = r() * tsum, k = 0;
      while (k < tw.length - 1 && x > tw[k]) { x -= tw[k]; k++; }
      const tr = TRAIT_IDS[k];
      if (traits.includes(tr) || (tr === 'hederlig' && traits.includes('girig')) || (tr === 'girig' && traits.includes('hederlig'))
        || (tr === 'stadig' && traits.includes('lattkrankt')) || (tr === 'lattkrankt' && traits.includes('stadig'))) continue;
      traits.push(tr);
    }
    // V5.38: namnet efter hemlandets del av världen (70 %), grannar och minoriteter (15 %) och hela världen (15 %)
    let name, rolled = null;
    for (let k = 0; k < 20; k++) {
      if (ctx.home != null || r() < 0.85) {
        rolled = rollName(ctx.home, r, { young, youngList: FIRST_YOUNG, hon: HON });
        name = `${rolled.first} ${rolled.last}`;
      } else { rolled = null; name = `${pick(young ? FIRST_YOUNG : FIRST, r)} ${pick(LAST, r)}`; }
      if (!used.has(name)) break;
    }
    used.add(name);
    // erfarenheten: äldre och partibroilrar har suttit förut
    const exp = Math.max(0, (age - 30) / 46) * (field === 'partibroiler' ? 1.6 : 1) * (0.4 + r());
    const startLv = clamp(1 + Math.floor(exp * 4.5), 1, 7);
    const [tlo, thi] = young ? GENZ.tal : [0.85, 1.15];
    const kon = rolled ? rolled.kon : HON.has(name.split(' ')[0]) ? 'k' : 'm';
    const [llo, lhi] = young ? UNG[kon].loy : [35, 85];   // V3: unga tjejer lojalare, unga killar spretar
    let loy = llo + r() * (lhi - llo);
    for (const t of traits) loy += TRAITS[t].loy || 0;
    loy += R.loy || 0;
    const m = {
      v: MIN_V, id: 'm' + Math.floor(r() * 1e9).toString(36), n: name, first: name.split(' ')[0], kon, ideo, field, edu, age,
      tal: Math.round((tlo + r() * (thi - tlo)) * 100) / 100,
      int: Math.round(clamp(55 + (r() - 0.5) * 80 - crony * 15, 3, 97)),
      cha: Math.round(clamp(50 + (r() - 0.5) * 90 + (field === 'kandis' || field === 'influencer' ? 30 : 0) + (young ? 10 : 0), 3, 99)),
      traits, xp: xpFor(young ? 1 : startLv), corrupt: 0, bought: null, exposed: false, scandals: 0, since: ctx.day || 0,
      gen: genOf(age), hum: Math.round(young ? 55 + r() * 35 : 50 + r() * 30), kansla: null, loy: Math.round(clamp(loy, 5, 100)),
      off: 0, talk: -999, leave: -999,
    };
    // en skandalomsusad eller girig kandidat kan redan vara på glid
    if (integrity(m) < 25 && r() < 0.3) m.corrupt = 0.2;
    out.push(m);
  }
  return out;
}
// priset för att tillsätta: grundpriset + 6 per nivå ministern redan har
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
  // V2: en 2000-talist i regeringen
  if (isGenz(m) && !out.text) {
    if (demo >= 4) { out.approval += 1; out.debate = true; out.text = `${Math.floor(m.age)} ÅR GAMMAL MINISTER \u{2014} DE UNGA JUBLAR, DE ÄLDRE SUCKAR`; }
    else out.text = 'PARTIETS UNGA STJÄRNA FÅR EN POST \u{2014} VETERANERNA HÖJER ÖGONBRYNEN';
  }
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
    // korrupt: gör ett sämre jobb · uppköpt: saboterar (en fjärdedel åt fel håll) · V2: humör, lojalitet, ledig
    const mult = ministerMult(nation, m, post);
    for (const [k, v] of Object.entries(def.mods)) add(k, Math.round(v * mult));
    for (const T of traitsOf(m)) for (const [k, v] of Object.entries(T.mods || {})) add(k, v);
    if (clash >= 2) add('unrest', clash * 2);      // en minister på tvärs skapar oro
    if (MOODS[moodOf(m)].unrest) add('unrest', MOODS[moodOf(m)].unrest);   // V2: en arg minister märks
    if (ageGroup(m) === 'gammal' && konOf(m) === 'k') add('stability', 1);  // V3: KLOK
    if (EXTREME.has(m.ideo) && clash >= 1) add('unrest', 1);                // V3: YTTERLIGHET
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
  if ((m.off || 0) > 0) return 0;
  const v = Math.min(20, 1.2 * levelMultOf(m) * competence(m, 'foreign') * eff * moodEff(m) * loyEff(m));
  return m.bought ? -v / 2 : v * (1 - 0.4 * (m.corrupt || 0));
}

// ---------- tiden: åldern, erfarenheten och frestelserna ----------
// En dag: erfarenhet och ålder → [{ post, m, from, to }] för de som gått upp en nivå
export function ministerDay(nation, yearDays = 120) {
  const ups = [];
  for (const [post, m] of Object.entries(nation?.cabinet || {})) {
    if (!m) continue;
    const before = levelOf(m);
    if ((m.off || 0) > 0) m.off--;                    // V2: ledig — ingen erfarenhet i dag
    else m.xp = (m.xp || 0) + xpRate(m, post);
    // V5.38 (Carl 12-20): ministrarna åldras fem gånger långsammare än spelets år
    m.age = (m.age ?? 50) + 1 / (yearDays * AGE_SLOW);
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
  const R = ministerRule(nation);   // V5.31: ministerreglerna (öppna böcker gör mutor svårare, familjen lättare)
  for (const [post, m] of Object.entries(nation?.cabinet || {})) {
    if (!m) continue;
    const lv = levelOf(m), hon = integrity(m);
    // makt korrumperar: högre nivå, lägre heder, ofriare land
    // V2: de unga frestas mycket lättare, och en sur eller kränkt minister säljer sig lättare
    const young = isGenz(m), bad = isBad(m) ? 1.3 : 1;
    const careful = ageGroup(m) === 'vuxen' && konOf(m) === 'k' ? 0.8 : 1;   // V3: NOGGRANN
    const pc = 0.006 * (1 + 0.1 * lv) * (1.6 - hon / 100) * demoF * corrF * (young ? GENZ.corrupt : 1) * bad * (R.corrupt ?? 1) * careful;
    if ((m.corrupt || 0) < 0.95 && r() < pc) {
      m.corrupt = Math.min(1, (m.corrupt || 0) + 0.25);
      out.push({ post, m, what: 'corrupt' });
    }
    const pb = 0.003 * (1 + 0.08 * lv) * (1.5 - hon / 100) * demoF * (ctx.coldWar ? 1.6 : 1) * (young ? GENZ.bought * ungOf(m).bought : 1) * bad
      * (1.5 - clamp(m.loy ?? 60, 0, 100) / 100)   // V2: en trogen minister är svårare att köpa
      * (R.bought ?? 1);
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
  // KABINETTET V2
  genz: (m) => isGenz(m),
  ungsur: (m) => isGenz(m) && isBad(m),
  ungglad: (m) => isGenz(m) && moodOf(m) === 'glad',
  ungkorrupt: (m) => isGenz(m) && (m.corrupt || 0) > 0.15 && !m.bought,
  ungtrogen: (m) => isGenz(m) && (m.loy ?? 60) >= 80,
  glad: (m) => moodOf(m) === 'glad',
  sur: (m) => isBad(m),
  krankt: (m) => moodOf(m) === 'krankt',
  arg: (m) => moodOf(m) === 'arg',
  ledsen: (m) => moodOf(m) === 'ledsen',
  trogen: (m) => (m.loy ?? 60) >= 80,
  illojal: (m) => (m.loy ?? 60) < 35,
  viral: (m) => m.field === 'influencer' || m.traits?.includes('viral') || (isGenz(m) && (m.cha ?? 50) >= 75),
  ledig: (m) => (m.off || 0) > 0,
  // KABINETTET V3: kön × de unga, och de djupa känslorna
  ungkille: (m) => isGenz(m) && konOf(m) === 'm',
  ungtjej: (m) => isGenz(m) && konOf(m) === 'k',
  djup: (m) => isDeep(m),
  rasande: (m) => moodOf(m) === 'rasande',
  forkrossad: (m) => moodOf(m) === 'forkrossad',
  djupkrankt: (m) => moodOf(m) === 'djupkrankt',
  ungtjejdjup: (m) => isGenz(m) && konOf(m) === 'k' && isDeep(m),
  ungtjejtrogen: (m) => isGenz(m) && konOf(m) === 'k' && (m.loy ?? 60) >= 80,
  ungkilleillojal: (m) => isGenz(m) && konOf(m) === 'm' && (m.loy ?? 60) < 55,
  // V5.38: den nya känslan
  pinsam: (m) => moodOf(m) === 'pinsam' || moodOf(m) === 'jattepinsam',
  jattepinsam: (m) => moodOf(m) === 'jattepinsam',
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

// ---------- KABINETTET V2: humöret och buset, dag för dag ----------
// Små pinsamheter som inte blir en hel händelse — en notis, en rubrik och lite opinion.
// [text, opinion ±, humör ±, sak] — {fornamn} och {post} fylls i. Familjevänligt: pinsamt, aldrig elakt.
// sak = nyckeln till följdens egna val i minister-fallout.js (BUS_CHOICES), måste vara unik.
export const BUS = [
  ['{fornamn} svarade «ok boomer» på en fråga i riksdagen', -1, 5, 'okboomer'],
  ['{fornamn} filmade en dans i departementets korridor. Fyra miljoner visningar', 1, 10, 'dans'],
  ['{fornamn} kallade budgeten «lowkey mid» i en intervju', -1, 0, 'lowkey'],
  ['{fornamn} kom till regeringsmötet i pyjamasbyxor och sa att det var «en vibe»', -1, 0, 'pyjamas'],
  ['{fornamn} råkade gilla ett elakt inlägg om sin egen chef', -1, -5, 'gilla'],
  ['{fornamn} skrev «no cap» i ett officiellt pressmeddelande', -1, 0, 'nocap'],
  ['{fornamn} lämnade ett möte för att «ta en mental hälsodag»', -1, 10, 'halsodag'],
  ['{fornamn} startade en livestream från tjänstebilen och glömde stänga av den', -1, 0, 'livestream'],
  ['{fornamn} fick 200 000 nya följare efter ett klipp om pensionerna', 1, 10, 'foljare'],
  ['{fornamn} bytte departementets logga till en katt i solglasögon. Över natten', -1, 5, 'kattlogga'],
  ['{fornamn} svarade på en kritisk ledare med enbart emojis', -1, -5, 'emojis'],
  ['{fornamn} somnade under ett tal och vaknade med «rizz» skrivet i sitt protokoll', -1, -5, 'rizz'],
  ['{fornamn} lade upp en bild från ett hemligt möte. Med geotagg', -2, -5, 'geotagg'],
  ['{fornamn} förklarade inflationen med ett kortspel på nätet. Lärarna jublar', 1, 5, 'kortspel'],
  ['{fornamn} blev ledsen av en kommentar och la ut en svartvit bild med texten «ok.»', -1, -15, 'svartvit'],
  ['{fornamn} lovade gratis wifi i hela landet i en story. Det fanns inget beslut', -1, 0, 'wifilofte'],
  ['{fornamn} skrev «slay» under statsbudgeten på regeringens konto', -1, 5, 'slay'],
  ['{fornamn} kom försent för att {han} «tappade bort sina airpods i taxin»', -1, -5, 'airpods'],
  ['{fornamn} fick en hel skolklass att börja läsa nyheter. Rektorn skickade blommor', 1, 10, 'skolklass'],
  ['{fornamn} döpte om sitt departements wifi till «Fråga inte om budgeten»', -1, 0, 'wifinamn'],
  ['{fornamn} vägrade svara i telefon: «ring inte, sms:a»', -1, 0, 'smsainte'],
  ['{fornamn} köpte kaffe till hela riksdagen med en rabattkod från sin egen sponsor', -1, 5, 'sponsorkod'],
  ['{fornamn} använde en hel presskonferens till att recensera regeringens kantin', -1, 5, 'kantin'],
  ['{fornamn} blev kränkt när ambassadören kallade {honom} «lilla vännen»', 0, -15, 'lillavannen'],
  ['{fornamn} skrev ett sms om dig till dig själv. Av misstag', -1, -10, 'smsmiss'],
  ['{fornamn} gjorde en meme om oppositionen som blev viral. Oppositionen skrattar inte', 1, 5, 'meme'],
  ['{fornamn} satt med solglasögon inomhus under hela budgetmötet', -1, 0, 'solglas'],
  ['{fornamn} fixade ett it-fel som statens konsulter jobbat med i tre år. På en lunch', 1, 10, 'itfel'],
  ['{fornamn} frågade på ett toppmöte om någon hade en laddare', -1, 0, 'laddare'],
  ['{fornamn} fick en ung publik att rösta i ett fyllnadsval. Valdeltagandet sköt i höjden', 2, 10, 'fyllnadsval'],
];
// KABINETTET V3: de unga tjejernas pinsamheter (blandas med BUS). Samma format: [text, opinion ±, humör ±, sak].
export const PINSAM = [
  ['{fornamn} började gråta i direktsänd tv när en reporter frågade om budgeten', -1, -10, 'grattv'],
  ['{fornamn} råkade skicka en röstanteckning om sin pojkvän till hela regeringens gruppchatt', -1, -15, 'rostmemo'],
  ['{fornamn} snubblade på röda mattan inför kungen. Klippet har en remix', -1, -10, 'snubbla'],
  ['{fornamn} kallade den franske presidenten «bestie» i ett officiellt brev', -1, 5, 'bestie'],
  ['{fornamn} lade upp en selfie från krisrummet med texten «stressad men söt»', -2, 0, 'krisselfie'],
  ['{fornamn} fick hicka under hela talet om försvarsbudgeten', -1, -5, 'hicka'],
  ['{fornamn} glömde stänga av filtret med kattöron under ett videomöte med NATO', -1, -10, 'kattoron'],
  ['{fornamn} bad oppositionen om ursäkt så många gånger att de till slut bad om ursäkt tillbaka', 1, 5, 'ursakter'],
  ['{fornamn} lämnade riksdagen gråtande efter en elak fråga. Folk skickar blommor', 1, -10, 'gratriksdag'],
  ['{fornamn} lade upp en lång text om sina känslor. Den blev årets mest delade', 1, 10, 'kanslotext'],
  ['{fornamn} skrev «puss» i slutet av ett mejl till finansmarknaden', -1, 0, 'puss'],
  ['{fornamn} fnissade sig igenom hela minnesstunden och fick gå ut', -2, -10, 'fnissa'],
];
// KABINETTET V3: de unga killarnas impulsiva tabbar. money = dagar av rikets inkomst (minus = kostar),
// approval/stability = nationsvärden, rel = relationen till ett slumpat land, pp = politisk makt. k = sak (minister-fallout.js).
export const IMPULS = [
  { k: 'sportbil', t: '{fornamn} köpte en sportbil till departementet med statens kort. «Det är för representation»', money: -4, approval: -1 },
  { k: 'frihandel', t: '{fornamn} lovade ett frihandelsavtal i en direktsändning. Ingen annan i regeringen visste om det', rel: 8, pp: -6 },
  { k: 'armbrytning', t: '{fornamn} utmanade oppositionsledaren på armbrytning i riksdagen. Och förlorade', approval: -2 },
  { k: 'avtal300', t: '{fornamn} skrev under ett avtal på 300 sidor utan att läsa det', money: -6 },
  { k: 'pressavd', t: '{fornamn} avskedade hela sin pressavdelning i en story. Och anställde dem igen dagen efter', stability: -1, pp: -3 },
  { k: 'grannland', t: '{fornamn} flög till ett grannland för att «fixa saken själv». Det blev en diplomatisk incident', rel: -10 },
  { k: 'aktie', t: '{fornamn} satsade en del av departementets budget på en aktie {han} läst om. Den steg', money: 5, approval: -1 },
  { k: 'krypto', t: '{fornamn} satsade en del av departementets budget på ett kryptomynt. Det heter nu noll', money: -5, approval: -1 },
  { k: 'motorcykel', t: '{fornamn} körde ikapp med polisens motorcyklar på motorvägen. Polisen vann', approval: -1, stability: -1 },
  { k: 'strejkpizza', t: '{fornamn} löste en strejk på en natt med pizza och ett handslag. Facket är förvånat', approval: 2, stability: 1 },
  { k: 'servett', t: '{fornamn} lade fram ett lagförslag skrivet på en servett. Det var faktiskt bra', pp: 6 },
  { k: 'fallskarm', t: '{fornamn} hoppade fallskärm till invigningen av en bro. Missade bron', approval: -1 },
  { k: 'bio', t: '{fornamn} bjöd hela landets gymnasieelever på bio för att fira en siffra i statistiken', money: -3, approval: 2 },
  { k: 'isbrytare', t: '{fornamn} döpte en isbrytare till «Båtig McBåtface» utan att fråga någon', approval: 1, pp: -2 },
  { k: 'toppmote', t: '{fornamn} gick ut ur ett toppmöte för att {han} «inte gillade stämningen»', rel: -6, approval: -1 },
];
// 5.39 (Carl 12-21): en tabbe som går bra blir en notis, en dålig blir en händelse med egna val (minister-fallout.js)
export function impulsGood(x) {
  return (x.approval || 0) + (x.money || 0) / 3 + (x.pp || 0) / 4 + (x.stability || 0) + (x.rel || 0) / 8 > 0;
}
// KABINETTET V3: sabotaget med flit (rasande, förkrossad eller djupt kränkt). main.js lägger på verkan.
//  money = dagar av rikets inkomst som försvinner · myn = en myndighets budget sänks · leak = dina filer läcker
//  rel = ett land blir förolämpat · pp = politisk makt · strejk = ministern lämnar jobbet i dagar
export const SABOTAGE = {
  myndighet: { icon: '\u{1F4B8}', t: 'Din {post} {fornamn} tog bort hälften av budgeten för {myndighet} och förde över pengarna till sig själv', money: -3, myn: true, corrupt: 0.3 },
  kassan: { icon: '\u{1F4B0}', t: 'Din {post} {fornamn} flyttade pengar ur statskassan till ett konto ingen hittar', money: -8, corrupt: 0.25 },
  lacka: { icon: '\u{1F4C2}', t: 'Din {post} {fornamn} skickade dina personliga filer till public service. De läste upp allt i kvällsnyheterna', approval: -5, stability: -2, leak: true },
  utrikes: { icon: '\u{1F30D}', t: 'Din {post} {fornamn} ringde ambassadören från {land} och läste upp vad du sagt om landet i förtroende. På högtalare', rel: -18 },
  papper: { icon: '\u{1F5D1}\u{FE0F}', t: 'Din {post} {fornamn} makulerade alla papper till din nästa reform. Allt måste göras om', pp: -15 },
  strejk: { icon: '\u{1F6AA}', t: 'Din {post} {fornamn} gick hem mitt på dagen och slutade svara. Departementet står still', strejk: 12, approval: -1 },
  intervju: { icon: '\u{1F3A4}', t: 'Din {post} {fornamn} gav en lång intervju om hur det egentligen är att jobba för dig', approval: -4, unrest: 2 },
};
export const SABOTAGE_IDS = Object.keys(SABOTAGE);
// En dag: humöret svänger, ledigheten tickar och de unga busar. → { bus: [{ post, m, text, approval }], swings: [{ post, m, mood }] }
//  V3: + sab: [{ post, m, kind, mood }] (sabotage) och impuls: [{ post, m, text, money, approval, … }]
// ctx = { day, tamed }  (tamed: dagar efter TILLRÄTTAVISA busar ministern hälften så ofta)
export function ministerMood(nation, ctx = {}, r = Math.random) {
  const out = { bus: [], swings: [], sab: [], impuls: [] };
  const day = ctx.day || 0;
  for (const [post, m] of Object.entries(nation?.cabinet || {})) {
    if (!m || !POSTS[post]) continue;
    const young = isGenz(m), before = moodOf(m), U = ungOf(m);
    m.hum ??= MOOD_BASE;
    // tillbaka mot det normala (ledig: snabbare)
    const rec = (young ? GENZ.recover : 1) + ((m.off || 0) > 0 ? 3 : 0);
    const gap = MOOD_BASE - m.hum;
    m.hum += Math.sign(gap) * Math.min(Math.abs(gap), rec);
    // svängningen: lättkränkta och unga oftare
    const swing = (young ? GENZ.swing * U.swing : 0.012) * Math.min(2, volOf(m) / (young ? GENZ.vol : 1));
    if (r() < swing) {
      if (r() < 0.55) {
        const [lo, hi] = young ? GENZ.dip : [5, 15];
        const k = young ? (r() < 0.35 ? 'krankt' : r() < 0.4 ? 'sur' : r() < 0.5 ? 'arg' : 'ledsen') : pick(BAD_MOODS, r);
        moodShift(m, -(lo + r() * (hi - lo)) / (young ? GENZ.vol : 1), k, r);   // volOf tar redan med åldern
      } else m.hum = clamp(m.hum + 10 + r() * 20, 0, 100);
    }
    if (moodOf(m) !== before) out.swings.push({ post, m, mood: moodOf(m) });
    if (!m.kansla && m.hum < 45) m.kansla = 'sur';
    if (m.hum >= 45) m.kansla = null;              // humöret har vänt — känslan släpper
    // buset
    if ((m.off || 0) > 0) continue;
    // V3: sabotaget — rasande, förkrossad eller djupt kränkt kan ministern skada dig med flit
    if (isDeep(m)) {
      const loy = clamp(m.loy ?? 60, 0, 100);
      let ps = 0.008 * (young ? U.sab : 1) * (loy < 35 ? 2 : loy >= 85 ? 0.5 : 1) * (day < (m.tamed || 0) ? 0.5 : 1);
      if (r() < Math.min(0.05, ps)) {
        const kind = pick(SABOTAGE_IDS.filter((k) => !SABOTAGE[k].need || SABOTAGE[k].need(m)), r);
        out.sab.push({ post, m, kind, mood: moodOf(m) });
        m.hum = clamp(m.hum + 18, 0, 100);   // hämnden lättar
        loyShift(m, -8);
        continue;
      }
    }
    // V3: de unga killarnas impulsiva tabbar
    if (young && r() < U.impuls * (day < (m.tamed || 0) ? 0.5 : 1)) {
      const it = pick(IMPULS, r);
      out.impuls.push({ post, m, ...it, key: it.k, text: fillPron(it.t.replace(/\{fornamn\}/g, m.first || m.n).replace(/\{post\}/g, POSTS[post].sv), konOf(m)) });
      m.xp = (m.xp || 0) + 5;
      continue;
    }
    const gaffe = traitsOf(m).some((T) => T.gaffe);
    let p = young ? GENZ.bus * U.bus * (gaffe ? 1.5 : 1) : gaffe ? 0.0015 : 0;
    if (isBad(m)) p *= 1.5;
    if (day < (m.tamed || 0)) p *= 0.5;
    if (p && r() < p) {
      const fromPinsam = young && konOf(m) === 'k' && r() < 0.5;
      const [t, a, h, key] = pick(fromPinsam ? PINSAM : BUS, r);   // key = vilken sak (minister-fallout.js har egna val per sak)
      // V5.38: en tabbe inför alla gör ministern PINSAM (och VÄLDIGT PINSAM när humöret redan är lågt)
      if (h < 0) moodShift(m, h * 1.4, fromPinsam || a < 0 ? 'pinsam' : 'krankt', r);
      else if (a < 0 && !m.traits?.includes('kaxig')) moodShift(m, -(6 + r() * 10), 'pinsam', r);
      else if (h) m.hum = clamp(m.hum + h, 0, 100);
      out.bus.push({ post, m, approval: a, key, text: fillPron(t.replace(/\{fornamn\}/g, m.first || m.n).replace(/\{post\}/g, POSTS[post].sv), konOf(m)) });
    }
  }
  return out;
}

// ---------- KABINETTET V2: samtalen ----------
// Ett samtal per minister var TALK_COOLDOWN:e dag. GE LEDIGT kostar inget men ministern gör ingenting i LEAVE_DAYS.
export const TALK = {
  peppa: { name: 'PEPPA', icon: '\u{1F4AA}', pp: 2, desc: 'Beröm och uppmuntran. Humöret upp, lite erfarenhet. Den kaxiga himlar med ögonen ibland.' },
  skarp: { name: 'TILLRÄTTAVISA', icon: '\u{261D}\u{FE0F}', pp: 2, desc: 'Skärp dig! Mindre bus och fusk i två månader, men humöret sjunker — de unga blir lätt kränkta.' },
  fika: { name: 'SAMTAL', icon: '\u{2615}', pp: 1, desc: 'En fika på tu man hand. Lojaliteten upp, och ibland får du höra något du borde veta.' },
  ledig: { name: 'GE LEDIGT', icon: '\u{1F3D6}\u{FE0F}', pp: 0, desc: 'Tio dagar ledigt: humöret blir bra, men departementet står still.' },
};
export const TALK_IDS = Object.keys(TALK);
export const TALK_COOLDOWN = 12;
export const LEAVE_DAYS = 10;
export const LEAVE_COOLDOWN = 45;
// Kan man prata med ministern nu? → null eller skälet (VERSALER)
export function talkBlocked(m, kind, day = 0) {
  if (!m || !TALK[kind]) return 'FINNS INTE';
  if ((m.off || 0) > 0) return `LEDIG ${m.off} DAGAR TILL`;
  if (kind === 'ledig' && day - (m.leave ?? -999) < LEAVE_COOLDOWN) return `LEDIG IGEN OM ${LEAVE_COOLDOWN - (day - m.leave)} D`;
  if (kind !== 'ledig' && day - (m.talk ?? -999) < TALK_COOLDOWN) return `OM ${TALK_COOLDOWN - (day - m.talk)} D`;
  return null;
}
// Samtalet: ändrar ministern och ger { text, good, approval, unrest, xp, reveal } (main.js lägger på opinionen)
export function talkTo(m, kind, ctx = {}, r = Math.random) {
  const day = ctx.day || 0, young = isGenz(m), name = (m.first || m.n || 'MINISTERN').toUpperCase();
  const tr = (t) => m.traits?.includes(t);
  const out = { text: '', good: true, approval: 0, unrest: 0, xp: 0, reveal: false };
  if (kind === 'ledig') {
    m.off = LEAVE_DAYS; m.leave = day;
    m.hum = clamp((m.hum ?? MOOD_BASE) + 30, 0, 100); m.kansla = null;
    loyShift(m, young ? 6 : 3);
    if (young && r() < 0.25) { out.approval = -1; out.good = false; out.text = `${name} ÄR LEDIG \u{2014} OCH LÄGGER UT BADBILDER MITT I KRISEN. FOLK UNDRAR VAD REGERINGEN HÅLLER PÅ MED`; }
    else out.text = `${name} TAR ${LEAVE_DAYS} DAGARS LEDIGHET OCH KOMMER TILLBAKA PIGG`;
    return out;
  }
  m.talk = day;
  if (kind === 'peppa') {
    if (tr('kaxig') && r() < 0.3) { m.hum = clamp((m.hum ?? MOOD_BASE) + 4, 0, 100); out.good = false; out.text = `${name} HIMLAR MED ÖGONEN: «OKEJ, TACK, ANTAR JAG»`; return out; }
    m.hum = clamp((m.hum ?? MOOD_BASE) + (young ? 30 : 18), 0, 100);
    if (m.hum >= 45) m.kansla = null;
    out.xp = young ? 12 : 6; m.xp = (m.xp || 0) + out.xp;
    loyShift(m, young ? 5 : 2);
    out.text = young ? `${name} LYSER UPP OCH LÄGGER UT EN STORY: «BÄSTA CHEFEN \u{1F64C}»` : `${name} TACKAR FÖR FÖRTROENDET OCH KAVLAR UPP ÄRMARNA`;
    return out;
  }
  if (kind === 'fika') {
    loyShift(m, young ? 10 : 6);
    m.hum = clamp((m.hum ?? MOOD_BASE) + 8, 0, 100);
    if (((m.corrupt || 0) > 0.15 || m.bought) && !m.exposed && r() < (young ? 0.45 : 0.25)) {
      out.reveal = true; m.exposed = true; out.good = false;
      out.text = m.bought ? `${name} BRISTER I GRÅT ÖVER KAFFET OCH ERKÄNNER: ${String(m.bought.by).toUpperCase()} HAR KÖPT ${konOf(m) === 'k' ? 'HENNE' : 'HONOM'}` : `${name} ERKÄNNER ÖVER KAFFET ATT ${konOf(m) === 'k' ? 'HON' : 'HAN'} HAR TAGIT EMOT PENGAR`;
      return out;
    }
    out.text = young ? `${name} PRATAR I TRE TIMMAR OM ALLT \u{2014} OCH LITAR MER PÅ DIG NU` : `${name} UPPSKATTAR SAMTALET. LOJALITETEN VÄXER`;
    return out;
  }
  // skarp: tillrättavisa
  m.tamed = day + 60;
  m.int = clamp((m.int ?? 50) + 5, 0, 100);
  if ((m.corrupt || 0) > 0 && !m.bought) m.corrupt = Math.max(0, m.corrupt - 0.1);
  if (young) {
    const k = tr('lattkrankt') || r() < 0.4 ? 'krankt' : tr('trotsig') || r() < 0.4 ? 'arg' : 'ledsen';
    moodShift(m, -22, k, r);
    loyShift(m, (m.loy ?? 60) >= 80 ? -2 : -8);
    if (r() < 0.3) { out.approval = -1; out.good = false; out.text = `${name} BLIR ${MOODS[k].name} OCH LÄGGER UT EN KRYPTISK STORY: «VISSA FATTAR INTE»`; }
    else out.text = `${name} TAR DET HÅRT \u{2014} ${MOODS[k].name}, MEN LOVAR ATT SKÄRPA SIG`;
  } else {
    moodShift(m, -10, tr('trotsig') ? 'arg' : 'sur', r);
    loyShift(m, tr('trotsig') ? -6 : 2);
    out.text = `${name} TAR TILL SIG KRITIKEN. DET BLIR LUGNARE I DEPARTEMENTET`;
  }
  return out;
}

// ---------- KABINETTET V2: händelsevalen efter ideologi ----------
// Ett val med ideo: ['vanster' | 'mitten' | 'hoger' | 'auktoritar' | ideologi-id …] syns bara när din
// ideologi (eller dess led, sidogrenarna räknas till förälderns led) finns i listan.
export const IDEO_GROUPS = { vanster: 0, mitten: 1, hoger: 2, auktoritar: 3 };
export function ideoMatch(list, ideology) {
  if (!Array.isArray(list) || !list.length) return true;
  if (list.includes(ideology)) return true;
  const t = trackOf(ideology);
  return !!t && list.some((g) => IDEO_GROUPS[g] === t.track);
}
