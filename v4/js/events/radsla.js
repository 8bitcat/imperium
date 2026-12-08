// IMPERIUM V5.28 — HÄNDELSER OM RÄDSLAN OCH AVRÄTTNINGSMETODERNA (prefix rd_).
// Carl 12-08: «har du grova straff eller dödsstraffet … ska du nu kunna välja vilket dödsstraff du vill ge för
// varje brott, om det är humant är det bättre men är det grovt och helt enkelt "hell no" ska det kunna ge många
// händelser som "Många vågar nu inte längre gå ut på grund av rädsla att gå emot lagen, oavsiktligt eller inte"».
// Villkoren (sentencing.js, se header i events.js):
//   c.sent.fear / fear0 / fearD   folkets rädsla för staten 0–100 · vid start · skillnaden (nivåerna 15 / 30 / 50)
//   c.sent.hellno / humane        antal brott vars dödsstraff verkställs grymt («hell no») / humant
//   c.sent.public / secret        offentliga avrättningar · de dömda «försvinner»
//   + de gamla c.sent.death/corporal/kin/… /milder/harsher/sinceReform/shame
// Valen: metod: 'human' | 'grym' (avrättningsmetoden ett steg, when måste fråga c.sent.death eller hellno/humane/
// public/secret), radsla: ±N (en chock i rädslan som klingar av), straff: […] som i straff.js.
// Fyra grupper: RÄDSLANS KLIMAT (när rädslan stigit), «HELL NO»-METODERNA (omvärlden), DEN HUMANA VÄGEN och TÖVÄDRET.
// Familjespel: inget våld beskrivs, bara samhället, folket och omvärlden.
export const EVENTS = [
  // ======================= RÄDSLANS KLIMAT =======================
  {
    id: 'rd_tomma_gator', icon: '\u{1F319}', weight: 3, cooldown: 500, kind: 'frihet', react: true,
    title: 'GATORNA TÖMS NÄR DET MÖRKNAR',
    text: 'Många vågar inte längre gå ut av rädsla för att bryta mot lagen, avsiktligt eller inte. I {stad} är trottoarerna tomma redan vid sju på kvällen, och bussarna går nästan tomma. En pensionär säger till radion att hon inte vet vilka regler som gäller längre, så hon stannar hellre hemma.',
    when: (c) => c.sent.fearD >= 15 && c.day > 20,
    choices: [
      { text: 'TRYCK UPP EN ENKEL LATHUND OM LAGARNA', cost: { money: 120 }, temp: { qol: 1 }, radsla: -5, griev: -3, tip: 'En folder i varje brevlåda. Några vågar gå ut igen.' },
      { text: 'LUGNA FOLKET I ETT TAL', cost: { pp: 6 }, temp: { approval: 1 }, radsla: -3, tip: 'Orden är vänliga. Straffen är desamma.' },
      { text: 'DET ÄR SÅ DET SKA VARA', temp: { statepower: 1, qol: -2 }, radsla: 4, griev: 3, tip: 'Tomma gator är lugna gator, säger du. Folk hör något annat.' },
    ],
  },
  {
    id: 'rd_tomma_restauranger', icon: '\u{1F37D}\u{FE0F}', weight: 2, cooldown: 600, kind: 'ekonomi',
    title: 'RESTAURANGERNA STÅR TOMMA',
    text: 'Restaurangerna i {stad} har tappat hälften av gästerna. Ingen vill sitta vid ett fönsterbord och prata högt längre, och få vågar ta ett glas vin om det skulle räknas som ett brott på vägen hem. Branschförbundet ber om stöd innan hundratals krogar slår igen.',
    when: (c) => c.sent.fearD >= 15 && c.day > 30,
    choices: [
      { text: 'GE KROGARNA ETT KRISSTÖD', cost: { money: 300 }, temp: { gdp: 1 }, ind: { unemp: -0.3 }, tip: 'Borden dukas fortfarande. Gästerna dröjer.' },
      { text: 'MILDRA DET STRÄNGASTE STRAFFET', straff: ['hardast', 'mildra'], radsla: -6, temp: { approval: 1 }, tip: 'Ett steg tillbaka. Några bord fylls igen.' },
      { text: 'MARKNADEN FÅR SKÖTA SIG SJÄLV', temp: { gdp: -1 }, ind: { unemp: 0.4, gdpgrowth: -0.3 }, griev: 3, tip: 'Hundratals krogar stänger. Kockarna söker andra jobb.' },
    ],
  },
  {
    id: 'rd_viskningar', icon: '\u{1F92B}', weight: 2, cooldown: 600, kind: 'frihet',
    title: 'ETT LAND SOM VISKAR',
    text: 'En sociolog i {huvudstad} har mätt ljudnivån på caféer och spårvagnar. Den har sjunkit med en tredjedel på ett år. Folk viskar, byter ämne när någon går förbi och lägger telefonen i ett annat rum innan de pratar politik. Studien har delats i hela världen.',
    when: (c) => c.sent.fearD >= 15 && c.day > 40,
    choices: [
      { text: 'BJUD IN SOCIOLOGEN TILL ETT SAMTAL', cost: { pp: 5 }, temp: { freedom: 1 }, radsla: -4, tip: 'Hon är nervös. Du lyssnar. Det blir en nyhet i sig.' },
      { text: 'KALLA STUDIEN OVETENSKAPLIG', temp: { approval: -1 }, ind: { trustgov: -2 }, tip: 'Forskare i tolv länder skriver under ett svar.' },
      { text: 'DRA IN FORSKNINGSANSLAGET', temp: { research: -1, statepower: 1 }, radsla: 5, griev: 4, rel: -2, tip: 'Nu viskar forskarna också.' },
    ],
  },
  {
    id: 'rd_sjalvcensur', icon: '\u{1F4D5}', weight: 2, cooldown: 700, kind: 'frihet',
    title: 'FÖRLAGEN DRAR IN BÖCKER',
    text: 'Tre stora förlag har skjutit upp böcker som redan var tryckta. Ingen har förbjudit dem, men förläggarna vågar inte chansa. En deckarförfattare har skrivit om sitt slut så att mördaren blir förlåten i stället för dömd. Kritikerna kallar det rädslans litteratur.',
    when: (c) => c.sent.fearD >= 15 && c.day > 30,
    choices: [
      { text: 'LOVA ATT INGEN BOK SKA STRAFFAS', cost: { pp: 8 }, temp: { freedom: 2 }, radsla: -4, ind: { pressfree: 2 }, tip: 'Böckerna kommer ut. En del författare tror dig inte.' },
      { text: 'TYSTNAD ÄR OCKSÅ ETT SVAR', temp: { freedom: -1 }, ind: { pressfree: -2 }, tip: 'Hyllorna i bokhandeln blir tunnare.' },
      { text: 'INFÖR EN STATLIG GRANSKNING AV BÖCKER', temp: { freedom: -3, statepower: 2 }, radsla: 6, griev: 5, ind: { pressfree: -5 }, rel: -2, tip: 'Nu behöver ingen gissa längre vad som gäller.' },
    ],
  },
  {
    id: 'rd_barnen_radda', icon: '\u{1F9F8}', weight: 2, cooldown: 700, kind: 'trygghet', react: true,
    title: 'BARNEN ÄR RÄDDA',
    text: 'Skolsköterskorna i {stad} larmar. Allt fler barn har mardrömmar om att mamma eller pappa ska göra något fel och tas ifrån dem. En lärare berättar att en sjuåring frågade om det är olagligt att glömma sina läxor. Föräldrarna vet inte vad de ska svara.',
    when: (c) => c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'FLER SKOLPSYKOLOGER', cost: { money: 200 }, temp: { welfare: 1, qol: 1 }, radsla: -3, tip: 'Barnen får någon att prata med. Mardrömmarna dröjer.' },
      { text: 'MILDRA ETT STRAFF — FÖR BARNENS SKULL', straff: ['hardast', 'mildra'], radsla: -8, temp: { approval: 2, statepower: -1 }, tip: 'Du säger det rakt ut i ett tal. Föräldrarna minns det.' },
      { text: 'BARN MÅ LÄRA SIG RESPEKT', temp: { qol: -2 }, ind: { happiness: -0.2 }, griev: 5, radsla: 3, tip: 'Klassrummen blir mycket tysta.' },
    ],
  },
  {
    id: 'rd_turister_avbokar', icon: '\u{2708}\u{FE0F}', weight: 2, cooldown: 600, kind: 'ekonomi',
    title: 'TURISTERNA AVBOKAR',
    text: 'Resebyråerna i grannländerna har slutat sälja resor till {rike}. Guideböckerna har fått en ny ruta på första sidan: «Var mycket försiktig med lokala lagar, även små misstag kan straffas hårt.» Hotellen i {huvudstad} har var tredje säng tom.',
    when: (c) => c.sent.fearD >= 15 && c.day > 30,
    choices: [
      { text: 'EN KAMPANJ: VÄLKOMNA TILL {RIKE}', cost: { money: 250 }, ind: { tourists: 5 }, tip: 'Glada bilder i utländska tidningar. Guideböckerna står kvar.' },
      { text: 'UNDANTA TURISTER FRÅN DE HÅRDA STRAFFEN', cost: { pp: 10 }, ind: { tourists: 8 }, temp: { approval: -1 }, tip: 'Hotellen jublar. Folket undrar varför de själva inte är undantagna.' },
      { text: 'VI BEHÖVER INGA TURISTER', ind: { tourists: -12 }, temp: { gdp: -1 }, tip: 'Tomma hotell, tomma stränder.' },
    ],
  },
  {
    id: 'rd_svart_humor', icon: '\u{1F3AD}', weight: 2, cooldown: 600, kind: 'frihet',
    title: 'SKÄMTEN SOM GÅR FRÅN MUN TILL MUN',
    text: 'Ett skämt sprids i hela {rike}: «Vad är skillnaden mellan en optimist och en pessimist? Optimisten tror att det kan bli värre.» Ingen vet vem som hittade på det, och ingen säger det högt. En ståuppkomiker i {stad} drog det på scen och hela salongen höll andan innan de skrattade.',
    when: (c) => c.sent.fearD >= 15 && c.day > 25,
    choices: [
      { text: 'SKRATTA MED — BERÄTTA ETT SJÄLV', cost: { pp: 4 }, temp: { approval: 2 }, radsla: -4, tip: 'Folk blir förvånade. Ledaren har humor, trots allt.' },
      { text: 'LÅTSAS INTE HÖRA', temp: { stability: -1 }, tip: 'Skämten blir fler och vassare.' },
      { text: 'ÅTALA KOMIKERN', temp: { freedom: -2, statepower: 1 }, radsla: 7, griev: 6, rel: -2, tip: 'Rättegången blir landets mest sedda föreställning.' },
    ],
  },
  {
    id: 'rd_grannar_anger', icon: '\u{1F441}\u{FE0F}', weight: 2, cooldown: 700, kind: 'frihet', react: true,
    title: 'GRANNARNA ANGER VARANDRA',
    text: 'Polisens tipslinje tar emot tio gånger fler samtal än förra året. De flesta handlar om ingenting: en granne som spelar musik, en kollega som skämtade om regeringen. Folk anmäler hellre först än riskerar att själva bli anmälda. Polisen hinner inte med de riktiga brotten.',
    when: (c) => c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'STÄNG DEN ANONYMA TIPSLINJEN', temp: { statepower: -1, freedom: 1 }, radsla: -6, ind: { clearance: 1 }, tip: 'Polisen kan ägna sig åt brott igen. Grannarna hälsar försiktigt.' },
      { text: 'STRAFFA FALSKA ANMÄLNINGAR', cost: { pp: 8 }, ind: { clearance: 2 }, radsla: -2, tip: 'Samtalen halveras. Misstron ligger kvar.' },
      { text: 'BELÖNA TIPSEN', cost: { money: 150 }, temp: { statepower: 2, stability: -1 }, radsla: 8, griev: 6, ind: { clearance: -2 }, tip: 'Alla bevakar alla. Ingen litar på någon.' },
    ],
  },
  {
    id: 'rd_hjarnflykt', icon: '\u{1F393}', weight: 2, cooldown: 700, kind: 'ekonomi',
    title: 'FORSKARNA LÄMNAR LANDET',
    text: 'Universitetet i {huvudstad} har förlorat fyrtio professorer på ett halvår. De flesta har flyttat till universitet utomlands som gärna tar emot dem. En av dem skriver i ett avskedsbrev att hon inte kan forska i ett land där man är rädd för att ställa fel fråga.',
    when: (c) => c.sent.fearD >= 30 && c.day > 60,
    choices: [
      { text: 'HÖJ LÖNERNA FÖR DEM SOM STANNAR', cost: { money: 350 }, temp: { research: 1 }, tip: 'Pengar hjälper. Rädslan finns kvar.' },
      { text: 'GARANTERA AKADEMISK FRIHET I LAG', cost: { pp: 12 }, temp: { research: 2, freedom: 1 }, radsla: -5, tip: 'Några professorer stannar. Två kommer tillbaka.' },
      { text: 'LÅT DEM GÅ', temp: { research: -3 }, perm: { research: -1 }, tip: 'Laboratorierna står tomma. Andra länder tackar.' },
    ],
  },
  {
    id: 'rd_konstnaren_flyr', icon: '\u{1F3A8}', weight: 2, cooldown: 900, kind: 'identitet', react: true,
    title: 'LANDETS STÖRSTA KONSTNÄR FLYR',
    text: 'Den mest älskade konstnären i {rike} har lämnat landet mitt i natten. Från en flygplats utomlands säger hon att hon inte kunde måla längre, eftersom varje penseldrag kändes som ett vittnesmål. Hennes tavlor hänger på museer i hela världen, och nu vet alla varför hon åkte.',
    when: (c) => c.sent.fearD >= 30 && c.day > 50,
    choices: [
      { text: 'BE HENNE KOMMA HEM — MED ETT LÖFTE', cost: { pp: 10 }, radsla: -4, rel: 2, temp: { approval: 1 }, tip: 'Hon svarar att hon ska tänka på saken. Det är mer än ingenting.' },
      { text: 'TA NER HENNES TAVLOR FRÅN MUSEERNA', temp: { statepower: 1, approval: -2 }, radsla: 5, griev: 5, rel: -3, tip: 'Tomma väggar. Folk minns vad som hängde där.' },
      { text: 'INGEN KOMMENTAR', temp: { stability: -1 }, rel: -1, tip: 'Hennes intervju visas i hundra länder.' },
    ],
  },
  {
    id: 'rd_nattlivet_dor', icon: '\u{1F303}', weight: 2, cooldown: 600, kind: 'ekonomi',
    title: 'NATTLIVET HAR DÖTT',
    text: 'Klubbarna, biograferna och konsertlokalerna i {stad} har förlorat sina kvällsgäster. Folk tar sig hem innan det blir mörkt och undviker allt som kan se misstänkt ut. Musiker säger att de spelar för tomma salonger, och taxichaufförerna har ingen att köra efter tio.',
    when: (c) => c.sent.fearD >= 15 && c.day > 30,
    choices: [
      { text: 'STÖD KULTURLIVET MED PENGAR', cost: { money: 200 }, temp: { qol: 1 }, ind: { happiness: 0.1 }, tip: 'Konserterna blir gratis. Salongerna fylls till hälften.' },
      { text: 'ARRANGERA EN STOR GRATISKONSERT', cost: { money: 120, pp: 4 }, radsla: -4, temp: { approval: 1 }, tip: 'Tusentals kommer. Många går hem före sista låten.' },
      { text: 'INFÖR UTEGÅNGSFÖRBUD ÄNDÅ', temp: { statepower: 2, qol: -2, gdp: -1 }, radsla: 6, griev: 6, ind: { unemp: 0.3 }, tip: 'Det som redan var tomt blir förbjudet.' },
    ],
  },
  {
    id: 'rd_handeln_faller', icon: '\u{1F6D2}', weight: 2, cooldown: 600, kind: 'ekonomi',
    title: 'HANDELN RASAR',
    text: 'Butikerna säljer mindre för tredje månaden i rad. Ekonomerna kallar det rädslosparande: folk köper bara det de måste och lägger resten i madrassen, ifall något skulle hända. Köpcentrumen i {stad} ekar tomma, och detaljhandeln varslar personal.',
    when: (c) => c.sent.fearD >= 15 && c.day > 45,
    choices: [
      { text: 'SÄNK MOMSEN TILLFÄLLIGT', cost: { money: 300 }, temp: { gdp: 1 }, ind: { gdpgrowth: 0.3 }, tip: 'Kassorna piper lite oftare.' },
      { text: 'LUGNA FOLK MED ETT TYDLIGT BESKED', cost: { pp: 6 }, radsla: -4, ind: { gdpgrowth: 0.2 }, tip: 'Det lugnar. Lite.' },
      { text: 'SPARSAMHET ÄR EN DYGD', temp: { gdp: -2 }, ind: { gdpgrowth: -0.5, unemp: 0.4 }, griev: 4, tip: 'Hundratals butiker stänger.' },
    ],
  },
  {
    id: 'rd_kyrkan_predikar', icon: '\u{1F54A}\u{FE0F}', weight: 2, cooldown: 700, kind: 'frihet',
    title: 'PREDIKAN OM BARMHÄRTIGHET',
    text: 'I katedralen i {huvudstad} och i stadens största moské predikade de på samma dag om samma sak: barmhärtighet. Ingen nämnde regeringen vid namn, men alla förstod. Kyrkorna och moskéerna har aldrig varit så fulla, och folk sitter tysta länge efteråt.',
    when: (c) => c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'TACKA TROSLEDARNA OFFENTLIGT', cost: { pp: 5 }, temp: { stability: 1, approval: 1 }, radsla: -3, tip: 'Du sitter längst bak vid nästa gudstjänst. Folk ser det.' },
      { text: 'LYSSNA, MEN ÄNDRA INGENTING', temp: { approval: -1 }, tip: 'Predikningarna fortsätter. De blir tydligare.' },
      { text: 'VARNA PRÄSTERNA ATT HÅLLA SIG TILL TRON', temp: { freedom: -2, statepower: 1 }, radsla: 6, griev: 6, rel: -2, tip: 'Nästa söndag kommer ännu fler.' },
    ],
  },
  {
    id: 'rd_lakare_vagrar', icon: '\u{1FA7A}', weight: 2, cooldown: 800, kind: 'frihet',
    title: 'LÄKARNA VÄGRAR DELTA',
    text: 'Läkarförbundet har beslutat att ingen medlem får medverka vid en avrättning, inte ens för att konstatera att den är över. Förbundet säger att en läkares uppgift är att rädda liv och inget annat. Fängelserna står nu utan läkare, och justitieministern vill att du agerar.',
    when: (c) => c.sent.death >= 1 && c.sent.fearD >= 15 && c.day > 20,
    choices: [
      { text: 'RESPEKTERA LÄKARNAS ED', temp: { statepower: -1 }, rel: 2, ind: { trustgov: 1 }, tip: 'Förbundet tackar. Domarna verkställs ändå, utan dem.' },
      { text: 'AVSKAFFA DÖDSSTRAFFET FÖR ETT BROTT', straff: ['death', 'mildra'], radsla: -6, rel: 4, temp: { approval: 1, statepower: -1 }, tip: 'Läkarna hälsar beslutet. Ett straff mindre att verkställa.' },
      { text: 'TVINGA DEM — ANNARS FÖRLORAR DE LEGITIMATIONEN', temp: { welfare: -2, statepower: 2 }, radsla: 5, griev: 6, rel: -4, tip: 'Hundratals läkare säger upp sig. Köerna på sjukhusen växer.' },
    ],
  },
  {
    id: 'rd_bodeln_slutar', icon: '\u{1F6AA}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'BÖDELN HAR SAGT UPP SIG',
    text: 'Mannen som i tolv år verkställt statens dödsdomar har lämnat in sin uppsägning. I ett kort brev skriver han att han inte längre kan sova, och att han inte vill att hans barnbarn ska veta vad han arbetat med. Brevet har läckt ut, och ingen har sökt hans tjänst.',
    when: (c) => c.sent.death >= 1 && c.sent.fearD >= 15 && c.day > 40,
    choices: [
      { text: 'INFÖR ETT MORATORIUM TILLS VIDARE', straff: ['death', 'mildra'], radsla: -6, rel: 3, temp: { statepower: -1 }, tip: 'Ingen tjänst att tillsätta. Domarna blir livstid.' },
      { text: 'TACKA HONOM OCH LÅT HONOM GÅ', temp: { stability: -1 }, next: 'rd_bodeln_bok', tip: 'Han flyttar till landet. Han har mycket att berätta.' },
      { text: 'DUBBLA LÖNEN FÖR EN EFTERTRÄDARE', cost: { money: 100 }, temp: { statepower: 1 }, radsla: 3, rel: -1, tip: 'Till slut söker någon. Folk undrar vem.' },
    ],
  },
  {
    id: 'rd_bodeln_bok', icon: '\u{1F4D6}', chain: true, kind: 'frihet',
    title: 'BÖDELNS BOK',
    text: 'Den förre bödeln har skrivit en bok. Han beskriver inte avrättningarna, bara tystnaden efteråt: korridorerna, kollegorna som slutade prata med varandra, familjerna som väntade utanför. Boken har blivit den mest sålda i landets historia, och den översätts till trettio språk.',
    choices: [
      { text: 'LÄS DEN — OCH SÄG ATT DEN TRÄFFADE DIG', cost: { pp: 6 }, radsla: -5, temp: { approval: 2 }, rel: 2, tip: 'Du citerar ett kapitel i riksdagen. Ingen hade väntat sig det.' },
      { text: 'SVARA INTE', temp: { stability: -1 }, rel: -1, tip: 'Boken säljer ändå. Varje bokhandel har ett eget bord.' },
      { text: 'FÖRBJUD BOKEN', temp: { freedom: -3, statepower: 1 }, radsla: 6, griev: 7, rel: -4, ind: { pressfree: -3 }, tip: 'Den sprids i kopior. Förbudet blir dess bästa reklam.' },
    ],
  },
  {
    id: 'rd_oskyldigt_domd', icon: '\u{1F50E}', weight: 2, cooldown: 900, kind: 'trygghet', react: true,
    title: 'EN OSKYLDIG DÖMDES',
    text: 'En ung kvinna i {stad} har suttit fängslad i två år för ett brott hon inte begått. Ett nytt vittne har trätt fram och den verkliga gärningsmannen har erkänt. Hon var dömd till landets hårdaste straff. Hennes mamma står utanför regeringshuset med en skylt: «Vem mer?»',
    when: (c) => c.sent.death >= 1 && c.sent.fearD >= 15 && c.day > 60,
    choices: [
      { text: 'FRIGE HENNE OCH BE OM URSÄKT', cost: { pp: 8 }, radsla: -5, temp: { approval: 1 }, ind: { trustgov: 2 }, next: 'rd_oskyldig_utredning', tip: 'En ursäkt i direktsändning. Och en fråga som inte går bort.' },
      { text: 'AVSKAFFA DÖDSSTRAFFET FÖR BROTTET', straff: ['death', 'mildra'], radsla: -7, rel: 4, temp: { statepower: -1 }, tip: 'Ett misstag som inte kan göras om ska inte kunna göras alls.' },
      { text: 'DOMSTOLEN HAR SAGT SITT', temp: { approval: -3, stability: -1 }, griev: 8, radsla: 4, ind: { trustgov: -4 }, tip: 'Hon frias till slut av en högre instans. Utan din hjälp.' },
    ],
  },
  {
    id: 'rd_oskyldig_utredning', icon: '\u{1F4C2}', chain: true, kind: 'trygghet',
    title: 'GRANSKNINGEN AV GAMLA DOMAR',
    text: 'Efter fallet med den oskyldigt dömda kvinnan har juristerna gått igenom hundra gamla domar. I elva av dem är bevisen så svaga att de aldrig borde ha fällt någon. Rapporten är klar, och den kommer att läsas av hela landet.',
    choices: [
      { text: 'GE ALLA ELVA EN NY RÄTTEGÅNG', cost: { money: 150, pp: 6 }, radsla: -6, ind: { trustgov: 3, policetrust: 2 }, tip: 'Fyra frias. Rättssystemet ser lite mer rättvist ut.' },
      { text: 'MILDRA DET HÅRDASTE STRAFFET', straff: ['hardast', 'mildra'], radsla: -5, temp: { approval: 1 }, tip: 'Ingen ska kunna straffas för hårt på för lite.' },
      { text: 'SEKRETESSBELÄGG RAPPORTEN', temp: { freedom: -2, statepower: 1 }, radsla: 4, griev: 6, ind: { trustgov: -3 }, tip: 'Rapporten läcker inom en vecka.' },
    ],
  },
  {
    id: 'rd_turist_gripen', icon: '\u{1F9F3}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'TURIST GRIPEN FÖR EN STRÖSAK',
    text: 'En ung turist från {granne} har gripits i {huvudstad} för att ha plockat en blomma i en park. Enligt de nya straffen kan det ge flera års fängelse. Hans familj gråter i tv-studion hemma, och hans regering har kallat upp vår ambassadör. Världen följer fallet timme för timme.',
    when: (c) => c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'SLÄPP HONOM OCH SKICKA HEM HONOM', rel: 3, temp: { statepower: -1 }, ind: { tourists: 3 }, tip: 'Han landar hemma med en blomma i handen. Bilden blir ikonisk.' },
      { text: 'BENÅDA HONOM — OCH MILDRA STRAFFET', straff: ['mildast', 'mildra'], rel: 5, radsla: -5, temp: { statepower: -1 }, tip: 'Ingen turist ska behöva vara rädd för en park.' },
      { text: 'LAGEN GÄLLER ALLA', rel: -8, temp: { statepower: 2 }, ind: { tourists: -15 }, radsla: 4, tip: 'Grannlandet avråder från alla resor. Parkerna står tomma.' },
    ],
  },
  {
    id: 'rd_motstand', icon: '\u{1F4DC}', weight: 2, cooldown: 800, kind: 'frihet',
    title: 'FLYGBLAD I NATTEN',
    text: 'Varje morgon ligger det nya flygblad på trapporna i {stad}. De är handskrivna och kopierade, och de säger samma sak: «Vi är inte rädda.» Ingen vet vem som skriver dem. På några dagar har orden målats på väggar i tio städer. Säkerhetspolisen vill ha fria händer.',
    when: (c) => c.sent.fearD >= 50 && c.day > 30,
    choices: [
      { text: 'LÅT DEM HÅLLAS — LYSSNA PÅ VAD DE SÄGER', temp: { statepower: -1, freedom: 1 }, radsla: -6, next: 'rd_motstand_vaxer', tip: 'Flygbladen blir fler. Men de blir också mindre arga.' },
      { text: 'MILDRA DET MEST HATADE STRAFFET', straff: ['hardast', 'mildra'], radsla: -8, temp: { approval: 2, statepower: -1 }, tip: 'Nästa morgons flygblad säger: «Det räcker inte. Men det är en början.»' },
      { text: 'GE SÄKERHETSPOLISEN FRIA HÄNDER', cost: { pp: 10 }, temp: { statepower: 3, freedom: -3, unrest: 2 }, radsla: 10, griev: 8, rel: -3, tip: 'Tre skrivare grips. Hundra nya tar deras plats.' },
    ],
  },
  {
    id: 'rd_motstand_vaxer', icon: '\u{1F56F}\u{FE0F}', chain: true, kind: 'frihet',
    title: 'TYST MARSCH MED LJUS',
    text: 'Det som började med flygblad har blivit en rörelse. I kväll gick tiotusentals människor genom {huvudstad} med tända ljus, helt tysta. Ingen skrek slagord, ingen bar plakat. När de kom fram till regeringshuset ställde de ner ljusen på trappan och gick hem.',
    choices: [
      { text: 'GÅ UT OCH TA EMOT DEM', cost: { pp: 8 }, radsla: -8, temp: { approval: 3, stability: 1 }, rel: 3, tip: 'Du står på trappan bland ljusen. Det blir kvällens bild i hela världen.' },
      { text: 'LÅT LJUSEN BRINNA UT', temp: { stability: -1 }, ind: { protests: 20 }, tip: 'Nästa vecka kommer dubbelt så många.' },
      { text: 'SKINGRA MARSCHEN', temp: { statepower: 2, freedom: -3, unrest: 4 }, radsla: 10, griev: 10, rel: -6, ind: { protests: 40 }, tip: 'Ljusen släcks. Bilderna av dem gör det inte.' },
    ],
  },
  {
    id: 'rd_journalister', icon: '\u{1F4F8}', weight: 2, cooldown: 800, kind: 'frihet',
    title: 'UTLÄNDSKA REPORTRAR ANLÄNDER',
    text: 'Ett tjugotal utländska journalister har landat i {huvudstad} för att skriva om rädslan i {rike}. De vill tala med vanligt folk, men de flesta vägrar svara eller ber att få vara anonyma. En reporter sammanfattar: «Det mest talande är tystnaden.»',
    when: (c) => c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'LÅT DEM ARBETA FRITT', demo: [5, 10], radsla: -3, rel: 3, ind: { pressfree: 2 }, next: 'rd_dokumentaren', tip: 'De reser runt i landet. Det de hittar blir en film.' },
      { text: 'GE DEM EN GUIDAD TUR', cost: { pp: 6 }, rel: 1, tip: 'Leende bönder och rena gator. Reportrarna ser igenom det.' },
      { text: 'UTVISA DEM ALLA', demo: [0, 6], temp: { statepower: 1, freedom: -2 }, radsla: 5, rel: -6, ind: { pressfree: -4 }, tip: 'Flyget hem blir en nyhet i sig.' },
      { text: 'IGNORERA DEM', temp: { stability: -1 }, rel: -1, tip: 'De skriver ändå. Utan dina svar.' },
    ],
  },
  {
    id: 'rd_dokumentaren', icon: '\u{1F3AC}', chain: true, kind: 'frihet',
    title: 'DOKUMENTÄREN OM RÄDSLAN',
    text: 'Dokumentären heter «Landet som viskar» och har visats i hundra länder. Den visar inga avrättningar, bara ansikten: en lärare som inte vågar undervisa i historia, en bagare som stänger tidigt, ett barn som frågar om pappa kommer hem. Den har vunnit ett stort filmpris.',
    choices: [
      { text: 'VISA DEN I STATENS TV', cost: { pp: 10 }, radsla: -7, temp: { freedom: 2, approval: 1 }, rel: 3, tip: 'Hela landet ser den samma kväll. Dagen efter pratar folk lite högre.' },
      { text: 'KALLA DEN PROPAGANDA', temp: { approval: -1 }, rel: -2, tip: 'Den laddas ner miljontals gånger ändå.' },
      { text: 'BLOCKERA DEN PÅ NÄTET', temp: { freedom: -2, statepower: 1 }, radsla: 4, griev: 5, ind: { pressfree: -3 }, tip: 'Ungdomarna hittar vägar runt spärren på en kväll.' },
    ],
  },
  {
    id: 'rd_utvandring', icon: '\u{1F6C2}', weight: 2, cooldown: 700, kind: 'migration',
    title: 'KÖERNA TILL PASSKONTORET',
    text: 'Köerna utanför passkontoret i {huvudstad} ringlar runt kvarteret. Unga familjer, sjuksköterskor och ingenjörer vill ut, och många har redan fått jobb utomlands. Grannländerna har öppnat särskilda kontor för att ta emot de mest efterfrågade. Arbetsgivarna larmar om brist.',
    when: (c) => c.sent.fearD >= 30 && c.day > 45,
    choices: [
      { text: 'GE DE UNGA SKÄL ATT STANNA', cost: { money: 300 }, temp: { qol: 1 }, radsla: -3, tip: 'Startbidrag och bostäder. Några stannar.' },
      { text: 'MILDRA STRAFFEN — DET ÄR DET DE FLYR', straff: ['hardast', 'mildra'], radsla: -7, temp: { approval: 1, statepower: -1 }, tip: 'Köerna krymper. Inte över en natt.' },
      { text: 'LÅT DEM ÅKA', temp: { gdp: -1, manpower: -2 }, ind: { unemp: -0.2 }, tip: 'De som stannar är de som inte har någonstans att ta vägen.' },
      { text: 'INFÖR UTRESEVISUM', demo: [0, 5], temp: { freedom: -4, statepower: 2 }, radsla: 8, griev: 10, rel: -5, tip: 'Gränsen stängs utåt. Ett land blir ett väntrum.' },
    ],
  },
  {
    id: 'rd_tystnad_pa_jobbet', icon: '\u{1F3ED}', weight: 2, cooldown: 700, kind: 'ekonomi',
    title: 'INGEN VÅGAR SÄGA IFRÅN',
    text: 'En stor olycka i en fabrik i {stad} hade kunnat undvikas. Tre arbetare hade sett felet i maskinen, men ingen vågade säga något till chefen, av rädsla för att få skulden. Ekonomer varnar för att tystnaden kostar mer än någon räknat med: fel som döljs blir dyra fel.',
    when: (c) => c.sent.fearD >= 15 && c.day > 40,
    choices: [
      { text: 'SKYDDA DEN SOM SLÅR LARM I LAG', cost: { pp: 8 }, temp: { factory: 1 }, radsla: -4, tip: 'Det första larmet kommer redan nästa vecka. Och det stämmer.' },
      { text: 'SKICKA INSPEKTÖRER', cost: { money: 150 }, temp: { factory: 1 }, tip: 'Inspektörerna hittar fel. Arbetarna säger fortfarande ingenting.' },
      { text: 'STRAFFA ARBETARNA SOM TEG', temp: { factory: -2, statepower: 1 }, radsla: 6, griev: 7, tip: 'Nu döljer alla allt ännu bättre.' },
    ],
  },
  {
    id: 'rd_tyst_lakare', icon: '\u{1F3E5}', weight: 2, cooldown: 800, kind: 'valfard',
    title: 'FOLK UNDVIKER SJUKHUSEN',
    text: 'Vårdcentralerna i {stad} får allt färre besök, men folk är inte friskare. Ett rykte säger att läkarna måste rapportera vad patienterna berättar. Det stämmer inte, men ingen chansar. Sjuksköterskor möter patienter som kommer alldeles för sent, för att de var rädda.',
    when: (c) => c.sent.fearD >= 50 && c.day > 30,
    choices: [
      { text: 'GARANTERA TYSTNADSPLIKTEN I LAG', cost: { pp: 8 }, temp: { welfare: 1, qol: 1 }, radsla: -5, tip: 'Väntrummen fylls sakta igen.' },
      { text: 'EN INFORMATIONSKAMPANJ', cost: { money: 120 }, temp: { welfare: 1 }, radsla: -2, tip: 'Affischerna säger rätt sak. Alla tror inte på dem.' },
      { text: 'DET ÄR FOLKS EGET VAL', temp: { qol: -3, welfare: -1 }, ind: { life: -0.2 }, griev: 5, tip: 'Sjukdomar som kunde ha botats upptäcks för sent.' },
    ],
  },
  {
    id: 'rd_inga_vittnen', icon: '\u{1F46E}', weight: 2, cooldown: 700, kind: 'trygghet',
    title: 'INGEN VILL VITTNA',
    text: 'Polisen i {stad} löser färre brott än någonsin. Vittnena vägrar prata, eftersom de är rädda att själva hamna i förhör om de sett något de inte borde. En kommissarie säger: «Vi har aldrig haft hårdare straff, och vi har aldrig haft det svårare att fälla någon.»',
    when: (c) => c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'ANONYMT VITTNESSKYDD', cost: { money: 200 }, ind: { clearance: 2, murdersolved: 3 }, radsla: -2, tip: 'Några vittnen vågar ringa. Det räcker en bit.' },
      { text: 'MILDRA STRAFFEN FÖR SMÅ FÖRSEELSER', straff: ['mildast', 'mildra'], radsla: -6, ind: { clearance: 1, policetrust: 2 }, tip: 'Den som såg något behöver inte vara rädd för sin egen parkeringsbot.' },
      { text: 'TVINGA FOLK ATT VITTNA', temp: { statepower: 1, freedom: -2 }, radsla: 6, griev: 6, ind: { policetrust: -4 }, tip: 'De vittnar. De minns plötsligt ingenting.' },
    ],
  },
  {
    id: 'rd_festerna_installda', icon: '\u{1F389}', weight: 2, cooldown: 700, kind: 'identitet',
    title: 'FESTERNA STÄLLS IN',
    text: 'Bröllop skjuts upp, födelsedagar firas inomhus och stadens sommarfestival i {stad} har ställts in för första gången på femtio år. Arrangörerna säger att ingen vågar samlas i större grupper, ifall det skulle tolkas som något annat än en fest.',
    when: (c) => c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'STATEN BJUDER PÅ EN FOLKFEST', cost: { money: 200 }, temp: { approval: 1, qol: 1 }, radsla: -4, tip: 'Många kommer. De dansar lite försiktigt.' },
      { text: 'LOVA ATT FESTER ALDRIG ÄR BROTT', cost: { pp: 5 }, radsla: -3, temp: { qol: 1 }, tip: 'Det är sorgligt att det behöver sägas. Men det hjälper.' },
      { text: 'KRÄV TILLSTÅND FÖR ALLA SAMMANKOMSTER', temp: { statepower: 2, freedom: -3, qol: -1 }, radsla: 7, griev: 8, tip: 'Nu är det inte längre bara en känsla. Det är en regel.' },
    ],
  },
  {
    id: 'rd_lojalitetsmarke', icon: '\u{1F396}\u{FE0F}', weight: 2, cooldown: 800, kind: 'identitet',
    title: 'ALLA BÄR LOJALITETSMÄRKET',
    text: 'Ingen har beordrat det, men nästan alla i {huvudstad} bär nu ett litet märke med flaggan på kavajslaget. Den som inte gör det får frågor. Fabriken som tillverkar märkena går i treskift. En lärare säger att hon bär två, ifall det ena ramlar av.',
    when: (c) => c.sent.fearD >= 50 && c.day > 30,
    choices: [
      { text: 'SÄG ATT INGEN BEHÖVER BÄRA DET', cost: { pp: 4 }, radsla: -5, temp: { freedom: 1 }, tip: 'Folk tar av sig märkena. Långsamt, och några åt gången.' },
      { text: 'LÅT DET VARA', temp: { statepower: 1 }, idn: { pride: 2 }, tip: 'Det ser ut som stolthet. Det är det inte.' },
      { text: 'GÖR MÄRKET OBLIGATORISKT', temp: { statepower: 2, freedom: -2 }, radsla: 5, griev: 7, rel: -2, tip: 'Det som var rädsla blir lag.' },
    ],
  },
  {
    id: 'rd_dagboken', icon: '\u{1F4D3}', weight: 2, cooldown: 900, kind: 'frihet', react: true,
    title: 'EN TONÅRINGS DAGBOK',
    text: 'En fjortonårig flickas dagbok har publicerats i en utländsk tidning. «Jag är inte rädd för tjuvar», skriver hon. «Jag är rädd för att råka göra något fel och inte ens veta om det.» Texten har lästs upp i parlament i fem länder och delas av miljoner unga i {rike}.',
    when: (c) => c.sent.fearD >= 50 && c.day > 30,
    choices: [
      { text: 'SVARA HENNE I ETT ÖPPET BREV', cost: { pp: 6 }, radsla: -6, temp: { approval: 2 }, rel: 3, tip: 'Brevet är ärligt. Hon svarar att hon vill se det i lagboken.' },
      { text: 'MILDRA ETT STRAFF FÖR DE UNGA', straff: ['mildast', 'mildra'], radsla: -5, temp: { approval: 1 }, tip: 'Unga får en andra chans. Dagboken får ett nytt kapitel.' },
      { text: 'TYSTA NER DET', temp: { freedom: -2 }, radsla: 4, griev: 6, rel: -4, tip: 'Dagboken blir en bok. Boken blir en film.' },
    ],
  },
  {
    id: 'rd_radslans_ar', icon: '\u{1F4C9}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'MÄTNINGEN SOM CHOCKADE',
    text: 'Ett oberoende institut har frågat tiotusen människor i {rike} vad de är mest rädda för. Svaret var inte sjukdom, krig eller fattigdom. Det var staten. Sju av tio säger att de är rädda för att straffas för något de inte visste var förbjudet. Siffran är världens högsta.',
    when: (c) => c.sent.fearD >= 50 && c.day > 60,
    choices: [
      { text: 'ERKÄNN SIFFRAN OCH LOVA ÄNDRING', cost: { pp: 10 }, radsla: -8, temp: { approval: 1, statepower: -1 }, ind: { trustgov: 3 }, tip: 'Det första steget är att säga det högt.' },
      { text: 'FRÅGA HUR MÅNGA SOM KÄNNER SIG TRYGGA', temp: { approval: -1 }, ind: { trustgov: -2 }, tip: 'Rädda människor känner sig inte trygga. Den frågan slår tillbaka.' },
      { text: 'STÄNG INSTITUTET', temp: { freedom: -3, statepower: 2 }, radsla: 7, griev: 8, rel: -4, tip: 'Det sista de mätte blir ihågkommet.' },
    ],
  },
  {
    id: 'rd_borsen_faller', icon: '\u{1F4C9}', weight: 2, cooldown: 700, kind: 'ekonomi',
    title: 'INVESTERARNA DRAR SIG UR',
    text: 'Tre utländska storbolag har pausat sina investeringar i {rike}. De skriver i ett gemensamt uttalande att de inte kan be sin personal att flytta till ett land där man kan straffas hårt för ett misstag. Börsen i {huvudstad} har fallit fem dagar i rad.',
    when: (c) => c.sent.fearD >= 30 && c.day > 60,
    choices: [
      { text: 'LOVA RÄTTSSÄKERHET FÖR FÖRETAGEN', cost: { pp: 10 }, ind: { stockcap: 8 }, radsla: -3, tip: 'Bolagen återkommer — till utländska chefer. De egna är fortfarande rädda.' },
      { text: 'SKATTELÄTTNADER SOM LOCKBETE', cost: { money: 400 }, temp: { gdp: 1 }, ind: { stockcap: 5 }, tip: 'Pengar talar. Men inte alltid högre än rädsla.' },
      { text: 'VI KLARAR OSS UTAN DEM', ind: { stockcap: -12, gdpgrowth: -0.6 }, temp: { gdp: -1 }, tip: 'Kontoren töms. Börsen följer efter.' },
    ],
  },
  {
    id: 'rd_lagboken', icon: '\u{1F4DA}', weight: 2, cooldown: 600, kind: 'frihet',
    title: 'LAGBOKEN ÄR SLUTSÅLD',
    text: 'Lagboken har blivit årets mest sålda bok i {rike}. Folk läser den på bussen, i köket och vid läggdags, för att vara säkra på att de inte bryter mot något av misstag. Förlagen trycker en fickversion. Bibliotekarierna säger att reservationskön är två år lång.',
    when: (c) => c.sent.fearD >= 15 && c.day > 20,
    choices: [
      { text: 'DELA UT EN GRATIS LÄTTLÄST VERSION', cost: { money: 100 }, radsla: -4, temp: { qol: 1 }, ind: { trustgov: 1 }, tip: 'Fem sidor i stället för femhundra. Folk andas ut lite.' },
      { text: 'SKRIV BÖCKERNA I ENKLARE SPRÅK', cost: { pp: 8 }, radsla: -3, ind: { clearance: 1 }, tip: 'Juristerna protesterar. Alla andra är tacksamma.' },
      { text: 'BRA — DÅ HÅLLER DE SIG I SKINNET', temp: { statepower: 1 }, radsla: 2, tip: 'Ett land av amatörjurister. Ingen av dem känner sig säker.' },
    ],
  },
  {
    id: 'rd_tyst_arena', icon: '\u{26BD}', weight: 2, cooldown: 600, kind: 'identitet',
    title: 'DEN TYSTA ARENAN',
    text: 'Derbyt i {stad} spelades inför fullsatta läktare, men det var nästan helt tyst. Ingen sjöng, ingen skrek åt domaren. Ett par supportrar förklarade att man aldrig vet vilka ord som kan räknas som förolämpningar mot staten. Spelarna säger att det var den konstigaste matchen de varit med om.',
    when: (c) => c.sent.fearD >= 15 && c.day > 20,
    choices: [
      { text: 'SÄG ATT LÄKTARNA FÅR SJUNGA FRITT', cost: { pp: 3 }, radsla: -3, temp: { qol: 1 }, tip: 'Nästa match börjar tyst. I andra halvlek kommer sången.' },
      { text: 'GÅ PÅ MATCHEN SJÄLV OCH SJUNG MED', cost: { pp: 5 }, temp: { approval: 2 }, radsla: -2, tip: 'Du sjunger falskt. Läktaren älskar det.' },
      { text: 'BRA MED LUGNA MATCHER', temp: { statepower: 1, qol: -1 }, tip: 'Klubbarna tappar publik. Folk tittar hemma, tyst.' },
    ],
  },
  {
    id: 'rd_mormors_rad', icon: '\u{1F475}', weight: 2, cooldown: 700, kind: 'frihet',
    title: 'DE GAMLA KÄNNER IGEN DET',
    text: 'I ett radioprogram berättar en nittioårig kvinna i {stad} att hon känner igen tystnaden från sin barndom, under en annan regim. «Då lärde vi oss att aldrig säga något viktigt i telefon», säger hon. «Nu lär sig mina barnbarn samma sak.» Programmet har lyssnats på av en miljon.',
    when: (c) => c.sent.fearD >= 30 && c.day > 40,
    choices: [
      { text: 'BESÖK HENNE', cost: { pp: 5 }, radsla: -4, temp: { approval: 1 }, tip: 'Ni dricker kaffe. Hon säger att hon hoppas att du lyssnar.' },
      { text: 'JÄMFÖRELSEN ÄR ORIMLIG', temp: { approval: -2 }, ind: { trustgov: -2 }, tip: 'Hennes barnbarn citerar dig på nätet. Ingen skrattar.' },
      { text: 'DRA IN PROGRAMMET', temp: { freedom: -2, statepower: 1 }, radsla: 5, griev: 6, ind: { pressfree: -3 }, tip: 'Hon hade rätt. Nu vet alla det.' },
    ],
  },
  // ======================= «HELL NO»-METODERNA =======================
  {
    id: 'rd_varldens_avsky', icon: '\u{1F30D}', weight: 3, cooldown: 600, kind: 'frihet', react: true,
    title: 'VÄRLDEN VÄNDER SIG BORT',
    text: 'Sättet som {rike} verkställer sina dödsdomar på har blivit förstasidesnyhet i hela världen. Tolv länder har kallat hem sina ambassadörer, och grannländernas ledare talar om ett land som har tappat sin mänsklighet. Ingen vill längre synas på bild med dig.',
    when: (c) => c.sent.death >= 1 && c.sent.hellno >= 1 && c.day > 15,
    choices: [
      { text: 'BYT TILL EN HUMANARE METOD', metod: 'human', rel: 6, radsla: -6, temp: { statepower: -1 }, tip: 'Ambassadörerna kommer tillbaka, en i taget.' },
      { text: 'AVSKAFFA DÖDSSTRAFFET FÖR ETT BROTT', straff: ['death', 'mildra'], rel: 8, radsla: -6, temp: { statepower: -1, approval: -1 }, tip: 'Världen andas ut. Hemma kallar hårdföra det svaghet.' },
      { text: 'VÅR LAG ÄR VÅR SAK', rel: -6, temp: { statepower: 2 }, radsla: 4, tip: 'Isoleringen blir ett faktum. Landet sluter sig.' },
    ],
  },
  {
    id: 'rd_idrott_bojkott', icon: '\u{1F3C5}', weight: 2, cooldown: 800, kind: 'identitet',
    title: 'MÄSTERSKAPET FLYTTAS',
    text: 'Det internationella förbundet har flyttat mästerskapet som skulle ha spelats i {huvudstad}. Beslutet var enhälligt: inget land som verkställer domar på det sättet ska få stå värd. Arenan som byggdes för miljarder står tom, och landets idrottare får tävla under neutral flagga.',
    when: (c) => c.sent.hellno >= 1 && c.day > 30,
    choices: [
      { text: 'BYT METOD OCH BE OM EN NY CHANS', metod: 'human', cost: { pp: 8 }, rel: 4, radsla: -4, idn: { prestige: 6 }, tip: 'Förbundet lovar att titta på saken till nästa mästerskap.' },
      { text: 'ARRANGERA ETT EGET MÄSTERSKAP', cost: { money: 400 }, idn: { pride: 2 }, rel: -1, tip: 'Fem länder kommer. Ingen av dem är någon idrottsnation.' },
      { text: 'ACCEPTERA BESLUTET', idn: { pride: -3, prestige: -8 }, ind: { tourists: -8 }, tip: 'Idrottarna gråter i tv. Folket gråter med dem.' },
    ],
  },
  {
    id: 'rd_fn_resolution', icon: '\u{1F3DB}\u{FE0F}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'FN FÖRDÖMER {RIKE}',
    text: 'FN:s generalförsamling har med stor majoritet antagit en resolution som fördömer avrättningarna i {rike}. Bara en handfull länder röstade nej. Resolutionen kräver ett omedelbart stopp, och flera länder förbereder riktade sanktioner mot regeringens ledamöter.',
    when: (c) => c.sent.death >= 1 && c.sent.hellno >= 1 && c.sent.fearD >= 30 && c.day > 40,
    choices: [
      { text: 'INFÖR ETT STOPP MEDAN VI UTREDER', straff: ['death', 'mildra'], rel: 10, radsla: -8, temp: { statepower: -2 }, tip: 'Sanktionerna läggs på is. Utredningen tar god tid på sig.' },
      { text: 'BYT TILL EN HUMANARE METOD', metod: 'human', rel: 5, radsla: -4, tip: 'Det räcker inte för FN. Det räcker för en del grannar.' },
      { text: 'LÄMNA SALEN I PROTEST', rel: -8, temp: { statepower: 2 }, idn: { pride: 2 }, tip: 'Hemma hyllas du i statens tv. Utomlands fryses dina ministrars konton.' },
    ],
  },
  {
    id: 'rd_arena_sponsorer', icon: '\u{1F4FA}', weight: 2, cooldown: 800, kind: 'ekonomi',
    title: 'SPONSORERNA LÄMNAR SÄNDNINGARNA',
    text: 'De offentliga avrättningarna sänds i statens tv, och reklampauserna har varit dyra. Nu har alla stora annonsörer dragit sig ur samtidigt. Ett läskföretag skriver att det inte vill förknippas med något sådant, och kanalens intäkter har halverats över en natt.',
    when: (c) => c.sent.public >= 1 && c.day > 20,
    choices: [
      { text: 'SLUTA SÄNDA — GÖR DET INOMHUS', metod: 'human', rel: 4, radsla: -5, temp: { statepower: -1 }, tip: 'Kamerorna packas ihop. Annonsörerna kommer tillbaka.' },
      { text: 'STATEN BETALAR SÄNDNINGARNA', cost: { money: 250 }, temp: { statepower: 1 }, rel: -2, next: 'rd_arena_tomma_laktare', tip: 'Sändningarna fortsätter. Frågan är vem som tittar.' },
      { text: 'STRUNTA I REKLAMEN', temp: { income: -1 }, rel: -2, next: 'rd_arena_tomma_laktare', tip: 'Kanalen sänder utan pauser. Det blir långa kvällar.' },
    ],
  },
  {
    id: 'rd_arena_tomma_laktare', icon: '\u{1F3DF}\u{FE0F}', chain: true, kind: 'frihet',
    title: 'DE TOMMA LÄKTARNA',
    text: 'Arenan har tiotusen platser, men på senaste sändningen satt bara några hundra där, de flesta utkommenderade tjänstemän. Tittarsiffrorna har rasat. Folk stänger av tv:n i protest, och i bostadsområdena i {stad} har någon satt upp lappar: «Vi tittar inte.»',
    choices: [
      { text: 'LÄGG NER SÄNDNINGARNA', metod: 'human', rel: 5, radsla: -6, temp: { approval: 2, statepower: -1 }, tip: 'Den sista sändningen visar ett tomt torg. Det säger allt.' },
      { text: 'GÖR NÄRVARON OBLIGATORISK', temp: { statepower: 2, freedom: -3 }, radsla: 10, griev: 12, rel: -6, ind: { happiness: -0.3 }, tip: 'Läktarna fylls. Ingen tittar upp.' },
      { text: 'LÅT DET RINNA UT I SANDEN', temp: { stability: -1 }, tip: 'Sändningarna fortsätter för tomma stolar.' },
    ],
  },
  {
    id: 'rd_folkmassan_vander', icon: '\u{1F6B6}', weight: 2, cooldown: 800, kind: 'frihet', react: true,
    title: 'FOLKMASSAN VÄNDE SIG OM',
    text: 'Vid den senaste offentliga avrättningen på torget i {stad} hände något ingen hade väntat sig. När domen lästes upp vände hela folkmassan ryggen åt schavotten, tusentals människor på en gång, och gick därifrån under tystnad. Bilden har spridits i hela världen.',
    when: (c) => c.sent.public >= 1 && c.day > 20,
    choices: [
      { text: 'FLYTTA BORT DET FRÅN TORGEN', metod: 'human', radsla: -6, rel: 4, temp: { approval: 2, statepower: -1 }, tip: 'Torget blir ett torg igen. Folk minns dagen de vände sig om.' },
      { text: 'LÅTSAS ATT INGET HÄNDE', temp: { stability: -2 }, ind: { protests: 25 }, tip: 'Det händer igen. Och igen.' },
      { text: 'GRIP DE SOM GICK FÖRST', temp: { statepower: 2, freedom: -3, unrest: 3 }, radsla: 9, griev: 12, rel: -5, tip: 'Ingen vänder sig om nästa gång. Ingen kommer heller.' },
    ],
  },
  {
    id: 'rd_forsvunnas_modrar', icon: '\u{1F9E3}', weight: 3, cooldown: 700, kind: 'frihet', react: true,
    title: 'MÖDRARNA PÅ TORGET',
    text: 'Varje torsdag står en grupp mödrar på torget i {huvudstad} med fotografier av sina barn. De säger ingenting. De vill bara veta var deras söner och döttrar finns, som dömdes och sedan aldrig hördes av igen. Gruppen var tolv första veckan. I dag är de flera hundra.',
    when: (c) => c.sent.secret >= 1 && c.day > 20,
    choices: [
      { text: 'ÖPPNA REGISTREN — BERÄTTA VAD SOM HÄNT', cost: { pp: 12 }, metod: 'human', radsla: -10, rel: 6, temp: { approval: 1, statepower: -2 }, tip: 'Sanningen är svår att höra. Den är svårare att leva utan.' },
      { text: 'LÅT DEM STÅ', temp: { stability: -1 }, rel: -2, ind: { protests: 15 }, tip: 'Torsdagarna blir en institution. Världen kommer och tittar.' },
      { text: 'FÖRBJUD SAMLINGEN', temp: { statepower: 2, freedom: -3 }, radsla: 8, griev: 12, rel: -8, tip: 'Mödrarna kommer ändå. Nu med fler kameror runt sig.' },
    ],
  },
  {
    id: 'rd_lappar_lyktstolpar', icon: '\u{1F5BC}\u{FE0F}', weight: 2, cooldown: 700, kind: 'frihet',
    title: 'ANSIKTENA PÅ LYKTSTOLPARNA',
    text: 'Över natten har tusentals lappar satts upp på lyktstolpar i {stad}. På varje lapp finns ett ansikte, ett namn och ett datum, och en enda fråga: «Var är hon?» eller «Var är han?» Gatusoparna tar ner dem på morgonen. På kvällen sitter de där igen.',
    when: (c) => c.sent.secret >= 1 && c.day > 30,
    choices: [
      { text: 'SLUTA MED DE HEMLIGA DOMARNA', metod: 'human', radsla: -8, rel: 5, temp: { statepower: -1 }, tip: 'Domar ska vara offentliga. Det borde aldrig ha varit annorlunda.' },
      { text: 'LÅT LAPPARNA SITTA', temp: { stability: -1, freedom: 1 }, radsla: -2, tip: 'Folk stannar och läser. Ingen vet vad de tänker.' },
      { text: 'SÄTT UPP KAMEROR VID VARJE STOLPE', cost: { money: 200 }, temp: { statepower: 2, freedom: -2 }, radsla: 7, griev: 8, tip: 'Lapparna flyttar till dörrar, bilar och trappor.' },
    ],
  },
  {
    id: 'rd_handelsavtal_fryses', icon: '\u{1F6A2}', weight: 2, cooldown: 800, kind: 'ekonomi',
    title: 'HANDELSAVTALET FRYSES',
    text: 'Den största handelspartnern har fryst förhandlingarna om ett nytt handelsavtal. Deras parlament vägrar rösta igenom något med ett land som verkställer domar som {rike} gör. Exportföretagen i {stad} ser beställningarna försvinna och varslar hundratals anställda.',
    when: (c) => c.sent.hellno >= 1 && c.day > 40,
    choices: [
      { text: 'BYT METOD FÖR AVTALETS SKULL', metod: 'human', rel: 5, radsla: -4, temp: { gdp: 1 }, tip: 'Förhandlingarna börjar om. Försiktigt.' },
      { text: 'HITTA NYA KÖPARE', cost: { money: 300, pp: 6 }, temp: { gdp: 1 }, rel: -1, tip: 'Köparna betalar sämre och frågar ingenting.' },
      { text: 'VI SÄLJER INTE VÅR LAG', temp: { gdp: -2 }, ind: { gdpgrowth: -0.6, unemp: 0.4 }, rel: -3, tip: 'Hamnarna blir lugnare. Det är inget gott tecken.' },
    ],
  },
  {
    id: 'rd_domarna_avgar', icon: '\u{2696}\u{FE0F}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'DOMARNA AVGÅR',
    text: 'Fem domare i högsta domstolen har lämnat sina ämbeten samma dag. I ett gemensamt brev skriver de att de inte kan döma enligt en lag som föreskriver det straff som nu verkställs. Juristerna i {rike} har aldrig varit så eniga, och rättegångarna står stilla.',
    when: (c) => c.sent.hellno >= 1 && c.day > 40,
    choices: [
      { text: 'LYSSNA PÅ DOMARNA — BYT METOD', metod: 'human', radsla: -5, ind: { trustgov: 2 }, temp: { statepower: -1 }, tip: 'Tre av fem kommer tillbaka. Rättegångarna börjar igen.' },
      { text: 'TILLSÄTT LOJALA DOMARE', cost: { pp: 10 }, temp: { statepower: 2, justtime: 1 }, radsla: 6, griev: 7, ind: { trustgov: -4, demo: -0.3 }, rel: -3, tip: 'Domstolen får nya ansikten. Ingen litar på dem.' },
      { text: 'LÅT PLATSERNA STÅ TOMMA', temp: { justtime: -2, stability: -1 }, tip: 'Rättegångarna väntar. Fängelserna fylls av folk som inte dömts.' },
    ],
  },
  {
    id: 'rd_soldaterna_vagrar', icon: '\u{1FA96}', weight: 2, cooldown: 900, kind: 'forsvar',
    title: 'SOLDATERNA VÄGRAR STÅ VAKT',
    text: 'Ett kompani soldater har vägrat ta vakten på torget i {stad} när nästa offentliga dom skulle verkställas. Löjtnanten sa till sina chefer att hans soldater tagit värvning för att försvara landet, inte för det här. Hela armén väntar på vad du gör.',
    when: (c) => c.sent.public >= 1 && c.sent.fearD >= 15 && c.day > 30,
    choices: [
      { text: 'GE DEM RÄTT — FLYTTA BORT DET FRÅN TORGET', metod: 'human', radsla: -5, temp: { milpower: 1, statepower: -1 }, tip: 'Armén minns att du lyssnade.' },
      { text: 'FLYTTA KOMPANIET TILL GRÄNSEN', cost: { pp: 6 }, temp: { stability: -1 }, tip: 'Ett annat kompani tar vakten. Det är tystare än någonsin.' },
      { text: 'STÄLL LÖJTNANTEN INFÖR KRIGSRÄTT', temp: { statepower: 2, readiness: -2, milpower: -1 }, radsla: 7, griev: 8, tip: 'Han blir en hjälte i hemlighet. Det finns fler som han.' },
    ],
  },
  {
    id: 'rd_ambassaden_flykt', icon: '\u{1F3E2}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'FLYKT IN PÅ AMBASSADEN',
    text: 'Fyrtio människor har tagit sig förbi vakterna och in på en utländsk ambassad i {huvudstad}. De är rädda för att dömas och försvinna, och de begär asyl. Ambassaden vägrar lämna ut dem. Utanför samlas polis, journalister och anhöriga.',
    when: (c) => (c.sent.secret >= 1 || c.sent.hellno >= 1) && c.sent.fearD >= 30 && c.day > 30,
    choices: [
      { text: 'LÅT DEM RESA UT', rel: 4, temp: { statepower: -1 }, radsla: -3, tip: 'Bussen till flygplatsen följs av tusentals tysta människor.' },
      { text: 'FÖRHANDLA I TYSTHET', cost: { pp: 8 }, rel: 2, tip: 'De får resa, en i taget. Ingen får veta hur.' },
      { text: 'OMRINGA AMBASSADEN', temp: { statepower: 2 }, rel: -10, radsla: 6, griev: 6, tip: 'En diplomatisk kris som varar i månader.' },
    ],
  },
  // ======================= DEN HUMANA VÄGEN =======================
  {
    id: 'rd_human_berom', icon: '\u{1F54A}\u{FE0F}', weight: 2, cooldown: 700,
    title: 'BERÖM FRÅN OVÄNTAT HÅLL',
    text: 'En stor människorättsorganisation är fortfarande emot dödsstraffet, men i sin årsrapport skriver den att {rike} har valt den minst plågsamma metoden som finns och förbättrat skyddet för de dömda. Det är första gången landet nämns i positiva ordalag i rapporten.',
    when: (c) => c.sent.death >= 1 && c.sent.humane >= 1 && c.sent.hellno === 0 && c.day > 30,
    choices: [
      { text: 'TACKA OCH LOVA ATT FORTSÄTTA', cost: { pp: 4 }, rel: 3, radsla: -2, tip: 'Organisationen svarar artigt. Den vill se dödsstraffet borta.' },
      { text: 'GÅ ETT STEG TILL — AVSKAFFA FÖR ETT BROTT', straff: ['death', 'mildra'], rel: 6, radsla: -3, temp: { statepower: -1 }, tip: 'Nästa rapport får en egen ruta om landet.' },
      { text: 'VI BEHÖVER INTE DERAS BERÖM', rel: -1, temp: { statepower: 1 }, tip: 'Rapporten skrivs ändå. Utan dig på bilden.' },
    ],
  },
  {
    id: 'rd_lakemedel_stopp', icon: '\u{1F48A}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'LÄKEMEDLEN TAR SLUT',
    text: 'De utländska läkemedelsbolagen har slutat sälja de preparat som används vid avrättningarna. Bolagen skriver att deras mediciner är till för att bota, inte för att döda, och flera länder har förbjudit exporten. Fängelsernas lager räcker bara några månader till.',
    when: (c) => c.sent.death >= 1 && c.sent.humane >= 1 && c.day > 40,
    choices: [
      { text: 'INFÖR ETT MORATORIUM', straff: ['death', 'mildra'], rel: 5, radsla: -4, temp: { statepower: -1 }, tip: 'Utan medel, inga avrättningar. Domarna blir livstid.' },
      { text: 'KÖP FRÅN EN OKÄND LEVERANTÖR', cost: { money: 150 }, rel: -2, next: 'rd_lakemedel_skandal', tip: 'Leverantören frågar inget. Det borde du ha gjort.' },
      { text: 'BYT TILL EN ÄLDRE METOD', metod: 'grym', radsla: 5, rel: -4, temp: { statepower: 1 }, tip: 'Problemet är löst på pappret. Folket märker skillnaden.' },
    ],
  },
  {
    id: 'rd_lakemedel_skandal', icon: '\u{1F9EA}', chain: true, kind: 'frihet',
    title: 'SKANDALEN MED PREPARATEN',
    text: 'Granskande journalister har avslöjat att preparaten köptes via ett skalbolag utan tillstånd och att de inte var godkända. Experter säger att det inte går att garantera att de fungerar som de ska. Advokaterna för de dömda kräver att alla domar stoppas.',
    choices: [
      { text: 'STOPPA ALLT TILLS VIDARE', straff: ['mildast', 'mildra'], rel: 4, radsla: -5, ind: { trustgov: 1 }, tip: 'En paus som ingen kan säga när den tar slut.' },
      { text: 'AVSKEDA DEN ANSVARIGA CHEFEN', cost: { pp: 6 }, temp: { approval: 1 }, ind: { trustgov: 1 }, tip: 'Ett namn faller. Frågan står kvar.' },
      { text: 'FÖRNEKA ALLT', temp: { approval: -2 }, ind: { trustgov: -4, pressfree: -1 }, rel: -3, griev: 5, tip: 'Dokumenten finns. Förnekelsen håller i en vecka.' },
    ],
  },
  {
    id: 'rd_finns_human_dod', icon: '\u{1F914}', weight: 2, cooldown: 800,
    title: 'FINNS DET EN HUMAN DÖD?',
    text: 'En stor tv-debatt i {huvudstad} handlar om en enda fråga: kan staten döda humant? En filosof säger att metoden inte ändrar vad som sker. En åklagare säger att det åtminstone visar respekt. Programmet har haft rekordmånga tittare och pratas om på alla arbetsplatser.',
    when: (c) => c.sent.death >= 1 && c.sent.humane >= 1 && c.day > 30,
    choices: [
      { text: 'TILLSÄTT EN ETIKKOMMISSION', cost: { pp: 8 }, temp: { stability: 1 }, ind: { trustgov: 1 }, tip: 'Kommissionen ska vara klar om tre år. Debatten fortsätter.' },
      { text: 'LÅT FOLKET TYCKA', temp: { freedom: 1 }, tip: 'Det är en bra debatt. Ingen vinner den.' },
      { text: 'AVSKAFFA DÖDSSTRAFFET FÖR ETT BROTT', straff: ['death', 'mildra'], rel: 4, temp: { statepower: -1 }, tip: 'Du svarar på frågan med ett beslut.' },
    ],
  },
  {
    id: 'rd_offrens_familj', icon: '\u{1F494}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: 'OFFRETS FAMILJ ÄR UPPRÖRD',
    text: 'Familjen till ett mordoffer i {stad} säger att den nya metoden är alldeles för mild. «Han fick somna in. Vår dotter fick inte det», säger pappan i tv. Ett upprop för hårdare straff samlar hundratusentals namn. Andra offerfamiljer säger tvärtom att de inte vill ha hämnd.',
    when: (c) => c.sent.humane >= 1 && c.day > 40,
    choices: [
      { text: 'TRÄFFA FAMILJEN', cost: { pp: 5 }, temp: { approval: 1 }, griev: -3, tip: 'Ni sitter länge. Ingen metod kan ge dem det de förlorat.' },
      { text: 'STÖD TILL ALLA BROTTSOFFER I STÄLLET', cost: { money: 200 }, temp: { welfare: 1, approval: 1 }, griev: -4, tip: 'Hjälp i stället för hämnd. De flesta familjer tackar.' },
      { text: 'GE DEM RÄTT — BYT METOD', metod: 'grym', temp: { approval: 2 }, radsla: 6, rel: -5, tip: 'Uppropet jublar. Omvärlden ryggar.' },
    ],
  },
  {
    id: 'rd_narkoslakarna', icon: '\u{1F489}', weight: 2, cooldown: 800, kind: 'valfard',
    title: 'NARKOSLÄKARNA SÄGER NEJ',
    text: 'Narkosläkarnas förening har beslutat att utesluta varje medlem som medverkar vid en avrättning, oavsett hur human metoden är. Utan dem kan metoden inte användas som det var tänkt. Justitiedepartementet ber om besked: ska staten tvinga fram personal eller tänka om?',
    when: (c) => c.sent.death >= 1 && c.sent.humane >= 1 && c.day > 30,
    choices: [
      { text: 'RESPEKTERA FÖRENINGEN', rel: 2, temp: { statepower: -1 }, ind: { trustgov: 1 }, tip: 'Vården behåller sitt förtroende. Domarna får vänta.' },
      { text: 'OMVANDLA DOMARNA TILL LIVSTID', straff: ['death', 'mildra'], rel: 5, radsla: -3, tip: 'Om ingen kan göra det rätt ska ingen göra det alls.' },
      { text: 'BYT TILL EN METOD UTAN LÄKARE', metod: 'grym', rel: -4, radsla: 5, temp: { statepower: 1 }, tip: 'Problemet försvinner. Något annat gör det också.' },
    ],
  },
  {
    id: 'rd_nadenamnden', icon: '\u{1F4DC}', weight: 2, cooldown: 800,
    title: 'FÖRSLAG OM EN NÅDENÄMND',
    text: 'Ett brett upprop av präster, jurister och före detta fångvaktare föreslår en nådenämnd: varje dödsdom ska prövas en sista gång av människor som inte har någon prestige i fallet. De säger att det inte handlar om att vara mjuk, utan om att vara säker.',
    when: (c) => c.sent.death >= 1 && c.sent.hellno === 0 && c.day > 50,
    choices: [
      { text: 'INRÄTTA NÅDENÄMNDEN', cost: { pp: 10, money: 80 }, radsla: -4, rel: 3, ind: { trustgov: 2 }, tip: 'Nämnden benådar var femte. Ingen oskyldig avrättas längre.' },
      { text: 'DET RÄCKER MED DOMSTOLARNA', temp: { statepower: 1 }, tip: 'Uppropet växer. Frågan kommer tillbaka.' },
      { text: 'GÖR LIVSTID TILL HÖGSTA STRAFF FÖR ETT BROTT', straff: ['death', 'mildra'], rel: 4, radsla: -3, temp: { statepower: -1 }, tip: 'En nådenämnd i lagens form.' },
    ],
  },
  {
    id: 'rd_avskaffat', icon: '\u{1F31F}', weight: 2, cooldown: 1200,
    title: 'ETT LAND UTAN AVRÄTTNINGAR',
    text: 'Den sista dödsdomen i {rike} har omvandlats till livstid. Grannländerna skickar gratulationer, och i {huvudstad} har folk samlats spontant på torget. En äldre man som suttit dödsdömd i tolv år säger i radion att han har lärt sig att räkna dagarna på ett nytt sätt.',
    when: (c) => c.sent.death === 0 && c.sent.milder >= 1 && c.sent.sinceReform < 400 && c.sent.fear0 >= 8,
    choices: [
      { text: 'FIRA MED EN MINNESHÖGTID', cost: { money: 80 }, radsla: -6, rel: 5, temp: { approval: 2 }, tip: 'Klockorna ringer i alla städer. Folk kramar främlingar.' },
      { text: 'INGEN FEST — DET ÄR ETT ALLVARLIGT BESLUT', radsla: -3, rel: 3, tip: 'Ett kort uttalande. Det säger nog.' },
      { text: 'LOVA HÅRDFÖRA ATT DET KAN KOMMA TILLBAKA', temp: { statepower: 1 }, rel: -2, radsla: 2, tip: 'De hårdföra lugnas. Alla andra blir oroliga.' },
    ],
  },
  // ======================= TÖVÄDRET =======================
  {
    id: 'rd_torgen_fylls', icon: '\u{1F305}', weight: 2, cooldown: 700,
    title: 'FOLK ÅTERVÄNDER TILL TORGEN',
    text: 'För första gången på länge är torget i {stad} fullt en vanlig lördag. Barnfamiljer äter glass, gamla män spelar schack och någon spelar dragspel. Ingen pratar högt om politik än, men folk stannar kvar efter mörkrets inbrott. Det känns som en vår, säger en kvinna.',
    when: (c) => c.sent.fear >= 20 && c.sent.milder >= 1 && c.sent.hellno === 0 && c.day > 30,
    choices: [
      { text: 'PROMENERA SJÄLV ÖVER TORGET', cost: { pp: 3 }, radsla: -4, temp: { approval: 2 }, tip: 'Folk hälsar. Ett barn ger dig en glass.' },
      { text: 'MILDRA ÄNNU ETT STRAFF', straff: ['hardast', 'mildra'], radsla: -6, temp: { qol: 1, statepower: -1 }, tip: 'Våren blir sommar.' },
      { text: 'LÅT DET VÄXA AV SIG SJÄLVT', temp: { qol: 1 }, tip: 'Torget fylls lite mer varje vecka.' },
    ],
  },
  {
    id: 'rd_kafe_oppnar', icon: '\u{2615}', weight: 2, cooldown: 700, kind: 'ekonomi',
    title: 'CAFÉET SOM ÖPPNADE IGEN',
    text: 'Ett gammalt café i {huvudstad} som stängde under de hårda åren har öppnat igen. Ägaren har satt upp en skylt i fönstret: «Här får man prata om vad man vill.» Kön ringlar runt hörnet, och nu följer andra efter. Tidningarna kallar det tövädret.',
    when: (c) => c.sent.fear >= 20 && c.sent.milder >= 1 && c.sent.hellno === 0 && c.day > 30,
    choices: [
      { text: 'GE SMÅFÖRETAGEN EN STARTHJÄLP', cost: { money: 200 }, temp: { gdp: 1 }, ind: { unemp: -0.3 }, radsla: -2, tip: 'Hundra nya caféer och butiker öppnar på ett år.' },
      { text: 'BESÖK CAFÉET', cost: { pp: 3 }, radsla: -3, temp: { approval: 1 }, tip: 'Du beställer en kaffe och sätter dig vid fönstret. Folk pratar.' },
      { text: 'LÅT DET SKÖTA SIG SJÄLVT', temp: { qol: 1 }, tip: 'Caféet går bra. Andra vågar inte riktigt än.' },
    ],
  },
  {
    id: 'rd_sanningskommission', icon: '\u{1F4DD}', weight: 2, cooldown: 1000, kind: 'frihet',
    title: 'KRAV PÅ EN SANNINGSKOMMISSION',
    text: 'Nu när straffen mildrats kräver offerfamiljer, jurister och kyrkor att sanningen om de hårda åren kommer fram. De vill ha en sanningskommission som går igenom varje dom och varje försvinnande. De säger att landet inte kan gå vidare innan det vet vad som hänt.',
    when: (c) => c.sent.fearD >= 15 && c.sent.milder >= 2 && c.day > 60,
    choices: [
      { text: 'TILLSÄTT KOMMISSIONEN', cost: { pp: 15, money: 150 }, radsla: -10, rel: 5, temp: { stability: 1 }, ind: { trustgov: 4 }, next: 'rd_kommissionens_rapport', tip: 'Den kommer att ta tid. Och den kommer att göra ont.' },
      { text: 'ETT ÖPPET ARKIV RÄCKER', cost: { pp: 6 }, radsla: -4, ind: { trustgov: 2 }, tip: 'Forskarna får läsa. Familjerna får leta själva.' },
      { text: 'DET ÄR DAGS ATT GÅ VIDARE', temp: { approval: -2 }, griev: 6, tip: 'Det går inte att gå vidare på order.' },
    ],
  },
  {
    id: 'rd_kommissionens_rapport', icon: '\u{1F4DA}', chain: true, kind: 'frihet',
    title: 'KOMMISSIONENS RAPPORT',
    text: 'Sanningskommissionen har lämnat sin rapport. Den är tre tusen sidor lång och berättar om tusentals människor som straffades för hårt, för fel saker eller helt i onödan. Den sista sidan är en lista med namn. Hela landet läser den samtidigt, och det är mycket tyst.',
    choices: [
      { text: 'BE OM FÖRLÅTELSE I STATENS NAMN', cost: { pp: 10 }, radsla: -12, rel: 6, temp: { approval: 2, stability: 1 }, ind: { trustgov: 5 }, tip: 'Du läser upp namnen i riksdagen. Det tar hela dagen.' },
      { text: 'BYGG ETT MINNESMÄRKE', cost: { money: 250 }, radsla: -6, idn: { pride: 2 }, tip: 'Namnen huggs in i sten. Folk kommer och lägger blommor.' },
      { text: 'TA EMOT RAPPORTEN UTAN KOMMENTAR', temp: { approval: -1 }, griev: 4, tip: 'Rapporten säger allt. Din tystnad säger också något.' },
    ],
  },
  {
    id: 'rd_forsta_skrattet', icon: '\u{1F602}', weight: 2, cooldown: 700,
    title: 'SATIREN ÄR TILLBAKA',
    text: 'Ett satirprogram i tv har för första gången på flera år gjort narr av regeringen, och av dig. Ingenting hände efteråt. Dagen därpå var tittarsiffrorna rekordhöga, och folk pratade om skämten på jobbet utan att se sig över axeln.',
    when: (c) => c.sent.fear >= 20 && c.sent.milder >= 1 && c.sent.hellno === 0 && c.day > 40,
    choices: [
      { text: 'SKICKA BLOMMOR TILL REDAKTIONEN', cost: { pp: 3 }, radsla: -5, temp: { approval: 2, freedom: 1 }, ind: { pressfree: 2 }, tip: 'Kortet säger: «Mer av det här.» De gör ett skämt av det också.' },
      { text: 'SKRATTA TYST HEMMA', temp: { freedom: 1 }, radsla: -2, tip: 'Ingenting händer. Det är hela poängen.' },
      { text: 'RING PROGRAMCHEFEN', temp: { statepower: 1, freedom: -2 }, radsla: 5, griev: 5, tip: 'Programmet läggs ner. Tövädret får frost.' },
    ],
  },
  {
    id: 'rd_atervandare', icon: '\u{1F6EC}', weight: 2, cooldown: 800, kind: 'migration',
    title: 'DE SOM FLYDDE KOMMER HEM',
    text: 'På flygplatsen i {huvudstad} står familjer med skyltar och blommor. De första av de tusentals som lämnade landet under de hårda åren kommer hem: läkare, ingenjörer och konstnärer. En av dem säger att hon inte är säker på att det håller, men att hon ville vara med och se.',
    when: (c) => c.sent.fearD >= 10 && c.sent.milder >= 1 && c.sent.hellno === 0 && c.day > 90,
    choices: [
      { text: 'ETT VÄLKOMSTPAKET FÖR ÅTERVÄNDARE', cost: { money: 250 }, temp: { research: 1, gdp: 1 }, radsla: -3, tip: 'Bostad och jobb. Fler bokar biljetter.' },
      { text: 'TA EMOT DEM PÅ FLYGPLATSEN', cost: { pp: 4 }, temp: { approval: 2 }, radsla: -3, tip: 'Bilden av dig bland återvändarna går jorden runt.' },
      { text: 'DE VALDE ATT LÄMNA OSS', temp: { research: -1 }, tip: 'Några vänder i dörren och tar nästa plan ut igen.' },
    ],
  },
  {
    id: 'rd_minnesplats', icon: '\u{1F490}', weight: 2, cooldown: 900, kind: 'identitet',
    title: 'BLOMMORNA VID FÄNGELSEMUREN',
    text: 'Vid fängelsemuren i {stad}, där domarna förr verkställdes, har folk börjat lägga blommor. Först några buketter, nu ett helt hav. Ingen har organiserat det. Fängelsedirektören frågar om blommorna ska tas bort, och anhöriga ber om att få sätta upp en minnestavla.',
    when: (c) => c.sent.fear >= 20 && c.sent.milder >= 1 && c.sent.hellno === 0 && c.day > 60,
    choices: [
      { text: 'LÅT DEM SÄTTA UPP MINNESTAVLAN', radsla: -5, rel: 2, temp: { stability: 1 }, tip: 'En enkel tavla i sten. Blommorna slutar aldrig komma.' },
      { text: 'GÖR PLATSEN TILL ETT MUSEUM', cost: { money: 200 }, radsla: -6, idn: { prestige: 4 }, ind: { tourists: 3 }, tip: 'Skolklasser kommer hit. Det är meningen.' },
      { text: 'TA BORT BLOMMORNA', temp: { statepower: 1 }, radsla: 4, griev: 6, tip: 'De kommer tillbaka på morgonen.' },
    ],
  },
  {
    id: 'rd_hardfora_varnar', icon: '\u{1F9CA}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: 'DE HÅRDFÖRA VARNAR',
    text: 'Polischefer, åklagare och ledare i ditt eget parti har skrivit ett gemensamt brev. De menar att de mildare straffen gör att staten förlorar sin respekt, och att brottslingarna redan märkt skillnaden. De vill att du skärper straffen igen innan det är för sent.',
    when: (c) => c.sent.fear >= 20 && c.sent.milder >= 1 && c.day > 60,
    choices: [
      { text: 'SKÄRP ETT STRAFF IGEN', straff: ['mildast', 'skarp'], radsla: 5, temp: { statepower: 1, approval: -1 }, tip: 'Brevskrivarna nöjer sig. Torgen blir lite tystare.' },
      { text: 'SATSA PÅ POLISEN I STÄLLET', cost: { money: 250 }, ind: { clearance: 2, feelsafe: 2 }, tip: 'Det är risken att åka fast som avskräcker. Inte rädslan.' },
      { text: 'STÅ FAST VID TÖVÄDRET', temp: { statepower: -1 }, radsla: -3, griev: 2, tip: 'Brevet får inget svar. Dina motståndare noterar det.' },
    ],
  },
  {
    id: 'rd_barnen_leker', icon: '\u{1FA81}', weight: 2, cooldown: 700,
    title: 'BARNEN LEKER UTE IGEN',
    text: 'Lekplatserna i {stad} är fulla igen. Under de hårda åren höll många föräldrar barnen inomhus, ifall de skulle råka göra något som kunde räknas som ett brott. Nu hörs skrik och skratt från gårdarna. En förskolelärare säger att barnen ritar solar igen.',
    when: (c) => c.sent.fear >= 20 && c.sent.milder >= 1 && c.sent.hellno === 0 && c.day > 50,
    choices: [
      { text: 'BYGG NYA LEKPLATSER', cost: { money: 150 }, temp: { qol: 2 }, radsla: -3, ind: { happiness: 0.1 }, tip: 'Gungor och klätterställningar i hundra kvarter.' },
      { text: 'ETT STATSBESÖK PÅ EN FÖRSKOLA', cost: { pp: 3 }, temp: { approval: 1 }, radsla: -2, tip: 'Barnen ritar ett porträtt av dig. Det är inte särskilt likt.' },
      { text: 'GLÄDJ DIG I TYSTHET', temp: { qol: 1 }, tip: 'Ljudet från gårdarna säger allt.' },
    ],
  },
];
