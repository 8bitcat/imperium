// Prov av RIKSPLANEN: en sparfil från den gamla koden behåller allt, planen kostar rätt, nya länder byggs ikapp, undantag gäller,
// förbanden beställs i grupp och planen sparas. Kör node app/build.mjs först.
//   node tools/riksplan-prov.mjs <mapp med gamla v4> [språk,språk]      bilder: .smoke/riksplan-*.png
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), WWW = path.join(ROOT, 'app/www'), GAMMAL = path.resolve(process.argv[2]), SHOTS = path.join(ROOT, '.smoke'), SPRAK = (process.argv[3] || 'sv').split(','); fs.mkdirSync(SHOTS, { recursive: true });
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
let fel = 0; const ok = (v, t) => { console.log(`${v ? '✓' : '✗'} ${t}`); if (!v) fel++; };
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const TILL = `;window.__prov={tick:(n)=>{for(let i=0;i<n;i++)tickDay()},s:()=>state,spara:()=>JSON.parse(JSON.stringify(gamePayload())),nation:()=>openNation(),
 ta:(c)=>{state.debug.gro.conquer(c)}, ny:typeof planBygg==='function'?{plan:()=>riksplan(),bygg:(b)=>planBygg(b),pris:(b)=>planByggPris(b),dev:(k)=>planDev(k),devPris:(k)=>planDevPris(k),grupp:()=>forbandGrupp(),mal:(b)=>buildTargets('*',planStader(),b).length,oppna:()=>openRiksplan(),land:(c)=>openCityPanel(c),lev:(c)=>({...devOf(worldCtx().world,c)}),hus:(c)=>cityBuildingsIn(c),husPris:(b)=>husPris(b),grund:(b)=>BUILDINGS[b].money,ovning:(n)=>forbandDagar({days:4},n),beslut:()=>planBeslut()}:null};`;
const servrar = [];
const server = async (rot) => { const s = http.createServer((q, r) => { const f = path.join(rot, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream' }); r.end(/[\\/]js[\\/]main\.js$/.test(f) ? fs.readFileSync(f, 'utf8') + TILL : fs.readFileSync(f)); }); await new Promise((r) => s.listen(0, r)); servrar.push(s); return `http://localhost:${s.address().port}`; };
const A = await server(GAMMAL), B = await server(WWW), VF = { 'd3@7': 'd3.min.js', 'topojson-client': 'topojson-client.min.js', peerjs: 'peerjs.min.js', qrcode: 'qrcode.min.js', 'countries-110m': 'countries-110m.json', 'countries-50m': 'countries-50m.json' };
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function sida(bas, fore, arg) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' }), p = await ctx.newPage(), f = []; p.setDefaultTimeout(150000);
  await ctx.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(A) || u.startsWith(B)) return r.continue(); const k = Object.keys(VF).find((x) => u.includes(x)); return k ? r.fulfill({ path: path.join(ROOT, 'app/vendor', VF[k]), headers: { 'access-control-allow-origin': '*' } }) : r.abort(); });
  await ctx.addInitScript(() => { window.__julIdag = '2027-01-15'; const n = new Date(), i = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] })); localStorage.setItem('imperium.jul.visad', i); localStorage.setItem('imperium.mode3d', '0'); localStorage.setItem('imperium.app.guide', 'klar');
    addEventListener('DOMContentLoaded', () => { document.documentElement.style.setProperty('--sat', '47px'); document.documentElement.style.setProperty('--sab', '34px'); }); });
  if (fore) await ctx.addInitScript(fore, arg); p.on('pageerror', (e) => f.push(String(e))); await p.goto(bas, { waitUntil: 'domcontentloaded' }); return { p, f, ctx };
}
const rensa = (p) => p.evaluate(() => { document.querySelectorAll('.overlay.show, #appsvit, #appnytt, #appnotis').forEach((o) => o.classList.remove('show')); document.querySelector('#toasts').innerHTML = ''; });
async function nytt(p) {
  await p.waitForFunction(() => window.__prov); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('#btnSolo').click());
  await p.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0); await p.waitForTimeout(1500); await rensa(p);
  await p.evaluate(() => { const g = window.IMPERIUM.globe, c = g.getCountry('752'); g.select(c.id); g.onSelect(c); document.querySelector('#claimbtn').click(); });
  await p.waitForSelector('#factionpick.show'); await p.evaluate(() => document.querySelector('#factionlist .cbcard').click()); await p.waitForTimeout(1200); await p.evaluate(() => { window.IMPERIUM.solo.clock.paused = true; });
}
// 1. ett stort parti sparat med den gamla koden
const g = await sida(A + '/'); await nytt(g.p);
const spar = await g.p.evaluate(() => {
  const s = window.IMPERIUM.solo; for (const c of ['578', '208', '246']) window.__prov.ta(c);
  Object.assign(s.nation.research, { economy: 6, education: 5, tanks: 2 }); s.res.money = 123456; s.res.rp = 50000; s.res.man = 900; s.res.pp = 300;
  s.cityB['752:1'] = ['universitet', 'bank']; s.cityB['578:0'] = ['kasern', 'universitet'];
  s.buildQueue = [{ type: 'INF', name: 'INFANTERI', left: 2, total: 3 }, { building: 'bank', cityKey: '208:0', cityName: 'X', name: 'BANK', left: 3, total: 9, dest: '208' }];
  s.devQueue = [{ cid: '752', kind: 'infra', left: 4, total: 8 }, { cid: '752', kind: 'infra', left: 8, total: 8 }]; s.devLevels = { ...(s.devLevels || {}), 752: { infra: 35, tier: 20 }, 578: { infra: 5, tier: 0 } };
  return JSON.stringify(window.__prov.spara()); });
