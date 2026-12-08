// IMPERIUM — BUDGETEN V3 (Carl 12-08: «utveckla … budgeten enormt mycket»). Bara data: tretton nya
// utgiftsområden, tretton nya reglage, fjorton nya statliga byggprojekt, utgiftsområdenas sektorer
// (BUDGETPROPOSITIONEN), reglagens grupper och budgetreglerna som skuldbromslagen sätter.
// budget.js lägger in allt i AREAS / REGS / PROJECTS / LAW_RANGE och räknar startläget med startV3.
// Samma regler som förut: startvärdena är landets verkliga nivåer (små tabeller, annars en nivå efter
// BNP per invånare) och allt räknas mot dem — en orörd budget ändrar ingenting.
//
// Formaten är desamma som i budget.js:
//   område  { name, icon, unit, max, stat, mods, big, cut, griev, add, mul, inv, desc }
//   reglage { name, sub, icon, min, max, step, unit, per, peak, base, law, griev, mods, now, add, mul, rev, spend, revf, desc }
//            revf(t) = egen intäktskurva i % av BNP (för reglage som inte är procentsatser: $ per ton, $ per resa …)
//   projekt { name, icon, cost, days, upkeep, needs, notLaw, mods, add, mul, desc }

// ---------- tretton nya utgiftsområden (% av BNP) ----------
// inv = räknas som investering (den gyllene regeln lånar till dem utan att bryta budgetregeln)
export const AREAS_V3 = {
  courts: { name: 'DOMSTOLAR & KRIMINALVÅRD', icon: '\u{26D3}\u{FE0F}', unit: 0.2, max: 3, stat: [],
    mods: { safety: 3, stability: 1.5, freedom: 0.5 }, cut: { safety: -1, unrest: 1 }, griev: 'trygghet',
    add: { clearance: 1.5, trustcourt: 2 },
    mul: { courtwait: -0.12, recidivism: -0.06, prisonocc: -0.1, detention: -0.08, prisonviolence: -0.06, prisonescape: -0.08 },
    desc: 'Domare, åklagare, fängelser och frivården. Kortare väntan på dom, färre som återfaller i brott och fängelser som inte är överfulla.' },
  border: { name: 'KUSTBEVAKNING & GRÄNSSKYDD', icon: '\u{1F6E5}\u{FE0F}', unit: 0.08, max: 1.5, stat: [],
    mods: { safety: 2, stability: 1, immigration: -1.5 }, cut: { safety: -0.6 }, griev: 'trygghet',
    mul: { smuggling: -0.08, humansmuggling: -0.1, armssmuggling: -0.08, trafficking: -0.05, asylum: -0.04, drugcrime: -0.02 },
    desc: 'Tullen, gränspolisen och kustbevakningen. Mindre smuggling av vapen, narkotika och människor över gränsen.' },
  psych: { name: 'PSYKIATRI & PSYKISK HÄLSA', icon: '\u{1F9E0}', unit: 0.2, max: 2.5, stat: ['govhealth', 'healthx'],
    mods: { qol: 2, hdi: 1, welfare: 1, safety: 0.5 }, cut: { unrest: 0.8 }, griev: 'valfard',
    add: { happiness: 0.04 }, mul: { mentalill: -0.06, suicide: -0.07, sickleave: -0.03, homeless: -0.03, drugdeaths: -0.04 },
    desc: 'Psykiatrin, ungdomsmottagningarna och samtalsterapin. Färre sjukskrivna, färre självmord och kortare köer till hjälp.' },
  dental: { name: 'TANDVÅRD', icon: '\u{1F9B7}', unit: 0.1, max: 1.2, stat: ['govhealth', 'healthx'],
    mods: { qol: 1, hdi: 0.5, approval: 0.7, welfare: 0.5 }, cut: { approval: -0.5 }, griev: 'valfard',
    add: { happiness: 0.01 }, mul: { oop: -0.04, ncd: -0.01 },
    desc: 'Statligt tandvårdsstöd. Fler går till tandläkaren i tid och färre betalar hela notan själva.' },
  childcare: { name: 'BARNOMSORG & FÖRSKOLA', icon: '\u{1F9F8}', unit: 0.3, max: 3, stat: [],
    mods: { welfare: 2, qol: 1, gdp: 0.8, integration: 1.5, approval: 1 }, cut: { approval: -1, unrest: 0.5 }, griev: 'valfard',
    add: { preschool: 5, femlabor: 1, fert: 0.02 }, mul: { childlabor: -0.05, learnpov: -0.03 },
    desc: 'Förskola och fritids till alla barn. Föräldrarna kan jobba, barnen lär sig språket tidigt och lite fler vågar skaffa barn.' },
  adulted: { name: 'VUXENUTBILDNING & OMSKOLNING', icon: '\u{1F4D6}', unit: 0.2, max: 2, stat: ['edux'],
    mods: { gdp: 1, integration: 1.5, research: 0.5, hdi: 0.5 }, cut: { unrest: 0.3 }, griev: 'kris',
    add: { unemp: -0.25, lfpr: 0.4, migemp: 0.8, literacy: 0.2 }, mul: { neet: -0.04, vulnemp: -0.02 },
    desc: 'Komvux, yrkesutbildningar och omskolning för den som förlorat jobbet. Fler kommer tillbaka till arbetet.' },
  homeless: { name: 'HEMLÖSHET & SOCIALTJÄNST', icon: '\u{1F6CF}\u{FE0F}', unit: 0.1, max: 1.5, stat: [],
    mods: { welfare: 1, safety: 1, qol: 0.8, approval: 0.3 }, cut: { unrest: 0.5, safety: -0.5 }, griev: 'valfard',
    mul: { homeless: -0.12, druguse: -0.02, drugdeaths: -0.05, theft: -0.01, slums: -0.04, childabuse: -0.03, domviolence: -0.03 },
    desc: 'Bostad först, härbärgen, missbruksvård och socialtjänsten. Färre sover ute och färre barn far illa.' },
  pandemic: { name: 'PANDEMIBEREDSKAP & SMITTSKYDD', icon: '\u{1F9A0}', unit: 0.04, max: 0.8, stat: ['govhealth', 'healthx'],
    mods: { stability: 1, safety: 1, hdi: 0.5 }, cut: { safety: -0.5 }, griev: 'kris',
    add: { measles: 1, dpt: 1, hepb: 1 }, mul: { commdeath: -0.06, tb: -0.05, hiv: -0.03, malaria: -0.04 },
    desc: 'Vaccinlager, smittspårning, skyddsutrustning och laboratorier. Nästa pandemi slår hårt mot den som inte förberett sig.' },
  shipping: { name: 'SJÖFART & HAMNAR', icon: '\u{26F4}\u{FE0F}', unit: 0.08, max: 1.5, stat: [], inv: true,
    mods: { factory: 1.5, gdp: 0.8 }, cut: { factory: -0.5 }, griev: null,
    add: { lpi: 0.04 }, mul: { ports: 0.06, exports: 0.015, imports: 0.01, fishcatch: 0.02 },
    desc: 'Farleder, isbrytare, lotsar och statliga hamnar. Varorna kommer ut i världen, också på vintern.' },
  tourism: { name: 'TURISM & LANDETS VARUMÄRKE', icon: '\u{1F3D6}\u{FE0F}', unit: 0.04, max: 0.8, stat: [],
    mods: { gdp: 0.6, ideopower: 0.6, income: 0.4 }, griev: null,
    mul: { tourists: 0.06, tourrcpt: 0.06, airpax: 0.02 },
    desc: 'Reklam för landet i världen, mässor och turistbyråer. Fler turister och mer pengar till hotellen och restaurangerna.' },
  youth: { name: 'UNGDOMSSATSNINGAR & FRITIDSGÅRDAR', icon: '\u{1F6F9}', unit: 0.04, max: 0.8, stat: [],
    mods: { integration: 1, safety: 1, qol: 0.5, approval: 0.3 }, cut: { unrest: 0.5 }, griev: 'trygghet',
    mul: { youthcrime: -0.06, gangrecruit: -0.07, neet: -0.03, druguse: -0.02, youthunemp: -0.02 },
    desc: 'Fritidsgårdar, sommarjobb och fältassistenter. De unga har något att göra — och gängen får svårare att värva.' },
  propaganda: { name: 'STATLIG INFORMATION & PROPAGANDA', icon: '\u{1F4E3}', unit: 0.04, max: 1, stat: [],
    mods: { ideopower: 3, statepower: 1.5, approval: 0.8, stability: 0.5 }, big: { freedom: -1 }, cut: { ideopower: -1 }, griev: null,
    add: { trustgov: 1.5, mediatrust: -0.5 }, mul: { statemedia: 0.04, critmedia: -0.03 },
    desc: 'Kampanjer, statliga kanaler och berättelsen om landet. Folket tror mer på regeringen — de granskande medierna får det svårare.' },
  diaspora: { name: 'DIASPORA & ÅTERVANDRING', icon: '\u{1F9F3}', unit: 0.03, max: 0.5, stat: [],
    mods: { integration: 0.8, polpower: 0.4, approval: 0.3 }, big: { immigration: -0.5 }, griev: 'migration',
    mul: { emig: -0.04, remit: 0.04, newcitizens: 0.02, migstock: -0.01 },
    desc: 'Bidrag till landsmän i utlandet som flyttar hem och till invandrare som vill återvända till sitt gamla land.' },
};

