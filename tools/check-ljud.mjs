// V5.34 — provar ljudet i en riktig webbläsare: krigsrummet i menyn, globlåtarna, stridsmusiken med klinch-lagret,
// stridsljuden (sex varianter som slumpas) i realtids- och taktikstriden, fanfaren och knapparna MUSIK/LJUD.
// Räknar vad som faktiskt startar (AudioBufferSourceNode.start och <audio>.play), eftersom headless inte hörs.
//   node tools/check-ljud.mjs
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.SMOKE_PORT) || 8484;
const BASE = `http://localhost:${PORT}`;
const req = createRequire(import.meta.url);
const { chromium } = req(process.env.PLAYWRIGHT_DIR || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok }); console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`); };

const srv = spawn(process.execPath, ['dev-server.js', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
for (let i = 0; i < 50; i++) { try { if ((await fetch(`${BASE}/v4/`)).ok) break; } catch { /* */ } await new Promise((r) => setTimeout(r, 100)); }
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.stack || e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(m.text()); });
const hamtade = [];
page.on('request', (r) => { if (r.url().includes('/assets/ljud/')) hamtade.push(r.url().split('/assets/ljud/')[1].split('?')[0]); });
await page.addInitScript(() => {
  window.__starter = [];
  const st = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) { window.__starter.push({ sek: this.buffer?.duration || 0, loop: this.loop, t: performance.now() }); return st.apply(this, a); };
  window.__spelade = [];
  const pl = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { window.__spelade.push(this.src.split('/assets/ljud/')[1] || this.src.slice(0, 20)); return pl.call(this); };
});
const ev = (fn, arg) => page.evaluate(fn, arg);
const vanta = (ms) => page.waitForTimeout(ms);

try {
  await page.goto(`${BASE}/v4/`, { waitUntil: 'domcontentloaded' });
  check('knapparna MUSIK och LJUD finns', await ev(() => !!document.querySelector('#tgMusik') && !!document.querySelector('#tgLjud')));
  check('inget ljud före första trycket', (await ev(() => window.__starter.filter((s) => s.sek > 1).length)) === 0);
  await page.mouse.click(8, 8);
  await vanta(3500);
  check('ljud.json hämtades', hamtade.includes('ljud.json'));
  const meny = await ev(() => window.__starter.filter((s) => s.loop && s.sek > 60).length);
  check('menyn spelar krigsrummet som slinga', meny === 1 && hamtade.includes('musik/krigsrum.mp3'), `${meny} slinga`);

  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM.cities || {}).length > 0, null, { timeout: 45000 });
  await ev(() => { const g = window.IMPERIUM.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  await page.click('#factionlist .cbcard');
  await ev(() => {
    const s = window.IMPERIUM.solo; s.clock.paused = true;
    s.army.units = ['INF', 'INF', 'INF', 'MEK', 'TANK', 'TANK', 'HELI', 'JAKT'].map((type) => ({ type, side: 0, hp: 10 }));
  });
  await vanta(3500);
  const glob = await ev(() => window.__spelade.filter((s) => s.startsWith('musik/glob')));
  check('jordgloben spelar en globlåt', glob.length >= 1, glob.join(', '));

  // realtidsstriden mot Norge
  await ev(() => { const s = window.IMPERIUM; s.pendingTarget = s.globe.getCountry('578'); s.solo.army.units = ['INF', 'INF', 'MEK', 'TANK', 'TANK', 'HELI', 'JAKT'].map((type) => ({ type, side: 0, hp: 10 })); document.querySelector('#chB').click(); });
  await page.waitForSelector('#battle.show');
  await vanta(1500);
  await ev(() => {   // fram mot fienden
    const b = window.IMPERIUM.battle, f = b.units.filter((u) => u.side === 1);
    const cx = f.reduce((a, u) => a + u.x, 0) / f.length, cy = f.reduce((a, u) => a + u.y, 0) / f.length;
    for (const u of b.units) if (u.side === 0) { u.order = 'move'; u.ox = cx; u.oy = cy; }
  });
  await page.waitForFunction(() => window.__starter.filter((s) => !s.loop && s.sek > 0.2 && s.sek < 30).length >= 5, null, { timeout: 30000 }).catch(() => {});
  const strid = await ev(() => window.__starter.filter((s) => s.loop && s.sek > 60).length);
  check('striden startar stridsmusiken + klinch-lagret', strid >= 3, `${strid} slingor totalt (krigsrum + strid + klinch)`);
  const skott = await ev(() => window.__starter.filter((s) => !s.loop && s.sek < 30 && s.sek > 0.2).length);
  const sfx = [...new Set(hamtade.filter((f) => f.startsWith('sfx/')))];
  check('realtidsstriden skjuter med AI-ljuden', skott >= 5, `${skott} ljud, ${sfx.length} filer: ${sfx.slice(0, 8).join(' ')}…`);
  check('flera varianter av samma ljud används', sfx.filter((f) => f.startsWith('sfx/gevar_skur')).length >= 3 || sfx.filter((f) => f.startsWith('sfx/kanon_vagn')).length >= 3,
    sfx.filter((f) => /gevar_skur|kanon_vagn/.test(f)).join(' '));
  await ev(() => { for (const u of window.IMPERIUM.battle.units) if (u.side === 1) u.hp = 0; });   // avgör striden
  await page.waitForSelector('#bresult.show, #demands.show', { timeout: 20000 });
  await vanta(800);
  const fanfar = hamtade.includes('fx/seger.mp3') || hamtade.includes('fx/nederlag.mp3');
  check('fanfaren spelas vid resultatet', fanfar, await ev(() => (document.querySelector('#demands.show') ? 'SEGER (kravskärmen)' : document.querySelector('#bresTitle').textContent)));
  await ev(() => { for (const id of ['#bresult', '#demands']) document.querySelector(id).classList.remove('show'); });

  // taktikstriden: en klinch med skott och svar
  await ev(() => { const s = window.IMPERIUM; s.pendingTarget = s.globe.getCountry('246'); s.solo.army.units = ['INF', 'MEK', 'TANK', 'TANK'].map((type) => ({ type, side: 0, hp: 10 })); document.querySelector('#chA').click(); });
  await page.waitForSelector('#battle.show');
  await vanta(1500);
  const fore = await ev(() => window.__starter.length);
  await ev(() => { const b = window.IMPERIUM.battle; const a = b.units.find((u) => u.side === 0 && u.type === 'TANK') || b.units.find((u) => u.side === 0); const d = b.units.find((u) => u.side === 1); b._attack(a, d); });
  await vanta(3500);
  const klinch = await ev((n) => window.__starter.slice(n).filter((s) => !s.loop).length, fore);
  check('klinchen ger skott och träff (och svar)', klinch >= 2, `${klinch} ljud`);

  // knapparna
  await page.click('#bLjud');
  check('stridens ljudknapp stänger av båda', (await ev(() => [localStorage.getItem('imperium.ljud'), localStorage.getItem('imperium.musik')].join())) === '0,0');
  await page.click('#bLjud');
  check('och sätter på båda igen', (await ev(() => [localStorage.getItem('imperium.ljud'), localStorage.getItem('imperium.musik')].join())) === '1,1');
  await ev(() => document.querySelector('#tgLjud').click());
  const avSfx = await ev(() => localStorage.getItem('imperium.ljud'));
  const f2 = await ev(() => window.__starter.length);
  await ev(() => { const b = window.IMPERIUM.battle; const a = b.units.find((u) => u.side === 0); const d = b.units.find((u) => u.side === 1); if (a && d && !b.done) b._attack(a, d); });
  await vanta(3200);
  const efter = await ev((n) => window.__starter.slice(n).filter((s) => !s.loop).length, f2);
  check('LJUD av tystar stridsljuden och sparas', avSfx === '0' && efter === 0, `${efter} ljud efter avstängning`);
  await ev(() => document.querySelector('#tgMusik').click());
  check('MUSIK av sparas', (await ev(() => localStorage.getItem('imperium.musik'))) === '0');
  await ev(() => { document.querySelector('#tgMusik').click(); document.querySelector('#tgLjud').click(); });
  check('inga fel i konsolen', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  check('provet gick igenom', false, e.stack || e.message);
} finally {
  await browser.close();
  srv.kill();
}
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `\n${bad.length} FEL` : '\nALLT GRÖNT');
process.exit(bad.length ? 1 : 0);
