// Prov av lobbyn (www-app/lobby.js + vänservern /varld/*, /varldar, /online): två telefoner mot den riktiga servern
// imperium.8bitcat.io och PeerJS. Värden öppnar en publik värld från lobbyn, kompisen ser den i listan och går in,
// räknaren och pulsen räknar två spelare. Låtsasspelarna raderas på slutet (admin-nyckeln). Slutkod 0 = ALLT GRÖNT.
// Skärmbilder i .smoke/lobby-*.png.
//   node app/build.mjs && node app/tools/lobby-test.mjs [--lang en] [--server http://localhost:8817]
// --server: en lokal vänserver (cd server && npx wrangler dev --port 8817 --var ADMIN:<nyckeln>) i stället för den riktiga.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const SHOTS = path.join(APP, '..', '.smoke');
const SERVER = (process.argv.includes('--server') ? process.argv[process.argv.indexOf('--server') + 1] : 'https://imperium.8bitcat.io').replace(/\/+$/, '');
const VANSERVER = SERVER === 'https://imperium.8bitcat.io' ? '' : `&vanserver=${encodeURIComponent(SERVER)}`;
const LANG = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : 'sv';
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
if (!fs.existsSync(path.join(WWW, 'app', 'lobby.js'))) throw new Error('app/www saknar lobby.js – kör node app/build.mjs');
fs.mkdirSync(SHOTS, { recursive: true });

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch();
let fel = 0;
const ok = (v, t) => { console.log(`${v ? '✓' : '✗'} ${t}`); if (!v) fel++; };
const vids = [];

async function telefon(namn) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((n) => { try { localStorage.setItem('imperium.app.namn', n); localStorage.setItem('imperium.app.guide', 'hoppad'); const d = new Date(), i = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!localStorage.getItem('imperium.app.svit')) localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] })); } catch { /* */ } }, namn);
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  const sidfel = [];
  page.on('pageerror', (e) => sidfel.push(e.message));
  await page.goto(`${BAS}/?lang=${LANG}${VANSERVER}`, { waitUntil: 'domcontentloaded' });
  await page.addStyleTag({ content: '#appsvit, #appnytt, #appbetyg, #appjul { display: none !important; }' });   // (välkomstrutorna provas av guide-test)
  await page.waitForSelector('#btnJoin');
  await page.waitForFunction(() => !!window.__lobby && !!window.__vanner);
  vids.push(await page.evaluate(() => window.__vanner.vid()));
  return { ctx, page, sidfel };
}
// appens välkomstrutor (dagssviten, «nytt i versionen», betyget) kommer en stund efter start – stäng dem före varje tryck
const rensa = (p) => p.evaluate(() => { for (const e of document.querySelectorAll('#appsvit.show, #appnytt.show, #appbetyg.show, #appjul.show')) { e.classList.remove('show'); e.style.display = 'none'; } document.querySelector('#eventovl.show')?.classList.remove('show'); });
const tryck = async (p, sel) => { await p.waitForTimeout(300); await rensa(p); await p.click(sel); };
const shot = (p, n) => p.screenshot({ path: path.join(SHOTS, `lobby-${n}${LANG === 'sv' ? '' : '-' + LANG}.png`) });

