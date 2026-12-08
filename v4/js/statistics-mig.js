// IMPERIUM V5.28 MIGRATIONEN I SIFFROR — invandringsstatistiken på riktigt.
// Carl: «Utveckla invandringsstatistiken ännu mer.»
//
// 28 nya mått (statistics.js läser in dem som crime2.js): varför folk kommer (arbete, familj,
// skydd), asylprövningen (beviljade, avslag, handläggningstid, väntande ärenden, kvotflyktingar),
// gränsen (papperslösa, verkställda utvisningar, avvikna, frivillig återresa), medborgarskapet
// (tid till medborgarskap, utrikes födda med medborgarskap, dubbelt medborgarskap), integrationen
// (män och kvinnor i arbete, år till första jobbet, språkkurs, språket, företagande), opinionen
// och utvandringen (diasporan, hjärnflykten, återvandringen, pengarna som skickas hem).
//
// Tre slags mått:
//   modell   uppskattas per land i migModel (verkliga tal ur T528 där de finns, annars ~),
//            flyttas av nationsvärdena (fx) och lagarna (MIG_LAW_EFFECTS, läggs sist som 524)
//   följer   migFollow: rör sig med sina orsaker (fler asylsökande → längre köer osv.)
//   härledd  migDerived: räknas ur andra mått (antal = flöde × andel) — både i
//            countryIndicators och i refreshDerived, och de står i NO_LAG (MIG_DERIVED)
// Bara skillnaden mot landets startläge flyttar måtten, precis som för alla andra mått.

const clampV = (v, lo, hi) => Math.max(lo ?? -Infinity, Math.min(hi ?? Infinity, v));
const fin = Number.isFinite;

export const MIG_GROUP = { id: 'asy', name: 'ASYL & GRÄNS', icon: '\u{1F6C3}' };

