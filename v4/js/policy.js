// IMPERIUM V5.31 — STATISTIKEN V4: POLITIKENS MÅL (Carl 12-09: «Gör också statistiken och händelser mycket mer
// kopplade till researchen och budgeten, har du en bra bostadspolitik ska de inte t.ex. kosta 800 årslöner, och det
// gäller med bristen på bostäder också, men detta gäller all statistik»).
//
// Förut nådde budgeten statistiken bara som små procentsatser per post, och forskningen som några mått per nivå, så
// ett mått som drivits iväg av något annat (befolkningen, BNP-tillväxten, en 💀-lag …) stod kvar på absurda nivåer
// hur god politiken än var. Nu har varje område ett POLITISKT MÅL:
//
//   1) POÄNGEN (policyScores): tretton områden (bostäder, vård, skola, trygghet, arbete, barnafödande, miljö,
//      infrastruktur, välfärd, integration, styre, mat) räknar ihop
//        · budgetposterna — NIVÅN (ändring i % av BNP mot start, i postens enhet) och ANDELEN (postens del av alla
//          utgifter mot start), som i en riktig budgetproposition. Allt mot startläget: en orörd budget ger 0.
//        · reglagen och skatterna (steg mot start, åt det håll som hjälper området)
//        · de färdiga byggprojekten (miljonprogrammet, nya städer, storsjukhuset …)
//        · forskningen (varje nivå i de grenar som hör till området)
//        · lagarna (val som hjälper eller stjälper området; startlagen ger 0)
//   2) STYRKAN (policyTargets): poängen blir en dragkraft w = p / (p + H), högst 0,92 åt det goda hållet och 0,85
//      åt det dåliga. Det goda verkar fullt bara när landet är stabilt (calmOf) — i kaos når politiken inte ut.
//   3) TRÖGHETEN (policyGlide): dragkraften glider in med en halveringstid per område (välfärden ett halvt
//      spelår, bostäderna och vården ett spelår, skolan ett och ett halvt — ett spelår är 120 dagar). Den sparas i budgeten (b.pol) — gamla partier börjar på 0.
//   4) MÅLEN (applyPolicy): varje mått i området dras mot sitt goda mål (eller sitt dåliga vid nedskärningar) med
//      dragkraften: v → v + w·(mål − v), eller i logaritmer för mått som multipliceras (priser, köer, brott), så att
//      800 årslöner med en stark bostadspolitik blir ett fåtal. Måttet rör sig aldrig åt fel håll av sin egen politik.
//      Mål kan vara tal, ett läge i förhållande till hushållen/folket ('hh'/'pop') eller en faktor på dagens värde
//      ('x'). Barnafödandet har inget mål alls uppåt — det växer med poängen (no limits), och statistics.js låter
//      det gå förbi de gamla taken så länge landet är stabilt (SOFT).
//
// Ren logik — main.js kopplar in den (applyGameToIndicators, tickBudget, eventCtx, fliken BUDGET).
import { IND } from './statistics.js';
import { AREAS, REGS, TAXES, PROJECTS } from './budget.js';
import { levelWeight } from './research-effects.js';
import { POLICY_V5 } from './budget-data5.js';
import { POLICY_V7 } from './budget-data7.js';   // V5.39 VARDAGEN V2: de nya vardagsreglagen

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fin = Number.isFinite;

