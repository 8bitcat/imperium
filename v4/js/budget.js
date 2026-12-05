// IMPERIUM V5 — BUDGETEN (Carl): «Gör också att du nu kan reglera många fler saker, så nu ska du kunna
// bestämma: Procent skatt, Hur mycket pengar du vill lägga på särskilda områden och typ 10 andra saker»
// och «gör spelet mycket mer realistiskt».
//
// Fliken BUDGET i NATION har tre delar:
//   SKATTER     inkomstskatt, bolagsskatt, moms och kapitalskatt i procent (TAXES)
//   UTGIFTER    elva områden i procent av BNP: försvar, sjukvård, skola … bistånd (AREAS)
//   REGLERINGAR elva reglage: minimilön, pensionsålder, styrränta, arbetsvecka, värnplikt,
//               invandringskvot, barnbidrag, a-kassa, alkohol- och tobaksskatt, bensinskatt, tullar (REGS)
//
// GRUNDREGEL (balansen): allt räknas mot landets STARTLÄGE. Startvärdena är landets verkliga nivåer
// (statistiken: incometax, corptax, vat, milx, govhealth, edux, pensionx, socialx, retireage, workweek,
// tariff … och små tabeller här nedan för det som saknas). Står ett reglage kvar där det började gör det
// exakt ingenting — inga pengar, inga nationsvärden, ingen statistik. Det verkliga datat har redan landets
// politik i sig, precis som lagarna (se CLAUDE.md: «bara skillnaden mot landets STARTLÄGE flyttar måtten»).
//
// LAGARNA OCH REGLAGEN SLÅSS INTE: några lagar är ramen och reglaget finjusterar inom den (LAW_RANGE).
// Skattelagen (taxes) sätter vilket spann inkomstskatten får ligga i, bolagsskattelagen bolagsskatten,
// pensionsålderslagen pensionsåldern och så vidare. Lagen behåller sina egna effekter. Reglagets effekt
// räknas mot startvärdet KLÄMT in i lagens spann (ref = clamp(start, spann)), och reglagets värde kläms
// också (eff = clamp(värde, spann)). Byter du till 40–50 % kläms både referensen och reglaget upp till
// 35 %, så lagens effekt räknas en gång och reglaget bara för det du drar FÖRBI lagens golv. En lag som
// slår fast ett värde (pension vid 67) låser reglaget.
//
// PENGARNA: intäkterna följer en Laffer-kurva per skatt, L(t) = t · (1 - t)^e med toppen vid `peak`
// (mer skatt ger mer pengar upp till toppen, sedan mindre). Utgifterna är procent av BNP. Allt blir
// procent av BNP per år och sedan 💰 per dag: BNP per dag = bankY() / YEAR_DAYS (main.js). Ett
// underskott tömmer statskassan varje dag och lever sedan på bankens kredit (realism.js/bank.js), ett
// överskott fyller den och amorterar på statsskulden en gång i månaden (budgetMonth).
//
// EFFEKTERNA har tröghet och avtagande avkastning: nationsvärdena glider mot sitt mål (~ en månad),
// statistikens utfall (arbetslöshet, livslängd, skolresultat …) glider långsammare. Satser och anslag
// (skattesatserna, försvarsutgifter i % av BNP …) syns direkt. Nedskärningar ger missnöje (GRIEV_KINDS).
//
// Ren logik, data och fliken — main.js håller tillståndet (state.solo.budget) och kopplar in det.
import { IND, fmtInd } from './statistics.js';
import { money } from './real.js';
import { STATS } from './stats.js';
import { GRIEV_KINDS, YEAR_DAYS } from './realism.js';

export const BUDGET_V = 1;

// ---------- skatterna ----------
// mods: nationsvärden per procentenhet mot start (avtar: |d|^0,85) · now: statistik direkt per procentenhet ·
// add/mul: statistikens utfall per procentenhet (glider) · peak: Laffer-toppen i % · base: skattebasen (andel av BNP)
export const TAXES = {
  inc: { name: 'INKOMSTSKATT', sub: 'HÖGSTA SKATTESATSEN', icon: '\u{1F4BC}', min: 0, max: 90, step: 1, unit: '%', peak: 70, base: 0.77, law: 'taxes', griev: ['up', 'skatt', 0.8],
    mods: { gdp: -0.4, factory: -0.15, approval: -0.6, unrest: 0.12 },
    now: { incometax: 1 }, add: { taxevasion: 0.1, shadow: 0.06, gini: -0.08, unemp: 0.02 },
    desc: 'Skatten på lön. Högre ger staten mer — tills folk slutar jobba extra och fuskar. Toppen ligger runt 70 %.' },
  corp: { name: 'BOLAGSSKATT', sub: 'PÅ FÖRETAGENS VINSTER', icon: '\u{1F3ED}', min: 0, max: 60, step: 1, unit: '%', peak: 33, base: 0.35, law: 'corporate_tax', griev: ['up', 'ekonomi', 0.5],
    mods: { gdp: -0.35, factory: -0.5, research: -0.1 },
    now: { corptax: 1 }, add: { fdi: -0.1, invest: -0.1, gdpgrowth: -0.03, unemp: 0.02 }, mul: { newbiz: -0.01 },
    desc: 'Företagen flyttar vinsterna dit skatten är låg. Låg bolagsskatt lockar investeringar, hög driver bort dem.' },
  vat: { name: 'MOMS', sub: 'PÅ ALLT SOM KÖPS', icon: '\u{1F6D2}', min: 0, max: 40, step: 0.5, unit: '%', peak: 45, base: 0.6, griev: ['up', 'skatt', 0.8],
    mods: { approval: -0.5, qol: -0.3 },
    now: { vat: 1 }, add: { infl: 0.05, gini: 0.06, shadow: 0.05 }, mul: { foodprice: 0.006 },
    desc: 'Den stadigaste skatten — alla betalar när de handlar. Men den tar mest av dem som har minst.' },
  cap: { name: 'KAPITALSKATT', sub: 'PÅ VINSTER, RÄNTOR OCH UTDELNINGAR', icon: '\u{1F4C8}', min: 0, max: 60, step: 1, unit: '%', peak: 30, base: 0.08, griev: ['up', 'ekonomi', 0.3],
    mods: { gdp: -0.2, factory: -0.1, approval: -0.1 },
    add: { gini: -0.06, invest: -0.04, savings: -0.05 }, mul: { stockcap: -0.005 },
    desc: 'Skatten på pengar som växer. Jämnar ut — men kapitalet är det som flyttar lättast.' },
};

