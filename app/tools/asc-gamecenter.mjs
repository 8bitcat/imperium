// Game Center för Imperium via App Store Connect API (bonusregel 12, Carl 2026-12-14). Mönster: asc-event.mjs.
// Nyckeln (94H7H2CY53, App Manager) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-gamecenter.mjs forutsattning     App ID:t har GAME_CENTER? App Store-profilen har entitlementen?
//   node app/tools/asc-gamecenter.mjs lage              Game Center, topplistorna och prestationerna
//   node app/tools/asc-gamecenter.mjs skapa             slå på Game Center och skapa/uppdatera topplistor, prestationer, texter
//   node app/tools/asc-gamecenter.mjs bilder [mapp]     prestationsbilderna (<id>.png 1024×1024, standard app/store/gamecenter,
//                                                       ritade av gamecenter-bilder.py); klara hoppas över, --om byter alla
//   node app/tools/asc-gamecenter.mjs bytbilder         byter bilden på prestationer som redan är ute: en ny version per prestation
//                                                       (den släppta rörs inte förrän Apple godkänt); kan avbrytas och köras om
//   node app/tools/asc-gamecenter.mjs inskick <version> lägger prestationernas nya versioner i samma inskick som appversionen
//                                                       (skickar inte; det gör asc-app.mjs skicka)
//   node app/tools/asc-gamecenter.mjs koppla <version>  Game Center på appversionen + topplistor/prestationer med i inskicket
// Id:na här och i app/www-app/gamecenter.js måste vara samma. Ett vendorIdentifier kan aldrig återanvändas efter att det
// tagits bort hos Apple – byt aldrig namn på dem.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6840295031', BUNDLE = 'io.eightbitcat.imperium';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n - 60, exp: n + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body, forsok = 0) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 429 && forsok < 240) { await new Promise((ok) => setTimeout(ok, 60000 + Math.random() * 30000)); return call(method, p, body, forsok + 1); }   // timkvoten delas av alla sessioner: vänta ut den
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); return true; } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; return false; } };

