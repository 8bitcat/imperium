// V5.38 FÖLJDERNA (Carl 12-20): «När ministrar blir förkrossade, väldigt pinsamma eller rasande, om de saboterar
// eller gör något pinsamt ska det vara en händelse, och en dålig sådan. Antingen för ditt image eller för landet
// eller för dem själva. Inte bara en liten pop up notis.»
//
// 5.39 (Carl 12-21): «på varje minister händelse … får ingen ha samma val, alla måste ha olika. Och de MÅSTE passa
// in till vad händelsen är.» Varje sak har nu sina egna val: varje öppningstext för de djupa känslorna (DEEP_TXT),
// varje sabotage (SAB_CHOICES, nycklarna = SABOTAGE i ministers.js), varje impulsiv tabbe (IMPULS_CHOICES = IMPULS.k)
// och varje pinsamhet (BUS_CHOICES = sakens nyckel i BUS och PINSAM). Ingen valtext finns i två följder —
// tools/check-events.mjs bygger alla följder och säger till om en text finns två gånger.
//
// falloutEvent(trigger) bygger en händelse i samma format som events/*.js (main.js öppnar den med openEventDialog).
// trigger = { kind: 'deep' | 'sab' | 'bus' | 'impuls', key (saken; för 'deep' öppningstextens nummer),
//             post, postName, m (ministern), mood, text (vad som hände), icon }
// Skadan drabbar ett av tre mål (TARGETS): DIN IMAGE, LANDET eller MINISTERN SJÄLV. Det fria valet bär skadan
// fullt ut; de andra valen lindrar den men kostar ⚖️, pengar eller ministern.
//
// Ett val skrivs [typ, text, tips] (typen K: [typ, text, tips, vinst, förlust]). Typen ger verkan (fxOf):
//  F gratis, skadan fullt · P ursäkt (⚖️) · T samtal (⚖️, humör) · M pengar tar bort det mesta · C vård/coach (pengar)
//  D omtanke (lite pengar) · G ny titel (⚖️) · W ministern ber om ursäkt själv · B en god gärning (pengar)
//  S tillsägelse (gratis, humöret ned) · A rådgivare (pengar + ⚖️) · U granskning (⚖️, mindre korruption)
//  V förlåtelse (⚖️, lojalitet) · O omplacering · R ministern betalar tillbaka · X sparken · L ledigt · K chansval
// {n} = förnamnet, {p} = posten, {h}/{H} = han/hon, {hs} = hans/hennes, {hm} = honom/henne

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const rint = (lo, hi, r = Math.random) => lo + Math.floor(r() * (hi - lo + 1));

export const TARGETS = {
  image: { icon: '\u{1F4F8}', name: 'DIN IMAGE', w: 0.38 },
  land: { icon: '\u{1F3DB}\u{FE0F}', name: 'LANDET', w: 0.34 },
  self: { icon: '\u{1F494}', name: 'MINISTERN SJÄLV', w: 0.28 },
};
function rollTarget(r) {
  let x = r();
  for (const [k, T] of Object.entries(TARGETS)) { if (x < T.w) return k; x -= T.w; }
  return 'image';
}

