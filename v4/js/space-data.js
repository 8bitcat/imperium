// IMPERIUM V5.33 RYMDEN — data: kropparna, råvarorna, rymdkåren och de två främmande arterna.
// Carl 2026-12-10: «forska fram och åka till månen och sedan mars för att få arbeta med fler territorier, på månen
// ska vi använda den riktiga månkartan … efter ett tag komma en faktion, som är främmande art (alien) de ska vara
// bättre än oss … sen ska vi göra samma med mars fast där ska man landa och så ska den redan vara övertagen av en
// annan alien species» och «minst två nya detaljerade faktioner … nya kartor för strider på månen … exakta
// territorier från nasas karta … det måste finnas många territorier».
//
// Territorierna ligger i data/moon.json och data/mars.json (byggda av tools/build-space.mjs ur IAU:s riktiga
// platsnamn, NASA:s kartbilder och höjddata). Allt här är ren data; logiken ligger i space.js.

// ---------------------------------------------------------------- kropparna
export const BODIES = {
  moon: {
    key: 'moon', name: 'MÅNEN', icon: '\u{1F315}', file: 'data/moon.json',
    tex: 'assets/space/moon.jpg', height: 'assets/space/moon-h.png',
    unlock: 'moon', needText: 'FORSKA FRAM MÅNLANDNINGEN (RYMDEN, NIVÅ V)',
    travel: 3,                  // dagar från uppskjutning till landning
    launchDays: 20, launchMin: 1500,   // uppskjutningen kostar så många dagars inkomst, minst så mycket
    unitMul: 3,                 // varje förband kostar så här mycket mer än på jorden (raketen)
    alien: 'xhol', alienArrives: [45, 75],   // dagar efter första landningen
    biome: 'MANE',
    globe: { relief: 0.022, rim: [0.55, 0.62, 0.72], atmo: null, start: [-10, 8] },
    blurb: 'Den riktiga månkartan: 311 territorier, var och ett uppkallat efter en plats som IAU har gett namn åt. Landa var du vill. Ingen äger något här, än så länge.',
  },
  mars: {
    key: 'mars', name: 'MARS\u200B', icon: '\u{1F534}', file: 'data/mars.json',
    tex: 'assets/space/mars.jpg', height: 'assets/space/mars-h.png',
    unlock: 'mars', needText: 'FORSKA FRAM MARSEXPEDITIONEN (RYMDEN, NIVÅ VII)',
    travel: 40,
    launchDays: 45, launchMin: 5000,
    unitMul: 5,
    alien: 'karmin', alienArrives: null,     // Mars är redan deras
    biome: 'MARS',
    globe: { relief: 0.03, rim: [0.85, 0.45, 0.22], atmo: [[0.30, 0.10, 0.04], [0.85, 0.48, 0.26]], atmoScale: 1.06, start: [-70, -8] },
    blurb: 'Den riktiga Marskartan: 345 territorier från Olympus Mons till Hellas. Varje territorium är redan ockuperat. Du måste landa och slå dig fram.',
    occupied: true,             // varje territorium som inte är ditt tillhör arten från början
  },
  // 1.6 VENUS (Kontrolltornet «Expandera allt» 12-14): den tredje världen och den svåraste. 322 territorier ur IAU:s
  // namn och NASA Magellans radarkarta. Vesperhovet äger allt, är starkare än Karminväldet och anfaller oftare.
  venus: {
    key: 'venus', name: 'VENUS\u200B', icon: '\u{1F7E1}', file: 'data/venus.json',
    tex: 'assets/space/venus.jpg', height: 'assets/space/venus-h.png',
    unlock: 'venus', needText: 'FORSKA FRAM INTERPLANETÄR NATION (RYMDEN, NIVÅ IX)',
    travel: 25,                 // Venus är närmare än Mars
    launchDays: 60, launchMin: 8000,
    unitMul: 6,                 // trycket och hettan: varje förband kostar sex gånger jordens pris
    alien: 'vesper', alienArrives: null,
    biome: 'VENUS',
    globe: { relief: 0.026, rim: [1.0, 0.78, 0.36], atmo: [[0.42, 0.30, 0.08], [1.0, 0.86, 0.50]], atmoScale: 1.09, start: [10, 30] },
    blurb: 'Den riktiga Venuskartan: 322 territorier från Maxwell Montes till Aphrodite Terra, uppkallade efter IAU:s namn och ritade ur NASA Magellans radar. 460 grader, nittio gånger jordens tryck och moln av svavelsyra. Vesperhovet äger allt.',
    occupied: true,
  },
};