// ---------- måtten ----------
export const MIG_INDICATORS = [
  // varför de kommer
  { id: 'labshare', name: 'Arbetskraftsinvandring', group: 'mig', fmt: 'pct', better: null, mode: 'add', min: 0, max: 97,
    fx: { factory: 4, gdp: 2 }, desc: 'Andel av invandrarna som kommer för att arbeta (~)' },
  { id: 'famshare', name: 'Anhöriginvandring', group: 'mig', fmt: 'pct', better: null, mode: 'add', min: 0, max: 80,
    fx: { welfare: 2, immigration: 2 }, desc: 'Andel av invandrarna som kommer till make, maka, föräldrar eller barn (~)' },
  { id: 'labmig', name: 'Arbetskraftsinvandrare per år', group: 'mig', fmt: 'count', better: null, agg: 'derived',
    desc: 'Människor som flyttar till landet för ett jobb på ett år (~)' },
  { id: 'fammig', name: 'Anhöriginvandrare per år', group: 'mig', fmt: 'count', better: null, agg: 'derived',
    desc: 'Människor som flyttar till sin familj i landet på ett år (~)' },
  { id: 'refmig', name: 'Flyktingar som får stanna per år', group: 'mig', fmt: 'count', better: null, agg: 'derived',
    desc: 'Beviljad asyl och kvotflyktingar på ett år (~)' },
  // integrationen
  { id: 'migempm', name: 'Utrikes födda män i arbete', group: 'mig', fmt: 'pct', better: 'high', agg: 'derived',
    desc: 'Sysselsättningen bland män födda i ett annat land (~)' },
  { id: 'migempf', name: 'Utrikes födda kvinnor i arbete', group: 'mig', fmt: 'pct', better: 'high', agg: 'derived',
    desc: 'Sysselsättningen bland kvinnor födda i ett annat land (~)' },
  { id: 'jobyears', name: 'År till första jobbet', group: 'mig', fmt: 'years', better: 'low', mode: 'add', min: 0.1, max: 15,
    fx: { gdp: -1.2, factory: -0.8, welfare: 0.4, unrest: 0.5 }, desc: 'Hur länge en nyanländ i snitt väntar på sitt första jobb (~)' },
  { id: 'langcourse', name: 'Läser landets språk', group: 'mig', fmt: 'pct', better: 'high', mode: 'add', min: 0, max: 98,
    fx: { welfare: 10, statepower: 4, income: 3 }, desc: 'Andel av de nyanlända som går en språkkurs för invandrare, som SFI (~)' },
  { id: 'langskill', name: 'Kan landets språk', group: 'mig', fmt: 'pct', better: 'high', mode: 'add', min: 5, max: 99,
    fx: { integration: 6, research: 2 }, desc: 'Andel av de utrikes födda som klarar sig bra på landets språk (~)' },
  { id: 'migbiz', name: 'Företagare bland utrikes födda', group: 'mig', fmt: 'pct', better: 'high', mode: 'add', min: 0.2, max: 85,
    fx: { freedom: 4, gdp: 3, corruption: -2 }, desc: 'Andel av de utrikes födda i arbete som driver eget företag (~)' },
  // medborgarskapet
  { id: 'migcit', name: 'Utrikes födda med medborgarskap', group: 'mig', fmt: 'pct', better: 'high', mode: 'add', min: 0, max: 98,
    fx: { integration: 4, freedom: 3 }, desc: 'Andel av de utrikes födda som blivit medborgare (~)' },
  { id: 'natyears', name: 'Tid till medborgarskap', group: 'mig', fmt: 'years', better: null, mode: 'add', min: 0, max: 40,
    fx: {}, desc: 'Hur många år man måste ha bott i landet för att kunna bli medborgare' },
  { id: 'dualcit', name: 'Har dubbelt medborgarskap', group: 'mig', fmt: 'pct', better: null, mode: 'add', min: 0, max: 40,
    fx: {}, desc: 'Andel av invånarna som också är medborgare i ett annat land (~)' },
  // opinionen
  { id: 'wantless', name: 'Vill ha mindre invandring', group: 'mig', fmt: 'pct', better: null, mode: 'add', min: 2, max: 95,
    fx: { immigration: 8, unrest: 5, safety: -6, freedom: -2 }, desc: 'Andel som tycker att färre borde få flytta hit (~)' },
  // utvandringen
  { id: 'returnmig', name: 'Återvandring per år', group: 'mig', fmt: 'count', better: null, agg: 'derived',
    desc: 'Utrikes födda som själva flyttar härifrån på ett år, de utvisade oräknade (~)' },
  { id: 'remitout', name: 'Pengar som skickas hem', group: 'mig', fmt: 'pctgdp', better: null, agg: 'derived',
    desc: 'Pengar som invandrarna skickar till familjen i sina hemländer (~)' },
  { id: 'diaspora', name: 'Landsmän utomlands', group: 'mig', fmt: 'count', better: null, mode: 'mul', agg: 'sum',
    fx: { qol: -0.15, freedom: -0.1, unrest: 0.15, gdp: -0.05 }, desc: 'Människor födda i landet som bor i ett annat land (~)' },
  { id: 'braindrain', name: 'Hjärnflykt', group: 'mig', fmt: 'pct', better: 'low', mode: 'add', min: 0, max: 60,
    fx: { research: -3, qol: -3, freedom: -3, unrest: 2, gdp: -2 }, desc: 'Andel av landets högutbildade som bor utomlands (~)' },

  // ---------- ASYL & GRÄNS ----------
  { id: 'asygrant', name: 'Beviljad asyl', group: 'asy', fmt: 'pct', better: null, mode: 'add', min: 0, max: 100,
    fx: { freedom: 8, statepower: -3 }, desc: 'Andel av asylbesluten som blir ett ja (~)' },
  { id: 'asyreject', name: 'Avslag på asyl per år', group: 'asy', fmt: 'count', better: null, agg: 'derived',
    desc: 'Asylsökande som får nej på ett år (~)' },
  { id: 'asywait', name: 'Handläggningstid för asyl', group: 'asy', fmt: 'days', better: 'low', mode: 'mul', min: 1, max: 1800,
    fx: { statepower: -0.25, corruption: 0.2 }, desc: 'Hur länge en asylsökande väntar på beslut (~)' },
  { id: 'asybacklog', name: 'Väntande asylärenden', group: 'asy', fmt: 'count', better: 'low', agg: 'derived',
    desc: 'Asylsökande som väntar på beslut just nu (~)' },
  { id: 'quota', name: 'Kvotflyktingar per år', group: 'asy', fmt: 'count', better: null, mode: 'mul', agg: 'sum',
    fx: { freedom: 0.2, welfare: 0.2 }, desc: 'Flyktingar som landet själv hämtar från FN:s läger på ett år' },
  { id: 'undoc', name: 'Papperslösa', group: 'asy', fmt: 'count', better: 'low', mode: 'mul', agg: 'sum',
    fx: { corruption: 0.3, statepower: -0.3, immigration: 0.3 }, desc: 'Människor som bor i landet utan tillstånd (~)' },
  { id: 'deported', name: 'Verkställda utvisningar per år', group: 'asy', fmt: 'count', better: null, mode: 'mul', agg: 'sum',
    fx: { statepower: 0.4, freedom: -0.2, ideopower: 0.2 }, desc: 'Människor som polisen tvingar att lämna landet på ett år (~)' },
  { id: 'absconded', name: 'Avvikna per år', group: 'asy', fmt: 'count', better: 'low', mode: 'mul', agg: 'sum',
    fx: { statepower: -0.3, corruption: 0.25 }, desc: 'Människor med utvisningsbeslut som håller sig undan på ett år (~)' },
  { id: 'assistreturn', name: 'Frivillig återresa med bidrag', group: 'asy', fmt: 'count', better: null, mode: 'mul', agg: 'sum',
    fx: { welfare: 0.3, income: 0.1 }, desc: 'Människor som får resan och ett startbidrag för att flytta hem, på ett år (~)' },
];

// härledda — räknas om efter trögheten (statistics.js lägger dem i NO_LAG)
export const MIG_DERIVED = ['labmig', 'fammig', 'refmig', 'migempm', 'migempf', 'returnmig', 'remitout', 'asyreject', 'asybacklog'];

