// IMPERIUM 5.39 — STATSSKICKET STYR VALEN (Carl 12-20: «Man måste ha mycket varierade val på varje händelse, nästan
// varje kommer med exakt samma val oavsett händelse. Ens statsskick och övriga politik ska bestämma vilka val du har
// over all.»)
//
// Två saker görs med varje händelse innan rutan visas (main.js openEventDialog → shapeChoices):
//  1. GRINDEN: val som inte går i ditt land göms. En diktatur kan inte utlysa nyval eller låta en fri domstol avgöra,
//     och en stark demokrati kan inte skingra demonstranter med våld eller stänga en tidning. Val med egna demo-/ideo-
//     gränser rörs inte. Det blir alltid minst två val kvar, varav ett gratis.
//  2. STATSSKICKETS VAL: ett eller två val läggs till ur VAL nedan, efter vad händelsen handlar om (TEMAN) och hur
//     landet styrs (taggarna i regimeTags: demokrati/hybrid/diktatur, monarki, partistat, junta, teokrati, teknokrati,
//     direktdemokrati, marknad, planekonomi, grön, statsmedia/fri press, övervakning, protestförbud, hårda straff,
//     krig, rik/fattig). Valen har samma nycklar som händelsernas vanliga val (temp, perm, cost, griev, kind, rel).
// Ren logik, importerar inget.

const has = (s, re) => re.test(String(s || ''));

// ---------- landets taggar ----------
// c = händelsernas villkor (eventCtx i main.js): c.demo, c.ideo, c.law(cat), c.atWar, c.spend, c.mpd
export function regimeTags(c) {
  const t = new Set();
  const demo = c?.demo ?? 5;
  const law = (k) => { try { return c?.law?.(k); } catch { return null; } };
  const ideo = c?.ideo || '';
  if (demo >= 6) t.add('demokrati');
  else if (demo >= 4) t.add('hybrid');
  else t.add('diktatur');
  if (demo < 2) t.add('totalitar');
  if (demo >= 8.5) t.add('fullDemokrati');
  const gov = law('government');
  if (/monarchy|dynasty/.test(gov || '') || /^(monarchism|imperialism)$/.test(ideo)) t.add('monarki');
  if (gov === 'partystate' || (/^(communism|socialism)$/.test(ideo) && demo < 5)) t.add('partistat');
  if (gov === 'junta' || ideo === 'stratocracy' || (/^(fascism|natsoc)$/.test(ideo) && demo < 4)) t.add('junta');
  if (/^(fascism|natsoc|nationalism|imperialism)$/.test(ideo)) t.add('nationalist');
  const rel = law('religion');
  if (/clergyrule|religiouslaw|moralitypolice/.test(rel || '') || ideo === 'theocracy' || ideo === 'christdem' && demo < 6) t.add('teokrati');
  if (gov === 'technocratic' || gov === 'philosopherkings' || ideo === 'technocracy') t.add('teknokrati');
  if (/commune|directdemo/.test(gov || '') || law('elections') === 'liquid' || ideo === 'anarchism') t.add('direkt');
  const eco = law('economic_system');
  if (/market|liberal|ancap|chartercity/.test(eco || '') || /^(libertarianism|liberalism)$/.test(ideo)) t.add('marknad');
  if (/central|planned|yearzero|communal/.test(eco || '') || ideo === 'communism') t.add('plan');
  if (/socialmkt|cooperative/.test(eco || '') || /^(socialdemocracy|socialism)$/.test(ideo)) t.add('valfard');
  if (ideo === 'greens') t.add('gron');
  if (ideo === 'populism') t.add('populist');
  const press = law('press');
  if (/^(state|highstate|propaganda|censorboard|typewriters|jamming|licensed)$/.test(press || '')) t.add('statsmedia');
  if (/^(radicaltransp|transparency|full|free|publicservice)$/.test(press || '')) t.add('friPress');
  if (/^(mass|total|informant|telescreen|denunciation|facial)$/.test(law('surveillance') || '')) t.add('overvakning');
  if (/^(banned|staterallies|blacklist|collectivepunish|restricted)$/.test(law('protest') || '')) t.add('protestforbud');
  if (/^(inuse|mandatory|highlyinuse|majority|summary)$/.test(law('death_penalty') || '')) t.add('hardaStraff');
  if (c?.atWar) t.add('krig');
  const mpd = c?.mpd || 10;
  if ((c?.spend ?? 0) > mpd * 60) t.add('rik');
  if ((c?.spend ?? 0) < mpd * 3) t.add('fattig');
  return t;
}

