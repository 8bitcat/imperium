// 1.6 VENUS — provar utbyggnaden i en riktig webbläsare: Venus öppnas av forskningen (Rymden IX), «NYTT»-märket,
// 322 territorier, Vesperhovet äger allt, landningsstriden på Venus slagfält, snabbstrid, Molntronen faller och
// arten kan tas över, relikerna (fliken RELIKER, en relik på månen, hela samlingen), RIKETS GLANS under färgvalet och
// att allt sparas. Skärmbilder i .smoke-venus/ — titta på dem.
//   node tools/check-venus.mjs
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.SMOKE_PORT) || 8485;
const BASE = `http://localhost:${PORT}`;
const OUT = join(ROOT, '.smoke-venus');
const req = createRequire(import.meta.url);
const { chromium } = req(process.env.PLAYWRIGHT_DIR || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok }); console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`); };

const srv = spawn(process.execPath, ['dev-server.js', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
for (let i = 0; i < 50; i++) { try { if ((await fetch(`${BASE}/v4/`)).ok) break; } catch { /* */ } await new Promise((r) => setTimeout(r, 100)); }
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.stack || e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('response', (r) => { if (r.status() === 404) errors.push('404 ' + r.url()); });
const shot = async (n) => { await page.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())); await page.waitForTimeout(400); await page.screenshot({ path: join(OUT, n + '.png') }); };
const ev = (fn, arg) => page.evaluate(fn, arg);
const tick = (n) => ev((k) => {
  const close = () => { for (const id of ['#eventovl', '#modovl', '#blocask', '#flagpick', '#waralert']) document.querySelector(id)?.classList.remove('show'); };
  for (let i = 0; i < k; i++) { window.IMPERIUM.debug.tickDay(); close(); }
}, n);
const closeOv = () => ev(() => { for (const id of ['#eventovl', '#modovl', '#blocask', '#flagpick', '#waralert']) document.querySelector(id)?.classList.remove('show'); });
const venusTid = (name) => ev((n) => window.__imperium.space.ui.globe().countries.find((c) => c.name === n || c.name.startsWith(n + ' '))?.id, name);

try {
  await page.goto(`${BASE}/v4/`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await ev(() => { localStorage.removeItem('imperium.nytt.venus'); localStorage.removeItem('imperium.glans'); localStorage.removeItem('imperium.glans.guld'); localStorage.removeItem('imperium.arter'); });
  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 45000 });
  await ev(() => { const g = window.IMPERIUM.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  check('Vesperhovet finns inte i startvalet', await ev(() => ![...document.querySelectorAll('#factionlist .cbcard')].some((c) => c.dataset.fid === 'vesper')));
  check('RIKETS GLANS visas under färgvalet', await ev(() => document.querySelectorAll('#colorpick [data-glans]').length === 7));
  await shot('01-fargval-glans-last');
  await page.click('#factionlist .cbcard');
  await ev(() => { window.IMPERIUM.solo.clock.paused = true; });
  check('🚀 bär NYTT-märket', await ev(() => document.querySelector('#spacebtn').classList.contains('spnew')));

  // 1. Venus är låst utan Rymden IX
  await ev(() => { const s = window.IMPERIUM.solo; s.nation.research.space = 7; s.nation.research.tanks = 3; s.res.money = 900000; s.res.man = 5000; });
  await closeOv();
  await page.click('#spacebtn');
  await page.click('#spacetabs [data-body="venus"]');
  await page.waitForFunction(() => document.querySelector('#spacepanel .splock') || document.querySelector('#spacepanel .sppack'), null, { timeout: 30000 });
  check('Venus är låst med Rymden VII', await ev(() => !!document.querySelector('#spacepanel .splock')), await ev(() => document.querySelector('#spacepanel .splock')?.innerText.replace(/\s+/g, ' ')));
  check('NYTT-märket försvinner när Venus har öppnats', await ev(() => !document.querySelector('#spacebtn').classList.contains('spnew')));
  await shot('02-venus-last');

  // 2. forskningen öppnar Venus
  await ev(() => { window.IMPERIUM.solo.nation.research.space = 9; window.__imperium.space.refresh(); });
  await page.waitForTimeout(400);
  const n = await ev(() => window.__imperium.space.ui.globe().countries.length);
  check('Venus har sina territorier', n > 300, `${n} territorier`);
  const allVesper = await ev(() => { const c = window.__imperium.space.ui.globe().countries; return c.filter((x) => window.__imperium.space.ownerOf('venus', x.id) === 'vesper').length; });
  check('Vesperhovet äger hela Venus', allVesper === n, `${allVesper}/${n}`);
  const target = await venusTid('Guinevere Planitia') || await venusTid('Sedna Planitia');
  await ev((id) => { window.__imperium.space.ui.select(id); window.__imperium.space.ui.globe().animateTo([-20, 30], 1.4, 10); }, target);
  await page.waitForTimeout(700);
  await shot('03-venus-klotet');
  await page.click('#spacepanel [data-pack="armada"]');
  const lb = page.locator('#spacepanel [data-act="launch"]');
  check('uppskjutningen mot Venus går att trycka på', await lb.isEnabled(), await lb.innerText());
  await lb.click();
  await tick(26);
  check('landningen på Venus väntar på sin strid', await ev(() => !!window.__imperium.space.state().bodies.venus.pending));
  await ev(() => window.__imperium.space.refresh());
  await page.waitForTimeout(300);
  await shot('04-venus-landning');

  // 3. den taktiska striden på Venus slagfält
  await page.locator('#spacepanel [data-act="land:tactic"]').click();
  await page.waitForSelector('#battle.show');
  await page.waitForTimeout(900);
  await shot('05-strid-venus');
  const title = await ev(() => document.querySelector('#btitle').innerText);
  check('striden på Venus öppnas mot Vesperhovet', /VESPER/.test(title), title);
  check('slagfältet är en Venuskarta', await ev(() => window.IMPERIUM.battle?.biomeKey === 'VENUS'), await ev(() => window.IMPERIUM.battle?.mapName));
  await ev(() => window.IMPERIUM.battle.retreat());
  await page.waitForTimeout(300);

  // 4. snabbstrid med en stor kår: landningen och sedan Maxwell Montes (Molntronen + reliken)
  await ev(() => { const b = window.__imperium.space.state().bodies.venus; window.__imperium.space.ui.select(null); });
  const land = await venusTid('Lakshmi Planum');
  await ev((id) => {
    const b = window.__imperium.space.state().bodies.venus;
    b.pending = { tid: id, units: Array.from({ length: 60 }, (_, i) => ({ type: ['INF', 'TANK', 'HELI', 'MEK', 'JAKT'][i % 5], hp: 10 })) };
    b.gar[id] = [{ type: 'INF', hp: 2 }];
    window.__imperium.space.refresh();
  }, land);
  await page.locator('#spacepanel [data-act="land:auto"]').click();
  await page.waitForTimeout(300);
  check('landningen på Lakshmi Planum vann', await ev((id) => window.__imperium.space.state().bodies.venus.owner[id] === 'me' && window.__imperium.space.state().bodies.venus.landed, land));
  await ev(() => window.__imperium.space.day());   // huvudstaden väljs första dagen efter landningen
  const cap = await ev(() => window.__imperium.space.state().bodies.venus.alien.capital);
  const capName = await ev((id) => window.__imperium.space.ui.globe().countries.find((c) => c.id === id)?.name, cap);
  check('Molntronen ligger på Maxwell Montes', /Maxwell/.test(capName || ''), capName);
  await ev((c) => {
    const b = window.__imperium.space.state().bodies.venus;
    b.gar[c] = [{ type: 'INF', hp: 1 }];
    b.corps = Array.from({ length: 60 }, (_, i) => ({ type: ['INF', 'TANK', 'HELI', 'MEK', 'JAKT'][i % 5], hp: 10 }));
    return fetch('data/venus.json').then((r) => r.json()).then((t) => {
      const p = t.objects.territories.geometries.find((x) => String(x.id) === c).properties;
      b.owner[p.nb[0]] = 'me'; b.gar[p.nb[0]] = [{ type: 'INF', hp: 10 }];
    });
  }, cap);
  await ev((c) => window.__imperium.space.ui.select(c), cap);
  await page.waitForTimeout(200);
  await shot('06-maxwell-relik');
  await page.locator('#spacepanel [data-act="attack:auto"]').click();
  await page.waitForTimeout(300);
  const def = await ev(() => ({ d: window.__imperium.space.state().bodies.venus.alien.defeated, u: window.__imperium.space.state().unlocked, r: window.__imperium.space.state().relics }));
  check('Molntronen faller och Vesperhovet låses upp', def.d && def.u.includes('vesper'), JSON.stringify(def));
  check('Molntronens krona är funnen', def.r.includes('kronan'), def.r.join(','));
  await page.click('#spacepanel [data-tab="arter"]');
  await page.waitForTimeout(300);
  await shot('07-tre-arter');
  check('tre arter i fliken DE FRÄMMANDE', await ev(() => document.querySelectorAll('#spacepanel .spalien').length === 3));

  // 5. relikerna
  await page.click('#spacepanel [data-tab="reliker"]');
  await page.waitForTimeout(300);
  await shot('08-reliker-1');
  check('fliken RELIKER visar tolv', await ev(() => document.querySelectorAll('#spacepanel .sprelic').length === 12));
  const before = await ev(() => window.__imperium.space.ctx().s.space.relics.length);
  await ev(() => { const sp = window.__imperium.space.state(); sp.relics = ['apollo', 'tycho', 'kopernikus', 'isen', 'olympus', 'curiosity', 'jezero', 'kronikan', 'kronan', 'venera', 'bagen']; });
  // sista reliken: Aphrodites spegel – ta territoriet närmast den
  const spegel = await ev(() => window.__imperium.space.relicTid('spegeln'));
  await ev((id) => { const b = window.__imperium.space.state().bodies.venus; b.gar[id] = [{ type: 'INF', hp: 1 }]; return fetch('data/venus.json').then((r) => r.json()).then((t) => { const p = t.objects.territories.geometries.find((x) => String(x.id) === id).properties; b.owner[p.nb[0]] = 'me'; }); }, spegel);
  await ev((id) => window.__imperium.space.ui.select(id), spegel);
  await page.locator('#spacepanel [data-act="attack:auto"]').click();
  await page.waitForTimeout(300);
  const all = await ev(() => ({ n: window.__imperium.space.state().relics.length, done: window.__imperium.space.state().relicsDone, guld: localStorage.getItem('imperium.glans.guld') }));
  check('hela reliksamlingen ger RELIKERNAS VÄKTARE och den gyllene glansen', all.n === 12 && all.done != null && all.guld === '1', JSON.stringify(all) + ` (före: ${before})`);
  await ev(() => window.__imperium.space.ui.tab('reliker'));
  await page.waitForTimeout(300);
  await shot('09-reliker-alla');

  // 6. glansen på jordgloben
  await closeOv();
  await page.click('#spacetabs [data-body="earth"]');
  await ev(() => { document.querySelector('#factionpick').classList.add('show'); window.__imperium.renderColorPick?.(); });
  await ev(() => { localStorage.setItem('imperium.arter', JSON.stringify(['vesper'])); window.__imperium.renderColorPick?.(); });
  await page.waitForTimeout(200);
  const guldBtn = page.locator('#colorpick [data-glans="guld"]');
  check('DEN GYLLENE GLANSEN är upplåst', !(await guldBtn.getAttribute('class')).includes('locked'));
  await guldBtn.click();
  check('glansen är vald och globen ritar den', await ev(() => localStorage.getItem('imperium.glans') === 'guld' && !!window.IMPERIUM.globe.realmGlow));
  await shot('10-fargval-glans-guld');
  await ev(() => document.querySelector('#factionpick').classList.remove('show'));
  await ev(() => { const g = window.IMPERIUM.globe; g.animateTo?.([16, 60], 2.2, 10); g.sceneDirty = true; });
  await page.waitForTimeout(1200);
  await shot('11-globen-guldglans');

  // 7. sparat
  const saved = await ev(() => { const g = window.__imperium.space.gamePayload(); return { landed: !!g?.solo?.space?.bodies?.venus?.landed, relics: g?.solo?.space?.relics?.length }; });
  check('Venus och relikerna sparas i partiet', saved.landed && saved.relics === 12, JSON.stringify(saved));
} catch (e) {
  check('testet gick igenom', false, e.stack || String(e));
  await page.screenshot({ path: join(OUT, 'fel.png') }).catch(() => {});
}
check('inga fel i konsolen', errors.length === 0, errors.slice(0, 5).join('\n  '));
await browser.close();
srv.kill();
const bad = results.filter((r) => !r.ok).length;
console.log(bad ? `\n${bad} FEL` : '\nALLT GRÖNT');
process.exit(bad ? 1 : 0);
