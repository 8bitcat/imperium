// IMPERIUM — SOCIALA MEDIER: plattformarna, regeringens verktyg, namnen och statistikens mått.
// Carl: «Lägg också till sociala medier och gör det till en rätt stor grej.»
//
// Ren data (importerar inget). Logiken ligger i social.js, rubrikerna och inläggen i social-news.js,
// fliken i social-ui.js och händelserna i events/sociala.js.
//
// Alla plattformar är påhittade. I fri text får det gärna märkas vad de motsvarar (`like`), men
// spelets namn är egna: FLIKK, KVITTER, BILDBOKEN, STRÖMMEN, PRATBUBBLAN, TRÅDEN och RIKSAPPEN.

// ---------- plattformarna ----------
// base   = andel av internetanvändarna som använder den i ett "medelålders" land (0..1)
// young  = hur mycket en ung befolkning drar upp den (negativt = de äldres plattform)
// pol    = hur mycket den polariserar · desinfo = hur lätt rykten sprids · gov = hur långt regeringens inlägg når
// mental = skärmtidens tyngd för ungas psykiska hälsa · foreign = utländskt bolag (skatt, blockering, kritik)
// enc    = krypterad chatt (svår att moderera och övervaka) · state = statens egen app (startas av regeringen)
export const PLATFORMS = {
  flikk: { name: 'FLIKK', icon: '\u{1F3B5}', kind: 'KORTVIDEO', like: 'korta videor i ett oändligt flöde', hue: 330,
    base: 0.42, young: 0.85, pol: 1.0, desinfo: 1.2, gov: 0.7, mental: 1.6, foreign: true, hours: 1.0 },
  kvitter: { name: 'KVITTER', icon: '\u{1F426}', kind: 'MIKROBLOGG', like: 'korta inlägg, politiker och journalister', hue: 200,
    base: 0.26, young: 0.1, pol: 1.7, desinfo: 1.3, gov: 1.4, mental: 0.8, foreign: true, hours: 0.4 },
  bildboken: { name: 'BILDBOKEN', icon: '\u{1F4F8}', kind: 'BILDER & VÄNNER', like: 'bilder, grupper och släktens födelsedagar', hue: 220,
    base: 0.66, young: -0.25, pol: 1.1, desinfo: 1.35, gov: 1.0, mental: 1.1, foreign: true, hours: 0.7 },
  strommen: { name: 'STRÖMMEN', icon: '\u{25B6}\u{FE0F}', kind: 'VIDEO & PODDAR', like: 'långa videor, direktsändningar och poddar', hue: 0,
    base: 0.74, young: 0.35, pol: 0.9, desinfo: 0.95, gov: 0.9, mental: 0.8, foreign: true, hours: 0.9 },
  pratbubblan: { name: 'PRATBUBBLAN', icon: '\u{1F4AC}', kind: 'CHATTAPP', like: 'krypterade chattar och stora grupper', hue: 140,
    base: 0.78, young: 0.05, pol: 0.8, desinfo: 1.6, gov: 0.3, mental: 0.5, foreign: true, enc: true, hours: 0.5 },
  traden: { name: 'TRÅDEN', icon: '\u{1F9F5}', kind: 'FORUM', like: 'trådar, nördar och långa diskussioner', hue: 20,
    base: 0.17, young: 0.45, pol: 1.25, desinfo: 0.8, gov: 0.5, mental: 0.6, foreign: false, hours: 0.3 },
  riksappen: { name: 'RIKSAPPEN', icon: '\u{1F3DB}\u{FE0F}', kind: 'STATENS SUPERAPP', like: 'chatt, betalningar, nyheter och e-legitimation i ett', hue: 45,
    base: 0.0, young: 0.1, pol: 0.6, desinfo: 0.9, gov: 2.2, mental: 0.7, foreign: false, state: true, hours: 0.6 },
};
export const PLATFORM_IDS = Object.keys(PLATFORMS);
// statens app heter olika beroende på ideologin
export const STATE_APP_NAMES = {
  communism: 'FOLKETS NÄT', socialism: 'FOLKETS NÄT', theocracy: 'DEN RENA APPEN', technocracy: 'MEDBORGARAPPEN',
  monarchism: 'KRONANS APP', fascism: 'RIKSAPPEN', natsoc: 'RIKSAPPEN', stratocracy: 'BEFÄLSAPPEN', imperialism: 'IMPERIEAPPEN',
  nationalism: 'FOSTERLANDSAPPEN', populism: 'FOLKAPPEN',
};

