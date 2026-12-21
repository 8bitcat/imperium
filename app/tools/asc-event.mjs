// Händelser i App Store (In-App Events) för Imperium via API (kopierad från snabbfilen 2026-12-07, Carl: «steg 2»). Händelserna
// syns på produktsidan, i sökresultaten och kan lyftas av Apple på fliken Spel – på alla språk som har en text här.
// Nyckeln (Codemagic-nyckeln 94H7H2CY53, App Manager) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage                  händelserna och deras läge
//   node app/tools/asc-event.mjs skapa [id]            skapa/uppdatera händelserna, texterna och tiderna (id = bara den händelsen –
//                                                      en publicerad händelse ska inte röras i onödan)
//   node app/tools/asc-event.mjs bilder <id> <mapp>    eventkortet (kort.jpg, 1920×1080) och detaljsidan (sida.jpg, 1080×1920)
//   node app/tools/asc-event.mjs skicka <id>           skicka händelsen till App Review
// Bilderna tas med app/tools/event-snap.mjs → app/store/event/<id>/<locale>/. Händelsen skickas in först på Carls ja.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6840295031';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// appens språk i App Store Connect (es-MX har samma texter som es-ES)
const LOC = { sv: 'sv', en: 'en-US', es: 'es-ES', mx: 'es-MX', de: 'de-DE', fr: 'fr-FR', pl: 'pl', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', id: 'id', tr: 'tr', vi: 'vi', ar: 'ar-SA' };
// text per språk: [namn ≤30, kort ≤50, lång ≤120] – Apple tillåter inga emojier
const ES = ['El presupuesto del Estado', 'Fija el presupuesto y las penas de tu país', 'Decide cuánto reciben escuelas, policía, defensa e investigación, lanza obras y elige la pena de 19 delitos.'];
const JUL_ES = ['La tregua de Navidad', 'Doce regalos y una misión navideña cada día', 'Abre un regalo cada día del 20 al 31 de diciembre, cumple la misión del día y gana los cofres en Navidad y Año Nuevo.'];
const KRIS_ES = ['La crisis del día', 'Una crisis nueva cada día, la misma para todos', 'Cada día un país y una amenaza nuevos. Gobierna 240 días, suma puntos y compite en la clasificación del día.'];
const VENUS_ES = ['Venus se abre', 'Un mundo nuevo y la especie más fuerte', 'Aterriza en Venus, toma 322 territorios reales del mapa de la NASA, derroca a la Corte de Vesper y halla doce reliquias.'];
export const EVENTS = {
  // 1.2 = webbspelet 5.24–5.26: budgeten bärs av ekonomin (40 reglage), statliga byggprojekt och straffen för 19 brott.
  // Länken öppnar nationspanelens BUDGET (www-app/app.js DJUPLÄNKAR). Från en vecka efter 1.2:s inskick, 30 dagar.
  budget: {
    ref: 'Statsbudgeten och straffen 2026', lank: 'imperium://budget', badge: 'MAJOR_UPDATE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-14T08:00:00Z', start: '2026-12-14T08:00:00Z', slut: '2027-01-13T08:00:00Z',
    text: {
      sv: ['Statsbudgeten', 'Lägg budgeten och straffen i ditt land', 'Bestäm vad skolan, polisen, försvaret och forskningen får, starta statliga byggen och välj straffet för 19 brott.'],
      en: ['The State Budget', 'Set the budget and the sentences of your nation', 'Decide what schools, police, defense and research get, launch state projects and set the sentence for 19 crimes.'],
      es: ES,
      mx: ES,
      de: ['Der Staatshaushalt', 'Lege Haushalt und Strafen deines Landes fest', 'Bestimme, was Schulen, Polizei, Armee und Forschung bekommen, starte Staatsbauten und wähle Strafen für 19 Delikte.'],
      fr: ["Le budget de l'État", 'Fixe le budget et les peines de ton pays', 'Décide ce que reçoivent écoles, police, défense et recherche, lance des chantiers et fixe la peine de 19 crimes.'],
      it: ['Il bilancio dello Stato', 'Decidi bilancio e pene del tuo paese', 'Decidi quanto ricevono scuole, polizia, difesa e ricerca, avvia opere pubbliche e scegli la pena per 19 reati.'],
      pt: ['O orçamento do Estado', 'Defina o orçamento e as penas do seu país', 'Decida quanto recebem escolas, polícia, defesa e pesquisa, lance obras públicas e escolha a pena de 19 crimes.'],
      pl: ['Budżet państwa', 'Ustal budżet i kary w swoim kraju', 'Zdecyduj, ile dostają szkoły, policja, obrona i nauka, uruchom budowy państwowe i wybierz karę za 19 przestępstw.'],
      nl: ['De rijksbegroting', 'Bepaal de begroting en de straffen van je land', 'Bepaal wat scholen, politie, defensie en onderzoek krijgen, start staatsprojecten en kies de straf voor 19 misdrijven.'],
      nb: ['Statsbudsjettet', 'Legg budsjettet og straffene i landet ditt', 'Bestem hva skole, politi, forsvar og forskning får, start statlige byggeprosjekter og velg straffen for 19 lovbrudd.'],
      da: ['Finansloven', 'Læg budgettet og straffene i dit land', 'Bestem hvad skoler, politi, forsvar og forskning får, start statslige byggerier og vælg straffen for 19 forbrydelser.'],
      tr: ['Devlet bütçesi', 'Ülkenin bütçesini ve cezalarını belirle', 'Okullara, polise, savunmaya ve araştırmaya ne gideceğine karar ver, devlet projeleri başlat, 19 suçun cezasını seç.'],
      id: ['Anggaran Negara', 'Atur anggaran dan hukuman di negaramu', 'Tentukan dana sekolah, polisi, pertahanan, dan riset, mulai proyek negara, dan pilih hukuman untuk 19 kejahatan.'],
      vi: ['Ngân sách nhà nước', 'Lập ngân sách và hình phạt cho đất nước', 'Chia ngân sách cho trường học, cảnh sát, quốc phòng, nghiên cứu, xây công trình nhà nước và chọn hình phạt cho 19 tội.'],
      ar: ['ميزانية الدولة', 'حدد الميزانية والعقوبات في بلدك', 'قرر ما تحصل عليه المدارس والشرطة والدفاع والبحث، وأطلق مشاريع الدولة، واختر عقوبة 19 جريمة.'],
    },
  },
  // 1.5 = JULFREDEN (www-app/jul.js, Carl 12-14, bonusregel 11): tolv luckor 20–31 december och ett juluppdrag om dagen.
  // Länken öppnar kalendern. Syns från 17 dec (när 1.5 bör vara ute), pågår 20 dec 00:00 svensk tid till nyårsdagen.
  jul: {
    ref: 'Julfreden 2026', lank: 'imperium://jul', badge: 'SPECIAL_EVENT', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-17T08:00:00Z', start: '2026-12-19T23:00:00Z', slut: '2027-01-01T08:00:00Z',
    text: {
      sv: ['Julfreden', 'Tolv luckor med julgåvor och dagliga juluppdrag', 'Öppna en lucka varje dag 20–31 december, klara dagens juluppdrag och hämta kistorna på julafton och nyårsafton.'],
      en: ['The Christmas Truce', 'Twelve gifts and a daily Christmas mission', 'Open a gift every day from December 20 to 31, finish the daily mission and claim the chests at Christmas and New Year.'],
      es: JUL_ES,
      mx: JUL_ES,
      de: ['Der Weihnachtsfrieden', 'Zwölf Geschenke und jeden Tag eine Mission', 'Öffne vom 20. bis 31. Dezember täglich ein Geschenk, erfülle die Tagesmission und hol dir die Truhen an den Feiertagen.'],
      fr: ['La trêve de Noël', 'Douze cadeaux et une mission de Noël par jour', 'Ouvre un cadeau par jour du 20 au 31 décembre, réussis la mission du jour et prends les coffres de Noël et du Nouvel An.'],
      it: ['La tregua di Natale', 'Dodici regali e una missione natalizia al giorno', 'Apri un regalo ogni giorno dal 20 al 31 dicembre, completa la missione e prendi i forzieri a Natale e Capodanno.'],
      pt: ['A trégua de Natal', 'Doze presentes e uma missão de Natal por dia', 'Abra um presente por dia de 20 a 31 de dezembro, cumpra a missão do dia e pegue os baús no Natal e no Ano-Novo.'],
      pl: ['Rozejm bożonarodzeniowy', 'Dwanaście prezentów i świąteczna misja co dzień', 'Otwieraj prezent codziennie od 20 do 31 grudnia, wykonaj misję dnia i odbierz skrzynie w Wigilię i w Sylwestra.'],
      nl: ['Het kerstbestand', 'Twaalf cadeaus en elke dag een kerstmissie', 'Open elke dag van 20 tot 31 december een cadeau, voltooi de dagmissie en pak de kisten met Kerst en oudejaarsavond.'],
      nb: ['Julefreden', 'Tolv julegaver og et juleoppdrag hver dag', 'Åpne en luke hver dag 20.–31. desember, klar dagens juleoppdrag og hent kistene på julaften og nyttårsaften.'],
      da: ['Julefreden', 'Tolv julegaver og en julemission hver dag', 'Åbn en låge hver dag 20.–31. december, klar dagens julemission og hent kisterne juleaften og nytårsaften.'],
      tr: ['Noel Ateşkesi', 'On iki hediye ve her gün bir yılbaşı görevi', '20-31 Aralık arasında her gün bir hediye aç, günün görevini tamamla, Noel ve yılbaşında sandıkları al.'],
      id: ['Gencatan Senjata Natal', 'Dua belas hadiah dan misi Natal setiap hari', 'Buka satu hadiah setiap hari 20–31 Desember, selesaikan misi harian, dan ambil peti saat Natal dan Tahun Baru.'],
      vi: ['Hưu chiến Giáng sinh', 'Mười hai món quà và nhiệm vụ mỗi ngày', 'Mở một món quà mỗi ngày từ 20 đến 31/12, làm nhiệm vụ trong ngày và nhận rương vào Giáng sinh và Giao thừa.'],
      ar: ['هدنة عيد الميلاد', 'اثنتا عشرة هدية ومهمة عيد ميلاد كل يوم', 'افتح هدية كل يوم من 20 إلى 31 ديسمبر، وأكمل مهمة اليوم، واحصل على الصناديق في عيد الميلاد ورأس السنة.'],
    },
  },
  // 1.6 = VENUS (Kontrolltornet «Expandera allt» 12-14, E5): händelsen som lanserar utbyggnaden. Länken öppnar rymden på
  // fliken VENUS. Rekommenderat val: efter Julfreden (inga två händelser samtidigt), syns 31 dec, pågår 1–31 januari.
  venus: {
    ref: 'Venus öppnar 2027', lank: 'imperium://venus', badge: 'MAJOR_UPDATE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-31T08:00:00Z', start: '2027-01-01T08:00:00Z', slut: '2027-01-31T08:00:00Z',
    text: {
      sv: ['Venus öppnar', 'En ny värld och den starkaste arten hittills', 'Landa på Venus, ta 322 riktiga territorier ur NASA:s karta, störta Vesperhovet och hitta tolv reliker i rymden.'],
      en: ['Venus Opens', 'A new world and the strongest species yet', "Land on Venus, take 322 real territories from NASA's map, topple the Vesper Court and find twelve relics in space."],
      es: VENUS_ES,
      mx: VENUS_ES,
      de: ['Venus öffnet sich', 'Eine neue Welt und die stärkste Spezies bisher', 'Lande auf der Venus, erobere 322 echte Gebiete der NASA-Karte, stürze den Vesperhof und finde zwölf Relikte.'],
      fr: ["Vénus s'ouvre", "Un nouveau monde et l'espèce la plus forte", 'Pose-toi sur Vénus, prends 322 vrais territoires de la carte NASA, renverse la Cour de Vesper, trouve douze reliques.'],
      it: ['Venere si apre', 'Un nuovo mondo e la specie più forte finora', 'Atterra su Venere, prendi 322 territori reali della mappa NASA, abbatti la Corte di Vesper e trova dodici reliquie.'],
      pt: ['Vénus abre', 'Um mundo novo e a espécie mais forte até agora', 'Pouse em Vénus, conquiste 322 territórios reais do mapa da NASA, derrube a Corte de Vesper e ache doze relíquias.'],
      pl: ['Wenus otwarta', 'Nowy świat i najsilniejszy gatunek do tej pory', 'Wyląduj na Wenus, zajmij 322 prawdziwe terytoria z mapy NASA, obal Dwór Vespera i znajdź dwanaście reliktów.'],
      nl: ['Venus gaat open', 'Een nieuwe wereld en de sterkste soort tot nu', 'Land op Venus, neem 322 echte gebieden van de NASA-kaart in, versla het Vesperhof en vind twaalf relikwieën.'],
      nb: ['Venus åpner', 'En ny verden og den sterkeste arten så langt', 'Land på Venus, ta 322 ekte territorier fra NASAs kart, styrt Vesperhoffet og finn tolv relikvier i verdensrommet.'],
      da: ['Venus åbner', 'En ny verden og den stærkeste art indtil nu', 'Land på Venus, tag 322 ægte territorier fra NASAs kort, styrt Vesperhoffet og find tolv relikvier i rummet.'],
      tr: ['Venüs açılıyor', 'Yeni bir dünya ve şimdiye kadarki en güçlü tür', "Venüs'e in, NASA haritasından 322 gerçek bölgeyi al, Vesper Sarayı'nı devir ve uzayda on iki kalıntı bul."],
      id: ['Venus Dibuka', 'Dunia baru dan spesies terkuat sejauh ini', 'Mendarat di Venus, rebut 322 wilayah nyata dari peta NASA, jatuhkan Istana Vesper, dan temukan dua belas relik.'],
      vi: ['Sao Kim mở cửa', 'Thế giới mới và loài mạnh nhất từ trước đến nay', 'Đáp xuống Sao Kim, chiếm 322 lãnh thổ thật từ bản đồ NASA, lật đổ Triều Vesper và tìm mười hai thánh tích.'],
      ar: ['الزهرة تُفتح', 'عالم جديد وأقوى نوع حتى الآن', 'اهبط على الزهرة، واستولِ على 322 إقليمًا حقيقيًا من خريطة ناسا، وأسقط بلاط فيسبر، واعثر على اثنتي عشرة قطعة أثرية.'],
    },
  },
  // 1.6.4 = DAGENS KRIS (imperium-guide s2, www-app/scenario.js): samma kris för alla varje dag, poäng och topplistan
  // «Dagens kris» i Game Center. Länken visar dagens kris. Efter Venus: syns 25 jan, pågår 1 feb – 3 mars (30 dagar).
  kris: {
    ref: 'Dagens kris februari 2027', lank: 'imperium://kris', badge: 'CHALLENGE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2027-01-25T08:00:00Z', start: '2027-02-01T08:00:00Z', slut: '2027-03-03T08:00:00Z',
    text: {
      sv: ['Dagens kris', 'En ny kris varje dag, samma för alla', 'Varje dag ett nytt land och ett nytt hot. Styr i 240 dagar, samla poäng och tävla på dagens topplista.'],
      en: ['Daily Crisis', 'A new crisis every day, the same for everyone', "Every day a new country and a new threat. Rule for 240 days, score points and climb the day's leaderboard."],
      es: KRIS_ES,
      mx: KRIS_ES,
      de: ['Krise des Tages', 'Jeden Tag eine neue Krise, gleich für alle', 'Jeden Tag ein neues Land und eine neue Gefahr. Regiere 240 Tage, sammle Punkte und steig in der Tagesrangliste.'],
      fr: ['La crise du jour', 'Une nouvelle crise chaque jour, la même pour tous', 'Chaque jour un nouveau pays et une nouvelle menace. Gouverne 240 jours, marque des points, grimpe au classement.'],
      it: ['La crisi del giorno', 'Una nuova crisi ogni giorno, uguale per tutti', 'Ogni giorno un nuovo paese e una nuova minaccia. Governa 240 giorni, fai punti e scala la classifica del giorno.'],
      pt: ['A crise do dia', 'Uma nova crise todo dia, a mesma para todos', 'Todo dia um novo país e uma nova ameaça. Governe por 240 dias, marque pontos e suba no ranking do dia.'],
      pl: ['Kryzys dnia', 'Codziennie nowy kryzys, ten sam dla wszystkich', 'Codziennie nowy kraj i nowe zagrożenie. Rządź przez 240 dni, zdobywaj punkty i wspinaj się w rankingu dnia.'],
      nl: ['Crisis van de dag', 'Elke dag een nieuwe crisis, voor iedereen gelijk', 'Elke dag een nieuw land en een nieuwe dreiging. Regeer 240 dagen, scoor punten en klim in de dagranglijst.'],
      nb: ['Dagens krise', 'En ny krise hver dag, lik for alle', 'Hver dag et nytt land og en ny trussel. Styr i 240 dager, samle poeng og klatre på dagens toppliste.'],
      da: ['Dagens krise', 'En ny krise hver dag, den samme for alle', 'Hver dag et nyt land og en ny trussel. Styr i 240 dage, saml point og klatr op ad dagens rangliste.'],
      tr: ['Günün krizi', 'Her gün yeni bir kriz, herkes için aynı', 'Her gün yeni bir ülke ve yeni bir tehdit. 240 gün yönet, puan topla ve günün sıralamasında yüksel.'],
      id: ['Krisis Hari Ini', 'Krisis baru setiap hari, sama untuk semua', 'Setiap hari negara dan ancaman baru. Pimpin selama 240 hari, kumpulkan poin, dan naik di papan peringkat harian.'],
      vi: ['Khủng hoảng hôm nay', 'Mỗi ngày một khủng hoảng mới cho mọi người', 'Mỗi ngày một quốc gia và một mối đe dọa mới. Cai trị 240 ngày, ghi điểm và leo bảng xếp hạng trong ngày.'],
      ar: ['أزمة اليوم', 'أزمة جديدة كل يوم، نفسها للجميع', 'كل يوم دولة جديدة وتهديد جديد. احكم 240 يومًا، واجمع النقاط، وتقدّم في ترتيب اليوم.'],
    },
  },
};
// inga emojier (Apple) och högst 31 dagar
for (const [id, E] of Object.entries(EVENTS)) {
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify(E.text))) throw new Error(`${id}: emojier i texten`);
  if ((new Date(E.slut) - new Date(E.start)) / 864e5 > 31) throw new Error(`${id}: längre än 31 dagar`);
}
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
}