// ---------- områdena ----------
// a: utgiftsområden {id: vikt} · r: reglage/skatter {id: vikt per steg åt det håll som HÖJER värdet}
// p: byggprojekt {id: poäng när klart} · s: forskning {gren: vikt per nivå} · l: lagar {lag: {val: poäng}}
// i: [mått, gott mål, dåligt mål, { log, k }] · hl: halveringstid i dagar för dragkraften
export const DOMAINS = {
  housing: { name: 'BOSTÄDER', icon: '\u{1F3D8}\u{FE0F}', hl: 120,
    a: { housing: 1, housebuild: 1.4, houseallow: 0.4, homeless: 0.4, rural: 0.2, regions: 0.15 },
    r: { rentctl: -0.5, permitdays: -0.9, mortgage: -0.15, ltv: -0.3, amortreq: 0.3, startloan: -0.1, land: 0.6, stamp: -0.3, proptax: 0.3 },
    p: { homes: 5, newtown: 6, capital: 1 },
    s: { infrastructure: 0.5, engineering: 0.5 },
    l: {
      housing: { upzoning: 4, public: 3, coop: 2, landtax: 3, norent: 2, righttobuy: 0.5, market: 1, deregulated: 1, rentcontrol: -2, allocated: -1.5, clearances: -3 },
      urban_planning: { radiantcity: 5, newtowns: 4, upzoning: 4, masterplan: 2, regional: 1, developer: 1.5, minimal: 1, nozoning: 2, forcedclearance: -2 },
      red_tape: { nopermits: 3, bonfire: 2, onestop: 1.5, silence: 1, thorough: -1, stamps: -2, licenceraj: -3, kafka: -4 },
    },
    i: [['houseprice', 4.5, 16, { log: 1 }], ['housingshort', 'hh0.002', 'hh0.06', { log: 1 }], ['homeless', 'pop0.0003', 'pop0.006', { log: 1 }],
      ['rentshare', 20, 42], ['slums', 0.5, 45, { log: 1 }], ['segreg', 25, 60, { k: 0.4 }]] },
  health: { name: 'VÅRDEN', icon: '\u{1F3E5}', hl: 120,
    a: { health: 1, primarycare: 1, emergency: 0.5, psych: 0.4, dental: 0.2, drugs: 0.4, elder: 0.3, maternity: 0.3, pandemic: 0.2, vaccine: 0.2,
      publichealth: 0.3, resmed: 0.5, regions: 0.2 },
    r: { sickpay: 0.05 },
    p: { hospital: 4 },
    s: { healthcare: 0.8, medicine: 0.6 },
    l: {
      healthcare: { limitless: 5, statemed: 3, fullyfree: 3, free: 2, socialins: 1.5, mandate: 1, employer: -0.5, savings: -1, mostlyunfree: -2, unfree: -3, usefulfirst: -2 },
      healthcare_quality: { medcity: 5, frontier: 4, extra: 3, modern: 2, digital: 1.5, prevention: 1.5, primary: 0.5, barefoot: -1, low: -2, minimal: -3, doctorexport: -4 },
      mental_health: { weeklytherapy: 3, strongpsych: 2, youthclinics: 1.5, community: 1, talking: 1, copay: -0.5, apps: 0, private: -1, nocare: -2, confinement: -2 },
    },
    i: [['carewait', 12, 200, { log: 1 }], ['life', 86, 68, { k: 0.5 }], ['lifefem', 89, 71, { k: 0.5 }], ['lifemale', 84, 65, { k: 0.5 }],
      ['infmort', 1.8, 45, { log: 1, k: 0.6 }], ['u5mort', 2.5, 70, { log: 1, k: 0.6 }], ['neonatal', 1.2, 30, { log: 1, k: 0.6 }], ['matmort', 3, 350, { log: 1, k: 0.6 }],
      ['doctors', 5, 0.4, { log: 1 }], ['nurses', 14, 1, { log: 1 }], ['beds', 6, 0.6, { log: 1, k: 0.5 }], ['mentalill', 7, 24],
      ['suicide', 5, 22, { log: 1, k: 0.6 }], ['oop', 8, 60, { k: 0.6 }]] },
  edu: { name: 'SKOLAN', icon: '\u{1F393}', hl: 180,
    a: { edu: 1, teachers: 1, childcare: 0.4, schoolfood: 0.3, univ: 0.5, vocational: 0.3, adulted: 0.2, libraries: 0.2, regions: 0.15 },
    r: { student: 0.1, voucher: 0.02 },
    p: { science: 2 },
    s: { education: 1 },
    l: {
      education: { summerhill: 2, nonecomp: 1, freewill: 0.5, vouchers: 1, free: 2, dual: 2, strict: 1.5, stem: 2.5, verystrict: 1, patriotic: -1, authority: -0.5,
        boarding: 0.5, harvestschool: -4, loyaltyexams: -3 },
      university: { freephd: 4, studentwage: 3, free: 2, gradtax: 0.5, highfees: -1, forprofit: -1, moocs: 2, partyonly: -3 },
    },
    i: [['pisa', 560, 360], ['literacy', 99.5, 55, { k: 0.6 }], ['youthlit', 99.8, 60, { k: 0.6 }], ['learnpov', 2, 75, { log: 1 }],
      ['tertiary', 85, 8, { k: 0.7 }], ['schoolyears', 13.5, 5, { k: 0.5 }], ['preschool', 98, 15], ['pupilteacher', 10, 45, { log: 1 }],
      ['secondary', 110, 30, { k: 0.5 }], ['trainedteach', 98, 50]] },
  safety: { name: 'TRYGGHETEN', icon: '\u{1F693}', hl: 90,
    a: { police: 1, courts: 0.6, crimeprev: 0.6, youth: 0.4, probation: 0.4, victims: 0.2, intel: 0.2, border: 0.2, cyber: 0.2, addiction: 0.2,
      childprot: 0.15, labmarket: 0.15 },
    p: { prison: 1.5, cybershield: 1 },
    s: { safety: 1 },
    l: {
      policing: { zerocrime: 5, community: 2, oversight: 1, tough: 1, militarized: 0.5, predictive: 1.5, unarmed: -1, abolished: -4, curfew: 0.5 },
      organized_crime: { gangamnesty: 3, publichealth: 1, focused: 2, exitprog: 2, gangregister: 1.5, membershipban: 1.5, stopzones: 1, bossisolation: 2, massarrest: 1 },
      rehabilitation: { freshstart: 3, open: 1, veryhigh: 2, high: 1.5, halfway: 1, extended: 1, workrelease: 1, shortened: -0.5, private: -0.5,
        unavailable: -2, nonexistent: -3, reeducation: -1 },
    },
    i: [['homicide', 0.6, 25, { log: 1 }], ['robbery', 'x0.35', 'x2.5', { log: 1, k: 0.8 }], ['burglary', 'x0.4', 'x2.2', { log: 1, k: 0.8 }],
      ['assault', 'x0.5', 'x2', { log: 1, k: 0.7 }], ['theft', 'x0.5', 'x1.8', { log: 1, k: 0.6 }], ['shootings', 0.1, 15, { log: 1 }],
      ['gangs', 'x0.3', 'x2.5', { log: 1 }], ['knifecrime', 'x0.4', 'x2.5', { log: 1 }], ['bombings', 'x0.3', 'x3', { log: 1 }],
      ['youthcrime', 'x0.4', 'x2', { log: 1 }], ['feelsafe', 90, 35], ['clearance', 65, 12], ['murdersolved', 95, 30], ['policetrust', 88, 30],
      ['response', 'x0.5', 'x2', { log: 1 }], ['courtwait', 'x0.5', 'x2.5', { log: 1 }], ['recidivism', 15, 65], ['prisonocc', 85, 220, { k: 0.5 }]] },
  labor: { name: 'ARBETET', icon: '\u{1F4BC}', hl: 90,
    a: { labmarket: 1.2, adulted: 0.5, vocational: 0.6, infra: 0.3, bizsupport: 0.4, digital: 0.2, childcare: 0.2, rehab: 0.2, railways: 0.1, roads: 0.1 },
    r: { ui: -0.05, minwage: -0.1, payroll: -0.2, jobtax: 0.3, karens: 0.1, inc: -0.04 },
    s: { economy: 1 },
    l: {
      job_security: { danish: 2, kurzarbeit: 1.5, permitlayoffs: 0.5, atwill: 0.5, jobforlife: 1, seniority: -0.5, reinstatement: -0.5, arbitrary: -1 },
      welfare: { jobguarantee: 3, flexicurity: 2.5, workfare: 1, ubi: 0.5 },
      unions: { codetermination: 1, ghent: 1 },
    },
    i: [['unemp', 2.5, 22], ['youthunemp', 6, 45], ['neet', 4, 35], ['emprate', 80, 40, { k: 0.5 }], ['lfpr', 78, 45, { k: 0.5 }],
      ['vulnemp', 'x0.6', 'x1.5', { k: 0.5 }], ['migemp', 75, 35, { k: 0.5 }]] },
  family: { name: 'BARNAFÖDANDET', icon: '\u{1F476}', hl: 150,
    a: { fertility: 1.4, childcare: 0.7, maternity: 0.5, housing: 0.3, housebuild: 0.3, houseallow: 0.3, social: 0.2 },
    r: { childben: 0.5, parental: 0.8, babybonus: 0.8, famtax: 0.6, daycarefee: -0.5, startloan: 0.1, workweek: -0.1, vacation: 0.05 },
    p: { children: 6, homes: 1, newtown: 1 },
    s: { childbirth: 1.4 },
    l: {
      popgrowth: { robotfuture: -1, discouraged: -3, planning: -4, twochild: -3, babybonus: 3, encouraged: 3, familytax: 4, childtax: 2, mandatory: 3, birthdecree: 4 },
      parental_leave: { parentwage: 4, homecare: 3, generous: 3, equal: 2, long: 2, paid: 1, employer: -0.5, unpaid: -1.5, none: -3, pregnancytest: -3 },
      childcare: { kibbutz: 4, compulsory: 2, free: 3, subsidized: 2, workplace: 1, familycash: 2, private: -1, none: -2, childwork: -2 },
    },
    // fert: inget tak uppåt — målet växer med roten ur poängen (FERT_K · √poäng barn), födelsetalet följer med
    i: [['fert', 'free', 'x0.65']] },
  env: { name: 'MILJÖN', icon: '\u{1F333}', hl: 150,
    a: { env: 1, climate: 1.2, nature: 0.4, cleanair: 0.5, recycling: 0.3, transit: 0.4, railways: 0.3, resclim: 0.5, energy: 0.3 },
    r: { co2: 0.5, fuel: 0.3, greenbonus: 0.2, congest: 0.2, flight: 0.1, plastic: 0.05, eltax: 0.05 },
    p: { nuclear: 3, offwind: 3, hydrogen: 3, dam: 2, metro: 1 },
    s: { climate: 1, energy: 0.6 },
    l: {
      environment: { organicnow: 5, rightsofnature: 4, strict: 3, thirty: 3, strong: 2, trading: 1.5, voluntary: -1, weak: -2, none: -3, frontier: -3, sacrifice: -5 },
      energy: { renewable: 3, green: 3, carbontax: 2, nuclear: 2, gasbridge: 0.5, fossil: -2, fuelsubsidy: -2, dominance: -2, freeenergy: 3, rationing: -1, blackouts: -3 },
    },
    i: [['co2', 'x0.35', 'x1.6', { log: 1 }], ['pm25', 6, 60, { log: 1 }], ['airdeath', 'x0.4', 'x1.6', { log: 1 }], ['renewelec', 95, 10, { k: 0.6 }],
      ['renew', 70, 8, { k: 0.5 }], ['protected', 30, 3, { k: 0.5 }], ['ghg', 'x0.4', 'x1.5', { log: 1 }], ['fossilelec', 5, 90, { k: 0.5 }]] },
  infra: { name: 'INFRASTRUKTUREN', icon: '\u{1F6E3}\u{FE0F}', hl: 150,
    a: { infra: 1, railways: 0.7, roads: 0.6, energy: 0.6, water: 0.5, transit: 0.5, digital: 0.5, aviation: 0.2, shipping: 0.2 },
    p: { hsr: 3, motorway: 2, metro: 2, grid: 2, fiber: 2, bridge: 1, port: 1, airport: 1, cleanwater: 2 },
    s: { infrastructure: 1, logistics: 0.5, computing: 0.4, energy: 0.3 },
    l: { transport: { carfree: 1, freetransit: 2, transitfirst: 2, highspeed: 3, roads: 1, carnation: 0.5, travelpermits: -3, freepetrol: 1 } },
    i: [['commute', 18, 75], ['broadband', 50, 2, { k: 0.5 }], ['internet', 98, 20, { k: 0.5 }], ['elec', 100, 40], ['water', 100, 50],
      ['sanitation', 99, 30, { k: 0.6 }], ['elprice', 'x0.6', 'x1.8', { log: 1 }], ['elecloss', 3, 30], ['rail', 'x1.6', 'x0.6', { log: 1, k: 0.5 }],
      ['lpi', 4.3, 2, { k: 0.5 }], ['traffic', 'x0.5', 'x1.8', { log: 1 }]] },
  welfare: { name: 'VÄLFÄRDEN', icon: '\u{1F91D}', hl: 60,
    a: { social: 1, pension: 0.5, elder: 0.4, houseallow: 0.3, disability: 0.4, homeless: 0.3, fertility: 0.1, regions: 0.3 },
    r: { ui: 0.04, sickpay: 0.04, pensguar: 0.4, minwage: 0.3, childben: 0.2 },
    s: { economy: 0.3 },
    l: { welfare: { freeall: 5, statepays: 4, extreme: 3, ubi: 3, huge: 2.5, flexicurity: 2, coverage: 1.5, jobguarantee: 1.5, cct: 0.5, workfare: -0.5,
      little: -1.5, none: -3, independent: -2, xindependence: -3, pauperbadge: -3 } },
    i: [['poverty', 'x0.3', 'x2', { log: 1 }], ['natpov', 'x0.5', 'x1.8', { log: 1 }], ['gini', 26, 52, { k: 0.6 }], ['poverty365', 'x0.5', 'x1.6', { log: 1 }],
      ['poverty685', 'x0.6', 'x1.5', { log: 1 }], ['homeless', 'x0.6', 'x1.8', { log: 1, k: 0.5 }]] },
  integ: { name: 'INTEGRATIONEN', icon: '\u{1F517}', hl: 150,
    a: { integ: 1.2, labmarket: 0.4, adulted: 0.4, childcare: 0.2, equality: 0.2, youth: 0.2, libraries: 0.1, housebuild: 0.1 },
    s: { integration: 1 },
    l: {},
    i: [['integ', 85, 20], ['migemp', 78, 35], ['segreg', 20, 70], ['xenophobia', 6, 50], ['exclusion', 0.5, 15]] },
  gov: { name: 'STYRET & KORRUPTIONEN', icon: '\u{1F3DB}\u{FE0F}', hl: 120,
    a: { audit: 2, admin: 0.8, taxadmin: 0.4, digital: 0.6, courts: 0.4, elections: 0.6 },
    s: { corruption: 1, political: 0.6 },
    l: { anti_corruption: { aigov: 5, agency: 3, opengov: 3, whistle: 2, assetdecl: 2, gifts: -1, immunity: -2, patronage: -3, kleptocracy: -5 } },
    i: [['bribery', 1, 50, { k: 0.6 }], ['firmbribe', 2, 45, { k: 0.6 }], ['corruptgov', 1.8, -1.5, { k: 0.5 }], ['goveff', 1.8, -1.5, { k: 0.5 }],
      ['rulelaw', 1.8, -1.5, { k: 0.4 }], ['trustgov', 70, 15, { k: 0.5 }], ['taxevasion', 5, 45, { k: 0.5 }], ['shadow', 6, 45, { k: 0.5 }]] },
  food: { name: 'MATEN', icon: '\u{1F33E}', hl: 120,
    a: { agri: 1, resagri: 0.6, water: 0.3, schoolfood: 0.3 },
    p: { desert: 3 },
    s: { agriculture: 1 },
    l: { agriculture: { greatleap: 2, subsidized: 1, biotech: 2, agribusiness: 1, landreform: 1, collective: -1, requisition: -3, landgrab: -2 } },
    i: [['undernourish', 1, 35, { log: 1 }], ['stunting', 3, 45, { log: 1 }], ['foodprice', 'x0.8', 'x1.5', { log: 1, k: 0.6 }],
      ['cerealyield', 'x1.5', 'x0.6', { log: 1, k: 0.5 }]] },
};
// BUDGETEN V5 (budget-data5.js): de nya posterna läggs in i områdenas budgetposter, reglage och byggprojekt
for (const [dom, add] of [...Object.entries(POLICY_V5), ...Object.entries(POLICY_V7)]) {
  const D = DOMAINS[dom];
  if (!D) continue;
  for (const f of ['a', 'r', 'p']) if (add[f]) D[f] = { ...(D[f] || {}), ...add[f] };
}
export const DOMAIN_IDS = Object.keys(DOMAINS);
// barn per kvinna i barnafödandets mål: FERT_K · √poängen (utan tak — avtagande, men aldrig stopp; se statistics.js: SOFT)
export const FERT_K = 0.35;
// dragkraftens kurva: p / (p + H), tak åt det goda och dåliga hållet
const H_GOOD = 10, H_BAD = 6, W_GOOD = 0.92, W_BAD = 0.85;
// nedskärningar river fort men inte allt: det dåliga målet nås till högst tre fjärdedelar
const BAD_K = 0.75;