// appens språk i App Store Connect (es-MX har samma texter som es-ES)
const LOC = { sv: 'sv', en: 'en-US', es: 'es-ES', mx: 'es-MX', de: 'de-DE', fr: 'fr-FR', pl: 'pl', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', id: 'id', tr: 'tr', vi: 'vi', ar: 'ar-SA' };
const SPRAK = ['sv', 'en', 'es', 'de', 'fr', 'it', 'pt', 'pl', 'nl', 'nb', 'da', 'tr', 'id', 'vi', 'ar'];

// ---------- prestationerna: [titel, beskrivning] per språk (samma text före och efter) ----------
const LAND = {
  sv: (n) => [`${n} länder`, `Ha ${n} erövrade länder i ditt rike.`],
  en: (n) => [`${n} Nations`, `Hold ${n} conquered countries in your empire.`],
  es: (n) => [`${n} naciones`, `Ten ${n} países conquistados en tu imperio.`],
  de: (n) => [`${n} Nationen`, `Halte ${n} eroberte Länder in deinem Reich.`],
  fr: (n) => [`${n} nations`, `Possède ${n} pays conquis dans ton empire.`],
  it: (n) => [`${n} nazioni`, `Possiedi ${n} paesi conquistati nel tuo impero.`],
  pt: (n) => [`${n} nações`, `Tenha ${n} países conquistados no seu império.`],
  pl: (n) => [`${n} narodów`, `Miej ${n} podbitych krajów w swoim imperium.`],
  nl: (n) => [`${n} naties`, `Heb ${n} veroverde landen in je rijk.`],
  nb: (n) => [`${n} nasjoner`, `Ha ${n} erobrede land i riket ditt.`],
  da: (n) => [`${n} nationer`, `Hav ${n} erobrede lande i dit rige.`],
  tr: (n) => [`${n} ulus`, `İmparatorluğunda ${n} fethedilmiş ülke olsun.`],
  id: (n) => [`${n} bangsa`, `Miliki ${n} negara taklukan di kekaisaranmu.`],
  vi: (n) => [`${n} quốc gia`, `Sở hữu ${n} quốc gia đã chinh phục trong đế chế.`],
  ar: (n) => [`الفتوحات: ${n}`, `امتلك ${n} من الدول المفتوحة في إمبراطوريتك.`],
};
const VARLDSMAKT = { sv: 'Världsmakt', en: 'World Power', es: 'Potencia mundial', de: 'Weltmacht', fr: 'Puissance mondiale', it: 'Potenza mondiale', pt: 'Potência mundial', pl: 'Mocarstwo światowe', nl: 'Wereldmacht', nb: 'Verdensmakt', da: 'Verdensmagt', tr: 'Dünya gücü', id: 'Kekuatan dunia', vi: 'Cường quốc thế giới', ar: 'قوة عالمية' };
const landPrest = (n, titel) => Object.fromEntries(SPRAK.map((l) => { const [t, d] = LAND[l](n); return [l, [titel?.[l] || t, d]]; }));

export const PRESTATIONER = [
  { id: 'imperium.ach.forsta_landet', ref: 'Första erövringen', poang: 10, text: {
    sv: ['Första erövringen', 'Erövra ditt första land.'], en: ['First Conquest', 'Conquer your first country.'],
    es: ['Primera conquista', 'Conquista tu primer país.'], de: ['Erste Eroberung', 'Erobere dein erstes Land.'],
    fr: ['Première conquête', 'Conquiers ton premier pays.'], it: ['Prima conquista', 'Conquista il tuo primo paese.'],
    pt: ['Primeira conquista', 'Conquiste seu primeiro país.'], pl: ['Pierwszy podbój', 'Podbij swój pierwszy kraj.'],
    nl: ['Eerste verovering', 'Verover je eerste land.'], nb: ['Første erobring', 'Erobre ditt første land.'],
    da: ['Første erobring', 'Erobr dit første land.'], tr: ['İlk fetih', 'İlk ülkeni fethet.'],
    id: ['Penaklukan pertama', 'Taklukkan negara pertamamu.'], vi: ['Cuộc chinh phục đầu tiên', 'Chinh phục quốc gia đầu tiên của bạn.'],
    ar: ['الفتح الأول', 'افتح أول دولة لك.'] } },
  { id: 'imperium.ach.land_5', ref: '5 länder', poang: 20, text: landPrest(5) },
  { id: 'imperium.ach.land_10', ref: '10 länder', poang: 40, text: landPrest(10) },
  { id: 'imperium.ach.land_25', ref: 'Världsmakt (25 länder)', poang: 80, text: landPrest(25, VARLDSMAKT) },
  { id: 'imperium.ach.europa', ref: 'Herre över Europa', poang: 100, text: {
    sv: ['Herre över Europa', 'Lägg alla länder i Europa under ditt rike (utom Ryssland).'],
    en: ['Master of Europe', 'Bring every country in Europe under your rule (Russia excluded).'],
    es: ['Señor de Europa', 'Pon todos los países de Europa bajo tu dominio (sin Rusia).'],
    de: ['Herr über Europa', 'Bringe jedes Land Europas unter deine Herrschaft (ohne Russland).'],
    fr: ["Maître de l'Europe", "Place tous les pays d'Europe sous ton règne (hors Russie)."],
    it: ["Signore d'Europa", "Porta ogni paese d'Europa sotto il tuo dominio (Russia esclusa)."],
    pt: ['Senhor da Europa', 'Coloque todos os países da Europa sob seu domínio (sem a Rússia).'],
    pl: ['Władca Europy', 'Podporządkuj sobie wszystkie kraje Europy (bez Rosji).'],
    nl: ['Heerser over Europa', 'Breng elk land van Europa onder je heerschappij (zonder Rusland).'],
    nb: ['Herre over Europa', 'Legg alle land i Europa under ditt styre (unntatt Russland).'],
    da: ['Herre over Europa', 'Læg alle lande i Europa under dit styre (undtagen Rusland).'],
    tr: ["Avrupa'nın efendisi", "Avrupa'daki tüm ülkeleri yönetimin altına al (Rusya hariç)."],
    id: ['Penguasa Eropa', 'Kuasai semua negara di Eropa (kecuali Rusia).'],
    vi: ['Bá chủ châu Âu', 'Đặt mọi quốc gia châu Âu dưới quyền cai trị của bạn (trừ Nga).'],
    ar: ['سيد أوروبا', 'ضع كل دول أوروبا تحت حكمك (باستثناء روسيا).'] } },
  { id: 'imperium.ach.ar_1', ref: 'Ett år vid makten', poang: 10, text: {
    sv: ['Ett år vid makten', 'Styr ditt rike i ett år.'], en: ['One Year in Power', 'Rule your empire for a year.'],
    es: ['Un año en el poder', 'Gobierna tu imperio durante un año.'], de: ['Ein Jahr an der Macht', 'Regiere dein Reich ein Jahr lang.'],
    fr: ['Un an au pouvoir', 'Gouverne ton empire pendant un an.'], it: ['Un anno al potere', 'Governa il tuo impero per un anno.'],
    pt: ['Um ano no poder', 'Governe seu império por um ano.'], pl: ['Rok u władzy', 'Rządź swoim imperium przez rok.'],
    nl: ['Een jaar aan de macht', 'Regeer je rijk een jaar lang.'], nb: ['Ett år ved makten', 'Styr riket ditt i ett år.'],
    da: ['Et år ved magten', 'Styr dit rige i et år.'], tr: ['İktidarda bir yıl', 'İmparatorluğunu bir yıl yönet.'],
    id: ['Setahun berkuasa', 'Pimpin kekaisaranmu selama setahun.'], vi: ['Một năm cầm quyền', 'Cai trị đế chế của bạn trong một năm.'],
    ar: ['عام في السلطة', 'احكم إمبراطوريتك لمدة عام.'] } },
  { id: 'imperium.ach.ar_10', ref: '10 år vid makten', poang: 80, text: {
    sv: ['10 år vid makten', 'Styr ditt rike i 10 år.'], en: ['10 Years in Power', 'Rule your empire for 10 years.'],
    es: ['10 años en el poder', 'Gobierna tu imperio durante 10 años.'], de: ['10 Jahre an der Macht', 'Regiere dein Reich 10 Jahre lang.'],
    fr: ['10 ans au pouvoir', 'Gouverne ton empire pendant 10 ans.'], it: ['10 anni al potere', 'Governa il tuo impero per 10 anni.'],
    pt: ['10 anos no poder', 'Governe seu império por 10 anos.'], pl: ['10 lat u władzy', 'Rządź swoim imperium przez 10 lat.'],
    nl: ['10 jaar aan de macht', 'Regeer je rijk 10 jaar lang.'], nb: ['10 år ved makten', 'Styr riket ditt i 10 år.'],
    da: ['10 år ved magten', 'Styr dit rige i 10 år.'], tr: ['İktidarda 10 yıl', 'İmparatorluğunu 10 yıl yönet.'],
    id: ['10 tahun berkuasa', 'Pimpin kekaisaranmu selama 10 tahun.'], vi: ['10 năm cầm quyền', 'Cai trị đế chế của bạn trong 10 năm.'],
    ar: ['عشر سنوات في السلطة', 'احكم إمبراطوريتك لمدة عشر سنوات.'] } },
  { id: 'imperium.ach.forskning_10', ref: 'Forskarnation', poang: 30, text: {
    sv: ['Forskarnation', 'Forska fram tio nivåer i forskningsträdet.'], en: ['Nation of Science', 'Research ten levels in the research tree.'],
    es: ['Nación de ciencia', 'Investiga diez niveles del árbol de investigación.'], de: ['Nation der Forschung', 'Erforsche zehn Stufen im Forschungsbaum.'],
    fr: ['Nation savante', "Recherche dix niveaux dans l'arbre de recherche."], it: ['Nazione della scienza', "Ricerca dieci livelli nell'albero della ricerca."],
    pt: ['Nação da ciência', 'Pesquise dez níveis na árvore de pesquisa.'], pl: ['Naród nauki', 'Zbadaj dziesięć poziomów w drzewie badań.'],
    nl: ['Natie van wetenschap', 'Onderzoek tien niveaus in de onderzoeksboom.'], nb: ['Forskernasjon', 'Forsk frem ti nivåer i forskningstreet.'],
    da: ['Forskernation', 'Forsk ti niveauer frem i forskningstræet.'], tr: ['Bilim ulusu', 'Araştırma ağacında on seviye araştır.'],
    id: ['Bangsa ilmuwan', 'Teliti sepuluh tingkat di pohon riset.'], vi: ['Quốc gia khoa học', 'Nghiên cứu mười cấp trong cây nghiên cứu.'],
    ar: ['أمة العلم', 'ابحث عشرة مستويات في شجرة البحث.'] } },
  { id: 'imperium.ach.lagar_10', ref: 'Lagstiftaren', poang: 30, text: {
    sv: ['Lagstiftaren', 'Ändra tio lagar i samma rike.'], en: ['The Lawmaker', 'Change ten laws in one empire.'],
    es: ['El legislador', 'Cambia diez leyes en un mismo imperio.'], de: ['Der Gesetzgeber', 'Ändere zehn Gesetze im selben Reich.'],
    fr: ['Le législateur', 'Change dix lois dans un même empire.'], it: ['Il legislatore', 'Cambia dieci leggi nello stesso impero.'],
    pt: ['O legislador', 'Mude dez leis no mesmo império.'], pl: ['Prawodawca', 'Zmień dziesięć praw w jednym imperium.'],
    nl: ['De wetgever', 'Wijzig tien wetten in hetzelfde rijk.'], nb: ['Lovgiveren', 'Endre ti lover i samme rike.'],
    da: ['Lovgiveren', 'Ændr ti love i samme rige.'], tr: ['Yasa koyucu', 'Aynı imparatorlukta on yasayı değiştir.'],
    id: ['Sang pembuat hukum', 'Ubah sepuluh hukum dalam satu kekaisaran.'], vi: ['Nhà lập pháp', 'Thay đổi mười đạo luật trong cùng một đế chế.'],
    ar: ['المشرّع', 'غيّر عشرة قوانين في الإمبراطورية نفسها.'] } },
  { id: 'imperium.ach.byggnader_25', ref: 'Byggherren', poang: 40, text: {
    sv: ['Byggherren', 'Ha 25 byggnader i dina städer.'], en: ['Master Builder', 'Have 25 buildings in your cities.'],
    es: ['Gran constructor', 'Ten 25 edificios en tus ciudades.'], de: ['Baumeister', 'Habe 25 Gebäude in deinen Städten.'],
    fr: ['Grand bâtisseur', 'Possède 25 bâtiments dans tes villes.'], it: ['Gran costruttore', 'Possiedi 25 edifici nelle tue città.'],
    pt: ['Mestre construtor', 'Tenha 25 edifícios em suas cidades.'], pl: ['Mistrz budowy', 'Miej 25 budynków w swoich miastach.'],
    nl: ['Bouwmeester', 'Heb 25 gebouwen in je steden.'], nb: ['Byggherren', 'Ha 25 bygninger i byene dine.'],
    da: ['Bygherren', 'Hav 25 bygninger i dine byer.'], tr: ['Usta inşaatçı', 'Şehirlerinde 25 bina olsun.'],
    id: ['Ahli bangunan', 'Miliki 25 bangunan di kota-kotamu.'], vi: ['Bậc thầy xây dựng', 'Sở hữu 25 công trình trong các thành phố.'],
    ar: ['البنّاء الأكبر', 'امتلك 25 مبنى في مدنك.'] } },
  { id: 'imperium.ach.svit_7', ref: 'En vecka i rad', poang: 20, text: {
    sv: ['En vecka i rad', 'Öppna Imperium sju dagar i rad.'], en: ['A Week in a Row', 'Open Imperium seven days in a row.'],
    es: ['Una semana seguida', 'Abre Imperium siete días seguidos.'], de: ['Eine Woche am Stück', 'Öffne Imperium sieben Tage in Folge.'],
    fr: ["Une semaine d'affilée", "Ouvre Imperium sept jours d'affilée."], it: ['Una settimana di fila', 'Apri Imperium sette giorni di fila.'],
    pt: ['Uma semana seguida', 'Abra o Imperium sete dias seguidos.'], pl: ['Tydzień z rzędu', 'Otwieraj Imperium siedem dni z rzędu.'],
    nl: ['Een week op rij', 'Open Imperium zeven dagen op rij.'], nb: ['En uke på rad', 'Åpne Imperium sju dager på rad.'],
    da: ['En uge i træk', 'Åbn Imperium syv dage i træk.'], tr: ['Bir hafta üst üste', "Imperium'u yedi gün üst üste aç."],
    id: ['Seminggu berturut-turut', 'Buka Imperium tujuh hari berturut-turut.'], vi: ['Một tuần liên tiếp', 'Mở Imperium bảy ngày liên tiếp.'],
    ar: ['أسبوع متواصل', 'افتح إمبريوم سبعة أيام متتالية.'] } },
  { id: 'imperium.ach.svit_30', ref: 'En månad i rad', poang: 60, text: {
    sv: ['En månad i rad', 'Öppna Imperium 30 dagar i rad.'], en: ['A Month in a Row', 'Open Imperium 30 days in a row.'],
    es: ['Un mes seguido', 'Abre Imperium 30 días seguidos.'], de: ['Ein Monat am Stück', 'Öffne Imperium 30 Tage in Folge.'],
    fr: ["Un mois d'affilée", "Ouvre Imperium 30 jours d'affilée."], it: ['Un mese di fila', 'Apri Imperium 30 giorni di fila.'],
    pt: ['Um mês seguido', 'Abra o Imperium 30 dias seguidos.'], pl: ['Miesiąc z rzędu', 'Otwieraj Imperium 30 dni z rzędu.'],
    nl: ['Een maand op rij', 'Open Imperium 30 dagen op rij.'], nb: ['En måned på rad', 'Åpne Imperium 30 dager på rad.'],
    da: ['En måned i træk', 'Åbn Imperium 30 dage i træk.'], tr: ['Bir ay üst üste', "Imperium'u 30 gün üst üste aç."],
    id: ['Sebulan berturut-turut', 'Buka Imperium 30 hari berturut-turut.'], vi: ['Một tháng liên tiếp', 'Mở Imperium 30 ngày liên tiếp.'],
    ar: ['شهر متواصل', 'افتح إمبريوم 30 يومًا متتاليًا.'] } },
  { id: 'imperium.ach.julfreden', ref: 'Julfreden (tolv julgåvor)', poang: 50, text: {
    sv: ['Julfreden', 'Hämta alla tolv julgåvor under julhändelsen.'], en: ['The Christmas Truce', 'Collect all twelve Christmas gifts during the holiday event.'],
    es: ['La tregua de Navidad', 'Recoge los doce regalos de Navidad durante el evento.'], de: ['Der Weihnachtsfrieden', 'Hole alle zwölf Weihnachtsgeschenke während des Events ab.'],
    fr: ['La trêve de Noël', "Récupère les douze cadeaux de Noël pendant l'événement."], it: ['La tregua di Natale', "Raccogli tutti i dodici regali di Natale durante l'evento."],
    pt: ['A trégua de Natal', 'Pegue os doze presentes de Natal durante o evento.'], pl: ['Rozejm świąteczny', 'Odbierz wszystkie dwanaście prezentów podczas wydarzenia.'],
    nl: ['Het kerstbestand', 'Haal alle twaalf kerstcadeaus op tijdens het evenement.'], nb: ['Julefreden', 'Hent alle tolv julegavene under julearrangementet.'],
    da: ['Julefreden', 'Hent alle tolv julegaver under julebegivenheden.'], tr: ['Noel ateşkesi', 'Etkinlik boyunca on iki Noel hediyesinin hepsini al.'],
    id: ['Gencatan Natal', 'Ambil kedua belas hadiah Natal selama acara.'], vi: ['Hưu chiến Giáng sinh', 'Nhận đủ mười hai món quà Giáng sinh trong sự kiện.'],
    ar: ['هدنة عيد الميلاد', 'اجمع هدايا عيد الميلاد الاثنتي عشرة خلال الحدث.'] } },
  // 1.6 UTBYGGNADEN (Kontrolltornet «Expandera allt» 12-14): Venus, Vesperhovet och relikerna
  { id: 'imperium.ach.venus_landning', ref: 'Landat på Venus', poang: 30, text: {
    sv: ['Landat på Venus', 'Vinn en landning på Venus.'], en: ['Touchdown on Venus', 'Win a landing on Venus.'],
    es: ['Aterrizaje en Venus', 'Gana un aterrizaje en Venus.'], de: ['Landung auf der Venus', 'Gewinne eine Landung auf der Venus.'],
    fr: ['Atterrissage sur Vénus', 'Remporte un atterrissage sur Vénus.'], it: ['Atterraggio su Venere', 'Vinci uno sbarco su Venere.'],
    pt: ['Pouso em Vênus', 'Vença um pouso em Vênus.'], pl: ['Lądowanie na Wenus', 'Wygraj lądowanie na Wenus.'],
    nl: ['Landing op Venus', 'Win een landing op Venus.'], nb: ['Landet på Venus', 'Vinn en landing på Venus.'],
    da: ['Landet på Venus', 'Vind en landing på Venus.'], tr: ["Venüs'e iniş", "Venüs'te bir çıkarmayı kazan."],
    id: ['Mendarat di Venus', 'Menangkan pendaratan di Venus.'], vi: ['Đổ bộ lên Sao Kim', 'Thắng một trận đổ bộ lên Sao Kim.'],
    ar: ['الهبوط على الزهرة', 'انتصر في عملية هبوط على الزهرة.'] } },
  { id: 'imperium.ach.vesper_besegrad', ref: 'Molntronen faller', poang: 80, text: {
    sv: ['Molntronen faller', 'Ta Molntronen på Maxwell Montes och besegra Vesperhovet.'], en: ['The Cloud Throne Falls', 'Take the Cloud Throne on Maxwell Montes and defeat the Vesper Court.'],
    es: ['Cae el Trono de Nubes', 'Toma el Trono de Nubes en Maxwell Montes y derrota a la Corte Vésper.'], de: ['Der Wolkenthron fällt', 'Erobere den Wolkenthron auf Maxwell Montes und besiege den Vesperhof.'],
    fr: ['Le Trône des nuées tombe', 'Prends le Trône des nuées sur Maxwell Montes et vaincs la Cour de Vesper.'], it: ['Cade il Trono delle Nubi', 'Conquista il Trono delle Nubi su Maxwell Montes e sconfiggi la Corte di Vesper.'],
    pt: ['O Trono das Nuvens cai', 'Tome o Trono das Nuvens em Maxwell Montes e derrote a Corte Vésper.'], pl: ['Upadek Tronu Chmur', 'Zdobądź Tron Chmur na Maxwell Montes i pokonaj Dwór Vesper.'],
    nl: ['De Wolkentroon valt', 'Neem de Wolkentroon op Maxwell Montes in en versla het Vesperhof.'], nb: ['Skytronen faller', 'Ta Skytronen på Maxwell Montes og beseir Vesperhoffet.'],
    da: ['Skytronen falder', 'Indtag Skytronen på Maxwell Montes og besejr Vesperhoffet.'], tr: ['Bulut Tahtı düşüyor', "Maxwell Montes'teki Bulut Tahtı'nı al ve Vesper Sarayı'nı yen."],
    id: ['Takhta Awan jatuh', 'Rebut Takhta Awan di Maxwell Montes dan kalahkan Istana Vesper.'], vi: ['Ngai Mây sụp đổ', 'Chiếm Ngai Mây trên Maxwell Montes và đánh bại Triều Vesper.'],
    ar: ['سقوط عرش السحاب', 'استولِ على عرش السحاب في جبال ماكسويل واهزم بلاط فسبر.'] } },
  { id: 'imperium.ach.tre_arter', ref: 'Tre världar, tre arter', poang: 100, text: {
    sv: ['Tre världar, tre arter', 'Besegra arterna på månen, Mars och Venus.'], en: ['Three Worlds, Three Species', 'Defeat the alien species on the Moon, Mars and Venus.'],
    es: ['Tres mundos, tres especies', 'Derrota a las especies de la Luna, Marte y Venus.'], de: ['Drei Welten, drei Arten', 'Besiege die Arten auf Mond, Mars und Venus.'],
    fr: ['Trois mondes, trois espèces', 'Vaincs les espèces de la Lune, de Mars et de Vénus.'], it: ['Tre mondi, tre specie', 'Sconfiggi le specie della Luna, di Marte e di Venere.'],
    pt: ['Três mundos, três espécies', 'Derrote as espécies da Lua, de Marte e de Vênus.'], pl: ['Trzy światy, trzy gatunki', 'Pokonaj obce gatunki na Księżycu, Marsie i Wenus.'],
    nl: ['Drie werelden, drie soorten', 'Versla de soorten op de maan, Mars en Venus.'], nb: ['Tre verdener, tre arter', 'Beseir artene på månen, Mars og Venus.'],
    da: ['Tre verdener, tre arter', 'Besejr arterne på Månen, Mars og Venus.'], tr: ['Üç dünya, üç tür', "Ay, Mars ve Venüs'teki türleri yen."],
    id: ['Tiga dunia, tiga spesies', 'Kalahkan spesies di Bulan, Mars, dan Venus.'], vi: ['Ba thế giới, ba giống loài', 'Đánh bại các giống loài trên Mặt Trăng, Sao Hỏa và Sao Kim.'],
    ar: ['ثلاثة عوالم وثلاثة أجناس', 'اهزم الأجناس الفضائية على القمر والمريخ والزهرة.'] } },
  { id: 'imperium.ach.relik_forsta', ref: 'Första reliken', poang: 15, text: {
    sv: ['Första reliken', 'Hitta en relik i rymden.'], en: ['First Relic', 'Find a relic in space.'],
    es: ['Primera reliquia', 'Encuentra una reliquia en el espacio.'], de: ['Erstes Relikt', 'Finde ein Relikt im Weltraum.'],
    fr: ['Première relique', "Trouve une relique dans l'espace."], it: ['Prima reliquia', 'Trova una reliquia nello spazio.'],
    pt: ['Primeira relíquia', 'Encontre uma relíquia no espaço.'], pl: ['Pierwszy relikt', 'Znajdź relikt w kosmosie.'],
    nl: ['Eerste relikwie', 'Vind een relikwie in de ruimte.'], nb: ['Første relikvie', 'Finn en relikvie i verdensrommet.'],
    da: ['Første relikvie', 'Find en relikvie i rummet.'], tr: ['İlk kalıntı', 'Uzayda bir kalıntı bul.'],
    id: ['Relik pertama', 'Temukan sebuah relik di luar angkasa.'], vi: ['Thánh tích đầu tiên', 'Tìm một thánh tích ngoài không gian.'],
    ar: ['الأثر الأول', 'اعثر على أثر في الفضاء.'] } },
  { id: 'imperium.ach.reliker_alla', ref: 'Relikernas väktare (alla 12)', poang: 80, text: {
    sv: ['Relikernas väktare', 'Samla alla tolv reliker på månen, Mars och Venus.'], en: ['Keeper of the Relics', 'Collect all twelve relics on the Moon, Mars and Venus.'],
    es: ['Guardián de las reliquias', 'Reúne las doce reliquias de la Luna, Marte y Venus.'], de: ['Hüter der Relikte', 'Sammle alle zwölf Relikte auf Mond, Mars und Venus.'],
    fr: ['Gardien des reliques', 'Rassemble les douze reliques de la Lune, de Mars et de Vénus.'], it: ['Custode delle reliquie', 'Raccogli tutte le dodici reliquie su Luna, Marte e Venere.'],
    pt: ['Guardião das relíquias', 'Reúna as doze relíquias da Lua, de Marte e de Vênus.'], pl: ['Strażnik reliktów', 'Zbierz wszystkie dwanaście reliktów na Księżycu, Marsie i Wenus.'],
    nl: ['Hoeder van de relikwieën', 'Verzamel alle twaalf relikwieën op de maan, Mars en Venus.'], nb: ['Relikvienes vokter', 'Samle alle tolv relikviene på månen, Mars og Venus.'],
    da: ['Relikviernes vogter', 'Saml alle tolv relikvier på Månen, Mars og Venus.'], tr: ['Kalıntıların bekçisi', "Ay, Mars ve Venüs'teki on iki kalıntının hepsini topla."],
    id: ['Penjaga relik', 'Kumpulkan kedua belas relik di Bulan, Mars, dan Venus.'], vi: ['Người giữ thánh tích', 'Thu thập đủ mười hai thánh tích trên Mặt Trăng, Sao Hỏa và Sao Kim.'],
    ar: ['حارس الآثار', 'اجمع الآثار الاثني عشر على القمر والمريخ والزهرة.'] } },
  { id: 'imperium.ach.hela_venus', ref: 'Hela Venus', poang: 60, text: {
    sv: ['Hela Venus', 'Ta alla 322 territorier på Venus.'], en: ['All of Venus', 'Hold all 322 territories on Venus.'],
    es: ['Todo Venus', 'Conquista los 322 territorios de Venus.'], de: ['Die ganze Venus', 'Halte alle 322 Gebiete auf der Venus.'],
    fr: ['Toute Vénus', 'Contrôle les 322 territoires de Vénus.'], it: ['Tutta Venere', 'Controlla tutti i 322 territori di Venere.'],
    pt: ['Vênus inteira', 'Domine os 322 territórios de Vênus.'], pl: ['Cała Wenus', 'Zajmij wszystkie 322 terytoria na Wenus.'],
    nl: ['Heel Venus', 'Bezit alle 322 gebieden op Venus.'], nb: ['Hele Venus', 'Hold alle 322 territorier på Venus.'],
    da: ['Hele Venus', 'Hold alle 322 territorier på Venus.'], tr: ["Venüs'ün tamamı", "Venüs'teki 322 bölgenin hepsini elinde tut."],
    id: ['Seluruh Venus', 'Kuasai ke-322 wilayah di Venus.'], vi: ['Toàn bộ Sao Kim', 'Nắm giữ cả 322 vùng lãnh thổ trên Sao Kim.'],
    ar: ['الزهرة كلها', 'سيطر على كل الأقاليم الـ322 على الزهرة.'] } },
];

// ---------- topplistorna: [namn, ändelse (många), ändelse (en)] ----------
export const TOPPLISTOR = [
  { id: 'imperium.lb.storsta_imperiet', ref: 'Största imperiet (länder)', text: {
    sv: ['Största imperiet', ' länder', ' land'], en: ['Largest Empire', ' countries', ' country'], es: ['Mayor imperio', ' países', ' país'],
    de: ['Größtes Reich', ' Länder', ' Land'], fr: ['Plus grand empire', ' pays', ' pays'], it: ['Impero più grande', ' paesi', ' paese'],
    pt: ['Maior império', ' países', ' país'], pl: ['Największe imperium', ' krajów', ' kraj'], nl: ['Grootste rijk', ' landen', ' land'],
    nb: ['Største rike', ' land', ' land'], da: ['Største rige', ' lande', ' land'], tr: ['En büyük imparatorluk', ' ülke', ' ülke'],
    id: ['Kekaisaran terbesar', ' negara', ' negara'], vi: ['Đế chế lớn nhất', ' quốc gia', ' quốc gia'], ar: ['أكبر إمبراطورية', ' دولة', ' دولة'] } },
  { id: 'imperium.lb.langsta_svit', ref: 'Längsta svit (dagar)', text: {
    sv: ['Längsta svit', ' dagar', ' dag'], en: ['Longest Streak', ' days', ' day'], es: ['Racha más larga', ' días', ' día'],
    de: ['Längste Serie', ' Tage', ' Tag'], fr: ['Plus longue série', ' jours', ' jour'], it: ['Serie più lunga', ' giorni', ' giorno'],
    pt: ['Maior sequência', ' dias', ' dia'], pl: ['Najdłuższa seria', ' dni', ' dzień'], nl: ['Langste reeks', ' dagen', ' dag'],
    nb: ['Lengste rekke', ' dager', ' dag'], da: ['Længste stime', ' dage', ' dag'], tr: ['En uzun seri', ' gün', ' gün'],
    id: ['Rentetan terpanjang', ' hari', ' hari'], vi: ['Chuỗi dài nhất', ' ngày', ' ngày'], ar: ['أطول سلسلة', ' يومًا', ' يوم'] } },
  { id: 'imperium.lb.ar_vid_makten', ref: 'Flest år vid makten', text: {
    sv: ['Flest år vid makten', ' år', ' år'], en: ['Most Years in Power', ' years', ' year'], es: ['Más años en el poder', ' años', ' año'],
    de: ['Längste Herrschaft', ' Jahre', ' Jahr'], fr: ['Plus long règne', ' ans', ' an'], it: ['Regno più lungo', ' anni', ' anno'],
    pt: ['Mais anos no poder', ' anos', ' ano'], pl: ['Najdłuższe rządy', ' lat', ' rok'], nl: ['Langste heerschappij', ' jaar', ' jaar'],
    nb: ['Flest år ved makten', ' år', ' år'], da: ['Flest år ved magten', ' år', ' år'], tr: ['En uzun iktidar', ' yıl', ' yıl'],
    id: ['Terlama berkuasa', ' tahun', ' tahun'], vi: ['Cầm quyền lâu nhất', ' năm', ' năm'], ar: ['أطول حكم', ' سنة', ' سنة'] } },
  // 1.6: flest territorier på månen, Mars och Venus tillsammans
  { id: 'imperium.lb.rymdriket', ref: 'Största rymdriket (territorier)', text: {
    sv: ['Största rymdriket', ' territorier', ' territorium'], en: ['Largest Space Empire', ' territories', ' territory'], es: ['Mayor imperio espacial', ' territorios', ' territorio'],
    de: ['Größtes Weltraumreich', ' Gebiete', ' Gebiet'], fr: ['Plus grand empire spatial', ' territoires', ' territoire'], it: ['Impero spaziale più grande', ' territori', ' territorio'],
    pt: ['Maior império espacial', ' territórios', ' território'], pl: ['Największe imperium kosmiczne', ' terytoriów', ' terytorium'], nl: ['Grootste ruimterijk', ' gebieden', ' gebied'],
    nb: ['Største romrike', ' territorier', ' territorium'], da: ['Største rumrige', ' territorier', ' territorium'], tr: ['En büyük uzay imparatorluğu', ' bölge', ' bölge'],
    id: ['Kekaisaran antariksa terbesar', ' wilayah', ' wilayah'], vi: ['Đế chế vũ trụ lớn nhất', ' vùng', ' vùng'], ar: ['أكبر إمبراطورية فضائية', ' إقليمًا', ' إقليم'] } },
  // 1.6.3 (lobbyrapporten s6): flest länder i en publik värld med andra spelare
  { id: 'imperium.lb.flerspel_lander', ref: 'Flest länder i flerspel', text: {
    sv: ['Flest länder med andra', ' länder', ' land'], en: ['Most Countries Online', ' countries', ' country'], es: ['Más países en línea', ' países', ' país'],
    de: ['Meiste Länder online', ' Länder', ' Land'], fr: ['Plus de pays en ligne', ' pays', ' pays'], it: ['Più paesi online', ' paesi', ' paese'],
    pt: ['Mais países online', ' países', ' país'], pl: ['Najwięcej krajów online', ' krajów', ' kraj'], nl: ['Meeste landen online', ' landen', ' land'],
    nb: ['Flest land på nett', ' land', ' land'], da: ['Flest lande online', ' lande', ' land'], tr: ['Çevrimiçi en çok ülke', ' ülke', ' ülke'],
    id: ['Negara terbanyak daring', ' negara', ' negara'], vi: ['Nhiều quốc gia nhất online', ' quốc gia', ' quốc gia'], ar: ['أكثر الدول عبر الإنترنت', ' دولة', ' دولة'] } },
  // apprapporten s4 DAGENS KRIS (scenario.js): samma kris för alla varje dag, så topplistan börjar om varje dygn
  { id: 'io.eightbitcat.imperium.dagenskris', ref: 'Dagens kris (poäng)', upprepas: 'P1D', text: {
    sv: ['Dagens kris', ' poäng', ' poäng'], en: ['Daily Crisis', ' points', ' point'], es: ['Crisis del día', ' puntos', ' punto'],
    de: ['Krise des Tages', ' Punkte', ' Punkt'], fr: ['Crise du jour', ' points', ' point'], it: ['Crisi del giorno', ' punti', ' punto'],
    pt: ['Crise do dia', ' pontos', ' ponto'], pl: ['Kryzys dnia', ' punktów', ' punkt'], nl: ['Crisis van de dag', ' punten', ' punt'],
    nb: ['Dagens krise', ' poeng', ' poeng'], da: ['Dagens krise', ' point', ' point'], tr: ['Günün krizi', ' puan', ' puan'],
    id: ['Krisis hari ini', ' poin', ' poin'], vi: ['Khủng hoảng hôm nay', ' điểm', ' điểm'], ar: ['أزمة اليوم', ' نقطة', ' نقطة'] } },
  // imperium-guide s5: VECKOLIGAN – en topplista som börjar om varje måndag 00:00 UTC (samma vecka som vänservern räknar
  // ligorna i, server/src/index.js veckaAv). Poängen = länder × 100 + dagsinkomsten i 💰 (gamecenter.js veckoPoang).
  { id: 'imperium.lb.veckans_imperium', ref: 'Veckans imperium (poäng)', vecka: true, text: {
    sv: ['Veckans imperium', ' poäng', ' poäng'], en: ['Empire of the Week', ' points', ' point'], es: ['Imperio de la semana', ' puntos', ' punto'],
    de: ['Reich der Woche', ' Punkte', ' Punkt'], fr: ['Empire de la semaine', ' points', ' point'], it: ['Impero della settimana', ' punti', ' punto'],
    pt: ['Império da semana', ' pontos', ' ponto'], pl: ['Imperium tygodnia', ' punktów', ' punkt'], nl: ['Rijk van de week', ' punten', ' punt'],
    nb: ['Ukens imperium', ' poeng', ' poeng'], da: ['Ugens imperium', ' point', ' point'], tr: ['Haftanın imparatorluğu', ' puan', ' puan'],
    id: ['Kekaisaran minggu ini', ' poin', ' poin'], vi: ['Đế chế của tuần', ' điểm', ' điểm'], ar: ['إمبراطورية الأسبوع', ' نقطة', ' نقطة'] } },
];
// en återkommande topplista (vecka: true) börjar nästa måndag 00:00 UTC och upprepas var 7:e dag (P7D)
const nastaMandag = (t = Date.now()) => { const d = new Date(t); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + (((8 - d.getUTCDay()) % 7) || 7)); return d.toISOString().replace('.000Z', 'Z'); };
export const ATERKOMMANDE = () => ({ recurrenceStartDate: nastaMandag(), recurrenceDuration: 'PT168H', recurrenceRule: 'FREQ=DAILY;INTERVAL=7' });

