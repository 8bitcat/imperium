// IMPERIUM SOCIALA MEDIER — HÄNDELSER PÅ NÄTET (prefix so_).
// Carl: «Lägg också till sociala medier och gör det till en rätt stor grej.»
// Landets plattformar (FLIKK, KVITTER, BILDBOKEN, STRÖMMEN, PRATBUBBLAN, TRÅDEN och statens egen app),
// influencerna och regeringens konto ligger i social.js och visas i fliken NATION → 📱 SOCIALA.
// Händelserna graderas på c.soc: användarna (%), skärmtiden (h/dag), polariseringen, desinformationen,
// stämningen på nätet (−100…100, och shown = vad regeringen ser genom censuren och trollen), regeringens
// följare (%), VPN (%), viraliteten, nätfriheten (0–100) och ändringarna mot start (polD, desinfoD, sentD),
// plattformarna (plats, blocked, gone, foreign), influencerna (infl, critics, friends, deals, banned, party),
// kampanjen (camp), nedstängningen (shutdown), regeringens konto (konto = tonen 0–5) och verktygens steg
// (fakta, presstod, algoritm, moder, alder, skarmtid, skatt, censur, troll, overv, riksapp).
// Fältet plat: 'any' | 'foreign' | 'blocked' | 'chat' | 'video' väljer {plattform}, och infl: 'any' | 'critic' |
// 'friend' | 'deal' | 'banned' väljer {influencer}; {hashtag} är det som trendar just nu.
// Valen: soc { pol, desinfo, sent, follow, viral, vpn } (±30, glider tillbaka), plattform 'block' | 'unblock' |
// 'leave' | 'back', influencer 'deal' | 'ban' | 'unban' | 'friend' | 'foe' | 'party' | 'unparty' och
// verktyg ['id', ±1] (ett steg, bara inom demokratiindexets ram).
// demo: [lo, hi] = valet syns bara när demokratiindexet ligger i spannet: ungefär [6, 10] demokrati (svara,
// granska, utreda), [3.5, 7] hybridregim (tyst påtryckning), [0, 4.5] auktoritär stat (radera, blockera,
// trollen, «kontot har tagit en lång paus»). Varje händelse har minst två val utan demo, varav ett gratis.
// Avsnitten:
//   viralt          dansen, memen om dig, den pinsamma videon, hashtagstormen, livesändningen
//   desinformation  deepfaken, valfusket som inte fanns, ryktet i chatten, påverkansoperationen, botarna
//   plattformarna   dataläckan, plattformen som vägrar, algoritmen, nya appar, flytten ut och tillbaka
//   influencerna    partiet, kritikern, reklamen som inte syntes, den avstängda, insamlingen
//   unga och skärm  skärmtiden, utmaningen, mobilfri skola, ensamheten, åldersgränsen
//   maktens verktyg trollfabriken, VPN-boomen, censurens misstag, övervakningen, nedstängningen, statsappen
//   polariseringen  släktmiddagen, drevet, algoritmen som delar, två demonstrationer
//   regeringens röst kontot, praktikanten, kommentarsfältet, följarrekordet
//   kris och krig   flödet i krig, ryktena efter katastrofen, nätbedragarna, hackarna
//   när det går bra katten, hittehunden, granskarna, lokala hjältar
// Familjespel: ingen skadas. «Förd till förhör och släppt samma kväll» och «kontot stängdes» är gränsen.
export const EVENTS = [

  // ===== VIRALT =====
  {
    id: 'so_viral_dans', icon: '\u{1F57A}', weight: 2, cooldown: 700, plat: 'video',
    title: 'HELA LANDET DANSAR',
    text: 'En dans till ett trettio år gammalt schlagerband har gått runt på {plattform} i en vecka. Barn gör den på skolgårdar, pensionärer på torget i {stad} och en hel brandstation har filmat sin version. Under {hashtag} frågar folk nu om regeringen tänker vara med eller bara titta på.',
    when: (c) => c.soc.plats >= 2 && c.soc.users > 45 && c.soc.viral > 40 && c.soc.sent > -20,
    choices: [
      { text: 'DANSA SJÄLV PÅ TRAPPAN TILL REGERINGSHUSET', risk: { chance: 0.55, win: { text: 'Du kan faktiskt dansa. Klippet blir veckans mest delade.', temp: { approval: 3 }, soc: { follow: 6, sent: 8, viral: 10 } }, lose: { text: 'Du snubblar på tredje steget. Landet skrattar, med dig och åt dig.', soc: { follow: 2, sent: -3, viral: 15 } } }, tip: 'Antingen blir det årets klipp eller årets skämt.' },
      { text: 'LÅT MINISTRARNA GÖRA DEN TILLSAMMANS', cost: { pp: 3 }, temp: { approval: 2 }, soc: { follow: 4, sent: 5 }, tip: 'Tryggare. Finansministern har övat i tre kvällar.' },
      { text: 'LÅT FOLKET HA SIN DANS I FRED', soc: { sent: 3 }, tip: 'Allt behöver inte en regering.' },
      { text: 'GÖR DANSEN TILL STATENS OFFICIELLA DANS', demo: [0, 4.5], cost: { pp: 4 }, temp: { ideopower: 2 }, soc: { sent: -6, viral: -10 }, tip: 'Det roliga dör i samma sekund som det blir obligatoriskt.' },
    ],
  },
  {
    id: 'so_meme_om_dig', icon: '\u{1F602}', weight: 2, cooldown: 600,
    title: 'DU ÄR EN MEME',
    text: 'Någon har klippt ut ditt ansikte från presskonferensen i går, precis när du hörde en fråga du inte gillade. Bilden finns nu under {hashtag} med tusentals olika texter: när kaffet är slut, när wifi försvinner, när mamma säger «vi har mat hemma». Den är faktiskt rätt rolig.',
    when: (c) => c.soc.users > 35 && c.soc.viral > 50 && c.day > 40 && c.st.approval < 30,
    choices: [
      { text: 'GÖR EN EGEN VERSION OCH POSTA DEN', cost: { pp: 2 }, temp: { approval: 3 }, soc: { follow: 8, sent: 10, viral: 8 }, tip: 'Den som skrattar åt sig själv kan ingen skratta åt.' },
      { text: 'LÅTSAS ATT DU INTE HAR SETT DEN', soc: { sent: -2 }, tip: 'Den dör om en vecka. Eller blir din eftermäle.' },
      { text: 'BE PLATTFORMARNA TA BORT BILDEN', demo: [3.5, 7], cost: { pp: 4 }, soc: { sent: -8, viral: 12 }, temp: { freedom: -1 }, tip: 'Inget sprider en bild så snabbt som att försöka stoppa den.' },
      { text: 'FÖRBJUD MEMEN SOM «SMÄDELSE AV LEDAREN»', demo: [0, 4], cost: { pp: 5 }, temp: { freedom: -3, statepower: 2 }, soc: { sent: -12, vpn: 4 }, ind: { pressfree: -2 }, tip: 'Bilden försvinner från skärmarna. Den hamnar på väggarna i stället.' },
    ],
  },
  {
    id: 'so_cringe_video', icon: '\u{1F62C}', weight: 2, cooldown: 700,
    title: 'VIDEON SOM INTE BORDE GJORTS',
    text: 'Kommunikationsavdelningen ville nå de unga. Resultatet är en video där tre ministrar i kepsar rappar om budgetpropositionen. Den har fyra miljoner visningar, och nästan alla kommentarer är skrattande gubbar. På skolgårdarna i {stad} citeras den ordagrant, men inte på det sätt man hade tänkt.',
    when: (c) => c.soc.konto >= 1 && c.soc.users > 40 && c.soc.follow < 40,
    choices: [
      { text: 'SKÄMTA OM DET: «VI LOVAR ATT HÅLLA OSS TILL BUDGETEN»', cost: { pp: 2 }, soc: { sent: 6, follow: 4 }, tip: 'Självdistans kan rädda nästan vad som helst.' },
      { text: 'TA BORT VIDEON TYST', soc: { sent: -3, viral: 5 }, tip: 'Den finns redan i tusen kopior.' },
      { text: 'SPARKA KOMMUNIKATIONSCHEFEN', cost: { pp: 3 }, temp: { stability: -1 }, soc: { sent: -2 }, tip: 'Någon måste ta ansvar. Det var ändå du som godkände manuset.' },
    ],
  },
  {
    id: 'so_hashtag_storm', icon: '\u{1F32A}\u{FE0F}', weight: 3, cooldown: 500,
    title: '{HASHTAG} EXPLODERAR',
    text: 'På tolv timmar har {hashtag} gått från några hundra inlägg till över en miljon. Ilskan har spridit sig från {plattform} till alla andra plattformar och nu ringer journalister och frågar vad regeringen tycker. Ingen på departementet vet riktigt hur det började.',
    plat: 'any',
    when: (c) => c.soc.plats >= 1 && c.soc.viral > 55 && c.soc.sent < 0 && c.soc.users > 35,
    choices: [
      { text: 'BEMÖT KRITIKEN SAKLIGT, PUNKT FÖR PUNKT', cost: { pp: 4 }, soc: { sent: 8, desinfo: -3 }, ind: { trustgov: 1 }, tip: 'Det tar en dag att skriva. Det tar en vecka innan folk läser det.' },
      { text: 'VÄNTA TILLS STORMEN BLÅSER ÖVER', soc: { sent: -4 }, tip: 'De flesta stormar gör det. Inte alla.' },
      { text: 'BJUD IN DE ARGASTE TILL ETT MÖTE', demo: [5, 10], cost: { pp: 6 }, temp: { approval: 2 }, soc: { sent: 10, pol: -3 }, tip: 'Det är svårare att hata någon som har bjudit på kaffe.' },
      { text: 'LÅT TROLLEN DRÄNKA HASHTAGGEN', demo: [0, 5], cost: { pp: 4 }, soc: { sent: -6, desinfo: 6, pol: 4 }, temp: { statepower: 1 }, tip: 'Flödet blir fullt av kattbilder och glada flaggor. Alla märker varför.' },
    ],
  },
  {
    id: 'so_hashtag_hjalp', icon: '\u{1F91D}', weight: 2, cooldown: 700,
    title: 'NÄTET HJÄLPER TILL',
    text: 'Efter att en äldreboende i {stad} fick sitt kök förstört av en vattenläcka började {hashtag} trenda. På två dagar har folk skickat soppa, matlådor och tre begagnade spisar. En rörmokare körde fyra timmar för att hjälpa till gratis. Alla väntar på att se om regeringen också gör något.',
    when: (c) => c.soc.sent > 10 && c.soc.users > 40 && c.soc.pol < 60,
    choices: [
      { text: 'MATCHA INSAMLINGEN KRONA FÖR KRONA', cost: { money: 400 }, temp: { approval: 4 }, soc: { sent: 10, follow: 5 }, tip: 'Ingen kan klaga på att staten hjälper till med soppa.' },
      { text: 'TACKA FOLKET I ETT INLÄGG', soc: { follow: 3, sent: 4 }, tip: 'Ett hjärta och ett tack. Det kostar ingenting.' },
      { text: 'TA ÄRAN FÖR ALLTIHOP', soc: { sent: -10, follow: -2 }, temp: { ideopower: 1 }, tip: 'Det var ni som gjorde det. Alla vet det.' },
    ],
  },
  {
    id: 'so_ledare_live', icon: '\u{1F534}', weight: 2, cooldown: 800,
    title: 'LIVE PÅ {PLATTFORM}',
    text: 'Pressekreteraren föreslår att du sänder live på {plattform} i en timme och svarar på vad som helst. Förra gången en minister gjorde det kom den första frågan från en tolvåring som ville veta om du någonsin har ätit pizza med ananas. Det kan bli succé. Det kan bli en katastrof.',
    plat: 'any',
    when: (c) => c.soc.plats >= 2 && c.soc.follow > 8 && c.soc.users > 50 && c.day > 90 && c.soc.sent > -30,
    choices: [
      { text: 'KÖR LIVE, UTAN MANUS', risk: { chance: 0.6, win: { text: 'Du är avslappnad och rolig. Klippen sprids i veckor.', temp: { approval: 4 }, soc: { follow: 10, sent: 10 }, ind: { trustgov: 2 } }, lose: { text: 'En fråga om skatten gör dig irriterad, och det syns.', soc: { sent: -8, viral: 15 }, temp: { approval: -2 } } }, tip: 'Folk älskar äkthet. Folk älskar också att se någon tappa tråden.' },
      { text: 'KÖR LIVE, MEN MED FÖRHANDSGRANSKADE FRÅGOR', cost: { pp: 2 }, soc: { follow: 4, sent: -2 }, tip: 'Säkert. Någon kommer att märka att frågorna är lite väl snälla.' },
      { text: 'TACKA NEJ', soc: { follow: -1 }, tip: 'En timme kvar till riktigt arbete.' },
    ],
  },
  {
    id: 'so_kandis_inlagg', icon: '\u{2B50}', weight: 2, cooldown: 700, infl: 'any',
    title: '{INFLUENCER} HAR EN ÅSIKT',
    text: '{influencer} brukar posta om frukost och träning, men i går kväll kom ett långt inlägg om din regering. Det var inte elakt, men det var inte snällt heller: «Varför lyssnar ingen på oss unga?» Det har gillats av fler människor än som röstade i senaste valet i {stad}.',
    when: (c) => c.soc.infl >= 4 && c.soc.users > 50 && c.soc.sent < 20 && c.day > 60,
    choices: [
      { text: 'BJUD IN {INFLUENCER} TILL ETT SAMTAL', cost: { pp: 3 }, influencer: 'friend', soc: { sent: 6, follow: 3 }, tip: 'Ett samtal på riktigt, inte en fotograferad handskakning.' },
      { text: 'SVARA I KOMMENTARERNA', soc: { sent: 2, viral: 6 }, tip: 'Snabbt och direkt. Andra kommer också att svara.' },
      { text: 'IGNORERA DET', soc: { sent: -3 }, tip: 'Influencers kommer och går.' },
      { text: 'ERBJUD ETT BETALT SAMARBETE', demo: [0, 7], cost: { money: 300 }, influencer: 'deal', soc: { follow: 4, sent: -2 }, tip: 'Det är ingen mening med en åsikt om man kan köpa en ny.' },
    ],
  },

  // ===== DESINFORMATION =====
  {
    id: 'so_deepfake', icon: '\u{1F3AD}', weight: 2, cooldown: 900, plat: 'video',
    title: 'DEEPFAKEN',
    text: 'En video sprids på {plattform} där du verkar säga att pensionerna ska halveras och att «gamla kan väl jobba lite till». Det är inte du. Rösten är nästan rätt och ansiktet blinkar lite för sällan, men tre miljoner har redan sett den. Pensionärsföreningen har kallat till möte.',
    when: (c) => c.soc.plats >= 2 && c.soc.desinfo > 30 && c.soc.users > 40 && c.day > 60,
    choices: [
      { text: 'SVARA MED EN ÄKTA VIDEO OCH FÖRKLARA HUR MAN SER FUSKET', cost: { pp: 4 }, soc: { desinfo: -6, sent: 4 }, ind: { trustgov: 1 }, tip: 'Det blir också en lektion för hela landet.' },
      { text: 'KRÄV ATT {PLATTFORM} TAR BORT DEN', cost: { pp: 2 }, soc: { desinfo: -3, viral: 4 }, tip: 'Den tas bort. Kopiorna lever vidare i chattarna.' },
      { text: 'SÄG INGENTING', temp: { approval: -3 }, soc: { desinfo: 4, sent: -5 }, tip: 'Tystnad tolkas som ett erkännande.' },
      { text: 'SKÄRP FAKTAGRANSKNINGEN', demo: [5, 10], cost: { pp: 6 }, verktyg: ['fakta', 1], soc: { desinfo: -5 }, tip: 'Nästa gång finns det ett svar inom en timme.' },
      { text: 'GÖR EN DEEPFAKE AV OPPOSITIONSLEDAREN', demo: [0, 4], cost: { pp: 5 }, risk: { chance: 0.4, win: { text: 'Folk diskuterar oppositionens «uttalande» i en vecka.', temp: { ideopower: 2 }, soc: { desinfo: 10, pol: 6 } }, lose: { text: 'Fusket avslöjas inom ett dygn. Det blir ännu värre.', temp: { approval: -4 }, rel: -4, soc: { desinfo: 8, sent: -10 } } }, tip: 'Det är svårt att klaga på fusk när man fuskar själv.' },
    ],
  },
  {
    id: 'so_desinfo_valet', icon: '\u{1F5F3}\u{FE0F}', weight: 2, cooldown: 900,
    title: 'RYKTET OM VALFUSKET',
    text: 'I chattgrupperna sprids en lista som påstås visa att tusentals döda personer har «röstat» i förra valet. Listan är full av fel, men den delas av vanliga människor som är oroliga. Valmyndigheten ber om stöd från regeringen innan förtroendet för nästa val faller ihop.',
    kind: 'frihet',
    when: (c) => c.demo >= 4 && c.soc.desinfo > 35 && c.soc.pol > 35 && c.poll < 55,
    choices: [
      { text: 'ÖPPNA RÖSTLÄNGDERNA OCH BJUD IN GRANSKARE', cost: { pp: 6 }, soc: { desinfo: -8, pol: -3 }, ind: { trustgov: 2, turnout: 2 }, tip: 'Inget lugnar som att låta folk räkna själva.' },
      { text: 'LÅT VALMYNDIGHETEN SVARA SJÄLV', soc: { desinfo: 2 }, ind: { turnout: -1 }, tip: 'Myndigheten gör sitt bästa. Det är ingen som läser deras pressmeddelanden.' },
      { text: 'ANVÄND RYKTET MOT OPPOSITIONEN', demo: [3.5, 8], soc: { desinfo: 6, pol: 8 }, temp: { ideopower: 2 }, ind: { trustgov: -2 }, tip: 'Det fungerar i en vecka. Sedan tror ingen på något val.' },
    ],
  },
  {
    id: 'so_rykte_chatt', icon: '\u{1F4AC}', weight: 3, cooldown: 500, plat: 'chat',
    title: 'RYKTET I {PLATTFORM}',
    text: 'I tusentals familjegrupper på {plattform} delas samma meddelande: «Kranvattnet i {stad} är förgiftat, köp flaskvatten!» Butikerna har slut på flaskor och vattenverket har inte gjort något fel. Ingen vet vem som skrev det första meddelandet, och eftersom chattarna är krypterade går det inte att spåra.',
    when: (c) => c.soc.plats >= 1 && c.soc.desinfo > 35 && c.soc.users > 30 && c.soc.shutdown < 1,
    choices: [
      { text: 'DRICK ETT GLAS KRANVATTEN I DIREKTSÄNDNING', cost: { pp: 2 }, soc: { desinfo: -5, follow: 3 }, temp: { approval: 1 }, tip: 'Ingen slogan slår en minister som dricker ur ett glas.' },
      { text: 'SKICKA SMS TILL ALLA I {STAD}', cost: { money: 120 }, soc: { desinfo: -4 }, tip: 'Myndigheternas sms läses. Det är väl något.' },
      { text: 'LÅT RYKTET DÖ AV SIG SJÄLVT', soc: { desinfo: 3 }, temp: { stability: -1 }, tip: 'Butikerna tjänar på det i alla fall.' },
      { text: 'KRÄV ATT {PLATTFORM} LÄSER MEDDELANDENA', demo: [0, 5], cost: { pp: 6 }, verktyg: ['overv', 1], soc: { vpn: 5, sent: -6 }, temp: { freedom: -2 }, tip: 'Från och med nu viskar folk i stället för att skriva.' },
    ],
  },
  {
    id: 'so_utlandsk_operation', icon: '\u{1F575}\u{FE0F}', weight: 2, cooldown: 900, plat: 'foreign',
    title: 'NÅGON ANNAN STYR FLÖDET',
    text: 'Säkerhetstjänsten har kartlagt tvåtusen konton på {plattform} som alla börjar posta samma sak vid samma tid. De ser ut som vanliga människor från {stad}, men de styrs från {granne}. Deras ämne är alltid detsamma: hur dåligt allt är i {rike} och hur mycket bättre det var förr.',
    when: (c) => c.soc.foreign >= 1 && c.soc.desinfo > 30 && c.day > 120,
    choices: [
      { text: 'PUBLICERA KARTLÄGGNINGEN FÖR ALLMÄNHETEN', cost: { pp: 5 }, rel: -3, soc: { desinfo: -8, pol: -2 }, ind: { trustgov: 2 }, next: ['so_utlandsk_svar', null], tip: 'Konton som avslöjats tappar sin kraft. {granne} blir inte glad.' },
      { text: 'BE {PLATTFORM} STÄNGA KONTONA I TYSTHET', cost: { pp: 3 }, soc: { desinfo: -4 }, tip: 'Tvåtusen konton försvinner. Nya kommer om en månad.' },
      { text: 'GÖR INGENTING', soc: { desinfo: 5, pol: 4 }, tip: 'Det är bara ord på nätet, eller hur?' },
      { text: 'BLOCKERA {PLATTFORM} HELT', demo: [0, 5.5], cost: { pp: 10 }, plattform: 'block', soc: { vpn: 8, sent: -6 }, rel: -4, tip: 'Påverkan stoppas. Det gör även kattvideorna, och folk märker det.' },
    ],
  },
  {
    id: 'so_utlandsk_svar', icon: '\u{1F4E8}', chain: true,
    title: '{GRANNE} SLÅR TILLBAKA',
    text: 'Efter avslöjandet kallar {granne} kartläggningen för «en fantasi» och svarar med att utvisa en diplomat. Samtidigt har tusentals människor i {rike} börjat granska sina egna flöden. Skolor ber om lektioner i källkritik och i {stad} har biblioteket fullt hus på kvällskursen.',
    choices: [
      { text: 'FINANSIERA KÄLLKRITIK I ALLA SKOLOR', cost: { money: 350 }, soc: { desinfo: -6 }, ind: { trustgov: 1 }, tip: 'Den bästa försvarsmuren sitter mellan öronen.' },
      { text: 'UTVISA EN DIPLOMAT TILLBAKA', rel: -4, temp: { ideopower: 2 }, tip: 'Kalla kriget i liten skala.' },
      { text: 'LÅT DET LUGNA NER SIG', soc: { pol: -2 }, tip: 'Diplomati är ibland att inte säga något.' },
    ],
  },
  {
    id: 'so_botar', icon: '\u{1F916}', weight: 2, cooldown: 800,
    title: 'HÄLFTEN ÄR ROBOTAR',
    text: 'Forskare vid universitetet i {huvudstad} har gått igenom en miljon inlägg om politik. Deras slutsats: nästan vart tredje konto som skriver om regeringen är en robot. De flesta är reklam, men en del sprider rena lögner. Rapporten har blivit en snackis under {hashtag}.',
    when: (c) => c.soc.desinfo > 40 && c.soc.users > 50 && c.soc.troll < 2,
    choices: [
      { text: 'KRÄV ATT ALLA ROBOTKONTON MÄRKS', cost: { pp: 5 }, verktyg: ['moder', 1], soc: { desinfo: -6 }, tip: 'Det är svårare att lura någon om det står «robot» på kontot.' },
      { text: 'TACKA FORSKARNA OCH BE OM MER', cost: { money: 150 }, soc: { desinfo: -2 }, res: { rp: 10 }, tip: 'Mer kunskap, mindre gissning.' },
      { text: 'ROBOTAR? DET ÄR VÄL INGET PROBLEM', soc: { desinfo: 4 }, tip: 'Problemet växer i lugn och ro.' },
    ],
  },
  {
    id: 'so_falsk_bankkris', icon: '\u{1F3E6}', weight: 2, cooldown: 900,
    title: 'KÖ UTANFÖR BANKEN',
    text: 'Ett inlägg på nätet påstod att landets näst största bank skulle gå i konkurs på måndag. Banken mår bra, men i morse stod hundratals människor i kö utanför kontoret i {stad} för att ta ut sina pengar. Nu filmar folk kön och delar den som bevis på att det är sant.',
    when: (c) => c.soc.desinfo > 35 && c.soc.viral > 45 && (c.ind.infl ?? 0) > 3,
    choices: [
      { text: 'CENTRALBANKSCHEFEN GÅR UT I ALLA KANALER', cost: { pp: 4 }, soc: { desinfo: -5, sent: 3 }, temp: { stability: 1 }, tip: 'Ett lugnt ansikte i kostym är svårt att slå.' },
      { text: 'GARANTERA ALLA INSÄTTNINGAR', cost: { money: 500 }, temp: { stability: 3 }, soc: { desinfo: -3 }, tip: 'Dyrt men effektivt. Kön är borta efter lunch.' },
      { text: 'LÅT DET LÖSA SIG', temp: { stability: -3, income: -2 }, soc: { desinfo: 4 }, tip: 'Banken klarar sig nog. Förtroendet tar längre tid.' },
      { text: 'GRIP DEN SOM SKREV INLÄGGET', demo: [0, 5], cost: { pp: 4 }, soc: { desinfo: -3, sent: -6 }, temp: { freedom: -2 }, tip: 'Det var en sextonårig kille som ville ha uppmärksamhet. Nu har han fått det.' },
    ],
  },
  {
    id: 'so_konspiration_mast', icon: '\u{1F4E1}', weight: 2, cooldown: 800,
    title: 'MASTERNA SKA BORT',
    text: 'En teori sprids om att de nya mobilmasterna i {stad} gör folk trötta och glömska. Det finns inget som stödjer det, men en grupp grannar har börjat stå vakt vid masten med termos och plakat. Operatören vill ha poliseskort för att komma åt att laga en trasig antenn.',
    when: (c) => c.soc.desinfo > 45 && c.soc.users > 45 && c.soc.pol > 30,
    choices: [
      { text: 'BJUD IN GRANNARNA TILL EN TEKNIKERDAG VID MASTEN', cost: { pp: 3 }, soc: { desinfo: -4, pol: -2 }, tip: 'Svårare att vara rädd för något man har fått klappa.' },
      { text: 'SKICKA POLIS OCH LÅT OPERATÖREN LAGA', temp: { stability: -1 }, soc: { pol: 3 }, tip: 'Masten lagas. Teorin får en ny kapitel: «de kom med polis».' },
      { text: 'LÅT DEM STÅ DÄR', soc: { desinfo: 3 }, temp: { income: -1 }, tip: 'Täckningen i {stad} blir sämre. Teorin starkare.' },
    ],
  },
  {
    id: 'so_fakta_attackeras', icon: '\u{1F9D0}', weight: 2, cooldown: 800,
    title: 'FAKTAGRANSKARNA I SKOTTLINJEN',
    text: 'Landets faktagranskare har haft en hektisk månad. Nu har {hashtag} blivit en kampanj mot dem: de anklagas för att vara partiska, någon har publicerat deras adresser och en av dem har slutat efter att ha fått hundratals arga meddelanden. Resten undrar om staten står bakom dem.',
    when: (c) => c.soc.fakta >= 1 && c.soc.pol > 40 && c.demo >= 4,
    choices: [
      { text: 'STÄLL DIG BAKOM GRANSKARNA OFFENTLIGT', cost: { pp: 4 }, soc: { desinfo: -3, pol: 2 }, ind: { pressfree: 1 }, tip: 'En del av dina väljare kommer inte gilla det.' },
      { text: 'GE DEM SKYDD OCH ANONYMITET', cost: { money: 200 }, soc: { desinfo: -2 }, tip: 'De kan fortsätta jobba. I det tysta.' },
      { text: 'HÅLL DIG UTANFÖR', soc: { desinfo: 3, pol: 2 }, tip: 'Det är inte regeringens bråk. Inte än.' },
      { text: 'DRA IN PENGARNA TILL GRANSKNINGEN', demo: [0, 7], verktyg: ['fakta', -1], temp: { ideopower: 1 }, soc: { desinfo: 6 }, tip: 'Kritikerna jublar. Lögnarna jublar ännu mer.' },
    ],
  },

  // ===== PLATTFORMARNA =====
  {
    id: 'so_datalacka', icon: '\u{1F513}', weight: 2, cooldown: 900, plat: 'any',
    title: '{PLATTFORM} LÄCKER',
    text: 'Telefonnummer, födelsedagar och gamla privata meddelanden för tre miljoner användare på {plattform} ligger ute på ett forum. Folk byter lösenord i panik, bedragarna har redan börjat ringa och {plattform} säger bara att de «tar det på största allvar». Tidningarna vill veta vad regeringen tänker göra.',
    when: (c) => c.soc.plats >= 2 && c.soc.users > 45 && c.day > 100 && c.soc.desinfo > 20,
    choices: [
      { text: 'KRÄV FULL REDOVISNING OCH ETT STORT VITE', cost: { pp: 5 }, res: { money: 300 }, soc: { sent: 4 }, ind: { trustgov: 1 }, next: ['so_datalacka_svar', null], tip: 'Plattformen betalar. Om den inte bestämmer sig för att lämna landet.' },
      { text: 'STARTA EN KAMPANJ OM LÖSENORD OCH BEDRÄGERIER', cost: { money: 150 }, ind: { elderfraud: -5 }, soc: { sent: 2 }, tip: 'Mormor lär sig vad tvåstegsverifiering är.' },
      { text: 'DET ÄR FÖRETAGETS PROBLEM', soc: { sent: -4 }, ind: { fraud: 5 }, tip: 'Bedragarna tackar för informationen.' },
    ],
  },
  {
    id: 'so_datalacka_svar', icon: '\u{1F4BC}', chain: true, plat: 'any',
    title: 'PLATTFORMEN HOTAR ATT GÅ',
    text: '{plattform} har betalat vitet men skickat ett brev: om reglerna i {rike} blir hårdare så «utvärderar vi vår närvaro på marknaden». Användarna är delade. En del säger att det är dags att gå vidare, andra skriver att de kommer att flytta utomlands om deras flöde försvinner.',
    choices: [
      { text: 'STÅ PÅ DIG: REGLERNA GÄLLER ALLA', cost: { pp: 4 }, temp: { statepower: 2 }, risk: { chance: 0.7, win: { text: 'Plattformen backar och anställer ett svenskt dataskyddsteam.', soc: { sent: 4 }, ind: { trustgov: 2 } }, lose: { text: 'Plattformen stänger sin tjänst i landet.', plattform: 'leave', soc: { sent: -8, vpn: 6 } } }, tip: 'De flesta bluffar. Inte alla.' },
      { text: 'FÖRHANDLA FRAM EN KOMPROMISS', cost: { pp: 3 }, soc: { sent: 2 }, tip: 'Ingen blir glad. Ingen blir arg.' },
      { text: 'BE OM URSÄKT OCH LÄTTA PÅ KRAVEN', temp: { statepower: -2 }, soc: { sent: 3 }, tip: 'Användarna får behålla sitt flöde. Staten tappar ansiktet.' },
    ],
  },
  {
    id: 'so_plattform_vagrar', icon: '\u{1F645}', weight: 2, cooldown: 900, plat: 'foreign',
    title: '{PLATTFORM} SÄGER NEJ',
    text: 'Regeringen begärde att {plattform} skulle lämna ut uppgifter om ett anonymt konto som kritiserar dig. Svaret kom i ett kort mejl: «Vi lämnar inte ut uppgifter om användare utan domstolsbeslut.» Mejlet har nu publicerats av {plattform} själva, och hela landet läser det.',
    kind: 'frihet',
    when: (c) => c.soc.foreign >= 1 && c.demo < 6.5 && (c.soc.censur >= 1 || c.soc.overv >= 1),
    choices: [
      { text: 'BACKA OCH LÅT KONTOT VARA', soc: { sent: 4, vpn: -2 }, temp: { statepower: -2 }, tip: 'Den anonyma kritikern fortsätter. Fler vågar börja.' },
      { text: 'GÅ TILL DOMSTOL', demo: [3.5, 10], cost: { pp: 5 }, risk: { chance: 0.4, win: { text: 'Domstolen ger dig rätt, plattformen lämnar ut namnet.', temp: { statepower: 2 }, soc: { sent: -4 } }, lose: { text: 'Domstolen säger nej. Kritikern blir en hjälte.', temp: { approval: -2 }, soc: { sent: -6, viral: 10 } } }, tip: 'Lagen är på din sida. Kanske.' },
      { text: 'BLOCKERA {PLATTFORM} SOM STRAFF', demo: [0, 5.5], cost: { pp: 10 }, plattform: 'block', griev: 6, rel: -5, soc: { vpn: 10, sent: -8 }, tip: 'Hela landet laddar ner en VPN-app samma kväll.' },
      { text: 'KALLA PLATTFORMEN EN FIENDE TILL FOLKET', demo: [0, 4.5], temp: { ideopower: 3 }, soc: { pol: 6, sent: -4 }, rel: -3, tip: 'Dina anhängare raderar appen. Alla andra laddar ner den igen.' },
    ],
  },
  {
    id: 'so_algoritm_avslojad', icon: '\u{2699}\u{FE0F}', weight: 2, cooldown: 900, plat: 'any',
    title: 'ALGORITMEN BAKOM ILSKAN',
    text: 'En tidigare ingenjör på {plattform} har läckt interna dokument. De visar att företaget visste att arga inlägg sprids fem gånger mer än glada, och att de medvetet visade mer av dem för att folk skulle stanna längre. Polariseringen i {rike} är nu den högsta som någonsin mätts.',
    when: (c) => c.soc.plats >= 2 && c.soc.pol > 50 && c.soc.algoritm < 2 && c.day > 150,
    choices: [
      { text: 'INFÖR EN LAG OM ÖPPNA ALGORITMER', demo: [4, 10], cost: { pp: 8 }, verktyg: ['algoritm', 1], soc: { pol: -5 }, tip: 'Plattformen får visa vad den gör och varför.' },
      { text: 'KALLA PLATTFORMENS CHEF TILL ETT FÖRHÖR', cost: { pp: 3 }, soc: { pol: -2, sent: 3 }, tip: 'Svettig chef, ursäkter. Det blir bra tv.' },
      { text: 'STÄNG ALGORITMEN OCH VISA FLÖDET I ORDNING', demo: [0, 4], cost: { pp: 6 }, verktyg: ['algoritm', 1], soc: { pol: -4, sent: -3 }, tip: 'Statens ordning, även i flödet.' },
      { text: 'DET ÄR VUXNA MÄNNISKOR, DE FÅR VÄLJA SJÄLVA', soc: { pol: 4 }, tip: 'Valet görs av en dator. Men det är deras dator.' },
    ],
  },
  {
    id: 'so_ny_app', icon: '\u{1F4F2}', weight: 2, cooldown: 800,
    title: 'NY APP PÅ ALLAS TELEFONER',
    text: 'En app från {granne} där man bara kan posta en bild om dagen, vid en slumpad tidpunkt, har blivit landets mest nedladdade på en vecka. Ungdomarna älskar den. Säkerhetstjänsten vet inte vem som äger bolaget eller vart bilderna skickas, och frågar om de ska undersöka saken.',
    when: (c) => c.soc.users > 50 && c.ind.medianage < 40 && c.soc.foreign < 4 && c.day > 60,
    choices: [
      { text: 'LÅT SÄKERHETSTJÄNSTEN GRANSKA APPEN', cost: { pp: 4 }, soc: { desinfo: -2 }, temp: { safety: 1 }, tip: 'Tre månaders granskning. Appen kanske är bortglömd då.' },
      { text: 'LADDA NER DEN SJÄLV OCH POSTA', soc: { follow: 5, sent: 4 }, tip: 'En minister vid sitt skrivbord, 14.37. Rätt bra faktiskt.' },
      { text: 'STRUNTA I DET', soc: { viral: 5 }, tip: 'Det är bara en app.' },
      { text: 'FÖRBJUD APPEN DIREKT', demo: [0, 6], cost: { pp: 6 }, rel: -2, soc: { vpn: 5, sent: -5 }, tip: 'Ungdomarna vet redan hur man kringgår ett förbud.' },
    ],
  },
  {
    id: 'so_plattform_tillbaka', icon: '\u{1F504}', weight: 2, cooldown: 900, plat: 'blocked',
    title: 'SAKNAR NI {PLATTFORM}?',
    text: '{plattform} har varit blockerad länge nu. Små företag i {stad} säger att de har tappat hälften av sina kunder, musiker kan inte nå sina fans, och nästan alla som fortfarande använder den gör det via VPN. Ambassaderna frågar artigt men envist när den öppnas igen.',
    when: (c) => c.soc.blocked >= 1 && c.soc.vpn > 10,
    choices: [
      { text: 'ÖPPNA {PLATTFORM} IGEN', cost: { pp: 4 }, plattform: 'unblock', rel: 4, soc: { sent: 10, vpn: -6 }, temp: { statepower: -1 }, tip: 'Folk firar. Några väntar på nästa blockering.' },
      { text: 'ÖPPNA FÖR FÖRETAG MEN INTE FÖR PRIVATPERSONER', cost: { pp: 3 }, temp: { income: 1 }, soc: { sent: 2 }, tip: 'En kompromiss som ingen förstår.' },
      { text: 'BLOCKERINGEN STÅR KVAR', soc: { sent: -3, vpn: 3 }, temp: { statepower: 1 }, tip: 'Ordning är ordning.' },
    ],
  },
  {
    id: 'so_plattform_atervander', icon: '\u{1F44B}', weight: 2, cooldown: 1000, plat: 'any',
    title: 'DE VILL KOMMA TILLBAKA',
    text: 'En plattform som lämnade landet har skickat en delegation till {huvudstad}. De vill öppna igen, men bara om regeringen lovar att inte ändra reglerna under tre år. Användarna har redan börjat räkna ner under {hashtag}.',
    when: (c) => c.soc.gone >= 1 && c.soc.plats >= 1,
    choices: [
      { text: 'SKRIV PÅ LÖFTET', cost: { pp: 5 }, soc: { sent: 8, vpn: -4 }, rel: 2, temp: { statepower: -1 }, tip: 'Användarna får sitt flöde. Du får lite mindre makt.' },
      { text: 'SÄG NEJ, REGLERNA ÄR VÅRA', temp: { statepower: 2 }, soc: { sent: -3 }, tip: 'Inget land ska förhandla bort sina lagar.' },
    ],
  },
  {
    id: 'so_skatt_klagan', icon: '\u{1F4B8}', weight: 2, cooldown: 900,
    title: 'PLATTFORMARNA KLAGAR PÅ SKATTEN',
    text: 'Plattformsskatten har börjat svida. De tre största plattformarna har gemensamt köpt helsidesannonser där de skriver att skatten «gör internet dyrare för vanliga familjer». Samtidigt har skatten finansierat nya fritidsgårdar i {stad} och unga programmerare får stipendier.',
    when: (c) => c.soc.skatt >= 1 && c.soc.users > 30,
    choices: [
      { text: 'BEHÅLL SKATTEN OCH VISA VAD DEN BETALAR', cost: { pp: 3 }, soc: { follow: 3 }, temp: { welfare: 1 }, tip: 'Fritidsgårdar är lättare att visa upp än procentsatser.' },
      { text: 'SÄNK SKATTEN ETT STEG', verktyg: ['skatt', -1], soc: { sent: 3 }, temp: { income: -1 }, tip: 'Plattformarna är nöjda. Statskassan lite mindre.' },
      { text: 'HÖJ SKATTEN, DE HAR RÅD', cost: { pp: 4 }, verktyg: ['skatt', 1], soc: { sent: -4 }, rel: -2, tip: 'De kan bära det. Om de inte bestämmer sig för att gå.' },
    ],
  },

  // ===== INFLUENCERNA =====
  {
    id: 'so_infl_parti', icon: '\u{1F6A9}', weight: 2, cooldown: 1200, infl: 'critic',
    title: '{INFLUENCER} STARTAR ETT PARTI',
    text: '{influencer} har länge kritiserat regeringen. I kväll kom beskedet i ett livesänt klipp: ett nytt parti, med en ballong som symbol och ett program på sju punkter skrivna i emojis. Tre hundra tusen har redan skrivit upp sig som medlemmar. Opinionsinstituten vet inte hur de ska mäta det.',
    when: (c) => c.soc.critics >= 1 && c.soc.party < 1 && c.soc.users > 45 && c.day > 200,
    choices: [
      { text: 'VÄLKOMNA KONKURRENSEN', influencer: 'party', soc: { sent: 4, pol: 2 }, temp: { approval: -1 }, ind: { turnout: 2 }, next: ['so_infl_parti_valet', null], tip: 'Demokrati är när fler vill vara med.' },
      { text: 'GÖR NARR AV BALLONGEN', influencer: 'party', soc: { sent: -5, pol: 5, viral: 8 }, tip: 'Hennes följare blir argare. Och fler.' },
      { text: 'ERBJUD {INFLUENCER} EN PLATS I REGERINGEN', demo: [3.5, 10], cost: { pp: 8 }, influencer: 'friend', soc: { follow: 6, sent: 3 }, temp: { stability: -1 }, tip: 'Hellre innanför tältet. Frågan är om hon tackar ja.' },
      { text: 'NEKA PARTIET REGISTRERING', demo: [0, 4.5], cost: { pp: 6 }, influencer: 'ban', soc: { sent: -10, vpn: 5 }, temp: { freedom: -3 }, rel: -3, tip: 'Partiet finns inte. Ballongerna syns ändå överallt.' },
    ],
  },
  {
    id: 'so_infl_parti_valet', icon: '\u{1F388}', chain: true,
    title: 'BALLONGPARTIET I MÄTNINGARNA',
    text: 'Det nya partiet ligger på elva procent i den senaste mätningen, mest bland väljare under trettio. Deras förslag om gratis kollektivtrafik för unga och «en minister för memes» har fått de gamla partierna att börja posta oftare. Ditt eget partis ungdomsförbund vill veta hur ni ska svara.',
    choices: [
      { text: 'TA ÖVER DERAS BÄSTA FÖRSLAG', cost: { pp: 6 }, temp: { approval: 3 }, soc: { follow: 5 }, ind: { turnout: 2 }, tip: 'Om man inte kan slå dem, låna deras idéer.' },
      { text: 'SATSA PÅ DINA EGNA UNGA', cost: { money: 250 }, soc: { follow: 4, sent: 3 }, tip: 'Ungdomsförbundet får budget och mikrofon.' },
      { text: 'VÄNTA UT DEM', temp: { approval: -1 }, tip: 'Partier som föds på nätet dör ofta där också.' },
    ],
  },
  {
    id: 'so_infl_kritik', icon: '\u{1F4E2}', weight: 3, cooldown: 600, infl: 'critic',
    title: '{INFLUENCER} GÅR TILL ANGREPP',
    text: '{influencer} har lagt upp en tjugo minuter lång video med titeln «Allt som är fel med regeringen». Den är välgjord, rolig och har fel på ett par punkter men rätt på de flesta. Efter tre dagar har den setts av var fjärde person i {rike}. Kommentarsfältet är ett krigsområde.',
    when: (c) => c.soc.critics >= 1 && c.soc.users > 40 && c.soc.sent < 30,
    choices: [
      { text: 'SVARA MED EN EGEN VIDEO SOM RÄTTAR FELEN', cost: { pp: 4 }, soc: { sent: 4, desinfo: -2, follow: 3 }, tip: 'Rätta felen, erkänn det som är rätt. Svårt men smart.' },
      { text: 'BJUD IN {INFLUENCER} TILL EN DEBATT', demo: [5, 10], risk: { chance: 0.5, win: { text: 'Du vinner debatten på fakta och lugn.', soc: { sent: 8, follow: 6 }, temp: { approval: 2 } }, lose: { text: '{influencer} är roligare än du. Det märks.', soc: { sent: -6, follow: -2 } } }, tip: 'Hög insats. Hela landet tittar.' },
      { text: 'IGNORERA VIDEON', soc: { sent: -4 }, tip: 'Det är bara en video. Tjugo minuter lång.' },
      { text: 'STÄNG AV {INFLUENCER} FRÅN ALLA PLATTFORMAR', demo: [0, 5], cost: { pp: 5 }, influencer: 'ban', soc: { sent: -12, vpn: 6, viral: 10 }, temp: { freedom: -2 }, rel: -2, tip: '{Han} försvinner från skärmarna. Videon blir legendarisk.' },
    ],
  },
  {
    id: 'so_infl_reklam', icon: '\u{1F4B0}', weight: 2, cooldown: 900, infl: 'deal',
    title: 'REKLAMEN SOM INTE SYNTES',
    text: 'En granskning visar att {influencer} har fått betalt av staten för sina glada inlägg om regeringen, utan att det märkts som reklam. Kontrakten har läckt och ligger nu under {hashtag}. Följarna känner sig lurade och konkurrerande influencers gör egna videor om saken.',
    when: (c) => c.soc.deals >= 1 && c.demo >= 3,
    choices: [
      { text: 'ERKÄNN OCH MÄRK ALLT SOM REKLAM FRAMÖVER', cost: { pp: 4 }, soc: { sent: 2, follow: -3 }, ind: { trustgov: 1 }, tip: 'Pinsamt men ärligt.' },
      { text: 'AVSLUTA SAMARBETET', influencer: 'foe', soc: { follow: -4 }, tip: 'Influencern blir arg. {Han} vet mycket.' },
      { text: 'FÖRNEKA ALLT', soc: { sent: -8, desinfo: 3 }, ind: { trustgov: -2 }, tip: 'Kontrakten ligger ju ute.' },
    ],
  },
  {
    id: 'so_infl_avstangd', icon: '\u{1F507}', weight: 2, cooldown: 900, infl: 'banned',
    title: '{INFLUENCER} SÄNDER FRÅN EXIL',
    text: '{influencer}, som stängdes av, har dykt upp igen. {Han} sänder från {granne} varje kväll, och videorna sprids via VPN och vidareskickade länkar. {Han} har aldrig haft fler följare än nu. Utländska tidningar skriver om {honom} som «landets röst».',
    when: (c) => c.soc.banned >= 1 && c.demo < 6,
    choices: [
      { text: 'HÄV AVSTÄNGNINGEN', cost: { pp: 4 }, influencer: 'unban', rel: 3, soc: { sent: 6, vpn: -3 }, temp: { statepower: -1 }, tip: 'Det är svårt att vara exilhjälte på hemmaplan.' },
      { text: 'LÅT {HONOM} HÅLLA PÅ', soc: { sent: -4, vpn: 3 }, tip: 'Det försvinner kanske med tiden.' },
      { text: 'BE {GRANNE} UTVISA {HONOM}', demo: [0, 4.5], cost: { pp: 8 }, rel: -4, soc: { sent: -6, viral: 10 }, tip: '{granne} vägrar och publicerar din begäran.' },
    ],
  },
  {
    id: 'so_infl_valgorenhet', icon: '\u{1F49D}', weight: 2, cooldown: 700, infl: 'friend',
    title: '{INFLUENCER} SAMLAR IN',
    text: '{influencer} har startat en insamling till barnsjukhuset i {stad}. På ett dygn har följarna skänkt mer än sjukhusets hela budget för leksaker och spel under ett år. {influencer} har också taggat regeringens konto och frågat om ni vill vara med.',
    when: (c) => c.soc.friends >= 1 && c.soc.sent > -20 && c.soc.users > 35,
    choices: [
      { text: 'SKÄNK LIKA MYCKET FRÅN STATEN', cost: { money: 300 }, temp: { approval: 3, welfare: 1 }, soc: { sent: 8, follow: 4 }, tip: 'Leksaker, spel och ett nytt lekrum.' },
      { text: 'DELA INSAMLINGEN', soc: { sent: 3, follow: 2 }, tip: 'Det kostar inget att trycka på en knapp.' },
      { text: 'BESÖK SJUKHUSET TILLSAMMANS MED {INFLUENCER}', cost: { pp: 3 }, influencer: 'friend', soc: { follow: 6, sent: 5 }, tip: 'Ingen kamera på barnen, bara på lekrummet.' },
    ],
  },
  {
    id: 'so_infl_unga_rostar', icon: '\u{1F5F3}\u{FE0F}', weight: 2, cooldown: 1000, infl: 'any',
    title: '«GÅ OCH RÖSTA!»',
    text: '{influencer} har startat {hashtag} för att få unga att rösta. {Han} förklarar valsystemet med tecknade figurer och sjunger en sång om valsedlar som har blivit en hit. Valmyndigheten säger att anmälningarna till förtidsröstning har fördubblats bland förstagångsväljare.',
    when: (c) => c.demo >= 5 && c.soc.infl >= 3 && c.soc.users > 40 && c.poll < 60,
    choices: [
      { text: 'TACKA {INFLUENCER} OFFENTLIGT', soc: { sent: 5, follow: 2 }, ind: { turnout: 3 }, tip: 'Ett tack räcker. Det är hennes kampanj.' },
      { text: 'GE STÖD TILL KAMPANJEN', cost: { money: 200 }, ind: { turnout: 4 }, soc: { sent: 3 }, tip: 'Fler unga röstar. Inte nödvändigtvis på dig.' },
      { text: 'KLAGA PÅ ATT {HAN} «PÅVERKAR VALET»', soc: { sent: -6, pol: 3 }, ind: { turnout: 1 }, tip: 'Att få folk att rösta är ingen påverkan. Alla ser det.' },
    ],
  },
  {
    id: 'so_infl_galen_produkt', icon: '\u{1F9F4}', weight: 2, cooldown: 900, infl: 'any',
    title: 'MIRAKELKRÄMEN',
    text: '{influencer} säljer en kräm som påstås bota allt från förkylning till dåliga betyg. Den är gjord av vatten, olja och parfym och kostar lika mycket som en veckohandling. Folk i {stad} köper den i lådor. Läkare varnar, men ingen lyssnar på läkare som inte har en miljon följare.',
    when: (c) => c.soc.infl >= 3 && c.soc.desinfo > 35 && c.soc.moder < 2,
    choices: [
      { text: 'LÅT KONSUMENTVERKET GRANSKA KRÄMEN', cost: { pp: 3 }, soc: { desinfo: -3 }, ind: { fraud: -4 }, tip: 'Granskningen tar en månad. Krämen säljer slut på en vecka.' },
      { text: 'SKÄRP REGLERNA FÖR REKLAM PÅ NÄTET', cost: { pp: 5 }, verktyg: ['moder', 1], soc: { desinfo: -4 }, tip: 'Influencers måste kunna bevisa vad de säger.' },
      { text: 'LÅT FOLK KÖPA VAD DE VILL', soc: { desinfo: 3 }, ind: { fraud: 3 }, tip: 'Den fria marknaden. Med lite parfym.' },
    ],
  },

  // ===== UNGA OCH SKÄRMEN =====
  {
    id: 'so_skarmtid_debatt', icon: '\u{1F4F1}', weight: 3, cooldown: 700,
    title: 'BARNEN OCH SKÄRMEN',
    text: 'En ny undersökning visar att barn i {rike} tittar på skärmar nästan fem timmar om dagen. Lärarförbundet vill förbjuda mobiler i skolan, föräldrar är oense, och elevrådet i {stad} har skrivit ett öppet brev: «Fråga oss också.» Riksdagen väntar på regeringens förslag.',
    when: (c) => c.soc.screen > 2.5 && c.soc.skarmtid < 2 && c.soc.users > 40,
    choices: [
      { text: 'LAGSTIFTA OM SKÄRMFRIA SKOLOR', cost: { pp: 6 }, verktyg: ['skarmtid', 1], soc: { sent: -3 }, ind: { happiness: 0.1 }, tip: 'Skolgårdarna blir högljudda igen.' },
      { text: 'FRÅGA ELEVRÅDEN FÖRST', cost: { pp: 3 }, soc: { sent: 4, follow: 3 }, tip: 'Ingen lag utan att de som berörs har hörts.' },
      { text: 'DET ÄR FÖRÄLDRARNAS ANSVAR', soc: { sent: 1 }, tip: 'Staten ska inte vara förälder.' },
    ],
  },
  {
    id: 'so_utmaning', icon: '\u{1F9CA}', weight: 2, cooldown: 800, plat: 'video',
    title: 'UTMANINGEN GÅR FÖR LÅNGT',
    text: 'På {plattform} sprids en utmaning där man ska hoppa i en fontän i kläderna och sedan posta det. Det började roligt, men nu har tre fontäner i {stad} gått sönder, en tonårstjej fastnade i en och fick hämtas av brandkåren (hon mår bra), och parkförvaltningen har slut på tålamod.',
    when: (c) => c.soc.plats >= 1 && c.soc.users > 45 && c.soc.viral > 50 && c.ind.medianage < 42,
    choices: [
      { text: 'STARTA EN SNÄLLARE UTMANING I STÄLLET', cost: { pp: 3 }, soc: { sent: 6, follow: 4 }, tip: 'Plocka skräp och posta det. Det blir faktiskt en trend.' },
      { text: 'BE {PLATTFORM} STOPPA HASHTAGGEN', cost: { pp: 2 }, soc: { viral: -6 }, tip: 'Den byter namn och fortsätter.' },
      { text: 'LÅT DET HÅLLA PÅ, DE VÄXER UR DET', soc: { viral: 4 }, temp: { income: -1 }, tip: 'Fontäner är dyra.' },
      { text: 'BÖTFÄLL DEM SOM POSTAR', demo: [0, 5.5], cost: { pp: 4 }, soc: { sent: -8, viral: -4 }, temp: { freedom: -1 }, tip: 'Effektivt. Och lite överdrivet för en fontän.' },
    ],
  },
  {
    id: 'so_ensamhet_unga', icon: '\u{1F614}', weight: 2, cooldown: 900,
    title: 'ENSAMMA MITT I FLÖDET',
    text: 'Skolsköterskorna larmar: fler unga än någonsin säger att de känner sig ensamma, trots att de har hundratals följare. Många jämför sig med perfekta bilder hela dagarna. En gymnasieklass i {stad} har bestämt sig för att lämna telefonerna i en låda i en månad och skriva dagbok om det.',
    when: (c) => c.soc.screen > 2.8 && c.soc.users > 55,
    choices: [
      { text: 'FLER SKOLKURATORER OCH FRITIDSGÅRDAR', cost: { money: 400 }, temp: { welfare: 2 }, ind: { happiness: 0.2 }, tip: 'Platser att vara på utan skärm.' },
      { text: 'BJUD KLASSEN TILL REGERINGEN', cost: { pp: 2 }, soc: { sent: 5, follow: 2 }, tip: 'Läs dagboken högt. Låt hela landet lyssna.' },
      { text: 'INFÖR ÅLDERSGRÄNS PÅ BILDAPPARNA', cost: { pp: 5 }, verktyg: ['alder', 1], soc: { sent: -4 }, ind: { happiness: 0.1 }, tip: 'De yngsta får vänta några år till.' },
      { text: 'DET HÄR ÄR INGET FÖR STATEN', soc: { sent: -2 }, tip: 'Somliga problem får man lösa själv.' },
    ],
  },
  {
    id: 'so_alder_kringgas', icon: '\u{1F51E}', weight: 2, cooldown: 800,
    title: 'ALLA ÄR PLÖTSLIGT ARTON',
    text: 'Åldersgränsen på apparna har haft en oväntad effekt: enligt registreringarna har {rike} nu fler artonåringar än tioåringar. Barnen skriver bara in ett annat födelseår. Plattformarna säger att de inte kan kontrollera mer utan att samla in pass, och det vill ingen förälder.',
    when: (c) => c.soc.alder >= 1 && c.soc.users > 35,
    choices: [
      { text: 'KRÄV LEGITIMATION VID REGISTRERING', cost: { pp: 5 }, verktyg: ['alder', 1], soc: { sent: -6, vpn: 3 }, tip: 'Gränsen fungerar. Integriteten får sig en törn.' },
      { text: 'SATSA PÅ FÖRÄLDRAKURSER I STÄLLET', cost: { money: 200 }, soc: { sent: 3 }, tip: 'Föräldrar som vet vad appen gör kan säga nej.' },
      { text: 'LÅT DET VARA SOM DET ÄR', soc: { sent: 1 }, tip: 'En gräns som alla kringgår är fortfarande en gräns. Typ.' },
      { text: 'SÄNK ÅLDERSGRÄNSEN IGEN', verktyg: ['alder', -1], soc: { sent: 4 }, tip: 'Om alla ändå ljuger kan vi lika gärna sluta låtsas.' },
    ],
  },
  {
    id: 'so_skarmfri_vecka', icon: '\u{1F333}', weight: 2, cooldown: 900,
    title: 'EN VECKA UTAN SKÄRM',
    text: 'Ett förslag sprids under {hashtag}: en nationell vecka utan skärmar, med fri entré till simhallar, museer och skogsstigar. Scouterna har redan anmält sig och idrottsföreningarna i {stad} har bokat alla planer. Frågan är om regeringen ska stödja det eller låta folket sköta det själva.',
    when: (c) => c.soc.screen > 2.2 && c.soc.sent > -30 && c.soc.users > 45 && c.soc.pol < 70,
    choices: [
      { text: 'STÖD VECKAN MED FRI ENTRÉ ÖVERALLT', cost: { money: 300 }, temp: { approval: 3 }, ind: { happiness: 0.2 }, soc: { sent: 6 }, tip: 'Simhallarna blir fulla. Skärmtiden faller en vecka.' },
      { text: 'POSTA ATT DU STÖDER DEN (FRÅN DIN TELEFON)', soc: { follow: 2, viral: 6 }, tip: 'Folk märker ironin direkt.' },
      { text: 'LÅT FÖRENINGARNA SKÖTA DET', soc: { sent: 2 }, tip: 'Det blir mindre, men mer på riktigt.' },
    ],
  },
  {
    id: 'so_mobbning_natet', icon: '\u{1F6E1}\u{FE0F}', weight: 2, cooldown: 800, plat: 'any',
    title: 'NÄTHATET MOT ELEVEN',
    text: 'En fjortonårig flicka i {stad} har fått ett anonymt konto på {plattform} riktat mot sig, fullt av elaka bilder. Hennes mamma har gått ut i en video och berättat, och tusentals har skickat stöd. Nu frågar alla varför {plattform} inte tog bort kontot när det anmäldes för tre veckor sedan.',
    when: (c) => c.soc.plats >= 2 && c.soc.users > 40 && c.soc.moder < 3 && c.soc.sent < 25,
    choices: [
      { text: 'KRÄV ATT ANMÄLNINGAR HANTERAS INOM ETT DYGN', cost: { pp: 5 }, verktyg: ['moder', 1], soc: { sent: 5 }, ind: { happiness: 0.1 }, tip: 'Plattformarna klagar. Föräldrarna jublar.' },
      { text: 'RING FAMILJEN OCH ERBJUD STÖD', cost: { pp: 1 }, soc: { sent: 3 }, tip: 'Ett samtal, inget pressmeddelande.' },
      { text: 'DET ÄR SKOLANS SAK', soc: { sent: -4 }, tip: 'Skolan säger att det är plattformens sak.' },
    ],
  },
  {
    id: 'so_aldre_natet', icon: '\u{1F475}', weight: 2, cooldown: 900,
    title: 'MORMOR HAR BLIVIT VIRAL',
    text: 'En åttiosjuårig kvinna i {stad} har börjat posta recept på {hashtag}. Hon pratar lite för nära mikrofonen och glömmer ofta vad hon höll på med, men hennes kanelbullar är fantastiska och hon har nu fler följare än regeringen. Hon har bjudit dig på fika i direktsändning.',
    when: (c) => c.ind.medianage > 38 && c.soc.users > 50 && c.soc.sent > -25 && c.soc.viral > 30,
    choices: [
      { text: 'TACKA JA OCH BAKA MED HENNE', cost: { pp: 2 }, temp: { approval: 3 }, soc: { follow: 8, sent: 8 }, tip: 'Du bränner första plåten. Hon tröstar dig. Alla älskar det.' },
      { text: 'SKICKA EN BLOMMA OCH ETT TACK', soc: { sent: 3 }, tip: 'Snällt. Lite tråkigt.' },
      { text: 'SÄG ATT DU HAR FÖR MYCKET ATT GÖRA', soc: { sent: -4 }, tip: 'För mycket att göra för kanelbullar? Folk förstår inte.' },
    ],
  },

  // ===== MAKTENS VERKTYG =====
  {
    id: 'so_trollfabrik_avslojad', icon: '\u{1F47A}', weight: 2, cooldown: 900,
    title: 'TROLLFABRIKEN AVSLÖJAS',
    text: 'En journalist har jobbat undercover i tre månader i ett kontorshus i {huvudstad}. Där sitter hundra personer och skriver glada kommentarer om regeringen och arga om oppositionen, under falska namn, åtta timmar om dagen. Reportaget har publicerats utomlands och översätts nu till alla språk.',
    when: (c) => c.soc.troll >= 1 && c.day > 90,
    choices: [
      { text: 'STÄNG FABRIKEN OCH BE OM URSÄKT', cost: { pp: 6 }, verktyg: ['troll', -1], rel: 4, soc: { desinfo: -6, sent: 4 }, temp: { approval: -2 }, tip: 'Ärligt, men alla vet nu vad du gjorde.' },
      { text: 'FÖRNEKA ALLT', rel: -3, soc: { desinfo: 4, sent: -6 }, next: ['so_trollfabrik_bevis', null], tip: 'Journalisten har filmat.' },
      { text: 'KALLA DET «MEDBORGARDIALOG»', demo: [0, 5], temp: { ideopower: 2 }, rel: -4, soc: { sent: -8 }, tip: 'Ett nytt ord för ett gammalt trick.' },
      { text: 'FLYTTA FABRIKEN TILL EN ANNAN STAD', demo: [0, 4.5], cost: { pp: 4 }, soc: { desinfo: 3 }, tip: 'Samma människor, nytt hus, samma kommentarer.' },
    ],
  },
  {
    id: 'so_trollfabrik_bevis', icon: '\u{1F3A5}', chain: true,
    title: 'FILMEN FRÅN FABRIKEN',
    text: 'Journalisten har publicerat sin film. Man ser en chef som delar ut dagens «ämnen» och en tavla med rubriken VECKANS FIENDER. Flera av dina egna anhängare skriver att de känner sig lurade, och två länder har kallat dina ambassadörer till möten.',
    choices: [
      { text: 'STÄNG FABRIKEN NU', cost: { pp: 5 }, verktyg: ['troll', -1], soc: { desinfo: -5 }, rel: 3, tip: 'Sent, men bättre än aldrig.' },
      { text: 'GE CHEFEN SKULDEN', soc: { sent: -3 }, temp: { stability: -1 }, tip: 'Chefen skriver bok om saken.' },
      { text: 'SÄG ATT FILMEN ÄR FALSK', rel: -4, soc: { desinfo: 5, sent: -8 }, ind: { trustgov: -3 }, tip: 'En falsk film om en falsk kommentarsfabrik. Så djupt går det.' },
    ],
  },
  {
    id: 'so_vpn_boom', icon: '\u{1F6E1}\u{FE0F}', weight: 3, cooldown: 600,
    title: 'ALLA HAR VPN',
    text: 'Försäljningen av VPN-appar har tiofaldigats. På tunnelbanan i {huvudstad} sitter pensionärer och tittar på blockerade kanaler, och skolbarn byter tips om de bästa apparna på rasterna. Säkerhetstjänsten säger att blockeringarna «läcker som ett såll».',
    kind: 'frihet',
    when: (c) => c.soc.vpn > 18 && (c.soc.blocked >= 1 || c.soc.censur >= 2),
    choices: [
      { text: 'LÄTTA PÅ BLOCKERINGARNA', cost: { pp: 3 }, verktyg: ['censur', -1], soc: { vpn: -5, sent: 6 }, temp: { statepower: -1 }, griev: -4, tip: 'Om alla ändå kringgår dem, varför ha dem?' },
      { text: 'LÅT DET VARA', soc: { vpn: 3 }, tip: 'Folk som tittar på kattvideor via VPN är inget hot. Eller?' },
      { text: 'FÖRBJUD VPN', demo: [0, 4], cost: { pp: 8 }, verktyg: ['censur', 1], soc: { vpn: -4, sent: -10 }, temp: { freedom: -3 }, griev: 8, rel: -3, tip: 'Det kommer nya appar varje vecka.' },
    ],
  },
  {
    id: 'so_censur_misstag', icon: '\u{1F926}', weight: 2, cooldown: 700,
    title: 'CENSUREN TOG BORT KANELBULLARNA',
    text: 'Censurens filter har tagit bort alla inlägg som innehåller ordet «rulle», eftersom oppositionen kallade sig «Rullen» för en tid sedan. Resultatet: tusentals recept på kanelrullar, toalettpappersreklam och en film om rullskridskor har försvunnit. Bagarna i {stad} är rasande.',
    when: (c) => c.soc.censur >= 1 && c.soc.users > 30,
    choices: [
      { text: 'ÅTERSTÄLL INLÄGGEN OCH BE OM URSÄKT', cost: { pp: 2 }, soc: { sent: 5 }, tip: 'Bagarna får tillbaka sina recept. Folk skrattar åt censuren.' },
      { text: 'SKYLL PÅ ETT DATORFEL', soc: { sent: -2, viral: 6 }, tip: 'Det var ett datorfel. Som någon programmerat.' },
      { text: 'MILDRA CENSUREN ETT STEG', verktyg: ['censur', -1], soc: { sent: 6, vpn: -2 }, temp: { statepower: -1 }, tip: 'Mindre filter, färre misstag.' },
      { text: 'BEHÅLL FILTRET, ORDNING FÅR KOSTA', demo: [0, 4.5], temp: { statepower: 1 }, soc: { sent: -6 }, tip: 'Kanelbullarna får heta något annat.' },
    ],
  },
  {
    id: 'so_overvakning_lacka', icon: '\u{1F441}\u{FE0F}', weight: 2, cooldown: 900,
    title: 'DE LÄSER VÅRA MEDDELANDEN',
    text: 'En visselblåsare har läckt dokument som visar att säkerhetstjänsten läser privata chattar i en mycket större skala än någon trott. Bland dem som övervakats finns journalister, präster och en populär barnboksförfattare. Folk i {stad} har börjat prata i parker i stället för i telefon.',
    kind: 'frihet',
    when: (c) => c.soc.overv >= 1 && c.day > 120,
    choices: [
      { text: 'TILLSÄTT EN OBEROENDE GRANSKNING', demo: [4, 10], cost: { pp: 6 }, verktyg: ['overv', -1], soc: { sent: 6, vpn: -4 }, ind: { trustgov: 2 }, tip: 'Det kommer att svida. Men det är rätt.' },
      { text: 'SÄG ATT DET ÄR FÖR LANDETS SÄKERHET', soc: { sent: -5, vpn: 5 }, temp: { safety: 1 }, tip: 'Säkerheten för vem, frågar folk.' },
      { text: 'JAGA VISSELBLÅSAREN', demo: [0, 5], cost: { pp: 5 }, temp: { freedom: -3, statepower: 2 }, griev: 6, rel: -3, soc: { sent: -10, vpn: 8 }, tip: 'Visselblåsaren är redan utomlands.' },
      { text: 'MINSKA ÖVERVAKNINGEN I TYSTHET', verktyg: ['overv', -1], soc: { vpn: -2 }, tip: 'Ingen märker det. Men misstron sitter kvar.' },
    ],
  },
  {
    id: 'so_nedstangning_kostar', icon: '\u{1F50C}', weight: 3, cooldown: 400,
    title: 'LANDET STÅR STILL',
    text: 'Nätet är nere. Kortbetalningarna fungerar inte i butikerna, bussarnas biljettsystem har slutat, sjukhusen faxar journaler och bankerna har stängt. Utländska företag ringer ambassaderna. I {stad} står folk på torget och frågar varandra vad som händer, eftersom ingen kan läsa nyheterna.',
    kind: 'frihet',
    when: (c) => c.soc.shutdown >= 1,
    choices: [
      { text: 'SLÅ PÅ NÄTET IGEN', cost: { pp: 3 }, soc: { sent: 6 }, temp: { statepower: -1 }, tip: 'Folket får tillbaka sin vardag. Men de minns.' },
      { text: 'HÅLL DET STÄNGT, ORDNING FÖRST', temp: { income: -4, statepower: 2 }, griev: 6, rel: -4, soc: { sent: -8 }, tip: 'Varje dag kostar lika mycket som en liten fabrik.' },
      { text: 'ÖPPNA BARA FÖR BANKER OCH SJUKHUS', cost: { pp: 4 }, temp: { income: -1 }, soc: { sent: -3 }, tip: 'Det viktigaste fungerar. Folk kan inte prata med varandra.' },
    ],
  },
  {
    id: 'so_riksapp_tvang', icon: '\u{1F3DB}\u{FE0F}', weight: 2, cooldown: 900,
    title: 'STATSAPPEN ÄR TOM',
    text: 'Statens egen app har funnits ett tag. Den har nyheter, väder och en flik där man kan skicka hälsningar till ledaren. Problemet är att nästan ingen använder den. Inrikesministern föreslår att den ska vara obligatorisk för att kunna köpa tågbiljetter och betala räkningar.',
    when: (c) => c.soc.riksapp >= 1,
    choices: [
      { text: 'GÖR APPEN OBLIGATORISK', demo: [0, 4], cost: { pp: 6 }, temp: { statepower: 2, freedom: -2 }, soc: { follow: 10, sent: -8 }, tip: 'Alla har appen. Alla har den på sista sidan.' },
      { text: 'GÖR APPEN BÄTTRE I STÄLLET', cost: { money: 300 }, soc: { follow: 5, sent: 2 }, tip: 'Spel, recept och tidtabeller. Plötsligt laddar folk ner den.' },
      { text: 'LÅT APPEN VARA SOM DEN ÄR', soc: { follow: -2 }, tip: 'En tom app är också ett budskap.' },
    ],
  },
  {
    id: 'so_satirkonto', icon: '\u{1F3AD}', weight: 2, cooldown: 800,
    title: 'DET ANONYMA SATIRKONTOT',
    text: 'Ett anonymt konto under {hashtag} postar varje dag en ny teckning där du är en buttre ankunge som försöker styra en damm. Teckningarna är rätt fyndiga. Säkerhetstjänsten tror att den som ritar finns i {stad}, och frågar om de ska ta reda på vem det är.',
    kind: 'frihet',
    when: (c) => c.demo < 6 && c.soc.users > 30 && c.soc.sent < 10,
    choices: [
      { text: 'LÅT TECKNAREN RITA I FRED', soc: { sent: 4 }, rel: 1, tip: 'En ankunge är inget hot. Möjligen ett fint tecken.' },
      { text: 'POSTA EN TECKNING TILLBAKA, AV DIG SOM EN GLAD ANKA', cost: { pp: 2 }, soc: { follow: 5, sent: 6 }, tip: 'Den som skämtar tillbaka vinner.' },
      { text: 'HITTA TECKNAREN', demo: [0, 5], cost: { pp: 4 }, griev: 5, temp: { freedom: -2 }, soc: { sent: -10, viral: 12, vpn: 4 }, tip: 'Det var en pensionerad konstlärare. Nu är ankungen världskänd.' },
    ],
  },
  {
    id: 'so_dissident_hashtag', icon: '\u{270A}', weight: 2, cooldown: 800, plat: 'any',
    title: 'TYSTA PROTESTEN',
    text: 'Eftersom ingen vågar skriva rakt ut har {hashtag} blivit en tyst protest på {plattform}: folk postar bara en bild av en tom stol. Tiotusentals tomma stolar. Inget går att censurera eftersom det bara är möbler. Utländska medier skriver om «stolsrevolutionen».',
    kind: 'frihet',
    when: (c) => c.soc.plats >= 1 && c.soc.censur >= 2 && c.soc.shown > c.soc.sent + 10,
    choices: [
      { text: 'LYSSNA: BJUD IN TILL ETT ÖPPET MÖTE', cost: { pp: 6 }, griev: -6, soc: { sent: 8 }, verktyg: ['censur', -1], tip: 'En stol kan vara ett möte också.' },
      { text: 'LÅTSAS INTE SE DET', soc: { sent: -4, viral: 6 }, tip: 'Stolarna blir fler.' },
      { text: 'FÖRBJUD BILDER PÅ STOLAR', demo: [0, 4], cost: { pp: 5 }, griev: 8, rel: -5, soc: { sent: -10, viral: 15, vpn: 6 }, temp: { freedom: -2 }, tip: 'Hela världen skrattar. Möbelaffärerna också.' },
    ],
  },
  {
    id: 'so_blockering_foretag', icon: '\u{1F3EA}', weight: 2, cooldown: 800, plat: 'blocked',
    title: 'SMÅFÖRETAGEN SAKNAR KUNDERNA',
    text: 'Bagerier, frisörer och hantverkare i {stad} fick nästan alla sina kunder via {plattform}. Sedan blockeringen säger hälften att de tappat mer än en tredjedel av sin försäljning. Företagarförbundet har lämnat in ett brev med fyra tusen underskrifter till regeringen.',
    when: (c) => c.soc.blocked >= 1 && c.soc.users > 30,
    choices: [
      { text: 'ÖPPNA {PLATTFORM} IGEN', cost: { pp: 4 }, plattform: 'unblock', temp: { income: 2 }, soc: { sent: 8, vpn: -5 }, rel: 2, tip: 'Bagerierna får tillbaka sina kunder.' },
      { text: 'GE FÖRETAGEN STÖD ATT FLYTTA TILL ANDRA APPAR', cost: { money: 350 }, temp: { income: 1 }, soc: { sent: 2 }, tip: 'Dyrt, och kunderna följer inte alltid med.' },
      { text: 'DE FÅR ANPASSA SIG', temp: { income: -2 }, soc: { sent: -4 }, tip: 'Fönsterskyltar fungerade förr också.' },
    ],
  },

  // ===== POLARISERINGEN =====
  {
    id: 'so_slaktmiddag', icon: '\u{1F37D}\u{FE0F}', weight: 2, cooldown: 700,
    title: 'SLÄKTMIDDAGEN SOM SPRACK',
    text: 'En undersökning visar att var tredje familj i {rike} har slutat prata politik vid middagsbordet, eftersom det alltid blir bråk. Kusiner har slutat följa varandra och en morbror i {stad} har blivit känd efter att ha livesänt ett gräl om {hashtag} från en julmiddag.',
    when: (c) => c.soc.pol > 55 && c.soc.users > 40,
    choices: [
      { text: 'STARTA EN KAMPANJ: «PRATA MED EN SOM TYCKER OLIKA»', cost: { pp: 5 }, soc: { pol: -5, sent: 3 }, tip: 'Det låter mesigt. Det fungerar faktiskt lite.' },
      { text: 'SKÄMTA OM DIN EGEN SLÄKT', soc: { sent: 4, follow: 2 }, tip: 'Alla har en morbror.' },
      { text: 'DET ÄR INTE STATENS SAK', soc: { pol: 2 }, tip: 'Middagar är privatsak.' },
    ],
  },
  {
    id: 'so_drev', icon: '\u{1F525}', weight: 2, cooldown: 700,
    title: 'DREVET MOT LÄRAREN',
    text: 'En lärare i {stad} sa något klumpigt på en lektion. En elev filmade och klippet, utan sammanhang, har setts av två miljoner. Nu har läraren fått tusentals arga meddelanden, skolan har bombarderats med samtal och hennes hemadress har publicerats. Det visar sig att klippet var redigerat.',
    when: (c) => c.soc.pol > 45 && c.soc.viral > 45 && c.soc.users > 45,
    choices: [
      { text: 'VISA HELA KLIPPET OCH STÅ UPP FÖR HENNE', cost: { pp: 3 }, soc: { pol: -3, desinfo: -3, sent: 3 }, tip: 'Hela sammanhanget tar ner luften ur drevet.' },
      { text: 'SKÄRP LAGEN MOT ATT SPRIDA ADRESSER', cost: { pp: 5 }, verktyg: ['moder', 1], soc: { pol: -2 }, ind: { feelsafe: 2 }, tip: 'Ingen ska behöva vara rädd hemma.' },
      { text: 'HÅLL DIG BORTA FRÅN DET', soc: { pol: 2 }, tip: 'Drevet tar slut när ett nytt drev börjar.' },
    ],
  },
  {
    id: 'so_tva_demonstrationer', icon: '\u{1F4E2}', weight: 2, cooldown: 800,
    title: 'TVÅ DEMONSTRATIONER, SAMMA TORG',
    text: 'Två grupper som bara har träffats i kommentarsfält har bestämt sig för att demonstrera på samma torg i {stad} samma lördag. Båda har tusentals anmälda via {hashtag}. Polisen är orolig, men en lokal pizzeria har lovat gratis pizza till alla som pratar med någon från andra sidan.',
    when: (c) => c.soc.pol > 50 && c.soc.users > 40 && c.demo >= 3 && (c.ind.protests ?? 0) >= 0,
    choices: [
      { text: 'DELA TORGET I TVÅ OCH SKICKA EXTRA POLIS', cost: { pp: 3 }, temp: { stability: 1 }, soc: { pol: 1 }, tip: 'Lugnt och ordnat. Ingen pratar med någon.' },
      { text: 'BETALA PIZZAN', cost: { money: 100 }, soc: { pol: -5, sent: 6 }, tip: 'Svårt att skrika med munnen full av pizza.' },
      { text: 'LÅT DEM GÖRA SOM DE VILL', risk: { chance: 0.6, win: { text: 'Det blir högljutt men fredligt. Några börjar faktiskt prata.', soc: { pol: -2 } }, lose: { text: 'Det blir knuffar och kaos, alla filmar.', temp: { stability: -2 }, soc: { pol: 6, viral: 10 }, ind: { protests: 10 } } }, tip: 'Folk brukar sköta sig. Brukar.' },
      { text: 'FÖRBJUD BÅDA DEMONSTRATIONERNA', demo: [0, 5], cost: { pp: 4 }, temp: { freedom: -2 }, soc: { sent: -6, pol: 3 }, tip: 'Båda grupperna är nu överens om en sak: de är arga på dig.' },
    ],
  },
  {
    id: 'so_algoritmen_delar', icon: '\u{1F500}', weight: 2, cooldown: 900,
    title: 'TVÅ LÄNDER I ETT',
    text: 'Forskare har jämfört flödena hos tusen personer. Hälften ser bara inlägg om att allt går åt fel håll, hälften bara om att allt blir bättre. De lever i samma {rike} men läser om två helt olika länder. Rapporten heter «Ett folk, två verkligheter» och har blivit en bästsäljare.',
    when: (c) => c.soc.pol > 60 && c.soc.users > 50,
    choices: [
      { text: 'KRÄV ATT FLÖDET KAN VISAS I TIDSORDNING', cost: { pp: 5 }, verktyg: ['algoritm', 1], soc: { pol: -5 }, tip: 'Folk får välja ett flöde utan algoritm.' },
      { text: 'STÖD PUBLIC SERVICE OCH LOKALTIDNINGAR', cost: { money: 300 }, verktyg: ['presstod', 1], soc: { pol: -3, desinfo: -2 }, tip: 'En gemensam nyhetskälla som alla känner igen.' },
      { text: 'LÄS RAPPORTEN OCH GÖR INGENTING', soc: { pol: 2 }, tip: 'En bra bok. Kanske lite deprimerande.' },
    ],
  },
  {
    id: 'so_kommentarsfaltet', icon: '\u{1F5EF}\u{FE0F}', weight: 3, cooldown: 500,
    title: 'KOMMENTARSFÄLTET',
    text: 'Under regeringens senaste inlägg om {hashtag} finns nu femtiotusen kommentarer. Ungefär en fjärdedel är arga, en fjärdedel är skämt, en fjärdedel är reklam för kryptovalutor och resten är någon som frågar om recept på köttbullar. Pressekreteraren frågar hur hon ska hantera det.',
    when: (c) => c.soc.konto >= 1 && c.soc.follow > 10 && c.soc.viral > 35,
    choices: [
      { text: 'SVARA PÅ DE VANLIGASTE FRÅGORNA', cost: { pp: 2 }, soc: { sent: 4, follow: 2 }, tip: 'Och lägg in ett köttbullsrecept.' },
      { text: 'STÄNG KOMMENTARERNA', soc: { sent: -4, follow: -1 }, tip: 'Nu kommenterar folk att ni stängt kommentarerna.' },
      { text: 'LÅT DEM KOMMENTERA', soc: { viral: 4 }, tip: 'Det är ju det som är meningen med ett kommentarsfält.' },
      { text: 'LÅT TROLLEN FYLLA FÄLTET MED BERÖM', demo: [0, 5], soc: { sent: -4, desinfo: 4 }, temp: { ideopower: 1 }, tip: 'Tusentals kommentarer med exakt samma stavfel.' },
    ],
  },

  // ===== REGERINGENS RÖST =====
  {
    id: 'so_praktikanten', icon: '\u{1F648}', weight: 2, cooldown: 900,
    title: 'PRAKTIKANTEN TOG ÖVER KONTOT',
    text: 'I tre timmar i natt postade regeringens officiella konto bilder på sin katt, ett skämt om finansministerns frisyr och en omröstning om vilken glass som är bäst. Det var en praktikant som trodde att hon var inloggad på sitt eget konto. Kontot har fått hundratusen nya följare sedan dess.',
    when: (c) => c.soc.konto >= 1 && c.soc.follow > 5 && c.soc.follow < 40 && c.soc.viral > 45,
    rare: true,
    choices: [
      { text: 'GE PRAKTIKANTEN ETT FAST JOBB', cost: { pp: 2 }, soc: { follow: 8, sent: 8 }, tip: 'Hon förstår uppenbarligen nätet bättre än ni.' },
      { text: 'RADERA INLÄGGEN OCH BE OM URSÄKT', soc: { follow: -2, viral: 4 }, tip: 'Folk har redan sparat dem.' },
      { text: 'SVARA PÅ OMRÖSTNINGEN: CHOKLAD', soc: { follow: 5, sent: 6 }, temp: { approval: 1 }, tip: 'Landet har ett nytt nationalglassbeslut.' },
    ],
  },
  {
    id: 'so_foljarrekord', icon: '\u{1F4C8}', weight: 2, cooldown: 1000,
    title: 'REKORD FÖR REGERINGENS KONTO',
    text: 'Regeringens konto har passerat ett nytt rekord: fler följare än landets största fotbollslag. Kommunikationsavdelningen vill fira med en tävling där vinnaren får äta lunch med dig. Andra föreslår att ni bara tackar och fortsätter jobba.',
    when: (c) => c.soc.follow > 30 && c.soc.sent > -10,
    choices: [
      { text: 'KÖR TÄVLINGEN', cost: { pp: 2 }, soc: { follow: 5, sent: 4, viral: 6 }, tip: 'Vinnaren blir en tolvåring som vill prata om rymden.' },
      { text: 'TACKA OCH FORTSÄTT', soc: { sent: 2 }, tip: 'Lagom är bäst.' },
      { text: 'GÖR EN STOR GALA', cost: { money: 250 }, soc: { follow: 3, sent: -3 }, tip: 'Folk undrar vad galan kostade.' },
    ],
  },
  {
    id: 'so_fel_bild', icon: '\u{1F5BC}\u{FE0F}', weight: 2, cooldown: 900,
    title: 'FEL FLAGGA PÅ BILDEN',
    text: 'I ett inlägg för att fira landets nationaldag postade regeringens konto en bild med fel flagga. Det var flaggan från {granne}. Det upptäcktes efter sju minuter, men skärmdumparna lever. {granne} har redan svarat med ett hjärta och skrivit «Vi tar det som en komplimang».',
    when: (c) => c.soc.konto >= 1 && c.soc.users > 30 && c.soc.desinfo < 60,
    rare: true,
    choices: [
      { text: 'SVARA {GRANNE} MED ETT HJÄRTA TILLBAKA', rel: 3, soc: { sent: 5, follow: 3 }, tip: 'Från pinsamhet till diplomati på två inlägg.' },
      { text: 'SKYLL PÅ BILDBYRÅN', soc: { sent: -3 }, tip: 'Bildbyrån postar sin egen version av händelsen.' },
      { text: 'INFÖR DUBBELKONTROLL AV ALLA INLÄGG', cost: { pp: 2 }, soc: { follow: -1 }, tip: 'Säkrare. Långsammare.' },
    ],
  },
  {
    id: 'so_kampanj_lyckas', icon: '\u{1F4E3}', weight: 2, cooldown: 800,
    title: 'KAMPANJEN NÅR FRAM',
    text: 'Regeringens kampanj på nätet har blivit en oväntad framgång. Folk gör egna versioner, skolor använder materialet och en reklambyrå har frågat vem som gjorde den. Kampanjledaren vill förlänga den och göra en uppföljare. Budgetavdelningen är mindre entusiastisk.',
    when: (c) => c.soc.camp >= 1 && c.soc.sent > -20,
    choices: [
      { text: 'GÖR EN UPPFÖLJARE', cost: { money: 250 }, soc: { follow: 5, sent: 4 }, tip: 'Tvåan blir sällan lika bra som ettan.' },
      { text: 'LÅT DEN AVSLUTAS NÄR DEN ÄR SOM BÄST', soc: { sent: 2 }, tip: 'Sluta medan det är roligt.' },
      { text: 'GE KAMPANJLEDAREN ETT PRIS', cost: { pp: 2 }, soc: { follow: 2 }, temp: { approval: 1 }, tip: 'Ett pris kostar ingenting och värmer länge.' },
    ],
  },
  {
    id: 'so_propaganda_skrattas', icon: '\u{1F923}', weight: 2, cooldown: 800,
    title: 'PROPAGANDAN BLEV ETT SKÄMT',
    text: 'Regeringens senaste propagandavideo visar dig rida på en vit häst över ett vetefält i solnedgång. På nätet har folk redan gjort tusentals versioner där hästen är en enhörning, en dammsugare eller en mycket arg gås. Videon har fler skämtversioner än visningar.',
    when: (c) => c.soc.konto >= 4 && c.soc.users > 30,
    choices: [
      { text: 'SKRATTA MED: POSTA GÅSVERSIONEN', cost: { pp: 2 }, soc: { sent: 8, follow: 4 }, tip: 'Den som kan skratta åt sin häst är ingen diktator. Typ.' },
      { text: 'TONA NER KONTOT', soc: { sent: 3 }, tip: 'Färre hästar, mer vardag.' },
      { text: 'FÖRBJUD SKÄMTVERSIONERNA', demo: [0, 4], cost: { pp: 4 }, soc: { sent: -10, viral: 10, vpn: 4 }, temp: { freedom: -2 }, tip: 'Gåsen blir en symbol för motståndet.' },
      { text: 'GÖR EN NY VIDEO MED ÄNNU STÖRRE HÄST', soc: { sent: -5, viral: 8 }, temp: { ideopower: 1 }, tip: 'Det finns inga större hästar. Det blir en elefant.' },
    ],
  },

  // ===== KRIS OCH KRIG =====
  {
    id: 'so_krig_flode', icon: '\u{1F4F9}', weight: 2, cooldown: 600,
    title: 'KRIGET I FLÖDET',
    text: 'Soldater filmar från fronten och familjer delar klippen. En del visar hjältedåd, andra visar trötta unga människor i lera. Generalerna är oroliga att fienden ska se var trupperna finns, och mammorna vill bara veta att deras barn mår bra.',
    when: (c) => c.atWar && c.soc.users > 35,
    choices: [
      { text: 'FÖRBJUD SOLDATER ATT POSTA FRÅN FRONTEN', cost: { pp: 4 }, temp: { milpower: 1 }, soc: { sent: -4 }, tip: 'Säkrare för trupperna. Tystare för familjerna.' },
      { text: 'STARTA EN OFFICIELL KANAL MED HÄLSNINGAR HEM', cost: { pp: 3 }, soc: { sent: 6, follow: 5 }, temp: { stability: 1 }, tip: 'Varje kväll: tio soldater som hälsar hem.' },
      { text: 'LÅT DEM POSTA', soc: { viral: 8 }, temp: { readiness: -1 }, tip: 'Fienden tittar också.' },
      { text: 'BLOCKERA ALLT FRÅN FRONTEN', demo: [0, 5], cost: { pp: 5 }, verktyg: ['censur', 1], temp: { milpower: 1 }, soc: { sent: -8, desinfo: 5 }, tip: 'Rykten fyller tystnaden.' },
    ],
  },
  {
    id: 'so_krig_fiende_konton', icon: '\u{1F3AF}', weight: 2, cooldown: 700,
    title: 'FIENDEN SKRIVER PÅ VÅRT SPRÅK',
    text: 'Tusentals konton har dykt upp som skriver på perfekt svenska att kriget redan är förlorat, att generalerna har flytt och att det är bäst att ge upp. Inget av det är sant. Säkerhetstjänsten kan spåra dem till fienden men inte stänga dem lika snabbt som nya skapas.',
    when: (c) => c.atWar && c.soc.users > 30 && c.soc.desinfo > 25,
    choices: [
      { text: 'SÄNDA DAGLIGA LÄGESRAPPORTER MED FAKTA', cost: { pp: 4 }, soc: { desinfo: -6, sent: 3 }, temp: { stability: 1 }, tip: 'Fakta varje dag klockan sex. Folk lär sig vart de ska titta.' },
      { text: 'STARTA EGNA KONTON SOM SVARAR', demo: [0, 7], cost: { pp: 3 }, soc: { desinfo: 3 }, temp: { ideopower: 2 }, tip: 'Krig på nätet också.' },
      { text: 'LÅT DET VARA', soc: { desinfo: 5 }, temp: { stability: -2 }, tip: 'Folk är smartare än så. Förhoppningsvis.' },
    ],
  },
  {
    id: 'so_kris_rykten', icon: '\u{1F30A}', weight: 2, cooldown: 700,
    title: 'RYKTENA EFTER STORMEN',
    text: 'Efter stormen i {stad} sprids rykten på nätet: att dammen ska brista, att plundrare går runt och att regeringen gömmer förnödenheter. Inget av det stämmer, men folk har börjat lämna sina hem i onödan och räddningstjänstens telefoner är blockerade av oroliga samtal.',
    when: (c) => c.soc.desinfo > 30 && c.soc.users > 35 && c.st.stability < 15 && c.day > 30,
    choices: [
      { text: 'SÄND KRISINFORMATION VARJE TIMME', cost: { pp: 3 }, soc: { desinfo: -6, follow: 4 }, temp: { stability: 2 }, tip: 'Samma lugna röst varje timme.' },
      { text: 'LÅT RÄDDNINGSTJÄNSTEN POSTA SJÄLV', soc: { desinfo: -2 }, tip: 'De kan sitt jobb, men de har mycket annat att göra.' },
      { text: 'STÄNG AV NÄTET I {STAD} TILLS DET LUGNAT SIG', demo: [0, 4], cost: { pp: 5 }, soc: { sent: -8, desinfo: 3 }, temp: { stability: -1 }, tip: 'Folk kan inte heller ringa efter hjälp.' },
    ],
  },
  {
    id: 'so_bedragare', icon: '\u{1F3A3}', weight: 2, cooldown: 700,
    title: 'BEDRAGARNA PÅ NÄTET',
    text: 'Falska annonser med ditt ansikte lovar att man kan «tjäna en månadslön på en vecka» med en investeringsapp. Hundratals pensionärer i {stad} har förlorat sina besparingar. Plattformarna tar bort annonserna, men det kommer nya varje dag med nya bilder.',
    when: (c) => c.soc.users > 40 && c.ind.medianage > 33 && c.soc.moder < 3 && c.soc.desinfo > 20,
    choices: [
      { text: 'KRÄV ATT PLATTFORMARNA ERSÄTTER OFFREN', cost: { pp: 5 }, verktyg: ['moder', 1], ind: { elderfraud: -8 }, soc: { sent: 4 }, tip: 'Plattformarna klagar. Pensionärerna får tillbaka pengar.' },
      { text: 'VARNA I TV OCH PÅ ALLA KONTON', cost: { pp: 2 }, ind: { elderfraud: -4 }, soc: { follow: 2 }, tip: 'Inga riktiga ministrar säljer appar.' },
      { text: 'DET ÄR POLISENS SAK', ind: { elderfraud: 4 }, soc: { sent: -3 }, tip: 'Polisen har fullt upp redan.' },
    ],
  },
  {
    id: 'so_hackare', icon: '\u{1F4BB}', weight: 2, cooldown: 900,
    title: 'REGERINGENS KONTO KAPAT',
    text: 'I tjugo minuter i morse postade regeringens konto att landet skulle byta valuta till en kryptovaluta och att alla skulle få en gratis glass. Kontot hade kapats. Glassen var populär. Valutan mindre, och börsen hann falla en procent innan någon fick tillbaka lösenordet.',
    when: (c) => c.soc.konto >= 1 && c.soc.follow > 8 && c.day > 100 && c.soc.users > 55,
    rare: true,
    choices: [
      { text: 'ANLITA DE BÄSTA SÄKERHETSEXPERTERNA', cost: { money: 250 }, ind: { hacking: -8 }, soc: { follow: 1 }, tip: 'Tvåstegsverifiering för hela regeringen.' },
      { text: 'BJUD PÅ GLASSEN ÄNDÅ', cost: { money: 150 }, soc: { sent: 10, follow: 6 }, temp: { approval: 2 }, tip: 'Det enda bra i hela historien.' },
      { text: 'BYT LÖSENORD OCH GÅ VIDARE', soc: { follow: -2 }, ind: { hacking: 3 }, tip: 'Lösenordet var «lösenord123».' },
    ],
  },

  // ===== NÄR DET GÅR BRA =====
  {
    id: 'so_katten', icon: '\u{1F408}', weight: 2, cooldown: 1000,
    title: 'KATTEN PÅ REGERINGSKANSLIET',
    text: 'En grå katt har flyttat in på regeringskansliet. Ingen vet var den kom ifrån. Någon startade ett konto åt den, och nu har den fler följare än alla ministrar tillsammans. Katten har ingen politisk åsikt, sover på viktiga papper och har fått ett namn av folket under {hashtag}.',
    when: (c) => c.soc.users > 40 && c.soc.sent > -30 && c.st.stability > -10 && c.soc.pol < 65,
    rare: true,
    choices: [
      { text: 'UTNÄMN KATTEN TILL KANSLIETS MUSFÅNGARE', soc: { sent: 10, follow: 6 }, temp: { approval: 2 }, tip: 'En titel, en halsband och en ny nationalhjälte.' },
      { text: 'LÄMNA KATTEN TILL ETT KATTHEM', soc: { sent: -8 }, tip: 'Folket kommer aldrig att förlåta dig.' },
      { text: 'LÅT KATTEN BESTÄMMA ÖVER VEM SOM FÅR GÅ PÅ MÖTEN', soc: { sent: 6, viral: 10 }, temp: { stability: -1 }, tip: 'Finansministern blev nekad tre gånger.' },
    ],
  },
  {
    id: 'so_hittehund', icon: '\u{1F415}', weight: 2, cooldown: 900,
    title: 'HELA LANDET LETADE EFTER HUNDEN',
    text: 'En liten hund sprang bort från en bilfärja och under {hashtag} har tusentals människor letat i en vecka. I dag hittades hon i en lada fyrtio mil bort av en bonde som känt igen henne från nätet. Återföreningen livesändes och har setts av halva landet.',
    when: (c) => c.soc.users > 50 && c.soc.sent > -20,
    rare: true,
    choices: [
      { text: 'GE BONDEN EN MEDALJ', cost: { pp: 1 }, soc: { sent: 8, follow: 3 }, temp: { approval: 1 }, tip: 'Medaljen för medborgerlig hjälpsamhet, hund-klass.' },
      { text: 'POSTA ETT TACK TILL ALLA SOM LETADE', soc: { sent: 4, pol: -2 }, tip: 'En sak som alla i landet var överens om.' },
    ],
  },
  {
    id: 'so_kallkritik_lyckas', icon: '\u{1F393}', weight: 2, cooldown: 1000,
    title: 'ELEVERNA AVSLÖJADE LÖGNEN',
    text: 'En gymnasieklass i {stad} hittade på en lektion i källkritik ett falskt nyhetsinlägg som spridits i hela landet. De spårade det till en reklambyrå som ville sälja vattenfilter. Deras video om hur de gjorde har blivit undervisningsmaterial i hela {rike}.',
    when: (c) => c.soc.fakta >= 1 && c.soc.desinfo < 55 && c.soc.users > 40,
    choices: [
      { text: 'BJUD KLASSEN TILL REGERINGEN', cost: { pp: 2 }, soc: { desinfo: -4, sent: 5 }, tip: 'Och låt dem granska regeringens egna inlägg.' },
      { text: 'GÖR KÄLLKRITIK TILL ETT EGET SKOLÄMNE', cost: { money: 300 }, soc: { desinfo: -6 }, res: { rp: 10 }, tip: 'En generation som inte går på allt.' },
      { text: 'SKICKA ETT DIPLOM', soc: { sent: 2 }, tip: 'Det hänger på klassrumsväggen i tjugo år.' },
    ],
  },
  {
    id: 'so_lokal_hjalte', icon: '\u{1F9B8}', weight: 2, cooldown: 800,
    title: 'BUSSCHAUFFÖREN SOM ALLA ÄLSKAR',
    text: 'En busschaufför i {stad} sjunger hållplatserna i stället för att läsa upp dem. En passagerare filmade och nu har hans linje blivit en turistattraktion. Folk åker från andra städer bara för att höra honom sjunga «nästa: Centralstationen». Han har frågat om han får fortsätta.',
    when: (c) => c.soc.users > 40 && c.soc.sent > -15 && c.soc.viral > 30,
    rare: true,
    choices: [
      { text: 'GE HONOM TILLSTÅND ATT SJUNGA FÖR ALLTID', soc: { sent: 6, follow: 3 }, temp: { approval: 1 }, tip: 'Landets första officiella sjungande busslinje.' },
      { text: 'BUSSAR SKA VARA TYSTA', soc: { sent: -6 }, tip: 'Reglerna säger tydliga utrop. Han sjöng tydligt.' },
    ],
  },
  {
    id: 'so_stamning_bra', icon: '\u{1F31E}', weight: 2, cooldown: 900,
    title: 'NÄTET ÄR SNÄLLT I DAG',
    text: 'Forskare som mäter tonen på nätet säger att den är vänligare än den har varit på flera år. Färre hatkommentarer, fler hjärtan och ovanligt många inlägg om sommarblommor. Under {hashtag} delar folk saker de är tacksamma för. Kommunikationschefen vill att regeringen tar åt sig äran.',
    when: (c) => c.soc.sentD > 10 && c.soc.pol < 45,
    choices: [
      { text: 'TACKA FOLKET, INTE REGERINGEN', soc: { sent: 4, follow: 2 }, ind: { trustgov: 1 }, tip: 'Folk märker att du inte tar äran. Det gillar de.' },
      { text: 'TA ÅT DIG ÄRAN', soc: { sent: -3 }, temp: { ideopower: 1 }, tip: 'Blommorna var inte din förtjänst.' },
      { text: 'POSTA EN BILD PÅ EN SOMMARBLOMMA', soc: { follow: 3, sent: 3 }, tip: 'En prästkrage. Enkelt.' },
    ],
  },
  {
    id: 'so_desinfo_sjunker', icon: '\u{2705}', weight: 2, cooldown: 1000,
    title: 'LÖGNERNA BLIR FÄRRE',
    text: 'En granskning visar att andelen falska inlägg på nätet har minskat kraftigt sedan regeringen började satsa på faktagranskning och källkritik. Andra länder hör av sig och vill veta hur ni gjorde. Universitetet i {huvudstad} vill starta en internationell kurs.',
    when: (c) => c.soc.desinfoD < -8 && c.soc.fakta >= 1,
    choices: [
      { text: 'DELA ERFARENHETERNA MED ALLA LÄNDER', cost: { pp: 3 }, rel: 4, soc: { desinfo: -2 }, tip: 'Mjuk makt, i form av en kursplan.' },
      { text: 'STARTA KURSEN', cost: { money: 200 }, res: { rp: 15 }, rel: 2, tip: 'Studenter från hela världen till {huvudstad}.' },
      { text: 'FORTSÄTT SOM VANLIGT', soc: { desinfo: -1 }, tip: 'Det fungerar, så varför ändra?' },
    ],
  },
  {
    id: 'so_presstod_tidning', icon: '\u{1F4F0}', weight: 2, cooldown: 900,
    title: 'LOKALTIDNINGEN ÖVERLEVDE',
    text: 'Lokaltidningen i {stad} skulle läggas ner, men stödet till granskande journalistik på nätet räddade den. Nu har den avslöjat att kommunen betalat för mycket för en ny rondell, och flera hundra nya prenumeranter har anmält sig. Tidningens chefredaktör tackar men vill inte bli kallad «regeringens tidning».',
    when: (c) => c.soc.presstod >= 1 && c.demo >= 4,
    choices: [
      { text: 'HÅLL ARMLÄNGDS AVSTÅND, DET ÄR HELA POÄNGEN', soc: { desinfo: -3, sent: 3 }, ind: { pressfree: 1 }, tip: 'Stöd utan krav. Det är så det ska fungera.' },
      { text: 'FÖRLÄNG STÖDET TILL FLER TIDNINGAR', cost: { money: 300 }, soc: { desinfo: -4 }, ind: { pressfree: 1 }, tip: 'Fler orter får sin egen granskare.' },
      { text: 'STÄLL KRAV PÅ SNÄLLARE REPORTAGE', demo: [0, 6.5], temp: { statepower: 1 }, ind: { pressfree: -2 }, soc: { sent: -4 }, tip: 'Chefredaktören publicerar kravet på förstasidan.' },
    ],
  },

  // ===== FLER: BLANDAT =====
  {
    id: 'so_streamer_rekord', icon: '\u{1F3AE}', weight: 2, cooldown: 900, plat: 'any',
    title: 'SPELSTRÖMMEN SOM SLOG REKORD',
    text: 'En tjugoårig spelare från {stad} har strömmat ett spel i trettio timmar för en välgörenhetsinsamling på {plattform}. Han har samlat in pengar till en ny lekplats och har nu fler tittare än tv:s kvällsnyheter. Han har frågat om du vill vara med och spela en match.',
    when: (c) => c.soc.plats >= 2 && c.ind.medianage < 40 && c.soc.users > 50,
    choices: [
      { text: 'SPELA EN MATCH MED HONOM', risk: { chance: 0.5, win: { text: 'Du är förvånansvärt bra. Chatten går bananas.', soc: { follow: 10, sent: 8 } }, lose: { text: 'Du förlorar på tre sekunder. Chatten skrattar varmt.', soc: { follow: 6, sent: 4 } } }, tip: 'Du förlorar troligen. Det spelar ingen roll.' },
      { text: 'BETALA DEN SISTA BITEN AV LEKPLATSEN', cost: { money: 150 }, soc: { sent: 5 }, temp: { approval: 1 }, tip: 'Lekplatsen öppnar i maj.' },
      { text: 'TACKA NEJ', soc: { follow: -1 }, tip: 'Statsöverhuvuden spelar inte tv-spel. Eller?' },
    ],
  },
  {
    id: 'so_podd_inbjudan', icon: '\u{1F399}\u{FE0F}', weight: 2, cooldown: 900,
    title: 'LANDETS STÖRSTA PODD',
    text: 'Den mest lyssnade podden i {rike} leds av två komiker som pratar i tre timmar i sträck om allt och inget. De har bjudit in dig. Förra politikern som var med pratade om sina fötter i fyrtio minuter och blev sedan kallad «den mänskligaste politikern i landet».',
    when: (c) => c.soc.users > 45 && c.demo >= 4 && c.soc.follow < 35 && c.day > 60,
    choices: [
      { text: 'GÅ DIT, TRE TIMMAR UTAN MANUS', risk: { chance: 0.6, win: { text: 'Du pratar om din mormors köttbullar i en timme. Folk älskar dig.', soc: { follow: 8, sent: 8 }, temp: { approval: 2 } }, lose: { text: 'Du säger något dumt om cyklister. Klippet går runt.', soc: { sent: -6, viral: 12 } } }, tip: 'Tre timmar är lång tid att vara försiktig.' },
      { text: 'SKICKA EN MINISTER I STÄLLET', soc: { follow: 2 }, tip: 'Ministern pratar om fiskeregler. Lyssnarna somnar.' },
      { text: 'TACKA NEJ', soc: { sent: -1 }, tip: 'Säkert. Tråkigt.' },
    ],
  },
  {
    id: 'so_sprakpolisen', icon: '\u{270F}\u{FE0F}', weight: 2, cooldown: 1000,
    title: 'STAVFELET I PRESSMEDDELANDET',
    text: 'Regeringens viktiga inlägg om skolreformen innehöll ordet «utbilldning» med två l. Tusentals har skrivit om det och {hashtag} har blivit en tävling i att hitta stavfel i regeringens alla texter. Någon har redan hittat fyrtio. Skolreformen har ingen pratat om.',
    when: (c) => c.soc.konto >= 1 && c.soc.users > 40 && c.soc.viral > 40,
    rare: true,
    choices: [
      { text: 'SKÄMTA OM DET: «VI BEHÖVER UPPENBARLIGEN REFORMEN»', soc: { sent: 8, follow: 4 }, tip: 'Bästa försvaret är att vara först med skämtet.' },
      { text: 'RÄTTA I TYSTHET', soc: { sent: -1 }, tip: 'Skärmdumparna finns redan.' },
      { text: 'ANSTÄLL EN SPRÅKGRANSKARE', cost: { money: 50 }, soc: { follow: 1 }, tip: 'Hon hittar fyrtiotre fel till.' },
    ],
  },
  {
    id: 'so_tystnadsminut', icon: '\u{1F56F}\u{FE0F}', weight: 2, cooldown: 1000,
    title: 'FOLKET SÖRJER PÅ NÄTET',
    text: 'En älskad barnprogramsledare som har varit med i landets tv i fyrtio år har gått bort i hög ålder. Under {hashtag} delar folk sina minnen: sånger, ramsor, en docka som hette Pelle. Det är det mest delade ämnet någonsin i {rike}. Familjen har frågat om en minnesstund.',
    when: (c) => c.soc.users > 45 && c.ind.medianage > 30,
    rare: true,
    choices: [
      { text: 'ORDNA EN MINNESSTUND FÖR HELA LANDET', cost: { pp: 3 }, soc: { pol: -4, sent: 6 }, temp: { stability: 1 }, tip: 'Ett ögonblick där alla är överens.' },
      { text: 'POSTA ETT PERSONLIGT MINNE', soc: { sent: 4, follow: 2 }, tip: 'Du hade också en docka som hette Pelle.' },
      { text: 'LÅT FAMILJEN SÖRJA I FRED', soc: { sent: 2 }, tip: 'En del saker hör inte till regeringen.' },
    ],
  },
  {
    id: 'so_desinfo_halsa', icon: '\u{1F48A}', weight: 2, cooldown: 900,
    title: 'KUREN SOM INTE FINNS',
    text: 'Ett påstående sprids på nätet om att man kan bli frisk från förkylning genom att äta en hel lök före frukost. Folk köper upp all lök i {stad}, och vårdcentralerna får samtal från människor som undrar om de ska sluta med sin vanliga medicin. Läkarförbundet ber om hjälp.',
    when: (c) => c.soc.desinfo > 40 && c.soc.users > 40 && c.soc.fakta < 2,
    choices: [
      { text: 'LÅT LANDETS ÖVERLÄKARE SVARA PÅ ALLA KONTON', cost: { pp: 3 }, soc: { desinfo: -5 }, tip: 'En läkare i vit rock, lugn röst, inga lökar.' },
      { text: 'INFÖR FAKTAGRANSKNING AV HÄLSORÅD', cost: { pp: 5 }, verktyg: ['fakta', 1], soc: { desinfo: -4 }, tip: 'Hälsoråd märks: granskat eller inte.' },
      { text: 'LÖK SKADAR VÄL INTE', soc: { desinfo: 4 }, tip: 'Inte löken. Men att sluta med medicinen gör det.' },
    ],
  },
  {
    id: 'so_skarmtid_lag_klagan', icon: '\u{23F0}', weight: 2, cooldown: 900,
    title: 'SKÄRMTIDSLAGEN KRITISERAS',
    text: 'Skärmtidslagen har börjat märkas. Telefoner låser sig klockan tio på kvällen för alla under arton. Föräldrar är mest nöjda, men tonåringar har startat {hashtag} och säger att de inte längre kan plugga på kvällen, prata med kompisar i andra tidszoner eller lyssna på ljudböcker.',
    when: (c) => c.soc.skarmtid >= 2,
    choices: [
      { text: 'GÖR UNDANTAG FÖR SKOLAPPAR OCH LJUDBÖCKER', cost: { pp: 3 }, soc: { sent: 5 }, tip: 'En rimlig kompromiss.' },
      { text: 'MILDRA LAGEN ETT STEG', verktyg: ['skarmtid', -1], soc: { sent: 6 }, tip: 'Tonåringarna firar. Föräldrarna suckar.' },
      { text: 'LAGEN STÅR FAST', soc: { sent: -4 }, ind: { happiness: 0.1 }, tip: 'Sömn är också viktigt.' },
    ],
  },
  {
    id: 'so_nationell_app_valj', icon: '\u{1F4F2}', weight: 2, cooldown: 1200,
    title: 'EN EGEN APP FÖR LANDET?',
    text: 'Inrikesministern föreslår att staten bygger en egen app med nyheter, chatt och kortvideor. «Då slipper vi utländska plattformar som inte lyssnar på oss.» Ingenjörerna säger att det tar ett år och kostar mycket. Folket undrar om det är en app eller ett öra.',
    when: (c) => c.soc.riksapp < 1 && c.demo < 4.5 && c.soc.foreign >= 2,
    choices: [
      { text: 'BYGG APPEN', demo: [0, 4.5], cost: { pp: 10 }, verktyg: ['riksapp', 1], soc: { follow: 5, vpn: 3 }, temp: { statepower: 2 }, tip: 'En egen app är en egen röst. Och egna ögon.' },
      { text: 'SATSA PÅ ATT GÖRA DE ANDRA APPARNA TRYGGARE', cost: { pp: 4 }, verktyg: ['moder', 1], soc: { sent: 2 }, tip: 'Regler i stället för egna appar.' },
      { text: 'GLÖM DET', soc: { sent: 1 }, tip: 'Det finns redan tillräckligt med appar.' },
    ],
  },
  {
    id: 'so_moderering_overdriven', icon: '\u{1F9F9}', weight: 2, cooldown: 800,
    title: 'FILTREN TAR BORT FÖR MYCKET',
    text: 'De nya reglerna för innehållsmoderering har fått plattformarna att bli överförsiktiga. En konstutställning med klassiska målningar har tagits bort, ett inlägg om svampplockning stoppades och en bonde fick sitt konto avstängt efter en bild på en tjur. Konstnärerna i {stad} protesterar.',
    when: (c) => c.soc.moder >= 2 && c.soc.users > 35,
    choices: [
      { text: 'BE PLATTFORMARNA ANSTÄLLA MÄNNISKOR, INTE FILTER', cost: { pp: 4 }, soc: { sent: 5 }, tip: 'Människor ser skillnad på en tjur och ett hot.' },
      { text: 'MILDRA REGLERNA ETT STEG', verktyg: ['moder', -1], soc: { sent: 4, desinfo: 2 }, tip: 'Konsten kommer tillbaka. Lite skräp också.' },
      { text: 'HELLRE FÖR MYCKET ÄN FÖR LITE', soc: { sent: -4, desinfo: -2 }, tip: 'Tjuren får vänta.' },
    ],
  },
  {
    id: 'so_utomlands_kritik', icon: '\u{1F30D}', weight: 2, cooldown: 900,
    title: 'VÄRLDEN TITTAR PÅ VÅRT NÄT',
    text: 'En internationell organisation har publicerat sin årliga lista över internetfrihet. {rike} har rasat flera placeringar på grund av blockeringar, censur och övervakning. Flera länder hotar att frysa samarbeten, och utländska turister undrar om deras appar fungerar vid gränsen.',
    kind: 'frihet',
    when: (c) => c.soc.netfree < 40 && (c.soc.blocked >= 1 || c.soc.censur >= 2 || c.soc.overv >= 2) && c.day > 120,
    choices: [
      { text: 'LOVA REFORMER OCH LÄTTA PÅ CENSUREN', cost: { pp: 5 }, verktyg: ['censur', -1], rel: 5, soc: { sent: 5, vpn: -3 }, griev: -4, tip: 'Världen ser en förändring. Hemma blir det lite friare.' },
      { text: 'KALLA LISTAN PARTISK', rel: -2, temp: { ideopower: 1 }, tip: 'Listan blir inte bättre av det.' },
      { text: 'BJUD IN ORGANISATIONEN PÅ BESÖK', demo: [3.5, 10], cost: { pp: 3 }, rel: 3, tip: 'Visa vad som fungerar, erkänn det som inte gör det.' },
      { text: 'STÄNG ORGANISATIONENS HEMSIDA I LANDET', demo: [0, 4], rel: -5, soc: { vpn: 4, sent: -4 }, temp: { statepower: 1 }, tip: 'Det blir punkt ett i nästa års rapport.' },
    ],
  },
  {
    id: 'so_tillbaka_till_brev', icon: '\u{2709}\u{FE0F}', weight: 2, cooldown: 1000,
    title: 'FOLK SKRIVER BREV IGEN',
    text: 'Eftersom nätet är blockerat och övervakat har något oväntat hänt: posten rapporterar att antalet handskrivna brev har tredubblats. Folk skickar vykort, dikter och recept. Frimärken säljer slut i {stad}. Säkerhetstjänsten frågar om de ska börja öppna breven också.',
    kind: 'frihet',
    when: (c) => (c.soc.blocked >= 2 || c.soc.shutdown >= 1) && c.soc.overv >= 1,
    choices: [
      { text: 'NEJ, BREVEN FÅR VARA I FRED', soc: { sent: 4 }, griev: -3, tip: 'Brevhemligheten är gammal och fin.' },
      { text: 'ÖPPNA NÅGRA AV BREVEN', demo: [0, 4], cost: { pp: 4 }, verktyg: ['overv', 1], griev: 6, soc: { sent: -8 }, temp: { freedom: -2 }, tip: 'Folk skriver i kod. Det blir mest om väder.' },
      { text: 'GE UT ETT NYTT FRIMÄRKE MED DITT ANSIKTE', cost: { money: 50 }, temp: { ideopower: 1 }, soc: { sent: -2 }, tip: 'Folk sätter det upp och ner.' },
    ],
  },
];