const G = JSON.parse(spar).solo; console.log(`gammal sparfil: ${Math.round(spar.length / 1024)} kB, ${Object.keys(G.claims).length} länder, plan ${G.plan}`); await g.ctx.close();
{
  const { p, f, ctx } = await sida(B + '/', (x) => { if (!sessionStorage.getItem('satt')) { localStorage.setItem('imperium.game', x); sessionStorage.setItem('satt', '1'); } }, spar);
  const fortsatt = async () => { await p.waitForFunction(() => window.__prov && getComputedStyle(document.querySelector('#btnContinue')).display !== 'none'); await p.evaluate(() => document.querySelector('#btnContinue').click());
    await p.waitForFunction(() => window.IMPERIUM.solo?.nation?.research?.economy); await p.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0); await p.evaluate(() => { window.IMPERIUM.solo.clock.paused = true; }); await p.waitForTimeout(1500); };
  await fortsatt();
  const n = (await p.evaluate(() => window.__prov.spara())).solo, lika = (k) => JSON.stringify(n[k]) === JSON.stringify(G[k]);
  for (const k of ['cityB', 'buildQueue', 'devQueue', 'garrisons', 'integ']) ok(lika(k), `gammal sparfil: ${k} oförändrat`);
  ok(JSON.stringify(n.army.units) === JSON.stringify(G.army.units), 'gammal sparfil: armén oförändrad'); ok(JSON.stringify(Object.keys(n.claims).sort()) === JSON.stringify(Object.keys(G.claims).sort()), 'gammal sparfil: länderna kvar');
  ok(['money', 'rp', 'pp', 'man'].every((k) => n.res[k] >= G.res[k]), 'gammal sparfil: pengar, forskning, makt och rekryter kvar'); ok(Object.entries(G.nation.research).every(([k, v]) => n.nation.research[k] >= v), 'gammal sparfil: forskningen kvar');
  ok(['752', '578'].every((c) => JSON.stringify(n.devLevels[c]) === JSON.stringify(G.devLevels[c])), 'gammal sparfil: utvecklingsnivåerna kvar');
  const m = await p.evaluate(() => { const s = window.IMPERIUM.solo, m0 = s.res.money, a = Object.keys(s.cityB).length; window.__prov.tick(6); return [s.res.money > m0 - 2000, Object.values(window.__prov.spara().solo.plan?.b || {}).length]; }); ok(m[0] && m[1] === 0, 'utan beslut bygger planen ingenting av sig själv');
  // 2. planen
  const r = await p.evaluate(() => { const P = window.__prov, N = P.ny, s = window.IMPERIUM.solo, ut = {}; s.res.money = 5e6; s.res.rp = 5e5; s.res.man = 9000;
    const pr = N.pris('universitet'), m0 = s.res.money; N.bygg('universitet'); ut.kost = [pr.n, pr.money, m0 - s.res.money, N.mal('universitet')];
    const d = N.devPris('infra'), m1 = s.res.money; N.dev('infra'); ut.dev = [d.niva, d.lander, d.money, m1 - s.res.money];
    s.res.money = -1e7; ut.fattig = [N.bygg('teknikpark'), N.dev('tier'), s.res.money]; s.res.money = 5e6;
    N.plan().egna.push('208'); P.ta('233'); P.ta('616'); N.plan().egna.push('616'); { const kp = N.pris('integration'); ut.kontor = [kp.n, new Set(kp.keys.map((k) => k.split(':')[0])).size]; } N.plan().pott = 0; P.tick(5); ut.pott = N.plan().pott; N.plan().pott = 3000; P.tick(5);   // köerna räcker: längre fram kan de nytagna länderna göra uppror
    const i = (c) => [(s.buildQueue || []).filter((q) => q.building === 'universitet' && q.dest === c).length + N.hus(c).filter((b) => b === 'universitet').length, N.lev(c).infra + (s.devQueue || []).filter((q) => q.cid === c && q.kind === 'infra').length * 5];
    ut.ikapp = { estland: i('233'), polen: i('616') }; ut.grupp = N.grupp(); ut.gammalt = [N.husPris('universitet'), N.grund('universitet'), N.ovning(4)]; ut.sparad = P.spara().solo.plan; return ut; });
  ok(r.kost[0] > 0 && r.kost[1] === r.kost[2] && r.kost[3] === 0, `byggnad i hela riket: ${r.kost[0]} städer för ${r.kost[1]}, alla täckta`); ok(r.dev[2] === r.dev[3], `utveckling till nivå ${r.dev[0]} i ${r.dev[1]} länder för ${r.dev[2]}`);
  ok(r.kontor[0] > 0 && r.kontor[0] === r.kontor[1], `integrationskontoret: ett per land, ${r.kontor[0]} kontor i ${r.kontor[1]} länder`); ok(r.pott > 0 && r.pott < 3000, `det som inte räcker till ett bygge sparas: ${Math.round(r.pott)}`);
  ok(r.fattig[0] === null && r.fattig[1] === null && r.fattig[2] === -1e7, 'utan pengar händer inget'); ok(r.ikapp.estland[0] > 0 && r.ikapp.estland[1] === r.dev[0], `nytt land byggs ikapp: ${JSON.stringify(r.ikapp)}`); ok(r.ikapp.polen[0] === 0 && r.ikapp.polen[1] === 0, 'ett land som styrs för sig rörs inte');
  ok(r.gammalt[0] === r.gammalt[1] && r.gammalt[2] === 4, `gammalt parti: byggpriset ${r.gammalt[0]} och byggtiden ${r.gammalt[2]} dagar är som förut`);
  ok(r.grupp === 4, `sex länder: förbanden beställs ${r.grupp} åt gången`);
  await p.evaluate((x) => { localStorage.setItem('imperium.game', JSON.stringify(x)); }, await p.evaluate(() => window.__prov.spara())); await p.reload(); await fortsatt();
  ok(JSON.stringify((await p.evaluate(() => window.__prov.spara())).solo.plan) === JSON.stringify(r.sparad), 'planen finns kvar efter omstart');
  ok(!f.length, `inga sidfel ${f.slice(0, 2)}`); const nu = JSON.stringify(await p.evaluate(() => window.__prov.spara())); await ctx.close();
  // 3. skärmarna på varje språk
  for (const l of SPRAK) {
    const { p, f, ctx } = await sida(`${B}/?lang=${l}`, (x) => localStorage.setItem('imperium.game', x), nu); await p.waitForFunction(() => window.__prov && getComputedStyle(document.querySelector('#btnContinue')).display !== 'none'); await p.evaluate(() => document.querySelector('#btnContinue').click());
    await p.waitForFunction(() => window.IMPERIUM.solo?.nation?.research?.economy && Object.keys(window.IMPERIUM.cities || {}).length > 0); await p.evaluate(() => { window.IMPERIUM.solo.clock.paused = true; }); await p.waitForTimeout(2500); await rensa(p);
    await p.evaluate(() => window.__prov.nation()); await p.waitForTimeout(600); const kn = await p.evaluate(() => { const b = document.querySelector('.riksplanbtn'); b?.scrollIntoView({ block: 'center' }); const r = b?.getBoundingClientRect(); return r && [r.height, b.innerText, [...document.querySelectorAll('#natbody .armybtn')].slice(0, 2).map((x) => x.innerText.replace(/\s+/g, ' '))]; });
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(SHOTS, `riksplan-nation-${l}.png`) }); ok(kn && kn[0] >= 44, `${l}: knappen i NATION ${JSON.stringify(kn)}`);
    await p.evaluate(() => document.querySelector('.riksplanbtn').click()); await p.waitForTimeout(700); await p.screenshot({ path: path.join(SHOTS, `riksplan-panel-${l}.png`) });
    const v = await p.evaluate(() => { const b = [...document.querySelectorAll('#citypanel .riksplan .armybtn, #citypanel .goall')], R = b.map((x) => x.getBoundingClientRect()), P = document.querySelector('#cpbody').getBoundingClientRect(); return { n: b.length, minst: Math.min(...R.map((r) => r.height)), utanfor: R.filter((r) => r.right > P.right + 1 || r.left < P.left - 1).length, text: document.querySelector('#cpbody').innerText.slice(0, 700).replace(/\s+/g, ' ') }; });
    ok(v.n > 60 && v.minst >= 44 && !v.utanfor, `${l}: ${v.n} knappar, lägst ${v.minst} punkter, ${v.utanfor} utanför: ${v.text}`); if (l !== 'sv') ok(!/RIKSPLANEN|STÄDER|LANDET|BYGGS/.test(v.text) || ['nb', 'da'].includes(l), `${l}: ingen svenska i panelen`); ok(!f.length, `${l}: inga sidfel ${f.slice(0, 2)}`); await ctx.close();
  }
}
// 4. ett nytt parti: priset följer riket och stiger för varje beslut, och grupperna övar längre
{
  const { p, f, ctx } = await sida(B + '/'); await nytt(p);
  const r = await p.evaluate(() => { const P = window.__prov, N = P.ny, s = window.IMPERIUM.solo; for (const c of ['578', '208', '246']) P.ta(c); s.stats.income.raw = 200; P.tick(1); s.res.money = 1e7; const a = N.beslut(), h = N.husPris('universitet'); N.bygg('universitet'); const b = N.beslut();
    const sp = P.spara().solo; return { takt: sp.planTakt, a, b, h, grund: N.grund('universitet'), ovning: [N.ovning(1), N.ovning(4)] }; });
  ok(r.takt === 1 && r.b > r.a && r.h >= r.grund, `nytt parti: beslutet kostar ${Math.round(r.a)}, nästa ${Math.round(r.b)}, universitetet ${r.h} per stad (grundpris ${r.grund})`); ok(r.ovning.join() === '4,10', `nytt parti: ett förband ${r.ovning[0]} dagar, i grupp ${r.ovning[1]}`); ok(!f.length, `inga sidfel ${f.slice(0, 2)}`); await ctx.close();
}
await br.close(); servrar.forEach((s) => s.close()); console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT'); process.exit(fel ? 1 : 0);
