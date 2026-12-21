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
// EKONOMINS BÄRKRAFT (Carl 12-05: «budgeten också ska vara kopplad till din ekonomi, så har du mega stark
// ekonomi ska du fortfarande klara dig även fast din budget är enorm»). Allt ovan är procent av BNP, så en
// stor budget gick alltid med underskott hur stark ekonomin än blev. Nu mäts ekonomins styrka MOT STARTEN
// (carryOf: näringslivet, ekonomiforskningen, statens inkomster, rikets BNP, råvarorna och kreditbetyget).
// Har ekonomin vuxit bär den utgifter över startläget utan underskott: växande skattebaser ger staten mer
// (`room` i % av BNP per år, och områdenas tak höjs). Har den krympt kostar varje utgift över start mer
// (`penRate`). Bärkraften rör bara utgifter över startläget och projekten — en orörd budget ändrar fortfarande
// ingenting, och den kan aldrig ge mer än det som läggs (inga gratispengar).
//
// STATLIGA BYGGPROJEKT (PROJECTS): stora nationella bygen — höghastighetsbana, kärnkraft, flygplats …
// Kostnaden (% av BNP totalt) dras ur statskassan dag för dag under byggtiden, och när bygget är klart ger
// det bestående effekter och kostar en liten drift. Står pengarna still (krediten slut) står bygget still.
// Tillståndet ligger i state.solo.budget.proj, så det sparas med budgeten.
//
// BUDGETEN V3 (Carl 12-08: «utveckla … budgeten enormt mycket»), data i budget-data.js:
//   · tretton nya områden (domstolar, gränsskydd, psykiatri, tandvård, förskola, vuxenutbildning, hemlöshet,
//     pandemiberedskap, sjöfart, turism, ungdomar, statlig information, diaspora) — 34 områden i sju sektorer
//   · tretton nya reglage (arbetsgivaravgift, koldioxidskatt per ton, sjukpenning, karensdagar, garantipension,
//     vinstdelning, ROT/RUT, skolpeng, trängselskatt, lyxskatt, digital tjänsteskatt, flygskatt, bolåneskydd)
//   · fjorton nya byggprojekt (28 totalt)
//   · BUDGETPROPOSITIONEN: utgifterna per sektor mot starten, de största satsningarna och nedskärningarna
//   · BUDGETREGELN: lagen Debt brake (skuldbroms, överskottsmål, balanskrav, stabilitetspakten, gyllene regeln …)
//     sätter ett mål för budgetsaldot. Saldot = landets verkliga saldo vid start (ctx0.bal) + budgeten mot start.
//     Trovärdigheten räknas som skillnaden mot startsaldot under SAMMA regel, så en orörd budget ändrar
//     fortfarande ingenting och ett lagbyte ensamt flyttar inget i budgeten (lagen har sina egna effekter).
//     Varje ändring som för saldot under målet kostar stabilitet, kreditbetyg och förtroende (och missnöje när
//     budgeten läggs fram), varje steg mot målet ger tillbaka och lite marginal över målet ger en liten bonus.
//
// BUDGETEN V5 (Carl 12-12: «Utöka också budgeten mycket mer»), data i budget-data5.js: tio nya skatter (i grupper),
// nittionio nya områden (åtta nya sektorer: försvarsmakten, rättsväsendet, specialistvården, universitet per område,
// transporterna, natur & hav, företag & handel, minoriteter & urfolk), trettioen nya reglage och femton nya byggprojekt.
// De nya posterna styr också politikens mål (POLICY_V5 → policy.js DOMAINS).
//
// Ren logik, data och fliken — main.js håller tillståndet (state.solo.budget) och kopplar in det.
import { IND, fmtInd } from './statistics.js';
import { money } from './real.js';
import { STATS } from './stats.js';
import { GRIEV_KINDS, YEAR_DAYS } from './realism.js';
import { AREAS_V3, INV_AREAS, SECTORS, REGS_V3, REG_SECS, LAW_RANGE_V3, PROJECTS_V3, RES_SV_V3, LAW_SV, FISCAL_RULES, RULE_FX, startV3 } from './budget-data.js';
import { TAXES_V4, AREAS_V4, INV_V4, SECTOR_ADD, SECTORS_V4, REGS_V4, REG_SECS_V4, LAW_RANGE_V4, PROJECTS_V4, RES_SV_V4, startV4 } from './budget-data4.js';
import { TAXES_V5, TAX_SECS, AREAS_V5, INV_V5, SECTOR_ADD_V5, SECTORS_V5, REGS_V5, REG_SECS_V5, LAW_RANGE_V5, PROJECTS_V5, RES_SV_V5, startV5 } from './budget-data5.js';
import { REGS_V6, VARDAG_SECS, startV6 } from './budget-data6.js';   // V5.38 VARDAGEN
import { REGS_V7, VARDAG_SECS_V7, LAW_RANGE_V7, startV7 } from './budget-data7.js';   // V5.39 VARDAGEN V2
export { SECTORS, REG_SECS, FISCAL_RULES } from './budget-data.js';

