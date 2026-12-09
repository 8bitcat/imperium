// IMPERIUM V5.31 STATISTIKEN V4 — HÄNDELSER SOM FÖLJER BUDGETEN OCH FORSKNINGEN.
// Carl 12-09: «Gör också statistiken och händelser mycket mer kopplade till researchen och budgeten».
// Händelserna frågar c.bud (policy.js: policyEventCtx):
//   c.bud.dom.<område>   poängen för området (budgetposterna mot start, reglagen, byggena, forskningen, lagarna)
//                        områdena: housing health edu safety labor family env infra welfare integ gov food
//   c.bud.w.<område>     dragkraften som hunnit glida in (−0,85 … 0,92)
//   c.bud.area(id)       en budgetpost nu delat med start (1 = orörd, 0,5 = halverad, 2 = dubblad)
//   c.bud.proj(id)       ett byggprojekt: 0 inget · 1 byggs · 2 står klart
//   c.bud.cuts, c.bud.ups   antal områden under 60 % / över 150 % av startläget
//   c.bud.calm           stabiliteten 0–1 (1 = lugnt land: politiken når ut och de mjuka taken är öppna)
// Grundtanken: en stark satsning ger en boom med egna problem (fulla BB, byggkranar, lärarbrist åt andra
// hållet), en svältbudget ger köer och stängda dörrar, och forskning plus pengar ger genombrott.
export const EVENTS = [

  // ===== BOSTÄDERNA =====
  {
    id: 'bu_kranarna', icon: '\u{1F3D7}\u{FE0F}', weight: 2, cooldown: 900, kind: 'valfard',
    title: 'KRANARNA ÖVER STADEN',
    text: 'Man kan räkna till fyrtio byggkranar från tornet i {huvudstad}. Bostadsbygget som budgeten satte igång går fortare än någon trodde, och köerna krymper för varje månad. Nu klagar grannarna på oväsendet, och byggföretagen säger att de saknar snickare.',
    when: (c) => c.bud.dom.housing >= 6 && c.day > 90,
    choices: [
      { text: 'LOCKA HIT SNICKARE FRÅN UTLANDET', cost: { money: 120 }, perm: { factory: 1 }, ind: { houseprice: -6 }, tip: 'Fler händer på bygget. Fler bostäder fortare.' },
      { text: 'BYGG LUGNARE — GRANNARNA FÅR SOVA', temp: { approval: 2, qol: 1 }, ind: { houseprice: 3 }, tip: 'Tystare kvällar. Kön krymper lite långsammare.' },
      { text: 'INVIGNINGSFEST I VARJE NYTT KVARTER', cost: { money: 40 }, temp: { approval: 3 }, tip: 'Tårta, band som klipps och ett tal av borgmästaren.' },
    ],
  },
  {
    id: 'bu_kon', icon: '\u{1F3E0}', weight: 2, cooldown: 800, kind: 'valfard',
    title: 'KÖN SOM ALDRIG TAR SLUT',
    text: 'Bostadskön i {stad} är nu tjugo år lång. Unga bor kvar hos sina föräldrar till trettio, och en annons för en etta i källaren fick tre tusen svar på en timme. Bostadsanslagen har krympt och bygglov tar en evighet. Tidningarna kallar det landets största misslyckande.',
    when: (c) => (c.bud.dom.housing <= -3 || c.bud.area('housebuild') <= 0.6) && c.day > 60,
    choices: [
      { text: 'ETT AKUTPROGRAM FÖR BOSTÄDER', cost: { money: 250 }, perm: { welfare: 1 }, ind: { homeless: -10, houseprice: -5 }, tip: 'Dyrt, men tusentals får en nyckel.' },
      { text: 'SKYLL PÅ KOMMUNERNA', cost: { pp: 4 }, temp: { stability: -1 }, griev: 4, tip: 'Ingen tror riktigt på det.' },
      { text: 'DET ÄR MARKNADEN, INTE POLITIKEN', temp: { approval: -3 }, griev: 6, ind: { homeless: 8 }, tip: 'Marknaden bygger inte där det inte lönar sig.' },
    ],
  },
  {
    id: 'bu_nya_staden', icon: '\u{1F3D8}\u{FE0F}', weight: 3, cooldown: 1500,
    title: 'DEN NYA STADEN INVIGS',
    text: 'Den första av de nya bostadsstäderna står klar: skolor, spårvagn, torg och tolv tusen lägenheter där det för tre år sedan var åker. De första familjerna flyttar in i dag, och en flicka på sju år klipper bandet. Frågan är vad staden ska heta.',
    when: (c) => c.bud.proj('newtown') === 2,
    choices: [
      { text: 'DÖP DEN EFTER LEDAREN', cost: { pp: 3 }, temp: { approval: -1, ideopower: 2 }, tip: 'Statyn ingår.' },
      { text: 'LÅT DE NYA INVÅNARNA RÖSTA', temp: { approval: 3, freedom: 1 }, ind: { trustgov: 2 }, tip: 'Det blir troligen något med en fågel.' },
      { text: 'KALLA DEN FRAMTIDEN', temp: { approval: 2, qol: 1 }, tip: 'Ett namn som också är ett löfte.' },
    ],
  },

  // ===== BARNAFÖDANDET =====
  {
    id: 'bu_bb_fullt', icon: '\u{1F476}', weight: 3, cooldown: 900, kind: 'valfard',
    title: 'BB ÄR FULLT',
    text: 'Familjepolitiken har gjort det: landet har inte sett så många födslar på femtio år. BB i {huvudstad} har ställt sängar i korridoren, barnvagnsaffärerna har slut i lager och förskolorna har köer. Barnmorskorna har inte haft semester sedan i våras.',
    when: (c) => c.bud.dom.family >= 8 && c.bud.calm >= 0.4,
    choices: [
      { text: 'BYGG FLER BB OCH FÖRSKOLOR', cost: { money: 220 }, perm: { welfare: 1, qol: 1 }, next: 'bu_bb_skolorna', tip: 'Barnen behöver platser i dag, och skolbänkar om sex år.' },
      { text: 'HÖJ LÖNERNA FÖR BARNMORSKORNA', cost: { money: 90 }, temp: { approval: 2, welfare: 1 }, ind: { life: 0.2 }, tip: 'De stannar, och fler vill bli barnmorskor.' },
      { text: 'DET ÄR ETT LYXPROBLEM', temp: { approval: -2 }, griev: 5, tip: 'Föräldrarna håller inte med.' },
    ],
  },
  {
    id: 'bu_bb_skolorna', icon: '\u{1F392}', chain: true,
    title: 'ALLA BARNEN SKA BÖRJA SKOLAN',
    text: 'Barnen från den stora babyboomen ska börja skolan, och det fattas fyrahundra klassrum. Rektorerna vill ha baracker på skolgårdarna och lärarutbildningen har dubbla kullar. En tidning skriver att landet äntligen har ett problem som andra länder skulle avundas.',
    choices: [
      { text: 'ETT SKOLBYGGE I VARJE KOMMUN', cost: { money: 180 }, perm: { research: 1, hdi: 1 }, tip: 'Nya skolor som håller i femtio år.' },
      { text: 'BARACKER TILLS VIDARE', cost: { money: 40 }, temp: { qol: -1 }, tip: 'Det blir trångt men det går.' },
      { text: 'STÖRRE KLASSER', temp: { approval: -2, research: -1 }, tip: 'Trettiotvå barn per lärare. Det går också — sämre.' },
    ],
  },
  {
    id: 'bu_barnvagnarna', icon: '\u{1F6BC}', weight: 2, cooldown: 900, kind: 'valfard',
    title: 'BARNVAGNARNA FÖRSVANN',
    text: 'Förskolorna slår igen, BB i tre län har stängt och föräldraförsäkringen har krympt. Unga par säger i en enkät att de inte har råd med barn. Statistikbyrån räknar ut att det om tjugo år saknas var femte person i arbetsför ålder.',
    when: (c) => c.bud.dom.family <= -3 && c.day > 120,
    choices: [
      { text: 'ÅTERSTÄLL FAMILJESTÖDET', cost: { money: 200 }, perm: { welfare: 1 }, temp: { approval: 2 }, tip: 'Det tar år innan det syns i födslarna.' },
      { text: 'SATSA PÅ INVANDRING I STÄLLET', cost: { pp: 5 }, temp: { integration: -1, gdp: 1 }, ind: { xenophobia: 2 }, tip: 'Arbetskraften kommer — men inte alla är glada.' },
      { text: 'ROBOTARNA TAR JOBBEN ÄNDÅ', temp: { approval: -2, research: 1 }, griev: 4, tip: 'Ingen robot har ännu bytt en blöja.' },
    ],
  },

  // ===== VÅRDEN =====
  {
    id: 'bu_kon_borta', icon: '\u{1F3E5}', weight: 2, cooldown: 1000,
    title: 'VÅRDKÖN ÄR BORTA',
    text: 'För första gången på trettio år finns ingen vårdkö i landet. Pengarna till primärvården och medicinforskningen har gett resultat: en höftoperation tar två veckor från remiss, och läkarna har tid att prata med patienterna. Utländska journalister vill förstå hur det gick till.',
    when: (c) => c.bud.dom.health >= 8 && c.res('medicine') >= 2,
    choices: [
      { text: 'SÄLJ VÅRD TILL UTLÄNDSKA PATIENTER', temp: { income: 2, gdp: 1 }, ind: { tourists: 4 }, tip: 'Pengar in — men kön kan komma tillbaka.' },
      { text: 'FLYTTA PENGAR TILL FÖREBYGGANDE VÅRD', cost: { money: 60 }, perm: { hdi: 1 }, ind: { life: 0.3 }, tip: 'Färre blir sjuka från början.' },
      { text: 'BJUD IN PRESSEN TILL ETT SJUKHUS', temp: { approval: 3, ideopower: 1 }, tip: 'Ett leende sjukhuschef på första sidan.' },
    ],
  },
  {
    id: 'bu_akuten', icon: '\u{1F691}', weight: 2, cooldown: 700, kind: 'valfard',
    title: 'AKUTEN STÄNGER I NATT',
    text: 'Akutmottagningen i {stad} stänger mellan tio på kvällen och sju på morgonen eftersom det inte finns pengar till nattpersonal. Ambulanserna kör sextio kilometer till nästa sjukhus. Sjuksköterskorna har skrivit ett öppet brev som delats en miljon gånger.',
    when: (c) => (c.bud.dom.health <= -3 || c.bud.area('health') <= 0.6 || c.bud.area('emergency') <= 0.5) && c.day > 60,
    choices: [
      { text: 'NÖDANSLAG TILL AKUTSJUKVÅRDEN', cost: { money: 150 }, temp: { approval: 2, welfare: 1 }, tip: 'Akuten öppnar igen nästa vecka.' },
      { text: 'SKICKA MILITÄRLÄKARE', cost: { man: 2 }, temp: { readiness: -1, approval: 1 }, tip: 'Försvaret täcker upp — ett tag.' },
      { text: 'HÄNVISA TILL VÅRDCENTRALEN', temp: { approval: -3, qol: -1 }, griev: 6, tip: 'Vårdcentralen stänger klockan fem.' },
    ],
  },
  {
    id: 'bu_medicin', icon: '\u{1F48A}', weight: 2, cooldown: 1200,
    title: 'GENOMBROTTET I LABBET',
    text: 'Forskarna på det statliga medicinlabbet har tagit fram ett vaccin mot en sjukdom som dödar hundratusentals om året i världen. Det kom ur de extra anslagen till medicinsk forskning. Läkemedelsbolagen står i kö för att köpa patentet.',
    when: (c) => c.bud.area('resmed') >= 1.4 && c.res('medicine') >= 3,
    choices: [
      { text: 'SÄLJ PATENTET TILL HÖGSTBJUDANDE', res: { money: 400 }, temp: { approval: -1 }, tip: 'Mycket pengar. Vaccinet blir dyrt för fattiga länder.' },
      { text: 'GE BORT DET TILL VÄRLDEN', temp: { approval: 3, ideopower: 3 }, rel: 8, tip: 'Hela världen tackar dig.' },
      { text: 'BEHÅLL DET OCH FORSKA VIDARE', res: { rp: 60 }, perm: { research: 1 }, tip: 'Labbet får mer att göra.' },
    ],
  },

  // ===== SKOLAN =====
  {
    id: 'bu_pisa', icon: '\u{1F393}', weight: 2, cooldown: 1100,
    title: 'PISA-RAKETEN',
    text: 'Femtonåringarna i {rike} har klättrat i den internationella skolmätningen, och lärarna får äran. Satsningen på lärarlöner, skolmat och mindre klasser har gett resultat på bara några år. Utbildningsministrar från tio länder vill göra studiebesök.',
    when: (c) => c.bud.dom.edu >= 6 && c.day > 180,
    choices: [
      { text: 'TA EMOT STUDIEBESÖKEN', temp: { ideopower: 2, approval: 1 }, rel: 3, tip: 'De vill se klassrummen, och du vill visa dem.' },
      { text: 'HÖJ LÄRARLÖNERNA IGEN', cost: { money: 120 }, perm: { research: 1 }, tip: 'De bästa lärarna stannar.' },
      { text: 'BEHÅLL KURSEN', temp: { approval: 2 }, tip: 'Det fungerar. Ändra inget.' },
    ],
  },
  {
    id: 'bu_lararna_gick', icon: '\u{1F4DA}', weight: 2, cooldown: 800, kind: 'valfard',
    title: 'LÄRARNA SOM GICK',
    text: 'Var tredje lärare i {stad} har sagt upp sig sedan skolbudgeten skars ned. Klasserna har trettiofem elever, matematiken undervisas av vikarier och skolmaten är en smörgås. Föräldrarna har bildat en förening som kräver pengarna tillbaka.',
    when: (c) => (c.bud.dom.edu <= -3 || c.bud.area('edu') <= 0.6 || c.bud.area('teachers') <= 0.5) && c.day > 90,
    choices: [
      { text: 'GE SKOLAN PENGARNA TILLBAKA', cost: { money: 180 }, temp: { approval: 2 }, perm: { research: 1 }, tip: 'Lärarna kommer tillbaka — sakta.' },
      { text: 'DIGITALA LEKTIONER FRÅN HUVUDSTADEN', cost: { money: 50 }, temp: { research: -1, approval: -1 }, tip: 'En lärare på en skärm för tusen elever.' },
      { text: 'FÖRÄLDRARNA FÅR HJÄLPA TILL', temp: { approval: -2, qol: -1 }, griev: 5, tip: 'Pappa undervisar i kemi. Det luktar svavel i köket.' },
    ],
  },

  // ===== TRYGGHETEN =====
  {
    id: 'bu_lugna_kvarteret', icon: '\u{1F46E}', weight: 2, cooldown: 1000,
    title: 'KVARTERET SOM BLEV LUGNT',
    text: 'I förorten som varit känd för skjutningar har det inte hänt något på ett år. Fler poliser, fritidsgårdar som håller öppet och domstolar som hinner med har gjort skillnad. Pensionärerna går ut på kvällen igen, och glassbaren har öppnat.',
    when: (c) => c.bud.dom.safety >= 6,
    choices: [
      { text: 'GÖR LIKADANT I HELA LANDET', cost: { money: 150 }, perm: { safety: 1 }, ind: { feelsafe: 3 }, tip: 'Samma recept överallt.' },
      { text: 'ÖPPNA EN POLISSTATION MED KAFÉ', cost: { money: 30 }, temp: { approval: 2 }, ind: { policetrust: 3 }, tip: 'Polisen bjuder på kaffe.' },
      { text: 'FLYTTA POLISERNA DIT DET BEHÖVS MER', temp: { safety: 1 }, tip: 'Det lugna kvarteret får klara sig själv.' },
    ],
  },
  {
    id: 'bu_polisen_kommer_inte', icon: '\u{1F6A8}', weight: 2, cooldown: 700, kind: 'trygghet',
    title: 'POLISEN KOMMER INTE',
    text: 'En butiksägare i {stad} ringde polisen fyra gånger om ett inbrott. Ingen kom. Sedan polisbudgeten skars finns tre patruller för en halv miljon invånare, och nu anställer butikerna egna vakter. Ett medborgargarde har börjat patrullera på nätterna.',
    when: (c) => (c.bud.dom.safety <= -3 || c.bud.area('police') <= 0.6) && c.day > 60,
    choices: [
      { text: 'FLER POLISER I MORGON', cost: { money: 160 }, temp: { safety: 2, approval: 1 }, ind: { feelsafe: 3 }, tip: 'Det tar två år att utbilda en polis.' },
      { text: 'FÖRBJUD MEDBORGARGARDET', cost: { pp: 4 }, temp: { freedom: -1, stability: 1 }, tip: 'Då finns ingen alls på nätterna.' },
      { text: 'LÅT VAKTBOLAGEN TA ÖVER', temp: { safety: -1, approval: -2 }, ind: { burglary: 6 }, griev: 4, tip: 'Den som har råd blir skyddad.' },
    ],
  },

  // ===== ARBETET OCH VÄLFÄRDEN =====
  {
    id: 'bu_arbetsformedlingen', icon: '\u{1F4BC}', weight: 2, cooldown: 1000,
    title: 'ARBETSFÖRMEDLINGEN SAKNAR KUNDER',
    text: 'Arbetsmarknadspolitiken har lyckats så bra att arbetsförmedlingen i {stad} har fler handläggare än arbetslösa. En handläggare har börjat ringa runt till folk som redan har jobb för att fråga om de trivs. Företagen säger att det inte finns folk att anställa.',
    when: (c) => c.bud.dom.labor >= 6 && (c.ind.unemp ?? 10) < 7,
    choices: [
      { text: 'LOCKA HIT ARBETSKRAFT', cost: { pp: 4 }, temp: { gdp: 2, integration: -1 }, tip: 'Företagen får folk. Alla är inte glada.' },
      { text: 'FLYTTA PENGARNA TILL UTBILDNING', perm: { research: 1 }, temp: { factory: -1 }, tip: 'Arbetsförmedlarna blir lärare.' },
      { text: 'FIRA MED EN EXTRA HELGDAG', temp: { approval: 3, gdp: -1 }, tip: 'En ledig dag för alla som jobbar — det vill säga alla.' },
    ],
  },
  {
    id: 'bu_svaltbudgeten', icon: '\u{2702}\u{FE0F}', weight: 3, cooldown: 600, kind: 'valfard',
    title: 'SVÄLTBUDGETEN',
    text: 'Budgeten har skurit i så många områden att det märks överallt: biblioteken stänger, bussarna går varannan timme och vårdcentralerna har telefontid tio minuter om dagen. Fackförbunden, kommunerna och kyrkan har för första gången gått ut i ett gemensamt upprop.',
    when: (c) => c.bud.cuts >= 6 && c.day > 60,
    choices: [
      { text: 'ÅNGRA DE VÄRSTA NEDSKÄRNINGARNA', cost: { money: 200, pp: 4 }, temp: { approval: 3, stability: 1 }, griev: -6, tip: 'Pengarna går tillbaka till det som syns mest.' },
      { text: 'FÖRKLARA ATT DET ÄR NÖDVÄNDIGT', cost: { pp: 6 }, temp: { approval: -1 }, ind: { trustgov: -3 }, tip: 'Ett tal på teve. Ingen blir gladare.' },
      { text: 'SKÄR ÄNNU MER', res: { money: 120 }, temp: { approval: -5, stability: -2 }, griev: 10, ind: { protests: 30 }, tip: 'Kassan fylls. Gatorna också.' },
    ],
  },
  {
    id: 'bu_staten_vaxer', icon: '\u{1F4B8}', weight: 2, cooldown: 800, kind: 'skatt',
    title: 'PENGARNA RÄCKER TILL ALLT',
    text: 'Budgeten har dubblats i så många områden att en ekonom på teve håller upp en kalkylator och skrattar. Folket gillar de nya simhallarna, de gratis tågen och de dubbla barnbidragen. Kreditinstituten har börjat ringa finansministern.',
    when: (c) => c.bud.ups >= 8,
    choices: [
      { text: 'HÖJ SKATTERNA FÖR ATT BETALA', res: { money: 150 }, temp: { approval: -3 }, griev: 5, tip: 'Någon måste betala. Nu är det skattebetalarna.' },
      { text: 'LÅNA OCH LE', temp: { approval: 2, stability: -1 }, tip: 'Räntan kommer senare.' },
      { text: 'GRANSKA VAD PENGARNA GER', cost: { pp: 3 }, perm: { statepower: 1 }, ind: { trustgov: 2 }, tip: 'Revisorerna får ett år på sig.' },
    ],
  },

  // ===== FORSKNINGEN =====
  {
    id: 'bu_ai_labbet', icon: '\u{1F916}', weight: 2, cooldown: 1200,
    title: 'STATENS AI LÖSTE KÖERNA',
    text: 'Den AI som det statliga forskningsanslaget betalade har lärt sig fördela tider på vårdcentraler, tåg och myndigheter. Väntetiderna har halverats på en månad. Fackförbunden oroar sig för jobben, och en riksdagsledamot vill veta vem som egentligen bestämmer.',
    when: (c) => c.bud.area('resai') >= 1.4 && c.res('computing') >= 3,
    choices: [
      { text: 'LÅT DEN STYRA MER', perm: { statepower: 1 }, temp: { qol: 2, freedom: -1 }, tip: 'Effektivt. Lite kusligt.' },
      { text: 'EN MÄNNISKA SKA ALLTID BESLUTA', cost: { pp: 3 }, temp: { approval: 2, freedom: 1 }, tip: 'AI:n föreslår, människan bestämmer.' },
      { text: 'SÄLJ DEN TILL ANDRA LÄNDER', res: { money: 300 }, temp: { ideopower: 1 }, tip: 'Femton länder vill köpa en kopia.' },
    ],
  },
  {
    id: 'bu_klimatlabbet', icon: '\u{1F333}', weight: 2, cooldown: 1200,
    title: 'CEMENT SOM ÄTER KOLDIOXID',
    text: 'Klimatforskarna som fick extra anslag har uppfunnit en cement som suger upp koldioxid när den härdar. Byggbolagen är intresserade men tveksamma — den kostar en tredjedel mer. Miljörörelsen kräver att alla statliga byggen använder den från i morgon.',
    when: (c) => c.bud.area('resclim') >= 1.4 && c.res('climate') >= 2,
    choices: [
      { text: 'ALLA STATLIGA BYGGEN SKA ANVÄNDA DEN', cost: { money: 140 }, perm: { qol: 1 }, temp: { approval: 2 }, tip: 'Dyrare byggen, renare luft.' },
      { text: 'SÄLJ LICENSER TILL VÄRLDEN', res: { money: 220 }, rel: 3, tip: 'Andra länder köper receptet.' },
      { text: 'LÅT MARKNADEN AVGÖRA', temp: { factory: 1 }, tip: 'Den blir billigare med tiden — kanske.' },
    ],
  },
  {
    id: 'bu_kaos_reformerna', icon: '\u{1F32A}\u{FE0F}', weight: 2, cooldown: 800, kind: 'kris',
    title: 'REFORMERNA SOM FASTNADE',
    text: 'Budgeten är full av satsningar men landet är för oroligt för att de ska nå ut. Pengarna till nya bostäder och sjukhus fastnar hos myndigheter som inte vågar fatta beslut, och entreprenörerna väntar på att oron ska lägga sig. En minister kallar det pengar i frysen.',
    when: (c) => c.bud.calm < 0.3 && (c.bud.dom.housing >= 4 || c.bud.dom.health >= 4 || c.bud.dom.family >= 4 || c.bud.dom.edu >= 4),
    choices: [
      { text: 'LUGNA LANDET FÖRST', cost: { pp: 6 }, temp: { stability: 3, unrest: -3 }, tip: 'Ordning först, reformerna sedan.' },
      { text: 'PUMPA UT PENGARNA ÄNDÅ', cost: { money: 150 }, temp: { approval: 2, corruption: 2 }, tip: 'En del når fram. En del försvinner.' },
      { text: 'VÄNTA UT ORON', temp: { approval: -2 }, tip: 'Pengarna ligger kvar i frysen.' },
    ],
  },

  // ===== MILJÖN, INFRASTRUKTUREN, INTEGRATIONEN, STYRET OCH MATEN =====
  {
    id: 'bu_luften', icon: '\u{1F343}', weight: 2, cooldown: 1100,
    title: 'LUFTEN SOM GÅR ATT ANDAS',
    text: 'För första gången på decennier klarar {huvudstad} alla gränsvärden för luften. Klimatanslagen, kollektivtrafiken och elbilsbonusen har gjort skillnad, och astmamottagningen på barnsjukhuset har halverat sina besök. Cyklisterna har tagit över två filer på stora gatan.',
    when: (c) => c.bud.dom.env >= 6,
    choices: [
      { text: 'BILFRIA SÖNDAGAR I ALLA STÄDER', temp: { qol: 2, approval: 1, gdp: -1 }, tip: 'Picknick på motorvägen.' },
      { text: 'MÄRKET GRÖNASTE HUVUDSTADEN', cost: { money: 40 }, ind: { tourists: 6 }, temp: { ideopower: 1 }, tip: 'Turisterna kommer för att andas.' },
      { text: 'NU KAN VI SATSA PÅ INDUSTRIN IGEN', temp: { factory: 2, qol: -1 }, tip: 'Röken kommer tillbaka.' },
    ],
  },
  {
    id: 'bu_taget_i_tid', icon: '\u{1F686}', weight: 2, cooldown: 1100,
    title: 'TÅGET GICK I TID',
    text: 'Järnvägen har fått så mycket pengar att alla tåg i landet gick i tid en hel månad. Tidningarna gjorde det till förstasidesnyhet, och en pendlare i {stad} berättar att han inte visste vad han skulle göra med de tjugo minuter han brukade vänta.',
    when: (c) => c.bud.dom.infra >= 6 || (c.bud.area('railways') >= 1.6 && c.res('infrastructure') >= 2),
    choices: [
      { text: 'BILLIGARE BILJETTER', cost: { money: 80 }, temp: { approval: 2, qol: 1 }, tip: 'Fler lämnar bilen hemma.' },
      { text: 'BYGG UT TILL LANDSBYGDEN', cost: { money: 160 }, perm: { gdp: 1 }, temp: { integration: 1 }, tip: 'Hela landet ska med.' },
      { text: 'EN MEDALJ TILL LOKFÖRARNA', temp: { approval: 1, ideopower: 1 }, tip: 'De har förtjänat den.' },
    ],
  },
  {
    id: 'bu_sprakcafeet', icon: '\u{1F5E3}\u{FE0F}', weight: 2, cooldown: 1100,
    title: 'SPRÅKCAFÉET',
    text: 'Integrationspengarna gick till språkcaféer, praktikplatser och mentorer i varje kommun. Ett år senare har de som kom till landet jobb snabbare än någonsin, och en kurdisk kock från {stad} har vunnit den nationella matlagningstävlingen med en kanelbulle.',
    when: (c) => c.bud.dom.integ >= 5,
    choices: [
      { text: 'GÖR MENTORERNA TILL ETT YRKE', cost: { money: 70 }, perm: { integration: 1 }, ind: { xenophobia: -2 }, tip: 'Fler mentorer, fler jobb.' },
      { text: 'KANELBULLEN BLIR NATIONALBAKELSE', temp: { approval: 2, integration: 1 }, tip: 'Med kardemumma, enligt kocken.' },
      { text: 'DET RÄCKER NU — SPARA PENGARNA', res: { money: 60 }, temp: { integration: -1 }, tip: 'Caféerna stänger efter sommaren.' },
    ],
  },
  {
    id: 'bu_revisorerna', icon: '\u{1F50D}', weight: 2, cooldown: 1100,
    title: 'REVISORERNA HITTADE INGET',
    text: 'Riksrevisionen har för första gången i historien granskat hela staten utan att hitta ett enda fall av mutor. De dubbla anslagen till revision och den digitala förvaltningen har gjort det svårt att fuska. Revisorerna själva verkar nästan besvikna.',
    when: (c) => c.bud.dom.gov >= 5,
    choices: [
      { text: 'PUBLICERA RAPPORTEN ÖVERALLT', temp: { approval: 2 }, ind: { trustgov: 4 }, tip: 'Folket får se det svart på vitt.' },
      { text: 'GRANSKA OCKSÅ KOMMUNERNA', cost: { pp: 3 }, perm: { statepower: 1 }, temp: { corruption: -2 }, tip: 'Där finns det säkert något.' },
      { text: 'KAN VI SKÄRA I REVISIONEN NU?', res: { money: 50 }, temp: { corruption: 1 }, tip: 'Det var ju inget att hitta.' },
    ],
  },
  {
    id: 'bu_rekordskorden', icon: '\u{1F33E}', weight: 2, cooldown: 1100,
    title: 'REKORDSKÖRDEN',
    text: 'Jordbruksforskningen och de nya bevattningsanslagen har gett den största skörden i landets historia. Silorna är fulla, priset på bröd har sjunkit och bönderna i {stad} vet inte var de ska ställa säckarna. Grannlandet har frågat om de kan köpa.',
    when: (c) => c.bud.dom.food >= 5,
    choices: [
      { text: 'EXPORTERA ÖVERSKOTTET', res: { money: 160 }, rel: 2, tip: 'Grannarna betalar bra.' },
      { text: 'GE BORT DET TILL SVÄLTANDE LÄNDER', temp: { ideopower: 2, approval: 2 }, rel: 6, tip: 'Världen minns det.' },
      { text: 'BYGG BEREDSKAPSLAGER', cost: { money: 50 }, perm: { readiness: 1 }, tip: 'Nästa missväxt slår mindre hårt.' },
    ],
  },
];