// investeringarna bland de gamla områdena (den gyllene regeln)
export const INV_AREAS = ['infra', 'research', 'digital', 'transit', 'space', 'shipping'];

// ---------- BUDGETPROPOSITIONEN: utgiftsområdena i sju sektorer ----------
export const SECTORS = {
  sak: { name: 'FÖRSVAR & SÄKERHET', icon: '\u{1F6E1}\u{FE0F}', ids: ['def', 'intel', 'police', 'courts', 'border', 'disaster', 'pandemic'] },
  soc: { name: 'SOCIAL TRYGGHET', icon: '\u{1F91D}', ids: ['social', 'pension', 'elder', 'housing', 'homeless', 'integ', 'diaspora'] },
  hal: { name: 'HÄLSA & VÅRD', icon: '\u{1F3E5}', ids: ['health', 'psych', 'dental', 'sport'] },
  edu: { name: 'UTBILDNING & FORSKNING', icon: '\u{1F393}', ids: ['edu', 'childcare', 'adulted', 'research', 'space'] },
  eko: { name: 'NÄRINGSLIV & INFRASTRUKTUR', icon: '\u{1F3D7}\u{FE0F}', ids: ['infra', 'transit', 'digital', 'shipping', 'agri', 'tourism'] },
  mil: { name: 'MILJÖ & KLIMAT', icon: '\u{1F333}', ids: ['env'] },
  kul: { name: 'KULTUR, UNGA & OMVÄRLD', icon: '\u{1F3AD}', ids: ['culture', 'youth', 'aid', 'propaganda'] },
};

