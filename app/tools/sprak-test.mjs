// Provkörning av språken: spelar samma solospel (samma slump) på svenska och på låtsasspråket xx, där varje text är
// «svensk text». Blir världen olika jämför logiken någon text som vi bytt ut – då ska den texten undantas i
// tools/i18n-lib.mjs. Visar också sidfel och svenska texter som fortfarande syns på skärmen i ett riktigt språk.
//   node app/tools/sprak-test.mjs [dagar=400] [--lang en]   (kör node app/build.mjs först)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const I18N = path.join(APP, 'tools', 'i18n');
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
const DAGAR = +process.argv.find((a) => /^\d+$/.test(a)) || 400;
const li = process.argv.indexOf('--lang');
const RIKTIGT = li > 0 ? process.argv[li + 1] : null;

// låtsasspråket: «text» med {0}, {STAD} och taggar orörda
// varje textbit mellan taggarna får «», så att också texten inne i en HTML-mall syns som översatt
const pseudo = (k) => (/<[^>]+>/.test(k) ? k.replace(/(^|>)([^<]+)/g, (m, a, t) => a + (/[A-Za-zÅÄÖåäö]/.test(t) ? '«' + t + '»' : t)) : '«' + k + '»');
const nycklar = JSON.parse(fs.readFileSync(path.join(I18N, 'nycklar.json'), 'utf8'));
const xx = {};
for (const k of Object.keys(nycklar)) xx[k] = pseudo(k);
fs.writeFileSync(path.join(WWW, 'i18n', 'xx.js'), `window.__I18N(${JSON.stringify(xx)});\n`);

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => {
  const p = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(path.normalize(WWW)) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BAS = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=d3d11'] });

async function spela(lang) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(BAS) ? r.continue() : r.abort()));
  // samma slump och samma klocka i båda körningarna
  await ctx.addInitScript(() => {
    let a = 123456789;
    window.__reseed = () => { a = 987654321; };
    Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    // animationerna får en egen slump: annars drar de slumptal mellan spelets steg och gör körningarna olika
    let b = 42; const ritslump = () => { b = (b * 1103515245 + 12345) % 2147483648; return b / 2147483648; };
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => { const m = Math.random; Math.random = ritslump; try { cb(t); } finally { Math.random = m; } });
    // och spelets klocka står still så fort den finns, dagarna tas av testet
    const vakt = setInterval(() => { const c = window.IMPERIUM?.solo?.clock; if (c) c.paused = true; }, 5);
    // appens egna rutor (sviten, notisfrågan, nytt i appen) skulle annars ligga över knapparna
    setInterval(() => { for (const id of ['appsvit', 'appnotisfraga', 'appnytt']) document.getElementById(id)?.classList.remove('show'); }, 50);
    const t0 = 1764700000000; let steg = 0;
    Date.now = () => t0 + (steg += 16);
  });
  const page = await ctx.newPage();
  const fel = [];
  page.on('pageerror', (e) => fel.push(e.message));
  await page.goto(`${BAS}/?lang=${lang}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await page.evaluate(() => window.__reseed());
  await page.click('#btnSolo');
  await page.waitForFunction(() => Object.keys(window.IMPERIUM?.cities || {}).length > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const g = window.__imperium.globe; const c = g.getCountry('752'); g.select(c.id); g.onSelect(c); });
  await page.waitForTimeout(500);
  await page.click('#claimbtn');
  await page.waitForSelector('#factionpick.show');
  await page.click('#factionlist .cbcard');
  await page.waitForTimeout(800);
  await page.evaluate(() => { const s = window.IMPERIUM; if (s.solo?.clock) s.solo.clock.paused = true; });
  // dagarna: händelserna besvaras med första valet som går att ta
  const val = await page.evaluate((dagar) => {
    const I = window.__imperium; let svar = 0;
    window.__reseed();
    for (let d = 0; d < dagar; d++) {
      I.tickDay();
      for (const ov of ['#eventovl', '#modovl']) {
        const o = document.querySelector(ov);
        if (o?.classList.contains('show')) {
          const b = [...o.querySelectorAll('button')].find((x) => !x.disabled && x.offsetParent);
          if (b) { b.click(); svar++; } else o.classList.remove('show');
        }
      }
    }
    return svar;
  }, DAGAR);
  // fingeravtryck av världen: texterna normaliseras (« » bort), funktioner och DOM hoppas över
  const fp = await page.evaluate(() => {
    const sett = new WeakSet();
    const ers = (k, v) => {
      if (typeof v === 'function' || (v && typeof v === 'object' && (v.nodeType || v instanceof Window))) return undefined;
      if (v && typeof v === 'object') { if (sett.has(v)) return '[cykel]'; sett.add(v); }
      if (typeof v === 'string') return v.replace(/[«»]/g, '');
      return v;
    };
    // bara spelets läge: klotet (rutter, sol, effekter) och tiderna (klocka, förflyttningarnas start, sparnamn) är brus
    const s = window.IMPERIUM.solo || {};
    const BRUS = new Set(['moving', 'clock', 'saveId', 'saveCreated', 'saveName', 'lastSave', 'savedAt']);
    const ut = {};
    for (const k of Object.keys(s)) { if (BRUS.has(k)) continue; try { ut[k] = JSON.parse(JSON.stringify(s[k], ers) ?? 'null'); } catch { ut[k] = '?'; } }
    return ut;
  });
  // svenska ord som syns på skärmen i ett riktigt språk
  let svenska = [];
  if (lang !== 'sv' && lang !== 'xx') {
    svenska = await page.evaluate(() => {
      const ut = new Set();
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (/[åäöÅÄÖ]/.test(t) && n.parentElement?.offsetParent) ut.add(t.slice(0, 80)); }
      return [...ut];
    });
  }
  await ctx.close();
  return { fel, val, fp, svenska };
}

const sv = await spela('sv');
const ANDRA = RIKTIGT || (process.argv.includes('--bas') ? 'sv' : 'xx');
const andra = await spela(ANDRA);
console.log(`sv: ${sv.val} händelser besvarade, ${sv.fel.length} sidfel`);
console.log(`${ANDRA}: ${andra.val} händelser besvarade, ${andra.fel.length} sidfel`);
for (const f of [...new Set(andra.fel)].slice(0, 10)) console.log('  sidfel:', f);
if (!RIKTIGT) {
  const h = (o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 10);
  let olika = 0;
  const diff = (a, b, vag, djup) => {
    if (JSON.stringify(a) === JSON.stringify(b)) return;
    if (djup > 0 && a && b && typeof a === 'object' && typeof b === 'object') {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], vag + '.' + k, djup - 1);
      return;
    }
    if (olika++ < 25) console.log('  OLIKA', vag, JSON.stringify(a)?.slice(0, 120), '≠', JSON.stringify(b)?.slice(0, 120));
  };
  diff(sv.fp, andra.fp, 'solo', 6);
  console.log(olika ? `✗ ${olika} skillnader – logiken läser någon översatt text` : `✓ samma värld efter ${DAGAR} dagar (${h(sv.fp)})`);
} else {
  console.log(`${andra.svenska.length} svenska texter synliga:`);
  for (const t of andra.svenska.slice(0, 40)) console.log('  ', t);
}
await browser.close();
srv.close();