// ---------- utgifterna per område (% av BNP) ----------
// unit = ett stort steg i % av BNP. Effekten avtar: g = √(1 + 2r) - 1 där r = ändring / unit (nedskärningar × 1,25).
// mods/big/cut = nationsvärden per g (big bara över start, cut per steg under start, som myndigheterna).
// stat = statistikmåtten som ÄR anslaget (läggs på direkt), add/mul = utfallen per g (glider).
export const AREAS = {
  def: { name: 'FÖRSVAR', icon: '\u{1F6E1}\u{FE0F}', unit: 1, max: 15, stat: ['milx'],
    mods: { milpower: 8, readiness: 6, manpower: 3 }, big: { approval: -1 }, cut: { readiness: -2, stability: -1 }, griev: null,
    mul: { milpers: 0.12, armsexp: 0.08 },
    desc: 'Armén, flottan, flyget och allt de behöver. Natos mål är 2 % av BNP.' },
  health: { name: 'SJUKVÅRD', icon: '\u{1F3E5}', unit: 1.5, max: 15, stat: ['govhealth', 'healthx'],
    mods: { hdi: 5, qol: 5, welfare: 3, approval: 2, manpower: 1 }, cut: { unrest: 2 }, griev: 'valfard',
    add: { life: 0.5 }, mul: { infmort: -0.07, carewait: -0.15, doctors: 0.06, nurses: 0.06, matmort: -0.06 },
    desc: 'Sjukhus, vårdcentraler, läkare och mediciner. Kortare köer och längre liv.' },
  edu: { name: 'SKOLA & UTBILDNING', icon: '\u{1F393}', unit: 1, max: 12, stat: ['edux'],
    mods: { research: 5, hdi: 4, integration: 2, gdp: 1.5 }, cut: { unrest: 1 }, griev: 'valfard',
    add: { pisa: 8, literacy: 0.8, tertiary: 2.5, schoolyears: 0.3, preschool: 2 }, mul: { pupilteacher: -0.08, outofschool: -0.15, learnpov: -0.08 },
    desc: 'Förskola, skola, gymnasium och universitet. Det märks om tio år — men det märks.' },
  police: { name: 'POLIS & RÄTTSVÄSENDE', icon: '\u{1F693}', unit: 0.5, max: 6, stat: [],
    mods: { safety: 7, stability: 3, unrest: -3 }, big: { freedom: -1 }, cut: { unrest: 2 }, griev: 'trygghet',
    add: { clearance: 3, feelsafe: 3, policetrust: 2 },
    mul: { police: 0.12, response: -0.1, courtwait: -0.1, theft: -0.05, burglary: -0.06, robbery: -0.06, assault: -0.04, gangs: -0.06, drugcrime: -0.04, shootings: -0.06 },
    desc: 'Poliser, åklagare, domstolar och fängelser. Fler uppklarade brott och tryggare gator.' },
  social: { name: 'VÄLFÄRD & SOCIALFÖRSÄKRING', icon: '\u{1F91D}', unit: 2, max: 30, stat: ['socialx'],
    mods: { welfare: 8, qol: 3, approval: 3, unrest: -3 }, big: { gdp: -1.2 }, cut: { unrest: 3, approval: -2 }, griev: 'valfard',
    add: { gini: -1 }, mul: { poverty: -0.12, natpov: -0.1, homeless: -0.1 },
    desc: 'Sjukpenning, försörjningsstöd, bostadsbidrag och föräldrapenning. Ett skyddsnät under alla.' },
  pension: { name: 'PENSIONER', icon: '\u{1F475}', unit: 2, max: 25, stat: ['pensionx', 'socialx'],
    mods: { welfare: 3, approval: 4, stability: 1 }, big: { gdp: -1 }, cut: { approval: -2, unrest: 2 }, griev: 'valfard',
    add: { happiness: 0.04 }, mul: { poverty: -0.04 },
    desc: 'De äldre röstar flitigast. Generösa pensioner är populära — och dyra när folket blir äldre.' },
  infra: { name: 'INFRASTRUKTUR', icon: '\u{1F6E3}\u{FE0F}', unit: 1, max: 12, stat: [], invest: 0.8,
    mods: { gdp: 4, factory: 4, qol: 1.5, income: 1.5 }, cut: { gdp: -1 }, griev: null,
    add: { lpi: 0.1, commute: -2, gdpgrowth: 0.12, broadband: 1 }, mul: { traffic: -0.06, rail: 0.05, elecloss: -0.08 },
    desc: 'Vägar, järnvägar, hamnar, elnät och bredband. Varorna och folket kommer fram.' },
  research: { name: 'FORSKNING', icon: '\u{1F52C}', unit: 0.4, max: 5, stat: ['rnd'],
    mods: { research: 9, gdp: 1.5 }, griev: null,
    add: { hitech: 0.8 }, mul: { patents: 0.12, researchers: 0.1, articles: 0.1 },
    desc: 'Statens pengar till universitet och forskningsråd. Mer forskning ger fler uppfinningar.' },
  env: { name: 'MILJÖ & KLIMAT', icon: '\u{1F333}', unit: 0.4, max: 5, stat: [],
    mods: { qol: 3, hdi: 1 }, big: { factory: -1 }, cut: { qol: -1.5 }, griev: 'miljo',
    add: { protected: 1.5, renewelec: 2, renew: 1.2, forest: 0.3 }, mul: { co2: -0.05, pm25: -0.08, airdeath: -0.06 },
    desc: 'Naturreservat, rening, sol och vind. Renare luft och lägre utsläpp.' },
  culture: { name: 'KULTUR & FRITID', icon: '\u{1F3AD}', unit: 0.4, max: 5, stat: [],
    mods: { integration: 2, qol: 2, ideopower: 1.5, approval: 1 }, cut: { approval: -0.5 }, griev: null,
    add: { happiness: 0.05 }, mul: { tourists: 0.05, youthcrime: -0.04 },
    desc: 'Museer, bibliotek, idrott, teatrar och fritidsgårdar. Ett land att vara stolt över.' },
  aid: { name: 'BISTÅND', icon: '\u{1F30D}', unit: 0.3, max: 3, stat: [],
    mods: { polpower: 3, ideopower: 2, justtime: 4 }, big: { approval: -0.5 }, griev: null,
    mul: { asylum: -0.03 },
    desc: 'Pengar till fattigare länder. Ger anseende i världen — och gör det svårare att motivera krig. FN:s mål är 0,7 % av BNI.' },
};

