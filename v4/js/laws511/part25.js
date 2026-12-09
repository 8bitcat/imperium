// IMPERIUM 5.31 — del 25: tre nya lagar (Carl 12-09: «lägg till 3 nya lagar»).
//  - ALGORITMLAGEN (feeds): vem som bestämmer vad flödet visar, från användaren själv till statens
//    patriotiska algoritm. Lagen styr sociala medier direkt: FEED_SOCIAL läggs på målen i social.js
//    (polarisering, desinformation, stämningen, skärmtiden, regeringens följare, VPN, viraliteten och
//    internetfriheten). Startlagen (platformsdecide) är noll, så allt räknas mot startläget.
//  - MINISTERREGLERNA (minister_rules): vem som får bli minister, från lottade medborgare till ledarens
//    familj. Lagen styr kabinettet: MINISTER_RULES läses av ministers.js (lägsta ålder, hur många unga
//    kandidater, partibroilrar, lojalitet och risken för korruption och uppköp).
//  - TIGGERILAGEN (begging): från att ingen behöver tigga till lösdriverilagar med arbetsanstalter.
// Varje lag har ett ✨ utopiskt och ett 💀 brutalt val och följer samma mönster som del 18–22.
export const EXTRAS = {};
export const FX = {};

// ---------- krokarna till spelets system ----------
// Sociala medier: tillägg till målen (relativt startlagen). pol/desinfo/sent/follow/vpn i poäng,
// screen i timmar per dag, viral per dag (×10 i jämviktsläget), netfree i internetfrihetens poäng.
// txt = raden i fliken SOCIALA.
export const FEED_SOCIAL = {
  ownfeed: { pol: -8, desinfo: -6, sent: 5, screen: -0.6, viral: -0.4, netfree: 4, txt: 'VAR OCH EN VÄLJER SITT FLÖDE \u{2014} MINDRE ILSKA OCH SKÄRMTID' },
  engagement: { pol: 6, desinfo: 6, sent: -3, screen: 0.6, viral: 0.6, netfree: 2, txt: 'FLÖDENA JAGAR UPPMÄRKSAMHET \u{2014} MER ILSKA, RYKTEN OCH SKÄRMTID' },
  openalgos: { pol: -2, desinfo: -3, sent: 1, netfree: 3, txt: 'ALGORITMERNA ÄR ÖPPNA \u{2014} LÖGNERNA SPRIDS LITE SÄMRE' },
  chronofeed: { pol: -3, desinfo: -2, screen: -0.2, viral: -0.2, txt: 'RÄTT TILL ETT VANLIGT FLÖDE \u{2014} LITE LUGNARE PÅ NÄTET' },
  kidsfeed: { pol: -1, sent: -1, screen: -0.4, txt: 'INGA BEROENDEFLÖDEN FÖR BARN \u{2014} MINDRE SKÄRMTID' },
  viralbrake: { pol: -2, desinfo: -5, sent: -2, viral: -0.6, netfree: -4, txt: 'DELNINGSBROMSEN \u{2014} RYKTEN OCH LÖGNER SPRIDS LÅNGSAMT' },
  registry: { pol: -2, desinfo: -3, sent: -4, follow: 3, vpn: 4, netfree: -10, txt: 'STATEN GRANSKAR VARJE ALGORITM \u{2014} FLER TAR SIG RUNT MED VPN' },
  trending: { desinfo: 2, sent: -5, follow: 5, vpn: 6, netfree: -14, txt: 'STATEN SKRIVER TOPPLISTORNA \u{2014} FOLK FLYTTAR TILL SLUTNA CHATTAR' },
  patrioticfeed: { pol: -6, desinfo: 6, sent: -10, follow: 12, vpn: 12, viral: -0.3, netfree: -26, txt: 'DEN PATRIOTISKA ALGORITMEN \u{2014} KRITIKERNA SYNS INTE LÄNGRE' },
};

