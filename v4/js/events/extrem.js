// IMPERIUM — DET VÄRSTA OCH DET BÄSTA NÅGONSIN (prefix ex_). Carl 12-21: «Lägg också till händelser bland både
// ministrar, familjen men också ditt land overall. Som är otroligt pinsamma, dåliga, eller saboterande eller
// korruptionsmässiga, men också händelser som kan vara otroligt bra, genombrytande bra. Alltså det värsta ever, och
// sedan det bästa ever … Mycket dåliga: framförallt genom att ha allt för unga ministrar, familjen är för bortskämd
// eller har för mycket inflytande, eller stor ilska bland partier, eller om folkets missnöje är stort över specifika
// grejer. Mycket bra: uppstår av en bra ekonomi, starkt folk och en bra stabilitet i landet, även ett säkert land.»
// och: «valen måste ha med saken att göra, de får inte ha något annat syfte» — varje val här handlar om just den
// händelsen, och ingen valtext finns två gånger (inte heller i ministrar/unga/konen/sabotage/familj/familj2).
//
// Avsnitten:
//   ex_min_   KATASTROFERNA I KABINETTET — för många unga ministrar (c.min.genz), unga korrupta, djupt sårade,
//             illojala och uppköpta. Fältet min väljer ministern, when frågar c.min.<filter>.
//   ex_fam_   KATASTROFERNA I FAMILJEN — för bortskämda (bortskamd/tyrann), övermodiga, bittra, och familjen med
//             för mycket inflytande (c.fam.in >= 2, c.fam.party = partiets ilska). Fältet fam, when frågar c.fam.<…>.
//   ex_land_  KATASTROFERNA I LANDET — folkets missnöje över en sak (c.grievOf(slag) högt, kind = slaget), partiernas
//             ilska (c.poll lågt, ministrar på tvärs c.min.clash, politisk makt), korruptionen och krisen.
//   ex_bast_  GENOMBROTTEN — bara när landet är starkt: ekonomin (inkomst, BNP, inget underskott, kreditbetyg),
//             folket (godkännande, stolthet, hälsa, skola), stabiliteten (lite oro) och tryggheten (c.crimeRise lågt).
//             Några val kostar men ger ännu mer.
// Allt är rare: true och har höga trösklar — de ska vara sällsynta men gå att nå. Fel val i en katastrof kan ge en
// kedja (next) som gör det ännu värre; ett klokt val i ett genombrott kan ge en följd som gör det ännu bättre.
// Familjespel: pinsamt, elakt och dyrt — aldrig sexuellt, inga droger, inget våld i detalj.
// Genombrotten kräver mer än ett lugnt land: ett land som redan är stabilt och folkkärt (Sverige från start) ska också
// ha en stark ekonomi eller ett tryggt samhälle innan det bästa någonsin händer.
const ekonomiStark = (c) => c.st.income > 30 || c.st.gdp > 30 || c.st.factory > 40;
const tryggt = (c) => c.st.safety > 25 || c.crimeRise < 0.85;
const starkt = (c) => ekonomiStark(c) || tryggt(c);

