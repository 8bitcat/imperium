// Bygger app/www/ – webbspelet v4 som det ligger i iPhone-appen (Capacitor). Samma upplägg som Smartphone Empire
// (mobilfabriken/app/build.mjs). Webbspelet ändras inte: allt app-eget görs här och i app/www-app/.
//   - v4/index.html, js/, data/, assets/ kopieras som de är
//   - allt som webben hämtar från CDN:er (d3, topojson, peerjs, qrcode, världskartan, typsnittet, flaggorna) läggs
//     lokalt från app/vendor/ (låst med sha256 i app/vendor/lås.json, hämtas med tools/hamta-vendor.mjs), så att
//     appen startar utan nät. Bara rummen (PeerJS) behöver nät.
//   - krigsbilderna byts mot Carls egna Blender-renderingar (tools/sprites.py): webbens sprites är CC BY-NC-SA
//     och får inte ligga i en app som säljer något
//   - 3D-planeten är på från första starten, butiken och reklamen kommer från app/www-app/
//   node build.mjs            (körs av "npm run build" / "npm run sync" och i codemagic.yaml)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const APP = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(APP, '..');
const V4 = path.join(ROOT, 'v4');
const WWW = path.join(APP, 'www');
const VENDOR = path.join(APP, 'vendor');
const PKG = JSON.parse(fs.readFileSync(path.join(APP, 'package.json'), 'utf8'));
const CFG = PKG.imperium;
if (!CFG?.bundle) throw new Error('app/package.json saknar "imperium.bundle"');

const fel = (m) => { throw new Error(m); };
fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });
for (const f of ['index.html', 'js', 'data', 'assets']) {
  if (!fs.existsSync(path.join(V4, f))) fel(`saknas i webbspelet: v4/${f}`);
  fs.cpSync(path.join(V4, f), path.join(WWW, f), { recursive: true });
}
// han/hon på spelarens språk: pronomenen i händelserna kommer från i18n.js (window.__PRON), inte från de svenska orden
function lappa(rel, fran, till) {
  const p = path.join(WWW, rel);
  const s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  const n = s.split(fran).length - 1;
  if (n !== 1) fel(`${rel}: hittade ${n} av «${fran.slice(0, 70)}» (väntade 1) – uppdatera app/build.mjs`);
  fs.writeFileSync(p, s.replace(fran, till));
}
lappa('js/ministers.js', "return kon === 'k' ? { han: 'hon', hans: 'hennes', honom: 'henne' } : { han: 'han', hans: 'hans', honom: 'honom' };",
  "return window.__PRON(kon === 'k' ? 'k' : 'm');");
// (ett tomt ord, som franskans {hans}, får inte krascha versalen i början av en mening)
lappa('js/ministers.js', 'w[0].toUpperCase() + w.slice(1)', '(w ? w[0].toUpperCase() + w.slice(1) : w)');
lappa('js/social.js', "hashtag: '#Snackisen', han: 'han', hans: 'hans', honom: 'honom' };", "hashtag: '#Snackisen', ...window.__PRON('m') };");
lappa('js/social.js', "...(INFL_HON.has(inf?.n) ? { han: 'hon', hans: 'hennes', honom: 'henne' } : { han: 'han', hans: 'hans', honom: 'honom' }) };",
  "...window.__PRON(INFL_HON.has(inf?.n) ? 'k' : 'm') };");
// kaffeerkännandet satte in de svenska orden HAN/HON och HONOM/HENNE i alla språk
lappa('js/ministers.js', "${konOf(m) === 'k' ? 'HENNE' : 'HONOM'}", "${window.__PRON(konOf(m) === 'k' ? 'k' : 'm').honom.toUpperCase()}");
lappa('js/ministers.js', "${konOf(m) === 'k' ? 'HON' : 'HAN'}", "${window.__PRON(konOf(m) === 'k' ? 'k' : 'm').han.toUpperCase()}");
// apprapporten u4 (Carl 12-17): RÄTTFÄRDIGA KRIG syns även utan armé – kriget tar dagar att rättfärdiga och armén byggs under
// tiden (spelvy.js visar styrkan och hur många förband som behövs). Förut fanns ingen väg till krig alls för den som inte byggt.
lappa('js/main.js', "} else if (s.army?.units.length && !state.battle) {\n          show(justifyBtn, true);",
  "} else if (!state.battle) {\n          show(justifyBtn, true);");
