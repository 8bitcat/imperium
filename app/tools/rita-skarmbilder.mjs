// Stående App Store-bilder med rubrik (Carl 12-07, «steg 2»: sökträffen visar de tre första bilderna, och liggande
// bilder blir små där). Varje bild = en kort rubrik på spelarens språk + två riktiga spelbilder ur
// app/store/skarmbilder/<språk>/ (tagna med tools/skarmbilder.mjs) staplade och inramade, i spelets pixelstil.
//   iPhone 6,3" stående 1206×2622, iPad 13" stående 2064×2752
//   node app/tools/rita-skarmbilder.mjs [--sprak sv,en] [--bara 1,2] [--variant krig|styr]   → app/store/skarmbilder-staende/<språk>/
//   (--variant → app/store/ppo-<variant>/<språk>/, produktsidetestet i asc-ppo.mjs)
// Ladda upp: node app/tools/asc-app.mjs bilder --om --mapp skarmbilder-staende
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARING = path.join(APP, '..', 'v4', 'assets', 'fonts', 'press-start-2p-aring.woff2');
const KALLA = path.join(APP, 'store', 'skarmbilder');
let UT = path.join(APP, 'store', 'skarmbilder-staende');
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
const args = process.argv.slice(2);
const flagga = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1].split(',') : null; };

// rubrikerna (3–6 ord) per språk, i bildernas ordning
const RUBRIK = {
  sv: ['BYGG ETT VÄRLDSRIKE', 'DITT LAND, DINA LAGAR', 'LED STRIDER I 3D', 'FORSKA, BYGG, VÄX', 'VARJE VAL HAR ETT PRIS'],
  en: ['BUILD A WORLD EMPIRE', 'YOUR COUNTRY, YOUR LAWS', 'COMMAND BATTLES IN 3D', 'RESEARCH, BUILD, GROW', 'EVERY CHOICE HAS A PRICE'],
  es: ['CREA UN IMPERIO MUNDIAL', 'TU PAÍS, TUS LEYES', 'DIRIGE BATALLAS EN 3D', 'INVESTIGA, CONSTRUYE, CRECE', 'CADA DECISIÓN TIENE UN PRECIO'],
  de: ['ERSCHAFFE EIN WELTREICH', 'DEIN LAND, DEINE GESETZE', 'FÜHRE SCHLACHTEN IN 3D', 'FORSCHE, BAUE, WACHSE', 'JEDE WAHL HAT IHREN PREIS'],
  fr: ['BÂTIS UN EMPIRE MONDIAL', 'TON PAYS, TES LOIS', 'MÈNE DES BATAILLES EN 3D', 'RECHERCHE, BÂTIS, GRANDIS', 'CHAQUE CHOIX A UN PRIX'],
  it: ['COSTRUISCI UN IMPERO MONDIALE', 'IL TUO PAESE, LE TUE LEGGI', 'GUIDA BATTAGLIE IN 3D', 'RICERCA, COSTRUISCI, CRESCI', 'OGNI SCELTA HA UN PREZZO'],
  pt: ['CRIE UM IMPÉRIO MUNDIAL', 'SEU PAÍS, SUAS LEIS', 'COMANDE BATALHAS EM 3D', 'PESQUISE, CONSTRUA, CRESÇA', 'TODA ESCOLHA TEM UM PREÇO'],
  pl: ['ZBUDUJ ŚWIATOWE IMPERIUM', 'TWÓJ KRAJ, TWOJE PRAWA', 'DOWODŹ BITWAMI W 3D', 'BADAJ, BUDUJ, ROŚNIJ', 'KAŻDY WYBÓR MA CENĘ'],
  nl: ['BOUW EEN WERELDRIJK', 'JOUW LAND, JOUW WETTEN', 'LEID VELDSLAGEN IN 3D', 'ONDERZOEK, BOUW, GROEI', 'ELKE KEUZE HEEFT EEN PRIJS'],
  nb: ['BYGG ET VERDENSRIKE', 'DITT LAND, DINE LOVER', 'LED SLAG I 3D', 'FORSK, BYGG, VOKS', 'HVERT VALG HAR EN PRIS'],
  da: ['BYG ET VERDENSRIGE', 'DIT LAND, DINE LOVE', 'LED SLAG I 3D', 'FORSK, BYG, VOKS', 'HVERT VALG HAR EN PRIS'],
  tr: ['BİR DÜNYA İMPARATORLUĞU KUR', 'SENİN ÜLKEN, SENİN YASALARIN', '3D SAVAŞLARI YÖNET', 'ARAŞTIR, İNŞA ET, BÜYÜ', 'HER SEÇİMİN BİR BEDELİ VAR'],
  id: ['BANGUN KEKAISARAN DUNIA', 'NEGARAMU, HUKUMMU', 'PIMPIN PERTEMPURAN 3D', 'RISET, BANGUN, TUMBUH', 'SETIAP PILIHAN ADA HARGANYA'],
  vi: ['XÂY DỰNG ĐẾ CHẾ TOÀN CẦU', 'ĐẤT NƯỚC CỦA BẠN, LUẬT CỦA BẠN', 'CHỈ HUY TRẬN ĐÁNH 3D', 'NGHIÊN CỨU, XÂY DỰNG, PHÁT TRIỂN', 'MỌI LỰA CHỌN ĐỀU CÓ GIÁ'],
  ar: ['ابنِ إمبراطورية عالمية', 'بلدك، قوانينك', 'قُد المعارك ثلاثية الأبعاد', 'ابحث، ابنِ، انمُ', 'لكل قرار ثمن'],
};
// bilderna: två spelbilder var (id ur skarmbilder.mjs) och var i bilden beskärningen ligger (object-position)
const BILDER = [
  ['imperiet', 'varlden'],
  ['lagarna', 'nationen'],
  ['strid', 'taktik'],
  ['forskning', 'staderna'],
  ['budget', 'ideologin'],   // ideologin finns bara på iPhone: iPad får fyra bilder
];
const POS = {
  // iPhone: beskärningen börjar vid panelens vänsterkant (x % = kant / (1 − 0,526)), så att texten läses från början
  iphone: { imperiet: '50% 50%', varlden: '50% 50%', lagarna: '14% 0%', nationen: '17% 0%', strid: '50% 45%', taktik: '50% 50%', forskning: '17% 0%', staderna: '6% 0%', handelsen: '38% 50%', ideologin: '17% 0%', budget: '17% 0%', kabinett: '17% 0%', familjen: '17% 0%' },
  ipad: { imperiet: '50% 45%', varlden: '50% 45%', lagarna: '50% 0%', nationen: '50% 0%', strid: '50% 40%', taktik: '50% 45%', forskning: '50% 0%', staderna: '50% 0%', handelsen: '50% 50%', budget: '50% 0%', kabinett: '50% 0%', familjen: '50% 0%' },
};