// ---------- regeringens konto: tonen ----------
// sent = folkets stämning · follow = nya följare · pol = polarisering · viral = spridning · desinfo
export const TONES = [
  { id: 'none', name: 'INGET KONTO', icon: '\u{1F636}', follow: 0, sent: 0, pol: 0, viral: 0, desinfo: 0,
    desc: 'Regeringen syns inte på nätet. Ingen blir arg — men ingen hör vad du vill heller.' },
  { id: 'saklig', name: 'SAKLIGT', icon: '\u{1F4CB}', follow: 1, sent: 1.2, pol: -0.6, viral: 0.5, desinfo: -0.5,
    desc: 'Fakta, grafer och svar på frågor. Lugnt, pålitligt och lite tråkigt.' },
  { id: 'folklig', name: 'FOLKLIGT', icon: '\u{1F604}', follow: 1.5, sent: 1.6, pol: 0, viral: 1, desinfo: 0,
    desc: 'Ledaren lagar mat, hälsar på i {stad} och svarar i kommentarerna. Folk gillar det.' },
  { id: 'memes', name: 'MEMES', icon: '\u{1F438}', follow: 2.4, sent: 0.8, pol: 0.4, viral: 2.4, desinfo: 0.2,
    desc: 'Skämtbilder och trender. Unga följer i massor — men ibland blir det riktigt pinsamt.' },
  { id: 'angrip', name: 'ANGRIPANDE', icon: '\u{1F94A}', follow: 2, sent: -0.6, pol: 2.4, viral: 1.8, desinfo: 0.6,
    desc: 'Du ger igen, med namn. Anhängarna älskar det, landet delas i två läger.' },
  { id: 'propaganda', name: 'PROPAGANDA', icon: '\u{1F4E2}', follow: 1.8, sent: 0.4, pol: 0.8, viral: 0.8, desinfo: 2, maxDemo: 5,
    desc: 'Varje inlägg hyllar ledaren och ideologin. Följarna är många — hur många som är på riktigt vet ingen.' },
];

// ---------- kampanjerna (30 dagar) ----------
export const CAMPAIGNS = {
  kallkritik: { name: 'TÄNK EFTER FÖRE DU DELAR', icon: '\u{1F50E}', desinfo: -9, sent: 1, pol: -2, follow: 1,
    desc: 'Källkritik i skolor, reklam i flödena och korta filmer om falska nyheter.' },
  halsa: { name: 'LÄGG IFRÅN DIG MOBILEN', icon: '\u{1F4F5}', screen: -0.35, sent: 2, follow: 1,
    desc: 'En kampanj om sömn, skärmtid och att träffas på riktigt. Föräldrar jublar.' },
  ideologi: { name: 'VÅR VÄG', icon: '\u{1F6A9}', follow: 5, pol: 4, sent: 1, ideo: 3,
    desc: 'Filmer och affischer om regeringens ideologi. Anhängarna delar, motståndarna rasar.' },
  valet: { name: 'RÖSTA!', icon: '\u{1F5F3}\u{FE0F}', follow: 3, sent: 1, turnout: 3, minDemo: 3,
    desc: 'Unga uppmanas att rösta. Valdeltagandet stiger, oavsett vem de röstar på.' },
  enighet: { name: 'VI ÄR ETT LAND', icon: '\u{1F91D}', pol: -8, sent: 2, follow: 2,
    desc: 'Grannar, idrottslag och kändisar från alla läger i samma film. Polariseringen sjunker.' },
  forsvar: { name: 'STÅ UPP FÖR {RIKE}', icon: '\u{1F6E1}\u{FE0F}', follow: 3, sent: 3, pol: 1, ready: 3,
    desc: 'Beredskap och sammanhållning. Som starkast när landet är i krig eller kris.' },
};
export const CAMPAIGN_DAYS = 30;

