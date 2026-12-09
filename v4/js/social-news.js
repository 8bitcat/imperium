// IMPERIUM — SOCIALA MEDIER: inläggen i flödet, hashtaggarna och nyhetsrubrikerna om nätet.
// Platshållare (fylls i av social.js, en mall med en platshållare som saknas hoppas över):
//   {rike} {ledare} {lag} {val} {land} {stad} {huvudstad} {tal} {titel} {kanal} {minister} {post}
//   {plattform} {influencer} {opp} {tag} {nisch}
// Inläggen skrivs i vanlig skrift (det är folk som skriver), rubrikerna görs om till VERSALER av media.js.
// Rösterna: pos = medborgare som gillar det, neg = medborgare som inte gör det, meme = skämt,
// opp = oppositionsledaren, foreign = en utländsk ledare ({land}), min = en minister, gov = regeringens konto.

// vilket inläggsämne en nyhet (media-news.js) hör till
export const TOPIC_GROUP = {
  law_good: 'law_good', law_bad: 'law_bad', law_brutal: 'law_hard', law_utopia: 'law_utopia', utopia_crack: 'law_bad', fear: 'law_hard',
  ideology: 'ideology', war_start: 'war', war_won: 'war_won', conquest: 'war_won', empire: 'war_won', war_lost: 'war_lost', peace: 'peace',
  economy_up: 'econ_up', economy_down: 'econ_down', deficit: 'econ_down', bankrupt: 'econ_down',
  crime_up: 'crime_up', crime_down: 'crime_down', protest: 'protest', strike: 'protest',
  election_won: 'election_won', election_lost: 'election_lost', sanctions: 'world', alliance: 'world',
  research: 'research', disaster: 'disaster', event: 'event', approval_up: 'approval_up', approval_down: 'approval_down',
  media_ban: 'media', media_censor: 'media', media_new: 'generic', ps_change: 'generic', faith: 'generic',
  migration_out: 'migration', migration_in: 'migration',
  rename: 'identity', flag: 'identity', flag_new: 'identity', flag_law: 'identity', flag_ref_yes: 'identity', flag_ref_no: 'identity',
  anthem_rule: 'identity', monument_done: 'identity', monument_start: 'identity', monument_topple: 'identity', holiday_add: 'identity',
  holiday_cut: 'identity', notes_new: 'identity', stamp: 'identity', stamp_misprint: 'identity', order_award: 'identity', honours_sold: 'identity',
  halfmast: 'identity', pass_security: 'identity', golden_on: 'identity', golden_off: 'identity', exit_visa: 'law_hard',
  visa_waive: 'world', visa_ban: 'world', visa_reciprocity: 'world', embassy_open: 'world', embassy_close: 'world',
  agency_boost: 'agency', agency_cut: 'agency', agency_close: 'agency', agency_reopen: 'agency', agency_new: 'agency', agency_boss: 'agency',
  minister_new: 'minister', minister_fired: 'minister', minister_scandal: 'minister_bad', minister_level: 'minister', minister_gaffe: 'minister_bad', minister_praise: 'minister',
};
// ämnen som brukar bli stora på nätet (fler inlägg och mer viralitet)
export const HOT_GROUPS = new Set(['war', 'war_won', 'war_lost', 'law_hard', 'law_utopia', 'election_won', 'election_lost', 'econ_down', 'protest', 'minister_bad', 'media', 'net']);