// kontroller: alla språk, inga emojier, högst 100 poäng var och 1000 totalt
{
  let summa = 0;
  for (const p of [...PRESTATIONER, ...TOPPLISTOR]) {
    for (const l of SPRAK) if (!p.text[l]) throw new Error(`${p.id}: saknar ${l}`);
    if (/\p{Extended_Pictographic}/u.test(JSON.stringify(p.text))) throw new Error(`${p.id}: emojier`);
    for (const [l, [t]] of Object.entries(p.text)) if ([...t].length > 30) throw new Error(`${p.id} ${l}: titeln är ${[...t].length} tecken`);
    if (p.poang) { if (p.poang > 100) throw new Error(`${p.id}: över 100 poäng`); summa += p.poang; }
  }
  if (summa > 1000) throw new Error(`prestationerna har ${summa} poäng (högst 1000)`);
}
const texterPa = (p) => Object.entries(LOC).map(([k, locale]) => [locale, p.text[k === 'mx' ? 'es' : k]]);

async function detalj() {
  try { return (await get(`/v1/apps/${APP}/gameCenterDetail`)).data; } catch (e) { if (e.status === 404) return null; throw e; }
}

const OM = process.argv.includes('--om');
const [, , cmd, a1] = process.argv.filter((x) => x !== '--om');