// ---------- stabiliteten (calmOf) ----------
// 1 = lugnt och stabilt land: politiken når ut fullt och de mjuka taken är öppna (statistics.js: SOFT).
// 0 = kaos: det goda når bara ut till 40 %, taken är hårda som förut.
export function calmOf({ stability = 0, unrest = 0, approval = 0, griev = 0, war = false, crisis = false, chaos = 0, shift = false } = {}) {
  const parts = {
    stability: stability / 220, unrest: -unrest / 200, approval: approval / 400, griev: -griev / 220,
    war: war ? -0.25 : 0, crisis: crisis ? -0.2 : 0, chaos: -0.4 * (chaos || 0), shift: shift ? -0.15 : 0,
  };
  const x = 0.55 + Object.values(parts).reduce((a, v) => a + v, 0);
  return { c: clamp((x - 0.25) / 0.45, 0, 1), x, parts };
}

// ---------- poängen ----------
const DEF_OF = (id) => (AREAS[id] ? ['area', AREAS[id]] : REGS[id] ? ['reg', REGS[id]] : TAXES[id] ? ['tax', TAXES[id]] : null);
const sumAreas = (c) => Object.keys(AREAS).reduce((a, k) => a + Math.max(0, c?.[k] || 0), 0);
// ett utgiftsområde: nivå (procentenheter av BNP i postens enhet) + kvot mot start + andelen av alla utgifter mot start
function areaTerm(b, id, tot) {
  const D = AREAS[id];
  if (!D) return 0;
  const s0 = b.start?.area?.[id] ?? 0, c = b.cur?.area?.[id] ?? s0, u = D.unit;
  if (Math.abs(c - s0) < 1e-9) return 0;
  const lvl = 0.5 * (c - s0) / u;
  const rat = 1.5 * Math.log((c + u / 2) / (s0 + u / 2));
  const sh = tot.s > 0 && tot.c > 0 ? 0.7 * Math.log(((c + u / 2) / tot.c) / ((s0 + u / 2) / tot.s)) : 0;
  return clamp(lvl + rat + sh, -8, 12);
}
// ett reglage eller en skatt: steg mot start (skatterna: en tolftedel av spannet per steg)
function regTerm(b, id) {
  const X = DEF_OF(id);
  if (!X || X[0] === 'area') return 0;
  const [kind, D] = X;
  const s0 = b.start?.[kind]?.[id], c = b.cur?.[kind]?.[id];
  if (!fin(s0) || !fin(c) || Math.abs(c - s0) < 1e-9) return 0;
  const per = D.per || Math.max(D.step || 1, (D.max - D.min) / 12);
  return clamp((c - s0) / per, -10, 10);
}
// rikets budget, forskning och lagar → { dom: { p, parts: [[text, poäng]] } }
export function policyScores(b, research = {}, laws = {}) {
  const out = {};
  const tot = { s: sumAreas(b?.start?.area), c: sumAreas(b?.cur?.area) };
  for (const [dom, D] of Object.entries(DOMAINS)) {
    const parts = [];
    const put = (txt, x) => { if (Math.abs(x) >= 0.05) parts.push([txt, Math.round(x * 10) / 10]); };
    if (b?.start && b?.cur) {
      for (const [id, w] of Object.entries(D.a || {})) put(`${AREAS[id]?.icon || ''} ${AREAS[id]?.name || id}`, w * areaTerm(b, id, tot));
      for (const [id, w] of Object.entries(D.r || {})) { const X = DEF_OF(id); if (X) put(`${X[1].icon} ${X[1].name}`, w * regTerm(b, id)); }
      for (const [id, pts] of Object.entries(D.p || {})) {
        const pr = b.proj?.[id];
        if (pr && PROJECTS[id]) put(`${PROJECTS[id].icon} ${PROJECTS[id].name}${pr.done ? '' : ' (BYGGS)'}`, pr.done ? pts : pts * 0.3 * (pr.prog || 0));
      }
    }
    for (const [br, w] of Object.entries(D.s || {})) put(`\u{1F52C} FORSKNING: ${br.toUpperCase()} ${research?.[br] || 0}`, w * levelWeight(research?.[br] || 0));
    for (const [cat, opts] of Object.entries(D.l || {})) { const o = laws?.[cat]; if (o && opts[o]) put(`\u{2696}\u{FE0F} LAGEN: ${cat.toUpperCase()} = ${o.toUpperCase()}`, opts[o]); }
    const p = parts.reduce((a, [, x]) => a + x, 0);
    parts.sort((x, z) => Math.abs(z[1]) - Math.abs(x[1]));
    out[dom] = { p: Math.round(p * 10) / 10, parts };
  }
  return out;
}
// poäng → dragkraft (−0,85 … 0,92). calm (0–1) dämpar det goda: i kaos når politiken inte ut.
export function strengthOf(p, calm = 1) {
  if (p > 0) return Math.min(W_GOOD, p / (p + H_GOOD)) * (0.4 + 0.6 * clamp(calm, 0, 1));
  if (p < 0) return -Math.min(W_BAD, -p / (-p + H_BAD));
  return 0;
}
// målen för dragkraften just nu: { dom: { p, w, parts } }
export function policyTargets(b, research, laws, calm = 1) {
  const sc = policyScores(b, research, laws);
  const out = {};
  for (const [dom, x] of Object.entries(sc)) out[dom] = { ...x, w: strengthOf(x.p, calm) };
  return out;
}
// en dag: dragkraften glider mot målet (b.pol = { w: {dom: x}, p: {dom: poäng} }) → true om något ändrats märkbart
export function policyGlide(b, T) {
  if (!b || !T) return false;
  b.pol ||= { w: {}, p: {} };
  b.pol.w ||= {}; b.pol.p ||= {};
  let moved = false;
  for (const [dom, D] of Object.entries(DOMAINS)) {
    const t = T[dom]?.w ?? 0, v = b.pol.w[dom] ?? 0;
    const k = 1 - 0.5 ** (1 / Math.max(5, D.hl));
    let nv = v + (t - v) * k;
    if (Math.abs(nv - t) < 1e-4) nv = t;
    if (Math.abs(nv) < 1e-4) delete b.pol.w[dom]; else b.pol.w[dom] = Math.round(nv * 1e5) / 1e5;
    if (Math.abs(nv - v) > 1e-3) moved = true;
    if (T[dom]?.p) b.pol.p[dom] = T[dom].p; else delete b.pol.p[dom];
  }
  return moved;
}
// ett äldre parti (eller en ny version): b.pol finns inte — dragkraften börjar på noll och glider in
export function cleanPolicy(b) {
  if (!b) return b;
  if (!b.pol || typeof b.pol !== 'object') b.pol = { w: {}, p: {} };
  for (const k of ['w', 'p']) if (!b.pol[k] || typeof b.pol[k] !== 'object') b.pol[k] = {};
  for (const k of Object.keys(b.pol.w)) if (!DOMAINS[k] || !fin(b.pol.w[k])) delete b.pol.w[k];
  return b;
}