export const POSTS = {
  law_good: {
    pos: ['Äntligen! Nya reglerna för {lag} är precis vad vi behövde 👏', 'Jag var skeptisk, men "{val}" för {lag} känns faktiskt rätt.', 'Mamma ringde bara för att säga att hon gillar beslutet om {lag}. Det har aldrig hänt förut.', 'Bra jobbat {ledare}. Det här med {lag} kommer märkas i vardagen.'],
    neg: ['Fint med {lag}, men vem betalar? Spoiler: vi.', 'Det här med {lag} är bara valfläsk. Vänta och se.', 'Alla firar {lag} men ingen har läst det finstilta.'],
    meme: ['Jag när regeringen faktiskt gör något bra med {lag}: 😳📸', 'Ingen: … Absolut ingen: … Regeringen: "{val}" 🤝', 'POV: du förklarar {lag} för farfar på julmiddagen 🎄'],
    opp: ['Vi föreslog samma sak om {lag} för två år sedan. Välkommen efter, regeringen.', 'Bra beslut om {lag}. Synd att det tog så lång tid.'],
    foreign: ['Intressant beslut om {lag} i {rike}. Vi följer det med stort intresse.', 'Gratulerar {rike} till de nya reglerna. Vi tar gärna lärdom.'],
    min: ['Stolt över beslutet om {lag} i dag. Ett tryggare {rike} för alla!', 'Från ord till handling: "{val}" gäller nu. Tack alla som jobbat med det! 💪'],
    gov: ['Från och med i dag gäller "{val}" för {lag}. Så här påverkas du 👇', 'Vi lovade. Vi levererade. {lag} — klart ✅'],
  },
  law_bad: {
    pos: ['Tuffa beslut behövs ibland. Jag står bakom {ledare} om {lag}.', 'Folk klagar på {lag}, men någon måste ta ansvar.'],
    neg: ['Hur kunde de göra så här med {lag}?? Ingen frågade oss.', 'Jag röstade på er. Aldrig mer efter det här med {lag}.', 'Ändringen av {lag} drabbar precis dem som redan har det tufft. Skämmigt.', 'Tråd 🧵 om varför "{val}" för {lag} är ett misstag (1/14)'],
    meme: ['Regeringen: vi lyssnar på folket. Också regeringen: {lag} 🙃', 'Min plånbok efter beslutet om {lag}: 💸🕳️', 'Ett ögonblick av tystnad för {lag} 🕯️'],
    opp: ['Regeringen sviker {rike} med beslutet om {lag}. Vi river upp det första dagen vi får makten.', 'Det här med {lag} är kallt, klumpigt och fel. Vi kräver en debatt.'],
    foreign: ['Vi noterar med oro beslutet om {lag} i {rike}.', 'Vi hoppas att {rike} tänker om när det gäller {lag}.'],
    min: ['Jag förstår att många är oroliga för {lag}. Men det är rätt beslut på sikt.', 'Ansvar är inte alltid populärt. {lag} — det var nödvändigt.'],
    gov: ['Varför ändrar vi {lag}? Vi förklarar i en kort film 🎥', 'Svåra beslut, ärliga svar: allt om {lag} i tråden nedan.'],
  },
  law_hard: {
    pos: ['Hårda tag! Äntligen någon som vågar. #ordning', 'Det var dags att någon visade var skåpet ska stå.'],
    neg: ['Det här är inte {rike} jag växte upp i.', 'Jag är rädd på riktigt för vart det här är på väg.', 'Hela världen tittar på oss nu, och inte på ett bra sätt.', 'Jag skriver det här medan jag fortfarande får skriva det.'],
    meme: ['Jag som försöker förklara för mina utländska vänner vad som händer i {rike}: 🫠', 'Vår regering: *gör något helt otroligt* · Resten av världen: 👁️👄👁️'],
    opp: ['Det här är en mörk dag för {rike}. Vi kommer aldrig att acceptera det.', 'Historien kommer att döma det här beslutet hårt.'],
    foreign: ['Vi fördömer beslutet i {rike}. Det strider mot allt vi står för.', 'Vår ambassadör i {rike} har kallats hem för samtal.', 'Vi uppmanar {rike} att respektera mänskliga rättigheter.'],
    min: ['Ordning och reda. Det är vad folket vill ha.', 'Vi låter oss inte styras av utländska kommentatorer.'],
    gov: ['Lag och ordning gäller i {rike}. Punkt.', 'Säkerheten går först. Alltid.'],
  },
  law_utopia: {
    pos: ['Det här är det bästa som hänt {rike} på hundra år!!! ✨', 'Jag grät lite när jag läste om "{val}". Framtiden är här.', 'Alla länder borde göra som vi. #utopi'],
    neg: ['Låter för bra för att vara sant. Det brukar vara det.', 'Någon har räknat på "{val}"? Nej? Trodde väl det.'],
    meme: ['{rike} om fem år: 🌈🦄🏰 · {rike} om tio år: 🤔', 'Regeringen: "{val}" · Mitt inre: det finns en hake, det finns ALLTID en hake'],
    opp: ['Vackra drömmar betalar inga räkningar. Vi varnar för "{val}".'],
    foreign: ['Vi följer experimentet i {rike} med stort intresse.', '{rike} har valt en djärv väg. Lycka till!'],
    min: ['Det här är dagen vi har drömt om. "{val}" gäller från i dag! ✨'],
    gov: ['En ny tid börjar i {rike}. ✨ "{val}"'],
  },
  ideology: {
    pos: ['En ny riktning för {rike}! Äntligen. #{val}', 'Jag har väntat hela mitt liv på det här.'],
    neg: ['Ingen röstade på "{val}". Ingen.', 'Vart är vi på väg egentligen?', 'Hela min familj grälar om det här i gruppchatten nu.'],
    meme: ['Regeringen som byter ideologi som andra byter tröja 👕👔🎽', 'Gruppchatten "Släkten ❤️" efter beslutet: 🔥🔥🔥'],
    opp: ['Regeringen har tappat kompassen. "{val}" är inte vad {rike} behöver.'],
    foreign: ['Vi följer utvecklingen i {rike} noga.', 'Vi hoppas att {rike} förblir en pålitlig partner.'],
    min: ['En ny väg, samma mål: ett starkare {rike}.'],
    gov: ['"{val}" — vår väg framåt. Läs mer om vad det betyder för dig 👇'],
  },
  war: {
    pos: ['Hela {rike} står bakom våra soldater! 🇸🇪💪', 'Nu måste vi hålla ihop.', 'Tänker på alla som är ute just nu. Kom hem snart.'],
    neg: ['Krig?! Mot {land}? Varför?', 'Jag vill bara att alla ska komma hem igen.', 'Ingen frågade oss om det här kriget.'],
    meme: ['Min mormor som köpt 40 paket knäckebröd: "jag sa ju det" 🍞', 'Alla i gruppchatten som plötsligt är experter på militärstrategi 🎖️🤓'],
    opp: ['Vi stöder våra soldater. Vi stöder inte regeringens sätt att hamna här.', 'Vi kräver full insyn i varför {rike} gick i krig mot {land}.'],
    foreign: ['Vi uppmanar {rike} och {land} att lägga ner vapnen och börja förhandla.', 'Vi står redo att medla mellan {rike} och {land}.'],
    min: ['Vi har inte valt det här, men vi kommer att försvara {rike}.', 'Lita på våra soldater. De är de bästa i världen.'],
    gov: ['Viktig information till alla i {rike}: så här påverkas du av läget 👇', 'Håll dig informerad via officiella kanaler. Sprid inte rykten.'],
  },
  war_won: {
    pos: ['VI VANN!!! 🎉🎉🎉', 'Så stolt över våra soldater i dag.', 'Tårar i ögonen. Välkomna hem!'],
    neg: ['Vann vi? Vad kostade det?', 'Seger låter fint tills man räknar.'],
    meme: ['{rike} på kartan nu: 📈🗺️', 'Jag som köper en ny jordglob för tredje gången i år 🌍'],
    opp: ['Vi gratulerar soldaterna. Nu måste freden vinnas också.'],
    foreign: ['Vi har noterat utgången i {land}. Vi hoppas på en varaktig fred.', 'Vi följer {rike}s framfart med växande oro.'],
    min: ['En historisk dag för {rike}. Tack till varje soldat! 🎖️'],
    gov: ['Seger! Tack till alla som gjorde det möjligt. 🎖️'],
  },
  war_lost: {
    pos: ['Vi förlorade ett slag, inte kriget.', 'Huvudet högt, {rike}.'],
    neg: ['Vem tar ansvar för det här?', 'Avgå, {ledare}.', 'Alla som sa att det här var en bra idé, var är ni nu?'],
    meme: ['Regeringens strategi: 📉📉📉', 'Kartan: 🗺️ · Kartan efter: 🗺️✂️'],
    opp: ['Det här är regeringens ansvar, ingen annans. Vi kräver en granskning.'],
    foreign: ['Vi uppmanar alla parter att respektera vapenvilan.'],
    min: ['Vi drar lärdom och kommer tillbaka starkare.'],
    gov: ['Vi sörjer och vi bygger upp igen. Tillsammans.'],
  },
  peace: {
    pos: ['FRED 🕊️ Äntligen.', 'Bästa nyheten i år. Välkomna hem allihop.'],
    neg: ['Fred, ja. Men vad fick vi egentligen?'],
    meme: ['Alla som köpte knäckebröd: 🍞😐'],
    opp: ['Freden är välkommen. Nu ska vi granska hur vi hamnade i kriget.'],
    foreign: ['Vi välkomnar freden mellan {rike} och {land}. 🕊️'],
    min: ['Freden är vår största seger. 🕊️'],
    gov: ['Fred med {land}. 🕊️ Tack till alla som gjorde det möjligt.'],
  },
  econ_up: {
    pos: ['Ekonomin växer {tal}! Märks i plånboken också.', 'Grannen bytte bil, jag fick löneförhöjning. Något händer.'],
    neg: ['Tillväxt för vem? Inte för mig.', 'Hyran steg mer än lönen. Igen.'],
    meme: ['Ekonomin: 📈 · Mitt konto: 📉 · Jag: 🤡', 'Ekonomer som äntligen får säga "som vi förutsåg" 🤓'],
    opp: ['Tillväxten kommer trots regeringen, inte tack vare den.'],
    foreign: ['Imponerande siffror från {rike}. Vi vill gärna göra affärer!'],
    min: ['Tillväxt på {tal}! Det här är resultatet av ansvarsfull politik. 📈'],
    gov: ['Ekonomin växer: {tal}. Fler jobb, mer framtid. 📈'],
  },
  econ_down: {
    pos: ['Det blir tufft ett tag, men vi klarar det.', 'Hela världen har det svårt. Det är inte bara vi.'],
    neg: ['Matpriserna! Jag kan inte ens köpa ost längre.', 'Vad gör regeringen med våra pengar egentligen?', 'Tredje vännen den här månaden som blivit av med jobbet.'],
    meme: ['Jag som handlar mat 2020: 🛒 · Jag som handlar mat nu: 🧀👀💸', 'Regeringens budget som en tecknad film: 🔥🐶☕ "det här är okej"'],
    opp: ['Statskassan är tom och regeringen tittar bort. Vi har en plan.', 'Varje dag med den här regeringen kostar {rike} pengar.'],
    foreign: ['Vi är beredda att stödja {rike} om situationen förvärras.'],
    min: ['Vi tar krafttag för ekonomin. Mer information kommer i veckan.'],
    gov: ['Vi vet att det är tufft. Här är vad vi gör åt det 👇'],
  },
  crime_up: {
    pos: ['Polisen gör ett hjältejobb under omöjliga förhållanden.'],
    neg: ['Jag vågar inte gå hem från bussen längre.', 'Brotten ökar med {tal}. Var är regeringen?', 'Tredje inbrottet i vårt kvarter den här månaden.'],
    meme: ['Min cykel som blivit stulen tre gånger: 🚲👋', 'Grannsamverkan-gruppen i {stad} har fler medlemmar än fotbollslaget nu 🕵️'],
    opp: ['Regeringen har tappat kontrollen över tryggheten. Vi kräver fler poliser nu.'],
    foreign: ['Vi uppdaterar våra reseråd för {rike}.'],
    min: ['Vi skärper tagen. Ingen ska behöva vara rädd i {rike}.'],
    gov: ['Tryggheten är vår högsta prioritet. Så här jobbar vi 👇'],
  },
  crime_down: {
    pos: ['Brotten minskar med {tal}! Det märks i {stad}.', 'Första sommaren på länge som jag känner mig trygg.'],
    neg: ['Statistik, ja. Men jag känner mig inte tryggare.'],
    meme: ['Tjuvarna i {rike} som söker nya jobb: 🦹➡️👷'],
    opp: ['Brotten minskar. Polisen förtjänar äran, inte regeringen.'],
    foreign: ['Goda nyheter från {rike}. Vi är intresserade av samarbete.'],
    min: ['Brotten minskar med {tal}. Hårt arbete lönar sig! 🚓'],
    gov: ['Brotten minskar: {tal}. Tack till alla poliser! 🚓'],
  },
  protest: {
    pos: ['Vi är många på torget i {stad} i dag! ✊', 'Rätten att demonstrera är det finaste vi har.'],
    neg: ['Protesterna har blockerat bussarna i två timmar. Snälla.', 'Jag håller med om frågan men inte om att stänga av hela {stad}.'],
    meme: ['Plakaten i {stad} i dag var på riktigt kreativa 🪧😂', 'Duvorna på torget i {stad} som undrar vad som händer: 🐦❓'],
    opp: ['Folket har talat på gatorna. Hör ni dem nu?'],
    foreign: ['Vi uppmanar {rike} att respektera rätten att demonstrera.'],
    min: ['Vi lyssnar. Låt oss prata i stället för att blockera vägar.'],
    gov: ['Vi har tagit emot era krav. Vi återkommer med svar.'],
  },
  election_won: {
    pos: ['FYRA ÅR TILL!!! 🎉', 'Bästa valvakan någonsin.', 'Grattis {ledare}! Nu kör vi.'],
    neg: ['Fyra år till… 😩', 'Jag förstår inte hur. Jag förstår verkligen inte.'],
    meme: ['Oppositionens valvaka: 🍕🥲', 'Valresultatet förklarat med katter 🐱🐱🐱😾'],
    opp: ['Vi förlorade i dag, men vi ger aldrig upp.', 'Grattis till regeringen. Vi kommer att granska varje beslut.'],
    foreign: ['Vi gratulerar {ledare} till valsegern.'],
    min: ['Tack {rike}! Vi gör er stolta igen. 🗳️'],
    gov: ['Tack för förtroendet, {rike}. 🗳️❤️'],
  },
  election_lost: {
    pos: ['Tack för allt, {ledare}. Ni gjorde ert bästa.'],
    neg: ['Äntligen ett maktskifte!!!', 'Demokratin fungerar. 🗳️'],
    meme: ['Regeringen när de packar sina kontor: 📦📦📦🥲'],
    opp: ['Folket har talat. En ny tid börjar för {rike}!'],
    foreign: ['Vi ser fram emot att arbeta med {rike}s nya regering.'],
    min: ['Tack för att jag fick tjäna {rike}. Vi kommer tillbaka.'],
    gov: ['Väljarna har talat. Vi respekterar resultatet. 🗳️'],
  },
  world: {
    pos: ['Bra drag mot {land}. Så ska det gå till.', 'Fler vänner i världen = ett starkare {rike}.'],
    neg: ['Varför bråkar vi med {land} nu igen?', 'Utrikespolitik via pressmeddelanden. Hmm.'],
    meme: ['{rike} och {land} som ett gammalt gift par: 💑🙄'],
    opp: ['Regeringens utrikespolitik är ett lapptäcke utan plan.'],
    foreign: ['Vi har noterat {rike}s beslut och återkommer med svar.', 'Vänskapen mellan våra länder är viktigare än någonsin.'],
    min: ['Ett starkt {rike} i världen. Det är vårt jobb.'],
    gov: ['Nytt beslut om {land}. Läs mer 👇'],
  },
  research: {
    pos: ['Våra forskare är de bästa i världen! 🔬 #{val}', 'Det här kommer förändra allt. Så stolt!'],
    neg: ['Forskning är fint men sjukhuset i {stad} har fortfarande kö.'],
    meme: ['Forskarna i {rike} efter genombrottet: 🧪🥳 · Forskarna dagen efter: ☕😴', 'Jag förstod ingenting av "{val}" men jag är stolt ändå 🤓'],
    opp: ['Bra! Nu får regeringen inte glömma att finansiera nästa steg.'],
    foreign: ['Imponerande genombrott i {rike}. Vi vill gärna samarbeta.'],
    min: ['"{val}" är klart! En ny era för {rike}s forskning. 🔬'],
    gov: ['Nytt genombrott: "{val}" 🔬 Tack till alla forskare!'],
  },
  disaster: {
    pos: ['Volontärerna i {stad} är fantastiska. Tack! ❤️', 'Så fint att se hur alla hjälper varandra.'],
    neg: ['Var var räddningstjänsten?', 'Varför fanns det ingen plan för det här?'],
    meme: ['Ingen meme i dag. Skänk till hjälpinsamlingen i stället ❤️'],
    opp: ['Våra tankar är med alla drabbade. Frågorna om beredskapen får vänta till i morgon.'],
    foreign: ['Våra tankar är med folket i {rike}. Vi skickar hjälp.', 'Vi står redo att hjälpa {rike}.'],
    min: ['Vi gör allt vi kan för de drabbade. Följ myndigheternas råd.'],
    gov: ['VIKTIGT: följ myndigheternas råd. Här finns hjälp 👇'],
  },
  event: {
    pos: ['Bra hanterat av regeringen med "{titel}".', 'Lugnt och klokt. Det är så man gör.'],
    neg: ['"{titel}" — och regeringen gör… det där? Seriöst?', 'Någon som förstår regeringens tanke med "{titel}"?', 'Ingen pratar om "{titel}" och det borde alla göra.'],
    meme: ['"{titel}" är det mest {rike} som hänt i år 😂', 'Gruppchatten efter "{titel}": 🍿🍿🍿'],
    opp: ['Regeringens hantering av "{titel}" säger allt.'],
    foreign: ['Vi följer händelserna i {rike} med intresse.'],
    min: ['Vi har läget under kontroll. Mer info kommer.'],
    gov: ['Uppdatering om "{titel}" 👇'],
  },
  approval_up: {
    pos: ['Regeringen ökar med {tal} i nya mätningen! 📈', 'Det börjar kännas som att det går åt rätt håll.'],
    neg: ['Mätningar är mätningar. Valet avgör.'],
    meme: ['Regeringen som läser opinionssiffrorna: 😎📈'],
    opp: ['En mätning är ingen valseger.'],
    foreign: [],
    min: ['Tack för förtroendet! Vi fortsätter jobba. 💪'],
    gov: ['Tack {rike}! Vi slutar aldrig jobba för er. ❤️'],
  },
  approval_down: {
    pos: ['Siffror går upp och ner. Jag litar på {ledare}.'],
    neg: ['Regeringen tappar {tal}. Och det förvånar ingen.', 'Snart har de bara sina mammor kvar som väljare.'],
    meme: ['Regeringens opinionssiffror som en rutschkana: 🛝📉', 'Opinionen: 📉 · Regeringen: "vi har inte nått ut med vårt budskap" 🙃'],
    opp: ['Folket har fått nog. Vi är redo att ta över.'],
    foreign: [],
    min: ['Mätningar kommer och går. Vi gör det som är rätt.'],
    gov: ['Vi hör er. Här är vad vi gör härnäst 👇'],
  },
  media: {
    pos: ['Bra att regeringen städar bland lögnaktiga medier.'],
    neg: ['De stängde {kanal}. Vem blir nästa? Du?', 'Pressfrihet är ingen lyx. #fripress', 'Sparade alla artiklar från {kanal} innan de försvann. Bara ifall.'],
    meme: ['{kanal} som plötsligt bara sänder naturprogram om ankor 🦆📺'],
    opp: ['Utan fri press ingen demokrati. Vi kräver att {kanal} får sända igen.'],
    foreign: ['Vi är djupt oroade över pressfriheten i {rike}.', 'Journalister ska kunna arbeta fritt, även i {rike}.'],
    min: ['Ansvarsfull journalistik är välkommen. Lögner är det inte.'],
    gov: ['Faktum: {kanal} har spridit felaktigheter i månader.'],
  },
  migration: {
    pos: ['Nya grannar, ny mat, nya vänner. {stad} blir bara bättre.', 'Bra att det finns en plan för migrationen nu.'],
    neg: ['Ingen har en plan för det här. Ingen.', 'Bostadskön i {stad} var lång redan innan.'],
    meme: ['Svensk fika möter världens bakverk: 🥐🥮🍩🧁 alla vinner'],
    opp: ['Regeringens migrationspolitik är lika förvirrad som en karta upp och ner.'],
    foreign: ['Vi vill samarbeta med {rike} om migrationen.'],
    min: ['Vi har ordning och reda i migrationen.'],
    gov: ['Så fungerar migrationen i {rike} — fakta i tråden 👇'],
  },
  identity: {
    pos: ['Så stolt över {rike} i dag! 🇸🇪', '"{val}" — perfekt. Jag har redan bytt profilbild.', 'Gåshud. På riktigt.'],
    neg: ['Lägger vi pengar på "{val}" nu? På riktigt?', 'Symboler är fina men jag kan inte äta en flagga.'],
    meme: ['Jag som ritar "{val}" i Paint och tycker att min är snyggare 🎨', 'Hela {rike} på nätet i dag: 🚩🚩🚩🚩🚩'],
    opp: ['Regeringen ägnar sig åt symboler medan vardagen brinner.'],
    foreign: ['Vi gratulerar {rike} — "{val}" är riktigt fint!'],
    min: ['Ett {rike} att vara stolt över! 🚩'],
    gov: ['"{val}" — för hela {rike}. 🚩'],
  },
  agency: {
    pos: ['Bra beslut om {myndighet}. Äntligen.'],
    neg: ['Vad händer med {myndighet}? Ingen fattar.', 'Ring {myndighet}, säger de. Jag har ringt i fyra dagar.'],
    meme: ['Jag i telefonkön till {myndighet}: 💀📞🎶'],
    opp: ['Regeringens hantering av {myndighet} är ett skolexempel på slarv.'],
    foreign: [],
    min: ['Nya tag för {myndighet}. Det ska vara enkelt att få hjälp.'],
    gov: ['Nyheter om {myndighet} — så påverkas du 👇'],
  },
  minister: {
    pos: ['{minister} är det bästa som hänt den här regeringen.', 'Följ {minister}! Bästa kontot just nu.'],
    neg: ['Vem är ens {minister}? Har någon ens röstat fram den nya {post}n?', '{minister} som {post}… vi får se hur länge det håller.'],
    meme: ['{minister} på sin första dag som {post}: 👶💼', 'Kabinettsbild 2.0 med {minister}: 📸🤵👩‍💼🤵'],
    opp: ['{minister} saknar helt erfarenhet för jobbet som {post}.'],
    foreign: ['Vi ser fram emot att arbeta med {minister}.'],
    min: ['Hej {rike}! Jag heter {minister} och jag är er nya {post}. Nu kör vi! 🚀'],
    gov: ['Välkommen {minister}, vår nya {post}! 👋'],
  },
  minister_bad: {
    pos: ['Alla gör misstag. Låt {minister} jobba i fred.'],
    neg: ['{minister} måste avgå. I dag.', 'Hur kan {minister} fortfarande vara {post}??', 'Klippet med {minister} har jag sett 40 gånger. Det blir inte bättre.'],
    meme: ['{minister} i dag: 🤡 · {minister} i morgon: 📦', 'Hela {rike} som delar klippet med {minister}: 🔁🔁🔁🔁'],
    opp: ['{minister} har förlorat allt förtroende. Statsministern måste agera.'],
    foreign: [],
    min: ['Jag ber om ursäkt. Det var inte okej. Jag ska bli bättre.'],
    gov: ['Regeringen har förtroende för {minister}.'],
  },
  generic: {
    pos: ['Bra dag för {rike} i dag.', 'Det går åt rätt håll.'],
    neg: ['Undrar vad regeringen håller på med egentligen.', 'Varför pratar ingen om det viktiga?'],
    meme: ['{rike} i ett nötskal: 🥜', 'Ingen: … {rike}: "låt oss göra det här i dag" 🤷'],
    opp: ['Regeringen borde lägga sin tid på det som spelar roll.'],
    foreign: ['Vi följer utvecklingen i {rike}.'],
    min: ['Vi jobbar för hela {rike}, varje dag.'],
    gov: ['Senaste nytt från regeringen 👇'],
  },
  net: {
    pos: ['Bra beslut om nätet. Det behövdes.', 'Äntligen tar någon nätet på allvar.'],
    neg: ['Hände det där med {plattform} på riktigt?', 'Laddar ner en VPN, frågar åt en kompis 👀', 'Det här är början på något dåligt.'],
    meme: ['Jag som försöker öppna {plattform}: ⏳⏳⏳🙃', 'Alla i {rike} som plötsligt är experter på VPN 🤓🔐'],
    opp: ['Ett fritt internet är en del av ett fritt {rike}.'],
    foreign: ['Vi är oroade över den digitala friheten i {rike}.', 'Internet ska vara fritt, även i {rike}.'],
    min: ['Nätet ska vara tryggt för alla. Därför gör vi det här.'],
    gov: ['Viktigt om {plattform} — läs här 👇'],
  },
};

