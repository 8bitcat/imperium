// IMPERIUM KABINETTET V3 — SABOTAGET MED FLIT (prefix sab_).
// Carl 12-12: «Och de kan sabotera med mening om du gör dem mycket ledsna, arga, eller kränkta, så alltså ännu en
// känslonivå per varje … mycket arg: "Din migrationsminister Leah tog bort hälften av (myndighetens) budget och
// skickade dem till sig själv".»
//
// Fältet min (ministers.js MIN_FILTERS, de djupa känslorna under DEEP_AT): rasande (arg), forkrossad (ledsen),
// djupkrankt (kränkt), djup (någon av dem), ungtjejdjup (ung tjej med en djup känsla — hon, alltid).
// when måste fråga c.min.<filter> >= 1. Platshållare {minister} {fornamn} {post} {han} {hans} {honom}.
// Händelserna med fältet myn: 'any' handlar om en myndighet ({myndighet}, kräver c.myn.open i when, valet mynBudget).
// Valen: lugna (minHumor +), ge ledigt (minLedig), sparka (minAvgang), åtala/avslöja (minAvslojad, i fria länder),
// köpa tystnad (en kostnad, ofta minKorr eller korruption), och i ofria länder hårdare grepp (demo: [0, 4]).
// Varje händelse har minst två val utan demo/ideo, varav ett gratis.
// Familjespel: hämnden är pinsam och dyr, aldrig våldsam.
export const EVENTS = [

  // ===== DE RASANDE =====
  {
    id: 'sab_myndighetens_budget', icon: '\u{1F4B8}', weight: 2, cooldown: 1000, min: 'rasande', myn: 'any',
    title: 'HALVA BUDGETEN FÖRSVANN',
    text: 'Din {post} {minister} har varit rasande på dig i veckor. I natt tog {fornamn} bort hälften av budgeten för {myndighet} och förde över pengarna till ett konto i sitt eget namn. Generaldirektören upptäckte det när lönerna inte gick ut. {Han} förnekar ingenting: «Du lyssnar aldrig. Nu lyssnar du.»',
    when: (c) => c.min.rasande >= 1 && c.myn.open >= 1 && c.st.stability < 50 && c.st.corruption > -40 && c.day > 40,
    choices: [
      { text: 'TA ETT LÅNGT SAMTAL OCH LUGNA {HONOM}', mynBudget: -1, minHumor: 35, minKorr: 10, tip: 'Ilskan lägger sig. Pengarna kommer aldrig tillbaka, och myndigheten får klara sig med mindre.' },
      { text: 'LÅT NEDSKÄRNINGEN STÅ, GE {HONOM} LEDIGT', mynBudget: -1, minLedig: 20, minHumor: 15, tip: '{Han} går hem och lugnar ner sig. Myndigheten får dra ner.' },
      { text: 'SPARKA {FORNAMN} PÅ STÅENDE FOT', cost: { pp: 3 }, minAvgang: true, mynBudget: -1, temp: { stability: -1 }, tip: '{Han} går, och pengarna går med {honom}.' },
      { text: 'POLISANMÄL OCH LÅT DOMSTOLEN AVGÖRA', demo: [5, 10], cost: { pp: 2 }, minAvslojad: true, minAvgang: true, perm: { corruption: -1 }, next: ['sab_rattegangen', null], tip: 'Lagen gäller ministrar också. Pengarna fryses i väntan på domen.' },
      { text: 'LÅT SÄKERHETSPOLISEN HÄMTA {HONOM}', demo: [0, 4], temp: { statepower: 2, freedom: -1 }, minAvgang: true, tip: 'Pengarna kommer tillbaka på en dag. Ingen frågar hur.' },
    ],
  },
  {
    id: 'sab_ambassadoren', icon: '\u{260E}\u{FE0F}', weight: 2, cooldown: 1000, min: 'rasande',
    title: 'SAMTALET TILL AMBASSADÖREN',
    text: 'Din rasande {post} {minister} ringde i går ambassadören från {land} och läste upp, ord för ord, vad du sagt om landet på ett slutet möte. På högtalare. Med kommentarer. {land} har kallat hem sin ambassadör, och {fornamn} har lagt ut en bild med texten «sanningen gör ont».',
    when: (c) => c.min.rasande >= 1 && c.claims >= 3 && c.st.stability < 50 && c.day > 40,
    choices: [
      { text: 'LUGNA {FORNAMN} FÖRST', rel: -3, minHumor: 30, tip: '{Han} lugnar sig. {land} gör det inte lika fort.' },
      { text: 'LÅT {LAND} VÄNTA PÅ SIN URSÄKT', rel: -5, minLojal: -5, tip: '{land} väntar på en ursäkt som aldrig kommer.' },
      { text: 'BE {LAND} OM URSÄKT FÖR SAMTALET', cost: { pp: 3 }, rel: 2, minHumor: -10, minKansla: 'arg', tip: 'Ambassadören kommer tillbaka. {fornamn} blir ännu argare.' },
      { text: 'SPARKA {FORNAMN} INFÖR ÖPPEN RIDÅ', cost: { pp: 3 }, minAvgang: true, rel: 3, tip: '{land} uppskattar det. {fornamn} skriver en bok.' },
      { text: 'SÄG ATT {FORNAMN} LJÖG PÅ ORDER AV {LAND}', demo: [0, 4], rel: -6, temp: { ideopower: 2, statepower: 1 }, minLojal: -20, tip: 'Statens tv köper historien. {land} och {fornamn} gör det inte.' },
    ],
  },
  {
    id: 'sab_avtalet_rivet', icon: '\u{1F4C4}', weight: 2, cooldown: 1000, min: 'rasande',
    title: 'AVTALET SOM REVS I TV',
    text: 'Mitt i en direktsändning med {land}s handelsminister tog din rasande {post} {minister} upp handelsavtalet ni förhandlat om i två år och rev det mitt itu. «Det här är vad jag tycker om hur jag blir behandlad», sa {fornamn} och gick. {land}s minister satt kvar med halva avtalet i handen.',
    when: (c) => c.min.rasande >= 1 && c.st.income < 40 && c.claims >= 2 && c.day > 50,
    choices: [
      { text: 'PRATA MED {FORNAMN} I LUGN OCH RO', rel: -3, temp: { income: -1 }, minHumor: 30, tip: '{Han} gråter av ilska och sedan av lättnad. Avtalet är fortfarande rivet.' },
      { text: 'LÅT AVTALET VARA RIVET', rel: -4, temp: { income: -2 }, tip: 'Två års arbete i papperskorgen. {land} handlar med andra.' },
      { text: 'TEJPA IHOP AVTALET OCH BE OM URSÄKT', cost: { pp: 4 }, rel: 3, minHumor: -5, minKansla: 'arg', tip: 'Tejpen syns på bilden. Avtalet gäller ändå.' },
      { text: 'SPARKA {FORNAMN} FÖR DET RIVNA AVTALET', cost: { pp: 3 }, minAvgang: true, rel: 2, tip: '{land} tycker att det var rätt. Folk hemma är inte lika säkra.' },
      { text: 'KALLA DET EN MODIG PROTEST I STATENS TV', demo: [0, 4], rel: -5, temp: { ideopower: 2 }, minHumor: 15, minLojal: 5, tip: '{fornamn} blir en hjälte hemma. Utomlands är {han} en varning.' },
    ],
  },
  {
    id: 'sab_strejken', icon: '\u{1FAA7}', weight: 2, cooldown: 1000, min: 'rasande',
    title: 'HELA DEPARTEMENTET GICK UT',
    text: 'Din rasande {post} {minister} ställde sig på ett bord i departementets matsal och höll ett brandtal om dig. Sedan gick {han} ut, och nästan alla tjänstemän följde efter. Nu står de på trappan med plakat som du inte vill läsa högt. Ingenting blir gjort, och kameran från {kanal} är redan på plats.',
    when: (c) => c.min.rasande >= 1 && c.media.channels >= 1 && c.st.unrest > -20 && c.day > 40,
    choices: [
      { text: 'VÄNTA TILLS DE TRÖTTNAR', temp: { statepower: -2, approval: -1 }, tip: 'De står där i fyra dagar. Sedan börjar det regna.' },
      { text: 'AVSKEDA {FORNAMN} FÖR UTMARSCHEN', minAvgang: true, temp: { unrest: 2 }, tip: '{Han} går. Plakaten står kvar en vecka till.' },
      { text: 'GÅ UT PÅ TRAPPAN OCH LYSSNA', cost: { pp: 2 }, temp: { approval: 1 }, minHumor: 35, minLojal: 10, tip: 'Du lyssnar i en timme. Plakaten tas ner ett efter ett.' },
      { text: 'GE {FORNAMN} LEDIGT, TJÄNSTEMÄNNEN EN BONUS', cost: { money: 15 }, temp: { stability: 1 }, minLedig: 14, tip: 'Tjänstemännen går in igen. {fornamn} åker till landet.' },
      { text: 'LÅT POLISEN TÖMMA TRAPPAN', demo: [0, 4], temp: { statepower: 2, freedom: -2 }, minAvgang: true, tip: 'Trappan är tom på en timme. Bilden från {kanal} är det inte.' },
    ],
  },

  // ===== DE FÖRKROSSADE =====
  {
    id: 'sab_lackan', icon: '\u{1F4E8}', weight: 2, cooldown: 1000, min: 'forkrossad',
    title: 'MAPPARNA TILL TIDNINGEN',
    text: 'Din {post} {minister} har varit förkrossad i veckor och ingen har frågat hur {han} mår. I morse låg tre mappar med regeringens interna anteckningar på en tidningsredaktion. {fornamn} lämnade dem själv, i en papperskasse, med en lapp: «Ingen ser mig. Nu ser de er.»',
    when: (c) => c.min.forkrossad >= 1 && c.media.pressLevel >= 1 && c.day > 40,
    choices: [
      { text: 'FRÅGA HUR {HAN} MÅR, PÅ RIKTIGT', temp: { approval: -1 }, minHumor: 35, minLojal: 10, tip: 'Mapparna är redan ute. Men {fornamn} är kvar, och {han} mår bättre.' },
      { text: 'GE {HONOM} EN MÅNADS LEDIGHET', temp: { approval: -1 }, minLedig: 30, minHumor: 20, tip: 'Tidningen skriver i en vecka. {fornamn} sover i en månad.' },
      { text: 'AVSKEDA {FORNAMN} FÖR MAPPARNA TILL TIDNINGEN', cost: { pp: 3 }, minAvgang: true, temp: { stability: 1 }, tip: '{Han} går. Tidningen får en fjärde mapp, om avskedet.' },
      { text: 'STÄNG TIDNINGEN, BEVAKA {FORNAMN}', demo: [0, 4], temp: { statepower: 2, freedom: -2 }, ind: { pressfree: -3 }, minAvgang: true, tip: 'Tidningen finns inte längre. Mapparna finns i varje telefon.' },
    ],
  },
  {
    id: 'sab_gick_hem', icon: '\u{1F6AA}', weight: 2, cooldown: 900, min: 'forkrossad',
    title: 'MINISTERN SOM SLUTADE SVARA',
    text: 'Mitt på dagen reste sig din förkrossade {post} {minister}, tog sin jacka och gick hem. Sedan dess svarar {han} inte i telefon, inte på mejl och inte på dörrklockan. Departementet står still och ingen vet vem som får skriva under något. På {hans} dörr sitter en lapp: «Stör ej. Någonsin.»',
    when: (c) => c.min.forkrossad >= 1 && c.st.statepower < 45 && c.day > 30,
    choices: [
      { text: 'GE {HONOM} TVÅ VECKORS LEDIGT OFFICIELLT', minLedig: 14, minHumor: 15, tip: 'Lappen sitter kvar, men nu med ett hjärta ritat på.' },
      { text: 'UTSE EN TILLFÖRORDNAD OCH VÄNTA', temp: { statepower: -1 }, minLojal: -5, tip: 'Departementet rullar igen, långsamt. {fornamn} ser det på nyheterna.' },
      { text: 'KNACKA PÅ SJÄLV MED BLOMMOR', cost: { pp: 1 }, minHumor: 35, minLojal: 10, tip: 'Dörren öppnas efter en kvart. Ni pratar till sent på kvällen.' },
      { text: 'BETALA {HONOM} FÖR ATT KOMMA TILLBAKA TYST', cost: { money: 15 }, minKorr: 10, minHumor: 20, tip: '{Han} kommer tillbaka på måndag. Ingen får veta varför.' },
      { text: 'SKICKA POLISEN ATT HÄMTA {HONOM}', demo: [0, 4], temp: { statepower: 1, freedom: -1 }, minHumor: -20, minKansla: 'arg', tip: '{Han} sitter vid skrivbordet igen. Hjärtat gör det inte.' },
    ],
  },
  {
    id: 'sab_djurhemmet', icon: '\u{1F408}', weight: 2, cooldown: 1000, min: 'forkrossad',
    title: 'RESERVFONDEN TILL DJURHEMMET',
    text: 'I en livesändning från ett djurhem utanför {stad} skänkte din förkrossade {post} {minister} hela departementets reservfond till hemmets hundar och katter. «Här finns åtminstone några som bryr sig om mig», sa {fornamn} med en kattunge i famnen. Fondens pengar är borta. Folket är rört till tårar.',
    when: (c) => c.min.forkrossad >= 1 && c.money > 200 && c.day > 30,
    choices: [
      { text: 'HYLLA GÅVAN, PENGARNA FÅR STANNA', temp: { approval: 3 }, minHumor: 25, tip: 'Djurhemmet får ett nytt tak. {fornamn} adopterar kattungen.' },
      { text: 'KRÄV TILLBAKA RESERVFONDEN FRÅN DJURHEMMET', res: { money: 30 }, temp: { approval: -3 }, minHumor: -20, minKansla: 'ledsen', tip: 'Folk ser dig ta pengar från kattungar. Det glömmer de inte.' },
      { text: 'ADOPTERA EN HUND TILL REGERINGEN', cost: { money: 2 }, temp: { approval: 2 }, minHumor: 30, minLojal: 10, tip: 'Hunden sover under kabinettsbordet. {fornamn} kommer till jobbet glad.' },
      { text: 'LÅT RIKSDAGEN UTREDA HUR DET KUNDE SKE', demo: [6, 10], cost: { pp: 2 }, ind: { trustgov: 1 }, minAvslojad: true, tip: 'Utredningen visar att ingen kollade. Nu kollar alla.' },
      { text: 'STATENS TV: «LEDAREN ÄLSKAR DJUR»', demo: [0, 4], temp: { ideopower: 2 }, minLojal: -5, tip: 'Det blir din gåva i nyheterna. {fornamn} ser på och säger ingenting.' },
    ],
  },

  // ===== DE DJUPT KRÄNKTA =====
  {
    id: 'sab_makulerar', icon: '\u{1F5D1}\u{FE0F}', weight: 2, cooldown: 1000, min: 'djupkrankt',
    title: 'REFORMEN I DOKUMENTFÖRSTÖRAREN',
    text: 'Din {post} {minister} kände sig djupt kränkt efter att du skällde ut {honom} inför alla. I går kväll gick {fornamn} in i arkivet och körde alla papper till din nästa stora reform genom dokumentförstöraren, sida för sida. Det tog fyra timmar. Vakten trodde att det var övertid.',
    when: (c) => c.min.djupkrankt >= 1 && c.st.polpower < 45 && c.day > 40,
    choices: [
      { text: 'BE {HONOM} OM URSÄKT FÖR UTSKÄLLNINGEN', temp: { polpower: -1 }, minHumor: 35, minLojal: 10, tip: 'Reformen är borta. Men {fornamn} hjälper till att skriva den igen.' },
      { text: 'SKICKA HEM {HONOM} PÅ OBESTÄMD TID', temp: { polpower: -1 }, minLedig: 30, tip: 'Departementet blir tyst. Någon annan får börja om från sida ett.' },
      { text: 'GÖR OM REFORMEN FRÅN BÖRJAN', cost: { pp: 6 }, minXp: 10, tip: 'Det tar en månad. Den nya versionen blir faktiskt bättre.' },
      { text: 'AVSKEDA {FORNAMN} FÖR DET MAKULERADE ARKIVET', cost: { pp: 3 }, minAvgang: true, tip: '{Han} går med en remsa papper i fickan, som ett minne.' },
      { text: 'ÅTALA {HONOM} FÖR SABOTAGE MOT STATEN', demo: [0, 4], temp: { statepower: 2, freedom: -1 }, minAvslojad: true, minAvgang: true, tip: 'Rättegången tar en dag. Dokumentförstöraren visas som bevis.' },
    ],
  },
  {
    id: 'sab_intervjun', icon: '\u{1F3A7}', weight: 2, cooldown: 1000, min: 'djupkrankt',
    title: 'INTERVJUN OM DIG',
    text: 'Din djupt kränkta {post} {minister} har gett en tre timmar lång intervju till landets största podd: «Livet i ledarens skugga». {fornamn} berättar om dina humörsvängningar, om ditt eviga mellanmålsätande och om varför ingen vågar säga emot dig. Avsnittet har tre miljoner lyssningar på ett dygn.',
    when: (c) => c.min.djupkrankt >= 1 && c.demo >= 3 && c.poll < 55 && c.day > 40,
    choices: [
      { text: 'SVARA MED HUMOR OCH ETT MELLANMÅL', temp: { approval: 1 }, minHumor: 15, tip: 'Du lägger ut en bild med en kanelbulle. Folk skrattar med dig.' },
      { text: 'TIG OCH VÄNTA UT PODDEN', temp: { approval: -2 }, minLojal: -5, tip: 'Det går över efter två veckor. Ordet «mellanmål» följer dig länge.' },
      { text: 'BJUD IN {FORNAMN} TILL ETT FÖRSONINGSSAMTAL', cost: { pp: 2 }, minHumor: 35, minLojal: 15, tip: 'Ni pratar i tre timmar. Precis som i podden, fast vänligare.' },
      { text: 'AVSKEDA {FORNAMN} EFTER PODDINTERVJUN', cost: { pp: 3 }, minAvgang: true, temp: { approval: -1 }, tip: 'Podden gör ett avsnitt till. Det heter «Chefen sparkade mig».' },
      { text: 'FÖRBJUD PODDEN OCH STÄNG AV {FORNAMN}', demo: [0, 4.5], temp: { statepower: 1 }, ind: { pressfree: -2 }, minAvgang: true, tip: 'Podden försvinner. Avsnittet finns kvar överallt ändå.' },
    ],
  },
  {
    id: 'sab_oppositionens_tal', icon: '\u{270D}\u{FE0F}', weight: 2, cooldown: 1000, min: 'djupkrankt',
    title: 'VEM SKREV OPPOSITIONENS TAL?',
    text: 'Oppositionsledarens tal i riksdagen i går var det vassaste på länge. Varje siffra stämde och varje svag punkt i din politik var med. I dag förstår du varför: din djupt kränkta {post} {minister} har skrivit talet åt dem, i smyg, på kvällarna. Hämnden har gjort {honom} till en lysande talskrivare.',
    when: (c) => c.min.djupkrankt >= 1 && c.demo >= 4 && c.poll < 55 && c.day > 50,
    choices: [
      { text: 'LÅTSAS ATT DU INTE VET', temp: { polpower: -2 }, minLojal: -5, tip: 'Nästa tal är ännu vassare. {fornamn} ler vid kaffeautomaten.' },
      { text: 'KONFRONTERA {HONOM} PÅ MÖTET', temp: { stability: 1 }, minHumor: -15, minKansla: 'krankt', minLojal: -10, tip: '{Han} förnekar allt. Talet nästa vecka handlar om dig.' },
      { text: 'BE {FORNAMN} SKRIVA DINA TAL I STÄLLET', cost: { pp: 2 }, minHumor: 30, minLojal: 15, minXp: 20, tip: '{Han} blir smickrad. Dina tal har aldrig varit bättre.' },
      { text: 'AVSKEDA {FORNAMN} FÖR TALET TILL OPPOSITIONEN', cost: { pp: 3 }, minAvgang: true, temp: { polpower: 1 }, tip: 'Oppositionen anställer {honom} dagen efter.' },
      { text: 'LÄCK ATT {FORNAMN} ÄR EN FÖRRÄDARE', demo: [4, 6], temp: { ideopower: 1 }, minAvslojad: true, minAvgang: true, tip: 'Partiet sluter upp bakom dig. Oppositionen får en ny medarbetare.' },
    ],
  },

  // ===== ALLA DJUPA KÄNSLOR =====
  {
    id: 'sab_losenorden', icon: '\u{1F510}', weight: 2, cooldown: 1000, min: 'djup',
    title: 'ALLA LÖSENORD ÄR BYTTA',
    text: 'Ingen på departementet kommer in i datorerna i dag. Din {post} {minister}, som har mått sämre än någon förstått, bytte i natt alla lösenord och vägrar säga de nya. «Jag minns dem. Du får dem när du ber om ursäkt», säger {fornamn}. IT-avdelningen har börjat gissa. Första gissningen var «förlåt123».',
    when: (c) => c.min.djup >= 1 && c.res('computing') >= 1 && c.st.readiness < 45 && c.day > 30,
    choices: [
      { text: 'BE {FORNAMN} OM URSÄKT FÖR LÖSENORDENS SKULL', temp: { polpower: -1 }, minHumor: 35, minLojal: 5, tip: 'Lösenorden kommer på en lapp. Det första är «tack».' },
      { text: 'GE {HONOM} LEDIGT OCH VÄNTA', temp: { statepower: -1 }, minLedig: 10, tip: 'Efter tio dagar skickar {han} lösenorden. Med ett hjärta.' },
      { text: 'LÅT IT-AVDELNINGEN BRYTA SIG IN', cost: { money: 10 }, temp: { readiness: -1 }, minHumor: -10, minKansla: 'arg', tip: 'Det tar en vecka. {fornamn} byter dem igen.' },
      { text: 'BETALA {HONOM} FÖR LÖSENORDEN', cost: { money: 15 }, minKorr: 15, minHumor: 15, tip: 'Det fungerar. Nu vet {han} vad lösenord är värda.' },
      { text: 'GRIP {FORNAMN} FÖR DATAINTRÅNG', demo: [0, 4], temp: { statepower: 2, freedom: -1 }, minAvslojad: true, minAvgang: true, tip: 'Lösenorden kommer fram i förhöret. Departementet är tyst i en månad.' },
    ],
  },
  {
    id: 'sab_felsiffror', icon: '\u{1F522}', weight: 2, cooldown: 1000, min: 'djup',
    title: 'FEL SIFFROR I BUDGETEN',
    text: 'Budgeten föll i riksdagen i går. Det visar sig att din {post} {minister}, som mått dåligt länge och känt sig överkörd, med flit lade in fel siffror i {hans} del av budgeten: en nolla för mycket här, en för lite där. «Ni läste den ändå aldrig», säger {fornamn}. Det stämmer tyvärr.',
    when: (c) => c.min.djup >= 1 && c.demo >= 4 && c.debt > 30 && c.day > 60,
    choices: [
      { text: 'ERKÄNN ATT DU INTE LÄSTE OCH BE OM URSÄKT', temp: { approval: -1 }, minHumor: 30, minLojal: 10, tip: 'Folk skrattar åt dig, men lite vänligt. {fornamn} rättar siffrorna.' },
      { text: 'GE {HONOM} LEDIGT, LÄS SJÄLV FRAMÖVER', temp: { polpower: -1 }, minLedig: 14, tip: 'Du läser varenda rad. Det tar tre nätter.' },
      { text: 'RÄTTA SIFFRORNA OCH LÄGG FRAM BUDGETEN IGEN', cost: { pp: 5 }, minHumor: 10, tip: 'Den går igenom med knapp marginal. Alla läser den den här gången.' },
      { text: 'AVSKEDA {FORNAMN} FÖR DE FALSKA SIFFRORNA', cost: { pp: 3 }, minAvgang: true, temp: { stability: -1 }, tip: '{Han} går. Nästa budget läser du två gånger.' },
      { text: 'LÅT KONSTITUTIONSUTSKOTTET GRANSKA', demo: [6, 10], cost: { pp: 2 }, minAvslojad: true, ind: { trustgov: 2 }, perm: { corruption: -1 }, tip: 'Granskningen visar allt, även att ingen läste.' },
    ],
  },
  {
    id: 'sab_dubbelbokning', icon: '\u{1F4C5}', weight: 2, cooldown: 1000, min: 'djup',
    title: 'TVÅ STATSBESÖK SAMMA DAG',
    text: 'Din {post} {minister}, som känt sig förbisedd i månader, skötte din kalender den här veckan. Med flit bokade {han} in dig på två statsbesök samma dag, i två olika länder. Du valde det ena. Det andra landet, {land}, väntade i fyra timmar på flygplatsen med orkester och röd matta.',
    when: (c) => c.min.djup >= 1 && c.allies + c.claims >= 4 && c.st.stability < 45 && c.day > 40,
    choices: [
      { text: 'BE {LAND} OM URSÄKT I ETT TAL', rel: 2, temp: { approval: -1 }, tip: 'Ursäkten tas emot. Orkestern har fortfarande inte förlåtit dig.' },
      { text: 'TA {FORNAMN} FRÅN KALENDERN OCH PRATA UT', minXp: -20, minHumor: 25, tip: '{Han} säger att {han} bara ville bli sedd. Nu blir {han} det.' },
      { text: 'SKICKA EN STOR GÅVA TILL {LAND}', cost: { money: 20 }, rel: 4, tip: 'Gåvan är en ny orkesterpaviljong. {land} tackar.' },
      { text: 'AVSKEDA {FORNAMN} OCH TA TILLBAKA DIN KALENDER', cost: { pp: 3 }, minAvgang: true, tip: 'Din nya kalender sköts av en noggrann man på 64 år.' },
      { text: 'SKYLL PÅ UTLÄNDSKA SPIONER', demo: [0, 4], rel: -3, temp: { ideopower: 2, statepower: 1 }, tip: 'Spionerna får skulden. {land} tror inte på ett ord.' },
    ],
  },

  // ===== DE UNGA TJEJERNA, DJUPT SÅRADE =====
  {
    id: 'sab_myndighetens_pengar', icon: '\u{1F3E6}', weight: 2, cooldown: 1000, min: 'ungtjejdjup', myn: 'any',
    title: 'MYNDIGHETENS PENGAR FÖRSVANN',
    text: 'Din {post} {minister} har gråtit på varje möte i en månad, och du har bett henne «skärpa sig». I går flyttade hon halva budgeten för {myndighet} till sitt eget privata konto och skrev i protokollet: «Ersättning för sveda och värk». Generaldirektören har ringt dig fyra gånger. Hon själv har stängt av telefonen.',
    when: (c) => c.min.ungtjejdjup >= 1 && c.myn.open >= 1 && c.st.corruption < 45 && c.day > 40,
    choices: [
      { text: 'PRATA MED HENNE OCH LÅT PENGARNA VARA', mynBudget: -1, minHumor: 40, minKorr: 15, tip: 'Hon gråter och tackar dig. Myndigheten får klara sig med halva budgeten.' },
      { text: 'FÖR TILLBAKA PENGARNA TILL {MYNDIGHET}', cost: { pp: 2 }, minHumor: -10, minKansla: 'arg', minLojal: -10, tip: 'Pengarna kommer tillbaka. Hennes blick på dig gör det inte.' },
      { text: 'BETALA FÖR TYSTNAD OCH FYLL PÅ BUDGETEN', cost: { money: 35 }, perm: { corruption: 1 }, minKorr: 10, minHumor: 15, tip: 'Myndigheten får sina pengar, hon får behålla sina. Ingen säger något.' },
      { text: 'SPARKA HENNE', cost: { pp: 3 }, mynBudget: -1, minAvgang: true, tip: 'Hon går. Pengarna går med henne, liksom protokollet.' },
      { text: 'ÅTALA HENNE FÖR TROLÖSHET MOT STATEN', demo: [5, 10], cost: { pp: 2 }, minAvslojad: true, minAvgang: true, perm: { corruption: -1 }, next: ['sab_rattegangen', null], tip: 'Pengarna fryses. Hela landet följer rättegången.' },
    ],
  },
  {
    id: 'sab_inlagget', icon: '\u{1F5A4}', weight: 2, cooldown: 1000, min: 'ungtjejdjup',
    title: 'INLÄGGET OM DIG',
    text: 'Din {post} {minister} har varit förtvivlad länge. I kväll lade hon ut ett långt inlägg med en svartvit bild: om en chef som «aldrig lyssnar», som skrattar åt henne på möten och som får henne att gråta på toaletten. Hon skriver inte ditt namn. Det behövs inte. Tvåhundratusen har delat det.',
    when: (c) => c.min.ungtjejdjup >= 1 && c.soc.users > 40 && c.day > 30,
    choices: [
      { text: 'RING HENNE OCH BE OM URSÄKT', temp: { approval: -1 }, minHumor: 40, minLojal: 15, tip: 'Hon tar bort inlägget själv. Hon lägger ut en ny bild, i färg.' },
      { text: 'GE HENNE LEDIGT TILLS HON MÅR BÄTTRE', temp: { approval: -1 }, minLedig: 21, minHumor: 20, tip: 'Inlägget ligger kvar. Hon kommer tillbaka efter tre veckor, starkare.' },
      { text: 'SVARA MED ETT INLÄGG OM ATT LYSSNA BÄTTRE', cost: { pp: 2 }, temp: { approval: 1 }, minHumor: 25, minLojal: 10, tip: 'Folk tycker att du tar det på rätt sätt. Hon gillar inlägget.' },
      { text: 'AVSKEDA HENNE', cost: { pp: 4 }, minAvgang: true, temp: { approval: -3 }, tip: 'Hon går. Inlägget får en fortsättning, och den delas ännu mer.' },
      { text: 'LÅT PLATTFORMEN TA BORT INLÄGGET', demo: [0, 4], temp: { statepower: 1, freedom: -1 }, minHumor: -20, minKansla: 'krankt', tip: 'Inlägget försvinner. Skärmdumparna gör det inte.' },
    ],
  },
  {
    id: 'sab_dagboken', icon: '\u{1F4D3}', weight: 2, cooldown: 1000, min: 'ungtjejdjup',
    title: '«JAG LÄSER UPP ALLT I RIKSDAGEN»',
    text: 'Din {post} {minister} är så sårad att hon har slutat äta lunch med de andra. I dag kom ett mejl: om du inte ber om ursäkt inför hela regeringen läser hon upp din privata dagbok från talarstolen på fredag. Hon har den. Du vet inte hur. Hon har redan bokat talartid och köpt en ny kavaj.',
    when: (c) => c.min.ungtjejdjup >= 1 && c.demo >= 2 && c.st.approval < 50 && c.day > 30,
    choices: [
      { text: 'SÄG ATT HON INTE VÅGAR', risk: { chance: 0.4,
        win: { text: 'Hon vågar inte. Dagboken kommer tillbaka med en lapp: «förlåt».', minHumor: 10, minLojal: 5 },
        lose: { text: 'Hon vågar. Hela riksdagen får höra om din rädsla för duvor.', temp: { approval: -3 }, minHumor: 20 } }, tip: 'Ett chansval. Hur sårad är hon egentligen?' },
      { text: 'GE HENNE LEDIGT OCH TA TILLBAKA DAGBOKEN', minLedig: 14, minHumor: 10, tip: 'Dagboken ligger på ditt skrivbord på måndag. Några sidor har hundöron.' },
      { text: 'BE OM URSÄKT INFÖR HELA REGERINGEN', cost: { pp: 2 }, minHumor: 40, minLojal: 15, tip: 'Det är det svåraste du gjort i år. Hon börjar gråta, och sedan du.' },
      { text: 'BETALA HENNE FÖR ATT GLÖMMA DAGBOKEN', cost: { money: 25 }, perm: { corruption: 1 }, minKorr: 15, tip: 'Hon tar pengarna. Hon glömmer ingenting.' },
      { text: 'HUSARREST ÖVER FREDAGEN', demo: [0, 4], temp: { statepower: 1, freedom: -1 }, minAvgang: true, tip: 'Fredagen passerar i tystnad. Kavajen hänger oanvänd.' },
    ],
  },

  // ===== FÖLJDERNA (kedjor) =====
  {
    id: 'sab_rattegangen', icon: '\u{2696}\u{FE0F}', chain: true,
    title: 'RÄTTEGÅNGEN',
    text: 'Rättegången mot din förra minister har börjat, och salen är full av journalister. Den åtalade har bytt taktik: nu berättar den om varför ilskan blev så stor, om möten där du aldrig lyssnade och om löften som bröts. Domaren lyssnar. Det gör hela landet också.',
    choices: [
      { text: 'LÅT RÄTTEN HA SIN GÅNG', temp: { approval: -1 }, perm: { corruption: -1 }, tip: 'Domen kommer om en månad. Ingen minns den. Alla minns vittnesmålet.' },
      { text: 'BE OM URSÄKT FÖR DINA EGNA MISSTAG', cost: { pp: 3 }, temp: { approval: 2 }, ind: { trustgov: 2 }, tip: 'Det är ovanligt att en ledare gör så. Folk lägger märke till det.' },
      { text: 'KOMMENTERA INTE RÄTTEGÅNGEN', temp: { approval: -2 }, tip: 'Tystnaden blir en egen rubrik i tre dagar.' },
    ],
  },
];