export const BUDGET_V = 7;   // 7: V5.39 VARDAGEN V2 — 179 nya vardagsreglage (budget-data7.js), 21 grupper och sökrutan · 6: V5.38 VARDAGEN — 70 nya vardagsreglage (budget-data6.js), skattebaserna × 1,8 och budgetens pengar efter befolkningen · 5: BUDGETEN V5 — 287 poster och 47 byggprojekt (budget-data5.js) · 4: BUDGETEN V4 — 147 poster (budget-data4.js) och politikens mål (policy.js, b.pol) · tidigare: 2: bärkraften, tio nya områden, sju nya reglage och byggprojekten · 3: V3 (se ovan)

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
    desc: 'Museer, bibliotek, teatrar och fritidsgårdar. Ett land att vara stolt över.' },
  aid: { name: 'BISTÅND', icon: '\u{1F30D}', unit: 0.3, max: 3, stat: [],
    mods: { polpower: 3, ideopower: 2, justtime: 4 }, big: { approval: -0.5 }, griev: null,
    mul: { asylum: -0.03 },
    desc: 'Pengar till fattigare länder. Ger anseende i världen — och gör det svårare att motivera krig. FN:s mål är 0,7 % av BNI.' },
  // --- V2: tio nya områden ---
  housing: { name: 'BOSTÄDER', icon: '\u{1F3D8}\u{FE0F}', unit: 0.4, max: 5, stat: [],
    mods: { welfare: 3, qol: 3, approval: 1 }, cut: { unrest: 1.5 }, griev: 'valfard',
    add: { segreg: -0.5 }, mul: { homeless: -0.12, housingshort: -0.12, rentshare: -0.04, slums: -0.1, houseprice: -0.03 },
    desc: 'Bostadsbidrag, allmännyttan och statliga lån till nybyggen. Färre hemlösa och kortare bostadsköer.' },
  agri: { name: 'JORDBRUKSSTÖD', icon: '\u{1F33E}', unit: 0.3, max: 4, stat: [],
    mods: { factory: 1.2, approval: 1, qol: 0.5 }, big: { gdp: -0.5 }, cut: { approval: -1 }, griev: 'kris',
    mul: { cerealyield: 0.04, cerealprod: 0.05, undernourish: -0.08, stunting: -0.05, foodprice: -0.03 },
    desc: 'Pengar till bönderna. Billigare mat och mer egen skörd — men det är dyrt och snedvrider marknaden.' },
  intel: { name: 'UNDERRÄTTELSE & CYBERFÖRSVAR', icon: '\u{1F575}\u{FE0F}', unit: 0.15, max: 2, stat: [],
    mods: { safety: 3, stability: 2, readiness: 2 }, big: { freedom: -1.5 }, cut: { safety: -1 }, griev: null,
    mul: { hacking: -0.08, ransomware: -0.08, terror: -0.1, cybercrime: -0.04 },
    desc: 'Säkerhetspolisen, signalspaningen och skyddet mot dataintrång. Tryggare — men den som övervakar mycket inskränker friheten.' },
  integ: { name: 'MIGRATION & INTEGRATION', icon: '\u{1F517}', unit: 0.3, max: 3, stat: [],
    mods: { integration: 7, unrest: -1.5 }, big: { approval: -0.4 }, cut: { integration: -2, unrest: 1 }, griev: 'migration',
    add: { migemp: 1.5, integ: 2 }, mul: { exclusion: -0.08, segreg: -0.06, xenophobia: -0.04 },
    desc: 'Språkkurser, validering av utbildningar och vägar till jobb. Nya medborgare kommer in i samhället fortare.' },
  elder: { name: 'ÄLDREOMSORG', icon: '\u{1F9D3}', unit: 1, max: 8, stat: [],
    mods: { welfare: 3, qol: 2, approval: 2.5, stability: 0.5 }, cut: { approval: -2, unrest: 1.5 }, griev: 'valfard',
    add: { happiness: 0.03, life: 0.15 }, mul: { carewait: -0.05, poverty: -0.02 },
    desc: 'Hemtjänst och äldreboenden. Ju äldre folket blir desto mer kostar det — och de äldre röstar.' },
  space: { name: 'RYMDPROGRAM', icon: '\u{1F680}', unit: 0.1, max: 2, stat: [],
    mods: { research: 4, ideopower: 2, milpower: 1, approval: 0.5 }, griev: null,
    add: { hitech: 0.4 }, mul: { patents: 0.05, researchers: 0.04, ictgoods: 0.03 },
    desc: 'Raketer, satelliter och astronauter. Prestige och teknik som sprids till resten av ekonomin.' },
  digital: { name: 'DIGITALISERING', icon: '\u{1F4BB}', unit: 0.3, max: 4, stat: [],
    mods: { gdp: 1.5, factory: 1, research: 2, corruption: -2 }, griev: null,
    add: { broadband: 2, internet: 2 }, mul: { servers: 0.1, ictserv: 0.05, ictexp: 0.04, bribery: -0.03 },
    desc: 'E-legitimation, digitala myndigheter och bredband på landsbygden. En stat som går fortare och fuskas mindre med.' },
  transit: { name: 'KOLLEKTIVTRAFIK', icon: '\u{1F68C}', unit: 0.3, max: 4, stat: [],
    mods: { qol: 2, gdp: 1, approval: 0.5 }, cut: { approval: -0.8 }, griev: 'miljo',
    add: { commute: -2 }, mul: { cars: -0.03, traffic: -0.04, co2: -0.02, pm25: -0.03, rail: 0.05 },
    desc: 'Bussar, tunnelbana och pendeltåg. Kortare restid, färre bilar och renare luft i städerna.' },
  disaster: { name: 'KATASTROFBEREDSKAP', icon: '\u{1F6A8}', unit: 0.15, max: 2, stat: [],
    mods: { stability: 2, safety: 2, readiness: 1 }, cut: { safety: -1 }, griev: 'trygghet',
    mul: { disasters: -0.1, injurydeath: -0.05, commdeath: -0.04 },
    desc: 'Räddningstjänst, beredskapslager, skyddsrum och vallar mot översvämningar. Det märks först när det smäller.' },
  sport: { name: 'IDROTT & FOLKHÄLSA', icon: '\u{26BD}', unit: 0.1, max: 1.5, stat: [],
    mods: { qol: 1.5, hdi: 0.5, approval: 0.8, integration: 1 }, griev: null,
    add: { happiness: 0.03 }, mul: { overweight: -0.04, diabetes: -0.03, youthcrime: -0.03, mentalill: -0.03, ncd: -0.02 },
    desc: 'Idrottsföreningar, simhallar och elitidrott. Friskare folk, färre unga i brott — och medaljer att vara stolt över.' },
};
// V3: tretton nya områden (budget-data.js) och investeringarna (den gyllene regeln)
Object.assign(AREAS, AREAS_V3);
// V4: femtionio nya områden och åtta nya skatter (budget-data4.js) — de nya områdena hamnar i de gamla sektorerna
// och i två nya (forskning per område, stat & demokrati)
Object.assign(AREAS, AREAS_V4);
Object.assign(TAXES, TAXES_V4);
for (const k of INV_V4) if (!INV_AREAS.includes(k)) INV_AREAS.push(k);
for (const [s, ids] of Object.entries(SECTOR_ADD)) if (SECTORS[s]) for (const k of ids) if (!SECTORS[s].ids.includes(k)) SECTORS[s].ids.push(k);
Object.assign(SECTORS, SECTORS_V4);
// V5: nittionio nya områden och tio nya skatter (budget-data5.js) — i de gamla sektorerna och i åtta nya
// (försvarsmakten, rättsväsendet, specialistvården, universiteten, transporterna, naturen, företagen, minoriteterna)
Object.assign(AREAS, AREAS_V5);
Object.assign(TAXES, TAXES_V5);
for (const k of INV_V5) if (!INV_AREAS.includes(k)) INV_AREAS.push(k);
for (const [s, ids] of Object.entries(SECTOR_ADD_V5)) if (SECTORS[s]) for (const k of ids) if (!SECTORS[s].ids.includes(k)) SECTORS[s].ids.push(k);
Object.assign(SECTORS, SECTORS_V5);
for (const k of INV_AREAS) if (AREAS[k]) AREAS[k].inv = true;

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
  // --- V2: sju nya skatter och regleringar ---
  proptax: { name: 'FASTIGHETSSKATT', sub: '% AV VÄRDET PER ÅR', icon: '\u{1F3E0}', min: 0, max: 5, step: 0.1, unit: '%', per: 0.5, peak: 6, base: 1.5, griev: ['up', 'skatt', 1.5],
    mods: { approval: -0.8, qol: -0.2, gdp: -0.1 },
    add: { gini: -0.15 }, mul: { houseprice: -0.04, hhdebt: -0.015 },
    desc: 'Skatten på hus och mark. Svår att fly från och dämpar bostadspriserna — men villaägarna blir rasande.' },
  inherit: { name: 'ARVSSKATT', sub: '% AV ARVET', icon: '\u{1F4DC}', min: 0, max: 80, step: 5, unit: '%', per: 10, peak: 45, base: 0.015, law: 'inheritance_tax', griev: ['up', 'skatt', 0.5],
    mods: { approval: -0.4, gdp: -0.15, welfare: 0.3 },
    add: { gini: -0.2, top10: -0.2 }, mul: { stockcap: -0.003, taxevasion: 0.01 },
    desc: 'Skatten på det de döda lämnar efter sig. Bryter upp stora förmögenheter — och sätter fart på skatteplaneringen.' },
  sugar: { name: 'SOCKERSKATT', sub: '% PÅ SÖTADE VAROR', icon: '\u{1F36C}', min: 0, max: 60, step: 5, unit: '%', per: 10, peak: 60, base: 0.006, griev: ['up', 'skatt', 0.3],
    mods: { hdi: 0.3, approval: -0.3, qol: 0.1 },
    add: { life: 0.03 }, mul: { overweight: -0.025, diabetes: -0.02, ncd: -0.01 },
    desc: 'Dyrare läsk och godis. Folk blir smalare och friskare — och klagar på förmyndarstaten.' },
  banktax: { name: 'BANKSKATT', sub: '% AV BANKERNAS VINST', icon: '\u{1F3E6}', min: 0, max: 50, step: 1, unit: '%', per: 5, peak: 35, base: 0.02, griev: ['up', 'ekonomi', 0.3],
    mods: { approval: 0.4, gdp: -0.3, factory: -0.2 },
    add: { lendrate: 0.1, gini: -0.05 }, mul: { credit: -0.01, bankbranch: -0.02, atms: -0.01 },
    desc: 'En extra skatt på bankerna. Populär — men bankerna tar ut den av kunderna med dyrare lån.' },
  parental: { name: 'FÖRÄLDRALEDIGHET', sub: 'BETALDA VECKOR', icon: '\u{1F37C}', min: 0, max: 100, step: 2, unit: 'V', per: 10, law: 'parental_leave', griev: ['down', 'valfard', 1.2],
    mods: { welfare: 1.5, approval: 1, qol: 0.8, gdp: -0.2, factory: -0.2 },
    now: { parentalweeks: 10 }, add: { fert: 0.03, birth: 0.2, femlabor: 0.5 },
    desc: 'Hur länge föräldrar får betalt för att vara hemma med barnet. Fler barn och fler kvinnor i arbete — men det kostar.' },
  rentctl: { name: 'HYRESREGLERING', sub: 'TAKET, % UNDER MARKNADSHYRAN', icon: '\u{1F511}', min: 0, max: 60, step: 5, unit: '%', per: 10, law: 'housing', griev: ['down', 'valfard', 0.8],
    mods: { approval: 0.6, welfare: 0.5, factory: -0.2, gdp: -0.15 },
    add: { segreg: 0.3 }, mul: { rentshare: -0.04, housingshort: 0.08, homeless: 0.02 }, spend: -0.02,
    desc: 'Taket för hyrorna. Billigt för den som har ett kontrakt — men kön blir lång och ingen bygger nytt.' },
  student: { name: 'STUDIEMEDEL', sub: '% AV MEDELLÖNEN', icon: '\u{1F4DA}', min: 0, max: 80, step: 5, unit: '%', per: 10, griev: ['down', 'valfard', 0.8],
    mods: { research: 1, hdi: 0.6, approval: 0.6 },
    add: { tertiary: 2, bachelor: 1, tertfem: 1 }, mul: { neet: -0.03 },
    desc: 'Bidrag och lån till den som studerar. Fler läser vidare och forskningen får fler händer.' },
};
Object.assign(REGS, REGS_V3);   // V3: tretton nya reglage (budget-data.js)
Object.assign(REGS, REGS_V4);   // V4: elva nya reglage (budget-data4.js)
for (const g of REG_SECS_V4) if (!REG_SECS.some((x) => x[0] === g[0])) REG_SECS.push(g);
Object.assign(REGS, REGS_V5);   // V5: trettioen nya reglage (budget-data5.js)
for (const g of REG_SECS_V5) if (!REG_SECS.some((x) => x[0] === g[0])) REG_SECS.push(g);
Object.assign(REGS, REGS_V6);   // V5.38 VARDAGEN: sjuttio nya vardagsreglage (budget-data6.js), visas i fliken VARDAGEN
Object.assign(REGS, REGS_V7);   // V5.39 VARDAGEN V2: 179 nya vardagsreglage (budget-data7.js)
// grupperna: en V7-grupp med `into` läggs i den befintliga grupp vars namn innehåller texten, övriga blir nya grupper
for (const [name, ids, into] of VARDAG_SECS_V7) {
  const g = into ? VARDAG_SECS.find((x) => x[0].includes(into)) : VARDAG_SECS.find((x) => x[0] === name);
  if (g) { for (const id of ids) if (!g[1].includes(id)) g[1].push(id); } else VARDAG_SECS.push([name, [...ids]]);
}
// ---------- statliga byggprojekt ----------
// cost = hela kostnaden i % av BNP (dras jämnt under `days` dagar) · upkeep = driften i % av BNP per år när det
// står klart · needs = forskning {gren: nivå} · notLaw = {lag: [val som stoppar bygget]} · pp = ⚖️ för att
// starta · mods = nationsvärden när det står klart (glider in som resten av budgeten) · add/mul = statistiken.
export const PROJECTS = {
  hsr: { name: 'HÖGHASTIGHETSJÄRNVÄG', icon: '\u{1F684}', cost: 2.5, days: 480, upkeep: 0.06, needs: { infrastructure: 3 },
    mods: { gdp: 4, factory: 2, qol: 3, approval: 1 }, add: { commute: -6, lpi: 0.15, gdpgrowth: 0.1 }, mul: { rail: 0.25, airpax: -0.05, co2: -0.03, cars: -0.02 },
    desc: 'Tåg i 300 km/h mellan de största städerna. Halverar restiden — och tar fyra spelår att bygga.' },
  nuclear: { name: 'KÄRNKRAFTSPROGRAM', icon: '\u{2622}\u{FE0F}', cost: 3, days: 600, upkeep: 0.08, needs: { energy: 3 }, notLaw: { energy: ['renewable', 'green'] },
    mods: { factory: 5, gdp: 2, qol: 1 }, add: { nuclear: 15, fossilelec: -10, coal: -6 }, mul: { co2: -0.12, elprice: -0.15, pm25: -0.06, energyimp: -0.2 },
    desc: 'Sex nya reaktorer. Billig, ren el i sextio år — om du orkar vänta fem spelår och lagen tillåter kärnkraft.' },
  airport: { name: 'NY HUVUDSTADSFLYGPLATS', icon: '\u{2708}\u{FE0F}', cost: 1.2, days: 360, upkeep: 0.03, needs: { infrastructure: 1 },
    mods: { gdp: 2, approval: 1, factory: 1 }, add: { fdi: 0.2 }, mul: { tourists: 0.12, airpax: 0.25, airfreight: 0.2, tourrcpt: 0.1 },
    desc: 'En stor flygplats vid huvudstaden. Fler turister, fler affärsresor och mer flygfrakt.' },
  motorway: { name: 'MOTORVÄGSNÄT', icon: '\u{1F6E3}\u{FE0F}', cost: 2, days: 420, upkeep: 0.06,
    mods: { gdp: 3, factory: 3, qol: 1 }, add: { lpi: 0.12, commute: -4 }, mul: { traffic: -0.08, cars: 0.04, co2: 0.03 },
    desc: 'Fyrfiliga vägar mellan alla större städer. Lastbilarna kommer fram — och bilarna blir fler.' },
  homes: { name: 'MILJONPROGRAMMET', icon: '\u{1F3E2}', cost: 3, days: 480, upkeep: 0.02,
    mods: { welfare: 4, qol: 3, approval: 3, integration: -1 }, add: { segreg: 1.5 }, mul: { housingshort: -0.4, homeless: -0.3, rentshare: -0.1, houseprice: -0.1, slums: -0.3 },
    desc: 'En miljon nya bostäder på tio år. Bostadsbristen försvinner — men stora förorter kan bli segregerade.' },
  bridge: { name: 'BRO OCH TUNNEL', icon: '\u{1F309}', cost: 1, days: 360, upkeep: 0.02, needs: { engineering: 2 },
    mods: { gdp: 2, factory: 1.5, integration: 1 }, add: { commute: -3, lpi: 0.08 }, mul: { traffic: -0.03 },
    desc: 'En lång bro och en undervattenstunnel som binder ihop landet. Regionerna växer ihop.' },
  hospital: { name: 'STORSJUKHUS', icon: '\u{1F3E5}', cost: 0.8, days: 300, upkeep: 0.15, needs: { medicine: 2 },
    mods: { hdi: 3, qol: 3, welfare: 2, approval: 2 }, add: { life: 0.4 }, mul: { carewait: -0.2, beds: 0.1, doctors: 0.06, infmort: -0.05 },
    desc: 'Ett universitetssjukhus i världsklass. Kortare köer och längre liv — men driften kostar.' },
  spaceport: { name: 'RYMDBAS', icon: '\u{1F680}', cost: 2, days: 540, upkeep: 0.08, needs: { space: 3 },
    mods: { research: 6, milpower: 3, ideopower: 3, readiness: 2 }, add: { hitech: 1.5 }, mul: { patents: 0.08, researchers: 0.06, ictgoods: 0.05 },
    desc: 'En egen uppskjutningsplats för raketer och satelliter. Världen ser upp till dig.' },
  fiber: { name: 'FIBER TILL ALLA', icon: '\u{1F310}', cost: 0.6, days: 300, upkeep: 0.02, needs: { computing: 2 },
    mods: { gdp: 2, research: 3, factory: 1 }, add: { broadband: 15, internet: 8 }, mul: { ictserv: 0.12, servers: 0.2, newbiz: 0.04 },
    desc: 'Snabbt bredband i varje hus, också på landet. Företagen kan ligga var som helst.' },
  port: { name: 'HAMNUTBYGGNAD', icon: '\u{2693}', cost: 0.9, days: 360, upkeep: 0.03, needs: { logistics: 1 },
    mods: { factory: 3, gdp: 2 }, add: { lpi: 0.08 }, mul: { ports: 0.35, exports: 0.06, imports: 0.04 },
    desc: 'Djupare farleder och nya containerkajer. Mer handel med hela världen.' },
  dam: { name: 'DAMM OCH VATTENKRAFT', icon: '\u{1F4A7}', cost: 1.5, days: 480, upkeep: 0.02, needs: { energy: 1 },
    mods: { factory: 3, qol: 1 }, add: { hydro: 8, renewelec: 8, renew: 4 }, mul: { elprice: -0.08, co2: -0.04, disasters: -0.15, thrfish: 0.05 },
    desc: 'En stor damm i landets största älv. Ren el och skydd mot översvämningar — fisken får det svårare.' },
  milbase: { name: 'MILITÄRBAS', icon: '\u{1FA96}', cost: 0.8, days: 300, upkeep: 0.1,
    mods: { milpower: 6, readiness: 5, manpower: 2, safety: 1, approval: -0.5 }, mul: { milpers: 0.1 },
    desc: 'En ny stor bas för armén, flottan och flyget. Starkare försvar — och grannarna noterar det.' },
  arena: { name: 'NATIONALARENA', icon: '\u{1F3DF}\u{FE0F}', cost: 0.3, days: 240, upkeep: 0.02,
    mods: { approval: 3, qol: 1.5, ideopower: 2, integration: 1 }, add: { happiness: 0.08 }, mul: { tourists: 0.04 },
    desc: 'En arena för sextiotusen åskådare. Landskamper, konserter och stolthet.' },
  science: { name: 'FORSKNINGSSTAD', icon: '\u{1F52C}', cost: 1, days: 420, upkeep: 0.1, needs: { education: 2 },
    mods: { research: 8, gdp: 2 }, add: { tertiary: 3, hitech: 1 }, mul: { researchers: 0.12, patents: 0.1, articles: 0.1 },
    desc: 'Ett nytt universitet med forskningsparker runt omkring. Uppfinningarna börjar här.' },
};
Object.assign(PROJECTS, PROJECTS_V3);   // V3: fjorton nya byggprojekt (budget-data.js)
Object.assign(PROJECTS, PROJECTS_V4);   // V4: fyra nya (bostadsstäderna, barnens land, rent vatten, cyberskölden)
Object.assign(PROJECTS, PROJECTS_V5);   // V5: femton nya (örlogsbasen, stridsflygplanet, 5G, spårvägarna, halvledarfabriken …)
export const PROJECT_IDS = Object.keys(PROJECTS);
// forskningsgrenarnas namn på svenska (kraven)
const RES_SV = { infrastructure: 'INFRASTRUKTUR', energy: 'ENERGI', engineering: 'INGENJÖRSKONST', medicine: 'MEDICIN', space: 'RYMDEN',
  computing: 'DATORER', logistics: 'LOGISTIK', education: 'UTBILDNING', ...RES_SV_V3, ...RES_SV_V4, ...RES_SV_V5 };
