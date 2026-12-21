// Prov av GUIDEN (www-app/guide.js, grundregel 1c): spelar guiden från första starten till första segern i iPhone-mått
// (390×844 och 430×932, notch och hemindikator avdragna), med riktiga tryck mitt på knappen som lyser. Kontrollerar
// att knappen går att trycka på genom hålet, att resten av skärmen är spärrad, att HOPPA ÖVER och 🎓 GUIDEN fungerar
// och att striden går att vinna med armén guiden ger (AI:n spelar dina förband). Slutkod 0 = ALLT GRÖNT.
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

async function kor(W, H) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  await ctx.addInitScript(FORE);
  const page = await ctx.newPage();
  const konsol = [];
  page.on('pageerror', (e) => konsol.push(String(e)));
  await page.goto(`${BAS}/index.html?guide=1${LANG ? '&lang=' + LANG : ''}`, { waitUntil: 'domcontentloaded', timeout: 120000 });   // en upptagen dator laddar långsamt
  await page.waitForFunction(() => window.__guide && window.IMPERIUM, null, { timeout: 60000 });
  await page.waitForFunction(() => window.__guide.las(), null, { timeout: 15000 }).catch(() => {});
  let nr = 0;
  const bild = async (namn) => { nr++; await page.screenshot({ path: path.join(SHOTS, `guide-${W}-${String(nr).padStart(2, '0')}-${namn}.png`) }); };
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
      const pr = document.querySelector('#appguide .gkort').getBoundingClientRect();
      // en punkt långt från knappen och kortet ska vara spärrad
      const px = r.left > innerWidth / 2 ? 12 : innerWidth - 12, py = Math.abs(innerHeight / 2 - (r.top + r.height / 2)) > 120 ? innerHeight / 2 : (r.top > innerHeight / 2 ? 100 : innerHeight - 100);
      const e2 = document.elementFromPoint(px, py);
      spärr = !!e2?.closest?.('#appguide') && !(px >= pr.left && px <= pr.right && py >= pr.top && py <= pr.bottom) ? e2.className : (e2?.closest?.('.gkort') ? 'kort' : String(e2?.id || e2?.className || e2?.tagName));
    }
    const kort = document.querySelector('#appguide .gkort')?.getBoundingClientRect();
    return { g, v: { text: v.text, sub: v.sub, steg: v.steg || 0, knapp: v.knapp || null, dim: v.dim, syns,
      mal: r && r.width > 2 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null, traff, spärr,
      kortUt: kort ? (kort.left < 0 || kort.right > innerWidth + 1 || kort.top < 0 || kort.bottom > innerHeight + 1) : null,
      kortOver: kort && r ? !(kort.bottom <= r.top || kort.top >= r.bottom || kort.right <= r.left || kort.left >= r.right) : null } };
  });

  const sett = new Set();
  const stegSett = new Set();
  let slut = false, varv = 0, segrade = false, gav = null;
  while (!slut && varv++ < 400) {
    const { g, v } = await nu();
    if (!g) { slut = true; break; }
    // något annat framför (händelse, ny-ruta): välj första valet / stäng
    const framfor = await page.evaluate(() => {
      const ev = document.querySelector('#eventovl.show');
      if (ev) { const b = [...ev.querySelectorAll('button')].find((x) => !x.disabled && x.offsetParent); b?.click(); return 'händelse'; }
      const o = [...document.querySelectorAll('.overlay.show')].find((x) => !['menu', 'factionpick', 'cbchooser', 'demands', 'bresult', 'chooser'].includes(x.id));
      if (o) { const b = [...o.querySelectorAll('button')].reverse().find((x) => !x.disabled && x.offsetParent); b?.click(); return o.id || 'ruta'; }
      return null;
    });
    if (framfor) { console.log(`  (stängde ${framfor})`); await vila(400); continue; }
    if (!v || !v.syns) { await vila(300); continue; }
    // knappen skrollas fram av guiden: ge den upp till 2 s att lägga sig på plats innan kontrollen
    for (let i = 0; i < 8 && v.mal && !v.traff; i++) { await vila(250); const n2 = await nu(); if (!n2.v || n2.v.text !== v.text) break; Object.assign(v, n2.v); }
    const nyckel = `${v.steg}|${v.text}`;
    const forsta = !sett.has(nyckel);
    if (forsta) {
      sett.add(nyckel);
      stegSett.add(v.steg);
      console.log(`  guide ${v.steg}/5: ${v.text}${v.sub ? ' – ' + v.sub : ''}`);
      await vila(350);
      await bild(v.text.replace(/[^A-ZÅÄÖ0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40));
      ok(v.kortUt === false, `${W}: kortet ryms på skärmen («${v.text}»)`);
      if (v.mal) {
        ok(v.traff === true, `${W}: knappen går att trycka på genom hålet («${v.text}»)`);
        ok(/gdim|kort/.test(String(v.spärr)), `${W}: resten av skärmen är spärrad («${v.text}», ${v.spärr})`);
        ok(v.kortOver === false, `${W}: kortet ligger inte över knappen («${v.text}»)`);
      }
    }
    if (v.mal && v.traff) {
      await page.mouse.click(v.mal.x, v.mal.y);
      await vila(500);
      continue;
    }
    if (v.knapp) {
      if (v.knapp === 'klart') { segrade = g.slut === 'seger'; }
      const k = await page.evaluate(() => { const b = document.querySelector('#appguide .gnasta'); const r = b?.getBoundingClientRect(); return r && r.width && document.querySelector('#appguide').style.display !== 'none' ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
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
      if (g.fas === 4 && S.solo?.wars?.[g.mal]?.status === 'justifying') { A.tickDay(); return 'dag'; }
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
  const lage = await page.evaluate(() => ({ guide: localStorage.getItem('imperium.app.guide'), lander: Object.keys(window.IMPERIUM.solo?.claims || {}).length, mal: null }));
  ok(slut, `${W}: guiden gick hela vägen (${varv} varv)`);
  ok([1, 2, 3, 4, 5].every((n) => stegSett.has(n)), `${W}: alla fem stegen visades (${[...stegSett].sort().join(',')})`);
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
  await page.click('#appguide .ghoppa');
  await vila(400);
  const efter = await page.evaluate(() => ({ g: window.__guide.las(), k: localStorage.getItem('imperium.app.guide'), syns: document.querySelector('#appguide')?.style.display !== 'none' }));
  ok(!efter.g && efter.k === 'hoppad' && !efter.syns, `${W}: HOPPA ÖVER stänger guiden (${efter.k})`);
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
  await ctx.close();
}
for (const [w, h] of [[390, 844], [430, 932]]) await kor(w, h);
await browser.close();
srv.close();
console.log(fel ? `\n${fel} FEL` : '\nALLT GRÖNT');
process.exit(fel ? 1 : 0);
