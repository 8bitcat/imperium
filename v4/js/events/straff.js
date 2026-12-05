// IMPERIUM V5 — HÄNDELSER OM STRAFFEN (prefix st_).
// Carl 12-05: «för brott, ska du nu kunna bestämma vilket straff 10-20 brott ska få».
// Fliken BROTT → ⚖️ STRAFFEN (sentencing.js). Händelserna följer det spelaren valt:
//   c.sent.death/corporal/kin/labor/exile/deport/life  antal brott med det straffet (dödsstraff som
//                                                      omvandlas till livstid räknas inte)
//   c.sent.harsher, milder, milderGrave                brott som straffas strängare/mildare än vid start
//                                                      (milderGrave = bara de grova)
//   c.sent.prisonRise                                  fångarna nu delat med start (1 = som förut)
//   c.sent.sinceReform                                 dagar sedan senaste straffreformen (9999 = ingen)
//   c.sent.shame                                       omvärldens fördömande av de nya straffen
// Valet straff: [mål, 'skarp' | 'mildra'] ändrar ett straff ett steg utan ⚖️. Målet är ett brott
// (murder, robbery …), 'mildast'/'hardast' (mest mildrat/skärpt mot start) eller ett straff
// ('death', 'corporal', 'kin', 'labor', 'exile', 'deport') = det första brottet som har det straffet.
// Inget våld beskrivs i detalj — familjespel.
export const EVENTS = [
  {
    id: 'st_mild_dom', icon: '\u{2696}\u{FE0F}', weight: 2, cooldown: 600, kind: 'trygghet', react: true,
    title: 'FOLKSTORM EFTER MILD DOM',
    text: 'En man som dömts för ett grovt brott i {stad} gick fri från tingsrätten med ett straff som många kallar ett hån mot offret. Rättegången har följts i alla kanaler, och utanför domstolen står hundratals med plakat. Oppositionen kräver att regeringen river upp sin straffreform.',
    when: (c) => c.sent.milderGrave >= 1 && c.sent.sinceReform < 720 && c.day > 20,
    choices: [
      { text: 'SKÄRP STRAFFET IGEN', straff: ['mildast', 'skarp'], temp: { approval: 3 }, griev: -6, tip: 'Reformen får en reva. Folket på trappan går hem nöjda.' },
      { text: 'FÖRSVARA REFORMEN I TV', cost: { pp: 8 }, temp: { approval: -1 }, griev: 2, tip: 'Du förklarar forskningen om återfall. Hälften lyssnar.' },
      { text: 'DOMSTOLARNA ÄR FRIA — INGEN KOMMENTAR', temp: { approval: -3 }, griev: 5, tip: 'Principfast. Plakaten blir fler.' },
    ],
  },
  {
    id: 'st_nad', icon: '\u{1F56F}\u{FE0F}', weight: 2, cooldown: 500, kind: 'frihet',
    title: 'OMVÄRLDEN VÄDJAR OM NÅD',
    text: 'En dödsdömd fånge ska avrättas nästa vecka. Hans advokater säger att bevisen är svaga, och tre ambassadörer har lämnat ett gemensamt brev med en vädjan om nåd. Utanför fängelset vakar ljusbärare varje natt, och utländska tidningar skriver om ingenting annat.',
    when: (c) => c.sent.death >= 1 && c.day > 20,
    choices: [
      { text: 'BENÅDA — OCH AVSKAFFA DÖDEN FÖR BROTTET', straff: ['death', 'mildra'], rel: 6, temp: { approval: -1, statepower: -1 }, tip: 'Domen blir livstid. Ambassadörerna skickar blommor.' },
      { text: 'BENÅDA HONOM, MEN BEHÅLL LAGEN', cost: { pp: 10 }, rel: 3, temp: { statepower: -1 }, tip: 'En nåd i taget. Nästa brev kommer om en månad.' },
      { text: 'VERKSTÄLL DOMEN', rel: -6, temp: { statepower: 2, freedom: -1 }, griev: 3, tip: 'Lagen är lagen. Världen minns datumet.' },
    ],
  },
  {
    id: 'st_fulla_fangelser', icon: '\u{26D3}\u{FE0F}', weight: 2, cooldown: 600, kind: 'trygghet',
    title: 'FÄNGELSERNA SVÄMMAR ÖVER',
    text: 'De nya straffen har fyllt anstalterna. I {stad} sover fångar två och två i celler byggda för en, vakterna går dubbla pass och den första rymningen har redan skett. Kriminalvården ber om pengar till nya fängelser — eller om kortare straff.',
    when: (c) => c.sent.prisonRise >= 1.25 && c.day > 40,
    choices: [
      { text: 'BYGG NYA FÄNGELSER', cost: { money: 400 }, perm: { statepower: 1 }, ind: { prisonocc: -15 }, tip: 'Betong och taggtråd. Platserna räcker — ett tag.' },
      { text: 'MILDRA STRAFFET SOM FYLLER MEST', straff: ['hardast', 'mildra'], ind: { prisonocc: -8 }, griev: 2, tip: 'Kortare tider, fler lediga celler. Några tycker att du vek dig.' },
      { text: 'DUBBELBELÄGG CELLERNA', temp: { welfare: -2 }, ind: { prisonocc: 10 }, griev: 2, tip: 'Det går. Det går tills det inte går.' },
    ],
  },
  {
    id: 'st_prygel', icon: '\u{1FAB5}', weight: 2, cooldown: 700, kind: 'frihet',
    title: 'PRYGEL PÅ TORGET',
    text: 'Det första spöstraffet verkställdes i går på torget i {stad}. En turist filmade, och klippet har setts hundratals miljoner gånger. Utländska regeringar varnar sina medborgare för att resa hit, och ett stort hotellföretag skjuter upp sitt bygge.',
    when: (c) => c.sent.corporal >= 1 && c.day > 15,
    choices: [
      { text: 'AVSKAFFA SPÖSTRAFFET', straff: ['corporal', 'mildra'], rel: 4, temp: { statepower: -1 }, tip: 'Torget blir ett torg igen. Hotellet bygger vidare.' },
      { text: 'FLYTTA STRAFFET INOMHUS', cost: { pp: 6 }, rel: 1, tip: 'Inga kameror, samma straff. Omvärlden glömmer långsamt.' },
      { text: 'DET ÄR VÅR SAK', rel: -4, temp: { statepower: 1 }, ind: { tourists: -10 }, tip: 'Turisterna åker någon annanstans. Ordningen består.' },
    ],
  },
  {
    id: 'st_familjen', icon: '\u{1F46A}', weight: 2, cooldown: 700, kind: 'frihet',
    title: 'HELA FAMILJEN DÖMDES',
    text: 'En pojke på nio år har skickats bort tillsammans med sin mormor, eftersom hans pappa dömts för ett grovt brott. Fotot på honom med en nummerlapp på jackan har spridits i hela världen. Även regeringens egna anhängare viskar att det har gått för långt.',
    when: (c) => c.sent.kin >= 1 && c.day > 15,
    choices: [
      { text: 'AVSKAFFA FAMILJESTRAFFET', straff: ['kin', 'mildra'], rel: 8, temp: { statepower: -2 }, griev: -6, tip: 'Familjerna får komma hem. Skräcken lägger sig, och respekten med den.' },
      { text: 'BENÅDA BARN OCH GAMLA', cost: { pp: 10 }, rel: 4, griev: -3, tip: 'Pojken och mormodern släpps. Lagen står kvar.' },
      { text: 'SKÄRP CENSUREN', temp: { freedom: -2, statepower: 1 }, rel: -6, griev: 5, tip: 'Fotot försvinner från nätet här. Inte i resten av världen.' },
    ],
  },
  {
    id: 'st_hardare_straff', icon: '\u{1F4E2}', weight: 2, cooldown: 700, kind: 'trygghet',
    title: 'KRAV PÅ HÅRDARE STRAFF',
    text: 'Brottsligheten har ökat sedan du tog makten, och ett upprop för hårdare straff har fått en miljon namn. Brottsoffrens förening vill att straffen för grova brott höjs, men forskarna varnar för att längre straff mest fyller fängelserna. Vad svarar du?',
    when: (c) => c.crimeRise > 1.15 && c.sent.harsher === 0 && c.day > 90,
    choices: [
      { text: 'SKÄRP STRAFFET FÖR ETT GROVT BROTT', straff: ['mildast', 'skarp'], temp: { approval: 2 }, griev: -5, tip: 'Ett steg hårdare, utan att det kostar dig något i riksdagen.' },
      { text: 'SATSA PÅ FLER POLISER I STÄLLET', cost: { money: 250 }, ind: { clearance: 3 }, griev: -2, tip: 'Det är risken att åka fast som avskräcker mest, säger forskarna.' },
      { text: 'STRAFFEN LIGGER FAST', temp: { approval: -2 }, griev: 4, tip: 'Du står för din politik. Uppropet växer.' },
    ],
  },
];