// ---------- verktygen ----------
// levels   = stegens namn (0 = av). maxDemo/minDemo per steg: steget går bara att välja när
//            demokratiindexet ligger under/över gränsen. pp = ⚖️ per steg. money = % av dagsinkomsten per steg och dag.
// auth     = true: ett auktoritärt verktyg (billigare och tystare för styrda ideologier, dyrare och
//            mer upprörande för fria). good = true: ett verktyg för det fria samtalet (styrda ideologier tappar ideologikraft).
export const TOOLS = {
  fakta: { name: 'FAKTAGRANSKNING', icon: '\u{2705}', group: 'fri', levels: ['INGEN', 'FRIVILLIG', 'STATLIGT STÖD', 'OBEROENDE INSTITUT'],
    pp: 5, money: 0.12, good: true,
    desc: 'Granskare märker falska inlägg och rättar dem. Desinformationen sjunker, förtroendet stiger.' },
  presstod: { name: 'STÖD TILL FRI PRESS', icon: '\u{1F4F0}', group: 'fri', levels: ['AV', 'PÅ'], minDemo: [0, 2.5],
    pp: 8, money: 0.3, good: true,
    desc: 'Lokaltidningar och grävande journalister får pengar för att finnas där folk scrollar.' },
  algoritm: { name: 'ALGORITMKRAV', icon: '\u{1F9EE}', group: 'fri', levels: ['FRIA FLÖDEN', 'INSYN I ALGORITMERNA', 'KRONOLOGISKA FLÖDEN'], minDemo: [0, 4, 5],
    pp: 10, money: 0, good: true,
    desc: 'Plattformarna måste visa hur flödet väljs, eller visa det senaste först. Ilskan sprids långsammare.' },
  moder: { name: 'MODERERINGSKRAV', icon: '\u{1F9F9}', group: 'regler', levels: ['INGA KRAV', 'ANMÄLAN OCH BORTTAGNING', 'STRÄNGA BÖTER'], minDemo: [0, 3, 4],
    pp: 8, money: 0,
    desc: 'Olagligt innehåll och hat måste tas bort snabbt. Bolagen protesterar, bedragarna får det svårare.' },
  alder: { name: 'ÅLDERSGRÄNS', icon: '\u{1F51E}', group: 'regler', levels: ['INGEN', '13 ÅR', '15 ÅR', '16 ÅR MED LEGITIMATION'],
    pp: 8, money: 0,
    desc: 'Barn under gränsen får inte ha konton. Föräldrarna andas ut, tonåringarna hittar vägar runt.' },
  skarmtid: { name: 'SKÄRMTIDSLAG', icon: '\u{23F0}', group: 'regler', levels: ['INGEN', 'REKOMMENDATIONER', 'NATTSTOPP FÖR UNGA', 'SKÄRMFRIA SKOLOR + NATTSTOPP'],
    pp: 6, money: 0.04,
    desc: 'Mindre skärm för barn och unga. Bättre sömn och betyg — och väldigt många suckar.' },
  skatt: { name: 'PLATTFORMSSKATT', icon: '\u{1F4B6}', group: 'regler', levels: ['INGEN', '3 %', '6 %', '10 %'],
    pp: 10, money: 0,
    desc: 'De utländska plattformarna betalar skatt på reklamen i landet. Pengar in — och hot om att lämna landet.' },
  censur: { name: 'CENSUR', icon: '\u{2702}\u{FE0F}', group: 'makt', levels: ['INGEN', 'NYCKELORDSFILTER', 'RADERA KRITIK', 'STÄNG KONTON'], maxDemo: [10, 6.5, 5, 4],
    pp: 15, money: 0.05, auth: true,
    desc: 'Inlägg som kritiserar regeringen försvinner. Det ser lugnare ut på nätet än det är.' },
  troll: { name: 'TROLLFABRIK', icon: '\u{1F916}', group: 'makt', levels: ['INGEN', 'PÅVERKANSKAMPANJER', 'TROLLFABRIK', 'TROLLARMÉ'], maxDemo: [10, 7, 6, 4.5],
    pp: 12, money: 0.25, auth: true,
    desc: 'Anställda och botar hyllar regeringen och angriper kritikerna. Billigt, effektivt — och pinsamt om det avslöjas.' },
  overv: { name: 'ÖVERVAKNING', icon: '\u{1F441}\u{FE0F}', group: 'makt', levels: ['INGEN', 'RIKTAD', 'MASSINSAMLING', 'TOTAL'], maxDemo: [10, 7.5, 5.5, 4],
    pp: 12, money: 0.2, auth: true,
    desc: 'Staten läser med. Brottslingar och kritiker åker fast — och alla andra börjar viska.' },
  riksapp: { name: 'STATENS SUPERAPP', icon: '\u{1F3DB}\u{FE0F}', group: 'makt', levels: ['NEJ', 'JA'], maxDemo: [10, 6.5],
    pp: 25, money: 0.15, auth: true, startDays: 40,
    desc: 'En egen app för chatt, betalningar och nyheter. Regeringen når alla — och ser allt.' },
};
export const TOOL_IDS = Object.keys(TOOLS);
export const BLOCK_PP = 20;        // ⚖️ för att blockera en plattform (och 6 för att släppa den igen)
export const UNBLOCK_PP = 6;
export const BLOCK_MAX_DEMO = 5.5;
export const SHUTDOWN_PP = 30;     // stäng av internet — 10 dagar
export const SHUTDOWN_DAYS = 10;
export const SHUTDOWN_MAX_DEMO = 4;
export const BAN_INFL_MAX_DEMO = 5;
export const POST_PP = 2;          // regeringens inlägg
export const POST_COOLDOWN = 4;    // dagar mellan regeringens egna inlägg
export const REPLY_PP = 1;
export const CAMPAIGN_PP = 8;
export const CAMPAIGN_INCOME_DAYS = 6;
export const DEAL_DAYS = 90;