// ---------- tretton nya reglage ----------
// $-reglagen (koldioxid per ton, trängselskatt, flygskatt) har en egen intäktskurva revf: R(t) = a · t · e^(-t/τ)
// — skattebasen krymper när skatten stiger.
const curve = (a, tau) => (t) => a * t * Math.exp(-t / tau);
export const REGS_V3 = {
  payroll: { name: 'ARBETSGIVARAVGIFT', sub: '% PÅ LÖNERNA', icon: '\u{1F9FE}', min: 0, max: 45, step: 0.5, unit: '%', per: 5, peak: 55, base: 0.45, griev: ['up', 'skatt', 1.5],
    mods: { gdp: -0.9, factory: -0.9, approval: -0.5, unrest: 0.1 },
    add: { unemp: 0.4, youthunemp: 0.9, shadow: 0.15, emprate: -0.35 }, mul: { newbiz: -0.015 },
    desc: 'Avgiften som arbetsgivaren betalar ovanpå lönen. Den drar in mycket pengar — men varje anställning blir dyrare.' },
  co2: { name: 'KOLDIOXIDSKATT PÅ INDUSTRIN', sub: '$ PER TON KOLDIOXID', icon: '\u{1F3ED}', min: 0, max: 200, step: 5, unit: '$/T', per: 25, law: 'carbon_tax', griev: ['up', 'miljo', 0.8],
    revf: curve(0.004, 300),
    mods: { factory: -0.8, gdp: -0.3, approval: -0.3, qol: 0.3 },
    add: { renew: 0.5, renewelec: 0.6, coal: -0.8, fossilelec: -0.6 }, mul: { co2: -0.03, co2total: -0.03, ghg: -0.025, pm25: -0.015, elprice: 0.03, airdeath: -0.01 },
    desc: 'Priset på varje ton koldioxid som kraftverken och fabrikerna släpper ut. Kolet slås ut — och elen och stålet blir dyrare.' },
  sickpay: { name: 'SJUKPENNING', sub: '% AV LÖNEN VID SJUKDOM', icon: '\u{1F912}', min: 0, max: 100, step: 5, unit: '%', per: 10, griev: ['down', 'valfard', 1.5],
    mods: { welfare: 1.5, approval: 0.8, qol: 0.6, gdp: -0.3, factory: -0.3 },
    add: { sickleave: 0.35, happiness: 0.01 }, mul: { poverty: -0.01 },
    desc: 'Ersättningen när man är sjuk. Ingen ska behöva gå sjuk till jobbet — men ju högre den är desto fler stannar hemma.' },
  karens: { name: 'KARENSDAGAR', sub: 'DAGAR UTAN ERSÄTTNING', icon: '\u{1F4C5}', min: 0, max: 7, step: 1, unit: 'D', per: 1, griev: ['up', 'valfard', 0.8],
    mods: { gdp: 0.15, factory: 0.15, welfare: -0.4, approval: -0.4 },
    add: { sickleave: -0.25 }, spend: -0.03,
    desc: 'Dagarna i början av en sjukdom då ingen ersättning betalas. Färre korta sjukskrivningar — och fler som smittar på jobbet.' },
  pensguar: { name: 'GARANTIPENSION', sub: '% AV MEDELLÖNEN', icon: '\u{1F9D3}', min: 0, max: 60, step: 2, unit: '%', per: 10, law: 'pensions', griev: ['down', 'valfard', 1.5],
    mods: { welfare: 2, approval: 1.2, stability: 0.3, gdp: -0.2 },
    add: { happiness: 0.01 }, mul: { poverty: -0.03, natpov: -0.04 },
    desc: 'Golvet för den som jobbat lite eller inte alls. Ingen pensionär hamnar i fattigdom — men det kostar mer ju äldre folket är.' },
  profitshare: { name: 'VINSTDELNING', sub: '% AV VINSTEN TILL DE ANSTÄLLDA', icon: '\u{1F91D}', min: 0, max: 30, step: 1, unit: '%', per: 5, griev: ['up', 'ekonomi', 0.6],
    mods: { welfare: 0.8, approval: 0.6, unrest: -0.3, factory: -0.6, gdp: -0.3 },
    add: { gini: -0.3, invest: -0.15, fdi: -0.05 }, mul: { newbiz: -0.01 },
    desc: 'Stora företag måste dela ut en del av vinsten till de anställda, som i Frankrike. Jämnare — men ägarna investerar mindre.' },
  rotrut: { name: 'ROT- & RUT-AVDRAG', sub: '% AVDRAG PÅ HUSHÅLLSTJÄNSTER', icon: '\u{1F9F9}', min: 0, max: 75, step: 5, unit: '%', per: 10, griev: ['down', 'skatt', 0.5],
    mods: { approval: 0.4, factory: 0.3, gdp: 0.2 },
    add: { shadow: -0.25, taxevasion: -0.1, femlabor: 0.15, gini: 0.08 }, mul: { laborcrime: -0.03 }, spend: 0.06,
    desc: 'Skatteavdrag för hantverkare, städning och läxhjälp. Det svarta arbetet blir vitt — och de rika får mest.' },
  voucher: { name: 'SKOLPENG & FRISKOLOR', sub: '% AV ELEVERNA I FRISKOLOR', icon: '\u{1F3EB}', min: 0, max: 60, step: 5, unit: '%', per: 10, law: 'school_choice', griev: null,
    mods: { gdp: 0.2, research: 0.3, approval: 0.2, integration: -0.8 },
    add: { pisa: 1.5, segreg: 0.4 }, mul: { pupilteacher: -0.02 }, spend: -0.02,
    desc: 'Pengen följer eleven till den skola föräldrarna väljer. Konkurrens och fler idéer — och skolor som sorterar eleverna.' },
  congest: { name: 'TRÄNGSELSKATT & VÄGTULLAR', sub: '$ PER PASSAGE', icon: '\u{1F6A6}', min: 0, max: 20, step: 0.5, unit: '$', per: 2, law: 'transport', griev: ['up', 'skatt', 0.4],
    revf: curve(0.012, 30),
    mods: { approval: -0.4, qol: 0.3, gdp: 0.1 },
    add: { commute: -0.6 }, mul: { traffic: -0.02, pm25: -0.015, co2: -0.008, cars: -0.01 },
    desc: 'Avgiften för att köra in i storstäderna. Kortare köer och renare luft — och bilisterna betalar.' },
  luxury: { name: 'LYXSKATT', sub: '% PÅ LYXBILAR, BÅTAR OCH SMYCKEN', icon: '\u{1F48E}', min: 0, max: 60, step: 5, unit: '%', per: 10, peak: 40, base: 0.008, griev: ['up', 'ekonomi', 0.2],
    mods: { approval: 0.3, gdp: -0.1 },
    add: { gini: -0.1, top10: -0.08 }, mul: { smuggling: 0.01, tourspend: -0.01 },
    desc: 'En extra skatt på det bara de rika köper. Populär — men drar inte in mycket och köpen flyttar utomlands.' },
  digitax: { name: 'DIGITAL TJÄNSTESKATT', sub: '% AV TECHJÄTTARNAS INTÄKTER', icon: '\u{1F4F1}', min: 0, max: 15, step: 0.5, unit: '%', per: 1, peak: 20, base: 0.01, griev: null,
    mods: { approval: 0.15, research: -0.15, gdp: -0.05 },
    mul: { ictserv: -0.01, servers: -0.005 },
    desc: 'En skatt på de stora nätjättarnas försäljning i landet. De betalar något — och tar ut det av annonsörerna.' },
  flight: { name: 'FLYGSKATT', sub: '$ PER RESA', icon: '\u{1F6EB}', min: 0, max: 100, step: 1, unit: '$', per: 10, griev: ['up', 'skatt', 0.3],
    revf: curve(0.0028, 150),
    mods: { approval: -0.3, gdp: -0.15 },
    mul: { airpax: -0.04, tourists: -0.02, co2: -0.004, tourspend: -0.03, tourrcpt: -0.015 },
    desc: 'En avgift på varje flygresa. Färre flyger och utsläppen sjunker — turisterna väljer andra länder.' },
  mortgage: { name: 'STATLIGT BOLÅNESKYDD', sub: '% AV BOLÅNET SOM STATEN GARANTERAR', icon: '\u{1F3E1}', min: 0, max: 100, step: 5, unit: '%', per: 10, griev: ['down', 'valfard', 0.4],
    mods: { approval: 0.4, welfare: 0.3, gdp: 0.1, stability: -0.2 },
    mul: { houseprice: 0.025, hhdebt: 0.025, credit: 0.01, housingshort: -0.015, homeless: -0.01, rentshare: -0.01 }, spend: 0.01,
    desc: 'Staten går i borgen för bolånen. Fler får köpa sitt första hem — och priserna och skulderna blåses upp.' },
};