// ⚖️ för att starta ett projekt
export const projectPp = (P) => Math.round(6 + P.cost * 4);
// kostnaden per spelår (% av BNP) medan bygget pågår
export const projectRate = (P) => P.cost * YEAR_DAYS / P.days;
// kan projektet startas? research = s.nation.research, laws = s.nation.laws → { ok, why }
export function projectCheck(b, id, research = {}, laws = {}) {
  const P = PROJECTS[id];
  if (!P) return { ok: false, why: 'OKÄNT PROJEKT' };
  if (b?.proj?.[id]) return { ok: false, why: b.proj[id].done ? 'STÅR REDAN KLART' : 'BYGGS REDAN' };
  for (const [br, t] of Object.entries(P.needs || {})) {
    if ((research?.[br] || 0) < t) return { ok: false, why: `KRÄVER FORSKNING: ${RES_SV[br] || br.toUpperCase()} NIVÅ ${t}` };
  }
  for (const [cat, bad] of Object.entries(P.notLaw || {})) {
    if (bad.includes(laws?.[cat])) return { ok: false, why: `LAGEN STOPPAR BYGGET (${LAW_SV[cat] || cat.toUpperCase()})` };
  }
  return { ok: true, why: '' };
}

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
  inherit: ['inheritance_tax', { jubilee: [50, 80], abolished: [0, 0], forall: [20, 60], veryhigh: [45, 80], high: [30, 60], raised: [15, 45],
    standard: [0, 60], none: [0, 0], trusts: [0, 15], entail: [0, 0], castes: [0, 0] }],
  parental: ['parental_leave', { parentwage: [60, 100], homecare: [50, 100], generous: [50, 90], equal: [40, 80], long: [40, 100], paid: [14, 52],
    standard: [0, 80], employer: [0, 30], unpaid: [0, 12], none: [0, 0], pregnancytest: [0, 0] }],
  rentctl: ['housing', { norent: [60, 60], allocated: [40, 60], public: [20, 60], rentcontrol: [20, 50], coop: [0, 40], landtax: [0, 30], mixed: [0, 40],
    righttobuy: [0, 30], upzoning: [0, 20], market: [0, 10], deregulated: [0, 0], clearances: [0, 0] }],
  ...LAW_RANGE_V3,   // V3: koldioxidskatten per ton, garantipensionen, skolpengen och trängselskatten
  ...LAW_RANGE_V4,   // V4: förmögenhetsskatten, markskatten, bebispengen och semestern
  ...LAW_RANGE_V5,   // V5: rösträttsåldern, åldersgränserna för alkohol och tobak, minoritetsspråken (språklagen)
  ...LAW_RANGE_V7,   // V5.39: skoluniformen, sociala medier, dataspelen, djurskyddet, alkoholen, spelen, e-legitimationen, skilsmässan, religionen, straffåldern
};
// boost = bärkraftens höjda tak för områdena (carryOf().boost, 1 = som förut)
export function rangeOf(kind, id, laws, boost = 1) {
  const D = DEF[kind][id];
  const lo = kind === 'area' ? 0 : D.min, hi = kind === 'area' ? Math.round(D.max * Math.max(1, boost || 1) * 10) / 10 : D.max;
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
// V2: de nya områdena (% av BNP) och reglagen. EU = jordbruksstödet (CAP ≈ 0,4 % av BNP).
const EU = [40, 56, 100, 191, 196, 203, 208, 233, 246, 250, 276, 300, 348, 372, 380, 428, 440, 442, 470, 528, 616, 620, 642, 703, 705, 724, 752];
const HOUSING = { 826: 1.3, 250: 0.8, 276: 0.6, 752: 0.4, 208: 0.6, 528: 0.5, 578: 0.3, 246: 0.6, 840: 0.5, 124: 0.4, 36: 0.3, 392: 0.2, 702: 1, 156: 0.6 };
const AGRI = { 578: 1, 756: 0.8, 392: 0.6, 410: 0.8, 840: 0.25, 124: 0.2, 36: 0.1, 554: 0.05, 156: 1.2, 356: 1.5, 643: 0.4, 76: 0.4 };
const INTEL = { 840: 0.3, 643: 0.3, 156: 0.2, 376: 0.5, 826: 0.15, 250: 0.12, 364: 0.3, 408: 0.4, 682: 0.3 };
const INTEG = { 752: 0.6, 276: 0.5, 578: 0.5, 208: 0.4, 528: 0.4, 246: 0.3, 40: 0.4, 756: 0.3, 124: 0.3, 36: 0.2, 826: 0.2, 250: 0.25, 840: 0.15 };
const ELDER = { 840: 1.2, 392: 2.2, 528: 3.5, 752: 3.2, 578: 3.3, 208: 2.5, 246: 2.2, 276: 1.6, 826: 1.4 };
const SPACE = { 840: 0.11, 643: 0.15, 156: 0.08, 250: 0.1, 392: 0.06, 356: 0.04, 276: 0.06, 380: 0.06, 826: 0.03, 124: 0.02, 410: 0.04, 376: 0.03, 364: 0.02, 76: 0.01,
  752: 0.03, 528: 0.02, 56: 0.04, 724: 0.02 };
const DIGITAL = { 233: 0.8, 410: 0.6, 702: 0.6, 208: 0.5, 752: 0.4, 246: 0.45, 578: 0.45 };
const TRANSIT = { 756: 0.9, 40: 0.8, 250: 0.7, 752: 0.6, 392: 0.3, 840: 0.3, 702: 0.6, 156: 0.5 };
const DISASTER = { 392: 0.5, 840: 0.2, 608: 0.15, 360: 0.15, 156: 0.2, 554: 0.3 };
const SPORT = { 156: 0.1, 643: 0.12, 826: 0.1, 752: 0.15, 578: 0.2 };
const PROPTAX = { 840: 1.1, 826: 0.8, 124: 1, 392: 1.4, 250: 0.9, 208: 0.9, 528: 0.4, 752: 0.4, 578: 0.3, 246: 0.6, 276: 0.3, 380: 0.6, 724: 0.6, 36: 0.6,
  554: 0.6, 756: 0.3, 40: 0.1, 372: 0.2, 410: 0.3, 156: 0, 643: 0.2 };
const INHERIT = { 840: 40, 826: 40, 250: 45, 276: 30, 392: 55, 410: 50, 724: 35, 380: 5, 56: 30, 208: 15, 246: 20, 528: 20, 372: 35, 752: 0, 578: 0, 124: 0,
  36: 0, 554: 0, 756: 5, 40: 0, 156: 0, 643: 0, 76: 10, 356: 0, 620: 10, 300: 10, 158: 20, 764: 10, 616: 20, 203: 0 };
const SUGAR = { 826: 20, 484: 10, 250: 10, 246: 15, 348: 10, 682: 50, 784: 50, 620: 10, 372: 20, 710: 10, 356: 30, 152: 20, 512: 50, 634: 50, 414: 50, 48: 50,
  608: 10, 764: 10, 458: 10 };
const BANKTAX = { 752: 6, 826: 8, 348: 13, 616: 10, 703: 10, 250: 5, 56: 5, 40: 3, 528: 3, 380: 4, 724: 4, 428: 5, 440: 5 };
const RENTCTL = { 752: 30, 276: 15, 40: 20, 528: 15, 250: 10, 208: 20, 724: 10, 840: 5, 756: 10, 156: 5, 192: 50, 862: 50, 408: 60 };
const STUDENT = { 752: 35, 578: 40, 208: 30, 246: 25, 528: 15, 276: 25, 826: 30, 840: 10, 250: 15, 372: 10, 124: 15, 36: 20, 554: 20, 392: 10, 410: 10, 756: 10, 40: 15 };
const fin = (v) => Number.isFinite(v);
const r1 = (x) => Math.round(x * 10) / 10;
export const areaStep = (D) => (D.unit < 0.2 ? 0.01 : 0.1);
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
    housing: HOUSING[id] ?? (rich ? 0.4 : mid ? 0.3 : 0.1),
    agri: AGRI[id] ?? (EU.includes(id) ? 0.4 : rich ? 0.4 : mid ? 0.4 : 0.3),
    intel: INTEL[id] ?? (rich ? 0.12 : mid ? 0.08 : 0.05),
    integ: INTEG[id] ?? (rich ? 0.15 : mid ? 0.05 : 0),
    // äldreomsorgen följer andelen över 65
    elder: ELDER[id] ?? clamp((fin(p.old) ? p.old : 8) * (rich ? 0.13 : mid ? 0.04 : 0.015), 0.05, 4),
    space: SPACE[id] ?? (rich ? 0.01 : 0),
    digital: DIGITAL[id] ?? (rich ? 0.35 : mid ? 0.2 : 0.1),
    transit: TRANSIT[id] ?? (rich ? 0.5 : mid ? 0.3 : 0.15),
    disaster: DISASTER[id] ?? (rich ? 0.15 : mid ? 0.1 : 0.05),
    sport: SPORT[id] ?? (rich ? 0.12 : mid ? 0.08 : 0),
  };
  const v3 = startV3(id, p, EU.includes(id));   // V3: de nya områdena och reglagen (budget-data.js)
  Object.assign(area, v3.area);
  const v4 = startV4(id, p);   // V4: de nya områdena, reglagen och skatterna (budget-data4.js)
  Object.assign(area, v4.area);
  for (const [k, v] of Object.entries(v4.tax)) tax[k] = snap(v, TAXES[k]);
  const v5 = startV5(id, p);   // V5: de nya områdena, reglagen och skatterna (budget-data5.js)
  Object.assign(area, v5.area);
  for (const [k, v] of Object.entries(v5.tax)) tax[k] = snap(v, TAXES[k]);
  // de små områdena (rymden, idrotten, underrättelsetjänsten …) får två decimaler och reglaget hundradelar
  for (const k of AREA_IDS) { const f = Math.round(1 / areaStep(AREAS[k])); area[k] = clamp(Math.round(area[k] * f) / f, 0, AREAS[k].max); }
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
    proptax: snap(PROPTAX[id] ?? (rich ? 0.5 : mid ? 0.3 : 0.1), REGS.proptax),
    inherit: snap(INHERIT[id] ?? (rich ? 15 : mid ? 5 : 0), REGS.inherit),
    sugar: snap(SUGAR[id] ?? 0, REGS.sugar),
    banktax: snap(BANKTAX[id] ?? 0, REGS.banktax),
    parental: snap(fin(p.parentalweeks) ? p.parentalweeks : rich ? 26 : 14, REGS.parental),
    rentctl: snap(RENTCTL[id] ?? (rich || mid ? 5 : 0), REGS.rentctl),
    student: snap(STUDENT[id] ?? (rich ? 15 : mid ? 5 : 0), REGS.student),
  };
  for (const [k, v] of Object.entries(v3.reg)) reg[k] = snap(v, REGS[k]);
  for (const [k, v] of Object.entries(v4.reg)) reg[k] = snap(v, REGS[k]);
  for (const [k, v] of Object.entries(v5.reg)) reg[k] = snap(v, REGS[k]);
  for (const [k, v] of Object.entries(startV6(id, p).reg)) reg[k] = snap(v, REGS[k]);   // V5.38 VARDAGEN
  for (const [k, v] of Object.entries(startV7(id, p).reg)) reg[k] = snap(v, REGS[k]);   // V5.39 VARDAGEN V2
  const start = { tax, area, reg };
  return {
    v: BUDGET_V, home: String(home),
    start, cur: clone(start),
    // vad måtten var vid start (pengarna för a-kassan, barnbidraget, tullarna, föräldraledigheten och studiemedlen räknas på dem)
    ctx0: ctx0Of(p),
    nat: {}, fx: {}, mul: {}, acc: 0, amort: true, paid: 0, log: [],
    // V2: byggprojekten {id: {day, prog 0..1, done: dag|null, stall}} · e0 = ekonomin vid start (main.js: budgetEcon)
    proj: {}, e0: null,
    // V4: politikens dragkraft per område (policy.js) — glider in från noll
    pol: { w: {}, p: {} },
  };
}
// V3: bal = det verkliga budgetsaldot vid start (budgetregeln), sick = sjukfrånvaron (sjukpenningen), old = andelen över 65 (garantipensionen)
const ctx0Of = (p) => ({ unemp: fin(p.unemp) ? p.unemp : 7, kids: fin(p.kids) ? p.kids : 17, imports: fin(p.imports) ? p.imports : 35,
  birth: fin(p.birth) ? p.birth : 11, tertiary: fin(p.tertiary) ? p.tertiary : 40,
  bal: fin(p.budgetbal) ? clamp(p.budgetbal, -15, 15) : -2, sick: fin(p.sickleave) ? p.sickleave : 4, old: fin(p.old) ? p.old : 12 });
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
  b.ctx0 = { ...fresh.ctx0, ...(b.ctx0 || {}) };
  b.nat ||= {}; b.fx ||= {}; b.mul ||= {}; b.log ||= [];
  if (b.amort == null) b.amort = true;
  if (!b.proj || typeof b.proj !== 'object') b.proj = {};
  for (const id of Object.keys(b.proj)) if (!PROJECTS[id] || !b.proj[id] || typeof b.proj[id] !== 'object') delete b.proj[id];
  if (b.e0 === undefined) b.e0 = null;   // main.js mäter ekonomin när den saknas — ett gammalt parti börjar på 100
  // V4: politikens dragkraft (policy.js) — ett äldre parti börjar på noll och glider in
  if (!b.pol || typeof b.pol !== 'object') b.pol = { w: {}, p: {} };
  for (const k of ['w', 'p']) if (!b.pol[k] || typeof b.pol[k] !== 'object') b.pol[k] = {};
  b.v = BUDGET_V;
  return b;
}

