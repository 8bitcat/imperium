// Prov av GUIDEN (www-app/guide.js, grundregel 1c): spelar guiden från första starten till första segern i iPhone-mått
// (390×844 och 430×932, notch och hemindikator avdragna), med riktiga tryck mitt på knappen som lyser. Kontrollerar
// att knappen går att trycka på genom hålet, att resten av skärmen är spärrad, att HOPPA ÖVER (med «är du säker») och
// 🎓 GUIDEN fungerar och att striden går att vinna med armén guiden ger. 12-21 (apprapporten imperium-guide): sex steg,
// högst två fiender och tre gåvor (m2), SPELA SJÄLV (430) eller LÅT GENERALEN SPELA (390, under en minut) (m3),
// HÅLL LANDET med INTEGRATIONSKONTOR (m5), krigsgångens bockar (m6), kraven (m9) och ⚡ SNABBSTART (s4).
// Slutkod 0 = ALLT GRÖNT.
// Skärmbilderna hamnar i .smoke/guide-<bredd>-NN-*.png – titta på dem.
//   node app/tools/guide-test.mjs [--lang en]      (kör node app/build.mjs först)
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
if (!fs.existsSync(path.join(WWW, 'app', 'guide.js'))) throw new Error('app/www saknar guiden – kör node app/build.mjs');
fs.mkdirSync(SHOTS, { recursive: true });
const LANG = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : null;

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });

let fel = 0;
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel++; };
const vila = (ms) => new Promise((r) => setTimeout(r, ms));

// sviten har redan gett dagens belöning (annars ligger svitrutan först), notch 47 och hemindikator 34 punkter
const FORE = () => {
  try {
    const d = new Date(), i = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!localStorage.getItem('imperium.app.svit')) localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] }));
    localStorage.setItem('imperium.jul.visad', i);
  } catch { /* */ }
  addEventListener('DOMContentLoaded', () => { const r = document.documentElement.style; r.setProperty('--sat', '47px'); r.setProperty('--sab', '34px'); });
};

