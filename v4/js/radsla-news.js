// IMPERIUM V5.28 RÄDSLAN — rader i nyhetsbandet om folkets rädsla för staten.
// Carl 12-08: «Många vågar nu inte längre gå ut på grund av rädsla att gå emot lagen, oavsiktligt eller inte».
// Nivåerna följer fearLevel (sentencing.js) på rädslan mot start: low 15–35, mid 35–55, high 55–75, extreme 75+.
// THAW_NEWS = tövädret, när rädslan har varit hög och sjunker igen. Vanlig meningsform, högst 110 tecken.
// Platshållare: {stad} {huvudstad} {rike}. Familjespel: inget våld, bara folket och vardagen.
export const FEAR_NEWS = {
  low: [
    'Färre människor ute på kvällarna i {stad}, rapporterar kollektivtrafiken',
    'Lagboken säljer slut i bokhandlarna i {huvudstad}',
    'Mätning: allt fler säger att de är osäkra på vilka regler som gäller',
    'Restaurangerna i {stad} märker färre kvällsgäster',
    'Folk pratar tystare på caféerna, säger servitörer i {huvudstad}',
    'Rekordmånga ringer till myndigheternas rådgivning om lagarna',
    'Föräldrar i {stad} håller barnen inomhus efter mörkrets inbrott',
    'Resebyråer i grannländerna varnar för de nya straffen i {rike}',
    'Advokatbyråerna i {huvudstad} har aldrig haft så många frågor',
    'Fotbollsläktarna i {stad} sjunger inte längre som förr',
    'Allt färre skriver insändare under eget namn i {rike}',
    'Handeln i {stad} säljer mindre — folk sparar «ifall något händer»',
    'Ståuppkomiker i {huvudstad} stryker sina skämt om regeringen',
    'Fler hemmakvällar: streamingtjänsterna slår rekord i {rike}',
    'Sociologer ser en ny försiktighet i vardagen i {rike}',
  ],
  mid: [
    'Gatorna i {stad} är tomma redan vid sju på kvällen',
    'Grannar anmäler grannar: polisens tipslinje överbelastad',
    'Förlag skjuter upp böcker av rädsla för att göra fel',
    'Turisterna avbokar — hotellen i {huvudstad} står halvtomma',
    'Skolsköterskor i {stad} larmar om barn med mardrömmar',
    'Nattlivet i {stad} har i stort sett försvunnit',
    'Köerna till passkontoret i {huvudstad} ringlar runt kvarteret',
    'Bröllop och födelsedagsfester skjuts upp i hela {rike}',
    'Vittnen vägrar prata — polisen i {stad} löser färre brott',
    'Forskare lämnar universiteten i {huvudstad} för jobb utomlands',
    'Folk lägger telefonen i ett annat rum innan de pratar politik',
    'Utländska bolag pausar sina investeringar i {rike}',
    'Kyrkor och moskéer i {stad} predikar om barmhärtighet',
    'Ingen vågar längre säga ifrån på jobbet, varnar fackförbunden',
    'Det nya skämtet i {rike} berättas bara viskande',
  ],
  high: [
    'Många vågar nu inte längre gå ut på grund av rädsla att gå emot lagen, oavsiktligt eller inte',
    'Folk undviker vårdcentralerna i {stad} av rädsla för att bli rapporterade',
    'Nästan alla i {huvudstad} bär nu lojalitetsmärket på jackan',
    'Flygblad med orden «Vi är inte rädda» dyker upp på trapporna i {stad}',
    'Tusentals har lämnat {rike} den senaste månaden',
    'Mödrar står tysta på torget i {huvudstad} med bilder på sina barn',
    'Torget i {stad} är tomt, även mitt på dagen',
    'Utländska journalister: «Det mest talande i {rike} är tystnaden»',
    'Butikerna i {stad} stänger tidigt — kunderna har slutat komma',
    'Gamla i {stad} känner igen tystnaden från förr, säger de i radion',
    'Ingen sjunger längre på fotbollsmatcherna i {rike}',
    'Läkare och domare vägrar medverka till de nya straffen',
    'Ambassader i {huvudstad} har fått fler asylfrågor än någonsin',
    'Föräldrar lär barnen att aldrig säga något viktigt i telefon',
    'Grannländer skärper sina reseråd för {rike} till högsta nivå',
  ],
  extreme: [
    'Mätning: sju av tio i {rike} är mer rädda för staten än för brottslingar',
    'Hela kvarter i {stad} är mörka och tysta redan vid skymningen',
    'Ingen öppnar dörren för okända längre i {huvudstad}',
    'Folk bränner gamla brev och dagböcker, ifall de skulle läsas fel',
    'Skolorna i {stad} rapporterar att barnen slutat leka på rasterna',
    'FN: «Ett helt folk lever i rädsla för sin egen stat»',
    'Gränsen mot grannlandet har fått köer som sträcker sig flera mil',
    'I {huvudstad} hälsar folk inte ens på sina grannar längre',
    'Rykten om försvinnanden sprids från by till by i {rike}',
    'Hälsningsfrasen i {stad} har blivit «Har du hört något?»',
    'Allt fler säger nej till att föda barn i {rike}, visar en hemlig mätning',
    'Världens tidningar kallar {rike} «landet som håller andan»',
    'Marknaderna i {stad} är tomma — folk handlar bara det de måste',
    'Även regeringens egna anhängare viskar när de pratar om lagarna',
    'Ljuslyktor tänds i fönstren i {huvudstad} — ett tyst tecken som alla förstår',
  ],
};