// ---------- vad händelsen handlar om ----------
export function eventThemes(ev) {
  const th = new Set();
  const id = ev?.id || '', txt = `${ev?.title || ''} ${ev?.text || ''}`.toUpperCase(), kind = ev?.kind || '';
  if (has(txt, /PROTEST|DEMONSTR|STREJK|UPPLOPP|KRAVALL|MARSCH|OCKUPER|BOJKOTT|UPPROR|ORO/) || kind === 'oro') th.add('oro');
  if (has(txt, /SKANDAL|AVSLÖJ|LÄCK|TIDNING|JOURNALIST|REPORTER|INTERVJU|PODD|VIRAL|SOCIALA MEDIER|TV-|KANAL|RYKTE|PINSAM/)) th.add('skandal');
  if (has(txt, /KRIS|BANK|PRIS|SKATT|BUDGET|KASSA|LÅN|SKULD|INFLATION|FÖRETAG|FABRIK|JOBB|LÖN|PENGAR|MILJON|MILJARD/) || /ekonomi|underskott/.test(kind)) th.add('ekonomi');
  if (/^(br_|br2_|st_|st3_|rd_)/.test(id) || has(txt, /BROTT|GÄNG|POLIS|MORD|STÖLD|RÅN|SMUGGL|FÄNGELSE|DOMSTOL|ÅKLAGARE/) || kind === 'trygghet') th.add('brott');
  if (has(txt, /AMBASSAD|GRANNLAND|UTRIKES|DIPLOMAT|TOPPMÖTE|FN\b|GRÄNS|FLYKTING|SANKTION|HANDELSAVTAL|EXPORT|IMPORT/) || (ev?.choices || []).some((x) => x.rel)) th.add('utrikes');
  if (/^(kat_|katastrof)/.test(id) || has(txt, /STORM|ÖVERSVÄMN|JORDBÄVNING|BRAND|TORKA|EPIDEMI|SJUKDOM|VIRUS|OLYCKA|EXPLOSION|RAS\b|SKRED|ORKAN|VULKAN/)) th.add('katastrof');
  if (/^(min_|ung_|kon_|sab_|mf_)/.test(id) || ev?.min || ev?.fallout || has(txt, /MINISTER/)) th.add('minister');
  if (/^fam/.test(id) || ev?.fam) th.add('familj');
  if (has(txt, /KYRKA|MOSKÉ|TEMPEL|PRÄST|IMAM|RABBIN|TRO\b|RELIGI|HELIG|SEKT/)) th.add('tro');
  if (has(txt, /MILJÖ|KLIMAT|UTSLÄPP|SKOG|HAV|DJUR|NATUR/) || kind === 'miljo') th.add('miljo');
  if (has(txt, /SKOLA|STUDENT|UNIVERSITET|LÄRARE|ELEV|FORSKNING/)) th.add('skola');
  if (has(txt, /SJUKHUS|VÅRD|LÄKARE|SJUKSKÖTERSK|MEDICIN/) || kind === 'valfard') th.add('vard');
  if (!th.size) th.add('vardag');
  return th;
}