const SV = !LANG || LANG === 'sv';
async function kor(W, H, snabb = false) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  await ctx.addInitScript(FORE);
  const page = await ctx.newPage();
  const konsol = [];
  page.on('pageerror', (e) => konsol.push(String(e)));
  // statistiken: vad guiden skickar (namn och fält) – appens __appBelon.stat lindas in
  await ctx.addInitScript(() => {
    window.__provStat = [];
    const vakta = () => {
      const b = window.__appBelon;
      if (!b?.stat || b.__prov) return setTimeout(vakta, 200);
      const f = b.stat; b.__prov = 1;
      b.stat = (...a) => { window.__provStat.push(a); return f.apply(b, a); };
    };
    vakta();
  });
  await page.goto(`${BAS}/index.html?guide=1${LANG ? '&lang=' + LANG : ''}`, { waitUntil: 'domcontentloaded', timeout: 120000 });   // en upptagen dator laddar långsamt
  await page.waitForFunction(() => window.__guide && window.IMPERIUM, null, { timeout: 60000 });
  await page.waitForFunction(() => window.__guide.las(), null, { timeout: 15000 }).catch(() => {});
  if (snabb) await page.evaluate(() => { window.__provSnabb = 1; });
  let nr = 0;
  const bild = async (namn) => { nr++; await page.screenshot({ path: path.join(SHOTS, `guide-${W}${snabb ? 's' : ''}-${String(nr).padStart(2, '0')}-${namn}.png`) }); };
  const nu = () => page.evaluate(() => {
    const v = window.__guide.nu(), g = window.__guide.las();
    if (!v) return { g, v: null };
    const el = v.mal && v.mal.isConnected ? v.mal : null;
    const r = el?.getBoundingClientRect();
    const syns = document.querySelector('#appguide')?.style.display !== 'none';
    let traff = null, spärr = null;
    if (r && r.width > 2) {
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const e = document.elementFromPoint(x, y);
      traff = !!e && (e === el || el.contains(e));
      if (v.titta) traff = !!e?.closest?.('#appguide') ? 'spärrad' : false;   // ringen visar något – det tar inga tryck
      const pr = document.querySelector('#appguide .gkort').getBoundingClientRect();
      // en punkt långt från knappen och kortet ska vara spärrad
      const px = r.left > innerWidth / 2 ? 12 : innerWidth - 12, py = Math.abs(innerHeight / 2 - (r.top + r.height / 2)) > 120 ? innerHeight / 2 : (r.top > innerHeight / 2 ? 100 : innerHeight - 100);
      const e2 = document.elementFromPoint(px, py);
      spärr = !!e2?.closest?.('#appguide') && !(px >= pr.left && px <= pr.right && py >= pr.top && py <= pr.bottom) ? e2.className : (e2?.closest?.('.gkort') ? 'kort' : String(e2?.id || e2?.className || e2?.tagName));
    }
    const kort = document.querySelector('#appguide .gkort')?.getBoundingClientRect();
    return { g, v: { text: v.text, sub: v.sub, steg: v.steg || 0, knapp: v.knapp || null, dim: v.dim, syns, titta: !!v.titta,
      mal: r && r.width > 2 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null, traff, spärr,
      kortUt: kort ? (kort.left < 0 || kort.right > innerWidth + 1 || kort.top < 0 || kort.bottom > innerHeight + 1) : null,
      kortOver: kort && r ? !(kort.bottom <= r.top || kort.top >= r.bottom || kort.right <= r.left || kort.left >= r.right) : null } };
  });

  // något annat framför (händelse, ny-ruta): välj första valet / stäng
  const stangFramfor = () => page.evaluate(() => {
    const ev = document.querySelector('#eventovl.show');
    if (ev) { const b = [...ev.querySelectorAll('button')].find((x) => !x.disabled && x.offsetParent); b?.click(); return 'händelse'; }
    const o = [...document.querySelectorAll('.overlay.show')].find((x) => !['menu', 'factionpick', 'cbchooser', 'demands', 'bresult', 'chooser'].includes(x.id));
    if (o) { const b = [...o.querySelectorAll('button')].reverse().find((x) => !x.disabled && x.offsetParent); b?.click(); return o.id || 'ruta'; }
    return null;
  });
  const sett = new Set();
  const stegSett = new Set();
  let slut = false, varv = 0, segrade = false, gav = null;
  let egna0 = null, stridLage = null, valKort = false, generalT = 0, generalSek = null, snabbT = 0, snabbStrid = null, forstaSnabb = null;
  while (!slut && varv++ < 500) {
    const { g, v } = await nu();
    if (!g && snabbT && !snabbStrid) { await vila(300); continue; }   // snabbstarten väljer land och faktion själv
    // m2: armén före gåvorna, och fienderna i första striden
    if (g?.fas === 4 && egna0 == null) egna0 = await page.evaluate(() => { const s = window.IMPERIUM.solo; return s.army.units.length + (s.buildQueue || []).filter((q) => q.type && !q.building).length; });
    if (g?.fas === 5 && !stridLage) {
      stridLage = await page.evaluate(() => { const b = window.IMPERIUM.battle; if (!b?.units) return null; const m = b.mySide < 0 ? 0 : b.mySide; return { mina: b.units.filter((u) => u.side === m).length, fiender: b.units.filter((u) => u.side !== m).length, fart: b.o.fiendeFart }; });
      if (stridLage) {
        console.log(`  striden: ${stridLage.mina} egna mot ${stridLage.fiender} fiender, fiendens fart ×${stridLage.fart}`);
        ok(stridLage.fiender >= 1 && stridLage.fiender <= 2, `${W}: guidens strid möter högst två fiender (${stridLage.fiender})`);
        ok(stridLage.mina - egna0 <= 3, `${W}: guiden bjuder på högst tre förband (${stridLage.mina - egna0}, ${stridLage.mina} egna)`);
        ok(stridLage.fart === 2, `${W}: fiendens tur går dubbelt så fort i guidens strid (×${stridLage.fart})`);
        if (snabb && !snabbStrid) {
          snabbStrid = Math.round((Date.now() - snabbT) / 1000);
          ok(snabbStrid <= 75, `${W}: ⚡ SNABBSTART – striden börjar efter ${snabbStrid} s`);
          await bild('snabbstart-strid');
          break;
        }
      }
    }
    if (generalT && !generalSek && g?.slut) { generalSek = Math.round((Date.now() - generalT) / 1000); console.log(`  generalen avgjorde striden på ${generalSek} s`); }
    if (!g) { slut = true; break; }
    // något annat framför (händelse, ny-ruta): välj första valet / stäng
    const framfor = await stangFramfor();
    if (framfor) { console.log(`  (stängde ${framfor})`); await vila(400); continue; }
    if (!v || !v.syns) { await vila(300); continue; }
    // knappen skrollas fram av guiden: ge den upp till 2 s att lägga sig på plats innan kontrollen. En händelse som
    // dyker upp just nu stängs först (guiden väntar bakom den)
    for (let i = 0; i < 8 && v.mal && !v.traff && !v.titta; i++) {
      await vila(250);
      if (await stangFramfor()) { await vila(400); i = 0; }
      const n2 = await nu();
      if (!n2.v || n2.v.text !== v.text) break;
      Object.assign(v, n2.v);
    }
    const nyckel = `${v.steg}|${v.text}`;
    const forsta = !sett.has(nyckel);
    if (forsta) {
      sett.add(nyckel);
      stegSett.add(v.steg);
      console.log(`  guide ${v.steg}/6: ${v.text}${v.sub ? ' – ' + v.sub : ''}`);
      if (snabb && forstaSnabb == null && v.steg) {
        forstaSnabb = v.text;
        ok(v.steg === 4 && (!SV || /SÅ HÄR KRIGAR DU/.test(v.text)), `${W}: ⚡ SNABBSTART börjar med SÅ HÄR KRIGAR DU (steg ${v.steg}: «${v.text}»)`);
      }
      if (v.knapp === 'start' && SV) ok(/3 MINUTER/.test(v.sub || ''), `${W}: välkomstrutan lovar 3 MINUTER («${v.sub}»)`);
      await vila(350);
      await bild(v.text.replace(/[^A-ZÅÄÖ0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40));
      ok(v.kortUt === false, `${W}: kortet ryms på skärmen («${v.text}»)`);
      if (v.mal && v.titta) {
        ok(v.traff === 'spärrad', `${W}: ringen visar utan att ta emot tryck («${v.text}»)`);
        ok(v.kortOver === false, `${W}: kortet ligger inte över det ringen visar («${v.text}»)`);
      } else if (v.mal) {
        ok(v.traff === true, `${W}: knappen går att trycka på genom hålet («${v.text}»)`);
        ok(/gdim|kort/.test(String(v.spärr)), `${W}: resten av skärmen är spärrad («${v.text}», ${v.spärr})`);
        ok(v.kortOver === false, `${W}: kortet ligger inte över knappen («${v.text}»)`);
      }
    }
    if (v.mal && v.traff === true) {
      await page.mouse.click(v.mal.x, v.mal.y);
      await vila(500);
      continue;
    }
    if (v.knapp) {
      if (v.knapp === 'klart') { segrade = g.slut === 'seger'; }
      // välkomstrutan: ⚡ SNABBSTART (andra knappen) i snabbprovet. Efter första turen: LÅT GENERALEN SPELA på 390,
      // SPELA SJÄLV på 430
      let sel = '.gnasta';
      if (v.knapp === 'start' && snabb) { sel = '.gandra'; snabbT = Date.now(); }
      if (v.knapp === 'general') { valKort = true; if (W === 390) { sel = '.gandra'; generalT = Date.now(); } await bild('spela-sjalv-eller-generalen'); }
      const k = await page.evaluate((sel) => { const b = document.querySelector('#appguide ' + sel); const r = b?.getBoundingClientRect(); return r && r.width && document.querySelector('#appguide').style.display !== 'none' ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, sel);
      if (k) await page.mouse.click(k.x, k.y);
      await vila(400);
      continue;
    }
    // steg som inte pekar på en knapp: spela själv
    const gjort = await page.evaluate(async () => {
      const S = window.IMPERIUM, A = window.__imperium, g = window.__guide.las();
      if (g.fas === 1 && !S.solo?.home) {   // «tryck på ett land»: ett tryck på Sverige
        const c = A.globe.getCountry('752'); A.globe.select('752'); A.globe.onSelect(c); return 'valde Sverige';
      }
      if (g.fas === 4 && S.solo?.wars?.[g.mal]?.status === 'justifying' && !window.__provSnabb) { A.tickDay(); return 'dag'; }
      // första draget som en spelare (12-20: guiden lär ut striden drag för drag): välj ett förband, guiden ska säga
      // «ljusa rutor» eller «fiende som blinkar», gör draget – sedan spelar AI:n resten
      if (S.battle && S.battle.turn === S.battle.mySide && !S.battle.busy && !S.battle.done && g.las?.strid && !g.lart?.drag && !window.__provDrag) {
        window.__provDrag = 1;
        const b = S.battle;
        window.__guide.tick();
        // handen (m13) pekar på förbandet: tryck där den pekar
        const handSyns = () => { const h = document.querySelector('#appguide.pek .ghand'); return !!h && getComputedStyle(h).display !== 'none'; };
        const p1 = window.__guide.nu()?.pek, hand1 = handSyns();
        const u = (p1 && b.units.find((x) => x.side === b.mySide && x.hp > 0 && !x.moved && x.tx === p1[0] && x.ty === p1[1]))
          || b.units.find((x) => x.side === b.mySide && x.hp > 0 && !x.moved);
        const fore = window.__guide.nu()?.text;
        const traff = !!p1 && u.tx === p1[0] && u.ty === p1[1];
        await b.tapTile(u.tx, u.ty);
        window.__guide.tick();
        const vald = window.__guide.nu()?.text;
        const p2 = window.__guide.nu()?.pek, hand2 = handSyns();
        const fi = p2 && [...b.attackFrom.keys()].find((x) => x.tx === p2[0] && x.ty === p2[1]);
        if (fi) await b.tapTile(fi.tx, fi.ty);
        else if (p2) await b.tapTile(p2[0], p2[1]);
        else { const [x, y] = [...b.reach.keys()][0].split(',').map(Number); await b.tapTile(x, y); }
        window.__guide.tick();
        window.__provHand = { p1: traff && hand1, p2: !!p2 && hand2, flyttad: u.moved, why: JSON.stringify({ p1, hand1, p2, hand2 }) };
        return `spelardrag|${fore}|${vald}|${window.__guide.nu()?.text}|${fi ? 'anfall' : 'flytt'}`;
      }
      if (g.lart?.general === 'ai') return null;   // generalen spelar (m3)
      if (S.battle && (g.lart?.turer || 0) >= 1 && !g.lart?.general) return null;   // guiden frågar SPELA SJÄLV / GENERALEN
      if (S.battle && S.battle.turn === 0 && !S.battle.busy && !S.battle.done) {   // AI:n spelar dina förband
        S.battle.o.quick = true;
        await S.battle._aiTurn(0);
        if (!S.battle?.done) S.battle?.endTurn();
        return 'drag';
      }
      return null;
    });
    if (String(gjort).startsWith('spelardrag')) {
      const [, fore, vald, efter, hur] = gjort.split('|');
      console.log(`  spelardrag (${hur}): «${fore}» → «${vald}» → «${efter}»`);
      // på andra språk är texterna översatta: där räcker det att guiden byter text vid varje steg
      const sv = !LANG || LANG === 'sv';
      ok(sv ? /DINA FÖRBAND/.test(fore) : !!fore, `${W}: guiden ber dig välja ett förband («${fore}»)`);
      ok(sv ? (hur === 'anfall' ? /BLINKANDE/.test(vald) : /LJUSA RUTORNA/.test(vald)) : vald && vald !== fore, `${W}: guiden visar vart förbandet kan gå eller vem det kan anfalla («${vald}»)`);
      ok(sv ? /NÄSTA FÖRBAND|SISTA FÖRBAND|FIENDEN|STRIDEN AVGÖRS/.test(efter) : efter && efter !== vald, `${W}: guiden går vidare efter draget («${efter}»)`);
      const ph = await page.evaluate(() => window.__provHand);
      ok(ph?.p1, `${W}: handen pekar på förbandet som ska väljas (${ph?.why})`);
      ok(ph?.p2 && ph?.flyttad, `${W}: handen pekar på rutan eller fienden, och draget går dit`);
      await bild('spelardrag');
    }
    if (gjort === 'drag' && !gav) gav =await page.evaluate(() => ({ min: window.IMPERIUM.solo.army.units.length }));
    await vila(gjort === 'dag' ? 60 : 400);
  }
  if (snabb) {
    ok(!!snabbStrid, `${W}: ⚡ SNABBSTART når striden`);
    ok(![1, 2, 3].some((n) => stegSett.has(n)), `${W}: ⚡ SNABBSTART hoppar över steg 1–3 (${[...stegSett].sort().join(',')})`);
    const st = await page.evaluate(() => window.__provStat.map((a) => a[1]));
    ok(st.includes('guide_snabbstart') && st.includes('snabbstart_strid'), `${W}: statistiken får guide_snabbstart och snabbstart_strid (${st.filter((x) => /snabb/.test(x)).join(',')})`);
    ok(!konsol.length, `${W}: inga fel i konsolen${konsol.length ? ': ' + konsol.slice(0, 3).join(' | ') : ''}`);
    await ctx.close();
    return;
  }
  const lage = await page.evaluate(() => ({ guide: localStorage.getItem('imperium.app.guide'), lander: Object.keys(window.IMPERIUM.solo?.claims || {}).length, kontor: Object.entries(window.IMPERIUM.solo?.cityB || {}).some(([, l]) => (l || []).includes('integration')) || (window.IMPERIUM.solo?.buildQueue || []).some((q) => q.building === 'integration') }));
  ok(slut, `${W}: guiden gick hela vägen (${varv} varv)`);
  ok([1, 2, 3, 4, 5, 6].every((n) => stegSett.has(n)), `${W}: alla sex stegen visades (${[...stegSett].sort().join(',')})`);
  ok(lage.kontor, `${W}: steg 6 byggde ett INTEGRATIONSKONTOR i det nya landet`);
  if (W === 390) ok(!valKort || (generalSek != null && generalSek <= 60), `${W}: LÅT GENERALEN SPELA avgör striden på under en minut (${valKort ? generalSek + ' s' : 'striden var över på första turen'})`);
  else ok(valKort || !!stridLage, `${W}: efter första turen frågar guiden SPELA SJÄLV eller LÅT GENERALEN SPELA (${valKort ? 'ja' : 'striden var över på första turen'})`);
  ok(!(await page.evaluate(() => document.querySelector('#appogk.show')?.textContent || '')).includes('ÄR DITT'), `${W}: appens kort «… ÄR DITT» kommer inte en gång till efter guiden`);
  ok(lage.guide === 'klar', `${W}: guiden markerad som klar (${lage.guide})`);
  ok(segrade && lage.lander >= 2, `${W}: första striden vunnen – ${lage.lander} länder`);

  // 🎓 GUIDEN i ☰ öppnar den igen, och HOPPA ÖVER stänger den
  await page.evaluate(() => document.querySelector('#appmenyknapp')?.click());
  await vila(300);
  ok(await page.evaluate(() => !!document.querySelector('#appguideknapp')), `${W}: 🎓 GUIDEN finns i ☰`);
  await bild('meny-guiden');
  await page.evaluate(() => document.querySelector('#appguideknapp').click());
  let igen = null;
  for (let i = 0; i < 20; i++) {   // en händelse som dyker upp just nu ligger först – guiden väntar bakom den
    await vila(500);
    // en händelse eller ett av appens kort (#appogk: «NORGE ÄR DITT», PROVA RYMDEN, erbjudandet) – guiden väntar bakom dem
    await page.evaluate(() => {
      [...(document.querySelector('#eventovl.show')?.querySelectorAll('button') || [])].find((x) => !x.disabled && x.offsetParent)?.click();
      [...(document.querySelector('#appogk.show')?.querySelectorAll('button') || [])].filter((x) => !x.disabled && x.offsetParent).pop()?.click();   // sista = OK / INTE NU
    });
    igen = await nu();
    if (igen.v?.syns) break;
  }
  ok(igen.g?.fas === 2 && igen.v?.syns, `${W}: 🎓 GUIDEN öppnar guiden igen på steg 2 i ett parti (${igen.v?.text})`);
  await bild('oppnad-igen');
  // ett av appens kort kan komma just nu (PROVA RYMDEN, erbjudandet): guiden väntar bakom det – stäng det först
  for (let i = 0; i < 20; i++) {
    const syns = await page.evaluate(() => {
      [...(document.querySelector('#appogk.show, #appmal.show')?.querySelectorAll('button') || [])].filter((x) => !x.disabled && x.offsetParent).pop()?.click();
      [...(document.querySelector('#eventovl.show')?.querySelectorAll('button') || [])].find((x) => !x.disabled && x.offsetParent)?.click();
      const b = document.querySelector('#appguide .ghoppa');
      return !!b && document.querySelector('#appguide').style.display !== 'none' && b.getBoundingClientRect().width > 0;
    });
    if (syns) break;
    await vila(400);
  }
  const hr = await page.evaluate(() => { const r = document.querySelector('#appguide .ghoppa').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
  ok(hr.w >= 44 && hr.h >= 44, `${W}: HOPPA ÖVER är en liten länk men 44×44 att trycka på (${hr.w}×${hr.h})`);
  await page.click('#appguide .ghoppa');
  await vila(500);
  const fraga = await page.evaluate(() => ({ g: !!window.__guide.las(), text: window.__guide.nu()?.text, knapp: window.__guide.nu()?.knapp }));
  ok(fraga.g && fraga.knapp === 'saker', `${W}: HOPPA ÖVER frågar först om du är säker («${fraga.text}»)`);
  await bild('ar-du-saker');
  await page.click('#appguide .gandra');
  await vila(400);
  const efter = await page.evaluate(() => ({ g: window.__guide.las(), k: localStorage.getItem('imperium.app.guide'), syns: document.querySelector('#appguide')?.style.display !== 'none', st: window.__provStat.filter((a) => a[1] === 'guide_hoppad') }));
  ok(!efter.g && efter.k === 'hoppad' && !efter.syns, `${W}: JA, HOPPA ÖVER stänger guiden (${efter.k})`);
  ok(efter.st.length === 1 && efter.st[0][2]?.plats === 'steg2', `${W}: guide_hoppad skickar steget (${JSON.stringify(efter.st.map((a) => a[2]))})`);
  const steg = await page.evaluate(() => window.__provStat.map((a) => a[1]).filter((x) => /^guide_steg/.test(x)));
  ok([1, 2, 3, 4, 5, 6].every((n) => steg.includes('guide_steg' + n)), `${W}: statistiken fick alla sex stegen (${[...new Set(steg)].join(',')})`);
  ok(!konsol.length, `${W}: inga fel i konsolen${konsol.length ? ': ' + konsol.slice(0, 3).join(' | ') : ''}`);
  await ctx.close();
}

// första starten utan ?guide=1 i en provkörning: ingen guide (de andra proven ska inte störas)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  await ctx.addInitScript(FORE);
  const page = await ctx.newPage();
  await page.goto(`${BAS}/index.html`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__guide, null, { timeout: 60000 });
  await vila(3500);
  ok(await page.evaluate(() => !window.__guide.las()), 'provkörning utan ?guide=1: guiden startar inte av sig själv');
  ok(await page.evaluate(() => !!document.querySelector('#btnGuide')), '🎓 GUIDEN finns i startmenyn');
  ok(await page.evaluate(() => !!document.querySelector('#btnSnabb')), '⚡ SNABBSTART finns i startmenyn');
  await ctx.close();
}
for (const [w, h] of [[390, 844], [430, 932]]) await kor(w, h);
// ⚡ SNABBSTART (s4): från välkomstrutan till striden, med tiden som går av sig själv (inga framspolade dagar)
await kor(390, 844, true);
await browser.close();
srv.close();
console.log(fel ? `\n${fel} FEL` : '\nALLT GRÖNT');
process.exit(fel ? 1 : 0);