// Vad som händer när känslan blir djup — och vad du kan göra åt just det.
const DEEP_TXT = {
  rasande: {
    icon: '\u{1F92C}', title: '{N} ÄR RASANDE',
    open: [
      { t: 'Din {p} {n} smällde igen dörren till regeringssammanträdet så att en tavla föll ner. {H} skriker i korridoren att ingen lyssnar.',
        c: [['F', 'Låt {n} skrika av sig i korridoren', 'Dörrarna håller, men alla hör. Skadan slår igenom fullt ut.'],
          ['T', 'Sätt dig med {n} och lyssna på allt {h} vill säga', 'Ingen lyssnar, sa {h}. Nu gör du det.'],
          ['D', 'Köp en ny ram till tavlan och låt {n} hänga upp den', 'En liten gest. {H} skäms lite och lugnar sig.'],
          ['X', 'Sparka {n} för att {h} skrämt personalen', 'Ingen ska behöva gå runt en rasande minister.']] },
      { t: 'Din {p} {n} har kastat en pärm i väggen och vägrar komma ut ur sitt rum. Personalen viskar.',
        c: [['F', 'Låt {n} sitta kvar i rummet tills {h} kommer ut', 'Personalen fortsätter viska. Skadan slår igenom fullt ut.'],
          ['T', 'Knacka på hos {n} och prata genom dörren', 'Det tar en kväll, men till slut öppnar {h}.'],
          ['O', 'Ge ärendena i pärmen till statssekreteraren', 'Arbetet går vidare utan {n}. {H} förstår vinken.'],
          ['L', 'Skicka hem {n} med två veckors ledighet', 'Rummet står tomt ett tag, men {h} kommer tillbaka lugnare.']] },
      { t: '{n} skällde ut en reporter i direktsänd tv. Klippet går runt överallt.',
        c: [['F', 'Låt klippet gå runt och kommentera det inte', 'Det blir fler visningar för varje dag. Skadan slår igenom.'],
          ['W', 'Låt {n} be reportern om ursäkt i samma kanal', 'Pinsamt för {hm}, men tittarna gillar en ärlig ursäkt.'],
          ['C', 'Skicka {n} på en kurs i att hålla sig lugn i tv', 'Andning, pauser och tio sekunder innan man svarar.'],
          ['X', 'Peta {n} innan nästa direktsändning', 'Ingen fler utskällning i tv. Men det blir en ny rubrik.']] },
      { t: 'Din {p} {n} har skrivit ett argt mejl till hela regeringskansliet. Med versaler.',
        c: [['F', 'Låt mejlet ligga och svara inte på det', 'Alla har läst det. Skadan slår igenom fullt ut.'],
          ['S', 'Stäng av {n}s rätt att mejla hela kansliet', '{H} blir ännu surare, men versalerna tar slut.'],
          ['T', 'Svara på mejlet med ett möte på tu man hand', 'Det som skrevs i versaler går att säga med vanlig röst.'],
          ['A', 'Låt en rådgivare läsa {n}s mejl innan de skickas', 'En lön till, men inga fler arga massutskick.']] },
      { t: '{n} lämnade ett möte med fackföreningarna mitt i en mening. {H} var röd i ansiktet.',
        c: [['F', 'Låt facket vänta på att {n} kommer tillbaka', 'Facket väntar inte länge. Skadan slår igenom fullt ut.'],
          ['P', 'Ring fackets ordförande själv och be om ett nytt möte', 'Det kostar politisk makt, men förhandlingen räddas.'],
          ['D', 'Ta en promenad med {n} innan facket ses igen', 'Frisk luft och kaffe. {H} går in lugnare nästa gång.'],
          ['O', 'Låt någon annan leda förhandlingarna med facket', '{n} tappar ansvaret, men facket får en lugn motpart.']] },
    ],
  },
  forkrossad: {
    icon: '\u{1F62D}', title: '{N} ÄR FÖRKROSSAD',
    open: [
      { t: 'Din {p} {n} har inte kommit till jobbet på tre dagar. {H} svarar inte i telefon.',
        c: [['F', 'Vänta på att {n} hör av sig', 'Departementet står still medan du väntar.'],
          ['D', 'Åk hem till {n} med blommor och soppa', 'Att chefen kommer hem till en betyder mycket.'],
          ['C', 'Ordna en läkare och samtalsstöd åt {n}', 'Proffs som vet vad de gör. {H} kommer tillbaka starkare.'],
          ['L', 'Sjukskriv {n} på riktigt i två veckor', 'Ärligt mot alla. Departementet får klara sig ett tag.']] },
      { t: '{n} grät under en presskonferens och kunde inte avsluta. Pressen undrar vad som händer i regeringen.',
        c: [['F', 'Låt presskonferensen tala för sig själv', 'Pressen fortsätter undra. Skadan slår igenom fullt ut.'],
          ['W', 'Låt {n} förklara i en intervju varför {h} grät', 'Ärlighet vinner ofta, men det är jobbigt för {hm}.'],
          ['P', 'Håll nästa presskonferens själv och ta frågorna', 'Du skyddar {n}, men det kostar dig politisk makt.'],
          ['K', 'Ställ dig bredvid {n} på nästa presskonferens', 'Ni två tillsammans. Det kan bli fint eller värre.',
            'Bilden av er två blev veckans mest delade.', 'Det blev nya tårar framför kamerorna.']] },
      { t: 'Din {p} {n} sitter tyst på alla möten och har slutat skriva under papper. Departementet står nästan still.',
        c: [['F', 'Låt papperna bli liggande på {n}s bord', 'Högarna växer. Skadan slår igenom fullt ut.'],
          ['A', 'Sätt en statssekreterare som går igenom papperna med {n}', 'Två namn under varje beslut. Det kostar en lön.'],
          ['T', 'Gå igenom pärmarna en i taget tillsammans med {n}', 'Långsamt, men {h} känner att någon bryr sig.'],
          ['O', 'Låt en annan minister skriva under i {n}s ställe', 'Allt rullar igen, men {n} känner sig överflödig.']] },
      { t: '{n} lade ut en lång och sorglig text i natt. Den har delats av hundratusentals.',
        c: [['F', 'Låt texten ligga kvar och säg ingenting om den', 'Hundratusentals undrar vad du gör. Skadan slår igenom.'],
          ['K', 'Svara på {n}s text med en egen, lika ärlig', 'Det kan röra hela landet, eller se ut som att du tar över.',
            'Ditt svar rörde hela landet.', 'Folk tyckte att du gjorde {n}s sorg till din egen.'],
          ['D', 'Ring {n} mitt i natten och fråga hur {h} mår', 'Ett samtal när det är som mörkast. Det glöms inte.'],
          ['S', 'Be {n} ta bort texten innan fler delar den', 'Texten försvinner, men {n} blir ännu ledsnare.']] },
      { t: 'Din {p} {n} säger till sina medarbetare att {h} inte orkar mer.',
        c: [['F', 'Låt medarbetarna ta hand om {n}', 'De gör sitt bästa, men det är inte deras jobb.'],
          ['C', 'Ge {n} en coach och kortare arbetsdagar', 'Det kostar, men det brukar hjälpa på riktigt.'],
          ['G', 'Ge {n} en ny titel med mindre ansvar', 'Ett lättare jobb utan att någon förlorar ansiktet.'],
          ['X', 'Tacka {n} för insatsen och låt {hm} sluta', 'Värdigt för {hm}. Några tycker att du gav upp för lätt.']] },
    ],
  },
  djupkrankt: {
    icon: '\u{1F494}', title: '{N} ÄR DJUPT KRÄNKT',
    open: [
      { t: 'Din {p} {n} känner sig utskämd av regeringen och har slutat hälsa på dig i korridoren.',
        c: [['F', 'Låtsas att du inte märker att {n} inte hälsar', 'Alla andra märker det. Skadan slår igenom fullt ut.'],
          ['D', 'Stanna {n} i korridoren och bjud på en kaffe', 'Det första steget får komma från dig.'],
          ['V', 'Be {n} om förlåtelse inför hela regeringen', 'Storsint. Några kallar det svagt, men {n} glömmer det inte.'],
          ['S', 'Säg åt {n} att hälsa som en vuxen', 'Rakt och tydligt. {H} blir ännu mer sårad.']] },
      { t: '{n} har skrivit ett öppet brev om hur {h} blivit behandlad. Det ligger på förstasidan.',
        c: [['F', 'Låt det öppna brevet stå obesvarat', 'Tystnad läses som att {n} har rätt. Skadan slår igenom.'],
          ['P', 'Svara på brevet med ett eget i samma tidning', 'Din sida av saken, men det kostar politisk makt.'],
          ['V', 'Erkänn offentligt att {n} hade en poäng i brevet', 'Det svider för dig, men {n} känner sig sedd.'],
          ['X', 'Avsätt {n} för att {h} gick till pressen först', 'Tydligt. Men det ser ut som att brevet stämde.']] },
      { t: 'Din {p} {n} vägrar sitta bredvid dig på mötena och kräver en offentlig ursäkt.',
        c: [['F', 'Byt plats vid bordet och säg inget mer', 'Den tomma stolen syns på varje bild. Skadan slår igenom.'],
          ['V', 'Ge {n} den offentliga ursäkt {h} kräver', 'Det kostar dig, men {n} sätter sig bredvid dig igen.'],
          ['G', 'Ge {n} en hedersplats vid bordet och en ny titel', 'Platsen bredvid dig blir en ära i stället för ett straff.'],
          ['S', 'Säg nej till ursäkten. Regeringen är ingen lekskola', 'Du står på dig. {n} blir ännu mer kränkt.']] },
      { t: '{n} har berättat för vänner i pressen att {h} blivit förödmjukad. De skriver gärna om det.',
        c: [['F', 'Låt pressvännerna skriva vad de vill', 'En artikel om dagen. Skadan slår igenom fullt ut.'],
          ['M', 'Anlita en pr-byrå som berättar din sida', 'Pengarna vänder bilden innan nästa artikel.'],
          ['T', 'Prata med {n} innan nästa artikel hinner komma', 'Det som sägs mellan er behöver inte stå i tidningen.'],
          ['S', 'Förbjud {n} att prata med pressen utan presschefen', 'Läckorna slutar. {H} känner sig munkavlad.']] },
      { t: 'Din {p} {n} har tagit med sig sina viktigaste papper hem och säger att {h} «tänker på saken».',
        c: [['F', 'Vänta på att {n} bestämmer sig', 'Papperna ligger hemma hos {hm} under tiden.'],
          ['U', 'Låt kansliet kontrollera vilka papper {n} tog hem', 'Du får veta vad som saknas. {n} vet att du kollar.'],
          ['D', 'Åk hem till {n} och hämta papperna tillsammans', 'En kväll i köket hos {hm} löser mer än ett brev.'],
          ['X', 'Kräv tillbaka papperna och be {n} gå', 'Inga fler hot. Men {n} vet mycket om dig.']] },
    ],
  },
  jattepinsam: {
    icon: '\u{1FAE3}', title: '{N} SKÄMS SÅ {H2} INTE VET VART {H2} SKA TA VÄGEN',
    open: [
      { t: 'Din {p} {n} har blivit en levande meme. Varje gång {h} syns i tv skrattar halva landet.',
        c: [['F', 'Låt memerna rulla tills folk tröttnar', 'Det kan ta tid. Skadan slår igenom fullt ut.'],
          ['K', 'Låt {n} göra en egen meme om sig själv', 'Skrattar man först skrattar ingen åt en. Eller?',
            'Landet skrattade med {n} i stället för åt {hm}.', 'Den nya memen blev ännu värre än de gamla.'],
          ['C', 'Ge {n} en coach i hur man står framför kameran', 'Hållning, blick och inga fler ansiktsuttryck.'],
          ['O', 'Håll {n} borta från tv-kamerorna en tid', 'Memerna tar slut när bilderna tar slut.']] },
      { t: 'Efter de senaste tabbarna vågar din {p} {n} inte gå ut. Satirprogrammen har en egen vinjett för {hm}.',
        c: [['F', 'Låt satirprogrammen hålla på med sin vinjett', 'Varje vecka ett nytt avsnitt. Skadan slår igenom.'],
          ['K', 'Skicka {n} som gäst till satirprogrammet', 'Den som kan skämta om sig själv vinner. Ibland.',
            'Satirprogrammet blev en vinst för {n}.', '{n} blev vinjetten en gång till.'],
          ['D', 'Följ med {n} på en promenad genom stan', 'Folk hälsar vänligt. {H} vågar gå ut igen.'],
          ['L', 'Låt {n} jobba hemifrån i två veckor', '{H} slipper blickarna ett tag. Departementet går långsamt.']] },
      { t: '{n} har blivit kallad «landets pinsammaste minister» i tre tidningar samma dag.',
        c: [['F', 'Låt tidningarna ha sin lista', 'Fler tidningar hakar på. Skadan slår igenom fullt ut.'],
          ['P', 'Försvara {n} i en egen debattartikel', 'Du ställer dig bakom {hm}. Det kostar politisk makt.'],
          ['B', 'Låt {n} läsa sagor på ett barnsjukhus', 'Tidningarna får en annan bild att skriva om.'],
          ['X', 'Byt ut {n} innan fler tidningar hakar på', 'Listan slutar med {n}. Men den får ett nytt namn snart.']] },
      { t: 'Din {p} {n} har stängt alla sina konton efter en ny våg av hån. Utlandet har också börjat skratta.',
        c: [['F', 'Låt {n}s konton vara stängda', 'Tystnaden blir en egen nyhet. Skadan slår igenom.'],
          ['A', 'Ge {n} en egen presschef som sköter kontona', 'Någon annan läser hånet och svarar sakligt.'],
          ['T', 'Skriv det första nya inlägget tillsammans med {n}', 'Ett lugnt och klokt inlägg när {h} är redo.'],
          ['S', 'Säg åt {n} att öppna kontona igen och stå för det', 'En minister gömmer sig inte. {H} tycker att du är hård.']] },
      { t: 'Skämten om {n} har nått utländska pratshower. Din regering är ett skämt utomlands.',
        c: [['F', 'Låt de utländska pratshowerna skämta klart', 'Utlandet skrattar vidare. Skadan slår igenom fullt ut.'],
          ['M', 'Skicka {n} på en charmresa till ambassaderna', 'Middagar och handslag. Det kostar, men bilden vänder.'],
          ['P', 'Ring grannländernas ledare och skratta åt det själv', 'Du tar udden av skämtet, men det kostar politisk makt.'],
          ['O', 'Ta bort {n} från alla resor utomlands', 'Inga fler klipp från utlandet. {n} känner sig straffad.']] },
    ],
  },
};

