// IMPERIUM-appens köp i App Store Connect via App Store Connect API (nyckeln Codemagic, App Manager) – kopierad från
// mobilfabriken/app/tools/asc-iap.mjs. Spelets sida av köpen: app/www-app/app.js (PRODUKTER).
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
//   node app/tools/asc-iap.mjs lista | prispunkter | allt
import fs from 'fs';
import crypto from 'crypto';

const BUNDLE = 'io.eightbitcat.imperium';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const PNG = new URL('../store/iap/butik-en.jpg', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');   // 2208×1242 JPEG av butiken
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1080, aud: 'appstoreconnect-v1' });
  const sig = crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `${h}.${p}.${sig}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, path, body) {
  const r = await fetch(path.startsWith('http') ? path : API + path, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${path} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(path) { const out = []; let next = path; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const APP = (await call('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`)).data.find((a) => a.attributes.bundleId === BUNDLE)?.id;
if (!APP) throw new Error(`${BUNDLE} finns inte i App Store Connect än (mobilfabriken/app/tools/ny-app.mjs)`);
const tyst404 = (p) => p.catch((e) => { if (e.status === 404) return null; throw e; });

const REVIEW = 'Open the main menu → SHOP (or the cart button 🛒 in the toolbar during a game). NO ADS (non-consumable) removes the interstitial ads shown after in-game events. All other products are consumables that add in-game resources to the solo game in progress, scaled to the nation’s own daily output: STATE TREASURY / BIG STATE TREASURY / CENTRAL BANK add money (half a year / three years / ten years of income); RESEARCH GRANT / BIG RESEARCH GRANT add research points (half a year / three years); POLITICAL CAPITAL adds political power (half a year); MOBILIZATION adds recruits to the reserve (half a year); STARTER PACK adds half a year of all four. Amounts are shown in the shop before purchase. Consumables only apply to the solo game (not to multiplayer rooms). RESTORE PURCHASES restores NO ADS. Nothing is random.';
const SKU = BUNDLE + '.';
const REVIEW_FX = 'Non-consumable faction unlock. Start a solo game: main menu → CONQUER THE WORLD → tap any country → MAKE HOME COUNTRY. The faction list shows SHADOW CORPS, SUN LEGION and WOLF HORDE with a lock; tapping one opens the purchase (that faction alone, or ALL THREE FACTIONS as a bundle). After purchase the faction can be chosen; its soldiers have their own 3D models in battles and its stats are balanced against the four free factions (no gameplay advantage overall). Also listed in the SHOP. RESTORE PURCHASES restores it.';
const REVIEW_RYMD = 'Non-consumable unlock of SPACE (the Moon and Mars, 656 territories and two alien species). In a solo game (main menu → CONQUER THE WORLD → tap a country → MAKE HOME COUNTRY → pick a faction), tap 🚀 SPACE in the left menu (or 🚀 in the resource bar at the top). The MOON tab shows the button UNLOCK SPACE: THE MOON AND MARS, which opens the purchase. Launching an expedition also needs in-game research (Space tier V for the Moon, tier VII for Mars), so the purchase unlocks the expansion and the research decides when you can fly. Also listed in the SHOP. RESTORE PURCHASES restores it. The web version of the game stays free.';
// 1.6 UTBYGGNADEN
const REVIEW_VENUS = 'Non-consumable unlock of VENUS (322 real territories named by the IAU, the Vesper Court alien species and four relics). In a solo game (main menu → CONQUER THE WORLD → tap a country → MAKE HOME COUNTRY → pick a faction), tap 🚀 SPACE in the left menu (or 🚀 in the resource bar) and open the VENUS tab. The button UNLOCK VENUS AND THE VESPER COURT opens the purchase. Launching to Venus also needs in-game research (Space tier IX), so the purchase unlocks the content and the research decides when you can fly. ALL OF SPACE is the same content plus the Moon and Mars as a bundle. Also listed in the SHOP. RESTORE PURCHASES restores it. The web version of the game stays free.';
const REVIEW_GLANS = 'Non-consumable cosmetic: six glowing borders for the player\'s empire on the globe (no gameplay effect). Four of them can also be earned by playing (collect all 12 relics in space, or defeat each alien species); NEON and PLASMA are only in this pack. In a solo game, the colour picker (shown when you choose your faction, under YOUR COUNTRY\'S COLOUR) has the row YOUR EMPIRE\'S GLOW; tapping a locked glow opens the purchase. Also listed in the SHOP. RESTORE PURCHASES restores it.';
// LOBBYN steg 2 (12-19): Egen server, Lobbyfanan och Krigsherrepaketet
const REVIEW_SERVER = 'Non-consumable. OWN SERVER: up to three multiplayer worlds whose save file is stored on the game\'s friend server (imperium.8bitcat.io), so a world survives when the app is closed. Main menu → PLAY WITH FRIENDS → the 🏰 tab (or CREATE WORLD → 🏰 OWN SERVER). Without the purchase the tab shows the button GET OWN SERVER, which opens the purchase. After purchase: CREATE SERVER WORLD and share the 6-character server code; friends join with the code for free and any member can wake the world when the owner is away. The game itself still runs on the players\' phones (peer to peer); only the save file is stored. The purchase is verified on the server with the StoreKit 2 signed transaction. No gameplay advantage. RESTORE PURCHASES restores it.';
const REVIEW_FANA = 'Non-consumable cosmetic: LOBBY BANNER – ten emblems in ten colours shown next to the player\'s name in the multiplayer lobby, in the friends list and in the player list inside a world. Main menu → PLAY WITH FRIENDS → the 🏰 tab → GET LOBBY BANNER (after purchase the emblem and colour pickers appear there). No gameplay effect. RESTORE PURCHASES restores it.';
const REVIEW_KRIG = 'Non-consumable bundle: OWN SERVER + LOBBY BANNER + GLOW PACK (the same three items as sold separately, cheaper together). Shown under the single purchases when OWN SERVER or LOBBY BANNER is opened (main menu → PLAY WITH FRIENDS → the 🏰 tab) and in the SHOP. RESTORE PURCHASES restores it.';
const LOC = { sv: 'sv', en: 'en-US', es: 'es-ES', de: 'de-DE', fr: 'fr-FR', it: 'it', pt: 'pt-BR', pl: 'pl', nl: 'nl-NL', nb: 'no',
  da: 'da', tr: 'tr', id: 'id', vi: 'vi', ar: 'ar-SA' };