// ---------- statsskickets val ----------
// need: minst en tagg som landet ska ha (eller '*'), not: taggar som stänger valet, th: teman (eller '*')
// icon: märket framför texten, så att man ser att det är landets styre som ger valet
const VAL = [
  // ===== DEMOKRATI =====
  { need: ['demokrati'], th: ['oro'], icon: '\u{1F5F3}\u{FE0F}', t: 'BJUD IN DEMONSTRANTERNA TILL RIKSDAGEN', tip: 'De får tala i kammaren. Det tar tid, men folket ser att det lönar sig att höras.', cost: { pp: 4 }, temp: { unrest: -4, approval: 2 }, griev: -4 },
  { need: ['demokrati'], th: ['oro', 'ekonomi', 'vard', 'skola'], icon: '\u{1F5F3}\u{FE0F}', t: 'LÅT RIKSDAGEN RÖSTA OM SAKEN', tip: 'Beslutet blir ditt bara om du vinner omröstningen, men ingen kan säga att du körde över dem.', cost: { pp: 3 }, temp: { stability: 2, approval: 1 } },
  { need: ['demokrati'], th: ['skandal', 'minister', 'brott'], icon: '\u{1F50D}', t: 'LÅT KONSTITUTIONSUTSKOTTET GRANSKA', tip: 'Granskningen blir offentlig. Pinsamt nu, men förtroendet för staten växer.', temp: { approval: -2, corruption: -3 }, perm: { corruption: -1 } },
  { need: ['fullDemokrati'], th: ['skandal', 'minister'], icon: '\u{1F4DC}', t: 'LÄGG ALLA PAPPER PÅ BORDET — OFFENTLIGHETSPRINCIPEN', tip: 'Alla får läsa allt. Det svider en vecka och sedan litar folket mer på dig.', temp: { approval: -3 }, perm: { corruption: -2, freedom: 1 } },
  { need: ['demokrati'], th: ['utrikes'], icon: '\u{1F91D}', t: 'GÅ GENOM FN OCH DE ANDRA DEMOKRATIERNA', tip: 'Långsamt och tråkigt, men omvärlden står på din sida.', cost: { pp: 3 }, rel: 4 },
  { need: ['demokrati'], th: ['katastrof'], icon: '\u{1F6D1}', t: 'SAMLA ALLA PARTIER I EN KRISREGERING', tip: 'Oppositionen sitter med vid bordet. Ingen kan skylla på dig, men du bestämmer mindre.', cost: { pp: 5 }, temp: { stability: 4, unrest: -3 } },
  { need: ['demokrati', 'friPress'], th: ['skandal', 'oro'], icon: '\u{1F399}\u{FE0F}', t: 'STÄLL UPP I EN DIREKTSÄND UTFRÅGNING', tip: 'Tre timmar med de svåraste journalisterna. Går det bra är det glömt i morgon.', risk: 0.6, temp: { approval: 3 } },
  { need: ['friPress'], th: ['minister', 'familj'], icon: '\u{1F4F0}', t: 'BE OM URSÄKT I EN DEBATTARTIKEL', tip: 'Den fria pressen trycker den gärna, och sedan skriver den om något annat.', temp: { approval: 1 }, griev: -2 },
  { need: ['demokrati'], th: ['brott'], icon: '\u{2696}\u{FE0F}', t: 'LÅT RÄTTSVÄSENDET SKÖTA DET UTAN INBLANDNING', tip: 'Långsamt, men domarna står sig och ingen kan säga att politiken styrde.', temp: { stability: 1 }, perm: { corruption: -1 } },
  { need: ['hybrid'], th: ['oro', 'skandal'], icon: '\u{1F3AD}', t: 'TILLSÄTT EN UTREDNING SOM ALDRIG BLIR KLAR', tip: 'Det ser ut som handling. Alla vet att det inte är det, men det köper tid.', cost: { pp: 2 }, temp: { unrest: -2, approval: -1 } },
  { need: ['hybrid'], th: ['skandal', 'minister'], icon: '\u{1F4FA}', t: 'LÅT DE VÄNLIGA KANALERNA BERÄTTA DIN VERSION', tip: 'Halva landet tror på den. Den andra halvan blir ännu argare.', temp: { approval: 2, unrest: 1 } },
  { need: ['hybrid'], th: ['oro'], icon: '\u{1F4B0}', t: 'KÖP LUGNET MED ETT BIDRAG TILL ORTEN', tip: 'Pengarna lugnar orten, men det syns att oro lönar sig.', cost: { money: 15 }, temp: { unrest: -5 }, perm: { corruption: 1 } },
  // ===== DIKTATUR =====
  { need: ['diktatur'], th: ['oro'], icon: '\u{1F6A8}', t: 'SKICKA SÄKERHETSPOLISEN', tip: 'Gatorna blir tomma i kväll. Omvärlden ser det, och rädslan gror.', cost: { pp: 3 }, temp: { unrest: -6, freedom: -3, stability: 2 }, griev: 3, kind: 'frihet', rel: -2 },
  { need: ['diktatur'], th: ['skandal', 'minister', 'familj'], icon: '\u{1F910}', t: 'FÖRBJUD ALLA ATT TALA OM DET', tip: 'Ett dekret: ämnet finns inte. Det viskas om det ändå.', cost: { pp: 4 }, temp: { approval: 1, freedom: -2 }, griev: 2, kind: 'frihet' },
  { need: ['diktatur'], th: ['ekonomi', 'katastrof'], icon: '\u{1F4DC}', t: 'BEORDRA FRAM LÖSNINGEN MED ETT DEKRET', tip: 'Inga omröstningar och inga utredningar. Det går fort, men ingen vågar säga om det fungerar.', cost: { pp: 5 }, temp: { stability: 2, gdp: 2, qol: -1 } },
  { need: ['diktatur'], th: ['utrikes'], icon: '\u{1F91D}', t: 'RING DE ANDRA STARKA LEDARNA', tip: 'Diktaturerna håller ihop. Demokratierna rynkar på näsan.', cost: { pp: 2 }, rel: -2, temp: { stability: 2, polpower: 2 } },
  { need: ['diktatur'], th: ['brott'], icon: '\u{26D3}\u{FE0F}', t: 'SNABBDOMSTOL — DOMEN PÅ EN DAG', tip: 'Brottslingarna blir färre. Några av dem var inte brottslingar.', temp: { safety: 3, freedom: -2 }, griev: 2, kind: 'frihet' },
  { need: ['diktatur'], th: ['vardag', 'skola', 'vard', 'miljo'], icon: '\u{1F4E2}', t: 'GÖR DET TILL EN NATIONELL KAMPANJ MED AFFISCHER', tip: 'Ledarens ansikte på varje vägg och ett slagord. Folket ställer upp, mest av rädsla.', cost: { money: 5 }, temp: { ideopower: 3, stability: 1, freedom: -1 } },
  { need: ['totalitar'], th: ['oro', 'skandal'], icon: '\u{1F441}\u{FE0F}', t: 'LÅT GRANNARNA ANGE VARANDRA', tip: 'Alla vet något om någon. Tystnaden blir total, och förtroendet mellan människor tar slut.', temp: { unrest: -8, qol: -3, freedom: -4 }, griev: 4, kind: 'frihet', rel: -3 },
  { need: ['diktatur'], th: ['minister'], icon: '\u{1F3DD}\u{FE0F}', t: 'SKICKA MINISTERN SOM AMBASSADÖR TILL EN AVLÄGSEN Ö', tip: 'Ingen skandal, bara en befordran som alla förstår.', cost: { pp: 3 }, temp: { stability: 1 }, minLedig: 30 },
  // ===== MONARKI =====
  { need: ['monarki'], th: ['oro', 'katastrof', 'vardag'], icon: '\u{1F451}', t: 'LÅT KUNGAHUSET BESÖKA DE DRABBADE', tip: 'En kunglig hand att skaka. Folket älskar det, och det kostar nästan inget.', cost: { money: 3 }, temp: { approval: 3, unrest: -2, stability: 1 } },
  { need: ['monarki'], th: ['skandal', 'minister', 'familj'], icon: '\u{1F451}', t: 'ETT KUNGLIGT TAL OM ÄRA OCH PLIKT', tip: 'Kronan talar och landet lyssnar. Skandalen känns plötsligt liten.', cost: { pp: 3 }, temp: { stability: 2, approval: 1 } },
  { need: ['monarki'], th: ['utrikes'], icon: '\u{1F3F0}', t: 'ETT STATSBESÖK MED GALAMIDDAG PÅ SLOTTET', tip: 'Kristallkronor och sju rätter. Gästerna åker hem som vänner.', cost: { money: 10 }, rel: 5 },
  // ===== PARTISTAT =====
  { need: ['partistat'], th: ['oro', 'ekonomi', 'vardag'], icon: '\u{2B50}', t: 'LÅT PARTIETS CENTRALKOMMITTÉ BESLUTA', tip: 'Partiet tar ansvaret — och äran. Kommittén vill ha något tillbaka.', cost: { pp: 3 }, temp: { stability: 3, ideopower: 2 }, perm: { corruption: 1 } },
  { need: ['partistat'], th: ['skandal', 'minister'], icon: '\u{2B50}', t: 'SJÄLVKRITIK INFÖR PARTIET', tip: 'Den skyldige läser upp sina fel inför kamraterna. Pinsamt och lärorikt.', temp: { ideopower: 2, approval: -1 }, minHumor: -15 },
  { need: ['plan'], th: ['ekonomi'], icon: '\u{1F4CA}', t: 'SKRIV OM FEMÅRSPLANEN', tip: 'Siffrorna stämmer på papperet. Fabrikerna får nya mål.', cost: { pp: 4 }, temp: { factory: 3, qol: -1 } },
  { need: ['plan', 'partistat'], th: ['vardag', 'vard', 'skola'], icon: '\u{1F3ED}', t: 'BEORDRA STATSBOLAGET ATT LÖSA DET', tip: 'Ett statligt bolag får uppdraget. Det blir gjort, långsamt och dyrt.', cost: { money: 12 }, temp: { qol: 2, stability: 1 } },
  // ===== JUNTA / NATIONALISM =====
  { need: ['junta'], th: ['oro', 'brott', 'katastrof'], icon: '\u{1F396}\u{FE0F}', t: 'LÅT ARMÉN TA BEFÄLET I OMRÅDET', tip: 'Soldater på gatorna. Ordning och tystnad, och ingen vågar klaga.', cost: { pp: 4 }, temp: { stability: 3, unrest: -5, freedom: -3, readiness: 2 }, griev: 2, kind: 'frihet' },
  { need: ['junta', 'nationalist'], th: ['utrikes'], icon: '\u{1F396}\u{FE0F}', t: 'EN MILITÄRPARAD VID GRÄNSEN', tip: 'Stridsvagnar i solnedgången. Grannarna blir nervösa, hemma jublar man.', cost: { money: 8 }, temp: { ideopower: 3, readiness: 2 }, rel: -4 },
  { need: ['nationalist'], th: ['skandal', 'oro', 'ekonomi'], icon: '\u{1F3F4}', t: 'SKYLL PÅ UTLANDET', tip: 'Det var de andras fel. Folket samlas kring flaggan, och grannlandet blir sårat.', temp: { approval: 2, ideopower: 2 }, rel: -4 },
  // ===== TEOKRATI =====
  { need: ['teokrati'], th: ['oro', 'skandal', 'familj', 'vardag', 'tro'], icon: '\u{1F64F}', t: 'LÅT DE HÖGSTA PRÄSTERNA DÖMA', tip: 'Ett heligt utlåtande. De troende böjer sig. De andra blir tysta.', cost: { pp: 3 }, temp: { stability: 3, freedom: -2, ideopower: 2 } },
  { need: ['teokrati'], th: ['katastrof', 'vard'], icon: '\u{1F64F}', t: 'UTLYS EN NATIONELL BÖNEDAG', tip: 'Hela landet ber. Det lugnar, men vattnet sjunker inte av sig självt.', temp: { stability: 2, unrest: -2, gdp: -1 } },
  // ===== TEKNOKRATI =====
  { need: ['teknokrati'], th: ['*'], icon: '\u{2699}\u{FE0F}', t: 'LÅT EXPERTRÅDET RÄKNA FRAM SVARET', tip: 'Siffrorna avgör, inte känslorna. Rätt svar, men folket känner sig överkört.', cost: { pp: 2, rp: 20 }, temp: { stability: 2, approval: -1, research: 1 } },
  { need: ['teknokrati'], th: ['oro', 'skandal'], icon: '\u{1F916}', t: 'LÅT EN AI-MODELL SKRIVA PRESSMEDDELANDET', tip: 'Det är perfekt formulerat och helt känslolöst. Några skrattar, några blir lugnade.', temp: { approval: -1, unrest: -2 } },
  // ===== DIREKTDEMOKRATI / ANARKI =====
  { need: ['direkt'], th: ['*'], icon: '\u{1F465}', t: 'LÅT FOLKET RÖSTA I APPEN I KVÄLL', tip: 'Alla får säga sitt före midnatt. Svaret blir folkets, för gott och ont.', cost: { pp: 2 }, temp: { approval: 3, stability: -1, freedom: 1 } },
  { need: ['direkt'], th: ['oro', 'vardag'], icon: '\u{1FA91}', t: 'KALLA TILL STORMÖTE PÅ TORGET', tip: 'Alla som vill får tala. Det tar hela natten, och alla går hem lite nöjdare.', temp: { unrest: -3, gdp: -1 } },
  // ===== MARKNAD / VÄLFÄRD / GRÖN / POPULISM =====
  { need: ['marknad'], th: ['ekonomi', 'vardag', 'vard', 'skola'], icon: '\u{1F4B9}', t: 'LÅT EN PRIVAT AKTÖR LÖSA DET MOT BETALNING', tip: 'Ett företag tar uppdraget. Effektivt och billigt — för de som har råd.', res: { money: 6 }, temp: { gdp: 2, qol: -1 }, griev: 2, kind: 'valfard' },
  { need: ['marknad'], th: ['ekonomi'], icon: '\u{1F4C9}', t: 'SÄNK SKATTEN FÖR DE DRABBADE FÖRETAGEN', tip: 'Företagen andas ut. Statskassan känner det.', cost: { money: 10 }, temp: { gdp: 3, factory: 1 } },
  { need: ['valfard'], th: ['ekonomi', 'vard', 'skola', 'vardag', 'oro'], icon: '\u{1F3E5}', t: 'BYGG UT VÄLFÄRDEN DÄR DET BEHÖVS', tip: 'Fler i vården, fler lärare. Det kostar och det märks.', cost: { money: 14 }, temp: { qol: 3, approval: 2, unrest: -2 } },
  { need: ['valfard'], th: ['ekonomi', 'oro'], icon: '\u{1F91D}', t: 'KALLA FACKET OCH ARBETSGIVARNA TILL SAMMA BORD', tip: 'Den svenska modellen: ingen får allt, alla får något.', cost: { pp: 3 }, temp: { stability: 2, unrest: -3 } },
  { need: ['gron'], th: ['*'], icon: '\u{1F331}', t: 'GÖR LÖSNINGEN GRÖN, ÄVEN OM DEN KOSTAR MER', tip: 'Solpaneler och cykelbanor där det går. Dyrt i dag, billigare i morgon.', cost: { money: 8 }, temp: { qol: 2, approval: 1, gdp: -1 } },
  { need: ['populist'], th: ['*'], icon: '\u{1F4E2}', t: 'HÅLL ETT MASSMÖTE OCH LOVA ALLT', tip: 'Arenan är full och folket jublar. Löftena kommer att kosta.', cost: { money: 6 }, temp: { approval: 4, stability: -1 }, griev: 2, kind: 'ekonomi' },
  // ===== MEDIERNA =====
  { need: ['statsmedia'], th: ['skandal', 'oro', 'minister', 'familj', 'katastrof'], icon: '\u{1F4FA}', t: 'STATSTELEVISIONEN SÄNDER NÅGOT ANNAT', tip: 'Kvällens nyheter handlar om en ny bro och en gullig kalv. Det här händer aldrig.', cost: { pp: 2 }, temp: { approval: 1, freedom: -1 } },
  { need: ['statsmedia'], th: ['utrikes', 'ekonomi'], icon: '\u{1F4FB}', t: 'LÅT PROPAGANDAN VÄNDA DET TILL EN SEGER', tip: 'Det var egentligen en triumf. Det står i alla tidningar, så det måste vara sant.', temp: { ideopower: 3, approval: 1 }, rel: -1 },
  { need: ['overvakning'], th: ['oro', 'brott', 'skandal'], icon: '\u{1F4F9}', t: 'LÅT ÖVERVAKNINGEN HITTA DE SKYLDIGA', tip: 'Kamerorna och listorna vet redan vem det var.', cost: { pp: 2 }, temp: { safety: 3, unrest: -3, freedom: -2 }, griev: 2, kind: 'frihet' },
  { need: ['protestforbud'], th: ['oro'], icon: '\u{1F6AB}', t: 'ARRANGERA EN STÖDDEMONSTRATION I STÄLLET', tip: 'Bussar kör dit glada anhängare med flaggor. Den andra demonstrationen syns inte bredvid.', cost: { money: 5, pp: 2 }, temp: { approval: 1, ideopower: 2, unrest: -2 } },
  { need: ['hardaStraff'], th: ['brott'], icon: '\u{2696}\u{FE0F}', t: 'STATUERA ETT EXEMPEL', tip: 'Domen blir så hård att alla hör talas om den. Brotten minskar ett tag, och omvärlden tittar.', temp: { safety: 3, freedom: -1 }, rel: -3 },
  // ===== KRIG, RIKEDOM, FATTIGDOM =====
  { need: ['krig'], th: ['*'], icon: '\u{1FA96}', t: 'DET FÅR VÄNTA — VI ÄR I KRIG', tip: 'Allt går till fronten. Folket förstår, ett tag.', temp: { readiness: 2, approval: -1 }, griev: 2, kind: 'forsvar' },
  { need: ['rik'], th: ['*'], icon: '\u{1F4B0}', t: 'LÖS DET MED EN STOR CHECK', tip: 'Statskassan är full. Ett problem som går att köpa bort är inget problem.', costMpd: 8, temp: { approval: 2, stability: 1, unrest: -2 } },
  { need: ['fattig'], th: ['ekonomi', 'vard', 'skola', 'vardag', 'katastrof'], icon: '\u{1F64B}', t: 'BE OMVÄRLDEN OM BISTÅND', tip: 'Andra länder hjälper till. Det är förödmjukande, men det fungerar.', res: { money: 12 }, temp: { ideopower: -2 }, rel: 2 },
];