// Produktsidetestet (asc-ppo.mjs, Carl 12-14): --variant krig|styr ger andra bilder först och egna rubriker
// → app/store/ppo-<variant>/<språk>/. Rubrikerna 4–5 (krig) och 4 (styr) är originalets.
//   krig: [strid först, erövringen, nya vapen, lagarna, valen]   styr: [lagar+ministrar, budgeten, personkulten, forska/bygg, erövra]
const NY = {   // [K1 befälet i 3D, K2 erövra världen, K3 nya vapen, S1 lagar+ministrar, S2 budgeten, S3 personkulten, S5 och erövra]
  sv: ['TA BEFÄLET I 3D-STRID', 'ERÖVRA HELA VÄRLDEN', 'FORSKA FRAM NYA VAPEN', 'DINA LAGAR, DINA MINISTRAR', 'LÄGG STATSBUDGETEN', 'BYGG EN PERSONKULT', 'OCH ERÖVRA VÄRLDEN'],
  en: ['TAKE COMMAND IN 3D BATTLE', 'CONQUER THE WHOLE WORLD', 'RESEARCH NEW WEAPONS', 'YOUR LAWS, YOUR MINISTERS', 'SET THE STATE BUDGET', 'BUILD A PERSONALITY CULT', 'THEN CONQUER THE WORLD'],
  es: ['TOMA EL MANDO EN 3D', 'CONQUISTA EL MUNDO ENTERO', 'INVESTIGA NUEVAS ARMAS', 'TUS LEYES, TUS MINISTROS', 'FIJA EL PRESUPUESTO', 'CREA UN CULTO A TU PERSONA', 'Y CONQUISTA EL MUNDO'],
  de: ['ÜBERNIMM DAS KOMMANDO IN 3D', 'EROBERE DIE GANZE WELT', 'ERFORSCHE NEUE WAFFEN', 'DEINE GESETZE, DEINE MINISTER', 'LEGE DEN HAUSHALT FEST', 'ERSCHAFFE EINEN PERSONENKULT', 'UND EROBERE DIE WELT'],
  fr: ['PRENDS LE COMMANDEMENT EN 3D', 'CONQUIERS LE MONDE ENTIER', 'DÉVELOPPE DE NOUVELLES ARMES', 'TES LOIS, TES MINISTRES', "FIXE LE BUDGET DE L'ÉTAT", 'CRÉE TON CULTE DE LA PERSONNALITÉ', 'PUIS CONQUIERS LE MONDE'],
  it: ['PRENDI IL COMANDO IN 3D', 'CONQUISTA IL MONDO INTERO', 'SVILUPPA NUOVE ARMI', 'LE TUE LEGGI, I TUOI MINISTRI', 'DECIDI IL BILANCIO DELLO STATO', 'CREA UN CULTO DELLA PERSONALITÀ', 'E CONQUISTA IL MONDO'],
  pt: ['ASSUMA O COMANDO EM 3D', 'CONQUISTE O MUNDO INTEIRO', 'PESQUISE NOVAS ARMAS', 'SUAS LEIS, SEUS MINISTROS', 'DEFINA O ORÇAMENTO DO ESTADO', 'CRIE UM CULTO À PERSONALIDADE', 'E CONQUISTE O MUNDO'],
  pl: ['PRZEJMIJ DOWODZENIE W 3D', 'PODBIJ CAŁY ŚWIAT', 'OPRACUJ NOWĄ BROŃ', 'TWOJE PRAWA, TWOI MINISTROWIE', 'USTAL BUDŻET PAŃSTWA', 'ZBUDUJ KULT JEDNOSTKI', 'A POTEM PODBIJ ŚWIAT'],
  nl: ['NEEM HET BEVEL IN 3D', 'VEROVER DE HELE WERELD', 'ONTWIKKEL NIEUWE WAPENS', 'JOUW WETTEN, JOUW MINISTERS', 'BEPAAL DE RIJKSBEGROTING', 'BOUW EEN PERSOONSCULTUS', 'EN VEROVER DE WERELD'],
  nb: ['TA KOMMANDOEN I 3D', 'EROBRE HELE VERDEN', 'FORSK FREM NYE VÅPEN', 'DINE LOVER, DINE MINISTRE', 'LEGG STATSBUDSJETTET', 'BYGG EN PERSONKULT', 'OG EROBRE VERDEN'],
  da: ['TAG KOMMANDOEN I 3D', 'EROBR HELE VERDEN', 'FORSK I NYE VÅBEN', 'DINE LOVE, DINE MINISTRE', 'LÆG FINANSLOVEN', 'BYG EN PERSONDYRKELSE', 'OG EROBR VERDEN'],
  tr: ['3D SAVAŞTA KOMUTAYI AL', 'TÜM DÜNYAYI FETHET', 'YENİ SİLAHLAR GELİŞTİR', 'SENİN YASALARIN, SENİN BAKANLARIN', 'DEVLET BÜTÇESİNİ BELİRLE', 'BİR KİŞİ KÜLTÜ YARAT', 'VE DÜNYAYI FETHET'],
  id: ['PIMPIN PERANG 3D', 'TAKLUKKAN SELURUH DUNIA', 'RISET SENJATA BARU', 'HUKUMMU, MENTERIMU', 'ATUR ANGGARAN NEGARA', 'BANGUN KULTUS INDIVIDU', 'LALU TAKLUKKAN DUNIA'],
  vi: ['CHỈ HUY TRẬN CHIẾN 3D', 'CHINH PHỤC CẢ THẾ GIỚI', 'NGHIÊN CỨU VŨ KHÍ MỚI', 'LUẬT CỦA BẠN, BỘ TRƯỞNG CỦA BẠN', 'LẬP NGÂN SÁCH NHÀ NƯỚC', 'XÂY DỰNG SÙNG BÁI CÁ NHÂN', 'RỒI CHINH PHỤC THẾ GIỚI'],
  ar: ['تولَّ القيادة في معارك ثلاثية الأبعاد', 'اغزُ العالم كله', 'طوّر أسلحة جديدة', 'قوانينك ووزراؤك', 'حدّد ميزانية الدولة', 'اصنع عبادة الفرد', 'ثم اغزُ العالم'],
};
const VARIANTER = {
  krig: { bilder: [['strid', 'taktik'], ['imperiet', 'varlden'], ['forskning', 'staderna'], ['lagarna', 'nationen'], ['handelsen', 'ideologin']],
    rubrik: (l) => [NY[l][0], NY[l][1], NY[l][2], RUBRIK[l][1], RUBRIK[l][4]] },
  styr: { bilder: [['lagarna', 'kabinett'], ['budget', 'nationen'], ['familjen', 'handelsen'], ['forskning', 'staderna'], ['imperiet', 'strid']],
    rubrik: (l) => [NY[l][3], NY[l][4], NY[l][5], RUBRIK[l][3], NY[l][6]] },
};
const VARIANT = flagga('--variant')?.[0] || null;
if (VARIANT && !VARIANTER[VARIANT]) throw new Error(`okänd variant ${VARIANT}: ${Object.keys(VARIANTER).join(', ')}`);
if (VARIANT) {
  BILDER.splice(0, BILDER.length, ...VARIANTER[VARIANT].bilder);
  for (const l of Object.keys(RUBRIK)) RUBRIK[l] = VARIANTER[VARIANT].rubrik(l);
  UT = path.join(APP, 'store', `ppo-${VARIANT}`);
}
const ENHET = {
  iphone: { w: 1206, h: 2622, pad: 64, rubrik: 520, gap: 44, max: 96 },
  ipad: { w: 2064, h: 2752, pad: 90, rubrik: 520, gap: 60, max: 120 },
};
const sprak = flagga('--sprak') || Object.keys(RUBRIK);
const bara = flagga('--bara')?.map(Number) || null;