const A = await telefon('PROVVÄRD'), B = await telefon('PROVKOMPIS');
// 1) startmenyn: räknaren
await A.page.evaluate(() => window.__lobby.pinga());
await A.page.waitForFunction(() => (document.querySelector('#lbraknare')?.textContent || '').length > 3, null, { timeout: 20000 }).catch(() => {});
ok(((await A.page.textContent('#lbraknare').catch(() => '')) || '').length > 3, `startmenyn visar räknaren: «${await A.page.textContent('#lbraknare').catch(() => '')}»`);
await shot(A.page, '1-meny');
// 2) värden: SPELA MED KOMPISAR → lobbyn → SKAPA VÄRLD → ALLA → ÖPPNA VÄRLDEN
await tryck(A.page, '#btnJoin');
ok(await A.page.isVisible('#applobby'), 'SPELA MED KOMPISAR öppnar lobbyn');
ok(!(await A.page.isVisible('#join')), 'webbens ruta visas inte');
await A.page.waitForFunction(() => window.__lobby.las()?.ok !== undefined, null, { timeout: 20000 }).catch(() => {});
await shot(A.page, '2-lobby');
await tryck(A.page, '#lbskapa');
ok(await A.page.isVisible('#lbform'), 'SKAPA VÄRLD visar formuläret med ett namnförslag');
const varldNamn = 'PROVVÄRLD ' + Math.floor(Math.random() * 900 + 100);
await A.page.fill('#lbvarld', varldNamn);
await tryck(A.page, '#lballa');
// u4: två spelare (så att världen blir full och den fjärde telefonen får titta), snabb fart
await tryck(A.page, '#lbmax [data-v="2"]');
await tryck(A.page, '#lbfart [data-v="snabb"]');
await shot(A.page, '3-skapa');
await tryck(A.page, '#lbstarta');
await A.page.waitForFunction(() => /^[A-Z0-9]{4}$/.test((document.querySelector('#qrcodeTxt')?.textContent || '').trim()) && window.IMPERIUM?.hosting, null, { timeout: 60000 });
const kod = (await A.page.textContent('#qrcodeTxt')).trim();
ok(/^[A-Z0-9]{4}$/.test(kod), `värden har rummet ${kod}`);
await A.page.waitForFunction(() => !!window.__lobby.min(), null, { timeout: 20000 }).catch(() => {});
ok(!!(await A.page.evaluate(() => window.__lobby.min())), 'världen är anmäld hos servern');
const ramSrc = await A.page.evaluate(() => document.querySelector('#roomserver')?.getAttribute('src') || '');
ok(/max=2/.test(ramSrc) && /fart=snabb/.test(ramSrc), `värdens ram får inställningarna (${ramSrc.replace(/name=[^&]*/, 'name=…')})`);
// vänner (för vänfliken): kompisen skriver värdens vänkod
const vkA = await A.page.evaluate(() => window.__vanner.minKod());
const bv = await B.page.evaluate((k) => window.__vanner.laggTillKod(k), vkA);
ok(bv?.ok, `kompisen och värden blir vänner (${JSON.stringify(bv)})`);
// 3) kompisen: lobbyn visar världen → GÅ IN
await tryck(B.page, '#btnJoin');
await B.page.waitForFunction((k) => !!document.querySelector(`#lblista [data-kod="${k}"]`), kod, { timeout: 30000 }).catch(() => {});
ok(await B.page.isVisible(`#lblista [data-kod="${kod}"]`), `kompisen ser ${varldNamn} i listan med GÅ IN`);
const radText = await B.page.textContent(`#lblista .lbv:has([data-kod="${kod}"])`).catch(() => '');
ok(/PROVVÄRLD/.test(radText) && /PROVVÄRD/.test(radText) && /1\/2/.test(radText), `raden: «${radText.replace(/\s+/g, ' ').trim()}»`);
await shot(B.page, '4-listan');
await tryck(B.page, `#lblista [data-kod="${kod}"]`);
await B.page.waitForFunction(() => window.IMPERIUM?.mode === 'player', null, { timeout: 60000 }).catch(() => {});
ok(await B.page.evaluate(() => window.IMPERIUM?.mode === 'player'), 'kompisen är inne i världen');
// kompisen väljer Sverige som hemland (världens kort ska visa landet)
await B.page.waitForFunction(() => (window.__imperium?.globe?.countries || []).length > 100, null, { timeout: 60000 }).catch(() => {});
await B.page.evaluate(() => { const g = window.__imperium.globe, c = g.getCountry('752'); g.onSelect(c); });
await B.page.waitForTimeout(400); await rensa(B.page);
await B.page.evaluate(() => document.querySelector('#claimbtn')?.click());
await A.page.waitForFunction(() => (window.IMPERIUM.players || []).some((p) => p.home === '752'), null, { timeout: 20000 }).catch(() => {});
ok(await A.page.evaluate(() => (window.IMPERIUM.players || []).some((p) => p.name === 'PROVKOMPIS' && p.home === '752')), 'kompisen har Sverige hos värden');
// s4: snabbmeddelande från värden syns hos kompisen
await A.page.waitForSelector('#vbsnabb.show', { timeout: 10000 }).catch(() => {});
ok(await A.page.isVisible('#vbsnabb'), 'värden har 💬 SNABBMEDDELANDEN');
await tryck(A.page, '#vbsnabb');
await shot(A.page, '7-snabb');
await tryck(A.page, '#vbpalett [data-fras="allians"]');
await B.page.waitForFunction(() => /PROVVÄRD/.test(document.querySelector('#vbslips')?.textContent || ''), null, { timeout: 15000 }).catch(() => {});
ok(/PROVVÄRD/.test(await B.page.textContent('#vbslips').catch(() => '')), `kompisen ser lappen: «${(await B.page.textContent('#vbslips').catch(() => '')).trim()}»`);
await shot(B.page, '8-lappen');
// 4) pulsen: två spelare
await A.page.waitForFunction(() => (window.IMPERIUM.players || []).filter((p) => !p.offline).length >= 2, null, { timeout: 30000 }).catch(() => {});
await A.page.evaluate(() => window.__lobby.puls());
await new Promise((r) => setTimeout(r, 1500));
const lista = await (await fetch(SERVER + '/varldar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
const w = lista.varldar.find((x) => x.kod === kod);
ok(w && w.spelare === 2 && w.publik !== 0, `servern: ${kod} har 2 spelare (${JSON.stringify(w)})`);
ok(lista.spelar >= 2, `räknaren: ${lista.online} online, ${lista.spelar} spelar, ${lista.antal} världar`);
ok(w?.lista?.some(([n, l]) => n === 'PROVKOMPIS' && l === '752') && w.fart === 'snabb' && w.max === 2, `servern har spelarna och länderna (${JSON.stringify(w?.lista)})`);
await shot(A.page, '5-varden');
// imperium-guide s8: KOALITIONER – värden (Norge) bjuder in kompisen (Sverige), kompisen säger ja. De kan inte anfalla
// varandra, världens kort visar koalitionen och världens segervillkor räknar deras samlade länder.
const faktion = async (p) => {
  await p.waitForSelector('#factionpick.show', { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => document.querySelector('#factionlist .cbcard')?.click());
  await p.waitForTimeout(800);
  // (klockan står still under provet, så att inga händelserutor lägger sig över knapparna)
  await p.evaluate(() => { const c = window.IMPERIUM.solo?.clock; if (c) c.paused = true; document.querySelectorAll('.overlay.show').forEach((o) => { if (!/^vb/.test(o.id)) o.classList.remove('show'); }); });
};
await faktion(B.page);
await A.page.evaluate(() => { const g = window.__imperium.globe; g.onSelect(g.getCountry('578')); });
await A.page.waitForTimeout(400); await rensa(A.page);
await A.page.evaluate(() => document.querySelector('#claimbtn')?.click());
await A.page.waitForFunction(() => window.IMPERIUM.me?.home === '578', null, { timeout: 20000 }).catch(() => {});
ok(await A.page.evaluate(() => window.IMPERIUM.me?.home === '578'), 'värden har Norge');
await faktion(A.page);
await A.page.waitForSelector('#vbkoal.show', { timeout: 10000 }).catch(() => {});
ok(await A.page.isVisible('#vbkoal'), 'värden har 🤝 KOALITIONER bredvid 💬');
await tryck(A.page, '#vbkoal');
await A.page.waitForSelector('#vbkoalp.show [data-bjud="PROVKOMPIS"]', { timeout: 10000 }).catch(() => {});
ok(await A.page.isVisible('#vbkoalp [data-bjud="PROVKOMPIS"]'), 'rutan KOALITIONER: BJUD IN vid kompisen');
await shot(A.page, 'k1-koalitioner');
await A.page.click('#vbkoalp [data-bjud="PROVKOMPIS"]');
await B.page.waitForSelector('#vbkoalinv.show', { timeout: 15000 }).catch(() => {});
const invText = (await B.page.textContent('#vbkoalinv').catch(() => '')).replace(/\s+/g, ' ');
ok(/PROVVÄRD/.test(invText) && await B.page.isVisible('#vbkoalinv [data-svar="ja"]'), `kompisen får inbjudan: «${invText.slice(0, 120)}»`);
await shot(B.page, 'k2-inbjudan');
await B.page.click('#vbkoalinv [data-svar="ja"]');
await B.page.waitForFunction(() => /KOALITION/.test(document.querySelector('#vbslips')?.textContent || ''), null, { timeout: 8000 }).catch(() => {});
ok(/KOALITION/.test(await B.page.textContent('#vbslips').catch(() => '')), `kompisen ser lappen: «${(await B.page.textContent('#vbslips').catch(() => '')).trim()}»`);
await shot(B.page, 'k4-lappen');
await A.page.waitForFunction(() => { const p = window.IMPERIUM.players || []; const a = p.find((x) => x.name === 'PROVVÄRD'), b = p.find((x) => x.name === 'PROVKOMPIS'); return a?.koal && a.koal === b?.koal; }, null, { timeout: 15000 }).catch(() => {});
ok(await A.page.evaluate(() => { const p = window.IMPERIUM.players || []; const a = p.find((x) => x.name === 'PROVVÄRD'), b = p.find((x) => x.name === 'PROVKOMPIS'); return !!a?.koal && a.koal === b?.koal; }), 'värden och kompisen är i samma koalition');
await A.page.waitForFunction(() => /DIN KOALITION/.test(document.querySelector('#vbkoalp')?.textContent || ''), null, { timeout: 5000 }).catch(() => {});
ok(/PROVKOMPIS/.test(await A.page.textContent('#vbkoalp .vbdin').catch(() => '')), 'rutan visar DIN KOALITION med kompisen');
await shot(A.page, 'k3-din-koalition');
await A.page.click('#vbkoalp [data-x]');
// kompisen tittar på Norge: inget anfall, och värden nekar ett anfall som går förbi knappen
await B.page.evaluate(() => { const q = document.querySelector('#qrpanel'); if (q) q.style.display = 'none'; const g = window.__imperium.globe; g.onSelect(g.getCountry('578')); });
await B.page.waitForTimeout(500);
const norge = (await B.page.textContent('#istatus').catch(() => '')).replace(/\s+/g, ' ');
ok(/DIN KOALITION/.test(norge) && !(await B.page.isVisible('#justifybtn')) && !(await B.page.isVisible('#attackbtn')), `Norge hos kompisen: «${norge}» utan anfallsknappar`);
await shot(B.page, 'k5-norge');
await B.page.evaluate(() => window.__imperium.koal.pvp('578'));
await B.page.waitForTimeout(1500);
ok(await A.page.evaluate(() => { const h = document.querySelector('#roomserver')?.contentWindow?.IMPERIUM; return !h?.pvpPending && !(h?.battles?.queued || []).length; }), 'värden nekar anfallet mellan koalitionens medlemmar');
// världens kort hos servern: koalitionen (nummer 1 sist i spelarlistan)
await A.page.evaluate(() => window.__lobby.puls());
await new Promise((r) => setTimeout(r, 1500));
const wk = (await (await fetch(SERVER + '/varldar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json()).varldar.find((x) => x.kod === kod);
ok((wk?.lista || []).filter((r) => r[3] === 1).length === 2, `servern har koalitionen i världens kort (${JSON.stringify(wk?.lista)})`);
// segern: värden ger koalitionen länder upp till målet – båda får segerrutan med båda namnen
const mal = await A.page.evaluate(() => document.querySelector('#roomserver').contentWindow.__imperium.koal.mal());
await A.page.evaluate((mal) => {
  const w = document.querySelector('#roomserver').contentWindow, h = w.IMPERIUM, tagna = new Set();
  for (const p of h.players) for (const c of p.claims || []) tagna.add(c);
  const fria = w.__imperium.globe.countries.map((c) => c.id).filter((id) => id && !tagna.has(id) && !h.hostWorld.aiOwned[id]);
  const a = h.players.find((p) => p.name === 'PROVVÄRD'), b = h.players.find((p) => p.name === 'PROVKOMPIS');
  const behov = mal - a.claims.length - b.claims.length;
  b.claims.push(...fria.slice(0, Math.ceil(behov / 2)));
  a.claims.push(...fria.slice(Math.ceil(behov / 2), behov));
}, mal);
ok(true, `segermålet: ${mal} länder`);
for (const t of [A, B]) await t.page.waitForSelector('#vbseger.show', { timeout: 30000 }).catch(() => {});
const segA = (await A.page.textContent('#vbseger').catch(() => '')).replace(/\s+/g, ' '), segB = (await B.page.textContent('#vbseger').catch(() => '')).replace(/\s+/g, ' ');
ok(/NI VANN TILLSAMMANS/.test(segA) && /PROVKOMPIS/.test(segA) && /PROVVÄRD/.test(segA), `värdens segerruta: «${segA.slice(0, 140)}»`);
ok(/NI VANN TILLSAMMANS/.test(segB), 'kompisen får samma segerruta');
await A.page.waitForTimeout(1200);
await shot(A.page, 'k6-seger');
await shot(B.page, 'k7-seger-kompis');
const segKnappar = await B.page.evaluate(() => [...document.querySelectorAll('#vbseger .btn, #vbkoalinv .btn, #vbkoal')].map((e) => { const r = e.getBoundingClientRect(); return r.width && r.height ? Math.min(r.width, r.height) : 99; }));
ok(segKnappar.every((m) => m >= 44), `knapparna är minst 44 punkter (${segKnappar.join(', ')})`);
await B.page.click('#vbseger [data-x]');
await A.page.click('#vbseger [data-x]');
await A.page.evaluate(() => window.__lobby.puls());
await new Promise((r) => setTimeout(r, 1500));
const ws = (await (await fetch(SERVER + '/varldar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json()).varldar.find((x) => x.kod === kod);
ok(/PROVVÄRD/.test(ws?.seger || '') && /PROVKOMPIS/.test(ws?.seger || ''), `listan visar att världen är vunnen (${ws?.seger})`);
// kompisen lämnar koalitionen
await tryck(B.page, '#vbkoal');
await B.page.waitForSelector('#vbkoalp.show [data-lamna]', { timeout: 10000 }).catch(() => {});
await B.page.click('#vbkoalp [data-lamna]');
await B.page.click('#vbkoalp [data-lamna]');
await A.page.waitForFunction(() => !(window.IMPERIUM.players || []).some((p) => p.koal), null, { timeout: 15000 }).catch(() => {});
ok(await A.page.evaluate(() => !(window.IMPERIUM.players || []).some((p) => p.koal)), 'kompisen lämnade: koalitionen är upplöst');
await A.page.waitForFunction(() => /SLUT|LÄMNADE/.test(document.querySelector('#vbslips')?.textContent || ''), null, { timeout: 5000 }).catch(() => {});
ok(await A.page.evaluate(() => /SLUT|LÄMNADE/.test(document.querySelector('#vbslips')?.textContent || '')), `värden ser lappen: «${(await A.page.textContent('#vbslips').catch(() => '')).trim()}»`);
await shot(A.page, 'k8-lamnade');
await B.page.click('#vbkoalp [data-x]').catch(() => {});
// u6: vänfliken hos värden visar kompisen i världen som Sverige
await B.page.evaluate(() => window.__lobby.pinga());
// (värden går tillfälligt till lobbyn i en ny flik-lik vy: lobbyn byggs men spelet ligger kvar under)
const vl = await A.page.evaluate(async () => { const r = await window.__lobby.post('/varldar', { tz: 60 }); return r.vanlage || []; });
const bI = vl.find((v) => v.namn === 'PROVKOMPIS');
ok(bI?.on && bI.land === '752', `vännernas läge: kompisen spelar som Sverige (${JSON.stringify(bI)})`);
// s5 + u5: en fjärde telefon ser den fulla världen, öppnar kortet och tittar
const D = await telefon('PROVTITTARE');
await tryck(D.page, '#btnJoin');
await D.page.waitForFunction((k) => !!document.querySelector(`#lblista [data-kort="${k}"]`), kod, { timeout: 30000 }).catch(() => {});
ok(await D.page.isVisible(`#lblista [data-kod="${kod}"][data-spec="1"]`), 'den fulla världen har 👁 TITTA i listan');
ok(await D.page.isVisible('#lbkvall .lbv'), `Kvällens krig syns i lobbyn: «${(await D.page.textContent('#lbkvall').catch(() => '')).replace(/\s+/g, ' ').trim()}»`);
await shot(D.page, '9-kvall-och-full');
await D.page.click(`#lblista [data-kort="${kod}"] .lbtxt`);
await D.page.waitForSelector('#lbkort.show', { timeout: 5000 }).catch(() => {});
const kortText = (await D.page.textContent('#lbkort').catch(() => '')).replace(/\s+/g, ' ');
ok(/PROVKOMPIS/.test(kortText) && /SVERIGE|SWEDEN/.test(kortText), `världens kort: «${kortText.slice(0, 160)}»`);
await shot(D.page, '10-kortet');
await tryck(D.page, '#lbkort [data-ga="spec"]');
await D.page.waitForFunction(() => window.IMPERIUM?.mode === 'player' && window.IMPERIUM?.me?.spec, null, { timeout: 60000 }).catch(() => {});
await D.page.waitForSelector('#vbtittar.show', { timeout: 10000 }).catch(() => {});
ok(await D.page.isVisible('#vbtittar'), 'åskådaren ser «👁 DU TITTAR» med LÄMNA');
ok(await A.page.evaluate(() => (window.IMPERIUM.players || []).filter((p) => p.spec).length === 1), 'värden har en åskådare som inte tar plats');
await shot(D.page, '11-tittar');
// s6 + u5: rummets ruta hos värden – spelarna, topplistan och KASTA UT
await rensa(A.page);
await A.page.evaluate(() => { const q = document.querySelector('#qrpanel'); if (q.style.display === 'none' || !q.style.display) document.querySelector('#topright')?.click(); });
await A.page.waitForSelector('#vbrum [data-ut]', { timeout: 10000 }).catch(() => {});
ok(await A.page.isVisible('#vbrum [data-ut="PROVKOMPIS"]'), 'värden ser KASTA UT vid kompisen');
await shot(A.page, '12-rummet');
await A.page.click('#vbrum [data-topp]');
await A.page.waitForSelector('#vbtopp.show', { timeout: 5000 }).catch(() => {});
ok(/PROVKOMPIS/.test(await A.page.textContent('#vbtopp').catch(() => '')), 'VÄRLDENS TOPPLISTA visar spelarna');
await shot(A.page, '13-topplistan');
await A.page.click('#vbtopp [data-x]');
await A.page.click('#vbrum [data-ut="PROVKOMPIS"]');
await A.page.click('#vbrum [data-ut="PROVKOMPIS"]');
await B.page.waitForFunction(() => window.IMPERIUM?.kicked === true, null, { timeout: 15000 }).catch(() => {});
ok(await B.page.evaluate(() => window.IMPERIUM?.kicked === true).catch(() => true), 'kompisen kastades ut');
await A.page.waitForFunction(() => !(window.IMPERIUM.players || []).some((p) => p.name === 'PROVKOMPIS'), null, { timeout: 10000 }).catch(() => {});
ok(await A.page.evaluate(() => !(window.IMPERIUM.players || []).some((p) => p.name === 'PROVKOMPIS')), 'kompisen är borta ur världen och Sverige är fritt');
// m6: värden försvinner (ramen tas bort) – åskådaren ser «PROVVÄRD ÄR BORTA – VÄRLDEN VÄNTAR»
await A.page.evaluate(() => document.querySelector('#roomserver')?.remove());
await D.page.waitForSelector('#vbborta.show', { timeout: 40000 }).catch(() => {});
ok(/PROVVÄRD/.test(await D.page.textContent('#vbborta').catch(() => '')), `åskådaren ser: «${(await D.page.textContent('#vbborta').catch(() => '')).trim()}»`);
await shot(D.page, '14-borta');
// 5) den tomma lobbyn (ingen värld)
const C = await telefon('PROVTOM');
await C.page.route(`${SERVER}/varldar`, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, online: 1, spelar: 0, antal: 0, idag: 7, varldar: [], vanner: [] }) }));
await tryck(C.page, '#btnJoin');
await C.page.waitForSelector('#lblista [data-lbtom]', { timeout: 20000 }).catch(() => {});
ok(await C.page.isVisible('#lblista [data-lbtom]'), 'tom lobby: ÖPPNA EN PUBLIK VÄRLD och BJUD IN');
ok(/7/.test(await C.page.textContent('#lbrad')), `under 3 online: «${await C.page.textContent('#lbrad')}»`);
await shot(C.page, '6-tom');
// knapparna ska rymmas och inte ligga bakom något
const bakom = await C.page.evaluate(() => ['#lbnu', '#lbskapa', '#lbvanner', '#lbgo', '#lbtillbaka'].filter((s) => {
  const e = document.querySelector(s); const r = e.getBoundingClientRect();
  if (r.right > innerWidth + 1 || r.width < 40) return true;
  e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect();
  const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !(t === e || e.contains(t));
}));
ok(!bakom.length, `lobbyns knappar syns och går att trycka (${bakom.join(', ') || 'alla'})`);
for (const t of [A, B, C, D]) ok(!t.sidfel.length, `inga sidfel ${t.sidfel.join(' | ')}`);

// städa: världen stängs och låtsasspelarna raderas
await A.page.evaluate(async ([k, bas]) => { const v = JSON.parse(localStorage.getItem('imperium.app.van')); await fetch(bas + '/varld/stang', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: v.vid, hemlig: v.hemlig, kod: k }) }); }, [kod, SERVER]);
try {
  const adm = fs.readFileSync('C:/Users/palss/.secrets/imperium-admin.txt', 'utf8').trim();
  for (const v of vids) await fetch(SERVER + '/admin/radera', { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin': adm }, body: JSON.stringify({ vid: v }) });
  console.log(`(städat: ${vids.length} låtsasspelare)`);
} catch (e) { console.log('(ingen städning:', e.message, ')'); }
await browser.close();
srv.close();
console.log(fel ? `\n${fel} FEL` : '\nALLT GRÖNT');
process.exit(fel ? 1 : 0);