// reglagens grupper (fliken)
export const REG_SECS = [
  ['SKATTER & AVGIFTER', ['payroll', 'sin', 'fuel', 'co2', 'proptax', 'inherit', 'sugar', 'banktax', 'luxury', 'digitax', 'flight', 'congest', 'tariff']],
  ['ARBETE & LÖN', ['minwage', 'workweek', 'ui', 'sickpay', 'karens', 'profitshare', 'rotrut']],
  ['FAMILJ, PENSION & SKOLA', ['retire', 'pensguar', 'childben', 'parental', 'student', 'voucher']],
  ['PENGAR & BOSTÄDER', ['rate', 'rentctl', 'mortgage']],
  ['FÖRSVAR & GRÄNSER', ['conscript', 'immig']],
];

// lagarna som sätter ramen för de nya reglagen
export const LAW_RANGE_V3 = {
  co2: ['carbon_tax', { zeronow: [100, 200], veryhigh: [80, 200], dividend: [50, 200], trading: [20, 150], fueltax: [0, 150], low: [0, 40], none: [0, 0],
    ccsdream: [0, 30], fossilfaith: [0, 0] }],
  pensguar: ['pensions', { golden50: [30, 60], generous: [25, 60], public: [15, 60], none: [0, 10], private: [0, 30], filial: [0, 10], elderwork: [0, 15] }],
  voucher: ['school_choice', { stateonly: [0, 0], assigned: [0, 10], busing: [0, 15], boarding: [0, 20], nonprofit: [0, 30], mixed: [0, 40], selective: [0, 40],
    vouchers: [10, 60], esa: [20, 60] }],
  congest: ['transport', { carfree: [5, 20], transitfirst: [2, 20], roads: [0, 10], carnation: [0, 5], freepetrol: [0, 0] }],
};