// ---------- verkan ----------
// V5.38 (Carl 12-20: «mycket skatt måste vara lönsamt och nästan kunna betala allt»): skattebaserna är 1,8 gånger
// bredare än förut. Inkomstskatten 35 → 60 % ger nu ~16 % av BNP per år, alla skatter upp mot toppen ~45 %.
// Gäller åt båda håll (sänkt skatt kostar lika mycket mer) — orörd budget är fortfarande noll.
export const TAX_GAIN = 1.8;
const laffer = (t, peak) => {
  const x = clamp(t / 100, 0, 0.999);
  const e = 100 / peak - 1;
  return x * Math.pow(1 - x, e);
};
const soft = (d) => Math.sign(d) * Math.pow(Math.abs(d), 0.85);
const gOf = (r) => Math.sign(r) * (Math.sqrt(1 + 2 * Math.abs(r)) - 1) * (r < 0 ? 1.25 : 1);

// ---------- ekonomins bärkraft ----------
// now/e0 = { gdp, income, factory (nationsvärdenas raw), tier (ekonomiforskningen), ratio (statens dagsinkomst
// delat med grundinkomsten), Y (bankY), res (råvaror), rating (betygets index, 0 = AAA), crisis }
// Poängen räknas MOT STARTEN (e0): 0 = som vid start. index = 100 + poängen.
//   room  % av BNP per år som utgifter över startläget får växa utan underskott (växande skattebaser)
//   penRate andel som varje utgift över start kostar EXTRA när ekonomin är svagare än vid start
//   boost områdenas tak (1 … 2,5)
export const CARRY = {
  w: { gdp: 0.2, income: 0.2, factory: 0.12, tier: 3, ratio: 35, Y: 12, res: 1.5, rating: 3, crisis: -15 },
  // % av BNP per poäng. Sverige: ekonomiforskning nivå 3 ≈ 11 %, nivå 9 ≈ 70 %, nivå 20 ≈ 290 % av BNP per år
  // (ungefär två tredjedelar av de extra dagsinkomster som ekonomin redan ger statskassan)
  room: 0.3,
  penPer: 1 / 60,      // extra kostnad per minuspoäng
  penMax: 0.75,
  boostPer: 1 / 200, boostMax: 1.5,
};
export const CARRY_PARTS = {
  biz: { name: 'NÄRINGSLIVET', icon: '\u{1F3ED}', desc: 'BNP-, INKOMST- OCH FABRIKSVÄRDET MOT STARTEN' },
  tier: { name: 'EKONOMIFORSKNING', icon: '\u{1F4B0}', desc: 'NIVÅER SEDAN START' },
  ratio: { name: 'STATENS INKOMSTER', icon: '\u{1F4B5}', desc: 'DAGSINKOMSTEN MOT RIKETS GRUNDINKOMST, MOT STARTEN' },
  Y: { name: 'RIKETS BNP', icon: '\u{1F30D}', desc: 'BEFOLKNINGEN OCH LÄNDERNA SEDAN START' },
  res: { name: 'RÅVAROR & HANDEL', icon: '\u{26CF}\u{FE0F}', desc: 'RÅVAROR SOM RIKET HAR ELLER HANDLAR MED' },
  rating: { name: 'KREDITBETYGET', icon: '\u{1F3E6}', desc: 'STEG UPP ELLER NER SEDAN START' },
  crisis: { name: 'KRIS', icon: '\u{1F6A8}', desc: 'BANKRUTT ELLER KRIS I STATSFINANSERNA' },
};
export function carryOf(now, e0) {
  const W = CARRY.w;
  const parts = {};
  if (now && e0) {
    const d = (k) => (now[k] || 0) - (e0[k] || 0);
    const ln = (a, z) => (a > 0 && z > 0 ? Math.log(a / z) : 0);
    parts.biz = W.gdp * d('gdp') + W.income * d('income') + W.factory * d('factory');
    parts.tier = W.tier * d('tier');
    parts.ratio = W.ratio * ln(now.ratio, e0.ratio);
    parts.Y = W.Y * ln(now.Y, e0.Y);
    parts.res = W.res * d('res');
    parts.rating = W.rating * ((e0.rating || 0) - (now.rating || 0));
    parts.crisis = now.crisis ? W.crisis : 0;
  }
  for (const k of Object.keys(parts)) parts[k] = Math.round(parts[k] * 10) / 10;
  const score = Object.values(parts).reduce((a, x) => a + x, 0);
  return {
    score, index: Math.round(100 + score), parts,
    room: score > 0 ? CARRY.room * score : 0,
    penRate: score < 0 ? Math.min(CARRY.penMax, -score * CARRY.penPer) : 0,
    boost: 1 + clamp(score * CARRY.boostPer, 0, CARRY.boostMax),
  };
}

// referens och verkligt värde för ett reglage, klämda i lagens ram (ctx.carry.boost höjer områdenas tak)
export function refEff(b, kind, id, laws, val = null, ctx = null) {
  const [lo, hi] = rangeOf(kind, id, laws, ctx?.carry?.boost);
  const v = val ?? b.cur[kind][id];
  return { ref: clamp(b.start[kind][id], lo, hi), eff: clamp(v, lo, hi), lo, hi };
}