// ---------------------------------------------------------------- råvarorna
// Varje territorium har en råvara ur verkligheten (build-space.mjs → `k`). Avkastning per dag och territorium,
// i spelets enheter (💰 = 100 miljoner $, 🔬 = forskningspoäng). Skalas med territoriets storlek och rymdforskningen.
export const RESOURCES = {
  HE3: { icon: '\u{269B}\u{FE0F}', name: 'HELIUM-3', money: 1.6, rp: 0.3,
    why: 'Havens titanrika regolit har samlat solvindens helium-3 i fyra miljarder år. Det är bränsle för fusionsreaktorer.' },
  KREEP: { icon: '\u{1F48E}', name: 'SÄLLSYNTA JORDARTSMETALLER', money: 1.3, rp: 0.6,
    why: 'Procellarumområdet är rikt på KREEP: kalium, sällsynta jordartsmetaller och fosfor.' },
  METALL: { icon: '\u{2699}\u{FE0F}', name: 'METALLER', money: 0.9, rp: 0.15,
    why: 'Högländernas anortosit ger aluminium, kisel och järn till baserna.' },
  IS: { icon: '\u{1F9CA}', name: 'VATTENIS', money: 0.5, rp: 0.9,
    why: 'Is i kratrar som aldrig får sol. Ur den får man dricksvatten, syre och raketbränsle.' },
  JARN: { icon: '\u{1F9F2}', name: 'JÄRNOXID', money: 1.1, rp: 0.2,
    why: 'Mars är röd av järnoxid. Högländerna har mest av den.' },
  MINERAL: { icon: '\u{1FAA8}', name: 'MINERALER', money: 0.8, rp: 0.4,
    why: 'Lera, sulfater och salter ur de lager som vatten avsatte för länge sedan.' },
  GEOTERMI: { icon: '\u{1F30B}', name: 'GEOTERMI', money: 0.7, rp: 0.7,
    why: 'Värmen under Tharsis och Elysium ger kraft åt hela kolonier. På Venus stiger heta plymer under koronorna.' },
  // 1.6 Venus: rikare än Mars, men varje förband där kostar mer
  SVAVEL: { icon: '\u{1F7E8}', name: 'SVAVEL', money: 1.4, rp: 0.5,
    why: 'Venus vulkaner sprutar svavel och molnen består av svavelsyra – råvaran till gödsel, batterier och sprängämnen.' },
  KOL: { icon: '\u{26AB}', name: 'KOL UR LUFTEN', money: 1.2, rp: 0.6,
    why: 'Atmosfären är 96 procent koldioxid. Ur den gör man kolfiber och grafen, och syret blir över.' },
  TUNGMETALL: { icon: '\u{1F947}', name: 'TUNGMETALLER', money: 2.0, rp: 0.4,
    why: 'Högt upp på bergen ligger en glänsande «metallsnö» av blysulfid och vismut som har kokat ut ur stenen.' },
};

// ---------------------------------------------------------------- rymdkåren
// Förband som skickas med raketen. Priset är jordens (UNIT_BUILD i main.js) gånger kroppens unitMul.
export const PACKS = [
  { id: 'spaning', name: 'SPANINGSSTYRKA', units: { INF: 3, MEK: 1 }, desc: 'Lätt och billig. Räcker till att ta tomma territorier.' },
  { id: 'kar', name: 'RYMDKÅR', units: { INF: 5, MEK: 2, TANK: 2, HELI: 1 }, desc: 'En hel kår med pansar och helikopter.' },
  { id: 'armada', name: 'ARMADA', units: { INF: 8, MEK: 4, TANK: 4, HELI: 2, JAKT: 2 }, desc: 'Allt du har råd med. Den enda styrkan som klarar ett modersskepp.' },
];
export const UNIT_PRICE = { INF: { money: 50, man: 3 }, MEK: { money: 80, man: 3 }, TANK: { money: 120, man: 5 }, HELI: { money: 150, man: 3 }, JAKT: { money: 220, man: 4 } };