// Sabotaget med flit (SABOTAGE i ministers.js) — en rubrik och egna val per slag
const SAB_CHOICES = {
  myndighet: { title: '{N} LÄNSADE EN MYNDIGHET',
    c: [['F', 'Ge myndigheten pengarna nästa år och tig', 'Myndigheten klarar sig ett år på halva budgeten.'],
      ['U', 'Låt revisorerna följa pengarna från myndigheten', 'De hittar vart pengarna tog vägen. {n} vet att du vet.'],
      ['R', 'Kräv att {n} betalar tillbaka myndighetens pengar', 'Rättvist. {H} blir ännu argare.'],
      ['X', 'Polisanmäl {n} och sparka {hm}', 'Ingen tar statens pengar ostraffat.']] },
  kassan: { title: '{N} TÖMDE EN DEL AV STATSKASSAN',
    c: [['F', 'Skriv av pengarna som en förlust i bokslutet', 'Pengarna är borta. Skadan slår igenom fullt ut.'],
      ['U', 'Sätt ekobrottsutredarna på det hemliga kontot', 'Det kostar makt, men korruptionen får ett ansikte.'],
      ['R', 'Frys {n}s egna konton tills pengarna kommer tillbaka', 'En del av pengarna kommer tillbaka. {H} rasar.'],
      ['V', 'Låt {n} lämna tillbaka pengarna i tysthet', 'En sista chans. {n} glömmer inte att du var snäll.'],
      ['X', 'Avskeda {n} och spärra alla {hs} behörigheter', 'Kontot stängs och dörren också.']] },
  lacka: { title: '{N} LÄCKTE DINA FILER',
    c: [['F', 'Låt kvällsnyheterna läsa klart och säg inget', 'Alla har hört det. Skadan slår igenom fullt ut.'],
      ['P', 'Bemöt varje punkt i filerna på en presskonferens', 'Det kostar politisk makt, men du äger berättelsen igen.'],
      ['M', 'Låt en pr-byrå förklara sammanhanget bakom filerna', 'Sammanhang gör det mesta mindre pinsamt.'],
      ['U', 'Ta reda på vem mer som har kopior av filerna', 'Inga fler läckor. Men {n} märker att du letar.'],
      ['X', 'Kasta ut {n} och byt alla lås på kansliet', 'Det som läckt är läckt. Men inget mer går ut.']] },
  utrikes: { title: '{N} SVEK DIG INFÖR UTLANDET',
    c: [['F', 'Låt ambassadören vara sur ett tag', 'Relationen får läka av sig själv. Skadan slår igenom.'],
      ['P', 'Ring landets ledare själv och be om ursäkt', 'Ett svårt samtal som kostar politisk makt.'],
      ['M', 'Skicka en delegation med gåvor till landets huvudstad', 'Pengarna köper tillbaka lite av förtroendet.'],
      ['O', 'Ta ifrån {n} alla kontakter med utländska diplomater', 'Inga fler samtal på högtalare. {n} tappar i värde.'],
      ['X', 'Sparka {n} och skriv ett brev om det till ambassadören', 'Landet ser att du tar det på allvar.']] },
  papper: { title: '{N} MAKULERADE DIN REFORM',
    c: [['F', 'Börja om på reformen från första sidan', 'Allt arbete måste göras om. Skadan slår igenom.'],
      ['A', 'Hyr in jurister som skriver om reformen på en vecka', 'Det kostar pengar och makt, men reformen räddas.'],
      ['U', 'Låt it-avdelningen leta efter kopior av reformen', 'Mycket går att rädda. {n} vet att du letar.'],
      ['R', 'Låt {n} betala juristerna som skriver om allt', 'Rättvist. {H} blir ännu argare.'],
      ['X', 'Visa ut {n} ur departementet samma dag', 'Ingen fler makulering. Men reformen är fortfarande borta.']] },
  strejk: { title: '{N} HAR GÅTT HEM',
    c: [['F', 'Låt departementet stå still tills {n} kommer tillbaka', 'Inget händer under tiden. Skadan slår igenom.'],
      ['T', 'Åk hem till {n} och prata om det som hänt', 'Det kostar makt, men {h} öppnar dörren.'],
      ['O', 'Ge {n}s ärenden till en annan minister', 'Departementet rullar igen, men {n} tappar ansvaret.'],
      ['V', 'Lova {n} att lyssna mer om {h} kommer tillbaka', 'Ett löfte som kostar, men {n} kommer i morgon.'],
      ['X', 'Skicka ett brev hem till {n} om att {h} är avskedad', 'Den som går hem utan att säga till får stanna där.']] },
  intervju: { title: '{N} BERÄTTADE ALLT FÖR PRESSEN',
    c: [['F', 'Låt intervjun stå oemotsagd', 'Det {n} sa blir sanningen. Skadan slår igenom.'],
      ['P', 'Ge en egen intervju till samma tidning', 'Din sida av saken. Det kostar politisk makt.'],
      ['K', 'Låt dina medarbetare berätta i tv hur det är', 'Står de bakom dig vinner du. Annars blir det värre.',
        'Medarbetarna tog ditt parti och intervjun föll platt.', 'Två medarbetare höll med {n} i direktsändning.'],
      ['S', 'Påminn {n} om tystnadsplikten i ett skarpt brev', 'Inga fler intervjuer. {H} blir ännu argare.'],
      ['X', 'Ta emot {n}s avskedsansökan samma dag', '{H} får gå med sin intervju som sista ord.']] },
};