if (cmd === 'forutsattning') {
  const bid = (await get(`/v1/bundleIds?filter[identifier]=${BUNDLE}&limit=5`)).data.find((b) => b.attributes.identifier === BUNDLE);
  const caps = await alla(`/v1/bundleIds/${bid.id}/bundleIdCapabilities`);
  console.log('förmågor på App ID:', caps.map((c) => c.attributes.capabilityType).join(', '));
  if (!caps.some((c) => c.attributes.capabilityType === 'GAME_CENTER')) {
    await steg('GAME_CENTER på App ID:t', async () => {
      await call('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'GAME_CENTER' }, relationships: { bundleId: rel('bundleIds', bid.id) } } });
      return 'påslagen';
    });
  }
  for (const p of await alla(`/v1/bundleIds/${bid.id}/profiles?limit=50`)) {
    if (p.attributes.profileType !== 'IOS_APP_STORE') continue;
    const inn = Buffer.from(p.attributes.profileContent, 'base64').toString('latin1');
    console.log(`profil ${p.attributes.name} ${p.attributes.profileState}: game-center ${inn.includes('com.apple.developer.game-center') ? 'JA' : 'NEJ'}, aps ${inn.includes('aps-environment') ? 'JA' : 'NEJ'}`);
  }
}

if (cmd === 'lage') {
  const d = await detalj();
  if (!d) { console.log('Game Center är inte påslaget för appen'); process.exit(0); }
  console.log('gameCenterDetail', d.id, JSON.stringify(d.attributes));
  for (const x of await alla(`/v1/gameCenterDetails/${d.id}/gameCenterLeaderboards?limit=200`)) console.log(' topplista', x.attributes.vendorIdentifier, x.id, x.attributes.referenceName);
  for (const x of await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`)) {
    const lok = await alla(`/v1/gameCenterAchievements/${x.id}/localizations?limit=50`);
    let bilder = 0;
    for (const l of lok) { try { const b = (await get(`/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`)).data; if (b?.attributes?.assetDeliveryState?.state === 'COMPLETE') bilder++; } catch { /* ingen */ } }
    console.log(' prestation', x.attributes.vendorIdentifier, x.id, `${x.attributes.points}p`, `${lok.length} språk, ${bilder} bilder klara`);
  }
}

if (cmd === 'skapa') {
  let d = await detalj();
  if (!d) {
    await steg('Game Center på appen', async () => {
      d = (await call('POST', '/v1/gameCenterDetails', { data: { type: 'gameCenterDetails', relationships: { app: rel('apps', APP) } } })).data;
      return d.id;
    });
  }
  if (!d) throw new Error('inget gameCenterDetail');
  const harLb = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterLeaderboards?limit=200`);
  for (const t of TOPPLISTOR) {
    let lb = harLb.find((x) => x.attributes.vendorIdentifier === t.id);
    const attrs = { referenceName: t.ref, defaultFormatter: 'INTEGER', submissionType: 'BEST_SCORE', scoreSortType: 'DESC', ...(t.vecka ? ATERKOMMANDE() : {}) };
    // en återkommande topplista (dagens kris): börjar om varje dygn från i morgon midnatt UTC (ej provkört mot API:t än)
    if (t.upprepas) { const d = new Date(); d.setUTCDate(d.getUTCDate() + 1); d.setUTCHours(0, 0, 0, 0); const dur = /T/.test(t.upprepas) ? t.upprepas : `PT${parseInt(t.upprepas.slice(1), 10) * 24}H`;   // Apple: «ISO 8601 duration with time components»
      Object.assign(attrs, { recurrenceStartDate: d.toISOString(), recurrenceDuration: dur, recurrenceRule: t.regel || (/^PT168H/.test(dur) ? 'FREQ=DAILY;INTERVAL=7' : 'FREQ=DAILY;INTERVAL=1') }); }
    await steg(`topplista ${t.id}`, async () => {
      if (lb) { await call('PATCH', `/v1/gameCenterLeaderboards/${lb.id}`, { data: { type: 'gameCenterLeaderboards', id: lb.id, attributes: { referenceName: t.ref } } }); return 'finns'; }
      lb = (await call('POST', '/v1/gameCenterLeaderboards', { data: { type: 'gameCenterLeaderboards', attributes: { ...attrs, vendorIdentifier: t.id }, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id) } } })).data;
      return `skapad ${lb.id}`;
    });
    if (!lb) continue;
    const lok = await alla(`/v1/gameCenterLeaderboards/${lb.id}/localizations?limit=50`);
    for (const [locale, [name, formatterSuffix, formatterSuffixSingular]] of texterPa(t)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${t.id} ${locale}`, async () => {
        const at = { name, formatterSuffix, formatterSuffixSingular };
        if (f) { await call('PATCH', `/v1/gameCenterLeaderboardLocalizations/${f.id}`, { data: { type: 'gameCenterLeaderboardLocalizations', id: f.id, attributes: at } }); return 'uppdaterad'; }
        await call('POST', '/v1/gameCenterLeaderboardLocalizations', { data: { type: 'gameCenterLeaderboardLocalizations', attributes: { locale, ...at }, relationships: { gameCenterLeaderboard: rel('gameCenterLeaderboards', lb.id) } } });
        return 'ny';
      });
    }
  }
  if (a1 === 'topplistor') process.exit(process.exitCode || 0);   // skapa topplistor = hoppa över prestationerna
  const harA = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`);
  for (const p of PRESTATIONER) {
    let a = harA.find((x) => x.attributes.vendorIdentifier === p.id);
    await steg(`prestation ${p.id}`, async () => {
      if (a) { await call('PATCH', `/v1/gameCenterAchievements/${a.id}`, { data: { type: 'gameCenterAchievements', id: a.id, attributes: { referenceName: p.ref, points: p.poang, showBeforeEarned: true, repeatable: false } } }); return 'finns'; }
      a = (await call('POST', '/v1/gameCenterAchievements', { data: { type: 'gameCenterAchievements', attributes: { referenceName: p.ref, vendorIdentifier: p.id, points: p.poang, showBeforeEarned: true, repeatable: false }, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id) } } })).data;
      return `skapad ${a.id}`;
    });
    if (!a) continue;
    const lok = await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`);
    for (const [locale, [name, besk]] of texterPa(p)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${p.id} ${locale}`, async () => {
        const at = { name, beforeEarnedDescription: besk, afterEarnedDescription: besk };
        if (f) { await call('PATCH', `/v1/gameCenterAchievementLocalizations/${f.id}`, { data: { type: 'gameCenterAchievementLocalizations', id: f.id, attributes: at } }); return 'uppdaterad'; }
        await call('POST', '/v1/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale, ...at }, relationships: { gameCenterAchievement: rel('gameCenterAchievements', a.id) } } });
        return 'ny';
      });
    }
  }
}