// en ny utpost i ett tomt territorium
export const OUTPOST = { days: 6, costDays: 1.2, costMin: 120 };   // kostar 1,2 dagars inkomst (minst 120 💰)
// förstärk en utpost med ett förband till (garnisonen)
export const FORTIFY = { costMul: 1, max: 12 };

// ---------------------------------------------------------------- de främmande arterna
// Samma form som faktionerna i factions.js (combat, unitNames …) och mer: vem de är, hur de för krig,
// förbandens egenskaper (`up`, samma som forskningens unitUpgrades) och en text för varje förband.
// De är starkare än oss förband för förband. Människorna vinner på antal, forskning och terräng.
export const ALIENS = {
  xhol: {
    key: 'xhol', name: 'XHOLSVÄRMEN', short: 'XHOL', icon: '\u{1F48E}', color: '#7af0ff', ink: '#0b3a44',
    body: 'moon',
    home: 'En kall kristallvärld bortom Kuiperbältet',
    desc: 'En kiselbaserad svärm som delar ett enda medvetande. Varje kristall är en soldat, ett verktyg och en tanke. Den kom för månens helium-3 och ser oss som en störning i ett ekosystem den tänker ta över.',
    lore: [
      'Xhol har ingen kropp, bara ett mönster. Mönstret flyttar mellan kristallerna, och därför dör svärmen aldrig helt så länge en enda kristall lever.',
      'Svärmen talar i radio. Det låter som körsång i kortvågsbandet, och därför märker jordens radioteleskop dem först.',
      'Deras modersskepp landar på månens baksida och växer ner i berggrunden som ett frö. Där bildas nya kristaller av regoliten.',
      'De anfaller i vågor. De är långsamma att besluta men obevekliga, och de glömmer aldrig ett territorium de har förlorat.',
    ],
    tactics: 'Hård i försvar och dödlig på avstånd. Kristallerna läker själva mellan striderna. Svag mot pansar på nära håll.',
    capitalName: 'MODERSSKEPPET',
    combat: { INF: 2, MEK: 2, TANK: 3, HELI: 2, JAKT: 3 },
    up: { INF: { hp: 20, heal: 1 }, MEK: { hp: 15, mv: 1 }, TANK: { hp: 30, rng: 1 }, HELI: { hp: 15, heal: 1 }, JAKT: { hp: 20 } },
    unitNames: { INF: 'SKÄRVDRÖNARE', MEK: 'GLASLÖPARE', TANK: 'MONOLITEN', HELI: 'PRISMASVÄRMEN', JAKT: 'SPEGELSKEPPET' },
    unitDesc: {
      INF: 'Manshöga kristallkrigare som rör sig i flock. Skjuter koherent ljus ur handflatan.',
      MEK: 'Sexbent springare av rökglas. Snabbare än allt vi har på regoliten.',
      TANK: 'Ett svävande block av svart kristall. Strålen räcker längre än våra kanoner.',
      HELI: 'Ett moln av tusentals flygande skärvor som skär genom pansar.',
      JAKT: 'Spegelskepp som syns först när de skjuter.',
    },
    mix: { INF: 4, MEK: 2, TANK: 2, HELI: 1, JAKT: 1 },
    // beteende: hur ofta de växer, anfaller och hur fort de blir starkare
    spreadEvery: 3, raidEvery: 6, growth: 0.012, startTerr: 7, capitalGarrison: 22,
    arrival: {
      warn: 'RADIOTELESKOPEN HÖR KÖRSÅNG BORTOM PLUTO. NÅGOT ÄR PÅ VÄG MOT MÅNEN.',
      land: 'XHOLSVÄRMEN HAR LANDAT PÅ MÅNENS BAKSIDA. KRISTALLER VÄXER UR REGOLITEN VID {land}.',
    },
    defeated: 'MODERSSKEPPET HAR FALLIT. SVÄRMEN TYSTNAR OCH KRISTALLERNA SLOCKNAR EN EFTER EN.',
  },
  karmin: {
    key: 'karmin', name: 'KARMINVÄLDET', short: 'KARMIN', icon: '\u{1F98E}', color: '#ff6a3d', ink: '#4a140a',
    body: 'mars',
    home: 'Mars, sedan hundra miljoner år',
    desc: 'En urgammal art av långa, kallblodiga varelser i rustningar av bränd lera. De kom till Mars när planeten ännu hade hav. Nu lever de i lavatunnlarna under Tharsis, och Mars är deras. Ingen människa har landat där utan att de visste om det.',
    lore: [
      'Karminväldet styrs av Det sovande rådet: nio äldste som vaknar en gång vart hundrade år. Nu är de vakna.',
      'Deras städer ligger under ytan i Valles Marineris. Det vi tog för raviner är deras gator.',
      'De odlar sina fordon. Dammkrypare och basaltkolosser är levande, och de läker om de får vila.',
      'De kallar jorden för Den blå frestelsen. De har sett oss i årtusenden och väntat på att vi skulle komma.',
    ],
    tactics: 'Seg i försvar, tålig och snabb att läka. Starkast i kanjonerna och på vulkanerna. Svagare i luften.',
    capitalName: 'DET SOVANDE RÅDETS SAL',
    combat: { INF: 3, MEK: 2, TANK: 3, HELI: 1, JAKT: 2 },
    up: { INF: { hp: 30, heal: 1 }, MEK: { hp: 25, mv: 1, heal: 1 }, TANK: { hp: 40, heal: 2 }, HELI: { hp: 10 }, JAKT: { hp: 15 } },
    unitNames: { INF: 'RÖDVAKTEN', MEK: 'DAMMKRYPAREN', TANK: 'BASALTKOLOSSEN', HELI: 'STORMSEGLAREN', JAKT: 'SANDSKÄRAN' },
    unitDesc: {
      INF: 'Tre meter långa krigare i keramikrustning. Spjuten skjuter magnetiska projektiler.',
      MEK: 'Åttabent bioformad krypare som simmar genom stoftet.',
      TANK: 'En levande koloss av basalt. Den skjuter smält sten och läker när den vilar.',
      HELI: 'Seglare som rider på dammstormarna. Svaga, men de finns överallt.',
      JAKT: 'Smala skepp som skär genom den tunna luften och skjuter från höjden.',
    },
    mix: { INF: 5, MEK: 2, TANK: 2, HELI: 1, JAKT: 1 },
    spreadEvery: 0, raidEvery: 7, growth: 0.008, startTerr: 0, capitalGarrison: 30,
    arrival: {
      warn: '',
      land: 'KARMINVÄLDET VET ATT DU ÄR HÄR. TUNNLARNA UNDER {land} VAKNAR.',
    },
    defeated: 'DET SOVANDE RÅDET HAR FALLIT. KARMINVÄLDET DRAR SIG NER I TUNNLARNA OCH SLUTAR ANFALLA.',
  },
  // 1.6: den tredje arten och den svåraste (stigande svårighet: Xhol < Karmin < Vesper)
  vesper: {
    key: 'vesper', name: 'VESPERHOVET', short: 'VESPER', icon: '\u{1FABC}', color: '#ffd23a', ink: '#4a3a05',
    body: 'venus',
    home: 'Venus molnhav, femtio kilometer över ytan',
    desc: 'Svävande varelser av gyllene kitin och genomskinliga membran som har levt i Venus svavelsyramoln längre än det har funnits liv på jorden. När de stiger ner till den glödheta ytan bär de tryckskal. Hovet styrs av Molntronen på Maxwell Montes, den svalaste platsen på planeten.',
    lore: [
      'Vesperhovet andas svavelsyra och dricker solljus. Molnen som skymmer Venus är deras städer.',
      'De pratar med ljus: membranen blinkar i mönster som våra teleskop länge trodde var blixtar.',
      'Molntronen på Maxwell Montes har aldrig fallit. Hovet har sett tre andra arter försöka.',
      'De kallar människorna för De kalla. Ingen av oss överlever en timme på ytan utan skydd, och det vet de.',
    ],
    tactics: 'Starkast av alla arter. Lång räckvidd, tåliga tryckskal och flygare som läker i molnen. Svagast på nära håll mot pansar.',
    capitalName: 'MOLNTRONEN',
    combat: { INF: 3, MEK: 3, TANK: 4, HELI: 3, JAKT: 3 },
    up: { INF: { hp: 30, rng: 1 }, MEK: { hp: 30, heal: 1 }, TANK: { hp: 45, rng: 1 }, HELI: { hp: 25, heal: 2 }, JAKT: { hp: 25, mv: 1 } },
    unitNames: { INF: 'SYRAVAKTEN', MEK: 'SVAVELKRÄFTAN', TANK: 'TRYCKKOLOSSEN', HELI: 'MOLNMANETEN', JAKT: 'SOLSEGLAREN' },
    unitDesc: {
      INF: 'Varelser i gyllene kitin med ett genomskinligt huvud. Syralansen fräter igenom stål.',
      MEK: 'Sexbent kräfta med guldskal. Huvudet med syrakanonen vrider sig mot målet.',
      TANK: 'En svävande pansarkupol byggd för nittio atmosfärers tryck. Spyr smält svavel.',
      HELI: 'En jättelik manet med lysande tentakler. Den läker i molnen.',
      JAKT: 'Tunna segel av guld runt en glödande kärna. Snabbast av allt som flyger på Venus.',
    },
    mix: { INF: 4, MEK: 2, TANK: 2, HELI: 2, JAKT: 1 },
    spreadEvery: 0, raidEvery: 5, growth: 0.011, startTerr: 0, capitalGarrison: 40,
    arrival: {
      warn: '',
      land: 'MOLNEN ÖVER {land} BÖRJAR BLINKA. VESPERHOVET HAR SETT DIG.',
    },
    defeated: 'MOLNTRONEN HAR FALLIT. VESPERHOVET STIGER UPP I MOLNEN OCH SLUTAR ANFALLA.',
  },
};

