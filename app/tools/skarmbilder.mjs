// App Store-skärmbilderna till Imperium: app/www körs i telefonens/plattans riktiga storlek och fotas rakt av.
//   iphone  6,3" liggande 2622×1206 (874×402 @3x) med iPhonens skärmkanter (notch 59 px, hemindikator 21 px)
//   ipad    13"  liggande 2752×2064 (1376×1032 @2x)
//   node app/tools/skarmbilder.mjs [iphone|ipad|alla] [--lang xx] [--bara id,id]   (kör node app/build.mjs först)
//     → app/store/skarmbilder/<enhet>-<nr>-<id>.png   (ordningen = ordningen i App Store)
//     --lang xx   öppnar spelet med ?lang=xx och skriver till app/store/skarmbilder/<xx>/ (för översättningarna)
//     --bara a,b  tar bara de bilderna (för att prova en bild i taget; de andra filerna lämnas orörda)
// Spelet är på svenska, så bilderna används till både sv och en-US (asc-app.mjs bilder).
// Playwright lånas från QISY-frontendens node_modules. WebGL ritas på datorns grafikkort (d3d11): med SwiftShader
// hänger sig 3D-striderna.
//
// Bilderna (Carl 12-02: «intressanta skärmbilder från appen med researchträden, jordgloben även när vi har tagit
// över stora delar»): allt ställs upp från skriptet (page.evaluate) – webbspelet och appens kod ändras inte.
//   1 imperiet    klotet när Sverige tagit Europa, Nordafrika, Mellanöstern och Ryssland (Svenska stormaktsväldet)
//   2 strid       realtidsstriden i 3D mitt i striden, med forskningens moderna förband
//   3 forskning   forskningsträdet, långt framforskat och med tre projekt i kön
//   4 taktik      TAKTIK-striden i 3D under en närstrid
//   5 varlden     klotet från andra hållet: Asien, AI-imperierna och fronten mot Kina
//   6 nationen, 7 lagarna, 8 handelsen, 9 ideologin (bara iPhone), 10 staderna
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = process.env.SKARM_WWW || path.join(APP, 'www');   // SKARM_WWW: en kopia att fota från medan app/www byggs om
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);

const args = process.argv.slice(2);
const flagga = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const LANG = flagga('--lang');
if (LANG != null && !/^[a-z]{2}(-[A-Za-z]{2})?$/.test(LANG)) throw new Error(`--lang ska vara en språkkod, t.ex. en eller pt-BR (fick «${LANG}»)`);
const BARA = flagga('--bara')?.split(',').filter(Boolean) || null;
const val = args.find((a, i) => !a.startsWith('--') && !['--lang', '--bara'].includes(args[i - 1])) || 'alla';
const OUT = LANG ? path.join(APP, 'store', 'skarmbilder', LANG) : path.join(APP, 'store', 'skarmbilder');

const ENHETER = {
  iphone: { vp: [874, 402], dsf: 3, safe: ['0px', '59px', '21px', '59px'] },
  ipad: { vp: [1376, 1032], dsf: 2, safe: ['24px', '0px', '20px', '0px'] },
};
// ordningen i App Store; ideologin bara på iPhone (på plattans höga skärm syns hela trädet med diktaturerna längst ner)
// budget, kabinett och familjen (personkulten) sist: produktsidetestets variant «styr landet» (asc-ppo.mjs)
const ORDNING = ['imperiet', 'strid', 'forskning', 'taktik', 'varlden', 'nationen', 'lagarna', 'handelsen', 'ideologin', 'staderna', 'budget', 'kabinett', 'familjen'];
const BARA_IPHONE = new Set(['ideologin']);
if (BARA) for (const b of BARA) if (!ORDNING.includes(b)) throw new Error(`okänd bild «${b}» – finns: ${ORDNING.join(', ')}`);