// ---------- målen i statistiken ----------
// ett mål: tal, 'hh0.002' (andel av hushållen), 'pop0.0003' (andel av folket) eller 'x0.4' (gånger dagens värde)
function goalOf(g, v, out) {
  if (typeof g === 'number') return g;
  if (typeof g !== 'string') return null;
  const n = Number(g.replace(/^[a-z]+/, ''));
  if (g.startsWith('hh')) return (out.households > 0 ? out.households : (out.pop || 0) / 2.5) * n;
  if (g.startsWith('pop')) return (out.pop || 0) * n;
  if (g.startsWith('x')) return v * n;
  return null;
}
// är högt bra för måttet? (måtten utan åsikt: det goda målet avgör)
function highGood(id, good, bad, v, out) {
  const b = IND[id]?.better;
  if (b === 'high') return true;
  if (b === 'low') return false;
  const g = goalOf(good, v, out), z = goalOf(bad, v, out);
  return g == null || z == null ? true : g >= z;
}
// dra v mot målet g med styrkan a (0–1)
function pull(v, g, a, log) {
  if (log && v > 0 && g > 0) return Math.exp(Math.log(v) + a * (Math.log(g) - Math.log(v)));
  return v + a * (g - v);
}
// Lägg politikens mål på rikets mått (main.js: applyGameToIndicators, efter budgeten).
// W = { dom: dragkraft } (det som glidit in, eller målet). P = { dom: poäng } (barnafödandets mål).
// → { moved: { mått: [före, efter] }, birthD (födda per 1 000 som politiken lagt till) }
export function applyPolicy(out, W, P = {}) {
  const moved = {};
  let birthD = 0;
  if (!out || !W) return { moved, birthD };
  for (const [dom, D] of Object.entries(DOMAINS)) {
    const w = W[dom] || 0;
    if (Math.abs(w) < 1e-4) continue;
    for (const [id, good, bad, opt = {}] of D.i) {
      const v = out[id];
      if (!fin(v)) continue;
      const a = clamp(Math.abs(w) * (opt.k ?? 1) * (w < 0 ? BAD_K : 1), 0, 0.95);
      let g;
      if (good === 'free') {
        // barnafödandet: inget tak uppåt — målet växer med poängen
        g = w > 0 ? v + FERT_K * Math.sqrt(Math.max(0, P[dom] || 0)) : goalOf(bad, v, out);
      } else g = goalOf(w > 0 ? good : bad, v, out);
      if (!fin(g)) continue;
      const hi = good === 'free' ? true : highGood(id, good, bad, v, out);
      // politiken drar aldrig ett mått åt fel håll: det goda bara om målet är bättre, det dåliga bara om det är sämre
      const better = hi ? g > v : g < v;
      if ((w > 0) !== better) continue;
      let nv = pull(v, g, a, !!opt.log);
      const d = IND[id];
      if (d) nv = Math.max(d.min ?? -Infinity, Math.min(d.max ?? Infinity, nv));
      if (!fin(nv) || Math.abs(nv - v) < 1e-12) continue;
      out[id] = nv;
      moved[id] = moved[id] ? [moved[id][0], nv] : [v, nv];
    }
  }
  // födelsetalet och befolkningstillväxten följer barnen per kvinna
  const f = moved.fert;
  if (f && f[0] > 0 && fin(out.birth)) {
    const b0 = out.birth;
    out.birth = Math.max(IND.birth?.min ?? 0, Math.min(IND.birth?.max ?? 200, b0 * (f[1] / f[0]) ** 0.9));
    birthD = out.birth - b0;
    moved.birth = [b0, out.birth];
    if (fin(out.popgrowth)) out.popgrowth = Math.min(IND.popgrowth?.max ?? 15, out.popgrowth + birthD / 10);
    if (fin(out.pop) && out.pop > 0) {
      const extra = birthD / 1000 * out.pop;
      if (fin(out.births)) out.births += extra;
      if (fin(out.popchange)) out.popchange += extra;
    }
  }
  // bostadsbristen och de hemlösa hänger ihop med priset: följer priset om bara det rörts
  return { moved, birthD };
}