// ---------- regleringarna ----------
// per = ett steg (i reglagets enhet). Nationsvärdena avtar (|steg|^0,85), statistiken är linjär.
// money: vad ett steg gör med statens pengar i % av BNP (rev = intäkt, spend = utgift) — eller en egen formel.
export const REGS = {
  minwage: { name: 'MINIMILÖN', sub: '% AV MEDELLÖNEN', icon: '\u{1F4B5}', min: 0, max: 90, step: 5, unit: '%', per: 10, law: 'minimum_wage', griev: ['down', 'kris', 2],
    mods: { welfare: 2, approval: 1.5, factory: -2, gdp: -0.8 },
    add: { unemp: 0.4, youthunemp: 1.5, gini: -0.7 }, mul: { poverty: -0.04, natpov: -0.04 },
    desc: 'Den lägsta lön en arbetsgivare får betala. Höj den så tjänar de fattigaste mer — men färre unga får jobb.' },
  retire: { name: 'PENSIONSÅLDER', sub: 'ÅR', icon: '\u{1F9D3}', min: 50, max: 75, step: 1, unit: 'ÅR', per: 1, law: 'retirement_age', griev: ['up', 'valfard', 3],
    mods: { gdp: 1, manpower: 0.6, approval: -2.5, welfare: -1.2 },
    now: { retireage: 1, pensionx: -0.4 }, add: { lfpr: 0.6, happiness: -0.02 }, spend: -0.4,
    desc: 'Ett år senare pension sparar ungefär 0,4 % av BNP om året och ger fler i arbete. Folket hatar det.' },
  rate: { name: 'STYRRÄNTA', sub: 'CENTRALBANKEN', icon: '\u{1F3E6}', min: -1, max: 60, step: 0.25, unit: '%', per: 1, griev: ['up', 'ekonomi', 1.5],
    mods: { gdp: -1.5, factory: -1.2, approval: -0.6, stability: 0.4 },
    now: { lendrate: 1, depositrate: 1 }, add: { infl: -0.7, gdpgrowth: -0.35, unemp: 0.25, realrate: 1.5 }, mul: { houseprice: -0.04, hhdebt: -0.02, credit: -0.02 },
    desc: 'Högre ränta biter på inflationen men bromsar ekonomin och gör statsskulden dyrare. Lägre ränta tvärtom.' },
  workweek: { name: 'ARBETSVECKA', sub: 'TIMMAR', icon: '\u{23F1}\u{FE0F}', min: 15, max: 70, step: 1, unit: 'H', per: 1, law: 'workhours', griev: ['up', 'valfard', 1.2],
    mods: { gdp: 0.6, factory: 0.8, qol: -1, approval: -0.7, hdi: -0.2 },
    now: { workweek: 1 }, add: { sickleave: 0.1, mentalill: 0.2, happiness: -0.03, fert: -0.01 }, rev: 0.12,
    desc: 'Längre arbetsvecka ger mer produktion och skatt — och tröttare, sjukare människor.' },
  conscript: { name: 'VÄRNPLIKTENS LÄNGD', sub: 'MÅNADER', icon: '\u{1FA96}', min: 0, max: 36, step: 1, unit: 'MÅN', per: 1, law: 'military_service', griev: ['up', 'forsvar', 1.5],
    mods: { manpower: 2.5, milpower: 1.2, readiness: 1.5, factory: -0.3, gdp: -0.3, approval: -0.6, freedom: -0.3 },
    add: { youthunemp: -0.2, neet: -0.15 }, mul: { milpers: 0.04 }, spend: 0.025,
    desc: 'Hur länge de unga tjänstgör. Fler soldater och reservister — men arbetskraften och friheten krymper.' },
  immig: { name: 'INVANDRINGSKVOT', sub: '% AV FOLKET PER ÅR', icon: '\u{1F6C2}', min: 0, max: 3, step: 0.1, unit: '%', per: 0.5, law: 'immigration', griev: ['up', 'migration', 3],
    mods: { immigration: 8, manpower: 1.5, gdp: 1, integration: -3, unrest: 1.5, approval: -1.5 },
    mul: { asylum: 0.15 },
    desc: 'Hur många som får flytta hit varje år. Fler ger arbetskraft — går det fortare än integrationen blir det oro.' },
  childben: { name: 'BARNBIDRAG', sub: '% AV MEDELLÖNEN PER BARN', icon: '\u{1F476}', min: 0, max: 20, step: 0.5, unit: '%', per: 1, griev: ['down', 'valfard', 2],
    mods: { welfare: 1, approval: 0.8, stability: 0.2 },
    add: { fert: 0.025, birth: 0.3, happiness: 0.01 }, mul: { poverty: -0.015, natpov: -0.02 },
    desc: 'Pengar till varje barnfamilj varje månad. Lite fler barn föds — men det kostar.' },
  ui: { name: 'A-KASSA', sub: '% AV LÖNEN NÄR MAN BLIR ARBETSLÖS', icon: '\u{1F6DF}', min: 0, max: 100, step: 5, unit: '%', per: 10, griev: ['down', 'valfard', 2],
    mods: { welfare: 2.5, approval: 1.2, unrest: -0.8, gdp: -0.3 },
    add: { unemp: 0.3, gini: -0.4 }, mul: { poverty: -0.03, homeless: -0.03 },
    desc: 'Ersättningen till den som förlorar jobbet. Tryggt — men lite längre tid mellan jobben.' },
  sin: { name: 'ALKOHOL- & TOBAKSSKATT', sub: '% AV PRISET', icon: '\u{1F377}', min: 0, max: 90, step: 5, unit: '%', per: 10, peak: 75, base: 0.04, griev: ['up', 'skatt', 1],
    mods: { hdi: 0.6, approval: -0.8, qol: 0.2 },
    add: { alcohol: -0.4, smoking: -0.8, life: 0.08 }, mul: { smuggling: 0.05, dui: -0.04 },
    desc: 'Dyrare sprit och cigaretter: folk dricker och röker mindre och lever längre. För högt — då smugglas det.' },
  fuel: { name: 'BENSIN- & KOLDIOXIDSKATT', sub: '% AV BENSINPRISET', icon: '\u{26FD}', min: 0, max: 85, step: 5, unit: '%', per: 10, peak: 70, base: 0.06, law: 'carbon_tax', griev: ['up', 'miljo', 2],
    mods: { approval: -1, factory: -0.8, gdp: -0.4, qol: 0.3 },
    add: { renew: 0.6, renewelec: 0.4 }, mul: { co2: -0.03, pm25: -0.02, traffic: -0.015, cars: -0.01 },
    desc: 'Skatten på bensin, diesel och utsläpp. Mindre koldioxid — och arga bilister.' },
  tariff: { name: 'TULLNIVÅ', sub: 'PÅ IMPORTERADE VAROR', icon: '\u{1F6A2}', min: 0, max: 60, step: 1, unit: '%', per: 1, peak: 30, griev: ['up', 'ekonomi', 0.6],
    mods: { factory: 0.5, gdp: -0.4, approval: 0.1 },
    now: { tariff: 1 }, add: { infl: 0.05 }, mul: { imports: -0.015, exports: -0.008, foodprice: 0.005, smuggling: 0.012 },
    desc: 'Skyddar den egna industrin och ger tullintäkter — men allt blir dyrare och andra länder svarar med egna tullar.' },
};
export const TAX_IDS = Object.keys(TAXES);
export const AREA_IDS = Object.keys(AREAS);
export const REG_IDS = Object.keys(REGS);
const DEF = { tax: TAXES, area: AREAS, reg: REGS };