// ---------- fjorton nya statliga byggprojekt ----------
export const PROJECTS_V3 = {
  desert: { name: 'ÖKENBEVATTNING', icon: '\u{1F3DC}\u{FE0F}', cost: 2, days: 540, upkeep: 0.05, needs: { agriculture: 3 },
    mods: { factory: 2, qol: 1, approval: 1 }, add: { irrigated: 6 },
    mul: { cerealprod: 0.2, cerealyield: 0.1, undernourish: -0.2, foodprice: -0.06, waterstress: 0.08, freshwater: -0.05 },
    desc: 'Kanaler och droppbevattning som gör torr mark till åkrar. Mer egen mat — och mindre vatten kvar i floderna.' },
  aisuper: { name: 'AI-SUPERDATOR', icon: '\u{1F5A5}\u{FE0F}', cost: 0.8, days: 300, upkeep: 0.08, needs: { computing: 4 }, notLaw: { ai_regulation: ['ban', 'moratorium'] },
    mods: { research: 9, gdp: 2, factory: 1, statepower: 1 }, add: { hitech: 1 },
    mul: { patents: 0.1, ictserv: 0.1, servers: 0.15, researchers: 0.05, articles: 0.06, elprice: 0.02 },
    desc: 'En nationell superdator för forskning och AI. Forskarna och företagen får räknekraft i världsklass — och den drar el som en stad.' },
  offwind: { name: 'HAVSBASERAD VINDKRAFT', icon: '\u{1F32C}\u{FE0F}', cost: 1.5, days: 420, upkeep: 0.04, needs: { energy: 2 }, notLaw: { energy: ['fossil', 'fuelsubsidy', 'dominance'] },
    mods: { factory: 2, qol: 1, approval: 0.5 }, add: { renewelec: 10, renew: 5, fossilelec: -6, coal: -3 },
    mul: { co2: -0.06, elprice: -0.06, energyimp: -0.1, thrbirds: 0.03 },
    desc: 'Hundratals vindkraftverk ute till havs. Billig ren el när det blåser — och fåglarna får se upp.' },
  capital: { name: 'NY HUVUDSTAD', icon: '\u{1F3DB}\u{FE0F}', cost: 4, days: 720, upkeep: 0.05, needs: { infrastructure: 4 }, notLaw: { megaprojects: ['none', 'privateonly'] },
    mods: { stability: 4, statepower: 4, ideopower: 3, gdp: 2, corruption: 1, approval: -1 }, add: { commute: -2 },
    mul: { housingshort: -0.08, traffic: -0.04 },
    desc: 'En helt ny huvudstad byggd från grunden, som Brasília och Canberra. Ett nytt centrum för landet — och sex spelår av byggkranar.' },
  statebank: { name: 'STATLIG INVESTERINGSBANK', icon: '\u{1F3E6}', cost: 1.2, days: 180, upkeep: 0.02, needs: { economy: 3 }, notLaw: { economic_system: ['ancap', 'chartercity'] },
    mods: { gdp: 3, factory: 3, corruption: 1 }, add: { invest: 1.5, bankacc: 2 },
    mul: { credit: 0.08, newbiz: 0.06 },
    desc: 'En bank som lånar ut statens pengar till nya företag, fabriker och kraftverk. Kapital där marknaden inte vågar — och politiker som väljer vinnare.' },
  desal: { name: 'AVSALTNINGSVERK', icon: '\u{1F6B0}', cost: 0.8, days: 300, upkeep: 0.05, needs: { engineering: 2 },
    mods: { qol: 2, hdi: 1, factory: 1 }, add: { water: 3, sanitation: 2 },
    mul: { waterstress: -0.2, waterdeath: -0.15, freshwater: 0.15 },
    desc: 'Stora verk som gör havsvatten drickbart. Aldrig mer vattenbrist — men de drar mycket energi.' },
  metro: { name: 'TUNNELBANA I HUVUDSTADEN', icon: '\u{1F687}', cost: 1, days: 420, upkeep: 0.04, needs: { infrastructure: 2 },
    mods: { qol: 3, gdp: 1.5, approval: 1.5 }, add: { commute: -5 },
    mul: { traffic: -0.06, cars: -0.04, pm25: -0.06, co2: -0.02, airdeath: -0.04 },
    desc: 'Nya tunnelbanelinjer under huvudstaden. Snabbt till jobbet utan bil, renare luft och färre i trafiken.' },
  grid: { name: 'NATIONELLT STAMNÄT', icon: '\u{26A1}', cost: 1.2, days: 360, upkeep: 0.03, needs: { energy: 2 },
    mods: { factory: 3, gdp: 1, qol: 0.5 }, add: { elec: 2 },
    mul: { elecloss: -0.3, elprice: -0.06, renewelec: 0.05 },
    desc: 'Nya kraftledningar från norr till söder. Elen kommer fram dit den behövs och priset jämnas ut.' },
  seawall: { name: 'HAVSVALLAR & KLIMATSKYDD', icon: '\u{1F30A}', cost: 1.5, days: 480, upkeep: 0.03, needs: { climate: 2 },
    mods: { stability: 2, safety: 2, qol: 1 },
    mul: { disasters: -0.35, injurydeath: -0.05, houseprice: 0.02 },
    desc: 'Vallar, slussar och pumpar mot stigande hav och översvämningar, som i Nederländerna. Städerna vid kusten klarar stormarna.' },
  prison: { name: 'NYA FÄNGELSER', icon: '\u{1F512}', cost: 0.5, days: 240, upkeep: 0.08, notLaw: { punishments: ['forgiveness', 'abolition'] },
    mods: { safety: 3, stability: 1, approval: 0.5, freedom: -0.5 },
    mul: { prisonocc: -0.35, prisonescape: -0.3, prisonviolence: -0.15, courtwait: -0.05 },
    desc: 'Tusentals nya fängelseplatser. Domarna kan verkställas och fängelserna slutar vara överfulla — och driften kostar.' },
  bunkers: { name: 'SKYDDSRUM & BEREDSKAPSLAGER', icon: '\u{1F9F1}', cost: 0.6, days: 300, upkeep: 0.03, needs: { safety: 2 },
    mods: { readiness: 3, stability: 2, safety: 2, milpower: 1 },
    mul: { disasters: -0.08, injurydeath: -0.03 },
    desc: 'Skyddsrum för hela folket och lager av mat, mediciner och bränsle. Landet klarar en blockad eller ett krig.' },
  olympics: { name: 'OLYMPISKA SPELEN', icon: '\u{1F3C5}', cost: 1, days: 360, upkeep: 0.01, needs: { logistics: 2 },
    mods: { approval: 2, ideopower: 4, polpower: 2, qol: 1 }, add: { happiness: 0.05 },
    mul: { tourists: 0.1, tourrcpt: 0.08, airpax: 0.05 },
    desc: 'Arenor, idrottsby och tunnelbana till världens största idrottsfest. Hela världen tittar — och notan blir alltid större än väntat.' },
  canal: { name: 'KANAL MELLAN HAVEN', icon: '\u{26F5}', cost: 3, days: 720, upkeep: 0.04, needs: { engineering: 4, logistics: 3 },
    mods: { factory: 4, gdp: 3, polpower: 2 }, add: { lpi: 0.15 },
    mul: { exports: 0.08, imports: 0.05, ports: 0.2 },
    desc: 'En kanal tvärs genom landet för de största fartygen, som Panama och Suez. Världshandeln går genom dig.' },
  hydrogen: { name: 'VÄTGAS & GRÖNT STÅL', icon: '\u{1F9EA}', cost: 1.5, days: 480, upkeep: 0.03, needs: { energy: 4, climate: 3 },
    mods: { factory: 4, gdp: 1.5, research: 1 }, add: { manufexp: 2 },
    mul: { co2: -0.08, co2total: -0.08, coal: -0.1, energyimp: -0.08 },
    desc: 'Fossilfritt stål och vätgas ur ren el. Industrin slutar elda kol — och säljer det gröna stålet till hela världen.' },
};
export const RES_SV_V3 = { agriculture: 'JORDBRUK', economy: 'EKONOMI', climate: 'KLIMAT', safety: 'SÄKERHET' };
export const LAW_SV = { energy: 'ENERGILAGEN', ai_regulation: 'AI-LAGEN', megaprojects: 'LAGEN OM MEGAPROJEKT', economic_system: 'DET EKONOMISKA SYSTEMET',
  punishments: 'STRAFFLAGEN' };