// Vad ETT reglage gör jämfört med startläget, vid värdet v.
// ctx = { Y: rikets BNP i spelets pengar per år (bankY), debt: statsskulden i 💰 }
// → { rev, spend (% av BNP per år), tax (skatteintäkterna av rev), nat, now, add, mul }
export function itemEffect(b, kind, id, laws, ctx, v = null) {
  const D = DEF[kind][id];
  const { ref, eff } = refEff(b, kind, id, laws, v, ctx);
  const o = { rev: 0, spend: 0, tax: 0, nat: {}, now: {}, add: {}, mul: {} };
  const d = eff - ref;
  if (Math.abs(d) < 1e-9) return o;
  const put = (dst, src, f) => { for (const [k, x] of Object.entries(src || {})) dst[k] = (dst[k] || 0) + x * f; };
  if (kind === 'tax') {
    o.rev = o.tax = TAX_GAIN * D.base * (laffer(eff, D.peak) - laffer(ref, D.peak)) * 100;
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
    if (D.base) o.rev = o.tax = TAX_GAIN * D.base * (laffer(eff, D.peak) - laffer(ref, D.peak)) * 100;
    if (D.revf) o.rev = o.tax = D.revf(eff) - D.revf(ref);   // V3: $ per ton, per passage, per resa
    switch (id) {
      case 'sickpay':   // sjukpenningen: tio procentenheter ≈ 0,12 % av BNP när sjukfrånvaron är 4 %
        o.spend = n * 0.12 * clamp((c0.sick || 4) / 4, 0.3, 3);
        break;
      case 'pensguar':   // garantipensionen: tio procentenheter av medellönen ≈ 0,15 % av BNP när var femte är över 65
        o.spend = n * 0.15 * clamp((c0.old || 12) / 20, 0.15, 2);
        break;
      case 'tariff':   // tullen tas på importen (som krymper när tullen stiger)
        o.rev = o.tax = 0.6 * (c0.imports || 35) / 100 * (laffer(eff, D.peak) - laffer(ref, D.peak)) * 100;
        break;
      case 'childben':   // barnbidraget: andelen barn × lönerna (≈ hälften av BNP)
        o.spend = d * 0.2 * (c0.kids || 17) / 17;
        break;
      case 'ui':   // a-kassan: de arbetslösa × ersättningen × lönerna
        o.spend = d * (c0.unemp || 7) * 0.005;
        break;
      case 'parental':   // föräldrapenningen: tio veckor ≈ 0,1 % av BNP när det föds 11 per 1 000
        o.spend = n * 0.1 * (c0.birth || 11) / 11;
        break;
      case 'student':   // studiemedlen: tio procentenheter av medellönen ≈ 0,08 % av BNP när 40 % läser vidare
        o.spend = n * 0.08 * (c0.tertiary || 40) / 40;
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

// ett byggprojekt i budgeten: kostnaden medan det byggs (inte när det står still), driften och verkan när det står klart
export function projectEffect(p, id) {
  const P = PROJECTS[id];
  const o = { spend: 0, nat: {}, add: {}, mul: {} };
  if (!P || !p) return o;
  if (p.done) {
    o.spend = P.upkeep || 0;
    for (const m of ['add', 'mul']) Object.assign(o[m], P[m] || {});
    Object.assign(o.nat, P.mods || {});
  } else if (!p.stall) {
    o.spend = projectRate(P);
  }
  return o;
}

// ---------- BUDGETREGELN (V3) ----------
// lagen Debt brake → regeln (null = ingen fast regel)
export const ruleOf = (laws) => FISCAL_RULES[laws?.debt_brake] || null;
// trovärdigheten vid ett saldo: under målet räknas varje procentenhet fullt, över målet ger den första
// procentenheten marginal lite (35 %) och sedan inget mer
const ruleScore = (gap) => (gap < 0 ? gap : Math.min(gap, 1) * 0.35);
// senaste lagarna och ctx som budgeten räknades med (budgetGriev anropas utan dem från main.js)
const last = { laws: null, ctx: null };

// Hela budgeten jämfört med startläget. ctx = { Y, debt, carry (carryOf) }
export function budgetEffects(b, laws, ctx, cur = null) {
  if (laws) { last.laws = laws; last.ctx = ctx; }
  const use = cur ? { ...b, cur } : b;
  const tot = { rev: 0, spend: 0, tax: 0, nat: {}, now: {}, add: {}, mul: {}, ratio: {}, minwagePct: null, items: {}, proj: 0 };
  let up = 0;   // utgifter över startläget (det bärkraften bär)
  for (const kind of ['tax', 'area', 'reg']) {
    for (const id of Object.keys(DEF[kind])) {
      const e = itemEffect(use, kind, id, laws, ctx);
      tot.items[kind + ':' + id] = e;
      tot.rev += e.rev; tot.spend += e.spend; tot.tax += e.tax;
      if (e.spend > 0) up += e.spend;
      for (const m of ['nat', 'now', 'add', 'mul']) for (const [k, x] of Object.entries(e[m])) tot[m][k] = (tot[m][k] || 0) + x;
      for (const [k, x] of Object.entries(e.ratio || {})) if (x != null) tot.ratio[k] = (tot.ratio[k] ?? 1) * x;
      if (e.minwagePct != null) tot.minwagePct = e.minwagePct;
    }
  }
  // byggprojekten
  for (const [id, p] of Object.entries(b.proj || {})) {
    const e = projectEffect(p, id);
    tot.spend += e.spend; tot.proj += e.spend; up += e.spend;
    for (const m of ['nat', 'add', 'mul']) for (const [k, x] of Object.entries(e[m])) tot[m][k] = (tot[m][k] || 0) + x;
  }
  // bärkraften: en starkare ekonomi bär utgifterna över start (aldrig mer än de är), en svagare gör dem dyrare
  const C = ctx?.carry || carryOf(null, null);
  const used = Math.min(C.room, up);
  const pen = up * C.penRate;   // % av BNP per år
  tot.carry = { ...C, up, used, pen, over: Math.max(0, up - C.room) };
  tot.net = tot.rev - tot.spend + used - pen;   // % av BNP per år (+ = överskott mot startläget)
  tot.moneyDay = tot.net / 100 * (ctx?.Y || 0) / YEAR_DAYS;
  // V3 BUDGETREGELN: saldot = verkligt startsaldo + budgeten mot start (gyllene regeln: utan investeringar över start).
  // Trovärdigheten är skillnaden mot startsaldot under samma regel — orörd budget = 0.
  const R = ruleOf(laws);
  if (R) {
    const c0 = use.ctx0 || {};
    const bal0 = fin(c0.bal) ? c0.bal : -2;
    let inv = 0;
    if (R.golden) { for (const k of INV_AREAS) inv += Math.max(0, tot.items['area:' + k]?.spend || 0); inv += tot.proj; }
    const bal = bal0 + tot.net + inv;
    const d = clamp(ruleScore(bal - R.target) - ruleScore(bal0 - R.target), -8, 0.35) * R.w;
    const fx = { nat: {}, add: {} };
    if (Math.abs(d) > 1e-9) {
      for (const m of ['nat', 'add']) for (const [k, x] of Object.entries(RULE_FX[m])) { fx[m][k] = x * d; tot[m][k] = (tot[m][k] || 0) + x * d; }
    }
    tot.rule = { id: laws.debt_brake, ...R, bal0, bal, inv, gap: bal - R.target, ok: bal >= R.target - 1e-9, d, fx };
  } else tot.rule = null;
  // skyddsräcken: ett nationsvärde flyttas högst ±45 av budgeten, en faktor hålls inom 0,25–3
  for (const k of Object.keys(tot.nat)) tot.nat[k] = clamp(tot.nat[k], -45, 45);
  for (const k of Object.keys(tot.mul)) tot.mul[k] = clamp(1 + tot.mul[k], 0.25, 3);
  for (const k of Object.keys(tot.ratio)) tot.ratio[k] = clamp(tot.ratio[k], 0.05, 20);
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

// en dag för byggprojekten: canPay = finns pengar eller kredit (annars står bygget still och kostar inget)
// → id för de projekt som blev klara i dag
export function projectTick(b, day, canPay) {
  const done = [];
  for (const [id, p] of Object.entries(b?.proj || {})) {
    const P = PROJECTS[id];
    if (!P || p.done) continue;
    p.stall = !canPay;
    if (p.stall) continue;
    p.prog = Math.min(1, (p.prog || 0) + 1 / P.days);
    if (p.prog >= 1 - 1e-9) { p.prog = 1; p.done = day; p.stall = false; done.push(id); }
  }
  return done;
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
  // statens inkomster, utgifter och budgetsaldo — bärkraften är skatter från en växande ekonomi,
  // en svag ekonomi gör utgifterna dyrare (räntor, sämre villkor)
  const C = e.carry || { used: 0, pen: 0 };
  add('revenue', e.rev + C.used); add('tax', e.tax + C.used); add('govspend', e.spend + C.pen); add('budgetbal', e.net);
  return out;
}

// missnöjet när budgeten läggs fram: [[slag, mängd], …]
// V3: laws/ctx (valfria — annars de senaste budgetEffects räknades med) behövs för budgetregeln
export function budgetGriev(b, from, to, laws = null, ctx = null) {
  const out = {};
  const put = (k, x) => { if (GRIEV_KINDS[k] && x) out[k] = (out[k] || 0) + x; };
  // budgetregeln: ett förslag som för saldot längre under målet gör marknaden och väljarna oroliga för ekonomin,
  // ett som tar det tillbaka mot målet lugnar lite
  const L = laws || last.laws;
  if (ruleOf(L) && b?.start) {
    const C = ctx || last.ctx;
    const r0 = budgetEffects(b, L, C, from).rule, r1 = budgetEffects(b, L, C, to).rule;
    if (r0 && r1) {
      const g0 = Math.min(0, r0.gap), g1 = Math.min(0, r1.gap);
      if (g1 < g0 - 1e-6) put('ekonomi', 1.5 * r1.w * (g0 - g1));
      else if (g1 > g0 + 1e-6) put('ekonomi', -0.5 * r1.w * (g1 - g0));
    }
  }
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
// api (main.js): { b, laws, ctx, ind, plain, treasury, credit, debt, debtPolicy, pp, research, deltaHtml, setPreview, apply, toggleAmort, toast,
//   startProject, cancelProject }
let draft = null, draftOf = null;
let vardagQ = '';   // V5.39: sökrutan i VARDAGEN (står kvar när fliken ritas om)
const nf = (v, d = 1) => {
  const x = Math.round(v * 10 ** d) / 10 ** d;
  return String(Object.is(x, -0) ? 0 : x).replace('.', ',');
};
const sgn = (v, d = 1) => (v > 0 ? '+' : '') + nf(v, d);
export function fmtVal(kind, id, v) {
  if (kind === 'area') return `${nf(v, areaStep(AREAS[id]) < 0.1 && Math.abs(v) < 1 ? 2 : 1)} %`;
  const D = DEF[kind][id];
  const d = D.step < 1 ? (D.step < 0.5 ? 2 : 1) : 0;
  if (D.unit === 'ÅR') return `${nf(v, 0)} ÅR`;
  if (D.unit === 'H') return `${nf(v, D.step < 1 ? 1 : 0)} H`;
  if (D.unit === 'MÅN') return `${nf(v, 0)} MÅN`;
  if (D.unit === 'V') return `${nf(v, 0)} VECKOR`;
  if (D.unit === 'D') return `${nf(v, 0)} ${v === 1 ? 'DAG' : 'DAGAR'}`;
  if (D.unit === '$') return `${nf(v, d)} $`;
  if (D.unit === '$/T') return `${nf(v, 0)} $/TON`;
  if (D.unit === 'VÅN') return `${nf(v, 0)} ${v === 1 ? 'VÅNING' : 'VÅNINGAR'}`;
  if (D.unit === 'KM/H') return `${nf(v, 0)} KM/H`;
  if (D.unit === 'ST') return `${nf(v, 0)} ST`;
  // V5.38 VARDAGEN
  if (D.unit === 'MIN') return `${nf(v, 0)} MIN`;
  if (D.unit === 'KL') return `KL ${String(Math.round(v) % 24).padStart(2, '0')}:00`;
  if (D.unit === 'PROMILLE') return `${nf(v, 1)} PROMILLE`;
  if (D.unit === 'KVM') return `${nf(v, 0)} KVM`;
  if (D.unit === 'C') return `${nf(v, 0)} GRADER`;
  // V5.39 VARDAGEN V2
  if (D.unit === 'DB') return `${nf(v, 0)} DB`;
  if (D.unit === 'MBIT') return `${nf(v, 0)} MBIT/S`;
  if (D.unit === 'G') return `${nf(v, d)} G`;
  if (D.unit === 'KM') return `${nf(v, d)} KM`;
  if (D.unit === 'M') return `${nf(v, 0)} METER`;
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

// ▸ EKONOMINS BÄRKRAFT: mätaren, vad som bär den och hur mycket budget den bär (ec = nu, ed = förslaget)
function drawCarry(g, ec, ed, ctx, pending) {
  const C = ec.carry, D = ed.carry;
  const Y = Math.max(1, ctx.Y);
  const perDay = (pct) => money(Math.abs(pct) / 100 * Y / YEAR_DAYS);
  const show = pending ? D : C;
  const fill = show.room > 0 ? Math.min(100, 100 * show.up / show.room) : (show.up > 0 ? 100 : 0);
  const over = show.up > show.room + 1e-6;
  const idxCol = C.score > 0.5 ? '#4ae37a' : C.score < -0.5 ? 'var(--red)' : 'inherit';
  const parts = Object.entries(C.parts).filter(([, x]) => Math.abs(x) >= 0.1)
    .map(([k, x]) => `<span class="${x > 0 ? 'dp' : 'dn'}" title="${CARRY_PARTS[k].desc}">${CARRY_PARTS[k].icon} ${CARRY_PARTS[k].name} ${sgn(x)}</span>`);
  let verdict;
  if (show.pen > 0) verdict = `<span class="dn">EKONOMIN ÄR SVAGARE ÄN VID START: VARJE UTGIFT ÖVER STARTLÄGET KOSTAR ${nf(C.penRate * 100, 0)} % MER (${sgn(-show.pen, 2)} % AV BNP PER ÅR).</span>`;
  else if (!(show.up > 0.005)) verdict = `<span class="dc">DINA UTGIFTER ÄR INTE ÖVER STARTLÄGET \u{2014} BÄRKRAFTEN BEHÖVS INTE ÄN.</span>`;
  else if (over) verdict = `<span class="dn">BUDGETEN ÖVERSTIGER BÄRKRAFTEN MED ${nf(show.over, 2)} % AV BNP PER ÅR (${perDay(show.over)} / DAG) \u{2014} DET ÄR DET SOM GER UNDERSKOTT OCH SKULD.</span>`;
  else verdict = `<span class="dp">EKONOMIN BÄR HELA ÖKNINGEN: ${nf(show.up, 2)} % AV BNP PER ÅR ÖVER STARTEN GÅR UTAN UNDERSKOTT.</span>`;
  g.innerHTML = `<div class="gtitle">▸ EKONOMINS BÄRKRAFT</div>
    <div class="mgrid bgsum">
      <div>BÄRKRAFT<b style="color:${idxCol}">${C.index}</b><small>100 = SOM VID START</small></div>
      <div>BÄR UTAN UNDERSKOTT<b>${nf(C.room, 1)} % AV BNP</b><small>PER ÅR = ${perDay(C.room)} / DAG</small></div>
      <div>${pending ? 'FÖRSLAGET ANVÄNDER' : 'DU ANVÄNDER'}<b style="color:${over ? 'var(--red)' : 'inherit'}">${nf(show.up, 1)} % AV BNP</b><small>UTGIFTER OCH BYGGEN ÖVER STARTEN</small></div>
      <div>OMRÅDENAS TAK<b>${nf(C.boost, 2)} GÅNGER</b><small>${C.boost > 1.001 ? 'HÖJT AV EN STARKARE EKONOMI' : 'SOM VID START'}</small></div>
    </div>
    <div class="bgmeter${over ? ' over' : ''}"><i style="width:${fill}%"></i><span>${show.room > 0 ? `${Math.round(100 * show.up / show.room)} % AV BÄRKRAFTEN` : (show.up > 0 ? 'INGEN BÄRKRAFT' : '0 %')}</span></div>
    <div class="ftext">${verdict}<br>${parts.length ? 'DET SOM BÄR (MOT STARTEN): ' + parts.join(' \u{00B7} ') : 'EKONOMIN ÄR SOM VID START.'}
    <br>EN STARKARE EKONOMI ÄN VID START (FORSKNING, VÄXANDE NÄRINGSLIV OCH INKOMSTER, FLER LÄNDER, BÄTTRE BETYG) BÄR STÖRRE UTGIFTER UTAN UNDERSKOTT \u{2014} SKATTEBASERNA VÄXER. BÄRKRAFTEN BÄR BARA UTGIFTER OCH BYGGEN ÖVER STARTLÄGET, INTE SKATTESÄNKNINGAR.</div>`;
}

// ▸ BUDGETPROPOSITIONEN (V3): utgifterna per sektor mot starten, satsningarna och nedskärningarna (ec = nu, ed = förslaget)
const areaSum = (c, ids) => ids.reduce((a, k) => a + Math.max(0, c.area[k] || 0), 0);
function drawProposition(g, b, cur, ec, ed, pending) {
  const st = b.start;
  const totS = areaSum(st, AREA_IDS), totC = areaSum(cur, AREA_IDS);
  const box = (icon, name, s, c, share, extra = '') => `<div>${icon} ${name}<b>${nf(c, 1)} % AV BNP</b><small>START ${nf(s, 1)} %`
    + `${Math.abs(c - s) > 0.005 ? ` \u{00B7} <span class="${c > s ? 'dp' : 'dn'}">${sgn(c - s, 2)}</span>` : ''} \u{00B7} ${nf(share, 0)} % AV UTGIFTERNA${extra}</small>`
    + `<span style="display:block;height:4px;margin-top:3px;background:rgba(127,127,127,.25)"><span style="display:block;height:100%;width:${clamp(share, 0, 100)}%;background:currentColor;opacity:.7"></span></span></div>`;
  const secs = Object.values(SECTORS).map((S) => {
    const s = areaSum(st, S.ids), c = areaSum(cur, S.ids);
    return box(S.icon, S.name, s, c, totC > 0 ? 100 * c / totC : 0);
  }).join('');
  const invS = areaSum(st, INV_AREAS), invC = areaSum(cur, INV_AREAS);
  // de största satsningarna och nedskärningarna mot starten (områdena)
  const moves = AREA_IDS.map((k) => [k, (cur.area[k] || 0) - (st.area[k] || 0)]).filter(([, x]) => Math.abs(x) > 0.004);
  const up = moves.filter(([, x]) => x > 0).sort((a, z) => z[1] - a[1]).slice(0, 4);
  const dn = moves.filter(([, x]) => x < 0).sort((a, z) => a[1] - z[1]).slice(0, 4);
  const line = (arr, cls) => arr.map(([k, x]) => `<span class="${cls}">${AREAS[k].icon} ${AREAS[k].name} ${sgn(x, 2)}</span>`).join(' \u{00B7} ');
  const e = pending ? ed : ec;
  const regSpend = REG_IDS.reduce((a, k) => a + (e.items['reg:' + k]?.spend || 0), 0);
  const regRev = REG_IDS.reduce((a, k) => a + (e.items['reg:' + k]?.rev || 0), 0);
  const taxRev = TAX_IDS.reduce((a, k) => a + (e.items['tax:' + k]?.rev || 0), 0);
  const nBuild = Object.values(b.proj || {}).filter((p) => !p.done).length;
  g.innerHTML = `<div class="gtitle">▸ BUDGETPROPOSITIONEN \u{2014} ${pending ? 'DITT FÖRSLAG' : 'DEN ANTAGNA BUDGETEN'}</div>
    <div class="mgrid bgsum">${secs}${box('\u{1F4CA}', 'ALLA OMRÅDEN', totS, totC, 100, ` \u{00B7} ${AREA_IDS.length} OMRÅDEN`)}${box('\u{1F3D7}\u{FE0F}', 'VARAV INVESTERINGAR', invS, invC, totC > 0 ? 100 * invC / totC : 0)}</div>
    <div class="ftext">${up.length ? `STÖRSTA SATSNINGARNA MOT STARTEN: ${line(up, 'dp')}` : 'INGA SATSNINGAR ÖVER STARTLÄGET.'}
    <br>${dn.length ? `STÖRSTA NEDSKÄRNINGARNA: ${line(dn, 'dn')}` : 'INGA NEDSKÄRNINGAR UNDER STARTLÄGET.'}
    <br>MOT STARTEN, % AV BNP PER ÅR: SKATTERNA ${sgn(taxRev, 2)} \u{00B7} REGLAGENS INTÄKTER ${sgn(regRev, 2)} OCH KOSTNADER ${sgn(-regSpend, 2)} \u{00B7} BYGGPROJEKTEN ${sgn(-e.proj, 2)} (${nBuild} BYGGS)
    <br>${AREA_IDS.length} OMRÅDEN I ${Object.keys(SECTORS).length} SEKTORER \u{00B7} ${TAX_IDS.length + REG_IDS.length} SKATTER OCH REGLAGE \u{00B7} ${PROJECT_IDS.length} BYGGPROJEKT.</div>`;
}

// ▸ BUDGETREGELN (V3): vad lagen Debt brake kräver och om budgeten håller det
function drawRule(g, ec, ed, pending) {
  const r = (pending ? ed : ec).rule, r0 = ec.rule;
  if (!r) {
    g.innerHTML = `<div class="gtitle">▸ BUDGETREGELN \u{2014} INGEN FAST REGEL</div>
      <div class="ftext">SKULDBROMSLAGEN (DEBT BRAKE) SÄTTER INGEN REGEL FÖR BUDGETEN NU. MED BALANSKRAV, ÖVERSKOTTSMÅL, SKULDBROMS, STABILITETSPAKTEN, GYLLENE REGELN ELLER KONJUNKTURREGELN MÄTS VARJE BUDGET MOT REGELN: FÖR DU SALDOT UNDER MÅLET SJUNKER STABILITETEN, KREDITBETYGET OCH FÖRTROENDET \u{2014} VARJE STEG MOT MÅLET GER TILLBAKA. BYT REGEL UNDER LAGAR.</div>`;
    return;
  }
  const fxTxt = (fx) => {
    const bits = Object.entries(fx.nat).map(([k, x]) => [k, Math.round(x * 10) / 10]).filter(([, x]) => x)
      .map(([k, x]) => { const good = STATS[k]?.inverted ? x < 0 : x > 0; return `<span class="${good ? 'dp' : 'dn'}">${STATS[k].name.toUpperCase()} ${sgn(x, 1)}</span>`; });
    if (fx.add.rating) bits.push(`<span class="${fx.add.rating < 0 ? 'dp' : 'dn'}">KREDITBETYGET ${fx.add.rating < 0 ? 'BÄTTRE' : 'SÄMRE'} (${sgn(-fx.add.rating, 2)} STEG)</span>`);
    return bits.length ? bits.join(' \u{00B7} ') : '<span class="dc">SOM VID START</span>';
  };
  const st = (x) => (x.ok ? `<span class="dp">\u{2714} HÅLLS (${sgn(x.gap, 2)})</span>` : `<span class="dn">\u{2716} BRYTS (${sgn(x.gap, 2)})</span>`);
  g.innerHTML = `<div class="gtitle">▸ BUDGETREGELN \u{2014} ${r.name}</div>
    <div class="mgrid bgsum">
      <div>REGELN<b>${r.name}</b><small>${r.desc}</small></div>
      <div>MÅLET<b>${r.target >= 0 ? 'MINST' : 'HÖGST'} ${nf(Math.abs(r.target), 2)} % ${r.target >= 0 ? 'ÖVERSKOTT' : 'UNDERSKOTT'}</b><small>AV BNP PER ÅR</small></div>
      <div>${pending ? 'FÖRSLAGETS SALDO' : 'BUDGETENS SALDO'}<b style="color:${r.ok ? '#4ae37a' : 'var(--red)'}">${sgn(r.bal, 2)} %</b><small>VERKLIGT VID START ${sgn(r.bal0, 1)} %${r.inv > 0.005 ? ` \u{00B7} INVESTERINGAR ${sgn(r.inv, 2)} RÄKNAS BORT` : ''}</small></div>
      <div>STATUS<b>${st(r)}</b><small>${pending && r0 ? `NU: ${r0.ok ? 'HÅLLS' : 'BRYTS'} (${sgn(r0.gap, 2)})` : 'MARGINAL MOT MÅLET'}</small></div>
    </div>
    <div class="ftext">TROVÄRDIGHETEN MOT STARTEN: ${fxTxt(r.fx)}
    <br>LAGEN BESTÄMMER REGELN, BUDGETEN AVGÖR OM DEN HÅLLS. ALLT RÄKNAS MOT STARTLÄGET: EN ORÖRD BUDGET ÄNDRAR INGENTING, MEN VARJE ÄNDRING SOM FÖR SALDOT UNDER MÅLET KOSTAR STABILITET, KREDITBETYG OCH FÖRTROENDE \u{2014} OCH GER MISSNÖJE NÄR BUDGETEN LÄGGS FRAM. ETT STEG MOT MÅLET GER TILLBAKA, OCH LITE MARGINAL ÖVER MÅLET GER EN LITEN BONUS.${r.golden ? ' DEN GYLLENE REGELN RÄKNAR INTE IN INVESTERINGAR (INFRASTRUKTUR, FORSKNING, DIGITALISERING, KOLLEKTIVTRAFIK, RYMDEN, SJÖFARTEN OCH BYGGPROJEKTEN).' : ''}</div>`;
}

// V5.38: vilken flik (BUDGETEN eller VARDAGEN) som visas
let bgView = null;
export function budgetView() {
  if (!bgView) { bgView = 'budget'; try { bgView = localStorage.getItem('imperium.budgetView') === 'vardag' ? 'vardag' : 'budget'; } catch { /* ingen lagring */ } }
  return bgView;
}
export function setBudgetView(v) {
  bgView = v === 'vardag' ? 'vardag' : 'budget';
  try { localStorage.setItem('imperium.budgetView', bgView); } catch { /* ingen lagring */ }
}
// V4: vilka sektorer som är utfällda (kommer ihåg mellan omritningar och, om det går, mellan besök)
let folds = null;
function foldOpen(k) {
  if (!folds) { folds = {}; try { folds = JSON.parse(localStorage.getItem('imperium.budgetFolds') || '{}') || {}; } catch { /* ingen lagring */ } }
  return !!folds[k];
}
function foldSet(k, open) {
  if (!folds) foldOpen(k);
  if (open) folds[k] = 1; else delete folds[k];
  try { localStorage.setItem('imperium.budgetFolds', JSON.stringify(folds)); } catch { /* ingen lagring */ }
}

// ▸ POLITIKENS VERKAN (STATISTIKEN V4, policy.js): områdenas poäng, dragkraften och stabiliteten
// pol = { calm: {c, parts}, doms: [{ id, name, icon, p, w (nu), goal (målet), parts }] }
const CALM_SV = { stability: 'STABILITETEN', unrest: 'ORON', approval: 'STÖDET', griev: 'MISSNÖJET', war: 'KRIGET', crisis: 'BANKKRISEN', chaos: 'TROSKAOSET', shift: 'IDEOLOGISKIFTET' };
function drawPolicy(g, pol) {
  const c = pol.calm?.c ?? 0;
  const cCol = c >= 0.66 ? '#4ae37a' : c >= 0.33 ? '#e3b04a' : 'var(--red)';
  const calmBits = Object.entries(pol.calm?.parts || {}).filter(([, x]) => Math.abs(x) >= 0.01)
    .map(([k, x]) => `<span class="${x > 0 ? 'dp' : 'dn'}">${CALM_SV[k] || k} ${sgn(x * 100 / 0.45, 0)} %</span>`).join(' \u{00B7} ');
  const pct = (w) => `${w > 0 ? '+' : ''}${Math.round(w * 100)} %`;
  const rowsH = pol.doms.map((d) => {
    const cls = d.p > 0.05 ? 'dp' : d.p < -0.05 ? 'dn' : 'dc';
    const top = d.parts.slice(0, 3).map(([t, x]) => `<span class="${x > 0 ? 'dp' : 'dn'}">${t} ${sgn(x, 1)}</span>`).join(' \u{00B7} ');
    const glide = Math.abs(d.goal - d.w) > 0.01 ? ` \u{2192} ${pct(d.goal)}` : '';
    return `<div class="bgrow bgpol" data-dom="${d.id}"><div class="bglab">${d.icon} ${d.name}<small>POÄNG <b class="${cls}">${sgn(d.p, 1)}</b> \u{00B7} DRAGKRAFT ${pct(d.w)}${glide}</small></div>`
      + `<div class="bgfx">${top || '<span class="dc">SOM VID START</span>'}</div></div>`;
  }).join('');
  g.innerHTML = `<div class="gtitle">▸ POLITIKENS VERKAN \u{2014} BUDGETEN, FORSKNINGEN OCH LAGARNA STYR STATISTIKEN</div>
    <div class="mgrid bgsum">
      <div>STABILITETEN<b style="color:${cCol}">${Math.round(c * 100)} %</b><small>${c >= 0.66 ? 'LUGNT LAND: POLITIKEN NÅR UT OCH TAKEN ÄR ÖPPNA' : c >= 0.33 ? 'ORO: POLITIKEN NÅR DELVIS UT' : 'KAOS: TAKEN ÄR HÅRDA, DET GODA NÅR KNAPPT UT'}</small></div>
      <div>DET GODA NÅR UT<b>${Math.round((0.4 + 0.6 * c) * 100)} %</b><small>AV DRAGKRAFTEN ÅT DET BÄTTRE</small></div>
      <div>DE MJUKA TAKEN<b>${Math.round(c * 100)} % ÖPPNA</b><small>BARN PER KVINNA, LIVSLÄNGD, PISA, TILLVÄXT \u{2026} KAN GÅ FÖRBI DE GAMLA TAKEN</small></div>
    </div>
    <div class="ftext">${calmBits ? 'STABILITETEN BESTÄMS AV: ' + calmBits + '<br>' : ''}VARJE OMRÅDE FÅR POÄNG AV SINA BUDGETPOSTER (NIVÅN I % AV BNP OCH ANDELEN AV UTGIFTERNA, MOT START), REGLAGEN, DE FÄRDIGA BYGGPROJEKTEN, FORSKNINGEN OCH LAGARNA. POÄNGEN BLIR EN DRAGKRAFT SOM GLIDER IN UNDER NÅGRA MÅNADER OCH DRAR OMRÅDETS STATISTIK MOT ETT GOTT MÅL (BOSTADSPRISER PÅ NÅGRA ÅRSLÖNER, KORTA VÅRDKÖER, HÖG PISA \u{2026}) \u{2014} ELLER MOT ETT DÅLIGT VID NEDSKÄRNINGAR. BARNAFÖDANDET HAR INGET TAK: STARK FAMILJEPOLITIK I ETT STABILT LAND GER FLER BARN ÄN NÅGONSIN.</div>
    <div class="bglist">${rowsH}</div>`;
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
  // V5.38: två flikar — 💸 BUDGETEN (skatterna, utgifterna och byggena: vad du spenderar) och 🏠 VARDAGEN (alla reglage:
  // semestern, minimilönen, öppettiderna, skolan, trafiken …). Samma förslag gäller i båda och läggs fram med samma knapp.
  const view = budgetView();
  const tabs = document.createElement('div');
  tabs.className = 'bgtabs';
  tabs.style.cssText = 'display:flex;gap:6px;margin:0 0 8px';
  for (const [id, label] of [['budget', `\u{1F4B8} BUDGETEN \u{2014} ${TAX_IDS.length} SKATTER, ${AREA_IDS.length} OMRÅDEN, ${PROJECT_IDS.length} BYGGEN`], ['vardag', `\u{1F3E0} VARDAGEN \u{2014} ${REG_IDS.length} REGLAGE`]]) {
    const t = document.createElement('button');
    t.className = 'lawopt' + (view === id ? ' cur' : '');
    t.dataset.bgview = id;
    t.style.cssText = `flex:1;padding:8px 6px;${view === id ? 'outline:2px solid currentColor;font-weight:bold' : 'opacity:.75'}`;
    t.textContent = label;
    t.addEventListener('click', () => { setBudgetView(id); api.rerender(); });
    tabs.appendChild(t);
  }
  wrap.appendChild(tabs);
  const eCur = () => budgetEffects(b, laws, ctx);
  const eDraft = () => budgetEffects(b, laws, ctx, draft);

  // ▸ STATSBUDGETEN — inkomster mot utgifter, saldot och vad det gör med skulden
  const g0 = document.createElement('div');
  g0.className = 'natgroup';
  wrap.appendChild(g0);
  const prop = document.createElement('div');
  const gC = document.createElement('div');   // ▸ EKONOMINS BÄRKRAFT (ritas om med förslaget)
  gC.className = 'natgroup';
  gC.id = 'bgCarry';
  const gR = document.createElement('div');   // ▸ BUDGETREGELN (V3)
  gR.className = 'natgroup';
  gR.id = 'bgRule';
  const gS = document.createElement('div');   // ▸ BUDGETPROPOSITIONEN (V3)
  gS.className = 'natgroup';
  gS.id = 'bgProp';
  const drawSummary = () => {
    const ec = eCur(), ed = eDraft();
    const pend = changedItems(b.cur, draft).length > 0;
    drawCarry(gC, ec, ed, ctx, pend);
    drawRule(gR, ec, ed, pend);
    drawProposition(gS, b, pend ? draft : b.cur, ec, ed, pend);
    const ind = api.ind || {};
    const debtNow = 100 * ((api.debt || 0) + Math.max(0, -(api.treasury || 0))) / Math.max(1, ctx.Yb || ctx.Y);   // V5.38: skulden räknas på bankens BNP
    const yearOf = (net) => debtNow - net + (api.debtPolicy || 0) / 10;
    const col = (v) => (v > 0.005 ? '#4ae37a' : v < -0.005 ? 'var(--red)' : 'inherit');
    g0.innerHTML = `<div class="gtitle">▸ STATSBUDGETEN</div>
      <div class="mgrid bgsum">
        <div>STATENS INKOMSTER<b>${fmtInd('revenue', ind.revenue)}</b><small>VARAV SKATTER ${fmtInd('tax', ind.tax)}</small></div>
        <div>STATENS UTGIFTER<b>${fmtInd('govspend', ind.govspend)}</b><small>FÖRSVAR ${fmtInd('milx', ind.milx)} \u{00B7} PENSIONER ${fmtInd('pensionx', ind.pensionx)}</small></div>
        <div>BUDGETSALDO<b style="color:${col(ind.budgetbal ?? 0)}">${fmtInd('budgetbal', ind.budgetbal)}</b><small>${fmtInd('deficitusd', ind.deficitusd)} PER ÅR</small></div>
        <div>DIN BUDGET MOT STARTEN<b style="color:${col(ec.moneyDay)}">${moneyDay(ec.moneyDay)}</b><small>${sgn(ec.net)} % AV BNP \u{00B7} INTÄKTER ${sgn(ec.rev)} \u{00B7} UTGIFTER ${sgn(ec.spend)}${ec.carry.used > 0.005 ? ` \u{00B7} BÄRKRAFTEN ${sgn(ec.carry.used)}` : ''}${ec.carry.pen > 0.005 ? ` \u{00B7} SVAG EKONOMI ${sgn(-ec.carry.pen)}` : ''}</small></div>
        <div>STATSKASSAN<b style="color:${(api.treasury || 0) < 0 ? 'var(--red)' : 'inherit'}">${money(api.treasury || 0)}</b><small>BANKENS KREDIT ${money(api.credit || 0)}</small></div>
        <div>STATSSKULD<b>${nf(debtNow)} % AV BNP</b><small>OM ETT ÅR \u{2248} ${nf(yearOf(ec.net))} %${b.paid > 0 ? ` \u{00B7} AMORTERAT ${money(b.paid)}` : ''}</small></div>
      </div>
      <div class="ftext">ALLT RÄKNAS MOT LANDETS VERKLIGA STARTLÄGE: STÅR ETT REGLAGE KVAR DÄR DET BÖRJADE ÄNDRAR DET INGENTING. ETT UNDERSKOTT TAS UR STATSKASSAN VARJE DAG OCH LÅNAS SEDAN AV BANKEN — ETT ÖVERSKOTT FYLLER KASSAN${b.amort ? ' OCH AMORTERAR PÅ STATSSKULDEN VARJE MÅNAD' : ''}.</div>`;
    const ch = changedItems(b.cur, draft);
    prop.className = 'bgprop' + (ch.length ? '' : ' idle');
    if (!ch.length) { prop.innerHTML = '<span class="lctxt">DRA I REGLAGEN NEDAN FÖR ATT SKRIVA ETT BUDGETFÖRSLAG. INGET ÄNDRAS FÖRRÄN DU LÄGGER FRAM DET.</span>'; return; }
    const dm = ed.moneyDay - ec.moneyDay;
    const cost = budgetCost(b.cur, draft);
    const gr = budgetGriev(b, b.cur, draft, laws, ctx).filter(([, x]) => x >= 0.5);   // V5.39: «+0» visas inte
    const rr = ed.rule;
    const ruleWarn = rr && !rr.ok && (!ec.rule || rr.gap < ec.rule.gap - 1e-6)
      ? `<br><span style="color:var(--red)">\u{26A0}\u{FE0F} FÖRSLAGET BRYTER BUDGETREGELN (${rr.name}): SALDO ${sgn(rr.bal, 2)} % MOT MÅLET ${sgn(rr.target, 2)} %</span>` : '';
    prop.innerHTML = `<span class="lctxt">\u{1F4DD} DITT FÖRSLAG: ${ch.length} ${ch.length > 1 ? 'ÄNDRINGAR' : 'ÄNDRING'} \u{00B7} STATSKASSAN <b style="color:${col(dm)}">${moneyDay(dm)}</b> MOT NU`
      + ` \u{00B7} SALDO MOT START ${sgn(ed.net)} % AV BNP \u{00B7} SKULDEN OM ETT ÅR \u{2248} ${nf(yearOf(ed.net))} %` + ruleWarn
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
  if (view === 'budget') {
  wrap.appendChild(gC);
  wrap.appendChild(gR);
  wrap.appendChild(gS);
  }
  if (view === 'budget' && api.policy) {   // ▸ POLITIKENS VERKAN (STATISTIKEN V4)
    const gV = document.createElement('div');
    gV.className = 'natgroup';
    gV.id = 'bgPolicy';
    drawPolicy(gV, api.policy);
    wrap.appendChild(gV);
  }
  drawSummary();

  // reglagen — groups = [[underrubrik | null, [id …]], …] (V3: områdena per sektor, reglagen per grupp)
  const rows = [];
  // V5.39: raderna i en hopfälld grupp byggs först när gruppen öppnas (eller sökrutan träffar den) — VARDAGEN har
  // över 300 reglage, och varje rad räknar sin effekt när den byggs
  const folds = [];   // {det, ids, list, build} per fällbar grupp
  const section = (title, kind, groups, note, top = null) => {
    const g = document.createElement('div');
    g.className = 'natgroup';
    g.innerHTML = `<div class="gtitle">${title}</div>${note ? `<div class="ftext">${note}</div>` : ''}`;
    if (top) g.appendChild(top);
    for (const [sub, ids] of groups) {
      // V4: varje sektor och reglagegrupp går att fälla ihop — rubriken visar summan och vad som ändrats
      let host = g, secSum = null;
      if (sub) {
        const det = document.createElement('details');
        det.className = 'bgfold';
        det.dataset.sec = kind + ':' + sub;
        det.open = foldOpen(det.dataset.sec);
        det.style.cssText = 'margin:8px 0 2px;border-bottom:1px solid rgba(127,127,127,.35)';
        const h = document.createElement('summary');
        h.className = 'bgsec';
        h.style.cssText = 'cursor:pointer;font-weight:bold;opacity:.9;padding:3px 0';
        h.innerHTML = `${sub} <small class="bgsecsum" style="font-weight:normal;opacity:.85"></small>`;
        det.appendChild(h);
        det.addEventListener('toggle', () => {
          if (det.open) build();
          if (!det.dataset.search) foldSet(det.dataset.sec, det.open);   // sökrutans öppnande sparas inte
        });
        g.appendChild(det);
        host = det;
        const sumEl = h.querySelector('.bgsecsum');
        secSum = () => {
          const n = ids.filter((id) => Math.abs((draft[kind][id] ?? 0) - (b.cur[kind][id] ?? 0)) > 1e-9).length;
          const m = ids.filter((id) => Math.abs((b.cur[kind][id] ?? 0) - (b.start[kind][id] ?? 0)) > 1e-9).length;
          let t = `\u{00B7} ${ids.length} ${kind === 'area' ? 'OMRÅDEN' : kind === 'tax' ? 'SKATTER' : 'REGLAGE'}`;
          if (kind === 'area') {
            const s0 = ids.reduce((a, k) => a + (b.start.area[k] || 0), 0), c = ids.reduce((a, k) => a + (draft.area[k] || 0), 0);
            t += ` \u{00B7} ${nf(c, 2)} % AV BNP${Math.abs(c - s0) > 0.005 ? ` (<span class="${c > s0 ? 'dp' : 'dn'}">${sgn(c - s0, 2)}</span> MOT START)` : ''}`;
          }
          if (m) t += ` \u{00B7} ${m} ÄNDRADE MOT START`;
          if (n) t += ` \u{00B7} <span class="pend">${n} I FÖRSLAGET</span>`;
          sumEl.innerHTML = t;
        };
        secSum();
      }
      const list = document.createElement('div');
      list.className = 'bglist';
      let built = false;
      const build = () => {
      if (built) return;
      built = true;
      for (const id of ids) {
        const D = DEF[kind][id];
        const row = document.createElement('div');
        row.className = 'bgrow';
        row.dataset.k = kind + ':' + id;
        const { lo, hi, ref } = refEff(b, kind, id, laws, null, ctx);
        const step = kind === 'area' ? areaStep(D) : D.step;
        const locked = hi - lo < 1e-9;
        const L = LAW_RANGE[id];
        const lawNote = (L && (lo > (kind === 'area' ? 0 : D.min) || hi < D.max) ? ` \u{00B7} LAGEN TILLÅTER ${fmtVal(kind, id, lo)}\u{2013}${fmtVal(kind, id, hi)}` : '')
          + (kind === 'area' && hi > D.max + 1e-9 ? ` \u{00B7} BÄRKRAFTEN HÖJER TAKET TILL ${fmtVal(kind, id, hi)}` : '');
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
          val.className = Math.abs(eff - clamp(b.cur[kind][id], lo, hi)) > 1e-9 ? 'pend' : '';   // lagens ram är inte en ändring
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
          // V5.39: små reglage rör ofta bara statistiken — visa den i stället för «som vid start»
          if (!bits.length && Math.abs(eff - clamp(b.start[kind][id], lo, hi)) > 1e-9) {
            const st = statLines(itemEffect(b, kind, id, laws, ctx, b.start[kind][id]), e, api.ind || {}, 2);
            if (st) bits.push(st);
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
          refresh(); preview(); drawSummary(); secSum?.();
        });
        inp.addEventListener('mouseenter', preview);
        inp.addEventListener('focus', preview);
        row.querySelector('.bglab').addEventListener('mouseenter', preview);
        refresh();
        rows.push(refresh);
        list.appendChild(row);
      }
      };   // build
      if (!sub || host.open) build();
      else folds.push({ det: host, ids, kind, list, build });
      if (sub && host.open) folds.push({ det: host, ids, kind, list, build });
      host.appendChild(list);
    }
    wrap.appendChild(g);
  };
  // grupper med det som inte står i någon grupp sist (säkerhetsnät om en ny post saknar sektor)
  const grouped = (secs, all) => {
    const seen = new Set(secs.flatMap(([, ids]) => ids));
    const rest = all.filter((k) => !seen.has(k));
    return [...secs.map(([n, ids]) => [n, ids.filter((k) => all.includes(k))]), ...(rest.length ? [['\u{2795} ÖVRIGT', rest]] : [])];
  };
  if (view === 'vardag') {
    // V5.39: sökrutan — filtrerar reglagen på namn, underrad och beskrivning och öppnar grupperna med träffar
    const sbox = document.createElement('div');
    sbox.className = 'bgsearch';
    sbox.style.cssText = 'display:flex;gap:6px;align-items:center;margin:6px 0 4px';
    sbox.innerHTML = `<input type="search" id="bgSearch" placeholder="\u{1F50D} SÖK: SEMESTER, HUND, SKOLA \u{2026}" aria-label="SÖK BLAND ${REG_IDS.length} REGLAGE"
      style="flex:1;min-width:0;padding:6px 8px;font-family:inherit;font-size:12px;height:auto;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(127,127,127,.6)">
      <small class="bgsearchn" style="white-space:nowrap;opacity:.85"></small>`;
    const sIn = sbox.querySelector('input');
    const sN = sbox.querySelector('.bgsearchn');
    const norm = (t) => String(t || '').toUpperCase();
    const runSearch = () => {
      const q = norm(sIn.value).trim();
      vardagQ = sIn.value;
      let hits = 0;
      for (const f of folds) {
        if (!q) {
          f.det.style.display = '';
          for (const r of f.list.children) r.style.display = '';
          if (f.det.dataset.search) { delete f.det.dataset.search; f.det.open = foldOpen(f.det.dataset.sec); }
          continue;
        }
        const match = f.ids.filter((id) => { const D = DEF[f.kind][id]; return norm(`${D.name} ${D.sub} ${D.desc}`).includes(q); });
        hits += match.length;
        f.det.style.display = match.length ? '' : 'none';
        if (!match.length) continue;
        f.build();
        const set = new Set(match.map((id) => f.kind + ':' + id));
        for (const r of f.list.children) r.style.display = set.has(r.dataset.k) ? '' : 'none';
        if (!f.det.open) { f.det.dataset.search = '1'; f.det.open = true; }
      }
      sN.textContent = q ? `${hits} TRÄFFAR` : '';
    };
    sIn.addEventListener('input', runSearch);
    sIn.value = vardagQ;
    section(`▸ VARDAGEN \u{2014} ${REG_IDS.length} REGLAGE I ${VARDAG_SECS.length} DELAR`, 'reg', grouped(VARDAG_SECS, REG_IDS),
      'HÄR BESTÄMMER DU HUR LIVET I LANDET SER UT: SEMESTERN, MINIMILÖNEN, ARBETSDAGEN, ÖPPETTIDERNA, SKOLAN, TRAFIKEN, BOENDET, HÄLSAN OCH DINA RÄTTIGHETER. VARJE REGLAGE RÄKNAS MOT LANDETS VERKLIGA STARTLÄGE OCH PÅVERKAR NATIONSVÄRDENA, STATISTIKEN OCH IBLAND STATSKASSAN. LAGARNA SÄTTER RAMEN (PENSIONSÅLDERN, ARBETSTIDEN, MINIMILÖNEN, VÄRNPLIKTEN, RÖSTRÄTTSÅLDERN, ALKOHOLEN, TOBAKEN \u{2026}) \u{2014} REGLAGET FINJUSTERAR INOM DEN. ÄNDRINGARNA LÄGGS FRAM TILLSAMMANS MED BUDGETEN.', sbox);
    if (vardagQ) runSearch();
  } else {
  section(`▸ SKATTER \u{2014} ${TAX_IDS.length} SKATTER`, 'tax', grouped(TAX_SECS, TAX_IDS), `MER SKATT GER MER PENGAR UPP TILL EN TOPP (LAFFERKURVAN) \u{2014} SEDAN MINDRE. HÖGRE SKATTER BROMSAR TILLVÄXT, INVESTERINGAR OCH STÖDET, LÄGRE TVÄRTOM. SKATTELAGEN BESTÄMMER INOM VILKET SPANN INKOMSTSKATTEN FÅR LIGGA. SKATTERNA OCH UTGIFTERNA VÄXER MED FOLKMÄNGDEN: DITT RIKES BUDGET RÄKNAS ${nf(ctx.popK || 1, 1)} GÅNGER STÖRRE ÄN ETT LAND MED TIO MILJONER INVÅNARE.`);
  section(`▸ UTGIFTER PER OMRÅDE \u{2014} % AV BNP \u{2014} ${AREA_IDS.length} OMRÅDEN`, 'area', grouped(Object.values(SECTORS).map((S) => [`${S.icon} ${S.name}`, S.ids]), AREA_IDS),
    'MER PENGAR GER MER \u{2014} MEN VARJE NY KRONA GÖR LITE MINDRE ÄN DEN FÖRRA. NEDSKÄRNINGAR SPARAR PENGAR OCH GÖR FOLK ARGA. EFFEKTEN KOMMER GRADVIS. ALLA REGLAGE FÖR VARDAGEN (SEMESTERN, MINIMILÖNEN, ÖPPETTIDERNA \u{2026}) FINNS UNDER FLIKEN \u{1F3E0} VARDAGEN.');
  }
  if (view === 'budget') {
  // ▸ STATLIGA BYGGPROJEKT
  const gP = document.createElement('div');
  gP.className = 'natgroup';
  gP.id = 'bgProjects';
  const nBuild = Object.values(b.proj || {}).filter((p) => !p.done).length;
  const nDone = Object.values(b.proj || {}).filter((p) => p.done).length;
  gP.innerHTML = `<div class="gtitle">▸ STATLIGA BYGGPROJEKT \u{2014} ${nBuild} BYGGS \u{00B7} ${nDone} KLARA</div>
    <div class="ftext">STORA NATIONELLA BYGGEN. KOSTNADEN DRAS UR STATSKASSAN VARJE DAG UNDER BYGGTIDEN (OCH BÄRS AV BÄRKRAFTEN SOM ANDRA UTGIFTER ÖVER STARTEN). NÄR BYGGET ÄR KLART GER DET BESTÅENDE EFFEKTER OCH KOSTAR EN LITEN DRIFT. ÄR PENGARNA OCH KREDITEN SLUT STÅR BYGGET STILL. ETT AVBRUTET BYGGE GER INGET TILLBAKA.</div>`;
  const plist = document.createElement('div');
  plist.className = 'bgprojs';
  const Y = Math.max(1, ctx.Y);
  for (const id of PROJECT_IDS) {
    const P = PROJECTS[id];
    const p = b.proj?.[id];
    const chk = projectCheck(b, id, api.research, laws);
    const card = document.createElement('div');
    card.className = 'bgproj' + (p?.done ? ' done' : p ? ' busy' : chk.ok ? '' : ' locked');
    card.dataset.p = id;
    const perDay = projectRate(P) / 100 * Y / YEAR_DAYS;
    const fx = Object.entries(P.mods).sort((a2, z) => Math.abs(z[1]) - Math.abs(a2[1])).slice(0, 4)
      .map(([k, x]) => { const good = STATS[k]?.inverted ? x < 0 : x > 0; return `<span class="${good ? 'dp' : 'dn'}">${(STATS[k]?.name || k).toUpperCase()} ${x > 0 ? '+' : ''}${nf(x, 1)}</span>`; }).join(' \u{00B7} ');
    let status;
    if (p?.done) status = `<span class="dp">\u{2714} KLART DAG ${p.done} \u{2014} DRIFT ${money(P.upkeep / 100 * Y / YEAR_DAYS)} / DAG</span>`;
    else if (p) {
      const left = Math.ceil((1 - (p.prog || 0)) * P.days);
      status = `<div class="bgbar"><i style="width:${Math.round((p.prog || 0) * 100)}%"></i></div>${Math.round((p.prog || 0) * 100)} % \u{00B7} ${left} DAGAR KVAR${p.stall ? ' \u{00B7} <span class="dn">STÅR STILL \u{2014} PENGARNA ÄR SLUT</span>' : ''}`;
    } else status = chk.ok ? `${projectPp(P)} \u{2696}\u{FE0F} FÖR ATT STARTA` : `<span class="dn">${chk.why}</span>`;
    card.innerHTML = `<div class="bglab">${P.icon} ${P.name}<small>${nf(P.cost, 1)} % AV BNP = ${money(P.cost / 100 * Y)} \u{00B7} ${nf(P.days / YEAR_DAYS, 1)} SPELÅR (${P.days} DAGAR) \u{00B7} ${money(perDay)} / DAG MEDAN DET BYGGS</small></div>
      <div class="bgfx">${fx}</div><div class="bgpst">${status}</div>`;
    const bt = document.createElement('button');
    bt.className = 'lawopt';
    if (p && !p.done) { bt.textContent = '\u{2716} AVBRYT BYGGET'; bt.addEventListener('click', () => api.cancelProject(id)); }
    else if (!p) {
      bt.innerHTML = `\u{1F3D7}\u{FE0F} BYGG \u{2014} ${projectPp(P)} \u{2696}\u{FE0F}`;
      bt.disabled = !chk.ok || (api.pp || 0) < projectPp(P);
      bt.addEventListener('click', () => api.startProject(id));
    }
    if (!p?.done) card.appendChild(bt);
    const prev = () => api.setPreview(`<span class="dc">${P.icon} ${P.name}</span> &nbsp; ${fx} &nbsp; DRIFT NÄR KLART ${nf(P.upkeep, 2)} % AV BNP PER ÅR<span class="lawdesc">${P.desc}</span>`);
    card.addEventListener('mouseenter', prev);
    plist.appendChild(card);
  }
  gP.appendChild(plist);
  wrap.appendChild(gP);
  }   // view === 'budget'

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