// De unga killarnas impulsiva tabbar (IMPULS.k i ministers.js). Bara de dåliga blir händelser.
const IMPULS_CHOICES = {
  sportbil: [['F', 'Behåll sportbilen och kalla den representation', 'Folk ser bilen varje dag. Skadan slår igenom.'],
    ['M', 'Lämna tillbaka bilen och betala återköpsavgiften', 'Bilen är borta, men det kostar en del.'],
    ['A', 'Spärra {n}s kort och låt en rådgivare sköta inköpen', 'Inga fler köp i stunden.'],
    ['S', 'Låt {n} cykla till jobbet i en månad', 'Folk skrattar gott. {H} gör det inte.']],
  frihandel: [['F', 'Låt frihandelslöftet hänga i luften', 'Ingen vet om avtalet finns. Skadan slår igenom.'],
    ['P', 'Ta tillbaka löftet själv på en presskonferens', 'Det kostar politisk makt, men nu vet alla vad som gäller.'],
    ['K', 'Försök förhandla fram frihandelsavtalet på riktigt', 'Lyckas det blev tabben en seger.',
      'Avtalet gick att rädda. {n} ser ut som ett geni.', 'Förhandlingen sprack och löftet blev ett skämt.'],
    ['S', 'Förbjud {n} att lova något i direktsändning', '{H} blir sur, men inga fler löften i stunden.']],
  armbrytning: [['F', 'Gratulera oppositionsledaren till segern', 'Sportsligt, men det är oppositionen som vinner bilden.'],
    ['K', 'Låt {n} begära en revansch i armbrytning', 'Det kan bli årets comeback, eller ett nytt fiasko.',
      '{n} vann revanschen och landet jublade.', '{n} förlorade igen, ännu snabbare.'],
    ['W', 'Låt {n} erkänna sig besegrad med ett leende', 'Folk gillar en bra förlorare.'],
    ['S', 'Säg åt {n} att riksdagen inte är ett gym', 'Ingen mer armbrytning. {H} surar.']],
  avtal300: [['F', 'Låt avtalet gälla som det står', 'Vad det än står där. Skadan slår igenom fullt ut.'],
    ['A', 'Sätt jurister på att läsa de 300 sidorna i efterhand', 'De hittar de värsta delarna i tid.'],
    ['M', 'Köp dig ur de värsta delarna av avtalet', 'Det kostar, men landet slipper fällorna.'],
    ['S', 'Kräv att {n} läser allt {h} skriver under, högt', 'En lång eftermiddag för {n}. Det blir en läxa.']],
  pressavd: [['F', 'Låt pressavdelningen vara förvirrad en vecka', 'Ingen vet vem som jobbar där. Skadan slår igenom.'],
    ['D', 'Bjud pressavdelningen på tårta för besväret', 'Billigt och vänligt. Stämningen blir bättre.'],
    ['S', 'Ta ifrån {n} rätten att anställa och avskeda', 'Inga fler beslut i stories. {H} känner sig styrd.'],
    ['A', 'Ge {n} en personalchef som stoppar beslut i stunden', 'Det kostar en lön, men personalen får lugn.']],
  grannland: [['F', 'Låt den diplomatiska incidenten lägga sig', 'Grannlandet minns det länge. Skadan slår igenom.'],
    ['P', 'Ring grannlandets ledare och reda ut saken', 'Ett svårt samtal som kostar politisk makt.'],
    ['M', 'Skicka en officiell ursäkt och en gåva till grannlandet', 'Pengarna gör ursäkten trovärdig.'],
    ['O', 'Låt {n} inte resa utomlands utan lov', 'Inga fler resor i stunden. {n} tappar i värde.']],
  krypto: [['F', 'Skriv av kryptoförlusten och hoppas att ingen räknar', 'Någon räknar alltid. Skadan slår igenom.'],
    ['U', 'Låt riksrevisionen gå igenom {n}s affärer', 'Det kostar makt, men inget mer försvinner.'],
    ['R', 'Låt {n} ersätta förlusten ur egen ficka', 'En del pengar kommer tillbaka. {H} blir sur.'],
    ['S', 'Förbjud ministrarna att spekulera med statens pengar', 'En ny regel, och {n} vet varför den kom.']],
  motorcykel: [['F', 'Låt polisen skriva sin rapport i lugn och ro', 'Rapporten hamnar i tidningen. Skadan slår igenom.'],
    ['W', 'Låt {n} be polisen om ursäkt på deras station', 'Ett handslag med motorcykelpolisen syns på bild.'],
    ['B', 'Låt {n} göra trafiksäkerhetsreklam med polisen', 'Tabben blir en kampanj för säker körning.'],
    ['S', 'Dra in {n}s rätt att köra tjänstebilen', 'Chauffören kör från och med nu. {n} är sur.']],
  fallskarm: [['F', 'Låt bilderna på den missade bron spridas', 'Alla har sett hoppet. Skadan slår igenom.'],
    ['K', 'Låt {n} hoppa igen vid nästa invigning', 'Den andra gången kan rädda allt.',
      'Andra hoppet landade mitt på bron.', '{n} hamnade i floden den här gången.'],
    ['W', 'Låt {n} skratta åt missen i sitt invigningstal', 'Den som skrattar åt sig själv blir ofta förlåten.'],
    ['S', 'Förbjud {n} att hoppa från något alls', 'Tråkigt för {n}, men inga fler bilder från luften.']],
  toppmote: [['F', 'Låt toppmötet fortsätta utan {n}', 'Stolen står tom. Skadan slår igenom fullt ut.'],
    ['P', 'Åk själv till toppmötet och ta {n}s plats', 'Du räddar mötet, men det kostar politisk makt.'],
    ['M', 'Skicka blommor och en hälsning till värdlandet', 'En kostsam men vänlig ursäkt.'],
    ['O', 'Låt {n} stanna hemma från alla toppmöten i år', 'Ingen mer stämningskritik på toppmöten.']],
};