if (cmd === 'bilder') {
  const mapp = a1 || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'store', 'gamecenter');
  const d = await detalj();
  if (!d) throw new Error('Game Center är inte påslaget – kör skapa först');
  const harA = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`);
  for (const p of PRESTATIONER) {
    const a = harA.find((x) => x.attributes.vendorIdentifier === p.id);
    const fil = path.join(mapp, p.id.split('.').pop() + '.png');
    if (!a || !fs.existsSync(fil)) { console.log(`✗ ${p.id}: ${a ? 'bild saknas ' + fil : 'prestationen finns inte'}`); process.exitCode = 1; continue; }
    const buf = fs.readFileSync(fil);
    for (const l of await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`)) {
      await steg(`  ${p.id} ${l.attributes.locale}`, async () => {
        try {
          const g = (await get(`/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`)).data;
          // en bild som redan är klar hos Apple byts bara med --om (så att en avbruten körning kan fortsätta)
          if (g && !OM && ['COMPLETE', 'UPLOAD_COMPLETE'].includes(g.attributes?.assetDeliveryState?.state)) return 'finns redan';
          if (g) await call('DELETE', `/v1/gameCenterAchievementImages/${g.id}`);
        } catch (e) { if (e.status !== 404) throw e; }
        const res = (await call('POST', '/v1/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: path.basename(fil), fileSize: buf.length }, relationships: { gameCenterAchievementLocalization: rel('gameCenterAchievementLocalizations', l.id) } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/gameCenterAchievementImages/${res.id}`, { data: { type: 'gameCenterAchievementImages', id: res.id, attributes: { uploaded: true } } });
        return path.basename(fil);
      });
    }
  }
}