// Kabinettet: minAge = lägsta ålder för en minister, young = gånger andelen unga kandidater (0 = inga),
// crony = andelen partibroilrar, loy = lojalitetens start ±, corrupt/bought = gånger risken per månad,
// edu = utbildningen ±, lot = lottade (yrke och utbildning helt slumpade). txt = raden i KABINETT.
export const MINISTER_RULES = {
  citizenlot: { young: 1.1, corrupt: 0.5, bought: 0.7, loy: -10, lot: true, txt: 'MINISTRARNA LOTTAS BLAND FOLKET \u{2014} VEM SOM HELST KAN BLI MINISTER, OCH DE ÄR SVÅRA ATT KÖPA' },
  youthquota: { young: 2, txt: 'UNGA I REGERINGEN \u{2014} MÅNGA FLER UNGA KANDIDATER' },
  openbooks: { corrupt: 0.55, bought: 0.6, txt: 'ÖPPNA BÖCKER OCH KARENS \u{2014} MUTOR OCH UPPKÖP ÄR SVÅRA ATT DÖLJA' },
  hearings: { corrupt: 0.8, bought: 0.8, edu: 0.6, txt: 'UTFRÅGNINGAR I PARLAMENTET \u{2014} KUNNIGARE KANDIDATER OCH FÄRRE SKANDALER' },
  mpsonly: { young: 0.6, crony: 0.25, txt: 'BARA PARLAMENTSLEDAMÖTER \u{2014} FÄRRE UNGA OCH FLER PARTIFOLK' },
  age35: { minAge: 35, txt: 'INGEN UNDER 35 ÅR FÅR BLI MINISTER' },
  partyveterans: { minAge: 40, crony: 0.6, loy: 15, corrupt: 1.3, txt: 'BARA PARTIVETERANER \u{2014} TROGNA, GAMLA OCH LÄTTA ATT FRESTA' },
  familycabinet: { young: 0.5, crony: 0.3, loy: 30, corrupt: 2.2, bought: 0.4, txt: 'LEDARENS FAMILJ STYR \u{2014} TROGEN IN I DET SISTA, MEN STATSKASSAN LÄCKER' },
};