// spelvy.js: fartknappen ritar om resursraden direkt
lappa('js/main.js', 'window.__imperium.renderColorPick = renderColorPick;', 'window.__imperium.renderColorPick = renderColorPick;\nwindow.__imperium.renderResbar = renderResbar;\nwindow.__imperium.selected = () => selectedCountry;');

// apprapporten u11 (21 dec): ett namn på panelen – RIKET. I appen hette den DIN NATION i rubriken, NATION på knapparna och
// NATION-PANELEN/NATION-FLIKEN i texterna, fast resten av appen säger riket (RIKETS SYMBOLER, HELA RIKET). Webbspelet behåller NATION.
lappa('js/main.js', ': `DIN NATION — ${home?.name.toUpperCase() || \'\'}`;', ': `RIKET — ${home?.name.toUpperCase() || \'\'}`;');
lappa('js/main.js', "BYGG DIN ARMÉ I \\u{1F3DB}\\u{FE0F} NATION-PANELEN — SEN KAN DU RÄTTFÄRDIGA KRIG", "BYGG DIN ARMÉ I \\u{1F3DB}\\u{FE0F} RIKET — SEN KAN DU RÄTTFÄRDIGA KRIG");
lappa('js/main.js', 'Du kan ta upp den igen från NATION-fliken.', 'Du kan ta upp den igen i RIKET.');
lappa('index.html', '<button id="nationbtn" class="btn" style="display:none">&#127963;&#65039; NATION</button>', '<button id="nationbtn" class="btn" style="display:none">&#127963;&#65039; RIKET</button>');

// ---- vendor: kontrollera låset och kopiera ----
const las = JSON.parse(fs.readFileSync(path.join(VENDOR, 'lås.json'), 'utf8'));
for (const [rel, sha] of Object.entries(las)) {
  const buf = fs.readFileSync(path.join(VENDOR, rel));
  const h = crypto.createHash('sha256').update(buf).digest('hex');
  if (h !== sha) fel(`app/vendor/${rel} har fel hash – kör tools/hamta-vendor.mjs igen och granska ändringen`);
  if (rel.startsWith('sprites/')) continue;
  const dst = path.join(WWW, 'vendor', rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, buf);
}

// ---- egna krigsbilder: varje webbsprite måste ha en ersättare ----
const SPR = path.join(WWW, 'assets', 'sprites');
for (const f of fs.readdirSync(SPR)) {
  const egen = path.join(VENDOR, 'sprites', f);
  if (!las['sprites/' + f]) fel(`assets/sprites/${f} saknar egen bild i app/vendor/sprites (kör tools/sprites.py + hamta-vendor.mjs)`);
  fs.copyFileSync(egen, path.join(SPR, f));
}