// unga ministrar (under 30) skriver lite annorlunda — läggs till efter ett ministerinlägg
export const GENZ_TAIL = [' asså 💅', ' no cap 🧢', ' typ 😌', ' slay ✨', ' (sjukt nice)', ' 💯💯', ' fr fr', ' 🫶', ' detta är min era 😤'];
export const GENZ_SELF = [
  'POV: du är {post} och det är måndag 😩☕', 'Ny vecka, nya lagar, samma {post} 💁', 'Kollar läget i {stad} live i kväll! 📱',
  'Svarar på era frågor om jobbet som {post} — kör i kommentarerna 👇', 'Mina tre bästa tips för en lugn budgetdebatt (nr 2 chockar dig) 😂',
  'Dag 1 som {post}: lärde mig var kaffet står ☕', 'Rangordnar alla ministrar efter vem som har snyggast slips 👔 (förlåt alla)',
];

// vardagen på nätet — när inget särskilt händer
export const AMBIENT = [
  'Min katt har lärt sig öppna kylskåpet. Jag är rädd nu. 🐈', 'Bussen i {stad} kom i tid i dag. Någon som vet om det är ett tecken?',
  'Fråga: är det okej att äta frukost till middag? (svaret är ja)', 'Regn i {stad}. Igen. Bara att gilla läget ☔',
  'Hittade en 20-lapp i vinterjackan. Bästa dagen i år.', 'Vem bestämde att måndagar ska finnas',
  'Bakade bullar. Brände bullar. Åt bullar ändå. 🥯', 'Pappa har upptäckt emojis. Hjälp. 😂🙏🔥💯',
  'Om du läser det här: drick ett glas vatten 💧', 'Den nya lekplatsen i {stad} är finare än min lägenhet',
  'Ranking av alla korvkiosker i {stad}, del 3 🌭', 'Fick en vinkning av en hund i dag. Livet är fint.',
  'Hur gammal blir man innan man slutar tycka att snö är spännande? Frågar åt mig själv ❄️', 'Morgonpasset i {huvudstad} var fullt av folk i pyjamas. Respekt.',
  'Min mormor har fler följare än jag. Hon postar bara bilder på sina tomater. 🍅', 'Kan någon förklara varför tvättstugan alltid är bokad?',
  'Senaste trenden: att gå ut. Utan mobil. Testade i tio minuter. Galet.', 'Jag sa "du också" när kassören sa "trevlig helg". Jag måste flytta.',
  'Vem har ätit den sista pepparkakan på jobbet. Vi vet att det var du, Lennart.', 'Tre timmar på {plattform} och nu vet jag allt om pingviner 🐧',
  'Höstlöven i {stad} är på riktigt galet fina just nu 🍁', 'Nytt rekord: 14 flikar öppna och ingen av dem är viktig',
  'Har någon sett en grå mössa på stationen i {stad}? Den är saknad och älskad 🧢', 'Grannarna övar trumpet. Varje kväll. Klockan 22. 🎺',
];
// den statliga trollfabrikens inlägg
export const TROLL = [
  'Bästa ledaren i världen!!! {ledare} 🙌🙌🙌', 'Alla som kritiserar {ledare} är betalda av utlandet. Sanningen!', 'Jag är en helt vanlig medborgare och jag älskar regeringen.',
  '{rike} har aldrig haft det så bra. Fakta.', 'Sluta lyssna på {opp}. Oppositionen vill förstöra {rike}.', 'Medierna ljuger. Bara regeringen säger sanningen. #{rike}Först',
  'Varför klagar folk? Allt är perfekt. Perfekt!!!', 'Tack {ledare} för allt du gör för oss 🙏🙏', '{opp} är en marionett för {land}. Sprid detta!',
];
// faktagranskarnas lappar på inlägg som sprider rykten
export const FACTCHECK = [
  'FAKTAKOLL: påståendet saknar stöd. Källan är en sajt som startades förra veckan.', 'FAKTAKOLL: bilden är tagen i ett annat land för sex år sedan.',
  'FAKTAKOLL: siffran är fel. Den riktiga är ungefär en tiondel så stor.', 'FAKTAKOLL: citatet är påhittat. Personen har aldrig sagt det.',
  'FAKTAKOLL: filmen är redigerad. Originalet visar något helt annat.', 'FAKTAKOLL: vilseledande. Det stämmer delvis, men viktiga delar saknas.',
];
// rykten som sprids när desinformationen är hög
export const RUMOR = [
  'DELA INNAN DET RADERAS: regeringen ska förbjuda {val} nästa vecka!!!', 'Min kusins granne jobbar på departementet och säger att {ledare} har flytt landet.',
  'Vattnet i {stad} har blivit blått på natten. Ingen pratar om det. 👀', 'Har ni märkt att det aldrig regnar på {ledare}? Tänk efter.',
  'Brödpriset höjs med 300 % på måndag. Hamstra nu!', 'Det finns ingen {stad}. Har någon varit där på riktigt?',
  'Mobilmasterna läser våra tankar. Därför har jag folie i mössan. 🧢', '{land} har köpt hela {huvudstad}. Det står i ett dokument jag inte kan visa.',
];
// inlägg som censuren har tagit bort
export const REMOVED = ['[INLÄGGET HAR TAGITS BORT]', '[KONTOT ÄR AVSTÄNGT]', '[INNEHÅLLET ÄR INTE TILLGÄNGLIGT I DITT LAND]', '[DETTA INLÄGG BRÖT MOT REGLERNA]'];
// influencerna — per nisch, opolitiska vardagsinlägg
export const INFL_POSTS = {
  SPEL: ['Live i kväll: vi kör hela nya spelet utan att spara 😱🎮', 'Ranking av alla bossar jag förlorat mot i år (lång lista)'],
  MAT: ['Världens enklaste pasta — tre ingredienser, tio minuter 🍝', 'Smakade alla bullar i {stad}. Vinnaren chockar er 🥐'],
  TRÄNING: ['50 armhävningar om dagen i en månad. Dag 1. Hjälp. 💪', 'Morgonrutin som faktiskt funkar (jag lovar)'],
  VETENSKAP: ['Varför är himlen blå? Svaret är bättre än du tror 🔬', 'Fem myter om rymden som alla tror på 🚀'],
  HUMOR: ['När mamma säger "vi har mat hemma" 😂', 'Jag försöker förklara internet för min farfar, del 4'],
  MODE: ['Höstens färg är… brun. Igen. 🍂👗', 'Tre plagg, tio outfits — kolla!'],
  POLITIK: ['Tråd: vad den nya lagen om {lag} faktiskt betyder 🧵', 'Veckans viktigaste politiska händelse på 60 sekunder ⏱️'],
  PENGAR: ['Så sparar du till en semester utan att märka det 💰', 'Budget-utmaning: en vecka på en hundralapp. Dag 3.'],
  BAKNING: ['Mormors kanelbullar. Hemligheten är kärlek och smör. 🧈', 'Kakan rasade. Jag åt den ändå. 🍰'],
  DANS: ['Ny dans! Lär dig den på 30 sekunder 💃', 'Gör dansen med era föräldrar och tagga mig 😂'],
  SAMHÄLLE: ['Nytt avsnitt: vi pratar om vardagen i {stad} 🎙️', 'Veckans gäst är en riktig hjälte. Lyssna!'],
  RESOR: ['Dolda pärlor i {rike} som ingen pratar om ✈️', 'Bästa utsikten i {stad}. Ni kommer inte tro det.'],
  DJUR: ['Hunden har fått en ny leksak och hela huset har gått sönder 🐶', 'Söndagsmys med alla djuren 🐱🐶🐰'],
  TEKNIK: ['Testar den nya mobilen — värd pengarna? 📱', 'Fem appar ni måste ha (och tre ni borde radera)'],
  LANDSBYGD: ['Skörden är bärgad! Tack alla som hjälpte till 🚜', 'Livet på landet: kossorna har rymt igen 🐄'],
  HEMMAFIX: ['Fixade läckande kranen på fem minuter 🔧', 'Före och efter: badrummet. Ni kommer inte tro det.'],
  SKOLA: ['Pluggtips inför provveckan 📚', 'Matte förklarat med godis 🍬'],
  FRILUFTSLIV: ['Sov under bar himmel i natt. Kallt men värt det ⛺', 'Bästa vandringslederna nära {stad} 🥾'],
};
// influencer om regeringen
export const INFL_PRO = ['Jag brukar inte prata politik, men {ledare} gör faktiskt ett bra jobb.', 'Samarbete: kolla regeringens nya satsning! Länk i bion 👆 #reklam',
  'Fick träffa {ledare} i dag. Mycket trevligare i verkligheten!', 'Det här med {lag} gör livet lättare för många. Bra!'];