// ---------- namnen ----------
export const FIRST = ['Anna', 'Erik', 'Sara', 'Ali', 'Maja', 'Johan', 'Lina', 'Omar', 'Elsa', 'Karl', 'Noor', 'Leo', 'Ida', 'Viktor',
  'Amir', 'Ebba', 'Hugo', 'Fatima', 'Oskar', 'Wilma', 'Nils', 'Alva', 'Lukas', 'Hanna', 'Mohammed', 'Stina', 'Pelle', 'Greta',
  'Sven', 'Yasmin', 'Tove', 'Arvid', 'Selma', 'Emil', 'Ronja', 'Malte', 'Lejla', 'Bertil', 'Inga', 'Theo'];
export const HANDLE_A = ['kaffe', 'mormor', 'pixel', 'skogs', 'lilla', 'stora', 'katt', 'tåg', 'bulle', 'snö', 'regn', 'tur', 'cykel',
  'fika', 'räv', 'måne', 'sol', 'grus', 'hav', 'fjäll', 'disco', 'bok', 'mjölk', 'potatis', 'gamer', 'pappa', 'mamma', 'moster', 'tant', 'farbror'];
export const HANDLE_B = ['älskaren', 'kungen', 'drottningen', 'nörden', 'mannen', 'kvinnan', 'fan', 'tänkaren', 'experten', 'räven',
  'bloggen', 'livet', 'snacket', 'koll', 'tankar', 'ninjan', 'prinsen', 'tjejen', 'killen', 'gänget'];