if (cmd === 'koppla') {
  // Game Center på appversionen; nya topplistor och prestationer följer med versionen in till App Review
  if (!a1) throw new Error('ange versionen, t.ex. 1.5');
  const v = (await get(`/v1/apps/${APP}/appStoreVersions?filter[versionString]=${a1}&filter[platform]=IOS&limit=5`)).data[0];
  if (!v) throw new Error(`ingen appversion ${a1}`);
  let gv = null;
  try { gv = (await get(`/v1/appStoreVersions/${v.id}/gameCenterAppVersion`)).data; } catch (e) { if (e.status !== 404) throw e; }
  if (!gv) {
    await steg(`Game Center på version ${a1}`, async () => {
      gv = (await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: rel('appStoreVersions', v.id) } } })).data;
      return gv.id;
    });
  } else console.log(`✓ Game Center finns redan på version ${a1} (${gv.id})`);
  if (process.argv.includes('--bara-version')) process.exit(0);   // allt redan släppt: skapa inga utkast (409 HAVE_DRAFT_RELEASES)
  const d = await detalj();
  for (const [typ, lista, relTyp] of [['gameCenterLeaderboards', TOPPLISTOR, 'gameCenterLeaderboard'], ['gameCenterAchievements', PRESTATIONER, 'gameCenterAchievement']]) {
    const finns = await alla(`/v1/gameCenterDetails/${d.id}/${typ}?limit=200`);
    const slapptyp = relTyp + 'Releases';
    const slappta = new Set();
    try { for (const r of await alla(`/v1/gameCenterDetails/${d.id}/${typ === 'gameCenterLeaderboards' ? 'leaderboardReleases' : 'achievementReleases'}?limit=200&include=${relTyp}`)) slappta.add(r.relationships?.[relTyp]?.data?.id); } catch { /* inga än */ }
    for (const x of lista) {
      const o = finns.find((f) => f.attributes.vendorIdentifier === x.id);
      if (!o) { console.log(`✗ ${x.id} finns inte – kör skapa`); process.exitCode = 1; continue; }
      if (slappta.has(o.id)) { console.log(`✓ ${x.id} redan med`); continue; }
      await steg(`${x.id} med i inskicket`, async () => {
        await call('POST', `/v1/${slapptyp}`, { data: { type: slapptyp, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id), [relTyp]: rel(typ, o.id) } } });
        return 'ok';
      });
    }
  }
}