// ---------- verkliga tal (avrundade, 2023–2024) ----------
// Eurostat, UNHCR, OECD International Migration Outlook 2024, DHS, BAMF, Migrationsverket,
// UN DESA International Migrant Stock 2020, Pew, Gallup. Allt annat är modeller (~).
const GULF = new Set(['634', '784', '682', '414', '512', '048']);
const NO_DUAL = new Set(['392', '156', '356', '360', '634', '784', '682', '414', '512', '048', '702', '410', '040', '528', '458', '704']);
export const T528 = {
  // första asylansökningar per år
  asylum: { 752: 9600, 276: 230000, 250: 131000, 724: 164000, 380: 151000, 300: 70000, '040': 25000, 528: 32000,
    '056': 39000, 826: 108000, 840: 900000, 392: 12400, 124: 173000, '036': 26000, 578: 5100, 208: 2300, 246: 4000,
    756: 28000, 616: 15000, 372: 18000, '076': 58000, 566: 2000, 484: 78000, 410: 18000,
    634: 200, 784: 200, 682: 300, 414: 200, 512: 100, '048': 100 },
  // nya medborgare per år
  newcitizens: { 752: 64000, 840: 878000, 276: 292000, 392: 8800, 634: 100, 566: 500, 826: 200000, 250: 114000,
    380: 213000, 724: 240000, 124: 354000, '036': 200000, 528: 50000, 578: 39000, 208: 8000, 246: 12000, 756: 46000,
    '040': 20000, '056': 45000, 410: 10000, 156: 100, 356: 1000, 784: 100, 682: 300, 414: 100 },
  // nettoinvandring där Världsbankens siffra är uppenbart fel (Destatis 2024)
  netmig: { 276: 430000 },
  // andel beviljade av asylbesluten i första instans, %
  asygrant: { 752: 30, 276: 45, 250: 22, 826: 47, 840: 25, 392: 3, 124: 70, 380: 35, 724: 18, 528: 55, '056': 45,
    '040': 50, 756: 60, 578: 60, 208: 50, 634: 0, 784: 0, 682: 0, 414: 0 },
  // handläggningstid, dagar
  asywait: { 752: 250, 276: 260, 840: 1400, 392: 900, 826: 400, 250: 120, 124: 600, 380: 300 },
  // kvotflyktingar per år (UNHCR vidarebosättning)
  quota: { 840: 100000, 124: 51000, '036': 13000, 752: 900, 578: 3000, 246: 1050, 208: 200, 276: 5000, 250: 3000,
    826: 1000, 528: 900, 554: 1500, 724: 1000, 380: 700, 372: 800, 756: 1500, '056': 1000, 392: 60 },
  // papperslösa
  undoc: { 840: 11000000, 826: 750000, 276: 400000, 250: 400000, 380: 450000, 724: 450000, 752: 50000, 528: 50000,
    392: 75000, 124: 300000, '036': 70000, 634: 30000, 756: 76000, '040': 50000, '056': 110000, 578: 18000, 208: 15000 },
  // verkställda (tvångs-)utvisningar per år
  deported: { 840: 270000, 276: 20000, 250: 17000, 752: 5000, 826: 9000, 380: 4500, 528: 4000, '056': 2500,
    '040': 6000, 756: 5000, 578: 4000, 208: 1500, 392: 7000, 124: 16000, 682: 500000, 484: 100000 },
  // frivillig återresa med bidrag per år
  assistreturn: { 840: 1000, 276: 10800, '040': 4000, '056': 2500, 528: 3500, 752: 700, 578: 1000, 250: 7000, 756: 1000, 392: 100 },
  // år i landet innan man kan bli medborgare
  natyears: { 752: 5, 578: 8, 208: 9, 246: 8, 352: 7, 276: 5, 250: 5, 826: 6, 380: 10, 724: 10, 528: 5, '056': 5,
    '040': 10, 756: 10, 372: 5, 620: 5, 300: 7, 616: 8, 203: 5, 348: 8, 840: 5, 124: 3, '036': 4, 554: 5, 392: 5,
    410: 5, 156: 20, 356: 12, 643: 5, '076': 4, '032': 2, 484: 5, 566: 15, 710: 5, 818: 10, 792: 5, 360: 5, 704: 5,
    634: 25, 784: 30, 682: 20, 414: 20, 512: 20, '048': 25 },
  // andel av befolkningen med dubbelt medborgarskap, %
  dualcit: { 752: 9, 276: 4, 840: 3, 392: 0.5, 634: 0.3, 566: 0.5, 826: 7, 250: 5 },
  // andel av de utrikes födda som är medborgare, %
  migcit: { 752: 66, 840: 53, 276: 45, 392: 15, 634: 1, 566: 20, 826: 50, 250: 50, 124: 79, '036': 65, 528: 60,
    578: 45, 208: 40, 246: 45, 380: 30, 724: 35, 756: 35, '040': 35, '056': 55, 784: 1, 682: 2, 414: 2, '048': 5, 512: 3 },
  // [arbete, familj] i % av invandrarna (uppehållstillstånd, EU-flytt räknas som övrigt)
  mix: { 752: [20, 33], 840: [18, 40], 276: [12, 15], 392: [50, 15], 634: [88, 8], 566: [45, 30], 826: [30, 12],
    250: [15, 30], 124: [45, 23], '036': [50, 25], 380: [8, 40], 724: [15, 35], 528: [25, 20], 578: [20, 30],
    208: [30, 20], 756: [45, 20], 682: [90, 5], 784: [90, 6], 414: [85, 8], 410: [55, 15] },
  // språkkurs för invandrare, % av de nyanlända
  langcourse: { 752: 70, 276: 60, 578: 80, 208: 80, 246: 60, 840: 8, 392: 10, 634: 3, 566: 1 },
  // vill ha mindre invandring, %
  wantless: { 752: 52, 840: 55, 276: 60, 826: 52, 392: 25, 250: 55, 380: 50, 724: 40 },
  // landsmän utomlands (UN DESA 2020)
  diaspora: { 752: 330000, 840: 2900000, 276: 4000000, 566: 1700000, 392: 860000, 634: 30000, 826: 4700000,
    250: 2300000, 380: 3200000, 724: 1500000, 616: 4800000, 642: 3900000, 484: 11200000, 356: 17900000,
    156: 10500000, 643: 10800000, 608: 6100000, 586: 6300000, '050': 7400000, 804: 6100000, 760: 8500000,
    '004': 5900000, 124: 1300000, '036': 600000, 578: 200000, 208: 260000, 246: 300000, 528: 1000000,
    792: 3300000, 818: 3600000, '076': 1900000, 410: 2000000, 360: 4600000, 704: 3400000, 862: 5400000 },
  // högutbildade som bor utomlands, %
  braindrain: { 752: 5, 840: 0.5, 276: 5.5, 566: 10, 392: 1.2, 634: 2, 826: 9, 250: 4, 380: 6, 724: 3, 616: 11,
    642: 14, 484: 6, 356: 3.5, 156: 2.5, 643: 2.5, 608: 7, 124: 4, 410: 4, '036': 3, 862: 20 },
};
const t = (k, cid) => T528[k]?.[cid];

