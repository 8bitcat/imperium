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
    key: 'mars', name: 'MARS', icon: '\u{1F534}', file: 'data/mars.json',
    tex: 'assets/space/mars.jpg', height: 'assets/space/mars-h.png',
    unlock: 'mars', needText: 'FORSKA FRAM MARSEXPEDITIONEN (RYMDEN, NIVÅ VII)',
    travel: 40,
    launchDays: 45, launchMin: 5000,
    unitMul: 5,
    alien: 'karmin', alienArrives: null,     // Mars är redan deras
    biome: 'MARS',
    globe: { relief: 0.03, rim: [0.85, 0.45, 0.22], atmo: [[0.30, 0.10, 0.04], [0.85, 0.48, 0.26]], atmoScale: 1.06, start: [-70, -8] },
    blurb: 'Den riktiga Marskartan: 345 territorier från Olympus Mons till Hellas. Varje territorium är redan ockuperat. Du måste landa och slå dig fram.',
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
    why: 'Värmen under Tharsis och Elysium ger kraft åt hela kolonier.' },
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
};

// Huvudstäderna ligger på riktiga platser: modersskeppet växer där Xhol landar (i Apollo- eller Hertzsprung-
// bassängen på baksidan), Det sovande rådet sitter i Valles Marineris. Fästen = extra stora garnisoner.
export const CAPITAL_HINT = {
  xhol: ['Hertzsprung', 'Apollo', 'Korolev', 'Mare Moscoviense', 'Mendeleev'],
  karmin: ['Valles Marineris', 'Melas Chasma', 'Coprates Chasma', 'Candor Chasma', 'Ius Chasma'],
};
export const STRONGHOLDS = {
  karmin: ['Olympus Mons', 'Ascraeus Mons', 'Pavonis Mons', 'Arsia Mons', 'Elysium Mons', 'Hellas Planitia', 'Noctis Labyrinthus', 'Tharsis Montes', 'Alba Mons', 'Utopia Planitia'],
  xhol: [],
};

// Stridens biom och karta efter territoriets slag (battlemaps.js MALLAR.MANE / MALLAR.MARS)
export const BATTLE_MAPS = {
  moon: { HE3: ['mare_slatten', 'kraterfaltet', 'rimadalen'], METALL: ['kraterfaltet', 'hoglandet', 'rimadalen'],
    KREEP: ['kraterfaltet', 'mare_slatten'], IS: ['polkratern', 'hoglandet'] },
  mars: { JARN: ['hoglandet_mars', 'kraterfaltet_mars'], MINERAL: ['kanjonen', 'dynfaltet', 'kraterfaltet_mars'],
    IS: ['polarkappan', 'dynfaltet'], GEOTERMI: ['vulkanen', 'kanjonen'] },
};