// Pinsamheterna (BUS och PINSAM i ministers.js, fjärde fältet). Bara de med minus i opinionen blir händelser.
const BUS_CHOICES = {
  okboomer: [['F', 'Låt «ok boomer» bli veckans ord', 'Alla säger det nu. Skadan slår igenom fullt ut.'],
    ['W', 'Låt {n} be riksdagsledamoten om ursäkt i kammaren', 'En ursäkt på samma plats som tabben.'],
    ['K', 'Bjud in ledamoten och {n} till en gemensam intervju', 'Ung och gammal tillsammans. Det kan bli fint.',
      'Intervjun blev varm och rolig.', 'De bråkade i direktsändning.'],
    ['S', 'Ge {n} en lista över ord som inte hör hemma i riksdagen', 'Lite skolaktigt. {H} himlar med ögonen.']],
  lowkey: [['F', 'Låt «lowkey mid» stå som betyg på budgeten', 'Oppositionen citerar det i varje debatt.'],
    ['P', 'Förklara budgeten själv på klarspråk', 'Du tar tillbaka budgeten, men det kostar politisk makt.'],
    ['A', 'Låt en ekonom förbereda {n} inför varje intervju', 'Inga fler betyg i slang. Det kostar en lön.'],
    ['S', 'Låt {n} läsa budgeten högt för pressen, sida för sida', 'En lång dag för {n}. Pressen tröttnar snabbt.']],
  pyjamas: [['F', 'Låt pyjamasbyxorna vara «en vibe»', 'Bilden lever vidare. Skadan slår igenom fullt ut.'],
    ['S', 'Inför klädkod på regeringsmötena', 'Kostym eller dräkt. {n} tycker att det är tråkigt.'],
    ['D', 'Köp en kostym till {n} på regeringens konto', 'Billigt och vänligt. {H} ser plötsligt ut som en minister.'],
    ['K', 'Kom själv i pyjamas till nästa möte', 'Folk kan älska det, eller skratta åt er båda.',
      'Folket älskade det. Pyjamasmötet blev ett skämt ni delade.', 'Nu skrattar alla åt er båda.']],
  gilla: [['F', 'Låtsas att du inte såg gillamarkeringen', 'Alla andra såg den. Skadan slår igenom.'],
    ['T', 'Fråga {n} vad {h} egentligen tycker om dig', 'Ett ärligt samtal kan reda ut mycket.'],
    ['W', 'Låt {n} ta bort gillamarkeringen och förklara sig', 'Ett «tummen slant» som folk köper.']],
  nocap: [['F', 'Låt pressmeddelandet ligga kvar med «no cap»', 'Det blir en skärmdump som aldrig dör.'],
    ['P', 'Skicka ut ett rättat pressmeddelande med din underskrift', 'Seriöst igen, men det kostar politisk makt.'],
    ['A', 'Låt presschefen godkänna allt {n} skriver', 'Inga fler slangord i statens namn.'],
    ['K', 'Skriv nästa pressmeddelande själv på samma språk', 'Ett skämt tillbaka kan vinna de unga.',
      'De unga tyckte att det var roligt på riktigt.', 'Det blev pinsamt för två.']],
  halsodag: [['F', 'Låt {n} ta sin mentala hälsodag', 'Mötet gick vidare utan {hm}. Skadan slår igenom.'],
    ['C', 'Ordna samtalsstöd åt {n} på arbetstid', 'Det kostar, men {h} slipper gå mitt i mötena.'],
    ['S', 'Påminn {n} om att man inte går mitt i ett möte', 'Tydligt. {H} känner sig inte förstådd.'],
    ['L', 'Ge {n} riktig ledighet i stället för halva möten', 'Två veckor borta. Departementet får vänta.']],
  livestream: [['F', 'Låt klippen från tjänstebilen leva sitt eget liv', 'Det finns timmar av material. Skadan slår igenom.'],
    ['S', 'Förbjud livesändningar från tjänstebilen', 'Inga fler klipp. {n} är sur.'],
    ['W', 'Låt {n} be chauffören om ursäkt i en ny sändning', 'Chauffören blir veckans hjälte.'],
    ['A', 'Ge {n} en assistent som stänger av kameran', 'En lön till, men inga fler pinsamma sändningar.']],
  kattlogga: [['F', 'Behåll katten i solglasögon som logga', 'Departementet ser ut som ett skämt. Skadan slår igenom.'],
    ['P', 'Byt tillbaka loggan och be om ursäkt för röran', 'Det kostar politisk makt, men allt är som förut.'],
    ['K', 'Låt folket rösta om katten ska bli kvar', 'Folkligt. Det kan bli en succé eller ett hån.',
      'Katten vann och blev landets käraste logga.', 'Omröstningen blev ett hån mot departementet.'],
    ['S', 'Ta ifrån {n} lösenordet till departementets sida', 'Inga fler nattliga ändringar.']],
  emojis: [['F', 'Låt emojisvaret till ledarskribenten stå', 'Ledaren får en uppföljare. Skadan slår igenom.'],
    ['W', 'Låt {n} skriva ett riktigt svar till ledarskribenten', 'Med hela meningar och utan emojis.'],
    ['P', 'Svara själv på ledaren med en egen artikel', 'Du tar debatten, men det kostar politisk makt.'],
    ['S', 'Stäng av emojierna på {n}s tjänstetelefon', 'Lite fånigt, men det fungerar. {n} är sur.']],
  rizz: [['F', 'Låt protokollet med «rizz» arkiveras', 'Det blir en historisk handling. Skadan slår igenom.'],
    ['S', 'Låt {n} skriva om protokollet för hand', 'En kväll med penna. {H} tycker att det är orättvist.'],
    ['D', 'Se till att {n} får sova ordentligt före nästa tal', 'En utvilad minister somnar inte i talarstolen.'],
    ['W', 'Låt {n} berätta om det själv och skratta åt det', 'Folk skrattar med {hm} i stället.']],
  geotagg: [['F', 'Låt bilden ligga kvar, platsen är ju redan känd', 'Alla vet var ni möts nu. Skadan slår igenom.'],
    ['U', 'Låt säkerhetspolisen utreda vad bilden avslöjar', 'Det kostar makt, men hålet täpps till.'],
    ['S', 'Ta ifrån {n} telefonen under hemliga möten', 'En korg vid dörren. {n} tycker att det är fånigt.'],
    ['M', 'Flytta nästa hemliga möte till en ny plats', 'Det kostar, men platsen är hemlig igen.']],
  svartvit: [['F', 'Låt den svartvita bilden tala för sig själv', 'Folk undrar vad som hänt. Skadan slår igenom.'],
    ['D', 'Skicka ett vänligt meddelande till {n}', 'Några ord från chefen gör skillnad.'],
    ['C', 'Ge {n} någon att prata med om kommentarerna', 'Det kostar, men {h} lär sig att elaka ord inte är allt.'],
    ['S', 'Be {n} att inte läsa kommentarerna på en månad', 'Klokt men svårt. {H} känner sig bortkopplad.']],
  wifilofte: [['F', 'Låt folket vänta på sitt gratis wifi', 'Löftet lever kvar. Skadan slår igenom fullt ut.'],
    ['P', 'Förklara att det inte finns något beslut om wifi', 'Ärligt, men det kostar politisk makt.'],
    ['M', 'Bygg gratis wifi på några torg så att löftet blir sant', 'Dyrt, men nu stämmer det i alla fall lite.'],
    ['W', 'Låt {n} själv dementera wifi-löftet i en ny story', 'Samma kanal som löftet. Folk förstår.']],
  slay: [['F', 'Låt «slay» stå kvar under statsbudgeten', 'Skärmdumpen sprids. Skadan slår igenom fullt ut.'],
    ['A', 'Ge regeringens konto en egen redaktör', 'Någon som läser innan något publiceras.'],
    ['W', 'Låt {n} ta bort ordet och förklara vad {h} menade', 'En förklaring som folk kan skratta åt.'],
    ['K', 'Svara med «slay» själv i nästa tal', 'Det kan bli en succé, eller ett nytt skämt.',
      'Publiken jublade och klippet blev en succé.', 'Talet blev ett skämt i alla kvällstidningar.']],
  airpods: [['F', 'Låt mötet börja utan {n} nästa gång också', 'Ingen väntar längre. Skadan slår igenom.'],
    ['S', 'Kräv att {n} är på plats en kvart före varje möte', 'Tidigt och tydligt. {H} surar.'],
    ['D', 'Ge {n} ett par nya hörlurar med namnlapp', 'Billigt och lite roligt. Inga fler ursäkter.'],
    ['W', 'Låt {n} be hela mötet om ursäkt för förseningen', 'En ursäkt inför alla. Folk tycker att det är rätt.']],
  wifinamn: [['F', 'Låt wifi-nätet heta «Fråga inte om budgeten»', 'Alla journalister ser namnet. Skadan slår igenom.'],
    ['S', 'Låt it-avdelningen låsa departementets wifi-namn', 'Inga fler skämt i nätverkslistan.'],
    ['K', 'Byt namnet till «Fråga gärna om budgeten»', 'Modigt. Men då kommer frågorna.',
      'Folk skrattade och tyckte att det var modigt.', 'Oppositionen frågade, och ingen kunde svara.'],
    ['P', 'Svara själv på budgetfrågor i en öppen frågestund', 'Du tar frågorna, men det kostar politisk makt.']],
  smsainte: [['F', 'Börja sms:a {n} i stället för att ringa', 'Statsministern får anpassa sig. Skadan slår igenom.'],
    ['S', 'Kräv att {n} svarar när statsministern ringer', 'Telefonen ska tas. {n} tycker att det är gammaldags.'],
    ['A', 'Ge {n} en sekreterare som svarar i telefon', 'Det kostar en lön, men samtalen kommer fram.'],
    ['T', 'Prata med {n} om varför telefonen är viktig i en kris', 'Ett lugnt samtal som {h} faktiskt lyssnar på.']],
  sponsorkod: [['F', 'Låt riksdagen dricka sitt sponsrade kaffe', 'Reklam i riksdagen. Skadan slår igenom fullt ut.'],
    ['U', 'Granska {n}s avtal med sponsorn', 'Det kostar makt, men inga fler dolda avtal.'],
    ['R', 'Låt {n} betala kaffet ur egen ficka', 'Rättvist. {H} tycker att du är snål.'],
    ['P', 'Be riksdagen om ursäkt för reklamen', 'Riksdagen tar emot ursäkten, men det kostar.']],
  kantin: [['F', 'Låt kantinrecensionen stå', 'Pressen skriver om fiskgratängen. Skadan slår igenom.'],
    ['D', 'Ät lunch i kantinen med {n} och kocken', 'Kocken blir glad, och {n} får tänka om.'],
    ['P', 'Håll presskonferensen om det den skulle handla om', 'Du tar tillbaka ämnet, men det kostar politisk makt.'],
    ['B', 'Låt {n} laga lunch i kantinen en dag', 'Kamerorna är där. Tabben blir en god gärning.']],
  smsmiss: [['F', 'Låtsas att du aldrig läste sms:et', 'Ni vet båda. Skadan slår igenom fullt ut.'],
    ['T', 'Ring {n} och prata om det {h} skrev', 'Det som skrevs går att säga rakt ut.'],
    ['K', 'Svara på sms:et med ett skämt', 'Kan rädda allt, eller läcka ut.',
      '{n} skrattade, och ni är vänner igen.', 'Skämtet läckte, och nu skrattar landet åt er båda.'],
    ['S', 'Säg åt {n} att säga sånt till dig direkt nästa gång', 'Rakt och ärligt. {H} skäms.']],
  solglas: [['F', 'Låt {n} sitta med solglasögonen på', 'Bilden från budgetmötet sprids. Skadan slår igenom.'],
    ['S', 'Inför en regel mot solglasögon inomhus', 'En fånig regel, men alla förstår varför.'],
    ['K', 'Ta själv på dig solglasögon på nästa möte', 'Det kan bli ikoniskt, eller dubbelt pinsamt.',
      'Bilden blev ikonisk. Folk tyckte att ni var coola.', 'Nu var det två pinsamma ministrar.'],
    ['C', 'Låt en ögonläkare kolla om {n} är ljuskänslig', 'Kanske finns det en förklaring. Det kostar.']],
  laddare: [['F', 'Låt någon av de andra ledarna låna ut en laddare', 'Världen ser vem som var oförberedd.'],
    ['A', 'Ge {n} en assistent med laddare och extrabatteri', 'Det kostar en lön, men inga fler döda telefoner.'],
    ['W', 'Låt {n} skämta om laddaren i sitt tal', 'Ett skämt om sig själv brukar gå hem.'],
    ['S', 'Låt {n} packa sin egen väska inför nästa toppmöte', 'Med lista. {H} känner sig som ett barn.']],
  // de unga tjejernas pinsamheter (PINSAM)
  grattv: [['F', 'Låt reportern få sin tystnad i sändningen', 'Klippet går runt. Skadan slår igenom fullt ut.'],
    ['D', 'Ta med {n} på en kopp te efter sändningen', 'Att någon bryr sig hjälper mest.'],
    ['P', 'Ta själv budgetfrågan i nästa sändning', 'Du skyddar {n}, men det kostar politisk makt.'],
    ['C', 'Ge {n} mediaträning inför svåra frågor', 'Det kostar, men nästa gång är {h} beredd.']],
  rostmemo: [['F', 'Låt gruppchatten ha sin roliga dag', 'Alla har lyssnat. Skadan slår igenom fullt ut.'],
    ['S', 'Ta bort {n} från regeringens gruppchatt en månad', 'Inga fler röstanteckningar. {H} skäms.'],
    ['W', 'Låt {n} skriva «fel chatt» och skratta åt det', 'Folk minns hur det är att skicka fel.'],
    ['T', 'Prata med {n} om vad som hör hemma i jobbchatten', 'Ett vänligt samtal utan pekpinnar.']],
  snubbla: [['F', 'Låt remixen av snubblingen spelas', 'Den spelas överallt. Skadan slår igenom.'],
    ['K', 'Bjud in kungen och {n} till en ny promenad på mattan', 'Andra gången kan bli fin, eller samma sak igen.',
      'Andra gången gick perfekt, och kungen skrattade.', '{n} snubblade igen, på samma ställe.'],
    ['D', 'Skicka blommor till {n} med en lapp: «det händer alla»', 'En liten tröst som syns.'],
    ['W', 'Låt {n} själv dela remixen och skratta', 'Den som delar skämtet äger det.']],
  bestie: [['F', 'Låt brevet till «bestie» ligga kvar', 'Hela Europa har läst det. Skadan slår igenom.'],
    ['P', 'Skicka ett nytt brev till Frankrike på diplomatiskt språk', 'Formellt och rätt. Det kostar politisk makt.'],
    ['K', 'Vänta på att presidenten svarar på «bestie»', 'Presidenten kan skratta, eller bli sur.',
      'Presidenten svarade «bestie» tillbaka. Världen log.', 'Presidenten svarade iskallt.'],
    ['A', 'Låt UD läsa alla {n}s brev innan de skickas', 'Det kostar en tjänst, men breven blir rätt.']],
  krisselfie: [['F', 'Låt selfien från krisrummet ligga kvar', 'Folk tycker att krisen tas lätt. Skadan slår igenom.'],
    ['S', 'Förbjud mobiler i krisrummet', 'En korg vid dörren. {n} tycker att det är strängt.'],
    ['W', 'Låt {n} ta bort selfien och be de drabbade om ursäkt', 'En ursäkt till dem som krisen gäller.'],
    ['P', 'Visa själv vad krisrummet faktiskt gör', 'Allvar i stället för selfies. Det kostar politisk makt.']],
  hicka: [['F', 'Låt talet om försvarsbudgeten stå som det blev', 'Hickan är det enda folk minns. Skadan slår igenom.'],
    ['K', 'Låt {n} hålla försvarstalet en gång till', 'Andra gången kan sitta.',
      'Andra gången satt varje ord.', 'Hickan kom tillbaka efter första meningen.'],
    ['D', 'Bjud {n} på middag och prata om något annat än hickan', 'En lugn kväll. {H} skrattar till slut själv.'],
    ['P', 'Läs själv de viktigaste delarna av försvarstalet', 'Försvaret får sitt allvar. Det kostar politisk makt.']],
  kattoron: [['F', 'Låt NATO få sina kattöron', 'Klippet finns i varje försvarsdepartement. Skadan slår igenom.'],
    ['P', 'Ring NATO:s generalsekreterare och skratta bort det', 'Ett vänligt samtal som kostar politisk makt.'],
    ['A', 'Låt it-avdelningen låsa filtren på alla videomöten', 'Inga fler öron, hattar eller glitter.'],
    ['W', 'Låt {n} jama en gång och be om ursäkt', 'Självdistans. Generalerna skrattar faktiskt.']],
  puss: [['F', 'Låt mejlet ligga, marknaden klarar ett «puss»', 'Finanssidorna skriver om det. Skadan slår igenom.'],
    ['P', 'Skicka ett nytt och strikt mejl till finansmarknaden', 'Siffror och allvar. Det kostar politisk makt.'],
    ['A', 'Låt en rådgivare läsa {n}s mejl till marknaden', 'Inga fler pussar till bankerna.'],
    ['K', 'Säg att «puss» är ett nytt sätt att lugna marknaden', 'Fräckt. Börsen kan gilla det, eller inte.',
      'Börsen steg och alla pratade om «pusskursen».', 'Börsen föll, och nu kallas det «pusskraschen».']],
  fnissa: [['F', 'Låt minnesstunden gå vidare utan {n}', 'De anhöriga minns det. Skadan slår igenom fullt ut.'],
    ['W', 'Låt {n} be de anhöriga om ursäkt personligen', 'Svårt och ärligt. Det betyder mycket för dem.'],
    ['P', 'Be själv de anhöriga om ursäkt å regeringens vägnar', 'Det kostar politisk makt, men det var rätt.'],
    ['O', 'Låt {n} slippa allvarliga ceremonier ett tag', 'Inga fler fnissningar. {n} tappar uppdrag.']],
};