export const BOT_NAMES = ['Patriot', 'Sanningen', 'Folkets_röst', 'Stolt_medborgare', 'Ärlig_Åsikt', 'Riktig_Nyhet', 'Vanlig_Väljare', 'Landets_hjärta'];
// influencerna: [namn, nisch, plattform, lutning mot regeringen −1..1 vid start (0 = opolitisk)]
export const INFLUENCERS = [
  ['GAMER-GUSTAV', 'SPEL', 'strommen'], ['MATMAJA', 'MAT', 'bildboken'], ['TRÄNINGS-TIM', 'TRÄNING', 'flikk'],
  ['FAKTA-FIA', 'VETENSKAP', 'strommen'], ['MEMEKUNGEN', 'HUMOR', 'flikk'], ['MODE-MIRA', 'MODE', 'bildboken'],
  ['POLITIK-PELLE', 'POLITIK', 'kvitter'], ['KRYPTO-KRILLE', 'PENGAR', 'kvitter'], ['MORMOR MAJ', 'BAKNING', 'bildboken'],
  ['DANS-DANI', 'DANS', 'flikk'], ['PODD-PETRA', 'SAMHÄLLE', 'strommen'], ['RESE-RASMUS', 'RESOR', 'bildboken'],
  ['HUND-HEDDA', 'DJUR', 'flikk'], ['TEKNIK-TOVE', 'TEKNIK', 'strommen'], ['BONDE-BENGT', 'LANDSBYGD', 'bildboken'],
  ['SKÄMT-SAMIR', 'HUMOR', 'flikk'], ['DEBATT-DORIS', 'POLITIK', 'kvitter'], ['FIXA-FREDRIK', 'HEMMAFIX', 'strommen'],
  ['PLUGG-PIA', 'SKOLA', 'flikk'], ['VILD-VILMA', 'FRILUFTSLIV', 'bildboken'],
];
// Carl 12-09: han eller hon, aldrig hen — influencerna som är kvinnor (övriga är män)
export const INFL_HON = new Set(['MATMAJA', 'FAKTA-FIA', 'MODE-MIRA', 'MORMOR MAJ', 'PODD-PETRA', 'HUND-HEDDA', 'TEKNIK-TOVE', 'DEBATT-DORIS', 'PLUGG-PIA', 'VILD-VILMA']);
export const NICHE_ICON = { SPEL: '\u{1F3AE}', MAT: '\u{1F35D}', TRÄNING: '\u{1F4AA}', VETENSKAP: '\u{1F52C}', HUMOR: '\u{1F602}',
  MODE: '\u{1F457}', POLITIK: '\u{1F3DB}\u{FE0F}', PENGAR: '\u{1FA99}', BAKNING: '\u{1F370}', DANS: '\u{1F483}', SAMHÄLLE: '\u{1F399}\u{FE0F}',
  RESOR: '\u{2708}\u{FE0F}', DJUR: '\u{1F436}', TEKNIK: '\u{1F4BB}', LANDSBYGD: '\u{1F69C}', HEMMAFIX: '\u{1F528}', SKOLA: '\u{1F4DA}', FRILUFTSLIV: '\u{1F3D5}\u{FE0F}' };
export const OPP_TITLES = ['OPPOSITIONSLEDAREN', 'OPPOSITIONENS PARTILEDARE', 'LEDAREN FÖR OPPOSITIONEN'];
export const OPP_FIRST = ['Margareta', 'Göran', 'Ulrika', 'Stefan', 'Ingrid', 'Magnus', 'Birgitta', 'Anders', 'Cecilia', 'Lars'];
export const OPP_LAST = ['Lindqvist', 'Berg', 'Holm', 'Ek', 'Sjöberg', 'Nyström', 'Falk', 'Åkesson', 'Strand', 'Wallin'];