// ---------- händelserna (events.js: c.bud) ----------
// dom.<område> = poängen, w.<område> = dragkraften, area(id) = posten nu delat med start, proj(id) = 0 inget / 1 byggs / 2 klart,
// cuts / ups = antal områden under 60 % / över 150 % av start, calm = stabiliteten (0–1)
export function policyEventCtx(b, T, calm = 1) {
  const dom = {}, w = {};
  for (const k of DOMAIN_IDS) { dom[k] = T?.[k]?.p ?? 0; w[k] = b?.pol?.w?.[k] ?? 0; }
  let cuts = 0, ups = 0;
  for (const k of Object.keys(AREAS)) {
    const s0 = b?.start?.area?.[k], c = b?.cur?.area?.[k];
    if (!(s0 > 0) || !fin(c)) continue;
    if (c <= s0 * 0.6) cuts++;
    else if (c >= s0 * 1.5) ups++;
  }
  return {
    dom, w, cuts, ups, calm,
    area: (id) => { const s0 = b?.start?.area?.[id], c = b?.cur?.area?.[id]; return s0 > 0 && fin(c) ? c / s0 : fin(c) && c > 0 ? 3 : 1; },
    proj: (id) => { const p = b?.proj?.[id]; return p ? (p.done ? 2 : 1) : 0; },
  };
}