// ---------- modellen: ett lands startvärden ----------
// b = landets basvärden (efter model516: emig, asylum, newcitizens, migemp, integ … finns).
// Returnerar { vals, real } — real = de mått som kommer ur T528 (märks inte ~).
export function migModel(b, cid) {
  const vals = {}, real = new Set();
  const put = (k, model) => { const x = t(k, cid); if (x != null) real.add(k); vals[k] = x ?? model; };
  const pop = b.pop || 1, mig = b.migrants ?? 5, hdi = b.hdi ?? 0.7, P = Math.max(300, b.gdppc || 5000);
  const V = b.voice || 0, Ge = b.goveff || 0, Rl = b.rulelaw || 0, Cg = b.corruptgov || 0;
  const gulf = GULF.has(cid) || (mig > 40 && V < 0);
  const ds = ['demo_el', 'demo_gov', 'demo_part', 'demo_cult', 'demo_civ'].map((k) => b[k]).filter(fin);
  const demo = ds.length ? ds.reduce((a, x) => a + x, 0) / ds.length : 5;
  const rich = P > 25000 && V > 0.5;
  const eff = clampV((Ge + Rl + 5) / 10, 0, 1);
  // gamla mått med verkliga tal (Världsbankens netto och modellerna i model516 missar ofta)
  for (const k of ['netmig', 'asylum', 'newcitizens']) {
    const x = t(k, cid);
    if (x != null) { vals[k] = x; real.add(k); }
  }
  const asylum = vals.asylum ?? b.asylum ?? 0;
  const immig = Math.max(0, (vals.netmig ?? b.netmig ?? 0) + (b.emig ?? 0));
  // medborgarskapet först — det styr hur många som blir medborgare
  put('natyears', gulf ? 25 : demo >= 6 ? 5 : demo >= 4 ? 8 : 12);
  const ny = Math.max(1, vals.natyears);
  // de gamla modellerna lät Qatar och Japan få tiotusentals nya medborgare — utan verkligt tal
  // skalas de med hur svårt det är att bli medborgare
  if (vals.newcitizens == null && fin(b.newcitizens)) vals.newcitizens = b.newcitizens * clampV((5 / ny) ** 1.5, 0.02, 1.5);
  put('migcit', gulf ? 1 : clampV(70 * (5 / ny) ** 0.8 * (0.5 + 0.5 * (b.integ ?? 60) / 80), 1, 92));
  put('dualcit', NO_DUAL.has(cid) ? clampV(0.03 * mig + 0.05, 0, 3) : clampV(0.35 * mig + 0.15 * (b.secondgen ?? 0), 0.1, 30));
  // varför de kommer
  const mix = t('mix', cid);
  if (mix) real.add('labshare').add('famshare');
  vals.labshare = mix?.[0] ?? (gulf ? 88 : rich ? 22 : P > 10000 ? 35 : 40);
  vals.famshare = mix?.[1] ?? (gulf ? 7 : rich ? 30 : 28);
  // asylprövningen
  // fattiga värdländer erkänner ofta flyktingar gruppvis (prima facie) — höga andelar
  put('asygrant', gulf ? 0 : clampV(25 + 6 * V + (P < 8000 ? 25 : 0), 2, 85));
  put('asywait', clampV(150 + 170 * (1 - eff) + 40 * Math.log10(Math.max(1, asylum / 1000) + 1), 45, 1500));
  put('quota', hdi > 0.88 && V > 1 ? pop * 3e-5 : 0);
  // gränsen: de papperslösa är en del av de utrikes födda, fler där staten är svag
  const stock = mig / 100 * pop;
  put('undoc', stock * clampV(0.04 + 0.12 * (1.5 - Ge) - (gulf ? 0.08 : 0), 0.01, 0.5));
  const rejected = asylum * (1 - vals.asygrant / 100);
  put('deported', vals.undoc * 0.05 * eff + rejected * 0.2 * eff);
  put('absconded', vals.deported * clampV(0.8 + 1.2 * (1 - eff), 0.5, 2.5));
  put('assistreturn', asylum * (hdi > 0.85 ? 0.04 : 0.005) * eff + 10);
  // integrationen
  // år till första jobbet: flyktingarna tar längst tid, arbetskraftsinvandrarna har jobbet redan;
  // arbetslösheten och ett generöst skyddsnät drar ut på det
  const govS = b.govspend ?? 15;
  const refFrac = immig > 0 ? Math.min(1, asylum * decRate(vals.asywait) * vals.asygrant / 100 / immig) : 0;
  vals.jobyears = clampV((0.6 + 0.12 * (b.unemp ?? 6) + 9 * refFrac + 0.06 * Math.max(0, govS - 15)) * (1 - 0.8 * vals.labshare / 100), 0.1, 12);
  put('langcourse', clampV((3 + 3.5 * Math.max(0, govS - 15) * Math.max(0, Ge) / 1.5) * clampV(0.5 + 0.3 * V, 0.1, 1), 0.5, 90));
  vals.langskill = clampV(15 + 0.6 * (b.integ ?? 60) - 0.2 * (b.segreg ?? 35), 10, 95);
  vals.migbiz = clampV(1.05 * (b.selfemp ?? 12) + 1.5, 0.5, 80);
  // opinionen: främlingsfientlighet, hur många som är utrikes födda och hur många som kommer
  const inflow = immig / pop * 1000;
  put('wantless', clampV(20 + 0.8 * (b.xenophobia ?? 20) + 0.35 * Math.min(30, mig) + Math.min(25, 1.5 * inflow), 5, 75));
  // utvandringen
  put('diaspora', pop * clampV(0.03 * (pop / 1e7) ** -0.3 * (hdi < 0.85 ? 1.6 : 1), 0.003, 0.3));
  put('braindrain', clampV(30 * Math.max(0, 1 - hdi) ** 1.5 + 3 * (pop / 1e7) ** -0.35 * (P < 20000 ? 1.5 : 1) * (gulf ? 0.4 : 1), 0.3, 50));
  return { vals, real };
}