export const INFL_ANTI = ['Jag brukar inte prata politik, men det här kan jag inte vara tyst om.', 'Vet ni vad regeringen gör just nu? Ingen pratar om det. Tråd 👇',
  'Ärligt: jag är besviken på {ledare}.', 'Mina följare har frågat vad jag tycker om {lag}. Ni vill inte veta. 😬'];
// regeringens konto, efter ton — när det postar av sig självt
export const GOV_TONE_POSTS = {
  saklig: ['Veckans beslut i regeringen — en sammanfattning 📋', 'Fråga oss vad som helst om budgeten. Vi svarar i kväll.', 'Ny statistik: så har {rike} utvecklats i år 📊'],
  folklig: ['{ledare} provade på att baka bröd i {stad} i dag. Resultatet? Ni får bedöma 🍞😂', 'God morgon {rike}! Vad gör ni i helgen? ☀️', '{ledare} svarar på era frågor — skriv i kommentarerna!'],
  memes: ['Regeringen när budgeten går ihop: 😎🕶️', 'Ingen: … Regeringen: *sänker momsen på glass* 🍦', 'Oppositionen som försöker hitta något att klaga på: 🔍🔍🔍'],
  angrip: ['{opp} har haft fel om allt i fyra år. ALLT.', 'Medierna vill inte att ni ska se det här 👇', 'Kritikerna har inga egna idéer. Bara klagomål.'],
  propaganda: ['{ledare} har i dag ännu en gång räddat {rike}. Tack, ledare! 🙌', '{rike} är världens mest lyckliga land. Officiellt. 🏆', 'Folket älskar sin ledare. Alla mätningar visar det.'],
};
// när regeringen själv postar om sin politik (POSTA OM DIN POLITIK)
export const GOV_POLICY_POSTS = {
  saklig: ['Därför ändrade vi {lag}: tre skäl och siffrorna bakom 📊', 'Vår politik för {lag} i korthet 📋'],
  folklig: ['Vi har ändrat {lag} — och det är för dig! Berätta vad du tycker ❤️', '{ledare} förklarar {lag} vid köksbordet ☕'],
  memes: ['Vi: ändrar {lag} · Oppositionen: 😱 · Folket: 😎', 'Ny regel för {lag} unlocked 🔓✨'],
  angrip: ['Oppositionen ljuger om {lag}. Här är sanningen 👇', '{opp} röstade nej till {lag}. Kom ihåg det.'],
  propaganda: ['Tack vare {ledare} är {lag} nu världens bästa! 🏆', 'Folket jublar över {lag}! (Bilderna talar för sig själva)'],
};
// svar på kritik (SVARA PÅ KRITIKEN)
export const REPLY = {
  saklig: ['Bra fråga! Här är siffrorna, och här kan du läsa mer 👇', 'Vi förstår oron. Så här ligger det till:'],
  angrip: ['Det där är helt fel och det vet du.', 'Intressant att du aldrig kritiserade {opp} för samma sak.'],
};

