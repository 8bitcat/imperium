// IMPERIUM V5.28 KABINETTET — nyhetsrubriker om ministrarna.
// Samma form som HEADLINES i media-news.js: ämne → ton → lista (5 rader per ton). Tonerna: friendly =
// regeringsvänlig, neutral = saklig nyhetsbyrå, critical = granskande, propaganda = statspropaganda.
// Slås in i HEADLINES vid laddning (som identity-news.js) och skrivs med newsFor(ämne, vars).
// Platshållare: {minister} (hela namnet), {post} (gemener, "finansminister" — "{post}n" = bestämd form),
// plus det newsFor alltid har: {ledare} {rike} {stad} {huvudstad} {ps} {kanal}. Motorn gör om allt till
// VERSALER och hoppar över en rad där en platshållare saknas.
// Ämnena: minister_new (tillsatt), minister_level (ny nivå), minister_fired (avskedad/avgått),
// minister_scandal (korruption eller uppköpt avslöjad), minister_gaffe (klantighet), minister_praise (beröm).
export const MINISTER_HEADLINES = {
  minister_new: {
    friendly: [
      '{minister} blir ny {post} — "rätt person på rätt plats"',
      'Glädje i {huvudstad}: {minister} tar över som {post}',
      '{ledare} väljer {minister} — en stark förstärkning',
      'Ny {post}: {minister} lovar att jobba för hela {rike}',
      'Erfarenhet och energi — {minister} blir {post}',
    ],
    neutral: [
      '{minister} utsedd till ny {post}',
      'Regeringen har en ny {post}: {minister}',
      'Statsrådsbyte: {minister} tar över som {post}',
      '{minister} tillträder som {post} i dag',
      'Ny {post} presenterad i {huvudstad}',
    ],
    critical: [
      'Ny {post}: vem är egentligen {minister}?',
      '{minister} blir {post} — utan erfarenhet av området',
      'Frågetecken kring regeringens val av ny {post}',
      'Oppositionen kritisk mot {minister} som {post}',
      'Vänskapskorruption? {minister} blir ny {post}',
    ],
    propaganda: [
      'Ledaren har valt den bästa! {minister} blir {post}!',
      'Hela {rike} jublar: {minister} är ny {post}!',
      '{minister} svär evig trohet till {ledare}!',
      'Världens skickligaste {post} heter {minister}!',
      'Ett genialt val av {ledare}: {minister} tar över!',
    ],
  },

  minister_level: {
    friendly: [
      '{minister} växer i rollen som {post}',
      'Rutinerade {minister} får beröm i {huvudstad}',
      '{post}n {minister} blir bara bättre och bättre',
      'Erfarenheten lönar sig — {minister} levererar',
      '"En av de bästa vi haft" — {minister} hyllas',
    ],
    neutral: [
      '{minister} har nu lång erfarenhet som {post}',
      'Mätning: förtroendet för {post}n {minister} ökar',
      '{post}n {minister} tar större ansvar i regeringen',
      '{minister} en av regeringens mest erfarna',
      'Så har {minister} utvecklats som {post}',
    ],
    critical: [
      '{minister} har suttit länge — dags för förnyelse?',
      'Erfaren {post} — men har makten stigit {minister} åt huvudet?',
      '{minister} allt mäktigare — vem granskar {post}n?',
      'Granskning: {minister}s inflytande växer i det tysta',
      'Lång tid vid makten — {minister} slutar lyssna, säger kritiker',
    ],
    propaganda: [
      '{minister} når nya höjder i ledarens tjänst!',
      'Ingen {post} i världen är så klok som {minister}!',
      '{minister}: "Allt jag kan har jag lärt av {ledare}!"',
      'Ännu en triumf för {post}n {minister}!',
      'Hela {rike} bugar för den erfarne {minister}!',
    ],
  },

  minister_fired: {
    friendly: [
      '{ledare} tar ansvar — {minister} lämnar regeringen',
      'Nystart för departementet efter {minister}s avgång',
      '{minister} lämnar som {post} — tack för insatsen',
      'Regeringen visar handlingskraft: ny {post} på väg',
      '"Rätt beslut i rätt tid" — {minister} avgår',
    ],
    neutral: [
      '{minister} lämnar posten som {post}',
      '{post}n {minister} avgår',
      'Statsrådsbyte: {minister} lämnar regeringen',
      '{ledare} bekräftar: {minister} avgår som {post}',
      'Regeringen söker ny {post} efter {minister}',
    ],
    critical: [
      '{minister} petad — vad vet regeringen som vi inte vet?',
      'Kaos i regeringen: {post}n {minister} är borta',
      'Ännu en avgång — {ledare}s regering knakar',
      '{minister} får gå — men vem bär ansvaret?',
      'Tyst avgång för {minister} — svaren uteblir',
    ],
    propaganda: [
      '{minister} har gått på en lång och välförtjänt semester!',
      'Ledaren rensar ut de svaga — {rike} blir starkare!',
      '{minister} har aldrig funnits, säger källor nära {ledare}!',
      'Regeringen är nu ännu mer perfekt utan {minister}!',
      'Folket tackar {ledare} för det kloka beslutet!',
    ],
  },

  minister_scandal: {
    friendly: [
      'Regeringen agerar snabbt efter uppgifter om {minister}',
      '{ledare}: "Ingen står över lagen, inte heller en {post}"',
      'Utredning tillsatt kring {post}n {minister}',
      'Regeringen städar upp — {minister} granskas',
      'Ett enskilt fall, säger regeringen om {minister}',
    ],
    neutral: [
      '{post}n {minister} misstänks för mutbrott',
      'Uppgifter: {minister} tog emot pengar',
      'Polisen utreder {post}n {minister}',
      'Avslöjande om {minister} skakar {huvudstad}',
      'Oppositionen kräver svar om {minister}',
    ],
    critical: [
      'AVSLÖJAT: så köptes {post}n {minister}',
      'Kuverten, villan och tystnaden — granskningen av {minister}',
      'Visste {ledare} om {minister}s affärer?',
      'Korruptionen i regeringen: {minister} var bara början',
      'Skandalen växer — {minister} vägrar svara på frågor',
    ],
    propaganda: [
      'Utländska lögner om {minister} avslöjade!',
      'Fiender sprider rykten om ledarens trogna {post}!',
      '{minister} är oskyldig, säger alla som älskar {rike}!',
      'Ledaren har allt under kontroll — inga problem i regeringen!',
      'Sanningen: {minister} har alltid tjänat folket!',
    ],
  },

  minister_gaffe: {
    friendly: [
      '{minister} bjöd på skratt — "vi är också människor"',
      'Folklig miss av {post}n {minister} — landet ler',
      '{minister} tar missödet med humor',
      'Alla gör fel ibland — {minister} ber om ursäkt',
      'Charmigt misstag gör {minister} ännu mer omtyckt',
    ],
    neutral: [
      'Pinsamt missöde för {post}n {minister}',
      'Klippet med {minister} sprids på nätet',
      '{minister} ber om ursäkt efter missödet',
      'Snackisen i {stad}: {minister}s tabbe',
      '{post}n {minister} i blåsväder efter miss',
    ],
    critical: [
      'Ännu en tabbe av {minister} — klarar {post}n jobbet?',
      '{minister} gör bort {rike} igen',
      'Pinsamt för regeringen: {post}n {minister} i ny miss',
      'Skrattet fastnar i halsen — {minister} saknar omdöme',
      'Hur många misstag till får {minister} göra?',
    ],
    propaganda: [
      'Det som hände {minister} var en planerad succé!',
      'Utländskt sabotage bakom {minister}s så kallade miss!',
      'Folket älskar {minister} mer än någonsin!',
      'Inget har hänt, säger alla källor i {huvudstad}!',
      '{minister} är felfri, precis som {ledare}!',
    ],
  },

  minister_praise: {
    friendly: [
      '{minister} levererar — succé för {post}n',
      'Hyllningar till {minister} efter lyckad reform',
      '{ledare} tackar {minister}: "En stjärna i regeringen"',
      'Världen imponeras av {rike}s {post}',
      '{minister} visar vägen för hela regeringen',
    ],
    neutral: [
      'Beröm för {post}n {minister}',
      '{minister} får internationellt pris',
      'Experter: {minister}s reform ger resultat',
      'Mätning: {minister} är regeringens mest omtyckta',
      '{post}n {minister} prisas av oppositionen',
    ],
    critical: [
      'Bra gjort av {minister} — men resten av regeringen?',
      '{minister} lyckas där {ledare} misslyckats',
      'Rätt av {minister} — synd att det tog så lång tid',
      'Beröm för {minister}, men frågorna kvarstår',
      '{minister} räddar en regering i kris',
    ],
    propaganda: [
      'Tack vare {ledare}s vägledning lyckas {minister}!',
      '{minister} har gjort {rike} till världens bästa land!',
      'Hela jorden avundas oss vår {post}!',
      'Ännu en seger för ledaren och den trogne {post}n!',
      '{minister}: "Utan {ledare} vore jag ingenting!"',
    ],
  },

  // KABINETTET V2: de unga ministrarna — busen och pinsamheterna (minister_genz) och det som går viralt på
  // ett bra sätt (minister_viral)
  minister_genz: {
    friendly: [
      'Ung och oslipad — {minister} bjuder på sig själv',
      '{post}n {minister} gör politiken mänsklig igen',
      'Unga väljare: "{minister} är en av oss"',
      '{minister} tar kritiken med ett leende',
      'Lite busigt men ärligt — {minister} sticker ut',
    ],
    neutral: [
      'Nytt klipp med {post}n {minister} sprids på nätet',
      '{minister} i blåsväder efter inlägg i sociala medier',
      'Ung minister väcker debatt: {minister} igen',
      '{post}n {minister} förklarar sig efter kritik',
      'Departementet kommenterar {minister}s senaste klipp',
    ],
    critical: [
      '{minister} — en minister eller en influencer?',
      'Ännu en pinsamhet: {post}n {minister} igen',
      'Är {minister} för ung för jobbet?',
      'Regeringen har ett {minister}-problem',
      '"Men kom igen" — {minister}s senaste tilltag',
    ],
    propaganda: [
      'Ungdomens energi: {minister} visar vägen!',
      '{minister} är folkets unga hjälte!',
      'Fiender förvränger {minister}s ord!',
      'Den unga generationen följer {ledare} och {minister}!',
      '{minister} har gjort ingenting fel, säger alla!',
    ],
  },
  minister_viral: {
    friendly: [
      '{minister} får unga att bry sig om politik',
      'Succé på nätet för {post}n {minister}',
      '{minister} når miljoner — och förklarar reformen',
      'Ung minister, stor effekt: {minister} hyllas',
      'Regeringens nya ansikte heter {minister}',
    ],
    neutral: [
      '{minister}s klipp sett av miljoner',
      '{post}n {minister} viral igen',
      'Mätning: unga känner till {minister}',
      '{minister} slår rekord i följare',
      'Klippet med {minister} sprids snabbt',
    ],
    critical: [
      'Klick i stället för politik? {minister} viral',
      '{minister} är viral — men vad har egentligen hänt?',
      'Följare är inte reformer, {minister}',
      'Bakom {minister}s klipp: samma gamla politik',
      '{minister} säljer politik som energidryck',
    ],
    propaganda: [
      'Hela världen tittar på {minister}!',
      '{minister}s klipp bevisar {rike}s storhet!',
      'Miljoner älskar {ledare}s unga {post}!',
      '{minister} sprider ledarens budskap till alla!',
      'Ingen är mer populär än {minister} — utom {ledare}!',
    ],
  },
};