// ---------- BUDGETREGLERNA (lagen Debt brake sätter regeln) ----------
// target = lägsta tillåtna budgetsaldo i % av BNP · w = hur mycket trovärdighet som står på spel ·
// golden = investeringar (INV_AREAS och byggprojekten) räknas inte in i saldot
export const FISCAL_RULES = {
  payoffall: { name: 'AMORTERA ALLT', target: 3, w: 1.6, desc: 'ÖVERSKOTT PÅ MINST 3 % AV BNP TILLS SKULDEN ÄR BORTA' },
  debtban: { name: 'BALANSKRAV I GRUNDLAGEN', target: 0, w: 1.5, desc: 'BUDGETEN MÅSTE GÅ JÄMNT UT \u{2014} INGET UNDERSKOTT' },
  surplus: { name: 'ÖVERSKOTTSMÅL', target: 1, w: 1.2, desc: 'ÖVERSKOTT PÅ MINST 1 % AV BNP' },
  brake: { name: 'SKULDBROMS', target: -0.35, w: 1, desc: 'UNDERSKOTT PÅ HÖGST 0,35 % AV BNP' },
  rules: { name: 'STABILITETSPAKTEN', target: -3, w: 0.7, desc: 'UNDERSKOTT PÅ HÖGST 3 % AV BNP' },
  invest: { name: 'GYLLENE REGELN', target: 0, w: 0.7, golden: true, desc: 'DRIFTEN MÅSTE GÅ JÄMNT UT \u{2014} INVESTERINGAR FÅR LÅNAS TILL' },
  countercyclical: { name: 'KONJUNKTURREGELN', target: -1.5, w: 0.4, desc: 'UNDERSKOTT PÅ HÖGST 1,5 % AV BNP ÖVER EN KONJUNKTURCYKEL' },
};
// per poäng trovärdighet (saldot i procentenheter av BNP mot regeln, se ruleScore i budget.js), gånger regelns w
export const RULE_FX = { nat: { stability: 1.2, corruption: -0.4, polpower: 0.3 }, add: { rating: -0.12, trustgov: 0.8 } };