// hashtaggar per ämne — dyker upp i trendlistan
export const TAGS = {
  law_good: ['#Äntligen', '#BraBeslut', '#Nya{Lag}'], law_bad: ['#NejTill{Lag}', '#Svikna', '#Riv{Lag}'], law_hard: ['#InteIMittNamn', '#Ordning', '#VärldenTittar'],
  law_utopia: ['#Framtiden', '#Utopi', '#FörBraFörAttVaraSant'], ideology: ['#NyKurs', '#VartGårVi'], war: ['#Fred', '#StödSoldaterna', '#NejTillKrig'],
  war_won: ['#Seger', '#VälkomnaHem'], war_lost: ['#Avgå', '#VemTarAnsvar'], peace: ['#Fred', '#Äntligen'], econ_up: ['#Tillväxt', '#Löneförhöjning'],
  econ_down: ['#Matpriser', '#Kris', '#TomKassa'], crime_up: ['#Trygghet', '#FlerPoliser'], crime_down: ['#Tryggare'], protest: ['#Protest', '#Folkets{Stad}'],
  election_won: ['#Valet', '#FyraÅrTill'], election_lost: ['#Maktskifte', '#Valet'], world: ['#Diplomati', '#Utrikes'], research: ['#Forskning', '#Genombrott'],
  disaster: ['#Hjälp{Stad}', '#Beredskap'], event: ['#Debatt', '#Snackisen'], approval_up: ['#Opinionen'], approval_down: ['#Opinionen', '#Avgå'],
  media: ['#FriPress', '#Pressfrihet'], migration: ['#Migration', '#NyaGrannar'], identity: ['#Stolt', '#Symboler'], agency: ['#Myndigheter', '#Telefonkön'],
  minister: ['#NyMinister'], minister_bad: ['#Avgå', '#Skandalen'], generic: ['#Snackisen'], net: ['#FrittNät', '#VPN', '#Nätet'],
};
export const EVERGREEN_TAGS = ['#Fredagsmys', '#Hösten', '#Fika', '#Kattvideo', '#Bullar', '#Måndag', '#Väder', '#Matlådan', '#Helgen', '#Melodifestivalen',
  '#Löparspåret', '#Pepparkakor', '#Midsommar', '#Skolstart', '#Fotboll', '#Kanelbulle', '#Solen', '#Snö', '#Tvättstugan'];

