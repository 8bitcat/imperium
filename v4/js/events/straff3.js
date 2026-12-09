// IMPERIUM V5.31 — STRAFFEN V3: HÄNDELSER OM DE NYA STRAFFARTERNA OCH BROTTEN (prefix st3_).
// Carl 12-09: «utöka straffen ännu mer, även för brott du ska sätta straff för, vilka straff du kan ge, för både
// dödstraffet men också annat.»
// Villkoren (sentencing.js sentCtx, se header i events.js):
//   c.sent.<straffart>        antal brott med straffarten (warn, fine, finehi, cond, tag, comm, youth, treat, house,
//                             shamelist, rights, pillory, psych, confisc, prison, deport, banish, labor, camp, reedu,
//                             corporal, exile, life, kin, death)
//   c.sent.camps              brott som döms till straffarbete, arbetsläger eller omskolningsläger
//   c.sent.soft / softUp      brott med ett milt straff (varning … husarrest) / av dem nya sedan start
//   c.sent.polHarsh           politiska brott som straffas hårdare än vid start
//   c.sent.reprieve/mass/fieldcourt   dödsdomar med uppskov / massavrättningar / fältståndsrätt
//   c.sent.fakeOn             falska nyheter är ett brott (bara under auktoritära lagar)
//   c.sent.offCrimes          brott som inte finns under lagarna · c.sent.careDay/revDay  vården/böterna per dag mot start
// Valen: straff: [mål, 'skarp' | 'mildra'] som förut, och straffTyp: [mål, straffart] = ett brott får en ny
// straffart om lagen och styret tillåter den. Ett mål som är en straffart kräver att when frågar c.sent.<straffart>.
// Många val har demo: [lo, hi] — fria länder och diktaturer svarar olika. Familjespel: inget våld beskrivs.
export const EVENTS = [
  // ======================= FOTBOJAN, VÅRDEN OCH DE MILDA STRAFFEN =======================
  {
    id: 'st3_fotboja_hackad', icon: '\u{1F4E1}', weight: 2, cooldown: 700, kind: 'trygghet', react: true,
    title: 'FOTBOJORNA HAR HACKATS',
    text: 'En sextonåring i {stad} har lagt ut en film om hur man lurar fotbojan att tro att man är hemma. På en vecka har tvåhundra dömda varit ute på stan när de skulle ha suttit i soffan. Kriminalvården medger att systemet är tio år gammalt.',
    when: (c) => c.sent.tag >= 1 && c.day > 30,
    choices: [
      { text: 'KÖP NYA FOTBOJOR', cost: { money: 300 }, temp: { safety: 2 }, ind: { feelsafe: 2 }, tip: 'Nya boxar, ny kryptering. Sextonåringen får jobb på leverantören.' },
      { text: 'FÄNGELSE I STÄLLET FÖR FOTBOJA', straffTyp: ['tag', 'prison'], temp: { safety: 1 }, ind: { prisonocc: 6 }, tip: 'Det ena brottet får fängelse igen. Cellerna fylls.' },
      { text: 'DET ÄR BARA EN FILM', temp: { safety: -2 }, griev: 4, tip: 'Filmen får en miljon visningar till.' },
    ],
  },
  {
    id: 'st3_fotboja_jobb', icon: '\u{1F4BC}', weight: 2, cooldown: 800, kind: 'ekonomi',
    title: 'FOTBOJAN GAV JOBBET TILLBAKA',
    text: 'En ny studie visar att de som fått fotboja i stället för fängelse har jobb två år senare tre gånger så ofta. De betalar skatt, försörjer sina barn och återfaller mer sällan. Kriminalvården vill använda fotbojan för fler brott.',
    when: (c) => c.sent.tag >= 1 && c.day > 90,
    choices: [
      { text: 'FOTBOJA FÖR BROTTET SOM FYLLER CELLERNA', straffTyp: ['fangelse', 'tag'], temp: { welfare: 1 }, ind: { prisonocc: -6 }, griev: 2, tip: 'Fler går hem med en box om foten. Några tycker att det är för snällt.' },
      { text: 'PRESENTERA STUDIEN I TV', cost: { pp: 4 }, temp: { approval: 2 }, tip: 'Siffror som alla förstår. Oppositionen hittar inget fel.' },
      { text: 'BRA SOM DET ÄR', temp: { welfare: 1 }, tip: 'Fotbojan stannar där den är.' },
    ],
  },
  {
    id: 'st3_overfullt', icon: '\u{1F6CF}\u{FE0F}', weight: 2, cooldown: 700, kind: 'trygghet',
    title: 'MADRASSER PÅ FÄNGELSEGOLVEN',
    text: 'Fängelserna är så fulla att fångar i {stad} sover på madrasser i korridoren. Vakterna går dubbla pass, besöken ställs in och bråken blir fler. Kriminalvårdens chef skriver att hon inte längre kan lova att någon är säker där inne.',
    when: (c) => c.sent.prisonRise >= 1.5 && c.day > 30,
    choices: [
      { text: 'BYGG ETT NYTT FÄNGELSE', cost: { money: 500 }, perm: { statepower: 1 }, ind: { prisonocc: -15, prisonviolence: -10 }, tip: 'Fyra år av betong. Det kostar — men alla får en säng.' },
      { text: 'FOTBOJA FÖR DE LINDRIGASTE BROTTEN', straffTyp: ['fangelse', 'tag'], ind: { prisonocc: -8 }, griev: 3, tip: 'Hundratals går hem i morgon. Grannarna undrar.' },
      { text: 'HYR PLATSER I ETT GRANNLAND', cost: { money: 250 }, ind: { prisonocc: -10 }, rel: 1, tip: 'Fångarna flyttar utomlands. Familjerna får resa långt för att hälsa på.' },
      { text: 'DE FÅR TRÄNGAS', temp: { welfare: -2 }, ind: { prisonviolence: 15 }, griev: 3, tip: 'Det går. Det går tills det inte går.' },
    ],
  },
  {
    id: 'st3_rymning', icon: '\u{1F3C3}', weight: 2, cooldown: 700, kind: 'trygghet', react: true,
    title: 'TRE FÅNGAR RYMDE FRÅN {STAD}',
    text: 'Tre fångar tog sig ut genom tvättstugan på anstalten i {stad} medan vakterna var för få för att se dem. Polisen spärrar vägarna och tidningarna har bilderna på förstasidan. Folk i området låser dörrarna mitt på dagen.',
    when: (c) => c.sent.prisonRise >= 1.25 && c.crimeRise > 1 && c.day > 40,
    choices: [
      { text: 'FLER VAKTER OCH NYA MURAR', cost: { money: 300 }, temp: { safety: 2, statepower: 1 }, ind: { feelsafe: 2 }, tip: 'Rymlingarna grips inom en vecka. Murarna blir två meter högre.' },
      { text: 'SKÄRP STRAFFET FÖR DET SOM FYLLER CELLERNA', straff: ['hardast', 'skarp'], temp: { approval: 1 }, ind: { prisonocc: 5 }, tip: 'Längre straff för att skrämma. Cellerna blir ännu fullare.' },
      { text: 'KORTARE STRAFF — FÄRRE FÅNGAR', straff: ['hardast', 'mildra'], ind: { prisonocc: -6 }, griev: 3, tip: 'Färre fångar, färre rymningar. Oppositionen kallar det kapitulation.' },
      { text: 'SKYLL PÅ FÖRRA REGERINGEN', temp: { approval: -1 }, ind: { feelsafe: -2 }, griev: 3, tip: 'Det köper några dagar.' },
    ],
  },
  {
    id: 'st3_ungdomsvard_lyckas', icon: '\u{1F9D2}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: 'ÅTTA AV TIO KOM ALDRIG TILLBAKA',
    text: 'Ungdomsvården har följt de unga som dömts till behandling och skola i stället för fängelse. Åtta av tio har inte begått något nytt brott på tre år. En av dem, en artonåring från {stad}, har just tagit studenten och tackar sin kontaktperson i lokaltidningen.',
    when: (c) => c.sent.youth >= 1 && c.day > 90,
    choices: [
      { text: 'BYGG UT UNGDOMSVÅRDEN', cost: { money: 250 }, perm: { welfare: 1 }, ind: { gangrecruit: -10 }, tip: 'Fler platser, fler kontaktpersoner. Gängen tappar sina springpojkar.' },
      { text: 'BJUD IN ARTONÅRINGEN TILL KANSLIET', cost: { pp: 4 }, temp: { approval: 2 }, tip: 'Fotot går runt hela landet. Mamman gråter i direktsändning.' },
      { text: 'FORTSÄTT SOM FÖRUT', temp: { welfare: 1 }, tip: 'Det fungerar. Ingen behöver ändra något.' },
    ],
  },
  {
    id: 'st3_ungdomshem_kaos', icon: '\u{1F6AA}', weight: 2, cooldown: 800, kind: 'trygghet', react: true,
    title: 'UNGDOMSHEMMET SOM INGEN STYR',
    text: 'På ett ungdomshem utanför {stad} har personalen sagt upp sig efter månader av hot och rymningar. Grannarna har sett ungdomar komma och gå som de vill, och en rapport visar att gängen rekryterar direkt utanför grinden.',
    when: (c) => c.sent.youth >= 1 && c.day > 40,
    choices: [
      { text: 'MER PERSONAL OCH LÅSTA AVDELNINGAR', cost: { money: 220 }, temp: { safety: 1 }, ind: { gangrecruit: -6 }, tip: 'Det blir lugnare. Det kostar som ett litet sjukhus.' },
      { text: 'FÄNGELSE FÖR DE ÄLDSTA I STÄLLET', straffTyp: ['youth', 'prison'], ind: { prisonocc: 4 }, griev: -3, tip: 'Hemmet töms på de äldsta. Kriminalvården får nya, unga fångar.' },
      { text: 'LÅT KOMMUNEN LÖSA DET', temp: { safety: -1 }, ind: { gangrecruit: 6 }, griev: 4, tip: 'Kommunen har inga pengar. Gängen har gott om tid.' },
    ],
  },
  {
    id: 'st3_behandling_resultat', icon: '\u{1FA7A}', weight: 2, cooldown: 800, kind: 'valfard',
    title: 'FÄRRE DÖR AV DROGER',
    text: 'Sedan narkotikabrott oftare döms till behandling har dödsfallen bland unga missbrukare minskat. Läkarna i {stad} säger att det är första gången på tio år som kurvan går nedåt. Men behandlingsplatserna räcker inte, och kön växer.',
    when: (c) => c.sent.treat >= 1 && c.day > 60,
    choices: [
      { text: 'FLER BEHANDLINGSPLATSER', cost: { money: 280 }, perm: { welfare: 1 }, ind: { drugdeaths: -12, druguse: -0.3 }, tip: 'Kön krymper. Fler hinner bli friska innan det är för sent.' },
      { text: 'KRÄV DROGTEST VARJE VECKA', cost: { pp: 5 }, temp: { statepower: 1 }, ind: { druguse: -0.2 }, tip: 'Den som slarvar får fängelse. Många sköter sig.' },
      { text: 'LÅT DET RULLA', temp: { welfare: 1 }, tip: 'Det går åt rätt håll, sakta.' },
    ],
  },
  {
    id: 'st3_behandling_kritik', icon: '\u{1F4E3}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: '«DE SLIPPER UNDAN MED BEHANDLING»',
    text: 'En kvällstidning har följt en langare som dömdes till behandling och sedan sålde vidare på kliniken. Rubriken «Straffet blev en spa-vistelse» har fått brottsoffrens förening att kräva fängelse igen. Läkarna säger att ett fall inte är hela sanningen.',
    when: (c) => c.sent.treat >= 1 && c.crimeRise > 1.02 && c.day > 40,
    choices: [
      { text: 'FÄNGELSE IGEN FÖR BROTTET', straffTyp: ['treat', 'prison'], temp: { approval: 1 }, ind: { prisonocc: 4, drugdeaths: 5 }, tip: 'Tidningen får sin seger. Läkarna varnar för fler dödsfall.' },
      { text: 'SKÄRP KONTROLLEN PÅ KLINIKERNA', cost: { money: 120 }, temp: { safety: 1 }, tip: 'Kameror och fler drogtester. Langaren grips en andra gång.' },
      { text: 'FÖRSVARA BEHANDLINGEN', temp: { approval: -1 }, griev: 3, tip: 'Du har siffrorna. Tidningen har en bättre historia.' },
    ],
  },
  {
    id: 'st3_samhallstjanst', icon: '\u{1F9F9}', weight: 2, cooldown: 800, kind: 'valfard',
    title: 'DÖMDA MÅLADE OM SKOLAN',
    text: 'Fyrtio dömda har gjort sin samhällstjänst på en nedgången skola i {stad}. På ett halvår har de målat om klassrummen, byggt en ny skolgård och lagat taket. Rektorn säger att eleverna aldrig haft det så fint — och flera av de dömda vill fortsätta som volontärer.',
    when: (c) => c.sent.comm >= 1 && c.day > 50,
    choices: [
      { text: 'SAMHÄLLSTJÄNST FÖR FLER BROTT', straffTyp: ['fangelse', 'comm'], temp: { welfare: 1 }, ind: { prisonocc: -5 }, griev: 2, tip: 'Fler penslar, färre celler. Några tycker att det är för snällt.' },
      { text: 'INVIG SKOLGÅRDEN SJÄLV', cost: { pp: 3 }, temp: { approval: 2 }, tip: 'Du klipper bandet. De dömda står längst bak och ler.' },
      { text: 'BRA JOBBAT', temp: { qol: 1 }, tip: 'Skolan är fin. Livet går vidare.' },
    ],
  },
  {
    id: 'st3_miljonarboter', icon: '\u{1F9FE}', weight: 2, cooldown: 800, kind: 'skatt',
    title: 'MILJONÄREN FICK BÖTER SOM EN VILLA',
    text: 'En av landets rikaste män körde i dubbla hastigheten förbi en skola. Eftersom böterna räknas på inkomst och förmögenhet blev notan lika stor som en villa. Halva landet jublar, och hans advokater säger att han funderar på att flytta utomlands.',
    when: (c) => c.sent.finehi >= 1 && c.day > 20,
    choices: [
      { text: 'HYLLA DOMEN: LAGEN ÄR LIKA FÖR ALLA', temp: { approval: 2, income: -1 }, griev: -2, tip: 'Folket gillar det. Några förmögna bokar flyttfirma.' },
      { text: 'SÄTT ETT TAK PÅ BÖTERNA', straffTyp: ['finehi', 'fine'], temp: { income: 1, approval: -1 }, tip: 'De rika andas ut. Statskassan får mindre.' },
      { text: 'ERBJUD HONOM ATT SKÄNKA TILL SKOLAN', cost: { pp: 5 }, temp: { welfare: 1, approval: 1 }, tip: 'Han betalar böterna och en ny idrottshall. Alla är nöjda.' },
    ],
  },
  {
    id: 'st3_obetalda_boter', icon: '\u{1F4B5}', weight: 2, cooldown: 800, kind: 'ekonomi',
    title: 'MILJARDER I OBETALDA BÖTER',
    text: 'Riksrevisionen har räknat ut att nästan hälften av alla böter aldrig betalas. Den som inte har pengar får påminnelse efter påminnelse, och den som har pengar har ofta en bra advokat. «Böterna är ett straff bara för de ärliga», skriver en ledarsida.',
    when: (c) => c.sent.fine >= 5 && c.day > 60,
    choices: [
      { text: 'MER PENGAR TILL INDRIVNINGEN', cost: { money: 150 }, res: { money: 300 }, temp: { statepower: 1 }, tip: 'Kronofogden anställer. Pengarna börjar komma in.' },
      { text: 'OBETALDA BÖTER BLIR FÄNGELSE', straff: ['fine', 'skarp'], ind: { prisonocc: 4 }, griev: 3, tip: 'De fattiga hamnar i cell. De rika betalar.' },
      { text: 'SKRIV AV DE GAMLA SKULDERNA', temp: { approval: -1 }, griev: 2, tip: 'Ett rent bord. Den som betalade känner sig lurad.' },
    ],
  },
  {
    id: 'st3_bara_varning', icon: '\u{261D}\u{FE0F}', weight: 2, cooldown: 700, kind: 'trygghet', react: true,
    title: 'BARA EN VARNING — FÖR TJUGONDE GÅNGEN',
    text: 'En ung man i {stad} har gripits för snatteri och skadegörelse tjugo gånger det senaste året. Varje gång har han fått en varning. Butiksägarna på hans gata har satt upp en lapp i fönstren: «Här skyddar ingen oss.»',
    when: (c) => c.sent.warn >= 1 && c.crimeRise > 1.04 && c.day > 30,
    choices: [
      { text: 'SKÄRP STRAFFET', straff: ['warn', 'skarp'], temp: { safety: 1, approval: 1 }, griev: -3, tip: 'Nästa gång blir det böter. Butiksägarna tar ner lapparna.' },
      { text: 'UNGDOMSVÅRD FÖR DE UNGA', straffTyp: ['warn', 'youth'], cost: { money: 100 }, temp: { welfare: 1 }, tip: 'Han får en kontaktperson och en plats i en verkstad.' },
      { text: 'VARNINGAR FUNGERAR FÖR DE FLESTA', temp: { safety: -1 }, griev: 4, tip: 'Statistiken håller med dig. Butiksägarna gör det inte.' },
    ],
  },
  {
    id: 'st3_skamlistan', icon: '\u{1F4CB}', weight: 2, cooldown: 800, kind: 'frihet', react: true,
    title: 'SKAMLISTAN PEKADE UT FEL MAN',
    text: 'En lärare i {stad} har fått sin bil nedklottrad och sina fönster sönderslagna. Han har samma namn som en dömd man på den offentliga skamlistan — men är en helt annan person. Nu vill han att staten tar ansvar, och hans elever har startat en insamling.',
    when: (c) => c.sent.shamelist >= 1 && c.day > 20,
    choices: [
      { text: 'STÄNG SKAMLISTAN', straffTyp: ['shamelist', 'cond'], temp: { freedom: 1 }, griev: -3, tip: 'Listan försvinner från nätet. Läraren får en ursäkt och en ny bil.' },
      { text: 'BARA POLISEN FÅR SE LISTAN', cost: { pp: 6 }, temp: { freedom: 1 }, tip: 'Listan finns kvar, men grannarna kan inte längre söka.' },
      { text: 'LISTAN STÅR KVAR', temp: { safety: 1, freedom: -1 }, griev: 4, tip: 'Läraren byter namn. Det blir inte den sista förväxlingen.' },
    ],
  },
  {
    id: 'st3_rostratten', icon: '\u{1F5F3}\u{FE0F}', weight: 2, cooldown: 800, kind: 'frihet',
    title: 'TIOTUSENTALS FÅR INTE RÖSTA',
    text: 'Inför valet har det blivit tydligt hur många som förlorat rösträtten efter en dom. I vissa stadsdelar i {stad} är det var tionde vuxen. Oppositionen säger att regeringen väljer sina väljare, och utländska valobservatörer ställer frågor.',
    when: (c) => c.sent.rights >= 1 && c.day > 60,
    choices: [
      { text: 'GE DEM RÖSTRÄTTEN TILLBAKA', straffTyp: ['rights', 'cond'], rel: 3, ind: { turnout: 2 }, griev: -4, tip: 'De dömda får rösta igen. Oppositionen tar åt sig äran.' },
      { text: 'BARA FÖR DE GROVASTE BROTTEN', cost: { pp: 8 }, ind: { turnout: 1 }, rel: 1, tip: 'En kompromiss. Ingen jublar, ingen protesterar högt.' },
      { text: 'DEN SOM BRYTER MOT LAGEN ÄR INTE MED', demo: [0, 6], temp: { statepower: 1 }, ind: { turnout: -2 }, rel: -3, griev: 4, tip: 'Valet blir lugnare. Det blir också mindre värt.' },
      { text: 'LÅT HÖGSTA DOMSTOLEN AVGÖRA', demo: [6, 10], temp: { approval: -1 }, ind: { trustgov: 2 }, tip: 'Domstolen tar god tid på sig. Under tiden pratar alla om saken.' },
    ],
  },
  {
    id: 'st3_utvisad_pappa', icon: '\u{1F6C2}', weight: 2, cooldown: 800, kind: 'migration', react: true,
    title: 'PAPPAN UTVISADES — BARNEN BLEV KVAR',
    text: 'En pappa i {stad} sattes på ett plan efter en dom för ett lindrigt brott. Hans tre barn, födda här, står kvar med sin mamma. Grannarna har samlat in namn, och barnens lärare säger i radio att de inte förstår vad de har gjort för fel.',
    when: (c) => c.sent.banish >= 1 && c.day > 30,
    choices: [
      { text: 'INGEN UTVISNING FÖR FÖRÄLDRAR TILL SMÅ BARN', straffTyp: ['banish', 'prison'], temp: { integration: 1 }, rel: 2, griev: -3, tip: 'Pappan får komma tillbaka och sitta av sitt straff här.' },
      { text: 'PRÖVA FALLET IGEN', cost: { pp: 6 }, temp: { approval: 1 }, tip: 'En ny dom om ett halvår. Familjen väntar.' },
      { text: 'LAGEN GÄLLER ALLA', temp: { statepower: 1, integration: -1 }, ind: { xenophobia: 1 }, griev: 4, tip: 'Barnen växer upp med en pappa på video.' },
    ],
  },
  {
    id: 'st3_villan_forskola', icon: '\u{1F3E1}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'GÄNGLEDARENS VILLA BLEV FÖRSKOLA',
    text: 'Villan som en gängledare byggde med pengar från knarket har konfiskerats. I dag öppnar den som förskola, och barnen leker vid den gamla poolen som blivit sandlåda. Gängen i {stad} sägs vara mer rädda för att förlora sina hus än för fängelset.',
    when: (c) => c.sent.confisc >= 1 && c.day > 40,
    choices: [
      { text: 'SÄLJ DET KONFISKERADE TILL STATSKASSAN', res: { money: 400 }, temp: { statepower: 1 }, tip: 'Klubbslaget faller. Kassan får ett tillskott.' },
      { text: 'GE HUSEN TILL KOMMUNERNA', temp: { welfare: 1, approval: 2 }, ind: { gangs: -5 }, tip: 'Fritidsgårdar och förskolor i gängens gamla hus. Ett budskap.' },
      { text: 'BEHÅLL HUSEN SOM STATLIGA KONTOR', temp: { statepower: 1, corruption: 1 }, tip: 'Ministrarna får fina tjänsterum. Folk lägger märke till det.' },
    ],
  },
  {
    id: 'st3_konfiskerat_fel', icon: '\u{1F4B8}', weight: 2, cooldown: 900, kind: 'frihet', react: true,
    title: 'FEL FAMILJ FICK SITT HUS TAGET',
    text: 'Polisen konfiskerade huset för en familj i {stad} eftersom sonen dömts för penningtvätt. Nu visar det sig att huset köptes av farföräldrarna långt innan. Familjen bor på ett vandrarhem, och historien har gått runt i hela landet.',
    when: (c) => c.sent.confisc >= 1 && c.day > 50,
    choices: [
      { text: 'GE TILLBAKA HUSET OCH BE OM URSÄKT', cost: { money: 150 }, temp: { approval: 2, freedom: 1 }, tip: 'Familjen flyttar hem. Polisen får nya regler.' },
      { text: 'BARA KONFISKERING EFTER EN EGEN RÄTTEGÅNG', straffTyp: ['confisc', 'finehi'], temp: { freedom: 1 }, ind: { gangs: 2 }, tip: 'Rättssäkrare. Gängen andas ut lite.' },
      { text: 'HUSET STANNAR HOS STATEN', demo: [0, 5], temp: { statepower: 1, approval: -1 }, griev: 4, tip: 'Ingen domstol frågar. Alla andra familjer i landet förstår vinken.' },
      { text: 'LÅT FAMILJEN ÖVERKLAGA', demo: [5, 10], temp: { approval: -1 }, ind: { trustgov: -2 }, tip: 'Det tar ett år. Familjen bor kvar på vandrarhemmet.' },
    ],
  },
  // ======================= LÄGREN OCH DE HÅRDA STRAFFEN =======================
  {
    id: 'st3_lagervaror_bojkott', icon: '\u{1F3ED}', weight: 2, cooldown: 800, kind: 'ekonomi',
    title: 'OMVÄRLDEN BOJKOTTAR LÄGRENS VAROR',
    text: 'Tre stora klädföretag har upptäckt att deras leverantörer köper bomull och tyg som tillverkats i {rike}s arbetsläger. Företagen bryter alla kontrakt, och flera länder förbjuder import av varor som kan ha gjorts av fångar.',
    when: (c) => c.sent.camp >= 1 && c.day > 30,
    choices: [
      { text: 'STÄNG ARBETSLÄGREN', straffTyp: ['camp', 'prison'], rel: 6, temp: { factory: -1 }, radsla: -5, tip: 'Lägren töms och fångarna flyttas till vanliga fängelser. Kontrakten kommer tillbaka.' },
      { text: 'LÅT FÖRETAGEN INSPEKTERA FABRIKERNA', cost: { pp: 8 }, rel: 2, temp: { factory: -1 }, tip: 'Inspektörerna ser det de får se. Några kontrakt räddas.' },
      { text: 'SÄLJ TILL ANDRA KÖPARE', temp: { income: -2 }, rel: -3, tip: 'Det finns alltid köpare. De betalar bara mindre.' },
    ],
  },
  {
    id: 'st3_rymling_tv', icon: '\u{1F4FA}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'EN RYMLING BERÄTTAR I UTLÄNDSK TV',
    text: 'En kvinna som tog sig ut ur ett av {rike}s läger har intervjuats i en stor utländsk tv-kanal. Hon berättar lugnt om sexton timmars arbetsdagar och om att aldrig få skriva hem. Intervjun har setts av hundratals miljoner, och ambassadörer kallas upp.',
    when: (c) => c.sent.camps >= 1 && c.day > 40,
    choices: [
      { text: 'BJUD IN OBSERVATÖRER', cost: { pp: 10 }, rel: 6, radsla: -4, temp: { statepower: -1 }, tip: 'Observatörerna får se lägren. Deras rapport är försiktig — men den finns.' },
      { text: 'KALLA HENNE EN LÖGNERSKA', rel: -4, temp: { statepower: 1 }, ind: { pressfree: -2 }, tip: 'Statens tv visar en annan intervju. Ingen utomlands tror på den.' },
      { text: 'STÄNG GRÄNSEN HÅRDARE', temp: { freedom: -2, statepower: 1 }, radsla: 5, rel: -3, griev: 4, tip: 'Ingen fler tar sig ut. Ingen vet heller vad som händer där.' },
    ],
  },
  {
    id: 'st3_hem_fran_lagret', icon: '\u{1F3DA}\u{FE0F}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'DE FÖRSTA KOMMER HEM FRÅN LÄGREN',
    text: 'De första som dömts till omskolning har släppts. Grannarna i {stad} säger att de är artiga och tysta — alldeles för tysta. En man som var känd för sina skämt har inte sagt ett ord sedan han kom hem. Hans dotter undrar om pappa någonsin blir sig själv igen.',
    when: (c) => c.sent.reedu >= 1 && c.day > 60,
    choices: [
      { text: 'AMNESTI FÖR DE SOM ÄR KVAR', straff: ['reedu', 'mildra'], rel: 5, radsla: -6, temp: { statepower: -1 }, tip: 'Lägren töms. Familjerna får tillbaka sina — så gott det går.' },
      { text: 'VISA UPP DE OMVÄNDA I TV', cost: { pp: 6 }, temp: { ideopower: 2 }, rel: -2, radsla: 2, tip: 'De läser upp sina tal. Tittarna ser något annat än partiet tror.' },
      { text: 'TYSTNAD', radsla: 3, temp: { qol: -1 }, tip: 'Ingen frågar. Alla vet.' },
    ],
  },
  {
    id: 'st3_fn_inspektion', icon: '\u{1F310}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'FN VILL INSPEKTERA LÄGREN',
    text: 'FN:s råd för mänskliga rättigheter har röstat för att skicka inspektörer till {rike}s läger. Om regeringen säger nej väntar sanktioner från flera av de största handelspartnerna. Grannlandet {granne} erbjuder sig att medla.',
    when: (c) => c.sent.camps >= 1 && c.sent.shame >= 4 && c.day > 30,
    choices: [
      { text: 'SLÄPP IN INSPEKTÖRERNA', cost: { pp: 12 }, rel: 8, radsla: -4, temp: { statepower: -1 }, tip: 'Inspektörerna ser allt. Rapporten är hård, men dörren är öppen.' },
      { text: 'VISA ETT MODELLÄGER', cost: { money: 200 }, rel: 2, tip: 'Nymålade väggar och ett bibliotek. Inspektörerna är inte dumma.' },
      { text: 'NEJ — DET ÄR VÅR SAK', rel: -7, temp: { statepower: 1, ideopower: 1 }, tip: 'Sanktionerna kommer. Lägren står kvar.' },
    ],
  },
  {
    id: 'st3_ambassadprotester', icon: '\u{1F4E2}', weight: 2, cooldown: 800, kind: 'identitet',
    title: 'PROTESTER UTANFÖR VÅRA AMBASSADER',
    text: 'I tolv huvudstäder står demonstranter utanför {rike}s ambassader med plakat mot de nya straffen. Diplomaterna rapporterar att de inte längre blir inbjudna till mottagningar, och ett stort idrottsevenemang som skulle hållas i {huvudstad} har flyttats.',
    when: (c) => c.sent.shame >= 6 && c.day > 30,
    choices: [
      { text: 'MILDRA DET STRÄNGASTE STRAFFET', straff: ['hardast', 'mildra'], rel: 5, temp: { approval: -1 }, tip: 'Ett steg tillbaka. Plakaten blir färre.' },
      { text: 'SKICKA UT MINISTRAR SOM FÖRKLARAR', cost: { pp: 8 }, rel: 2, tip: 'Några lyssnar. Mottagningarna är fortfarande tomma.' },
      { text: 'KALLA HEM AMBASSADÖRERNA', demo: [0, 6], rel: -5, temp: { ideopower: 2, statepower: 1 }, idn: { pride: 2 }, tip: 'Stolt och ensam. Folket hemma hör bara stoltheten.' },
      { text: 'DEMONSTRATIONSRÄTTEN GÄLLER DÄR OCKSÅ', demo: [6, 10], temp: { approval: -1 }, rel: 1, tip: 'Du tar det med ro. Pressen hemma undrar om du bryr dig.' },
    ],
  },
  // ======================= DOMARNA, BENÅDNINGARNA OCH DE FELAKTIGT DÖMDA =======================
  {
    id: 'st3_mammans_kampanj', icon: '\u{1F49B}', weight: 2, cooldown: 900, kind: 'frihet', react: true,
    title: 'EN MAMMAS KAMPANJ FÖR SIN SON',
    text: 'En mamma i {stad} har stått utanför domstolen varje dag i ett år. Hennes son dömdes till ett av de nya, hårda straffen för ett brott hon säger att han begick som tonåring. Hon har samlat en halv miljon namn, och kändisar har börjat bära gula band.',
    when: (c) => c.sent.harsher >= 2 && c.day > 60,
    choices: [
      { text: 'TA EMOT HENNE OCH MILDRA STRAFFET', straff: ['hardast', 'mildra'], temp: { approval: 2 }, griev: -4, tip: 'Hon gråter i trappan. Brottsoffrens förening är rasande.' },
      { text: 'BENÅDA SONEN — MEN BARA HAN', cost: { pp: 10 }, temp: { approval: 1 }, tip: 'En nåd i taget. Nästa mamma står redan utanför domstolen.' },
      { text: 'FÖRBJUD DE GULA BANDEN', demo: [0, 5], temp: { freedom: -2, statepower: 1 }, radsla: 4, rel: -3, griev: 5, tip: 'Banden försvinner från gatorna. De dyker upp på nätet i stället.' },
      { text: 'DOMSTOLARNA ÄR FRIA', demo: [5, 10], temp: { approval: -1 }, griev: 2, tip: 'Du har rätt i princip. Kampanjen fortsätter.' },
    ],
  },
  {
    id: 'st3_oskyldig', icon: '\u{1F9EC}', weight: 2, cooldown: 900, kind: 'frihet', react: true,
    title: 'OSKYLDIG EFTER SJU ÅR I FÄNGELSE',
    text: 'En ny DNA-analys visar att en man från {stad} som suttit i fängelse i sju år aldrig begick brottet. Han släpps i dag med en plastpåse med sina saker. Han säger lugnt till journalisterna att han bara vill träffa sin dotter, som var fem när han fördes bort.',
    when: (c) => (c.sent.harsher >= 2 || c.sent.life >= 2) && c.sent.prison >= 3 && c.day > 200,
    choices: [
      { text: 'SKADESTÅND OCH EN URSÄKT FRÅN STATEN', cost: { money: 200 }, temp: { approval: 2 }, ind: { policetrust: 2 }, tip: 'Han får pengarna och en handskakning. Åren får han aldrig tillbaka.' },
      { text: 'EN KOMMISSION SOM GRANSKAR GAMLA DOMAR', cost: { pp: 10 }, temp: { freedom: 1 }, ind: { trustgov: 3 }, tip: 'Kommissionen hittar fyra fall till. Domstolarna blir försiktigare.' },
      { text: 'TYSTA NER FALLET', demo: [0, 4.5], temp: { statepower: 1 }, ind: { pressfree: -3, policetrust: -3 }, griev: 5, tip: 'Tidningarna skriver inget. Alla vet ändå.' },
      { text: 'SÄG ATT SYSTEMET FUNGERADE TILL SLUT', temp: { approval: -2 }, ind: { policetrust: -2 }, griev: 3, tip: 'Formellt sant. Det låter inte så i en tv-intervju.' },
    ],
  },
  {
    id: 'st3_oskyldigt_dodsdomd', icon: '\u{1F56F}\u{FE0F}', weight: 1, cooldown: 1200, kind: 'frihet', rare: true, react: true,
    title: 'DEN DÖDSDÖMDE VAR OSKYLDIG',
    text: 'Ett vittne har erkänt att hon ljög i rätten för tio år sedan. Mannen som dömdes till döden på hennes vittnesmål kan inte få upprättelse — domen är redan verkställd. Hans syster har bett om en enda sak: att det aldrig ska hända någon annan.',
    when: (c) => c.sent.death >= 1 && c.day > 120,
    choices: [
      { text: 'INFÖR ETT STOPP FÖR DÖDSSTRAFFET', law: ['death_penalty', 'moratorium'], rel: 8, temp: { statepower: -1 }, tip: 'Inga fler avrättningar tills vidare. Systern tackar dig i ett brev.' },
      { text: 'AVSKAFFA DÖDEN FÖR ETT AV BROTTEN', straff: ['dod', 'mildra'], rel: 4, tip: 'Ett steg. Systern säger att det inte räcker.' },
      { text: 'STÖD TILL FAMILJEN OCH EN MINNESPLATS', cost: { money: 150 }, rel: 2, temp: { approval: 1 }, tip: 'En sten med hans namn. Lagen står kvar.' },
      { text: 'ETT FEL PÅ TIO ÅR ÄR ETT BRA RESULTAT', rel: -6, ind: { trustgov: -5 }, griev: 6, tip: 'Det sägs i en tv-intervju. Det glöms aldrig.' },
    ],
  },
  {
    id: 'st3_benadning_nationaldag', icon: '\u{1F54A}\u{FE0F}', weight: 2, cooldown: 900, kind: 'identitet',
    title: 'BENÅDNING INFÖR NATIONALDAGEN',
    text: 'Enligt en gammal tradition kan ledaren benåda fångar inför nationaldagen. Kyrkorna och de anhörigas förening har skickat in en lista med tusen namn: gamla, sjuka och de som suttit längst för små brott. Brottsoffrens förening har skickat in en egen lista — över dem som aldrig får släppas.',
    when: (c) => c.sent.prison >= 5 && c.day > 100,
    choices: [
      { text: 'BENÅDA HELA LISTAN', ind: { prisonocc: -6 }, temp: { approval: 1 }, idn: { pride: 1 }, griev: 3, tip: 'Tusen familjer firar. Brottsoffrens förening firar inte.' },
      { text: 'BARA DE GAMLA OCH SJUKA', cost: { pp: 4 }, temp: { welfare: 1, approval: 1 }, ind: { prisonocc: -2 }, tip: 'Ett hundratal släpps. Ingen protesterar.' },
      { text: 'INGA BENÅDNINGAR I ÅR', temp: { statepower: 1 }, tip: 'Traditionen bryts. Kyrkorna skriver ett bekymrat brev.' },
    ],
  },
  {
    id: 'st3_politiska_fangar', icon: '\u{26D3}\u{FE0F}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'VÄRLDEN KRÄVER: FRIGE FÅNGARNA',
    text: 'En lista med namnen på {rike}s politiska fångar läses upp i parlament i hela världen. Där finns en poet, två studenter och en pensionerad lärare som skämtade om ledaren på ett kafé. Handelspartnerna antyder att avtalen kan hänga på svaret.',
    when: (c) => c.sent.polHarsh >= 1 && c.day > 40,
    choices: [
      { text: 'FRIGE DEM OCH MILDRA STRAFFET', straff: ['hardast', 'mildra'], rel: 8, radsla: -5, temp: { statepower: -1 }, tip: 'Poeten skriver en dikt om friheten. Den blir en hit.' },
      { text: 'BYT DEM MOT ETT HANDELSAVTAL', cost: { pp: 10 }, rel: 4, temp: { income: 1 }, tip: 'Fångarna flygs ut. Folket undrar vad de var värda.' },
      { text: 'DE ÄR BROTTSLINGAR, INGA FÅNGAR', demo: [0, 6], rel: -5, temp: { statepower: 1 }, radsla: 3, tip: 'Listan blir längre. Ingen vågar skämta på kaféer längre.' },
      { text: 'HÄNVISA TILL DOMSTOLARNA', demo: [6, 10], temp: { approval: -1 }, rel: -1, tip: 'Ett fritt land kan inte ha politiska fångar, säger du. Världen ser listan.' },
    ],
  },
  {
    id: 'st3_journalist_domd', icon: '\u{1F4F0}', weight: 2, cooldown: 800, kind: 'frihet', react: true,
    title: 'JOURNALIST DÖMD FÖR FALSKA NYHETER',
    text: 'En reporter som skrev om fusk i ett statligt bygge har dömts enligt lagen om falska nyheter. Bygget har senare rasat ihop av sig självt, utan att någon skadades — precis som hon skrev. Utländska tidningar sätter hennes bild på förstasidan.',
    when: (c) => c.sent.fakeOn >= 1 && c.day > 30,
    choices: [
      { text: 'BENÅDA HENNE OCH MILDRA LAGEN', straff: ['fakenews', 'mildra'], rel: 4, ind: { pressfree: 4 }, radsla: -4, tip: 'Hon går ut ur rätten med blommor. Andra journalister börjar skriva igen.' },
      { text: 'LÅT DOMEN STÅ', rel: -3, ind: { pressfree: -3 }, radsla: 3, tip: 'Lagen är lagen. Redaktionerna drar en djup suck.' },
      { text: 'SKÄRP STRAFFET FÖR FALSKA NYHETER', straff: ['fakenews', 'skarp'], rel: -5, ind: { pressfree: -5 }, radsla: 6, griev: 5, tip: 'Nu vågar ingen skriva om byggen alls.' },
    ],
  },
  {
    id: 'st3_satirsidan', icon: '\u{1F3AD}', weight: 2, cooldown: 800, kind: 'frihet',
    title: 'SATIRSIDAN STÄNGD — VAR DET ETT SKÄMT?',
    text: 'Landets populäraste humorsajt har stängts efter en artikel om att ministrarna ska få guldtoaletter. Åklagaren kallar det falska nyheter. Redaktörerna säger att det var ett skämt, och att alla förstod det. Unga människor har börjat dela gamla avsnitt som en protest.',
    when: (c) => c.sent.fakeOn >= 1 && c.day > 20,
    choices: [
      { text: 'SATIR ÄR INGA FALSKA NYHETER', straff: ['fakenews', 'mildra'], temp: { freedom: 2, approval: 1 }, radsla: -3, tip: 'Sajten öppnar igen. Första artikeln handlar om dig — vänligt.' },
      { text: 'STÄNG DEN — MEN UTAN STRAFF', cost: { pp: 5 }, temp: { freedom: -1 }, tip: 'En mellanväg som ingen gillar.' },
      { text: 'ÅTALA REDAKTÖRERNA', temp: { freedom: -2, statepower: 1 }, radsla: 5, ind: { pressfree: -3 }, griev: 4, tip: 'Rättegången blir landets roligaste föreställning. Det är inte meningen.' },
    ],
  },
  // ======================= DE NYA BROTTEN =======================
  {
    id: 'st3_valfusk', icon: '\u{1F5F3}\u{FE0F}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'VALFUSKARE DÖMDA I {STAD}',
    text: 'Tre lokalpolitiker i {stad} har dömts för att ha köpt röster med matkassar och fyllt i poströster åt äldre på ett boende. Valet där ska göras om. Debattörer frågar hur mycket som aldrig upptäcks — och om straffen räcker.',
    when: (c) => c.demo >= 3 && c.day > 100 && c.poll < 52,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR VALFUSK', straff: ['electionfraud', 'skarp'], ind: { trustgov: 3, turnout: 1 }, griev: -2, tip: 'Den som fuskar ska förlora mer än valet.' },
      { text: 'EN NY OBEROENDE VALMYNDIGHET', cost: { money: 200 }, ind: { trustgov: 4 }, temp: { statepower: -1 }, tip: 'Valet blir säkrare. Partierna förlorar lite makt över det.' },
      { text: 'TYSTA NER RÄTTEGÅNGEN', demo: [0, 6], ind: { trustgov: -4, pressfree: -2 }, temp: { stability: -1 }, griev: 3, tip: 'Inget syns. Allt misstänks.' },
      { text: 'DET VAR TRE ÄPPLEN I EN STOR KORG', demo: [6, 10], ind: { trustgov: -2 }, tip: 'Folket hoppas att du har rätt.' },
    ],
  },
  {
    id: 'st3_spionbyte', icon: '\u{1F575}\u{FE0F}', weight: 2, cooldown: 1000, kind: 'forsvar',
    title: 'ERBJUDANDE: BYT SPIONEN MOT VÅRA',
    text: 'En dömd spion har suttit i {rike}s fängelse i tre år. Nu erbjuder {granne} att byta honom mot två av våra medborgare som sitter där, dömda för något de säger att de aldrig gjort. Familjerna har slagit läger utanför regeringsbyggnaden.',
    when: (c) => (c.coldWar || c.sent.harsher >= 1) && c.day > 120,
    choices: [
      { text: 'BYT — VI VILL HA HEM VÅRA', rel: 4, temp: { approval: 2, milpower: -1 }, tip: 'Flygplatsen fylls av blommor. Spionen vinkar från andra sidan.' },
      { text: 'SKÄRP STRAFFET FÖR SPIONERI', straff: ['espionage', 'skarp'], temp: { milpower: 1, statepower: 1 }, ind: { pressfree: -2 }, rel: -2, tip: 'Spionerna ska veta vad de riskerar. Familjerna får vänta.' },
      { text: 'VI FÖRHANDLAR INTE', temp: { statepower: 1, approval: -2 }, rel: -3, griev: 3, tip: 'Principfast. Familjerna packar inte ihop tälten.' },
    ],
  },
  {
    id: 'st3_desertorer', icon: '\u{1FA96}', weight: 2, cooldown: 700, kind: 'forsvar', react: true,
    title: 'SOLDATER LÄMNAR SINA FÖRBAND',
    text: 'Hundratals soldater har lämnat sina förband och tagit sig hem. De flesta är unga och har inte sovit ordentligt på veckor. Generalerna kräver hårda straff för att stoppa flykten, medan mammorna i {stad} kräver att deras söner får komma hem för gott.',
    when: (c) => c.atWar && c.day > 30,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR DESERTERING', straff: ['desertion', 'skarp'], temp: { readiness: 2, approval: -2 }, griev: 4, tip: 'Flykten bromsas. Stämningen i förbanden blir tyngre.' },
      { text: 'AMNESTI FÖR DEN SOM ÅTERVÄNDER', cost: { pp: 6 }, temp: { manpower: 2, approval: 1 }, tip: 'Många kommer tillbaka. Generalerna muttrar.' },
      { text: 'LEDIGHET OCH BÄTTRE MAT', cost: { money: 250 }, temp: { readiness: 1, milpower: 1 }, tip: 'Det enklaste sättet att få soldater att stanna.' },
      { text: 'STÄLL DEM INFÖR MILITÄRDOMSTOL', demo: [0, 5], temp: { readiness: 1 }, radsla: 5, griev: 5, tip: 'Ingen fler lämnar. Ingen vågar heller säga vad de tycker om kriget.' },
    ],
  },
  {
    id: 'st3_tjuvjakt', icon: '\u{1F98F}', weight: 2, cooldown: 900, kind: 'miljo',
    title: 'DEN SISTA NOSHÖRNINGEN I PARKEN',
    text: 'Tjuvjägare har tagit den sista noshörningen i nationalparken utanför {stad}. Hornet säljs utomlands för mer än guld. Parkvakterna är för få och för dåligt betalda, och de stora reseföretagen funderar på att stryka parken ur katalogen.',
    when: (c) => c.day > 80 && c.st.qol < 15 && c.st.corruption > 0,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR TJUVJAKT', straff: ['poaching', 'skarp'], ind: { tourists: 4 }, temp: { statepower: 1 }, tip: 'Tjuvjägarna vet nu vad de riskerar.' },
      { text: 'FLER OCH BÄTTRE BETALDA PARKVAKTER', cost: { money: 200 }, ind: { tourists: 6 }, temp: { qol: 1 }, tip: 'Vakterna får jeepar och drönare. Djuren får lugn.' },
      { text: 'DJUR ÄR INTE VIKTIGAST NU', ind: { tourists: -8 }, temp: { approval: -1 }, tip: 'Reseföretagen stryker parken. Turisterna åker någon annanstans.' },
    ],
  },
  {
    id: 'st3_manniskohandel', icon: '\u{1F513}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'FYRTIO MÄNNISKOR BEFRIADE UR ETT LAGER',
    text: 'Polisen har hittat fyrtio människor som tvingats arbeta utan lön i ett lager utanför {stad}. De hade fått sina pass tagna och trodde att de var skyldiga pengar för resan hit. Ägaren till lagret har rest utomlands.',
    when: (c) => c.day > 60 && (c.ind.trafficking ?? 0) > 0 && c.st.corruption > -10 && c.st.welfare < 30,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR MÄNNISKOHANDEL', straff: ['trafficking', 'skarp'], temp: { safety: 1 }, ind: { humansmuggling: -5 }, tip: 'Den som säljer människor ska få sitta länge.' },
      { text: 'SKYDD OCH ARBETSTILLSTÅND FÖR OFFREN', cost: { money: 150 }, temp: { welfare: 1, integration: 1 }, tip: 'Offren vågar vittna. Nästa lager hittas snabbare.' },
      { text: 'SKICKA HEM DEM', temp: { integration: -1 }, rel: -2, tip: 'Snabbt och billigt. Ingen vittnar mot ägaren.' },
    ],
  },
  {
    id: 'st3_blaljus', icon: '\u{1F691}', weight: 2, cooldown: 700, kind: 'trygghet', react: true,
    title: 'STENAR MOT AMBULANSEN I {STAD}',
    text: 'En ambulans på väg till en sjuk pensionär i {stad} blev stoppad av ungdomar som kastade sten. Föraren vände och väntade på polis i tjugo minuter. Pensionären klarade sig, men ambulansförbundet säger att personalen inte längre vill åka dit.',
    when: (c) => c.crimeRise > 1.05 && c.day > 40,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR VÅLD MOT BLÅLJUS', straff: ['bluelight', 'skarp'], ind: { bluelight: -10 }, temp: { approval: 1 }, tip: 'Den som angriper en ambulans ska sitta inne.' },
      { text: 'KAMEROR PÅ ALLA UTRYCKNINGAR', cost: { money: 150 }, ind: { bluelight: -8, clearance: 1 }, tip: 'Det som filmas går att döma.' },
      { text: 'FRITIDSGÅRD OCH FÖRÄLDRAVANDRINGAR', cost: { money: 100 }, ind: { bluelight: -4, riot: -5 }, temp: { welfare: 1 }, tip: 'Långsamt, men på riktigt.' },
      { text: 'POLISEN FÅR LÖSA DET', ind: { bluelight: 5 }, griev: 4, tip: 'Polisen har redan för mycket att göra.' },
    ],
  },
  {
    id: 'st3_aldrebedragare', icon: '\u{1F475}', weight: 2, cooldown: 700, kind: 'trygghet', react: true,
    title: 'BEDRAGARNA LURADE 90-ÅRINGEN',
    text: 'En 90-årig änka i {stad} har förlorat hela sitt sparkapital till en man som ringde och sa att han var från banken. Hon hade sparat i sextio år. Hennes barnbarn har startat en insamling, och tusentals pensionärer vågar inte längre svara i telefon.',
    when: (c) => c.day > 50 && c.crimeRise > 0.98 && c.st.safety < 40,
    choices: [
      { text: 'HÅRDARE STRAFF FÖR BEDRÄGERI MOT ÄLDRE', straff: ['elderfraud', 'skarp'], ind: { elderfraud: -8 }, temp: { approval: 1 }, griev: -2, tip: 'Bedragarna ska sitta inne länge. Pensionärerna nickar.' },
      { text: 'BANKERNA MÅSTE STOPPA STORA ÖVERFÖRINGAR', cost: { pp: 6 }, ind: { elderfraud: -15 }, temp: { gdp: -1 }, tip: 'Krångligare för alla — omöjligt för bedragarna.' },
      { text: 'EN KAMPANJ: LÄGG PÅ LUREN', cost: { money: 80 }, ind: { elderfraud: -5 }, tip: 'Affischer i varje trappuppgång. Några bedragare får gå hem tomhänta.' },
      { text: 'VAR OCH EN FÅR AKTA SIG', ind: { elderfraud: 6 }, griev: 4, tip: 'Bedragarna tackar för förtroendet.' },
    ],
  },
  {
    id: 'st3_fortkorning', icon: '\u{1F697}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'FARTKAMEROR ELLER HÖGRE BÖTER?',
    text: 'Fler dör på vägarna än på tio år, och nästan alla olyckor handlar om fart. Trafikverket vill ha fler kameror. Polisen vill att böterna ska räknas på inkomst, så att även de rika bryr sig. Bilklubben vill att alla lämnas ifred.',
    when: (c) => c.day > 60 && c.st.safety < 10 && c.crimeRise > 1.03 && c.sent.finehi === 0,
    choices: [
      { text: 'HÖGA BÖTER EFTER INKOMST FÖR FORTKÖRNING', straffTyp: ['speeding', 'finehi'], ind: { trafficcrime: -8 }, temp: { approval: -1 }, tip: 'Även direktörerna släpper gasen. Bilklubben rasar.' },
      { text: 'FLER FARTKAMEROR', cost: { money: 150 }, ind: { trafficcrime: -10 }, tip: 'Grå lådor vid varje skola. De betalar sig själva på ett år.' },
      { text: 'LÅT BILISTERNA VARA', ind: { trafficcrime: 5 }, temp: { approval: 1 }, tip: 'Bilklubben jublar. Ambulanserna får mer att göra.' },
    ],
  },
  {
    id: 'st3_domare_hotad', icon: '\u{1F4AC}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: 'DOMAREN HOTAS PÅ NÄTET',
    text: 'En domare i {stad} har fått tusentals hot på nätet efter en uppmärksammad dom. Hennes adress har lagts ut, och polisen bevakar huset. Domarförbundet varnar för att domarna börjar döma för att slippa drev, inte efter lagen.',
    when: (c) => c.sent.harsher + c.sent.milder >= 2 && c.day > 40,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR HOT PÅ NÄTET', straff: ['nethate', 'skarp'], ind: { nethate: -10, pressfree: -1 }, temp: { safety: 1 }, tip: 'Hoten minskar. Några debattörer blir försiktigare med orden.' },
      { text: 'SKYDD FÖR ALLA DOMARE', cost: { money: 120 }, temp: { statepower: 1 }, ind: { trustgov: 1 }, tip: 'Livvakter och hemliga adresser. Domstolarna andas ut.' },
      { text: 'DET HÖR TILL JOBBET', ind: { nethate: 5 }, griev: 3, tip: 'Domaren säger upp sig. Två till funderar på det.' },
    ],
  },
  {
    id: 'st3_unga_i_ganget', icon: '\u{1F6B8}', weight: 2, cooldown: 900, kind: 'trygghet', react: true,
    title: 'GÄNGEN REKRYTERAR TOLVÅRINGAR',
    text: 'Polisen i {stad} varnar för att gängen nu använder barn till att sälja och springa ärenden, eftersom barn knappt straffas. Föräldrarna står maktlösa, och skolorna vet inte vad de ska göra. Socialtjänsten vill ha ungdomsvård i stället för fängelse.',
    when: (c) => c.sent.youth === 0 && c.day > 60 && (c.ind.gangs ?? 0) > 0 && c.crimeRise > 1,
    choices: [
      { text: 'UNGDOMSVÅRD FÖR RÅN OCH STÖLD', straffTyp: ['robbery', 'youth'], cost: { money: 150 }, ind: { gangrecruit: -8 }, tip: 'Kontaktpersoner, skola och behandling. Gängen tappar sina springpojkar.' },
      { text: 'HÅRDARE STRAFF FÖR GÄNGBROTT', straff: ['gangs', 'skarp'], ind: { gangs: -4 }, temp: { approval: 1 }, tip: 'Ledarna åker in längre. Barnen finns kvar på gatan.' },
      { text: 'FÖRÄLDRARNA FÅR TA ANSVAR', ind: { gangrecruit: 6 }, griev: 4, tip: 'Föräldrarna försöker. Gängen är snabbare.' },
    ],
  },
  {
    id: 'st3_varden_kostar', icon: '\u{1F4B0}', weight: 2, cooldown: 900, kind: 'underskott',
    title: 'VÅRDEN KOSTAR MER ÄN FÄNGELSET',
    text: 'Finansdepartementet har räknat på de nya straffen. Behandling, ungdomsvård och fotbojor kostar mer per dömd än en vanlig fängelsecell — men de dömda kommer tillbaka mer sällan. Oppositionen kallar det slöseri, kriminologerna kallar det en investering.',
    when: (c) => c.sent.treat >= 1 && c.sent.careDay < -0.5 && c.day > 60,
    choices: [
      { text: 'DET ÄR EN INVESTERING', cost: { pp: 4 }, temp: { welfare: 1 }, tip: 'Du förklarar återfallen. Ekonomerna håller med dig.' },
      { text: 'BILLIGARE — FÄNGELSE IGEN', straffTyp: ['treat', 'prison'], temp: { approval: 1 }, ind: { prisonocc: 4 }, tip: 'Kalkylen ser bättre ut i år. Om fem år ser den sämre ut.' },
      { text: 'LÅT FÖRETAG DRIVA VÅRDEN', temp: { income: 1, welfare: -1 }, griev: 2, tip: 'Billigare per plats. Kvaliteten följer priset.' },
    ],
  },
  {
    id: 'st3_arbetsdomare', icon: '\u{26CF}\u{FE0F}', weight: 2, cooldown: 900, kind: 'ekonomi',
    title: 'FABRIKERNA VILL HA FLER FÅNGAR',
    text: 'Straffarbetet har blivit en affär. Statens fabriker i {stad} har fått stora beställningar och ber nu domstolarna om fler arbetare. En domare har avslöjat att han fått ett samtal om att «tänka på produktionen» innan han dömde.',
    when: (c) => c.sent.labor >= 1 && c.day > 50,
    choices: [
      { text: 'STRAFFARBETET BLIR VANLIGT FÄNGELSE', straffTyp: ['labor', 'prison'], rel: 4, temp: { factory: -1 }, radsla: -3, tip: 'Fabrikerna får anställa folk på riktigt, med lön.' },
      { text: 'FÖRBJUD SAMTAL TILL DOMARNA', cost: { pp: 6 }, temp: { corruption: -1 }, tip: 'Domaren får en medalj. Fabrikerna får vänta.' },
      { text: 'PRODUKTIONEN FÅR GÅ FÖRST', temp: { factory: 2, corruption: 1, freedom: -1 }, rel: -3, griev: 4, tip: 'Fler domar, fler händer. Rättvisan har fått ett pris.' },
    ],
  },
  // ======================= DÖDSSTRAFFETS NYA METODER =======================
  {
    id: 'st3_uppskovet', icon: '\u{23F3}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'UPPSKOVET LÖPTE UT — LIVSTID I STÄLLET',
    text: 'De första som dömdes till döden med två års uppskov har skött sig och fått livstid i stället. Domstolarna kallar det en mänsklig väg mellan två ytterligheter. Kritiker säger att ordet döden ändå står kvar i domen, och att det skrämmer bort investerare.',
    when: (c) => c.sent.reprieve >= 1 && c.sent.death >= 1 && c.day > 60,
    choices: [
      { text: 'GÖR UPPSKOVET TILL REGEL FÖR FLER', metod: 'human', rel: 3, radsla: -3, tip: 'Ett brott till får uppskov. Omvärlden noterar steget.' },
      { text: 'BERÄTTA OM DET I FN', cost: { pp: 4 }, rel: 3, tip: 'Diplomaterna lyssnar. Några nickar.' },
      { text: 'INGEN ÄNDRING', temp: { statepower: 1 }, tip: 'Systemet fungerar som det ska.' },
    ],
  },
  {
    id: 'st3_faltstangsratt', icon: '\u{1FA96}', weight: 1, cooldown: 1000, kind: 'frihet', rare: true, react: true,
    title: 'FÄLTSTÅNGSRÄTTEN DÖMDE FEL MAN',
    text: 'En militärdomstol dömde en man samma dag som han greps. Två dagar senare erkände en annan man brottet. Ingen överklagan hann göras. Officerarna i domstolen säger att de följde reglerna — och det är just det som skrämmer folket.',
    when: (c) => c.sent.fieldcourt >= 1 && c.sent.death >= 1,
    choices: [
      { text: 'TILLBAKA TILL VANLIGA DOMSTOLAR', metod: 'human', rel: 5, radsla: -6, temp: { statepower: -1 }, tip: 'Rättegångar tar tid igen. Det var hela poängen.' },
      { text: 'EN DAGS BETÄNKETID FÖRE VERKSTÄLLANDET', cost: { pp: 8 }, rel: 2, radsla: -2, tip: 'En liten broms. Den hade räddat honom.' },
      { text: 'KRIGET KRÄVER SNABBA BESLUT', rel: -5, radsla: 5, griev: 6, tip: 'Officerarna fortsätter. Folk slutar prata med varandra.' },
    ],
  },
  {
    id: 'st3_massavrattningar', icon: '\u{2620}\u{FE0F}', weight: 1, cooldown: 1000, kind: 'frihet', rare: true,
    title: 'VÄRLDEN STÄNGER SINA AMBASSADER',
    text: 'Efter att statens nyheter berättat om ännu en dag med många verkställda domar har nio länder stängt sina ambassader i {huvudstad}. Flygbolagen ställer in sina avgångar och de utländska skolorna skickar hem lärarna. {RIKE} blir allt ensammare.',
    when: (c) => c.sent.mass >= 1 && c.sent.hellno >= 1,
    choices: [
      { text: 'AVSKAFFA MASSAVRÄTTNINGARNA', metod: 'human', rel: 6, radsla: -8, temp: { statepower: -1 }, tip: 'Domarna verkställs en och en igen, i tysthet. Två ambassader öppnar.' },
      { text: 'STÄNG GRÄNSEN FÖR JOURNALISTER', rel: -5, radsla: 5, temp: { statepower: 1 }, ind: { pressfree: -4 }, tip: 'Inga bilder kommer ut. Inga behövs.' },
      { text: 'INGEN KOMMENTAR', rel: -4, ind: { tourists: -15 }, tip: 'Tystnaden säger mer än ord.' },
    ],
  },
];