// val som bara passar vissa statsskick (texten avgör): gömda i fel land om valet inte själv har demo-/ideo-gränser
const ONLY_FREE = /NYVAL|FOLKOMRÖST|RIKSDAG|PARLAMENT|OBEROENDE UTREDNING|LÅT DOMSTOLEN|HÖGSTA DOMSTOL|KONSTITUTIONSUTSKOTT|FRIA VAL|LÅT VÄLJARNA/;
const ONLY_HARD = /SKINGRA MED VÅLD|STÄNG NER TIDNINGEN|STÄNG TIDNINGEN|FÄNGSLA|HEMLIGA POLIS|SÄKERHETSPOLIS|STORMA |CENSURERA|MÖRKLÄGG|FÖRBJUD STREJKEN|FÖRBJUD TIDNINGEN|SPÄRRA IN|UTEGÅNGSFÖRBUD/;
const free = (ch) => !ch.cost || !Object.values(ch.cost).some((v) => v > 0);

// shapeChoices(ev, c, r) → nya val (en kopia). mpd = dagsinkomsten för belopp efter rikets storlek.
export function shapeChoices(ev, c, r = Math.random, opt = {}) {
  if (!ev?.choices?.length) return ev?.choices || [];
  const tags = regimeTags(c), demo = c?.demo ?? 5;
  let list = ev.choices.slice();
  // 1. grinden
  const bad = (ch) => !ch.demo && !ch.ideo && !ch.regime && (
    (demo < 3.5 && ONLY_FREE.test(ch.text || '')) || (demo >= 7.5 && ONLY_HARD.test(ch.text || '')));
  const kept = list.filter((ch) => !bad(ch));
  if (kept.length >= 2 && kept.some(free)) list = kept;
  // 2. statsskickets val
  // 5.40 (Carl 12-21: «på varje minister händelse … får ingen ha samma val … valen måste ha med saken att göra»):
  // ministrarnas, familjens och följdernas händelser har bara sina egna val. Övriga händelser får högst ett val ur
  // VAL, bara när händelsen har ett tydligt tema (inte «vardag»), aldrig de allmänna valen för alla teman ('*'), och
  // aldrig ett val som visats de senaste 30 minuterna (opt.recent / opt.mark).
  const th = eventThemes(ev);
  if (th.has('minister') || th.has('familj') || ev.min || ev.fam || ev.fallout || /^(ex_|fam|min_|ung_|kon_|sab_|mf_)/.test(ev.id || '')) return list;
  th.delete('vardag');
  if (!th.size) return list;
  const fits = VAL.filter((v) => v.need.some((n) => tags.has(n)) && !v.th.includes('*') && v.th.some((x) => th.has(x))
    && !list.some((ch) => ch.text === v.t) && !opt.recent?.('v' + VAL.indexOf(v))
    && (!v.minLedig && !v.minHumor || th.has('minister') && ev.choices.some((ch) => ch.minAvgang || ch.minHumor || ch.minLedig || ch.minXp)));
  if (!fits.length) return list;
  // de mest särskilda först (ett val för ett tema slår ett för alla teman), och sedan slumpen
  const pool = fits.map((v) => ({ v, w: (v.th.includes('*') ? 0.5 : 1.5) * (0.5 + r()) })).sort((a, b) => b.w - a.w);
  const want = 1;
  const room = Math.max(1, 6 - list.length);
  const mpd = c?.mpd || 10;
  for (const { v } of pool.slice(0, Math.min(want, room))) {
    const ch = { text: `${v.icon} ${v.t}`, tip: v.tip, regime: true, vars: ev.choices[0]?.vars };   // vars: ministern, barnet … som händelsen handlar om
    for (const k of ['cost', 'res', 'temp', 'perm', 'griev', 'kind', 'rel', 'minHumor', 'minLedig']) if (v[k] != null) ch[k] = typeof v[k] === 'object' ? { ...v[k] } : v[k];
    // belopp följer rikets storlek (som händelsernas egna)
    const scale = Math.max(1, mpd / 30);
    if (ch.cost?.money) ch.cost.money = Math.round(ch.cost.money * scale);
    if (ch.res?.money) ch.res.money = Math.round(ch.res.money * scale);
    if (v.costMpd) ch.cost = { ...(ch.cost || {}), money: Math.round(mpd * v.costMpd) };
    if (v.risk) {
      // ett chansval: går det bra blir det bättre, annars sämre (samma form som händelsernas risk)
      ch.risk = { chance: v.risk, win: { text: 'Det gick bra — du vann folket.', temp: { approval: 4, unrest: -2 } },
        lose: { text: 'Det gick dåligt — klippen går runt på nätet.', temp: { approval: -4, unrest: 2 } } };
      ch.risk.win.vars = ch.risk.lose.vars = ch.vars;
      delete ch.temp;
    }
    opt.mark?.('v' + VAL.indexOf(v));
    list.push(ch);
  }
  return list;
}
export const REGIME_VAL_COUNT = VAL.length;