// ---- index.html ----
const idx = path.join(WWW, 'index.html');
let html = fs.readFileSync(idx, 'utf8').replace(/\r\n/g, '\n');   // Windows-utcheckning kan ge CRLF
const byt = (fran, till) => {
  const n = html.split(fran).length - 1;
  if (n !== 1) fel(`index.html: hittade ${n} av «${fran.slice(0, 70)}» (väntade 1) – uppdatera app/build.mjs`);
  html = html.replace(fran, till);
};
// sidan går ut under notchen och hemindikatorn; app.css håller knapparna innanför med env(safe-area-inset-*)
byt('user-scalable=no">', 'user-scalable=no, viewport-fit=cover">');
byt('<script src="https://cdn.jsdelivr.net/npm/d3@7"></script>', '<script src="vendor/d3.min.js"></script>');
byt('<script src="https://cdn.jsdelivr.net/npm/topojson-client@3"></script>', '<script src="vendor/topojson-client.min.js"></script>');
byt('<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script>', '<script src="vendor/peerjs.min.js"></script>');
byt('<script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"></script>', '<script src="vendor/qrcode.min.js"></script>');
byt('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '');
byt('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '');
byt('<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet">',
  '<link href="vendor/fonts/press-start-2p.css" rel="stylesheet">');
// appens CSS sist i <head>, så att den vinner över webbspelets <style> vid lika specificitet
byt('</head>', '<link href="app/app.css" rel="stylesheet">\n<link href="app/meny.css" rel="stylesheet">\n<link href="app/notiser.css" rel="stylesheet">\n<link href="app/jul.css" rel="stylesheet">\n<link href="app/spelvy.css" rel="stylesheet">\n<link href="app/ogonblick.css" rel="stylesheet">\n<link href="app/kamera.css" rel="stylesheet">\n<link href="app/mal.css" rel="stylesheet">\n<link href="app/vinter.css" rel="stylesheet">\n<link href="app/scenario.css" rel="stylesheet">\n<link href="app/kompiskrig.css" rel="stylesheet">\n</head>');
// webbens App Store-reklam (Smart App Banner + knappen HÄMTA I APP STORE) hör inte hemma i appen
byt('<meta name="apple-itunes-app" content="app-id=6840295031">\n', '');
if ((html.match(/<a id="btnAppStore"/g) || []).length !== 1) fel('index.html: hittade inte knappen #btnAppStore (väntade 1)');
html = html.replace(/<a id="btnAppStore"[^>]*>[\s\S]*?<\/a>\n?/, '');
// krediteringen: webbens sprites finns inte i appen
byt('SPRITES: BERKLEYTORENO &amp; UMREX (NEWGROUNDS) — CC BY-NC-SA 3.0<br>', '');
byt('TILES: KENNEY.NL — CC0 &nbsp;&#8226;&nbsp; INOFFICIELLT FANVERK', 'TILES: KENNEY.NL — CC0');
// App Review: inga «prototyp»-etiketter (riktlinje 2.2) och inga andra spels namn i texterna (4.1)
byt('&#9876; ERÖVRA VÄRLDEN (PROTOTYP)</button>', '&#9876; ERÖVRA VÄRLDEN</button>');
byt('&#9876; PROTOTYP A — TAKTIK</button>', '&#9876; TAKTIK — TURORDNING</button>');
byt('&#127918; PROTOTYP B — REALTID</button>', '&#127918; REALTID</button>');
byt('Turbaserat rutnät à la Advance Wars.', 'Turbaserat rutnät.');
byt('Realtidsstrid à la Red Alert i landets biom', 'Realtidsstrid i landets biom');
// 3D från första starten + appens inställningar, före main.js. Menyerna (meny.js) körs också före main.js:
// de fångar webbens hovringar när main.js lägger dem.
const appCfg = { bundle: CFG.bundle, admob: CFG.admob || {} };
byt('<script type="module" src="js/main.js"></script>',
  `<script>
  window.IM_APP = ${JSON.stringify(appCfg)};
  window.IM_LJUD = { bas: 'https://8bitcat.github.io/imperium/v4/assets/ljud/' };   // nya ljud via push, appens kopia som reserv
  try { if (localStorage.getItem('imperium.mode3d') === null) localStorage.setItem('imperium.mode3d', '1'); } catch (e) { /* privat läge */ }
</script>
<script src="app/meny.js"></script>
<script type="importmap">{"imports":{"three":"./app/three/three.module.js","three/addons/":"./app/three/addons/"}}</script>
<script type="module" src="js/main.js"></script>
<script type="module" src="app/strid3d.js"></script>
<script type="module" src="app/taktik3d.js"></script>
<script src="app/flerspel/data.js"></script>
<script src="app/flerspel8.js"></script>
<script src="app/stats8.js"></script>
<script src="app/app.js"></script>
<script src="app/notiser.js"></script>
<script src="app/jul.js"></script>
<script src="app/vanner.js"></script>
<script src="app/lobby.js"></script>
<script src="app/varlden.js"></script>
<script src="app/lobby-server.js"></script>
<script src="app/gamecenter.js"></script>
<script src="app/guide.js"></script>
<script src="app/spelvy.js"></script>
<script src="app/ogonblick.js"></script>
<script src="app/kamera.js"></script>
<script src="app/mal.js"></script>
<script src="app/vinter.js"></script>
<script src="app/scenario.js"></script>
<script src="app/kompiskrig.js"></script>`);
fs.writeFileSync(idx, html);
fs.cpSync(path.join(APP, 'www-app'), path.join(WWW, 'app'), { recursive: true });
// three.js till striderna i 3D (www-app/strid3d.js), låst i package.json
const THREE = path.join(APP, 'node_modules', 'three');
for (const [fran, till] of [['build/three.module.min.js', 'three.module.js'], ['build/three.core.min.js', 'three.core.min.js'],
  ['examples/jsm/loaders/GLTFLoader.js', 'addons/loaders/GLTFLoader.js'], ['examples/jsm/utils/SkeletonUtils.js', 'addons/utils/SkeletonUtils.js'],
  ['examples/jsm/utils/BufferGeometryUtils.js', 'addons/utils/BufferGeometryUtils.js']]) {
  const src = path.join(THREE, fran);
  if (!fs.existsSync(src)) { if (fran.includes('three.core')) continue; fel(`three.js saknas: ${fran} (kör npm ci i app/)`); }
  fs.mkdirSync(path.dirname(path.join(WWW, 'app', 'three', till)), { recursive: true });
  fs.copyFileSync(src, path.join(WWW, 'app', 'three', till));
}

// ---- js: världskartan och flaggorna lokalt ----
const js = (rel, f) => { const p = path.join(WWW, 'js', rel); fs.writeFileSync(p, f(fs.readFileSync(p, 'utf8'))); };
js('data.js', (t) => {
  for (const s of ['110m', '50m']) {
    const u = `'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-${s}.json'`;
    if (!t.includes(u)) fel(`js/data.js: hittade inte ${u}`);
    t = t.replace(u, `'vendor/countries-${s}.json'`);
  }
  return t;
});
// landsnamnen på spelarens språk (webbläsarens Intl), inte alltid svenska
js('names.js', (t) => {
  const u = "new Intl.DisplayNames(['sv'], { type: 'region' })";
  if (!t.includes(u)) fel('js/names.js: hittade inte Intl.DisplayNames([\'sv\'])');
  return t.replace(u, "new Intl.DisplayNames([/^[a-wyz][a-z]$/.test(window.IM_LANG || '') ? window.IM_LANG : 'sv'], { type: 'region' })");
});
js('main.js', (t) => {
  // tal och datum i spelarens format (i18n.js sätter IM_LOCALE; arabiska med västerländska siffror)
  const loc = t.split("'sv-SE'").length - 1;
  if (loc !== 3) fel(`js/main.js: väntade 3 'sv-SE', hittade ${loc}`);
  t = t.replaceAll("'sv-SE'", "(window.IM_LOCALE || 'sv-SE')");
  const u = "`PROTOTYP ${kind} — ${kind === 'A'";
  if (!t.includes(u)) fel('js/main.js: hittade inte stridsrubriken «PROTOTYP ${kind}»');
  t = t.replace(u, "`${kind === 'A'");
  // svenska pluraländelser som värden (ENHET${…'ER'}) går inte att översätta: hela meningen i singular och plural
  const byt = (gammal, ny, vad) => { if (!t.includes(gammal)) fel(`js/main.js: hittade inte ${vad}`); t = t.replace(gammal, ny); };
  byt("`\\u{1F480} ${lost} ENHET${lost > 1 ? 'ER' : ''} FÖRLORAD${lost > 1 ? 'E' : ''} I FÄLT — LOGISTIKEN RÄCKER INTE`",
    "(lost > 1 ? `\\u{1F480} ${lost} ENHETER FÖRLORADE I FÄLT — LOGISTIKEN RÄCKER INTE` : `\\u{1F480} ${lost} ENHET FÖRLORAD I FÄLT — LOGISTIKEN RÄCKER INTE`)", '«ENHET${…} FÖRLORAD»');
  byt("`\\u{1F4B0} LYDSTATSSKATT FRÅN ${n} LYDSTAT${n > 1 ? 'ER' : ''}: +${money(tax)} +${taxRp} \\u{1F52C} +${taxPp} \\u{2696}\\u{FE0F}`",
    "(n > 1 ? `\\u{1F4B0} LYDSTATSSKATT FRÅN ${n} LYDSTATER: +${money(tax)} +${taxRp} \\u{1F52C} +${taxPp} \\u{2696}\\u{FE0F}` : `\\u{1F4B0} LYDSTATSSKATT FRÅN ${n} LYDSTAT: +${money(tax)} +${taxRp} \\u{1F52C} +${taxPp} \\u{2696}\\u{FE0F}`)", '«LYDSTAT${…}»');
  // händelsernas effekter med ikon först och värdet sist, «👍 FOLKETS STÖD +3 (TILLF.)» i stället för «+3 APPROVAL RATE (TILLF.)»
  // (apprapporten 17 dec, m17: valet ska gå att förstå utan att läsa siffrorna)
  byt("${v > 0 ? '+' : ''}${v} ${STATS[k].name.toUpperCase()}${tag}</span>",
    "${STATS[k].icon} ${STATS[k].name.toUpperCase()} ${v > 0 ? '+' : ''}${v}${tag}</span>", 'händelsernas effekter (effectHtml)');
  // forskningens nivåbeteckning T1, T2 … på spelarens språk (sv N1, de S1 …): __t('T') slås upp i ordlistan (nyckeln läggs till
  // nedan). Nycklarna «KRÄVER FORSKNING: {0} T{1}» och «∞ T{0}–T{1} …» har översättarna redan fått byta bokstaven i.
  const tAntal = t.split('name.toUpperCase()} T${m.tier}').length - 1;
  if (tAntal !== 3) fel(`js/main.js: väntade 3 «name.toUpperCase()} T\${m.tier}», hittade ${tAntal}`);
  t = t.replaceAll('name.toUpperCase()} T${m.tier}', "name.toUpperCase()} ${__t('T')}${m.tier}");
  byt("`${t.endless ? '\\u{221E} ' : ''}T${i + 1}`", "`${t.endless ? '\\u{221E} ' : ''}${__t('T')}${i + 1}`", 'forskningsrutans «T${i + 1}»');
  // barnens bortskämdhet: ordet MER skickades in som svensk text (för kort för att räknas som text) – MINDRE översattes redan
  byt("${ch.famSpoil > 0 ? 'MER' : 'MINDRE'}", "${ch.famSpoil > 0 ? __t('MER') : 'MINDRE'}", '«MER» BORTSKÄMD');
  return t;
});
// menyernas platta (meny.js) känner igen «inget att visa» på webbens standardtext i förhandsrutan. Den texten säger nu
// «TRYCK PÅ …» och är översatt, så jämförelsen görs mot ordlistans text i stället för mot ordet HOVRA.
lappa('app/meny.js', "/^HOVRA|^<span class=\"dc\">\\s*<\\/span>$/.test(html)",
  "html === __t('HOVRA ÖVER ETT ALTERNATIV FÖR ATT SE FÖRÄNDRINGEN MOT IDAG') || /^<span class=\"dc\">\\s*<\\/span>$/.test(html)");
// ledarnas egenskaper i lapparna om världen («ÅLAND HAR VALT … — APPROVAL +8, RESEARCH +5»): nationsvärdets namn på spelarens
// språk med ikon i stället för den interna nyckeln
js('leaders.js', (t) => {
  const u = "return Object.entries(l.m).map(([k, v]) => `${k.toUpperCase()} ${v > 0 ? '+' : ''}${v}`).join(', ');";
  if (t.split(u).length !== 2) fel('js/leaders.js: hittade inte leaderDesc');
  return "import { STATS } from './stats.js';\n" + t.replace(u,
    "return Object.entries(l.m).map(([k, v]) => `${STATS[k] ? STATS[k].icon + ' ' + STATS[k].name.toUpperCase() : k.toUpperCase()} ${v > 0 ? '+' : ''}${v}`).join(', ');");
});
js('research.js', (t) => {
  const u = "`${1 + v} RUT${v ? 'OR' : 'A'}`";
  if (!t.includes(u)) fel('js/research.js: hittade inte «RUT${v ? …}»');
  return t.replace(u, "(v ? `${1 + v} RUTOR` : `${1 + v} RUTA`)");
});
let flaggor = 0;
(function ga(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { ga(p); continue; }
    if (!e.name.endsWith('.js')) continue;
    const t = fs.readFileSync(p, 'utf8');
    if (!t.includes('https://flagcdn.com/')) continue;
    flaggor += t.split('https://flagcdn.com/').length - 1;
    fs.writeFileSync(p, t.replaceAll('https://flagcdn.com/', 'vendor/flags/'));
  }
})(path.join(WWW, 'js'));

// ---- inget får hämtas från en CDN längre ----
const CDN = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|flagcdn\.com|cdnjs\.cloudflare\.com)/;
const kvar = [];
(function ga(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (p !== path.join(WWW, 'vendor')) ga(p); continue; }
    if (!/\.(js|css|html|json)$/.test(e.name)) continue;
    const t = fs.readFileSync(p, 'utf8');
    const m = t.match(CDN);
    if (m) kvar.push(`${path.relative(WWW, p)}: ${m[0]}`);
  }
})(WWW);
if (kvar.length) fel('appen hämtar fortfarande från CDN:\n' + kvar.join('\n'));