// namn ≤ 30, beskrivning ≤ 45 tecken. Priser i SEK (Sverige är basland), Apple väljer närmaste prispunkt.
const PRODUKTER = [
  { namn: 'Ingen reklam', sku: SKU + 'ingenreklam', typ: 'NON_CONSUMABLE', pris: 39, loc: {
    sv: ['Ingen reklam', 'Inga annonser efter händelserna.'], en: ['No Ads', 'No ads after events, forever.'] } },
  { namn: 'Statskassan', sku: SKU + 'kassa.liten', typ: 'CONSUMABLE', pris: 29, loc: {
    sv: ['Statskassan', 'Ett halvårs inkomst i statskassan.'], en: ['State Treasury', 'Half a year of income in your treasury.'] } },
  { namn: 'Stora statskassan', sku: SKU + 'kassa.stor', typ: 'CONSUMABLE', pris: 99, loc: {
    sv: ['Stora statskassan', 'Tre års inkomst i statskassan.'], en: ['Big State Treasury', 'Three years of income in your treasury.'] } },
  { namn: 'Forskningsanslag', sku: SKU + 'forskning', typ: 'CONSUMABLE', pris: 29, loc: {
    sv: ['Forskningsanslag', 'Ett halvårs forskning på en gång.'], en: ['Research Grant', 'Half a year of research at once.'] } },
  // Carl 11-29: «lägg in fler produkter att köpa i appen»
  { namn: 'Riksbanken', sku: SKU + 'kassa.riks', typ: 'CONSUMABLE', pris: 199, loc: {
    sv: ['Riksbanken', 'Tio års inkomst i statskassan.'], en: ['Central Bank', 'Ten years of income in your treasury.'] } },
  { namn: 'Stora forskningsanslaget', sku: SKU + 'forskning.stor', typ: 'CONSUMABLE', pris: 99, loc: {
    sv: ['Stora forskningsanslaget', 'Tre års forskning på en gång.'], en: ['Big Research Grant', 'Three years of research at once.'] } },
  { namn: 'Politiskt kapital', sku: SKU + 'makt', typ: 'CONSUMABLE', pris: 29, loc: {
    sv: ['Politiskt kapital', 'Ett halvårs politiska makt.'], en: ['Political Capital', 'Half a year of political power.'] } },
  { namn: 'Mobilisering', sku: SKU + 'manskap', typ: 'CONSUMABLE', pris: 29, loc: {
    sv: ['Mobilisering', 'Ett halvårs rekryter till reserven.'], en: ['Mobilization', 'Half a year of recruits for your reserve.'] } },
  { namn: 'Startpaketet', sku: SKU + 'paket.start', typ: 'CONSUMABLE', pris: 49, loc: {
    sv: ['Startpaketet', 'Pengar, forskning, makt och rekryter.'], en: ['Starter Pack', 'Money, research, power and recruits.'] } },
  // Carl 12-08: tre nya faktioner med egna 3D-soldater, «en av dem för 1$ eller alla tre för 2.9$» → 0,99 / 2,99 USD
  // (USA som basland, Apple räknar ut de andra länderna). Engångsköp, återställs med ÅTERSTÄLL KÖP.
  { namn: 'Alla tre faktionerna', sku: SKU + 'faktion.alla', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 2.99, bild: 'faktion', review: REVIEW_FX, loc: {
    sv: ['Alla tre faktionerna', 'Skuggkåren, Sollegionen och Varghären.'], en: ['All Three Factions', 'Shadow Corps, Sun Legion and Wolf Horde.'] } },
  { namn: 'Skuggkåren', sku: SKU + 'faktion.skugg', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 0.99, bild: 'faktion', review: REVIEW_FX, loc: {
    sv: ['Skuggkåren', 'Ny faktion: specialförband i 3D.'], en: ['Shadow Corps', 'New faction: special forces in 3D.'] } },
  { namn: 'Sollegionen', sku: SKU + 'faktion.sol', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 0.99, bild: 'faktion', review: REVIEW_FX, loc: {
    sv: ['Sollegionen', 'Ny faktion: pretorianer i 3D.'], en: ['Sun Legion', 'New faction: praetorian legion in 3D.'] } },
  { namn: 'Varghären', sku: SKU + 'faktion.varg', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 0.99, bild: 'faktion', review: REVIEW_FX, loc: {
    sv: ['Varghären', 'Ny faktion: stormtrupp i vargpäls i 3D.'], en: ['Wolf Horde', 'New faction: wolf-pelt shock troops in 3D.'] } },
  // Carl 12-11: «lägg det som ett ingame köp, att öppna upp dem för 1.99$» – rymden (månen och Mars) i appen
  { namn: 'Rymden', sku: SKU + 'rymden', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 1.99, bild: 'rymden', review: REVIEW_RYMD, loc: {
    sv: ['Rymden: månen och Mars', 'Två nya världar och två främmande arter.'], en: ['Space: the Moon and Mars', 'Two new worlds and two alien species.'] } },
  // 1.6 (Kontrolltornet «Expandera allt» 12-14): priserna följer butiken – en värld som rymden (1,99 $), paketet som
  // alla tre faktionerna (2,99 $), kosmetika som en faktion (0,99 $), förbrukningsvaran som startpaketet (49 kr)
  { namn: 'Venus', sku: SKU + 'venus', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 1.99, bild: 'venus', review: REVIEW_VENUS, loc: {
    sv: ['Venus och Vesperhovet', 'Ny värld: 322 territorier, ny art.'], en: ['Venus and the Vesper Court', 'New world: 322 territories, new species.'] } },
  { namn: 'Hela rymden', sku: SKU + 'rymden.alla', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 2.99, bild: 'venus', review: REVIEW_VENUS, loc: {
    sv: ['Hela rymden', 'Månen, Mars och Venus tillsammans.'], en: ['All of Space', 'The Moon, Mars and Venus together.'] } },
  { namn: 'Glanspaketet', sku: SKU + 'glans', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 0.99, bild: 'glans', review: REVIEW_GLANS, loc: {
    sv: ['Glanspaketet', 'Sex glödande kanter runt ditt rike.'], en: ['Glow Pack', 'Six glowing borders for your empire.'] } },
  // LOBBYN steg 2 (lobbyrapporten p3–p5): en värld som rymden (1,99 $), kosmetika som en faktion (0,99 $), paketet som alla tre faktionerna (2,99 $)
  { namn: 'Egen server', sku: SKU + 'server', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 1.99, bild: 'server', review: REVIEW_SERVER, loc: {
    sv: ['Egen server', 'Tre egna världar som sparas i molnet.'], en: ['Own Server', 'Three worlds of your own, saved online.'] } },
  { namn: 'Lobbyfanan', sku: SKU + 'fana', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 0.99, bild: 'fana', review: REVIEW_FANA, loc: {
    sv: ['Lobbyfanan', 'Ett emblem vid ditt namn i lobbyn.'], en: ['Lobby Banner', 'An emblem next to your name online.'] } },
  { namn: 'Krigsherrepaketet', sku: SKU + 'paket.krigsherre', typ: 'NON_CONSUMABLE', bas: 'USA', pris: 2.99, bild: 'server', review: REVIEW_KRIG, loc: {
    sv: ['Krigsherrepaketet', 'Egen server, lobbyfanan och glansen.'], en: ['Warlord Pack', 'Own server, lobby banner and glow.'] } },
  { namn: 'Expeditionspaketet', sku: SKU + 'paket.expedition', typ: 'CONSUMABLE', pris: 49, loc: {
    sv: ['Expeditionspaketet', 'Ett års inkomst och rekryter.'], en: ['Expedition Pack', 'A year of income and recruits.'] } },
];
// de 13 andra språken (1.1): app/iap-sprak.json {"<sku-slut>": {"es": [namn, beskrivning], …}}
{
  const f = new URL('../iap-sprak.json', import.meta.url);
  if (fs.existsSync(f)) {
    const J = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const p of PRODUKTER) Object.assign(p.loc, J[p.sku.slice(SKU.length)] || {});
  }
}
for (const p of PRODUKTER) for (const [l, [n, d]] of Object.entries(p.loc)) { if (n.length > 30 || d.length > 45) throw new Error(`för lång text (${p.sku} ${l}): "${n}" ${n.length}/30, "${d}" ${d.length}/45`); }