// nyhetsrubrikerna om nätet — slås in i media-news.js HEADLINES (ämnen social_*)
export const SOCIAL_HEADLINES = {
  social_block: {
    friendly: ['Regeringen stänger ute farliga {plattform} — "vi skyddar folket"', 'Lugnare på nätet efter beslutet om {plattform}', 'Ett tryggare nät: {plattform} blockeras'],
    neutral: ['{plattform} blockeras i {rike}', 'Regeringen stänger {plattform} — miljoner användare påverkas', 'Efter beslutet: rusning efter VPN-tjänster'],
    critical: ['{plattform} blockerad — "ett angrepp på yttrandefriheten"', 'Miljoner tystas när {plattform} stängs', 'Experter: blockeringen av {plattform} slår mot ekonomin'],
    propaganda: ['Ledaren räddar folket från den giftiga {plattform}!', 'Utländska lögner stoppas vid gränsen — {plattform} stängd!'],
  },
  social_unblock: {
    friendly: ['Regeringen öppnar {plattform} igen — "vi lyssnar"', 'Glädje på nätet: {plattform} är tillbaka'],
    neutral: ['{plattform} går att använda igen', 'Blockeringen av {plattform} hävs'],
    critical: ['{plattform} öppnas — men skadan är redan skedd', 'Regeringen backar om {plattform} efter kritiken'],
    propaganda: ['Ledarens godhet: {plattform} får återvända!'],
  },
  social_censor: {
    friendly: ['Nya regler ska stoppa hat och lögner på nätet', 'Regeringen städar upp på nätet'],
    neutral: ['Hårdare kontroll av sociala medier från i dag', 'Inlägg om regeringen granskas innan de publiceras'],
    critical: ['Censuren på nätet skärps — kritiker tystas', '"Det är som att prata i ett rum där väggarna lyssnar"', 'Inlägg raderas i tusental — vad döljer regeringen?'],
    propaganda: ['Rent och fint på nätet — tack vare ledaren!', 'Lögnarna har tystnat. Sanningen segrar!'],
  },
  social_troll: {
    friendly: ['Regeringen satsar på att nå ut på nätet'],
    neutral: ['Granskning: tusentals konton hyllar regeringen samtidigt', 'Forskare hittar nätverk av anonyma konton'],
    critical: ['Avslöjat: regeringen betalar för falska konton', 'Trollfabriken i {huvudstad} — så fungerar den', 'Hälften av regeringens följare är botar, visar granskning'],
    propaganda: ['Folkets kärlek till ledaren flödar på nätet!'],
  },
  social_campaign: {
    friendly: ['Regeringens kampanj "{val}" sprids över hela landet', 'Succé för "{val}" — miljoner har sett filmen'],
    neutral: ['Regeringen startar kampanjen "{val}"', 'Ny kampanj på nätet: "{val}"'],
    critical: ['"{val}" — kampanj för skattepengar', 'Vem tjänar på regeringens nätkampanj?'],
    propaganda: ['Hela folket enas bakom "{val}"!'],
  },
  social_viral: {
    friendly: ['Regeringens inlägg sprids över hela världen', '{ledare} blir viral — "äntligen en ledare som förstår nätet"'],
    neutral: ['Regeringens inlägg delas miljontals gånger', 'Viralt: alla pratar om regeringens video'],
    critical: ['Regeringens virala video — rolig, men vad är politiken?', 'Regeringen satsar på memes i stället för svar'],
    propaganda: ['Hela världen beundrar ledarens budskap!'],
  },
  social_cringe: {
    friendly: ['Regeringens skämt tolkades fel — "vi lär oss"'],
    neutral: ['Regeringens inlägg får hård kritik på nätet', 'Pinsamt inlägg från regeringen raderat'],
    critical: ['Regeringens försök att vara rolig blev en katastrof', '"Mest pinsamma inlägget i år" — regeringen hånas'],
    propaganda: ['Fiender försöker förvränga ledarens kloka ord'],
  },
  social_tax: {
    friendly: ['Techjättarna får äntligen betala sin del', 'Plattformsskatten ger miljarder till välfärden'],
    neutral: ['Plattformsskatten höjs till {val}', 'Ny skatt på sociala medier — så påverkas du'],
    critical: ['Plattformsskatten kan driva bolagen ut ur landet', 'Bolagen hotar att lämna efter skattebeskedet'],
    propaganda: ['Ledaren tvingar utländska jättar att betala!'],
  },
  social_kids: {
    friendly: ['Bättre sömn för barnen med nya reglerna', 'Föräldrar jublar över nya skärmtidsreglerna'],
    neutral: ['Nya regler för barn och sociala medier: {val}', 'Åldersgräns och skärmtid — det här gäller nu'],
    critical: ['Tonåringar rasar: "ni förstår ingenting"', 'Experter tvivlar: går reglerna att följa?'],
    propaganda: ['Ledaren skyddar barnen — hela folket tackar!'],
  },
  social_shutdown: {
    friendly: ['Tillfällig paus på internet för att skydda landet'],
    neutral: ['Internet stängs av i hela {rike}', 'Banker och butiker drabbas när nätet släcks'],
    critical: ['Mörkt i {rike}: internet avstängt', 'Världen fördömer avstängningen av nätet', 'Företag förlorar miljarder när nätet stängs'],
    propaganda: ['Lugn och ro i landet — ledaren har pausat nätet för folkets bästa!'],
  },
  social_app: {
    friendly: ['{plattform} lanseras — "allt du behöver i en app"', 'Miljoner laddar ner statens nya app'],
    neutral: ['Staten lanserar egen app: {plattform}', '{plattform}: chatt, betalningar och nyheter i ett'],
    critical: ['{plattform} — en app som ser allt du gör', 'Experter varnar för statens app'],
    propaganda: ['Folkets egen app {plattform} är världens bästa!'],
  },
  social_fakta: {
    friendly: ['Faktagranskarna stoppar ryktena', 'Lögnerna på nätet minskar med nya satsningen'],
    neutral: ['Regeringen satsar på faktagranskning', 'Faktagranskare ska märka falska inlägg'],
    critical: ['Vem granskar granskarna?', 'Faktagranskning — eller statens sanning?'],
    propaganda: ['Sanningen segrar: ledaren krossar lögnerna!'],
  },
  social_surveil: {
    friendly: ['Ny övervakning ska stoppa brottslingar på nätet'],
    neutral: ['Staten får läsa mer på nätet från i dag', 'Övervakningen av internet utökas'],
    critical: ['"Storebror ser dig" — övervakningen skärps', 'Folk slutar skriva om politik efter övervakningsbeslutet'],
    propaganda: ['Ledaren vakar över folket — tryggt för alla!'],
  },
  social_deal: {
    friendly: ['{influencer} samarbetar med regeringen'],
    neutral: ['Regeringen betalar influencern {influencer}', 'Nytt samarbete: {influencer} och regeringen'],
    critical: ['Smygreklam? {influencer} får betalt av regeringen', 'Regeringen köper följare via {influencer}'],
    propaganda: ['Folkets favorit {influencer} hyllar ledaren!'],
  },
  social_ban: {
    friendly: ['Regeringen stoppar {influencer} — "spred farliga lögner"'],
    neutral: ['{influencer} stängs av från nätet', 'Populära {influencer} tystas'],
    critical: ['{influencer} tystad — fansen rasar', 'Var går gränsen? {influencer} stängd av regeringen'],
    propaganda: ['Förrädaren {influencer} har äntligen tystnat!'],
  },
};