// ---------- startläget för det nya ----------
const COURTS = { 840: 0.6, 826: 0.5, 752: 0.45, 643: 0.5, 276: 0.4, 250: 0.35, 392: 0.2, 156: 0.3, 710: 0.6, 76: 0.6, 484: 0.4 };
const BORDER = { 840: 0.1, 376: 0.15, 724: 0.08, 300: 0.1, 484: 0.06, 156: 0.06, 643: 0.08, 356: 0.08, 752: 0.04, 578: 0.05, 246: 0.06 };
const PSYCH = { 752: 0.5, 578: 0.6, 208: 0.5, 826: 0.55, 840: 0.4, 276: 0.6, 528: 0.6, 250: 0.5, 246: 0.45, 124: 0.4, 36: 0.5, 392: 0.4 };
const DENTAL = { 752: 0.15, 208: 0.15, 246: 0.15, 276: 0.25, 392: 0.2, 826: 0.1, 840: 0.05, 578: 0.1, 250: 0.1, 410: 0.1 };
const CHILDCARE = { 752: 1.6, 578: 1.3, 208: 1.3, 246: 1.2, 352: 1.7, 250: 0.8, 276: 0.7, 826: 0.5, 840: 0.3, 392: 0.4, 410: 0.8, 528: 0.6, 124: 0.3, 36: 0.6 };
const ADULTED = { 752: 0.4, 208: 0.5, 246: 0.3, 578: 0.3, 276: 0.25, 250: 0.3, 840: 0.05, 826: 0.1, 528: 0.2, 40: 0.4 };
const HOMELESS = { 752: 0.2, 578: 0.2, 208: 0.2, 246: 0.25, 826: 0.2, 840: 0.1, 528: 0.15, 276: 0.15 };
const PANDEMIC = { 840: 0.06, 410: 0.06, 702: 0.06, 156: 0.04, 392: 0.04, 826: 0.04 };
const SHIPPING = { 528: 0.15, 702: 0.2, 578: 0.12, 246: 0.1, 752: 0.08, 156: 0.1, 56: 0.1, 410: 0.1 };
const TOURISM = { 724: 0.08, 380: 0.06, 250: 0.04, 300: 0.07, 191: 0.1, 764: 0.08, 484: 0.05, 818: 0.06, 784: 0.15, 682: 0.1, 620: 0.06 };
const YOUTH = { 752: 0.08, 578: 0.08, 352: 0.1, 208: 0.07, 246: 0.07 };
const PROPAGANDA = { 156: 0.15, 643: 0.12, 408: 0.3, 364: 0.1, 112: 0.1, 192: 0.1, 862: 0.08, 682: 0.05, 784: 0.05, 792: 0.04 };
const DIASPORA = { 376: 0.05, 300: 0.02, 372: 0.02, 616: 0.02, 804: 0.01, 752: 0.01, 208: 0.01 };
const PAYROLL = { 752: 31.5, 246: 20, 578: 14, 208: 0, 250: 40, 276: 20.5, 380: 30, 724: 30, 528: 19, 56: 27, 40: 21, 756: 7, 826: 14, 840: 7.5, 124: 7,
  36: 5, 392: 15, 410: 10, 156: 30, 643: 30, 76: 28, 356: 12, 484: 7, 372: 11, 620: 23.5, 616: 20, 203: 34, 348: 13, 300: 22 };
