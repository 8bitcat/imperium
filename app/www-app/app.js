// IMPERIUM som iPhone-app: det som bara finns i appen, ovanpå webbspelet v4 (som inte ändras).
// Carl 2026-11-28: «baserad på webbversionen … inställd på 3d från början … spela mot andra om man har rumskod …
// lägg in saker man ska kunna köpa och reklam efter eventen».
//
//   • 3D från början: build.mjs lägger en rad i <head> som sätter imperium.mode3d = 1 vid första starten
//     (spelaren kan fortfarande byta till pixelläget med knappen 3D).
//   • Rummen: webbspelets SPELA MED KOMPISAR (PeerJS, fyra tecken lång rumskod) följer med oförändrat.
//   • BUTIKEN (köp i appen, @capgo/native-purchases = StoreKit 2):
//       INGEN REKLAM – engångsköp, följer Apple-kontot (Återställ köp).
//       STATSKASSAN / STORA / RIKSBANKEN – dagsinkomsten gånger 60 / 360 / 1200 dagar (spelets år = 120 dagar).
//       FORSKNINGSANSLAG / STORA – forskningen gånger 60 / 360 dagar.
//       POLITISKT KAPITAL – politisk makt för 60 dagar. MOBILISERING – rekryter (manskap) för 60 dagar.
//       STARTPAKETET – 60 dagar av alla fyra. (Carl 11-29: «lägg in fler produkter att köpa i appen»)
//     Förbrukningsvarorna gäller bara solospelet (i rummen vore det fusk mot kompisarna). Ett köp som kommer in
//     utan ett solospel igång väntar till nästa gång ett solospel är öppet.
//   • REKLAMEN (Google AdMob, @capacitor-community/admob): en helsidesannons när du stängt en händelse, i
//     solospelet, högst en var tredje minut och inte under de två första minuterna. Världen står still medan
//     annonsen visas. Ingen reklam i rummen (världen väntar inte där) och ingen efter köpet INGEN REKLAM.
//     Samtyckesrutan (EU, Googles UMP) och Apples spårningsfråga (ATT) visas före första annonsen.
//   • BELÖNINGEN (1.1, Carl 12-03): efter en händelse kan spelaren frivilligt se en belönad annons till slut – det bra
//     valet gav dubblas, det dåliga halveras. Annonsenheten är package.json imperium.admob.rewarded (Googles test-id
//     tills den finns). Högst ett erbjudande i minuten; helsidesannonsen hoppas över när ett erbjudande visas.
//   • 1.2 (Carl 12-07, «steg 2» för fler nedladdningar): BETYGSFRÅGAN efter ett glatt ögonblick, FLER SPEL FRÅN 8BITCAT
//     i startmenyn och i ☰, och DJUPLÄNKAR imperium://budget … för App Store-händelserna (test: tools/marknad-test.mjs).
(() => {
  'use strict';
  const NYTT = { tag: 'NYTT' };   // märket på 1.6-köpen (en egenskap, så att språkverktyget tar med ordet)
  // rummets värd körs i en dold iframe (?server=1, main.js createRoom) – där finns ingen butik och ingen reklam
  if (/[?&]server=1/.test(location.search)) return;
  const CFG = window.IM_APP || {};
  const SKU = (CFG.bundle || 'io.eightbitcat.imperium') + '.';
  const PRODUKTER = [
    { id: 'ingenreklam', sku: SKU + 'ingenreklam', typ: 'ingenreklam', namn: 'INGEN REKLAM', text: 'INGA ANNONSER EFTER HÄNDELSERNA – FÖR ALLTID' },
    // FAKTIONERNA (Carl 12-08): tre nya faktioner med egna 3D-soldater, en för 0,99 $ eller alla tre för 2,99 $.
    // Engångsköp som Ingen reklam: gäller för alltid och återställs. Faktionerna ligger i webbspelets factions.js
    // (premium: true); här låses de via window.__imperiumFactionGate.
    { id: 'fx-alla', sku: SKU + 'faktion.alla', typ: 'faktion', fids: ['skuggkaren', 'sollegionen', 'vargharen'], namn: 'ALLA TRE FAKTIONERNA',
      // (apprapporten p2: 2,99 $ är dyrare än tre enskilda à 0,99 $ – därför inte «billigare tillsammans»; priset ändras inte)
      text: 'SKUGGKÅREN, SOLLEGIONEN OCH VARGHÄREN – ALLA TRE PÅ EN GÅNG' },
    { id: 'fx-skugg', sku: SKU + 'faktion.skugg', typ: 'faktion', fids: ['skuggkaren'], namn: '\u{1F311} SKUGGKÅREN',
      text: 'NY FAKTION: SPECIALFÖRBANDET MED MÖRKERKIKARE – EGNA 3D-SOLDATER' },
    { id: 'fx-sol', sku: SKU + 'faktion.sol', typ: 'faktion', fids: ['sollegionen'], namn: '\u{2600}\u{FE0F} SOLLEGIONEN',
      text: 'NY FAKTION: PRETORIANER I GULD OCH KERAMIK – EGNA 3D-SOLDATER' },
    { id: 'fx-varg', sku: SKU + 'faktion.varg', typ: 'faktion', fids: ['vargharen'], namn: '\u{1F43A} VARGHÄREN',
      text: 'NY FAKTION: STORMTRUPPEN I VARGPÄLS – EGNA 3D-SOLDATER' },
    // RYMDEN (Carl 12-11: «lägg det som ett ingame köp, att öppna upp dem för 1.99$»): månen och Mars öppnas med ett
    // engångsköp. Forskningen (Space V och VII) krävs fortfarande; köpet släpper bara fram uppskjutningen. Det hanteras
    // som en faktion (fids) så att återställning och återkallade köp fungerar likadant.
    { id: 'rymden', sku: SKU + 'rymden', typ: 'faktion', fids: ['rymden'], namn: '\u{1F680} RYMDEN: MÅNEN OCH MARS',
      text: '656 RIKTIGA TERRITORIER OCH TVÅ FRÄMMANDE ARTER – FÖR ALLTID' },
    // 1.6 UTBYGGNADEN (Kontrolltornet «Expandera allt» 12-14): priserna följer butiken – en värld 1,99 $ som rymden,
    // paketet 2,99 $ som alla tre faktionerna, kosmetika 0,99 $ som en faktion, förbrukningsvaran 49 kr som startpaketet.
    { id: 'venus', sku: SKU + 'venus', typ: 'faktion', fids: ['venus'], namn: '\u{1F7E1} VENUS OCH VESPERHOVET', nytt: true,
      text: '322 RIKTIGA TERRITORIER, DEN STARKASTE ARTEN OCH FYRA RELIKER – FÖR ALLTID' },
    { id: 'rymd-alla', sku: SKU + 'rymden.alla', typ: 'faktion', fids: ['rymden', 'venus'], namn: '\u{1F30C} HELA RYMDEN: MÅNEN, MARS OCH VENUS', nytt: true,
      text: 'TRE VÄRLDAR, 978 TERRITORIER OCH TRE FRÄMMANDE ARTER – BILLIGARE TILLSAMMANS' },
    { id: 'glans', sku: SKU + 'glans', typ: 'faktion', fids: ['glans'], namn: '\u{2728} GLANSPAKETET', nytt: true,
      text: 'ALLA SEX GLANSER RUNT DITT RIKE PÅ JORDGLOBEN – NEON OCH PLASMA FINNS BARA HÄR' },
    // LOBBYN STEG 2 (lobbyrapporten p3–p5, 12-19): Egen server 1,99 $ (som en värld), Lobbyfanan 0,99 $ (kosmetika),
    // Krigsherrepaketet 2,99 $ (som alla tre faktionerna). Rätten kontrolleras också på servern med Apples kvitto (jws).
    { id: 'server', sku: SKU + 'server', typ: 'faktion', fids: ['server'], namn: '\u{1F3F0} EGEN SERVER', nytt: true,
      text: 'TRE EGNA VÄRLDAR SOM SPARAS I MOLNET – VÄNNERNA SPELAR GRATIS OCH KAN VÄCKA DEN NÄR DU SOVER' },
    { id: 'fana', sku: SKU + 'fana', typ: 'faktion', fids: ['fana'], namn: '\u{1F6A9} LOBBYFANAN', nytt: true,
      text: 'TIO EMBLEM I VALFRI FÄRG VID DITT NAMN – I LOBBYN, HOS VÄNNERNA OCH I VÄRLDARNA' },
    { id: 'krigsherre', sku: SKU + 'paket.krigsherre', typ: 'faktion', fids: ['server', 'fana', 'glans'], namn: '\u{1F451} KRIGSHERREPAKETET', nytt: true,
      text: 'EGEN SERVER, LOBBYFANAN OCH GLANSPAKETET – BILLIGARE TILLSAMMANS' },
    { id: 'expedition', sku: SKU + 'paket.expedition', typ: 'paket', namn: '\u{1F6F0}\u{FE0F} EXPEDITIONSPAKETET', nytt: true,
      text: 'ETT ÅRS INKOMST OCH ETT ÅRS REKRYTER – RÄCKER TILL EN UPPSKJUTNING MOT VENUS',
      innehall: [{ typ: 'pengar', dagar: 120 }, { typ: 'man', dagar: 120 }] },
    { id: 'kassa-liten', sku: SKU + 'kassa.liten', typ: 'pengar', dagar: 60, namn: 'STATSKASSAN', text: 'ETT HALVÅRS INKOMST RAKT I KASSAN' },
    { id: 'kassa-stor', sku: SKU + 'kassa.stor', typ: 'pengar', dagar: 360, namn: 'STORA STATSKASSAN', text: 'TRE ÅRS INKOMST RAKT I KASSAN' },
    { id: 'kassa-riks', sku: SKU + 'kassa.riks', typ: 'pengar', dagar: 1200, namn: 'RIKSBANKEN', text: 'TIO ÅRS INKOMST RAKT I KASSAN' },
    { id: 'forskning', sku: SKU + 'forskning', typ: 'rp', dagar: 60, namn: 'FORSKNINGSANSLAG', text: 'ETT HALVÅRS FORSKNING PÅ EN GÅNG' },
    { id: 'forskning-stor', sku: SKU + 'forskning.stor', typ: 'rp', dagar: 360, namn: 'STORA FORSKNINGSANSLAGET', text: 'TRE ÅRS FORSKNING PÅ EN GÅNG' },
    { id: 'makt', sku: SKU + 'makt', typ: 'pp', dagar: 60, namn: 'POLITISKT KAPITAL', text: 'ETT HALVÅRS POLITISKA MAKT – FÖR LAGAR OCH BESLUT' },
    { id: 'manskap', sku: SKU + 'manskap', typ: 'man', dagar: 60, namn: 'MOBILISERING', text: 'ETT HALVÅRS NYA REKRYTER TILL RESERVEN' },
    { id: 'start', sku: SKU + 'paket.start', typ: 'paket', namn: 'STARTPAKETET',
      text: 'PENGAR, FORSKNING, POLITISK MAKT OCH REKRYTER – ETT HALVÅR AV ALLT',
      innehall: [{ typ: 'pengar', dagar: 60 }, { typ: 'rp', dagar: 60 }, { typ: 'pp', dagar: 60 }, { typ: 'man', dagar: 60 }] },
  ];
  const forbruk = (p) => p.typ !== 'ingenreklam' && p.typ !== 'faktion';
  const $ = (s) => document.querySelector(s);
  const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
  const plug = (n) => (native() ? window.Capacitor?.Plugins?.[n] || null : null);
  const S = () => window.IMPERIUM;              // webbspelets state (main.js: window.IMPERIUM = state)
  const API = () => window.__imperium || {};
  const solo = () => S()?.mode === 'solo' && S()?.solo?.res ? S().solo : null;

  // ---------- läget (utanför sparningarna) ----------
  const KEY = 'imperium.app.kop';
  let L = null;
  const las = () => {
    if (L) return L;
    let p = null;
    try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* trasigt */ }
    L = {
      tx: Array.isArray(p?.tx) ? p.tx.slice(-300) : [],
      ingenreklam: !!p?.ingenreklam,
      faktioner: Array.isArray(p?.faktioner) ? p.faktioner.filter((x) => typeof x === 'string').slice(0, 20) : [],
      vantar: Array.isArray(p?.vantar) ? p.vantar.filter((id) => PRODUKTER.some((x) => x.id === id && forbruk(x))).slice(0, 20) : [],
      jws: p?.jws && typeof p.jws === 'object' ? Object.fromEntries(Object.entries(p.jws).filter(([k, v]) => typeof v === 'string' && v.length < 20000).slice(0, 6)) : {},
    };
    return L;
  };
  const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(las())); } catch { /* fullt */ } };
  const agerFaktion = (fid) => las().faktioner.includes(fid);
  // ett engångsköp som redan är ditt (Ingen reklam, en faktion, alla faktioner)
  const agd = (p) => p.typ === 'ingenreklam' ? las().ingenreklam : p.typ === 'faktion' ? p.fids.every(agerFaktion) : false;
  function gefaktion(p) {
    const st = las();
    for (const fid of p.fids) if (!st.faktioner.includes(fid)) st.faktioner.push(fid);
  }

  // ---------- en liten ruta i spelets stil ----------
  // (apprapporten 12-21 u4/a4: i ett parti på en stående telefon går meddelandet genom spelvyns lappkö, som väntar
  // medan ATT GÖRA, RIKET, en händelse eller kampanjen är öppen. I butiken och köprutorna syns det direkt som förut.)
  const KOPRUTOR = '#menu.show, #appbutik.show, #appfx.show, #appglans.show, #apprymd.show, #appbelon.show, #appogk.show, #bresult.show, #apptillbaka.show';
  function meddela(text, ms = 4500) {
    if (solo()?.home && !document.querySelector(KOPRUTOR) && window.__spelvy?.lapp?.(text, 'amber')) return;
    let el = $('#appmsg');
    if (!el) {
      el = document.createElement('div');
      el.id = 'appmsg';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(meddela.t);
    meddela.t = setTimeout(() => el.classList.remove('show'), ms);
  }

  // ---------- förbrukningsvaror i solospelet ----------
  // per dag som i webbspelets tickDay (main.js): politisk makt 2 + 4 % av polpower, rekryter 2 + 6 % av manpower
  const statRaw = (s, k) => s.stats?.[k]?.raw ?? s.stats?.[k]?.total ?? 0;
  const PER_DAG = {
    // (balansen 12-22) hela dagsinkomsten: byggnadernas avkastning minus driften räknas med. Förut räknades bara länderna, så att
    // «ett halvårs inkomst» blev en bråkdel för den som byggt mycket. Aldrig mindre än förut.
    pengar: () => { const m = API().moneyPerDay?.() || 0; let b = null; try { b = API().buildingYield?.(); } catch { /* */ } return m + Math.max(0, (b?.money || 0) - (b?.upkeep || 0)); },
    rp: () => API().researchIncome?.()?.total || 0,
    pp: (s) => Math.max(0, Math.round(2 + statRaw(s, 'polpower') * 0.04)),
    man: (s) => Math.max(0, Math.round(2 + statRaw(s, 'manpower') * 0.06)),
  };
  const MINST = { pengar: 50, rp: 100, pp: 30, man: 30 };
  const RES = { pengar: 'money', rp: 'rp', pp: 'pp', man: 'man' };
  // [{typ, v}] – det köpet ger i riket du spelar nu (tomt utan solospel)
  const vardeFor = (p) => {
    const s = solo();
    if (!s || !forbruk(p)) return [];
    return (p.innehall || [p]).map((d) => ({ typ: d.typ, v: Math.max(MINST[d.typ], Math.round(PER_DAG[d.typ](s) * d.dagar)) }));
  };
  function ge(p) {
    const s = solo();
    if (!s) return [];
    const delar = vardeFor(p);
    for (const d of delar) s.res[RES[d.typ]] += d.v;
    return delar;
  }
  function vantandeIn() {
    const st = las();
    if (!st.vantar.length || !solo()) return;
    const ut = st.vantar.splice(0).map((id) => PRODUKTER.find((p) => p.id === id)).filter(Boolean);
    spara();
    for (const p of ut) ge(p);
    meddela(`DINA KÖP LIGGER NU I SPELET: ${ut.map((p) => p.namn).join(', ')}`);
  }

  // Egen server och fanan kontrolleras på servern: Apples signerade kvitto (StoreKit 2 jwsRepresentation) skickas dit
  const SERVERKOP = (p) => p.typ === 'faktion' && p.fids.some((f) => f === 'server' || f === 'fana');
  function kvitto(p, tx) {
    if (!SERVERKOP(p) || tx?.revocationDate) return;
    const j = tx?.jwsRepresentation || tx?.jws || '';
    if (typeof j !== 'string' || j.split('.').length !== 3) return;
    las().jws[p.sku] = j; spara();
    clearTimeout(kvitto.t); kvitto.t = setTimeout(aktivera, 200);   // (återställningen ger flera kvitton i rad)
  }
  let aktiverar = null;
  async function aktivera() {
    const post = window.__lobby?.post;
    if (!post || aktiverar) return aktiverar;
    aktiverar = (async () => {
      let ratt = null;
      await window.__vanner?.sakra?.();   // (servern måste känna telefonen innan rätten kan knytas till den)
      for (const [sku, jws] of Object.entries(las().jws)) {
        const r = await post('/kop/aktivera', { jws });
        if (r?.ok) ratt = r.ratt;
        else if (r && /återkallat|fel produkt/.test(r.fel || '')) { delete las().jws[sku]; spara(); }
      }
      if (ratt) window.dispatchEvent(new CustomEvent('imperium-ratt', { detail: { ratt } }));
      return ratt;
    })().finally(() => { setTimeout(() => { aktiverar = null; }, 0); });
    return aktiverar;
  }
  function bokfor(tx) {
    const p = PRODUKTER.find((x) => x.sku === tx?.productIdentifier);
    if (!p) return null;
    kvitto(p, tx);
    const st = las(), id = String(tx.transactionId || '');
    if (tx.revocationDate) {
      if (p.typ === 'ingenreklam') { st.ingenreklam = false; spara(); }
      if (p.typ === 'faktion') { st.faktioner = st.faktioner.filter((x) => !p.fids.includes(x)); spara(); }
      return null;
    }
    if (id && st.tx.includes(id)) return null;
    if (id) st.tx.push(id);
    let v = [];
    if (p.typ === 'ingenreklam') st.ingenreklam = true;
    else if (p.typ === 'faktion') gefaktion(p);
    else if (solo()) v = ge(p);
    else st.vantar.push(p.id);
    spara();
    return { p, v };
  }
  // beloppen visas som i spelet: pengar i riktiga dollar (real.js money), forskning i poäng
  let REAL = null;
  import('../js/real.js').then((m) => { REAL = m; }).catch(() => {});
  // (rekryterna visas som i resursraden: 1 manskap = 1 000 människor, real.js people)
  const tal = (v) => Math.round(v).toLocaleString('sv-SE');
  const del = ({ typ, v }) => typ === 'pengar' ? (REAL ? REAL.money(v) : `${tal(v)} \u{1F4B0}`)
    : typ === 'rp' ? `${tal(v)} \u{1F52C}`
      : typ === 'pp' ? `${tal(v)} \u{2696}\u{FE0F}`
        : `${REAL?.people ? REAL.people(v) : tal(v)} \u{1FA96}`;
  const belopp = (delar) => delar.map(del).join(' + ');
  const tack = ({ p, v }) => p.typ === 'ingenreklam' ? 'TACK! INGA FLER ANNONSER.'
    : p.id === 'rymden' ? 'TACK! RYMDEN ÄR ÖPPEN – SKJUT UPP MOT MÅNEN.'
    : p.id === 'venus' || p.id === 'rymd-alla' ? 'TACK! VENUS ÄR ÖPPEN – FORSKA FRAM RYMDEN IX OCH SKJUT UPP.'
    : p.id === 'glans' ? 'TACK! ALLA SEX GLANSER ÄR DINA – VÄLJ UNDER DITT LANDS FÄRG.'
    : p.id === 'server' || p.id === 'krigsherre' ? 'TACK! DIN SERVER ÄR KLAR – SKAPA EN VÄRLD UNDER MINA SERVRAR I LOBBYN.'
    : p.id === 'fana' ? 'TACK! VÄLJ DIN FANA I LOBBYN.'
    : p.typ === 'faktion' ? 'TACK! FAKTIONEN ÄR DIN – VÄLJ DEN NÄR DU GÖR ETT LAND TILL DITT HEMLAND.'
    : v.length ? `TACK! +${belopp(v)}`
      : 'TACK! KÖPET KOMMER IN NÄR DU SPELAR ETT SOLOSPEL.';
  // svitens belöningar (notiser.js) räknas och ges som köpen: [{typ, dagar}] i riket du spelar nu
  window.__appBelon = {
    varde: (innehall) => vardeFor({ typ: 'paket', innehall }),
    ge: (innehall) => ge({ typ: 'paket', innehall }),
    belopp, meddela,
    // ogonblick.js (NEDERLAG-rutan och startpaketet som erbjudande, apprapporten p2/p4): köp en produkt med id från
    // en plats (statistiken), priset och om den redan är köpt
    kop: (id, plats) => { const p = PRODUKTER.find((x) => x.id === id); if (!p) return Promise.resolve(''); s8('butik', plats); return kopa(p); },
    pris: async (id) => { const p = PRODUKTER.find((x) => x.id === id); return p ? ((await hamtaPriser()) || {})[p.sku] || '' : ''; },
    produkt: (id) => { const p = PRODUKTER.find((x) => x.id === id); return p ? { namn: p.namn, text: p.text, mer: vardeFor(p).length ? belopp(vardeFor(p)) : '' } : null; },
    native: () => native(),
    stat: (h, ...a) => s8(h, ...a),
    rymdAgd: () => agerFaktion('rymden') || tidigRymd(),   // ogonblick.js PROVA RYMDEN (s7)
  };

  // ---------- Apple ----------
  let priser = null;
  const kundpris = {};   // sku → { pris, valuta } ur getProducts (för statistiken: vad spelaren betalade)
  async function hamtaPriser() {
    const P = plug('NativePurchases');
    if (!P || priser) return priser;
    try {
      const r = await P.getProducts({ productIdentifiers: PRODUKTER.map((p) => p.sku), productType: 'inapp' });
      priser = {};
      for (const x of r?.products || []) {
        if (!x?.identifier) continue;
        priser[x.identifier] = String(x.priceString || '');
        kundpris[x.identifier] = { pris: typeof x.price === 'number' ? x.price : x.priceString, valuta: x.currencyCode };
      }
    } catch { priser = null; }
    return priser;
  }
  // köpkollen 24 dec: utan svar från App Store hämtas priserna igen tills de kommer (knappen visar «…» så länge)
  let prisVantan = null;
  function vantaPriser() {
    if (!plug('NativePurchases')) return Promise.resolve(null);
    return prisVantan ||= (async () => {
      for (let n = 0; !(await hamtaPriser()); n++) await new Promise((r) => setTimeout(r, Math.min(60000, 2000 * 2 ** n)));
      return priser;
    })();
  }
  // 📊 köpet gick igenom (plats = senaste stats8.butik, eller 'vantande' när ett väntande köp godkänns senare)
  const statKop = (sku, plats) => s8('kop', sku, kundpris[sku]?.pris ?? priser?.[sku], kundpris[sku]?.valuta, plats);
  async function kopa(p) {
    const P = plug('NativePurchases');
    if (!P) return 'BUTIKEN FINNS I IPHONE-APPEN.';
    if (agd(p)) return 'DEN ÄR REDAN DIN.';
    s8('kopStart', p.sku);   // 📊 före Apples köpruta
    try {
      const tx = await P.purchaseProduct({ productIdentifier: p.sku, productType: 'inapp', quantity: 1, isConsumable: forbruk(p) });
      const r = bokfor(tx);
      if (r) statKop(p.sku);
      if (r?.p.typ === 'ingenreklam') avbrytAnnonser();
      return r ? tack(r) : 'TACK!';
    } catch (e) {
      const m = String(e?.message || e || '');
      if (/cancel/i.test(m)) s8('kopAvbrutet', p.sku, undefined, 'avbrutet');
      else if (/pending/i.test(m)) s8('kopVantar', p.sku);
      else s8('kopFel', p.sku, undefined, m.slice(0, 80));
      if (/pending/i.test(m)) return 'KÖPET VÄNTAR PÅ GODKÄNNANDE. DET KOMMER IN NÄR DET ÄR KLART.';
      if (/cancel/i.test(m)) return '';
      return 'KÖPET GICK INTE IGENOM. FÖRSÖK IGEN OM EN STUND.';
    }
  }
  async function aterstall(tyst) {
    const P = plug('NativePurchases');
    if (!P) return '';
    if (!tyst) s8('aterstall');   // 📊 bara när spelaren trycker ÅTERSTÄLL KÖP, inte den tysta vid start
    try {
      if (!tyst) await P.restorePurchases();
      const r = await P.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
      let n = 0;
      const fore = las().ingenreklam;
      const molnJws = [];   // (imperium-guide s7: samma köp på en ny telefon hittar partierna i molnet)
      for (const tx of r?.purchases || []) {
        const p = PRODUKTER.find((x) => x.sku === tx?.productIdentifier);
        if (p) kvitto(p, tx);   // (Egen server/fanan: rätten följer köpet till servern, också på en ny telefon)
        if (p && !forbruk(p) && !tx.revocationDate) molnJws.push(tx?.jwsRepresentation || tx?.jws || '');
        if (!p || forbruk(p) || tx.revocationDate || agd(p)) continue;
        if (p.typ === 'ingenreklam') las().ingenreklam = true; else gefaktion(p);
        n++;
      }
      if (n) { spara(); if (!fore && las().ingenreklam) avbrytAnnonser(); }
      // molnsparningen: kvittona knyter ihop telefonerna – efter ÅTERSTÄLL KÖP säger vi var partierna finns
      const mk = molnJws.length ? await window.__vanner?.molnKop?.(molnJws, !tyst)?.catch?.(() => null) : null;
      if (!tyst && mk?.lankade) setTimeout(() => meddela('\u{2601}\u{FE0F} DINA PARTIER I MOLNET: SPARADE SPEL \u{2192} HÄMTA FRÅN MOLNET', 7000), 4500);
      return n ? 'DINA KÖP ÄR ÅTERSTÄLLDA.' : 'ALLT DU KÖPT FINNS REDAN HÄR.';
    } catch { return tyst ? '' : 'DET GICK INTE ATT ÅTERSTÄLLA JUST NU.'; }
  }

  // ---------- butiken ----------
  function byggButik() {
    const ov = document.createElement('div');
    ov.id = 'appbutik';
    ov.className = 'overlay';
    ov.innerHTML = `<div class="card">
      <button id="abx" class="abx" aria-label="STÄNG">&#10005;</button>
      <div class="logo" style="font-size:16px">&#128722; BUTIKEN</div>
      <div class="tagline" id="abinfo"></div>
      <div id="ablist"></div>
      <div class="err" id="abmsg"></div>
      <button id="abpriv" class="btn" style="display:none">&#128274; INTEGRITETSVAL FÖR REKLAMEN</button>
      <button id="abrest" class="btn">&#8635; ÅTERSTÄLL KÖP</button>
      <button id="abclose" class="btn amber">STÄNG</button>
    </div>`;
    document.body.appendChild(ov);
    $('#abclose').addEventListener('click', () => ov.classList.remove('show'));
    $('#abx').addEventListener('click', () => ov.classList.remove('show'));   // STÄNG även överst (u6)
    $('#abrest').addEventListener('click', async () => { $('#abmsg').textContent = '…'; $('#abmsg').textContent = await aterstall(false); ritaButik(); });
    // Googles krav (EU-samtycket och USA:s delstatsregler): spelaren ska kunna ändra sitt val när som helst
    $('#abpriv').addEventListener('click', () => AD()?.showPrivacyOptionsForm().catch(() => {}));
  }
  async function ritaButik() {
    const lista = $('#ablist');
    const s = solo();
    $('#abinfo').textContent = !native() ? 'BUTIKEN FINNS I IPHONE-APPEN'
      : s ? 'PENGAR, FORSKNING, MAKT OCH REKRYTER GÅR TILL RIKET DU SPELAR NU – BELOPPEN VÄXER MED RIKET'
        : 'PENGAR, FORSKNING, MAKT OCH REKRYTER KOMMER IN NÄSTA GÅNG DU SPELAR ETT SOLOSPEL (INTE I RUMMEN)';
    $('#abpriv').style.display = integritetsval ? '' : 'none';   // .btn sätter display, så inte [hidden]
    const pr = (await hamtaPriser()) || {};
    if (native() && !priser) vantaPriser().then(() => { if ($('#appbutik')?.classList.contains('show')) ritaButik(); });
    lista.innerHTML = '';
    // öppnad från FYLL PÅ: det som saknas först (och startpaketet, som har lite av allt), markerat
    const tips = (p) => !!butikTyp && (p.typ === butikTyp || p.id === 'start');
    // ordningen (balansrundan 12-22, ersätter u6): startpaketet, det som är ditt för alltid, sist det som förbrukas.
    // Inga priser ändras. Öppnad från FYLL PÅ: det som saknas först, som förut.
    const grupp = (p) => p.id === 'start' ? 0 : forbruk(p) ? 2 : 1;
    const RUBRIK = ['\u{2B50} BILLIGARE ÄN VAR FÖR SIG', 'FAKTIONER, RYMDEN OCH MER', 'FYLL PÅ'];   // (förut «BÄSTA KÖPET» – inga siffror bakom)
    const sorterad = PRODUKTER.map((p, i) => [p, i]).sort((a, b) => grupp(a[0]) - grupp(b[0]) || a[1] - b[1]).map((x) => x[0]);
    const ordning = butikTyp ? [...sorterad.filter(tips), ...sorterad.filter((p) => !tips(p))] : sorterad;
    let forra = -1;
    for (const p of ordning) {
      if (p.typ === 'ingenreklam' && !reklamPa() && !agd(p)) continue;   // reklamen är avstängd: inget att köpa bort
      const gr = butikTyp ? -1 : grupp(p);
      if (gr !== forra && RUBRIK[gr]) {
        const h = document.createElement('div');
        h.className = 'abrubrik' + (gr === 0 ? ' basta' : '');
        h.textContent = RUBRIK[gr];
        lista.appendChild(h);
      }
      forra = gr;
      const b = document.createElement('button');
      b.className = 'btn' + (p.typ === 'ingenreklam' || p.id === 'fx-alla' || (tips(p) && p.id !== 'start') ? ' amber' : '') + (p.id === 'start' && !butikTyp ? ' abbasta' : '') + (p.id === 'fx-alla' ? ' fxalla' : '') + (tips(p) ? ' abtips' : '');
      const har = agd(p);
      const v = vardeFor(p);
      const mer = v.length ? ` (+${belopp(v)})` : '';
      b.innerHTML = `${p.nytt && !har ? `<span class="abnytt">${NYTT.tag}</span> ` : ''}${p.namn}${har ? ' &#10003;' : ''}<br><span style="font-size:7px;opacity:.8">${p.text}${mer}</span>`
        + `<span style="float:right">${har ? 'KÖPT' : pr[p.sku] || (native() ? '…' : '')}</span>`;
      b.disabled = har || !native();
      b.addEventListener('click', async () => {
        b.disabled = true;
        $('#abmsg').textContent = '…';
        $('#abmsg').textContent = await kopa(p);
        ritaButik();
      });
      lista.appendChild(b);
    }
  }
  // ---------- köpfaktionerna i faktionsvalet (main.js openFactionPick) ----------
  function faktionsKop(fid, klar) {
    let ov = $('#appfx');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appfx';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    const en = PRODUKTER.find((p) => p.typ === 'faktion' && p.fids.length === 1 && p.fids[0] === fid);
    const alla = PRODUKTER.find((p) => p.id === 'fx-alla');
    if (!en) return;
    s8('butik', 'faktionsval');   // 📊
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">${en.namn}</div>
      <div style="font-size:8px;line-height:1.9;margin:8px 0 4px;opacity:.85">${en.text}</div>
      <button class="btn" id="afxen">${en.namn}<span style="float:right" id="afxenp">…</span></button>
      <button class="btn amber" id="afxalla">${alla.namn}<br><span style="font-size:7px;opacity:.8">${alla.text}</span><span style="float:right" id="afxallap">…</span></button>
      <div class="err" id="afxmsg"></div>
      <button class="btn" id="afxstang">STÄNG</button>
    </div>`;
    ov.classList.add('show');
    const stang = () => ov.classList.remove('show');
    $('#afxstang').addEventListener('click', stang);
    if (agd(alla)) $('#afxalla').style.display = 'none';
    vantaPriser().then((pr) => { if (pr) { $('#afxenp').textContent = pr[en.sku] || ''; $('#afxallap').textContent = pr[alla.sku] || ''; } });
    for (const [knapp, p] of [['#afxen', en], ['#afxalla', alla]]) {
      $(knapp).addEventListener('click', async () => {
        $('#afxmsg').textContent = '…';
        const svar = await kopa(p);
        $('#afxmsg').textContent = svar;
        if (agerFaktion(fid)) { setTimeout(() => { stang(); klar?.(); }, 1200); meddela(svar); }
      });
    }
  }
  window.__imperiumFactionGate = { locked: (fid) => !agerFaktion(fid), open: faktionsKop };

  // ---------- rymden (space-ui.js: uppskjutningen och flikarnas lås) ----------
  // 1.6: samma ruta för månen/Mars ('rymden') och Venus ('venus'); paketet HELA RYMDEN visas under när det lönar sig.
  // space-ui.js anropar open(kropp, klar); en äldre webbkod anropar open(klar).
  function rymdKop(kropp, klar) {
    if (typeof kropp === 'function') { klar = kropp; kropp = null; }
    const fid = kropp === 'venus' ? 'venus' : 'rymden';
    let ov = $('#apprymd');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'apprymd';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    const p = PRODUKTER.find((x) => x.id === fid);
    const alla = PRODUKTER.find((x) => x.id === 'rymd-alla');
    const visaAlla = !agd(alla) && !agerFaktion('rymden') && !tidigRymd();
    s8('butik', fid);   // 📊 rymden eller venus
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">${p.namn}</div>
      <div style="font-size:8px;line-height:1.9;margin:8px 0 4px;opacity:.85">${p.text}</div>
      <button class="btn amber" id="arkop">${p.namn}<span style="float:right" id="arpris">…</span></button>
      ${visaAlla ? `<button class="btn" id="arkopalla">${alla.namn}<br><span style="font-size:7px;opacity:.8">${alla.text}</span><span style="float:right" id="arprisalla">…</span></button>` : ''}
      <div class="err" id="armsg"></div>
      <button class="btn" id="arstang">STÄNG</button>
    </div>`;
    ov.classList.add('show');
    const stang = () => ov.classList.remove('show');
    $('#arstang').addEventListener('click', stang);
    vantaPriser().then((pr) => { if (pr) { $('#arpris').textContent = pr[p.sku] || ''; if ($('#arprisalla')) $('#arprisalla').textContent = pr[alla.sku] || ''; } });
    for (const [knapp, vara] of [['#arkop', p], ['#arkopalla', alla]]) {
      $(knapp)?.addEventListener('click', async () => {
        $('#armsg').textContent = '…';
        const svar = await kopa(vara);
        $('#armsg').textContent = svar;
        if (agerFaktion(fid)) { setTimeout(() => { stang(); klar?.(); }, 1200); meddela(svar); }
      });
    }
  }
  // utanför iPhone-appen (webbläsaren under utveckling) finns inget att köpa – då är rymden öppen
  // 1.4 hade rymden gratis: den som redan skjutit upp, landat eller besegrat en art där behåller den utan köp
  // (märks första gången rymden öppnas med det partiet, och gäller sedan för alltid i telefonen)
  const TIDIG = 'imperium.rymden.tidig';
  const tidigRymd = () => {
    try {
      if (localStorage.getItem(TIDIG) === '1') return true;
      if (window.IMPERIUM?.solo?.space?.trial) return false;   // PROVA RYMDEN (s7) är inget tidigt rymdparti
      const kl = Object.values(window.IMPERIUM?.solo?.space?.bodies || {});
      const ja = kl.some((b) => b && (b.landed || b.trips?.length || Object.values(b.owner || {}).includes('me')))
        || (JSON.parse(localStorage.getItem('imperium.arter') || '[]') || []).length > 0;
      if (ja) localStorage.setItem(TIDIG, '1');
      return ja;
    } catch { return false; }
  };
  // 1.6: Venus är ett eget köp (eller HELA RYMDEN); månen och Mars som förut
  window.__imperiumSpaceGate = {
    locked: (kropp) => native() && (kropp === 'venus' ? !agerFaktion('venus') : !agerFaktion('rymden') && !tidigRymd()
      && window.IMPERIUM?.solo?.space?.trial?.[kropp] !== 'free'),   // s7: den gratis landningen går utan köp
    open: rymdKop,
  };
  // 1.6 RIKETS GLANS (v4/js/glans.js): GLANSPAKETET öppnar alla sex
  function glansKop(klar) {
    let ov = $('#appglans');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appglans';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    const p = PRODUKTER.find((x) => x.id === 'glans');
    s8('butik', 'glans');   // 📊
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">${p.namn}</div>
      <div style="font-size:8px;line-height:1.9;margin:8px 0 4px;opacity:.85">${p.text}</div>
      <button class="btn amber" id="agkop">${p.namn}<span style="float:right" id="agpris">…</span></button>
      <div class="err" id="agmsg"></div>
      <button class="btn" id="agstang">STÄNG</button>
    </div>`;
    ov.classList.add('show');
    const stang = () => ov.classList.remove('show');
    $('#agstang').addEventListener('click', stang);
    vantaPriser().then((pr) => { if (pr) $('#agpris').textContent = pr[p.sku] || ''; });
    $('#agkop').addEventListener('click', async () => {
      $('#agmsg').textContent = '…';
      const svar = await kopa(p);
      $('#agmsg').textContent = svar;
      if (agerFaktion('glans')) { setTimeout(() => { stang(); klar?.(); }, 1200); meddela(svar); }
    });
  }
  window.__imperiumGlansGate = { owned: () => agerFaktion('glans'), open: glansKop };

  // ---------- Egen server och lobbyfanan (lobby.js/lobby-server.js) ----------
  // vad = 'server' | 'fana'. Visar köpet och Krigsherrepaketet under (om det inte redan är ditt).
  function serverKop(vad, klar, plats) {
    let ov = $('#appserverkop');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appserverkop';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    const p = PRODUKTER.find((x) => x.id === (vad === 'fana' ? 'fana' : 'server'));
    const paket = PRODUKTER.find((x) => x.id === 'krigsherre');
    const visaPaket = !agd(paket);
    s8('butik', plats ? `${p.id}_${plats}` : p.id);   // 📊 server_form, server_mina, server_rum, fana_lobby …
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">${p.namn}</div>
      <div class="asvport"><div class="asvport-l"></div><div class="asvport-r"></div><div class="asvport-txt">${vad === 'fana' ? '\u{1F6A9}' : '\u{1F3F0}'}</div></div>
      <div style="font-size:8px;line-height:1.9;margin:8px 0 4px;opacity:.85">${p.text}</div>
      <button class="btn amber" id="asvkop">${p.namn}<span style="float:right" id="asvpris">…</span></button>
      ${visaPaket ? `<button class="btn" id="asvpaket">${paket.namn}<br><span style="font-size:7px;opacity:.8">${paket.text}</span><span style="float:right" id="asvpaketpris">…</span></button>` : ''}
      <div class="err" id="asvmsg"></div>
      <button class="btn" id="asvstang">STÄNG</button>
    </div>`;
    ov.classList.add('show');
    const stang = () => ov.classList.remove('show');
    $('#asvstang').addEventListener('click', stang);
    vantaPriser().then((pr) => { if (pr) { $('#asvpris').textContent = pr[p.sku] || ''; if ($('#asvpaketpris')) $('#asvpaketpris').textContent = pr[paket.sku] || ''; } });
    for (const [knapp, vara] of [['#asvkop', p], ['#asvpaket', paket]]) {
      $(knapp)?.addEventListener('click', async () => {
        $('#asvmsg').textContent = '…';
        const svar = await kopa(vara);
        $('#asvmsg').textContent = svar;
        if (agerFaktion(p.fids[0])) {
          await aktivera();
          // a5: porten öppnas (CSS-animationen) innan rutan stängs
          ov.querySelector('.asvport')?.classList.add('oppen');
          setTimeout(() => { stang(); klar?.(); }, 1600);
          meddela(svar);
        }
      });
    }
  }
  window.__imperiumServerGate = {
    har: (r) => agerFaktion(r), kvitton: () => ({ ...las().jws }), aktivera, open: serverKop,
    butik: native,   // utan iPhone-appen finns inget att köpa (rätten kan ändå finnas på servern)
  };

  // oppnaButik('pengar'|'pp'|'man'|'rp') visar det som saknas först; från en knapp kommer ett Event, och då visas allt som vanligt
  let butikTyp = null;
  function oppnaButik(typ) {
    butikTyp = typeof typ === 'string' ? typ : null;
    // 📊 varifrån: FYLL PÅ, 🛒 i verktygsraden, BUTIK i startmenyn eller i ☰ (meny.js klickar #btnShop)
    s8('butik', butikTyp ? `slut_pa_${butikTyp}` : typ?.currentTarget?.id === 'tgShop' ? 'verktygsrad'
      : $('#menu')?.classList.contains('show') ? 'start' : 'meny');
    $('#appbutik').classList.add('show'); $('#abmsg').textContent = ''; ritaButik();
    $('#ablist').scrollTop = 0;
  }

  // ---------- FYLL PÅ (Carl 12-09: «se till att det är lätt att handla») ----------
  // När spelet varnar att pengarna, makten eller rekryterna inte räcker visas en knapp under varningen som öppnar
  // butiken med just det överst. Bara i solospelet i appen – i rummen kommer förbrukningsköpen inte fram förrän sen.
  const BRIST = [['FÖR LITE PENGAR', 'pengar'], ['DU HAR INTE RÅD', 'pengar'], ['FÖR LITE POLITICAL POWER', 'pp'], ['FÖR LITE MANPOWER', 'man']];
  function bristAv(text) {
    for (const [k, typ] of BRIST) if (text.startsWith(window.__t ? window.__t(k) : k)) return typ;
    return null;
  }
  function visaFyllPa(typ, varning) {
    let k = $('#appfyll');
    if (!k) {
      k = document.createElement('button');
      k.id = 'appfyll';
      k.className = 'btn amber';
      k.textContent = '\u{1F6D2} FYLL PÅ';
      k.addEventListener('click', () => { k.classList.remove('show'); oppnaButik(k.dataset.typ); });
      document.body.appendChild(k);
    }
    k.dataset.typ = typ;
    k.classList.add('show');
    // under varningen, mitt för den, men alltid helt på skärmen
    const r = varning?.getBoundingClientRect?.();
    if (r && r.width) {
      const b = k.offsetWidth || 120, kant = 8;
      const mitt = Math.min(Math.max(r.left + r.width / 2, kant + b / 2), innerWidth - kant - b / 2);
      k.style.left = mitt + 'px';
      k.style.top = Math.min(r.bottom + 6, innerHeight - 50) + 'px';
    }
    clearTimeout(visaFyllPa.t);
    visaFyllPa.t = setTimeout(() => k.classList.remove('show'), 6000);
  }
  function vaktaBrist() {
    const t = $('#toasts');
    if (!t) { setTimeout(vaktaBrist, 1000); return; }
    new MutationObserver((ml) => {
      if (!native() || !solo()) return;
      for (const m of ml) for (const n of m.addedNodes) {
        const typ = n.nodeType === 1 && n.classList.contains('red') ? bristAv(n.textContent || '') : null;
        if (typ && solo()?.forskTakt >= 2) window.balans8?.valutaSlut();
        if (typ) requestAnimationFrame(() => visaFyllPa(typ, n));   // efter att varningen fått sin plats
      }
    }).observe(t, { childList: true });
  }
  vaktaBrist();

  // ---------- STRÖMBRYTAREN FÖR REKLAMEN (1.4.2, Carl 12-13) ----------
  // «vi har fortfarande inte fått vår annons … dölj den … så slår vi på den när google öppnar upp». AdMob granskar
  // fortfarande appen (begränsad annonsvisning). Brytaren ligger på Pages: https://8bitcat.github.io/imperium/app.json
  // {"reklam": true|false}. Av = ingen samtyckesruta, ingen spårningsfråga, inga annonser, ingen belöningsfilm och
  // inget INGEN REKLAM i butiken. Svaret sparas i telefonen; utan svar och utan sparat värde är reklamen av.
  // Slås den på medan spelet är öppet startar reklamen direkt (brytaren läses vid start och när appen öppnas igen).
  const REKLAM = 'imperium.app.reklam';
  const reklamPa = () => { try { return localStorage.getItem(REKLAM) === '1'; } catch { return false; } };
  let reklamStartad = false;
  async function lasBrytaren() {
    let pa = null;
    try {
      const r = await fetch(`https://8bitcat.github.io/imperium/app.json?t=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) pa = (await r.json())?.reklam === true;
    } catch { /* inget nät: det sparade värdet gäller */ }
    if (window.__reklamTest != null) pa = !!window.__reklamTest;   // (testerna)
    if (pa != null) try { localStorage.setItem(REKLAM, pa ? '1' : '0'); } catch { /* fullt */ }
    if (reklamPa() && !reklamStartad) { reklamStartad = true; startaAnnonser(); }
    if (!reklamPa()) { laddad = false; belonLaddad = false; }   // avstängd medan spelet är öppet
  }

  // ---------- SPÅRNINGSFRÅGAN (1.6.2, App Review 17 dec: 2.1 «unable to locate the App Tracking Transparency
  // permission request … iPadOS 27») ----------
  // Förut ställdes Apples fråga bara när reklambrytaren var på (den är av tills AdMob godkänner), efter Googles
  // samtyckesruta och medan Game Centers inloggning kunde ligga över appen. iOS ignorerar frågan tyst när appen inte är
  // aktiv eller en annan ruta visas, så granskaren såg den aldrig. Nu: alltid vid första start, oberoende av brytaren,
  // först när appen är aktiv (+1,2 s), före Game Center, Googles samtycke och all reklam. Ignorerar iOS den ändå (läget
  // står kvar som notDetermined) frågar vi igen om en stund och nästa gång appen blir aktiv.
  const ATT_PAUS = 1200;
  let attSlapp = () => {};
  const attKlar = new Promise((r) => { attSlapp = r; });
  window.__imperiumATT = attKlar;   // gamecenter.js väntar på den före inloggningen
  const sov = (ms) => new Promise((r) => setTimeout(r, ms));
  async function appAktiv() {
    for (let i = 0; i < 600; i++) {   // högst ~5 minuter, sedan går resten av appen vidare ändå
      let aktiv = document.visibilityState === 'visible';
      try { const s = await plug('App')?.getState?.(); if (s && s.isActive === false) aktiv = false; } catch { /* äldre */ }
      if (aktiv) return true;
      await sov(500);
    }
    return false;
  }
  let attPagar = false;
  async function fragaSparning() {
    const A = AD();
    if (!A) { attSlapp(); return; }   // webbläsaren: ingen fråga, inget att vänta på
    if (attPagar) return;
    attPagar = true;
    try {
      for (let forsok = 0; forsok < 4; forsok++) {
        if (!(await appAktiv())) return;
        await sov(forsok ? 2500 : ATT_PAUS);
        if (document.visibilityState !== 'visible') { forsok--; continue; }
        const t = await A.trackingAuthorizationStatus().catch(() => null);
        if (!t || t.status !== 'notDetermined') return;   // redan svarat (eller iOS utan ATT)
        await A.requestTrackingAuthorization().catch(() => {});
        const efter = await A.trackingAuthorizationStatus().catch(() => null);
        window.__imperiumStat?.(`att_${efter?.status || 'okand'}`);
        if (efter?.status !== 'notDetermined') return;
      }
    } finally { attPagar = false; attSlapp(); }
  }

  // ---------- reklamen ----------
  const ANNONS_MELLAN = 180_000, ANNONS_FORST = 120_000;
  const start = Date.now();
  let senast = 0, laddad = false, redo = false, visar = false, pausFore = null, integritetsval = false;
  const AD = () => plug('AdMob');
  const annonsId = () => CFG.admob?.interstitial || 'ca-app-pub-3940256099942544/4411468910';   // Googles test-id tills Carls finns
  function avbrytAnnonser() { laddad = false; }
  async function forbered() {
    const A = AD();
    if (!A || !redo || las().ingenreklam || !reklamPa()) return;
    try { await A.prepareInterstitial({ adId: annonsId(), isTesting: CFG.admob?.test !== false }); laddad = true; } catch { laddad = false; setTimeout(forbered, 60_000); }
  }
  async function startaAnnonser() {
    const A = AD();
    if (!A) return;   // också efter INGEN REKLAM: den belönade annonsen väljer spelaren själv (se BELÖNINGEN)
    try {
      // 1) Apples spårningsfråga (SPÅRNINGSFRÅGAN nedan, alltid först) 2) Googles samtycke (EU/EES/UK) 3) AdMob
      await attKlar;
      const info = await A.requestConsentInfo().catch(() => null);
      if (info && info.status === 'REQUIRED' && info.isConsentFormAvailable) await A.showConsentForm().catch(() => {});
      integritetsval = info?.privacyOptionsRequirementStatus === 'REQUIRED';   // då visar butiken knappen INTEGRITETSVAL
      const t = await A.trackingAuthorizationStatus().catch(() => null);
      if (t?.status === 'notDetermined') await A.requestTrackingAuthorization().catch(() => {});
      await A.initialize({ initializeForTesting: CFG.admob?.test !== false });
      const slut = () => {
        visar = false;
        const s = S()?.solo;
        if (s?.clock && pausFore !== null) s.clock.paused = pausFore;
        pausFore = null;
        forbered();
      };
      A.addListener('interstitialAdDismissed', slut);
      A.addListener('interstitialAdFailedToShow', slut);
      A.addListener('onRewardedVideoAdReward', () => { belonFick = true; });
      redo = true;
      forbered();
      forberedBelon();
    } catch { /* ingen reklam den här gången */ }
  }
  async function efterHandelse() {
    const A = AD();
    const s = solo();
    const nu = Date.now();
    if (!A || !s || !laddad || visar || las().ingenreklam || !reklamPa()) return;
    if (nu - start < ANNONS_FORST || nu - senast < ANNONS_MELLAN) return;
    if (erbjud || $('#appbelon')?.classList.contains('show') || nu - sagBelon < ANNONS_MELLAN) return;   // erbjudandet först
    visar = true; laddad = false; senast = nu;
    pausFore = !!s.clock?.paused;
    if (s.clock) s.clock.paused = true;            // världen står still medan annonsen visas
    try { await A.showInterstitial(); } catch { visar = false; if (s.clock) s.clock.paused = pausFore; pausFore = null; forbered(); }
  }

  // ---------- BELÖNINGEN ----------
  // Carl 12-03: «gör annonsen så att man får kolla klart på den för att få dubbla händelsepoäng … eller om det är
  // negativt hälften negativt … där du hamnar på ett spel du kan spela … när du är klar så får du en reward».
  // Efter en händelse i solospelet erbjuds en belönad annons (AdMob Rewarded – där finns de spelbara annonserna).
  // Ser spelaren den till slut dubblas det valet gav som var bra och halveras det som var dåligt. Valets verkan räknas
  // som skillnaden före/efter klicket i statskassan, politisk makt, forskning, manskap och nationsvärdena (tillfälliga
  // och permanenta), och belöningen verkställs med webbspelets egen applyChoice. Frivilligt, även efter INGEN REKLAM.
  const belonId = () => CFG.admob?.rewarded || 'ca-app-pub-3940256099942544/1712485313';   // Googles test-id tills Carls finns
  const BELON_MELLAN = 60_000;
  let belonLaddad = false, belonFick = false, fore = null, erbjud = null, sagBelon = 0, senastErbjud = 0;
  let STATS = null, pengar = (v) => String(Math.round(v));
  import('../js/stats.js').then((m) => { STATS = m.STATS; }).catch(() => {});
  import('../js/real.js').then((m) => { pengar = (v) => m.money(v, { sign: true }); }).catch(() => {});
  async function forberedBelon() {
    const A = AD();
    if (!A || !redo || belonLaddad || !reklamPa()) return;
    try { await A.prepareRewardVideoAd({ adId: belonId(), isTesting: CFG.admob?.test !== false || !CFG.admob?.rewarded }); belonLaddad = true; }
    catch { belonLaddad = false; setTimeout(forberedBelon, 60_000); }
  }
  const ogon = () => { const s = solo(); return s && { res: { ...s.res }, extra: { ...(s.extra || {}) }, perm: { ...(s.permMods || {}) } }; };
  function skillnad(a, b) {
    const d = { res: {}, temp: {}, perm: {} };
    for (const k of ['money', 'pp', 'rp', 'man']) { const v = (b.res[k] || 0) - (a.res[k] || 0); if (Math.abs(v) > 1e-6) d.res[k] = v; }
    for (const [fran, till] of [['extra', 'temp'], ['perm', 'perm']]) {
      for (const k of new Set([...Object.keys(a[fran]), ...Object.keys(b[fran])])) {
        const v = (b[fran][k] || 0) - (a[fran][k] || 0);
        if (Math.abs(v) > 1e-6) d[till][k] = v;
      }
    }
    return d;
  }
  // + = bra för riket (STATS.inverted: högt är dåligt, t.ex. korruption och oro)
  const bra = (k, v, stat) => Math.sign(v) * (stat && STATS?.[k]?.inverted ? -1 : 1);
  function belonVal(d) {
    const ch = { res: {}, temp: {}, perm: {} }, rader = [];
    const IKON = { money: '\u{1F4B5}', pp: '\u{2696}\u{FE0F}', rp: '\u{1F52C}', man: '\u{1FA96}' };
    for (const [grupp, stat] of [['res', false], ['temp', true], ['perm', true]]) {
      for (const [k, v] of Object.entries(d[grupp])) {
        const g = bra(k, v, stat);
        ch[grupp][k] = g > 0 ? v : -v / 2;
        const fmt = (x) => (grupp === 'res' && k === 'money' ? pengar(x) : `${x > 0 ? '+' : ''}${Math.round(x * 10) / 10}`);
        rader.push(`${IKON[k] || STATS?.[k]?.icon || '•'} ${fmt(v)} → ${fmt(v + ch[grupp][k])}`);
      }
    }
    return { ch, rader };
  }
  function visaErbjudande() {
    const s = solo(), d = erbjud;
    if (!s || !d || !belonLaddad || !reklamPa()) { erbjud = null; return; }
    const { ch, rader } = belonVal(d);
    if (!rader.length) { erbjud = null; return; }
    let ov = $('#appbelon');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appbelon';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">&#128250; BELÖNING</div>
      <div class="tagline">SE FILMEN TILL SLUT: DET BRA DUBBLAS, DET DÅLIGA HALVERAS</div>
      <div class="ab-rader">${rader.slice(0, 8).map((r) => `<div>${r}</div>`).join('')}</div>
      <button id="abjaa" class="btn amber">&#128250; SE FILMEN</button>
      <button id="abnej" class="btn">NEJ TACK</button>
    </div>`;
    const pausFore2 = !!s.clock?.paused;
    if (s.clock) s.clock.paused = true;          // världen väntar på svaret
    const klart = () => { ov.classList.remove('show'); erbjud = null; if (s.clock) s.clock.paused = pausFore2; };
    ov.querySelector('#abnej').addEventListener('click', klart);
    ov.querySelector('#abjaa').addEventListener('click', async () => {
      const A = AD();
      ov.querySelector('#abjaa').disabled = true;
      belonFick = false; belonLaddad = false; sagBelon = Date.now();
      let item = null;
      try { item = await A.showRewardVideoAd(); } catch { /* stängd eller misslyckad */ }
      if (belonFick || item?.amount != null) {
        API().applyChoice?.(ch);
        meddela('📺 TACK! DET BRA DUBBLADES OCH DET DÅLIGA HALVERADES', 5000);
      } else meddela('FILMEN SÅGS INTE KLART – INGEN BELÖNING DEN HÄR GÅNGEN', 4500);
      klart();
      forberedBelon();
    });
    document.querySelectorAll('#toasts .toast').forEach((t) => t.remove());   // notiserna ska inte ligga över rutan
    ov.classList.add('show');
    senastErbjud = Date.now();
  }
  // när händelsens ruta har stängts (ett chansval visar först hur det gick)
  function narStangd() {
    if (!erbjud) return;
    if ($('#eventovl')?.classList.contains('show')) return void setTimeout(narStangd, 300);
    setTimeout(visaErbjudande, 250);
  }
  function kopplaBelon() {
    const box = $('#evchoices');
    if (!box) return;
    // före: ögonblicksbild när ett val trycks; efter (bubblar efter knappens egen lyssnare): vad valet gjorde
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      fore = b && !b.disabled && solo() && native() && redo ? ogon() : null;
    }, true);
    box.addEventListener('click', () => {
      if (!fore) return;
      const efter = ogon(), d = efter && skillnad(fore, efter);
      fore = null;
      if (!d || !(Object.keys(d.res).length + Object.keys(d.temp).length + Object.keys(d.perm).length)) return;
      if (Date.now() - senastErbjud < BELON_MELLAN || !belonLaddad) return;
      erbjud = d;
      narStangd();
    });
  }

  // ---------- TOPPKNAPPARNA: 🏠 och ☰ uppe till höger ----------
  // Carl 12-03 (stående telefon, i ett rum): «menyerna ligger ovanpå varandra … en knapp som tar mig till mitt
  // hemland … lägg menyn med strecken i högra hörnet uppe … måste kunna hoppa ur spelet och backa tillbaka till
  // startmenyn». Webbens ☰ (världshistoriken) göms i app.css och finns i den här menyn. Panelerna under resursraden
  // placeras efter hur hög raden faktiskt är (--resbot), så att de aldrig ligger ovanpå varandra.
  const iSpel = () => { const t = $('#topbar'); return !!t && t.style.display !== 'none' && getComputedStyle(t).display !== 'none'; };
  function hemland() {
    const g = API().globe, s = S();
    const id = s?.solo?.home || s?.me?.home;
    const c = id && g?.getCountry(id);
    if (!c) { meddela('DU HAR INGET HEMLAND ÄN – TRYCK PÅ ETT LAND OCH GÖR DET TILL HEMLAND', 4000); return; }
    g.select(c.id);
    try { g.onSelect?.(c); } catch { /* panelen öppnas inte i alla lägen */ }
    // (12-21 a5) efter att landsrutan öppnats: kameran siktar så att landet hamnar ovanför den, inte bakom
    if (!window.__kamera?.tillLand?.(c, Math.max(2.2, g.zoom || 0), 1200)) g.animateTo(c.centroid, Math.max(2.2, g.zoom || 0), 1200);
  }
  function tillMenyn() {
    let ov = $('#apptillbaka');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'apptillbaka';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    const rum = S()?.mode === 'player';
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">&#9167; TILL STARTMENYN?</div>
      <div class="tagline">${rum ? 'DU LÄMNAR RUMMET. DU KAN GÅ MED IGEN MED SAMMA KOD.' : 'PARTIET SPARAS. DU FORTSÄTTER DET FRÅN STARTMENYN.'}</div>
      <button id="atja" class="btn amber">&#9167; JA, TILL STARTMENYN</button>
      <button id="atnej" class="btn">AVBRYT</button>
    </div>`;
    ov.querySelector('#atnej').addEventListener('click', () => ov.classList.remove('show'));
    // omladdningen sparar partiet (webbspelets pagehide → saveGame) och visar startmenyn med FORTSÄTT
    ov.querySelector('#atja').addEventListener('click', () => { try { window.dispatchEvent(new Event('pagehide')); } catch { /* */ } location.reload(); });
    ov.classList.add('show');
    stangMeny();
  }
  // Carl 12-03: NATION och STÄDER & BYGGNADER låg sist i landets panel och syntes bara om man skrollade ner
  const ingetHem = () => meddela('DU HAR INGET HEMLAND ÄN – TRYCK PÅ ETT LAND OCH GÖR DET TILL HEMLAND', 4000);
  function nation() {
    if (!S()?.solo?.nation) return ingetHem();
    $('#nationbtn')?.click();   // webbens knapp (dold eller inte) öppnar alltid hemlandets panel
  }
  function stader() {
    const s = S()?.solo, vald = API().globe?.selectedId;
    if (!s?.home) return ingetHem();
    // det valda landet om det är ditt, annars hemlandet
    API().openCityPanel(vald && (vald === s.home || (s.claims || {})[vald]) ? vald : s.home);
  }
  function stangMeny() { $('#appmeny')?.classList.remove('oppen'); }
  function byggToppknappar() {
    const box = document.createElement('div');
    box.id = 'apptopp';
    box.innerHTML = '<button id="appnation" class="tbtn" title="RIKET">&#127963;&#65039;</button><button id="apphem" class="tbtn" title="MITT HEMLAND">&#127968;</button><button id="appmenyknapp" class="tbtn" title="MENY">&#9776;</button>';
    document.body.appendChild(box);
    const meny = document.createElement('div');
    meny.id = 'appmeny';
    meny.className = 'panel';
    meny.innerHTML = `<button class="btn" data-g="nation">&#127963;&#65039; RIKET</button>
      <button class="btn" data-g="stader">&#127961; STÄDER &amp; BYGGNADER</button>
      <button class="btn" data-g="hem">&#127968; MITT HEMLAND</button>
      <button class="btn" data-g="hist">&#128220; VÄRLDSHISTORIK</button>
      <button class="btn" data-g="sprak">&#127760; SPRÅK · LANGUAGE</button>
      <button class="btn amber" data-g="ut">&#9167; TILL STARTMENYN</button>`;
    document.body.appendChild(meny);
    const fler = document.createElement('button');   // (egen rad: menyns html ovan är en färdigöversatt text)
    fler.className = 'btn';
    fler.dataset.g = 'fler';
    fler.innerHTML = '&#127918; FLER SPEL';
    meny.querySelector('[data-g="ut"]').before(fler);
    const betyg = document.createElement('button');
    betyg.className = 'btn';
    betyg.dataset.g = 'betyg';
    betyg.innerHTML = '&#11088; BETYGSÄTT IMPERIUM';
    meny.querySelector('[data-g="ut"]').before(betyg);
    byggLjudrad(meny);   // u3: MUSIK och LJUD överst, INSTÄLLNINGAR före TILL STARTMENYN
    $('#apphem').addEventListener('click', () => { stangMeny(); hemland(); });
    $('#appnation').addEventListener('click', () => { stangMeny(); nation(); });
    $('#appmenyknapp').addEventListener('click', (e) => { e.stopPropagation(); meny.classList.toggle('oppen'); });
    meny.addEventListener('click', (e) => {
      const g = e.target.closest('[data-g]')?.dataset.g;
      if (!g) return;
      stangMeny();
      if (g === 'hem') hemland();
      else if (g === 'nation') nation();
      else if (g === 'stader') stader();
      else if (g === 'hist') $('#histbtn')?.click();
      else if (g === 'sprak') $('#btnLang')?.click();
      else if (g === 'fler') oppnaFler();
      else if (g === 'betyg') oppnaBetyg();
      else if (g === 'inst') oppnaInst();
      else if (g === 'ut') tillMenyn();
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('#appmeny, #appmenyknapp')) stangMeny(); });
    // synliga bara i ett parti; --topbot/--resbot = var toppraden och resursraden slutar
    const matt = () => {
      const syns = iSpel();
      box.style.display = syns ? '' : 'none';
      const harNation = !!S()?.solo?.nation;
      $('#appnation').style.display = harNation ? '' : 'none';
      meny.querySelectorAll('[data-g="nation"], [data-g="stader"]').forEach((b) => { b.style.display = harNation ? '' : 'none'; });
      if (!syns) stangMeny();
      ritaLjudrad();
      const rot = document.documentElement.style;
      const tb = $('#topbar')?.getBoundingClientRect(), rb = $('#resbar')?.getBoundingClientRect();
      if (tb?.height) rot.setProperty('--topbot', Math.round(tb.bottom) + 'px');
      if (rb?.height) { rot.setProperty('--resbot', Math.round(rb.bottom) + 'px'); rot.setProperty('--resleft', Math.round(rb.left) + 'px'); }
    };
    matt();
    setInterval(matt, 700);
    addEventListener('resize', matt);
  }

  // ---------- BETYGSFRÅGAN (1.2, Carl 12-07 «steg 2»: fler betyg i App Store) ----------
  // Apples egen ruta «Gillar du Imperium?» (SKStoreReviewController via @capacitor-community/in-app-review) visas bara
  // efter ett glatt ögonblick i solospelet: ett nytt land i riket eller en färdig forskningsnivå. Första gången efter
  // första segern (ett nytt land, även vid första starten), annars från andra starten (12-19), högst var 120:e
  // dag, och bara när spelet är lugnt: ingen strid, ingen händelse eller ruta öppen och ingen annons nyss. Apple visar
  // själv rutan högst tre gånger om året. På webben och i äldre appar (utan tillägget) händer ingenting.
  const BETYG = 'imperium.app.betyg';   // { senast: ms, n: frågor, glada: glada ögonblick, starter, sist: ms }
  const BETYG_DAGAR = 120;
  const betygLas = () => { try { const v = JSON.parse(localStorage.getItem(BETYG) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const betygSpara = (v) => { try { localStorage.setItem(BETYG, JSON.stringify(v)); } catch { /* fullt */ } };
  const recension = () => plug('InAppReview') || window.__betygTest || null;   // (__betygTest: app/tools/marknad-test.mjs)
  let gladVantar = null, forraLage = null;
  function betygStart() {
    const v = betygLas();
    if (Date.now() - (v.sist || 0) > 30 * 60_000) v.starter = (v.starter | 0) + 1;   // en omladdning räknas inte som en ny start
    v.sist = Date.now();
    betygSpara(v);
  }
  const lugnt = () => {
    const nu = Date.now();
    if (visar || nu - senast < 60_000 || nu - sagBelon < 60_000) return false;   // annonsen
    if (S()?.battle || document.querySelector('.overlay.show, #battle.show, #demands.show, #klinch[style*="block"]')) return false;
    return iSpel();
  };
  function gladtOgonblick(orsak) {
    const v = betygLas();
    v.glada = (v.glada | 0) + 1;
    betygSpara(v);
    if (!recension()?.requestReview) return false;
    // 12-19 (statistiköversynen: bara 16 av 52 appar har visat frågan): första segern (ett nytt land) räcker, annars ett
    // glatt ögonblick från andra starten. Förut krävdes andra starten + ett spelår + tre glada ögonblick, och bara
    // 1 av 34 spelare tar ens ett land.
    const forstaSeger = orsak === 'land' && !(v.n | 0);
    if (!forstaSeger && (v.starter | 0) < 2) return false;
    if (v.senast && Date.now() - v.senast < BETYG_DAGAR * 864e5) return false;   // högst var 120:e dag
    gladVantar = { orsak, t: Date.now() };
    return true;
  }
  function betygVakt() {
    const s = solo();
    if (!s?.home || !s.nation) { forraLage = null; gladVantar = null; return; }
    const n = Object.keys(s.claims || {}).length;
    const f = Object.values(s.nation.research || {}).reduce((a, x) => a + (+x || 0), 0);
    if (forraLage && forraLage.home === s.home) {
      if (n > forraLage.n) { steg('forsta_vinst'); gladtOgonblick('land'); }
      else if (f > forraLage.f) { steg('forskning_klar'); gladtOgonblick('forskning'); }
    }
    forraLage = { home: s.home, n, f };
    if (!gladVantar) return;
    if (Date.now() - gladVantar.t > 120_000) { gladVantar = null; return; }    // ögonblicket har gått över
    if (!lugnt()) return;
    const v = betygLas();
    v.senast = Date.now(); v.n = (v.n | 0) + 1; v.orsak = gladVantar.orsak;
    betygSpara(v);
    gladVantar = null;
    s8('betyg', 'visad');   // 📊 statistiken (betyg_fragad)
    try { recension().requestReview()?.catch?.(() => {}); } catch { /* ok */ }
  }
  // ⭐ BETYGSÄTT i startmenyn och i ☰ (grundregel 9): en knapp öppnar aldrig Apples ruta, bara App Store-sidan för omdömen
  const BETYG_URL = 'https://apps.apple.com/app/id6840295031?action=write-review';
  function oppnaBetyg() {
    s8('betyg', 'knapp');   // 📊 ⭐ BETYGSÄTT
    if (window.__betygLankTest) return void window.__betygLankTest(BETYG_URL);
    try { window.open(BETYG_URL, '_blank'); } catch { location.href = BETYG_URL; }
  }

  // ---------- FLER SPEL FRÅN 8BITCAT (1.2, steg 2) ----------
  // De andra spelen (och Momiji) med ikon och namn ur flerspel/data.js. Länken går till App Store med en kampanjkod, så
  // att App Store Connect visar hur många som kom därifrån. Pixelskolan bara på svenska; Imperium själv aldrig.
  const APP_ID = '6840295031';
  // appens språk → språket i App Store Connect (svenskan heter likadant; utan träff: engelska)
  const ASC_SPRAK = { en: 'en-US', es: 'es-ES', de: 'de-DE', fr: 'fr-FR', it: 'it', pt: 'pt-BR', pl: 'pl', nl: 'nl-NL', nb: 'no', da: 'da', tr: 'tr', vi: 'vi', ar: 'ar-SA' };
  const butikLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=imperium-flerspel&mt=8`;
  // 12-15 (Kontrolltornet «Dela + Fler spel»): listan kommer från https://appar.8bitcat.io/flerspel (App Store direkt,
  // bara våra spel som är ute, nyast först, utan Imperium) via flerspel8.hamta. Den inbyggda listan är bara reserv
  // utan nät, och den visas medan listan hämtas. Apples ikoner (mzstatic); reservlistan har appens egna.
  const BUNDLE = 'io.eightbitcat.imperium';
  function reservSpel() {
    const sprak = window.IM_LANG || '';
    const loc = sprak === 'sv' || sprak === 'id' ? sprak : ASC_SPRAK[sprak] || 'en-US';
    return (window.IM_FLERSPEL || []).filter((a) => a.id !== APP_ID && (!a.bara || a.bara === sprak))
      .map((a) => ({ id: a.id, bundle: '', namn: a.namn[loc] || a.namn['*'] || a.namn['en-US'] || Object.values(a.namn)[0],
        ikon: `app/flerspel/${a.id}.jpg`, url: butikLank(a.id) }));
  }
  let flerHamtad = null;   // (senaste svaret från flerspel8.hamta – den sparar själv i 12 h)
  async function hamtaFler() {
    const reserv = reservSpel();
    if (!window.flerspel8?.hamta) return reserv;
    try {
      const l = await window.flerspel8.hamta({ app: 'imperium', bundle: BUNDLE, reserv });
      return (Array.isArray(l) && l.length ? l : reserv).filter((a) => a && a.id !== APP_ID && a.url);
    } catch { return reserv; }
  }
  function ritaFler(lista, appar) {
    lista.innerHTML = '';
    for (const app of appar) {
      const a = document.createElement('a');
      a.className = 'btn';
      a.dataset.app = app.id;
      a.href = app.url;
      a.target = '_blank';
      a.rel = 'noopener';
      const ikon = document.createElement('img');
      ikon.src = app.ikon || `app/flerspel/${app.id}.jpg`;
      ikon.alt = '';
      ikon.loading = 'lazy';
      // utan nät laddas inte Apples ikon: appens egen om den finns, annars bara namnet
      ikon.addEventListener('error', () => {
        const egen = `app/flerspel/${app.id}.jpg`;
        if (!ikon.dataset.egen && (window.IM_FLERSPEL || []).some((x) => x.id === app.id)) { ikon.dataset.egen = '1'; ikon.src = egen; }
        else ikon.style.visibility = 'hidden';
      });
      const namn = document.createElement('span');
      namn.className = 'afnamn';
      namn.dir = 'auto';
      namn.textContent = app.namn;
      const till = document.createElement('span');
      till.className = 'afhamta';
      till.textContent = 'APP STORE ↗';
      a.append(ikon, namn, till);
      // i appen öppnar Capacitor target=_blank utanför appen (App Store); på webben en ny flik
      a.addEventListener('click', (e) => {
        e.preventDefault();
        s8('flerSpel', String(app.bundle || '').split('.').pop() || String(app.id));   // 📊 vilket spel (bundle-id:ts sista led)
        if (window.__flerTest) return void window.__flerTest(a.href);
        try { window.open(a.href, '_blank'); } catch { location.href = a.href; }
      });
      lista.appendChild(a);
    }
  }
  function oppnaFler() {
    let ov = $('#appfler');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appfler';
      ov.className = 'overlay';
      ov.innerHTML = '<div class="card"><div class="logo" style="font-size:14px"></div><div class="tagline"></div><div id="aflist"></div><button id="afclose" class="btn amber"></button></div>';
      document.body.appendChild(ov);
      ov.querySelector('.logo').innerHTML = '&#127918; FLER SPEL';
      ov.querySelector('.tagline').textContent = 'FLER SPEL FRÅN 8BITCAT';
      ov.querySelector('#afclose').textContent = 'STÄNG';
      ov.querySelector('#afclose').addEventListener('click', () => ov.classList.remove('show'));
    }
    const lista = ov.querySelector('#aflist');
    ritaFler(lista, flerHamtad || reservSpel());
    ov.classList.add('show');
    const varv = (oppnaFler.varv = (oppnaFler.varv | 0) + 1);
    hamtaFler().then((appar) => {
      if (varv !== oppnaFler.varv) return;   // (rutan har öppnats igen sedan dess)
      flerHamtad = appar;
      ritaFler(lista, appar);
    });
  }
  window.__imperiumFler = { hamta: hamtaFler, reserv: reservSpel };   // provkörningen

  // ---------- DJUPLÄNKAR (1.2): imperium://budget öppnar appen på rätt ställe ----------
  // App Store-händelserna (app/tools/asc-event.mjs) kräver en länk. Info.plist har schemat imperium:// (tools/ios-plist.mjs)
  // och Capacitors App-tillägg (@capacitor/app) ger 'appUrlOpen' när appen redan kör och getLaunchUrl() när länken
  // startade den. Länkarna (nationspanelens flikar i ditt rike):
  //   imperium://budget     BUDGET          imperium://straffen  BROTT → STRAFFEN
  //   imperium://lagar      LAGAR           imperium://forskning FORSKNING
  //   imperium://nation     ÖVERSIKT
  // Står spelet i startmenyn fortsätter länken det sparade partiet (FORTSÄTT SPELET) om det finns ett, annars stannar
  // appen i menyn. På webben fungerar samma sak med ?lank=budget (och testet anropar window.__imperiumLank).
  // 1.6: imperium://venus öppnar rymden på fliken VENUS (händelsen «Venus öppnar» i App Store)
  const LANKAR = { budget: ['budget'], straffen: ['brott', 'straffen'], lagar: ['lagar'], forskning: ['forskning'], nation: ['oversikt'], venus: ['@venus'], rymden: ['@venus'], kris: ['@kris'] };
  // 1.6.4 (imperium-guide s2): imperium://kris visar DAGENS KRIS-kortet (händelsen «Dagens kris» i App Store) – från
  // startmenyn, eller så öppnas menyn först om ett parti är igång
  let lankTimer = null;
  function oppnaLank(url) {
    const m = /^(?:imperium:\/\/|\/?)([a-z]+)/i.exec(String(url || '').trim());
    const mal = m && LANKAR[m[1].toLowerCase()];
    if (!mal) return false;
    clearInterval(lankTimer);
    if (mal[0] === '@kris') {
      let kv = 0;
      lankTimer = setInterval(() => {
        if (++kv > 60) return void clearInterval(lankTimer);
        const sc = window.__scenario;
        if (!sc?.visaKris || $('#eventovl')?.classList.contains('show') || $('#battle')?.classList.contains('show')) return;
        clearInterval(lankTimer);
        if (!$('#menu')?.classList.contains('show')) { try { API().openMenu?.(); } catch { /* */ } }
        setTimeout(() => sc.visaKris(), 300);
      }, 500);
      return true;
    }
    let varv = 0, fortsatt = false;
    lankTimer = setInterval(() => {
      if (++varv > 120) return void clearInterval(lankTimer);   // högst en minut
      const s = S()?.solo;
      if (!s?.nation) {
        const fort = $('#btnContinue');
        if (!fortsatt && $('#menu')?.classList.contains('show') && fort && fort.style.display !== 'none' && fort.offsetParent) { fortsatt = true; fort.click(); }
        return;
      }
      if ($('#eventovl')?.classList.contains('show') || $('#battle')?.classList.contains('show') || $('#factionpick')?.classList.contains('show')) return;
      clearInterval(lankTimer);
      document.querySelectorAll('#appfler, #appbutik, #appsprak').forEach((o) => o.classList.remove('show'));
      stangMeny();
      if (mal[0] === '@venus') {
        if (!$('#spaceview')?.classList.contains('show')) $('#spacebtn')?.click();
        setTimeout(() => document.querySelector('#spacetabs [data-body="venus"]')?.click(), 250);
        return;
      }
      if (!$('#nation')?.classList.contains('show')) $('#nationbtn')?.click();
      setTimeout(() => {
        document.querySelector(`.nattab[data-tab="${mal[0]}"]`)?.click();
        if (mal[1]) setTimeout(() => document.querySelector(`#natbody .landsub [data-sub="${mal[1]}"]`)?.click(), 150);
      }, 250);
    }, 500);
    return true;
  }
  window.__imperiumLank = oppnaLank;
  function djuplankar() {
    const P = plug('App');
    if (P) {
      try { P.addListener('appUrlOpen', (e) => setTimeout(() => oppnaLank(e?.url), 300))?.catch?.(() => {}); } catch { /* äldre */ }
      try { P.getLaunchUrl?.().then((r) => { if (r?.url) setTimeout(() => oppnaLank(r.url), 800); }).catch(() => {}); } catch { /* äldre */ }
    }
    try { const l = new URLSearchParams(location.search).get('lank'); if (l) setTimeout(() => oppnaLank(l), 800); } catch { /* gammal webbvy */ }
  }

  // ---------- STATISTIKEN (1.4.2, Carl 12-12: grundregel 8 – «statistik i varje app») ----------
  // stats8.js (kopierad oförändrad från stats-server/klient) skickar anonymt till stats.8bitcat.io: ett slumpat id,
  // dagen, appens version, plattform, språk och de namngivna stegen nedan. Bara i appen på telefonen (inte på webben,
  // där app.js inte laddas) och aldrig från automatiska tester. Stegen i tratten skickas en gång per installation.
  //   intro_klar     spelaren har valt land och fått sitt rike (solospelet har en nation)
  //   forsta_vinst   första nya landet i riket
  //   forskning_klar första färdiga forskningsnivån
  //   ett_ar         ett spelår (120 dagar) i ett solospel
  //   butik_oppnad · kop_start · kop · kop_avbrutet · kop_vantar · kop_fel · aterstall · fler_spel_tryck (12-19, stats8 v2)
  //   betyg_fragad · betyg_knapp · fel (okända JS-fel, högst 5/dag) · notis_ja · notis_nej · notis_oppnad (notiser.js, vanner.js)
  // «befintlig»: spelaren hade sparad data innan statistiken fanns (läses innan något nytt skrivits vid den här starten)
  const BEFINTLIG = (() => {
    try { return ['imperium.saves.meta', 'imperium.app.betyg', 'imperium.app.kop', 'imperium.app.svit'].some((k) => localStorage.getItem(k) != null); } catch { return false; }
  })();
  const STEG = 'imperium.app.stat';   // { steg: 1 } – stegen som redan skickats
  // 12-19 (stats8 version 2): köptratten och felen. s8('butik', plats), s8('kopStart', sku) … går genom samma kö,
  // eftersom stats8 släpper allt som kommer före start(). Butiksplatserna (stats8.butik):
  //   start (BUTIK i startmenyn) · meny (BUTIK i ☰ under spelet) · verktygsrad (🛒 bredvid 3D)
  //   slut_pa_pengar / slut_pa_pp / slut_pa_man (FYLL PÅ under varningen) · faktionsval (köpfaktionerna)
  //   rymden / venus (uppskjutningen och flikarnas lås) · glans (RIKETS GLANS)
  let statKo = [];   // händelser innan stats8.start (den väntar på appens version)
  const s8 = (fn, ...a) => { if (statKo) return void statKo.push([fn, a]); try { window.stats8?.[fn]?.(...a); } catch { /* ingen statistik */ } };
  const stat = (h) => s8('h', h);
  function steg(h) {
    let v = {};
    try { v = JSON.parse(localStorage.getItem(STEG) || '{}') || {}; } catch { /* trasigt */ }
    if (v[h]) return;
    v[h] = 1;
    try { localStorage.setItem(STEG, JSON.stringify(v)); } catch { /* fullt */ }
    stat(h);
  }
  window.__imperiumStat = stat;   // notiser.js och vanner.js
  async function startaStatistik() {
    let version = null;
    try { version = (await plug('App')?.getInfo?.())?.version || null; } catch { /* äldre */ }
    try { if (!version && window.__notisTest?.App) version = (await window.__notisTest.App.getInfo())?.version || null; } catch { /* (testerna) */ }
    try { window.stats8?.start('imperium', { version, befintlig: BEFINTLIG }); } catch { /* ingen statistik */ }
    const ko = statKo || [];
    statKo = null;
    ko.forEach(([fn, a]) => s8(fn, ...a));
  }
  function statVakt() {
    const s = solo();
    if (!s?.home || !s.nation) return;
    steg('intro_klar');
    if ((s.clock?.day | 0) >= 120) steg('ett_ar');
    // balans8 (balansrundan 12-22): speltiden till var tionde forskningsnivå och till första gången något inte räckte till.
    // Bara partier med den nya forskningstakten, så att siffrorna går att jämföra med balansagentens.
    if (!(s.forskTakt >= 2) || document.hidden || s.clock?.paused) return;
    window.balans8?.tick(5);
    window.balans8?.niva(Math.floor(Object.values(s.nation.research || {}).reduce((a, x) => a + (+x || 0), 0) / 10));
  }

  // ---------- startmenyn (apprapporten m2) ----------
  // ERÖVRA VÄRLDEN (eller FORTSÄTT när det finns ett parti) först och störst. Versionsraden, undertiteln och credits
  // flyttas till ⚙ INSTÄLLNINGAR längst ner. Knapparna flyttas inte i DOM:en (andra delar lägger sig efter dem), bara
  // med CSS order (app.css #menu .card).
  function startmenyn() {
    const kort = $('#menu .card');
    if (!kort) return;
    kort.classList.add('appstart');
    const cred = [...kort.children].find((e) => e.tagName === 'DIV' && !e.id && !e.className && /CC0|CC BY/.test(e.textContent));
    if (cred) cred.id = 'menucredits';
    if ($('#btnInst')) return;
    const b = document.createElement('button');
    b.className = 'btn';
    b.id = 'btnInst';
    b.innerHTML = '&#9881;&#65039; INSTÄLLNINGAR';
    b.addEventListener('click', oppnaInst);
    kort.appendChild(b);
  }

  // ---------- ⚙️ INSTÄLLNINGAR (apprapporten u3) ----------
  // Musik och ljud gick bara att slå av i striden: knapparna 🎵 MUSIK och 🔊 LJUD i verktygsraden är dolda i appen
  // (spelvy.css). Här finns de, med notiserna, guiden, ÅTERSTÄLL KÖP och SPRÅK – från startmenyn och från ☰ MER.
  // Av/på går genom webbens egna knappar (#tgMusik/#tgLjud: ljud.js sparar i imperium.musik/imperium.ljud) och
  // notisernas knapp i ☰ (notiser.js), så att läget, notisen och sparningen blir desamma som där.
  const LAGE = { pa: { text: 'PÅ' }, av: { text: 'AV' } };   // (text: så att språkverktyget tar med det korta AV)
  const ljudLage = () => ({ musik: window.__ljud ? !!window.__ljud.musik : !!$('#tgMusik')?.classList.contains('on'),
    ljud: window.__ljud ? !!window.__ljud.ljud : !!$('#tgLjud')?.classList.contains('on') });
  const notisLage = () => (window.__notiser?.las?.()?.notiser === true);
  function vaxla(vad) {
    if (vad === 'musik') $('#tgMusik')?.click();
    else if (vad === 'ljud') $('#tgLjud')?.click();
    else if (vad === 'notiser') $('#appnotisknapp')?.click();   // (slår på: Apples fråga först; svaret kommer senare)
    ritaInst();
    ritaLjudrad();
    if (vad === 'notiser') [600, 1800, 4000].forEach((ms) => setTimeout(() => { ritaInst(); ritaLjudrad(); }, ms));
  }
  function ritaInst() {
    const box = $('#aival');
    if (!box) return;
    const l = ljudLage();
    const rader = [['musik', '\u{1F3B5} MUSIK', l.musik], ['ljud', '\u{1F50A} LJUD', l.ljud]];
    if ($('#appnotisknapp')) rader.push(['notiser', '\u{1F514} NOTISER', notisLage()]);
    const html = rader.map(([id, namn, pa]) => `<button class="btn aival${pa ? ' pa' : ''}" data-v="${id}" role="switch" aria-checked="${pa}">`
      + `<span>${namn}</span><b>${(pa ? LAGE.pa : LAGE.av).text}</b></button>`).join('');
    if (box.dataset.h !== html) { box.innerHTML = html; box.dataset.h = html; }
  }
  function oppnaInst() {
    let ov = $('#appinst');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appinst';
      ov.className = 'overlay';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.classList.remove('show'); });
    }
    const ver = $('#menuversion')?.innerHTML || '';
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">&#9881;&#65039; INSTÄLLNINGAR</div>
      <div id="aival"></div>
      <div id="aiknappar"></div>
      <div class="err" id="aimsg"></div>
      <details class="aiom"><summary></summary><div class="aiver">${ver}</div><div class="aicred">${$('#menucredits')?.innerHTML || ''}</div></details>
      <button class="btn amber" id="aistang">STÄNG</button>
    </div>`;
    ov.querySelector('.aiom summary').textContent = '\u{2139}\u{FE0F} OM SPELET';
    ov.querySelector('#aival').addEventListener('click', (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v) vaxla(v); });
    const knapp = (html, fn) => {
      const k = document.createElement('button');
      k.className = 'btn';
      k.innerHTML = html;
      k.addEventListener('click', fn);
      ov.querySelector('#aiknappar').appendChild(k);
      return k;
    };
    const stang = () => ov.classList.remove('show');
    // SPRÅK har kvar sin tvåspråkiga text, så att den som inte förstår språket ändå hittar den
    const sp = $('#btnLang');
    if (sp) knapp(sp.innerHTML, () => { stang(); sp.click(); });
    knapp('\u{1F393} VISA GUIDEN IGEN', () => { stang(); if (window.__guide?.oppna) window.__guide.oppna(); else $('#btnGuide')?.click(); });
    knapp('&#8635; ÅTERSTÄLL KÖP', async () => {
      const m = ov.querySelector('#aimsg');
      if (!native()) { m.textContent = 'BUTIKEN FINNS I IPHONE-APPEN.'; return; }
      m.textContent = '…';
      m.textContent = await aterstall(false);
    });
    ov.querySelector('#aistang').addEventListener('click', stang);
    ritaInst();
    $('#appmeny')?.classList.remove('oppen', 'frailen');
    ov.classList.add('show');
  }
  // ☰ MER: musik och ljud direkt (två knappar på en rad) och INSTÄLLNINGAR med resten
  function ritaLjudrad() {
    const r = $('#appljudrad');
    if (!r) return;
    const l = ljudLage();
    for (const [vad, pa, text] of [['musik', l.musik, l.musik ? '\u{1F3B5} MUSIKEN PÅ' : '\u{1F3B5} MUSIKEN AV'], ['ljud', l.ljud, l.ljud ? '\u{1F50A} LJUDEN PÅ' : '\u{1F507} LJUDEN AV']]) {
      const b = r.querySelector(`[data-v="${vad}"]`);
      if (b.textContent !== text) b.textContent = text;
      b.classList.toggle('pa', pa);
      b.setAttribute('aria-checked', String(pa));
    }
  }
  function byggLjudrad(meny) {
    if ($('#appljudrad')) return;
    const r = document.createElement('div');
    r.id = 'appljudrad';
    r.innerHTML = '<button class="btn" data-v="musik" role="switch"></button><button class="btn" data-v="ljud" role="switch"></button>';
    r.addEventListener('click', (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return; e.stopPropagation(); vaxla(v); });
    meny.prepend(r);
    const inst = document.createElement('button');
    inst.className = 'btn';
    inst.dataset.g = 'inst';
    inst.innerHTML = '&#9881;&#65039; INSTÄLLNINGAR';
    meny.querySelector('[data-g="ut"]').before(inst);
    ritaLjudrad();
  }

  // ---------- a11 (apprapporten 21 dec): från menyn till klotet ----------
  // Förut försvann startmenyn i samma bildruta som man tryckte, laddningsrutan stod ensam ungefär en sekund och klotet
  // poppade upp. Nu ligger menyn kvar som en bild (klassen klotin på <html>, utan tryck) tills klotet har sina länder,
  // och tonas sedan ut på 0,6 s medan klotet zoomar in från 55 % – länderna syns från första bildrutan. Gäller bara när
  // menyn stängs för att världen laddas (#loading visas samtidigt); andra rutor som döljer menyn rörs inte.
  // Den som valt mindre rörelse i iOS får den gamla direkta övergången.
  function klotIn() {
    const meny = $('#menu'), html = document.documentElement;
    if (!meny) return;
    let tonar = false;
    const klar = () => {
      const g = window.__imperium?.globe;
      return !!(g && g.countries?.length && !$('#loading')?.classList.contains('show'));
    };
    const slapp = () => { html.classList.remove('klotin', 'klotut'); tonar = false; };
    new MutationObserver(() => {
      if (tonar || meny.classList.contains('show') || !$('#loading')?.classList.contains('show')) return;
      try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch { /* gammal webbvy */ }
      tonar = true;
      html.classList.add('klotin');
      const t0 = performance.now();
      const vanta = () => {
        if (meny.classList.contains('show')) return slapp();   // tillbaka till menyn innan klotet hann fram
        if (!klar() && performance.now() - t0 < 8000) return void requestAnimationFrame(vanta);
        const g = window.__imperium?.globe;
        if (g && !g.anim && typeof g.animateTo === 'function') {
          const z = g.zoom;
          g.zoom = z * 0.55;   // under minZoom bara under inzoomningen (minZoom spärrar bara spelarens egen zoom)
          g.animateTo([-g.rot[0], -g.rot[1]], z, 1200);
        }
        requestAnimationFrame(() => {
          html.classList.add('klotut');
          setTimeout(slapp, 700);
        });
      };
      requestAnimationFrame(vanta);
    }).observe(meny, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------- koppla in i webbspelet ----------
  function koppla() {
    if (!koppla.att) {   // spårningsfrågan först av allt (SPÅRNINGSFRÅGAN), och igen när appen blir aktiv om iOS ignorerade den
      koppla.att = true;
      fragaSparning();
      try { plug('App')?.addListener?.('appStateChange', (e) => { if (e?.isActive) fragaSparning(); })?.catch?.(() => {}); } catch { /* äldre */ }
    }
    if (!$('#menu') || !$('#eventovl')) return setTimeout(koppla, 200);
    byggButik();
    kopplaBelon();
    byggToppknappar();
    startaStatistik();
    setInterval(statVakt, 5000);
    betygStart();
    setInterval(betygVakt, 2000);
    djuplankar();
    // FLER SPEL i startmenyn (efter SPRÅK, som i18n-dom.js lägger efter BUTIK)
    const fb = document.createElement('button');
    fb.className = 'btn';
    fb.id = 'btnFler';
    fb.innerHTML = '&#127918; FLER SPEL';
    fb.addEventListener('click', oppnaFler);
    const bb = document.createElement('button');   // ⭐ BETYGSÄTT direkt efter FLER SPEL
    bb.className = 'btn';
    bb.id = 'btnBetyg';
    bb.innerHTML = '&#11088; BETYGSÄTT IMPERIUM';
    bb.addEventListener('click', oppnaBetyg);
    const satt = () => { const e = $('#btnLang'); if (!e) return void setTimeout(satt, 250); e.after(fb); fb.after(bb); };
    satt();
    startmenyn();
    klotIn();
    // knappen BUTIK i menyn (efter SPELA MED KOMPISAR) och i verktygsraden (bredvid 3D)
    const mb = document.createElement('button');
    mb.className = 'btn';
    mb.id = 'btnShop';
    mb.innerHTML = '&#128722; BUTIK';
    mb.addEventListener('click', oppnaButik);
    $('#btnJoin')?.after(mb);
    const tb = document.createElement('button');
    tb.className = 'tbtn';
    tb.id = 'tgShop';
    tb.innerHTML = '&#128722;';
    tb.title = 'BUTIK';
    tb.addEventListener('click', oppnaButik);
    $('#tg3d')?.before(tb);
    // reklam när en händelse stängs
    const ev = $('#eventovl');
    let oppen = ev.classList.contains('show');
    new MutationObserver(() => {
      const nu = ev.classList.contains('show');
      if (oppen && !nu) setTimeout(efterHandelse, 400);
      oppen = nu;
    }).observe(ev, { attributes: true, attributeFilter: ['class'] });
    // köp som väntar på ett solospel
    setInterval(vantandeIn, 3000);
    // Apple: köp som godkänns senare + tyst återställning, sedan reklamen
    const P = plug('NativePurchases');
    try { P?.addListener?.('transactionUpdated', (tx) => { const r = bokfor(tx); if (r) { statKop(r.p.sku, 'vantande'); meddela(tack(r)); } }); } catch { /* äldre */ }
    setTimeout(() => { aterstall(true).finally(() => setTimeout(lasBrytaren, 1500)); }, 3000);
    // brytaren läses igen när appen kommer tillbaka från bakgrunden
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') lasBrytaren(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
})();