// riket på första bilden: hela Europa, Nordafrika, Mellanöstern, Ryssland och Centralasien
const RIKET = [
  // Europa
  '578', '208', '246', '352', '276', '250', '826', '372', '724', '620', '380', '756', '040', '616', '203', '703', '348',
  '642', '100', '300', '528', '056', '442', '233', '428', '440', '112', '804', '498', '688', '191', '705', '070', '499',
  '008', '807', '196', '470', '-99', '383',
  // Ryssland, Kaukasus och Centralasien
  '643', '268', '051', '031', '398', '860', '795', '762', '417',
  // Mellanöstern
  '792', '760', '422', '376', '275', '400', '368', '364', '682', '887', '512', '784', '634', '414', '048',
  // Nordafrika och Sahel
  '504', '732', '012', '788', '434', '818', '729', '728', '148', '562', '466', '478',
];
// AI-imperierna som syns på andra sidan klotet (kärnland: länder)
const AI_RIKEN = {
  '156': { color: '#e0b020', lands: ['496', '408', '410', '704', '418', '116', '764', '104', '524', '064'] },
  '356': { color: '#2fb38a', lands: ['586', '050', '144', '004'] },
  '840': { color: '#7f8cff', lands: ['124', '484', '320', '340', '558', '188', '591', '192'] },
};

if (!fs.existsSync(path.join(WWW, 'index.html'))) throw new Error('app/www saknas – kör node app/build.mjs');
fs.mkdirSync(OUT, { recursive: true });

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.txt': 'text/plain' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