// Reserv om en sak saknar egna val (t.ex. en äldre kö) — egna texter per slag
const SPARE = {
  impuls: [['F', 'Låt {n}s tilltag rinna ut i sanden', 'Skadan slår igenom fullt ut.'],
    ['P', 'Ta själv ansvar för {n}s tilltag inför pressen', 'Det kostar politisk makt.'],
    ['S', 'Ge {n} en skarp tillsägelse om att tänka först', '{H} blir sur.']],
  bus: [['F', 'Vänta tills nästa nyhet tar över efter {n}s tabbe', 'Skadan slår igenom fullt ut.'],
    ['W', 'Låt {n} förklara tabben med egna ord', 'Folk gillar ärlighet.'],
    ['S', 'Säg åt {n} att tänka på hur det ser ut', '{H} blir sur.']],
  sab: [['F', 'Laga det {n} förstörde i det tysta', 'Skadan slår igenom fullt ut.'],
    ['U', 'Låt revisorerna gå igenom vad {n} gjort', 'Det kostar politisk makt.'],
    ['X', 'Be {n} lämna regeringen i dag', 'Ministern försvinner.']],
};

// Sakerna som har egna val (tools/check-events.mjs bygger varje följd och letar dubbletter)
export const FALLOUT_KEYS = {
  deep: Object.fromEntries(Object.entries(DEEP_TXT).map(([k, D]) => [k, D.open.length])),
  sab: Object.keys(SAB_CHOICES), impuls: Object.keys(IMPULS_CHOICES), bus: Object.keys(BUS_CHOICES),
};

