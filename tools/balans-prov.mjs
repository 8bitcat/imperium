// Prov av balansrundan 12-22: en sparfil gjord med den gamla koden öppnas i nya appen, nya partier får den nya forskningstakten, och
// butiken, nederlagsrutan och startpaketskortet fotas. Kör node app/build.mjs först.
//   node tools/balans-prov.mjs <mapp med gamla v4> [språk,språk]      bilder: .smoke/balans-*.png
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), WWW = path.join(ROOT, 'app/www'), GAMMAL = path.resolve(process.argv[2]), SHOTS = path.join(ROOT, '.smoke'), SPRAK = (process.argv[3] || 'sv').split(','); fs.mkdirSync(SHOTS, { recursive: true });
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
let fel = 0; const ok = (v, t) => { console.log(`${v ? '✓' : '✗'} ${t}`); if (!v) fel++; };
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const TILL = ';window.__prov={tick:(n)=>{for(let i=0;i<n;i++)tickDay()},s:()=>state,spara:()=>gamePayload(),dagar:(b,i)=>typeof researchDays==="function"?researchDays(b,i,state.solo.forskTakt):tierDays(i)};';
const server = async (rot) => { const s = http.createServer((q, r) => { const f = path.join(rot, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream' }); r.end(q.url.split('?')[0].endsWith('/js/main.js') ? fs.readFileSync(f, 'utf8') + TILL : fs.readFileSync(f)); }); await new Promise((k) => s.listen(0, k)); return `http://localhost:${s.address().port}`; };
const A = await server(GAMMAL), B = await server(WWW), VF = { 'd3@7': 'd3.min.js', 'topojson-client': 'topojson-client.min.js', peerjs: 'peerjs.min.js', qrcode: 'qrcode.min.js', 'countries-110m': 'countries-110m.json', 'countries-50m': 'countries-50m.json' };
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function sida(bas, fore, arg) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' }), p = await ctx.newPage(), f = []; p.setDefaultTimeout(150000);
  await ctx.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(A) || u.startsWith(B)) return r.continue(); const k = Object.keys(VF).find((x) => u.includes(x)); return k ? r.fulfill({ path: path.join(ROOT, 'app/vendor', VF[k]), headers: { 'access-control-allow-origin': '*' } }) : r.abort(); });
  await ctx.addInitScript(() => { window.__julIdag = '2027-01-15'; const n = new Date(), i = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);   // julkalendern och sviten hålls borta
    if (!localStorage.getItem('imperium.app.svit')) localStorage.setItem('imperium.app.svit', JSON.stringify({ senast: i, hamtad: i, dagar: 1, basta: 1, vantar: [], timmar: [] })); localStorage.setItem('imperium.jul.visad', i); localStorage.setItem('imperium.mode3d', '0');
    addEventListener('DOMContentLoaded', () => { document.documentElement.style.setProperty('--sat', '47px'); document.documentElement.style.setProperty('--sab', '34px'); }); });
  if (fore) await ctx.addInitScript(fore, arg); p.on('pageerror', (e) => f.push(String(e))); await p.goto(bas, { waitUntil: 'domcontentloaded' }); return { p, f, ctx };
}
const rensa = (p) => p.evaluate(() => document.querySelectorAll('.overlay.show, #appsvit, #appnytt, #appnotis').forEach((o) => o.classList.remove('show')));
async function nytt(p) {
  await p.waitForFunction(() => window.__prov); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('#btnSolo').click());
  await p.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 150000 }); await p.waitForTimeout(1500); await rensa(p);
  await p.evaluate(() => { const g = window.__imperium.globe, c = g.getCountry('752'); g.select(c.id); g.onSelect(c); document.querySelector('#claimbtn').click(); });
  await p.waitForSelector('#factionpick.show'); await p.evaluate(() => document.querySelector('#factionlist .cbcard').click()); await p.waitForTimeout(1200); await p.evaluate(() => { window.IMPERIUM.solo.clock.paused = true; });
}
// 1. sparfilen från den gamla versionen
const g = await sida(A + '/'); await nytt(g.p);
const spar = await g.p.evaluate(() => { const s = window.IMPERIUM.solo; s.res.rp = 50000; s.res.money = 123456; Object.assign(s.nation.research, { economy: 6, education: 5, space: 5 }); s.claims['578'] = { ...s.claims['752'] }; s.researchQueue = [{ branch: 'economy', tier: 7, name: 'PROV', left: 44, total: 44 }]; window.__prov.tick(3); return JSON.stringify(window.__prov.spara()); });
const G = JSON.parse(spar); console.log(`gammal sparfil: version ${G.version}, dag ${G.day}, ${Math.round(spar.length / 1024)} kB, forskTakt ${G.solo.forskTakt}`); await g.ctx.close();
{
  const { p, f, ctx } = await sida(B + '/', (x) => { if (!sessionStorage.getItem('satt')) { localStorage.setItem('imperium.game', x); sessionStorage.setItem('satt', '1'); } }, spar);
  await p.waitForFunction(() => window.__prov && document.querySelector('#btnContinue') && getComputedStyle(document.querySelector('#btnContinue')).display !== 'none'); await p.evaluate(() => document.querySelector('#btnContinue').click());
  await p.waitForFunction(() => window.IMPERIUM.solo?.nation?.research?.economy); await p.evaluate(() => { window.IMPERIUM.solo.clock.paused = true; });
  const n = await p.evaluate(() => { const s = window.IMPERIUM.solo; return { res: s.res, forskning: s.nation.research, claims: Object.keys(s.claims).sort(), ko: s.researchQueue, takt: s.forskTakt, d: window.__prov.dagar('economy', 7), cityB: s.cityB, dag: s.clock.day }; });
  ok(n.res.money >= G.solo.res.money && n.res.rp >= G.solo.res.rp && n.res.pp >= G.solo.res.pp && n.res.man >= G.solo.res.man, `kassan kvar: ${Math.round(G.solo.res.money)}/${Math.round(G.solo.res.rp)} → ${Math.round(n.res.money)}/${Math.round(n.res.rp)}`);
  ok(Object.entries(G.solo.nation.research).every(([k, v]) => n.forskning[k] >= v), 'forskningen kvar'); ok(JSON.stringify(n.claims) === JSON.stringify(Object.keys(G.solo.claims).sort()), `länderna kvar: ${n.claims}`); ok(JSON.stringify(n.cityB) === JSON.stringify(G.solo.cityB), 'byggnaderna kvar');
  ok(n.ko[0].left <= G.solo.researchQueue[0].left, `påbörjad forskning: ${G.solo.researchQueue[0].left.toFixed(1)} → ${n.ko[0].left.toFixed(1)} dagar kvar`); ok(n.takt === undefined && n.d === 56, `gammalt parti: nivå VIII tar ${n.d} dagar (som förut 56)`);
  const om = await p.evaluate(() => { window.__prov.tick(60); const s = window.IMPERIUM.solo; return [s.nation.research.economy, JSON.parse(JSON.stringify(window.__prov.spara())).solo.forskTakt]; }); ok(om[0] >= 7 && om[1] === undefined, 'spelar vidare 60 dagar, sparas igen utan ny takt');
  // samma öppna app: ett nytt parti får takten, det gamla parti som laddas efteråt får den inte (prövas genom koden ovan)
  ok(!f.length, `inga sidfel ${f.slice(0, 2)}`); await ctx.close();
}
// 2. nytt parti + butiken och rutorna
for (const l of SPRAK) {
  const { p, f, ctx } = await sida(`${B}/?lang=${l}`, () => { localStorage.setItem('imperium.app.guide', 'klar'); }); await nytt(p);
  const d = await p.evaluate(() => [window.IMPERIUM.solo.forskTakt, ...[0, 2, 3, 8, 9, 12].map((i) => window.__prov.dagar('economy', i)), window.__prov.dagar('space', 6), window.__prov.spara().solo.forskTakt]);
  ok(d.join() === '3,6,15,140,14000,17600,17624,44,3', `${l}: nytt parti, forskningsdagar I ${d[1]}, III ${d[2]}, IV ${d[3]}, IX ${d[4]}, X ${d[5]}, XIII ${d[6]}, rymden VII ${d[7]}`);
  await p.evaluate(() => { const n = document.querySelector('#appguide, #guide'); if (n) n.remove(); document.documentElement.classList.remove('gaktiv'); }); await rensa(p);
  await p.evaluate(() => { const s = window.__prov.s(); document.querySelector('#bresTitle').textContent = window.__t ? window.__t('NEDERLAG') : 'NEDERLAG'; document.querySelector('#bresult').classList.add('show'); s.lastDefeat = { mine: 2, foe: 9, first: true, vila: 60, at: Date.now() }; });
  await p.waitForTimeout(3500); ok(!(await p.$('#ogmob')), `${l}: första nederlaget visar ingen MOBILISERING`); await p.screenshot({ path: path.join(SHOTS, `balans-nederlag-${l}.png`) });
  await p.evaluate(() => { document.querySelector('#bresult').classList.remove('show'); }); let kort = false; try { await p.waitForSelector('#appogk.show', { timeout: 20000 }); kort = true; } catch { /* rapporteras */ }
  await p.waitForTimeout(700); const text = await p.evaluate(() => document.querySelector('#appogk')?.innerText || ''); await p.screenshot({ path: path.join(SHOTS, `balans-start-${l}.png`) });
  ok(kort && !/48/.test(text), `${l}: startpaketet visas en gång, utan tidsgräns: ${text.replace(/\s+/g, ' ').slice(0, 130)}`); await rensa(p);
  await p.evaluate(() => { document.querySelector('#bresult').classList.add('show'); window.__prov.s().lastDefeat = { mine: 2, foe: 9, first: false, vila: 60, at: Date.now() + 1 }; }); await p.waitForTimeout(3000); ok(!(await p.$('#ogmob')), `${l}: andra nederlaget i samma pass visar inget nytt erbjudande`); await rensa(p); await p.waitForTimeout(3000); ok(!(await p.$('#appogk.show')), `${l}: och inget kort efteråt`);
  await p.evaluate(() => document.querySelector('#btnShop').click()); await p.waitForTimeout(1200); const but = await p.evaluate(() => [...document.querySelectorAll('.overlay.show')].map((o) => o.innerText).join('\n')); await p.screenshot({ path: path.join(SHOTS, `balans-butik-${l}.png`) }); console.log(but.replace(/\n+/g, ' | ').slice(0, 900));
  ok(!f.length, `${l}: inga sidfel ${f.slice(0, 2)}`); await ctx.close();
}
await br.close(); process.exit(fel ? 1 : 0);