// ---------- statistiken: gruppen SOCIALA MEDIER ----------
// Ditt rike räknas ur fliken SOCIALA (main.js skriver över med out._soc), övriga länder skattas (~) här.
export const SOC_GROUP = { id: 'soc', name: 'SOCIALA MEDIER', icon: '\u{1F4F1}' };
export const SOC_INDICATORS = [
  { id: 'socusers', name: 'Användare av sociala medier', group: 'soc', fmt: 'pct', better: null, agg: 'derived', desc: 'Andel av folket som använder sociala medier varje vecka (~)' },
  { id: 'screentime', name: 'Skärmtid i sociala medier', group: 'soc', fmt: 'num1', better: 'low', agg: 'derived', desc: 'Timmar per dag i sociala medier, i genomsnitt bland användarna (~)' },
  { id: 'polarization', name: 'Polarisering på nätet', group: 'soc', fmt: 'score100', better: 'low', agg: 'derived', desc: 'Hur delat samtalet på nätet är i två läger som inte lyssnar på varandra, 0–100 (~)' },
  { id: 'disinfo', name: 'Desinformation', group: 'soc', fmt: 'score100', better: 'low', agg: 'derived', desc: 'Hur mycket falska nyheter och rykten som sprids, 0–100 (~)' },
  { id: 'onlinemood', name: 'Stämningen på nätet', group: 'soc', fmt: 'index', better: 'high', agg: 'derived', desc: 'Vad folket tycker om regeringen när de skriver på nätet, −100…100 (~)' },
  { id: 'govfollowers', name: 'Regeringens följare', group: 'soc', fmt: 'count', better: 'high', agg: 'derived', desc: 'Människor som följer regeringens konton (~)' },
  { id: 'vpnuse', name: 'VPN-användning', group: 'soc', fmt: 'pct', better: null, agg: 'derived', desc: 'Andel av användarna som tar sig runt blockeringar och övervakning (~)' },
  { id: 'netfree', name: 'Internetfrihet', group: 'soc', fmt: 'score100', better: 'high', agg: 'derived', desc: 'Hur fritt man kan läsa och skriva på nätet, 0–100 (~, som Freedom on the Net)' },
];
export const SOC_DERIVED = SOC_INDICATORS.map((d) => d.id);
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// Skattningen för länder som inte är ditt rike — ur internet, yttrandefrihet, pressfrihet, Gini och ålder.
export function socDerived(out) {
  if (!out || out._soc) return out;
  const net = Number.isFinite(out.internet) ? out.internet : 60;
  const voice = Number.isFinite(out.voice) ? out.voice : 0;
  const pf = Number.isFinite(out.pressfree) ? out.pressfree : 50;
  const age = Number.isFinite(out.medianage) ? out.medianage : 32;
  const free = cl(55 + voice * 18, 3, 96);
  out.socusers = cl(net * (0.82 + cl((40 - age) / 20, -0.4, 1) * 0.08), 1, 97);
  out.screentime = cl(1.6 + cl((40 - age) / 20, -0.6, 1) * 0.9 + net / 100 * 0.7, 0.6, 4.5);
  out.polarization = cl(28 + ((out.gini || 34) - 30) * 0.7 + (free > 35 && free < 75 ? 10 : 0) - (free < 25 ? 8 : 0), 8, 85);
  out.disinfo = cl(18 + (100 - pf) * 0.38, 5, 88);
  out.onlinemood = Math.round(cl((out.trustgov || 35) * 1.2 - 50, -80, 80));
  out.govfollowers = Math.round((out.pop || 1e6) * out.socusers / 100 * (free < 35 ? 0.3 : 0.08));
  out.vpnuse = cl(free < 30 ? 30 - free * 0.5 : 4, 1, 45);
  out.netfree = Math.round(cl(free * 0.95 + 3, 2, 96));
  return out;
}
