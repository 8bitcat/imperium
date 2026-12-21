// IMPERIUM 5.35 — FAMILJEN I REGERINGEN (prefix fam_).
// Carl 12-12: «lite mer av en personkult-grej. Du ska nu även kunna ta in din familj i regeringen, din fru kan få vara
// med på möten och din dotter eller son kanske får läsa vissa filer. Om du väljer att göra det ökar korruptionen
// enormt, och om du tar in dina barn kan de be om saker, eller kräva att få vara med, helt enkelt de kan bli otroligt
// bortskämda. Men vad väljer du, din familj eller ditt parti?»
//
// Fältet fam (family.js FAM_FILTERS) väljer familjemedlemmen: barn (ett barn i regeringen), bortskamd (ett barn med
// bortskämdhet 70+), hemma (ett barn som INTE är med), partner (din fru eller man i regeringen), any (någon i familjen
// är med — händelserna om partiet, personkulten, korruptionen och pressen). when måste fråga c.fam: barn → c.fam.barn,
// bortskamd → c.fam.bortskamd, hemma → c.fam.hemma (och c.fam.any, för barnet hemma vill vara med när någon annan
// redan är det), partner → c.fam.partner, any → c.fam.any. main.js tickFamily lottar också fram dem när ett barn kräver.
// Platshållare: {partner} (förnamn), {partnerord} (fru/man), {barn} (förnamn), {barnord} (dotter/son) och
// {han} {hans} {honom} = den händelsen handlar om (barnet, eller partnern för fam: 'partner').
// Valen: famSpoil ±N (barnet mer/mindre bortskämt), famIn / famUt ('partner' | 'dotter' | 'son' | 'barnet' | 'barnen' |
// 'alla' | 'vem'), famParty ±N (partiets ilska). Korruptionen går genom temp/perm corruption.
// demo: [lo, hi] och ideo: [...] styr vilka val som syns; varje händelse har minst två val utan dem, varav ett gratis.
// Avsnitten:
//   barnen (barn, bortskamd)   ponnyn, privatjetet, departementet, konserten, staden, tv-programmet, ministerposten …
//   barnet hemma (hemma)       vill också vara med, gruppchatten, middagen
//   partnern (partner)         på mötena, galan, shoppingen, ministern, vänskapen, stiftelsen
//   familjen eller partiet     partisekreteraren, ultimatumet, statyerna, porträtten, pressen, gåvorna, släkten
// Familjespel: bortskämt, pinsamt och politiskt, aldrig elakt.
export const EVENTS = [

  // ===== BARNEN I REGERINGEN =====
  {
    id: 'fam_ponny', icon: '\u{1F434}', weight: 2, cooldown: 1000, fam: 'barn',
    title: 'EN PONNY TILL {BARN}',
    text: 'Din {barnord} {barn} har läst regeringens filer om jordbruksstödet och kommit fram till en sak: staten borde ha en egen ponny. Den ska bo i trädgården vid residenset, heta Statsponnyn och ha en egen livvakt. {Han} har redan ritat stallet och skickat ritningen till byggnadsverket.',
    when: (c) => c.fam.barn >= 1 && c.fam.spoiled < 85 && c.day > 20,
    choices: [
      { text: 'KÖP PONNYN', cost: { money: 8 }, famSpoil: 10, perm: { corruption: 1 }, temp: { approval: -1 }, next: ['fam_ponny_foljd', null], tip: 'Statsponnyn flyttar in. Livvakten är inte glad över sitt nya uppdrag.' },
      { text: 'SÄG NEJ TILL PONNYN', famSpoil: -5, tip: '{barn} surar i tre dagar och ritar ett stall med galler på.' },
      { text: 'EN PONNYRIDNING PÅ LÖRDAG FÅR RÄCKA', cost: { money: 1 }, famSpoil: 3, tip: 'Ponnyn heter Kalle och biter. {barn} är nöjd ändå.' },
      { text: 'GÖR STATSPONNYN TILL NATIONALSYMBOL', demo: [0, 4], cost: { money: 8 }, famSpoil: 15, temp: { ideopower: 2 }, tip: 'Ponnyn hamnar på frimärken. {barn} hamnar bredvid.' },
    ],
  },
  {
    id: 'fam_privatjet', icon: '\u{1F6E9}\u{FE0F}', weight: 2, cooldown: 1000, fam: 'bortskamd',
    title: '{BARN} VILL HA ETT PRIVATJET',
    text: 'Din {barnord} {barn} ska på konsert i en annan världsdel med sina kompisar och tänker inte flyga «som vanligt folk». {Han} har bett försvarsmakten om ett av statens plan, gett piloten en lista med snacks och lagt ut en bild från trappan innan någon sagt ja. Bilden heter «perks of being me».',
    when: (c) => c.fam.bortskamd >= 1 && c.day > 30,
    choices: [
      { text: 'LÅNA UT PLANET', cost: { money: 12 }, famSpoil: 10, perm: { corruption: 1 }, temp: { approval: -2 }, tip: 'Planet lyfter med sex tonåringar och en livvakt som inte sover på hela resan.' },
      { text: 'NEJ. TÅG ELLER INGENTING', famSpoil: -10, temp: { approval: 1 }, tip: '{barn} åker inte. Bilden från trappan ligger kvar på nätet.' },
      { text: 'BETALA EN VANLIG BILJETT, MEN BARA EN', cost: { money: 1 }, famSpoil: 3, tip: '{Han} sitter i mittensätet. Det blir en nyttig resa.' },
      { text: 'STOPPA PLANET OCH SKICKA HEM {HONOM} FRÅN REGERINGEN', famUt: 'barnet', famSpoil: -10, temp: { approval: 1 }, tip: 'Inga fler filer, inga fler plan. {barn} smäller i dörren.' },
      { text: 'STATSMEDIERNA: «{BARN} PÅ UPPDRAG FÖR LANDET»', demo: [0, 4], cost: { money: 12 }, famSpoil: 15, temp: { ideopower: 2 }, tip: 'Konserten kallas ett kulturutbyte. Snacksen kallas proviant.' },
    ],
  },
  {
    id: 'fam_departement', icon: '\u{1F3DB}\u{FE0F}', weight: 2, cooldown: 1000, fam: 'bortskamd',
    title: 'DEPARTEMENTET FÖR COOLA SAKER',
    text: 'Din {barnord} {barn} har lämnat ett krav på ditt skrivbord, skrivet med glitterpenna: {han} vill ha ett eget departement. Det ska heta Departementet för coola saker och sköta skollunchen, sommarlovet och musiken i affärerna. {Han} har redan valt sin pressekreterare: {hans} bästa kompis.',
    when: (c) => c.fam.bortskamd >= 1 && c.st.polpower > -40 && c.day > 40,
    choices: [
      { text: 'GE {HONOM} DEPARTEMENTET', cost: { pp: 8 }, famSpoil: 15, perm: { corruption: 2 }, temp: { approval: -2, polpower: -1 }, tip: 'Skollunchen blir pizza varje dag. Föräldrarna i landet är rasande.' },
      { text: 'SÄG NEJ, DET FINNS GRÄNSER', famSpoil: -8, temp: { stability: -1 }, tip: '{barn} surar och berättar för alla kompisar vad du sa om finansministern.' },
      { text: 'GE {HONOM} ETT RÅDGIVANDE UNGDOMSRÅD', cost: { pp: 2 }, famSpoil: 3, ind: { turnout: 1 }, tip: 'Rådet får tio ledamöter. {barn} är ordförande, förstås.' },
      { text: 'RIV GLITTERKRAVET OCH SKICKA HEM {HONOM}', famUt: 'barnet', famSpoil: -10, famParty: -5, tip: 'Partiet andas ut. Glitterpennan hamnar i papperskorgen.' },
      { text: 'INRÄTTA DET MED ETT DEKRET', demo: [0, 4], cost: { pp: 4 }, famSpoil: 20, perm: { corruption: 3 }, temp: { ideopower: 2 }, tip: 'Landets yngsta departement har en egen flagga. Den glittrar.' },
    ],
  },
  {
    id: 'fam_konserten', icon: '\u{1F3A4}', weight: 2, cooldown: 1000, fam: 'barn',
    title: 'VÄRLDSSTJÄRNAN PÅ NATIONALDAGEN',
    text: 'Din {barnord} {barn} har en idé till nationaldagen: en konsert med världens största popstjärna mitt på torget i {huvudstad}, med {barn} på scenen i ett nummer. {Han} har redan mejlat stjärnans agent från regeringens adress. Agenten har svarat. Priset har sex nollor.',
    when: (c) => c.fam.barn >= 1 && c.st.approval < 40 && c.day > 40,
    choices: [
      { text: 'BOKA STJÄRNAN', cost: { money: 60 }, famSpoil: 10, temp: { approval: 3 }, perm: { corruption: 1 }, idn: { pride: 2 }, tip: 'Hundratusen på torget. {barn} sjunger falskt men ingen bryr sig.' },
      { text: 'BOKA ETT LOKALT BAND I STÄLLET', cost: { money: 5 }, famSpoil: -3, temp: { approval: 1 }, tip: 'Bandet är bra. {barn} står längst bak och låtsas att {han} inte bryr sig.' },
      { text: 'NEJ, NATIONALDAGEN ÄR INTE DIN FEST', famSpoil: -8, tip: '{barn} firar nationaldagen på sitt rum med dörren stängd.' },
      { text: 'LÅT FOLKET RÖSTA OM ARTISTEN', demo: [6, 10], cost: { pp: 2 }, famSpoil: -5, temp: { approval: 1 }, ind: { turnout: 1 }, tip: 'Folket väljer en gammal dansbandsartist. {barn} är förkrossad.' },
    ],
  },
  {
    id: 'fam_stad_namn', icon: '\u{1F3D9}\u{FE0F}', weight: 2, cooldown: 1100, fam: 'bortskamd',
    title: '{STAD} SKA HETA {BARN}STAD',
    text: 'Din {barnord} {barn} vill att {stad} döps om efter {honom}. «Det är ändå där jag hade min bästa sommar», säger {barn}, som har tagit fram en ny skylt, en ny flagga och en stadssång. Borgmästaren har inte sagt något ännu. Invånarna har sagt en hel del.',
    when: (c) => c.fam.bortskamd >= 1 && c.day > 50,
    choices: [
      { text: 'DÖP OM STADEN', cost: { pp: 6 }, famSpoil: 15, perm: { corruption: 1 }, temp: { approval: -3, ideopower: 2 }, tip: 'Skyltarna byts över en natt. Brevbärarna hittar ingenting.' },
      { text: 'DÖP EN PARKBÄNK EFTER {HONOM}', cost: { money: 1 }, famSpoil: 3, tip: 'Bänken får en mässingsskylt. {barn} sitter på den varje sommar.' },
      { text: 'NEJ, {STAD} BEHÅLLER SITT NAMN', famSpoil: -10, temp: { approval: 1 }, tip: 'Invånarna i {stad} skickar en tackkort. {barn} skickar ingenting.' },
      { text: 'LÅT INVÅNARNA RÖSTA', demo: [6, 10], risk: { chance: 0.15,
        win: { text: 'Det blir ja med en enda röst. {barn} tror att det var {hans} egen.', famSpoil: 15, temp: { ideopower: 1 } },
        lose: { text: 'Nej med 94 procent. {barn} har låst in sig på sitt rum.', famSpoil: -10, temp: { approval: 1 } } }, tip: 'Ett chansval. Invånarna gillar sitt gamla namn.' },
      { text: 'DÖP OM STADEN GENOM ETT DEKRET', demo: [0, 4], famSpoil: 20, perm: { corruption: 2 }, temp: { ideopower: 3, freedom: -1, approval: -2 }, tip: 'Staden har ett nytt namn. Invånarna använder det gamla, tyst.' },
    ],
  },
  {
    id: 'fam_tvprogram', icon: '\u{1F4FA}', weight: 2, cooldown: 1000, fam: 'barn',
    title: '{BARN} VILL HA ETT TV-PROGRAM',
    text: 'Din {barnord} {barn} vill ha ett eget program på {ps}, på bästa sändningstid varje fredag. Det ska heta «Inne i makten» och visa hur det är att vara med i regeringen, med intervjuer med ministrarna och en hemlig fil som läses upp varje vecka. {Han} har redan filmat ett provavsnitt i ditt arbetsrum.',
    when: (c) => c.fam.barn >= 1 && c.media.ps.budget >= 1 && c.day > 30,
    choices: [
      { text: 'GE {HONOM} PROGRAMMET', cost: { pp: 4 }, famSpoil: 10, temp: { approval: 1, ideopower: 1 }, perm: { corruption: 1 }, fortroende: -3, tip: 'Tittarsiffrorna är höga. Förtroendet för {ps} är det inte.' },
      { text: 'NEJ, OCH INGA HEMLIGA FILER I TV', famSpoil: -8, tip: 'Provavsnittet raderas. {barn} har en kopia, säger {han}.' },
      { text: 'EN PODD I STÄLLET, UTAN FILER', cost: { money: 2 }, famSpoil: 3, temp: { approval: 1 }, tip: 'Podden handlar om mat och skolan. Den är faktiskt rätt rolig.' },
      { text: 'GÖR PROGRAMMET OBLIGATORISKT PÅ FREDAGAR', demo: [0, 4], cost: { pp: 3 }, famSpoil: 15, temp: { ideopower: 3, freedom: -1 }, tip: 'Hela landet tittar varje fredag. Det finns inget annat på.' },
    ],
  },
  {
    id: 'fam_toppmotet', icon: '\u{1F36C}', weight: 2, cooldown: 1000, fam: 'barn',
    title: '{BARN} PÅ TOPPMÖTET',
    text: 'Din {barnord} {barn} vägrade stanna hemma när du åkte till toppmötet. Nu sitter {han} vid förhandlingsbordet mellan dig och presidenten från {land}, äter godis ur en påse och har just frågat högt varför alla pratar så långsamt. Presidenten log. Hans utrikesminister log inte.',
    when: (c) => c.fam.barn >= 1 && c.allies + c.claims >= 3 && c.st.stability < 50 && c.day > 40,
    choices: [
      { text: 'LÅT {HONOM} SITTA KVAR MED GODISPÅSEN', rel: -1, famSpoil: 8, tip: '{barn} sitter kvar i sju timmar och delar med sig av godiset till slut.' },
      { text: 'SKICKA UT {HONOM} PÅ EN STADSPROMENAD', rel: 1, famSpoil: -5, tip: '{Han} går med en livvakt och lägger ut bilder från varenda glassbar.' },
      { text: 'LÅT {HONOM} FRÅGA VARFÖR DET GÅR SÅ LÅNGSAMT', risk: { chance: 0.5,
        win: { text: 'Ledarna skrattar och skyndar på. Avtalet blir klart före lunch.', rel: 3, famSpoil: 5 },
        lose: { text: 'Presidenten från {land} tar illa upp och lämnar bordet.', rel: -4, famSpoil: 10 } }, tip: 'Ett chansval. Barn säger ibland det alla tänker.' },
      { text: 'SKICKA HEM {HONOM} FRÅN TOPPMÖTET OCH REGERINGEN', famUt: 'barnet', rel: 1, famParty: -5, tip: '{Han} flyger hem samma kväll. Godispåsen blir kvar på bordet.' },
    ],
  },
  {
    id: 'fam_ministerposten', icon: '\u{1F4BC}', weight: 2, cooldown: 1100, fam: 'bortskamd',
    title: '{BARN} KRÄVER EN MINISTERPOST',
    text: 'Din {barnord} {barn} har slutat nöja sig med att läsa filerna. Vid middagen i går slog {han} handen i bordet: «Jag vill bli minister. Riktig minister, med bil och allt. Annars berättar jag för alla vad som står i den gröna mappen.» {partner} tappade gaffeln.',
    when: (c) => c.fam.bortskamd >= 1 && c.min.count >= 1 && c.day > 60,
    choices: [
      { text: 'GE {HONOM} EN MINISTERTITEL UTAN MAKT', cost: { pp: 5 }, famSpoil: 10, perm: { corruption: 2 }, temp: { approval: -2 }, tip: '{Han} får bilen och titeln. Ministrarna får en ny kollega som aldrig kommer i tid.' },
      { text: 'NEJ, OCH DEN GRÖNA MAPPEN ÄR LÅST', famSpoil: -10, temp: { stability: -1 }, tip: '{barn} berättar ändå, för tre kompisar. Det sprids inte längre. Än.' },
      { text: 'SÄG NEJ TILL POSTEN OCH SKICKA HEM {HONOM}', famUt: 'barnet', famSpoil: -5, famParty: -8, tip: 'Partiet är lättat. {barn} har bytt lösenord på familjens wifi.' },
      { text: 'GÖR {HONOM} TILL DIN EFTERTRÄDARE', demo: [0, 4], cost: { pp: 6 }, famSpoil: 20, perm: { corruption: 2 }, temp: { ideopower: 3, stability: 1 }, famParty: 15, tip: 'Landet har en kronprins eller kronprinsessa nu. Partiet är tyst, men inte nöjt.' },
    ],
  },
  {
    id: 'fam_skryter', icon: '\u{1F954}', weight: 2, cooldown: 1000, fam: 'barn',
    title: '{BARN} SKRYTER FÖR KOMPISARNA',
    text: 'Din {barnord} {barn} har läst de hemliga filerna och kunde inte hålla tyst. I matsalen berättade {han} för alla vad ni egentligen tycker om {land}: «Hemma säger de att deras ledare ser ut som en arg potatis.» En kompis filmade. Klippet har nu nått {land}.',
    when: (c) => c.fam.barn >= 1 && c.claims >= 3 && c.st.approval < 50 && c.day > 30,
    choices: [
      { text: 'TA IFRÅN {HONOM} FILERNA', rel: -2, famSpoil: -8, tip: 'Filerna låses in. {barn} får läsa serietidningar i stället.' },
      { text: 'SKRATTA BORT DET: «BARN SÄGER SÅ MYCKET»', rel: -3, temp: { approval: 1 }, famSpoil: 5, tip: 'Folket hemma skrattar. Potatisen i {land} skrattar inte.' },
      { text: 'RING {LAND} OCH BE OM URSÄKT FÖR POTATISEN', cost: { pp: 3 }, rel: 2, famSpoil: -3, tip: 'Ledaren i {land} har humor, visar det sig. Lite grann.' },
      { text: 'SKICKA HEM {HONOM} OCH LÅS IN DE HEMLIGA FILERNA', famUt: 'barnet', rel: -1, famParty: -5, tip: 'Inga fler filer. {barn} är fortfarande populär i matsalen.' },
      { text: 'STATENS TV: KLIPPET ÄR FALSKT', demo: [0, 4], rel: -2, ind: { pressfree: -1 }, famSpoil: 5, tip: 'Hemma tror de flesta på det. I {land} tror ingen på det.' },
    ],
  },
  {
    id: 'fam_selfien', icon: '\u{1F933}', weight: 2, cooldown: 1000, fam: 'barn',
    title: 'SELFIEN MED DEN HEMLIGA MAPPEN',
    text: 'Din {barnord} {barn} lade ut en selfie i kväll med texten «jobbar sent 💅». I bakgrunden, fullt läsbar, ligger försvarets hemliga plan för de kommande fem åren. Bilden låg ute i fyrtio minuter. Den har sparats av ungefär alla, inklusive {land}s ambassad.',
    when: (c) => c.fam.barn >= 1 && c.st.readiness < 40 && c.day > 30,
    choices: [
      { text: 'TA IFRÅN {HONOM} TELEFONEN I EN MÅNAD', famSpoil: -10, temp: { readiness: -2 }, tip: '{barn} låter som om världen gått under. Planen är fortfarande ute.' },
      { text: 'TA IFRÅN {HONOM} MAPPARNA OCH PLATSEN I REGERINGEN', famUt: 'barnet', temp: { readiness: -1 }, famParty: -8, tip: 'Försvarsministern skickar ett tackbrev. Till dig, inte till {barn}.' },
      { text: 'GÖR OM HELA PLANEN', cost: { money: 30 }, temp: { readiness: 1 }, famSpoil: -3, tip: 'Generalerna jobbar i två månader. {barn} får inte se den nya.' },
      { text: 'SÄG ATT PLANEN VAR EN FÄLLA FÖR SPIONER', demo: [0, 4], rel: -2, temp: { ideopower: 1, readiness: -1 }, famSpoil: 5, tip: 'Statens tv kallar {barn} en mästerspion. {Han} tror på det själv.' },
    ],
  },
  {
    id: 'fam_fodelsedagen', icon: '\u{1F382}', weight: 2, cooldown: 1100, fam: 'bortskamd',
    title: '{BARN}S FÖDELSEDAG SOM HELGDAG',
    text: 'Din {barnord} {barn} fyller år snart och har bestämt sig: dagen ska bli nationell helgdag, med ledigt för alla, flaggning och fyrverkeri. «Folket kommer att älska mig», säger {han}. {Han} har redan beställt tårtan till torget i {huvudstad}. Den är fem meter hög.',
    when: (c) => c.fam.bortskamd >= 1 && c.idn.holidays < 18 && c.day > 30,
    choices: [
      { text: 'GÖR DET TILL HELGDAG', cost: { pp: 4 }, famSpoil: 15, temp: { approval: 1, income: -1 }, perm: { corruption: 1 }, tip: 'Folket gillar ledigheten. De vet inte riktigt vem de firar.' },
      { text: 'EN FEST I TRÄDGÅRDEN FÅR RÄCKA', cost: { money: 3 }, famSpoil: 3, tip: 'Tårtan blir mindre, festen blir bra. {barn} blåser ut ljusen med en livvakt.' },
      { text: 'AVBESTÄLL TÅRTAN', famSpoil: -10, tip: 'Konditorn i {huvudstad} har redan bakat halva. Den skänks till ett äldreboende.' },
      { text: 'HELA FAMILJENS FÖDELSEDAGAR SOM HELGDAGAR', demo: [0, 4], cost: { pp: 6 }, famSpoil: 20, temp: { ideopower: 3, income: -2 }, perm: { corruption: 1 }, tip: 'Fyra nya helgdagar. Kalendertryckerierna jobbar övertid.' },
    ],
  },
  {
    id: 'fam_livvakterna', icon: '\u{1F576}\u{FE0F}', weight: 2, cooldown: 1000, fam: 'barn',
    title: 'LIVVAKTERNA BÄR VÄSKAN',
    text: 'Din {barnord} {barn} har fått livvakter, som alla i regeringen. Nu bär de {hans} väska, köar åt {honom} i kafeterian och väntar utanför när {han} går på bio. En av livvakterna har frågat om han kan få byta tjänst. «De är ju anställda för att hjälpa mig», säger {barn}.',
    when: (c) => c.fam.barn >= 1 && c.st.safety < 45 && c.day > 30,
    choices: [
      { text: 'LÅT LIVVAKTERNA BÄRA VÄSKAN', famSpoil: 8, temp: { approval: -1 }, tip: 'Livvakterna lär sig {barn}s kafferecept utantill.' },
      { text: 'LIVVAKTERNA SKA BARA VAKTA, INGET ANNAT', famSpoil: -8, tip: '{barn} bär sin egen väska och klagar på att den är tung.' },
      { text: 'GE {HONOM} EN EGEN ASSISTENT', cost: { money: 5 }, famSpoil: 10, perm: { corruption: 1 }, tip: 'Assistenten är 23 år och har en ekonomiexamen. Hon bär väskan nu.' },
      { text: 'TA BORT LIVVAKTERNA HELT', demo: [6, 10], famSpoil: -10, temp: { approval: 1, safety: -1 }, tip: '{barn} åker buss som alla andra. Folk hälsar på {honom}.' },
    ],
  },
  {
    id: 'fam_betyget', icon: '\u{1F4DD}', weight: 2, cooldown: 1000, fam: 'barn',
    title: 'LÄRAREN SOM GAV ETT DÅLIGT BETYG',
    text: 'Din {barnord} {barn} fick ett dåligt betyg på ett prov i historia. Nu kräver {han} att läraren flyttas och att skolinspektionen granskar hela skolan. «Jag vet vem jag är», säger {barn}. Läraren har inte sagt något, men lärarfacket har börjat bära samma tröja som hon.',
    when: (c) => c.fam.barn >= 1 && c.st.welfare < 45 && c.day > 20,
    choices: [
      { text: 'STÖTTA LÄRAREN', famSpoil: -10, temp: { approval: 1 }, tip: 'Läraren får blommor från hela landet. {barn} pluggar historia på kvällarna.' },
      { text: 'ANLITA EN PRIVATLÄRARE ÅT {BARN}', cost: { money: 2 }, famSpoil: 3, tip: 'Nästa prov går bättre. Läraren rättar det med ett leende.' },
      { text: 'LÅT SKOLINSPEKTIONEN GRANSKA', cost: { pp: 2 }, famSpoil: 8, perm: { corruption: 1 }, temp: { approval: -2 }, tip: 'Granskningen hittar ingenting. Alla vet varför den gjordes.' },
      { text: 'FLYTTA LÄRAREN TILL EN SKOLA PÅ LANDET', demo: [0, 4], famSpoil: 15, perm: { corruption: 1 }, temp: { statepower: 1, approval: -2 }, tip: 'Läraren flyttar. Eleverna på landet får den bästa historieläraren de haft.' },
    ],
  },
  {
    id: 'fam_egen_o', icon: '\u{1F3DD}\u{FE0F}', weight: 2, cooldown: 1100, fam: 'bortskamd',
    title: 'EN EGEN Ö',
    text: 'Din {barnord} {barn} har hittat en liten ö utanför kusten på kartan i försvarets filer. {Han} vill ha den. Hela ön, med fyren, för sig själv och sina vänner. {Han} har redan döpt den, ritat en flagga och skrivit en konstitution på en sida där punkt ett lyder: «Inga läxor».',
    when: (c) => c.fam.bortskamd >= 1 && c.st.statepower > -40 && c.day > 50,
    choices: [
      { text: 'GE {HONOM} ÖN', cost: { pp: 4 }, famSpoil: 15, perm: { corruption: 2 }, temp: { approval: -2 }, tip: 'Ön har nu en egen flagga och fyrtio invånare, alla under 20.' },
      { text: 'LÅNA UT FYREN EN SOMMARVECKA', cost: { money: 2 }, famSpoil: 5, tip: 'En vecka med kompisarna i fyren. {barn} kommer hem brun och nöjd.' },
      { text: 'NEJ, ÖN TILLHÖR FOLKET', famSpoil: -10, temp: { approval: 1 }, tip: 'Konstitutionen hamnar på kylskåpet. Punkt ett står kvar.' },
      { text: 'SÄG NEJ TILL ÖN OCH TA {HONOM} UR REGERINGEN', famUt: 'barnet', famSpoil: -5, famParty: -5, tip: 'Inga fler kartor. {barn} börjar planera nästa ö på egen hand.' },
    ],
  },
  {
    id: 'fam_bra_ide', icon: '\u{1F4A1}', weight: 2, cooldown: 1000, fam: 'barn',
    title: '{BARN}S IDÉ VAR FAKTISKT BRA',
    text: 'Din {barnord} {barn} har läst filerna om myndigheternas blanketter i en vecka. I går kväll lade {han} fram ett förslag vid middagen: hälften av alla blanketter kan bli en enda, i en app. {partner} skrattade först. Sedan läste ni förslaget. Det är bättre än det utredarna kostat i tre år.',
    when: (c) => c.fam.barn >= 1 && c.fam.spoiled < 70 && c.st.statepower < 40 && c.day > 30,
    choices: [
      { text: 'BERÖM {HONOM} MEN LÅT DET STANNA VID MIDDAGEN', famSpoil: 3, tip: '{barn} blir stolt. Förslaget hamnar i en låda.' },
      { text: 'GENOMFÖR DET UTAN ATT NÄMNA {HONOM}', cost: { pp: 3 }, famSpoil: -5, temp: { income: 1 }, tip: 'Blanketterna blir färre. {barn} vet och ler i smyg.' },
      { text: 'GENOMFÖR FÖRSLAGET I {BARN}S NAMN', cost: { pp: 3 }, famSpoil: 8, temp: { approval: 2, income: 1 }, ind: { trustgov: 1 }, tip: 'Folket tycker att {barn} är smart. {barn} tycker samma sak.' },
      { text: 'GÖR {BARN} TILL RIKETS UNDERBARN I STATENS TV', demo: [0, 4], famSpoil: 15, temp: { ideopower: 2 }, tip: '{barn} är på varje löpsedel. Det är inte bra för någon tonåring.' },
    ],
  },

  // ===== BARNET SOM ÄR HEMMA =====
  {
    id: 'fam_hemma_vill_med', icon: '\u{1F620}', weight: 2, cooldown: 900, fam: 'hemma',
    title: '{BARN} VILL OCKSÅ VARA MED',
    text: 'Din {barnord} {barn} har märkt att andra i familjen sitter med i regeringen, men inte {han}. I kväll satt {han} vid köksbordet med armarna i kors: «Varför får de men inte jag? Jag är lika smart. Smartare.» {Han} har skrivit en lista med tolv skäl. Skäl nummer sju är «jag är din favorit».',
    when: (c) => c.fam.hemma >= 1 && c.fam.any >= 1 && c.day > 20,
    choices: [
      { text: 'TA IN {HONOM} SOM DE ANDRA I FAMILJEN', cost: { pp: 3 }, famIn: 'barnet', famSpoil: 5, famParty: 8, perm: { corruption: 1 }, tip: '{barn} får läsa filerna. Partiet suckar igen.' },
      { text: 'NEJ, NÅGON I FAMILJEN MÅSTE VARA NORMAL', famSpoil: -5, tip: '{barn} surar i en vecka. Sedan går {han} och spelar fotboll.' },
      { text: 'LÅT {HONOM} FÖLJA MED EN DAG', famSpoil: 5, temp: { approval: -1 }, tip: 'En dag på jobbet med dig. {barn} somnar på budgetmötet.' },
      { text: 'SKICKA HEM ALLA, DÅ BLIR DET RÄTTVIST', famUt: 'alla', famParty: -15, famSpoil: -5, tip: 'Familjen äter middag ihop igen. Partiet skickar blommor.' },
    ],
  },
  {
    id: 'fam_gruppchatten', icon: '\u{1F4F1}', weight: 2, cooldown: 1000, fam: 'hemma',
    title: 'GRUPPCHATTEN SOM LÄCKTE',
    text: 'Din {barnord} {barn}, som inte får vara med i regeringen, är sur. I går kväll skickade {han} skärmdumpar från familjens gruppchatt till alla kompisar: där {partner} kallar finansministern «sömnpiller» och där du skickat fyrtio emojis om toppmötet. Nu ligger de på nätet.',
    when: (c) => c.fam.hemma >= 1 && c.fam.any >= 1 && c.st.approval < 45 && c.day > 30,
    choices: [
      { text: 'PRATA MED {HONOM} OM FAMILJENS REGLER', famSpoil: -5, temp: { approval: -1 }, tip: '{barn} lovar att aldrig göra om det. Finansministern har redan sett allt.' },
      { text: 'SKRATTA ÅT EMOJIS OFFENTLIGT', famSpoil: 5, temp: { approval: 1 }, tip: 'Du lägger ut emojin för «skäms». Folket tycker att du verkar vanlig.' },
      { text: 'TA IN {HONOM} SÅ ATT {HAN} SLUTAR', cost: { pp: 3 }, famIn: 'barnet', famSpoil: 10, temp: { approval: -1 }, tip: '{barn} slutar läcka. Nu läser {han} de hemliga filerna i stället.' },
      { text: 'STATENS TV: SKÄRMDUMPARNA ÄR FALSKA', demo: [0, 4], ind: { pressfree: -1 }, temp: { ideopower: 1 }, famSpoil: 5, tip: 'Statens tv visar en expert som skakar på huvudet. Folket skrattar ändå.' },
    ],
  },
  {
    id: 'fam_middagen', icon: '\u{1F32E}', weight: 2, cooldown: 1000, fam: 'hemma',
    title: '{BARN} VILL ÄTA MIDDAG MED DIG',
    text: 'Din {barnord} {barn} vill inte alls sitta i regeringen. {Han} vill bara att du kommer hem till middag, en gång, utan telefonen och utan att någon pratar om budgeten. «Förut åt vi tacos varje fredag», skriver {han} i ett sms. Klockan är halv sju. Regeringen sitter i möte.',
    when: (c) => c.fam.hemma >= 1 && c.fam.any >= 1 && c.fam.spoiled < 80 && c.day > 30,
    choices: [
      { text: 'GÅ HEM TILL MIDDAGEN', famSpoil: -5, temp: { polpower: -1 }, tip: 'Ni äter tacos. Mötet fortsatte utan dig. Ingenting gick sönder.' },
      { text: 'SVARA ATT DU KOMMER NÄSTA FREDAG', famSpoil: 5, tip: '{barn} skickar en tumme upp. Det är inte en glad tumme.' },
      { text: 'SKICKA HEM ALLA FRÅN REGERINGEN, ÄT IHOP', famUt: 'alla', famParty: -20, temp: { approval: 1 }, tip: 'Fredagstacos är tillbaka. Partiet firar också, på sitt håll.' },
      { text: 'TA IN {HONOM} SÅ NI SES PÅ JOBBET', cost: { pp: 3 }, famIn: 'barnet', famParty: 8, tip: 'Ni ses varje dag nu. Ni pratar bara om budgeten.' },
    ],
  },

  // ===== PARTNERN PÅ MÖTENA =====
  {
    id: 'fam_partner_motet', icon: '\u{1F48D}', weight: 2, cooldown: 1000, fam: 'partner',
    title: 'DIN {PARTNERORD} PÅ MÖTET',
    text: 'Din {partnerord} {partner} har suttit med på regeringens möten i några veckor. I dag avbröt {han} försvarsministern mitt i en mening: «Nej, det där är fel, det har jag läst.» Sedan delade {han} ut egna förslag i plastfickor. Ministrarna tittar på dig. Några av förslagen är bättre än deras.',
    when: (c) => c.fam.partner >= 1 && c.st.polpower < 45 && c.day > 30,
    choices: [
      { text: 'LÅT {PARTNER} FORTSÄTTA DELA UT FÖRSLAG', famParty: 8, temp: { polpower: 1 }, perm: { corruption: 1 }, tip: 'Plastfickorna blir fler. Ministrarna börjar läsa dem före mötet.' },
      { text: 'BE {HONOM} BARA LYSSNA PÅ MÖTENA', famParty: -3, temp: { stability: 1 }, tip: '{partner} lyssnar. Med en mycket tydlig min.' },
      { text: 'ANTA ETT AV FÖRSLAGEN', cost: { pp: 2 }, famParty: 5, temp: { approval: 1, income: 1 }, tip: 'Förslaget fungerar. Försvarsministern säger inget, men tänker desto mer.' },
      { text: 'TACKA {PARTNER} OCH LÅT {HONOM} GÅ HEM', famUt: 'partner', famParty: -10, temp: { stability: 1 }, tip: 'Mötena blir kortare. Middagarna hemma blir längre.' },
      { text: 'GÖR {PARTNER} TILL VICE LEDARE', demo: [0, 4], cost: { pp: 5 }, famParty: 20, temp: { ideopower: 2 }, perm: { corruption: 2 }, tip: 'Landet har nu två ledare, gifta med varandra. Partiet är förstummat.' },
    ],
  },
  {
    id: 'fam_partner_galan', icon: '\u{1F31F}', weight: 2, cooldown: 1000, fam: 'partner',
    title: '{PARTNER} STAL SHOWEN',
    text: 'På galan i kväll höll din {partnerord} {partner} ett tal som ingen glömmer: om landet, om kärleken och om hur du snarkar. Salen skrattade och grät om vartannat. I morgon står det i alla tidningar att {partner} är mer omtyckt än du. Opinionsinstituten vill börja mäta {honom} separat.',
    when: (c) => c.fam.partner >= 1 && c.st.approval < 45 && c.day > 30,
    choices: [
      { text: 'NJUT AV DET, DET GYNNAR ER BÅDA', temp: { approval: 2 }, famParty: 5, tip: 'Ni syns tillsammans överallt. Snarkningarna blir ett skämt i hela landet.' },
      { text: 'BE {HONOM} HÅLLA SIG I BAKGRUNDEN', temp: { approval: -1 }, famParty: -3, tip: '{partner} gör det. Folket frågar var {han} tagit vägen.' },
      { text: 'LÅT {PARTNER} TURNERA I LANDET', cost: { money: 10 }, temp: { approval: 3, ideopower: 1 }, famParty: 8, perm: { corruption: 1 }, tip: '{partner} fyller idrottshallar. Partiet undrar vem som är ledaren.' },
      { text: 'PORTRÄTT AV {PARTNER} I ALLA SKOLOR', demo: [0, 4], cost: { money: 5 }, temp: { ideopower: 3, freedom: -1 }, famParty: 10, tip: 'Leendet möter varje elev varje morgon. Det är ett fint leende.' },
    ],
  },
  {
    id: 'fam_partner_shopping', icon: '\u{1F6CD}\u{FE0F}', weight: 2, cooldown: 1000, fam: 'partner',
    title: 'SHOPPINGRESAN PÅ STATENS KORT',
    text: 'Din {partnerord} {partner} var med på statsbesöket i {land}. Medan du förhandlade gick {han} på shopping, och statens kort användes till fyra par skor, en lampa formad som en svan och en antik klocka som bara går baklänges. Kvittona har hamnat hos en granskande journalist.',
    when: (c) => c.fam.partner >= 1 && c.media.pressLevel >= 2 && c.day > 40,
    choices: [
      { text: 'SÄG ATT DET ÄR REPRESENTATION', famParty: 5, perm: { corruption: 1 }, temp: { approval: -2 }, tip: 'Ingen tror att svanlampan är representation.' },
      { text: 'KLIPP STATENS KORT OCH SKICKA HEM {PARTNER}', famUt: 'partner', famParty: -10, temp: { approval: 1 }, tip: '{partner} tar med sig svanlampan hem. Den får stå i hallen.' },
      { text: 'BETALA TILLBAKA ALLT UR EGEN FICKA', cost: { money: 5 }, famParty: -3, temp: { approval: 1 }, tip: 'Du betalar. Klockan går fortfarande baklänges.' },
      { text: 'LÅT REVISORERNA GRANSKA RESAN', demo: [6, 10], cost: { pp: 2 }, ind: { trustgov: 2 }, perm: { corruption: -1 }, famParty: -5, tip: 'Revisorerna hittar allt, även en extra svan.' },
      { text: 'STÄNG AV JOURNALISTENS KONTON', demo: [0, 4], ind: { pressfree: -2 }, temp: { statepower: 1 }, famParty: 5, tip: 'Kvittona försvinner från nätet. Journalisten gör det inte.' },
    ],
  },
  {
    id: 'fam_partner_ministern', icon: '\u{2615}', weight: 2, cooldown: 1100, fam: 'partner',
    title: '{PARTNER} VILL VÄLJA MINISTERN',
    text: 'Din {partnerord} {partner} har bestämt vem som ska bli ny minister: en gammal studiekamrat, som «är jättesmart och alltid har varit snäll mot mig». Kamraten har aldrig arbetat med politik, men har en mycket fin kaffeservis. {partner} har redan bjudit hem kamraten på middag, i kväll.',
    when: (c) => c.fam.partner >= 1 && c.min.vacant >= 1 && c.st.corruption < 50 && c.day > 40,
    choices: [
      { text: 'SÄG NEJ, DET ÄR DITT BESLUT', famParty: -5, temp: { polpower: 1 }, tip: 'Middagen blir tyst. Kaffeservisen är väldigt fin.' },
      { text: 'BE {PARTNER} LÄMNA REGERINGEN', famUt: 'partner', famParty: -12, tip: '{partner} går. Kamraten kommer på middag ändå, som gäst.' },
      { text: 'TILLSÄTT KAMRATEN', cost: { pp: 4 }, perm: { corruption: 2 }, famParty: 10, temp: { approval: -1 }, tip: 'Den nya ministern är trevlig och helt vilsen. Kaffet är gott.' },
      { text: 'GE KAMRATEN ETT JOBB PÅ EN AMBASSAD', cost: { money: 5 }, perm: { corruption: 1 }, rel: 1, tip: 'Kamraten serverar kaffe till diplomater i en varm huvudstad.' },
    ],
  },
  {
    id: 'fam_partner_vanskapen', icon: '\u{1F91D}', weight: 2, cooldown: 1000, fam: 'partner',
    title: 'EN VÄNSKAP MED {LAND}',
    text: 'Under statsbesöket i {land} upptäckte din {partnerord} {partner} och presidentens syster att de älskar samma gamla tv-serie. De har pratat i tre timmar, bytt telefonnummer och planerar en gemensam semester. Diplomaterna säger att relationen till {land} aldrig har varit varmare.',
    when: (c) => c.fam.partner >= 1 && c.allies + c.claims >= 3 && c.day > 30,
    choices: [
      { text: 'UPPMUNTRA VÄNSKAPEN', rel: 3, famParty: 3, tip: 'Semestern blir av. Ni får vykort från en strand.' },
      { text: 'BE {HONOM} HÅLLA DET PRIVAT', rel: 1, tip: '{partner} gör det. Vänskapen håller ändå.' },
      { text: 'LÅT {PARTNER} BLI SÄRSKILT SÄNDEBUD', cost: { pp: 3 }, rel: 5, famParty: 8, perm: { corruption: 1 }, tip: '{partner} reser till {land} varje månad. Diplomaterna blir avundsjuka.' },
      { text: 'BYGG EN VÄNSKAPSSTATY I {HUVUDSTAD}', demo: [0, 4], cost: { money: 10 }, rel: 3, temp: { ideopower: 2 }, tip: 'Statyn visar två personer som tittar på tv. Den är mycket uppskattad.' },
    ],
  },
  {
    id: 'fam_partner_stiftelsen', icon: '\u{1F380}', weight: 2, cooldown: 1100, fam: 'partner',
    title: '{PARTNER}S STIFTELSE',
    text: 'Din {partnerord} {partner} har startat en stiftelse för barn och unga. Ändamålet är fint och pengarna strömmar in. Det konstiga är vem som skänker: tre byggbolag som vill bygga en motorväg, ett oljebolag som vill borra och en bank som vill slippa en ny skatt. Alla har skänkt samma vecka.',
    when: (c) => c.fam.partner >= 1 && c.st.corruption > -30 && c.day > 50,
    choices: [
      { text: 'LÅT STIFTELSEN TA EMOT ALLT', res: { money: 20 }, perm: { corruption: 2 }, temp: { welfare: 1 }, famParty: 5, tip: 'Barnen får nya fritidsgårdar. Bolagen får sin motorväg.' },
      { text: 'BETALA TILLBAKA GÅVORNA FRÅN BOLAGEN', perm: { corruption: -1 }, famParty: -3, tip: 'Stiftelsen blir mindre men renare. {partner} är lite stött.' },
      { text: 'LÅT EN OBEROENDE REVISOR TA ÖVER', cost: { money: 3 }, ind: { trustgov: 1 }, famParty: -3, tip: 'Revisorn är sträng. Stiftelsen blir den bäst skötta i landet.' },
      { text: 'GÖR STIFTELSEN TILL STATENS ENDA VÄLGÖRENHET', demo: [0, 4], perm: { corruption: 3 }, temp: { ideopower: 2, welfare: 1 }, famParty: 10, tip: 'All välgörenhet går nu via {partner}. Alla vet var tacken ska hamna.' },
    ],
  },

  // ===== FAMILJEN ELLER PARTIET =====
  {
    id: 'fam_partisekreteraren', icon: '\u{1F6AA}', weight: 2, cooldown: 900, fam: 'any',
    title: 'PARTISEKRETERAREN KNACKAR PÅ',
    text: 'Partisekreteraren har bett om ett möte med stängd dörr. «Partiet är oroligt», börjar partisekreteraren. «Folk som slitit i trettio år för rörelsen ser din familj vid bordet där besluten fattas. De undrar vad de själva är värda.» Sedan läggs en lista fram på bordet, med namnen på alla missnöjda.',
    when: (c) => c.fam.any >= 1 && c.fam.party >= 30 && c.fam.party < 70 && c.day > 30,
    choices: [
      { text: 'SÄG ATT FAMILJEN STANNAR', famParty: 10, temp: { polpower: -1 }, tip: 'Partisekreteraren nickar och går. Listan blir längre.' },
      { text: 'SKICKA HEM BARNEN, BEHÅLL RESTEN', famUt: 'barnen', famParty: -15, tip: 'Barnen är inte glada. Partiet är lite gladare.' },
      { text: 'LOVA ATT FAMILJEN BARA RÅDGER', cost: { pp: 3 }, famParty: -12, tip: 'Ett löfte på papper. Partiet sparar papperet.' },
      { text: 'FLYTTA DE MISSNÖJDA TILL AVLÄGSNA POSTER', demo: [0, 4], temp: { statepower: 2, polpower: -1 }, famParty: -5, tip: 'De missnöjda blir konsuler på små öar. Ingen klagar längre, högt.' },
    ],
  },
  {
    id: 'fam_familj_eller_parti', icon: '\u{2696}\u{FE0F}', weight: 3, cooldown: 800, fam: 'any',
    title: 'DIN FAMILJ ELLER DITT PARTI?',
    text: 'Partiets ledning har samlats i stora salen och lagt fram ett ultimatum. Antingen lämnar din familj regeringen före månadens slut, eller så röstar partiet emot din budget och väljer en ny ledare. {partner} väntar hemma. Barnen har hört talas om det. Alla tittar på dig. Det finns bara ett svar.',
    when: (c) => c.fam.any >= 1 && c.fam.party >= 70 && c.day > 60,
    choices: [
      { text: 'PARTIET. FAMILJEN GÅR HEM', famUt: 'alla', famParty: -40, famSpoil: -10, temp: { stability: 2, polpower: 2 }, tip: 'Familjen går hem. Partiet applåderar. Middagen blir tyst i kväll.' },
      { text: 'FAMILJEN. ALLTID FAMILJEN', famParty: 15, temp: { polpower: -4, stability: -3, ideopower: 2 }, next: ['fam_partiet_revolt', null], tip: 'Partiet tiger. Det är en farlig sorts tystnad.' },
      { text: 'KÖP PARTIETS LOJALITET', cost: { money: 40 }, perm: { corruption: 2 }, famParty: -20, tip: 'Partiledningen får nya tjänstebilar. Ultimatumet glöms bort, för nu.' },
      { text: 'LÅT PARTIETS MEDLEMMAR RÖSTA', demo: [6, 10], risk: { chance: 0.4,
        win: { text: 'Medlemmarna väljer dig, familjen och allt. Ledningen får tiga.', famParty: -30, temp: { polpower: 2 } },
        lose: { text: 'Medlemmarna säger nej. Familjen måste gå, och du står försvagad.', famUt: 'alla', famParty: -30, temp: { polpower: -2 } } }, tip: 'Ett chansval. Medlemmarna har sett allt.' },
      { text: 'RENSA PARTIETS LEDNING', demo: [0, 4], cost: { pp: 10 }, famParty: -30, temp: { statepower: 3, stability: -2, freedom: -2 }, tip: 'Partiet får en ny ledning, som älskar din familj. Mycket.' },
    ],
  },
  {
    id: 'fam_statyerna', icon: '\u{1F5FF}', weight: 2, cooldown: 1100, fam: 'any',
    title: 'STATYER AV FAMILJEN',
    text: 'Ett förslag har kommit från partiets ungdomsförbund: en staty av din familj på varje stort torg i landet. Du i mitten, {partner} till höger och barnen framför, gärna i guld. Skulptörerna har redan gjort en modell. I modellen är alla lite längre än i verkligheten. Kostnaden är inte liten.',
    when: (c) => c.fam.any >= 1 && c.demo < 6 && c.day > 50,
    choices: [
      { text: 'NEJ, INGA STATYER', famParty: -5, temp: { approval: 1 }, tip: 'Ungdomsförbundet är besviket. Skulptörerna också.' },
      { text: 'EN LITEN STATY I PARKEN FÅR RÄCKA', cost: { money: 8 }, temp: { ideopower: 1 }, tip: 'Statyn är en meter hög. Duvorna älskar den.' },
      { text: 'BYGG STATYERNA', cost: { money: 50 }, temp: { ideopower: 3, approval: -2 }, perm: { corruption: 1 }, famSpoil: 5, tip: 'Familjen i guld på tjugo torg. Barnen tar selfies framför sig själva.' },
      { text: 'STATYER, PORTRÄTT OCH EN SÅNG I SKOLORNA', demo: [0, 4], cost: { money: 50 }, temp: { ideopower: 5, stability: 2, freedom: -3 }, perm: { corruption: 1 }, famSpoil: 10, tip: 'Familjen finns överallt. Det går inte att se bort.' },
    ],
  },
  {
    id: 'fam_portratten', icon: '\u{1F5BC}\u{FE0F}', weight: 2, cooldown: 1100, fam: 'any',
    title: 'PORTRÄTTEN I KLASSRUMMEN',
    text: 'Utbildningsdepartementet har ett förslag, skrivet av någon som vill göra karriär: ett porträtt av din familj i varje klassrum, på varje skrivbord på varje myndighet och på första sidan i alla läroböcker. «Folket behöver något att se upp till», står det. Tryckerierna har redan provtryckt.',
    when: (c) => c.fam.any >= 1 && c.st.ideopower < 50 && c.st.freedom < 40 && c.day > 50,
    choices: [
      { text: 'NEJ TACK TILL PORTRÄTTEN I KLASSRUMMEN', famParty: -3, temp: { approval: 1 }, tip: 'Tjänstemannen som skrev förslaget får göra karriär någon annanstans.' },
      { text: 'BARA I REGERINGSKANSLIET', cost: { money: 3 }, temp: { ideopower: 1 }, famSpoil: 3, tip: 'Ministrarna ser er varje morgon. Några hälsar.' },
      { text: 'TRYCK DEM ÖVERALLT', cost: { money: 15 }, temp: { ideopower: 3, approval: -2, freedom: -1 }, famSpoil: 8, tip: 'Familjen ler från tusentals väggar. Barnen tycker att de ser konstiga ut.' },
      { text: 'OCH EN SÅNG OM FAMILJEN VARJE MORGON', demo: [0, 4], cost: { money: 15 }, temp: { ideopower: 5, freedom: -3, stability: 1 }, famSpoil: 10, tip: 'Skolbarnen kan sången utantill. {barn} skäms ända in i märgen.' },
    ],
  },
  {
    id: 'fam_granskningen', icon: '\u{1F50E}', weight: 2, cooldown: 1000, fam: 'any',
    title: 'PRESSEN GRANSKAR FAMILJEN',
    text: 'Landets största tidning har publicerat en granskning på tolv sidor: «Familjen som tog över staten». Där står vem i din familj som läst vilka filer, vilka bolag som bjudit på middagar och vad det kostat. Inget är olagligt, skriver tidningen. Men det mesta ser illa ut, och oppositionen kräver svar.',
    when: (c) => c.fam.any >= 1 && c.media.pressLevel >= 2 && c.demo >= 4 && c.day > 40,
    choices: [
      { text: 'KALLA DET ETT DREV', temp: { approval: -2, ideopower: 1 }, tip: 'Dina anhängare håller med. Alla andra läser tidningen.' },
      { text: 'SKICKA HEM FAMILJEN FRÅN REGERINGEN', famUt: 'alla', famParty: -20, temp: { approval: 2 }, tip: 'Granskningen får ett slut. Familjen får sitt liv tillbaka.' },
      { text: 'SVARA PÅ ALLA FRÅGOR', cost: { pp: 4 }, ind: { trustgov: 2 }, temp: { approval: 1 }, famParty: -5, tip: 'Det tar en hel dag. Tidningen skriver att du var ärlig.' },
      { text: 'KÖP UPP TIDNINGEN', demo: [4, 6], cost: { money: 40 }, ind: { pressfree: -2 }, perm: { corruption: 2 }, tip: 'Nästa granskning handlar om oppositionen.' },
    ],
  },
  {
    id: 'fam_gavorna', icon: '\u{1F381}', weight: 2, cooldown: 1000, fam: 'any',
    title: 'GÅVORNA TILL FAMILJEN',
    text: 'Ända sedan din familj kom in i regeringen har det kommit paket till residenset: en sportbil till barnen från ett byggbolag, smycken från en oljemagnat och en hundvalp från en minister i {land}. Alla gåvor har kort med samma text: «Med varma hälsningar. Vi hörs om avtalet.»',
    when: (c) => c.fam.any >= 1 && c.st.corruption > -20 && c.day > 40,
    choices: [
      { text: 'BEHÅLL GÅVORNA', res: { money: 10 }, perm: { corruption: 3 }, famSpoil: 10, tip: 'Barnen kör sportbil i trädgården. Byggbolaget väntar på sitt avtal.' },
      { text: 'SKICKA TILLBAKA ALLA GÅVOR TILL RESIDENSET', perm: { corruption: -1 }, temp: { approval: 1 }, famSpoil: -5, tip: 'Allt skickas tillbaka, utom valpen. Den har redan ett namn.' },
      { text: 'GE GÅVORNA TILL ETT BARNSJUKHUS', temp: { approval: 2, welfare: 1 }, famSpoil: -3, tip: 'Sjukhuset säljer sportbilen och köper en röntgenapparat.' },
      { text: 'LÅT FAMILJEN BEHÅLLA ALLT, OFFICIELLT', demo: [0, 4], res: { money: 20 }, perm: { corruption: 4 }, temp: { ideopower: 1 }, famSpoil: 15, tip: 'Gåvorna visas i statens tv som tecken på folkets kärlek.' },
    ],
  },
  {
    id: 'fam_ministrarna_klagar', icon: '\u{1F4E8}', weight: 2, cooldown: 1000, fam: 'any',
    title: 'MINISTRARNA ÄR TRÖTTA PÅ FAMILJEN',
    text: 'Tre ministrar har skrivit ett gemensamt brev till dig. De klagar på att din familj läser deras papper innan de själva hunnit läsa dem, sitter på deras platser vid mötena och ändrar i deras tal. «Vi vet inte längre vem vi arbetar för», skriver de. En av dem har redan börjat packa.',
    when: (c) => c.fam.any >= 1 && c.min.count >= 5 && c.st.stability < 50 && c.day > 30,
    choices: [
      { text: 'SÄG ATT DE FÅR VÄNJA SIG', famParty: 10, temp: { stability: -1 }, tip: 'Ministrarna vänjer sig. De slutar också säga emot.' },
      { text: 'SKICKA HEM FAMILJEN', famUt: 'alla', famParty: -20, temp: { stability: 1 }, tip: 'Ministrarna får tillbaka sina platser och sina papper.' },
      { text: 'BE FAMILJEN BACKA', cost: { pp: 2 }, famParty: -10, famSpoil: -5, tip: 'Familjen sitter kvar men tyst. Nästan tyst.' },
      { text: 'BYT UT MINISTRARNA SOM SKREV BREVET', demo: [0, 4], cost: { pp: 6 }, temp: { statepower: 2, stability: -1 }, famParty: 5, tip: 'De nya ministrarna älskar din familj. Det står i deras kontrakt.' },
    ],
  },
  {
    id: 'fam_slakten', icon: '\u{1F9D3}', weight: 2, cooldown: 1100, fam: 'any',
    title: 'SLÄKTEN VILL OCKSÅ HA JOBB',
    text: 'Nu när familjen sitter i regeringen har släkten vaknat. En kusin vill bli generaldirektör, en farbror vill ha monopol på glass i hela landet och en gammal moster har ansökt om att bli ambassadör «någonstans varmt». Alla har skrivit att {partner} lovade att fixa det.',
    when: (c) => c.fam.any >= 1 && c.st.corruption < 40 && c.day > 60,
    choices: [
      { text: 'NEJ TILL ALLIHOP', famParty: -5, tip: 'Julafton blir spänd i år. Partiet blir lite lugnare.' },
      { text: 'GE MOSTERN AMBASSADÖRSPOSTEN, INGEN ANNAN', cost: { pp: 2 }, perm: { corruption: 1 }, rel: 1, tip: 'Mostern är en lysande ambassadör. Ingen hade väntat sig det.' },
      { text: 'FIXA JOBBEN', cost: { pp: 5 }, perm: { corruption: 3 }, famParty: 10, temp: { approval: -2 }, tip: 'Glassen blir dyrare i hela landet. Farbrorn köper en båt.' },
      { text: 'GE SLÄKTEN BOLAGEN OCH MYNDIGHETERNA', demo: [0, 4], res: { money: 20 }, perm: { corruption: 5 }, temp: { statepower: 2, ideopower: 1 }, famParty: 15, tip: 'Släkten äger nu halva landet. Den andra halvan jobbar åt dem.' },
    ],
  },

  // ===== FÖLJDERNA (kedjor) =====
  {
    id: 'fam_ponny_foljd', icon: '\u{1F984}', chain: true, fam: 'barn',
    title: 'STATSPONNYN ÄR KÄNDIS',
    text: 'Statsponnyn har nu fler följare än regeringen. Din {barnord} {barn} lägger ut bilder på den varje morgon, turister står vid staketet och en leksaksfabrik vill göra mjukdjur av den. Problemet: ponnyn åt upp ambassadörens hatt i går, och {barn} kräver nu en andra ponny «så att den inte blir ensam».',
    choices: [
      { text: 'NEJ, EN PONNY RÄCKER', famSpoil: -5, temp: { approval: 1 }, tip: 'Ponnyn får en get som kompis i stället. Geten heter Ministern.' },
      { text: 'SÄLJ RÄTTEN TILL MJUKDJUREN', res: { money: 15 }, famSpoil: 5, perm: { corruption: 1 }, tip: 'Mjukdjuren säljer slut. {barn} vill ha en del av pengarna.' },
      { text: 'KÖP EN ANDRA PONNY', cost: { money: 6 }, famSpoil: 10, temp: { approval: 1 }, tip: 'Två ponnyer i trädgården. Ambassadörerna kommer utan hatt.' },
    ],
  },
  {
    id: 'fam_partiet_revolt', icon: '\u{1F4A5}', chain: true, fam: 'any',
    title: 'PARTIET GÅR SIN EGEN VÄG',
    text: 'Partiet har gjort allvar av sitt hot. Fyrtio ledamöter har lämnat gruppen och bildat ett eget parti, «Rörelsen utan släktingar». De säger att de vill rädda landet från en familjeregim. Din budget hänger på en tråd, och {partner} har börjat sova dåligt.',
    choices: [
      { text: 'SKICKA HEM FAMILJEN NU', famUt: 'alla', famParty: -30, temp: { stability: 1 }, tip: 'Tio av de fyrtio kommer tillbaka. Budgeten räddas, precis.' },
      { text: 'STÅ KVAR, FAMILJEN FÖRST', temp: { polpower: -3, stability: -2, ideopower: 2 }, tip: 'Budgeten faller. Familjen står bredvid dig på presskonferensen.' },
      { text: 'FÖRHANDLA MED UTBRYTARNA', cost: { pp: 8 }, famParty: -15, temp: { polpower: 2 }, tip: 'De får tre ministerposter. Släktingarna får inga.' },
    ],
  },
];