// ---- språken (docs/SPRAK.md): texterna byts mot uppslag, ordlistorna läggs i www/i18n/<id>.js ----
const { samlaLogik, byt: bytTexter, htmlTexter } = await import('./tools/i18n-lib.mjs');
const I18N = path.join(APP, 'tools', 'i18n');
const sprakFiler = [];
(function ga(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    // flerspel: apparnas namn i App Store (egennamn, översätts inte)
    if (e.isDirectory()) { if (!['three', 'vendor', 'i18n', 'flerspel'].includes(e.name)) ga(p); continue; }
    // stats8.js: 8bitcat-statistiken, kopierad oförändrad från stats-server/klient (inga texter att översätta)
    // flerspel8.js: dela-länken och Fler spel, kopierad oförändrad från appar-8bitcat/klient (likaså)
    if (e.name.endsWith('.js') && !/^(i18n(-dom)?|stats8|flerspel8)\.js$/.test(e.name)) sprakFiler.push(p);
  }
})(WWW);
const sprakKod = sprakFiler.map((p) => fs.readFileSync(p, 'utf8'));
samlaLogik(sprakKod);
const nycklar = {};
let bytta = 0;
sprakFiler.forEach((p, i) => {
  const rel = path.relative(WWW, p).replace(/\\/g, '/');
  const r = bytTexter(sprakKod[i], rel);
  for (const k of r.nycklar) (nycklar[k] ||= []).includes(rel) || nycklar[k].push(rel);
  bytta += r.n;
  fs.writeFileSync(p, r.kod);
});
for (const k of htmlTexter(fs.readFileSync(idx, 'utf8'))) (nycklar[k] ||= []).push('index.html');
for (const k of ['SPRÅK', 'STÄNG']) nycklar[k] ||= ['app/i18n-dom.js'];
nycklar.T ||= ['js/main.js'];     // forskningens nivåbeteckning (T1 …), se lappen i main.js ovan
nycklar.MER ||= ['js/main.js'];   // barnen MER BORTSKÄMDA, se lappen i main.js ovan
fs.mkdirSync(I18N, { recursive: true });
fs.writeFileSync(path.join(I18N, 'nycklar.json'), JSON.stringify(nycklar));
fs.mkdirSync(path.join(WWW, 'i18n'), { recursive: true });
const sprakRapport = [];
for (const f of fs.existsSync(path.join(I18N, 'ut')) ? fs.readdirSync(path.join(I18N, 'ut')) : []) {
  if (!f.endsWith('.json')) continue;
  const id = f.slice(0, -5);
  const ut = JSON.parse(fs.readFileSync(path.join(I18N, 'ut', f), 'utf8'));
  const d = {};
  // HTTP-metoderna (vanner.js fetch method: 'POST') ser ut som ord men får aldrig översättas
  for (const k of Object.keys(nycklar)) if (ut[k] != null && ut[k] !== k && !/^(GET|POST|PUT|PATCH|DELETE)$/.test(k)) d[k] = ut[k];
  fs.writeFileSync(path.join(WWW, 'i18n', id + '.js'), `window.__I18N(${JSON.stringify(d)});\n`);
  sprakRapport.push(`${id} ${Math.round(100 * Object.keys(d).length / Object.keys(nycklar).length)}%`);
}
html = fs.readFileSync(idx, 'utf8');
byt('<head>', '<head>\n<script src="app/i18n.js"></script>');
byt('</body>', '<script src="app/i18n-dom.js"></script>\n</body>');
fs.writeFileSync(idx, html);

const antal = (function rakna(dir) { let k = 0; for (const e of fs.readdirSync(dir, { withFileTypes: true })) k += e.isDirectory() ? rakna(path.join(dir, e.name)) : 1; return k; })(WWW);
const ver = fs.readFileSync(path.join(V4, 'js', 'main.js'), 'utf8').match(/VERSION\s*=\s*'([^']+)'/)?.[1] || '?';
console.log(`app/www: webbspelet v${ver} – ${antal} filer, ${flaggor} flagglänkar lokala, egna krigsbilder, 3D från start, reklam ${CFG.admob?.test === false ? 'SKARP' : 'TEST'}`);
console.log(`språk: ${Object.keys(nycklar).length} texter, ${bytta} utbytta i koden; ${sprakRapport.join(', ') || 'bara svenska'}`);
