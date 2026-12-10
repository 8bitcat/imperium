// V5.33 RYMDEN — provar månen och Mars i en riktig webbläsare: forskningen öppnar dem, uppskjutning, landning,
// utpost, Xholsvärmen kommer och anfaller, en taktisk strid på månen mot de främmandes förband, Mars landningsstrid,
// fliken DE FRÄMMANDE, pixelläget och att allt sparas. Skärmbilder i .smoke-space/ — titta på dem.
//   node tools/check-space.mjs
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.SMOKE_PORT) || 8483;
const BASE = `http://localhost:${PORT}`;
const OUT = join(ROOT, '.smoke-space');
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
const shot = async (n) => { await page.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())); await page.waitForTimeout(400); await page.screenshot({ path: join(OUT, n + '.png') }); };
const ev = (fn, arg) => page.evaluate(fn, arg);
const tick = (n) => ev((k) => {
  const close = () => {
    for (const id of ['#eventovl', '#modovl', '#blocask', '#flagpick', '#waralert']) document.querySelector(id)?.classList.remove('show');
  };
  for (let i = 0; i < k; i++) { window.IMPERIUM.debug.tickDay(); close(); }
}, n);

try {
  await page.goto(`${BASE}/v4/`, { waitUntil: 'domcontentloaded' });
  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 45000 });
  await ev(() => { const g = window.IMPERIUM.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  check('de främmande faktionerna finns inte i startvalet', await ev(() => ![...document.querySelectorAll('#factionlist .cbcard')].some((c) => ['xhol', 'karmin'].includes(c.dataset.fid))));
  await page.click('#factionlist .cbcard');
  await ev(() => { window.IMPERIUM.solo.clock.paused = true; });

  // 1. låst månen
  await page.click('#spacebtn');
  await page.waitForFunction(() => document.querySelector('#spacepanel .splock') || document.querySelector('#spacepanel .sppack'), null, { timeout: 30000 });
  check('månen är låst utan forskning', await ev(() => !!document.querySelector('#spacepanel .splock')), await ev(() => document.querySelector('#spacepanel .splock')?.innerText.replace(/\s+/g, ' ')));
  await shot('01-manen-last');

  // 2. forskningen öppnar månen
  await ev(() => { const s = window.IMPERIUM.solo; s.nation.research.space = 7; s.nation.research.tanks = 3; s.res.money = 200000; s.res.man = 2000; window.__imperium.space.refresh(); });
  await page.waitForTimeout(300);
  const n = await ev(() => window.__imperium.space.ui.globe().countries.length);
  check('månen har sina territorier', n > 250, `${n} territorier`);
  const tranq = await ev(() => window.__imperium.space.ui.globe().countries.find((c) => c.name.startsWith('Mare Tranquillitatis'))?.id);
  await ev((id) => { window.__imperium.space.ui.select(id); window.__imperium.space.ui.globe().animateTo([31, 8], 1.6, 10); }, tranq);
  await page.waitForTimeout(600);
  await shot('02-manen-valj-landning');
  const launchBtn = page.locator('#spacepanel [data-act="launch"]');
  check('uppskjutningen går att trycka på', await launchBtn.isEnabled(), await launchBtn.innerText());
  await launchBtn.click();
  await tick(4);
  const landed = await ev(() => window.__imperium.space.state().bodies.moon.landed);
  check('landningen på månen lyckades', landed, await ev(() => JSON.stringify(window.__imperium.space.state().bodies.moon.corps.length) + ' förband i kåren'));

  // 3. utpost i en grannes territorium
  const nb = await ev((id) => {
    const g = window.__imperium.space.ui.globe();
    return fetch('data/moon.json').then((r) => r.json()).then((t) => t.objects.territories.geometries.find((x) => String(x.id) === id).properties.nb[0]);
  }, tranq);
  await ev((id) => window.__imperium.space.ui.select(id), nb);
  await page.waitForTimeout(200);
  const op = page.locator('#spacepanel [data-act="outpost"]');
  check('utposten går att bygga', await op.isEnabled(), await op.innerText());
  await op.click();
  await tick(7);
  check('utposten är klar', await ev((id) => window.__imperium.space.state().bodies.moon.owner[id] === 'me', nb));
  await ev(() => window.__imperium.space.refresh());
  await shot('03-manen-bas-och-utpost');

  // 4. Xholsvärmen kommer
  await ev(() => { const b = window.__imperium.space.state().bodies.moon; b.alien.arrive = window.IMPERIUM.solo.clock.day + 1; });
  await tick(2);
  const al = await ev(() => { const b = window.__imperium.space.state().bodies.moon; return { arrived: b.alien.arrived, cap: b.alien.capital, n: Object.values(b.owner).filter((o) => o === 'xhol').length }; });
  check('Xholsvärmen landade', al.arrived && al.n >= 5, JSON.stringify(al));
  await tick(9);
  const spread = await ev(() => Object.values(window.__imperium.space.state().bodies.moon.owner).filter((o) => o === 'xhol').length);
  check('svärmen breder ut sig', spread > al.n, `${al.n} → ${spread} territorier`);
  await ev((cap) => { window.__imperium.space.ui.select(cap); window.__imperium.space.ui.globe().animateTo([-150, -30], 1.3, 10); window.__imperium.space.refresh(); }, al.cap);
  await page.waitForTimeout(700);
  await shot('04-xhol-pa-baksidan');

  // 5. ett främmande grannterritorium och en taktisk strid
  await ev((id) => { const b = window.__imperium.space.state().bodies.moon; b.owner[id] = 'xhol'; delete b.gar[id]; }, nb);
  await ev((id) => window.__imperium.space.ui.select(id), nb);
  await page.waitForTimeout(200);
  await shot('05-anfall-panel');
  await page.locator('#spacepanel [data-act="attack:tactic"]').click();
  await page.waitForSelector('#battle.show');
  await page.waitForTimeout(800);
  await shot('06-strid-manen');
  const title = await ev(() => document.querySelector('#btitle').innerText);
  check('striden på månen öppnas på ett månslagfält', /XHOL/.test(title), title);
  await ev(() => window.IMPERIUM.battle.retreat());
  await page.waitForTimeout(300);
  check('reträtten stänger striden', await ev(() => !document.querySelector('#battle').classList.contains('show')));
  // snabbstrid med en stor kår
  await ev(() => { const b = window.__imperium.space.state().bodies.moon; b.corps = Array.from({ length: 30 }, (_, i) => ({ type: ['INF', 'TANK', 'HELI', 'MEK', 'JAKT'][i % 5], hp: 10 })); window.__imperium.space.refresh(); });
  await ev((id) => window.__imperium.space.ui.select(id), nb);
  await page.locator('#spacepanel [data-act="attack:auto"]').click();
  await page.waitForTimeout(200);
  check('snabbstriden tar territoriet', await ev((id) => window.__imperium.space.state().bodies.moon.owner[id] === 'me', nb));

  // 6. huvudstaden faller → faktionen
  await ev((cap) => { const b = window.__imperium.space.state().bodies.moon; b.gar[cap] = [{ type: 'INF', hp: 1 }]; const t = b.owner; const D = window.__imperium.space.ui.globe(); void D; }, al.cap);
  await ev((cap) => {
    // ge spelaren ett territorium intill huvudstaden
    return fetch('data/moon.json').then((r) => r.json()).then((t) => {
      const p = t.objects.territories.geometries.find((x) => String(x.id) === cap).properties;
      const b = window.__imperium.space.state().bodies.moon;
      b.owner[p.nb[0]] = 'me'; b.gar[p.nb[0]] = [{ type: 'INF', hp: 10 }];
    });
  }, al.cap);
  await ev((cap) => window.__imperium.space.ui.select(cap), al.cap);
  await page.locator('#spacepanel [data-act="attack:auto"]').click();
  await page.waitForTimeout(200);
  const def = await ev(() => ({ d: window.__imperium.space.state().bodies.moon.alien.defeated, u: window.__imperium.space.state().unlocked }));
  check('modersskeppet faller och faktionen låses upp', def.d && def.u.includes('xhol'), JSON.stringify(def));
  await page.click('#spacepanel [data-tab="arter"]');
  await page.waitForTimeout(300);
  await shot('07-de-frammande');
  await page.locator('#spacepanel [data-act="faction:xhol"]').click();
  check('du kan ta över Xholsvärmen', await ev(() => window.IMPERIUM.solo.faction === 'xhol'));

  // 7. Mars
  await page.click('#spacetabs [data-body="mars"]');
  await page.waitForFunction(() => document.querySelector('#spacepanel .sppack'), null, { timeout: 30000 });
  await page.waitForTimeout(500);
  await shot('08-mars');
  const mars = await ev(() => { const g = window.__imperium.space.ui.globe(); return { n: g.countries.length, olympus: g.countries.find((c) => c.name.startsWith('Olympus Mons'))?.id }; });
  check('Mars har sina territorier', mars.n > 250 && mars.olympus, JSON.stringify(mars));
  const target = await ev(() => window.__imperium.space.ui.globe().countries.find((c) => c.name.startsWith('Chryse Planitia'))?.id);
  await ev((id) => { window.__imperium.space.ui.select(id); window.__imperium.space.ui.globe().animateTo([-40, 20], 1.5, 10); }, target);
  await page.click('#spacepanel [data-pack="armada"]');
  await page.locator('#spacepanel [data-act="launch"]').click();
  await tick(41);
  check('landningen på Mars väntar på sin strid', await ev(() => !!window.__imperium.space.state().bodies.mars.pending));
  await ev(() => window.__imperium.space.refresh());
  await page.waitForTimeout(400);
  await shot('09-mars-landning');
  await page.locator('#spacepanel [data-act="land:tactic"]').click();
  await page.waitForSelector('#battle.show');
  await page.waitForTimeout(800);
  await shot('10-strid-mars');
  await ev(() => window.IMPERIUM.battle.retreat());
  await page.waitForTimeout(300);
  check('reträtten i landningen förlorar landningsstyrkan', await ev(() => !window.__imperium.space.state().bodies.mars.pending && !window.__imperium.space.state().bodies.mars.landed));

  // 8. pixelläget
  await page.click('#spacetabs [data-body="moon"]');
  await page.waitForTimeout(500);
  await page.click('#space3d');
  await page.waitForTimeout(800);
  await shot('11-manen-pixel');
  await page.click('#space3d');

  // 9. sparat
  const saved = await ev(() => { const g = window.__imperium.space.gamePayload(); return !!g?.solo?.space?.bodies?.moon?.landed; });
  check('rymden sparas i partiet', saved);
  await page.click('#spacetabs [data-body="earth"]');
  check('tillbaka till jorden', await ev(() => !document.querySelector('#spaceview').classList.contains('show') && !window.IMPERIUM.globe?.sleeping));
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
