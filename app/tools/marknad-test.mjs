// Prov av appens 1.2-delar för fler nedladdningar (www-app/app.js): BETYGSFRÅGAN, FLER SPEL och DJUPLÄNKARNA.
// Spelar app/www i en telefonstor webbläsare där Capacitor är en attrapp (InAppReview räknar frågorna, App tar emot
// länkarna). Slutkod 0 = ALLT GRÖNT. Skärmbilderna hamnar i .smoke/marknad-*.png (git-ignorerad) – titta på dem.
//   node app/tools/marknad-test.mjs      (kör node app/build.mjs först)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const SHOTS = path.join(APP, '..', '.smoke');
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
if (!fs.existsSync(path.join(WWW, 'index.html'))) throw new Error('app/www saknas – kör node app/build.mjs');
fs.mkdirSync(SHOTS, { recursive: true });

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

let fel = 0;
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel++; };

// Capacitor-attrappen: native, InAppReview räknar, App sparar lyssnaren på appUrlOpen
const ATTRAPP = (forinstallt) => {
  window.__fragor = 0;
  window.__julIdag = '2027-01-15';   // julkalendern (20–31 dec) öppnar sig själv i spelet och skulle hålla betygsfrågan borta
  // sviten (notiser.js) har redan gett dagens belöning – annars lägger sig rutan över knapparna mitt i provet
  try { const d = new Date(), i = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!localStorage.getItem('imperium.app.svit')) localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] })); } catch { /* */ }
  window.Capacitor = {
    isNativePlatform: () => true,
    Plugins: {
      InAppReview: { requestReview: () => { window.__fragor++; return Promise.resolve(); } },
      // alla lyssnare på appUrlOpen (app.js djuplänkarna och, sedan 1.3, notiser.js rumslänkarna), som Capacitor
      App: { addListener: (n, f) => { if (n === 'appUrlOpen') (window.__urlLyss ||= []).push(f); return Promise.resolve({ remove() {} }); }, getLaunchUrl: () => Promise.resolve({}) },
    },
  };
  window.__appUrlOpen = (e) => (window.__urlLyss || []).forEach((f) => f(e));
  window.__flerLankar = [];
  window.__flerTest = (u) => window.__flerLankar.push(u);
  try { if (forinstallt && !sessionStorage.getItem('__satt')) { localStorage.setItem('imperium.app.betyg', forinstallt); sessionStorage.setItem('__satt', '1'); } } catch { /* */ }
};