// ---------- följer sina orsaker (statistics.js: followers) ----------
// o = { v, b0, d0, ratio, set, pop }. I startläget är alla skillnader noll och kvoterna 1.
export function migFollow(o) {
  const { v, b0, d0, ratio, set, pop } = o;
  const cl = (r, lo, hi) => clampV(fin(r) && r > 0 ? r : 1, lo, hi);
  // fler asylsökande → längre köer (och färre → kortare)
  set('asywait', v.asywait * cl(ratio('asylum'), 0.2, 4) ** 0.25);
  // de papperslösa och de med dubbelt medborgarskap följer de utrikes födda
  const rMig = cl(ratio('migrants'), 0.05, 3);
  // utvisningar tömmer dem i samma takt; fler invandrare ger bara något fler (de flesta kommer lagligt)
  set('undoc', v.undoc * rMig ** (rMig < 1 ? 0.5 : 0.15));
  set('dualcit', v.dualcit * clampV(rMig, 0.1, 3) ** 0.5);
  // fler utvisningsförsök → fler som håller sig undan
  set('absconded', v.absconded * cl(ratio('deported'), 0.05, 200) ** 0.6);
  // jobbet: arbetslösheten och sysselsättningen
  set('jobyears', v.jobyears + 0.15 * d0('unemp') - 0.04 * d0('migemp'));
  // språket: kurserna och integrationen
  set('langskill', v.langskill + 0.15 * d0('langcourse') + 0.15 * d0('integ'));
  // opinionen följer främlingsfientligheten och hur många som kommer (per 1 000 invånare)
  const in0 = b0('netmig') + b0('emig'), p0 = o.pop0 || pop;
  if (fin(v.immig) && fin(in0) && pop > 0 && p0 > 0) {
    const dIn = clampV(v.immig / pop * 1000 - Math.max(0, in0) / p0 * 1000, -20, 20);
    set('wantless', v.wantless + 0.4 * d0('xenophobia') + 0.6 * dIn);
  } else set('wantless', v.wantless + 0.4 * d0('xenophobia'));
}

// ---------- härledda (countryIndicators och refreshDerived) ----------
// andel av årets ansökningar som hinner prövas, ur handläggningstiden
const decRate = (wait) => clampV(400 / Math.max(1, fin(wait) ? wait : 250), 0.15, 1);
export function migDerived(v) {
  const imm = v.immig;
  if (fin(imm)) {
    if (fin(v.labshare)) v.labmig = imm * v.labshare / 100;
    if (fin(v.famshare)) v.fammig = imm * v.famshare / 100;
  }
  if (fin(v.asylum) && fin(v.asygrant)) {
    const g = clampV(v.asygrant, 0, 100) / 100;
    // besluten hinner inte med när kön är lång (USA: fyra år) — beviljade och avslag räknas på besluten
    const dec = v.asylum * decRate(v.asywait);
    v.asyreject = dec * (1 - g);
    const ref = dec * g + Math.max(0, v.quota || 0);
    v.refmig = fin(imm) ? Math.min(ref, Math.max(imm, v.quota || 0)) : ref;
  }
  if (fin(v.asylum) && fin(v.asywait)) v.asybacklog = v.asylum * v.asywait / 365;
  if (fin(v.migemp)) {
    // könsgapet följer kvinnornas arbetskraftsdeltagande i landet
    const gap = clampV(6 + 0.45 * (75 - (v.femlabor ?? 60)), 2, 40);
    v.migempm = clampV(v.migemp + gap / 2, 5, 98);
    v.migempf = clampV(v.migemp - gap / 2, 2, 95);
  }
  if (fin(v.migrants)) {
    const m = clampV(v.migrants / 100, 0, 0.99);
    if (fin(v.emig)) {
      // utrikes födda flyttar ungefär fem gånger oftare än de infödda; de utvisade räknas inte
      const fb = 5 * m / (5 * m + 1 - m);
      // utvisningar över det vanliga (0,2 % av folket per år) ligger i utvandringen och räknas bort
      const out = Math.max(0, v.emig) * fb, forced = Math.max(0, (v.deported || 0) - 0.002 * (v.pop || 0));
      v.returnmig = Math.max(out * 0.1, out - forced);
    }
    v.remitout = clampV(2 * m * (1 + 2 * (v.labshare ?? 25) / 100), 0, 25);
  }
}