export const THAW_NEWS = [
  'Folk återvänder till torget i {stad} en vanlig lördag',
  'Ett gammalt café i {huvudstad} öppnar igen: «Här får man prata om allt»',
  'Satiren är tillbaka i tv — och ingenting händer efteråt',
  'Barnen leker ute igen på gårdarna i {stad}',
  'De första som flydde {rike} kommer hem igen',
  'Restaurangerna i {stad} har kö för första gången på länge',
  'Mätning: rädslan för staten sjunker för tredje månaden i rad',
  'Fotbollsläktarna i {stad} sjunger igen',
  'Blommor och minnestavlor där domarna förr verkställdes i {huvudstad}',
  'Krav på en sanningskommission om de hårda åren i {rike}',
  'Turisterna börjar hitta tillbaka till {huvudstad}',
  'Folk pratar högt på spårvagnen i {stad} igen, säger konduktörerna',
];

// V5.31 STRAFFEN V3: domsrubriker till nyhetsbandet, en lista per straffart (sentencing.js pickVerdict).
// {brott} = brottets namn med små bokstäver, fylls i av pickVerdict; {stad} {huvudstad} {rike} av main.js.
// death_hell / death_human ersätter death när avrättningen är grym / human. Inget våld beskrivs.
export const VERDICT_NEWS = {
  warn: [
    'Tingsrätten i {stad}: en varning för {brott} — «nästa gång blir det värre»',
    'Bara en varning för {brott} — brottsoffren i {stad} skakar på huvudet',
  ],
  fine: [
    'Dagsböter för {brott} i {stad} — den dömde betalade direkt',
    'Rekordmånga bötesdomar för {brott} i {rike} i år',
  ],
  finehi: [
    'Direktören i {stad} fick böter efter inkomst för {brott} — summan väcker jubel',
    'Bötesdomen för {brott} blev dyrare än en villa i {huvudstad}',
  ],
  cond: [
    'Villkorlig dom för {brott} i {stad} — «en sista chans», säger domaren',
    'Hovrätten i {huvudstad} sänkte straffet för {brott} till villkorlig dom',
  ],
  tag: [
    'Fotboja i stället för fängelse för {brott} — den dömde får behålla jobbet',
    'Fotbojan blir vanligare för {brott} i {stad}, säger kriminalvården',
  ],
  comm: [
    'Samhällstjänst för {brott}: den dömde ska måla om parken i {stad}',
    'Hundra timmar samhällstjänst för {brott} i {stad}',
  ],
  youth: [
    'Sjuttonåring döms till ungdomsvård för {brott} i {stad}',
    'Ungdomsvård i stället för fängelse för {brott} — socialtjänsten är nöjd',
  ],
  treat: [
    'Behandling i stället för straff för {brott} i {stad}',
    'Domstolen i {huvudstad} dömer till vård för {brott} — «det är sjukdomen som ska bort»',
  ],
  house: [
    'Husarrest för {brott} i {stad} — grannarna har märkt skillnaden',
    'Ett halvår av husarrest för {brott} i {huvudstad}',
  ],
  shamelist: [
    'Ytterligare tjugo namn på skamlistan efter domar för {brott}',
    'Dömd för {brott} i {stad} — namnet läggs ut på den offentliga listan',
  ],
  rights: [
    'Dömd för {brott} förlorar rösträtten i fem år',
    'Medborgerliga rättigheter fråntagna efter dom för {brott} i {stad}',
  ],
  pillory: [
    'Dömd för {brott} ställs ut på torget i {stad} — många tittar bort',
    'Skamstraff för {brott} i {huvudstad} väcker kritik utomlands',
  ],
  psych: [
    'Dömd för {brott} överlämnas till sluten vård i {stad}',
    'Rättspsykiatrin tar emot ännu en dömd för {brott}',
  ],
  confisc: [
    'Bilar, båtar och en villa konfiskeras efter dom för {brott} i {stad}',
    'Staten tar allt: dömd för {brott} förlorar sin förmögenhet',
  ],
  prison: [
    'Fängelse för {brott} i {stad} — den dömde förs direkt till anstalten',
    'Hovrätten i {huvudstad} fastställer fängelsestraffet för {brott}',
    'Fler fängelsedomar för {brott} än någonsin i {rike}',
  ],
  deport: [
    'Utvisning efter avtjänat straff för {brott} i {stad}',
    'Dömd för {brott} utvisas — familjen överklagar',
  ],
  banish: [
    'Landsförvisning för {brott}: den dömde fick lämna {rike} i dag',
    'Utvisad för {brott} — grannarna i {stad} samlar namn för att få honom tillbaka',
  ],
  labor: [
    'Straffarbete för {brott} i {stad} — den dömde skickas till statens fabrik',
    'Två år av straffarbete för {brott} i {rike}',
  ],
  camp: [
    'Dömd för {brott} skickas till arbetsläger — familjen får inget besked',
    'Ännu ett tåg med dömda för {brott} lämnar {stad} mot lägren',
  ],
  reedu: [
    'Dömd för {brott} till omskolning «tills han förstår», enligt domen',
    'Lärare i {stad} döms till omskolning för {brott}',
  ],
  corporal: [
    'Spöstraff för {brott} i {stad} — utländska ambassader protesterar',
    'Kroppsstraff för {brott} i {huvudstad} väcker FN:s kritik',
  ],
  exile: [
    'Förvisad till de avlägsna öarna för {brott}',
    'Inre exil för {brott}: dömd i {stad} flyttas till landets utkant',
  ],
  life: [
    'Livstid för {brott} i {stad} — den dömde visar ingen min',
    'Hovrätten i {huvudstad} fastställer livstidsdomen för {brott}',
  ],
  kin: [
    'Hela familjen straffas efter dom för {brott} i {stad}',
    'Släktingar till dömd för {brott} förlorar sina jobb i {rike}',
  ],
  death: [
    'Dödsdom för {brott} i {stad} — advokaten ber om nåd',
    'Ännu en dödsdom för {brott} i {rike}, rapporterar utländska medier',
  ],
  death_hell: [
    'Dödsdomen för {brott} verkställdes offentligt i {huvudstad} — världen fördömer',
    'Nio länder kallar hem sina ambassadörer efter avrättningen för {brott}',
  ],
  death_human: [
    'Dödsdom för {brott} i {stad} — nådeansökan prövas av högsta domstolen',
    'Dödsdomen för {brott} verkställdes i tysthet i {rike}',
  ],
};