const finns = async () => alla(`/v1/apps/${APP}/appEvents?limit=50`);
const [, , cmd, a1, a2] = process.argv;
if (cmd === 'lage') {
  for (const e of await finns()) {
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge);
    // bildernas läge per språk (COMPLETE = klar hos Apple)
    const lage = {};
    for (const l of await alla(`/v1/appEvents/${e.id}/localizations?limit=50`)) {
      for (const s of await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)) {
        const k = `${s.attributes.appEventAssetType} ${s.attributes.assetDeliveryState?.state}`;
        (lage[k] ||= []).push(l.attributes.locale);
      }
    }
    for (const [k, v] of Object.entries(lage)) console.log(`  ${k}: ${v.length} (${v.join(' ')})`);
  }
}
if (cmd === 'skapa') {
  // bara länderna där appen finns (Kina m.fl. är otillgängliga och ska inte få händelsen heller)
  const tillg = (await get(`/v1/apps/${APP}/appAvailabilityV2`)).data;
  const terr = (await alla(`/v2/appAvailabilities/${tillg.id}/territoryAvailabilities?limit=200&include=territory`))
    .filter((t) => t.attributes.available).map((t) => t.relationships?.territory?.data?.id).filter(Boolean);
  if (terr.length < 10) throw new Error(`för få länder (${terr.length}) – kolla tillgängligheten`);
  console.log(`länder: ${terr.length}${terr.includes('CHN') ? ' (MED Kina)' : ' (utan Kina)'}`);
  const har = await finns();
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    let ev = har.find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, deepLink: E.lank, badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [l, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const locale = LOC[l], f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = a2;
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, egen = path.join(mapp, loc, fil), fall = path.join(mapp, fil);
      const f = fs.existsSync(egen) ? egen : fall;
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const E = EVENTS[a1];
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    // ett osänt utkast som redan har händelsen (ett tidigare försök stoppades, t.ex. av MAX_IN_REVIEW_SUBMISSIONS):
    // skicka det i stället för att skapa ett nytt (annars ITEM_PART_OF_ANOTHER_SUBMISSION, 1.6 12-14)
    const utkast = (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).filter((r) => r.attributes.state === 'READY_FOR_REVIEW');
    for (const r of utkast) {
      const items = await alla(`/v1/reviewSubmissions/${r.id}/items?include=appEvent&limit=50`);
      if (items.some((i) => i.relationships?.appEvent?.data?.id === ev.id)) {
        await call('PATCH', `/v1/reviewSubmissions/${r.id}`, { data: { type: 'reviewSubmissions', id: r.id, attributes: { submitted: true } } });
        return `inskickad (${r.id}, utkastet från förra försöket)`;
      }
    }
    const sub = await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