const TYP = { '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => {
  // spelets egna Å Ä Ö Ü É Á Í Ó Ú i full versalhöjd (tools/typsnitt-aring.py)
  const p = q.url === '/v4-aring.woff2' ? ARING : path.join(APP, decodeURIComponent(q.url.split('?')[0]));
  if ((p !== ARING && !p.startsWith(APP)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream', 'access-control-allow-origin': '*' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch();

const sida = (E, rubrik, bilder, rtl) => `<!doctype html><html dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<link href="${BAS}/vendor/fonts/press-start-2p.css" rel="stylesheet">
<style>
@font-face { font-family: 'Press Start 2P'; src: url(${BAS}/v4-aring.woff2) format('woff2'); unicode-range: U+00C1, U+00C4-00C5, U+00C9, U+00CD, U+00D3, U+00D6, U+00DA, U+00DC, U+00E5; }
@font-face { font-family: 'Rooyin'; src: url(${BAS}/vendor/fonts/rooyin-free-bold.woff2) format('woff2'); }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${E.w}px; height: ${E.h}px; overflow: hidden; }
body { background: radial-gradient(ellipse at 50% 18%, #0e3550 0%, #061524 45%, #03070d 100%); font-family: 'Press Start 2P', 'Rooyin', monospace;
  display: flex; flex-direction: column; padding: ${E.pad}px; gap: ${E.gap}px; position: relative; }
body::before { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(0deg, rgba(55,224,255,.035) 0 2px, transparent 2px 6px),
    radial-gradient(2px 2px at 12% 8%, #9fe9ff 50%, transparent 51%), radial-gradient(2px 2px at 82% 5%, #fff 50%, transparent 51%),
    radial-gradient(3px 3px at 91% 14%, #9fe9ff 50%, transparent 51%), radial-gradient(2px 2px at 6% 17%, #fff 50%, transparent 51%),
    radial-gradient(2px 2px at 64% 3%, #fff 50%, transparent 51%), radial-gradient(2px 2px at 30% 15%, #9fe9ff 50%, transparent 51%); }
#rubrik { height: ${E.rubrik}px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; text-align: center; }
#logo { font-size: ${Math.round(E.max * 0.36)}px; letter-spacing: .35em; color: #ffb02e; text-shadow: 0 0 18px rgba(255,176,46,.55); }
#text { color: #e9fbff; line-height: 1.32; text-shadow: 0 0 24px rgba(55,224,255,.75), 0 6px 0 #0a3d55; word-break: normal; overflow-wrap: normal; }
html[dir=rtl] #text { font-family: 'Rooyin', sans-serif; line-height: 1.5; }
.ram { flex: 1; min-height: 0; position: relative; border: 6px solid #37e0ff; background: #04080f;
  clip-path: polygon(0 0, calc(100% - 46px) 0, 100% 46px, 100% 100%, 46px 100%, 0 calc(100% - 46px));
  box-shadow: 0 0 40px rgba(55,224,255,.5); }
.ram::after { content: ''; position: absolute; inset: 0; border: 3px solid rgba(255,255,255,.12); pointer-events: none; }
.ram img { width: 100%; height: 100%; object-fit: cover; display: block; }
</style></head><body>
<div id="rubrik"><div id="logo">IMPERIUM</div><div id="text"></div></div>
${bilder.map(([src, pos]) => `<div class="ram"><img src="${src}" style="object-position:${pos}"></div>`).join('\n')}
<script>
(async () => {
  const t = document.getElementById('text');
  t.textContent = ${JSON.stringify(rubrik)};
  const maxH = ${E.rubrik} - ${Math.round(E.max * 0.36)} - 60, maxW = ${E.w - 2 * E.pad};
  // typsnittet först (annars mäts rubriken med reservtypsnittet)
  await Promise.all(["40px 'Press Start 2P'", "40px 'Rooyin'"].map((f) => document.fonts.load(f, t.textContent + 'IMPERIUM').catch(() => {})));
  await document.fonts.ready;
  let s = ${E.max};
  t.style.fontSize = s + 'px';
  // tre rader högst, och inget ord får brytas: krymp tills allt ryms
  while (s > 30 && (t.scrollHeight > maxH || t.scrollWidth > maxW || t.getBoundingClientRect().height / (s * 1.32) > 3.1)) { s -= 2; t.style.fontSize = s + 'px'; }
  window.__klar = { s, h: t.scrollHeight, w: t.scrollWidth, maxW, font: document.fonts.check("40px 'Press Start 2P'") };
})();
</script></body></html>`;

let antal = 0;
for (const lang of sprak) {
  if (!RUBRIK[lang]) throw new Error(`inga rubriker för ${lang}`);
  const kalla = lang === 'sv' ? KALLA : path.join(KALLA, lang);
  for (const [enhet, E] of Object.entries(ENHET)) {
    const page = await browser.newPage({ viewport: { width: E.w, height: E.h }, deviceScaleFactor: 1 });
    const filer = fs.readdirSync(kalla);
    for (let i = 0; i < BILDER.length; i++) {
      if (bara && !bara.includes(i + 1)) continue;
      const par = BILDER[i].map((id) => [id, filer.find((f) => f.startsWith(enhet + '-') && f.endsWith(`-${id}.png`))]);
      if (par.some(([, f]) => !f)) { if (enhet === 'iphone') throw new Error(`${lang} ${enhet}: saknar ${par.filter(([, f]) => !f).map(([id]) => id)}`); continue; }
      // arabiska: rutorna läses från höger, så beskärningen speglas (utom stadspanelen, som står till höger även där)
      const spegla = (id, pos) => (lang === 'ar' ? pos.replace(/^(\d+)%/, (_, x) => `${100 - Number(x)}%`) : pos);
      const bilder = par.map(([id, f]) => [`${BAS}/${path.relative(APP, path.join(kalla, f)).replace(/\\/g, '/')}`, spegla(id, POS[enhet][id])]);
      await page.setContent(sida(E, RUBRIK[lang][i], bilder, lang === 'ar'), { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => window.__klar);
      const k = await page.evaluate(() => window.__klar);
      if (k.w > k.maxW) throw new Error(`${lang} ${enhet} ${i + 1}: rubriken ryms inte (${k.w} > ${k.maxW})`);
      const dir = path.join(UT, lang);
      fs.mkdirSync(dir, { recursive: true });
      const fil = path.join(dir, `${enhet}-${i + 1}-${BILDER[i].join('-')}.png`);
      await page.screenshot({ path: fil, timeout: 120000 });
      antal++;
      console.log(`${lang} ${path.basename(fil)} (rubrik ${k.s}px)`);
    }
    await page.close();
  }
}
await browser.close();
srv.close();
console.log(`${antal} bilder i ${path.relative(process.cwd(), UT)}`);
