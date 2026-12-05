// IMPERIUM V5.24 BROTT 2 — HÄNDELSER OM DE NYA BROTTEN.
// Carl: «Lägg också till många många fler brott och fler events som är kopplade till brott.»
// Statistiken har 35 nya brotts- och rättsmått (crime2.js): sexualbrott, våld i nära relationer,
// brott mot barn, hedersbrott, olaga förföljelse, våld mot blåljuspersonal, upplopp, läktarvåld,
// näthat, häleri, stöld ur bil, metall-, båt-, bygg- och godsstölder, vapen- och människo-
// smuggling, barn i gängen, våld på beställning, beskyddarverksamhet, vittneshot, terrorbrott,
// dopningsbrott, olagligt spel, mutbrott, skattebrott, kort-, försäkrings- och kärleks-
// bedrägerier, bokföringsbrott, trafikbrott, drograttfylleri, poliskorruption, fängelsevåld och
// civila vapen. Händelserna graderas på måtten (c.ind.X), på c.trend(X), c.crimeRise och på
// missnöjet 🚨 TRYGGHETEN (c.grievOf('trygghet')). Valens ind-chocker gäller mått i SHOCKS
// (crime2.js lägger till de nya).
// Avsnitten:
//   familjen       våld i hemmet, barn som far illa, heder, förföljelse, sexualbrott
//   gängen         barnen som värvas, beställt våld, beskyddarpengar, vittnen och domare
//   stölderna      koppar, katalysatorer, bilar, båtar, byggen, lastbilar och hälare
//   gränsen        vapen i containrar, smugglare, terrorhot, dopning, spel
//   pengarna       kort, kärleksbedragare, försäkringar, skatter, mutor, bokföring
//   trafiken       droger bakom ratten, körkortslösa, mopeder
//   rättsväsendet  poliser som läcker, fängelser som kokar, häkten som är fulla
//   gatan          upplopp, läktare, stenar mot ambulanser, näthat
//   folket         medborgargarden, trygghetsvandringar, statistiken och kuriosa
// Inget våld beskrivs i detalj — familjespel.
export const EVENTS = [

  // ===== FAMILJEN =====
  {
    id: 'br2_kvinnojouren', icon: '\u{1F3E0}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'KVINNOJOUREN ÄR FULL',
    text: 'Kvinnojouren i {stad} har inte haft en ledig plats på tre månader. Personalen ringer runt till hotell när någon behöver fly hemifrån mitt i natten, och kommunen säger att pengarna tog slut i mars. Föreningen ber regeringen om ett fast bidrag och fler skyddade boenden i hela landet.',
    when: (c) => c.trend('domviolence') >= 0 && (c.ind.domviolence ?? 150) > 230 && c.day > 30,
    choices: [
      { text: 'BYGG SKYDDADE BOENDEN I HELA LANDET', cost: { money: 220 }, perm: { welfare: 1 }, griev: -5, ind: { domviolence: -8 }, tip: 'Ett boende kostar som en polisbil om året. Det räddar fler än en polisbil.' },
      { text: 'GE JOUREN ETT FAST BIDRAG', cost: { money: 80 }, temp: { welfare: 1 }, griev: -2, ind: { domviolence: -3 }, next: 'br2_kontaktforbud', tip: 'Jouren kan anställa en person till. Telefonen ringer ändå hela natten.' },
      { text: 'HÄNVISA TILL KOMMUNEN', temp: { approval: -2 }, griev: 4, ind: { domviolence: 4 }, tip: 'Kommunen hänvisar till regionen. Regionen hänvisar till staten.' },
    ],
  },
  {
    id: 'br2_kontaktforbud', icon: '\u{1F4E1}', chain: true, kind: 'trygghet',
    title: 'FOTBOJA FÖR KONTAKTFÖRBUD',
    text: 'Jouren i {stad} har räknat: var tredje kvinna som fått kontaktförbud har ändå blivit uppsökt av mannen hon skyddas från. Polisen får veta det först när det redan har hänt. Åklagarna vill att den som bryter mot ett kontaktförbud ska bära fotboja som larmar när han närmar sig.',
    choices: [
      { text: 'INFÖR FOTBOJA VID KONTAKTFÖRBUD', cost: { money: 120 }, temp: { freedom: -1, safety: 2 }, griev: -4, ind: { domviolence: -10, stalking: -12 }, tip: 'En liten svart dosa vid ankeln. Den säger ifrån innan någon hinner knacka på.' },
      { text: 'LÅT DOMSTOLARNA AVGÖRA FALL FÖR FALL', cost: { pp: 5 }, griev: -1, ind: { stalking: -4 }, tip: 'Domstolarna är noggranna. De har också sex månaders kö.' },
      { text: 'DET FÅR RÄCKA MED PAPPRET', griev: 3, ind: { stalking: 5 }, tip: 'Ett kontaktförbud är ett papper. Papper har aldrig stoppat någon i en trappuppgång.' },
    ],
  },
  {
    id: 'br2_barnahuset', icon: '\u{1F9F8}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'BARNAHUSET HAR KÖ',
    text: 'Barnahuset i {stad} är stället där barn som farit illa förhörs av polis, läkare och socialtjänst i samma rum, så att de bara behöver berätta en gång. Nu är det sex veckors kö. Under tiden bor många barn kvar hemma. Personalen vill ha fler barnahus och fler förhörsledare som är vana vid barn.',
    when: (c) => c.trend('childabuse') >= 0 && (c.ind.childabuse ?? 200) > 360 && c.day > 20,
    choices: [
      { text: 'ÖPPNA BARNAHUS I VARJE REGION', cost: { money: 180 }, perm: { welfare: 1 }, griev: -5, ind: { childabuse: -8 }, tip: 'Det blir ett hus med mjuka soffor och inga uniformer. Det är precis meningen.' },
      { text: 'UTBILDA FLER FÖRHÖRSLEDARE', cost: { money: 70 }, temp: { welfare: 1 }, griev: -2, ind: { childabuse: -3 }, tip: 'Att prata med ett barn som är rädd är ett yrke. Det lärs inte ut på en eftermiddag.' },
      { text: 'KÖN FÅR BETAS AV I TUR OCH ORDNING', temp: { approval: -2 }, griev: 4, ind: { childabuse: 4 }, tip: 'Sex veckor är kort för en myndighet. För ett barn är det en hel termin.' },
    ],
  },
  {
    id: 'br2_lararna_ser', icon: '\u{1F34E}', weight: 2, cooldown: 1000, kind: 'trygghet',
    title: 'LÄRARNA SOM SER',
    text: 'En granskning visar att lärarna i {stad} ofta märker när ett barn far illa — blåmärken, trötthet, ingen matsäck på utflykten — men att bara hälften av dem anmäler till socialtjänsten. De är osäkra på vad som räknas, och rädda för föräldrarna. Rektorerna vill ha tydliga regler och någon att ringa.',
    when: (c) => (c.ind.childabuse ?? 200) > 250 && c.trend('childabuse') > 0,
    choices: [
      { text: 'TYDLIG ANMÄLNINGSPLIKT OCH EN STÖDLINJE', cost: { money: 60 }, temp: { welfare: 2 }, griev: -3, ind: { childabuse: -6 }, tip: 'En lärare som vet vad den ska göra gör det. En som är osäker väntar till nästa vecka.' },
      { text: 'SKOLKURATOR PÅ VARJE SKOLA', cost: { money: 160 }, perm: { welfare: 1 }, griev: -4, ind: { childabuse: -8 }, tip: 'En kurator med öppen dörr hör saker som ingen enkät fångar.' },
      { text: 'LITA PÅ LÄRARNAS OMDÖME', griev: 2, ind: { childabuse: 3 }, tip: 'Omdömet finns. Det som saknas är modet och tiden.' },
    ],
  },
  {
    id: 'br2_tjejjouren', icon: '\u{1F9E3}', weight: 2, cooldown: 1000, kind: 'trygghet',
    title: 'FLICKORNA PÅ FRITIDSGÅRDEN',
    text: 'Tjejjouren i {stad} berättar om flickor som inte får gå på simlektioner, inte får ha egen telefon och vet att släkten redan har bestämt vem de ska gifta sig med. Några har sökt skydd. Föreningen vill ha pengar, utbildning för lärare och socialsekreterare, och skyddade boenden för unga.',
    when: (c) => c.trend('honorcrime') >= 0 && (c.ind.honorcrime ?? 1) > 1.3 && c.day > 40,
    choices: [
      { text: 'UTBILDA SKOLA OCH SOCIALTJÄNST', cost: { money: 100 }, perm: { integration: 1 }, griev: -3, ind: { honorcrime: -12 }, tip: 'Den som vet vad den ska titta efter ser det. Det tar ett år innan det syns.' },
      { text: 'STÖD TJEJJOURERNA', cost: { money: 60 }, temp: { integration: 2 }, griev: -2, ind: { honorcrime: -6 }, tip: 'Jourerna har telefonerna. Flickorna har numret sparat under ett annat namn.' },
      { text: 'DET ÄR EN FRÅGA FÖR FAMILJERNA', temp: { integration: -2 }, griev: 3, ind: { honorcrime: 6 }, tip: 'Det var just familjerna flickorna ringde om.' },
    ],
  },
  {
    id: 'br2_fler_anmaler', icon: '\u{1F4DD}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'FLER VÅGAR ANMÄLA',
    text: 'Anmälningarna av sexualbrott har ökat igen. Forskarna tror att fler vågar anmäla, vilket de ser som något bra. Polisen säger att utredarna inte hinner: varje utredare har nittio ärenden, och många läggs ner för att ingen hann prata med vittnena i tid. Brottsofferjouren kräver besked.',
    when: (c) => (c.ind.sexcrime ?? 60) > 110 && c.trend('sexcrime') > 0,
    choices: [
      { text: 'ANSTÄLL FLER UTREDARE', cost: { money: 200 }, temp: { safety: 2 }, griev: -4, ind: { sexcrime: -6, policetrust: 3 }, tip: 'Fler utredare betyder att någon ringer tillbaka. Det är mer än många får i dag.' },
      { text: 'STÖDCENTER FÖR BROTTSOFFER', cost: { pp: 10 }, law: ['victims', 'supportcentres'], temp: { welfare: 1 }, griev: -3, ind: { policetrust: 2 }, tip: 'Ett stödcenter klarar inte upp brott. Det gör att offren orkar hela vägen till rättegången.' },
      { text: 'SÄG ATT ÖKNINGEN ÄR ETT GOTT TECKEN', temp: { approval: -2 }, griev: 4, ind: { feelsafe: -2 }, tip: 'Det kan vara sant. Det låter ändå märkligt i en presskonferens.' },
    ],
  },
  {
    id: 'br2_samtycke', icon: '\u{1F91D}', weight: 1, cooldown: 1500, kind: 'trygghet',
    title: 'LAGEN OM SAMTYCKE',
    text: 'En rättegång i {huvudstad} har startat en stor debatt. Domstolen friade den åtalade för att det inte gick att bevisa hot eller våld — bara att den andra inte hade sagt ja. Juristerna är oeniga, men tusentals har skrivit på ett upprop om en lag där det som räknas är om båda ville.',
    when: (c) => c.trend('sexcrime') >= 0 && (c.ind.sexcrime ?? 60) > 70 && c.day > 100 && c.demo > 5,
    choices: [
      { text: 'INFÖR EN SAMTYCKESLAG', cost: { pp: 12 }, perm: { freedom: 1 }, griev: -4, ind: { sexcrime: -5, policetrust: 2 }, tip: 'Lagen ändrar frågan i rättssalen. Och, säger forskarna, lite grann i samhället.' },
      { text: 'UTRED FRÅGAN I TRE ÅR', cost: { pp: 3 }, temp: { approval: -1 }, griev: 1, tip: 'Utredningen blir 800 sidor. Debatten tar slut långt innan den är klar.' },
      { text: 'DOMSTOLEN HAR SAGT SITT', temp: { approval: -2 }, griev: 3, tip: 'Det har den. Det är just det folket är upprört över.' },
    ],
  },
  {
    id: 'br2_forfoljd', icon: '\u{1F440}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'FÖRFÖLJD I TVÅ ÅR',
    text: 'En sjuksköterska i {stad} har berättat i tv hur hennes förra partner har följt efter henne i två år: bilen utanför jobbet, tvåhundra sms i veckan, blommor på trappan. Hon har anmält elva gånger. Varje anmälan har utretts för sig, och ingen har sett helheten. Nu har hon flyttat till en annan stad.',
    when: (c) => (c.ind.stalking ?? 20) > 28 && c.day > 30,
    choices: [
      { text: 'EN UTREDARE SOM SER HELA KEDJAN', cost: { money: 90 }, temp: { safety: 1 }, griev: -3, ind: { stalking: -12 }, tip: 'Elva anmälningar hos samma utredare blir ett mönster. Hos elva olika blir de ingenting.' },
      { text: 'SKÄRP STRAFFET FÖR FÖRFÖLJELSE', cost: { pp: 8 }, temp: { safety: 1, freedom: -1 }, griev: -2, ind: { stalking: -6 }, tip: 'Ett hårdare straff hjälper den dag någon döms. Problemet är vägen dit.' },
      { text: 'RÅDA HENNE ATT BYTA NUMMER', temp: { approval: -2 }, griev: 4, ind: { stalking: 5 }, tip: 'Hon har bytt nummer fyra gånger. Han har hittat det fyra gånger.' },
    ],
  },
  {
    id: 'br2_familjecentralen', icon: '\u{1F46A}', weight: 1, cooldown: 1200, kind: 'valfard',
    title: 'FAMILJECENTRALEN I {STAD}',
    text: 'I {stad} finns en familjecentral där barnmorska, BVC, socialtjänst och öppen förskola delar hus. Föräldrar som har det svårt får hjälp innan det går för långt, och anmälningarna om barn som far illa har sjunkit med en tredjedel på fem år. Andra kommuner vill göra likadant men saknar pengar.',
    when: (c) => ((c.ind.childabuse ?? 200) > 300 || (c.ind.domviolence ?? 150) > 250) && c.trend('childabuse') > 0 && c.day > 60,
    choices: [
      { text: 'FAMILJECENTRALER I HELA LANDET', cost: { money: 200 }, perm: { welfare: 1, qol: 1 }, griev: -4, ind: { childabuse: -6, domviolence: -5 }, tip: 'Förebyggande syns aldrig på löpsedlarna. Det syns i statistiken om tio år.' },
      { text: 'ETT FÖRSÖK I TRE KOMMUNER', cost: { money: 50 }, griev: -1, ind: { childabuse: -2 }, tip: 'Tre kommuner, tre utvärderingar, tre år. Sedan kanske.' },
      { text: 'KOMMUNERNA FÅR SKÖTA DET SJÄLVA', temp: { welfare: -1 }, griev: 2, tip: 'Rika kommuner får familjecentraler. De andra får broschyrer.' },
    ],
  },

  // ===== GÄNGEN OCH BARNEN =====
  {
    id: 'br2_barnet_uppdraget', icon: '\u{1F9D2}', weight: 3, cooldown: 800, kind: 'trygghet',
    title: 'FJORTONÅRINGEN MED UPPDRAGET',
    text: 'Polisen i {stad} grep i natt en fjortonåring som var på väg till en adress med ett "uppdrag" från ett gäng. Han hade fått det i en chattapp, tillsammans med ett löfte om pengar. Han är för ung för att dömas. Hans mamma säger till lokaltidningen att hon har bett socialtjänsten om hjälp i ett år.',
    when: (c) => (c.ind.gangrecruit ?? 10) > 14 && (c.trend('gangrecruit') > 0 || c.grievOf('trygghet') > 10) && c.day > 30,
    choices: [
      { text: 'SOCIALA INSATSER INNAN DET ÄR FÖR SENT', cost: { money: 150 }, temp: { welfare: 1 }, griev: -3, ind: { gangrecruit: -8 }, next: ['br2_mamman_ringde', null], tip: 'En socialsekreterare med tid gör mer än tio med kö.' },
      { text: 'SÄNK STRAFFBARHETSÅLDERN', cost: { pp: 12 }, law: ['juvenile_justice', 'age12'], temp: { freedom: -2, safety: 1 }, griev: -4, ind: { gangrecruit: -4 }, tip: 'Gängen frågar då elvaåringar i stället, säger forskarna. Polisen tror dem.' },
      { text: 'LÅT SOCIALTJÄNSTEN SKÖTA DET', griev: 4, ind: { gangrecruit: 6, feelsafe: -2 }, tip: 'Socialtjänsten i {stad} har fyrtio ärenden per handläggare.' },
    ],
  },
  {
    id: 'br2_mamman_ringde', icon: '\u{260E}\u{FE0F}', chain: true, kind: 'trygghet',
    title: 'MAMMAN SOM RINGDE POLISEN',
    text: 'Mamman till fjortonåringen i {stad} har gjort något ovanligt: hon har själv ringt polisen och berättat vilka som skickade sonen. Nu får familjen hot. Hon ber om hjälp att flytta till en annan stad och att sonen får börja om i en skola där ingen känner honom. Hela stadsdelen följer vad som händer.',
    choices: [
      { text: 'FLYTTA FAMILJEN OCH GE SONEN EN NY START', cost: { money: 80 }, griev: -4, ind: { gangrecruit: -4, witnessintim: -5 }, tip: 'En ny adress kostar lite. Att andra föräldrar ser att det går är värt mycket.' },
      { text: 'STARTA ETT AVHOPPARPROGRAM FÖR UNGA', cost: { money: 140 }, law: ['organized_crime', 'exitprog'], temp: { integration: 1 }, griev: -3, ind: { gangrecruit: -7, contractviolence: -5 }, tip: 'Ett program där någon finns där klockan tre på natten. Det är då frågan kommer.' },
      { text: 'TACKA HENNE OCH AVSLUTA ÄRENDET', temp: { approval: -1 }, griev: 3, ind: { witnessintim: 4 }, tip: 'Stadsdelen ser också vad som händer när man ringer.' },
    ],
  },
  {
    id: 'br2_bestallt_vald', icon: '\u{1F4F1}', weight: 2, cooldown: 800, kind: 'trygghet', react: true,
    title: 'VÅLD PÅ BESTÄLLNING',
    text: 'Polisen beskriver ett nytt mönster: gängledarna sitter i andra länder och beställer våld via krypterade appar. Uppdragen läggs ut som annonser, med pris, och tas av tonåringar som aldrig har träffat den som beställer. I {stad} har tre sådana uppdrag stoppats den senaste månaden — i sista minuten.',
    when: (c) => (c.ind.contractviolence ?? 2) > 3 && c.trend('contractviolence') > 0,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR DEN SOM BESTÄLLER', cost: { pp: 10 }, temp: { safety: 2 }, griev: -4, ind: { contractviolence: -12 }, tip: 'Den som beställer döms som om den gjort det själv. Om polisen hittar den.' },
      { text: 'KRÄV ATT APPARNA LÄMNAR UT UPPGIFTER', cost: { pp: 6 }, rel: -1, temp: { freedom: -1 }, griev: -2, ind: { contractviolence: -8 }, tip: 'Apparna säger nej. Sedan ja. Sedan finns det en ny app.' },
      { text: 'BEGÄR UTLÄMNING AV LEDARNA', cost: { pp: 8 }, rel: -2, tip: 'Länderna där de sitter svarar om ett år. Kanske.',
        risk: { chance: 0.4,
          win: { text: 'Två av ledarna lämnas ut. Annonserna försvinner från apparna under en månad.', griev: -5, ind: { contractviolence: -18 } },
          lose: { text: 'Landet vägrar. Ledarna lägger upp en bild från en pool.', griev: 3, ind: { contractviolence: 5 } } } },
      { text: 'DET ÄR POLISENS SAK', griev: 5, ind: { feelsafe: -2, contractviolence: 5 }, tip: 'Polisen håller med. De skulle bara vilja ha verktygen.' },
    ],
  },
  {
    id: 'br2_varvningsforbud', icon: '\u{1F6AB}', weight: 2, cooldown: 1000, kind: 'trygghet',
    title: 'FÖRBJUD ATT VÄRVA BARN',
    text: 'Ett upprop från föräldrar i flera städer kräver ett nytt brott: att värva barn till kriminalitet. I dag kan den som lockar en trettonåring att förvara narkotika komma undan, eftersom det är barnet som har väskan. Juristerna säger att det går att skriva en sådan lag. Polisen säger att den behövs.',
    when: (c) => (c.ind.gangrecruit ?? 10) > 20 && c.grievOf('trygghet') > 8,
    choices: [
      { text: 'GÖR VÄRVNING AV BARN TILL ETT GROVT BROTT', cost: { pp: 12 }, temp: { safety: 2 }, griev: -6, ind: { gangrecruit: -10 }, tip: 'Den som skickar barnet åker dit. Gängen måste då göra jobbet själva.' },
      { text: 'SKÄRP DET SOM REDAN FINNS', cost: { pp: 5 }, griev: -2, ind: { gangrecruit: -4 }, tip: 'Det som redan finns används sällan. Det blir inte mer använt för att det skärps.' },
      { text: 'VÄNTA PÅ UTREDNINGEN', temp: { approval: -2 }, griev: 4, ind: { gangrecruit: 4 }, tip: 'Utredningen blir klar när dagens trettonåringar fyller arton.' },
    ],
  },
  {
    id: 'br2_krogen_betalar', icon: '\u{1F37D}\u{FE0F}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'KROGEN SOM SLUTADE BETALA',
    text: 'En krögare i {stad} har berättat för polisen att hon i två år betalat ett gäng varje månad för att få ha restaurangen i fred. Nu har hon slutat betala och vill vittna. Hon säger att minst tio andra krogar och frisörsalonger på samma gata betalar. Ingen av dem vill prata.',
    when: (c) => (c.ind.racket ?? 5) > 7 && c.trend('racket') > 0 && c.day > 30,
    choices: [
      { text: 'POLISSKYDD FÖR HENNE OCH GATAN', cost: { money: 120 }, temp: { safety: 1 }, griev: -3, ind: { racket: -10, witnessintim: -4 }, tip: 'Två poliser på gatan i ett halvår. Gänget märker det. Det gör de andra krögarna också.' },
      { text: 'EN TIPSLINJE FÖR FÖRETAGARE', cost: { money: 40 }, griev: -1, ind: { racket: -5 }, tip: 'Anonym, gratis och öppen dygnet runt. Den första veckan ringer ingen. Den andra ringer fyrtio.' },
      { text: 'LÅT POLISEN UTREDA SOM VANLIGT', temp: { factory: -1 }, griev: 3, ind: { racket: 6 }, next: [null, 'br2_branden_storgatan'], tip: 'Som vanligt betyder att anmälan ligger i en hög.' },
    ],
  },
  {
    id: 'br2_branden_storgatan', icon: '\u{1F525}', chain: true, kind: 'trygghet',
    title: 'BRANDEN PÅ STORGATAN',
    text: 'I natt brann restaurangen i {stad} vars ägare slutade betala gänget. Ingen skadades, men lokalen är förstörd. Grannarna har samlat in pengar till en ny start, och krögare i hela landet har satt upp lappar i fönstren: "Vi betalar inte." Polisen har två misstänkta, men vittnena har redan börjat tveka.',
    choices: [
      { text: 'BYGG UPP RESTAURANGEN MED STATENS HJÄLP', cost: { money: 100 }, temp: { approval: 3, safety: 1 }, griev: -4, ind: { racket: -8 }, tip: 'Att den öppnar igen är det tydligaste svaret gänget kan få.' },
      { text: 'VITTNENA FÅR VITTNA ANONYMT', cost: { pp: 10 }, law: ['witnesses', 'anonymous'], temp: { freedom: -1 }, griev: -3, ind: { witnessintim: -10, racket: -5 }, tip: 'Försvarsadvokaterna protesterar. Vittnena vågar komma.' },
      { text: 'BEKLAGA OCH GÅ VIDARE', temp: { approval: -3 }, griev: 5, ind: { racket: 8, feelsafe: -2 }, tip: 'Lapparna i fönstren tas ner en efter en.' },
    ],
  },
  {
    id: 'br2_gangets_bolag', icon: '\u{1F3E2}', weight: 2, cooldown: 1000, kind: 'trygghet',
    title: 'GÄNGETS FÖRETAG',
    text: 'En granskning visar att ett av de stora gängen i {stad} äger städfirmor, en bilverkstad och två hemtjänstbolag — och att kommunen har köpt tjänster av dem för miljoner. Pengarna från narkotikan tvättas genom vanliga fakturor. Revisorerna säger att det syntes, om någon hade tittat.',
    when: (c) => (c.ind.racket ?? 5) > 10 && (c.ind.laborcrime ?? 3) > 3 && c.trend('racket') >= 0 && c.day > 60,
    choices: [
      { text: 'GRANSKA ALLA LEVERANTÖRER TILL KOMMUNERNA', cost: { money: 100 }, temp: { corruption: -2 }, griev: -3, ind: { racket: -6, bookkeeping: -8 }, tip: 'Det blir trögare att handla upp städning. Det blir också svårare att tvätta pengar.' },
      { text: 'STOPPA BOLAGEN MED TILLSTÅNDSKRAV', cost: { pp: 8 }, temp: { factory: -1, corruption: -2 }, griev: -2, ind: { racket: -10 }, tip: 'Tillstånd för allt. Gängen anställer en jurist. Hederliga småföretagare anställer ingen.' },
      { text: 'DE BETALAR JU SKATT', temp: { corruption: 2 }, griev: 3, ind: { racket: 5 }, tip: 'Det gör de. Med pengar från fel håll.' },
    ],
  },
  {
    id: 'br2_vittnet_tystnade', icon: '\u{1F910}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: 'VITTNET SOM TYSTNADE',
    text: 'Rättegången om skottlossningen i {stad} har kollapsat. Huvudvittnet, en ung man som såg allt, säger plötsligt att han inte minns någonting. Alla i rättssalen förstår varför. Åklagaren säger att det är fjärde gången i år som ett vittne tystnar mitt i en rättegång, och att gängen vet att det fungerar.',
    when: (c) => (c.ind.witnessintim ?? 30) > 45 && c.trend('witnessintim') > 0 && c.day > 30,
    choices: [
      { text: 'LÅT VITTNEN VARA ANONYMA', cost: { pp: 12 }, law: ['witnesses', 'anonymous'], temp: { freedom: -1 }, griev: -4, ind: { witnessintim: -15, murdersolved: 3 }, tip: 'Rättssäkerheten och vittnets säkerhet drar åt olika håll.' },
      { text: 'STÖDPERSONER FÖR ALLA VITTNEN', cost: { money: 100 }, griev: -2, ind: { witnessintim: -8 }, tip: 'Någon som följer med till rätten och svarar i telefon efteråt. Det räcker längre än man tror.' },
      { text: 'GE VITTNESMÅLET FRÅN POLISFÖRHÖRET VIKT', cost: { pp: 6 }, temp: { freedom: -1 }, griev: -2, ind: { witnessintim: -6, murdersolved: 2 }, tip: 'Det som sades första kvällen gäller, även om vittnet glömt det i rätten.' },
      { text: 'DET ÄR DOMSTOLENS SAK', griev: 4, ind: { murdersolved: -2, witnessintim: 5 }, tip: 'Domstolen dömer på det som sägs i rätten. Det är just det problemet.' },
    ],
  },
  {
    id: 'br2_domarens_krans', icon: '\u{1F490}', weight: 1, cooldown: 1200, kind: 'trygghet',
    title: 'DOMAREN FICK EN KRANS',
    text: 'En domare i {stad} hittade i morse en begravningskrans utanför sin dörr, med sitt eget namn på bandet. Hon dömer i ett stort gängmål nästa vecka. Domstolsverket vill ha säkerhetskontroller i alla tingsrätter, skyddade bostadsadresser för domare och rätt att hålla de misstänkta häktade under hela målet.',
    when: (c) => (c.ind.witnessintim ?? 30) > 80 && c.trend('witnessintim') > 0 && c.day > 60,
    choices: [
      { text: 'SÄKRA ALLA TINGSRÄTTER', cost: { money: 200 }, temp: { statepower: 2 }, griev: -4, ind: { witnessintim: -10 }, tip: 'Metalldetektorer och vakter. Domstolen blir lite mindre öppen och mycket tryggare.' },
      { text: 'HÅLL GÄNGMISSTÄNKTA HÄKTADE', cost: { pp: 15 }, law: ['pretrial', 'gangdetention'], temp: { freedom: -2, safety: 2 }, griev: -5, ind: { witnessintim: -12 }, tip: 'Häktet blir fullt. Vittnena kan andas.' },
      { text: 'GE DOMAREN POLISSKYDD UNDER MÅLET', cost: { money: 30 }, griev: -1, ind: { witnessintim: -3 }, tip: 'En domare är skyddad. Det finns sex hundra till.' },
      { text: 'DOMARE MÅSTE TÅLA EN DEL', temp: { statepower: -2 }, griev: 3, ind: { witnessintim: 6 }, tip: 'Domare tål mycket. Det är inte de som ska ge efter.' },
    ],
  },
  {
    id: 'br2_tranaren', icon: '\u{26BD}', weight: 2, cooldown: 1000,
    title: 'TRÄNAREN SOM RÄDDADE KVARTERET',
    text: 'En fotbollstränare i {stad} har öppnat planen varje kväll i tre år — gratis, med ljus till tio och smörgåsar i en kylväska. Hälften av pojkarna i laget hade enligt socialtjänsten börjat hänga med fel personer. Nu går alla i skolan, och två har fått stipendier. Klubben vill ha ett bidrag för att göra likadant i fler stadsdelar.',
    when: (c) => (c.ind.gangrecruit ?? 10) > 12 && c.trend('gangrecruit') > 0 && c.day > 40,
    choices: [
      { text: 'BYGG FLER PLANER OCH HALLAR', cost: { money: 150 }, law: ['sports', 'facilities'], perm: { qol: 1 }, griev: -3, ind: { gangrecruit: -6 }, tip: 'En plan med lampor kostar som en polisbil. Den är öppen fler timmar.' },
      { text: 'GE KLUBBEN ETT BIDRAG', cost: { money: 40 }, temp: { integration: 1 }, griev: -2, ind: { gangrecruit: -3 }, tip: 'Smörgåsarna är billiga. Tränarens kvällar är ovärderliga.' },
      { text: 'DELA UT EN MEDALJ', temp: { approval: 1 }, griev: -1, tip: 'Medaljen hänger i klubbstugan. Lamporna släcks fortfarande klockan nio.' },
    ],
  },
  {
    id: 'br2_islandsmodellen', icon: '\u{1F30B}', weight: 1, cooldown: 1300,
    title: 'DEN ISLÄNDSKA MODELLEN',
    text: 'En delegation från {stad} har varit på Island och kommer hem entusiastisk. Där har man fått ner ungdomars drickande och droger kraftigt med fritidskort, föräldrar som går ut på kvällarna och en tid när barn ska vara hemma. Det tog tjugo år. Nu vill de pröva samma sak här.',
    when: (c) => (c.ind.gangrecruit ?? 10) > 12 && (c.ind.druguse ?? 3) > 3 && c.day > 80,
    choices: [
      { text: 'INFÖR MODELLEN I HELA LANDET', cost: { money: 200, pp: 6 }, law: ['youth', 'iceland'], perm: { welfare: 1 }, griev: -3, ind: { gangrecruit: -5, druguse: -0.5 }, tip: 'Tjugo år är länge i politiken. Det är kort för en generation.' },
      { text: 'ETT FÖRSÖK I {STAD}', cost: { money: 60 }, griev: -1, ind: { gangrecruit: -2 }, tip: 'Om det fungerar i {stad} vill alla ha det. Om inte vill ingen minnas det.' },
      { text: 'VI ÄR INTE ISLAND', temp: { approval: -1 }, griev: 1, tip: 'Det stämmer. Island var inte heller Island innan de började.' },
    ],
  },
  {
    id: 'br2_avhopparen', icon: '\u{1F6AA}', weight: 2, cooldown: 1000, kind: 'trygghet',
    title: 'AVHOPPAREN',
    text: 'En av de högre i ett gäng i {stad} vill hoppa av. Han kan berätta vem som beställde tre skjutningar och var vapnen förvaras, men vill ha strafflindring, nytt namn och skydd för sin familj. Åklagaren vill göra en överenskommelse. Brottsoffrens familjer tycker att det är att belöna en mördare.',
    when: (c) => c.trend('contractviolence') >= 0 && (c.ind.gangs ?? 40) > 50 && (c.ind.contractviolence ?? 2) > 2 && c.day > 50,
    choices: [
      { text: 'GÖR HONOM TILL KRONVITTNE', cost: { pp: 10 }, law: ['witnesses', 'crownwitness'], griev: -2, ind: { contractviolence: -10, murdersolved: 4 }, tip: 'Han slipper undan. Tio andra gör det inte.' },
      { text: 'NYTT LIV MEN INGEN STRAFFLINDRING', cost: { money: 120 }, tip: 'Han får skydd, men döms som alla andra. Frågan är om han pratar ändå.',
        risk: { chance: 0.5,
          win: { text: 'Han berättar allt. Tre skjutningar klaras upp, och vapenförrådet töms.', griev: -4, ind: { murdersolved: 5, shootings: -10 } },
          lose: { text: 'Han ångrar sig. Gänget vet nu vem som ville prata.', griev: 3, ind: { witnessintim: 6 } } } },
      { text: 'INGA ÖVERENSKOMMELSER MED GÄNGEN', temp: { approval: 1 }, griev: 2, ind: { murdersolved: -2 }, tip: 'Principen är tydlig. De tre skjutningarna förblir olösta.' },
    ],
  },
  {
    id: 'br2_sommarlovet', icon: '\u{2600}\u{FE0F}', weight: 1, cooldown: 1200,
    title: 'SOMMARLOVET UTAN SYSSLA',
    text: 'Fritidsgårdarna i {stad} stänger på sommaren eftersom personalen har semester. Polisen säger att det är just då gängen värvar: tio veckor utan skola, utan pengar och utan någonting att göra. En grupp föräldrar har startat ett sommarläger på egen hand och vill ha hjälp att göra det större.',
    when: (c) => (c.ind.gangrecruit ?? 10) > 16 && (c.ind.youthunemp ?? 10) > 10 && c.day > 100,
    choices: [
      { text: 'HÅLL FRITIDSGÅRDARNA ÖPPNA HELA SOMMAREN', cost: { money: 120 }, temp: { integration: 1, safety: 1 }, griev: -3, ind: { gangrecruit: -5 }, tip: 'Personalen får semester i september i stället. De flesta tycker att det går bra.' },
      { text: 'STÖD FÖRÄLDRARNAS LÄGER', cost: { money: 40 }, griev: -2, ind: { gangrecruit: -2 }, tip: 'Föräldrarna kan inte göra allt. De gör mer än någon räknat med.' },
      { text: 'SOMMAREN ÄR FÖR VILA', griev: 3, ind: { gangrecruit: 4 }, tip: 'Gängen vilar inte.' },
    ],
  },

  // ===== STÖLDERNA =====
  {
    id: 'br2_kopparstolden', icon: '\u{1F6E4}\u{FE0F}', weight: 2, cooldown: 800,
    title: 'KOPPARSTÖLDEN STOPPADE TÅGEN',
    text: 'Tågtrafiken till {stad} stod still i sex timmar i går, efter att någon i natt hade klippt bort och kört iväg med tvåhundra meter kopparkabel. Det är tredje gången i år. Järnvägen säger att det kostar miljoner varje gång, och att kopparn säljs vidare hos skrothandlare som aldrig frågar var den kommer ifrån.',
    when: (c) => (c.ind.metaltheft ?? 20) > 22 && c.trend('metaltheft') > 0 && c.day > 20,
    choices: [
      { text: 'SKROTHANDLARNA MÅSTE VETA VEM SOM SÄLJER', cost: { pp: 8 }, temp: { factory: -1 }, griev: -2, ind: { metaltheft: -15, fencing: -5 }, tip: 'Legitimation och banköverföring, inga kontanter. Tjuvarna åker utomlands för att sälja.' },
      { text: 'LARM OCH KAMEROR LÄNGS SPÅREN', cost: { money: 200 }, temp: { freedom: -1 }, griev: -2, ind: { metaltheft: -12 }, tip: 'Tusen mil spår. Kamerorna räcker till de viktigaste.' },
      { text: 'BYT TILL KABEL SOM INTE ÄR VÄRD NÅGOT', cost: { money: 90 }, griev: -1, ind: { metaltheft: -8 }, tip: 'Aluminium leder sämre men stjäls mer sällan. Tjuvarna läser också prislistor.' },
      { text: 'JÄRNVÄGEN FÅR LÖSA DET', temp: { approval: -2 }, griev: 3, ind: { metaltheft: 5 }, tip: 'Järnvägen löser det genom att ställa in tåg.' },
    ],
  },
  {
    id: 'br2_katalysatorerna', icon: '\u{1F527}', weight: 2, cooldown: 900,
    title: 'KATALYSATORERNA FÖRSVINNER',
    text: 'På parkeringen vid sjukhuset i {stad} har trettio bilar fått katalysatorn bortsågad på en natt. Det tar två minuter, och metallen i den är värd mer än guld per gram. Verkstäderna har kö i flera veckor. Bilägarna undrar varför ingen har gjort något, eftersom det har hänt i ett helt år.',
    when: (c) => ((c.ind.metaltheft ?? 20) > 28 && c.trend('metaltheft') >= 0) || ((c.ind.carbreakin ?? 100) > 300 && c.trend('carbreakin') > 0),
    choices: [
      { text: 'MÄRK ALLA KATALYSATORER MED SERIENUMMER', cost: { money: 60 }, griev: -2, ind: { metaltheft: -8, fencing: -4 }, tip: 'En märkt katalysator går inte att sälja vidare. Om någon kontrollerar.' },
      { text: 'FÖRBJUD KONTANTAFFÄRER MED SKROT', cost: { pp: 8 }, law: ['cash', 'limits'], griev: -2, ind: { metaltheft: -10 }, tip: 'Svårare att sälja stöldgods. Svårare att handla med kontanter överhuvudtaget.' },
      { text: 'TIPSA OM ATT KÖPA ELBIL', temp: { approval: -1 }, griev: 2, ind: { metaltheft: 3 }, tip: 'Elbilar har ingen katalysator. De har batterier, och de är också värda något.' },
    ],
  },
  {
    id: 'br2_bilinbrotten', icon: '\u{1F697}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: 'TJUGO BILAR PÅ EN NATT',
    text: 'Invånarna i ett bostadsområde i {stad} vaknade i morse till krossade bilrutor på hela gatan. Tjuvarna har tagit laddare, solglasögon och en barnvagn. Polisen säger att det rör sig om samma liga som slagit till i tre städer, och att de flesta anmälningar läggs ner samma dag eftersom ingen har sett något.',
    when: (c) => (c.ind.carbreakin ?? 100) > 220 && c.trend('carbreakin') >= 0 && c.day > 20,
    choices: [
      { text: 'KAMEROR PÅ DE STORA PARKERINGARNA', cost: { money: 120 }, temp: { freedom: -1 }, griev: -3, ind: { carbreakin: -10 }, tip: 'Kamerorna ser tjuvarna. Tjuvarna ser kamerorna och går till nästa parkering.' },
      { text: 'NATTPATRULLER I BOSTADSOMRÅDENA', cost: { money: 150 }, temp: { safety: 1 }, griev: -3, ind: { carbreakin: -8, burglary: -3 }, tip: 'Polisbilar på natten syns. Det är halva poängen.' },
      { text: 'UPPMANA FOLK ATT TÖMMA BILARNA', temp: { approval: -1 }, griev: 2, ind: { carbreakin: -2 }, tip: 'En tom bil lockar färre. Rutan krossas ändå ibland, för säkerhets skull.' },
    ],
  },
  {
    id: 'br2_batmotorerna', icon: '\u{26F5}', weight: 1, cooldown: 1100,
    title: 'BÅTMOTORERNA I SKÄRGÅRDEN',
    text: 'Båtklubbarna utanför {stad} larmar: under våren har över hundra båtmotorer stulits från bryggorna. Motorerna lastas på en lastbil och dyker upp till salu i andra länder veckan efter. Sjöpolisen har två båtar för hela kusten. Klubbarna har börjat vakta bryggorna själva på nätterna.',
    when: (c) => c.trend('boattheft') >= 0 && (c.ind.boattheft ?? 20) > 28 && c.day > 30,
    choices: [
      { text: 'MÄRKNING OCH SPÅRSÄNDARE I MOTORERNA', cost: { money: 50 }, griev: -2, ind: { boattheft: -12, fencing: -3 }, tip: 'En spårsändare kostar en tiondel av motorn. De flesta köper en efter första stölden.' },
      { text: 'FLER BÅTAR TILL SJÖPOLISEN', cost: { money: 150 }, temp: { safety: 1 }, griev: -2, ind: { boattheft: -15, armssmuggling: -4 }, tip: 'Sjöpolisen hittar båtmotorer. Och ibland annat som inte borde vara i en båt.' },
      { text: 'KLUBBARNA FÅR VAKTA SJÄLVA', griev: 2, ind: { boattheft: 5 }, tip: 'Pensionärer med termos på bryggan. Det fungerar bättre än man tror.' },
    ],
  },
  {
    id: 'br2_gravmaskinen', icon: '\u{1F3D7}\u{FE0F}', weight: 2, cooldown: 1000,
    title: 'GRÄVMASKINEN SOM FÖRSVANN',
    text: 'Byggarbetarna i {stad} kom till jobbet i måndags och fann att grävmaskinen var borta. Den väger tjugo ton. Samma helg försvann verktyg, kabel och virke för en halv miljon från tre andra byggen. Byggföretagen säger att stölderna gör husen dyrare, och att flera nu anlitar privata vakter.',
    when: (c) => (c.ind.sitetheft ?? 30) > 30 && c.trend('sitetheft') > 0 && c.day > 20,
    choices: [
      { text: 'KRAV PÅ SPÅRSÄNDARE I STORA MASKINER', cost: { money: 60 }, griev: -1, ind: { sitetheft: -10, cargotheft: -3 }, tip: 'En grävmaskin med GPS hittas. En grävmaskin utan hittas i ett annat land.' },
      { text: 'LÅT VAKTBOLAGEN GÖRA MER', cost: { pp: 12 }, law: ['private_security', 'privatepolice'], temp: { factory: 1, freedom: -1 }, griev: -2, ind: { sitetheft: -12, policecorrupt: 2 }, tip: 'Vaktbolagen gör sitt jobb. De svarar bara inte till väljarna.' },
      { text: 'BYGGARNA FÅR LÅSA BÄTTRE', temp: { factory: -1 }, griev: 2, ind: { sitetheft: 5 }, tip: 'Låset satt kvar. Det var grinden som saknades.' },
    ],
  },
  {
    id: 'br2_rastplatsen', icon: '\u{1F69A}', weight: 1, cooldown: 1100,
    title: 'RASTPLATSEN',
    text: 'Lastbilschaufförerna vågar inte längre sova på rastplatserna kring {stad}. Ligor skär upp kapellen på nätterna och tömmer lasten medan föraren sover — tv-apparater, mediciner, kläder. Åkerierna säger att försäkringarna har blivit så dyra att flera småföretag lägger ner. De vill ha bevakade uppställningsplatser.',
    when: (c) => c.trend('cargotheft') >= 0 && (c.ind.cargotheft ?? 8) > 10 && c.day > 30,
    choices: [
      { text: 'BYGG BEVAKADE UPPSTÄLLNINGSPLATSER', cost: { money: 150 }, temp: { factory: 1 }, griev: -2, ind: { cargotheft: -12 }, tip: 'Staket, ljus och kameror. Chaufförerna sover. Det är bra för alla på vägen.' },
      { text: 'EN GRUPP SOM JAGAR LIGORNA', cost: { money: 90 }, griev: -1, ind: { cargotheft: -8, fencing: -4 }, tip: 'Ligorna är få men flyttar sig snabbt. Det gör gruppen också.' },
      { text: 'ÅKERIERNA FÅR SKYDDA SIG SJÄLVA', temp: { factory: -1 }, griev: 2, ind: { cargotheft: 5 }, tip: 'Ett åkeri med tre lastbilar har inget eget vaktbolag.' },
    ],
  },
  {
    id: 'br2_halarnas_marknad', icon: '\u{1F4E6}', weight: 2, cooldown: 900,
    title: 'HÄLARNAS MARKNAD',
    text: 'En journalist i {stad} har köpt fem cyklar, tre borrmaskiner och en båtmotor på nätet för en bråkdel av vad de kostar nya. Alla var stulna. Säljarna har konton med falska namn och lägger upp nya annonser varje dag. Polisen säger att utan någon som köper skulle det inte löna sig att stjäla.',
    when: (c) => c.trend('fencing') >= 0 && (c.ind.fencing ?? 30) > 38 && c.day > 20,
    choices: [
      { text: 'KRÄV LEGITIMATION AV SÄLJARE PÅ NÄTET', cost: { pp: 8 }, temp: { freedom: -1 }, griev: -2, ind: { fencing: -12, carbreakin: -5 }, tip: 'Den som säljer sin gamla soffa får visa leg. Den som säljer en stulen får tänka om.' },
      { text: 'SPANA PÅ DE STORA SÄLJARNA', cost: { money: 80 }, griev: -1, ind: { fencing: -8 }, next: [null, 'br2_lagret'], tip: 'Fem säljare står för hälften av annonserna. Polisen vet redan vilka.' },
      { text: 'KÖPARNA FÅR SKYLLA SIG SJÄLVA', temp: { approval: -1 }, griev: 2, ind: { fencing: 4 }, tip: 'Köparna tycker att det var ett fynd. Tjuvarna tycker likadant.' },
    ],
  },
  {
    id: 'br2_lagret', icon: '\u{1F3ED}', chain: true,
    title: 'LAGRET I INDUSTRIOMRÅDET',
    text: 'Spaningen i {stad} har lett polisen till ett lager i ett industriområde. Där inne står tusentals stulna saker: cyklar, verktyg, barnvagnar, båtmotorer och fyrtio cyklar till. Två män är gripna. Ungefär en tredjedel av sakerna går att spåra till ägarna. Frågan är vad som ska hända med resten.',
    choices: [
      { text: 'BJUD IN ALLA SOM BLIVIT BESTULNA', cost: { money: 30 }, temp: { approval: 3 }, griev: -3, ind: { policetrust: 3 }, tip: 'En lagerlokal full av folk som letar efter sin cykel. Tidningarna älskar det.' },
      { text: 'AUKTIONERA UT DET SOM INTE HÄMTAS', res: { money: 70 }, temp: { approval: 1 }, ind: { fencing: -5 }, tip: 'Ett lagligt sätt att köpa en billig cykel. Det har länge saknats.' },
      { text: 'SKÄNK ALLT TILL VÄLGÖRENHET', temp: { approval: 2, welfare: 1 }, griev: -1, tip: 'Fyrtio cyklar till en skola. Någon där får en cykel som var stulen två gånger.' },
    ],
  },
  {
    id: 'br2_grannarna', icon: '\u{1F3E1}', weight: 1, cooldown: 1100, kind: 'trygghet',
    title: 'GRANNARNA SOM HÅLLER UTKIK',
    text: 'I ett villaområde i {stad} har grannarna startat grannsamverkan: en chattgrupp, skyltar vid infarten och ett schema för vem som tittar efter vems hus på semestern. Inbrotten har halverats på ett år. Polisen vill att det ska finnas i hela landet och ber om pengar till samordnare.',
    when: (c) => ((c.ind.burglary ?? 80) > 100 || (c.ind.carbreakin ?? 100) > 280) && c.day > 40,
    choices: [
      { text: 'SAMORDNARE FÖR GRANNSAMVERKAN', cost: { money: 40 }, temp: { safety: 1 }, griev: -2, ind: { burglary: -5, carbreakin: -4 }, tip: 'En samordnare per kommun. Resten gör grannarna gratis.' },
      { text: 'SKYLTAR ÅT ALLA SOM VILL', cost: { money: 10 }, temp: { safety: 1 }, ind: { burglary: -2 }, tip: 'Skylten avskräcker. Det är inte riktigt klart varför.' },
      { text: 'LÅT GRANNARNA ORGANISERA SIG SJÄLVA', temp: { approval: 1 }, tip: 'Det gör de redan. I chattgruppen pratar de mest om en katt.' },
    ],
  },

  // ===== GRÄNSEN =====
  {
    id: 'br2_containern', icon: '\u{1F6A2}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'CONTAINERN I HAMNEN',
    text: 'Tullen i {stad} öppnade i går en container som enligt papperen innehöll möbler. Bakom de första soffkuddarna låg trettio automatvapen och flera tusen patroner. Tullen säger att de hinner granska en container av hundra, och att det var en ren slump att de valde just den här.',
    when: (c) => ((c.ind.armssmuggling ?? 2) > 3 || (c.ind.shootings ?? 1) > 3) && c.trend('armssmuggling') > 0 && c.day > 30,
    choices: [
      { text: 'SKANNA VARJE CONTAINER', cost: { money: 250 }, law: ['border_control', 'scanning'], temp: { factory: -1, safety: 2 }, griev: -4, ind: { armssmuggling: -15, shootings: -5 }, tip: 'Röntgen av allt som kommer in. Hamnen blir långsammare och gängen fattigare.' },
      { text: 'FLER TULLARE', cost: { money: 150 }, temp: { safety: 1 }, griev: -3, ind: { armssmuggling: -10 }, tip: 'Två containrar av hundra i stället för en. Det är en fördubbling.' },
      { text: 'SPÅRA VAPNEN TILLBAKA TILL SÄLJAREN', cost: { pp: 6 }, rel: -1, tip: 'Vapnen har serienummer. Landet de kommer från vill helst inte prata om det.',
        risk: { chance: 0.5,
          win: { text: 'Spåren leder till en fabrik som säljer till fel köpare. Leveranserna stoppas.', griev: -3, ind: { armssmuggling: -15 } },
          lose: { text: 'Spåren tar slut i ett skalbolag på en ö i Karibien.', griev: 1, ind: { armssmuggling: 3 } } } },
      { text: 'DET VAR ETT FYND, INTE ETT PROBLEM', griev: 4, ind: { shootings: 6, armssmuggling: 5 }, tip: 'De nittionio andra containrarna kom också fram.' },
    ],
  },
  {
    id: 'br2_vapen_posten', icon: '\u{1F4EE}', weight: 1, cooldown: 1100, kind: 'trygghet',
    title: 'VAPEN MED POSTEN',
    text: 'Polisen i {stad} har hittat en ny väg för vapnen: delar som skickas var för sig med vanliga paket och sätts ihop hemma. Några delar är gjorda i en 3D-skrivare. Var för sig ser de ut som reservdelar till en cykel. Tullen vill få öppna fler paket, något postföretagen och integritetsförespråkarna är emot.',
    when: (c) => (c.ind.armssmuggling ?? 2) > 3 && c.trend('armssmuggling') > 0,
    choices: [
      { text: 'LÅT TULLEN ÖPPNA MISSTÄNKTA PAKET', cost: { pp: 8 }, temp: { freedom: -2, safety: 1 }, griev: -2, ind: { armssmuggling: -12 }, tip: 'Tullen öppnar paket. Hela landet undrar om de läst ens julkort.' },
      { text: 'FÖRBJUD RITNINGARNA TILL VAPENDELAR', cost: { pp: 5 }, temp: { freedom: -1 }, ind: { armssmuggling: -4 }, tip: 'Ritningarna förbjuds. De finns fortfarande på nätet, på samma ställe.' },
      { text: 'POSTEN ÄR HELIG', temp: { freedom: 1 }, griev: 3, ind: { armssmuggling: 5 }, tip: 'Brevhemligheten är gammal och fin. Vapensmugglarna tycker också om den.' },
    ],
  },
  {
    id: 'br2_vapenamnestin', icon: '\u{1F52B}', weight: 2, cooldown: 1100, kind: 'trygghet',
    title: 'VAPENAMNESTIN',
    text: 'Polisen föreslår en vapenamnesti: i tre månader får alla lämna in skjutvapen anonymt, utan frågor och utan straff. I grannländerna har det samlat in tiotusentals vapen, mest gamla jaktgevär från vindar och källare, men också en del som legat i fel händer. Jägarförbundet är misstänksamt.',
    when: (c) => (c.ind.civguns ?? 100) > 140 && (c.ind.shootings ?? 1) > 1.5 && c.day > 40,
    choices: [
      { text: 'INFÖR AMNESTIN', cost: { money: 60 }, temp: { safety: 1 }, griev: -3, ind: { civguns: -5, shootings: -5 }, tip: 'Mest morfars gamla älgstudsare. Ibland något som borde ha lämnats in för länge sedan.' },
      { text: 'KÖP TILLBAKA VAPNEN', cost: { money: 300 }, law: ['firearms', 'buyback'], temp: { freedom: -1, safety: 2 }, griev: -4, ind: { civguns: -12, shootings: -8 }, tip: 'Staten betalar bra. Några lämnar in tre trasiga och köper ett nytt.' },
      { text: 'VAPNEN ÄR INTE PROBLEMET', temp: { approval: 1 }, griev: 2, tip: 'Jägarna håller med. De som skjuter i trapphus har inga licenser.' },
    ],
  },
  {
    id: 'br2_jagarna', icon: '\u{1F98C}', weight: 2, cooldown: 900, kind: 'frihet', react: true,
    title: 'JÄGARNA PROTESTERAR',
    text: 'Tiotusen jägare och sportskyttar har demonstrerat i {huvudstad} mot de nya vapenlagarna. De säger att de aldrig har skjutit någon, att de är de mest kontrollerade vapenägarna i landet, och att gängens vapen kommer i containrar och inte från jaktstugor. Landsbygden är upprörd.',
    when: (c) => c.is('firearms', 'handgun', 'buyback', 'ban', 'stateonly') && c.day > 30,
    choices: [
      { text: 'UNDANTAG FÖR JÄGARE OCH SKYTTAR', cost: { pp: 6 }, law: ['firearms', 'strict'], temp: { approval: 2 }, griev: -5, ind: { civguns: 4 }, tip: 'Jägarna går hem nöjda. Kritikerna säger att lagen nu har ett hål stort som en älg.' },
      { text: 'STÅ FAST', cost: { pp: 8 }, temp: { approval: -2, safety: 1 }, griev: 4, ind: { civguns: -3 }, tip: 'Landsbygden glömmer inte. Det gör inte heller de som bor vid skjutningarna.' },
      { text: 'BJUD IN TILL SAMTAL', temp: { approval: 1 }, griev: -1, tip: 'Samtalet blir långt. Kaffet tar slut efter en timme.' },
    ],
  },
  {
    id: 'br2_smugglarbaten', icon: '\u{1F6E5}\u{FE0F}', weight: 2, cooldown: 1000,
    title: 'SMUGGLARBÅTEN',
    text: 'Kustbevakningen har bärgat en överlastad båt utanför {stad} med fyrtio personer ombord, flera av dem barn. Smugglarna hade tagit betalt av var och en och lämnat dem ute till havs med en motor som inte fungerade. Polisen tror att nätverket ligger bakom flera liknande resor i år.',
    when: (c) => (c.ind.humansmuggling ?? 3) > 3.6 && c.trend('humansmuggling') > 0 && c.day > 30,
    choices: [
      { text: 'KROSSA SMUGGLARNÄTVERKEN', cost: { money: 150 }, rel: 1, griev: -2, ind: { humansmuggling: -12 }, tip: 'Nätverken finns i sex länder. Polisen behöver kollegor i alla.' },
      { text: 'TA HAND OM DE RÄDDADE', cost: { money: 80 }, temp: { approval: 1 }, rel: 2, ind: { humansmuggling: -3 }, tip: 'Filtar, mat och läkare. Det är det minsta. Det är också det de flesta minns.' },
      { text: 'SKÄRP BEVAKNINGEN AV KUSTEN', cost: { money: 200 }, temp: { safety: 1 }, griev: -1, ind: { humansmuggling: -8, armssmuggling: -5 }, tip: 'Kustbevakningen ser mer. Det gör också smugglarna, som tar en annan väg.' },
      { text: 'SKICKA TILLBAKA BÅTEN', rel: -3, temp: { approval: 1 }, griev: 2, tip: 'Båten har ingen fungerande motor. Det var det som var problemet.' },
    ],
  },
  {
    id: 'br2_lastbilen', icon: '\u{1F69B}', weight: 1, cooldown: 1300,
    title: 'TJUGO MÄNNISKOR I EN LASTBIL',
    text: 'Vid en kontroll utanför {stad} hittade tullen tjugo personer gömda bakom pallar med apelsiner. De hade färdats i fyra dygn och betalat flera tusen dollar var. Chauffören säger att han inte visste någonting. Organisationen bakom har kontor i tre länder och en egen hemsida.',
    when: (c) => (c.ind.humansmuggling ?? 3) > 4.5 && c.day > 60,
    choices: [
      { text: 'GEMENSAM UTREDNING MED GRANNLÄNDERNA', cost: { money: 100, pp: 5 }, rel: 2, griev: -2, ind: { humansmuggling: -12 }, tip: 'Tre länder, tre polismyndigheter, ett mål. Om de enas om vilket språk mötet ska hållas på.' },
      { text: 'FLER KONTROLLER PÅ VÄGARNA', cost: { money: 120 }, temp: { factory: -1 }, griev: -1, ind: { humansmuggling: -8, cargotheft: -3 }, tip: 'Köerna vid gränsen växer. Apelsinerna blir lite dyrare.' },
      { text: 'DÖM CHAUFFÖREN OCH GÅ VIDARE', temp: { approval: 1 }, ind: { humansmuggling: 3 }, tip: 'Chauffören var den enda som var lätt att hitta.' },
    ],
  },
  {
    id: 'br2_terrorhot', icon: '\u{1F6A7}', weight: 2, cooldown: 1000, kind: 'trygghet', react: true,
    title: 'TERRORHOTNIVÅN HÖJS',
    text: 'Säkerhetspolisen har höjt terrorhotnivån till fyra av fem. De säger att flera personer i landet har vilja och förmåga att genomföra ett dåd, och att en grupp har gripits med material för sprängämnen. Det står beväpnade poliser vid stationerna i {huvudstad}. Folk undrar om de ska gå på konserten i helgen.',
    when: (c) => (c.ind.terror ?? 0.03) > 0.12 || ((c.ind.terror ?? 0.03) > 0.04 && c.trend('terror') > 0.005),
    choices: [
      { text: 'MER PENGAR TILL SÄKERHETSPOLISEN', cost: { money: 250 }, temp: { safety: 2 }, griev: -4, ind: { terror: -20 }, tip: 'Det som stoppas syns aldrig. Det är hela poängen, och hela problemet.' },
      { text: 'ÖVERVAKA ALL TRAFIK PÅ NÄTET', cost: { pp: 15 }, law: ['surveillance', 'mass'], temp: { freedom: -4, safety: 2 }, griev: -3, ind: { terror: -25, nethate: -5 }, tip: 'Det fungerar. Det fungerar också på journalister.' },
      { text: 'PROGRAM MOT RADIKALISERING', cost: { money: 100 }, temp: { integration: 1 }, griev: -2, ind: { terror: -10 }, tip: 'Mentorer, föräldrastöd och någon som svarar i chatten. Långsamt, men det håller.' },
      { text: 'UPPMANA ALLA ATT LEVA SOM VANLIGT', temp: { approval: -1 }, griev: 3, ind: { feelsafe: -3 }, tip: 'Att leva som vanligt är det modigaste svaret. Det är också det svåraste att sälja.' },
    ],
  },
  {
    id: 'br2_planen_stoppades', icon: '\u{1F6E1}\u{FE0F}', weight: 1, cooldown: 1200, kind: 'trygghet',
    title: 'PLANEN SOM STOPPADES',
    text: 'I gryningen grep polisen tre personer i {stad} som enligt åklagaren planerade ett dåd mot en marknad i jul. Ett tips från en granne fick polisen att börja spana för två månader sedan. Ingen kom till skada. Hela landet andas ut, och frågan är vad som ska göras så att nästa plan också stoppas.',
    when: (c) => (c.ind.terror ?? 0.03) > 0.2 && c.day > 50,
    choices: [
      { text: 'TACKA GRANNEN OCH POLISEN OFFENTLIGT', temp: { approval: 3 }, griev: -3, ind: { policetrust: 3, feelsafe: 2 }, next: [null, 'br2_marknaden'], tip: 'Grannen vill vara anonym. Polisen tar gärna emot blommorna.' },
      { text: 'FLER TIPSKANALER OCH SPANARE', cost: { money: 120 }, temp: { safety: 1 }, griev: -2, ind: { terror: -15 }, tip: 'Tipsen kommer från vanligt folk. De behöver veta vart de ska ringa.' },
      { text: 'SKÄRP TERRORLAGARNA', cost: { pp: 10 }, temp: { freedom: -2, safety: 1 }, griev: -2, ind: { terror: -10 }, tip: 'Att planera blir lika straffbart som att göra. Juristerna har synpunkter.' },
    ],
  },
  {
    id: 'br2_marknaden', icon: '\u{1F384}', chain: true, kind: 'trygghet',
    title: 'MARKNADEN ÖPPNAR IGEN',
    text: 'Julmarknaden i {stad}, som var målet för den stoppade planen, ska öppna som vanligt på lördag. Arrangörerna undrar om de vågar. Polisen vill ställa betongsuggor vid infarterna och ha synliga patruller. Handlarna är rädda att det ser ut som en fästning och att besökarna stannar hemma.',
    choices: [
      { text: 'ÖPPNA MED BETONG OCH PATRULLER', cost: { money: 60 }, temp: { safety: 2 }, griev: -3, ind: { feelsafe: 2, terror: -5 }, tip: 'Betongsuggorna får tomteluvor. Besökarna tar bilder med dem.' },
      { text: 'STATSMINISTERN GÅR PÅ MARKNADEN', cost: { pp: 4 }, temp: { approval: 3 }, griev: -2, ind: { feelsafe: 1 }, tip: 'En glögg och en pepparkaka framför kamerorna. Budskapet går fram.' },
      { text: 'STÄLL IN I ÅR', temp: { approval: -2 }, griev: 2, ind: { feelsafe: -2, tourists: -2 }, tip: 'Det säkraste. Det är också precis vad den stoppade planen ville uppnå.' },
    ],
  },
  {
    id: 'br2_festivalen', icon: '\u{1F3AA}', weight: 1, cooldown: 1200, kind: 'trygghet',
    title: 'FESTIVALEN',
    text: 'Efter förra sommarens festival i {stad} kom ett tjugotal anmälningar om sexuella ofredanden och övergrepp i publiken. Arrangören vill göra årets festival tryggare med fler värdar, belysta tält och en egen zon där den som känner sig otrygg kan få hjälp. Kommunen funderar på att neka tillstånd.',
    when: (c) => (c.ind.sexcrime ?? 60) > 90 && c.trend('sexcrime') > 0 && c.day > 60,
    choices: [
      { text: 'TRYGGHETSVÄRDAR OCH EN HJÄLPZON', cost: { money: 40 }, temp: { safety: 1, qol: 1 }, griev: -3, ind: { sexcrime: -5 }, tip: 'Värdar i gula västar och en plats att gå till. Det fungerar på de flesta festivaler.' },
      { text: 'POLIS OCH KAMEROR PÅ OMRÅDET', cost: { money: 80 }, temp: { safety: 1, freedom: -1 }, griev: -2, ind: { sexcrime: -6 }, tip: 'Fler ser vad som händer. Några besökare känner sig övervakade.' },
      { text: 'NEKA FESTIVALEN TILLSTÅND', temp: { approval: -2, qol: -1 }, griev: 1, ind: { tourists: -2 }, tip: 'Ingen festival, inga anmälningar. Inte heller någon festival.' },
    ],
  },
  {
    id: 'br2_gangkartan', icon: '\u{1F5FA}\u{FE0F}', weight: 1, cooldown: 1200, kind: 'trygghet',
    title: 'POLISENS KARTA',
    text: 'Polisen har publicerat en karta över de områden där gängen har störst makt. Stadsdelen i {stad} som toppar listan protesterar: villapriserna faller, företag drar sig undan och barnen säger att de skäms över sin adress. Polisen säger att kartan behövs för att resurserna ska hamna rätt.',
    when: (c) => (c.ind.gangs ?? 40) > 55 && (c.ind.contractviolence ?? 2) > 2.2 && c.trend('gangs') > 0 && c.day > 60,
    choices: [
      { text: 'BEHÅLL KARTAN OCH SATSA DÄR', cost: { money: 200 }, temp: { safety: 2 }, griev: -3, ind: { gangs: -5, contractviolence: -6 }, tip: 'Kartan pekar ut problemet. Pengarna visar att någon tänker göra något åt det.' },
      { text: 'GÖR KARTAN HEMLIG IGEN', cost: { pp: 4 }, temp: { integration: 1 }, griev: 1, ind: { policetrust: -1 }, tip: 'De boende slipper stämpeln. De slipper också veta varför polisen kommer.' },
      { text: 'LÅT DEN LIGGA', temp: { integration: -1 }, griev: 2, ind: { segreg: 2 }, tip: 'Kartan ligger kvar. De som har råd flyttar.' },
    ],
  },
  {
    id: 'br2_verkstaden', icon: '\u{1F6E0}\u{FE0F}', weight: 1, cooldown: 1200, kind: 'trygghet',
    title: 'VERKSTADEN SOM GJORDE VAPEN',
    text: 'I en bilverkstad i ett industriområde utanför {stad} har polisen hittat en fabrik för vapen: svarvar, ritningar och färdiga pistoler utan serienummer. Ägaren säger att han bara lagade bilar. Gängen behöver inte längre smuggla, säger polisen — de tillverkar själva och säljer vidare.',
    when: (c) => (c.ind.armssmuggling ?? 2) > 1.8 && (c.ind.weapons ?? 15) > 15 && c.trend('weapons') > 0 && c.day > 60,
    choices: [
      { text: 'TILLSTÅND FÖR SVARVAR OCH VAPENDELAR', cost: { pp: 8 }, temp: { factory: -1, safety: 1 }, griev: -2, ind: { shootings: -6, armssmuggling: -5 }, tip: 'Verkstäderna får fylla i en blankett. Den hederliga svetsaren suckar.' },
      { text: 'SPÅRA VAPNEN SOM REDAN SÅLTS', cost: { money: 100 }, griev: -2, ind: { shootings: -8, murdersolved: 2 }, tip: 'Varje pistol utan nummer har ändå ett fingeravtryck. Det tar tid.' },
      { text: 'DÖM ÄGAREN OCH GÅ VIDARE', temp: { approval: 1 }, ind: { shootings: 3 }, tip: 'Ägaren döms. Ritningarna finns kvar på nätet.' },
    ],
  },
  {
    id: 'br2_kandisen', icon: '\u{1F3A4}', weight: 1, cooldown: 1300, kind: 'ekonomi',
    title: 'KÄNDISEN OCH SKATTEN',
    text: 'En av landets mest älskade artister har dömts för grovt skattebrott. Hon hade flyttat sina inkomster till ett bolag på en ö och glömt att berätta det för Skatteverket i sju år. Fansen demonstrerar utanför domstolen. Skatteverket säger att domen är viktig, eftersom alla annars undrar varför de själva betalar.',
    when: (c) => (c.ind.taxcrime ?? 30) > 32 && c.trend('taxcrime') > 0 && c.day > 300,
    choices: [
      { text: 'DOMEN STÅR — ALLA ÄR LIKA', temp: { corruption: -2 }, griev: -1, ind: { taxcrime: -8, trustgov: 2 }, tip: 'Folk tycker om artisten. De tycker ännu mer om att reglerna gäller alla.' },
      { text: 'STÄNG HÅLEN FÖR SKALBOLAG', cost: { pp: 8 }, temp: { corruption: -2, income: 1 }, ind: { taxcrime: -10 }, tip: 'Bolagen på öarna får redovisa. Några artister flyttar till en annan ö.' },
      { text: 'BENÅDA HENNE', cost: { pp: 6 }, temp: { approval: 2, corruption: 2 }, ind: { taxcrime: 6, trustgov: -4 }, tip: 'Fansen jublar. Alla som betalar skatt undrar vad som gäller för dem.' },
    ],
  },
  {
    id: 'br2_rattegang_live', icon: '\u{1F4F9}', weight: 1, cooldown: 1200, kind: 'trygghet',
    title: 'RÄTTEGÅNGEN PÅ NÄTET',
    text: 'Någon har filmat vittnena i en gängrättegång i {stad} med telefonen och lagt ut ansiktena på nätet, med namn och adress. Två vittnen har redan fått besök hemma. Domstolarna säger att de inte får ta telefoner från åhörarna, eftersom rättegångar ska vara offentliga.',
    when: (c) => (c.ind.witnessintim ?? 30) > 50 && (c.ind.nethate ?? 40) > 40 && c.trend('witnessintim') >= 0 && c.day > 40,
    choices: [
      { text: 'FÖRBJUD FILMNING I RÄTTSSALEN', cost: { pp: 6 }, temp: { freedom: -1 }, griev: -3, ind: { witnessintim: -10 }, tip: 'Telefonerna lämnas i ett skåp vid dörren. Offentligheten består, kamerorna inte.' },
      { text: 'SPRIDNING AV VITTNESBILDER BLIR BROTT', cost: { pp: 8 }, temp: { freedom: -1, safety: 1 }, griev: -2, ind: { witnessintim: -8, nethate: -5 }, tip: 'Den som delar bilden kan dömas. Det sprids ändå, men långsammare.' },
      { text: 'OFFENTLIGHETEN GÅR FÖRST', temp: { freedom: 1 }, griev: 3, ind: { witnessintim: 6 }, tip: 'Rättegångar ska vara öppna. Vittnena önskar att de var lite mindre öppna.' },
    ],
  },
  {
    id: 'br2_gymmet', icon: '\u{1F4AA}', weight: 1, cooldown: 1100,
    title: 'RAZZIAN PÅ GYMMET',
    text: 'Polisen gjorde i går en razzia mot ett gym i {stad} och hittade tusentals ampuller anabola steroider i ett förråd bakom bastun. Det visade sig att gymmet var en mötesplats för ett gäng, och att dopningen var en del av narkotikahandeln. Läkarna varnar för att unga killar skadar hjärtat för livet.',
    when: (c) => c.trend('dopingcrime') >= 0 && (c.ind.dopingcrime ?? 20) > 24 && c.day > 30,
    choices: [
      { text: 'KONTROLLER PÅ GYMMEN', cost: { money: 50 }, griev: -1, ind: { dopingcrime: -12 }, tip: 'Gymmen med kontroller får en dekal. Det blir en kvalitetsstämpel.' },
      { text: 'KAMPANJ OM VAD DOPNING GÖR MED KROPPEN', cost: { money: 20 }, temp: { welfare: 1 }, ind: { dopingcrime: -5 }, tip: 'Före- och efterbilder, fast tvärtom. Det biter mer än man tror.' },
      { text: 'DET ÄR DERAS EGEN KROPP', temp: { welfare: -1 }, ind: { dopingcrime: 6 }, tip: 'Kroppen är deras. Gänget som säljer är någon annans.' },
    ],
  },
  {
    id: 'br2_lonnspel', icon: '\u{1F3B2}', weight: 1, cooldown: 1100,
    title: 'LÖNNSPELHÅLAN',
    text: 'I en källare under en pizzeria i {stad} har polisen hittat ett olagligt kasino med tolv spelbord, en bar och ett kassaskåp. Spelet styrdes av ett gäng, som också lånade ut pengar till dem som förlorade — till ränta som ingen bank skulle våga ta. Samtidigt växer nätkasinon utan licens.',
    when: (c) => (c.ind.illegalgambling ?? 30) > 40 && c.trend('illegalgambling') >= 0 && c.day > 30,
    choices: [
      { text: 'STÄNG UTE DE OLAGLIGA NÄTKASINONA', cost: { pp: 8 }, temp: { freedom: -1 }, griev: -1, ind: { illegalgambling: -4, racket: -3 }, tip: 'Bankerna stoppar betalningarna. Spelarna hittar en kryptoplånbok.' },
      { text: 'RAZZIA MOT SPELHÅLORNA', cost: { money: 80 }, temp: { safety: 1 }, griev: -1, ind: { illegalgambling: -3, racket: -5 }, tip: 'Tolv bord konfiskerade. Gänget har bord i tre källare till.' },
      { text: 'LÅT SPELA', temp: { approval: 1 }, ind: { illegalgambling: 2 }, tip: 'Spelarna är nöjda. De som spelat bort lönen är det inte.' },
    ],
  },
  {
    id: 'br2_matchfixning', icon: '\u{1F94D}', weight: 1, cooldown: 1300,
    title: 'DEN UPPGJORDA MATCHEN',
    text: 'En match i den näst högsta fotbollsserien slutade 0–4 efter tre självmål i andra halvlek. Spelbolagen hade fått misstänkt många spel på just det resultatet från utlandet. Nu utreds fyra spelare för att ha tagit betalt av ett spelsyndikat. Klubbarna säger att spelarna tjänar så lite att de är lätta att köpa.',
    when: (c) => (c.ind.illegalgambling ?? 30) > 28 && (c.ind.bribecases ?? 2) > 1.6 && c.trend('illegalgambling') > 0 && c.day > 80,
    choices: [
      { text: 'EN ENHET MOT MATCHFIXNING', cost: { money: 60 }, griev: -1, ind: { illegalgambling: -3, bribecases: 10 }, tip: 'Fler fall upptäcks. Statistiken ser sämre ut, men det är tvärtom.' },
      { text: 'FÖRBJUD SPEL PÅ LÄGRE SERIER', cost: { pp: 6 }, temp: { freedom: -1 }, ind: { illegalgambling: 2 }, tip: 'Spelet flyttar till bolag som inte frågar vilken serie det är.' },
      { text: 'DET ÄR FOTBOLLENS SAK', temp: { approval: -1 }, ind: { bribecases: -5 }, tip: 'Fotbollen utreder sig själv. Domslutet blir en varning.' },
    ],
  },

  // ===== PENGARNA =====
  {
    id: 'br2_bankomaten', icon: '\u{1F4B3}', weight: 2, cooldown: 900,
    title: 'BANKOMATEN PÅ TORGET',
    text: 'Någon har satt en kortläsare framför bankomaten på torget i {stad}, och en liten kamera som filmade koderna. Under en vecka hann den läsa av tre hundra kort. Nu töms kontona i andra länder. Banken säger att kunderna ska få pengarna tillbaka, men bara om de inte har varit "oaktsamma".',
    when: (c) => (c.ind.cardfraud ?? 50) > 90 && c.trend('cardfraud') > 0 && c.day > 20,
    choices: [
      { text: 'BANKERNA MÅSTE ERSÄTTA ALLA', cost: { pp: 8 }, temp: { approval: 2 }, griev: -3, ind: { cardfraud: -5 }, tip: 'Bankerna betalar och skyddar plötsligt sina bankomater mycket bättre.' },
      { text: 'KRAV PÅ KONTAKTLÖST OCH TVÅSTEGSKOD', cost: { money: 60 }, griev: -1, ind: { cardfraud: -15 }, tip: 'Ingen remsa att läsa av. Bedragarna går över till telefonen i stället.' },
      { text: 'KONTANTER ÄR SÄKRAST', temp: { approval: -1 }, ind: { cardfraud: 4 }, tip: 'Kontanter kan inte läsas av. De kan bara tas.' },
    ],
  },
  {
    id: 'br2_falska_friaren', icon: '\u{1F498}', weight: 2, cooldown: 1000,
    title: 'DEN FALSKA FRIAREN',
    text: 'En sjuttiofemårig änkling i {stad} har förlorat hela sitt sparkapital till en kvinna han träffade på nätet. Hon var läkare i en krigszon, sa hon, och behövde pengar för att kunna resa hem till honom. De pratade varje kväll i ett år. Hon fanns aldrig. Hans dotter vill att bankerna stoppar sådant.',
    when: (c) => c.trend('romancefraud') >= 0 && (c.ind.romancefraud ?? 3) > 3.5 && c.day > 20,
    choices: [
      { text: 'BANKERNA SKA STOPPA MISSTÄNKTA ÖVERFÖRINGAR', cost: { pp: 6 }, griev: -2, ind: { romancefraud: -15, elderfraud: -5 }, tip: 'En bank som ringer och frågar "är du säker?" har räddat fler än någon kampanj.' },
      { text: 'KAMPANJ PÅ PENSIONÄRSFÖRENINGARNA', cost: { money: 40 }, temp: { welfare: 1 }, griev: -1, ind: { romancefraud: -8, elderfraud: -6 }, tip: 'Kaffe, kakor och en polis som berättar hur det går till. Alla vill komma.' },
      { text: 'VUXNA MÄNNISKOR FÅR VÄLJA SJÄLVA', griev: 2, ind: { romancefraud: 5 }, tip: 'Han valde. Han visste bara inte vem han valde.' },
    ],
  },
  {
    id: 'br2_falska_olyckorna', icon: '\u{1F4C4}', weight: 1, cooldown: 1100,
    title: 'DE FEJKADE OLYCKORNA',
    text: 'Ett försäkringsbolag har polisanmält en liga i {stad} som har iscensatt fyrtio trafikolyckor på tre år: bilar som bromsar tvärt framför andra bilar, och passagerare som plötsligt får ont i nacken. Varje olycka gav hundratusentals kronor. Premierna har höjts för alla bilister i landet.',
    when: (c) => c.trend('insurancefraud') >= 0 && (c.ind.insurancefraud ?? 15) > 17 && c.day > 30,
    choices: [
      { text: 'ETT REGISTER ÖVER MISSTÄNKTA SKADOR', cost: { pp: 6 }, temp: { freedom: -1 }, griev: -1, ind: { insurancefraud: -15 }, tip: 'Samma nacke skadad sju gånger hos fem bolag syns plötsligt.' },
      { text: 'POLISEN FÅR EN GRUPP FÖR FÖRSÄKRINGSBROTT', cost: { money: 60 }, griev: -1, ind: { insurancefraud: -8 }, tip: 'Bolagen har redan utredare. Polisen har hittills inte haft tid att lyssna.' },
      { text: 'BOLAGEN FÅR SKÖTA SIG SJÄLVA', ind: { insurancefraud: 5 }, tip: 'Bolagen sköter sig. De höjer premierna.' },
    ],
  },
  {
    id: 'br2_fakturafabriken', icon: '\u{1F9FE}', weight: 2, cooldown: 1000, kind: 'ekonomi',
    title: 'FAKTURAFABRIKEN',
    text: 'Skatteverket har avslöjat en fakturafabrik i {stad}: ett nätverk av skalbolag som sålde falska fakturor till byggföretag, så att de kunde betala svarta löner och dra av momsen. Notan för staten är flera hundra miljoner. Arbetarna på byggena hade varken försäkring eller semester.',
    when: (c) => (c.ind.taxcrime ?? 30) > 30 && (c.ind.shadow ?? 15) > 8 && c.trend('taxcrime') > 0 && c.day > 30,
    choices: [
      { text: 'PERSONALLIGGARE PÅ ALLA BYGGEN', cost: { pp: 8 }, temp: { factory: -1, corruption: -2 }, griev: -1, ind: { taxcrime: -12, bookkeeping: -5 }, tip: 'Alla som jobbar skriver in sig. De som inte finns i liggaren märks.' },
      { text: 'FLER SKATTEREVISORER', cost: { money: 150 }, temp: { income: 2 }, griev: -1, ind: { taxcrime: -10 }, tip: 'En revisor tar in tio gånger sin lön. Ändå är de alltid för få.' },
      { text: 'BYGGET MÅSTE BLI BILLIGARE', temp: { corruption: 2, factory: 1 }, griev: 1, ind: { taxcrime: 6 }, tip: 'Det blev billigare. Bara inte för staten.' },
    ],
  },
  {
    id: 'br2_bygglovet', icon: '\u{1F4BC}', weight: 2, cooldown: 1000, kind: 'ekonomi',
    title: 'BYGGLOVET MOT BETALNING',
    text: 'En tjänsteman på byggnadsnämnden i {stad} misstänks för att i flera år ha tagit emot pengar, resor och en båt av byggherrar som ville ha snabbare bygglov. Tidningen som avslöjade det har hittat tjugo fall. Kommunen säger att det var "en enskild person", men oppositionen vill ha en granskning av allt.',
    when: (c) => ((c.ind.bribecases ?? 2) > 2 || (c.ind.bribery ?? 10) > 20) && c.trend('bribecases') > 0 && c.day > 30,
    choices: [
      { text: 'EN MYNDIGHET MOT KORRUPTION', cost: { pp: 12 }, law: ['anti_corruption', 'agency'], temp: { corruption: -3 }, griev: -3, ind: { bribecases: 15, policecorrupt: -3 }, tip: 'Fler mutbrott upptäcks. Siffran stiger, och det är just det som är meningen.' },
      { text: 'GRANSKA KOMMUNEN', cost: { money: 80 }, temp: { corruption: -2 }, griev: -1, ind: { bribecases: 8 }, tip: 'Granskarna hittar sjutton fall till. Kommunen byter förklaring.' },
      { text: 'LÅT ÅKLAGAREN ARBETA I LUGN OCH RO', temp: { approval: -1 }, ind: { trustgov: -2 }, tip: 'Åklagaren arbetar. Väljarna undrar varför regeringen inte säger något.' },
    ],
  },
  {
    id: 'br2_visselblasaren', icon: '\u{1F4E2}', weight: 1, cooldown: 1200, kind: 'frihet',
    title: 'VISSELBLÅSAREN PÅ VERKET',
    text: 'En handläggare på en statlig myndighet har lämnat dokument till pressen som visar att chefen gav kontrakt till sin svåger. Myndigheten har nu stängt av henne och polisanmält henne för att ha lämnat ut hemliga handlingar. Fackförbunden och tidningarna kräver att hon skyddas.',
    when: (c) => (c.ind.bribecases ?? 2) > 1.9 && c.demo > 5 && c.day > 60,
    choices: [
      { text: 'STARKT SKYDD FÖR VISSELBLÅSARE', cost: { pp: 8 }, law: ['anti_corruption', 'whistle'], temp: { corruption: -3, freedom: 1 }, griev: -3, ind: { bribecases: 10, trustgov: 2 }, tip: 'Den som ser något säger något. Det låter självklart. Det har aldrig varit det.' },
      { text: 'UTRED SAKEN I TYSTHET', cost: { money: 40 }, temp: { corruption: -1 }, ind: { trustgov: -1 }, tip: 'Svågern får sluta. Handläggaren får aldrig tillbaka sitt jobb.' },
      { text: 'HEMLIGHETER ÄR HEMLIGHETER', temp: { corruption: 2 }, griev: 3, ind: { trustgov: -4 }, tip: 'Det var just hemligheten som var problemet.' },
    ],
  },
  {
    id: 'br2_bolaget_utan_papper', icon: '\u{1F4DA}', weight: 1, cooldown: 1100, kind: 'ekonomi',
    title: 'BOLAGET UTAN PAPPER',
    text: 'När konkursförvaltaren kom till en byggfirma i {stad} fanns ingen bokföring alls. Firman hade omsatt hundra miljoner på tre år, och pengarna hade gått vidare till bolag i fem länder. Ekobrottsmyndigheten säger att det är ett vanligt mönster, och att straffen för bokföringsbrott är för låga för att skrämma.',
    when: (c) => c.trend('bookkeeping') >= 0 && (c.ind.bookkeeping ?? 10) > 12 && c.day > 30,
    choices: [
      { text: 'SKÄRP STRAFFEN FÖR BOKFÖRINGSBROTT', cost: { pp: 6 }, temp: { corruption: -1 }, ind: { bookkeeping: -10 }, tip: 'Fängelse i stället för böter. Revisorerna får plötsligt fler kunder.' },
      { text: 'NÄRINGSFÖRBUD DIREKT VID KONKURS', cost: { pp: 8 }, temp: { factory: -1, corruption: -2 }, ind: { bookkeeping: -12, taxcrime: -4 }, tip: 'Den som tömt ett bolag får inte starta ett nytt. Bulvanerna får mer att göra.' },
      { text: 'SMÅFÖRETAGARE HAR NOG MED PAPPER', temp: { factory: 1 }, ind: { bookkeeping: 5 }, tip: 'De ärliga håller med. De oärliga ännu mer.' },
    ],
  },
  {
    id: 'br2_kryptovaxlingen', icon: '\u{1FA99}', weight: 1, cooldown: 1200, kind: 'ekonomi',
    title: 'KRYPTOVÄXLINGEN',
    text: 'En kryptoväxlare i {stad} har i två år växlat sedelbuntar till kryptovaluta utan att fråga var pengarna kom ifrån. Finanspolisen tror att över en miljard kronor från narkotikahandel och bedrägerier har tvättats där. Ägaren säger att han bara har gjort det som bankerna vägrade göra.',
    when: (c) => (c.ind.moneylaundering ?? 2) > 1.8 && (c.ind.cardfraud ?? 50) > 40 && c.trend('cardfraud') > 0 && c.day > 50,
    choices: [
      { text: 'SAMMA REGLER FÖR KRYPTO SOM FÖR BANKER', cost: { pp: 8 }, temp: { corruption: -2 }, griev: -1, ind: { romancefraud: -6, cardfraud: -4 }, tip: 'Växlarna måste fråga var pengarna kommer ifrån. Några stänger samma vecka.' },
      { text: 'BESLAGTA PENGARNA', res: { money: 120 }, temp: { corruption: -1 }, ind: { racket: -4 }, tip: 'En miljard är mycket. Det mesta har redan flyttats, men inte allt.' },
      { text: 'KRYPTO ÄR FRAMTIDEN', temp: { research: 1, corruption: 2 }, ind: { romancefraud: 5 }, tip: 'Framtiden är också där bedragarna helst vill vara.' },
    ],
  },

  // ===== TRAFIKEN =====
  {
    id: 'br2_drograttfylleri', icon: '\u{1F48A}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'PÅVERKAD BAKOM RATTEN',
    text: 'Polisen i {stad} har gjort en helgkontroll med salivtest och stoppat fler förare som var påverkade av narkotika än av alkohol. En av dem körde skolbuss. Trafikforskarna säger att drograttfylleriet har ökat i flera år, och att det knappt upptäcks eftersom testet tar tid och kostar pengar.',
    when: (c) => c.trend('drugdriving') >= 0 && (c.ind.drugdriving ?? 20) > 30 && c.day > 20,
    choices: [
      { text: 'SALIVTEST VID ALLA KONTROLLER', cost: { money: 100 }, temp: { safety: 1 }, griev: -3, ind: { drugdriving: -15 }, tip: 'Ett test som tar fem minuter i stället för en vecka. Snart vet alla att det finns.' },
      { text: 'NOLLTOLERANS I TRAFIKEN', cost: { pp: 10 }, law: ['road_safety', 'zerotol'], temp: { freedom: -1, safety: 2 }, griev: -3, ind: { drugdriving: -20, trafficcrime: 10 }, tip: 'Fler fastnar i statistiken. Färre i diket.' },
      { text: 'DET ÄR ETT VÅRDPROBLEM', temp: { welfare: 1 }, griev: 2, ind: { drugdriving: 5 }, tip: 'Det är det. Det är också ett trafikproblem medan vården har kö.' },
    ],
  },
  {
    id: 'br2_utan_korkort', icon: '\u{1F6A6}', weight: 1, cooldown: 1100,
    title: 'UTAN KÖRKORT I TIO ÅR',
    text: 'En man i {stad} har stoppats för olovlig körning för fyrtionde gången. Han har aldrig haft körkort, men har haft tre bilar, alla registrerade på andra. Varje gång har han fått böter, och varje gång har han kört hem. Polisen vill få ta bilen direkt. Advokaterna säger att bilen tillhör någon annan.',
    when: (c) => c.trend('trafficcrime') >= 0 && (c.ind.trafficcrime ?? 200) > 260 && c.day > 30,
    choices: [
      { text: 'POLISEN FÅR TA BILEN', cost: { pp: 8 }, temp: { freedom: -1 }, griev: -2, ind: { trafficcrime: -10 }, tip: 'Den som kör utan körkort går hem. Den som lånade ut bilen får ringa en advokat.' },
      { text: 'FÄNGELSE FÖR DEN SOM ÅTERFALLER', cost: { pp: 6 }, temp: { safety: 1 }, griev: -1, ind: { trafficcrime: -6, prisonocc: 2 }, tip: 'Fyrtio gånger är mycket. Fängelset har dock ingen bil att ta.' },
      { text: 'HÖJ BÖTERNA', res: { money: 20 }, ind: { trafficcrime: -2 }, tip: 'Han har betalat fyrtio böter. Han har också ett bra jobb.' },
    ],
  },
  {
    id: 'br2_kamerorna', icon: '\u{1F4F7}', weight: 1, cooldown: 1200,
    title: 'KAMEROR PÅ LEDEN',
    text: 'Leden genom {stad} är landets farligaste väg: fem döda på två år, nästan alla i fortkörning eller omkörning. Trafikverket vill sätta upp kameror som mäter hastigheten mellan två punkter, så att ingen kan bromsa precis före kameran. Bilistförbundet kallar det en pengamaskin.',
    when: (c) => (c.ind.trafficcrime ?? 200) > 300 && (c.ind.traffic ?? 5) > 2.5 && c.day > 40,
    choices: [
      { text: 'KAMEROR PÅ ALLA FARLIGA VÄGAR', cost: { money: 120 }, law: ['road_safety', 'cameras'], temp: { safety: 2, freedom: -1 }, griev: -2, ind: { trafficcrime: 8 }, tip: 'Fler böter, färre döda. Bilisterna klagar på det första.' },
      { text: 'BYGG OM LEDEN MED MITTRÄCKE', cost: { money: 250 }, perm: { safety: 1 }, griev: -3, tip: 'Ett mitträcke straffar ingen. Det gör bara omkörningarna omöjliga.' },
      { text: 'FÖRARNA MÅSTE TA ANSVAR', temp: { approval: 1 }, ind: { trafficcrime: -2 }, tip: 'De flesta gör det. Det räcker inte för leden.' },
    ],
  },
  {
    id: 'br2_mopederna', icon: '\u{1F6F5}', weight: 1, cooldown: 1100, kind: 'trygghet',
    title: 'MOPEDERNA PÅ TORGET',
    text: 'Varje kväll kör ett tjugotal ungdomar på trimmade mopeder i cirklar runt torget i {stad}, på trottoarerna och genom parken. Några kör snatteririnn och rån på mopederna. De boende har klagat i ett år. Polisen säger att de inte får jaga mopeder, eftersom det är för farligt.',
    when: (c) => c.trend('youthcrime') >= 0 && (c.ind.youthcrime ?? 300) > 260 && (c.ind.trafficcrime ?? 200) > 150 && c.day > 30,
    choices: [
      { text: 'POLISEN FÅR STOPPA OCH BESLAGTA', cost: { pp: 6 }, temp: { safety: 1, freedom: -1 }, griev: -3, ind: { trafficcrime: -5 }, tip: 'En beslagtagen moped är ett argument som alla sextonåringar förstår.' },
      { text: 'EN MOPEDVERKSTAD PÅ FRITIDSGÅRDEN', cost: { money: 40 }, temp: { integration: 1 }, griev: -1, ind: { gangrecruit: -2 }, tip: 'De som trimmar mopeder kan skruva. Någon borde betala dem för det.' },
      { text: 'LÅT DEM ÅKA', griev: 3, ind: { feelsafe: -2 }, tip: 'De åker. De boende stänger fönstren.' },
    ],
  },

  // ===== RÄTTSVÄSENDET INIFRÅN =====
  {
    id: 'br2_polisen_lacker', icon: '\u{1F46E}', weight: 2, cooldown: 1000, kind: 'trygghet',
    title: 'POLISEN SOM SÅLDE UPPGIFTER',
    text: 'En polis i {stad} misstänks ha sökt i polisens register åt ett gäng — adresser till vittnen, vilka bilar polisen spanade med och när razziorna skulle ske. Han fick betalt i kontanter. Han greps efter att en kollega märkte att han sökte på personer i ärenden han inte arbetade med.',
    when: (c) => (c.ind.policecorrupt ?? 10) > 4 && (c.ind.gangs ?? 40) > 45 && c.trend('gangs') > 0 && c.day > 30,
    choices: [
      { text: 'LOGGA OCH GRANSKA VARJE SÖKNING', cost: { money: 80 }, temp: { corruption: -2 }, griev: -2, ind: { policecorrupt: -5 }, tip: 'Den som söker utan anledning syns direkt. De flesta poliser välkomnar det.' },
      { text: 'EN OBEROENDE TILLSYN AV POLISEN', cost: { pp: 12 }, law: ['policing', 'oversight'], temp: { corruption: -3, freedom: 1 }, griev: -3, ind: { policecorrupt: -8, policetrust: 3 }, tip: 'Polisen granskar inte längre sig själv. Det borde ha varit så från början.' },
      { text: 'HANTERA DET INTERNT', temp: { corruption: 2 }, ind: { policecorrupt: 4 }, next: [null, 'br2_det_tystade'], tip: 'Det interna är tyst. Tystnad har en tendens att läcka.' },
    ],
  },
  {
    id: 'br2_det_tystade', icon: '\u{1F4F0}', chain: true, kind: 'trygghet',
    title: 'DET TYSTADE AVSLÖJAS',
    text: 'En tidning har fått tag på polisens interna utredning om polisen i {stad} som sålde uppgifter till ett gäng. Den visar att två av vittnena han letade upp senare drog tillbaka sina vittnesmål, och att ledningen kände till det i ett halvår utan att säga något. Rikspolischefen kallas till riksdagen.',
    choices: [
      { text: 'TILLSÄTT EN OBEROENDE GRANSKNING', cost: { pp: 10 }, temp: { corruption: -2 }, griev: -3, ind: { policetrust: 2, policecorrupt: -4 }, tip: 'Den kommer att göra ont. Den kommer också att göra polisen starkare.' },
      { text: 'BYT RIKSPOLISCHEF', cost: { pp: 6 }, temp: { approval: 2 }, griev: -2, ind: { policetrust: 1 }, tip: 'En ny chef, samma system. Men också en signal.' },
      { text: 'FÖRSVARA POLISLEDNINGEN', temp: { approval: -3, corruption: 2 }, griev: 4, ind: { policetrust: -6 }, tip: 'Ledningen är tacksam. Allmänheten är det inte.' },
    ],
  },
  {
    id: 'br2_vagsparren', icon: '\u{1F4B5}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'MUTAN VID VÄGSPÄRREN',
    text: 'Alla som kör bil i {stad} vet hur det fungerar: vid vägspärren stoppar polisen dig för något du inte har gjort, och böterna går att "betala på plats" utan kvitto. En polis tjänar mindre än en busschaufför. En film som en turist tog med telefonen har setts av miljoner människor.',
    when: (c) => c.trend('policecorrupt') >= 0 && (c.ind.policecorrupt ?? 10) > 35 && c.day > 20,
    choices: [
      { text: 'HÖJ POLISERNAS LÖNER', cost: { money: 250 }, temp: { corruption: -3 }, griev: -3, ind: { policecorrupt: -10, policetrust: 3 }, tip: 'En polis som kan leva på lönen behöver inte leva på bilisterna.' },
      { text: 'KAMEROR PÅ UNIFORMEN', cost: { money: 150 }, temp: { corruption: -2, freedom: -1 }, griev: -2, ind: { policecorrupt: -8 }, tip: 'Kameran ser polisen. Den ser också bilisten som erbjöd pengarna.' },
      { text: 'AVSKEDA POLISERNA I FILMEN', cost: { pp: 4 }, temp: { approval: 2 }, ind: { policecorrupt: -2 }, tip: 'Två poliser åker ut. Vägspärren står kvar.' },
      { text: 'SÅ HAR DET ALLTID VARIT', temp: { corruption: 2 }, griev: 3, ind: { policetrust: -3 }, tip: 'Det har det. Det är just därför filmen fick miljoner visningar.' },
    ],
  },
  {
    id: 'br2_kravallen_anstalten', icon: '\u{26D3}\u{FE0F}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'KRAVALLEN PÅ ANSTALTEN',
    text: 'Fångarna på anstalten utanför {stad} har tagit över en avdelning och vägrar gå in i cellerna. Tre vakter skadades lätt innan de kom ut. Anstalten har dubbelt så många intagna som den byggdes för, och personalen har varnat i ett år. Nu förhandlar de genom en dörr med ett gäng som styr avdelningen.',
    when: (c) => ((c.ind.prisonviolence ?? 40) > 45 || (c.ind.prisonocc ?? 100) > 120) && c.trend('prisonviolence') > 0 && c.day > 20,
    choices: [
      { text: 'BYGG NYA FÄNGELSEPLATSER', cost: { money: 300 }, temp: { safety: 1 }, griev: -3, ind: { prisonocc: -10, prisonviolence: -12 }, tip: 'Tre år att bygga. Under tiden sover fångar på madrasser i korridoren.' },
      { text: 'FLER KRIMINALVÅRDARE', cost: { money: 150 }, temp: { welfare: 1 }, griev: -2, ind: { prisonviolence: -10 }, tip: 'Fler vakter på varje avdelning. Gängen styr där personalen är för få.' },
      { text: 'ISOLERA LEDARNA', cost: { pp: 8 }, temp: { freedom: -1, statepower: 1 }, griev: -1, ind: { prisonviolence: -6 }, tip: 'Ledarna flyttas till var sin anstalt. Där börjar de om.' },
      { text: 'VÄNTA UT DEM', griev: 3, ind: { prisonviolence: 8 }, tip: 'De har tid. Det är det enda de har.' },
    ],
  },
  {
    id: 'br2_dronaren', icon: '\u{1F6F8}', weight: 1, cooldown: 1100,
    title: 'DRÖNAREN ÖVER MUREN',
    text: 'Vakterna på anstalten i {stad} hittade i går en drönare som fastnat i taggtråden. Den bar telefoner, narkotika och en liten kniv. Personalen tror att det kommer flera leveranser i veckan, och att de flesta aldrig upptäcks. Telefonerna används till att styra brott utanför murarna.',
    when: (c) => ((c.ind.prisonviolence ?? 40) > 50 || (c.ind.prisonocc ?? 100) > 125) && c.trend('prisonviolence') >= 0 && c.day > 50,
    choices: [
      { text: 'DRÖNARSTÖRARE VID ALLA ANSTALTER', cost: { money: 100 }, temp: { statepower: 1 }, griev: -2, ind: { prisonviolence: -6, contractviolence: -4 }, tip: 'Drönarna landar i diket. Telefonerna i fängelset blir sällsynta.' },
      { text: 'BLOCKERA MOBILNÄTET I FÄNGELSERNA', cost: { pp: 6 }, temp: { statepower: 1 }, griev: -1, ind: { contractviolence: -6 }, tip: 'Grannarna till fängelset får också sämre täckning. De klagar.' },
      { text: 'FLER KROPPSVISITATIONER', ind: { prisonviolence: -2 }, tip: 'Det som kommer med drönaren kommer inte genom besöksrummet.' },
    ],
  },
  {
    id: 'br2_gangskolan', icon: '\u{1F393}', weight: 1, cooldown: 1200, kind: 'trygghet',
    title: 'GÄNGSKOLAN BAKOM GALLRET',
    text: 'En rapport från kriminalvården visar att unga som döms för första gången ofta hamnar på samma avdelning som gängens ledare. Efter ett år inne har många fått ett nytt nätverk, en skuld och ett "jobb" som väntar när de kommer ut. Personalen kallar avdelningarna för gängskolan.',
    when: (c) => (c.ind.prisonviolence ?? 40) > 38 && (c.ind.gangs ?? 40) > 45 && c.trend('gangs') > 0 && c.day > 40,
    choices: [
      { text: 'SKILJ DE UNGA FRÅN GÄNGLEDARNA', cost: { money: 120 }, temp: { welfare: 1 }, griev: -2, ind: { gangrecruit: -4, prisonviolence: -6 }, tip: 'Egna avdelningar för unga. Det kräver fler platser och fler vakter.' },
      { text: 'SATSA PÅ UTBILDNING OCH JOBB INNE', cost: { money: 200 }, law: ['rehabilitation', 'high'], perm: { welfare: 1 }, griev: -2, ind: { prisonviolence: -8 }, tip: 'Den som har ett yrke när den kommer ut har något annat att välja.' },
      { text: 'FÄNGELSE SKA VARA FÄNGELSE', temp: { approval: 1 }, ind: { gangrecruit: 3 }, tip: 'Fängelset är fängelse. Gängen tycker att det är en utmärkt rekryteringsmässa.' },
    ],
  },
  {
    id: 'br2_vardarna_slutar', icon: '\u{1F6AA}', weight: 1, cooldown: 1200,
    title: 'KRIMINALVÅRDARNA SLUTAR',
    text: 'Var femte kriminalvårdare i {stad} har sagt upp sig på ett år. De berättar om hot mot dem och deras familjer, om fångar som vet var de bor och om pass där en person ska ha hand om tjugo intagna. De som är kvar arbetar dubbla pass. Facket varnar för att anstalterna snart inte går att driva.',
    when: (c) => (c.ind.prisonviolence ?? 40) > 60 && c.trend('prisonviolence') >= 0 && c.day > 50,
    choices: [
      { text: 'HÖJ LÖNERNA OCH SKYDDA ADRESSERNA', cost: { money: 200 }, temp: { welfare: 1 }, griev: -3, ind: { prisonviolence: -10 }, tip: 'Det blir dyrt. Det blir dyrare med anstalter utan personal.' },
      { text: 'SNABBUTBILDA NYA VAKTER', cost: { money: 80 }, griev: -1, ind: { prisonviolence: -3 }, tip: 'Sex veckors utbildning i stället för ett år. Fångarna märker skillnaden.' },
      { text: 'ANLITA ETT PRIVAT BOLAG', cost: { pp: 6 }, law: ['rehabilitation', 'private'], temp: { income: 1 }, ind: { prisonviolence: 4, policecorrupt: 2 }, tip: 'Bolaget tar över. Vinsten kommer från att ha färre anställda.' },
      { text: 'DET ÄR ETT TUFFT YRKE', griev: 2, ind: { prisonviolence: 6 }, tip: 'Det är det. Det blir tuffare för varje kollega som slutar.' },
    ],
  },
  {
    id: 'br2_haktet_fullt', icon: '\u{1F512}', weight: 1, cooldown: 1100, kind: 'trygghet',
    title: 'HÄKTET ÄR FULLT',
    text: 'Häktet i {stad} är fullt, och polisen har fått släppa en misstänkt i ett grovt brott eftersom det inte fanns någon cell. Häktade sover på madrasser i besöksrummen. Kriminalvården säger att det saknas tusen platser i landet, och att problemet växer för varje skärpt straff som riksdagen beslutar.',
    when: (c) => (c.ind.prisonocc ?? 100) > 112 && (c.ind.detention ?? 20) > 15 && c.trend('prisonocc') > 0 && c.day > 30,
    choices: [
      { text: 'BYGG TILLFÄLLIGA HÄKTEN', cost: { money: 200 }, temp: { safety: 1 }, griev: -2, ind: { prisonocc: -8, prisonviolence: -4 }, tip: 'Moduler på en parkering. De är inte vackra men de har lås.' },
      { text: 'FOTBOJA I STÄLLET FÖR HÄKTE', cost: { pp: 8 }, law: ['pretrial', 'tagging'], temp: { freedom: 1 }, griev: 1, ind: { prisonocc: -6, witnessintim: 4 }, tip: 'Hälften av de häktade kan vänta hemma. Den andra halvan borde inte.' },
      { text: 'SNABBARE RÄTTEGÅNGAR', cost: { money: 100 }, griev: -1, ind: { prisonocc: -4 }, tip: 'Fler domare, fler salar. Varje vecka kortare häktning är en plats till.' },
      { text: 'LÅT DEM SOVA I BESÖKSRUMMEN', griev: 3, ind: { prisonviolence: 6 }, tip: 'Besöken får ske i korridoren. Det är inte heller bra.' },
    ],
  },

  // ===== GATAN =====
  {
    id: 'br2_stenar_ambulansen', icon: '\u{1F691}', weight: 2, cooldown: 900, kind: 'trygghet',
    title: 'STENAR MOT AMBULANSEN',
    text: 'En ambulans som skulle hämta en sjuk pensionär i {stad} fick i går kväll stenar kastade mot sig av en grupp ungdomar. Personalen fick vänta en halvtimme på polis innan de vågade gå in. Pensionären klarade sig. Ambulansförbundet säger att det händer varje vecka, och att personal slutar.',
    when: (c) => c.trend('bluelight') >= 0 && (c.ind.bluelight ?? 60) > 90 && c.day > 20,
    choices: [
      { text: 'HÅRDARE STRAFF FÖR VÅLD MOT BLÅLJUS', cost: { pp: 8 }, temp: { safety: 1 }, griev: -3, ind: { bluelight: -10 }, tip: 'Ett angrepp på en ambulans blir som ett angrepp på en polis. Det borde det alltid ha varit.' },
      { text: 'POLISESKORT I UTSATTA OMRÅDEN', cost: { money: 120 }, temp: { safety: 1 }, griev: -3, ind: { bluelight: -12 }, tip: 'Ambulansen kommer fram. Den kommer bara lite senare.' },
      { text: 'SAMTAL MED UNGDOMARNA I OMRÅDET', cost: { money: 40 }, temp: { integration: 1 }, griev: -1, ind: { bluelight: -5 }, tip: 'Ambulanspersonal som pratar på skolan. Några av ungdomarna har själva åkt ambulans.' },
      { text: 'PERSONALEN FÅR VÄNTA PÅ POLISEN', temp: { welfare: -1 }, griev: 3, ind: { bluelight: 4 }, tip: 'De väntar. Den sjuka väntar också.' },
    ],
  },
  {
    id: 'br2_upploppet', icon: '\u{1F525}', weight: 2, cooldown: 1000, kind: 'trygghet', react: true,
    title: 'UPPLOPPET I {STAD}',
    text: 'Det som började som en demonstration i {stad} slutade i kravaller. Hundratals personer kastade sten mot polisen, bilar brann och en skola fick fönstren krossade. Polisen drog sig tillbaka när de inte längre kunde skydda sig själva. På morgonen står stadsdelen i rök och de boende frågar var staten var.',
    when: (c) => (c.ind.riot ?? 0.5) > 0.9 && (c.crimeRise > 1.04 || c.st.unrest > 12) && c.day > 20,
    choices: [
      { text: 'KRAVALLPOLIS FRÅN HELA LANDET', cost: { money: 200 }, temp: { safety: 2, freedom: -1 }, griev: -3, ind: { riot: -25 }, next: 'br2_dagen_efter', tip: 'Lugnet återvänder med hjälmar och sköldar. Frågan är vad som finns kvar när de åker.' },
      { text: 'UTEGÅNGSFÖRBUD I STADSDELEN', cost: { pp: 12 }, temp: { freedom: -4, safety: 2 }, griev: -2, ind: { riot: -30 }, tip: 'Ingen får vara ute efter nio. Inte heller de som jobbar natt.' },
      { text: 'MÖT LEDARNA I STADSDELEN', cost: { money: 60 }, temp: { integration: 1 }, griev: -1, ind: { riot: -10 }, next: 'br2_dagen_efter', tip: 'Imamen, fotbollstränaren och tre mammor. De vet mer än polisen.' },
      { text: 'VÄNTA UT NATTEN', griev: 5, ind: { riot: 15, feelsafe: -3 }, tip: 'Natten tar slut. Det gör inte ilskan.' },
    ],
  },
  {
    id: 'br2_dagen_efter', icon: '\u{1F9F9}', chain: true, kind: 'trygghet',
    title: 'DAGEN EFTER UPPLOPPET',
    text: 'En vecka efter upploppet i {stad} har de boende själva sopat upp glaset och målat över klottret. Skolan har öppnat igen. Men de som bor där säger att ingen har frågat dem vad som behövs: jobb till de unga, en polisstation som är öppen på kvällarna och att bussen fortsätter gå efter åtta.',
    choices: [
      { text: 'SATSA PÅ JOBB OCH EN POLISSTATION', cost: { money: 200 }, perm: { integration: 1, safety: 1 }, griev: -5, ind: { riot: -15, policetrust: 3 }, tip: 'Det som saknades före upploppet saknas fortfarande. Nu finns det.' },
      { text: 'BYGG UPP SKOLAN OCH BUSSHÅLLPLATSEN', cost: { money: 80 }, temp: { approval: 2 }, griev: -2, ind: { riot: -5 }, tip: 'Glas och betong. Det är något, och det syns.' },
      { text: 'DE SOM KASTADE STEN SKA STRAFFAS', temp: { approval: 1 }, griev: 1, ind: { riot: 5 }, tip: 'Några döms. De boende väntar fortfarande på bussen.' },
    ],
  },
  {
    id: 'br2_derbyt', icon: '\u{26BD}', weight: 2, cooldown: 800, kind: 'trygghet',
    title: 'DERBYT I {STAD}',
    text: 'Derbyt i {stad} fick avbrytas i tjugo minuter när pyroteknik och stolar kastades in på planen. Efter matchen slogs supportrar vid tågstationen, och en polishäst skadades. Klubbarna skyller på en liten grupp som inte bryr sig om fotboll. Polisen vill ha legitimationskontroller vid insläppet.',
    when: (c) => (c.ind.hooligan ?? 4) > 4.8 && c.day > 20,
    choices: [
      { text: 'LEGITIMATION VID INSLÄPPET', cost: { money: 60 }, temp: { freedom: -1 }, griev: -2, ind: { hooligan: -15 }, tip: 'Den som har tillträdesförbud kommer inte in. Det har den inte heller gjort förut.' },
      { text: 'KLUBBARNA BETALAR POLISINSATSEN', cost: { pp: 6 }, res: { money: 30 }, griev: -1, ind: { hooligan: -8 }, tip: 'Klubbarna börjar plötsligt bry sig om sina klacka.' },
      { text: 'SPELA NÄSTA DERBY UTAN PUBLIK', cost: { pp: 4 }, temp: { approval: -3 }, ind: { hooligan: -20 }, tip: 'Tyst på läktaren. Supportrarna samlas utanför arenan i stället.' },
      { text: 'KLUBBARNA FÅR SKÖTA DET', griev: 2, ind: { hooligan: 8 }, tip: 'Klubbarna har skött det i tjugo år. Det är det som är problemet.' },
    ],
  },
  {
    id: 'br2_politikern_slutar', icon: '\u{1F4AC}', weight: 2, cooldown: 900, kind: 'frihet',
    title: 'POLITIKERN SOM SLUTADE',
    text: 'En ung kommunpolitiker i {stad} har lämnat politiken efter ett år av hot och hat på nätet: bilder på hennes hus, meddelanden mitt i natten och falska konton i hennes namn. Hon säger att hon inte orkar längre. Undersökningar visar att var tredje lokalpolitiker funderar på att sluta av samma skäl.',
    when: (c) => c.trend('nethate') >= 0 && (c.ind.nethate ?? 40) > 45 && c.demo > 3 && c.day > 30,
    choices: [
      { text: 'PLATTFORMARNA FÅR ANSVAR FÖR HATET', cost: { pp: 10 }, law: ['social_media', 'dutyofcare'], temp: { freedom: -1 }, griev: -3, ind: { nethate: -15 }, tip: 'Plattformarna tar bort mer. Ibland också sådant som borde få stå kvar.' },
      { text: 'EN POLISGRUPP MOT NÄTHAT', cost: { money: 100 }, temp: { safety: 1 }, griev: -2, ind: { nethate: -10 }, tip: 'De som hotar får besök. Det sprids snabbare än något hot.' },
      { text: 'POLITIKER FÅR TÅLA KRITIK', temp: { approval: -1 }, griev: 3, ind: { trustgov: -2, nethate: 4 }, tip: 'Kritik ska tålas. Ett foto av ens hus med en måltavla är inte kritik.' },
    ],
  },
  {
    id: 'br2_lararna_hotas', icon: '\u{1F4F2}', weight: 1, cooldown: 1100,
    title: 'LÄRARNA HOTAS PÅ NÄTET',
    text: 'Lärarförbundet har frågat sina medlemmar i {stad}, och svaren är skrämmande: var fjärde lärare har blivit hotad eller hängd ut på nätet av elever eller föräldrar det senaste året. Några har filmats i smyg i klassrummet. Rektorerna vill ha mobilförbud på lektionerna och stöd från polisen.',
    when: (c) => (c.ind.nethate ?? 40) > 50 && c.trend('nethate') > 0 && c.day > 30,
    choices: [
      { text: 'MOBILFRITT PÅ LEKTIONERNA', cost: { pp: 5 }, temp: { welfare: 1 }, griev: -2, ind: { nethate: -6 }, tip: 'Telefonerna ligger i en låda. Lektionerna blir lugnare, och mer handlar om skolan.' },
      { text: 'STÖD OCH JURISTER ÅT LÄRARNA', cost: { money: 60 }, griev: -1, ind: { nethate: -4 }, tip: 'En lärare som vet att någon backar upp anmäler. Förut gjorde ingen det.' },
      { text: 'DET ÄR SKOLANS SAK', griev: 2, ind: { nethate: 3 }, tip: 'Skolan har en kurator på tusen elever. Och nu ett problem till.' },
    ],
  },
  {
    id: 'br2_anonymiteten', icon: '\u{1F3AD}', weight: 1, cooldown: 1300, kind: 'frihet',
    title: 'SLUT PÅ ANONYMITETEN?',
    text: 'Efter ett år med rekordmycket näthat föreslår en utredning att alla som skriver på stora plattformar måste kunna identifieras med legitimation. Journalister och visselblåsare varnar för att det tystar dem som behöver vara anonyma. Opinionen är delad på mitten.',
    when: (c) => (c.ind.nethate ?? 40) > 55 && c.demo > 6 && c.day > 80,
    choices: [
      { text: 'KRAV PÅ RIKTIGT NAMN PÅ NÄTET', cost: { pp: 12 }, law: ['internet', 'realname'], temp: { freedom: -3, safety: 1 }, griev: -2, ind: { nethate: -20, pressfree: -3 }, tip: 'Hatet minskar. Det gör också några av de modigaste rösterna.' },
      { text: 'ANONYMT, MEN SPÅRBART VID BROTT', cost: { pp: 6 }, temp: { freedom: -1 }, griev: -1, ind: { nethate: -8 }, tip: 'En domstol kan få fram namnet. Det räcker för att de flesta ska tänka efter.' },
      { text: 'ANONYMITETEN ÄR EN RÄTTIGHET', temp: { freedom: 1 }, griev: 2, ind: { nethate: 3 }, tip: 'Den är det. Det är också hatarnas favoriträttighet.' },
    ],
  },
  {
    id: 'br2_nyarsnatten', icon: '\u{1F387}', weight: 1, cooldown: 1300, kind: 'trygghet',
    title: 'NYÅRSNATTEN',
    text: 'Nyårsnatten i {stad} blev stökigare än någonsin. Raketer sköts mot polisbilar och bussar, och fyrtio bilar brann. Räddningstjänsten hann inte med alla larm. Många av de boende hade firat lugnt hemma och vaknade till sotiga gator. Nu krävs ett förbud mot privata fyrverkerier.',
    when: (c) => c.trend('riot') >= 0 && (c.ind.riot ?? 0.5) > 0.7 && (c.ind.bluelight ?? 60) > 70 && c.day > 100,
    choices: [
      { text: 'FÖRBJUD PRIVATA FYRVERKERIER', cost: { pp: 6 }, temp: { freedom: -1, safety: 1 }, griev: -2, ind: { riot: -10, bluelight: -6 }, tip: 'Hundägare jublar. Raketerna köps i grannlandet ändå.' },
      { text: 'STORA KOMMUNALA FYRVERKERIER I STÄLLET', cost: { money: 60 }, temp: { approval: 2 }, griev: -1, ind: { riot: -5 }, tip: 'Alla tittar på samma himmel. Det är svårare att skjuta mot den.' },
      { text: 'NYÅR ÄR NYÅR', temp: { approval: 1 }, griev: 2, ind: { riot: 6 }, tip: 'Det är det. Bilägarna i {stad} har en annan uppfattning.' },
    ],
  },

  // ===== FOLKET =====
  {
    id: 'br2_medborgargardet', icon: '\u{1F9BA}', weight: 2, cooldown: 1000, kind: 'trygghet', react: true,
    title: 'MEDBORGARGARDET I {STAD}',
    text: 'En grupp män i {stad} har börjat patrullera gatorna på kvällarna i gula västar, med ficklampor och kameror. De säger att polisen inte finns där och att någon måste göra något. Flera boende är tacksamma. Andra är rädda: gruppen har redan "gripit" en tonåring som visade sig vara på väg hem från fotbollen.',
    when: (c) => c.crimeRise > 1.12 && (c.ind.feelsafe ?? 70) < 78 && c.day > 30,
    choices: [
      { text: 'FÖRBJUD PATRULLERNA', cost: { pp: 6 }, temp: { statepower: 1 }, griev: 3, tip: 'Västarna åker av. Ilskan över varför de behövdes sitter kvar.' },
      { text: 'GÖR DEM TILL EN DEL AV GRANNSAMVERKAN', cost: { money: 40 }, temp: { safety: 1 }, griev: -3, ind: { feelsafe: 2 }, tip: 'Ficklampor och en telefon till polisen. Inga gripanden.' },
      { text: 'FLER POLISER PÅ KVÄLLARNA', cost: { money: 180 }, temp: { safety: 2 }, griev: -4, ind: { feelsafe: 3, policetrust: 2 }, tip: 'När polisen finns där behövs inte västarna.' },
      { text: 'LÅT DEM GÅ', temp: { safety: 1, freedom: -1 }, griev: 1, risk: { chance: 0.5,
        win: { text: 'Patrullerna är lugna och artiga. Gatorna känns tryggare för många.', ind: { feelsafe: 2 } },
        lose: { text: 'En patrull hamnar i slagsmål med ungdomar. Två skadas lätt.', griev: 4, ind: { feelsafe: -3 } } }, tip: 'Det kan gå bra. Det beror helt på vilka som tar på sig västarna.' },
    ],
  },
  {
    id: 'br2_trygghetsvandringen', icon: '\u{1F526}', weight: 1, cooldown: 1100, kind: 'trygghet',
    title: 'TRYGGHETSVANDRINGEN',
    text: 'Hundra boende i {stad} gick i går kväll en trygghetsvandring genom stadsdelen tillsammans med polis och kommun. De pekade ut mörka gångtunnlar, buskage där man inte ser någonting och en busshållplats där ingen vill stå efter nio. Listan är lång men det mesta är billigt att åtgärda.',
    when: (c) => c.grievOf('trygghet') > 12 && c.day > 30,
    choices: [
      { text: 'ÅTGÄRDA HELA LISTAN', cost: { money: 80 }, temp: { safety: 1, qol: 1 }, griev: -4, ind: { feelsafe: 3 }, tip: 'Lampor, klippta buskar och en kamera vid hållplatsen. Trygghet är ofta ljus.' },
      { text: 'BÖRJA MED BELYSNINGEN', cost: { money: 25 }, temp: { safety: 1 }, griev: -2, ind: { feelsafe: 1 }, tip: 'Hundra nya lampor. De märks redan första kvällen.' },
      { text: 'TACKA FÖR VANDRINGEN', griev: 1, temp: { approval: -1 }, tip: 'De boende fick gå. Nu vill de se något hända.' },
    ],
  },
  {
    id: 'br2_siffrorna', icon: '\u{1F4CA}', weight: 2, cooldown: 1000, kind: 'trygghet',
    title: 'SIFFRORNA SOM ALLA BRÅKAR OM',
    text: 'Den årliga brottsstatistiken är klar och ska publiceras på måndag. Oppositionen har redan hittat de siffror som ser värst ut, och regeringens presstjänst har hittat de som ser bäst ut. Statistikerna själva ber om att få presentera siffrorna utan politiker i rummet.',
    when: (c) => (c.crimeRise > 1.15 || c.crimeRise < 0.88) && c.day > 120,
    choices: [
      { text: 'PUBLICERA ALLT, PRECIS SOM DET ÄR', temp: { freedom: 1 }, griev: -1, ind: { trustgov: 2, policetrust: 1 }, tip: 'Siffrorna talar för sig själva. Ibland säger de något obekvämt.' },
      { text: 'LÅT STATISTIKERNA PRESENTERA', cost: { pp: 2 }, temp: { approval: 1 }, ind: { trustgov: 1 }, tip: 'Torra diagram och en lugn röst. Folk litar mer på den än på ministern.' },
      { text: 'SKJUT UPP TILL EFTER VALET', cost: { pp: 8 }, temp: { approval: 1 }, risk: { chance: 0.5,
        win: { text: 'Ingen märker det. Siffrorna kommer en tisdag i september.', ind: { trustgov: -1 } },
        lose: { text: 'En statistiker läcker allt till pressen. Det blir en skandal.', griev: 5, ind: { trustgov: -6 } } }, tip: 'Det fungerar ibland. När det inte fungerar blir det en egen nyhet.' },
    ],
  },
  {
    id: 'br2_podden', icon: '\u{1F3A7}', weight: 1, cooldown: 1100, kind: 'trygghet',
    title: 'PODDEN OM BROTTEN',
    text: 'Landets mest lyssnade podd handlar om verkliga brott. Varje vecka går två programledare igenom ett fall i detalj, med musik och spänning. Forskare säger att folk som lyssnar mycket tror att brottsligheten är mycket högre än den är. Polisen tycker att podden har hjälpt dem lösa två gamla fall.',
    when: (c) => c.crimeRise > 1.05 && c.day > 60,
    choices: [
      { text: 'BJUD IN POLISEN TILL PODDEN', cost: { money: 10 }, temp: { approval: 1 }, ind: { policetrust: 3, feelsafe: 1 }, tip: 'En utredare som berättar hur det egentligen går till. Ett av de mest lyssnade avsnitten.' },
      { text: 'KAMPANJ OM DE VERKLIGA SIFFRORNA', cost: { money: 30 }, ind: { feelsafe: 2 }, tip: 'Statistik med bra musik. Det är svårare än det låter.' },
      { text: 'LÅT DEM PODDA', temp: { freedom: 1 }, ind: { feelsafe: -1 }, tip: 'Podden fortsätter. Det gör också oron.' },
    ],
  },
  {
    id: 'br2_tomtarna', icon: '\u{1F344}', weight: 1, cooldown: 1500, rare: true,
    title: 'DE STULNA TRÄDGÅRDSTOMTARNA',
    text: 'Under en vecka har fyrahundra trädgårdstomtar försvunnit från villaträdgårdarna i {stad}. I morse hittades alla i en skogsglänta, uppställda i en stor ring kring en lägereld som slocknat. Polisen har inga misstänkta. Lokaltidningen har inte skrivit om något annat på en vecka.',
    when: (c) => (c.ind.fencing ?? 30) > 40 && c.day > 200,
    choices: [
      { text: 'SÄTT UPP TOMTARNA I EN UTSTÄLLNING', cost: { money: 5 }, temp: { approval: 2, qol: 1 }, tip: 'Turister kommer från hela landet. Ägarna får hämta sina efter jul.' },
      { text: 'LÅT POLISEN UTREDA SAKEN', temp: { approval: -1 }, ind: { policetrust: -1 }, tip: 'Polisen har viktigare saker. Det har inte lokaltidningen.' },
      { text: 'SKICKA TILLBAKA TOMTARNA TILL ÄGARNA', temp: { approval: 1 }, tip: 'Fyrahundra tomtar, fyrahundra ägare. Tre tomtar blir över.' },
    ],
  },
  {
    id: 'br2_polishunden', icon: '\u{1F415}', weight: 1, cooldown: 1300, rare: true,
    title: 'POLISHUNDEN SOM SLOG REKORD',
    text: 'Polishunden Saga har på ett år hittat mer narkotika, fler vapen och fler försvunna personer än någon annan hund i landets historia. I går nosade hon fram ett vapen i ett gömställe under en trappa i {stad}. Hela landet har förälskat sig i henne, och barnen skriver brev till polisstationen.',
    when: (c) => (c.ind.drugcrime ?? 50) > 70 && c.day > 60,
    choices: [
      { text: 'GE SAGA EN MEDALJ', temp: { approval: 2 }, ind: { policetrust: 2 }, tip: 'Medaljen hänger på halsbandet. Hon bryr sig mest om korven.' },
      { text: 'FLER POLISHUNDAR I HELA LANDET', cost: { money: 60 }, temp: { safety: 1 }, ind: { drugcrime: -5, armssmuggling: -3 }, tip: 'En hund kostar som en bil och hittar mer. Hundförarna har kö.' },
      { text: 'SAGA FÅR GÅ I PENSION', temp: { approval: 1 }, tip: 'Hon flyttar hem till sin förare. Han säger att hon fortfarande letar i trädgården.' },
    ],
  },
  {
    id: 'br2_mormor', icon: '\u{1F475}', weight: 1, cooldown: 1300, rare: true,
    title: 'MORMOR SOM FÅNGADE TJUVEN',
    text: 'En åttiotvååring i {stad} märkte att någon försökte ta sig in i hennes bil på parkeringen. Hon låste in tjuven genom att ställa sin rollator framför dörren och ringde polisen. Tjuven satt kvar i en kvart. Filmen har setts av miljoner, och hon har fått erbjudanden från tre tv-program.',
    when: (c) => c.trend('carbreakin') >= 0 && (c.ind.carbreakin ?? 100) > 220 && c.day > 100,
    choices: [
      { text: 'BJUD IN HENNE TILL REGERINGEN', cost: { pp: 2 }, temp: { approval: 3 }, ind: { feelsafe: 1 }, tip: 'Hon tar med sig rollatorn. Den får en egen plats vid bordet.' },
      { text: 'DELA UT EN UTMÄRKELSE', temp: { approval: 2 }, ind: { policetrust: 1 }, tip: 'Hon tar emot den och frågar om polisen kan komma fortare nästa gång.' },
      { text: 'VARNA FÖR ATT INGRIPA SJÄLV', temp: { approval: -1 }, ind: { feelsafe: -1 }, tip: 'Polisen har rätt. Ingen lyssnar på det i dag.' },
    ],
  },
];
