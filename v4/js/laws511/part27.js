// IMPERIUM — del 27: två nya minoritetslagar (Carl 12-21: «Lägg också till 2 nya minoritetslagar»).
//  - HATBROTTSLAGEN (hate_crimes): hur staten skyddar minoriteterna mot hatbrott, från ett samhälle
//    fritt från hat till statligt organiserade bojkotter och trakasserier.
//  - NOMADLAGEN (nomads): nomaderna och de resande folken (romer och resande, beduiner, herdefolk),
//    från fria vägar över alla gränser till tvångsbosättning och beslagtagna hjordar.
// Varför de två: minoritetsspråken och modersmålsundervisningen finns redan (language.mothertongue),
// minoritetskulturen (culture.minority/bilingual), skolvalet (school_choice), hatpropagandan (speech.hatelaws)
// och diskrimineringslagen som ett enda val (civil_rights.antidiscrim). Brotten MOT minoriteterna och
// folken som flyttar med sina hjordar eller husvagnar hade ingen egen lag.
// Varje lag har ett ✨ utopiskt och ett 💀 brutalt val och följer samma mönster som del 18–26.
export const EXTRAS = {};
export const FX = {};

export const NEW = {
  // Fri → styrd: från ett samhälle fritt från hat till statens egna hatkampanjer.
  hate_crimes: {
    name: 'Hate crimes', icon: '\u{1F6E1}\u{FE0F}', axis: 'auth', dir: 1, kind: 'trygghet', sv: 'hatbrottslagen',
    options: [
      { id: 'hatefree', name: 'A Society Free of Hate', utopia: true,
        mods: { safety: 8, approval: 7, stability: 5, integration: 4, unrest: -6 },
        sting: { income: -14, statepower: -10, freedom: -8, polpower: -8, justtime: 6 },
        desc: 'Varje händelse som offret upplever som hat utreds av särskilda poliser, varje skola har lektioner mot fördomar, medlare finns i varje stadsdel och offren får advokat, stöd och ersättning direkt, som när Storbritannien efter mordet på Stephen Lawrence och Macpherson-rapporten 1999 lät offrets egen upplevelse avgöra vad som räknas som hatbrott, fast nu i hela samhället på en gång. Minoriteterna kan gå var de vill utan rädsla och grannar av alla slag litar på varandra. Polisen hinner inte med något annat, domstolarna svämmar över av anmälningar om skämt och kommentarer, och många vågar inte längre säga vad de tycker.' },
      { id: 'hateunits', name: 'Specialised Hate-Crime Units', mods: { safety: 3, approval: 2, integration: 2, income: -2, statepower: -1 },
        desc: 'Polisen och åklagarna får egna enheter som bara arbetar med hatbrott, med utbildade utredare och kontaktpersoner i varje minoritet, som Stockholmspolisens hatbrottsgrupp sedan 2008 och New Yorks enhet för hatbrott sedan 1980. Fler offer vågar anmäla och fler gärningsmän döms. Enheterna kostar pengar och personal som tas från andra brott, och kritiker säger att vissa offer får mer hjälp än andra.' },
      { id: 'penaltyenh', name: 'Sentence Enhancement', mods: { safety: 2, integration: 1, approval: 1, justtime: 1, income: -1 },
        desc: 'Om ett brott begås för att offret tillhör en minoritet blir straffet hårdare, och domstolen måste pröva motivet i varje mål, som Sveriges straffskärpningsregel för hatbrott sedan 1994 och USA:s lag om hatbrott från 2009 efter morden på Matthew Shepard och James Byrd. Samhället visar tydligt att hat mot en grupp är värre än ett vanligt bråk. Det är svårt att bevisa vad någon tänkte, rättegångarna blir längre och få mål slutar med det hårdare straffet.' },
      { id: 'siteprotection', name: 'Protection of Minority Sites', mods: { safety: 2, stability: 1, approval: 1, income: -2, statepower: 1 },
        desc: 'Staten betalar för lås, kameror och vakter vid synagogor, moskéer, tempel, kyrkor och föreningslokaler som hotas, och polisen bevakar dem vid högtider, som Sveriges bidrag till säkerhetshöjande åtgärder för trossamfund och föreningar sedan 2018 och de polisbevakade synagogorna i Tyskland. Minoriteterna kan samlas och fira sina högtider i trygghet. Notan växer för varje år, och gudstjänster bakom stängsel och vakter påminner alla om att hotet finns kvar.' },
      { id: 'ordinarycrime', name: 'Ordinary Criminal Law', default: true, mods: {},
        desc: 'Brott mot minoriteter utreds och straffas som alla andra brott, och domstolen kan väga in ett hatiskt motiv när den bestämmer straffet, men det finns inga särskilda enheter eller program, som i de flesta länder. Varken bonus eller straff. Utgångsläget.' },
      { id: 'noregistry', name: 'No Hate-Crime Statistics', mods: { income: 1, statepower: 1, ideopower: 1, integration: -1, safety: -1 },
        desc: 'Polisen slutar att föra statistik över hatbrott och skriver aldrig in motivet i anmälan, eftersom ett brott är ett brott oavsett vem som drabbas, som i många länder som varje år saknas i OSSE:s rapport om hatbrott i Europa. Polisen slipper extra pappersarbete och politikerna slipper siffror som skapar rubriker. Ingen vet längre om hatet ökar eller minskar, och minoriteterna känner att ingen bryr sig om vad de utsätts för.' },
      { id: 'lookaway', name: 'Selective Enforcement', mods: { ideopower: 3, statepower: 2, safety: -3, integration: -3, unrest: 2, approval: -1 },
        desc: 'Polisen och åklagarna prioriterar ned brott mot de minoriteter som regeringen inte tycker om, och anmälningarna läggs ofta ned efter några veckor, som när en serie attacker mot romska familjer i Ungern 2008 och 2009 länge utreddes som vanliga bråk innan polisen förstod att samma grupp låg bakom. Regeringens anhängare ser att staten står på deras sida. Gärningsmännen blir djärvare för varje fall som läggs ned, och minoriteterna slutar att lita på polisen.' },
      { id: 'blamevictims', name: 'Minorities Blamed in State Media', mods: { ideopower: 5, polpower: 3, stability: 1, safety: -3, integration: -4, freedom: -3, unrest: 2, approval: -1 },
        desc: 'Regeringen och statens medier pekar ut minoriteterna som skyldiga till brotten, arbetslösheten och bostadsbristen, och ministrar som talar hatiskt om dem straffas aldrig, som när Ugandas regering i början av 1970-talet pekade ut landets indiska minoritet som orsaken till alla ekonomiska problem. Majoriteten får en tydlig syndabock och regeringen slipper svara för sina egna misslyckanden. Hatbrotten ökar för varje tal, grannar slutar hälsa på varandra och många i minoriteterna börjar planera för att lämna landet.' },
      { id: 'statehate', name: 'State-Organised Boycotts & Harassment', brutal: true, shame: 10,
        mods: { ideopower: 16, polpower: 12, statepower: 8, stability: 4, freedom: -18, safety: -8, approval: -8, unrest: 10, income: -6 },
        desc: 'Staten organiserar bojkotter av minoriteternas butiker och företag, märker ut deras affärer, stänger dem ute från vissa yrken och låter ungdomsförbund och vakter trakassera dem på gatan utan att polisen ingriper, som när Ugandas regering 1972 först bojkottade och sedan utvisade hela den indiska minoriteten och som bojkotterna av muslimska butiker i Myanmar 2012 och 2013 som myndigheterna lät pågå. Regeringen får en enad majoritet bakom sig och tar över minoriteternas företag och jobb. Läkare, köpmän och företagare flyr landet, ekonomin rasar och omvärlden fördömer landet i varje internationellt möte.' },
    ],
    locks: {
      democracy: ['blamevictims', 'statehate'], socialdemocracy: ['lookaway', 'blamevictims', 'statehate'], christdem: ['blamevictims', 'statehate'],
      greens: ['noregistry', 'lookaway', 'blamevictims', 'statehate'], liberalism: ['lookaway', 'blamevictims', 'statehate'],
      anarchism: ['lookaway', 'blamevictims', 'statehate'], libertarianism: ['hatefree', 'hateunits', 'blamevictims', 'statehate'],
      socialism: ['blamevictims', 'statehate'], conservatism: ['hatefree'], nationalism: ['hatefree', 'hateunits'],
      monarchism: ['hatefree'], imperialism: ['hatefree', 'hateunits'], technocracy: ['hatefree', 'blamevictims'],
      theocracy: ['hatefree'], communism: ['hatefree'], stratocracy: ['hatefree', 'hateunits'],
      fascism: ['hatefree', 'hateunits', 'penaltyenh', 'siteprotection'], natsoc: ['hatefree', 'hateunits', 'penaltyenh', 'siteprotection'],
    },
    effects: {
      hatefree: { hatecrime: ['*', 0.5], nethate: ['*', 0.6], harass: ['*', 0.85], xenophobia: ['+', -4], darkfigure: ['+', -3], policetrust: ['+', 4], integ: ['+', 3], terror: ['*', 0.85], trustgov: ['+', 3], polstab: ['+', 0.3] },
      hateunits: { hatecrime: ['*', 0.85], nethate: ['*', 0.9], darkfigure: ['+', -1.5], policetrust: ['+', 2], trustcourt: ['+', 1], integ: ['+', 1] },
      penaltyenh: { hatecrime: ['*', 0.9], harass: ['*', 0.95], xenophobia: ['+', -0.5], trustcourt: ['+', 1], prisoners: ['*', 1.01], courtwait: ['*', 1.02] },
      siteprotection: { terror: ['*', 0.9], hatecrime: ['*', 0.92], vandalism: ['*', 0.95], policetrust: ['+', 1], govspend: ['+', 0.1], integ: ['+', 0.5] },
      noregistry: { darkfigure: ['+', 2], hatecrime: ['*', 1.05], policetrust: ['+', -1], xenophobia: ['+', 0.5], integ: ['+', -0.5] },
      lookaway: { hatecrime: ['*', 1.3], darkfigure: ['+', 4], policetrust: ['+', -3], trustcourt: ['+', -2], xenophobia: ['+', 2], riot: ['*', 1.1], emig: ['*', 1.03] },
      blamevictims: { hatecrime: ['*', 1.5], nethate: ['*', 1.4], xenophobia: ['+', 5], integ: ['+', -2], segreg: ['+', 2], migemp: ['+', -1], emig: ['*', 1.06], protests: ['*', 1.1] },
      statehate: { hatecrime: ['*', 2], nethate: ['*', 1.8], xenophobia: ['+', 10], segreg: ['+', 5], integ: ['+', -5], emig: ['*', 1.25], braindrain: ['+', 3], fdi: ['+', -1.2], tourists: ['*', 0.8], voice: ['+', -0.6], demo_civ: ['+', -0.8], polprisoners: ['*', 1.2], riot: ['*', 1.4], trustgov: ['+', -4] },
    },
  },

  // Fri → styrd: från fria vägar för varje nomad till tvångsbosättning.
  nomads: {
    name: 'Nomads & travellers', icon: '\u{1F3D5}\u{FE0F}', axis: 'auth', dir: 1, kind: 'frihet', sv: 'nomadlagen',
    options: [
      { id: 'roamfree', name: 'Free Roads for Every Nomad', utopia: true,
        mods: { freedom: 8, approval: 6, qol: 5, stability: 4, unrest: -5 },
        sting: { income: -14, factory: -12, statepower: -10, safety: -6, gdp: -4 },
        desc: 'Nomaderna och de resande får flytta fritt över all mark och alla gränser med sina hjordar och husvagnar, de gamla flyttlederna blir nationellt kulturarv, varje kommun har en lägerplats och lärare och sjuksköterskor följer med folket dit det går, som Västafrikas avtal från 1998 där herdarna fick ett gemensamt intyg för att driva sina hjordar över gränserna, och Mongoliet där betesmarken enligt grundlagen tillhör alla. De gamla levnadssätten lever vidare och folket känner sig hemma i hela landet. Bönderna klagar på hjordar i åkrarna, vägar och gruvor får vänta på flyttlederna och staten vet aldrig riktigt var alla befinner sig.' },
      { id: 'mobileservices', name: 'Mobile Schools & Clinics', mods: { welfare: 3, hdi: 2, approval: 2, income: -3, statepower: -1 },
        desc: 'Lärare, sjuksköterskor och tjänstemän reser med nomaderna i tält, bussar och båtar, så att barnen kan gå i skolan och familjerna får vård och papper utan att bli bofasta, som Irans tältskolor för nomadfolken sedan 1950-talet och Kenyas rörliga skolor för herdefolken i norr. Barnen lär sig läsa utan att lämna sina föräldrar och sina djur. Varje lärare räcker till färre elever än i en vanlig skola, och det är svårt att hitta personal som vill leva på vägarna.' },
      { id: 'haltingsites', name: 'Halting Sites Everywhere', mods: { freedom: 2, qol: 2, approval: 1, income: -2, factory: -1 },
        desc: 'Varje kommun måste ha en lägerplats med vatten, el och toaletter där de resande får stanna med sina husvagnar, som Storbritanniens lag om lägerplatser från 1968 och Frankrikes lag från 2000 som kräver platser för de resande i alla städer med över 5 000 invånare. De resande slipper bli bortkörda från parkeringar och skogsbryn, och barnen kan gå i samma skola en hel termin. Många kommuner drar ut på bygget i åratal, och grannarna protesterar mot varje ny plats.' },
      { id: 'grazingrights', name: 'Protected Grazing Corridors', mods: { freedom: 2, qol: 1, stability: 1, factory: -2, income: -1 },
        desc: 'De gamla stråken där herdarna driver sina djur mellan sommar- och vinterbete skyddas i lag och får inte stängas av med stängsel, åkrar eller nya hus, som Spaniens lag om fädrift från 1995 som skyddar 125 000 kilometer gamla drivvägar och Nigers lantbrukslag för herdar från 2010. Herdarna slipper slåss om varje passage och konflikterna med bönderna minskar. Markägarna får inte bygga som de vill, och nya vägar och järnvägar måste ha broar eller tunnlar för djuren.' },
      { id: 'settledlaw', name: 'Same Rules as Settled Citizens', default: true, mods: {},
        desc: 'Nomader och resande har samma rättigheter och skyldigheter som alla andra medborgare, får resa och bo där lagen tillåter men måste följa samma regler om mark, bygglov och skolplikt som de bofasta, som i de flesta länder. Varken bonus eller straff. Utgångsläget.' },
      { id: 'campingban', name: 'Unauthorised Camping Banned', mods: { statepower: 2, safety: 1, factory: 1, freedom: -3, approval: -1, unrest: 1 },
        desc: 'Den som stannar med husvagn eller tält på mark utan markägarens tillstånd begår ett brott, och polisen får beslagta fordonen, som Irlands lag mot intrång från 2002 och Storbritanniens lag från 2022 som gjorde det till ett brott att bo på annans mark med fordon. Markägarna slipper läger på sina fält och parkeringar. De resande har ingenstans att ta vägen när de lagliga platserna är fulla, och familjer förlorar sina hem när husvagnen tas.' },
      { id: 'travelpermits', name: 'Traveller Permit Books', mods: { statepower: 4, safety: 1, ideopower: 1, freedom: -5, approval: -2, unrest: 1 },
        desc: 'Varje nomad och resande måste bära en särskild resebok, skriva in sig hos polisen i varje kommun de stannar i och visa boken vid varje kontroll, som Frankrikes resehäften för de resande från 1969 som gällde ända tills de avskaffades 2017. Staten vet var de resande befinner sig och polisen kan kontrollera dem när som helst. Ingen annan medborgare behöver ett sådant papper, och de resande känner sig behandlade som misstänkta från födseln.' },
      { id: 'sedentarisation', name: 'Settlement Programmes', mods: { factory: 4, income: 3, statepower: 3, freedom: -5, approval: -2, qol: -2, unrest: 2 },
        desc: 'Staten bygger byar med hus, skolor och vattenledningar för nomaderna och ger bidrag och mark bara till dem som slår sig ner där för gott, som när Israel byggde städer för beduinerna i Negev från 1960-talet och Kina flyttade tibetanska herdar till nya byar efter 2000. Barnen får fasta skolor, familjerna får el och vatten, och den gamla betesmarken blir fri för andra. Många hamnar utan arbete i byar där de inte kan leva av sina djur, och de gamla kunskaperna om flyttlederna glöms bort.' },
      { id: 'forcedsettle', name: 'Forced Settlement & Herds Seized', brutal: true, shame: 9,
        mods: { integration: 14, statepower: 12, factory: 8, income: 6, freedom: -20, approval: -10, unrest: 8, qol: -6, stability: -4 },
        desc: 'Att leva som nomad förbjuds, hjordarna tas av staten, tälten och husvagnarna beslagtas och familjerna flyttas till statens byar, medan barnen skickas till internatskolor långt hemifrån, som när Sovjetunionen tvingade Kazakstans nomader att bli bofasta i kollektivjordbruk på 1930-talet och Schweiz tog barn från de resande familjerna i programmet Barn från landsvägen mellan 1926 och 1973. Staten får full kontroll över marken och ett bofast folk som går att räkna, beskatta och styra. Djuren dör i stora mängder, familjer splittras och hela levnadssätt som funnits i tusentals år försvinner på en generation.' },
    ],
    locks: {
      democracy: ['sedentarisation', 'forcedsettle'], socialdemocracy: ['travelpermits', 'forcedsettle'], christdem: ['forcedsettle'],
      greens: ['campingban', 'travelpermits', 'sedentarisation', 'forcedsettle'], liberalism: ['travelpermits', 'sedentarisation', 'forcedsettle'],
      anarchism: ['campingban', 'travelpermits', 'sedentarisation', 'forcedsettle'], libertarianism: ['mobileservices', 'haltingsites', 'travelpermits', 'forcedsettle'],
      socialism: ['forcedsettle'], conservatism: ['roamfree'], nationalism: ['roamfree', 'grazingrights'],
      monarchism: ['roamfree'], imperialism: ['roamfree', 'grazingrights'], technocracy: ['roamfree'],
      theocracy: ['roamfree'], communism: ['roamfree', 'grazingrights'], stratocracy: ['roamfree', 'haltingsites', 'grazingrights'],
      fascism: ['roamfree', 'mobileservices', 'haltingsites', 'grazingrights'], natsoc: ['roamfree', 'mobileservices', 'haltingsites', 'grazingrights'],
    },
    effects: {
      roamfree: { poverty: ['*', 0.85], outofschool: ['*', 0.85], literacy: ['+', 2], segreg: ['+', -3], hatecrime: ['*', 0.8], protected: ['+', 2], tourists: ['*', 1.05], trustgov: ['+', 3], polstab: ['+', 0.2] },
      mobileservices: { outofschool: ['*', 0.85], literacy: ['+', 1], measles: ['+', 2], infmort: ['*', 0.95], birthreg: ['+', 2], natpov: ['*', 0.97] },
      haltingsites: { homeless: ['*', 0.95], segreg: ['+', -1], hatecrime: ['*', 0.92], outofschool: ['*', 0.95], trustgov: ['+', 1], govspend: ['+', 0.1] },
      grazingrights: { protected: ['+', 1], poverty: ['*', 0.95], undernourish: ['*', 0.95], hatecrime: ['*', 0.95], trustgov: ['+', 1], polstab: ['+', 0.05] },
      campingban: { homeless: ['*', 1.05], hatecrime: ['*', 1.05], protests: ['*', 1.03], prisoners: ['*', 1.01], segreg: ['+', 1], vandalism: ['*', 0.97] },
      travelpermits: { polprisoners: ['*', 1.03], voice: ['+', -0.1], demo_civ: ['+', -0.2], hatecrime: ['*', 1.1], segreg: ['+', 1.5], emig: ['*', 1.02], policetrust: ['+', -1] },
      sedentarisation: { urban: ['+', 1], slums: ['*', 1.08], poverty: ['*', 1.05], mentalill: ['+', 0.3], literacy: ['+', 1], birthreg: ['+', 3], segreg: ['+', 2] },
      forcedsettle: { poverty: ['*', 1.25], undernourish: ['*', 1.2], slums: ['*', 1.2], mentalill: ['+', 1], suicide: ['*', 1.1], hatecrime: ['*', 1.5], emig: ['*', 1.15], voice: ['+', -0.5], demo_civ: ['+', -0.6], protests: ['*', 1.3], birthreg: ['+', 6], outofschool: ['*', 0.9], trustgov: ['+', -5] },
    },
  },
};