// ---------- lagarnas direkta effekter (läggs sist i statistics.js, efter LAW_EFFECTS_524) ----------
// 💀 och ✨ skalas av tuning.js (applyFxTuning: '+' × 5, '*' upphöjt till 4, '~' 2,5 gånger hårdare),
// så där används mest '=', '%pop' och '~'.
export const MIG_LAW_EFFECTS = {
  immigration: {
    instantcitizen: { natyears: ['=', 0], migcit: ['~', 97, 1], dualcit: ['*', 1.8], undoc: ['~', 0, 0.95], deported: ['*', 0.05],
      absconded: ['*', 0.05], asygrant: ['~', 95, 0.9], asywait: ['~', 7, 0.9], quota: ['%pop', 0.0005], jobyears: ['~', 1, 0.5],
      wantless: ['+', 12], langcourse: ['+', -10] },
    noborders: { asygrant: ['~', 85, 0.7], asywait: ['*', 1.5], quota: ['%pop', 0.0004], undoc: ['*', 0.5], deported: ['*', 0.1],
      absconded: ['*', 0.2], assistreturn: ['*', 0.3], labshare: ['~', 35, 0.4], famshare: ['~', 25, 0.4], jobyears: ['+', 1],
      langcourse: ['+', -15], langskill: ['+', -5], wantless: ['+', 8], migcit: ['+', -8] },
    open: { asygrant: ['+', 20], asywait: ['*', 1.3], quota: ['%pop', 0.0003], undoc: ['*', 0.7], deported: ['*', 0.4],
      absconded: ['*', 0.5], assistreturn: ['*', 0.6], labshare: ['+', 5], jobyears: ['+', 0.8], langcourse: ['+', -8],
      langskill: ['+', -4], wantless: ['+', 6], migcit: ['+', -5] },
    humanitarian: { asygrant: ['+', 30], asywait: ['*', 1.3], quota: ['%pop', 0.0004], undoc: ['*', 0.8], deported: ['*', 0.5],
      absconded: ['*', 0.6], assistreturn: ['*', 0.8], labshare: ['+', -6], famshare: ['+', 8], jobyears: ['+', 1.2],
      langcourse: ['+', 5], wantless: ['+', 4], migcit: ['+', -3] },
    freemove: { labshare: ['+', 10], famshare: ['+', -5], undoc: ['*', 0.7], jobyears: ['+', -0.4], wantless: ['+', 4] },
    guestworker: { labshare: ['~', 60, 0.7], famshare: ['~', 8, 0.6], jobyears: ['~', 0.4, 0.8], langcourse: ['+', -15],
      langskill: ['+', -10], migcit: ['+', -10], natyears: ['+', 3], undoc: ['*', 1.3], deported: ['*', 1.3], wantless: ['+', 3],
      asygrant: ['+', -5] },
    relaxed: { asygrant: ['+', 8], asywait: ['*', 1.15], deported: ['*', 0.8], undoc: ['*', 0.9], wantless: ['+', 3], jobyears: ['+', 0.3] },
    managed: { asygrant: ['+', -5], deported: ['*', 1.2], labshare: ['+', 4], jobyears: ['+', -0.3], wantless: ['+', -3], langcourse: ['+', 4] },
    points: { labshare: ['~', 45, 0.6], famshare: ['+', -8], asygrant: ['+', -5], deported: ['*', 1.2], jobyears: ['~', 1, 0.5],
      langskill: ['+', 6], migbiz: ['+', 2], wantless: ['+', -4], quota: ['*', 0.5] },
    goldenvisa: { labshare: ['+', -5], migbiz: ['+', 5], natyears: ['+', -1], wantless: ['+', -1], quota: ['*', 0.6] },
    restricted: { asygrant: ['+', -15], asywait: ['*', 0.8], quota: ['*', 0.3], undoc: ['*', 1.3], deported: ['*', 1.6],
      absconded: ['*', 1.4], assistreturn: ['*', 1.5], famshare: ['+', -8], jobyears: ['+', -0.3], langcourse: ['+', 5],
      wantless: ['+', -8], natyears: ['+', 2], migcit: ['+', 3] },
    closed: { asygrant: ['~', 5, 0.7], asywait: ['*', 0.6], quota: ['=', 0], undoc: ['*', 1.5], deported: ['*', 2.2],
      absconded: ['*', 1.6], assistreturn: ['*', 2], famshare: ['*', 0.4], labshare: ['*', 0.5], wantless: ['+', -12],
      natyears: ['+', 3], migcit: ['+', 5] },
    exitban: { asygrant: ['+', -20], quota: ['=', 0], undoc: ['*', 1.2], deported: ['*', 1.5], assistreturn: ['*', 0.1],
      braindrain: ['+', -2], wantless: ['+', -8] },
    // massdeportation: utvisningarna blir 1,2 % av folket per år (= nettot i LAW_EFFECTS_524), ingen får asyl
    deportation: { asygrant: ['=', 1], asywait: ['*', 0.15], quota: ['=', 0], undoc: ['*', 0.1], deported: ['%pop', 0.012],
      absconded: ['*', 1.5], assistreturn: ['*', 5], famshare: ['*', 0.2], labshare: ['*', 0.5], jobyears: ['+', 2],
      langcourse: ['*', 0.3], wantless: ['~', 15, 0.6], migcit: ['+', 15], dualcit: ['*', 0.5], natyears: ['+', 5], diaspora: ['*', 1.03] },
    expulsion: { asygrant: ['=', 0], asywait: ['~', 3, 0.6], quota: ['=', 0], undoc: ['~', 0, 0.6], deported: ['%pop', 0.027],
      assistreturn: ['%pop', 0.002], famshare: ['~', 2, 0.6], labshare: ['~', 5, 0.6], natyears: ['=', 30], langcourse: ['~', 2, 0.6],
      wantless: ['~', 5, 0.4], dualcit: ['~', 0.2, 0.6], diaspora: ['*', 1.08] },
    kafala: { labshare: ['~', 92, 0.6], famshare: ['~', 2, 0.6], jobyears: ['=', 0.1], langcourse: ['~', 1, 0.6], langskill: ['+', -6],
      migcit: ['~', 1, 0.6], natyears: ['=', 30], undoc: ['*', 1.3], absconded: ['*', 1.5], deported: ['*', 1.5],
      migbiz: ['~', 0.5, 0.6], asygrant: ['~', 2, 0.6], quota: ['=', 0], dualcit: ['~', 0.2, 0.6] },
  },
  citizenship: {
    worldcitizen: { natyears: ['=', 1], migcit: ['~', 92, 0.8], dualcit: ['*', 2], undoc: ['*', 0.3], deported: ['*', 0.3], asygrant: ['+', 15] },
    residency: { natyears: ['=', 3], migcit: ['+', 12], dualcit: ['*', 1.3], undoc: ['*', 0.9] },
    birthright: { natyears: ['+', -1], migcit: ['+', 6], dualcit: ['*', 1.2] },
    easy: { natyears: ['=', 3], migcit: ['+', 10], dualcit: ['*', 1.2] },
    investment: { natyears: ['=', 2], migcit: ['+', -3], migbiz: ['+', 2] },
    testsoath: { natyears: ['+', 2], migcit: ['+', -5], langskill: ['+', 5], langcourse: ['+', 8], dualcit: ['*', 0.8] },
    bloodline: { natyears: ['=', 15], migcit: ['+', -20], dualcit: ['*', 0.5], wantless: ['+', 3] },
    loyalty: { natyears: ['+', 7], migcit: ['+', -15], dualcit: ['*', 0.25] },
    denaturalize: { natyears: ['+', 10], migcit: ['+', -30], dualcit: ['*', 0.3], deported: ['*', 1.8], undoc: ['*', 1.2], diaspora: ['*', 1.03] },
    exitvisa: { natyears: ['=', 25], dualcit: ['~', 0.2, 0.6], migcit: ['+', -4], braindrain: ['+', -0.5], assistreturn: ['=', 0], diaspora: ['*', 0.97] },
    massrevocation: { natyears: ['=', 30], migcit: ['~', 2, 0.6], dualcit: ['~', 0, 0.6], deported: ['%pop', 0.02], undoc: ['*', 1.3],
      absconded: ['*', 1.3], diaspora: ['*', 1.05] },
  },
  emigration: {
    paidexodus: { assistreturn: ['%pop', 0.006], diaspora: ['*', 1.3], braindrain: ['+', 3] },
    laborexport: { diaspora: ['*', 1.35], braindrain: ['+', 3] },
    dualcitizen: { dualcit: ['*', 1.4], diaspora: ['*', 1.1], braindrain: ['+', 1] },
    exittax: { braindrain: ['+', -1], diaspora: ['*', 0.97], assistreturn: ['*', 0.9] },
    bonded: { braindrain: ['+', -2], diaspora: ['*', 0.95] },
    exitvisa: { braindrain: ['+', -2.5], diaspora: ['*', 0.92], assistreturn: ['*', 0.5], dualcit: ['*', 0.8] },
    approved: { braindrain: ['+', -3], diaspora: ['*', 0.9], assistreturn: ['*', 0.4], dualcit: ['*', 0.7] },
    banned: { braindrain: ['+', -4], diaspora: ['*', 0.85], assistreturn: ['*', 0.2], dualcit: ['*', 0.6] },
    kinpunish: { braindrain: ['~', 0.5, 0.6], diaspora: ['*', 0.95], assistreturn: ['=', 0] },
    dissidentban: { braindrain: ['~', 1, 0.5], diaspora: ['*', 0.97] },
  },
  border_control: {
    peaceparks: { undoc: ['*', 0.7], deported: ['*', 0.7] },
    none: { undoc: ['*', 1.3], deported: ['*', 0.6], absconded: ['*', 1.2] },
    openunion: { undoc: ['*', 1.1], deported: ['*', 0.85] }, spot: { undoc: ['*', 1.05] },
    biometric: { undoc: ['*', 0.9], absconded: ['*', 0.85], deported: ['*', 1.1] }, scanning: { undoc: ['*', 0.95] },
    fences: { undoc: ['*', 0.85], deported: ['*', 1.1] }, wall: { undoc: ['*', 0.75], deported: ['*', 1.2] },
    militarized: { undoc: ['*', 0.6], deported: ['*', 1.4], asygrant: ['+', -5] },
    clearedzone: { undoc: ['*', 0.8], deported: ['*', 1.2], asygrant: ['+', -3] },
  },
  visa_policy: {
    goldenpass: { labshare: ['+', 5], migbiz: ['+', 3] },
    visafree: { undoc: ['*', 1.2] }, onarrival: { undoc: ['*', 1.1] }, strict: { undoc: ['*', 0.95], labshare: ['+', -2] },
    invitation: { undoc: ['*', 0.9], famshare: ['+', -5] }, alliesonly: { undoc: ['*', 0.85], famshare: ['+', -6], quota: ['*', 0.5] },
    guided: { undoc: ['*', 0.8], famshare: ['+', -8], quota: ['*', 0.3] },
    closed: { undoc: ['*', 0.75], famshare: ['*', 0.5], labshare: ['*', 0.6], quota: ['=', 0] },
    kafala: { labshare: ['~', 90, 0.6], famshare: ['~', 3, 0.6], migcit: ['~', 2, 0.5], absconded: ['*', 1.4], jobyears: ['=', 0.1] },
    nationalityban: { asygrant: ['~', 3, 0.5], quota: ['=', 0], famshare: ['*', 0.7], deported: ['*', 1.3] },
  },
  language: {
    esperanto: { langcourse: ['~', 90, 0.6], langskill: ['~', 90, 0.5], jobyears: ['+', -0.5] },
    manyofficial: { langcourse: ['+', -15], langskill: ['+', -5] }, mothertongue: { langcourse: ['+', -12], langskill: ['+', -4] },
    regional: { langcourse: ['+', -4] },
    langtests: { langcourse: ['+', 20], langskill: ['+', 6], natyears: ['+', 1], jobyears: ['+', -0.3], migcit: ['+', -3] },
    publiconly: { langcourse: ['+', 12], langskill: ['+', 4] },
    assimilation: { langcourse: ['+', 25], langskill: ['+', 8], wantless: ['+', 2] },
    banned: { langcourse: ['+', 30], langskill: ['+', 10], jobyears: ['+', 0.5], wantless: ['+', 4] },
    puritypolice: { langcourse: ['~', 95, 0.5], langskill: ['+', 3], jobyears: ['+', 0.3] },
  },
  culture: {
    millet: { wantless: ['+', -8], langcourse: ['+', -10] },
    multi: { langcourse: ['+', -5], wantless: ['+', -4], migcit: ['+', 3] }, minority: { wantless: ['+', -2] },
    heritage: { wantless: ['+', 2] }, corecult: { langcourse: ['+', 8], wantless: ['+', 4] },
    mono: { langcourse: ['+', 12], wantless: ['+', 8], jobyears: ['+', 0.4], migcit: ['+', -4] },
    assimilation: { langcourse: ['+', 20], langskill: ['+', 6], wantless: ['+', 6], migcit: ['+', -3] },
    fourolds: { wantless: ['+', 3], langcourse: ['+', 3] },
  },
  welfare: {
    freeall: { jobyears: ['+', 0.8], langcourse: ['~', 85, 0.5] }, statepays: { langcourse: ['~', 80, 0.5], jobyears: ['+', 0.6] },
    extreme: { jobyears: ['+', 0.8], langcourse: ['+', 10] }, ubi: { jobyears: ['+', 0.6] },
    huge: { jobyears: ['+', 0.5], langcourse: ['+', 8] }, flexicurity: { jobyears: ['+', -0.5], langcourse: ['+', 5] },
    coverage: { jobyears: ['+', 0.2], langcourse: ['+', 3] }, jobguarantee: { jobyears: ['~', 0.5, 0.6] },
    cct: { langcourse: ['+', 4] }, workfare: { jobyears: ['+', -0.8], langcourse: ['+', 6] },
    little: { jobyears: ['+', -0.6], langcourse: ['*', 0.6] }, none: { jobyears: ['+', -1.2], langcourse: ['*', 0.3], assistreturn: ['*', 0.3] },
  },
  minimum_wage: {
    statewages: { jobyears: ['+', 1] }, veryhigh: { jobyears: ['+', 0.8] }, high: { jobyears: ['+', 0.4] },
    low: { jobyears: ['+', -0.3] }, none: { jobyears: ['+', -0.6] }, bonded: { jobyears: ['=', 0.2] },
  },
  labor_duty: { workfare: { jobyears: ['+', -0.5] }, assigned: { jobyears: ['~', 0.3, 0.6] } },
  job_security: {
    jobforlife: { jobyears: ['+', 0.8] }, atwill: { jobyears: ['+', -0.3] }, gig: { jobyears: ['+', -0.4] }, danish: { jobyears: ['+', -0.3] },
  },
  civil_rights: { antidiscrim: { jobyears: ['+', -0.4], wantless: ['+', -2] } },
  trials: {
    long: { asywait: ['*', 1.4] }, legalaid: { asywait: ['*', 1.15], asygrant: ['+', 5] }, speedup: { asywait: ['*', 0.85] },
    quick: { asywait: ['*', 0.7] }, notrial: { asywait: ['*', 0.4], asygrant: ['+', -10] }, showtrials: { asywait: ['*', 0.5], asygrant: ['+', -8] },
  },
  red_tape: {
    onestop: { asywait: ['*', 0.85], migbiz: ['+', 1] }, silence: { asywait: ['*', 0.8] }, bonfire: { asywait: ['*', 0.7], migbiz: ['+', 2] },
    thorough: { asywait: ['*', 1.15] }, stamps: { asywait: ['*', 1.3] }, licenceraj: { asywait: ['*', 1.4], migbiz: ['+', -3] },
    kafka: { asywait: ['*', 1.6], migbiz: ['+', -2] },
  },
  surveillance: {
    none: { absconded: ['*', 1.2] }, facial: { undoc: ['*', 0.9], absconded: ['*', 0.8] },
    mass: { undoc: ['*', 0.8], absconded: ['*', 0.7] }, total: { undoc: ['*', 0.65], absconded: ['*', 0.5] },
    telescreen: { undoc: ['*', 0.85], absconded: ['*', 0.8] },
  },
  digital_id: {
    noregister: { undoc: ['*', 1.3], absconded: ['*', 1.4] }, carryid: { undoc: ['*', 0.85], absconded: ['*', 0.8] },
    aadhaar: { undoc: ['*', 0.8] }, chip: { undoc: ['*', 0.6], absconded: ['*', 0.4] },
  },
  policing: {
    abolished: { deported: ['*', 0.2], absconded: ['*', 2], undoc: ['*', 1.3] }, tough: { deported: ['*', 1.1] },
    militarized: { deported: ['*', 1.25], absconded: ['*', 0.85] }, secretpolice: { deported: ['*', 1.4], absconded: ['*', 0.6], undoc: ['*', 0.7] },
  },
  foreign_aid: {
    endpoverty: { quota: ['%pop', 0.0003] }, solidarity: { quota: ['*', 1.5], assistreturn: ['*', 1.3] },
    verygenerous: { quota: ['*', 1.4], assistreturn: ['*', 1.2] }, generous: { quota: ['*', 1.2] },
    reduced: { quota: ['*', 0.7] }, none: { quota: ['*', 0.3], assistreturn: ['*', 0.6] },
  },
};