export const EVENTS = [

  // ===================== KATASTROFERNA I KABINETTET =====================
  {
    id: 'ex_min_budgeten_live', icon: '\u{1F4F1}', rare: true, cooldown: 1200, min: 'genz',
    title: 'HELA BUDGETEN I EN LIVESÄNDNING',
    text: 'Din {post} {minister}, en av alla unga i din regering, sände live i natt och läste högt ur hela den hemliga budgeten, siffra för siffra, med emojis. Tvåhundratusen tittade. När börsen öppnade hade bankerna redan räknat ut varje skattehöjning, och valutan föll som en sten. {fornamn} har bytt profilbild till en raket.',
    when: (c) => c.min.genz >= 3 && c.min.count >= 5 && c.st.stability < 50 && c.day > 60,
    choices: [
      { text: 'LÅT VALUTAN FALLA OCH VÄNTA UT PANIKEN', temp: { income: -16, gdp: -12, approval: -10 }, ind: { stockcap: -22 }, tip: 'Gratis i dag. Det kostar hela kvartalet.' },
      { text: 'LÄGG FRAM BUDGETEN I KAMMAREN SAMMA KVÄLL', cost: { pp: 25 }, temp: { income: -6, stability: -8, polpower: -12 }, tip: 'Kammaren röstar utan att ha läst. Marknaden lugnar sig, ledamöterna gör det inte.' },
      { text: 'FÖRSVARA VALUTAN MED STATENS RESERVER', cost: { money: 650 }, temp: { income: -4 }, ind: { stockcap: -6 }, tip: 'Reserverna tar slut fort, men valutan håller.' },
      { text: 'TA IFRÅN {FORNAMN} ALLA HEMLIGA HANDLINGAR', minLojal: -25, minHumor: -35, minKansla: 'krankt', minXp: -150, temp: { income: -10, gdp: -6 }, next: ['ex_min_skarmdumparna', null], tip: '{fornamn} blir djupt sårad. {Han} har fortfarande sin telefon.' },
    ],
  },
  {
    id: 'ex_min_skarmdumparna', icon: '\u{1F4F8}', chain: true, min: 'genz',
    title: 'SKÄRMDUMPARNA',
    text: 'Efter att ha förlorat sina hemliga handlingar har {fornamn} lagt ut skärmdumpar från regeringens interna chatt. Fyrahundra bilder. Där syns vad ministrarna egentligen tycker om varandra, om dig och om folket. Den mest delade bilden är ditt eget meddelande: «Folk glömmer allt på en vecka.» Det har inte glömts på en vecka.',
    choices: [
      { text: 'BEKRÄFTA ATT BILDERNA ÄR ÄKTA', temp: { approval: -14, stability: -8 }, ind: { trustgov: -10 }, minAvgang: true, tip: 'Ärligt, och det svider. {fornamn} lämnar regeringen.' },
      { text: 'HÅLL ETT TAL OM VAD DU MENADE MED VECKAN', cost: { pp: 20 }, temp: { approval: -5, polpower: -6 }, tip: 'Talet är bra. Ingen lyssnar på det, alla lyssnar på skärmdumpen.' },
      { text: 'PÅSTÅ ATT ALLA BILDER ÄR FÖRFALSKADE', temp: { approval: -20 }, perm: { corruption: 4 }, mod: 'scandal', tip: 'Två bilder har du själv delat förut. Någon hittar dem.' },
      { text: 'BYT HELA REGERINGENS CHATT TILL PAPPER', cost: { money: 120 }, temp: { statepower: -6, approval: -8 }, minLojal: -15, tip: 'Inget läcker längre. Inget blir heller gjort i tid.' },
    ],
  },
  {
    id: 'ex_min_prislistan', icon: '\u{1F366}', rare: true, cooldown: 1200, min: 'ungkorrupt',
    title: 'PRISLISTAN I GRUPPCHATTEN',
    text: 'En visselblåsare har lämnat ut en gruppchatt där {minister} och tre andra unga ministrar säljer bygglov, tillstånd och medborgarskap. Priserna står i glassar: en glass för ett bygglov, tre glassar för ett pass, en hel glassbil för ett statligt kontrakt. Chatten heter «Företaget». Varje tidning i landet har den.',
    when: (c) => c.min.ungkorrupt >= 1 && c.min.genz >= 3 && c.st.corruption > -25 && c.day > 60,
    choices: [
      { text: 'LÅT ÅKLAGAREN GÅ IGENOM VARJE AFFÄR', cost: { pp: 30 }, minAvslojad: true, minAvgang: true, perm: { corruption: -8 }, temp: { approval: -10, stability: -8 }, tip: 'Det tar ett år. Varje vecka kommer en ny rubrik, men sedan är det rent.' },
      { text: 'ANNULLERA VARJE TILLSTÅND SOM SÅLTS', cost: { money: 350 }, minRen: true, perm: { corruption: -4 }, temp: { gdp: -9, income: -7 }, tip: 'Hundratals byggen stoppas mitt i. Ingen vet vem som har rätt till sitt hus.' },
      { text: 'KALLA DET ETT SKÄMT MELLAN KOMPISAR', perm: { corruption: 10 }, temp: { approval: -16 }, mod: 'scandal', next: ['ex_min_foretaget_vaxer', null], tip: 'Ingen tror på det. Glassbilen syns på bild utanför ministerns hus.' },
      { text: 'STÄNG CHATTEN OCH SÄG INGENTING MER', mod: 'cover_up', perm: { corruption: 6 }, minKorr: 15, temp: { approval: -7 }, tip: 'Chatten är borta. «Företaget» öppnar en ny med ett annat namn.' },
    ],
  },
  {
    id: 'ex_min_foretaget_vaxer', icon: '\u{1F3E2}', chain: true, min: 'ungkorrupt',
    title: '«FÖRETAGET» HAR FÅTT FILIALER',
    text: 'Gruppchatten «Företaget» har nu fyrtio medlemmar: generaldirektörer, borgmästare och två domare. {fornamn} är admin och har infört medlemsnivåer i guld, silver och brons. En utländsk bank har öppnat konton åt alla. Det här är inte längre ett skämt mellan kompisar, och omvärlden har slutat skratta.',
    choices: [
      { text: 'GÖR EN RAZZIA MOT ALLA FYRTIO SAMTIDIGT', cost: { pp: 45 }, minAvgang: true, minAvslojad: true, perm: { corruption: -12 }, temp: { stability: -14, statepower: 8 }, tip: 'Fyrtio dörrar på en morgon. Landet vaknar till en ny regering i halva förvaltningen.' },
      { text: 'FRYS KONTONA I DEN UTLÄNDSKA BANKEN', cost: { money: 200, pp: 20 }, perm: { corruption: -5 }, rel: -8, tip: 'Banken protesterar, men pengarna står still.' },
      { text: 'BLI SJÄLV MEDLEM I GULDNIVÅN', res: { money: 900 }, perm: { corruption: 18 }, mod: 'rampant_corruption', rel: -15, tip: 'Du tjänar mer än någonsin. Landet blir något annat.' },
      { text: 'LÅT DEM SKÖTA SINA AFFÄRER I FRED', perm: { corruption: 12, statepower: -8 }, temp: { approval: -12, gdp: -8 }, tip: 'Staten finns kvar på papperet. Den riktiga staten heter «Företaget».' },
    ],
  },
  {
    id: 'ex_min_toppmotet', icon: '\u{1F3AE}', rare: true, cooldown: 1200, min: 'ungkilleillojal',
    title: 'RÖSTCHATTEN PÅ TOPPMÖTET',
    text: 'På världens största toppmöte glömde din unga {post} {minister} att stänga av mikrofonen. I tjugo minuter hördes {han}, med spelrösten på, kalla värdlandets ledare för en «NPC» och berätta att {han} snart ska starta ett eget parti och ta din plats. Trettio länders delegationer satt med hörlurar och lyssnade.',
    when: (c) => c.min.ungkilleillojal >= 1 && c.min.genz >= 3 && c.day > 60,
    choices: [
      { text: 'RING VÄRDLANDETS LEDARE OCH BE OM URSÄKT', cost: { pp: 20 }, rel: -6, temp: { approval: -6 }, tip: 'Ledaren tar emot ursäkten. Ordet «NPC» lever kvar i hela världens tidningar.' },
      { text: 'LÅT {FORNAMN} STARTA SITT PARTI', minAvgang: true, temp: { polpower: -18, stability: -10 }, ind: { trustgov: -8 }, tip: 'Partiet får tolv procent i första mätningen. Alla rösterna kom från dig.' },
      { text: 'FLYG HEM {HONOM} INNAN GALAMIDDAGEN', cost: { money: 40 }, minLedig: 45, minLojal: -20, rel: -12, tip: '{Han} sänder live från flygplanet hela vägen hem.' },
      { text: 'SÄG ATT DET VAR EN PLANERAD PROVOKATION', rel: -24, temp: { ideopower: 8, approval: -8 }, minLojal: 10, tip: 'Hemma tror några på det. Utomlands tror ingen på något du säger.' },
    ],
  },
  {
    id: 'ex_min_rostmeddelandet', icon: '\u{1F399}\u{FE0F}', rare: true, cooldown: 1200, min: 'ungsur', myn: 'any',
    title: 'SPARKADE ALLA MED ETT RÖSTMEDDELANDE',
    text: 'Din unga {post} {minister} var på dåligt humör i morse. Klockan sju fick alla anställda på {myndighet} samma röstmeddelande: «Ni är sparkade, allihop, jag orkar inte.» Klockan åtta stod byggnaden tom. Klockan nio upptäckte folket att ingen längre svarade i telefon, betalade ut något eller låste upp något.',
    when: (c) => c.min.ungsur >= 1 && c.min.genz >= 3 && c.myn.open >= 1 && c.day > 50,
    choices: [
      { text: 'ANSTÄLL VARENDA EN IGEN MED BONUS', cost: { money: 300 }, temp: { stability: -4 }, minHumor: -20, minKansla: 'sur', tip: 'De kommer tillbaka, dyrare och misstänksamma.' },
      { text: 'LÅT MYNDIGHETEN STÅ TOM EN MÅNAD', mynBudget: -3, temp: { approval: -14, welfare: -10, statepower: -10 }, tip: 'Det blir billigt. Folk får vänta på allt.' },
      { text: 'SÄTT EN NY CHEF SOM RINGER UPP ALLA', cost: { pp: 15 }, mynChef: true, mynBudget: -1, temp: { statepower: -5 }, tip: 'Den nya chefen ringer i tre dagar. Två tredjedelar svarar.' },
      { text: 'TA BORT RÖSTMEDDELANDEN FRÅN {FORNAMN}', minHumor: -30, minKansla: 'arg', minXp: -100, mynBudget: -2, temp: { approval: -9 }, tip: '{Han} får bara skriva nu. Myndigheten står fortfarande tom.' },
    ],
  },
  {
    id: 'ex_min_bunkerselfien', icon: '\u{1F5FA}\u{FE0F}', rare: true, cooldown: 1200, min: 'viral',
    title: 'SELFIEN FRAMFÖR KRIGSKARTAN',
    text: 'Din {post} {minister}, alltid i telefonen, la ut en selfie från försvarets bunker. Bakom {honom} syns hela försvarsplanen: varje bas, varje robotstation och varje reservlager, i skarp upplösning. Bilden fick en halv miljon hjärtan, varav ett från arméns högkvarter i {granne}.',
    when: (c) => c.min.viral >= 1 && c.min.genz >= 2 && c.st.readiness < 60 && c.day > 60,
    choices: [
      { text: 'FLYTTA VARJE BAS SOM SYNS PÅ BILDEN', cost: { money: 700, man: 10 }, temp: { readiness: -6 }, tip: 'Ett halvår av flyttlass. Planen är hemlig igen.' },
      { text: 'GÖR OM HELA FÖRSVARSPLANEN', cost: { pp: 30, rp: 60 }, temp: { readiness: -10, milpower: -4 }, tip: 'Generalerna arbetar dygnet runt. En ny plan som ingen har sett.' },
      { text: 'LÅT BASERNA STÅ KVAR DÄR DE STÅR', temp: { readiness: -22, milpower: -16 }, rel: -6, tip: 'Gratis. Varje grannland vet nu exakt var du är svag.' },
      { text: 'LÄGG UT EN FALSK KARTA SOM SVAR', cost: { pp: 15 }, temp: { readiness: -12 }, risk: { chance: 0.4, win: { text: 'Grannarna går på det och tror att den första bilden var påhittad.', temp: { readiness: 10 } }, lose: { text: 'Den falska kartan har samma logga som den äkta. Alla skrattar.', temp: { approval: -10, milpower: -6 } } }, tip: 'Ett spel med höga insatser.' },
    ],
  },
  {
    id: 'ex_min_dagbokspodden', icon: '\u{1F3A7}', rare: true, cooldown: 1200, min: 'ungtjejdjup',
    title: 'DAGBOKSPODDEN I FYRTIO DELAR',
    text: 'Din unga {post} {minister} har mått mycket dåligt länge. I natt släppte hon «Dagboken», en podd i fyrtio delar där hon läser ur sin dagbok från regeringen: vem som gråter på toaletten, vem som somnar på mötena, och vad du sa om folket när du trodde att ingen hörde. Den ligger etta i hela världen.',
    when: (c) => c.min.ungtjejdjup >= 1 && c.min.genz >= 2 && c.day > 60,
    choices: [
      { text: 'GÅ MED I PODDEN OCH SVARA PÅ ALLT', cost: { pp: 25 }, temp: { approval: -6 }, minHumor: 30, ind: { trustgov: -3 }, tip: 'Ni pratar i tre timmar. Det blir det mest lyssnade avsnittet.' },
      { text: 'LÅT DE ANDRA MINISTRARNA SVARA I EGNA AVSNITT', temp: { stability: -12, approval: -8 }, minHumor: 10, tip: 'Hela regeringen poddar mot varandra i en månad. Folket lyssnar på allt.' },
      { text: 'BE HENNE PAUSA PODDEN EFTER DEL TRE', minHumor: -25, minKansla: 'krankt', temp: { approval: -14 }, ind: { trustgov: -6 }, tip: 'Paus blir ett nytt avsnitt: «Ledaren ville tysta mig».' },
      { text: 'TA ETT SAMTAL OM HUR HON EGENTLIGEN MÅR', cost: { pp: 10 }, minHumor: 45, minLojal: 20, temp: { approval: -9 }, tip: 'Podden fortsätter. Men del fyrtio slutar med ett tack till dig.' },
    ],
  },
  {
    id: 'ex_min_turneringen', icon: '\u{1F3B2}', rare: true, cooldown: 1200, min: 'genz', kind: 'frihet',
    title: 'LAGEN SOM VANNS I EN TURNERING',
    text: 'Regeringen har så många unga ministrar att oppositionen kallar den «Barnkammaren». I går höll de unga ett regeringssammanträde som en spelturnering, där den som förlorade fick skriva under nästa lagförslag. {minister} förlorade finalen. Nu gäller en lag som ingen läst, och den tar bort helgdagarna för alla över trettio.',
    when: (c) => c.min.genz >= 4 && c.min.genz * 3 >= c.min.count && c.day > 80,
    choices: [
      { text: 'RIV LAGEN I KAMMAREN DIREKT', cost: { pp: 30 }, temp: { polpower: -8, approval: -6 }, minXp: -80, tip: 'Helgdagarna är tillbaka. Respekten för regeringen kommer inte tillbaka lika fort.' },
      { text: 'LÅT LAGEN GÄLLA TILLS VIDARE', griev: 28, temp: { approval: -18, unrest: 14 }, ind: { protests: 50 }, tip: 'Alla över trettio är arga på samma gång.' },
      { text: 'INFÖR EN ÅLDERSGRÄNS PÅ TRETTIO FÖR MINISTRAR', cost: { pp: 40 }, minAvgang: true, temp: { stability: -10, approval: 8 }, perm: { polpower: -4 }, tip: 'Hälften av regeringen får gå. Den andra halvan är tyst.' },
      { text: 'GÖR SAMMANTRÄDENA TRÅKIGA IGEN', minHumor: -20, minKansla: 'sur', temp: { approval: -10 }, griev: 12, tip: 'Inga spel, bara papper. Lagen gäller fortfarande i en månad.' },
    ],
  },
  {
    id: 'ex_min_hela_kabinettet_salt', icon: '\u{1F575}\u{FE0F}', rare: true, cooldown: 1200, min: 'bought',
    title: 'HELA KABINETTET VAR TILL SALU',
    text: 'Underrättelsetjänsten har avslöjat att din {post} {minister} i ett år har skickat varje ministers telefonnummer, varje mötesprotokoll och varje röstning till {kopare}. Inget du bestämt har varit hemligt. {fornamn} har dessutom sålt informationen vidare till två andra köpare, med rabatt.',
    when: (c) => c.min.bought >= 1 && (c.min.genz >= 2 || c.min.illojal >= 1) && c.day > 90,
    choices: [
      { text: 'BYT VARJE TELEFON OCH VARJE NYCKELKORT', cost: { money: 400, pp: 15 }, minAvgang: true, temp: { statepower: -6 }, tip: 'Ett år av hemligheter är redan borta, men nu är dörren stängd.' },
      { text: 'MATA {KOPARE} MED FALSKA PROTOKOLL', cost: { pp: 25 }, risk: { chance: 0.5, win: { text: 'Köparen satsar allt på falska planer och förlorar en förmögenhet.', res: { money: 500 }, temp: { statepower: 8 } }, lose: { text: 'Köparen märker spelet och läcker allt riktigt på en gång.', temp: { stability: -16, approval: -12 } } }, tip: 'Ett farligt spel med en minister du inte kan lita på.' },
      { text: 'AVSLÖJA ALLT INFÖR HELA VÄRLDEN', minAvslojad: true, minAvgang: true, rel: -14, temp: { approval: -12, stability: -8 }, tip: 'Ärligt. Varje land du förhandlat med i år ringer och är arg.' },
      { text: 'LÅTSAS ATT INGET HAR LÄCKT', perm: { statepower: -8, corruption: 6 }, temp: { stability: -14 }, tip: '{kopare} läser fortfarande allt. Nu vet du om det.' },
    ],
  },
  {
    id: 'ex_min_ungdomsrevolten', icon: '\u{26D3}\u{FE0F}', rare: true, cooldown: 1200, min: 'rasande',
    title: 'UNGDOMSREVOLTEN I KANSLIHUSET',
    text: 'Fyra av dina unga ministrar, med den rasande {minister} i spetsen, har låst sig fast vid kanslihusets dörrar med cykellås. De kräver att du avgår och att regeringen styrs av en omröstning i en app. Ingen kommer in eller ut. Utanför står tusentals unga och sjunger. Regeringen har inte kunnat sammanträda på fyra dagar.',
    when: (c) => c.min.rasande >= 1 && c.min.genz >= 4 && c.st.stability < 40 && c.day > 80,
    choices: [
      { text: 'LÅS UPP DEM OCH LÅT DEM VÄLJA EN SAK', cost: { pp: 30 }, minHumor: 40, temp: { approval: 4, polpower: -12 }, tip: 'De vill ha gratis kollektivtrafik. Det kostar, men låsen är borta.' },
      { text: 'FLYTTA REGERINGEN TILL ETT ANNAT HUS', cost: { money: 250 }, temp: { stability: -10, statepower: -8 }, tip: 'Ni styr från en gympasal. Låsen sitter kvar på det gamla huset.' },
      { text: 'KLIPP AV CYKELLÅSEN INFÖR KAMEROR', minAvgang: true, temp: { unrest: 18, approval: -14 }, ind: { protests: 60 }, tip: 'Bilden på bultsaxen blir ungdomens nya symbol.' },
      { text: 'SITT KVAR OCH STYR PÅ DISTANS', temp: { stability: -18, statepower: -14, approval: -10 }, tip: 'Gratis. Landet styrs i en månad via videosamtal som ingen svarar på.' },
    ],
  },
  {
    id: 'ex_min_fn_talet', icon: '\u{1F3A4}', rare: true, cooldown: 1200, min: 'jattepinsam',
    title: 'FEL TAL I FN',
    text: 'Din {post} {minister}, redan generad över allt, höll landets tal i FN:s generalförsamling. {Han} läste fel papper: ett skämttal som kompisarna skrivit, där varje land får ett elakt smeknamn. Efter det sjätte smeknamnet gick de första delegationerna. Efter det tjugonde var salen tom. Hela talet ligger på nätet med undertexter på sex språk.',
    when: (c) => c.min.jattepinsam >= 1 && c.min.genz >= 2 && c.day > 60,
    choices: [
      { text: 'SKRIV ETT PERSONLIGT BREV TILL VARJE LAND', cost: { pp: 35 }, rel: -8, minHumor: 15, tip: 'Hundranittiotre brev. De flesta svarar artigt.' },
      { text: 'LÅT {FORNAMN} HÅLLA DET RIKTIGA TALET I MORGON', cost: { pp: 15 }, rel: -14, minHumor: 25, minXp: 60, tip: 'Salen är halvfull. Det riktiga talet är bra, men ingen pratar om det.' },
      { text: 'SÄG ATT SMEKNAMNEN VAR MENADE SOM BERÖM', rel: -28, temp: { approval: -6 }, tip: 'Länderna läser smeknamnen en gång till. De var inte beröm.' },
      { text: 'LÅT {FORNAMN} LÄMNA DIPLOMATIN FÖR GOTT', minAvgang: true, rel: -16, temp: { approval: -4 }, tip: 'Världen ser att du tog det på allvar. Smeknamnen finns kvar.' },
    ],
  },
  {
    id: 'ex_min_avhoppet', icon: '\u{1F6AA}', rare: true, cooldown: 1200, min: 'illojal',
    title: 'TRE MINISTRAR GICK ÖVER I DIREKTSÄNDNING',
    text: 'Mitt i nyhetssändningen klev din illojala {post} {minister} och två andra ministrar fram bredvid oppositionsledaren och meddelade att de byter sida. De tar med sig sina röster, sina rådgivare och dina planer för nästa år. Din majoritet i kammaren försvann på fyra minuter.',
    when: (c) => c.min.illojal >= 3 && c.poll < 50 && c.day > 100,
    choices: [
      { text: 'FÖRHANDLA FRAM ETT NYTT SAMARBETE I NATT', cost: { pp: 40 }, temp: { polpower: -10, stability: -6 }, tip: 'Ett tunt samarbete med partier som inte gillar dig. Det håller, för nu.' },
      { text: 'STYR MED MINORITET OCH LÄGG FRAM FÄRRE LAGAR', temp: { polpower: -22, stability: -12, statepower: -6 }, tip: 'Gratis. Varje lag blir en strid du förlorar.' },
      { text: 'ERBJUD DE TRE BÄTTRE POSTER FÖR ATT KOMMA TILLBAKA', cost: { pp: 20, money: 150 }, minLojal: 20, perm: { corruption: 5 }, temp: { approval: -10 }, tip: 'Två kommer tillbaka. Alla vet vad det kostade.' },
      { text: 'KALLA DEM FÖRRÄDARE I EN TV-INTERVJU', temp: { polpower: -16, ideopower: 10, unrest: 10 }, minAvgang: true, tip: 'Dina anhängare jublar. Kammaren blir ett slagfält.' },
    ],
  },
  {
    id: 'ex_min_ledarmyntet', icon: '\u{1FA99}', rare: true, cooldown: 1200, min: 'ungkorrupt',
    title: 'LEDARMYNTET',
    text: 'Din unga {post} {minister} lanserade «Ledarmyntet», en digital valuta med ditt ansikte på. Pensionsfonden köpte in sig för en tiondel av sitt kapital, eftersom {fornamn} sa att du ville det. På tre veckor steg myntet tusen procent. I går kväll sålde {fornamn} allt. I dag är myntet värt noll, och pensionerna är mindre.',
    when: (c) => c.min.ungkorrupt >= 1 && c.min.genz >= 2 && c.st.corruption > -15 && c.day > 80,
    choices: [
      { text: 'ERSÄTT PENSIONÄRERNA UR STATSKASSAN', cost: { money: 900 }, minAvgang: true, temp: { approval: -4 }, tip: 'Pensionerna är hela igen. Kassan är det inte.' },
      { text: 'BESLAGTA {FORNAMN}S VINST', cost: { pp: 20 }, res: { money: 400 }, minAvslojad: true, minAvgang: true, temp: { approval: -6 }, tip: 'Halva förlusten kommer tillbaka. Myntet är fortfarande värt noll.' },
      { text: 'LÅT PENSIONÄRERNA BÄRA FÖRLUSTEN', griev: 30, temp: { approval: -20, welfare: -12, stability: -8 }, tip: 'Gratis. Varje pensionär i landet vet vems ansikte som satt på myntet.' },
      { text: 'SÄG ATT MYNTET KOMMER ATT STIGA IGEN', perm: { corruption: 8 }, temp: { approval: -12 }, ind: { stockcap: -10 }, next: ['ex_min_myntet_igen', null], tip: 'Några köper mer. Det gör det bara värre.' },
    ],
  },
  {
    id: 'ex_min_myntet_igen', icon: '\u{1F4C9}', chain: true, min: 'ungkorrupt',
    title: 'LEDARMYNTET 2',
    text: 'Eftersom du sa att myntet skulle stiga igen, köpte hundratusentals vanliga människor «Ledarmyntet 2», som {fornamn} lanserade dagen efter. Det föll till noll på en timme. Nu står folk utanför ditt kontor med utskrivna bilder på ditt ansikte från myntet, och alla undrar vem som har pengarna.',
    choices: [
      { text: 'BETALA TILLBAKA ALLT TILL VARENDA KÖPARE', cost: { money: 1400 }, minAvgang: true, temp: { approval: -6 }, tip: 'Det dyraste du någonsin gjort. Folk går hem.' },
      { text: 'FÖRBJUD ALLA DIGITALA VALUTOR FÖR ALLTID', cost: { pp: 30 }, temp: { gdp: -10, freedom: -8, approval: -10 }, tip: 'Det kommer inga fler mynt. Ingen får tillbaka något.' },
      { text: 'SKYLL HELA MYNTET PÅ {FORNAMN} ENSAM', minAvgang: true, minAvslojad: true, temp: { approval: -22, stability: -12 }, griev: 25, tip: 'Folk tror att det var {fornamn}. De minns att du sa att det skulle stiga.' },
    ],
  },
  {
    id: 'ex_min_avgangstalet', icon: '\u{1F622}', rare: true, cooldown: 1200, min: 'forkrossad',
    title: 'AVGÅNGSTALET SOM ALDRIG TOG SLUT',
    text: 'Din förkrossade {post} {minister} reste sig i kammaren och sa att {han} avgår. Sedan läste {han} upp, i tre timmar, varje elakt ord du sagt till {honom}, med datum och klockslag. Talmannen försökte avbryta tolv gånger. Talet sändes i alla kanaler och har redan blivit en pjäs på stadsteatern.',
    when: (c) => c.min.forkrossad >= 1 && c.min.genz >= 2 && c.day > 60,
    choices: [
      { text: 'BE OM URSÄKT I KAMMAREN, ORD FÖR ORD', cost: { pp: 30 }, minHumor: 50, minLojal: 25, temp: { approval: 4 }, tip: '{fornamn} stannar kvar. Det blir en lång eftermiddag för dig.' },
      { text: 'LÅT {FORNAMN} AVGÅ OCH SÄG INGENTING', minAvgang: true, temp: { approval: -18, polpower: -8 }, tip: 'Tystnaden låter som ett erkännande.' },
      { text: 'SVARA MED ETT EGET TAL OM {FORNAMN}S MISSTAG', temp: { approval: -12, stability: -10, unrest: 8 }, minAvgang: true, tip: 'Två tal, två läger. Landet väljer sida.' },
      { text: 'KÖP STADSTEATERNS RÄTTIGHETER TILL PJÄSEN', cost: { money: 120 }, temp: { approval: -10, freedom: -6 }, tip: 'Pjäsen läggs ner. Alla vet varför.' },
    ],
  },
  {
    id: 'ex_min_kompisarna', icon: '\u{1F9D1}\u{200D}\u{1F91D}\u{200D}\u{1F9D1}', rare: true, cooldown: 1200, min: 'genz',
    title: 'FYRTIO KOMPISAR SOM RÅDGIVARE',
    text: 'Din unga {post} {minister} har anställt fyrtio kompisar som «särskilda rådgivare», med samma lön som generaldirektörer. Ingen av dem har haft ett jobb förut. Deras första förslag var en stor fontän med {fornamn}s namn på. Deras andra förslag var att höja sina löner. Båda förslagen är redan genomförda.',
    when: (c) => c.min.genz >= 3 && c.st.corruption > -10 && c.st.income < 50 && c.day > 60,
    choices: [
      { text: 'SÄG UPP ALLA FYRTIO OCH RIV FONTÄNEN', cost: { money: 60 }, minHumor: -30, minKansla: 'arg', perm: { corruption: -4 }, temp: { approval: 4 }, tip: 'Fontänen blir en parkering. {fornamn} blir rasande.' },
      { text: 'BEHÅLL KOMPISARNA MEN SÄNK LÖNERNA', cost: { pp: 15 }, perm: { corruption: 2 }, minHumor: -10, minKansla: 'sur', temp: { approval: -6 }, tip: 'Hälften slutar självmant. Hälften stannar och klagar.' },
      { text: 'LÅT DEM ARBETA, KANSKE BLIR DE BRA', perm: { corruption: 9, statepower: -6 }, temp: { approval: -14, income: -8 }, minLojal: 15, tip: 'De blir inte bra. Men de älskar dig.' },
      { text: 'GE VARJE RÅDGIVARE ETT RIKTIGT PROV', cost: { pp: 10 }, perm: { corruption: -2 }, temp: { approval: -3 }, minXp: 40, tip: 'Tre klarar provet. De tre får stanna.' },
    ],
  },
  {
    id: 'ex_min_losenordet', icon: '\u{1F511}', rare: true, cooldown: 1200, min: 'djupkrankt',
    title: 'LÖSENORDET SOM INGEN FÅR VETA',
    text: 'Din djupt kränkta {post} {minister} bytte i natt lösenordet till statens alla datorsystem. Skatten, polisen, sjukvården och lönerna ligger nu bakom ett lösenord som bara {fornamn} kan. {Han} säger att {han} ska berätta det när du har bett om förlåtelse, offentligt, på knä, i statens tv.',
    when: (c) => c.min.djupkrankt >= 1 && c.min.genz >= 2 && c.day > 60,
    choices: [
      { text: 'BE OM FÖRLÅTELSE I STATENS TV', cost: { pp: 20 }, minHumor: 50, temp: { approval: -12, statepower: -10 }, tip: 'Det är den mest sedda sändningen i år. Systemen öppnas samma kväll.' },
      { text: 'ANLITA DE BÄSTA HACKARNA I LANDET', cost: { money: 300, rp: 40 }, temp: { statepower: -6 }, minHumor: -20, minKansla: 'krankt', tip: 'De tar sig in på fem dagar. {fornamn} sitter kvar och tjurar.' },
      { text: 'VÄNTA TILLS {HAN} GER MED SIG', temp: { income: -18, welfare: -12, safety: -10, approval: -10 }, tip: 'Gratis. Ingen får lön, ingen får vård och ingen svarar på larm.' },
      { text: 'ÅTERSTÄLL ALLT FRÅN FÖRRA ÅRETS KOPIOR', cost: { money: 150 }, temp: { income: -8, statepower: -8 }, minAvgang: true, tip: 'Ett år av ändringar försvinner, och {fornamn} med dem.' },
    ],
  },
  {
    id: 'ex_min_flaggskeppet', icon: '\u{1F6A2}', rare: true, cooldown: 1200, min: 'ungkille',
    title: 'FLAGGSKEPPET GICK PÅ GRUND',
    text: 'Din unga {post} {minister} ville spela in en video på marinens flaggskepp och fick låna ratten «bara en stund». Skeppet gick på grund vid inloppet till {huvudstad}, med {fornamn} vinkande till kameran. Det ligger fortfarande där, på sidan, och blockerar hamnen. Hela världen har sett videon baklänges, i slow motion och med musik.',
    when: (c) => c.min.ungkille >= 1 && c.min.genz >= 3 && c.st.readiness < 60 && c.day > 60,
    choices: [
      { text: 'BÄRGA SKEPPET OCH BYGG ETT NYTT', cost: { money: 800, man: 8 }, temp: { milpower: -6 }, tip: 'Hamnen öppnar om två veckor. Det nya skeppet tar tre år.' },
      { text: 'LÅT SKEPPET LIGGA KVAR SOM MONUMENT', temp: { milpower: -20, income: -12, approval: -10 }, rel: -6, tip: 'Hamnen är stängd. Turisterna fotar skeppet i stället för slottet.' },
      { text: 'LÅT {FORNAMN} SKRUBBA DÄCKET I EN MÅNAD', minHumor: -25, minKansla: 'pinsam', minXp: 30, temp: { milpower: -14, approval: 4 }, tip: 'Folk tycker att straffet passar. Skeppet ligger kvar.' },
      { text: 'SÄG ATT DET VAR EN ÖVNING I BÄRGNING', cost: { pp: 15 }, temp: { milpower: -14 }, rel: -10, tip: 'Marinen spelar med. Ingen annan gör det.' },
    ],
  },

  // ===================== KATASTROFERNA I FAMILJEN =====================
  {
    id: 'ex_fam_dekretet', icon: '\u{1F4DC}', rare: true, cooldown: 1200, fam: 'tyrann',
    title: 'DEKRETET MED DIN STÄMPEL',
    text: 'Din {barnord} {barn}, som för länge sedan slutat höra ordet nej, tog din stämpel från skrivbordet och skrev under ett dekret i ditt namn. Från och med i dag är {barn}s födelsedag nationaldag, alla har ledigt en vecka, och varje skola ska sjunga en sång om {honom} varje morgon. Dekretet har redan skickats till alla myndigheter.',
    when: (c) => c.fam.tyrann >= 1 && c.fam.spoiled >= 90 && c.day > 30,
    choices: [
      { text: 'RIV DEKRETET OCH LÅS IN STÄMPELN', famOvm: -25, famSpoil: -10, famBitter: 15, temp: { approval: -6, statepower: -6 }, tip: 'Myndigheterna får ett nytt brev: det förra gällde inte. Ingen vet vad som gäller.' },
      { text: 'LÅT DEKRETET GÄLLA I ÅR', famSpoil: 15, famOvm: 20, temp: { income: -16, approval: -14, ideopower: 6 }, next: ['ex_fam_andra_dekretet', null], tip: 'En vecka utan arbete och en sång om {barn}. {Han} har fått smak för stämpeln.' },
      { text: 'KORTA LEDIGHETEN TILL EN DAG', cost: { pp: 15 }, famSpoil: 5, temp: { income: -5, approval: -8 }, tip: 'En dag ledigt. Sången står kvar i dekretet.' },
      { text: 'SKICKA HEM {BARN} FRÅN REGERINGEN', famUt: 'barnet', famBitter: 30, famParty: -15, temp: { approval: 6, stability: -4 }, tip: 'Partiet andas ut. {barn} tar med sig en extra stämpel hem.' },
    ],
  },
  {
    id: 'ex_fam_andra_dekretet', icon: '\u{1F451}', chain: true, fam: 'tyrann',
    title: 'DET ANDRA DEKRETET',
    text: 'Eftersom det första dekretet fick gälla har {barn} skrivit ett till. Nu ska landets valuta ha {barn}s ansikte, huvudstadens största gata byta namn efter {honom} och alla ministrar ställa sig upp när {han} kommer in i ett rum. Tre ministrar har redan börjat ställa sig upp. Omvärlden frågar vem som egentligen styr landet.',
    choices: [
      { text: 'DRA TILLBAKA BÅDA DEKRETEN PÅ EN GÅNG', cost: { pp: 30 }, famOvm: -35, famSpoil: -15, famBitter: 20, temp: { statepower: -10, approval: -4 }, tip: 'Allt återställs. Alla ministrar vet nu vem som skriver dekreten.' },
      { text: 'BEHÅLL GATAN MEN STRYK RESTEN', cost: { pp: 10 }, famSpoil: 5, temp: { approval: -8, ideopower: 4 }, tip: 'En gata med {barn}s namn. Det blir en kompromiss ingen gillar.' },
      { text: 'LÅT {BARN} STYRA LANDET EN MÅNAD', famSpoil: 30, famOvm: 30, famParty: 30, temp: { stability: -22, approval: -20, statepower: -14 }, rel: -15, tip: 'Gratis. Hela världen ser på medan en bortskämd tonåring styr ett land.' },
    ],
  },
  {
    id: 'ex_fam_statskortet', icon: '\u{1F4B3}', rare: true, cooldown: 1200, fam: 'bortskamd',
    title: 'STATENS KORT I FEL HÄNDER',
    text: 'Din bortskämda {barnord} {barn} har haft statens betalkort i en månad. Riksrevisionen har nu gått igenom kontot: en ö, två sportbilar, ett helt fotbollslag och en privat konsert där världens största artist sjöng för {barn} och tre kompisar. Kvittona ligger redan hos varje tidning i landet.',
    when: (c) => c.fam.bortskamd >= 1 && c.fam.spoiled >= 80 && c.day > 30,
    choices: [
      { text: 'SÄLJ ÖN, BILARNA OCH FOTBOLLSLAGET', res: { money: 300 }, famSpoil: -15, famBitter: 15, temp: { approval: -8 }, tip: 'Hälften av pengarna kommer tillbaka. Konserten går inte att sälja.' },
      { text: 'BETALA TILLBAKA ALLT UR DIN EGEN LÖN', cost: { money: 200, pp: 10 }, famSpoil: 5, temp: { approval: 2 }, tip: 'Du betalar i tjugo år. Folk respekterar det, nästan.' },
      { text: 'SÄG ATT ALLT VAR REPRESENTATION', perm: { corruption: 8 }, famSpoil: 12, famOvm: 10, temp: { approval: -18 }, mod: 'scandal', next: ['ex_fam_kortet_igen', null], tip: 'Fotbollslaget representerar ingen. {barn} behåller kortet.' },
      { text: 'KLIPP KORTET MITT FRAMFÖR {HONOM}', famSpoil: -20, famOvm: -15, famBitter: 20, temp: { income: -10, approval: -10 }, tip: 'Gratis. Pengarna är borta, men inga fler köp.' },
    ],
  },
  {
    id: 'ex_fam_kortet_igen', icon: '\u{1F6E5}\u{FE0F}', chain: true, fam: 'bortskamd',
    title: 'KORTET HADE ETT EXTRAKORT',
    text: 'Det visade sig att statens kort hade ett extrakort. {barn} har använt det på semester: en hel lyxkryssare hyrd i tre veckor, med fyrtio kompisar, en egen kock från varje kontinent och en undervattensfest. Notan är större än ett års budget för landets brandkårer, och brandkårerna har räknat ut det.',
    choices: [
      { text: 'STÄNG VARJE KORT SOM STATEN HAR', cost: { pp: 20 }, famSpoil: -20, famOvm: -20, temp: { statepower: -8, income: -12 }, tip: 'Alla statens kort stängs, även brandkårernas.' },
      { text: 'GE BRANDKÅRERNA SAMMA SUMMA', cost: { money: 700 }, famSpoil: 10, temp: { approval: -4, safety: 4 }, tip: 'Brandkårerna får nya bilar. {barn} får en ny semester.' },
      { text: 'LÅT RIKSREVISIONEN TA ÖVER FAMILJENS UTGIFTER', famSpoil: -25, famBitter: 25, perm: { corruption: -5 }, temp: { approval: -16, income: -14 }, tip: 'Gratis i dag. Pengarna är fortfarande borta, och folket är rasande.' },
    ],
  },
  {
    id: 'ex_fam_ambassadoren', icon: '\u{1F4E9}', rare: true, cooldown: 1200, fam: 'overmodig',
    title: 'AMBASSADÖREN FICK SPARKEN I ETT DM',
    text: 'Din övermodiga {barnord} {barn} tyckte att ambassadören från {land} var tråkig på en middag. På natten skickade {han} ett direktmeddelande: «Du är avskedad från vårt land. Packa.» Ambassadören tog det som ett officiellt besked från regeringen och reste hem. {land} har nu stängt sin ambassad och frusit all handel med {rike}.',
    when: (c) => (c.fam.overmodig >= 1 || c.fam.ovm >= 70) && c.claims >= 1 && c.day > 30,
    choices: [
      { text: 'FLYG TILL {LAND} OCH BE OM URSÄKT SJÄLV', cost: { pp: 30, money: 80 }, rel: -6, famOvm: -10, tip: 'Det tar två dagar. Ambassaden öppnar igen. Handeln tar längre tid.' },
      { text: 'LÅT {BARN} RINGA OCH BE OM URSÄKT', famOvm: -20, famBitter: 10, rel: -14, tip: '{barn} säger förlåt med en suck. Den hördes i telefonen.' },
      { text: 'SÄG ATT AVSKEDET VAR ETT MISSFÖRSTÅND', rel: -24, temp: { income: -10 }, famOvm: 10, tip: 'Gratis. {land} läser meddelandet en gång till. Det var tydligt.' },
      { text: 'TA BORT {BARN}S RÄTT ATT SKRIVA TILL UTLANDET', cost: { pp: 10 }, famOvm: -25, famSpoil: -10, famBitter: 15, rel: -10, tip: '{barn}s telefon får ett filter. {Han} hittar en annan.' },
    ],
  },
  {
    id: 'ex_fam_guldpalatset', icon: '\u{1F3F0}', rare: true, cooldown: 1200, fam: 'partnerbortskamd', kind: 'ekonomi',
    title: 'GULDPALATSET',
    text: 'Din {partnerord} {partner} har renoverat regeringens residens. Allt är i guld nu: väggarna, kranarna, trappan och hunden har ett guldhalsband med diamanter. Notan motsvarar ett år av sjukhusbyggen. När bilderna kom ut stod tiotusen människor utanför grinden med gul tejp på sina hus för att «visa hur ett palats ser ut».',
    when: (c) => c.fam.partnerSpoil >= 80 && c.fam.partner >= 1 && c.day > 30,
    choices: [
      { text: 'ÖPPNA PALATSET FÖR FOLKET SOM MUSEUM', cost: { pp: 15 }, famSpoil: -15, famBitter: 15, temp: { approval: 4 }, res: { money: 60 }, tip: 'Folket får gå på guldmattorna. {partner} flyttar till en lägenhet.' },
      { text: 'SKRAPA BORT GULDET OCH SÄLJ DET', res: { money: 250 }, famSpoil: -20, famBitter: 20, temp: { approval: -6 }, tip: 'Hälften av kostnaden kommer tillbaka. Väggarna ser skrapade ut.' },
      { text: 'SÄG ATT GULDET ÄR EN INVESTERING', famSpoil: 15, famOvm: 10, temp: { approval: -20, unrest: 14 }, griev: 20, tip: 'Gratis. Tejpen på husen blir landets nya protestsymbol.' },
      { text: 'BYGG ETT SJUKHUS FÖR LIKA MYCKET', cost: { money: 600 }, famSpoil: 5, temp: { approval: 2, welfare: 8 }, tip: 'Palatset står kvar i guld. Ett sjukhus bredvid gör det lättare att se på.' },
    ],
  },
  {
    id: 'ex_fam_gruvavtalet', icon: '\u{26CF}\u{FE0F}', rare: true, cooldown: 1200, fam: 'partnerovermodig',
    title: 'AVTALET SOM {PARTNER} SKREV UNDER',
    text: 'Din övermodiga {partnerord} {partner} har på egen hand förhandlat med {land}, utan att fråga någon. Avtalet ger {land} rätten till landets alla gruvor i nittionio år. I gengäld får {partner} ett slott vid havet och en orden med guldstjärna. Avtalet är redan underskrivet, med din namnteckning, som {partner} har lärt sig att skriva.',
    when: (c) => c.fam.partnerOvm >= 60 && c.fam.partner >= 1 && c.day > 40,
    choices: [
      { text: 'RIV AVTALET OCH TA STRIDEN MED {LAND}', cost: { pp: 35 }, rel: -20, famOvm: -20, famBitter: 15, temp: { stability: -6 }, tip: 'Gruvorna är dina igen. {land} glömmer inte.' },
      { text: 'KÖP TILLBAKA GRUVORNA', cost: { money: 900 }, famOvm: -10, rel: 4, tip: 'Det dyraste slott du aldrig fått.' },
      { text: 'LÅT AVTALET STÅ OCH TA EMOT SLOTTET', famOvm: 20, famSpoil: 15, perm: { income: -10, corruption: 8 }, rel: 10, tip: 'Gratis. I nittionio år går gruvornas vinster till {land}.' },
      { text: 'DRA IN {PARTNER}S RÄTT ATT FÖRHANDLA', cost: { pp: 15 }, famOvm: -30, famBitter: 20, perm: { income: -6 }, rel: -8, tip: 'Hälften av gruvorna går att rädda. Middagarna hemma blir tysta.' },
    ],
  },
  {
    id: 'ex_fam_partikongressen', icon: '\u{1F5F3}\u{FE0F}', rare: true, cooldown: 1200, fam: 'any', kind: 'kris',
    title: 'PARTIKONGRESSEN MOT DIN FAMILJ',
    text: 'Partiet har tröttnat. På den extra partikongressen röstade två tredjedelar av ombuden för ett uttalande: «Landet styrs av en familj, inte av ett parti.» De kräver att alla dina släktingar lämnar regeringen inom en vecka, annars bryter partiet med dig. Ombuden stod upp och klappade i tio minuter efter omröstningen.',
    when: (c) => c.fam.in >= 2 && c.fam.party >= 75 && c.day > 60,
    choices: [
      { text: 'SKICKA HEM HELA FAMILJEN I KVÄLL', famUt: 'alla', famParty: -40, famBitter: 25, temp: { polpower: 6, approval: 6 }, tip: 'Partiet jublar. Middagen hemma blir den kallaste någonsin.' },
      { text: 'BEHÅLL FAMILJEN OCH BRYT MED PARTIET', famParty: 20, temp: { polpower: -25, stability: -18, approval: -10 }, ind: { trustgov: -8 }, tip: 'Gratis i dag. I morgon har du ingen majoritet.' },
      { text: 'BYT UT PARTILEDNINGEN MOT LOJALA', cost: { pp: 45 }, famParty: -10, temp: { ideopower: 8, freedom: -10, stability: -10 }, perm: { corruption: 4 }, tip: 'De nya är lojala mot dig. Ombuden är fortfarande arga.' },
      { text: 'LÅT EN I FAMILJEN STANNA, RESTEN GÅR', cost: { pp: 20 }, famUt: 'barnen', famParty: -25, famBitter: 15, temp: { polpower: -6 }, tip: 'Barnen går hem. Partiet räknar dagarna tills nästa kongress.' },
    ],
  },
  {
    id: 'ex_fam_boken', icon: '\u{1F4D5}', rare: true, cooldown: 1200, fam: 'bitter',
    title: 'BOKEN «MIN FÖRÄLDER, LEDAREN»',
    text: 'Din bittra {barnord} {barn}, som fick stanna hemma medan andra satt i regeringen, har skrivit en bok. Den heter «Min förälder, ledaren» och handlar om varje lögn, varje bortglömd födelsedag och varje gång du sa en sak i tv och en annan vid köksbordet. Den säljer mer än alla andra böcker i landets historia tillsammans.',
    when: (c) => c.fam.bitter >= 70 && c.fam.hemma >= 1 && c.day > 60,
    choices: [
      { text: 'LÄS BOKEN OCH SVARA PÅ VARJE KAPITEL', cost: { pp: 25 }, famBitter: -20, temp: { approval: -6 }, ind: { trustgov: -4 }, tip: 'Ett svar per kapitel. Folk läser både boken och svaren.' },
      { text: 'TA IN {BARN} I REGERINGEN SOM FÖRSONING', famIn: 'barnet', famBitter: -35, famParty: 15, temp: { approval: -10 }, tip: 'Boken säljer ännu mer. {barn} tackar på sitt sätt: med en uppföljare.' },
      { text: 'KALLA BOKEN FÖR EN SAGA', famBitter: 20, temp: { approval: -16 }, ind: { trustgov: -8 }, tip: 'Gratis. Förlaget trycker en ny upplaga med citatet på omslaget.' },
      { text: 'BJUD {BARN} PÅ MIDDAG, BARA NI TVÅ', cost: { money: 5 }, famBitter: -30, temp: { approval: -8 }, tip: 'Det första samtalet på år. Boken finns kvar, men inte del två.' },
    ],
  },
  {
    id: 'ex_fam_partnern_byter_sida', icon: '\u{1F4FA}', rare: true, cooldown: 1200, fam: 'partnerbitter', kind: 'kris',
    title: '{PARTNER} STÖDJER OPPOSITIONEN',
    text: 'Din {partnerord} {partner}, som varit hemma och bitter länge, satt i går i landets största intervjuprogram bredvid oppositionsledaren. «Jag har bott med den här personen i tjugo år», sa {partner}. «Ni ska inte rösta på den här personen en gång till.» Oppositionen ökade sju procentenheter på en natt.',
    when: (c) => c.fam.partnerBitter >= 70 && c.poll < 55 && c.day > 60,
    choices: [
      { text: 'TA IN {PARTNER} I REGERINGEN DIREKT', famIn: 'partner', famBitter: -40, famParty: 20, temp: { approval: -8 }, tip: '{partner} säger ja. Oppositionen säger att du köpte en röst.' },
      { text: 'GÅ PÅ SAMMA PROGRAM NÄSTA VECKA', cost: { pp: 20 }, famBitter: -10, temp: { approval: -6, polpower: -6 }, tip: 'Programmet sätter två stolar mitt emot varandra. Det blir rekordtittande.' },
      { text: 'SÄG INGENTING OM {PARTNER} OFFENTLIGT', famBitter: 15, temp: { approval: -15, polpower: -12 }, ind: { turnout: 4 }, tip: 'Gratis. Tystnaden blir sjunde procentenheten.' },
      { text: 'SKICKA BLOMMOR OCH ETT HANDSKRIVET BREV', cost: { money: 3 }, famBitter: -25, temp: { approval: -10 }, tip: 'Brevet är långt och ärligt. {partner} läser det två gånger.' },
    ],
  },
  {
    id: 'ex_fam_paraden', icon: '\u{1F396}\u{FE0F}', rare: true, cooldown: 1200, fam: 'tyrann',
    title: 'FÖDELSEDAGSPARADEN',
    text: 'Din {barnord} {barn} fyllde år och beordrade arméns hela pansarstyrka att paradera genom {huvudstad}, med {barn} stående i det främsta fordonet. Tjugotusen soldater, fem timmar, allt i direktsändning. {granne} såg kolonnerna rulla mot gränsen på satellitbilderna, trodde att det var en invasion och har satt sin armé i högsta beredskap.',
    when: (c) => c.fam.tyrann >= 1 && c.st.milpower > -40 && c.day > 30,
    choices: [
      { text: 'RING {GRANNE} OCH FÖRKLARA KALASET', cost: { pp: 25 }, rel: -10, famOvm: -10, temp: { readiness: -6 }, tip: '{granne} tror dig, nästan. Beredskapen står kvar en månad.' },
      { text: 'SKICKA TILLBAKA ARMÉN TILL KASERNERNA', famOvm: -20, famBitter: 15, temp: { milpower: -10, readiness: -10 }, rel: -16, tip: 'Gratis. Kalaset slutar tvärt, och {granne} litar ändå inte på dig.' },
      { text: 'LÅT PARADEN FORTSÄTTA TILL KVÄLLEN', famSpoil: 20, famOvm: 20, rel: -28, temp: { ideopower: 8, approval: -12 }, tip: 'Det blir en fin fest. Tre länder kallar hem sina ambassadörer.' },
      { text: 'BJUD {GRANNE}S LEDARE PÅ TÅRTAN', cost: { money: 20, pp: 10 }, rel: -4, famSpoil: 5, temp: { approval: -4 }, tip: 'Ledaren kommer. Tårtan har {barn}s ansikte på. Det blir en konstig middag.' },
    ],
  },
  {
    id: 'ex_fam_syskonkriget', icon: '\u{1F93C}', rare: true, cooldown: 1200, fam: 'barn',
    title: 'SYSKONKRIGET I REGERINGEN',
    text: 'Båda dina barn sitter i regeringen, och de har slutat prata med varandra. Varje gång den ena föreslår något röstar den andra emot. I går skar {barn} ner syskonets departement med hälften, och syskonet svarade med att stänga av elen i {barn}s korridor. Ingenting har beslutats på sex veckor, och båda ringer dig varje natt.',
    when: (c) => c.fam.barn >= 2 && c.fam.spoiled >= 60 && c.day > 40,
    choices: [
      { text: 'SKICKA HEM BÅDA BARNEN SAMTIDIGT', famUt: 'barnen', famBitter: 25, famParty: -20, temp: { statepower: 6 }, tip: 'Regeringen kan arbeta igen. Julen kommer att bli svår.' },
      { text: 'GE DEM VARSIN HALVA AV LANDET ATT STYRA', famSpoil: 20, famOvm: 20, temp: { stability: -20, statepower: -14 }, tip: 'Gratis. Två halvor, två regler, en mycket förvirrad befolkning.' },
      { text: 'LÅS IN DEM I ETT RUM TILLS DE ÄR SAMS', cost: { pp: 15 }, famSpoil: -10, famBitter: 10, temp: { statepower: -6 }, tip: 'Det tar fjorton timmar och fyra pizzor. De är sams, för nu.' },
      { text: 'LÅT PARTIET AVGÖRA VEM SOM FÅR STANNA', cost: { pp: 10 }, famUt: 'barnet', famBitter: 30, famParty: -15, temp: { polpower: 4 }, tip: 'Partiet väljer. {barn} förlorar och flyttar hem i vredesmod.' },
    ],
  },
  {
    id: 'ex_fam_schlagern', icon: '\u{1F3A4}', rare: true, cooldown: 1200, fam: 'overmodig',
    title: 'DEN FIXADE SÅNGTÄVLINGEN',
    text: 'Din övermodiga {barnord} {barn} ville representera landet i den stora internationella sångtävlingen. Juryn sa nej. Då ändrade {barn} rösterna i den nationella finalen på natten. Nu ska {barn} sjunga för tvåhundra miljoner tittare, och {han} kan inte sjunga. Den riktiga vinnaren har lagt ut röstlängderna.',
    when: (c) => (c.fam.overmodig >= 1 || c.fam.ovm >= 60) && c.st.freedom > -30 && c.day > 40,
    choices: [
      { text: 'LÅT DEN RIKTIGA VINNAREN ÅKA', cost: { pp: 15 }, famOvm: -25, famBitter: 15, temp: { approval: 4 }, ind: { trustgov: -3 }, tip: 'Vinnaren åker och kommer trea. {barn} låser in sig i en vecka.' },
      { text: 'SKICKA {BARN} OCH HOPPAS PÅ DET BÄSTA', famOvm: 15, famSpoil: 10, rel: -10, temp: { approval: -18 }, idn: { pride: -6 }, tip: 'Gratis. Noll poäng från varje land. Det har aldrig hänt förut.' },
      { text: 'DRA TILLBAKA LANDET FRÅN TÄVLINGEN', cost: { pp: 10 }, famOvm: -10, temp: { approval: -10 }, idn: { pride: -3 }, tip: 'Inget land, ingen skam. Ingen sång heller.' },
      { text: 'GE {BARN} EN SÅNGLÄRARE PÅ STATENS BEKOSTNAD', cost: { money: 25 }, famSpoil: 10, risk: { chance: 0.3, win: { text: '{barn} övar dag och natt och kommer femma. Hela landet är förvånat.', temp: { approval: 6 }, idn: { pride: 4 } }, lose: { text: 'Sångläraren sa upp sig efter dag två. Det blev noll poäng.', temp: { approval: -16 }, rel: -6 } }, tip: 'Tre veckor till finalen.' },
    ],
  },
  {
    id: 'ex_fam_skollovet', icon: '\u{1F3EB}', rare: true, cooldown: 1200, fam: 'bortskamd',
    title: 'SKOLLOV FÖR HELA NATIONEN',
    text: 'Din bortskämda {barnord} {barn} ville inte skriva ett prov i veckan. Därför stängde {han}, med ett papper från ditt kansli, varenda skola i landet i en månad «för renovering». Två miljoner barn har lov. Föräldrarna kan inte arbeta. {barn} skrev inget prov och har lagt ut en bild från stranden.',
    when: (c) => c.fam.bortskamd >= 1 && c.fam.spoiled >= 75 && c.day > 30,
    choices: [
      { text: 'ÖPPNA ALLA SKOLOR I MORGON BITTI', cost: { pp: 15 }, famSpoil: -15, famBitter: 10, temp: { approval: -6 }, tip: 'Skolorna öppnar. {barn} skriver provet i ett eget rum, under bevakning.' },
      { text: 'LÅT LOVET VARA EN MÅNAD', famSpoil: 15, temp: { income: -14, hdi: -8, approval: -18 }, ind: { unemp: 1 }, tip: 'Gratis. Landets föräldrar minns den här månaden länge.' },
      { text: 'BETALA FÖRÄLDRARNA FÖR FÖRLORAD LÖN', cost: { money: 450 }, famSpoil: 10, temp: { approval: -4, hdi: -6 }, tip: 'Föräldrarna får pengar. Barnen får inte lära sig något.' },
      { text: 'LÅT {BARN} BE ALLA FÖRÄLDRAR OM URSÄKT', famSpoil: -20, famOvm: -20, famBitter: 20, temp: { approval: -10 }, tip: 'Ursäkten är fyra ord lång. Skolorna öppnar igen.' },
    ],
  },
  {
    id: 'ex_fam_tio_procent', icon: '\u{1F4BC}', rare: true, cooldown: 1200, fam: 'partnerbortskamd',
    title: 'TIO PROCENT TILL STIFTELSEN',
    text: 'Granskare har kartlagt att varje statligt kontrakt i tre år har haft ett villkor i finstilt: tio procent går till «Stiftelsen för ett vackrare land». Stiftelsen leds av din {partnerord} {partner}. Den har inte gjort landet vackrare. Den har köpt fyra hus, en vingård och en häst som heter Statsbudget.',
    when: (c) => c.fam.partnerSpoil >= 70 && c.fam.partner >= 1 && c.st.corruption > -20 && c.day > 60,
    choices: [
      { text: 'LÄGG NER STIFTELSEN OCH GE TILLBAKA ALLT', cost: { pp: 25 }, res: { money: 300 }, famSpoil: -25, famBitter: 25, perm: { corruption: -6 }, temp: { approval: -6 }, tip: 'Pengarna kommer tillbaka. Hästen får stanna.' },
      { text: 'GÖR STIFTELSEN TILL EN RIKTIG VÄLGÖRENHET', cost: { money: 200 }, famSpoil: -5, perm: { corruption: -2 }, temp: { welfare: 6, approval: -8 }, tip: 'Stiftelsen bygger lekplatser. Ingen glömmer var pengarna kom ifrån.' },
      { text: 'KALLA GRANSKNINGEN EN POLITISK ATTACK', famSpoil: 15, perm: { corruption: 10 }, temp: { approval: -16, freedom: -6 }, mod: 'rampant_corruption', tip: 'Gratis. Varje nytt kontrakt har fortfarande villkoret i finstilt.' },
      { text: 'LÅT EN DOMSTOL PRÖVA {PARTNER}', cost: { pp: 20 }, famUt: 'partner', famBitter: 35, perm: { corruption: -10 }, temp: { approval: 6, stability: -10 }, tip: 'Det har aldrig hänt i landet. Landet ser på, häpet.' },
    ],
  },
  {
    id: 'ex_fam_tv_kuppen', icon: '\u{1F4E1}', rare: true, cooldown: 1200, fam: 'tyrann',
    title: 'SEX TIMMAR AV {BARN} I STATENS TV',
    text: 'Din {barnord} {barn} tog sig in i statens tv-hus med dina nycklar och ställde in kvällens nyheter. I stället sändes sex timmar av {barn} som recenserar sina egna skor, läser sina gamla meddelanden och visar hur man ska «leda ett land på rätt sätt». Tittarsiffrorna var de högsta någonsin. Ingen skrattade med {honom}.',
    when: (c) => c.fam.tyrann >= 1 && c.media.channels >= 1 && c.day > 30,
    choices: [
      { text: 'SÄND EN URSÄKT I NÄSTA NYHETSSÄNDNING', cost: { pp: 15 }, famOvm: -15, temp: { approval: -6 }, fortroende: -6, tip: 'Ursäkten är kort. Klippen med skorna är det inte.' },
      { text: 'GE {BARN} ETT EGET PROGRAM VARJE VECKA', famSpoil: 20, famOvm: 20, temp: { approval: -16, freedom: -8 }, fortroende: -14, tip: 'Gratis. Statens tv har nu en ny stjärna som ingen bad om.' },
      { text: 'BYT LÅS PÅ HELA TV-HUSET', cost: { money: 15 }, famOvm: -20, famBitter: 10, temp: { approval: -8 }, fortroende: -4, tip: 'Nya lås, nya kort. {barn} vet var de nya korten ligger.' },
      { text: 'LÅT TV-HUSETS CHEF AVGÅ I STÄLLET', perm: { freedom: -4 }, famOvm: 10, temp: { approval: -12 }, fortroende: -10, tip: 'Chefen tar skulden. Alla journalister vet vem som borde ha tagit den.' },
    ],
  },
  {
    id: 'ex_fam_middagsbordet', icon: '\u{1F37D}\u{FE0F}', rare: true, cooldown: 1200, fam: 'partner',
    title: 'SKUGGREGERINGEN VID MIDDAGSBORDET',
    text: 'En kock i residenset har lämnat ut sina anteckningar. Varje stort beslut i år togs vid middagsbordet av dig, din {partnerord} {partner} och barnen, mellan förrätten och efterrätten. Regeringen fick besluten dagen efter och röstade igenom dem på fem minuter. Ministrarna visste det. Nu vet folket det också.',
    when: (c) => c.fam.partner >= 1 && c.fam.in >= 2 && c.fam.party >= 50 && c.day > 60,
    choices: [
      { text: 'FLYTTA ALLA BESLUT TILL REGERINGSRUMMET', cost: { pp: 25 }, famParty: -25, famOvm: -15, temp: { polpower: 6, approval: -4 }, tip: 'Middagarna blir vanliga middagar. Ministrarna får sina jobb tillbaka.' },
      { text: 'SÄG ATT ALLA FAMILJER PRATAR POLITIK VID MATEN', famParty: 15, temp: { approval: -16, polpower: -10 }, ind: { trustgov: -8 }, tip: 'Gratis. Alla familjer pratar politik. Få familjer styr ett land.' },
      { text: 'BJUD IN HELA REGERINGEN TILL MIDDAGEN', cost: { money: 10 }, famParty: -10, temp: { approval: -10, stability: 4 }, tip: 'Tjugofyra ministrar runt ett köksbord. Beslutet om efterrätten tar längst tid.' },
      { text: 'AVSKEDA KOCKEN SOM LÄCKTE', famParty: 10, temp: { approval: -20, freedom: -8 }, mod: 'cover_up', tip: 'Kocken startar en restaurang. Den heter «Skuggregeringen».' },
    ],
  },

  // ===================== KATASTROFERNA I LANDET =====================
  {
    id: 'ex_land_generalstrejken', icon: '\u{270A}', rare: true, cooldown: 1200, kind: 'ekonomi',
    title: 'LANDET STÅR STILL',
    text: 'Missnöjet med ekonomin har kokat över. Alla fackförbund i landet har gått ut i generalstrejk på samma gång: tågen står, hamnarna är stängda, affärerna är tomma och elverken går på minsta tänkbara drift. Det är den största strejken i landets historia, och de har sagt att de inte går tillbaka förrän lönerna och priserna är rättade.',
    when: (c) => c.grievOf('ekonomi') >= 50 && c.st.unrest > -10 && c.day > 90,
    choices: [
      { text: 'GE ALLA EN LÖNEHÖJNING PÅ STÖRSTA NIVÅ', cost: { money: 1000 }, griev: -35, temp: { approval: 10, income: -10 }, ind: { infl: 4 }, tip: 'Strejken slutar i morgon. Inflationen börjar i övermorgon.' },
      { text: 'SÄTT DIG VID BORDET MED ALLA FÖRBUND', cost: { pp: 35 }, griev: -20, temp: { income: -12, stability: -4 }, ind: { strikes: 40 }, tip: 'Tre veckor av förhandlingar. Hälften av kraven blir verklighet.' },
      { text: 'VÄNTA TILLS STREJKKASSORNA TAR SLUT', griev: 15, temp: { income: -26, gdp: -18, unrest: 14 }, ind: { strikes: 80, unemp: 2 }, next: ['ex_land_strejken_sprider', null], tip: 'Gratis för staten. Det kostar allt för alla andra.' },
      { text: 'FÖRBJUD STREJKEN MED EN NÖDLAG', cost: { pp: 40 }, temp: { freedom: -18, unrest: 16, income: -8 }, griev: 25, mod: 'police_state', tip: 'Lagen är skriven. Ingen går tillbaka till jobbet för det.' },
    ],
  },
  {
    id: 'ex_land_strejken_sprider', icon: '\u{1F6A7}', chain: true, kind: 'ekonomi',
    title: 'STREJKEN HAR SPRIDIT SIG',
    text: 'Strejkkassorna tog inte slut. I stället har grannländernas fackförbund skickat pengar, och nu strejkar också poliser, lärare och sophämtare. Soporna står i högar på gatorna i {huvudstad}. Utländska företag har börjat flytta sina fabriker, och valutan har tappat en femtedel. Förbunden kräver nu din avgång.',
    choices: [
      { text: 'GE MED DIG PÅ VARJE KRAV', cost: { money: 1500, pp: 20 }, griev: -40, temp: { approval: 6, income: -14 }, ind: { infl: 6 }, tip: 'Det kostar en förmögenhet. Soporna hämtas samma kväll.' },
      { text: 'LÅT EN MEDLARE UTANFÖR POLITIKEN TA ÖVER', cost: { pp: 30 }, griev: -25, temp: { polpower: -14, income: -10 }, tip: 'Medlaren löser det på två veckor och blir landets populäraste person.' },
      { text: 'UTLYS NYVAL OM DIN EGEN POLITIK', griev: -15, temp: { stability: -20, polpower: -20, income: -12 }, ind: { turnout: 8 }, tip: 'Gratis, och farligt. Strejken pausas i väntan på valet.' },
    ],
  },
  {
    id: 'ex_land_skattestrejken', icon: '\u{1F9FE}', rare: true, cooldown: 1200, kind: 'skatt',
    title: 'HALVA LANDET SLUTADE BETALA SKATT',
    text: 'Missnöjet med skatterna har blivit en rörelse. Under parollen «Inte en enda till» har fyra miljoner människor slutat betala sin skatt. De har satt in pengarna på ett gemensamt konto som de säger att de ska lämna tillbaka «när skatterna är rimliga». Skatteverket har inte personal att driva in skulder från halva landet.',
    when: (c) => c.grievOf('skatt') >= 50 && c.st.approval < 30 && c.day > 90,
    choices: [
      { text: 'SÄNK SKATTERNA I EN EXTRA BUDGET', cost: { pp: 30 }, griev: -35, temp: { income: -14, approval: 8 }, tip: 'Rörelsen lämnar tillbaka kontot. Staten får mindre in i år.' },
      { text: 'DRIV IN VARJE SKULD MED HJÄLP AV BANKERNA', cost: { pp: 25 }, griev: 25, temp: { freedom: -10, unrest: 14 }, res: { money: 500 }, tip: 'Pengarna kommer in. Varje bankkund vet nu att staten ser deras konto.' },
      { text: 'LÅT KONTOT VÄXA OCH VÄNTA', griev: 10, temp: { income: -28, statepower: -14 }, ind: { trustgov: -10 }, tip: 'Gratis. Staten har knappt råd med lönerna nästa månad.' },
      { text: 'ERBJUD AMNESTI TILL ALLA SOM BETALAR IN', cost: { pp: 15 }, griev: -15, temp: { income: -8, statepower: -6 }, res: { money: 250 }, tip: 'Hälften betalar. Den andra hälften väntar på nästa amnesti.' },
    ],
  },
  {
    id: 'ex_land_medborgargardena', icon: '\u{1F526}', rare: true, cooldown: 1200, kind: 'trygghet',
    title: 'MEDBORGARGARDENA',
    text: 'Brottsligheten har stigit så länge att folk har slutat vänta på polisen. I fyrtio städer, däribland {stad}, patrullerar nu egna medborgargarden på nätterna med västar och ficklampor. De stoppar bilar, kontrollerar legitimation och har egna regler för vem som får gå var. Polisen säger öppet att den inte längre har kontrollen.',
    when: (c) => c.grievOf('trygghet') >= 45 && c.crimeRise > 1.15 && c.day > 90,
    choices: [
      { text: 'DUBBLA POLISEN I DE FYRTIO STÄDERNA', cost: { money: 700, man: 10 }, griev: -25, temp: { safety: 12, approval: 6 }, tip: 'Polisen tar tillbaka gatorna. Gardena går hem, de flesta.' },
      { text: 'GÖR GARDENA TILL EN DEL AV POLISEN', cost: { pp: 25 }, griev: -10, temp: { safety: 6, freedom: -12, justtime: 10 }, perm: { statepower: 4 }, tip: 'Västarna får märken. Ingen har utbildat dem.' },
      { text: 'FÖRBJUD GARDENA MEN GÖR INGET MER', griev: 20, temp: { safety: -18, unrest: 18, approval: -14 }, ind: { feelsafe: -8 }, next: ['ex_land_gardena_tar_over', null], tip: 'Gratis. Förbudet gäller. Ingen följer det.' },
      { text: 'BJUD IN GARDENAS LEDARE TILL ETT MÖTE', cost: { pp: 15 }, griev: -8, temp: { approval: -6, statepower: -8 }, tip: 'De kommer i sina västar och ställer krav. Du lyssnar.' },
    ],
  },
  {
    id: 'ex_land_gardena_tar_over', icon: '\u{1F6A8}', chain: true, kind: 'trygghet',
    title: 'GARDENA STYR NU STADEN',
    text: 'Förbudet följdes aldrig. I {stad} har medborgargardet tagit över stadshuset, satt upp egna vägspärrar och utsett en egen «stadsledare». De tar ut en avgift av varje butik för «skydd». Polisen står vid stadsgränsen och väntar på order. Andra städer pratar om att göra likadant.',
    choices: [
      { text: 'SKICKA IN POLIS OCH MILITÄR TILLSAMMANS', cost: { pp: 40, man: 15 }, griev: -15, temp: { safety: 8, freedom: -12, unrest: 12 }, tip: 'Stadshuset töms på en morgon. Bilderna går runt hela världen.' },
      { text: 'FÖRHANDLA FRAM ETT NYTT VAL I {STAD}', cost: { pp: 25 }, griev: -10, temp: { statepower: -12, approval: -8 }, tip: 'Valet hålls. Gardets ledare vinner.' },
      { text: 'LÅT {STAD} SKÖTA SIG SJÄLV', griev: 25, perm: { statepower: -10 }, temp: { stability: -22, safety: -14 }, tip: 'Gratis. Staten har nu en stad den inte styr.' },
    ],
  },
  {
    id: 'ex_land_gamla_flaggan', icon: '\u{1F3F4}', rare: true, cooldown: 1200, kind: 'identitet',
    title: 'NATTEN DÅ FLAGGORNA BYTTES',
    text: 'Folket känner inte längre igen sitt land. I natt klättrade tusentals människor upp på stadshus, skolor och myndigheter och bytte ut varje flagga mot den gamla flaggan, den som fanns innan allt förändrades. I morse vajade den på åttatusen byggnader. Statens tv vågade inte visa det, men alla andra gjorde det.',
    when: (c) => c.grievOf('identitet') >= 45 && c.st.unrest > -20 && c.day > 90,
    choices: [
      { text: 'LÅT DEN GAMLA FLAGGAN HÄNGA KVAR', griev: -30, temp: { approval: 8, statepower: -14 }, idn: { pride: 6, attach: 0.3 }, tip: 'Gratis. Folket vann. Din auktoritet förlorade.' },
      { text: 'TA NER VARJE GAMMAL FLAGGA I DAG', cost: { pp: 20, man: 5 }, griev: 25, temp: { unrest: 18, approval: -14 }, idn: { pride: -6 }, tip: 'Åttatusen flaggor ner. Nästa natt kommer de upp igen.' },
      { text: 'UTLYS EN FOLKOMRÖSTNING OM FLAGGAN', cost: { pp: 25 }, griev: -18, temp: { stability: -6 }, idn: { pride: 3 }, tip: 'Folket får välja. Det är lätt att gissa vad de väljer.' },
      { text: 'HÄNG BÅDA FLAGGORNA SIDA VID SIDA', cost: { pp: 10 }, griev: -10, temp: { approval: -4 }, idn: { recog: -6 }, tip: 'En kompromiss som ser märklig ut på varje stång.' },
    ],
  },
  {
    id: 'ex_land_regionerna_stanger', icon: '\u{1F6A7}', rare: true, cooldown: 1200, kind: 'migration',
    title: 'REGIONERNA STÄNGDE GRÄNSERNA SJÄLVA',
    text: 'Missnöjet med invandringen har blivit så stort att sju regioner har trotsat regeringen. De har satt upp egna gränskontroller på vägarna, både mot utlandet och mot resten av landet. Lastbilar står i köer på mil. Regionernas ledare säger att de «gör det regeringen inte vågar». Omvärlden ser ett land som håller på att dela sig.',
    when: (c) => c.grievOf('migration') >= 50 && c.st.stability < 30 && c.day > 90,
    choices: [
      { text: 'SKÄRP DEN NATIONELLA GRÄNSEN I STÄLLET', cost: { pp: 30 }, griev: -30, temp: { statepower: 6, immigration: -16, integration: -6 }, rel: -8, tip: 'Regionerna river sina kontroller. Gränsen mot omvärlden blir hård.' },
      { text: 'LÅT KONTROLLERNA STÅ KVAR', griev: -10, temp: { income: -18, stability: -16, statepower: -16 }, tip: 'Gratis. Varje lastbil i landet står i kö.' },
      { text: 'RIV KONTROLLERNA MED POLISENS HJÄLP', cost: { pp: 25, man: 8 }, griev: 25, temp: { unrest: 18, statepower: 8 }, tip: 'Vägarna är öppna. Regionerna är rasande.' },
      { text: 'SATSA PÅ INTEGRATIONEN I DE SJU REGIONERNA', cost: { money: 600 }, griev: -15, temp: { integration: 12, income: -6 }, tip: 'Det tar tid, men regionerna får något annat än köer att visa upp.' },
    ],
  },
  {
    id: 'ex_land_tysta_miljonen', icon: '\u{1F910}', rare: true, cooldown: 1200, kind: 'frihet',
    title: 'DEN TYSTA MILJONEN',
    text: 'En miljon människor gick i dag genom {huvudstad} utan att säga ett enda ord. De bar tejp över munnen och tomma skyltar. Det är den största protesten mot inskränkt frihet som landet någonsin sett, och den syntes på varje skärm i världen. Tystnaden var så total att man kunde höra fåglarna över hela staden.',
    when: (c) => c.grievOf('frihet') >= 50 && c.st.freedom < 20 && c.day > 90,
    choices: [
      { text: 'GÅ UT OCH STÄLL DIG TYST MED DEM', cost: { pp: 30 }, griev: -25, temp: { approval: 12, statepower: -10, freedom: 8 }, tip: 'Du står där i en timme. Bilden blir den viktigaste i din karriär.' },
      { text: 'RIV DEN SENASTE LAGEN OM YTTRANDEFRIHET', cost: { pp: 20 }, griev: -30, temp: { freedom: 14, ideopower: -10 }, ind: { pressfree: 6 }, tip: 'Tejpen åker av. Folket har visat att tystnad kan vara starkare än rop.' },
      { text: 'LÅTSAS ATT MARSCHEN INTE ÄGDE RUM', griev: 20, temp: { approval: -18, unrest: 16 }, ind: { trustgov: -12 }, tip: 'Gratis. En miljon människor vet att du låtsas.' },
      { text: 'FÖRBJUD TEJP PÅ ALLMÄN PLATS', cost: { pp: 15 }, griev: 30, temp: { freedom: -14, unrest: 20, approval: -14 }, rel: -16, tip: 'Det mest förlöjligade beslutet i världen i år.' },
    ],
  },
  {
    id: 'ex_land_vardpersonalen', icon: '\u{1F3E5}', rare: true, cooldown: 1200, kind: 'valfard',
    title: 'HELA VÅRDEN SA UPP SIG',
    text: 'Välfärden har krympt i år efter år. I dag lämnade sjuksköterskor, läkare och undersköterskor i hela landet in sina uppsägningar på samma gång, åttiotusen kuvert. De går om en månad om inget ändras. Sjukhusen förbereder sig på att bara ta emot akuta fall. Varje familj i landet känner någon som väntar på vård.',
    when: (c) => c.grievOf('valfard') >= 50 && c.st.welfare < 30 && c.day > 90,
    choices: [
      { text: 'HÖJ VÅRDENS LÖNER OCH ANSTÄLL FLER', cost: { money: 900 }, griev: -35, temp: { welfare: 14, approval: 10 }, ind: { life: 0.4 }, tip: 'Kuverten dras tillbaka. Det blir den dyraste budgetposten i år.' },
      { text: 'LÅNA LÄKARE FRÅN {LAND}', cost: { money: 400, pp: 15 }, griev: -15, temp: { welfare: 4 }, rel: 4, tip: 'Tusen läkare kommer. De pratar inte språket, men de kan hjälpa.' },
      { text: 'LÅT DEM GÅ OCH HOPPAS ATT DE ÅNGRAR SIG', griev: 25, temp: { welfare: -24, hdi: -14, approval: -18 }, ind: { life: -0.8 }, tip: 'Gratis. Få ångrar sig. Köerna blir oändliga.' },
      { text: 'TVINGA KVAR DEM MED EN BEREDSKAPSLAG', cost: { pp: 30 }, griev: 15, temp: { freedom: -12, welfare: -6, unrest: 12 }, tip: 'De stannar, för att de måste. Det märks i varje korridor.' },
    ],
  },
  {
    id: 'ex_land_blockaden', icon: '\u{1F30D}', rare: true, cooldown: 1200, kind: 'miljo',
    title: 'BLOCKADEN AV ALLA VÄGAR',
    text: 'Missnöjet med miljöpolitiken har exploderat. Hundratusentals unga har satt sig på varje motorväg, varje hamn och varje flygplats i landet. De sitter i skift, dygnet runt, och har gjort det i nio dagar. Varutransporterna har stannat, hyllorna börjar bli tomma och flygplanen står på marken. De går när landet har en riktig klimatplan.',
    when: (c) => c.grievOf('miljo') >= 50 && c.st.unrest > -20 && c.day > 90,
    choices: [
      { text: 'LÄGG FRAM DEN STÖRSTA KLIMATPLANEN NÅGONSIN', cost: { money: 800, pp: 20 }, griev: -35, temp: { approval: 6, factory: -8 }, tip: 'Blockaden lyfts. Industrin får ställa om på riktigt.' },
      { text: 'BÄR BORT DEM, EN OCH EN', cost: { man: 12, pp: 15 }, griev: 20, temp: { unrest: 14, approval: -10, freedom: -6 }, tip: 'Det tar tre veckor. De kommer tillbaka på andra vägar.' },
      { text: 'LÅT DEM SITTA OCH LEV MED DET', griev: 10, temp: { income: -22, gdp: -14, approval: -12 }, tip: 'Gratis. Landet står still tills de tröttnar, och de tröttnar inte.' },
      { text: 'BJUD IN DERAS LEDARE TILL REGERINGEN', cost: { pp: 25 }, griev: -20, temp: { factory: -10, polpower: -8, approval: 4 }, tip: 'En tjugotvååring blir klimatminister. Industrin protesterar.' },
    ],
  },
  {
    id: 'ex_land_generalerna', icon: '\u{1FA96}', rare: true, cooldown: 1200, kind: 'forsvar',
    title: 'GENERALERNAS ÖPPNA BREV',
    text: 'Missnöjet med försvaret har nått de högsta graderna. I morse publicerade trettio generaler och amiraler ett öppet brev: de anser att regeringen har lämnat landet försvarslöst och att de «inte längre kan ta ansvar för order som sviker landet». Brevet slutar med en mening som alla läser två gånger: «Vi väntar på ditt svar.»',
    when: (c) => c.grievOf('forsvar') >= 45 && c.st.stability < 25 && c.day > 90,
    choices: [
      { text: 'GE FÖRSVARET DEN STÖRSTA BUDGETEN PÅ ETT SEKEL', cost: { money: 900 }, griev: -35, temp: { milpower: 16, readiness: 14, income: -8 }, tip: 'Generalerna tar tillbaka brevet. De tar också pengarna.' },
      { text: 'AVSKEDA ALLA TRETTIO SAMMA DAG', cost: { pp: 35 }, griev: 25, temp: { milpower: -16, stability: -14, statepower: 8 }, tip: 'Trettio nya generaler. Ingen av dem har lett något större än en bataljon.' },
      { text: 'MÖT GENERALERNA UTAN KAMEROR', cost: { pp: 20 }, griev: -15, temp: { milpower: 4, polpower: -10 }, tip: 'Ni möts i fyra timmar. Brevet blir inte det sista.' },
      { text: 'SVARA INTE PÅ BREVET', griev: 20, temp: { stability: -24, milpower: -10 }, mod: 'crumbling_state', tip: 'Gratis. Generalerna fortsätter vänta, och alla vet det.' },
    ],
  },
  {
    id: 'ex_land_staten_stangd', icon: '\u{1F512}', rare: true, cooldown: 1200, kind: 'underskott',
    title: 'STATEN HAR STÄNGT',
    text: 'Kassan är tom och krediten är slut. I dag gick inga löner ut till poliser, lärare eller sjuksköterskor. Museer, pass och domstolar är stängda. Över ingången till regeringskansliet har någon satt en skylt: «Stängt i väntan på pengar». Utländska banker vägrar låna ut något mer innan budgeten är i balans.',
    when: (c) => c.grievOf('underskott') >= 40 && c.deficit && c.day > 90,
    choices: [
      { text: 'SKÄR NER ALLT UTOM VÅRD OCH POLIS', cost: { pp: 30 }, griev: -20, res: { money: 500 }, temp: { welfare: -14, approval: -12 }, tip: 'Pengarna räcker till lönerna. Allt annat får vänta.' },
      { text: 'SÄLJ STATENS BOLAG TILL HÖGSTBJUDANDE', res: { money: 1200 }, griev: -15, perm: { income: -8 }, temp: { approval: -10 }, rel: 4, tip: 'Snabba pengar. I framtiden går vinsterna någon annanstans.' },
      { text: 'TRYCK NYA PENGAR', res: { money: 800 }, griev: 10, temp: { gdp: -12 }, ind: { infl: 9 }, tip: 'Lönerna går ut. Nästa månad är de värda mycket mindre.' },
      { text: 'LÅT STATEN VARA STÄNGD EN MÅNAD', griev: 30, temp: { stability: -20, safety: -14, approval: -20, statepower: -14 }, tip: 'Gratis. En månad utan stat är längre än man tror.' },
    ],
  },
  {
    id: 'ex_land_koalitionen', icon: '\u{1F4A5}', rare: true, cooldown: 1200, kind: 'kris',
    title: 'ALLA PARTIER ÄR EMOT DIG',
    text: 'Ilskan mellan partierna har nått sin topp. Ministrarna från dina samarbetspartier har grälat öppet i månader, och opinionen har rasat. I kväll meddelade alla partier i kammaren, även ditt eget partis vice ordförande, att de röstar för misstroende mot dig om en vecka. Det har aldrig hänt förut.',
    when: (c) => c.poll < 35 && c.min.clash >= 2 && c.st.polpower < 10 && c.day > 120,
    choices: [
      { text: 'GE SAMARBETSPARTIERNA HALVA REGERINGEN', cost: { pp: 40 }, temp: { polpower: -8, ideopower: -14, stability: 6 }, tip: 'Du överlever omröstningen. Halva regeringen gör som den vill.' },
      { text: 'GÅ TILL VAL INNAN OMRÖSTNINGEN', cost: { pp: 20 }, temp: { stability: -14, polpower: -6 }, ind: { turnout: 8 }, tip: 'Låt folket avgöra. Det är din bästa chans och din största risk.' },
      { text: 'VÄNTA PÅ OMRÖSTNINGEN OCH HOPPAS', temp: { polpower: -24, stability: -18, approval: -10 }, next: ['ex_land_misstroendet', null], tip: 'Gratis. En vecka är lång tid i politiken.' },
      { text: 'ERBJUD VICE ORDFÖRANDEN DITT JOBB OM ETT ÅR', cost: { pp: 25 }, temp: { polpower: -12, ideopower: -6 }, tip: 'Vice ordföranden säger ja. Klockan börjar ticka.' },
    ],
  },
  {
    id: 'ex_land_misstroendet', icon: '\u{1F5F3}\u{FE0F}', chain: true, kind: 'kris',
    title: 'MISSTROENDET PÅ GATAN',
    text: 'Omröstningen gick din väg med en enda röst, men bara för att en ledamot hade fastnat i en hiss. Nu har oppositionen tagit striden till gatan. Varje dag står hundratusentals utanför kammaren med skyltar om hissen. Två samarbetspartier har lämnat regeringen helt, och tidningarna kallar dig «hissledaren».',
    choices: [
      { text: 'AVGÅ OCH LÅT PARTIET VÄLJA EN NY LEDARE', cost: { pp: 30 }, temp: { stability: 10, approval: 10, polpower: -20 }, tip: 'Partiet får en ny start. Du blir rådgivare i bakgrunden.' },
      { text: 'GÖR OM OMRÖSTNINGEN FRIVILLIGT', cost: { pp: 20 }, risk: { chance: 0.4, win: { text: 'Du vinner med elva röster. Hissen är glömd på en vecka.', temp: { polpower: 18, stability: 12 } }, lose: { text: 'Du förlorar. Kammaren klappar i fem minuter.', temp: { polpower: -25, stability: -20, approval: -10 } } }, tip: 'Rakryggat och riskabelt.' },
      { text: 'SITT KVAR MED EN RÖSTS MARGINAL', temp: { approval: -20, unrest: 16, polpower: -14 }, ind: { protests: 70 }, tip: 'Gratis. Hissen blir den mest kända hissen i världen.' },
    ],
  },
  {
    id: 'ex_land_kammaren_nej', icon: '\u{1F6AB}', rare: true, cooldown: 1200, kind: 'kris',
    title: 'KAMMAREN SOM SÄGER NEJ TILL ALLT',
    text: 'Partierna i kammaren har kommit överens om en enda sak: att säga nej till allt regeringen föreslår. I fyra månader har varenda lag, varenda budgetpost och varenda utnämning röstats ned, även en lag om att hedra landets nationalskald. Landet styrs i praktiken av förra årets beslut, och ingenting nytt blir av.',
    when: (c) => c.poll < 38 && c.st.approval < -10 && c.st.polpower < 0 && c.day > 120,
    choices: [
      { text: 'LÅT OPPOSITIONEN SKRIVA NÄSTA BUDGET', cost: { pp: 20 }, temp: { polpower: -10, ideopower: -12, stability: 8 }, tip: 'Budgeten går igenom. Den är inte din.' },
      { text: 'KRINGGÅ KAMMAREN MED NÖDDEKRET', cost: { pp: 35 }, temp: { statepower: 12, freedom: -16, approval: -12 }, ind: { demo: -1 }, rel: -10, tip: 'Saker blir gjorda. Landet blir mindre fritt varje dag.' },
      { text: 'LÄGG FRAM SAMMA FÖRSLAG IGEN OCH IGEN', temp: { polpower: -20, statepower: -12, approval: -10 }, tip: 'Gratis. Kammaren säger nej snabbare för varje gång.' },
      { text: 'BJUD ALLA PARTILEDARE PÅ EN HELG I SKÄRGÅRDEN', cost: { money: 20, pp: 15 }, risk: { chance: 0.45, win: { text: 'De kommer hem med en uppgörelse och en gemensam bild.', temp: { polpower: 16, stability: 8 } }, lose: { text: 'De kommer hem med en bild av dig som ramlar i sjön.', temp: { approval: -12 } } }, tip: 'Båten är liten. Stämningen är kall.' },
    ],
  },
  {
    id: 'ex_land_bankrusningen', icon: '\u{1F3E6}', rare: true, cooldown: 1200, kind: 'kris',
    title: 'ALLA VILL HA SINA PENGAR SAMTIDIGT',
    text: 'Ett rykte på nätet sa att bankerna skulle stänga i morgon. I dag stod tre miljoner människor i köer utanför landets banker för att ta ut allt de har. Bankomaterna är tomma och två av de största bankerna har redan stängt sina dörrar. Kreditbetyget faller, och folk har börjat gömma sina pengar i madrasser.',
    when: (c) => c.grievOf('kris') >= 40 && c.ratingIdx >= 5 && c.day > 90,
    choices: [
      { text: 'GARANTERA ALLA BESPARINGAR I LANDET', cost: { money: 1100, pp: 15 }, griev: -30, temp: { income: -6 }, tip: 'Köerna försvinner på en dag. Staten bär hela risken.' },
      { text: 'HÅLL BANKERNA STÄNGDA TILLS PANIKEN LAGT SIG', cost: { pp: 20 }, griev: 15, temp: { income: -16, freedom: -8, approval: -12 }, tip: 'Ingen kan ta ut något. Ingen kan heller betala något.' },
      { text: 'LÅT DE SVAGA BANKERNA GÅ OMKULL', griev: 30, temp: { gdp: -22, income: -18, approval: -16 }, ind: { stockcap: -25, unemp: 3 }, tip: 'Gratis. Tusentals förlorar sina besparingar.' },
      { text: 'LÅNA AV {LAND} FÖR ATT FYLLA BANKERNA', res: { money: 700 }, griev: -15, rel: 8, perm: { statepower: -6 }, tip: '{land} hjälper. {land} kommer också att vilja ha något tillbaka.' },
    ],
  },
  {
    id: 'ex_land_allt_pa_en_gang', icon: '\u{1F30B}', rare: true, cooldown: 1500, kind: 'kris',
    title: 'ALLT KOKADE ÖVER PÅ EN GÅNG',
    text: 'Pensionärer, lärare, bönder, studenter, poliser och småföretagare gick i dag ut på gatorna samtidigt, var och en för sin egen sak. De möttes på torget i {huvudstad} och upptäckte att de var arga på samma regering. Nu kräver de tillsammans att du lyssnar, och det är fler människor än landet har sett på ett och samma ställe.',
    when: (c) => c.griev >= 85 && ['valfard', 'skatt', 'frihet', 'migration', 'miljo', 'ekonomi', 'forsvar', 'trygghet', 'identitet'].filter((k) => c.grievOf(k) >= 20).length >= 4 && c.st.unrest > 10 && c.day > 120,
    choices: [
      { text: 'LOVA EN REFORM PER GRUPP PÅ TORGET', cost: { money: 800, pp: 30 }, griev: -40, temp: { approval: 12, income: -10 }, tip: 'Sex löften på en eftermiddag. Nu måste du hålla dem.' },
      { text: 'BILDA EN SAMLINGSREGERING MED OPPOSITIONEN', cost: { pp: 40 }, griev: -30, temp: { stability: 10, polpower: -18, ideopower: -12 }, tip: 'Alla får vara med. Du är inte längre ensam om besluten.' },
      { text: 'STÄNG TORGET OCH VÄNTA', griev: 30, temp: { unrest: 25, stability: -25, approval: -20 }, mod: 'boiling_over', tip: 'Gratis. Torget är stängt. Resten av landet är det inte.' },
      { text: 'TALA TILL ALLA FRÅN BALKONGEN', cost: { pp: 20 }, risk: { chance: 0.35, win: { text: 'Talet träffar rätt. Folk sjunger nationalsången och går hem.', temp: { approval: 16, unrest: -18 }, griev: -30 }, lose: { text: 'Mikrofonen dog efter första meningen. Det blev ännu värre.', temp: { unrest: 18, approval: -14 } } }, tip: 'Det största talet i ditt liv. Eller det kortaste.' },
    ],
  },
  {
    id: 'ex_land_arkivet', icon: '\u{1F5C4}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'KORRUPTIONSARKIVET',
    text: 'En anonym grupp har lagt ut trettio års hemliga dokument från statens egna arkiv. Där finns allt: mutor till domare, köpta upphandlingar, falska byggen som aldrig byggdes och hela listor på vem som betalat vem. Ungefär varannan person med makt i landet nämns någonstans. Ingen säger något, för alla väntar på att se vem som nämns näst.',
    when: (c) => c.st.corruption > 45 && c.day > 120,
    choices: [
      { text: 'TILLSÄTT EN SANNINGSKOMMISSION', cost: { pp: 40 }, perm: { corruption: -16 }, temp: { stability: -16, approval: 6 }, mod: 'purge_aftermath', tip: 'Ett år av förhör. Landet blir renare, och mycket skakigare.' },
      { text: 'ÅTALA DE HUNDRA STÖRSTA NAMNEN', cost: { pp: 30, money: 200 }, perm: { corruption: -10 }, temp: { statepower: -10, approval: 8 }, tip: 'De största faller. De små lär sig att vara försiktigare.' },
      { text: 'KALLA ARKIVET FÖR UTLÄNDSKA LÖGNER', perm: { corruption: 10 }, temp: { approval: -18, freedom: -8 }, rel: -14, mod: 'lost_faith', tip: 'Gratis. Dokumenten har statens stämplar på sig.' },
      { text: 'GE AMNESTI TILL ALLA SOM ERKÄNNER SJÄLVA', cost: { pp: 20 }, perm: { corruption: -8 }, temp: { approval: -6 }, res: { money: 400 }, tip: 'Tusentals erkänner och betalar tillbaka. De flesta går fria.' },
    ],
  },

  // ===================== GENOMBROTTEN: EKONOMIN =====================
  {
    id: 'ex_bast_undret', icon: '\u{1F4C8}', rare: true, cooldown: 1500,
    title: 'DET EKONOMISKA UNDRET',
    text: 'Världens ekonomer har ett nytt ord för {rike}: undret. Tillväxten är högst i världen för tredje året i rad, statskassan går med överskott och kreditbetyget är bland de bästa som finns. Utländska tidningar skickar reportrar för att förstå hur det gick till. Folk har börjat flytta hit för att jobba, inte tvärtom.',
    when: (c) => c.st.income > 40 && c.st.gdp > 35 && !c.deficit && c.ratingIdx <= 2 && c.day > 200,
    choices: [
      { text: 'LÅT MARKNADEN FIRA UNDRET', temp: { income: 14, gdp: 10, approval: 8 }, ind: { stockcap: 18 }, mod: 'boom', tip: 'Gratis. Börsen slår rekord, och alla pratar om dig.' },
      { text: 'SATSA UNDRETS PENGAR PÅ FRAMTIDENS INDUSTRI', cost: { money: 600, rp: 60 }, perm: { factory: 8, research: 6 }, temp: { gdp: 12 }, next: ['ex_bast_undret_fortsatter', null], tip: 'Dyrt i dag. Det kan göra undret till något som varar.' },
      { text: 'DELA UT EN UNDERBONUS TILL VARJE HUSHÅLL', cost: { money: 400 }, temp: { approval: 22, qol: 12, stability: 8 }, ind: { happiness: 0.4 }, tip: 'Varje familj får ett kuvert. Folket glömmer det aldrig.' },
      { text: 'BJUD IN VÄRLDENS EKONOMER TILL {HUVUDSTAD}', cost: { pp: 20 }, temp: { ideopower: 12 }, rel: 16, mod: 'foreign_investment', tip: 'Konferensen blir en reklamfilm för hela landet.' },
    ],
  },
  {
    id: 'ex_bast_undret_fortsatter', icon: '\u{1F680}', chain: true,
    title: 'UNDRET VAR INGEN TILLFÄLLIGHET',
    text: 'Pengarna du satsade har börjat ge tillbaka. Tre nya industrier har vuxit fram ur ingenting, och landets fabriker säljer saker som inte fanns för två år sedan. Arbetslösheten är den lägsta som någonsin uppmätts. Ekonomerna har slutat kalla det ett under. Nu kallar de det en modell, och andra länder försöker kopiera den.',
    choices: [
      { text: 'SÄLJ MODELLEN TILL ANDRA LÄNDER', res: { money: 1200 }, rel: 14, temp: { ideopower: 8 }, tip: 'Andra länder betalar för dina rådgivare. Kassan växer.' },
      { text: 'BEHÅLL FÖRSPRÅNGET FÖR DIG SJÄLV', perm: { income: 8, gdp: 6 }, mod: 'economic_miracle', tip: 'Gratis. Undret blir en del av landet.' },
      { text: 'INVESTERA VINSTEN I SKOLOR OCH UNIVERSITET', cost: { money: 500 }, perm: { research: 8, hdi: 6 }, mod: 'golden_generation', tip: 'Nästa generation tar undret ännu längre.' },
    ],
  },
  {
    id: 'ex_bast_obligationen', icon: '\u{1F3C5}', rare: true, cooldown: 1500,
    title: 'VÄRLDENS SÄKRASTE STATSOBLIGATION',
    text: 'Landets kreditbetyg är det högsta som finns, skulden är låg och statskassan växer. Världens stora pensionsfonder står nu i kö för att låna ut pengar till {rike}, och de är så ivriga att de erbjuder att betala dig för att få låna ut. Det har bara hänt några få länder i historien.',
    when: (c) => c.ratingIdx === 0 && c.debt < 50 && !c.deficit && c.st.gdp > 25 && c.day > 200,
    choices: [
      { text: 'TA EMOT PENGARNA TILL MINUSRÄNTA', res: { money: 1500 }, temp: { income: 6 }, tip: 'Gratis pengar, i ordets rätta mening.' },
      { text: 'BYGG ETT SEKELS INFRASTRUKTUR MED LÅNEN', cost: { pp: 30 }, res: { money: 600 }, perm: { gdp: 8, qol: 6 }, temp: { approval: 8 }, tip: 'Järnvägar, broar och bredband som håller i hundra år.' },
      { text: 'TACKA NEJ OCH HÅLL SKULDEN LÅG', perm: { stability: 6 }, temp: { approval: 6 }, mod: 'rock_solid', tip: 'Landet behöver inte låna. Det är den starkaste signalen av alla.' },
      { text: 'LÅNA UT TILL LÄNDER I KRIS I STÄLLET', cost: { money: 500 }, rel: 25, temp: { ideopower: 10 }, tip: 'Du blir världens bank. Länder du räddar minns det.' },
    ],
  },
  {
    id: 'ex_bast_exporten', icon: '\u{1F6A2}', rare: true, cooldown: 1500,
    title: 'EXPORTEN SLOG VÄRLDSREKORD',
    text: 'Landets fabriker har aldrig producerat så mycket, och världen har aldrig köpt så mycket av dem. Exporten per invånare är nu den högsta på jorden. Hamnarna i {stad} går dygnet runt, och containerfartygen står i kö ut till horisonten. Ett av landets bolag har blivit det mest värdefulla i hela världen.',
    when: (c) => c.st.factory > 40 && c.st.income > 30 && !c.deficit && c.st.stability > 15 && c.day > 200,
    choices: [
      { text: 'LÅT FARTYGEN FORTSÄTTA GÅ', temp: { income: 16, factory: 10 }, ind: { gdpgrowth: 2 }, tip: 'Gratis. Pengarna strömmar in.' },
      { text: 'BYGG EN NY JÄTTEHAMN I {STAD}', cost: { money: 700 }, perm: { income: 8, factory: 6 }, mod: 'industrial_boom', tip: 'Kön av fartyg försvinner. Rekordet slås igen nästa år.' },
      { text: 'HÖJ LÖNERNA I EXPORTINDUSTRIN', cost: { pp: 15 }, temp: { approval: 14, qol: 10, income: 6 }, tip: 'Arbetarna får sin del. Ingen strejkar i ett land som delar med sig.' },
      { text: 'SKRIV FRIHANDELSAVTAL MED TIO NYA LÄNDER', cost: { pp: 30 }, rel: 20, temp: { income: 10 }, tip: 'Tio nya marknader. Tio nya vänner.' },
    ],
  },
  {
    id: 'ex_bast_huvudkontoren', icon: '\u{1F3D9}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'VÄRLDENS BOLAG FLYTTAR HIT',
    text: 'Stabiliteten, de ärliga myndigheterna och den starka ekonomin har gjort {rike} till det land i världen där storföretag helst vill vara. På en enda vecka har sex av världens tjugo största bolag meddelat att de flyttar sina huvudkontor till {huvudstad}. Tusentals välbetalda jobb följer med, och skatterna med dem.',
    when: (c) => c.st.gdp > 35 && c.st.corruption < -25 && c.st.stability > 30 && c.day > 200,
    choices: [
      { text: 'GE BOLAGEN TOMTER I CENTRUM AV {HUVUDSTAD}', temp: { income: 14, gdp: 12 }, mod: 'foreign_investment', tip: 'Gratis. Skyskraporna växer upp av sig själva.' },
      { text: 'KRÄV ATT DE ANSTÄLLER LANDETS UNGA', cost: { pp: 20 }, temp: { income: 10, approval: 14 }, ind: { youthunemp: -6 }, tip: 'Bolagen säger ja. En hel generation får sitt första riktiga jobb.' },
      { text: 'BYGG ETT NYTT AFFÄRSDISTRIKT ÅT DEM', cost: { money: 500 }, perm: { gdp: 8, income: 6 }, temp: { qol: 4 }, tip: 'Ett nytt distrikt i {huvudstad}. Det blir landets nya ansikte.' },
      { text: 'LÅT BOLAGEN BETALA FÖR NYA BOSTÄDER', cost: { pp: 15 }, temp: { income: 8, qol: 10, welfare: 6 }, ind: { houseprice: -10 }, tip: 'Bolagen bygger, så att deras anställda inte tränger ut alla andra.' },
    ],
  },
  {
    id: 'ex_bast_overskottet', icon: '\u{1F4B0}', rare: true, cooldown: 1500,
    title: 'ÖVERSKOTTET SOM INGEN TRODDE PÅ',
    text: 'Statskassan har räknats om tre gånger för att ingen trodde på siffran. Landet har det största budgetöverskottet i sin historia, och skatterna har inte ens höjts. Ekonomerna säger att det kommer av en stark tillväxt, ärliga myndigheter och färre kostnader för kriser. Nu vill alla ha sin bit av överskottet.',
    when: (c) => !c.deficit && c.money > 2000 && c.st.income > 35 && c.ratingIdx <= 2 && c.day > 200,
    choices: [
      { text: 'STARTA EN FOND FÖR KOMMANDE GENERATIONER', cost: { money: 800 }, perm: { stability: 6 }, next: ['ex_bast_fonden_vaxer', null], tip: 'Pengarna låses in och får växa. Ingen regering får röra dem.' },
      { text: 'GE TILLBAKA ÖVERSKOTTET SOM SÄNKT SKATT', cost: { pp: 20 }, temp: { approval: 20, income: -4, gdp: 10 }, tip: 'Alla får behålla mer av lönen. Folket jublar.' },
      { text: 'BETALA AV HELA STATSSKULDEN', cost: { money: 1200 }, perm: { income: 6 }, mod: 'rock_solid', tip: 'Landet är skuldfritt. Inga räntor att betala, någonsin.' },
      { text: 'LÅT ÖVERSKOTTET LIGGA KVAR I KASSAN', temp: { stability: 8, approval: 6 }, res: { money: 300 }, tip: 'Gratis. En buffert inför sämre tider.' },
    ],
  },
  {
    id: 'ex_bast_fonden_vaxer', icon: '\u{1F331}', chain: true,
    title: 'FONDEN HAR BLIVIT VÄRLDENS STÖRSTA',
    text: 'Fonden du startade har vuxit snabbare än någon räknat med. Den äger nu en bit av nästan varje stort bolag i världen, och avkastningen är större än hela försvarsbudgeten. Folket kallar den «Barnens fond», och den har blivit en av landets starkaste symboler. Riktlinjerna säger att en liten del får tas ut varje år.',
    choices: [
      { text: 'TA UT DEN ÅRLIGA DELEN', res: { money: 1500 }, temp: { approval: 6 }, tip: 'Gratis. Fonden växer ändå.' },
      { text: 'LÅT ALLT STÅ KVAR OCH VÄXA', perm: { income: 6, stability: 6 }, idn: { pride: 6 }, tip: 'Barnens fond blir starkare än någonsin.' },
      { text: 'GE VARJE NYFÖDD ETT EGET STARTKAPITAL', cost: { money: 300 }, perm: { qol: 6, welfare: 6 }, temp: { approval: 14 }, tip: 'Varje barn som föds får en bit av fonden. Landet älskar idén.' },
    ],
  },
  {
    id: 'ex_bast_alla_har_jobb', icon: '\u{1F477}', rare: true, cooldown: 1500,
    title: 'ALLA HAR ETT JOBB',
    text: 'För första gången som någon kan minnas är arbetslösheten nästan noll. Den som vill jobba har ett jobb, och företagen slåss om personalen. Arbetsförmedlingen har fler lediga tjänster än sökande i varje region. Lönerna stiger, utan att priserna gör det. Folk talar om «det stora jobbåret».',
    when: (c) => (c.ind.unemp ?? 99) < 3.5 && c.st.income > 25 && c.st.stability > 25 && c.day > 200,
    choices: [
      { text: 'LÅT LÖNERNA STIGA I SIN EGEN TAKT', temp: { approval: 12, qol: 10 }, ind: { happiness: 0.3 }, tip: 'Gratis. Folk har mer i plånboken än på länge.' },
      { text: 'ÖPPNA FÖR ARBETSKRAFT FRÅN UTLANDET', cost: { pp: 20 }, temp: { gdp: 14, income: 10, immigration: 8 }, tip: 'Företagen får det folk de behöver. Tillväxten fortsätter.' },
      { text: 'KORTA ARBETSVECKAN MED EN DAG', cost: { pp: 30 }, temp: { qol: 20, approval: 18, income: -6 }, ind: { happiness: 0.5 }, tip: 'Fyra dagars jobb, samma lön. Världen tittar avundsjukt.' },
      { text: 'UTBILDA DE ANSTÄLLDA FÖR NÄSTA STEG', cost: { money: 400, rp: 40 }, perm: { research: 6, gdp: 6 }, tip: 'Arbetarna lär sig nytt medan det finns tid.' },
    ],
  },
  {
    id: 'ex_bast_uppfinningen', icon: '\u{1F50B}', rare: true, cooldown: 1500,
    title: 'UPPFINNINGEN SOM ÄNDRAR ALLT',
    text: 'Forskare vid landets främsta universitet har gjort något som världen väntat på i femtio år: ett batteri som laddas på sekunder, håller i tjugo år och är gjort av vanligt salt. Världens största bolag ringer redan. Om det stämmer kommer varje bil, varje telefon och varje elnät på jorden att behöva det.',
    when: (c) => c.st.research > 40 && c.st.gdp > 20 && c.st.stability > 20 && c.day > 200,
    choices: [
      { text: 'SÄLJ SALTBATTERIETS PATENT PÅ AUKTION', res: { money: 2000 }, temp: { gdp: 8 }, tip: 'Den största affären i landets historia.' },
      { text: 'BYGG FABRIKERNA HÄR HEMMA', cost: { money: 900, rp: 80 }, perm: { factory: 10, income: 8 }, mod: 'tech_breakthrough', tip: 'Varje batteri i världen tillverkas i {rike}.' },
      { text: 'GE BORT UPPFINNINGEN TILL HELA VÄRLDEN', rel: 30, temp: { ideopower: 16, approval: 10 }, perm: { research: 4 }, tip: 'Gratis. Världen kommer att minnas vem som gav den här gåvan.' },
      { text: 'GE FORSKARNA ETT EGET INSTITUT', cost: { money: 300, pp: 15 }, perm: { research: 10 }, mod: 'scientific_superpower', tip: 'Nästa uppfinning är redan på väg.' },
    ],
  },
  {
    id: 'ex_bast_reservvalutan', icon: '\u{1F4B1}', rare: true, cooldown: 1500,
    title: 'VÄRLDENS NYA RESERVVALUTA',
    text: 'Landets valuta har blivit så stabil och så efterfrågad att världens centralbanker börjat spara i den i stället för i de gamla stormaktsvalutorna. I går beslutade de tre största oljeproducenterna att ta betalt i landets pengar. Varje land i världen behöver nu din valuta, och det ger en makt som inga vapen kan köpa.',
    when: (c) => c.ratingIdx <= 1 && c.st.income > 35 && c.st.unrest < -20 && c.st.gdp > 30 && c.day > 250,
    choices: [
      { text: 'NJUT AV DEN BILLIGA FINANSIERINGEN', temp: { income: 16, gdp: 10 }, tip: 'Gratis. Allt du köper från utlandet blir billigare.' },
      { text: 'ANVÄND VALUTAN SOM PÅTRYCKNING', cost: { pp: 20 }, temp: { statepower: 14, ideopower: 10 }, rel: -6, tip: 'Länder som vill ha din valuta lyssnar nu på dig.' },
      { text: 'SKAPA EN BANK FÖR FATTIGA LÄNDER', cost: { money: 700 }, rel: 28, temp: { ideopower: 12 }, mod: 'beacon_of_liberty', tip: 'Du lånar ut till dem som ingen annan lånar ut till.' },
      { text: 'HÅLL VALUTAN STABIL TILL VARJE PRIS', cost: { pp: 15 }, perm: { stability: 8, income: 4 }, tip: 'Förtroendet är allt. Du vårdar det.' },
    ],
  },
  {
    id: 'ex_bast_ingen_fattig', icon: '\u{1F3E1}', rare: true, cooldown: 1500,
    title: 'DEN SISTA FATTIGA FAMILJEN',
    text: 'Statistiken kom i morse: det finns inte längre en enda familj i landet som lever under fattigdomsgränsen. Den sista familjen, i en liten by utanför {stad}, fick i förra veckan ett jobb, en bostad och en plats på förskolan. FN kallar det något som inget land med så många invånare har klarat förut.',
    when: (c) => c.st.welfare > 40 && c.st.income > 30 && !c.deficit && c.st.hdi > 20 && c.day > 200,
    choices: [
      { text: 'FIRA DET MED EN NATIONELL HELGDAG', cost: { pp: 10 }, temp: { approval: 18, stability: 10 }, idn: { pride: 8 }, tip: 'En ny helgdag som påminner alla om vad landet klarat.' },
      { text: 'SKRIV IN RÄTTEN ATT SLIPPA FATTIGDOM I GRUNDLAGEN', cost: { pp: 30 }, perm: { welfare: 8, stability: 6 }, mod: 'best_place_to_live', tip: 'Ingen framtida regering får låta fattigdomen komma tillbaka.' },
      { text: 'DELA MED DIG AV RECEPTET TILL VÄRLDEN', rel: 22, temp: { ideopower: 12, approval: 6 }, tip: 'Gratis. Delegationer från hela världen kommer för att lära.' },
      { text: 'BESÖK FAMILJEN I {STAD} SJÄLV', cost: { pp: 5 }, temp: { approval: 14, qol: 6 }, tip: 'Familjen bjuder på kaffe. Bilden blir årets.' },
    ],
  },

  // ===================== GENOMBROTTEN: FOLKET =====================
  {
    id: 'ex_bast_folket_sjunger', icon: '\u{1F3B6}', rare: true, cooldown: 1500,
    title: 'FOLKET SJUNGER PÅ GATORNA',
    text: 'Ingen hade planerat det. En söndag började några sjunga nationalsången på torget i {huvudstad}, och snart sjöng hela staden. På kvällen sjöng hela landet, från balkonger, i bussar och på arbetsplatser. Det fanns ingen anledning, bara en känsla av att det är bra att bo här just nu. Klippen har setts av en miljard människor.',
    when: (c) => c.st.approval > 38 && c.st.stability > 32 && c.st.unrest < -25 && starkt(c) && c.day > 200,
    choices: [
      { text: 'GÅ UT OCH SJUNG MED', temp: { approval: 16, stability: 10 }, idn: { pride: 8 }, tip: 'Gratis. Du sjunger falskt. Ingen bryr sig.' },
      { text: 'GÖR SÖNDAGEN TILL EN ÅRLIG SÅNGDAG', cost: { pp: 15 }, perm: { stability: 6 }, temp: { approval: 10 }, mod: 'national_unity', tip: 'Varje år samma dag sjunger hela landet tillsammans.' },
      { text: 'BJUD IN VÄRLDEN ATT SJUNGA MED', cost: { money: 100 }, rel: 18, temp: { ideopower: 10 }, ind: { tourists: 20 }, tip: 'Nästa år kommer folk från hela världen för att vara med.' },
      { text: 'LÅT FOLKET HA DET FÖR SIG SJÄLVA', temp: { approval: 10, unrest: -10 }, ind: { happiness: 0.4 }, tip: 'Ibland är det bästa en ledare kan göra att inte göra något.' },
    ],
  },
  {
    id: 'ex_bast_stoltheten', icon: '\u{1F3F3}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'STOLTHETEN SLÅR ALLA REKORD',
    text: 'Den stora världsundersökningen om nationell stolthet kom i dag, och {rike} ligger överst. Nästan alla svarar att de är mycket stolta över sitt land, och det gäller unga lika mycket som gamla, nya invånare lika mycket som gamla. Flaggan säljer slut i varje butik. Det har inte varit så här sedan landet grundades.',
    when: (c) => c.idn.pride > 70 && c.st.approval > 35 && c.st.stability > 25 && c.day > 200,
    choices: [
      { text: 'TACKA FOLKET I ETT TAL', temp: { approval: 12, stability: 8 }, idn: { pride: 4 }, tip: 'Gratis. Tacket går rakt in.' },
      { text: 'BYGG ETT MONUMENT ÖVER FOLKET, INTE ÖVER DIG', cost: { money: 300 }, perm: { stability: 6 }, idn: { pride: 8, prestige: 20 }, tip: 'Ett monument med tusen vanliga ansikten. Alla vill hitta sitt eget.' },
      { text: 'ANVÄND STOLTHETEN TILL ATT ENA LANDET', cost: { pp: 20 }, temp: { integration: 14, unrest: -14 }, mod: 'national_unity', tip: 'Alla är stolta, så alla hör till. Det blir en ny berättelse om landet.' },
      { text: 'BJUD IN ALLA LÄNDER TILL EN STOR FEST', cost: { money: 150, pp: 10 }, rel: 18, temp: { approval: 6 }, ind: { tourists: 25 }, tip: 'Stoltheten blir en fest som världen vill vara med på.' },
    ],
  },
  {
    id: 'ex_bast_livslangden', icon: '\u{2764}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'LÄNGST LIVSLÄNGD PÅ JORDEN',
    text: 'Världshälsoorganisationen har räknat färdigt: människor i {rike} lever längre än någon annanstans på jorden. Vården är snabb, maten är bra, luften är ren och nästan ingen röker längre. Hundraåringarna är så många att posten har slutat skicka gratulationskort, för det blev för många. Läkare från hela världen vill komma hit.',
    when: (c) => c.st.hdi > 40 && c.st.welfare > 35 && (c.ind.life ?? 0) > 80 && c.day > 200,
    choices: [
      { text: 'SKICKA GRATULATIONSKORTEN IGEN, TILL ALLA', cost: { money: 10 }, temp: { approval: 14 }, tip: 'Hundratusen kort. Varje hundraåring får ett från dig.' },
      { text: 'ÖPPNA LANDETS SJUKHUS FÖR VÄRLDEN', cost: { pp: 20 }, res: { money: 600 }, rel: 14, tip: 'Patienter från hela världen kommer hit, och betalar.' },
      { text: 'SATSA PÅ FORSKNING OM ÅLDRANDET', cost: { rp: 80 }, perm: { research: 6, hdi: 6 }, ind: { life: 0.8 }, tip: 'Nästa mål: att de sista åren ska vara de bästa.' },
      { text: 'LÅT DE ÄLDRE BERÄTTA HUR DE GJORDE', temp: { approval: 8, qol: 8 }, idn: { pride: 4 }, tip: 'Gratis. En serie i statens tv blir världens mest sedda.' },
    ],
  },
  {
    id: 'ex_bast_skolan', icon: '\u{1F393}', rare: true, cooldown: 1500,
    title: 'BÄSTA SKOLAN PÅ JORDEN',
    text: 'Den stora internationella skolmätningen har kommit, och landets femtonåringar ligger först i läsning, matematik och naturvetenskap, alla tre. Det har aldrig hänt förut. Lärare har blivit det populäraste yrket bland de unga, och skolminister från fyrtio länder har bokat studiebesök i {stad}.',
    when: (c) => c.st.research > 30 && c.st.hdi > 35 && (c.ind.pisa ?? 0) > 490 && c.day > 200,
    choices: [
      { text: 'HÖJ LÄRARNAS LÖNER SOM TACK', cost: { money: 300 }, perm: { research: 6 }, temp: { approval: 12 }, tip: 'Lärarna är landets hjältar. Nu får de betalt som hjältar.' },
      { text: 'TA EMOT ALLA STUDIEBESÖK', res: { money: 150 }, rel: 18, temp: { ideopower: 8 }, tip: 'Gratis. Fyrtio länder lär sig av dig.' },
      { text: 'BYGG FLER UNIVERSITET FÖR DEN NYA GENERATIONEN', cost: { money: 500, rp: 40 }, perm: { research: 8, gdp: 4 }, mod: 'golden_generation', tip: 'De bästa femtonåringarna i världen ska ha de bästa universiteten.' },
      { text: 'LÅT ELEVERNA SKRIVA NÄSTA SKOLPLAN', cost: { pp: 10 }, temp: { approval: 10, qol: 6 }, ind: { happiness: 0.2 }, tip: 'De vill ha längre raster och mer naturvetenskap. Båda går att ordna.' },
    ],
  },
  {
    id: 'ex_bast_os_guldet', icon: '\u{1F947}', rare: true, cooldown: 1500,
    title: 'FLEST GULD I OLYMPISKA SPELEN',
    text: 'Det otroliga har hänt: {rike} har vunnit flest guldmedaljer i de olympiska spelen, före alla stormakter. Friska, välmående och väl tränade idrottare har tagit guld i sporter som landet aldrig ens varit med i förut. I {huvudstad} står en halv miljon människor och väntar på att planet med idrottarna ska landa.',
    when: (c) => c.st.approval > 35 && c.st.qol > 30 && c.st.stability > 30 && starkt(c) && c.day > 200,
    choices: [
      { text: 'MÖT IDROTTARNA PÅ FLYGPLATSEN', temp: { approval: 16 }, idn: { pride: 8 }, mod: 'olympic_glory', tip: 'Gratis. Bilden på dig och medaljerna blir oförglömlig.' },
      { text: 'BYGG EN IDROTTSHALL I VARJE KOMMUN', cost: { money: 600 }, perm: { qol: 6, hdi: 4 }, temp: { approval: 10 }, ind: { life: 0.3 }, tip: 'Nästa generation ska ha ännu bättre förutsättningar.' },
      { text: 'ANSÖK OM ATT ARRANGERA NÄSTA OS', cost: { money: 900, pp: 20 }, ind: { tourists: 40 }, temp: { income: 10, ideopower: 10 }, rel: 14, tip: 'Världen kommer till dig. Det kostar, men det lönar sig.' },
      { text: 'GE GULDMEDALJÖRERNA EN EGEN ORDEN', cost: { pp: 10 }, idn: { prestige: 25, pride: 6 }, temp: { approval: 8 }, tip: 'En ny orden för dem som gjort landet stolt.' },
    ],
  },
  {
    id: 'ex_bast_frivilliga', icon: '\u{1F91D}', rare: true, cooldown: 1500,
    title: 'EN MILJON FRIVILLIGA',
    text: 'När en storm drog över kusten anmälde sig en miljon människor som frivilliga på en dag. De kom från alla delar av landet, alla åldrar och alla bakgrunder, och byggde upp det som rasat på en vecka i stället för ett år. Räddningstjänsten säger att den aldrig sett något liknande. Folket har visat vad det kan.',
    when: (c) => c.st.approval > 40 && c.st.integration > 30 && c.st.unrest < -20 && c.day > 200,
    choices: [
      { text: 'TACKA VARJE FRIVILLIG MED ETT BREV', cost: { money: 15 }, temp: { approval: 14, integration: 8 }, tip: 'En miljon brev. Folk ramar in dem.' },
      { text: 'STARTA EN NATIONELL FRIVILLIGKÅR', cost: { pp: 20 }, perm: { safety: 6, integration: 6 }, temp: { readiness: 8 }, mod: 'civil_peace', tip: 'Gemenskapen blir något som finns kvar.' },
      { text: 'LÅT DE FRIVILLIGA VÄLJA NÄSTA BYGGE', cost: { money: 300 }, temp: { approval: 12, qol: 10 }, tip: 'De väljer en park och ett bibliotek. Båda blir fina.' },
      { text: 'BERÄTTA OM DEM FÖR HELA VÄRLDEN', rel: 16, temp: { ideopower: 10 }, idn: { pride: 6 }, tip: 'Gratis. Världen ser ett folk som håller ihop.' },
    ],
  },
  {
    id: 'ex_bast_nobel', icon: '\u{1F52C}', rare: true, cooldown: 1500,
    title: 'TRE NOBELPRIS PÅ ETT ÅR',
    text: 'Fysik, kemi och medicin: alla tre gick i år till forskare från {rike}. Det har aldrig hänt ett enda land förut. Pristagarna säger samma sak i sina tal: att landet gav dem frihet att tänka, pengar att pröva och lugn att misslyckas. Världens bästa unga forskare skickar nu ansökningar hit i tusental.',
    when: (c) => c.st.research > 45 && c.st.freedom > 20 && c.st.hdi > 20 && c.day > 200,
    choices: [
      { text: 'TA EMOT DE TUSENTALS ANSÖKNINGARNA', cost: { pp: 15 }, perm: { research: 8 }, temp: { immigration: 6 }, tip: 'De bästa hjärnorna i världen flyttar hit.' },
      { text: 'DUBBLA FORSKNINGSBUDGETEN', cost: { money: 700, rp: 50 }, perm: { research: 12 }, mod: 'scientific_superpower', tip: 'Tre priser i år. Kanske fyra nästa.' },
      { text: 'LÅT PRISTAGARNA RESA RUNT I SKOLORNA', temp: { approval: 10, hdi: 6 }, ind: { happiness: 0.2 }, tip: 'Gratis. Tusentals barn bestämmer sig för att bli forskare.' },
      { text: 'GÖR PRISTAGARNA TILL RÅDGIVARE', cost: { pp: 10 }, perm: { research: 4, statepower: 4 }, temp: { approval: 6 }, tip: 'Tre av världens skarpaste hjärnor hjälper dig styra.' },
    ],
  },
  {
    id: 'ex_bast_barnboomen', icon: '\u{1F476}', rare: true, cooldown: 1500,
    title: 'BARNBOOMEN',
    text: 'Förlossningsavdelningarna har aldrig haft så mycket att göra. Med trygga jobb, bra bostäder, generös föräldraledighet och en framtidstro som inte setts på decennier har unga familjer bestämt sig för att skaffa barn, och många av dem flera. Det föds fler barn i år än på trettio år. Landet blir yngre för första gången på länge.',
    when: (c) => c.st.qol > 35 && c.st.welfare > 30 && c.st.approval > 30 && starkt(c) && c.day > 200,
    choices: [
      { text: 'BYGG EN FÖRSKOLA FÖR VARJE NYFÖDD ÅRSKULL', cost: { money: 500 }, perm: { welfare: 6, hdi: 4 }, temp: { approval: 10 }, tip: 'Varje nytt barn ska ha en plats.' },
      { text: 'GE VARJE NYFÖDD EN PRESENTLÅDA', cost: { money: 60 }, temp: { approval: 16, qol: 8 }, tip: 'Kläder, böcker och en mössa i flaggans färger. Alla föräldrar fotar den.' },
      { text: 'LÅT BARNBOOMEN GÅ SIN EGEN VÄG', temp: { manpower: 10, approval: 6 }, mod: 'golden_generation', tip: 'Gratis. Om tjugo år har landet en stor, stark generation.' },
      { text: 'FÖRLÄNG FÖRÄLDRALEDIGHETEN YTTERLIGARE', cost: { pp: 20 }, temp: { qol: 12, approval: 12, income: -4 }, ind: { happiness: 0.3 }, tip: 'Mer tid med barnen. Folket tackar.' },
    ],
  },

  // ===================== GENOMBROTTEN: STABILITETEN =====================
  {
    id: 'ex_bast_fredsmaklaren', icon: '\u{1F54A}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'VÄRLDEN BER DIG MEDLA',
    text: 'Två länder på andra sidan jorden har varit i krig i elva år. I dag bad båda, var för sig, om samma sak: att {rike} ska leda fredssamtalen. Ingen annan har det förtroende som ditt stabila, fria och lugna land har byggt upp. Förhandlingarna kan hållas i {huvudstad}, om du vill.',
    when: (c) => c.st.stability > 45 && c.st.freedom > 20 && !c.atWar && c.allies >= 1 && ekonomiStark(c) && c.day > 200,
    choices: [
      { text: 'LED SAMTALEN I {HUVUDSTAD}', cost: { pp: 30 }, risk: { chance: 0.6, win: { text: 'Freden skrivs under i {huvudstad}. Hela världen tackar.', rel: 30, temp: { ideopower: 16, approval: 14 } }, lose: { text: 'Samtalen bryter ihop, men världen minns att du försökte.', rel: 10, temp: { approval: 2 } } }, tip: 'Det största diplomatiska uppdraget i landets historia.' },
      { text: 'SKICKA DIN BÄSTA DIPLOMAT', cost: { pp: 15 }, rel: 18, temp: { ideopower: 8 }, tip: 'En tyst, skicklig insats. Det går långsamt men säkert.' },
      { text: 'ERBJUD ATT BYGGA UPP BÅDA LÄNDERNA', cost: { money: 800 }, rel: 26, temp: { income: 4 }, mod: 'foreign_investment', tip: 'Freden blir lättare att skriva under när båda ser vad den ger.' },
      { text: 'TACKA FÖR FÖRTROENDET MEN SÄG NEJ', rel: 6, temp: { stability: 4 }, tip: 'Gratis. Landet håller sig utanför, och förtroendet består.' },
    ],
  },
  {
    id: 'ex_bast_lugnaste_aret', icon: '\u{1F343}', rare: true, cooldown: 1500,
    title: 'DET LUGNASTE ÅRET I HISTORIEN',
    text: 'Polisen har sammanställt året: inte en enda demonstration behövde avbrytas, inte en enda strejk varade mer än en dag och inte ett enda upplopp har ägt rum. Det är det lugnaste året sedan mätningarna började. Utländska journalister som kom för att skriva om oro har i stället skrivit om hur folk pratar med varandra.',
    when: (c) => c.st.unrest < -42 && c.st.stability > 42 && tryggt(c) && c.day > 200,
    choices: [
      { text: 'SÄNK POLISENS BEREDSKAP OCH SPARA PENGAR', res: { money: 400 }, temp: { freedom: 8 }, tip: 'Gratis. Polisen får fokusera på det som behövs.' },
      { text: 'ANVÄND LUGNET TILL STORA REFORMER', cost: { pp: 30 }, perm: { gdp: 6, welfare: 6 }, temp: { approval: 6 }, tip: 'Det finns inget bättre tillfälle att genomföra det svåra.' },
      { text: 'BJUD IN VÄRLDEN ATT SE HUR NI GÖR', rel: 16, temp: { ideopower: 10 }, ind: { tourists: 20 }, mod: 'civil_peace', tip: 'Lugnet blir landets varumärke.' },
      { text: 'STÄRK DET SOM HÅLLER LANDET IHOP', cost: { money: 300 }, perm: { stability: 8, integration: 4 }, tip: 'Föreningar, bibliotek och idrott. Det som gör lugnet möjligt.' },
    ],
  },
  {
    id: 'ex_bast_samlingen', icon: '\u{1F3DB}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'OPPOSITIONEN RÖSTAR MED DIG',
    text: 'Något har hänt i kammaren som ingen kan minnas: alla partier, även de som brukar säga nej till allt, röstade i dag för regeringens stora reformpaket. Oppositionsledaren sa i talarstolen att «det här är för bra för landet för att vi ska säga nej». Opinionen har aldrig varit så samlad bakom en regering.',
    when: (c) => c.st.stability > 40 && c.st.approval > 40 && c.poll > 58 && starkt(c) && c.day > 200,
    choices: [
      { text: 'TACKA OPPOSITIONEN OFFENTLIGT', temp: { polpower: 14, approval: 8 }, tip: 'Gratis. Ödmjukhet i segern gör segern större.' },
      { text: 'ERBJUD OPPOSITIONEN EN PLATS I REGERINGEN', cost: { pp: 20 }, perm: { stability: 8 }, temp: { polpower: 10 }, mod: 'national_unity', tip: 'Ett land, en riktning. Det håller i flera år.' },
      { text: 'LÄGG FRAM NÄSTA STORA REFORM DIREKT', cost: { pp: 35 }, perm: { gdp: 6, qol: 6 }, temp: { polpower: 6 }, tip: 'Smid medan järnet är varmt.' },
      { text: 'BJUD ALLA PARTILEDARE PÅ EN STOR MIDDAG', cost: { money: 15 }, temp: { polpower: 10, stability: 6 }, tip: 'En middag som blir en tradition.' },
    ],
  },
  {
    id: 'ex_bast_renaste_staten', icon: '\u{2728}', rare: true, cooldown: 1500,
    title: 'VÄRLDENS RENASTE STAT',
    text: 'Den internationella korruptionsmätningen har kommit, och {rike} ligger först med en marginal som ingen sett förut. Inte en enda minister, domare eller generaldirektör har varit inblandad i något oegentligt på fem år. Utländska investerare säger att det är det enda landet där de inte behöver en advokat i varje rum.',
    when: (c) => c.st.corruption < -45 && c.st.stability > 30 && c.day > 200,
    choices: [
      { text: 'GÖR ÖPPENHETEN TILL EN EXPORTVARA', cost: { pp: 15 }, rel: 20, temp: { ideopower: 10 }, tip: 'Andra länder köper ditt system för att bli lika rena.' },
      { text: 'LOCKA INVESTERARE MED DEN RENA STATEN', temp: { income: 12, gdp: 10 }, mod: 'foreign_investment', tip: 'Gratis. Ärlighet visar sig vara den bästa reklamen.' },
      { text: 'SKYDDA RENHETEN I GRUNDLAGEN', cost: { pp: 30 }, perm: { corruption: -8, stability: 6 }, mod: 'clean_state', tip: 'Varje framtida regering måste leva upp till samma krav.' },
      { text: 'HEDRA VISSELBLÅSARNA SOM GJORDE DET MÖJLIGT', cost: { pp: 5 }, temp: { approval: 10, freedom: 8 }, idn: { prestige: 15 }, tip: 'De som vågade säga ifrån får landets högsta utmärkelse.' },
    ],
  },
  {
    id: 'ex_bast_rekordvalet', icon: '\u{1F5F3}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'REKORDVALET',
    text: 'Valdeltagandet var det högsta i landets historia, och din regering fick det största stödet som någon regering fått i ett fritt val. Valobservatörer från hela världen säger att allt gick rätt till. Kvällstidningarna har bara en rubrik: «Folket har talat, och det sa ja.»',
    when: (c) => c.poll > 65 && c.st.approval > 40 && c.demo >= 6 && starkt(c) && c.day > 200,
    choices: [
      { text: 'TACKA VÄLJARNA PÅ VALVAKAN', temp: { approval: 10, polpower: 12 }, tip: 'Gratis. Valvakan pågår till gryningen.' },
      { text: 'ANVÄND MANDATET TILL DEN STÖRSTA REFORMEN', cost: { pp: 40 }, perm: { gdp: 6, welfare: 6, hdi: 4 }, tip: 'Folket gav dig makten. Nu gör du något stort med den.' },
      { text: 'LOVA ATT LYSSNA PÅ DE SOM RÖSTADE NEJ', cost: { pp: 10 }, temp: { stability: 10, unrest: -10 }, ind: { trustgov: 8 }, mod: 'beloved_leadership', tip: 'En ledare för alla. Det gör segern ännu större.' },
      { text: 'BJUD IN VALOBSERVATÖRERNA IGEN NÄSTA GÅNG', rel: 14, temp: { ideopower: 8 }, ind: { demo: 0.4 }, tip: 'Ett fritt val är det bästa landet kan visa världen.' },
    ],
  },
  {
    id: 'ex_bast_de_kommer_hem', icon: '\u{1F6EC}', rare: true, cooldown: 1500,
    title: 'DE SOM FLYTTADE KOMMER HEM',
    text: 'I decennier har landets bästa läkare, ingenjörer och forskare flyttat utomlands. Nu har strömmen vänt. Bara i år har sextiotusen av dem flyttat hem, med sina familjer, sina erfarenheter och ofta sina företag. De säger att landet nu är stabilt, tryggt och fullt av möjligheter. Flygplatsen har öppnat en egen hall för dem.',
    when: (c) => c.st.research > 30 && c.st.stability > 35 && c.st.qol > 30 && c.day > 200,
    choices: [
      { text: 'VÄLKOMNA DEM MED SKATTELÄTTNADER', cost: { pp: 15 }, perm: { research: 6, gdp: 4 }, tip: 'Ännu fler packar sina väskor.' },
      { text: 'LÅT DEM STARTA BOLAG UTAN KRÅNGEL', temp: { gdp: 12, income: 8 }, perm: { research: 4 }, tip: 'Gratis. Tusentals nya bolag på ett år.' },
      { text: 'GE DERAS BARN PLATS I DE BÄSTA SKOLORNA', cost: { money: 200 }, temp: { approval: 8, integration: 8 }, perm: { hdi: 4 }, tip: 'Familjerna stannar för gott.' },
      { text: 'BE DEM BERÄTTA VAD LANDET BEHÖVER', cost: { pp: 10 }, perm: { statepower: 4, research: 4 }, temp: { approval: 6 }, tip: 'De har sett hur andra gör. Nu får du deras råd.' },
    ],
  },
  {
    id: 'ex_bast_grannlandet', icon: '\u{1F91D}', rare: true, cooldown: 1500,
    title: '{GRANNE} VILL BLI SOM NI',
    text: 'I {granne} har folket sett på ditt land i flera år: den stabila ekonomin, tryggheten, lugnet. I går röstade deras parlament för att «göra som {rike}» och kopiera dina viktigaste lagar en efter en. Deras regering har bett om att få skicka hundra tjänstemän för att lära sig. Deras folk har börjat bära din flagga.',
    when: (c) => c.st.stability > 45 && c.st.gdp > 30 && c.st.approval > 30 && c.day > 200,
    choices: [
      { text: 'TA EMOT DE HUNDRA TJÄNSTEMÄNNEN', cost: { pp: 10 }, rel: 22, temp: { ideopower: 12 }, tip: 'Hundra nya vänner som kommer att styra ett land.' },
      { text: 'SKICKA EGNA EXPERTER TILL {GRANNE}', cost: { money: 200, pp: 15 }, rel: 26, temp: { ideopower: 16 }, mod: 'beacon_of_liberty', tip: 'Ditt land blir förebilden för hela regionen.' },
      { text: 'FÖRESLÅ ETT FRIHANDELSAVTAL', cost: { pp: 20 }, rel: 18, temp: { income: 10 }, tip: 'Två länder som tänker lika handlar mer med varandra.' },
      { text: 'LÅT DEM HITTA SIN EGEN VÄG', rel: 10, temp: { ideopower: 6 }, tip: 'Gratis. Respekt för deras frihet gör dem ännu mer imponerade.' },
    ],
  },
  {
    id: 'ex_bast_alla_ar_med', icon: '\u{1F30D}', rare: true, cooldown: 1500,
    title: 'ALLA ÄR MED',
    text: 'Den stora integrationsmätningen visar något som ingen trodde var möjligt: nya invånare har nu lika höga löner, lika många jobb och lika stort förtroende för staten som de som bott här i generationer. Skillnaderna mellan stadsdelar har nästan försvunnit. Barnen på skolgården vet inte ens vad ordet utanförskap betyder.',
    when: (c) => c.st.integration > 40 && c.st.unrest < -25 && c.st.approval > 30 && c.day > 200,
    choices: [
      { text: 'FIRA MED EN GEMENSAM FEST I VARJE STAD', cost: { money: 80 }, temp: { approval: 12, integration: 8 }, idn: { pride: 6 }, tip: 'Mat från hundra kök på samma långbord.' },
      { text: 'ÖPPNA FÖR FLER SOM VILL FLYTTA HIT', cost: { pp: 15 }, temp: { gdp: 10, immigration: 10 }, tip: 'Landet har visat att det klarar det. Nu växer det.' },
      { text: 'LÄR UT METODEN TILL ANDRA LÄNDER', rel: 20, temp: { ideopower: 10 }, tip: 'Gratis. Hela världen vill veta hur ni gjorde.' },
      { text: 'GÖR SKOLORNA ÄNNU BÄTTRE PÅ SPRÅK', cost: { money: 250 }, perm: { integration: 6, hdi: 4 }, tip: 'Det som fungerar ska bli ännu bättre.' },
    ],
  },

  // ===================== GENOMBROTTEN: TRYGGHETEN =====================
  {
    id: 'ex_bast_inga_mord', icon: '\u{1F6E1}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'ETT ÅR UTAN ETT ENDA MORD',
    text: 'Polisen har gått igenom statistiken tre gånger: under hela det gångna året har inte ett enda mord begåtts i {rike}. Det har aldrig hänt i ett land av den här storleken. Brottsligheten har sjunkit år efter år, och folk har börjat lämna cykeln olåst igen. Kriminologer från hela världen vill förstå vad som hänt.',
    when: (c) => c.st.safety > 40 && c.crimeRise < 0.85 && c.day > 200,
    choices: [
      { text: 'HEDRA POLISEN OCH SOCIALARBETARNA', cost: { pp: 10 }, temp: { approval: 12, safety: 8 }, ind: { policetrust: 8 }, tip: 'De som gjorde det möjligt står på scenen.' },
      { text: 'FLYTTA PENGAR FRÅN FÄNGELSER TILL SKOLOR', cost: { pp: 20 }, res: { money: 300 }, perm: { hdi: 4 }, temp: { qol: 8 }, tip: 'När brotten minskar kan pengarna göra nytta någon annanstans.' },
      { text: 'LÅT KRIMINOLOGERNA STUDERA LANDET', rel: 14, temp: { ideopower: 8 }, ind: { tourists: 15 }, tip: 'Gratis. Världen lär sig av dig.' },
      { text: 'FORTSÄTT ARBETET SOM OM INGET HÄNT', cost: { money: 200 }, perm: { safety: 8 }, mod: 'civil_peace', tip: 'Ett år är bra. Tio år är målet.' },
    ],
  },
  {
    id: 'ex_bast_sista_gangledaren', icon: '\u{1F3F3}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'DEN SISTA GÄNGLEDAREN GER UPP',
    text: 'I morse gick landets sista kända gängledare in på polisstationen i {stad} och lämnade över sig själv. «Det finns inga kvar att leda», sa han till de väntande journalisterna. De unga som förut värvades har jobb, skola och fritid. Bostadsområdena som var otrygga har lekplatser och kaféer.',
    when: (c) => c.st.safety > 30 && c.crimeRise < 0.8 && c.st.stability > 25 && c.day > 200,
    choices: [
      { text: 'LÅT HONOM BERÄTTA FÖR DE UNGA', cost: { pp: 10 }, temp: { safety: 8, integration: 6 }, ind: { gangs: -15 }, tip: 'Hans historia håller fler borta från gängen än tio poliser.' },
      { text: 'GÖR OMRÅDENA TILL STADENS STOLTHET', cost: { money: 400 }, perm: { qol: 6, safety: 6 }, temp: { approval: 10 }, tip: 'Det som var otryggt blir det mest eftertraktade.' },
      { text: 'LÅT GÄNGLEDAREN FÅ SIN DOM SOM ALLA ANDRA', temp: { safety: 10, approval: 8 }, ind: { feelsafe: 6 }, tip: 'Gratis. Ingen ledare, inga gäng, bara lag och ordning.' },
      { text: 'ANSTÄLL FLER FRITIDSLEDARE ÄN POLISER', cost: { money: 250 }, perm: { safety: 6, welfare: 4 }, ind: { gangs: -10 }, tip: 'Det var det som fungerade. Gör mer av det.' },
    ],
  },
  {
    id: 'ex_bast_tomma_fangelser', icon: '\u{1F5DD}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'FÄNGELSERNA STÅR TOMMA',
    text: 'Domstolarna är snabba, polisen löser nästan varje brott och de som släpps ut kommer sällan tillbaka. Nu står hälften av landets fängelser tomma. Kriminalvården frågar vad den ska göra med byggnaderna. Ett av dem, det gamla fängelset i {stad}, har redan fått ett erbjudande om att bli hotell.',
    when: (c) => c.st.safety > 35 && c.st.justtime < -20 && c.crimeRise < 0.9 && c.day > 200,
    choices: [
      { text: 'GÖR FÄNGELSERNA TILL SKOLOR OCH BOSTÄDER', cost: { money: 300 }, perm: { qol: 6, welfare: 4 }, temp: { approval: 10 }, tip: 'Cellerna blir studentrum. Muren blir en klätterväg.' },
      { text: 'SÄLJ FÄNGELSET I {STAD} SOM HOTELL', res: { money: 400 }, ind: { tourists: 15 }, tip: 'Gratis. Turisterna älskar att sova i en cell, frivilligt.' },
      { text: 'SATSA PENGARNA PÅ ATT HINDRA BROTT', cost: { pp: 15 }, perm: { safety: 8 }, mod: 'civil_peace', tip: 'Det som fungerade ska fortsätta fungera.' },
      { text: 'ERBJUD ANDRA LÄNDER ATT LÄRA AV VÅRDEN', rel: 16, temp: { ideopower: 10 }, ind: { prisonocc: -15 }, tip: 'Kriminalvården blir en förebild för hela världen.' },
    ],
  },
  {
    id: 'ex_bast_olasta_dorrar', icon: '\u{1F6AA}', rare: true, cooldown: 1500,
    title: 'OLÅSTA DÖRRAR',
    text: 'En stor undersökning visar att landets invånare känner sig tryggare än något annat folk på jorden. Nio av tio låser inte ytterdörren när de går och handlar. Barn går själva till skolan, äldre promenerar på kvällarna och plånböcker som tappas lämnas in till polisen med pengarna kvar. Försäkringsbolagen sänker sina priser.',
    when: (c) => c.st.safety > 45 && c.st.unrest < -25 && (c.ind.feelsafe ?? 0) > 80 && c.day > 200,
    choices: [
      { text: 'LÅT VÄRLDEN VETA ATT DET ÄR TRYGGT HÄR', ind: { tourists: 30 }, temp: { income: 8 }, mod: 'best_place_to_live', tip: 'Gratis. Turisterna kommer i rekordantal.' },
      { text: 'GE POLISEN EN ÅRLIG TACKDAG', cost: { pp: 10 }, temp: { approval: 10, safety: 6 }, ind: { policetrust: 8 }, tip: 'Folk bjuder poliserna på fika över hela landet.' },
      { text: 'SÄNK SKATTEN MED DET SOM TRYGGHETEN SPARAR', cost: { pp: 20 }, temp: { approval: 14, qol: 8, income: -4 }, tip: 'Tryggheten blir något alla märker i plånboken.' },
      { text: 'LÄGG PENGARNA PÅ FLER LEKPLATSER', cost: { money: 150 }, temp: { qol: 10, approval: 8 }, ind: { happiness: 0.3 }, tip: 'Barnen som går själva till skolan får något att gå till.' },
    ],
  },
  {
    id: 'ex_bast_polisen', icon: '\u{1F46E}', rare: true, cooldown: 1500,
    title: 'POLISEN FÅR FOLKETS PRIS',
    text: 'För första gången har folket röstat fram polisen som landets mest omtyckta myndighet, före sjukvården och brandkåren. Polisen löser brott, lyssnar på folk och har inte haft ett enda fall av maktmissbruk på flera år. Rekryteringen har aldrig varit lättare: tio sökande på varje plats.',
    when: (c) => c.st.safety > 35 && c.st.approval > 30 && c.st.freedom > 15 && c.day > 200,
    choices: [
      { text: 'ANSTÄLL DE BÄSTA AV ALLA SÖKANDE', cost: { money: 300 }, perm: { safety: 8 }, ind: { clearance: 5 }, tip: 'Tio sökande per plats. Du tar de bästa.' },
      { text: 'LÅT POLISEN UTBILDA ANDRA LÄNDERS POLISER', rel: 16, res: { money: 100 }, temp: { ideopower: 6 }, tip: 'Gratis. Länder från hela världen skickar sina poliser hit.' },
      { text: 'GE POLISEN MER FRIHET ATT ARBETA I OMRÅDENA', cost: { pp: 15 }, temp: { safety: 10, integration: 6 }, tip: 'Närpoliser som alla känner vid namn.' },
      { text: 'DELA UT FOLKETS PRIS PÅ EN STOR GALA', cost: { money: 20 }, temp: { approval: 10 }, ind: { policetrust: 10 }, tip: 'En gala i statens tv. Poliserna rodnar.' },
    ],
  },
  {
    id: 'ex_bast_cyberskolden', icon: '\u{1F4BB}', rare: true, cooldown: 1500,
    title: 'ANGREPPET SOM STUDSADE',
    text: 'I natt försökte en okänd grupp slå ut landets elnät, banker och sjukhus i världens största cyberangrepp. Det studsade. Landets försvar stoppade allt på elva minuter och spårade angriparna. Ingen märkte något, förutom att jourhavande säkerhetschef fick sova en timme mindre. Nu vill hela världen köpa skölden.',
    when: (c) => c.st.research > 35 && c.st.readiness > 25 && c.st.safety > 25 && c.day > 200,
    choices: [
      { text: 'SÄLJ SKÖLDEN TILL ALLIERADE', res: { money: 1000 }, rel: 14, tip: 'Dina vänner blir säkrare. Du blir rikare.' },
      { text: 'HÅLL SKÖLDEN HEMLIG OCH BYGG UT DEN', cost: { rp: 60 }, perm: { readiness: 8, safety: 6 }, tip: 'Ingen vet hur den fungerar. Det är det som gör den bra.' },
      { text: 'PEKA UT ANGRIPARNA INFÖR VÄRLDEN', cost: { pp: 15 }, temp: { ideopower: 12, statepower: 8 }, rel: 8, tip: 'Angriparna får skämmas inför hela världen.' },
      { text: 'GE JOURHAVANDE EN MEDALJ OCH SOVMORGON', temp: { approval: 8, readiness: 4 }, idn: { prestige: 10 }, tip: 'Gratis. Hjälten sov en timme mindre. Nu får hjälten sova ut.' },
    ],
  },

  // ===================== GENOMBROTTEN: GULDÅLDERN, KABINETTET OCH FAMILJEN =====================
  {
    id: 'ex_bast_guldaldern', icon: '\u{1F31F}', rare: true, cooldown: 1500,
    title: 'GULDÅLDERN',
    text: 'Historikerna har bestämt sig: det här är landets guldålder. Ekonomin är stark, folket stöder regeringen, gatorna är trygga och landet har inte varit så stabilt på hundra år. Konstnärer, uppfinnare och idrottare blomstrar. Det finns en känsla i luften av att allt är möjligt, och barnen som växer upp nu kommer att berätta om det för sina barnbarn.',
    when: (c) => c.st.income > 28 && c.st.stability > 28 && c.st.approval > 28 && (c.st.safety > 20 || c.crimeRise < 0.9) && c.day > 200,
    choices: [
      { text: 'NJUT AV GULDÅLDERN', temp: { approval: 16, stability: 12, qol: 12 }, mod: 'golden_generation', tip: 'Gratis. Det här är vad allt arbete var till för.' },
      { text: 'BYGG FÖR ATT GULDÅLDERN SKA VARA', cost: { money: 900, pp: 30 }, perm: { gdp: 8, research: 8, stability: 8 }, tip: 'Det dyraste och klokaste beslutet du kan fatta.' },
      { text: 'DELA GULDÅLDERN MED VÄRLDEN', cost: { money: 400 }, rel: 30, temp: { ideopower: 18 }, mod: 'beacon_of_liberty', tip: 'Ditt land blir en fyr för hela världen.' },
      { text: 'SKRIV LANDETS HISTORIA OM DE HÄR ÅREN', cost: { pp: 10 }, idn: { pride: 10, prestige: 30 }, temp: { approval: 8 }, tip: 'En bok i varje hem, om det folket åstadkommit tillsammans.' },
    ],
  },
  {
    id: 'ex_bast_investeringen', icon: '\u{1F3D7}\u{FE0F}', rare: true, cooldown: 1500,
    title: 'VÄRLDENS STÖRSTA INVESTERING',
    text: 'Världens största teknikbolag har valt {rike} för sitt största projekt någonsin: en fabrik för datorchip som blir den största på jorden. De säger att det beror på den fria ekonomin, de ärliga myndigheterna och den starka statskassan. Bygget skapar fyrtiotusen jobb och kommer att göra landet till navet för världens elektronik.',
    when: (c) => c.st.gdp > 35 && c.st.freedom > 25 && c.st.corruption < -20 && !c.deficit && c.day > 200,
    choices: [
      { text: 'SÄG JA TILL ALLT DE BEHÖVER', temp: { gdp: 14, income: 12 }, mod: 'industrial_boom', tip: 'Gratis. Fabriken växer upp på rekordtid.' },
      { text: 'KRÄV ATT FORSKNINGEN STANNAR I LANDET', cost: { pp: 25 }, perm: { research: 8, factory: 6 }, tip: 'Bolaget går med på det. Landet blir rikt på kunskap, inte bara på jobb.' },
      { text: 'BYGG EN NY STAD RUNT FABRIKEN', cost: { money: 700 }, perm: { qol: 6, gdp: 6 }, temp: { approval: 10 }, tip: 'En hel stad med bostäder, skolor och parker för de fyrtiotusen.' },
      { text: 'LÅT BOLAGET UTBILDA LANDETS UNGA', cost: { pp: 10 }, temp: { income: 8, approval: 8 }, ind: { youthunemp: -5 }, tip: 'Tusentals unga får en utbildning i framtidens yrke.' },
    ],
  },
  {
    id: 'ex_bast_kabinettet', icon: '\u{1F3C6}', rare: true, cooldown: 1500, min: 'high',
    title: 'DET BÄSTA KABINETTET NÅGONSIN',
    text: 'En internationell tidskrift har utsett din regering till världens bästa. Din {post} {minister} pekas ut som den skickligaste, men alla får beröm: ministrarna är erfarna, samarbetar och levererar reform efter reform. Världens ledare ringer för att be om råd, och tre universitet vill ge {fornamn} ett hedersdoktorat.',
    when: (c) => c.min.high >= 4 && c.st.stability > 30 && c.st.approval > 25 && starkt(c) && c.day > 200,
    choices: [
      { text: 'LÅT {FORNAMN} TA EMOT HEDERSDOKTORATEN', minXp: 120, minHumor: 30, temp: { approval: 8 }, idn: { prestige: 15 }, tip: 'Gratis. {fornamn} blir ännu bättre, och ännu gladare.' },
      { text: 'LÅT KABINETTET LEDA EN STOR REFORM IHOP', cost: { pp: 30 }, minXp: 80, perm: { gdp: 6, welfare: 6 }, temp: { polpower: 10 }, tip: 'När de bästa arbetar tillsammans händer det stora saker.' },
      { text: 'GE {FORNAMN} ETT UPPDRAG I HELA VÄRLDEN', cost: { pp: 15 }, rel: 20, minXp: 60, minLojal: 10, temp: { ideopower: 8 }, tip: '{fornamn} reser och sprider ditt lands idéer.' },
      { text: 'TACKA ALLA MINISTRAR MED EN MIDDAG', cost: { money: 10 }, minHumor: 25, minLojal: 15, temp: { stability: 8 }, tip: 'Ett kabinett som känner sig sett stannar ihop.' },
    ],
  },
  {
    id: 'ex_bast_unga_hjaltarna', icon: '\u{1F31F}', rare: true, cooldown: 1500, min: 'ungtrogen',
    title: 'DE UNGA MINISTRARNAS STORA STUND',
    text: 'Din unga och lojala {post} {minister} har gjort något som ingen äldre minister klarat: med en app som {fornamn} själv programmerade har en miljon unga anmält sig till att läxhjälpa, handla åt äldre och städa parker. På en månad har landet fått mer gjort än på tio år. Hela världen pratar om «generationen som bryr sig».',
    when: (c) => c.min.ungtrogen >= 1 && c.min.genz >= 2 && c.st.stability > 30 && c.st.approval > 30 && starkt(c) && c.day > 150,
    choices: [
      { text: 'GÖR APPEN TILL EN DEL AV STATEN', cost: { pp: 20 }, minXp: 100, perm: { welfare: 6, integration: 4 }, temp: { approval: 10 }, tip: 'Appen blir ett nytt sätt att hjälpa varandra.' },
      { text: 'LÅT {FORNAMN} ÅKA PÅ EN VÄRLDSTURNÉ MED APPEN', cost: { money: 30 }, rel: 18, minHumor: 30, temp: { ideopower: 10 }, tip: 'Hundra länder vill ha appen. {fornamn} blir världsberömd.' },
      { text: 'GE ALLA UNGA EN FRI DAG SOM TACK', temp: { approval: 12, qol: 6 }, minLojal: 15, ind: { happiness: 0.3 }, tip: 'Gratis. En dag för de unga, av de unga.' },
      { text: 'FRÅGA {FORNAMN} VAD NÄSTA STEG ÄR', cost: { pp: 10 }, minXp: 60, minLojal: 20, perm: { research: 4 }, tip: '{fornamn} har redan tre idéer. Alla tre är bra.' },
    ],
  },
  {
    id: 'ex_bast_barnet_som_alla_alskar', icon: '\u{1F49B}', rare: true, cooldown: 1500, fam: 'barn',
    title: '{BARN}, LANDETS FAVORIT',
    text: 'Din {barnord} {barn} har gjort något ingen väntat sig av en ledares barn. I stället för fina middagar har {han} tillbringat ett år på landets fattigaste skolor som lärarassistent, utan kameror och utan att säga vem {han} är. En elev skrev om det i ett brev till en tidning. Nu kallar hela landet {barn} för «vår favorit».',
    when: (c) => c.fam.barn >= 1 && c.fam.spoiled < 35 && c.st.approval > 30 && starkt(c) && c.day > 100,
    choices: [
      { text: 'SÄG INGENTING, LÅT {BARN} FORTSÄTTA', temp: { approval: 14, stability: 6 }, famSpoil: -10, tip: 'Gratis. Det fina med det är att det inte handlade om dig.' },
      { text: 'GE SKOLORNA SOM {BARN} ARBETADE PÅ MER PENGAR', cost: { money: 200 }, temp: { approval: 10, hdi: 6 }, famBitter: -10, tip: '{barn} får se skolorna bli bättre. Folk ser att du lyssnar.' },
      { text: 'LÅT {BARN} LEDA EN SATSNING PÅ SKOLAN', cost: { pp: 15 }, famParty: -15, perm: { hdi: 4 }, temp: { approval: 8 }, tip: 'Partiet tycker att det är rätt person för en gång skull.' },
      { text: 'BERÄTTA OM {BARN} I DITT NYÅRSTAL', cost: { pp: 5 }, temp: { approval: 12 }, idn: { pride: 4 }, famSpoil: 5, tip: 'Hela landet blir rörd. {barn} blir lite generad.' },
    ],
  },
  {
    id: 'ex_bast_partnerns_stiftelse', icon: '\u{1F3E5}', rare: true, cooldown: 1500, fam: 'partner',
    title: '{PARTNER}S BARNSJUKHUS',
    text: 'Din {partnerord} {partner} har i tre år, utan att be staten om en enda krona, samlat in pengar till ett nytt barnsjukhus. I dag öppnade det, och det är det modernaste i världen. Alla som gav pengar finns med på en vägg i entrén, och {partner}s namn står inte någonstans. Läkare från hela världen vill jobba där.',
    when: (c) => c.fam.partner >= 1 && c.fam.partnerSpoil < 30 && c.st.approval > 30 && starkt(c) && c.day > 100,
    choices: [
      { text: 'STÅ BREDVID {PARTNER} VID INVIGNINGEN', temp: { approval: 14, welfare: 6 }, famParty: -10, tip: 'Gratis. Bilden på er två blir årets mest delade.' },
      { text: 'BYGG LIKADANA SJUKHUS I HELA LANDET', cost: { money: 700 }, perm: { welfare: 8, hdi: 4 }, ind: { life: 0.4 }, tip: 'Det {partner} började blir något för alla barn i landet.' },
      { text: 'BE {PARTNER} LEDA VÅRDENS STORA REFORM', cost: { pp: 20 }, famIn: 'partner', famParty: -5, temp: { welfare: 10, approval: 6 }, tip: '{partner} säger ja, men bara om ingen kallar det en ära.' },
      { text: 'GE SJUKHUSET EN EGEN FORSKNINGSAVDELNING', cost: { rp: 50 }, perm: { research: 4, welfare: 4 }, temp: { approval: 6 }, tip: 'Barnsjukhuset blir också en plats där nya botemedel föds.' },
    ],
  },
];