// ---------- byt bilderna på släppta prestationer (omritningen 2026-12-23, mönster: frostline-angler) ----------
const REDIGERBAR = ['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'];
const versioner = async (id) => (await alla(`/v2/gameCenterAchievements/${id}/versions?limit=50`)).sort((a, b) => (b.attributes.version || 0) - (a.attributes.version || 0));
const lokaler = async (vid) => { const j = await get(`/v2/gameCenterAchievementVersions/${vid}/localizations?include=image&limit=50`); return j.data.map((l) => ({ l, im: (j.included || []).find((x) => x.id === l.relationships?.image?.data?.id) })); };
const BILDKLAR = (im) => ['COMPLETE', 'UPLOAD_COMPLETE'].includes(im?.attributes?.assetDeliveryState?.state);

// appversionen går först (OMRITNING.md punkt 6: timkvoten delas). Ta bort tools/out/gc-paus när versionen är godkänd.
if (['bytbilder', 'inskick'].includes(cmd) && fs.existsSync('tools/out/gc-paus')) { console.log(`${cmd} pausad: byt bilderna efter godkännandet`); process.exit(0); }
if (cmd === 'bytbilder') {
  const HAR = path.dirname(fileURLToPath(import.meta.url));
  const lapp = path.join(HAR, '..', '..', 'tools', 'out', 'gc-bilder.json');   // vad som är klart: { id: { md5, sprak: [], ok } }
  let klart = {}; try { klart = JSON.parse(fs.readFileSync(lapp, 'utf8')); } catch { /* första gången */ }
  const spara = () => fs.writeFileSync(lapp, JSON.stringify(klart));
  const d = await detalj();
  const achs = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievementsV2?limit=200`);
  let n = 0, fel = 0;
  for (const p of PRESTATIONER) {
    if (a1 && !p.id.endsWith(a1)) continue;
    const res = achs.find((x) => x.attributes.vendorIdentifier === p.id), fil = path.join(HAR, '..', 'store', 'gamecenter', p.id.split('.').pop() + '.png');
    if (!res || !fs.existsSync(fil)) { console.log(`✗ ${p.id}: ${res ? 'bilden saknas' : 'finns inte'}`); fel++; continue; }
    const buf = fs.readFileSync(fil), md5 = crypto.createHash('md5').update(buf).digest('hex');
    if (klart[p.id]?.md5 !== md5) klart[p.id] = { md5, sprak: [] };
    if (klart[p.id].ok) { n++; continue; }
    try {
      let v = (await versioner(res.id))[0];
      if (!v || !REDIGERBAR.includes(v.attributes.state)) {
        if (v && /REVIEW|PENDING/.test(v.attributes.state)) throw new Error(`version ${v.attributes.version} är ${v.attributes.state}`);
        v = (await call('POST', '/v2/gameCenterAchievementVersions', { data: { type: 'gameCenterAchievementVersions', relationships: { achievement: rel('gameCenterAchievements', res.id) } } })).data;
      }
      const ls = await lokaler(v.id);
      if (ls.length < Object.keys(LOC).length) throw new Error(`bara ${ls.length} språk i den nya versionen`);
      for (const { l, im: har } of ls) {
        const loc = l.attributes.locale;
        if (klart[p.id].sprak.includes(loc)) continue;
        if (har) await call('DELETE', `/v2/gameCenterAchievementImages/${har.id}`);
        const im = (await call('POST', '/v2/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: path.basename(fil), fileSize: buf.length }, relationships: { localization: rel('gameCenterAchievementLocalizations', l.id) } } })).data;
        for (const op of im.attributes.uploadOperations || []) {
          const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries((op.requestHeaders || []).map((x) => [x.name, x.value])), body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdningen ${loc}: ${r.status}`);
        }
        await call('PATCH', `/v2/gameCenterAchievementImages/${im.id}`, { data: { type: 'gameCenterAchievementImages', id: im.id, attributes: { uploaded: true } } });
        klart[p.id].sprak.push(loc); spara();
      }
      await new Promise((ok) => setTimeout(ok, 4000));
      const daliga = (await lokaler(v.id)).filter(({ im }) => !BILDKLAR(im)).map(({ l }) => l.attributes.locale);
      if (daliga.length) { klart[p.id].sprak = klart[p.id].sprak.filter((x) => !daliga.includes(x)); spara(); throw new Error(`inte klar för ${daliga.join(', ')} – kör om`); }
      klart[p.id].ok = true; spara(); n++;
      console.log(`✓ ${n}/${PRESTATIONER.length} ${p.id}: ${ls.length} bilder (version ${v.attributes.version})`);
    } catch (e) { fel++; console.log(`✗ ${p.id}: ${e.message.replace(/\s+/g, ' ').slice(0, 500)}`); if (fel >= 3) break; }
  }
  console.log(`${n} klara, ${fel} fel`); if (fel) process.exitCode = 1;
}