const CO2 = { 752: 130, 756: 120, 578: 90, 246: 85, 826: 50, 124: 60, 156: 10, 410: 10, 392: 5, 710: 10, 484: 5, 554: 35 };
const SICKPAY = { 752: 80, 578: 100, 208: 90, 246: 70, 276: 100, 250: 50, 528: 70, 826: 20, 840: 0, 392: 65, 756: 80, 40: 100, 124: 55, 36: 0, 410: 0,
  380: 50, 724: 60, 156: 60, 643: 80, 56: 60 };
const KARENS = { 752: 1, 578: 0, 208: 0, 246: 1, 276: 0, 250: 3, 826: 3, 724: 3, 380: 3, 840: 7, 392: 3, 528: 0, 756: 2, 40: 0, 124: 7, 36: 0 };
const PENSGUAR = { 752: 30, 578: 35, 208: 35, 246: 30, 528: 40, 826: 25, 840: 20, 276: 25, 250: 30, 36: 30, 124: 25, 392: 20, 410: 10, 156: 5,
  356: 2, 76: 35, 484: 10 };
const PROFITSHARE = { 250: 5 };
const ROTRUT = { 752: 50, 208: 26, 246: 40, 250: 50, 56: 30 };
const VOUCHER = { 752: 15, 578: 5, 208: 20, 246: 5, 528: 60, 56: 55, 276: 10, 250: 15, 826: 35, 840: 5, 152: 55, 36: 35, 124: 10, 372: 0 };
const CONGEST = { 752: 3, 578: 4, 702: 2, 826: 18, 380: 6, 840: 9 };
const LUXURY = { 410: 10, 356: 20, 76: 20 };
const DIGITAX = { 250: 3, 380: 3, 724: 3, 826: 2, 40: 5, 792: 7.5, 124: 3 };
const FLIGHT = { 826: 15, 276: 17, 752: 8, 578: 7, 250: 8, 380: 9, 528: 30, 40: 13, 840: 5, 392: 7, 208: 4 };
const MORTGAGE = { 840: 60, 124: 50, 528: 25 };

// p = rikets verkliga mått utan politik, eu = EU-land (handeln med utsläppsrätter ≈ 70 $ per ton)
export function startV3(home, p = {}, eu = false) {
  const id = Number(home);
  const rich = (p.gdppc || 0) >= 30000, mid = (p.gdppc || 0) >= 8000;
  const T = (tab, r, m, l) => tab[id] ?? (rich ? r : mid ? m : l);
  return {
    area: {
      courts: T(COURTS, 0.5, 0.4, 0.25),
      border: T(BORDER, 0.06, 0.05, 0.03),
      psych: T(PSYCH, 0.45, 0.15, 0.03),
      dental: T(DENTAL, 0.12, 0.05, 0.01),
      childcare: T(CHILDCARE, 0.6, 0.3, 0.1),
      adulted: T(ADULTED, 0.2, 0.1, 0.03),
      homeless: T(HOMELESS, 0.15, 0.05, 0.01),
      pandemic: T(PANDEMIC, 0.05, 0.03, 0.01),
      shipping: T(SHIPPING, 0.08, 0.06, 0.03),
      tourism: T(TOURISM, 0.03, 0.04, 0.02),
      youth: T(YOUTH, 0.06, 0.03, 0.01),
      propaganda: T(PROPAGANDA, 0.02, 0.04, 0.03),
      diaspora: T(DIASPORA, 0.01, 0, 0),
    },
    reg: {
      payroll: T(PAYROLL, 15, 12, 5),
      co2: CO2[id] ?? (eu ? 70 : rich ? 20 : mid ? 5 : 0),
      sickpay: T(SICKPAY, 60, 40, 0),
      karens: T(KARENS, 1, 3, 7),
      pensguar: T(PENSGUAR, 25, 10, 2),
      profitshare: T(PROFITSHARE, 0, 0, 0),
      rotrut: T(ROTRUT, 0, 0, 0),
      voucher: T(VOUCHER, 10, 5, 0),
      congest: T(CONGEST, 0, 0, 0),
      luxury: T(LUXURY, 0, 0, 0),
      digitax: T(DIGITAX, 0, 0, 0),
      flight: T(FLIGHT, 0, 0, 0),
      mortgage: T(MORTGAGE, 0, 0, 0),
    },
  };
}
