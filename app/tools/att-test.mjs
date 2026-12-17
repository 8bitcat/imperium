// Prov av Apples spårningsfråga (www-app/app.js SPÅRNINGSFRÅGAN, App Review 17 dec 2026: 2.1 «unable to locate the App
// Tracking Transparency permission request … iPadOS 27»). Capacitor är en attrapp som loggar ordningen på anropen.
// Kraven: frågan ställs vid första start även när reklambrytaren är av, först när appen är aktiv, före Game Centers
// inloggning och Googles samtycke, och igen om iOS ignorerade den. Slutkod 0 = ALLT GRÖNT.
//   node app/build.mjs && node app/tools/att-test.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(APP, 'www');
const PW = process.env.PLAYWRIGHT || 'D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright';
const { chromium } = createRequire(import.meta.url)(PW);
if (!fs.existsSync(path.join(WWW, 'app', 'app.js'))) throw new Error('app/www saknar app.js – kör node app/build.mjs');

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.webp': 'image/webp' };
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

// o.inaktivTill: App.getState säger isActive:false de första ms; o.ignorera: så många frågor som iOS «ignorerar»;
// o.svarat: läget är redan bestämt (andra starten)
const ATTRAPP = (o) => {
  const t0 = Date.now();
  const logg = window.__att = [];
  const L = (n) => logg.push([n, Date.now() - t0]);
  let status = o.svarat || 'notDetermined', ignorera = o.ignorera || 0;
  window.Capacitor = {
    isNativePlatform: () => true,
    Plugins: {
      InAppReview: { requestReview: () => Promise.resolve() },
      App: {
        addListener: () => Promise.resolve({ remove() {} }),
        getLaunchUrl: () => Promise.resolve({}),
        getState: () => Promise.resolve({ isActive: Date.now() - t0 >= (o.inaktivTill || 0) }),
      },
      GameCenter: {
        signIn: () => { L('gc'); return Promise.resolve({ inloggad: false }); },
        show: () => Promise.resolve({ ok: false, inloggad: false }),
        reportAchievement: () => Promise.resolve({ ok: true }),
        submitScore: () => Promise.resolve({ ok: true }),
      },
      AdMob: {
        trackingAuthorizationStatus: () => Promise.resolve({ status }),
        requestTrackingAuthorization: () => {
          L(`att${Date.now() - t0 < (o.inaktivTill || 0) ? '-inaktiv' : ''}`);
          if (ignorera > 0) ignorera--; else status = 'authorized';
          return Promise.resolve();
        },
        requestConsentInfo: () => { L('samtycke'); return Promise.resolve({ status: 'NOT_REQUIRED' }); },
        showConsentForm: () => Promise.resolve(),
        initialize: () => { L('admob'); return Promise.resolve(); },
        addListener: () => Promise.resolve({ remove() {} }),
        prepareInterstitial: () => Promise.resolve(),
        prepareRewardVideoAd: () => Promise.resolve(),
      },
    },
  };
};

async function kor(o, reklam = false, vanta = 9000) {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true });   // iPad Air i stående
  await ctx.route('**/*', (r) => {
    const u = r.request().url();
    if (u.includes('8bitcat.github.io/imperium/app.json')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reklam }) });
    return u.startsWith(BAS) ? r.continue() : r.abort();
  });
  await ctx.addInitScript(ATTRAPP, o);
  const page = await ctx.newPage();
  const sidfel = [];
  page.on('pageerror', (e) => sidfel.push(e.message));
  await page.goto(`${BAS}/?lang=sv`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(vanta);
  const logg = await page.evaluate(() => window.__att);
  await ctx.close();
  return { logg, sidfel };
}
const forst = (logg, n) => logg.findIndex(([x]) => x === n);
const tid = (logg, n) => logg.find(([x]) => x === n)?.[1];

{ // 1) första start, reklamen AV (som i granskningen): frågan kommer ändå, före Game Center
  const { logg, sidfel } = await kor({});
  console.log('  ', JSON.stringify(logg));
  ok(forst(logg, 'att') >= 0, 'reklamen av: spårningsfrågan ställs ändå vid första start');
  ok(forst(logg, 'gc') > forst(logg, 'att'), 'Game Centers inloggning väntar tills frågan är besvarad');
  ok(tid(logg, 'att') >= 1100, `frågan kommer ~1,2 s efter att appen blivit aktiv (${tid(logg, 'att')} ms)`);
  ok(forst(logg, 'samtycke') < 0, 'reklamen av: ingen Google-ruta och ingen AdMob');
  ok(!sidfel.length, `inga sidfel ${sidfel.join(' | ')}`);
}
{ // 2) reklamen PÅ: spårningsfrågan före Googles samtycke och AdMob
  const { logg } = await kor({}, true);
  console.log('  ', JSON.stringify(logg));
  ok(forst(logg, 'att') >= 0 && forst(logg, 'samtycke') > forst(logg, 'att'), 'reklamen på: frågan före Googles samtycke');
  ok(forst(logg, 'admob') > forst(logg, 'att'), 'reklamen på: AdMob startar efter frågan');
  ok(logg.filter(([x]) => x === 'att').length === 1, 'reklamen på: frågan ställs bara en gång');
}
{ // 3) appen inte aktiv de första 4 s: ingen fråga förrän den är aktiv
  const { logg } = await kor({ inaktivTill: 4000 }, false, 11000);
  console.log('  ', JSON.stringify(logg));
  ok(!logg.some(([x]) => x === 'att-inaktiv'), 'ingen fråga medan appen inte är aktiv');
  ok(tid(logg, 'att') >= 4000, `frågan kommer när appen blivit aktiv (${tid(logg, 'att')} ms)`);
}
{ // 4) iOS ignorerar de två första frågorna: vi frågar igen
  const { logg } = await kor({ ignorera: 2 }, false, 14000);
  console.log('  ', JSON.stringify(logg));
  ok(logg.filter(([x]) => x === 'att').length === 3, 'ignorerad fråga ställs igen (3 försök, sedan svar)');
  ok(forst(logg, 'gc') > logg.map(([x]) => x).lastIndexOf('att'), 'Game Center väntar tills frågan faktiskt syns');
}
{ // 5) andra starten (redan svarat): ingen fråga, Game Center direkt
  const { logg } = await kor({ svarat: 'denied' }, false, 5000);
  console.log('  ', JSON.stringify(logg));
  ok(forst(logg, 'att') < 0, 'redan svarat: ingen ny fråga');
  ok(forst(logg, 'gc') >= 0 && tid(logg, 'gc') < 7000, `redan svarat: Game Center loggar in utan väntan (${tid(logg, 'gc')} ms)`);
}

await browser.close();
srv.close();
console.log(fel ? `\n${fel} FEL` : '\nALLT GRÖNT');
process.exit(fel ? 1 : 0);