if (cmd === 'inskick') {
  if (!a1) throw new Error('ange versionen, t.ex. 1.6.5, eller bara-bilder');
  const v = a1 === 'bara-bilder' ? null : (await get(`/v1/apps/${APP}/appStoreVersions?filter[versionString]=${a1}&filter[platform]=IOS&limit=5`)).data[0];
  if (!v && a1 !== 'bara-bilder') throw new Error(`ingen appversion ${a1}`);
  const rs = (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).find((r) => r.attributes.state === 'READY_FOR_REVIEW')
    || (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP) } } })).data;
  const items = await alla(`/v1/reviewSubmissions/${rs.id}/items?include=appStoreVersion,gameCenterAchievementVersion&limit=50`);
  const lagg = (falt, typ, id) => call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), [falt]: rel(typ, id) } } });
  if (v && !items.some((i) => i.relationships?.appStoreVersion?.data?.id === v.id)) await steg(`version ${a1} i inskicket`, async () => { await lagg('appStoreVersion', 'appStoreVersions', v.id); });
  const inne = new Set(items.map((i) => i.relationships?.gameCenterAchievementVersion?.data?.id).filter(Boolean));
  const d = await detalj();
  for (const res of await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievementsV2?limit=200`)) {
    const gv = (await versioner(res.id)).find((x) => REDIGERBAR.includes(x.attributes.state));
    if (!gv || inne.has(gv.id)) continue;
    const ls = await lokaler(gv.id);
    if (ls.length < Object.keys(LOC).length || ls.some(({ im }) => !BILDKLAR(im))) { console.log(`- väntar (bild eller språk saknas): ${res.attributes.vendorIdentifier}`); process.exitCode = 1; continue; }
    await steg(`${res.attributes.vendorIdentifier} version ${gv.attributes.version} i inskicket`, async () => { await lagg('gameCenterAchievementVersion', 'gameCenterAchievementVersions', gv.id); });
  }
  console.log(`inskicket ${rs.id} är INTE skickat – ${v ? 'skicka med asc-app.mjs skicka' : 'skicka med asc-gamecenter.mjs skicka-inskick ' + rs.id}`);
}

// ett inskick med bara prestationernas nya versioner (efter: bytbilder, inskick bara-bilder)
if (cmd === 'skicka-inskick') {
  if (!a1) throw new Error('ange inskickets id');
  const n = (await alla(`/v1/reviewSubmissions/${a1}/items?limit=50`)).length;
  if (!n) throw new Error('inskicket är tomt');
  const r = await call('PATCH', `/v1/reviewSubmissions/${a1}`, { data: { type: 'reviewSubmissions', id: a1, attributes: { submitted: true } } });
  console.log(`✓ inskickat: ${n} poster, ${r.data.attributes.state}`);
}
