// IMPERIUM KABINETTET V3 — HÄNDELSER OM DE UNGA KILLARNA OCH TJEJERNA I REGERINGEN (prefix kon_).
// Carl 12-12: «Är det en kille, kommer ministern att göra klart saker snabbare och levla snabbare, men de är mer
// impulsiva och kan göra dumma saker, oftast impulsivt mässigt. De är också ofta mindre lojala pga detta, men kan
// fortfarande vara mycket lojala ändå. Om ministern är en tjej kommer de vara mer lojala men kan vara mycket mycket
// mer pinsamma och känslomässiga … Ditt demokratiindex och land overall bestämmer vilka val du har på en händelse.»
//
// Fältet min (ministers.js MIN_FILTERS, KABINETTET V3): ungkille (ung och han), ungkilleillojal (ung, han, lojalitet
// under 55), ungtjej (ung och hon), ungtjejtrogen (ung, hon, lojalitet 80+). when måste fråga c.min.<filter> >= 1.
// Med ungkille är ministern alltid en han och med ungtjej alltid en hon, så texterna säger han/hon direkt.
// Platshållare och val som i unga.js: {minister} {fornamn} {post}, minXp, minHumor (+ minKansla), minLojal, minKorr,
// minLedig, minAvgang; demo: [lo, hi] och ideo: [...] styr vilka val som syns. Varje händelse har minst två val utan
// demo/ideo, varav ett gratis.
// Avsnitten:
//   killarna (ungkille, ungkilleillojal)   löftet i direktsändning, statens kort, flyget, loppet, servetten, vadet …
//   tjejerna (ungtjej, ungtjejtrogen)      prutten på toppmötet, filerna hos public service, fel tal, kramen …
//   följderna (kedjor)                     räkningen för gratisresorna, brevet från presidenten
// Familjespel: pinsamt och roligt, aldrig elakt.
export const EVENTS = [

  // ===== KILLARNA: IMPULSIVA, SNABBA OCH SPRETIGA =====
  {
    id: 'kon_lofte_direkt', icon: '\u{1F4FA}', weight: 2, cooldown: 900, min: 'ungkille',
    title: 'LÖFTET I DIREKTSÄNDNING',
    text: 'I kvällens stora tv-debatt fick din {post} {minister} en fråga om pendlarna. Han svarade utan att tänka: «Från måndag är all kollektivtrafik gratis. För alla. Jag lovar.» Ingen i regeringen visste om det. Studion jublade, finansdepartementet svarar inte i telefon och pendlarna står redan vid spärrarna.',
    when: (c) => c.min.ungkille >= 1 && c.st.approval < 40 && c.day > 20,
    choices: [
      { text: 'HÅLL LÖFTET, KOSTA VAD DET KOSTA VILL', cost: { money: 60 }, temp: { approval: 4, income: -2 }, minXp: 20, minHumor: 15, next: ['kon_lofte_rakning', null], tip: 'Folk åker gratis. Räkningen kommer senare, och den kommer till dig.' },
      { text: 'HÅLL DET I EN MÅNAD, SEDAN ÄR DET SLUT', cost: { money: 20 }, temp: { approval: 1 }, minXp: 10, tip: 'En kampanjmånad. Ingen blir helt nöjd, men ingen blir lurad.' },
      { text: 'DEMENTERA DET I MORGON BITTI', temp: { approval: -2 }, minHumor: -20, minKansla: 'krankt', minLojal: -5, tip: 'Han får stå bredvid dig när du tar tillbaka det. Han tittar i golvet.' },
      { text: 'LÅT RIKSDAGEN AVGÖRA', demo: [6, 10], cost: { pp: 3 }, ind: { turnout: 1 }, minXp: 15, tip: 'Riksdagen säger nej. {fornamn} tycker att det var riksdagens fel.' },
      { text: 'STATENS TV KLIPPER BORT SVARET I REPRISEN', demo: [0, 4], temp: { statepower: 1 }, ind: { pressfree: -1 }, minHumor: -10, minKansla: 'sur', tip: 'Reprisen är tre minuter kortare. Alla som såg den första minns ändå.' },
    ],
  },
  {
    id: 'kon_statens_kort', icon: '\u{1F6F4}', weight: 2, cooldown: 900, min: 'ungkille',
    title: 'STATENS KORT PÅ MÄSSAN',
    text: 'Din {post} {minister} skulle bara titta på framtidens fordon på en mässa i {stad}. Han kom hem med tre elsparkcyklar, en vattenskoter och en drönare med högtalare, allt betalt med statens kort. «Det är forskning», säger han och provkör drönaren i korridoren. Revisorerna har redan ringt två gånger.',
    when: (c) => c.min.ungkille >= 1 && c.st.corruption < 35 && c.money > 0 && c.day > 20,
    choices: [
      { text: 'KRÄV ATT HAN BETALAR TILLBAKA', minHumor: -20, minKansla: 'sur', minHeder: 3, perm: { corruption: -1 }, tip: 'Han betalar av i tolv månader. Drönaren får han behålla.' },
      { text: 'SKÄNK SAKERNA TILL EN FRITIDSGÅRD', temp: { approval: 2 }, minHumor: -5, minKansla: 'sur', minXp: 10, tip: 'Ungdomarna i {stad} älskar vattenskotern. Han hälsar på ibland och kör.' },
      { text: 'LÅT HONOM BEHÅLLA DEM', temp: { corruption: 1 }, minKorr: 10, minHumor: 15, minLojal: 5, tip: 'Han blir glad. Nästa mässa är en båtmässa.' },
      { text: 'LÅT REVISORERNA GRANSKA ALLT', demo: [6, 10], cost: { pp: 2 }, ind: { trustgov: 2 }, minHumor: -15, minKansla: 'krankt', tip: 'Granskningen är grundlig. Han lär sig vad en representationsregel är.' },
      { text: 'KALLA DET EN GÅVA FRÅN FOLKET', demo: [0, 4], temp: { ideopower: 1, corruption: 1 }, minLojal: 8, tip: 'Statens tv visar drönaren. Folket fick aldrig frågan.' },
    ],
  },
  {
    id: 'kon_flyg_fixa', icon: '\u{2708}\u{FE0F}', weight: 2, cooldown: 1000, min: 'ungkille',
    title: 'HAN FLÖG FÖR ATT FIXA DET',
    text: 'Förhandlingarna med {land} har stått still i månader. I natt tröttnade din {post} {minister}. Han tog första planet, knackade på i deras departement klockan sju och sa: «Nu löser vi det här, bara du och jag.» Ingen hade bokat något möte. Diplomaterna hemma vet inte om de ska skratta eller gråta.',
    when: (c) => c.min.ungkille >= 1 && c.claims >= 3 && c.st.stability < 45 && c.day > 40,
    choices: [
      { text: 'LÅT HONOM FÖRSÖKA', risk: { chance: 0.4,
        win: { text: 'De skakar hand på en lunch. Avtalet blir bättre än det diplomaterna jobbat fram.', rel: 4, minXp: 40, minHumor: 20 },
        lose: { text: 'Vakterna tog honom för en turist och han fick vänta i lobbyn i sex timmar.', rel: -3, temp: { approval: -1 }, minHumor: -20, minKansla: 'krankt' } }, tip: 'Ett chansval. Ibland är det just så här saker blir gjorda.' },
      { text: 'RING HEM HONOM DIREKT', rel: -1, minHumor: -15, minKansla: 'sur', minXp: 10, tip: 'Han flyger hem. Och lägger ut en bild från flygplatsen: «nästan».' },
      { text: 'SKICKA EN ERFAREN DIPLOMAT SOM HJÄLP', cost: { money: 10 }, rel: 1, minXp: 25, tip: 'Diplomaten kommer med en mapp, han kommer med charm. De blir ett bra par.' },
      { text: 'STATENS TV: ETT HEMLIGT UPPDRAG', demo: [0, 4], temp: { ideopower: 1 }, minLojal: 5, tip: 'Folket tror att han är en hjälte. Han tror det också.' },
    ],
  },
  {
    id: 'kon_lopp', icon: '\u{1F3C3}', weight: 2, cooldown: 900, min: 'ungkille',
    title: 'LÖPTÄVLINGEN MOT OPPOSITIONEN',
    text: 'Mitt i en hetsig debatt reste sig din {post} {minister} och utmanade oppositionsledaren på ett lopp: tio kilometer, direktsänt, och förloraren hyllar vinnarens parti på nätet i en vecka. Oppositionsledaren, som springer maraton, sa ja direkt. Din minister har inte sprungit sedan skolan.',
    when: (c) => c.min.ungkille >= 1 && c.demo >= 3 && c.st.approval < 45 && c.day > 30,
    choices: [
      { text: 'LÅT LOPPET GÅ AV STAPELN', risk: { chance: 0.3,
        win: { text: 'Han vinner med en näsa. Landet har fått en ny folkhjälte.', temp: { approval: 3 }, minHumor: 25, minXp: 20 },
        lose: { text: 'Han kommer i mål en timme efter, med hela publiken springande bakom sig.', temp: { approval: -1 }, minHumor: -15, minKansla: 'ledsen' } }, tip: 'Ett chansval. Han har köpt nya skor i alla fall.' },
      { text: 'STOPPA ALLTIHOP', temp: { stability: 1 }, minHumor: -15, minKansla: 'sur', tip: 'Oppositionen säger att han fegade ur. Han håller med, tyst.' },
      { text: 'GÖR DET TILL ETT VÄLGÖRENHETSLOPP', cost: { money: 10 }, temp: { approval: 2 }, ind: { happiness: 0.2 }, minHumor: 15, tip: 'Tiotusen springer med. Ingen bryr sig om vem som vann.' },
      { text: 'SPRING SJÄLV I STÄLLET', demo: [6, 10], cost: { pp: 3 }, temp: { approval: 2 }, minLojal: 10, tip: 'Du kommer tvåa. Han springer bredvid och hejar hela vägen.' },
    ],
  },
  {
    id: 'kon_servetten', icon: '\u{1F9FB}', weight: 2, cooldown: 1000, min: 'ungkille',
    title: 'AVTALET PÅ SERVETTEN',
    text: 'På en lunch med chefen för ett stort utländskt bolag skrev din {post} {minister} under ett avtal på en servett: bolaget får bygga en jättefabrik i {stad}, skattefritt i tio år. Han lade ut en bild på servetten. Bolaget säger att avtalet gäller. Juristerna säger att servetter inte är avtal.',
    when: (c) => c.min.ungkille >= 1 && c.st.factory < 40 && c.day > 30,
    choices: [
      { text: 'STÅ FAST VID SERVETTEN', perm: { factory: 2 }, temp: { income: -2 }, minXp: 25, minLojal: 8, tip: 'Fabriken byggs. Servetten ramas in i entrén.' },
      { text: 'FÖRHANDLA OM ALLT FRÅN BÖRJAN', cost: { pp: 4 }, perm: { factory: 1 }, minHumor: -15, minKansla: 'krankt', minXp: 15, tip: 'Det blir ett riktigt avtal, med skatt. Han tycker att det tog för lång tid.' },
      { text: 'RIV SERVETTEN', rel: -2, minHumor: -20, minKansla: 'arg', tip: 'Bolaget bygger i ett grannland i stället. Han sparar en bit av servetten.' },
      { text: 'LÅT RIKSDAGEN GRANSKA AVTALET', demo: [5, 10], cost: { pp: 2 }, ind: { trustgov: 1 }, minXp: 10, tip: 'Granskningen tar en månad. Servetten blir ett riksdagstryck.' },
    ],
  },
  {
    id: 'kon_klockan_sex', icon: '\u{23F0}', weight: 2, cooldown: 900, min: 'ungkille',
    title: 'MÖTENA KLOCKAN SEX',
    text: 'Din {post} {minister} har sett en video om framgångsrika människor. Sedan i måndags börjar alla möten på departementet klockan sex på morgonen, med kallbad och ett «målbräde». Tjänstemännen somnar vid lunch och två har sagt upp sig. Han säger att produktiviteten har ökat med trehundra procent.',
    when: (c) => c.min.ungkille >= 1 && c.st.research < 40 && c.day > 20,
    choices: [
      { text: 'LÅT HONOM HÅLLA KVAR MÖTENA KLOCKAN SEX', temp: { stability: -1 }, minXp: 20, minHumor: 10, tip: 'Han levlar som aldrig förr. Kaffeautomaten går sönder av överansträngning.' },
      { text: 'MÖTEN BÖRJAR KLOCKAN NIO, PUNKT', temp: { stability: 1 }, minHumor: -15, minKansla: 'sur', tip: 'Tjänstemännen tackar dig med en tårta. Han äter inte av den.' },
      { text: 'INFÖR KALLBAD FÖR HELA REGERINGEN', cost: { pp: 2 }, temp: { ideopower: 1, approval: 1 }, minLojal: 10, minHumor: 20, tip: 'Finansministern skriker när hon går i. Bilden blir årets bild.' },
      { text: 'GÖR KLOCKAN SEX TILL LAG FÖR ALLA I STATEN', ideo: ['auktoritar'], temp: { statepower: 2, approval: -2 }, minLojal: 10, tip: 'Hela statsapparaten gäspar. Men den är på plats.' },
    ],
  },
  {
    id: 'kon_vadet', icon: '\u{26BD}', weight: 2, cooldown: 900, min: 'ungkille',
    title: 'VADET MED {GRANNE}',
    text: 'Inför landskampen slog din {post} {minister} vad med {granne}s minister på nätet: förlorande land målar sin största bro i vinnarens färger. {rike} förlorade med 0–4. Nu väntar {granne} på sin bro, hela internet räknar ner och din minister har stängt av sin telefon.',
    when: (c) => c.min.ungkille >= 1 && c.st.ideopower < 40 && c.day > 30,
    choices: [
      { text: 'MÅLA BRON, ETT VAD ÄR ETT VAD', cost: { money: 10 }, rel: 3, temp: { approval: 1 }, minHumor: 15, minLojal: 5, tip: 'Bron blir fin. {granne} skickar en tackvideo.' },
      { text: 'SÄG ATT VADET INTE GÄLLER', rel: -2, temp: { approval: -1 }, minHumor: -10, minKansla: 'sur', tip: '{granne} skriver «fegis» på sin egen bro i stället.' },
      { text: 'LÅT HONOM MÅLA DEN SJÄLV', rel: 2, temp: { approval: 2 }, minHumor: -10, minKansla: 'krankt', minXp: 10, tip: 'Han målar i tre helger. Folk kommer med kaffe och ger råd.' },
      { text: 'STATENS TV: «MATCHEN VAR RIGGAD»', demo: [0, 4], rel: -3, temp: { ideopower: 2 }, ind: { pressfree: -1 }, tip: 'Ingen bro målas. {granne} kommer inte att glömma det.' },
    ],
  },
  {
    id: 'kon_lunch_oppositionen', icon: '\u{1F37D}\u{FE0F}', weight: 2, cooldown: 1000, min: 'ungkilleillojal',
    title: 'LUNCHEN MED OPPOSITIONEN',
    text: 'Din {post} {minister} har setts på lunch med oppositionsledaren tre gånger den här månaden. I går gillade han deras nya valfilm, och i dag kallade han dem «faktiskt rätt vettiga» i en intervju. Partiet är oroligt. Han säger att han bara «gillar bra idéer, oavsett var de kommer ifrån».',
    when: (c) => c.min.ungkilleillojal >= 1 && c.poll < 55 && c.day > 40,
    choices: [
      { text: 'BJUD HONOM PÅ EN EGEN LUNCH', cost: { money: 2 }, minLojal: 15, minHumor: 15, tip: 'Ni pratar i två timmar. Han gillar dina idéer också, visar det sig.' },
      { text: 'VARNA HONOM: ETT PARTI, EN LINJE', temp: { stability: 1 }, minLojal: -5, minHumor: -15, minKansla: 'krankt', tip: 'Han slutar gilla deras inlägg. Luncherna fortsätter, i smyg.' },
      { text: 'LÅT HONOM FORTSÄTTA LUNCHA MED OPPOSITIONEN', temp: { approval: 1 }, minLojal: -10, tip: 'Folk gillar en minister som pratar med alla. Partiet gillar det inte.' },
      { text: 'GÖR HONOM TILL DIN LÄNK TILL OPPOSITIONEN', demo: [6, 10], cost: { pp: 3 }, temp: { stability: 1 }, ind: { trustgov: 1 }, minLojal: 10, minXp: 20, tip: 'Han får ett uppdrag och en titel. Lojaliteten växer med titeln.' },
      { text: 'LÅT PARTIET HÅLLA ETT ÖGA PÅ HONOM', demo: [0, 4], temp: { statepower: 1 }, minLojal: -10, minHumor: -10, minKansla: 'arg', tip: 'En partikamrat följer med på varje lunch. Han beställer alltid dyrast.' },
    ],
  },
  {
    id: 'kon_vill_ha_jobbet', icon: '\u{1F451}', weight: 2, cooldown: 1000, min: 'ungkilleillojal',
    title: 'HAN VILL HA DITT JOBB',
    text: 'I en podd fick din {post} {minister} frågan om han kunde tänka sig att leda landet. «Ärligt talat? Jag skulle kunna göra chefens jobb bättre redan till fredag», svarade han och skrattade. Klippet har setts av halva landet, och flera i partiet har börjat hälsa på honom lite extra artigt.',
    when: (c) => c.min.ungkilleillojal >= 1 && c.st.polpower < 40 && c.day > 50,
    choices: [
      { text: 'SKRATTA MED: «FREDAG ÄR LEDIG, KOM GÄRNA»', temp: { approval: 1 }, minHumor: 15, minLojal: 5, tip: 'Folk skrattar med dig. Han skrattar lite mindre.' },
      { text: 'TA ETT ALLVARLIGT SAMTAL', minLojal: 10, minHumor: -15, minKansla: 'krankt', minXp: 10, tip: 'Han lyssnar. Han säger att det var ett skämt. Nästan.' },
      { text: 'GE HONOM ANSVAR FÖR EN SVÅR REFORM', cost: { pp: 3 }, minXp: 40, minHumor: -5, minKansla: 'sur', tip: 'Vill han leda kan han börja här. Reformen är mycket svår.' },
      { text: 'AVSKEDA HONOM', cost: { pp: 5 }, minAvgang: true, temp: { stability: -1 }, tip: 'Han går. Podden får ett nytt avsnitt: «Därför fick jag gå».' },
      { text: 'PÅMINN OM VAD SOM HÄNDE DEN FÖRRA', demo: [0, 4.5], temp: { statepower: 1 }, minLojal: -15, minHumor: -25, minKansla: 'arg', tip: 'Han blir mycket tyst. Lojal är han inte. Rädd är han.' },
    ],
  },
  {
    id: 'kon_appen_natt', icon: '\u{1F4F2}', weight: 2, cooldown: 1000, min: 'ungkille',
    title: 'EN APP PÅ EN NATT',
    text: 'Klockan fyra i morse fick din {post} {minister} en idé. Klockan nio hade han, två kompisar och en pizzakartong byggt en app där man söker alla statliga tillstånd på en gång. Han lanserade den utan att fråga någon. Den fungerar, faktiskt bättre än de tre system som staten betalat miljarder för.',
    when: (c) => c.min.ungkille >= 1 && c.res('computing') >= 2 && c.day > 30,
    choices: [
      { text: 'GÖR APPEN OFFICIELL', cost: { money: 10 }, temp: { income: 1 }, ind: { trustgov: 2 }, minXp: 40, minHumor: 25, tip: 'Köerna försvinner. Han får en pizza levererad från tacksamma företagare.' },
      { text: 'STÄNG DEN, DEN ÄR INTE GRANSKAD', temp: { stability: 1 }, minHumor: -25, minKansla: 'krankt', minLojal: -5, tip: 'Appen stängs. Folk saknar den redan efter en dag.' },
      { text: 'LÅT DEN LIGGA KVAR SOM DEN ÄR', risk: { chance: 0.6,
        win: { text: 'Den fungerar i månader. Köerna försvinner och han blir hyllad.', temp: { approval: 2 }, minXp: 30 },
        lose: { text: 'Någon hittar ett hål i appen. Tusen tillstånd läcker ut på nätet.', temp: { approval: -2 }, ind: { hacking: 10 }, minHumor: -15, minKansla: 'ledsen' } }, tip: 'Ett chansval. Den byggdes på en natt, trots allt.' },
      { text: 'LÅT SÄKERHETSTJÄNSTEN GRANSKA DEN FÖRST', demo: [0, 6], cost: { pp: 2 }, temp: { readiness: 1 }, minXp: 20, tip: 'Granskningen hittar två fel. Han fixar dem på en kvart.' },
    ],
  },
  {
    id: 'kon_traktorn', icon: '\u{1F69C}', weight: 2, cooldown: 1000, min: 'ungkille',
    title: 'MINISTERN PÅ TRAKTORN',
    text: 'När floden svämmade över utanför {stad} lånade din {post} {minister} en traktor av en bonde och körde själv ut i vattnet för att hjälpa folk. Bilderna är överallt: han i stövlar, med en gammal dam och hennes katt i skopan. Det enda problemet är att han skulle ha lett krismötet samtidigt.',
    when: (c) => c.min.ungkille >= 1 && c.st.safety < 40 && c.day > 30,
    choices: [
      { text: 'HYLLA HONOM SOM EN HJÄLTE', temp: { approval: 2 }, minHumor: 20, minLojal: 8, tip: 'Han får en medalj och en ny traktor att låna.' },
      { text: 'PÅMINN HONOM OM ATT HAN SKA LEDA, INTE KÖRA', temp: { stability: 1 }, minXp: 15, minHumor: -10, minKansla: 'sur', tip: 'Han nickar. Nästa översvämning sitter han i krisrummet, med stövlarna på.' },
      { text: 'GE HONOM ANSVAR FÖR KRISBEREDSKAPEN', cost: { pp: 3 }, perm: { safety: 1 }, minXp: 30, minLojal: 5, tip: 'Han övar med räddningstjänsten varje månad. Han kör båten själv.' },
      { text: 'GÖR TRAKTORN TILL ETT NATIONALMONUMENT', demo: [0, 4], temp: { ideopower: 2 }, minHumor: 15, tip: 'Traktorn står på ett torg. Bonden fick aldrig tillbaka den.' },
    ],
  },
  {
    id: 'kon_tatueringen', icon: '\u{1F58B}\u{FE0F}', weight: 2, cooldown: 1000, min: 'ungkille',
    title: 'TATUERINGEN',
    text: 'Efter en lång kväll med vännerna tatuerade din {post} {minister} landets valspråk över hela underarmen. Han visade den stolt på morgonmötet. Ett ord är felstavat. Det är det viktigaste ordet. Fotografierna har redan nått kvällstidningarna, och tatueraren har gett en intervju.',
    when: (c) => c.min.ungkille >= 1 && c.st.unrest < 35 && c.day > 20,
    choices: [
      { text: 'SÄG ATT STAVNINGEN ÄR GAMMALDAGS OCH FIN', temp: { approval: 1 }, minHumor: 15, minLojal: 5, tip: 'Språkforskarna protesterar. Folket tycker att det är gulligt.' },
      { text: 'BE HONOM BÄRA LÅNGÄRMAT', minHumor: -10, minKansla: 'krankt', tip: 'Han bär långärmat i juli. Alla vet ändå.' },
      { text: 'BETALA FÖR EN RÄTTELSE', cost: { money: 2 }, minHumor: 20, minLojal: 5, tip: 'Rättelsen blir en liten stjärna över ordet. Den är snygg, faktiskt.' },
      { text: 'ÄNDRA STAVNINGEN I VALSPRÅKET', demo: [0, 4], cost: { pp: 5 }, temp: { ideopower: 2 }, minLojal: 15, tip: 'Från i dag stavas valspråket som på hans arm. Skolböckerna trycks om.' },
    ],
  },
  {
    id: 'kon_forsvarar_dig', icon: '\u{1F4E2}', weight: 2, cooldown: 900, min: 'ungkille',
    title: 'HAN FÖRSVARADE DIG I TV',
    text: 'I en direktsänd debatt angrep oppositionen dig hårt. Din {post} {minister} reste sig, tog mikrofonen och kallade dem «ett gäng sura clowner utan en enda idé». Han menade väl och han var lojal, men programledaren tystnade och oppositionen kräver en ursäkt. Dina anhängare älskar det.',
    when: (c) => c.min.ungkille >= 1 && c.demo >= 3 && c.poll < 50 && c.day > 30,
    choices: [
      { text: 'TACKA HONOM OFFENTLIGT', temp: { approval: 1, stability: -1 }, minLojal: 12, minHumor: 15, tip: 'Han blir stolt. Oppositionen blir argare.' },
      { text: 'TACKA I ENRUM, BE OM LUGN UTÅT', minLojal: 5, minXp: 10, tip: 'Han förstår. Han säger «sura» i stället för «clowner» nästa gång.' },
      { text: 'BE OPPOSITIONEN OM URSÄKT', cost: { pp: 2 }, temp: { stability: 1 }, minHumor: -15, minKansla: 'krankt', minLojal: -5, tip: 'Han ser det som ett svek. Ni har ett långt samtal efteråt.' },
      { text: 'LÅT HONOM BE OM URSÄKT SJÄLV', demo: [6, 10], ind: { trustgov: 1 }, minHumor: -10, minKansla: 'sur', minXp: 15, tip: 'Ursäkten är kort och ärlig. Den blir bättre mottagen än debatten.' },
      { text: 'GÖR «SURA CLOWNER» TILL EN KAMPANJ', demo: [0, 5], temp: { ideopower: 2, approval: -1 }, minLojal: 10, tip: 'Affischerna sitter överallt. Clownerna klagar till ingen nytta.' },
    ],
  },
  {
    id: 'kon_fotbollslaget', icon: '\u{1F410}', weight: 2, cooldown: 1000, min: 'ungkille',
    title: 'STATEN KÖPTE ETT FOTBOLLSLAG',
    text: 'Det lilla fotbollslaget i {stad} skulle säljas på auktion. Din {post} {minister} var där som åskådare, men han räckte upp handen. Två gånger. Nu äger staten ett lag i tredje divisionen, en gräsklippare och en maskot i form av en gul get. Supportrarna sjunger hans namn.',
    when: (c) => c.min.ungkille >= 1 && c.st.income > -20 && c.st.welfare < 40 && c.day > 30,
    choices: [
      { text: 'BEHÅLL LAGET', cost: { money: 15 }, temp: { approval: 2 }, ind: { happiness: 0.2 }, minHumor: 20, tip: 'Laget vinner sin första match på ett år. Geten får en egen tröja.' },
      { text: 'SÄLJ LAGET VIDARE', res: { money: 5 }, temp: { approval: -1 }, minHumor: -15, minKansla: 'ledsen', tip: 'Han går på varje match ändå, i halsduk.' },
      { text: 'LÅT SUPPORTRARNA ÄGA DET', temp: { approval: 1 }, minHumor: 5, minXp: 10, tip: 'Supportrarna tar över. Han får en hedersplats på läktaren.' },
      { text: 'GÖR DET TILL STATENS LANDSLAG', demo: [0, 4], cost: { money: 20 }, temp: { ideopower: 2 }, minLojal: 10, tip: 'Tredje divisionen spelar nu i nationens färger. Domarna blir nervösa.' },
    ],
  },
  {
    id: 'kon_budet', icon: '\u{1F4BC}', weight: 2, cooldown: 1000, min: 'ungkilleillojal',
    title: 'ETT BUD FRÅN NÄRINGSLIVET',
    text: 'Ett stort bolag har erbjudit din {post} {minister} ett jobb med tre gånger högre lön och en tjänstebil som nästan kan flyga. Han har inte sagt nej. I stället kom han till ditt rum och sa: «Ge mig ett större departement, annars är jag borta på måndag.» Han tuggade tuggummi under hela samtalet.',
    when: (c) => c.min.ungkilleillojal >= 1 && c.st.gdp > -20 && c.day > 60,
    choices: [
      { text: 'GE HONOM MER ANSVAR', cost: { pp: 4 }, minLojal: 15, minHumor: 20, minXp: 20, tip: 'Han stannar och jobbar dubbelt. Tuggummit också.' },
      { text: 'SÄG ATT DÖRREN ÄR ÖPPEN', risk: { chance: 0.5,
        win: { text: 'Han stannar. Han hade aldrig tänkt gå, visar det sig.', minLojal: 10, minHumor: -10, minKansla: 'krankt' },
        lose: { text: 'Han går. På måndag syns han i bolagets reklamfilm.', minAvgang: true, temp: { approval: -1 } } }, tip: 'Ett chansval. Bluffar han?' },
      { text: 'LÅT HONOM GÅ', minAvgang: true, temp: { stability: 1 }, tip: 'Han går med ett leende. Departementet andas ut.' },
      { text: 'PÅMINN HONOM OM UTRESEFÖRBUDET', demo: [0, 4], temp: { statepower: 1 }, minLojal: -15, minHumor: -20, minKansla: 'arg', tip: 'Han stannar. Det var inte riktigt ett val.' },
    ],
  },

  // ===== TJEJERNA: LOJALA, PINSAMMA OCH KÄNSLOSAMMA =====
  {
    id: 'kon_prutten', icon: '\u{1F4A8}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'PRUTTEN PÅ TOPPMÖTET',
    text: 'Din {post} {minister} följde med dig till ett stort möte med ledare från hela världen. Precis när det blev tyst inför ditt tal pruttade hon. Högt. Alla hörde det, och tolkarna visste inte vad de skulle översätta. Efter mötet hittade du henne gråtande i korridoren. Hon bad om ursäkt tolv gånger.',
    when: (c) => c.min.ungtjej >= 1 && c.allies + c.claims >= 3 && c.st.stability < 45 && c.day > 30,
    choices: [
      { text: 'TRÖSTA HENNE: DET HÄNDER ALLA', minHumor: 25, minLojal: 10, tip: 'Hon slutar gråta. Till slut skrattar hon, lite grann.' },
      { text: 'SKÄMTA BORT DET I DITT TAL', rel: 1, temp: { approval: 1 }, minHumor: -10, minKansla: 'krankt', next: ['kon_prutt_brev', null], tip: 'Salen skrattar och stämningen lättar. Hon blir röd ända ut i öronen.' },
      { text: 'HÅLL HENNE BORTA FRÅN TOPPMÖTENA ETT TAG', rel: 1, minHumor: -20, minKansla: 'ledsen', minLojal: -5, tip: 'Hon förstår. Hon sitter hemma och tittar på nästa toppmöte på tv.' },
      { text: 'BE PRESSEN LÅTA HENNE VARA', demo: [6, 10], cost: { pp: 2 }, ind: { trustgov: 1 }, minLojal: 10, minHumor: 10, tip: 'De flesta tidningar respekterar det. En gör det inte.' },
      { text: 'STATENS TV: «ÅSKMULLER ÖVER {HUVUDSTAD}»', demo: [0, 4], temp: { ideopower: 1 }, ind: { pressfree: -1 }, minHumor: 10, tip: 'Enligt nyheterna åskade det. Alla som var där vet bättre.' },
    ],
  },
  {
    id: 'kon_filerna_public_service', icon: '\u{1F4C2}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'DINA FILER I KVÄLLSNYHETERNA',
    text: 'Din {post} {minister} skulle skicka en mapp till sin assistent men klickade fel. Mappen, full av dina personliga anteckningar, hamnade hos {ps}, som läste upp allt i kvällsnyheterna inför hela befolkningen: dina åsikter om ministrarna, din dietplan och en dikt du skrev en sen kväll. Hon har inte slutat gråta sedan dess.',
    when: (c) => c.min.ungtjej >= 1 && c.media.ps.budget >= 1 && c.st.approval < 40 && c.day > 40,
    choices: [
      { text: 'FÖRLÅT HENNE, DET VAR ETT MISSTAG', temp: { approval: -1 }, minHumor: 25, minLojal: 15, tip: 'Hon kramar dig. Hon kommer aldrig mer att klicka utan att läsa två gånger.' },
      { text: 'SKRATTA ÅT DET OFFENTLIGT', risk: { chance: 0.55,
        win: { text: 'Folket tycker att dikten var fin. Du blir mer omtyckt än förut.', temp: { approval: 2 }, minHumor: 15 },
        lose: { text: 'Ministrarna har hört vad du tycker om dem. Stämningen är iskall.', temp: { stability: -2 }, minHumor: -10, minKansla: 'krankt' } }, tip: 'Ett chansval. Det beror på vad folk minns mest.' },
      { text: 'TA IFRÅN HENNE ALLA FILER', temp: { stability: 1 }, minHumor: -25, minKansla: 'krankt', minLojal: -10, tip: 'Hon får bara se det som redan står i tidningen. Hon gråter igen.' },
      { text: 'HÅLL EN PRESSKONFERENS OM DIKTEN', demo: [6, 10], cost: { pp: 3 }, temp: { approval: 1 }, ind: { trustgov: 2 }, minHumor: 15, tip: 'Du läser dikten själv. Det blir det mest sedda klippet i år.' },
      { text: 'KRÄV ATT {PS} DRAR TILLBAKA ALLT', demo: [0, 4], temp: { statepower: 1 }, ind: { pressfree: -2 }, minLojal: 5, tip: 'Sändningen tas bort från arkivet. Folk har den redan i sina telefoner.' },
    ],
  },
  {
    id: 'kon_fel_tal', icon: '\u{1F48C}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'FEL TAL INFÖR VÄRLDEN',
    text: 'Din {post} {minister} skulle hålla {rike}s tal inför världens ledare. Hon tog fel papper ur väskan och läste med stort allvar upp sitt tal till bästa väninnans bröllop: om kärleken, om en resa till Mallorca och om en hund som heter Kaj. Hon märkte det först vid «skål för brudparet». Salen applåderade, osäkert.',
    when: (c) => c.min.ungtjej >= 1 && c.st.ideopower < 40 && c.day > 40,
    choices: [
      { text: 'SÄG ATT TALET HANDLADE OM VÄNSKAP', rel: 2, temp: { approval: 1 }, minHumor: 15, tip: 'Några ledare nickar. En av dem frågar efter Kaj.' },
      { text: 'BE ATT FÅ HÅLLA DET RIKTIGA TALET', cost: { pp: 3 }, rel: 1, minHumor: -10, minKansla: 'ledsen', minXp: 10, tip: 'Det riktiga talet är tråkigare. Ingen minns det.' },
      { text: 'LÅT NÅGON ANNAN HÅLLA TALEN FRAMÖVER', minHumor: -20, minKansla: 'krankt', minLojal: -5, tip: 'Hon förstår. Hon övar i spegeln varje kväll ändå.' },
      { text: 'STATENS TV SÄNDER ETT ANNAT TAL', demo: [0, 4], temp: { ideopower: 1 }, ind: { pressfree: -1 }, tip: 'Hemma hör folket ett allvarligt tal. Resten av världen hörde om Kaj.' },
    ],
  },
  {
    id: 'kon_kramen', icon: '\u{1F917}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'KRAMEN PÅ FLYGPLATSEN',
    text: 'Presidenten från {land} är känd för att aldrig le. När han steg av planet sprang din {post} {minister} fram och gav honom en stor kram, inför hela världspressen. Protokollet kräver en bugning. Livvakterna tog ett steg fram. Presidenten stod stel i tre sekunder, och sedan kramade han tillbaka.',
    when: (c) => c.min.ungtjej >= 1 && c.allies + c.wars >= 1 && c.st.approval < 45 && c.day > 30,
    choices: [
      { text: 'KALLA DET DEN NYA DIPLOMATIN', rel: 3, temp: { approval: 1 }, minHumor: 20, tip: 'Bilden går jorden runt. Presidenten ler på den.' },
      { text: 'BE {LAND} OM URSÄKT FÖR PROTOKOLLET', rel: 1, minHumor: -15, minKansla: 'krankt', tip: 'Ursäkten tas emot. Hon bugar nästa gång, mycket djupt.' },
      { text: 'LÅT HENNE TA HAND OM {LAND} FRAMÖVER', cost: { pp: 3 }, rel: 4, minXp: 30, minLojal: 10, tip: 'Presidenten svarar bara när hon ringer. Det är praktiskt.' },
      { text: 'BEORDRA FASTA HANDSLAG VID ALLA BESÖK', demo: [0, 4], temp: { statepower: 1 }, minHumor: -10, minKansla: 'sur', tip: 'Handslagen blir korrekta. Och mycket kalla.' },
    ],
  },
  {
    id: 'kon_mikrofonen', icon: '\u{1F399}\u{FE0F}', weight: 2, cooldown: 900, min: 'ungtjej',
    title: 'MIKROFONEN VAR PÅ',
    text: 'Efter en lång presskonferens om budgeten lutade sig din {post} {minister} mot sin pressekreterare och sa: «Nu ska jag hem och duscha länge och gråta lite.» Mikrofonen var på. Hela landet hörde det. Nu skriver tusentals att de känner precis likadant, och blommor börjar komma till departementet.',
    when: (c) => c.min.ungtjej >= 1 && c.st.unrest > -10 && c.st.approval < 50 && c.day > 20,
    choices: [
      { text: 'GE HENNE EN LEDIG EFTERMIDDAG', temp: { approval: 1 }, minLedig: 2, minHumor: 20, minLojal: 10, tip: 'Hon tar blommorna med sig hem. Hon kommer tillbaka glad.' },
      { text: 'SKÄMTA OM DET PÅ NÄSTA PRESSKONFERENS', temp: { approval: 2 }, minHumor: -10, minKansla: 'krankt', tip: 'Journalisterna skrattar. Hon skrattar inte.' },
      { text: 'LÅT MIKROFONKLIPPET GLÖMMAS BORT AV SIG SJÄLVT', minHumor: 5, tip: 'Det glöms bort på en vecka. Blommorna vissnar på två.' },
      { text: 'GÖR PSYKISK HÄLSA TILL EN STOR FRÅGA', demo: [5, 10], ideo: ['vanster', 'mitten'], cost: { pp: 4 }, ind: { happiness: 0.3 }, minLojal: 10, minHumor: 15, tip: 'Hon leder arbetet. Det blir hennes bästa år.' },
    ],
  },
  {
    id: 'kon_hunden', icon: '\u{1F436}', weight: 2, cooldown: 900, min: 'ungtjej',
    title: 'HUNDEN ÅT BUDGETEN',
    text: 'Din {post} {minister} tog med sin nervösa hund till budgetmötet, «för att den mår bättre med mig». Medan ni pratade om statsskulden åt hunden upp sista sidan av budgetpropositionen, den med alla siffror. Hon blev så generad att hon gömde sig under bordet tillsammans med hunden.',
    when: (c) => c.min.ungtjej >= 1 && c.debt > 40 && c.st.income < 50 && c.day > 20,
    choices: [
      { text: 'SKRIV OM SIDAN, HUNDEN ÄR FÖRLÅTEN', minHumor: 20, minLojal: 10, tip: 'Hon kommer fram under bordet. Hunden kommer fram med en siffra till.' },
      { text: 'FÖRBJUD HUNDAR PÅ MÖTENA', temp: { stability: 1 }, minHumor: -20, minKansla: 'ledsen', tip: 'Hunden väntar utanför. Den ylar under hela mötet.' },
      { text: 'GÖR HUNDEN TILL DEPARTEMENTETS MASKOT', cost: { money: 2 }, temp: { approval: 2 }, ind: { happiness: 0.1 }, minHumor: 25, tip: 'Hunden får en egen namnskylt. Den äter upp den.' },
      { text: 'HUNDEN FÅR EN MEDALJ I STATENS TV', demo: [0, 4], temp: { ideopower: 1 }, minHumor: 15, tip: '«Statens mest nitiska granskare av budgeten.» Folket skrattar i smyg.' },
    ],
  },
  {
    id: 'kon_brevet_folket', icon: '\u{1F4DD}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'BREVET TILL HELA FOLKET',
    text: 'Efter en veckas hård kritik skrev din {post} {minister} ett fyra sidor långt brev om sina känslor och lade ut det på regeringens sida. Det handlar om att vara ung, om att vilja väl och om att hon gråter i bilen på väg hem. Halva landet är rört. Den andra halvan undrar vem som styr landet.',
    when: (c) => c.min.ungtjej >= 1 && c.media.critical >= 10 && c.day > 30,
    choices: [
      { text: 'LÅT BREVET LIGGA KVAR', temp: { approval: 1, stability: -1 }, minHumor: 15, minLojal: 5, tip: 'Brevet blir delat en miljon gånger. Hon får tusen brev tillbaka.' },
      { text: 'TA BORT DET FRÅN REGERINGENS SIDA', temp: { stability: 1 }, minHumor: -20, minKansla: 'krankt', minLojal: -5, tip: 'Det försvinner. Hon lägger ut det på sitt eget konto i stället.' },
      { text: 'SKRIV ETT EGET BREV TILLBAKA TILL HENNE', cost: { pp: 2 }, temp: { approval: 1 }, minLojal: 15, minHumor: 25, tip: 'Hon läser det tio gånger. Hon kommer att följa dig vart som helst.' },
      { text: 'BJUD IN KRITIKERNA TILL ETT SAMTAL MED HENNE', demo: [6, 10], cost: { pp: 3 }, ind: { trustgov: 1 }, minXp: 20, minHumor: -5, minKansla: 'sur', tip: 'Samtalet är jobbigt. Två kritiker byter fot efteråt.' },
    ],
  },
  {
    id: 'kon_tar_skulden', icon: '\u{1F64F}', weight: 2, cooldown: 1000, min: 'ungtjejtrogen',
    title: 'HON VILL TA SKULDEN',
    text: 'Ett av dina löften har spruckit och tidningarna kräver ett huvud. Din {post} {minister} kommer in till dig med rödgråtna ögon: «Säg att det var mitt fel. Jag klarar det. Du är viktigare för landet än jag.» Hon menar det. Hon skulle gå genom eld för dig, och det vet ni båda.',
    when: (c) => c.min.ungtjejtrogen >= 1 && c.poll < 50 && c.day > 40,
    choices: [
      { text: 'TACKA JA, LÅT HENNE TA SMÄLLEN', temp: { approval: 2 }, minLojal: -20, minHumor: -30, minKansla: 'ledsen', tip: 'Du klarar dig. Hon får stå ensam i tre dagars rubriker.' },
      { text: 'TACKA NEJ OCH TA ANSVARET SJÄLV', cost: { pp: 4 }, temp: { approval: -1 }, minLojal: 20, minHumor: 20, minHeder: 5, tip: 'Hon glömmer det aldrig. Inte folket heller.' },
      { text: 'DELA PÅ SKULDEN', cost: { pp: 2 }, minLojal: 10, minHumor: 5, tip: 'Ni står sida vid sida på presskonferensen. Det ser ut som ett lag.' },
      { text: 'LÅT HENNE TA DEN OCH BELÖNA HENNE I TYSTHET', demo: [0, 5], cost: { money: 10 }, temp: { approval: 2 }, minLojal: -5, minKorr: 5, tip: 'Hon tar smällen och får en tjänstebil. Det känns ändå fel.' },
    ],
  },
  {
    id: 'kon_sover_pa_kontoret', icon: '\u{1F6CC}', weight: 2, cooldown: 1000, min: 'ungtjejtrogen',
    title: 'HON SOVER PÅ KONTORET',
    text: 'Vakterna har hittat din {post} {minister} sovande under skrivbordet tre nätter i rad. Hon har jobbat varje dag i fem veckor «för att du ska lyckas». Hon har ringar under ögonen, glömmer att äta och grät när skrivaren gick sönder. Men departementet har aldrig levererat mer.',
    when: (c) => c.min.ungtjejtrogen >= 1 && c.st.research < 45 && c.day > 40,
    choices: [
      { text: 'SKICKA HEM HENNE EN VECKA', minLedig: 7, minHumor: 25, minLojal: 10, tip: 'Hon sover i två dygn. Sedan ringer hon och frågar om skrivaren är lagad.' },
      { text: 'LÅT HENNE JOBBA, RESULTATEN ÄR FANTASTISKA', minXp: 50, minHumor: -25, minKansla: 'ledsen', minLojal: -5, tip: 'Departementet levererar. Hon gör det på reservkraft.' },
      { text: 'ANSTÄLL TRE MEDARBETARE ÅT HENNE', cost: { money: 10 }, minXp: 20, minHumor: 15, minLojal: 10, tip: 'Hon får hjälp och går hem klockan sex. Nästan varje dag.' },
      { text: 'INFÖR ARBETSTIDSREGLER FÖR MINISTRAR', ideo: ['vanster', 'mitten'], cost: { pp: 3 }, ind: { trustgov: 1 }, minHumor: 10, tip: 'Hela regeringen går hem i tid. Hon är den sista som lär sig.' },
    ],
  },
  {
    id: 'kon_kollegan', icon: '\u{1F92B}', weight: 2, cooldown: 1000, min: 'ungtjejtrogen',
    title: 'HON BERÄTTADE OM KOLLEGAN',
    text: 'Din {post} {minister} kommer in till dig och stänger dörren. Med darrande röst berättar hon att en annan minister skämtar om dig bakom din rygg och säger att du «inte sitter kvar till sommaren». Hon vill inte skvallra, säger hon, men hon tål inte att någon är illojal mot dig.',
    when: (c) => c.min.ungtjejtrogen >= 1 && c.min.count >= 6 && c.st.stability < 45 && c.day > 50,
    choices: [
      { text: 'TACKA HENNE OCH GÖR INGENTING MER', minLojal: 5, minHumor: 5, tip: 'Hon känner sig hörd. Kollegan fortsätter skämta.' },
      { text: 'KONFRONTERA KOLLEGAN', cost: { pp: 2 }, temp: { stability: 1 }, minLojal: 10, minHumor: 10, tip: 'Kollegan ber om ursäkt. Och undrar vem som skvallrade.' },
      { text: 'BE HENNE HÅLLA KOLL PÅ ALLA ÅT DIG', temp: { statepower: 1 }, minLojal: -5, minXp: 15, tip: 'Hon gör det. Hon gillar det inte. Du vet nu allt som sägs.' },
      { text: 'LÅT SÄKERHETSTJÄNSTEN FÖRHÖRA REGERINGEN', demo: [0, 4], temp: { statepower: 2, stability: -1 }, minHumor: -10, minKansla: 'sur', tip: 'Alla förhörs, även hon. Det trodde hon inte.' },
    ],
  },
  {
    id: 'kon_kommentarerna', icon: '\u{1F4AC}', weight: 2, cooldown: 900, min: 'ungtjej',
    title: 'KOMMENTARERNA',
    text: 'Mitt under regeringsmötet började din {post} {minister} plötsligt gråta. Hon hade läst kommentarerna under sin senaste intervju: om hennes röst, hennes kläder och om att hon är «för ung för att förstå något». Hon frågar tyst om du kan säga något offentligt, bara en mening, om att hon gör ett bra jobb.',
    when: (c) => c.min.ungtjej >= 1 && c.soc.users > 50 && c.st.approval < 45 && c.day > 20,
    choices: [
      { text: 'SÄG DET, HÖGT OCH TYDLIGT', cost: { pp: 1 }, temp: { approval: 1 }, minHumor: 25, minLojal: 15, tip: 'En mening räcker. Hon har den som bakgrundsbild i telefonen.' },
      { text: 'SÄG ATT HON MÅSTE TÅLA KRITIK', minXp: 10, minHumor: -25, minKansla: 'ledsen', minLojal: -10, tip: 'Hon nickar och slutar gråta. Det är inte samma sak som att må bra.' },
      { text: 'GE HENNE EN DAG UTAN TELEFON', minLedig: 1, minHumor: 15, tip: 'Hon går i skogen en hel dag. Hon kommer tillbaka lugnare.' },
      { text: 'STARTA EN KAMPANJ MOT NÄTHAT', demo: [6, 10], cost: { money: 15 }, ind: { happiness: 0.2 }, minLojal: 10, minHumor: 15, tip: 'Kampanjen blir stor. Hon blir dess ansikte.' },
      { text: 'LÅT POLISEN SPÅRA KOMMENTARERNA', demo: [0, 4], temp: { statepower: 1, freedom: -1 }, minHumor: 15, tip: 'Kommentarerna försvinner över en natt. Det gör några konton också.' },
    ],
  },
  {
    id: 'kon_fel_namn', icon: '\u{1F3A4}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'FEL NAMN PÅ PRESIDENTEN',
    text: 'På en direktsänd presskonferens med presidenten från {land} kallade din {post} {minister} honom vid namnet på en känd popstjärna. Hon hörde det själv, började fnissa och kunde inte sluta. Presidenten väntade. Fnisset blev ett skratt, skrattet blev tårar och till slut fick tolken ta över presskonferensen.',
    when: (c) => c.min.ungtjej >= 1 && c.claims >= 4 && c.st.stability < 50 && c.day > 30,
    choices: [
      { text: 'SKICKA EN ROLIG URSÄKT TILL {LAND}', rel: 2, minHumor: 10, tip: 'Presidenten svarar med en bild där han håller i en mikrofon.' },
      { text: 'BE HENNE RINGA PRESIDENTEN SJÄLV', rel: 1, minXp: 15, minHumor: -10, minKansla: 'krankt', tip: 'Samtalet går bra. Hon fnissar bara en gång.' },
      { text: 'SKICKA EN SIGNERAD SKIVA AV POPSTJÄRNAN', cost: { money: 3 }, rel: 3, temp: { approval: 1 }, minHumor: 15, tip: 'Presidenten spelar den på sitt kontor. Hans stab är förvånad.' },
      { text: 'STATENS TV: «ETT FEL I LJUDET»', demo: [0, 4], temp: { ideopower: 1 }, ind: { pressfree: -1 }, tip: 'Hemma hörde ingen något. Resten av världen hörde allt.' },
    ],
  },
  {
    id: 'kon_barfota', icon: '\u{1F462}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'BARFOTA PÅ PARADEN',
    text: 'På nationaldagens parad fastnade klacken för din {post} {minister} i ett galler mitt framför tv-kamerorna. Hon slet och drog och föll nästan. Till slut tog hon av sig båda skorna och gick resten av paraden barfota med ett stort leende. Bilden är på alla förstasidor, och folk lägger ut bilder på sina bara fötter.',
    when: (c) => c.min.ungtjej >= 1 && c.idn.pride < 60 && c.day > 30,
    choices: [
      { text: 'GÅ BARFOTA SJÄLV NÄSTA ÅR', temp: { approval: 2 }, minHumor: 20, minLojal: 5, tip: 'Det blir en ny tradition. Skomakarna är mindre glada.' },
      { text: 'BJUD HENNE PÅ ETT PAR NYA SKOR', cost: { money: 1 }, minHumor: 15, minLojal: 10, tip: 'Hon väljer gympaskor. Till varje parad från och med nu.' },
      { text: 'BE HENNE KLÄ SIG PRAKTISKT FRAMÖVER', minHumor: -10, minKansla: 'krankt', tip: 'Hon gör det. Bilden från paraden har hon kvar på väggen.' },
      { text: 'SKON PÅ ETT FRIMÄRKE', demo: [0, 4], temp: { ideopower: 1 }, idn: { pride: 2 }, minHumor: 15, tip: 'Frimärket säljer slut. Hon köper fyrtio stycken.' },
    ],
  },
  {
    id: 'kon_vill_du_ha_mig', icon: '\u{1F97A}', weight: 2, cooldown: 900, min: 'ungtjejtrogen',
    title: '«VILL DU FORTFARANDE HA MIG?»',
    text: 'Efter att du rättade henne på morgonmötet ligger ett långt meddelande i din telefon från din {post} {minister}. Hon skriver att hon har gjort allt för dig, att hon inte sover och att hon vill veta, ärligt: vill du fortfarande ha henne i regeringen? Meddelandet slutar med en ledsen gubbe och ordet «förlåt».',
    when: (c) => c.min.ungtjejtrogen >= 1 && c.st.approval < 50 && c.day > 30,
    choices: [
      { text: 'RING HENNE DIREKT', minHumor: 30, minLojal: 10, tip: 'Samtalet tar fem minuter. Hon sover gott för första gången på en vecka.' },
      { text: 'SVARA KORT: «JA. SES I MORGON.»', minHumor: 10, tip: 'Hon läser det femtio gånger. Det räcker, nästan.' },
      { text: 'LÅT HENNES FRÅGA STÅ OBESVARAD', minHumor: -25, minKansla: 'ledsen', minLojal: -10, tip: 'Hon kommer till jobbet med solglasögon. Hon tar inte av dem på hela dagen.' },
      { text: 'BJUD HELA DEPARTEMENTET PÅ MIDDAG', cost: { money: 3 }, minHumor: 25, minLojal: 15, minXp: 10, tip: 'Hon håller ett tal om dig. Alla blir lite rörda.' },
    ],
  },
  {
    id: 'kon_karaoke', icon: '\u{1F3B6}', weight: 2, cooldown: 1000, min: 'ungtjej',
    title: 'KARAOKE PÅ STATSMIDDAGEN',
    text: 'På statsmiddagen för drottningen från {land} tog din {post} {minister} mikrofonen under underhållningen och sjöng en kraftballad, med slutna ögon och hela hjärtat. På sista refrängen började hon gråta. Det blev knäpptyst. Sedan reste sig drottningen, tog den andra mikrofonen och sjöng med.',
    when: (c) => c.min.ungtjej >= 1 && c.st.welfare > -30 && c.allies >= 1 && c.day > 40,
    choices: [
      { text: 'APPLÅDERA STÅENDE', rel: 3, minHumor: 20, minLojal: 5, tip: 'Hela salen står upp. Drottningen bjuder hem henne på te.' },
      { text: 'BE OM URSÄKT FÖR SCENEN', rel: 1, minHumor: -15, minKansla: 'krankt', tip: 'Drottningen förstår inte vad du ber om ursäkt för.' },
      { text: 'SPELA IN EN SINGEL MED DROTTNINGEN', cost: { money: 10 }, rel: 4, temp: { approval: 2 }, minHumor: 25, tip: 'Singeln går upp på listorna i två länder samtidigt.' },
      { text: 'GÖR BALLADEN TILL STATENS NYA SÅNG', demo: [0, 4], temp: { ideopower: 2 }, minLojal: 10, tip: 'Alla skolor sjunger den varje morgon. Ingen sjunger den lika bra.' },
    ],
  },

  // ===== FÖLJDERNA (kedjor) =====
  {
    id: 'kon_lofte_rakning', icon: '\u{1F9FE}', chain: true, min: 'ungkille',
    title: 'RÄKNINGEN FÖR GRATISRESORNA',
    text: 'Tre månader med gratis kollektivtrafik har gjort bussarna fulla och kassan tom. Trafikbolagen vill ha betalt, och din {post} {minister} har ett nytt förslag: «Vi tar betalt av turisterna i stället. Bara turisterna. Jag har redan sagt det i en story.»',
    choices: [
      { text: 'BÖRJA TA BETALT IGEN', res: { money: 30 }, temp: { approval: -2 }, minHumor: -15, minKansla: 'sur', tip: 'Spärrarna stängs igen. Folk minns de gratis månaderna länge.' },
      { text: 'FORTSÄTT GRATIS OCH HÖJ SKATTEN', cost: { pp: 4 }, temp: { approval: 1, income: -1 }, perm: { welfare: 1 }, minHumor: 10, tip: 'Bussarna är fulla för alltid. Skattebetalarna muttrar.' },
      { text: 'TA BETALT AV TURISTERNA', res: { money: 15 }, ind: { tourists: -10 }, minHumor: 15, minXp: 10, tip: 'Turisterna betalar dubbelt. Färre kommer, men de som kommer åker buss.' },
    ],
  },
  {
    id: 'kon_prutt_brev', icon: '\u{2709}\u{FE0F}', chain: true, min: 'ungtjej',
    title: 'ETT BREV FRÅN EN PRESIDENT',
    text: 'En vecka efter toppmötet kommer ett handskrivet brev till din {post} {minister} från presidenten i {land}: «Det hände mig på en bröllopsmiddag 1987. Ingen minns det i dag. Håll huvudet högt.» Hon läser det tre gånger och gråter igen, men nu av glädje.',
    choices: [
      { text: 'LÅT HENNE SVARA PÅ BREVET', rel: 3, minHumor: 20, minXp: 10, tip: 'De blir brevvänner. Presidenten skickar vykort från varje resa.' },
      { text: 'RAMA IN BREVET PÅ DEPARTEMENTET', temp: { approval: 1 }, minHumor: 15, minLojal: 10, tip: 'Brevet hänger i entrén. Besökarna ler när de läser det.' },
      { text: 'BJUD IN PRESIDENTEN PÅ STATSBESÖK', cost: { money: 20 }, rel: 5, minHumor: 10, tip: 'Statsbesöket blir varmt. Ingen nämner toppmötet, men alla tänker på det.' },
    ],
  },
];