// vad det betyder för målet (läggs till texten)
const HARM_TXT = {
  image: [
    'Det här smittar av sig på dig. Folk börjar undra om du har kontroll på din regering.',
    'Opinionen vänder. Oppositionen frågar varför du låter det fortsätta.',
    'Ditt namn står i varje rubrik, bredvid ordet «kaos».',
  ],
  land: [
    'Arbetet på departementet står still och det märks i hela landet.',
    'Medarbetarna har slutat lita på ledningen. Viktiga beslut skjuts upp.',
    'Myndigheterna vet inte vem som bestämmer. Det blir oro.',
  ],
  self: [
    '{n} mår allt sämre, och det syns i arbetet.',
    'Det här kan sluta med att {n} går in i väggen.',
    '{n} börjar tvivla på om {h} ens vill vara kvar.',
  ],
};

// skadan på målet när du väljer det fria valet, grad 1 (tabbe) … 3 (sabotage)
function harm(target, grade, r, kansla) {
  const g = grade;
  if (target === 'image') return { temp: { approval: -rint(2 * g, 3 * g + 1, r) }, rel: g >= 2 ? -rint(1, 2 * g, r) : 0 };
  if (target === 'land') return { temp: { stability: -rint(g, 2 * g, r), unrest: rint(g, 2 * g + 1, r) } };
  return { minHumor: -rint(8 * g, 12 * g, r), minKansla: kansla, minLojal: -rint(4 * g, 7 * g, r), minXp: -rint(10 * g, 20 * g, r) };
}