// natet: släpp igenom appar.8bitcat.io (Fler spel-listan) och Apples ikoner – annars är telefonen «utan nät»
async function sida(lang, forinstallt, natet = false, fore = null) {
  const ctx = await browser.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: lang === 'sv' ? 'sv-SE' : 'en-US' });
  const slapp = (u) => u.startsWith(BAS) || (natet && /^https:\/\/(appar\.8bitcat\.io|[a-z0-9-]+\.mzstatic\.com)\//.test(u));
  await ctx.route('**/*', (r) => (slapp(r.request().url()) ? r.continue() : r.abort()));
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BAS });
  await ctx.addInitScript(ATTRAPP, forinstallt || null);
  if (fore) await fore(ctx);   // (t.ex. en attrapp av vänservern, innan sidan laddas)
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  const sidfel = [];
  page.on('pageerror', (e) => sidfel.push(e.message));
  await page.goto(`${BAS}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btnFler', { state: 'attached' });
  await page.waitForTimeout(800);
  return { ctx, page, sidfel };
}
// ett solospel med Sverige, pausat, utan rutor öppna
async function solo(page) {
  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.waitForTimeout(500);
  // sviten och nyheterna (notiser.js, 1.3) lägger sig över kartan vid första starten
  await page.evaluate(() => document.querySelectorAll('#appsvit, #appnytt, #appnotis').forEach((o) => o.classList.remove('show')));
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  await page.click('#factionlist .cbcard');
  await page.waitForTimeout(1500);
  await lugna(page);
}
const lugna = (page) => page.evaluate(() => {
  const s = window.IMPERIUM.solo;
  if (s?.clock) s.clock.paused = true;
  document.querySelectorAll('.overlay.show').forEach((o) => o.classList.remove('show'));
});
// ett glatt ögonblick: ett nytt land i riket (betygsvakten tittar varannan sekund)
const nyttLand = async (page, cid) => {
  await page.evaluate((cid) => { const s = window.IMPERIUM.solo; s.claims[cid] = { color: s.claims[s.home].color, playerName: 'DU' }; }, cid);
  await page.waitForTimeout(2600);
};
const betyg = (page) => page.evaluate(() => ({ fragor: window.__fragor, lage: JSON.parse(localStorage.getItem('imperium.app.betyg') || '{}') }));

// ---- 1. första starten (12-19): forskning ger ingen fråga, första segern (ett nytt land) ger den en gång ----
{
  const { ctx, page, sidfel } = await sida('sv');
  await solo(page);
  await page.evaluate(() => { window.IMPERIUM.solo.clock.day = 30; });
  await page.evaluate(() => { const r = window.IMPERIUM.solo.nation.research; r.economy = (r.economy || 0) + 1; });
  await page.waitForTimeout(2600);
  let b = await betyg(page);
  ok(b.fragor === 0 && b.lage.starter === 1, `första starten, forskning: ingen betygsfråga (glada ${b.lage.glada}, frågor ${b.fragor})`);
  await nyttLand(page, '578');
  await page.waitForTimeout(2500);
  b = await betyg(page);
  ok(b.fragor === 1 && b.lage.orsak === 'land', `första segern: Apples betygsfråga en gång (frågor ${b.fragor}, orsak ${b.lage.orsak})`);
  for (const c of ['208', '246']) await nyttLand(page, c);
  b = await betyg(page);
  ok(b.fragor === 1, `fler länder samma dag: ingen ny fråga (frågor ${b.fragor}, glada ${b.lage.glada})`);
  ok(!sidfel.length, `första starten: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// ---- 2. andra starten: ett glatt ögonblick räcker, men frågan väntar tills det är lugnt ----
{
  const { ctx, page, sidfel } = await sida('sv', JSON.stringify({ starter: 1, sist: 0 }));
  await solo(page);
  await page.evaluate(() => { window.IMPERIUM.solo.clock.day = 30; document.querySelector('#eventovl').classList.add('show'); });
  await page.evaluate(() => { const r = window.IMPERIUM.solo.nation.research; r.economy = (r.economy || 0) + 1; });
  await page.waitForTimeout(3000);
  let b = await betyg(page);
  ok(b.fragor === 0 && b.lage.starter === 2, `andra starten, händelsen är öppen: frågan väntar (frågor ${b.fragor})`);
  await page.evaluate(() => document.querySelector('#eventovl').classList.remove('show'));
  await page.waitForTimeout(4500);
  b = await betyg(page);
  ok(b.fragor === 1 && b.lage.n === 1 && b.lage.orsak === 'forskning', `rutan stängd: Apples betygsfråga en gång (frågor ${b.fragor}, orsak ${b.lage.orsak})`);
  // högst var 120:e dag
  for (const c of ['428', '440']) await nyttLand(page, c);
  b = await betyg(page);
  ok(b.fragor === 1, `samma dag igen: ingen ny fråga (frågor ${b.fragor}, glada ${b.lage.glada})`);
  ok(!sidfel.length, `betygsfrågan: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);

  // ---- 3. djuplänkarna: imperium://budget och imperium://straffen i ett pågående parti ----
  await page.evaluate(() => window.__appUrlOpen({ url: 'imperium://budget' }));
  await page.waitForFunction(() => document.querySelector('#nation')?.classList.contains('show') && document.querySelector('.nattab.on')?.dataset.tab === 'budget', null, { timeout: 8000 }).catch(() => {});
  let flik = await page.evaluate(() => ({ oppen: document.querySelector('#nation')?.classList.contains('show'), flik: document.querySelector('.nattab.on')?.dataset.tab }));
  ok(flik.oppen && flik.flik === 'budget', `imperium://budget öppnar NATION → BUDGET (${JSON.stringify(flik)})`);
  await page.screenshot({ path: path.join(SHOTS, 'marknad-budget.png') });
  await page.evaluate(() => window.__appUrlOpen({ url: 'imperium://straffen' }));
  // länken tar ~1,2 s (300 ms + intervall 500 + 250 + 150) – vänta på fliken i stället för en fast tid
  await page.waitForFunction(() => document.querySelector('.nattab.on')?.dataset.tab === 'brott' && document.querySelector('#natbody .landsub .cur')?.dataset.sub === 'straffen', null, { timeout: 8000 }).catch(() => {});
  flik = await page.evaluate(() => ({ flik: document.querySelector('.nattab.on')?.dataset.tab, sub: document.querySelector('#natbody .landsub .cur')?.dataset.sub }));
  ok(flik.flik === 'brott' && flik.sub === 'straffen', `imperium://straffen öppnar BROTT → STRAFFEN (${JSON.stringify(flik)})`);
  // 1.6.4 (s2): imperium://kris – menyn öppnas och DAGENS KRIS-kortet visas
  await page.evaluate(() => window.__appUrlOpen({ url: 'imperium://kris' }));
  await page.waitForFunction(() => document.querySelector('#appscenkort')?.classList.contains('show'), null, { timeout: 8000 }).catch(() => {});
  const kris = await page.evaluate(() => ({ kort: !!document.querySelector('#appscenkort.show'), text: document.querySelector('#appscenkort .ogband')?.textContent || '' }));
  ok(kris.kort && /DAGENS KRIS/.test(kris.text), `imperium://kris visar DAGENS KRIS (${JSON.stringify(kris)})`);
  await page.screenshot({ path: path.join(SHOTS, 'marknad-kris.png') });
  await page.evaluate(() => document.querySelector('#appscenkort')?.classList.remove('show'));
  const okand = await page.evaluate(() => window.__imperiumLank('imperium://finnsinte'));
  ok(okand === false, 'en okänd länk gör ingenting');
  await ctx.close();
}

// ---- 4. FLER SPEL UTAN NÄT: den inbyggda reservlistan, svenska (med Pixelskolan) och engelska (utan), aldrig
// Imperium, länkarna med kampanjkoden (1.4.2: spelen som kom ut efter 1.2, samma namn i alla butiker) ----
const NYA = ['Last Fire: Survive the Night', 'Moon Dust Inc', '2011 Jupiter Incident Lite', 'Add & Conquer', 'Survive the Sea', 'Kurvkungen', 'Strength Stretching'];
for (const [lang, vantat, rubrik] of [
  ['sv', ['Pixelcity', 'Mobilfabriken', ...NYA, 'Momiji: Lär dig japanska', 'Pixelskolan', 'Elprisprognos: Elpris idag'], 'FLER SPEL'],
  ['en', ['Pixelcity: Life Sim', 'Smartphone Empire', ...NYA, 'Momiji: Learn Japanese'], 'MORE GAMES'],
  ['de', ['Pixelcity', 'Smartphone Empire', ...NYA, 'Momiji: Japanisch lernen'], 'MEHR SPIELE'],
]) {
  const { ctx, page, sidfel } = await sida(lang);
  await page.click('#btnFler');
  await page.waitForSelector('#appfler.show');
  await page.waitForTimeout(600);
  await page.waitForFunction(() => [...document.querySelectorAll('#aflist img')].every((x) => x.complete), null, { timeout: 20000 }).catch(() => {});   // datorn kan vara upptagen
  const r = await page.evaluate(() => ({
    namn: [...document.querySelectorAll('#aflist .afnamn')].map((x) => x.textContent),
    lankar: [...document.querySelectorAll('#aflist a')].map((x) => x.href),
    ikoner: [...document.querySelectorAll('#aflist img')].map((x) => x.complete && x.naturalWidth > 0),
    rubrik: document.querySelector('#appfler .logo').textContent,
  }));
  ok(JSON.stringify(r.namn) === JSON.stringify(vantat), `${lang}: FLER SPEL visar ${r.namn.join(', ')}`);
  ok(r.rubrik.includes(rubrik), `${lang}: rubriken «${r.rubrik.trim()}»`);
  ok(r.ikoner.length && r.ikoner.every(Boolean), `${lang}: ikonerna ligger i appen (${r.ikoner.length})`);
  ok(r.lankar.every((u) => /^https:\/\/apps\.apple\.com\/app\/id\d+\?pt=129555837&ct=imperium-flerspel&mt=8$/.test(u)) && !r.lankar.some((u) => u.includes('6840295031')), `${lang}: länkarna har kampanjkoden och aldrig Imperium själv`);
  await page.screenshot({ path: path.join(SHOTS, `marknad-flerspel-${lang}.png`) });
  await page.click('#aflist a');
  const klickat = await page.evaluate(() => window.__flerLankar);
  ok(klickat.length === 1 && klickat[0].includes('id6818844405'), `${lang}: ett tryck öppnar App Store-länken`);
  ok(!sidfel.length, `${lang}: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// ---- 5. FLER SPEL MED NÄT (12-15): listan från appar.8bitcat.io/flerspel med Apples ikoner, utan Imperium ----
{
  const { ctx, page, sidfel } = await sida('sv', null, true);
  await page.click('#btnFler');
  await page.waitForSelector('#appfler.show');
  // först reservlistan, sedan byts den mot serverns lista (Apples ikoner på mzstatic)
  await page.waitForFunction(() => [...document.querySelectorAll('#aflist img')].some((i) => i.src.includes('mzstatic.com')), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => ({
    namn: [...document.querySelectorAll('#aflist .afnamn')].map((x) => x.textContent),
    lankar: [...document.querySelectorAll('#aflist a')].map((x) => x.href),
    ikoner: [...document.querySelectorAll('#aflist img')].map((x) => ({ src: x.src, ok: x.complete && x.naturalWidth > 0 })),
  }));
  ok(r.namn.length >= 10, `med nät: FLER SPEL visar ${r.namn.length} spel från servern (${r.namn.slice(0, 5).join(', ')} …)`);
  ok(r.ikoner.length && r.ikoner.every((i) => i.src.includes('mzstatic.com') && i.ok), `med nät: Apples ikoner laddade (${r.ikoner.filter((i) => i.ok).length}/${r.ikoner.length})`);
  ok(r.lankar.every((u) => /^https:\/\/apps\.apple\.com\/[a-z]{2}\/app\/id\d+/.test(u)) && !r.lankar.some((u) => u.includes('6840295031')), 'med nät: länkarna går till App Store och aldrig Imperium själv');
  await page.screenshot({ path: path.join(SHOTS, 'marknad-flerspel-natet.png') });
  await page.click('#aflist a');
  const klickat = await page.evaluate(() => window.__flerLankar);
  ok(klickat.length === 1 && klickat[0] === r.lankar[0], `med nät: ett tryck öppnar ${klickat[0]}`);
  ok(!sidfel.length, `med nät: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// ---- 6. DELA (12-15): BJUD IN EN KOMPIS delar App Store-länken med rummets kod i texten, aldrig en webbsida ----
const ALLA_WEBB = /8bitcat\.github\.io|\.8bitcat\.io|capacitor:|localhost/;
for (const lang of ['sv', 'en']) {
  const { ctx, page, sidfel } = await sida(lang);
  // a) Capacitor Share (telefonens delningsruta)
  await page.evaluate(() => { window.__delat = []; window.Capacitor.Plugins.Share = { share: (o) => { window.__delat.push(o); return Promise.resolve({}); } }; });
  const svar = await page.evaluate(() => window.__notiser.bjudIn('QX7K'));
  const d = await page.evaluate(() => window.__delat[0] || {});
  ok(svar === 'delad' && d.url === 'https://apps.apple.com/app/id6840295031', `${lang}: delningsrutan får App Store-länken (${d.url})`);
  ok(String(d.text).includes('QX7K') && !ALLA_WEBB.test(`${d.text} ${d.url}`), `${lang}: texten har koden och ingen webbsida: «${d.text}»`);
  // b) utan Share och navigator.share: länken kopieras
  await page.evaluate(() => { delete window.Capacitor.Plugins.Share; try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); } catch { /* */ } });
  const svar2 = await page.evaluate(() => window.__notiser.bjudIn('QX7K'));
  const kopia = await page.evaluate(() => navigator.clipboard.readText());
  ok(svar2 === 'kopierad' && kopia.endsWith(' https://apps.apple.com/app/id6840295031') && kopia.includes('QX7K'), `${lang}: utan delningsruta kopieras «${kopia}»`);
  // c) rummets ruta: QR och KOPIERA LÄNKEN (webbspelets showRoomCode skriver capacitor://localhost/…?room=)
  await page.evaluate(() => {
    const url = location.origin + location.pathname + '?room=QX7K';
    document.querySelector('#qrcodeTxt').textContent = 'QX7K';
    const qr = window.qrcode(0, 'M'); qr.addData(url); qr.make();
    const img = new Image(); img.src = qr.createDataURL(5, 2); img.width = img.height = 120;
    document.querySelector('#qrimg').replaceChildren(img);
    document.querySelector('#qrurl').textContent = url.replace(/^https?:\/\//, '');
    document.querySelector('#qrcopy').style.display = 'block';
    document.querySelector('#qrcopy').onclick = () => navigator.clipboard.writeText(url);
    document.querySelector('#qrpanel').classList.add('show');
  });
  await page.waitForTimeout(300);
  const rum = await page.evaluate(() => ({ url: document.querySelector('#qrurl').textContent, qr: document.querySelector('#qrimg img')?.dataset.app }));
  ok(rum.url === 'apps.apple.com/app/id6840295031' && rum.qr === 'https://apps.apple.com/app/id6840295031', `${lang}: rummets ruta visar och QR-kodar App Store-länken (${rum.url})`);
  await page.evaluate(() => document.querySelector('#qrcopy').click());
  await page.waitForTimeout(300);
  const kopia2 = await page.evaluate(() => navigator.clipboard.readText());
  ok(kopia2.endsWith(' https://apps.apple.com/app/id6840295031') && kopia2.includes('QX7K') && !ALLA_WEBB.test(kopia2.replace('https://apps.apple.com/app/id6840295031', '')), `${lang}: KOPIERA LÄNKEN kopierar «${kopia2}»`);
  await page.screenshot({ path: path.join(SHOTS, `marknad-dela-${lang}.png`) });
  ok(!sidfel.length, `${lang} dela: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// ---- 7. VÄNKODEN (1.6.2): 🤝 VÄNNER visar din kod, lägger till en vän med kod, och inbjudan har vänkoden ----
// (vänservern är en attrapp: /vankod ger SPRK42, koden «BRV7NX» finns och tillhör «LISA»)
for (const lang of ['sv', 'en']) {
  const anrop = [];
  const { ctx, page, sidfel } = await sida(lang, null, false, (c) => c.route('https://imperium.8bitcat.io/**', async (r) => {
    const p = new URL(r.request().url()).pathname, d = JSON.parse(r.request().postData() || '{}');
    anrop.push({ p, d });
    const json = (o, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
    if (p === '/vankod') return json({ ok: true, kod: 'SPRK42' });
    if (p === '/registrera') return json({ ok: true, push: false });
    if (p === '/bli-vanner') return d.kod === 'BRV7NX' ? json({ ok: true, namn: 'Lisa' }) : json({ ok: false, fel: 'okänd kod' }, 404);
    if (p === '/vanner') return json({ ok: true, vanner: anrop.some((a) => a.p === '/bli-vanner' && a.d.kod === 'BRV7NX') ? [{ vid: 'a'.repeat(16), namn: 'Lisa', push: true }] : [] });
    return json({ ok: false }, 404);
  }));
  const knapp = await page.evaluate(() => ({ start: !!document.querySelector('#btnVanner'), meny: !!document.querySelector('#appmeny [data-van]'), text: document.querySelector('#btnVanner')?.textContent }));
  ok(knapp.start && knapp.meny, `${lang}: knappen ${knapp.text} finns i startmenyn och ☰-menyn`);
  ok(!anrop.length, `${lang}: ingen registreras hos vänservern bara av att starta appen (${anrop.length} anrop)`);
  await page.click('#btnVanner');
  await page.waitForSelector('#appvan.show');
  await page.waitForFunction(() => document.querySelector('#avkod')?.textContent === 'SPRK42', null, { timeout: 8000 }).catch(() => {});
  const kod = await page.evaluate(() => document.querySelector('#avkod').textContent);
  ok(kod === 'SPRK42', `${lang}: VÄNNER visar din vänkod (${kod})`);
  await page.fill('#avin', 'zzz999');
  await page.click('#avlagg');
  await page.waitForTimeout(600);
  const fel1 = await page.evaluate(() => document.querySelector('#avsvar').textContent);
  ok(fel1 && !/^…$/.test(fel1), `${lang}: fel kod → «${fel1}»`);
  await page.fill('#avin', 'brv-7nx');
  await page.click('#avlagg');
  await page.waitForFunction(() => /LISA/.test(document.querySelector('#avsvar')?.textContent || ''), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => ({ svar: document.querySelector('#avsvar').textContent, lista: document.querySelector('#avlista').textContent }));
  ok(/LISA/.test(r.svar) && /LISA/.test(r.lista), `${lang}: kompisens kod (brv-7nx) gör er till vänner: «${r.svar}» · listan «${r.lista.trim()}»`);
  ok(anrop.some((a) => a.p === '/bli-vanner' && a.d.kod === 'BRV7NX' && /^[0-9a-f]{16}$/.test(a.d.vid)), `${lang}: servern fick koden tvättad (BRV7NX) och ditt vän-id`);
  await page.screenshot({ path: path.join(SHOTS, `marknad-vanner-${lang}.png`) });
  await page.click('#avstang');
  // inbjudan: rumskoden och vänkoden i texten, App Store-länken som länk
  await page.evaluate(() => { window.__delat = []; window.Capacitor.Plugins.Share = { share: (o) => { window.__delat.push(o); return Promise.resolve({}); } }; });
  await page.evaluate(() => window.__notiser.bjudIn('QX7K'));
  const d = await page.evaluate(() => window.__delat[0] || {});
  ok(d.url === 'https://apps.apple.com/app/id6840295031' && /QX7K/.test(d.text) && /SPRK42/.test(d.text) && !ALLA_WEBB.test(d.text), `${lang}: inbjudan har rumskoden och vänkoden: «${d.text}»`);
  ok(!sidfel.length, `${lang} vänner: inga sidfel ${sidfel.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

await browser.close();
srv.close();
console.log(fel ? `\n${fel} FEL` : '\nALLT GRÖNT');
process.exit(fel ? 1 : 0);