export const NEW = {
  // Fri → styrd: från flöden som var och en väljer själv till statens patriotiska algoritm.
  feeds: {
    name: 'Feeds & algorithms', icon: '\u{1F4F2}', axis: 'auth', dir: 1, kind: 'frihet', sv: 'algoritmlagen',
    options: [
      { id: 'ownfeed', name: 'Every User Picks the Feed', utopia: true,
        mods: { approval: 8, qol: 8, stability: 6, freedom: 6, research: 4, unrest: -4 },
        sting: { income: -16, safety: -10, stability: -12, research: -8, corruption: 6 },
        desc: 'Varje plattform måste öppna sina flöden så att användarna själva väljer eller skriver den algoritm som bestämmer vad de ser, och inget flöde får längre byggas för att hålla kvar folk så länge som möjligt, en dröm som nätforskare har haft sedan de första flödena kom kring 2010. Ingen jätte i ett annat land styr längre vad folket läser, ilskan säljer inte och människor scrollar mindre och pratar mer med varandra. Teknikföretagen påpekar bara att de flesta aldrig ändrar en enda inställning, och att den som skriver det smartaste flödet kan styra miljoner utan att någon märker det.' },
      { id: 'engagement', name: 'Engagement Unleashed', mods: { income: 5, freedom: 4, research: 2, stability: -3, qol: -3, hdi: -2 },
        desc: 'Plattformarna får bygga sina flöden precis som de vill, visa riktad reklam för barn och göra allt för att folk ska stanna så länge som möjligt, och staten lägger sig inte i hur algoritmerna fungerar, ungefär som det var i de flesta länder under 2010-talet. Teknikföretagen investerar och växer, nya appar blir världsberömda på några månader och reklamen blir billig för småföretagen. Det som gör folk arga sprids snabbast, ryktena hinner runt landet innan någon har kontrollerat dem och tonåringarna somnar med telefonen i handen.' },
      { id: 'openalgos', name: 'Open-Source Algorithms', mods: { freedom: 4, research: 3, corruption: -2, income: -2, safety: -2 },
        desc: 'De stora plattformarna måste lägga ut koden till sina rekommendationssystem öppet, så att forskare, journalister och vem som helst kan granska hur flödet väljer inlägg, ungefär som när Twitter lade ut delar av sin algoritm 2023 fast nu enligt lag. Hemliga knep som gynnar vissa åsikter blir svåra att dölja, och forskarna kan visa exakt varför lögner sprids. Bedragare och trollfabriker läser också koden och lär sig lura flödet, och företagen hotar att flytta sina utvecklare till andra länder.' },
      { id: 'platformsdecide', name: 'Platforms Decide', default: true, mods: {},
        desc: 'Plattformarna bestämmer själva hur deras flöden fungerar och behöver inte förklara sina algoritmer för någon, men olagligt innehåll ska tas bort när någon anmäler det och reklamen måste följa marknadsföringslagen, som i de flesta länder. Varken bonus eller straff. Utgångsläget.' },
      { id: 'chronofeed', name: 'Right to a Plain Feed', mods: { qol: 2, stability: 2, freedom: 1, income: -2, research: -1 },
        desc: 'Varje stor plattform måste erbjuda ett flöde utan profilering, där inläggen bara visas i den ordning de skrevs av dem man själv följer, och valet ska vara lätt att hitta, som EU:s förordning om digitala tjänster kräver sedan 2023. Den som vill slippa algoritmen kan göra det, och många märker att de lägger ifrån sig telefonen tidigare. De flesta stannar ändå i det vanliga flödet eftersom det är roligare, och plattformarna gör det enkla valet så tråkigt de kan.' },
      { id: 'kidsfeed', name: 'No Addictive Feeds for Kids', mods: { hdi: 2, qol: 2, research: 2, freedom: -3, approval: -2, income: -2 },
        desc: 'Barn under arton får bara se inlägg från dem de själva följer i tidsordning, plattformarna får inte skicka aviseringar till dem mellan midnatt och sex på morgonen och föräldrarna måste godkänna allt annat, som delstaten New York bestämde 2024. Barnen sover bättre, scrollar mindre och slipper flöden som är byggda för att hålla dem vakna. Plattformarna måste kontrollera åldern på alla användare, tonåringar lånar föräldrarnas konton och många unga tycker att staten har tagit det roligaste på telefonen.' },
      { id: 'viralbrake', name: 'Virality Brake', mods: { stability: 4, safety: 2, freedom: -4, income: -2, approval: -1 },
        desc: 'Ett inlägg får bara delas vidare fem gånger i taget, delningar i många led märks tydligt och nyheter som sprids explosivt bromsas tills någon hunnit granska dem, som när meddelandeappen Whatsapp begränsade vidarebefordringarna i Indien 2018 efter att falska rykten hade lett till upplopp. Lögner och rykten hinner inte runt landet på en kväll, och lugnet återvänder till många diskussioner. Viktiga larm och goda nyheter sprids också långsammare, och den som vill nå ut snabbt köper reklam eller startar hundra konton i stället.' },
      { id: 'registry', name: 'State Algorithm Registry', mods: { statepower: 6, stability: 3, freedom: -8, research: -3, income: -3, approval: -2 },
        desc: 'Varje algoritm som rekommenderar inlägg, nyheter eller varor måste registreras hos en statlig myndighet, som granskar koden och kan kräva att flödet lyfter fram positivt innehåll och tonar ned det som skapar oro, som Kina bestämde 2022. Staten får full insyn i hur nätet fungerar och kan stoppa flöden som sprider panik eller lögner. Myndigheten bestämmer också vad som räknas som oro, och kritiska röster sjunker långsamt ned i flödena utan att någon har förbjudit dem.' },
      { id: 'trending', name: 'State-Approved Trending', mods: { statepower: 8, ideopower: 6, stability: 2, freedom: -11, approval: -4, research: -3, income: -2 },
        desc: 'Listorna över vad som trendar och vilka nyheter som läses mest skrivs inte längre av algoritmerna utan godkänns av en statlig redaktion varje timme, och en plattform som låter fel ämnen trenda stängs av i en vecka, i samma anda som när Kinas myndigheter tvingade plattformen Weibo att stänga sin topplista 2020. Regeringen bestämmer vad hela landet pratar om och obekväma frågor hinner aldrig bli stora. Folket lär sig att det som trendar är det staten vill, flyttar sina samtal till slutna chattar och tror allt mindre på det de läser.' },
      { id: 'patrioticfeed', name: 'The Patriotic Algorithm', brutal: true, shame: 8,
        mods: { ideopower: 18, statepower: 14, polpower: 10, freedom: -28, approval: -14, research: -8, income: -6, unrest: 6 },
        desc: 'Alla flöden styrs av en statlig algoritm som lägger ledarens tal och partiets nyheter överst, medan inlägg från kritiker göms så att ingen ser dem och deras konton sakta försvinner ur sökresultaten, och den som delar ett rykte om regeringen förlorar sitt konto för alltid. Regeringen får det mäktigaste propagandaverktyget i landets historia, och oppositionen blir osynlig utan att en enda tidning behöver stängas. Människor vet aldrig vad de inte får se, slutar lita på allt som syns på skärmen och omvärlden kallar landets nät för ett digitalt fängelse.' },
    ],
    locks: {
      democracy: ['trending', 'patrioticfeed'], socialdemocracy: ['trending', 'patrioticfeed'], christdem: ['patrioticfeed'],
      greens: ['engagement', 'trending', 'patrioticfeed'], liberalism: ['registry', 'trending', 'patrioticfeed'],
      anarchism: ['viralbrake', 'registry', 'trending', 'patrioticfeed'],
      libertarianism: ['ownfeed', 'kidsfeed', 'viralbrake', 'registry', 'trending', 'patrioticfeed'],
      conservatism: ['ownfeed'], nationalism: ['ownfeed'], monarchism: ['ownfeed'], imperialism: ['ownfeed'], technocracy: ['engagement'],
      theocracy: ['ownfeed', 'engagement'], communism: ['engagement', 'openalgos'], stratocracy: ['engagement', 'openalgos'],
      fascism: ['ownfeed', 'engagement', 'openalgos'], natsoc: ['ownfeed', 'engagement', 'openalgos', 'chronofeed'],
    },
    effects: {
      ownfeed: { nethate: ['*', 0.7], harass: ['*', 0.8], mentalill: ['+', -0.8], polstab: ['+', 0.4], voice: ['+', 0.4], trustgov: ['+', 4], demo_cult: ['+', 0.4], ictserv: ['+', -0.8] },
      engagement: { nethate: ['*', 1.25], harass: ['*', 1.12], mentalill: ['+', 0.8], suicide: ['*', 1.04], romancefraud: ['*', 1.1], ictserv: ['+', 1], polstab: ['+', -0.2], trustparl: ['+', -3] },
      openalgos: { nethate: ['*', 0.95], voice: ['+', 0.2], trustgov: ['+', 1], ictserv: ['+', 0.3], hacking: ['*', 1.04], polstab: ['+', 0.05] },
      chronofeed: { mentalill: ['+', -0.3], nethate: ['*', 0.92], polstab: ['+', 0.1], trustparl: ['+', 1], ictserv: ['+', -0.2] },
      kidsfeed: { mentalill: ['+', -0.5], suicide: ['*', 0.97], pisa: ['+', 2], harass: ['*', 0.93], youthcrime: ['*', 0.98], ictserv: ['+', -0.2] },
      viralbrake: { nethate: ['*', 0.85], fraud: ['*', 0.95], riot: ['*', 0.9], polstab: ['+', 0.15], voice: ['+', -0.15], ictserv: ['+', -0.3] },
      registry: { voice: ['+', -0.5], demo_civ: ['+', -0.4], nethate: ['*', 0.9], trustgov: ['+', -2], newbiz: ['*', 0.97], fdi: ['+', -0.3], ictserv: ['+', -0.6] },
      trending: { voice: ['+', -0.8], demo_civ: ['+', -0.6], demo_cult: ['+', -0.3], trustgov: ['+', -3], protests: ['*', 0.85], emig: ['*', 1.04], ictserv: ['+', -0.8] },
      patrioticfeed: { voice: ['+', -1.3], demo_civ: ['~', 1.5, 0.6], demo_part: ['+', -0.8], protests: ['*', 0.5], polprisoners: ['*', 1.4], nethate: ['*', 1.2], trustgov: ['+', -6], emig: ['*', 1.12], ictserv: ['+', -1.5] },
    },
  },

  // Fri → styrd: från ministrar som lottas bland folket till en regering av ledarens släktingar.
  minister_rules: {
    name: 'Ministerial appointments', icon: '\u{1F454}', axis: 'auth', dir: 1, kind: 'frihet', sv: 'ministerreglerna',
    options: [
      { id: 'citizenlot', name: 'Ministers by Lot', utopia: true,
        mods: { approval: 10, freedom: 8, integration: 6, corruption: -10, unrest: -4 },
        sting: { statepower: -16, stability: -14, income: -14, research: -8, readiness: -6 },
        desc: 'Ministrarna utses inte längre av partierna utan lottas fram bland alla vuxna medborgare som anmäler sig, och varje departement får en vanlig människa som chef i två år, precis som i antikens Aten där de flesta ämbetsmän drogs ur en urna. Ingen karriärpolitiker kan längre bygga ett nätverk av vänner i regeringen, och folket känner att staten verkligen tillhör alla. Tjänstemännen påpekar bara försiktigt att den som lottas fram till finansminister kanske aldrig har sett en statsbudget, och att de själva då får bestämma det mesta.' },
      { id: 'youthquota', name: 'Youth in Cabinet', mods: { approval: 3, research: 2, integration: 2, stability: -2, corruption: 2 },
        desc: 'Minst var femte minister måste vara under trettio år, och partierna måste lyfta fram unga kandidater till varje post, i samma anda som de platser för unga som Kenya och Uganda har reserverat i sina parlament. Regeringen förstår nätet, skolan och bostadsbristen inifrån, och unga väljare får förebilder som liknar dem själva. De äldre i partierna muttrar om bristande erfarenhet, och de unga ministrarna är både mer lojala och lättare att fresta med pengar och berömmelse.' },
      { id: 'openbooks', name: 'Open Books & Cooling-Off', mods: { corruption: -7, approval: 3, freedom: 2, statepower: -2, income: -1 },
        desc: 'Varje minister måste visa alla sina tillgångar, aktier, gåvor och möten öppet på nätet, lämna ifrån sig ärenden där vänner eller släkt berörs och vänta två år innan nästa jobb hos ett företag som departementet har haft att göra med, som Sveriges karenslag från 2018 och Frankrikes myndighet för öppenhet sedan 2013. Mutor och jäv blir svåra att dölja, och lobbyisterna tappar sina genvägar in i regeringen. Färre duktiga personer från näringslivet vill bli ministrar, och varje liten miss blir en rubrik.' },
      { id: 'hearings', name: 'Confirmation Hearings', mods: { corruption: -4, freedom: 3, approval: 1, polpower: -4, stability: -1 },
        desc: 'Varje kandidat till en ministerpost måste först frågas ut offentligt av parlamentet i flera timmar och godkännas i en omröstning, som när senaten i USA prövar presidentens ministrar och EU-parlamentet förhör de nya kommissionärerna. Okunniga eller skandalomsusade kandidater stoppas innan de får makt, och väljarna får se vad de nya ministrarna kan. Utfrågningarna blir politisk teater, posterna står tomma i månader och oppositionen använder förhören för att sänka kandidater av helt andra skäl.' },
      { id: 'pmchooses', name: 'Leader Chooses Freely', default: true, mods: {},
        desc: 'Regeringschefen utser och avsätter ministrarna fritt bland alla myndiga medborgare, utan krav på ålder, utbildning eller plats i parlamentet, och parlamentet kan bara fälla en minister genom en misstroendeförklaring, som i Sverige och många andra länder. Varken bonus eller straff. Utgångsläget.' },
      { id: 'mpsonly', name: 'Only Members of Parliament', mods: { stability: 2, polpower: 3, approval: -1, research: -2, corruption: 1 },
        desc: 'Bara den som har blivit invald i parlamentet får bli minister, så att varje minister har stått inför väljarna och kan ställas till svars i kammaren varje vecka, som i Storbritannien och många andra länder med samma tradition. Regeringen består av folkvalda, och partierna håller ihop när ministerposterna delas ut bland de egna. Experter och unga talanger utanför politiken kommer aldrig in i regeringen, och ministrarna blir mer lojala mot partiet än mot sina departement.' },
      { id: 'age35', name: 'Minimum Age 35', mods: { stability: 3, polpower: 2, approval: -2, research: -2, integration: -1 },
        desc: 'Ingen under trettiofem år får bli minister, eftersom det anses krävas livserfarenhet för att leda ett departement, samma åldersgräns som USA:s grundlag har för den som vill bli president. Regeringen fylls av erfarna personer som har hunnit arbeta, bilda familj och göra sina misstag någon annanstans. Unga väljare ser ingen i regeringen som liknar dem själva, och talangfulla tjugoåringar väljer andra karriärer än politiken.' },
      { id: 'partyveterans', name: 'Party Veterans Only', mods: { polpower: 6, ideopower: 5, stability: 3, freedom: -6, corruption: 4, research: -3 },
        desc: 'Bara den som har varit medlem i det styrande partiet i minst femton år, har gått partiets kurser och är godkänd av partiets kaderavdelning får bli minister, som i Sovjetunionens nomenklatura där varje viktig post hade en lista över godkända kandidater. Regeringen blir trogen, förutsägbar och följer partilinjen utan att tveka. Ministrarna blir gamla, försiktiga och mer intresserade av sina förmåner än av nya idéer, och den som är duktig men inte medlem får aldrig en chans.' },
      { id: 'familycabinet', name: "The Leader's Family", brutal: true, shame: 8,
        mods: { polpower: 18, statepower: 12, stability: 8, corruption: 14, freedom: -18, approval: -12, research: -6, income: -6 },
        desc: 'Alla tunga ministerposter går till ledarens söner, döttrar, svärsöner och kusiner, och resten delas ut till familjens trognaste vänner från hemorten, som när Saddam Husseins släktingar styrde Iraks viktigaste departement och flera ledare i Afrika och Centralasien har gjort sina barn till ministrar. Ingen i regeringen kommer någonsin att svika ledaren, och makten stannar inom familjen. Statskassan blir familjens plånbok, duktiga tjänstemän lämnar landet och omvärlden ser regeringen som ett familjeföretag.' },
    ],
    locks: {
      democracy: ['partyveterans', 'familycabinet'], socialdemocracy: ['partyveterans', 'familycabinet'], christdem: ['familycabinet'],
      liberalism: ['age35', 'partyveterans', 'familycabinet'], greens: ['age35', 'partyveterans', 'familycabinet'],
      libertarianism: ['partyveterans', 'familycabinet'], anarchism: ['mpsonly', 'age35', 'partyveterans', 'familycabinet'],
      conservatism: ['citizenlot'], nationalism: ['citizenlot'], monarchism: ['citizenlot'], imperialism: ['citizenlot'],
      technocracy: ['citizenlot', 'youthquota'], theocracy: ['citizenlot', 'youthquota'], communism: ['citizenlot', 'openbooks'],
      stratocracy: ['citizenlot', 'youthquota', 'openbooks'],
      fascism: ['citizenlot', 'youthquota', 'openbooks', 'hearings'], natsoc: ['citizenlot', 'youthquota', 'openbooks', 'hearings'],
    },
    effects: {
      citizenlot: { corruptgov: ['+', 0.6], bribery: ['+', -3], trustgov: ['+', 8], trustparl: ['+', 6], demo_gov: ['+', 0.5], goveff: ['+', -0.8], polstab: ['+', -0.3], womenmin: ['+', 10], debt: ['+', 5] },
      youthquota: { trustgov: ['+', 2], turnout: ['+', 3], demo_part: ['+', 0.3], youthunemp: ['+', -0.5], goveff: ['+', -0.1], bribery: ['+', 0.5] },
      openbooks: { corruptgov: ['+', 0.4], bribery: ['+', -2], embezzle: ['*', 0.85], firmbribe: ['+', -2], trustgov: ['+', 4], demo_gov: ['+', 0.2], goveff: ['+', 0.1] },
      hearings: { corruptgov: ['+', 0.2], goveff: ['+', 0.15], trustparl: ['+', 3], demo_gov: ['+', 0.3], bribery: ['+', -1], polstab: ['+', -0.05] },
      mpsonly: { trustparl: ['+', 1], polstab: ['+', 0.1], demo_gov: ['+', 0.1], goveff: ['+', -0.1], womenmin: ['+', -3], regq: ['+', -0.1] },
      age35: { womenmin: ['+', -2], turnout: ['+', -2], trustgov: ['+', -1], youthunemp: ['+', 0.3], polstab: ['+', 0.1], goveff: ['+', 0.05] },
      partyveterans: { corruptgov: ['+', -0.3], bribery: ['+', 3], embezzle: ['*', 1.2], goveff: ['+', -0.2], demo_gov: ['+', -0.4], trustgov: ['+', -3], polstab: ['+', 0.15] },
      familycabinet: { corruptgov: ['+', -1], bribery: ['+', 6], embezzle: ['*', 1.6], demo_gov: ['~', 1, 0.6], rulelaw: ['+', -0.6], trustgov: ['+', -8], fdi: ['+', -1.5], emig: ['*', 1.2], polstab: ['+', 0.2] },
    },
  },

  // Fri → styrd: från att ingen behöver tigga till lösdriverilagar med arbetsanstalter.
  begging: {
    name: 'Begging', icon: '\u{1F932}', axis: 'auth', dir: 1, kind: 'trygghet', sv: 'tiggerilagen',
    options: [
      { id: 'nobodybegs', name: 'No One Needs to Beg', utopia: true,
        mods: { welfare: 10, qol: 8, approval: 8, safety: 4, integration: 6, unrest: -4 },
        sting: { income: -20, stability: -12, welfare: -10, safety: -8, corruption: 6 },
        desc: 'Staten lovar att ingen någonsin ska behöva tigga igen, och varje människa som sitter på gatan får samma dag en egen lägenhet, ett jobb eller en utbildning och en inkomst att leva på, som Finlands satsning på bostad först sedan 2008 fast för alla och på en gång. Tiggarna försvinner från gatorna av sig själva, ingen polis behöver köra bort någon och landet visar att det går att avskaffa nöden på riktigt. Grannländerna undrar bara hur länge det håller när fattiga från hela kontinenten hör talas om löftet och köper en enkel biljett.' },
      { id: 'freebeg', name: 'Begging Is a Right', mods: { freedom: 5, welfare: 1, approval: -1, safety: -3, stability: -1, integration: -1 },
        desc: 'Att be om pengar räknas som en del av yttrandefriheten, och varken staten eller kommunerna får förbjuda någon att sitta med en mugg på en gata eller ett torg, som Europadomstolen slog fast 2021 när Schweiz hade bötfällt en fattig kvinna för att hon tiggt i Genève. Den som har hamnat i nöd kan alltid be om hjälp utan att bli straffad, och polisen kan lägga sin tid på riktiga brott. Fler tiggare kommer till de stora städerna, en del butiksägare och grannar känner sig otrygga och organiserade ligor kan utnyttja de svagaste.' },
      { id: 'outreach', name: 'Street Social Workers', mods: { welfare: 4, integration: 3, qol: 2, safety: 1, income: -3 },
        desc: 'Socialarbetare, sjuksköterskor och tolkar går ut på gatorna varje dag och erbjuder dem som tigger mat, en sovplats, vård och hjälp att hitta ett jobb eller ta sig hem, och frivilligorganisationer får bidrag för sina härbärgen, som de uppsökande satsningarna i Norge och Skottland. Fler kommer bort från gatan, barn som följer med sina föräldrar får gå i skolan och ligorna som utnyttjar tiggare upptäcks. Arbetet kostar mycket, en del vill inte ta emot hjälpen och tiggarna på gatorna blir ändå inte särskilt mycket färre.' },
      { id: 'allowed', name: 'Begging Allowed', default: true, mods: {},
        desc: 'Det är tillåtet att tigga, men aggressivt tiggeri, att stänga vägen för folk på trottoaren och att utnyttja andra för tiggeri kan straffas, och kommunerna stöder härbärgen och frivilligorganisationer efter egen vilja, som i de flesta länder. Varken bonus eller straff. Utgångsläget.' },
      { id: 'returnhelp', name: 'Paid Tickets Home', mods: { safety: 2, approval: 2, stability: 1, income: -2, welfare: -1, integration: -1 },
        desc: 'Den som tigger och inte är medborgare erbjuds en gratis resa hem, lite pengar att börja om med och hjälp av myndigheterna i hemlandet, som flera svenska och norska kommuner har gjort för fattiga EU-medborgare. Färre människor sover ute på vintern och kommunerna slipper dyra härbärgen. Många kommer tillbaka efter några månader eftersom fattigdomen i hemlandet är densamma, och kritikerna säger att staten bara flyttar problemet till ett annat land.' },
      { id: 'permits', name: 'Begging Permits', mods: { statepower: 2, safety: 2, approval: 1, income: 1, freedom: -2, welfare: -2 },
        desc: 'Den som vill tigga måste först köpa ett tillstånd hos polisen eller kommunen, bära det synligt och bara sitta på de platser som tillståndet gäller, som Eskilstuna kommun bestämde 2019 när tiggeritillståndet kostade 250 kronor. Kommunen vet hur många som tigger och var, och ordningsvakterna kan snabbt skilja det tillåtna från det otillåtna. Den som är fattigast har inte råd med tillståndet, papper och köer skrämmer bort de flesta och kritikerna kallar det en avgift för att vara fattig.' },
      { id: 'localbans', name: 'Local Begging Bans', mods: { safety: 3, approval: 2, stability: 1, freedom: -3, welfare: -2, integration: -1 },
        desc: 'Varje kommun får förbjuda tiggeri på vissa platser, som utanför butiker, vid busshållplatser och på torget, och den som bryter mot förbudet får böter, som när Vellinge blev först i Sverige med ett lokalt förbud som Högsta förvaltningsdomstolen godkände 2018. Butiksägarna och många invånare känner sig tryggare, och kommunerna bestämmer själva vad som passar deras gator. Tiggarna flyttar bara till grannkommunen, böterna kan aldrig betalas och den som är i nöd får allt svårare att få hjälp.' },
      { id: 'nationalban', name: 'National Begging Ban', mods: { safety: 4, approval: 2, stability: 2, freedom: -6, welfare: -4, integration: -3, qol: -1 },
        desc: 'Allt tiggeri förbjuds i hela landet, och den som ber främlingar om pengar kan få böter eller några dagars fängelse, som Danmark bestämde 2017 för tiggeri som skapar otrygghet och som flera regeringar i Europa sedan dess har föreslagit. Gatorna blir fria från tiggare, de som utnyttjar fattiga för tiggeri förlorar sin affär och många väljare tycker att staten äntligen har tagit tag i frågan. Fattigdomen försvinner inte bara för att den inte syns, en del går över till snatterier och fickstölder och polisen får lägga tid på att jaga människor med en pappmugg.' },
      { id: 'streetban', name: 'Street Living Banned', mods: { statepower: 4, safety: 4, freedom: -8, welfare: -6, qol: -3, approval: -2, integration: -2 },
        desc: 'Det blir förbjudet inte bara att tigga utan också att bo på gatan, och polisen får föra bort den som sover i en park eller en portuppgång till ett härbärge eller en arrest, som Ungern skrev in i sin grundlag 2018. Städernas centrum blir städade och turisterna ser inga sovsäckar i portarna. De hemlösa gömmer sig i skogar och skjul i stadens utkanter, härbärgena blir överfulla och människor straffas för att de saknar ett hem.' },
      { id: 'vagrancy', name: 'Vagrancy Labour Laws', brutal: true, shame: 7,
        mods: { safety: 12, statepower: 12, factory: 8, freedom: -20, approval: -10, qol: -8, welfare: -8, integration: -6 },
        desc: 'Den som saknar fast arbete och bostad stämplas som lösdrivare och skickas till statens arbetsanstalter, där de får arbeta tills en myndighet anser att de kan försörja sig själva, som enligt Sveriges lösdriverilag från 1885 och Sovjetunionens lag mot så kallade parasiter från 1961. Gatorna töms på en enda vinter, staten får gratis arbetskraft till vägar och fabriker och ingen syns längre be om pengar. Fattigdom blir ett brott, familjer slits isär när en förälder förs bort och omvärlden fördömer landet för att det straffar människor för att de är fattiga.' },
    ],
    locks: {
      democracy: ['streetban', 'vagrancy'], socialdemocracy: ['streetban', 'vagrancy'], christdem: ['vagrancy'],
      greens: ['nationalban', 'streetban', 'vagrancy'], liberalism: ['nationalban', 'streetban', 'vagrancy'],
      anarchism: ['permits', 'localbans', 'nationalban', 'streetban', 'vagrancy'], libertarianism: ['nationalban', 'streetban', 'vagrancy'],
      socialism: ['vagrancy'], conservatism: ['nobodybegs'], nationalism: ['nobodybegs', 'freebeg'], monarchism: ['nobodybegs'],
      imperialism: ['nobodybegs', 'freebeg'], technocracy: ['freebeg'], theocracy: ['freebeg'],
      communism: ['freebeg'], stratocracy: ['nobodybegs', 'freebeg', 'outreach'],
      fascism: ['nobodybegs', 'freebeg', 'outreach'], natsoc: ['nobodybegs', 'freebeg', 'outreach'],
    },
    effects: {
      nobodybegs: { homeless: ['*', 0.35], poverty: ['*', 0.75], natpov: ['*', 0.85], pickpocket: ['*', 0.85], feelsafe: ['+', 5], socialx: ['+', 2], govspend: ['+', 2.5], humansmuggling: ['*', 1.15], debt: ['+', 6] },
      freebeg: { homeless: ['*', 1.05], feelsafe: ['+', -2], trafficking: ['*', 1.08], pickpocket: ['*', 1.04], demo_civ: ['+', 0.2], voice: ['+', 0.05] },
      outreach: { homeless: ['*', 0.85], natpov: ['*', 0.97], trafficking: ['*', 0.93], druguse: ['+', -0.1], govspend: ['+', 0.4], feelsafe: ['+', 1] },
      returnhelp: { homeless: ['*', 0.92], trafficking: ['*', 0.97], pickpocket: ['*', 0.97], feelsafe: ['+', 1.5], xenophobia: ['+', 0.5], govspend: ['+', 0.1] },
      permits: { feelsafe: ['+', 1.5], homeless: ['*', 1.02], trafficking: ['*', 0.95], pickpocket: ['*', 0.98], demo_civ: ['+', -0.1], trustgov: ['+', 1] },
      localbans: { feelsafe: ['+', 2.5], homeless: ['*', 1.04], pickpocket: ['*', 1.03], shoplift: ['*', 1.03], demo_civ: ['+', -0.15], segreg: ['+', 0.5], trustgov: ['+', 1] },
      nationalban: { feelsafe: ['+', 4], homeless: ['*', 1.08], pickpocket: ['*', 1.08], shoplift: ['*', 1.06], theft: ['*', 1.03], trafficking: ['*', 0.9], demo_civ: ['+', -0.3], prisoners: ['*', 1.01], xenophobia: ['+', 1] },
      streetban: { feelsafe: ['+', 4], homeless: ['*', 1.05], demo_civ: ['+', -0.5], voice: ['+', -0.2], prisoners: ['*', 1.03], mentalill: ['+', 0.3], trespass: ['*', 1.1] },
      vagrancy: { homeless: ['*', 0.4], feelsafe: ['+', 6], demo_civ: ['~', 2.5, 0.5], voice: ['+', -0.6], prisoners: ['*', 1.25], unemp: ['+', -1.5], emig: ['*', 1.15], mentalill: ['+', 0.8], rulelaw: ['+', -0.5] },
    },
  },
};