// ---------- lagarna sätter ramen (se överst) ----------
// [lag, {val: [min, max]}] — val som saknas här ger reglagets hela spann
export const LAW_RANGE = {
  inc: ['taxes', { laffer: [0, 30], haven: [0, 5], t0: [0, 12], t10: [5, 25], consumption: [0, 20], flat: [10, 35], landtax: [5, 35],
    balanced: [10, 60], progressive: [30, 75], t30: [25, 65], t40: [35, 75], t60: [50, 90], confiscate: [60, 90] }],
  corp: ['corporate_tax', { confiscation: [50, 60], excess: [35, 60], veryhigh: [30, 50], high: [25, 45], raised: [20, 40], standard: [5, 40],
    patentbox: [5, 35], low: [5, 25], payout: [0, 25], verylow: [0, 15], none: [0, 0], laffer: [0, 15] }],
  retire: ['retirement_age', { goldenfund: [55, 65], age50: [50, 50], age55: [55, 55], age60: [60, 60], age62: [62, 62], hardjobs: [58, 67],
    age65: [55, 72], age67: [67, 67], lifeexp: [65, 72], age70: [70, 70], none: [70, 75], nopension: [75, 75] }],
  workweek: ['workhours', { fifteenhour: [15, 20], minimum: [25, 32], fourday: [28, 34], week35: [33, 37], limited: [35, 42], disconnect: [32, 45],
    mixed: [30, 52], optout: [38, 55], extended: [40, 55], sixday: [44, 60], maximum: [50, 70], continuous: [60, 70] }],
  minwage: ['minimum_wage', { equalwage: [80, 90], statewages: [40, 80], veryhigh: [55, 75], high: [45, 65], indexed: [35, 60], collective: [0, 60],
    moderate: [0, 60], youth: [25, 50], sector: [20, 50], low: [15, 35], none: [0, 0], bonded: [0, 0] }],
  fuel: ['carbon_tax', { zeronow: [70, 85], veryhigh: [60, 85], dividend: [40, 75], trading: [20, 60], fueltax: [0, 70], low: [5, 30], none: [0, 15],
    ccsdream: [0, 30], fossilfaith: [0, 5] }],
  conscript: ['military_service', { nonviolent: [0, 0], demilitarized: [0, 0], none: [0, 0], small: [0, 6], selective: [3, 12], mixed: [0, 24],
    militia: [3, 12], high: [9, 24], nationalservice: [9, 18], mandatory: [12, 30], lifelong: [24, 36], indefinite: [30, 36] }],
  immig: ['immigration', { instantcitizen: [1.5, 3], noborders: [1.5, 3], open: [0.8, 3], closed: [0, 0.1], exitban: [0, 0], deportation: [0, 0],
    expulsion: [0, 0], restricted: [0, 0.5] }],
};
export function rangeOf(kind, id, laws) {
  const D = DEF[kind][id];
  const lo = kind === 'area' ? 0 : D.min, hi = kind === 'area' ? D.max : D.max;
  const L = LAW_RANGE[id];
  const r = L && laws ? L[1][laws[L[0]]] : null;
  if (!r) return [lo, hi];
  return [Math.max(lo, r[0]), Math.min(hi, r[1])];
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- startläget: landets verkliga nivåer ----------
// Små tabeller för det statistiken inte har. Land-id = ISO 3166-1 numeriskt.
const CAP = { 752: 30, 208: 42, 578: 22, 246: 34, 840: 20, 826: 20, 276: 26, 250: 30, 380: 26, 724: 23, 528: 31, 756: 0, 392: 20, 124: 27, 36: 23, 156: 20, 643: 13, 356: 15, 76: 15, 410: 22, 40: 27.5, 56: 30, 372: 33, 620: 28 };
const AID = { 752: 0.9, 578: 1, 208: 0.7, 442: 1, 276: 0.8, 826: 0.5, 528: 0.6, 250: 0.5, 246: 0.5, 756: 0.5, 392: 0.4, 840: 0.2, 124: 0.4, 36: 0.2, 40: 0.4, 56: 0.4, 372: 0.6, 380: 0.3, 724: 0.25, 410: 0.2, 352: 0.3, 554: 0.3 };
const RATE = { 840: 4.5, 752: 2.25, 826: 4.25, 392: 0.5, 756: 0.25, 578: 4.25, 208: 1.85, 124: 2.75, 36: 3.6, 554: 3.25, 156: 3, 356: 5.5, 76: 15, 643: 17, 792: 43, 410: 2.5, 484: 8, 710: 7, 32: 29, 360: 5.5, 682: 5, 818: 25, 586: 11, 566: 27.5, 364: 23, 862: 58,
  276: 2.15, 250: 2.15, 380: 2.15, 724: 2.15, 528: 2.15, 246: 2.15, 56: 2.15, 40: 2.15, 372: 2.15, 620: 2.15, 300: 2.15, 233: 2.15, 428: 2.15, 440: 2.15, 703: 2.15, 705: 2.15, 191: 2.15, 442: 2.15, 470: 2.15, 196: 2.15,
  616: 5, 203: 3.5, 348: 6.5, 642: 6.5, 352: 7.5 };
const CONSCRIPT = { 376: 32, 410: 18, 408: 36, 702: 24, 643: 12, 792: 6, 300: 12, 196: 14, 246: 9, 233: 11, 578: 12, 752: 11, 208: 4, 756: 5, 40: 6,
  440: 9, 804: 18, 112: 18, 364: 21, 818: 18, 158: 12, 704: 24, 764: 24, 76: 12, 484: 12, 170: 18, 192: 24, 12: 12, 504: 12, 760: 18, 232: 18,
  496: 12, 398: 12, 31: 18, 51: 24, 268: 12, 498: 12, 688: 0, 434: 0 };
const CHILDBEN = { 752: 3.4, 578: 3, 208: 4, 246: 3.5, 276: 6, 250: 3, 826: 2.5, 40: 6, 56: 4, 528: 2.5, 756: 3, 372: 3.5, 380: 4, 352: 3.5, 392: 2.5, 124: 4, 36: 2.5, 840: 0, 410: 1.5 };
const UI = { 752: 70, 208: 75, 578: 62, 246: 60, 276: 60, 250: 65, 528: 70, 56: 65, 40: 55, 756: 75, 840: 40, 826: 15, 392: 60, 124: 55, 36: 15, 380: 65, 724: 70, 372: 30, 554: 20, 410: 60, 620: 65, 352: 70 };
const SIN = { 752: 60, 578: 65, 246: 60, 208: 50, 826: 65, 372: 60, 840: 30, 276: 45, 250: 55, 392: 45, 36: 60, 554: 60 };
const FUEL = { 752: 55, 578: 55, 208: 55, 246: 55, 528: 60, 826: 55, 276: 55, 250: 55, 380: 58, 756: 50, 840: 15, 124: 30, 36: 30, 392: 40, 410: 45,
  682: 0, 784: 0, 414: 0, 634: 0, 862: 0, 364: 0, 368: 0, 12: 0, 566: 0, 434: 0, 48: 0, 512: 0, 96: 0 };
const fin = (v) => Number.isFinite(v);
const r1 = (x) => Math.round(x * 10) / 10;
const snap = (v, D) => clamp(Math.round(v / D.step) * D.step, D.min, D.max);

// plain = rikets verkliga mått utan politik (realmIndicators … noPolicy) för hemlandet
export function initBudget(home, plain = {}) {
  const p = plain || {};
  const id = Number(home);
  const rich = (p.gdppc || 0) >= 30000, mid = (p.gdppc || 0) >= 8000;
  const tax = {
    inc: snap(p.incometax ?? 35, TAXES.inc),
    corp: snap(p.corptax ?? 24, TAXES.corp),
    vat: snap(p.vat ?? 15, TAXES.vat),
    cap: snap(CAP[id] ?? clamp((p.corptax ?? 24) * 1.1, 10, 35), TAXES.cap),
  };
  const pens = fin(p.pensionx) ? p.pensionx : rich ? 7 : 3;
  const area = {
    def: fin(p.milx) ? p.milx : 1.8,
    health: fin(p.govhealth) ? p.govhealth : fin(p.healthx) ? p.healthx * 0.6 : 3,
    edu: fin(p.edux) ? p.edux : 4,
    police: rich ? 1.3 : mid ? 1.2 : 1,
    // socialx (sociala transfereringar) räknar in pensionerna — resten är välfärden, minst halva måttet
    social: fin(p.socialx) ? Math.max(1, p.socialx * 0.5, p.socialx - pens) : rich ? 7 : 3,
    pension: pens,
    infra: rich ? 2.2 : mid ? 2.8 : 2.5,
    research: Math.max(0.05, (fin(p.rnd) ? p.rnd : 0.5) * 0.3),
    env: rich ? 0.8 : mid ? 0.5 : 0.3,
    culture: rich ? 1 : mid ? 0.7 : 0.4,
    aid: AID[id] ?? (rich ? 0.3 : 0),
  };
  for (const k of AREA_IDS) area[k] = clamp(Math.round(area[k] * 10) / 10, 0, AREAS[k].max);
  const wage = p.wage, mw = p.minwage;
  const reg = {
    minwage: snap(fin(mw) && fin(wage) && wage > 0 ? 100 * mw / wage : 45, REGS.minwage),
    retire: snap(p.retireage ?? 65, REGS.retire),
    rate: snap(RATE[id] ?? Math.max(0, (fin(p.infl) ? p.infl : 2.5) + 0.75), REGS.rate),
    workweek: snap(p.workweek ?? 40, REGS.workweek),
    conscript: snap(CONSCRIPT[id] ?? 0, REGS.conscript),
    immig: snap(fin(p.immig) && p.pop > 0 ? 100 * p.immig / p.pop : 0.4, REGS.immig),
    childben: snap(CHILDBEN[id] ?? (rich ? 3 : mid ? 1 : 0), REGS.childben),
    ui: snap(UI[id] ?? (rich ? 55 : mid ? 35 : 0), REGS.ui),
    sin: snap(SIN[id] ?? (mid ? 40 : 25), REGS.sin),
    fuel: snap(FUEL[id] ?? (rich ? 45 : mid ? 30 : 20), REGS.fuel),
    tariff: snap(p.tariff ?? 5, REGS.tariff),
  };
  const start = { tax, area, reg };
  return {
    v: BUDGET_V, home: String(home),
    start, cur: clone(start),
    // vad måtten var vid start (pengarna för a-kassan, barnbidraget och tullarna räknas på dem)
    ctx0: { unemp: fin(p.unemp) ? p.unemp : 7, kids: fin(p.kids) ? p.kids : 17, imports: fin(p.imports) ? p.imports : 35 },
    nat: {}, fx: {}, mul: {}, acc: 0, amort: true, paid: 0, log: [],
  };
}
export function clone(c) {
  return { tax: { ...c.tax }, area: { ...c.area }, reg: { ...c.reg } };
}
// ett äldre parti eller en ny version: fyll i det som saknas (nya reglage börjar i sitt startläge)
export function cleanBudget(b, fresh) {
  if (!b || typeof b !== 'object' || !b.start || !b.cur) return fresh;
  for (const g of ['tax', 'area', 'reg']) {
    b.start[g] ||= {}; b.cur[g] ||= {};
    for (const k of Object.keys(fresh.start[g])) {
      if (!fin(b.start[g][k])) b.start[g][k] = fresh.start[g][k];
      if (!fin(b.cur[g][k])) b.cur[g][k] = b.start[g][k];
    }
  }
  b.ctx0 ||= fresh.ctx0;
  b.nat ||= {}; b.fx ||= {}; b.mul ||= {}; b.log ||= [];
  if (b.amort == null) b.amort = true;
  b.v = BUDGET_V;
  return b;
}

// ---------- verkan ----------
const laffer = (t, peak) => {
  const x = clamp(t / 100, 0, 0.999);
  const e = 100 / peak - 1;
  return x * Math.pow(1 - x, e);
};
const soft = (d) => Math.sign(d) * Math.pow(Math.abs(d), 0.85);
const gOf = (r) => Math.sign(r) * (Math.sqrt(1 + 2 * Math.abs(r)) - 1) * (r < 0 ? 1.25 : 1);

// referens och verkligt värde för ett reglage, klämda i lagens ram
export function refEff(b, kind, id, laws, val = null) {
  const [lo, hi] = rangeOf(kind, id, laws);
  const v = val ?? b.cur[kind][id];
  return { ref: clamp(b.start[kind][id], lo, hi), eff: clamp(v, lo, hi), lo, hi };
}

// Vad ETT reglage gör jämfört med startläget, vid värdet v.
// ctx = { Y: rikets BNP i spelets pengar per år (bankY), debt: statsskulden i 💰 }
// → { rev, spend (% av BNP per år), tax (skatteintäkterna av rev), nat, now, add, mul }
export function itemEffect(b, kind, id, laws, ctx, v = null) {
  const D = DEF[kind][id];
  const { ref, eff } = refEff(b, kind, id, laws, v);
  const o = { rev: 0, spend: 0, tax: 0, nat: {}, now: {}, add: {}, mul: {} };
  const d = eff - ref;
  if (Math.abs(d) < 1e-9) return o;
  const put = (dst, src, f) => { for (const [k, x] of Object.entries(src || {})) dst[k] = (dst[k] || 0) + x * f; };
  if (kind === 'tax') {
    o.rev = o.tax = D.base * (laffer(eff, D.peak) - laffer(ref, D.peak)) * 100;
    put(o.nat, D.mods, soft(d));
    put(o.now, D.now, d); put(o.add, D.add, d); put(o.mul, D.mul, d);
  } else if (kind === 'area') {
    o.spend = d;
    const g = gOf(d / D.unit);
    put(o.nat, D.mods, g);
    if (g > 0) put(o.nat, D.big, g); else put(o.nat, D.cut, -g);
    for (const st of D.stat || []) o.now[st] = (o.now[st] || 0) + d;
    if (D.invest) o.now.invest = (o.now.invest || 0) + d * D.invest;
    put(o.add, D.add, g); put(o.mul, D.mul, g);
  } else {
    const n = d / D.per;
    put(o.nat, D.mods, soft(n));
    put(o.now, D.now, n); put(o.add, D.add, n); put(o.mul, D.mul, n);
    if (D.rev) o.rev += D.rev * n;
    if (D.spend) o.spend += D.spend * n;
    const c0 = b.ctx0 || {};
    if (D.base) o.rev = o.tax = D.base * (laffer(eff, D.peak) - laffer(ref, D.peak)) * 100;
    switch (id) {
      case 'tariff':   // tullen tas på importen (som krymper när tullen stiger)
        o.rev = o.tax = 0.6 * (c0.imports || 35) / 100 * (laffer(eff, D.peak) - laffer(ref, D.peak)) * 100;
        break;
      case 'childben':   // barnbidraget: andelen barn × lönerna (≈ hälften av BNP)
        o.spend = d * 0.2 * (c0.kids || 17) / 17;
        break;
      case 'ui':   // a-kassan: de arbetslösa × ersättningen × lönerna
        o.spend = d * (c0.unemp || 7) * 0.005;
        break;
      case 'rate':   // halva räntehöjningen slår igenom på statsskulden
        o.spend = 0.5 * d * Math.max(0, ctx?.debt || 0) / Math.max(1, ctx?.Y || 1);
        break;
      case 'minwage':   // måttet Minimilön följer reglaget
        o.ratio = { minwage: ref > 0 ? eff / ref : null };
        o.minwagePct = eff;
        break;
      case 'immig':
        o.ratio = { immig: ref > 0 ? eff / ref : 1 + eff };
        break;
      case 'fuel':   // priset vid pumpen: skatten är en andel av priset
        o.ratio = { fuelprice: (1 - ref / 100) / Math.max(0.05, 1 - eff / 100) };
        break;
      default:
    }
  }
  return o;
}

// Hela budgeten jämfört med startläget
export function budgetEffects(b, laws, ctx, cur = null) {
  const use = cur ? { ...b, cur } : b;
  const tot = { rev: 0, spend: 0, tax: 0, nat: {}, now: {}, add: {}, mul: {}, ratio: {}, minwagePct: null, items: {} };
  for (const kind of ['tax', 'area', 'reg']) {
    for (const id of Object.keys(DEF[kind])) {
      const e = itemEffect(use, kind, id, laws, ctx);
      tot.items[kind + ':' + id] = e;
      tot.rev += e.rev; tot.spend += e.spend; tot.tax += e.tax;
      for (const m of ['nat', 'now', 'add', 'mul']) for (const [k, x] of Object.entries(e[m])) tot[m][k] = (tot[m][k] || 0) + x;
      for (const [k, x] of Object.entries(e.ratio || {})) if (x != null) tot.ratio[k] = (tot.ratio[k] ?? 1) * x;
      if (e.minwagePct != null) tot.minwagePct = e.minwagePct;
    }
  }
  // skyddsräcken: ett nationsvärde flyttas högst ±45 av budgeten, en faktor hålls inom 0,25–3
  for (const k of Object.keys(tot.nat)) tot.nat[k] = clamp(tot.nat[k], -45, 45);
  for (const k of Object.keys(tot.mul)) tot.mul[k] = clamp(1 + tot.mul[k], 0.25, 3);
  for (const k of Object.keys(tot.ratio)) tot.ratio[k] = clamp(tot.ratio[k], 0.05, 20);
  tot.net = tot.rev - tot.spend;   // % av BNP per år (+ = överskott mot startläget)
  tot.moneyDay = tot.net / 100 * (ctx?.Y || 0) / YEAR_DAYS;
  return tot;
}

// nationsvärdena (källan `budget` i computeStats): det som hunnit glida in, i hela tal
export function budgetMods(b) {
  const out = {};
  for (const [k, v] of Object.entries(b?.nat || {})) {
    if (!STATS[k]) continue;
    const r = Math.round(v);
    if (r) out[k] = r;
  }
  return out;
}

// dagstakten: nationsvärdena glider (~ en månad), statistikens utfall långsammare (~ ett kvarts spelår)
// → true om nationsvärdena ändrats (main.js räknar då om nationen)
export function budgetGlide(b, e) {
  const before = JSON.stringify(budgetMods(b));
  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  const glide = (store, target, rate, neutral) => {
    for (const k of new Set([...Object.keys(target), ...Object.keys(store)])) {
      const v = store[k] ?? neutral, t = target[k] ?? neutral;
      const nv = r4(v + (t - v) * rate);
      if (t === neutral && Math.abs(nv - neutral) < 2e-3) delete store[k]; else store[k] = nv;
    }
  };
  glide(b.nat, e.nat, 0.045, 0);
  glide(b.fx, e.add, 0.02, 0);
  glide(b.mul, e.mul, 0.02, 1);
  return JSON.stringify(budgetMods(b)) !== before;
}

// en gång i månaden: överskottet amorterar på statsskulden (om spelaren vill) → betalt belopp i 💰
export function budgetMonth(b, bank, res) {
  const acc = b.acc || 0;
  b.acc = 0;
  if (!b.amort || !bank || !(bank.debt > 0) || acc <= 0 || !(res.money > 0)) return 0;
  const pay = Math.min(acc, res.money, bank.debt);
  if (!(pay > 0.01)) return 0;
  res.money -= pay;
  bank.debt = Math.max(0, bank.debt - pay);
  b.paid = (b.paid || 0) + pay;
  return pay;
}

// statistiken: satserna och anslagen direkt, utfallen som hunnit glida in (main.js: applyGameToIndicators)
export function budgetApplyInd(out, b, laws, ctx) {
  if (!out || !b) return out;
  const e = budgetEffects(b, laws, ctx);
  const lim = (k, x) => { const d = IND[k]; return clamp(x, d?.min ?? -1e15, d?.max ?? 1e15); };
  const add = (k, v) => { if (fin(out[k]) && v) out[k] = lim(k, out[k] + v); };
  for (const [k, v] of Object.entries(e.now)) add(k, v);
  for (const [k, v] of Object.entries(b.fx || {})) add(k, v);
  for (const [k, f] of Object.entries(b.mul || {})) if (fin(out[k]) && f !== 1) out[k] = lim(k, Math.max(0, out[k] * f));
  for (const [k, f] of Object.entries(e.ratio)) if (fin(out[k]) && f !== 1) out[k] = lim(k, out[k] * f);
  // minimilönen: fanns ingen vid start (avtal) blir den andelen av medellönen
  if (e.minwagePct != null && fin(out.wage) && !(b.start.reg.minwage > 0)) out.minwage = out.wage * e.minwagePct / 100;
  // statens inkomster, utgifter och budgetsaldo
  add('revenue', e.rev); add('tax', e.tax); add('govspend', e.spend); add('budgetbal', e.net);
  return out;
}

// missnöjet när budgeten läggs fram: [[slag, mängd], …]
export function budgetGriev(b, from, to) {
  const out = {};
  const put = (k, x) => { if (GRIEV_KINDS[k] && x) out[k] = (out[k] || 0) + x; };
  for (const kind of ['tax', 'reg']) {
    for (const [id, D] of Object.entries(DEF[kind])) {
      if (!D.griev) continue;
      const [dir, k, f] = D.griev;
      const step = kind === 'tax' ? 1 : D.per;
      const d = (to[kind][id] - from[kind][id]) / step;
      if (!d) continue;
      const bad = dir === 'up' ? d > 0 : d < 0;
      put(k, bad ? f * Math.abs(d) : -0.4 * f * Math.abs(d));
    }
  }
  for (const [id, D] of Object.entries(AREAS)) {
    if (!D.griev) continue;
    const d = (to.area[id] - from.area[id]) / D.unit;
    if (!d) continue;
    put(D.griev, d < 0 ? 4 * -d : -1.2 * d);
  }
  return Object.entries(out).map(([k, x]) => [k, Math.round(clamp(x, -15, 30) * 10) / 10]).filter(([, x]) => x);
}

export function changedItems(a, z) {
  const out = [];
  for (const kind of ['tax', 'area', 'reg']) for (const id of Object.keys(DEF[kind])) if (Math.abs((z[kind][id] ?? 0) - (a[kind][id] ?? 0)) > 1e-9) out.push([kind, id]);
  return out;
}
// ⚖️ för att lägga fram en ny budget: 3 + 2 per ändrad post, högst 25
export function budgetCost(a, z) {
  const n = changedItems(a, z).length;
  return n ? Math.min(25, 3 + 2 * n) : 0;
}

// ---------- fliken BUDGET ----------
// api (main.js): { b, laws, ctx, ind, plain, treasury, credit, debt, debtPolicy, pp, deltaHtml, setPreview, apply, toggleAmort, toast }
let draft = null, draftOf = null;
const nf = (v, d = 1) => {
  const x = Math.round(v * 10 ** d) / 10 ** d;
  return String(Object.is(x, -0) ? 0 : x).replace('.', ',');
};
const sgn = (v, d = 1) => (v > 0 ? '+' : '') + nf(v, d);
export function fmtVal(kind, id, v) {
  if (kind === 'area') return `${nf(v, 1)} %`;
  const D = DEF[kind][id];
  const d = D.step < 1 ? (D.step < 0.5 ? 2 : 1) : 0;
  if (D.unit === 'ÅR') return `${nf(v, 0)} ÅR`;
  if (D.unit === 'H') return `${nf(v, 0)} H`;
  if (D.unit === 'MÅN') return `${nf(v, 0)} MÅN`;
  return `${nf(v, d)} %`;
}
const moneyDay = (m) => `${m > 0 ? '+' : m < 0 ? '-' : '\u{00B1}'}${money(Math.abs(m))} / DAG`;
// de tydligaste statistikändringarna för ett reglage (från idag till förslaget)
function statLines(e0, e1, ind, n = 4) {
  const rows = [];
  const keys = new Set([...Object.keys(e1.now), ...Object.keys(e1.add), ...Object.keys(e1.mul), ...Object.keys(e1.ratio || {}),
    ...Object.keys(e0.now), ...Object.keys(e0.add), ...Object.keys(e0.mul), ...Object.keys(e0.ratio || {})]);
  for (const k of keys) {
    const D = IND[k];
    const v = ind?.[k];
    if (!D || !fin(v)) continue;
    const m0 = 1 + (e0.mul[k] || 0), m1 = 1 + (e1.mul[k] || 0);
    const q0 = e0.ratio?.[k] ?? 1, q1 = e1.ratio?.[k] ?? 1;
    const base = v / Math.max(0.05, m0 * q0) - (e0.now[k] || 0) - (e0.add[k] || 0);
    const nv = clamp((base + (e1.now[k] || 0) + (e1.add[k] || 0)) * m1 * q1, D.min ?? -1e15, D.max ?? 1e15);
    if (fmtInd(k, nv) === fmtInd(k, v)) continue;
    const up = nv > v;
    const good = D.better === 'high' ? up : D.better === 'low' ? !up : null;
    rows.push({ k, w: Math.abs(nv - v) / Math.max(Math.abs(v), 1e-6), html: `<span class="${good == null ? 'dc' : good ? 'dp' : 'dn'}">${D.name.toUpperCase()} ${fmtInd(k, v)} \u{2192} ${fmtInd(k, nv)}</span>` });
  }
  return rows.sort((a, z) => z.w - a.w).slice(0, n).map((r) => r.html).join(' &nbsp;');
}

export function renderBudgetTab(body, api) {
  const { b, laws, ctx } = api;
  body.innerHTML = '';
  if (!b) {
    body.innerHTML = '<div class="natgroup"><div class="gtitle">▸ BUDGETEN</div><div class="ftext">STATISTIKEN LADDAS FORTFARANDE — FÖRSÖK IGEN OM EN STUND.</div></div>';
    return;
  }
  const key = JSON.stringify(b.cur);
  if (!draft || draftOf !== key) { draft = clone(b.cur); draftOf = key; }
  const wrap = document.createElement('div');
  wrap.className = 'bgwrap';
  body.appendChild(wrap);
  const eCur = () => budgetEffects(b, laws, ctx);
  const eDraft = () => budgetEffects(b, laws, ctx, draft);

  // ▸ STATSBUDGETEN — inkomster mot utgifter, saldot och vad det gör med skulden
  const g0 = document.createElement('div');
  g0.className = 'natgroup';
  wrap.appendChild(g0);
  const prop = document.createElement('div');
  const drawSummary = () => {
    const ec = eCur(), ed = eDraft();
    const ind = api.ind || {};
    const Y = Math.max(1, ctx.Y);
    const debtNow = 100 * ((api.debt || 0) + Math.max(0, -(api.treasury || 0))) / Y;
    const yearOf = (net) => debtNow - net + (api.debtPolicy || 0) / 10;
    const col = (v) => (v > 0.005 ? '#4ae37a' : v < -0.005 ? 'var(--red)' : 'inherit');
    g0.innerHTML = `<div class="gtitle">▸ STATSBUDGETEN</div>
      <div class="mgrid bgsum">
        <div>STATENS INKOMSTER<b>${fmtInd('revenue', ind.revenue)}</b><small>VARAV SKATTER ${fmtInd('tax', ind.tax)}</small></div>
        <div>STATENS UTGIFTER<b>${fmtInd('govspend', ind.govspend)}</b><small>FÖRSVAR ${fmtInd('milx', ind.milx)} \u{00B7} PENSIONER ${fmtInd('pensionx', ind.pensionx)}</small></div>
        <div>BUDGETSALDO<b style="color:${col(ind.budgetbal ?? 0)}">${fmtInd('budgetbal', ind.budgetbal)}</b><small>${fmtInd('deficitusd', ind.deficitusd)} PER ÅR</small></div>
        <div>DIN BUDGET MOT STARTEN<b style="color:${col(ec.moneyDay)}">${moneyDay(ec.moneyDay)}</b><small>${sgn(ec.net)} % AV BNP \u{00B7} INTÄKTER ${sgn(ec.rev)} \u{00B7} UTGIFTER ${sgn(ec.spend)}</small></div>
        <div>STATSKASSAN<b style="color:${(api.treasury || 0) < 0 ? 'var(--red)' : 'inherit'}">${money(api.treasury || 0)}</b><small>BANKENS KREDIT ${money(api.credit || 0)}</small></div>
        <div>STATSSKULD<b>${nf(debtNow)} % AV BNP</b><small>OM ETT ÅR \u{2248} ${nf(yearOf(ec.net))} %${b.paid > 0 ? ` \u{00B7} AMORTERAT ${money(b.paid)}` : ''}</small></div>
      </div>
      <div class="ftext">ALLT RÄKNAS MOT LANDETS VERKLIGA STARTLÄGE: STÅR ETT REGLAGE KVAR DÄR DET BÖRJADE ÄNDRAR DET INGENTING. ETT UNDERSKOTT TAS UR STATSKASSAN VARJE DAG OCH LÅNAS SEDAN AV BANKEN — ETT ÖVERSKOTT FYLLER KASSAN${b.amort ? ' OCH AMORTERAR PÅ STATSSKULDEN VARJE MÅNAD' : ''}.</div>`;
    const ch = changedItems(b.cur, draft);
    prop.className = 'bgprop' + (ch.length ? '' : ' idle');
    if (!ch.length) { prop.innerHTML = '<span class="lctxt">DRA I REGLAGEN NEDAN FÖR ATT SKRIVA ETT BUDGETFÖRSLAG. INGET ÄNDRAS FÖRRÄN DU LÄGGER FRAM DET.</span>'; return; }
    const dm = ed.moneyDay - ec.moneyDay;
    const cost = budgetCost(b.cur, draft);
    const gr = budgetGriev(b, b.cur, draft).filter(([, x]) => x > 0);
    prop.innerHTML = `<span class="lctxt">\u{1F4DD} DITT FÖRSLAG: ${ch.length} ÄNDRING${ch.length > 1 ? 'AR' : ''} \u{00B7} STATSKASSAN <b style="color:${col(dm)}">${moneyDay(dm)}</b> MOT NU`
      + ` \u{00B7} SALDO MOT START ${sgn(ed.net)} % AV BNP \u{00B7} SKULDEN OM ETT ÅR \u{2248} ${nf(yearOf(ed.net))} %`
      + (gr.length ? `<br><span style="color:var(--red)">MISSNÖJE: ${gr.map(([k, x]) => `${GRIEV_KINDS[k].icon} ${GRIEV_KINDS[k].name} +${nf(x, 0)}`).join(' \u{00B7} ')}</span>` : '') + '</span>';
    const ok = document.createElement('button');
    ok.className = 'lcbtn ok';
    ok.id = 'bgApply';
    ok.innerHTML = `\u{2714} LÄGG FRAM BUDGETEN \u{2014} ${cost} \u{2696}\u{FE0F}`;
    ok.disabled = (api.pp || 0) < cost;
    // main.js ritar om fliken när budgeten antagits — då blir förslaget den nya budgeten
    ok.addEventListener('click', () => api.apply(clone(draft)));
    const no = document.createElement('button');
    no.className = 'lcbtn no';
    no.textContent = '\u{2716} RIV FÖRSLAGET';
    no.addEventListener('click', () => { draft = clone(b.cur); api.rerender(); });
    prop.append(ok, no);
  };
  wrap.appendChild(prop);
  drawSummary();

  // reglagen
  const rows = [];
  const section = (title, kind, ids, note) => {
    const g = document.createElement('div');
    g.className = 'natgroup';
    g.innerHTML = `<div class="gtitle">${title}</div>${note ? `<div class="ftext">${note}</div>` : ''}`;
    const list = document.createElement('div');
    list.className = 'bglist';
    for (const id of ids) {
      const D = DEF[kind][id];
      const row = document.createElement('div');
      row.className = 'bgrow';
      row.dataset.k = kind + ':' + id;
      const { lo, hi, ref } = refEff(b, kind, id, laws);
      const step = kind === 'area' ? 0.1 : D.step;
      const locked = hi - lo < 1e-9;
      const L = LAW_RANGE[id];
      const lawNote = L && (lo > (kind === 'area' ? 0 : D.min) || hi < D.max) ? ` \u{00B7} LAGEN TILLÅTER ${fmtVal(kind, id, lo)}\u{2013}${fmtVal(kind, id, hi)}` : '';
      row.innerHTML = `<div class="bglab">${D.icon} ${D.name}<small>${D.sub || 'AV BNP'}${lawNote}</small></div>
        <input type="range" class="bgrange" min="${lo}" max="${hi}" step="${step}" value="${clamp(draft[kind][id], lo, hi)}"${locked ? ' disabled' : ''} aria-label="${D.name}">
        <div class="bgval"><b></b><small>START ${fmtVal(kind, id, b.start[kind][id])}${Math.abs(ref - b.start[kind][id]) > 1e-9 ? ` (LAGEN: ${fmtVal(kind, id, ref)})` : ''}</small></div>
        <div class="bgfx"></div>`;
      const inp = row.querySelector('input');
      const val = row.querySelector('.bgval b');
      const fx = row.querySelector('.bgfx');
      const refresh = () => {
        const v = draft[kind][id];
        const eff = clamp(v, lo, hi);
        val.textContent = fmtVal(kind, id, eff);
        val.className = Math.abs(eff - b.cur[kind][id]) > 1e-9 ? 'pend' : '';
        // mot starten: vad posten gör i budgeten just nu (förslaget)
        const e = itemEffect(b, kind, id, laws, ctx, v);
        const m = (e.rev - e.spend) / 100 * ctx.Y / YEAR_DAYS;
        const bits = [];
        if (Math.abs(e.rev - e.spend) > 0.005) bits.push(`<span class="${m > 0 ? 'dp' : 'dn'}">${e.rev ? 'INTÄKT' : 'KOSTNAD'} ${sgn(e.rev - e.spend, 2)} % AV BNP = ${moneyDay(m)}</span>`);
        if (D.peak && eff > D.peak) bits.push('<span class="dn">ÖVER TOPPEN \u{2014} HÖGRE SKATT GER MINDRE PENGAR</span>');
        const nat = Object.entries(e.nat).map(([k, x]) => [k, Math.round(x)]).filter(([, x]) => x).sort((a2, z) => Math.abs(z[1]) - Math.abs(a2[1])).slice(0, 4);
        for (const [k, x] of nat) {
          const good = STATS[k].inverted ? x < 0 : x > 0;
          bits.push(`<span class="${good ? 'dp' : 'dn'}">${STATS[k].name.toUpperCase()} ${x > 0 ? '+' : ''}${x}</span>`);
        }
        fx.innerHTML = bits.length ? bits.join(' \u{00B7} ') : '<span class="dc">SOM VID START</span>';
      };
      const preview = () => {
        const e0 = itemEffect(b, kind, id, laws, ctx);
        const e1 = itemEffect(b, kind, id, laws, ctx, draft[kind][id]);
        const dm = ((e1.rev - e1.spend) - (e0.rev - e0.spend)) / 100 * ctx.Y / YEAR_DAYS;
        const dn = {};
        for (const k of new Set([...Object.keys(e0.nat), ...Object.keys(e1.nat)])) { const x = Math.round((e1.nat[k] || 0) - (e0.nat[k] || 0)); if (x) dn[k] = x; }
        const was = clamp(b.cur[kind][id], lo, hi), now = clamp(draft[kind][id], lo, hi);
        const head = `<span class="dc">${D.icon} ${D.name} ${fmtVal(kind, id, was)} \u{2192} ${fmtVal(kind, id, now)}</span>`;
        if (Math.abs(was - now) < 1e-9) { api.setPreview(`${head} &nbsp; SOM IDAG<span class="lawdesc">${D.desc}</span>`); return; }
        const pengar = Math.abs(dm) > 1e-3 ? `<span class="${dm > 0 ? 'dp' : 'dn'}">STATSKASSAN ${moneyDay(dm)}</span>` : '';
        api.setPreview(`${head} &nbsp; ${pengar} &nbsp; ${Object.keys(dn).length ? api.deltaHtml(dn) : ''} &nbsp; ${statLines(e0, e1, api.ind)}<span class="lawdesc">${D.desc}</span>`);
      };
      inp.addEventListener('input', () => {
        draft[kind][id] = Number(inp.value);
        refresh(); preview(); drawSummary();
      });
      inp.addEventListener('mouseenter', preview);
      inp.addEventListener('focus', preview);
      row.querySelector('.bglab').addEventListener('mouseenter', preview);
      refresh();
      rows.push(refresh);
      list.appendChild(row);
    }
    g.appendChild(list);
    wrap.appendChild(g);
  };
  section('▸ SKATTER', 'tax', TAX_IDS, 'MER SKATT GER MER PENGAR UPP TILL EN TOPP (LAFFERKURVAN) \u{2014} SEDAN MINDRE. HÖGRE SKATTER BROMSAR TILLVÄXT, INVESTERINGAR OCH STÖDET, LÄGRE TVÄRTOM. SKATTELAGEN BESTÄMMER INOM VILKET SPANN INKOMSTSKATTEN FÅR LIGGA.');
  section('▸ UTGIFTER PER OMRÅDE \u{2014} % AV BNP', 'area', AREA_IDS, 'MER PENGAR GER MER \u{2014} MEN VARJE NY KRONA GÖR LITE MINDRE ÄN DEN FÖRRA. NEDSKÄRNINGAR SPARAR PENGAR OCH GÖR FOLK ARGA. EFFEKTEN KOMMER GRADVIS.');
  section('▸ REGLERINGAR', 'reg', REG_IDS, 'LAGARNA SÄTTER RAMEN (PENSIONSÅLDERN, ARBETSTIDEN, MINIMILÖNEN, VÄRNPLIKTEN, KOLDIOXIDSKATTEN, INVANDRINGEN) \u{2014} REGLAGET FINJUSTERAR INOM DEN.');

  // ▸ ÅTERSTÄLL OCH AMORTERA
  const g9 = document.createElement('div');
  g9.className = 'natgroup';
  g9.innerHTML = '<div class="gtitle">▸ STATSKASSAN OCH SKULDEN</div>';
  const acts = document.createElement('div');
  acts.className = 'macts';
  const btn = (html, title, fn) => {
    const x = document.createElement('button');
    x.className = 'lawopt';
    x.innerHTML = html;
    x.title = title;
    x.addEventListener('mouseenter', () => api.setPreview(`<span class="dc">${title}</span>`));
    x.addEventListener('click', fn);
    acts.appendChild(x);
    return x;
  };
  btn(`${b.amort ? '\u{2611}' : '\u{2610}'} ÖVERSKOTTET AMORTERAR PÅ STATSSKULDEN`, 'EN GÅNG I MÅNADEN GÅR BUDGETENS ÖVERSKOTT MOT STARTEN TILL BANKEN \u{2014} SKULDEN KRYMPER OCH RÄNTAN MED DEN', () => api.toggleAmort());
  btn('\u{21BA} TILLBAKA TILL STARTLÄGET', 'FYLLER I FÖRSLAGET MED LANDETS VERKLIGA BUDGET \u{2014} LÄGG FRAM DET FÖR ATT ÅNGRA ALLT', () => { draft = clone(b.start); api.rerender(); });
  g9.appendChild(acts);
  wrap.appendChild(g9);
}
// testkrok: förslaget som fliken visar
export function budgetDraft() { return draft; }
export function setBudgetDraft(d) { draft = d ? clone(d) : null; }