// Huvudstäderna ligger på riktiga platser: modersskeppet växer där Xhol landar (i Apollo- eller Hertzsprung-
// bassängen på baksidan), Det sovande rådet sitter i Valles Marineris. Fästen = extra stora garnisoner.
export const CAPITAL_HINT = {
  xhol: ['Hertzsprung', 'Apollo', 'Korolev', 'Mare Moscoviense', 'Mendeleev'],
  karmin: ['Valles Marineris', 'Melas Chasma', 'Coprates Chasma', 'Candor Chasma', 'Ius Chasma'],
  vesper: ['Maxwell Montes', 'Lakshmi Planum', 'Ishtar Terra'],
};
export const STRONGHOLDS = {
  karmin: ['Olympus Mons', 'Ascraeus Mons', 'Pavonis Mons', 'Arsia Mons', 'Elysium Mons', 'Hellas Planitia', 'Noctis Labyrinthus', 'Tharsis Montes', 'Alba Mons', 'Utopia Planitia'],
  xhol: [],
  vesper: ['Beta Regio', 'Atla Regio', 'Ovda Regio', 'Thetis Regio', 'Alpha Regio', 'Lakshmi Planum', 'Artemis Chasma', 'Sapas Mons', 'Gula Mons', 'Ishtar Terra', 'Aphrodite Terra', 'Lada Terra'],
};