async function enhet(namn, E) {
  const ctx = await browser.newContext({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dsf, isMobile: true, hasTouch: true });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  const fel = [];
  page.on('pageerror', (e) => fel.push(e.message));
  page.on('crash', () => console.log('  SIDAN KRASCHADE'));
  await page.goto(BAS + '/' + (LANG ? `?lang=${encodeURIComponent(LANG)}` : ''), { waitUntil: 'domcontentloaded' });
  await page.evaluate((s) => { const st = document.documentElement.style; ['--sat', '--sar', '--sab', '--sal'].forEach((k, i) => st.setProperty(k, s[i])); }, E.safe);
  // notiserna och appens meddelanderuta syns aldrig på bilderna
  // (och appens rutor från 1.3+: sviten, nytt i appen, notisfrågan – de täcker knapparna)
  await page.addStyleTag({ content: '#toasts,#appmsg,#appsvit,#appnytt,#appnotis,#appmal,#appscenkort,#malband{display:none!important} #topleft{visibility:hidden!important}' });
  await page.waitForTimeout(2500);

  const mina = ORDNING.filter((id) => namn === 'iphone' || !BARA_IPHONE.has(id));
  const med = (id) => !BARA || BARA.includes(id);
  const foto = async (id, vanta = 1200) => {
    await page.evaluate(() => { document.querySelectorAll('#toasts .toast').forEach((t) => t.remove()); document.querySelector('#appmsg')?.classList.remove('show'); });
    await page.waitForTimeout(vanta);
    const fil = path.join(OUT, `${namn}-${mina.indexOf(id) + 1}-${id}.png`);
    await page.screenshot({ path: fil });
    console.log(' ', path.relative(APP, fil));
  };
  const tryck = (sel, text) => page.evaluate(([sel, text]) => {
    const b = [...document.querySelectorAll(sel)].find((x) => x.offsetParent && x.textContent.replace(/\s+/g, ' ').includes(window.__t ? window.__t(text) : text));
    if (!b) throw new Error(`hittar ingen knapp «${text}» i ${sel}`);
    b.click();
  }, [sel, text]);
  const stangOverlagg = () => page.evaluate(() => ['#eventovl', '#modovl', '#chooser', '#bresult', '#demands'].forEach((o) => document.querySelector(o)?.classList.remove('show')));
  // klotet: centrum, zoom och solens längdgrad (solen står still när klockan är pausad)
  const vrid = async (ll, zoom, sol) => {
    await page.evaluate(([ll, zoom, sol]) => {
      const g = window.__imperium.globe;
      g.autoRotate = false;
      g.animateTo(ll, zoom, 10);
      const d = window.IMPERIUM.solo.clock.day;
      g.setDayFloat(Math.floor(d / 10) * 10 + ((180 - sol) / 360) * 10);
      g.sceneDirty = true;
    }, [ll, zoom, sol]);
    await page.waitForTimeout(1500);
  };

  // solospelet: Sverige som hemland, Järngardet
  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 90000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.waitForTimeout(800);
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  await page.click('#factionlist .cbcard');
  await page.waitForTimeout(1500);
  // några dagar in, pausat, så att världen hunnit röra sig
  await page.evaluate(() => { const I = window.__imperium; for (let i = 0; i < 20; i++) I.tickDay(); });
  await page.evaluate(() => { const s = window.IMPERIUM; if (s.solo?.clock) s.solo.clock.paused = true; });
  await page.waitForTimeout(1500);
  await stangOverlagg();

  // ---- riket: Sverige har tagit stora delar av världen, integrationen är klar ----
  await page.evaluate(([RIKET, AI_RIKEN]) => {
    const st = window.IMPERIUM, s = st.solo, g = window.__imperium.globe;
    const farg = s.claims[s.home].color;
    s.aiOwned ||= {}; s.aiEmpires ||= {};
    const ta = (c) => {
      for (const e of Object.values(s.aiEmpires)) e.owned = e.owned.filter((x) => x !== c);
      if (s.aiEmpires[c]) { for (const o of s.aiEmpires[c].owned) delete s.aiOwned[o]; delete s.aiEmpires[c]; }
      delete s.aiOwned[c]; delete s.aiPuppets?.[c]; delete s.wars?.[c];
      s.claims[c] = { color: farg, playerName: 'DU' };
      (s.integ ||= {})[c] = { pct: 100, unrestDays: 0 };
    };
    for (const c of RIKET) if (g.getCountry(c)) ta(c);
    for (const [k, { color, lands }] of Object.entries(AI_RIKEN)) {
      const owned = lands.filter((c) => g.getCountry(c) && !s.claims[c]);
      for (const c of owned) { for (const e of Object.values(s.aiEmpires)) e.owned = e.owned.filter((x) => x !== c); s.aiOwned[c] = k; }
      s.aiEmpires[k] = { name: g.getCountry(k).name, color, owned, empireId: null };
    }
    s.nation.formation = { type: 'empire', id: 'stormakt', name: window.__t ? window.__t('Svenska stormaktsväldet') : 'Svenska stormaktsväldet', icon: '\u{1F9AC}' };
    s.clock.day = 1284;   // ett rike som tagit så mycket har spelat i några år
    if (s.poll) { s.poll.next = 1284 + 212; }   // valet ligger framåt, inte -1014 dagar
    s.res.money = Math.max(s.res.money, 4800); s.res.man = Math.max(s.res.man, 2400); s.res.pp = Math.max(s.res.pp, 640);
    st.debug.gro.recompute();
    st.debug.applyState();
  }, [RIKET, AI_RIKEN]);
  // forskningen: långt framforskat, tre projekt i kön (moderna förband i striderna)
  await page.evaluate(() => {
    const s = window.IMPERIUM.solo, R = window.__imperium.RESEARCH;
    const niva = { political: 5, economy: 6, corruption: 4, unrest: 4, safety: 5, immigration: 3, healthcare: 5, education: 6, logistics: 5,
      climate: 3, infantry: 6, navy: 4, tanks: 4, aircraft: 5, nuclear: 4, satellites: 3, integration: 5, espionage: 4, energy: 5, computing: 6,
      agriculture: 4, space: 2, infrastructure: 5, artillery: 4, airdefense: 3, medicine: 4, engineering: 5 };
    for (const k of Object.keys(R)) s.nation.research[k] = niva[k] ?? 3;
    const ko = [['space', 0.62], ['nuclear', 0.35], ['economy', 0.1], ['computing', 0]];
    s.researchQueue = ko.map(([b, klar]) => {
      const t = s.nation.research[b];
      const total = [6, 10, 15, 20, 26, 34, 44, 56, 70, 88][t] || 88;
      return { branch: b, tier: t + 1, name: R[b].tiers[t].name, left: Math.round(total * (1 - klar)), total, unlock: R[b].tiers[t].unlock };
    });
    s.res.rp = 3180;
    // städerna: Sverige har byggt i sina största städer (byggnaderna som forskningen låst upp)
    const bygg = [
      ['kasern', 'fabrik', 'flygbas', 'universitet', 'bank', 'bors', 'datacenter', 'sjukhus', 'teknikpark', 'rymdcenter', 'flygplats', 'jarnvag', 'konserthus', 'stadion'],
      ['hamn', 'varv', 'industripark', 'universitet', 'sjukhus', 'logistik', 'marknad', 'teater', 'kopcentrum'],
      ['hamn', 'bostader', 'skola', 'vardcentral', 'stadspark', 'polis', 'frizon'],
      ['universitet', 'institut', 'bibliotek', 'observatorium', 'sjukhus', 'akademi'],
      ['kasern', 'vindkraft', 'skola', 'lantbruk', 'sagverk'],
      ['gruva', 'raffinaderi', 'jarnvag', 'yrkesskola'],
    ];
    s.cityB ||= {};
    bygg.forEach((b, i) => { if ((window.IMPERIUM.cities['752'] || [])[i]) s.cityB['752:' + i] = b; });
    window.IMPERIUM.debug.gro.recompute();
  });
  // resursraden ritas om med spelets egen paus-knapp (två tryck: fortfarande pausat)
  await page.evaluate(() => { const b = document.querySelector('#pausebtn'); b.click(); b.click(); });
  await page.evaluate(() => { document.querySelector('#infoclose')?.click(); const g = window.__imperium.globe; g.select?.(null); });

  // skrollar det som skrollar i nationspanelen (lagarna ligger under rubrikerna)
  const skrolla = (y) => page.evaluate((y) => { document.querySelectorAll('#natwrap *').forEach((e) => { if (e.scrollHeight > e.clientHeight + 40 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = y; }); }, y);

  if (med('varlden')) {
    // iPhone: lite närmare, så att Australiens namn hamnar utanför bilden i stället för under knapparna
    await vrid([100, 42], E.vp[1] < 600 ? 1.12 : 1.0, 55);
    await foto('varlden');
  }
  // Europa sist, så att klotet bakom panelerna (händelsen, städerna) visar riket
  await vrid([28, 38], E.vp[1] < 600 ? 1.05 : 1.0, 55);
  if (med('imperiet')) await foto('imperiet');
  if (med('handelsen')) {
    await page.evaluate(() => { const I = window.__imperium; const ev = I.EVENTS.find((e) => /skandal|egna/i.test(e.title || e.name || '')) || I.EVENTS[0]; I.openEventDialog(I.eventInstance ? I.eventInstance(ev) : ev); });
    await foto('handelsen');
    await page.evaluate(() => document.querySelector('#eventovl')?.classList.remove('show'));
  }
  if (['nationen', 'lagarna', 'ideologin', 'forskning', 'budget', 'kabinett', 'familjen'].some(med)) {
    await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
    await page.waitForTimeout(600);
    await page.evaluate(() => document.querySelector('#nationbtn').click());
    await page.waitForTimeout(800);
    if (med('nationen')) await foto('nationen');
    if (med('lagarna')) {
      await page.evaluate(() => document.querySelector('.nattab[data-tab="lagar"]').click());
      await page.waitForTimeout(500);
      await page.evaluate(() => document.querySelectorAll('#natbody .lawcat')[1]?.scrollIntoView({ block: 'start' }));
      await foto('lagarna');
    }
    if (med('ideologin') && mina.includes('ideologin')) {
      await page.evaluate(() => document.querySelector('.nattab[data-tab="ideologi"]').click());
      await skrolla(0);
      await foto('ideologin');
    }
    if (med('forskning')) {
      await page.evaluate(() => document.querySelector('.nattab[data-tab="forskning"]').click());
      await page.waitForTimeout(500);
      // trädet: förbanden och de militära grenarna, där forskningen syns i klara nivåer
      await page.evaluate(() => { const t = [...document.querySelectorAll('#natbody .gtitle')].find((x) => x.textContent.includes(window.__t ? window.__t('MILITÄR') : 'MILITÄR')) || document.querySelectorAll('#natbody .gtitle')[1]; t?.scrollIntoView({ block: 'start' }); });
      await foto('forskning');
    }
    const flik = async (tab) => { await page.evaluate((tab) => document.querySelector(`.nattab[data-tab="${tab}"]`).click(), tab); await page.waitForTimeout(600); await skrolla(0); };
    if (med('budget')) { await flik('budget'); await foto('budget'); }
    if (med('kabinett') || med('familjen')) {
      await flik('kabinett');
      // appens bekräftelseruta (meny.js #msheet) efter varje knapp i riket: tryck, sedan BYGG/VÄLJ
      const bekrafta = (hitta, arg) => page.evaluate(([hitta, arg]) => {
        const el = new Function('arg', `return (${hitta})(arg)`)(arg);
        if (!el) return false;
        el.click();
        document.querySelector('#msheet.show .msbtn .btn.amber')?.click();
        return true;
      }, [hitta.toString(), arg]);
      if (med('kabinett')) {
        // sex poster tillsätts med spelets egna knappar: VÄLJ MINISTER → första kandidaten → TILLSÄTT
        for (let i = 0; i < 6; i++) {
          await bekrafta((i) => document.querySelectorAll('#natbody .cabrow[data-post]')[i]?.querySelector('.cabbtns .armybtn'), i);
          await page.waitForTimeout(400);
          await bekrafta(() => document.querySelector('#natbody .cabcands .cand .armybtn'));
          await page.waitForTimeout(400);
        }
        await page.evaluate(() => document.querySelector('#natbody .cabrow[data-post]')?.scrollIntoView({ block: 'start' }));
        await foto('kabinett');
      }
      if (med('familjen')) {
        // personkulten: två ur familjen in i regeringen (spelets egna knappar), sedan familjen överst
        for (const i of [0, 1]) {
          await bekrafta((i) => document.querySelectorAll('#natbody [data-famtoggle]')[i], i);
          await page.waitForTimeout(500);
        }
        await page.evaluate(() => document.querySelector('#natbody .famgroup')?.scrollIntoView({ block: 'start' }));
        await foto('familjen');
      }
    }
    await page.evaluate(() => document.querySelector('#natclose').click());
    await page.evaluate(() => document.querySelector('#infoclose')?.click());
  }
  if (med('staderna')) {
    await page.evaluate(() => window.__imperium.openCityPanel('752'));
    await foto('staderna');
    await page.evaluate(() => document.querySelector('#cpclose')?.click());
  }

  // ---- striderna i 3D: spelets egen väg (VÄLJ STRID → REALTID/TAKTIK), arméerna ställs upp här ----
  const strid = async (typ, mal, atk, def) => {
    await stangOverlagg();
    await page.evaluate(([typ, mal, atk, def]) => {
      const st = window.IMPERIUM, s = st.solo, g = window.__imperium.globe;
      s.army.units = atk.map((t) => ({ type: t, side: 0, hp: 10 }));
      (s.countryArmies ||= {})[mal] = { units: def.map((t) => ({ type: t, side: 1, hp: 10 })) };
      st.pendingTarget = g.getCountry(mal);
      document.querySelector(typ === 'A' ? '#chA' : '#chB').click();
    }, [typ, mal, atk, def]);
    await page.waitForFunction(() => window.IMPERIUM.battle?._v3?.klar || window.IMPERIUM.battle?._v3?.trasig, null, { timeout: 120000 });
    if (await page.evaluate(() => window.IMPERIUM.battle._v3.trasig)) throw new Error(`3D-striden ${typ} kunde inte byggas (WebGL?)`);
    await page.waitForTimeout(1000);
  };
  const slutaStrid = () => page.evaluate(() => {
    const st = window.IMPERIUM;
    if (st.battle?.o) st.battle.o.onEnd = null;   // striden avslutas här, inte i spelet (inga kravskärmar)
    st.battle?.destroy?.(); st.battle = null;
    document.querySelector('#battle').classList.remove('show');
    document.querySelector('#klinch').style.display = 'none';
  });

  // fryser 3D-striden i en bildruta med eld i luften: väntar tills minst `min` nya spårljus syns och stoppar sedan
  // stridens ritslinga (efter att den ritat), så att bilden blir exakt den rutan
  const frys = async (min) => { const n = await page.evaluate((min) => new Promise((ok) => {
    const b0 = window.IMPERIUM.battle;
    const t0 = performance.now();
    const steg = () => {
      const b = window.IMPERIUM.battle;
      if (!b || b !== b0 || b.done) return ok(-1);
      const fx = (b._v3?.fx || []).filter((f) => f.typ === 'skott');
      const n = fx.some((f) => f.liv > f.max * 0.4) ? fx.length : 0;   // minst ett nyss avfyrat, ljust spårljus
      const sent = (b._v3?.kl?.el || 0) > 1350;   // TAKTIK: anfallarens eld slutar efter 1,4 s – ta bilden innan dess
      if (n >= min || sent || performance.now() - t0 > 3000) { cancelAnimationFrame(b._raf); return ok(n); }
      requestAnimationFrame(steg);
    };
    requestAnimationFrame(steg);
  }), min); if (n < 0) throw new Error('striden tog slut innan bilden hann tas'); };

  if (med('strid')) {
    await strid('B', '616', ['INF', 'INF', 'INF', 'MEK', 'MEK', 'TANK', 'TANK', 'HELI', 'JAKT'], ['INF', 'INF', 'MEK', 'TANK', 'TANK', 'INF', 'HELI', 'JAKT']);
    // välj alla och anfall mitt på fältet
    await page.evaluate(() => { const b = window.IMPERIUM.battle; b.selectAll(); b._tap(300, 135); for (const u of b.units) u.sel = false; window.__hp0 = new Map(b.units.map((u) => [u, u.hp])); });
    // striden är igång när förbanden tagit skada
    await page.waitForFunction(() => { const b = window.IMPERIUM.battle; if (!b) return true; let d = 0; for (const [u, h] of window.__hp0) d += h - (b.units.includes(u) ? u.hp : 0); return d >= 3; }, null, { timeout: 30000, polling: 100 });
    await frys(3);
    await foto('strid', 300);
    await slutaStrid();
  }
  if (med('taktik')) {
    await strid('A', '276', ['INF', 'INF', 'MEK', 'TANK', 'TANK', 'HELI', 'JAKT'], ['INF', 'INF', 'TANK', 'MEK', 'INF', 'HELI']);
    // närstrid: dina soldater (Skynets stridsrobotar efter forskningen) går fram till fiendens stridsvagn och
    // anfaller från rutan bredvid; kameran åker ner till dem och bilden tas mitt i elden
    await page.evaluate(() => {
      const b = window.IMPERIUM.battle;
      const fri = (x, y) => x >= 0 && y >= 0 && x < 13 && y < 8 && !b.unitAt(x, y) && b.terr[y][x] !== 4 && b.terr[y][x] !== 2;
      const att = b.units.find((x) => x.side === 0 && x.type === 'INF');
      const fiender = b.units.filter((x) => x.side === 1).sort((a, c) => (a.type === 'TANK' ? 0 : 1) - (c.type === 'TANK' ? 0 : 1) || Math.abs(a.ty - 3.5) - Math.abs(c.ty - 3.5));
      let def = null;
      for (const f of fiender) for (const [dx, dy] of [[-1, 0], [0, -1], [0, 1]]) if (!def && fri(f.tx + dx, f.ty + dy)) { def = f; att.tx = f.tx + dx; att.ty = f.ty + dy; }
      if (!def) throw new Error('TAKTIK: ingen fri ruta bredvid fienden');
      b._attack(att, def);
    });
    await page.waitForFunction(() => (window.IMPERIUM.battle?._v3?.kl?.el || 0) > 600, null, { timeout: 30000, polling: 'raf' });
    await frys(2);
    await foto('taktik', 300);
    await slutaStrid();
  }
  if (fel.length) console.log('  sidfel:', fel.slice(0, 5).join(' | '));
  await ctx.close();
}

for (const [namn, E] of Object.entries(ENHETER)) {
  if (val !== 'alla' && val !== namn) continue;
  if (!BARA) for (const f of fs.readdirSync(OUT).filter((f) => f.startsWith(namn + '-'))) fs.unlinkSync(path.join(OUT, f));
  console.log(namn);
  await enhet(namn, E);
}
await browser.close();
srv.close();