// valets verkan efter typen (samma nivåer som förrådet i V5.38)
function fxOf(type, ctx) {
  const { H, target, grade } = ctx;
  const pp = 2 + grade * 2, kr = 30 * grade;
  const soft = {};
  if (H.temp) soft.temp = Object.fromEntries(Object.entries(H.temp).map(([k, v]) => [k, Math.round(v / 3) || Math.sign(v)]));
  const lindra = (o) => ({ ...soft, ...o, temp: { ...(soft.temp || {}), ...(o.temp || {}) } });
  switch (type) {
    case 'F': return { ...H };
    case 'P': return lindra({ cost: { pp } });
    case 'T': return lindra({ cost: { pp }, minHumor: target === 'self' ? 15 : 8, minLojal: 3 });
    case 'M': return { cost: { money: kr }, minHumor: target === 'self' ? 25 : 5 };
    case 'C': return lindra({ cost: { money: kr }, minHumor: 35, minXp: 10 });
    case 'D': return lindra({ cost: { money: Math.round(kr / 3) }, minHumor: 22, minLojal: 5 });
    case 'G': return lindra({ cost: { pp: pp + 2 }, minHumor: 30, minLojal: 6, temp: { polpower: -1 } });
    case 'W': return lindra({ minHumor: -10, temp: { approval: 1 } });
    case 'B': return lindra({ cost: { money: Math.round(kr / 2) }, temp: { approval: 1, qol: 1 } });
    case 'S': return lindra({ minHumor: -15, minLojal: -3 });
    case 'A': return { cost: { money: Math.round(kr / 2), pp: 2 }, minXp: 5 };
    case 'U': return lindra({ cost: { pp: pp + 1 }, minLojal: -4, temp: { corruption: -2 } });
    case 'V': return lindra({ cost: { pp }, minHumor: 20, minLojal: 12, temp: { polpower: -1 } });
    case 'O': return { cost: { pp: 4 }, minHumor: -10, minXp: -15, temp: { stability: 1 } };
    case 'R': return { res: { money: Math.round(kr / 2) }, minHumor: -15, minLojal: -6 };
    case 'X': return { minAvgang: true, temp: { approval: target === 'image' ? -1 : 1, stability: -1 } };
    case 'L': return { minLedig: 14, minHumor: 30, temp: target === 'land' ? { stability: -1 } : { approval: -1 } };
    case 'K': return { risk: { chance: 0.55, win: { text: '', minHumor: 25, temp: { approval: 2 } }, lose: { text: '', minHumor: -10, temp: { approval: -3 } } } };
    default: return { ...H };
  }
}

function filler(m, postName, pron) {
  const n = m.first || String(m.n || '').split(' ')[0] || 'ministern';
  const H = pron.han;
  return (s) => String(s)
    .replace(/\{N\}/g, n.toUpperCase()).replace(/\{H2\}/g, H.toUpperCase())
    .replace(/\{n\}/g, n).replace(/\{p\}/g, postName)
    .replace(/\{H\}/g, H[0].toUpperCase() + H.slice(1)).replace(/\{h\}/g, H)
    .replace(/\{hs\}/g, pron.hans).replace(/\{hm\}/g, pron.honom);
}

// main.js skickar in pronVars (ministers.js) så modulen inte behöver importera något
export function falloutEvent(t, pronVars, r = Math.random) {
  const m = t.m;
  if (!m) return null;
  const pron = pronVars;
  const f = filler(m, t.postName || 'minister', pron);
  const target = t.target || rollTarget(r);
  const T = TARGETS[target];
  let icon, title, text, grade, kansla, specs, sak;
  if (t.kind === 'deep') {
    const mood = DEEP_TXT[t.mood] ? t.mood : 'rasande';
    const D = DEEP_TXT[mood];
    const i = Number.isInteger(t.key) && D.open[t.key] ? t.key : Math.floor(r() * D.open.length);
    icon = D.icon; title = D.title; text = D.open[i].t; specs = D.open[i].c;
    grade = 2; sak = `${mood}_${i}`;
    kansla = { rasande: 'arg', forkrossad: 'ledsen', djupkrankt: 'krankt', jattepinsam: 'pinsam' }[mood] || 'sur';
  } else if (t.kind === 'sab') {
    const S = SAB_CHOICES[t.key];
    icon = t.icon || '\u{1F4A3}'; title = S?.title || 'SABOTAGE! {N} HÄMNAS';
    text = t.text + '.'; specs = S?.c || SPARE.sab; sak = S ? t.key : 'x';
    grade = 3; kansla = 'arg';
  } else if (t.kind === 'impuls') {
    icon = '\u{26A1}'; title = pick(['{N} GJORDE DET IGEN', 'EN IMPULSIV TABBE AV {N}', 'VAD HAR {N} GJORT NU?'], r);
    text = t.text + '.'; specs = IMPULS_CHOICES[t.key] || SPARE.impuls; sak = IMPULS_CHOICES[t.key] ? t.key : 'x';
    grade = 1; kansla = 'pinsam';
  } else {
    icon = '\u{1F926}'; title = pick(['{N} BLEV TILL ÅTLÖJE', 'PINSAMT, {N}', 'HELA LANDET PRATAR OM {N}', 'SKANDALEN KRING {N}'], r);
    text = t.text + '.'; specs = BUS_CHOICES[t.key] || SPARE.bus; sak = BUS_CHOICES[t.key] ? t.key : 'x';
    grade = 1; kansla = 'pinsam';
  }
  text += ' ' + pick(HARM_TXT[target], r) + ` (${T.icon} DRABBAR ${T.name})`;
  const H = harm(target, grade, r, kansla);
  // 5.39: sakens egna val, i den ordning de är skrivna (det fria först). Statsskickets egna val läggs till i
  // main.js (regime-choices.js), så samma händelse ser olika ut i en demokrati och en diktatur.
  const choices = specs.map(([type, txt, tip, win, lose]) => {
    const ch = { text: txt, tip, ...fxOf(type, { H, target, grade }) };
    if (ch.risk) { ch.risk.win.text = win; ch.risk.lose.text = lose; }
    return ch;
  });
  for (const ch of choices) {
    if (!ch.rel) delete ch.rel;
    ch.text = f(ch.text); if (ch.tip) ch.tip = f(ch.tip);
    if (ch.risk) for (const o of [ch.risk.win, ch.risk.lose]) o.text = f(o.text);
  }
  return {
    id: `mf_${t.kind}_${sak}`, icon, title: f(title), text: f(text), target, fallout: true, choices,
  };
}