// Stridens biom och karta efter territoriets slag (battlemaps.js MALLAR.MANE / MALLAR.MARS)
export const BATTLE_MAPS = {
  moon: { HE3: ['mare_slatten', 'kraterfaltet', 'rimadalen'], METALL: ['kraterfaltet', 'hoglandet', 'rimadalen'],
    KREEP: ['kraterfaltet', 'mare_slatten'], IS: ['polkratern', 'hoglandet'] },
  mars: { JARN: ['hoglandet_mars', 'kraterfaltet_mars'], MINERAL: ['kanjonen', 'dynfaltet', 'kraterfaltet_mars'],
    IS: ['polarkappan', 'dynfaltet'], GEOTERMI: ['vulkanen', 'kanjonen'] },
  venus: { SVAVEL: ['svavelfaltet', 'vulkanen_venus'], KOL: ['lavaslatten', 'tesseran'], GEOTERMI: ['koronan', 'vulkanen_venus'],
    TUNGMETALL: ['tesseran', 'metallberget'], METALL: ['tesseran', 'lavaslatten', 'koronan'] },
};

// 1.6 RELIKERNA (E3): tolv fynd på riktiga platser, fyra per värld. Du får reliken när du tar territoriet som ligger
// närmast platsen (ll = [lon, lat]). Varje relik ger +3 % avkastning i rymden, och hela samlingen ger RELIKERNAS VÄKTARE:
// +25 % avkastning i rymden, 3 forskningspoäng om dagen och den gyllene glansen till riket (kosmetika, se main.js).
export const RELICS = [
  { id: 'apollo', body: 'moon', ll: [23.47, 0.67], icon: '\u{1F6A9}', name: 'APOLLO 11:S FLAGGA', text: 'Den första flaggan på månen, blekt av femtio år i solen.' },
  { id: 'tycho', body: 'moon', ll: [-11.36, -43.31], icon: '\u{1F4A0}', name: 'TYCHOS KRISTALL', text: 'En skärva av Xhols första kristall, frusen i kraterns centralberg.' },
  { id: 'kopernikus', body: 'moon', ll: [-20.08, 9.62], icon: '\u{1F52D}', name: 'KOPERNIKUS KIKARE', text: 'Ett instrument ingen kan förklara. Det pekar alltid mot Venus.' },
  { id: 'isen', body: 'moon', ll: [0, -89.5], icon: '\u{1F9CA}', name: 'DEN EVIGA ISEN', text: 'Is som aldrig har sett solen, fyra miljarder år gammal.' },
  { id: 'olympus', body: 'mars', ll: [-133.8, 18.65], icon: '\u{1F30B}', name: 'OLYMPUS GLÖD', text: 'En bit lava som fortfarande är varm. Ingen vet varför.' },
  { id: 'curiosity', body: 'mars', ll: [137.8, -5.4], icon: '\u{1F916}', name: 'CURIOSITYS HJUL', text: 'Ett hjul från roboten som körde på Mars i över tio år.' },
  { id: 'jezero', body: 'mars', ll: [77.5, 18.4], icon: '\u{1F41A}', name: 'JEZEROS SNÄCKA', text: 'Ett fossil ur deltat där en flod en gång rann ut i en sjö.' },
  { id: 'kronikan', body: 'mars', ll: [-59.2, -13.9], icon: '\u{1F4DC}', name: 'RÅDETS KRÖNIKA', text: 'Karminväldets historia, ristad i bränd lera för hundra miljoner år sedan.' },
  { id: 'kronan', body: 'venus', ll: [3.3, 65.2], icon: '\u{1F451}', name: 'MOLNTRONENS KRONA', text: 'Vesperhovets krona av gyllene kitin, från den högsta toppen på Venus.' },
  { id: 'venera', body: 'venus', ll: [-56.3, -7.5], icon: '\u{1F4F7}', name: 'VENERAS KAMERA', text: 'Kameran från den sovjetiska sonden som tog de första bilderna från ytan.' },
  { id: 'bagen', body: 'venus', ll: [135, -40], icon: '\u{1F3F9}', name: 'ARTEMIS BÅGE', text: 'En båge av svavelkristall från den största ringen på Venus.' },
  { id: 'spegeln', body: 'venus', ll: [86, -3], icon: '\u{1FA9E}', name: 'APHRODITES SPEGEL', text: 'En spegel av slipad tungmetall som visar jorden, även genom molnen.' },
];
export const RELIC_BONUS = 0.03;                 // +3 % avkastning i rymden per relik
export const RELIC_SET = { yield: 0.25, rp: 3 }; // hela samlingen