const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '');
  }
  return { sku: iap.attributes.productId, namn: iap.attributes.name, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till en produkt och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = fil.split('/').pop();
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const j = await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`);
    const st = j.data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'bild') {   // node asc-iap.mjs bild <fil> [del av produkt-ID] – byter ut (misslyckad) granskningsbild
  const fil = process.argv[3], filt = process.argv[4] || '';
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga produkter än)');
}
if (cmd === 'sprak') {   // språkens granskningsläge per köp (nya språk på godkända köp granskas med nästa version)
  for (const iap of await befintliga()) {
    const loc = await alla(`/v2/inAppPurchases/${iap.id}/inAppPurchaseLocalizations?limit=50`);
    const per = {};
    for (const l of loc) (per[l.attributes.state || '?'] ||= []).push(l.attributes.locale);
    const ver = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/versions?limit=20`));
    console.log(iap.attributes.productId.split('.').slice(-2).join('.'), iap.attributes.state, JSON.stringify(per), 'versioner:', (ver?.data || []).map((v) => v.attributes.state).join(',') || '–');
  }
}
if (cmd === 'prispunkter') {
  const list = await befintliga();
  if (!list.length) throw new Error('ingen produkt att läsa prispunkter för');
  const pts = await alla(`/v2/inAppPurchases/${list[0].id}/pricePoints?filter[territory]=SWE&limit=200`);
  const pr = pts.map((p) => +p.attributes.customerPrice).sort((a, b) => a - b);
  console.log(`${pr.length} prispunkter i SEK för ${list[0].attributes.productId}. De under 150 kr:`, pr.filter((x) => x <= 150).join(', '));
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se asc-app.mjs pris)
  const png = fs.readFileSync(PNG), md5 = crypto.createHash('md5').update(png).digest('hex');
  for (const P of PRODUKTER) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const j = await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes: { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, reviewNote: P.review || REVIEW }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
      iap = j.data; console.log(`+ skapad: ${P.sku} (${iap.id})`);
    } else if (!iap.attributes.reviewNote) {   // (det Carl redan fyllt i rörs inte)
      await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: P.review || REVIEW } } });
      console.log(`~ Review Notes: ${P.sku}`);
    }
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [l, [name, description]] of Object.entries(P.loc)) {
      const locale = LOC[l], fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: Sverige som basland, Apples prispunkt närmast vårt pris
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const BAS = P.bas || 'SWE';
      const pts = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=${BAS}&limit=200`);
      const pt = pts.map((p) => ({ id: p.id, pris: +p.attributes.customerPrice })).sort((a, b) => Math.abs(a.pris - P.pris) - Math.abs(b.pris - P.pris))[0];
      if (!pt) throw new Error(`inga prispunkter för ${P.sku}`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: BAS } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris ${pt.pris} ${BAS}${pt.pris !== P.pris ? ` (närmaste Apple-pris till ${P.pris})` : ''}`);
    }
    // alla länder, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder`); }
    // granskningsbilden
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
    const bfil = P.bild ? PNG.replace('butik-en.jpg', `${P.bild}-en.jpg`) : PNG;
    if (!bild?.data && fs.existsSync(bfil)) console.log('  + granskningsbild:', await laddaUppBild(id, bfil));
    else if (!bild?.data) console.log('  - granskningsbild saknas:', bfil);
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
}
