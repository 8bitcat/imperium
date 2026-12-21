// SCENARIERNA OCH DAGENS KRIS i appen (apprapporten 17 dec), ovanpå webbspelet utan att ändra det:
//   • s5 SCENARIER: fyra färdiga startlägen – Ö-NATIONEN (Japan), SPLITTRAD UNION (Belgien), ENSAM SUPERMAKT (USA)
//     och KRIS I ÖKNEN (Egypten). Varje scenario har ett hemland, ett hot som läggs på direkt när faktionen är vald,
//     ett mål med mätare, en tidsgräns i speldagar (300 dagar ≈ 10 minuter i normal fart) och 1–3 stjärnor efter
//     hur snabbt målet nås. Startas med 🗺️ SCENARIER på startsidan.
//   • s4 DAGENS KRIS: ett scenario om dagen med samma startläge för alla – fröet är dagens datum, som väljer land och
//     hot. Efter 240 speldagar (2 spelår) räknas poängen (BNP, stabilitet, oro, länder, kassan) och resultatkortet
//     visar poäng och stjärnor. Dagens bästa går till topplistan i Game Center (gamecenter.js läser den härifrån).
//     Notisen dag 2 (notiser.js) pekar hit.
// Hotet läggs som egna nationsvärden i s.permMods (det vi lagt till står i posten, så det kan tonas ut och tas bort),
// som en daglig kostnad (krislånen) eller som relationer. Allt sparas i telefonen per parti (saveId), inte i
// sparfilen: localStorage imperium.app.scen.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const A = () => window.__imperium;
  const B = () => window.__appBelon;
  const solo = () => (S()?.mode === 'solo' ? S()?.solo : null);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const NYCKEL = 'imperium.app.scen';
  const NY = 'imperium.app.scenny';   // sessionStorage: nästa nya parti är det här scenariot ({ typ, id } eller { typ: 'kris', datum })
  const LOAD = 'imperium.load';        // main.js: 'new' = ett nytt parti direkt efter omladdningen
  const KRIS_DAGAR = 240;              // två spelår (realism.js YEAR_DAYS = 120)
  let st = {};
  try { st = JSON.parse(localStorage.getItem(NYCKEL) || '{}') || {}; } catch { st = {}; }
  st.p ||= {}; st.basta ||= {}; st.kris ||= {};
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch { /* fullt */ } };
  const stat = (h, f) => { try { B()?.stat?.('h', h, f); } catch { /* */ } };
  const meddela = (t, ms = 5000) => { try { B()?.meddela?.(t, ms); } catch { /* */ } };

  // ---------- små hjälpare ----------
  const dag = (s) => s?.clock?.day || 0;
  const varde = (s, k) => Math.round((s?.stats?.[k]?.total ?? 0) * 10) / 10;
  const niva = (s, gren) => +s?.nation?.research?.[gren] || 0;
  const egna = (s) => Object.keys(s?.claims || {}).filter((c) => !s.partial?.[c]);
  const klamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const tal = (v) => `${v < 0 ? '-' : ''}${Math.round(Math.abs(v)).toLocaleString('sv-SE')}`;   // pixelfonten saknar U+2212
  const mdr = (v) => `${v < 0 ? '-' : ''}${(Math.abs(v) / 10).toLocaleString('sv-SE', { maximumFractionDigits: 1 })} MDR $`;   // 1 💰 = 100 miljoner $
  const datumAv = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const idag = () => datumAv(new Date());
  const stjarnor = (n) => '\u{2B50}'.repeat(n) + '\u{2606}'.repeat(3 - n);
  const landNamn = (cid, reserv) => { try { const n = A()?.globe?.getCountry?.(cid)?.name; if (n) return String(n).toUpperCase(); } catch { /* */ } return reserv; };
  let bnpCache = { t: 0, v: 0 };
  function bnp(nu = false) {
    if (!nu && performance.now() - bnpCache.t < 5000) return bnpCache.v;
    let v = 0;
    try { v = A()?.myIndicators?.()?.gdp || 0; } catch { v = 0; }
    bnpCache = { t: performance.now(), v };
    return v;
  }
  const dagInkomst = () => { try { return Math.max(5, +A()?.moneyPerDay?.() || 0); } catch { return 20; } };
  function setRel(s, cid, v) {
    if (!cid || cid === s.home || s.claims?.[cid]) return;
    s.rel ||= {};
    s.rel[cid] = Math.min(s.rel[cid] ?? v, v);
  }
  // alla länder på kartan (och de relationer som redan finns), så att inget land får sin relation senare i relOf
  function allaLander() {
    const ut = new Set();
    try { for (const c of A()?.globe?.countries || []) if (c?.id) ut.add(c.id); } catch { /* */ }
    try { for (const c of Object.keys(S()?.facts || {})) ut.add(c); } catch { /* */ }
    for (const c of Object.keys(solo()?.rel || {})) ut.add(c);
    return [...ut];
  }

  // ---------- slumpen för dagens kris: samma frö ger samma kris för alla ----------
  const hash = (t) => { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const slump = (seed) => () => {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---------- s5: scenarierna ----------
  // start(s, r) lägger hotet; knuff = nationsvärden som tonas ut linjärt till noll efter `ton` dagar;
  // matare(s, r) → [nu, mål, text, klart?]; tre stjärnor inom halva tiden, två inom tre fjärdedelar, annars en.
  const SCEN = [
    { id: 'on', ikon: '\u{1F3DD}\u{FE0F}', namn: 'Ö-NATIONEN', land: '392', reserv: 'JAPAN', dagar: 300,
      text: 'EN ÖSTAT UTAN GRANNAR PÅ LAND. FASTLANDET ÄR FIENTLIGT – DIN STYRKA ÄR HAVET OCH HANDELN.',
      hot: 'KINA, NORDKOREA OCH RYSSLAND ÄR DINA FIENDER. DU FÅR EN GRATIS HANDELSMARKNAD I HUVUDSTADEN.',
      mal: 'SLUT 3 HANDELSAVTAL (KÖP RÅVAROR I LANDSFAKTA) OCH FORSKA FRAM \u{1F6A2} MARINEN TILL NIVÅ 3',
      start(s) {
        for (const c of ['156', '408', '643']) setRel(s, c, -70);
        const stader = S()?.cities?.[s.home] || [];
        const i = Math.max(0, stader.findIndex((x) => x.c));
        const k = `${s.home}:${i}`;
        s.cityB ||= {};
        s.cityB[k] ||= [];
        if (!s.cityB[k].includes('marknad')) s.cityB[k].push('marknad');
      },
      matare(s) {
        const h = Math.min(3, (s.trade || []).length), m = Math.min(3, niva(s, 'navy'));
        return [h + m, 6, `HANDEL ${h}/3 · MARINEN ${m}/3`];
      },
      lon: [{ typ: 'pengar', dagar: 10 }] },
    { id: 'union', ikon: '\u{1F9E9}', namn: 'SPLITTRAD UNION', land: '056', reserv: 'BELGIEN', dagar: 300,
      text: 'LANDETS DELAR DRAR ÅT OLIKA HÅLL. REGERINGEN VACKLAR OCH FOLKET ÄR PÅ GATORNA.',
      hot: 'STABILITET -20, ORO +25 OCH GODKÄNNANDE -10. SPLITTRINGEN LÄKER LÅNGSAMT AV SIG SJÄLV UNDER 240 DAGAR.',
      mal: 'ENA LANDET: STABILITETEN 5 ÖVER OCH ORON 5 UNDER LÄGET FÖRE KRISEN, 20 DAGAR I RAD (FORSKNING, LAGAR, BYGGNADER)',
      knuff: { stability: -20, unrest: 25, approval: -10 }, ton: 240,
      matare(s, r) {
        const ms = Math.round(r.bas.stab + 5), mo = Math.round(r.bas.unrest - 5);
        const sv = varde(s, 'stability'), ov = varde(s, 'unrest');
        const ok = sv >= ms && ov <= mo;
        if (!ok) r.hall = null; else r.hall ??= dag(s);
        const n = ok ? Math.min(20, dag(s) - r.hall) : 0;
        const ps = klamp((sv - (r.bas.stab - 20)) / 25), po = klamp(((r.bas.unrest + 25) - ov) / 30);
        return [Math.round((ps + po) * 10) + n, 40, `STABILITET ${tal(sv)}/${tal(ms)} · ORO ${tal(ov)}/${tal(mo)} · ${n}/20 DAGAR`, n >= 20];
      },
      lon: [{ typ: 'pengar', dagar: 10 }] },
    { id: 'supermakt', ikon: '\u{1F985}', namn: 'ENSAM SUPERMAKT', land: '840', reserv: 'USA', dagar: 300,
      text: 'DU ÄR VÄRLDENS STÖRSTA EKONOMI – OCH HELA VÄRLDEN ÄR RÄDD FÖR DIG.',
      hot: 'ALLA LÄNDER ÄR FIENTLIGA (-55), DET BLIR TULLAR OCH RÄDSLAN DRAR NER RELATIONERNA LITE VARJE DAG.',
      mal: 'SLUT 3 ALLIANSER: SKICKA GÅVOR TILL ETT LAND I LANDSFAKTA TILLS RELATIONEN ÄR 40 OCH FÖRESLÅ ALLIANS',
      tryck: 0.45,
      start(s) { for (const c of allaLander()) setRel(s, c, -55); },
      matare(s) {
        const a = (s.allies || []).length;
        let bast = -100;
        for (const [c, v] of Object.entries(s.rel || {})) if (!(s.allies || []).includes(c) && !s.claims?.[c] && v > bast) bast = v;
        const del = a >= 3 ? 0 : klamp((bast + 55) / 95, 0, 0.95);
        return [a + del, 3, `ALLIERADE ${Math.min(3, a)}/3 · BÄSTA RELATION ${tal(bast)}/40`, a >= 3];
      },
      lon: [{ typ: 'pengar', dagar: 10 }] },
    { id: 'oken', ikon: '\u{1F3DC}\u{FE0F}', namn: 'KRIS I ÖKNEN', land: '818', reserv: 'EGYPTEN', dagar: 300,
      text: 'BRÖDPRISET HAR RUSAT OCH STATSKASSAN ÄR TOM. KRISLÅNEN MÅSTE BETALAS VARJE DAG.',
      hot: 'KASSAN BÖRJAR PÅ -30 MDR $, KRISLÅNEN KOSTAR MER ÄN DU TJÄNAR OCH ORON STIGER (+25). BÅDA AVTAR UNDER 240 DAGAR.',
      mal: 'KASSAN UPP I 150 MDR $ OCH ORON NED UNDER LÄGET FÖRE KRISEN (HÖJ SKATTERNA, SPARA I BUDGETEN, BYGG)',
      knuff: { unrest: 25 }, ton: 240,
      start(s, r) { s.res.money = -300; r.kost = Math.round(dagInkomst() * 1.4 * 10) / 10; r.kostTon = 240; },
      matare(s, r) {
        const m = s.res?.money || 0, ov = varde(s, 'unrest'), mo = Math.round(r.bas.unrest);
        const klar = m >= 1500 && ov <= mo;
        return [Math.min(1800, Math.max(0, m + 300)) * (ov <= mo ? 1 : 0.9), 1800, `KASSA ${mdr(m)} / 150 MDR $ · ORO ${tal(ov)}/${tal(mo)}`, klar];
      },
      lon: [{ typ: 'pengar', dagar: 10 }] },
  ];
  const scenAv = (id) => SCEN.find((x) => x.id === id);
  const stjFor = (anvant, max) => (anvant <= max * 0.5 ? 3 : anvant <= max * 0.75 ? 2 : 1);

  // ---------- s4: dagens kris ----------
  const KRIS_LAND = [
    ['752', 'SVERIGE'], ['578', 'NORGE'], ['246', 'FINLAND'], ['208', 'DANMARK'], ['276', 'TYSKLAND'], ['250', 'FRANKRIKE'],
    ['380', 'ITALIEN'], ['724', 'SPANIEN'], ['620', 'PORTUGAL'], ['616', 'POLEN'], ['826', 'STORBRITANNIEN'], ['372', 'IRLAND'],
    ['528', 'NEDERLÄNDERNA'], ['040', 'ÖSTERRIKE'], ['300', 'GREKLAND'], ['792', 'TURKIET'], ['818', 'EGYPTEN'], ['710', 'SYDAFRIKA'],
    ['566', 'NIGERIA'], ['404', 'KENYA'], ['504', 'MAROCKO'], ['076', 'BRASILIEN'], ['032', 'ARGENTINA'], ['152', 'CHILE'],
    ['170', 'COLOMBIA'], ['484', 'MEXIKO'], ['124', 'KANADA'], ['392', 'JAPAN'], ['410', 'SYDKOREA'], ['360', 'INDONESIEN'],
    ['764', 'THAILAND'], ['704', 'VIETNAM'], ['356', 'INDIEN'], ['036', 'AUSTRALIEN'], ['554', 'NYA ZEELAND'], ['682', 'SAUDIARABIEN'],
  ];
  const OAR = new Set(['392', '036', '554']);   // inga grannar på land: hotet FIENDER VID GRÄNSEN passar inte
  const HOT = [
    { id: 'kassa', ikon: '\u{1F3E6}', namn: 'STATSKASSAN ÄR TOM', text: 'KASSAN BÖRJAR PÅ -40 MDR $ OCH KRISLÅNEN KOSTAR MER ÄN DU TJÄNAR DE FÖRSTA 160 DAGARNA.',
      start(s, r) { s.res.money = -400; r.kost = Math.round(dagInkomst() * 1.3 * 10) / 10; r.kostTon = 160; } },
    { id: 'oro', ikon: '\u{1F525}', namn: 'FOLKET ÄR PÅ GATORNA', text: 'STABILITET -15, ORO +25 OCH GODKÄNNANDE -8. DET LÄKER LÅNGSAMT UNDER 200 DAGAR.',
      knuff: { stability: -15, unrest: 25, approval: -8 }, ton: 200 },
    { id: 'grannar', ikon: '\u{2694}\u{FE0F}', namn: 'FIENDER VID GRÄNSEN', text: 'ALLA DINA GRANNAR ÄR FIENTLIGA (-75) OCH STABILITETEN SKAKAR (-10 UNDER 160 DAGAR).',
      knuff: { stability: -10 }, ton: 160,
      start(s) { for (const c of A()?.globe?.neighbors?.[s.home] || []) setRel(s, c, -75); } },
    { id: 'isolering', ikon: '\u{1F6AB}', namn: 'VÄRLDEN VÄNDER DIG RYGGEN', text: 'ALLA LÄNDER ÄR FIENTLIGA (-50): TULLAR OCH HANDELSSTOPP TILLS DU VINNER TILLBAKA DEM.',
      start(s) { for (const c of allaLander()) setRel(s, c, -50); } },
  ];
  function krisFor(datum = idag()) {
    const r = slump(hash('imperium-kris-' + datum));
    const [cid, reserv] = KRIS_LAND[Math.floor(r() * KRIS_LAND.length)];
    let h = Math.floor(r() * HOT.length);
    if (HOT[h].id === 'grannar' && OAR.has(cid)) h = (h + 1) % HOT.length;
    return { datum, cid, namn: landNamn(cid, reserv), hot: HOT[h] };
  }
  // poängen: ett stabilt, rikt och växande rike utan skulder ger mest, och varje erövrat land 400
  function krisPoang(s, r) {
    const g = bnp(true), tillv = r.bas.gdp > 0 ? (g / r.bas.gdp - 1) * 100 : 0;
    const stab = varde(s, 'stability'), oro = varde(s, 'unrest');
    const lander = egna(s).length - 1;
    const m = s.res?.money || 0;
    const delar = [
      ['\u{1F4C8}', 'BNP', `${tillv >= 0 ? '+' : '-'}${Math.abs(tillv).toLocaleString('sv-SE', { maximumFractionDigits: 1 })} %`, Math.round(tillv * 30)],
      ['\u{1F3DB}\u{FE0F}', 'STABILITET', tal(stab), Math.round(stab * 8)],
      ['\u{1F525}', 'ORO', tal(oro), Math.round(-oro * 4)],
      ['\u{1F5FA}\u{FE0F}', 'ERÖVRADE LÄNDER', tal(lander), lander * 400],
      ['\u{1F4B0}', 'KASSAN', mdr(m), Math.round(m >= 0 ? Math.min(m, 5000) / 5 : Math.max(-1000, m))],
    ];
    const poang = Math.max(0, 1000 + delar.reduce((a, d) => a + d[3], 0));
    return { poang, delar, stj: poang >= 3200 ? 3 : poang >= 2300 ? 2 : poang >= 1500 ? 1 : 0 };
  }

  // ---------- partiet ----------
  const post = () => { const s = solo(); return s?.saveId ? st.p[s.saveId] || null : null; };
  const aktiv = (r) => r && !r.slut;
  function skapa(ny, s) {
    const r = { typ: ny.typ, start: dag(s), till: {}, kdag: dag(s),
      bas: { stab: varde(s, 'stability'), unrest: varde(s, 'unrest'), gdp: bnp(true), money: s.res?.money || 0 } };
    if (ny.typ === 'kris') {
      const k = krisFor(ny.datum);
      Object.assign(r, { datum: k.datum, cid: k.cid, hot: k.hot.id, slutDag: dag(s) + KRIS_DAGAR });
      k.hot.start?.(s, r);
      stat('kris_start', { text: `${k.cid}:${k.hot.id}` });
    } else {
      const sc = scenAv(ny.id);
      Object.assign(r, { id: sc.id, slutDag: dag(s) + sc.dagar });
      sc.start?.(s, r);
      stat('scen_start', { text: sc.id });
    }
    return r;
  }
  const regel = (r) => (r.typ === 'kris' ? HOT.find((h) => h.id === r.hot) : scenAv(r.id)) || {};

  // hotet tonas ut: knuffen och krislånen följer dagarna, och tas bort helt när partiet är slut
  function hotDag(s, r) {
    const R = regel(r);
    const gatt = dag(s) - r.start;
    // nationsvärdena: det vi lagt i s.permMods justeras med skillnaden, så annat där får vara i fred
    const vill = {};
    if (aktiv(r) && R.knuff) { const f = klamp(1 - gatt / (R.ton || 1)); for (const [k, v] of Object.entries(R.knuff)) vill[k] = Math.round(v * f * 2) / 2; }
    let andrat = false;
    s.permMods ||= {};
    for (const k of new Set([...Object.keys(vill), ...Object.keys(r.till)])) {
      const d = (vill[k] || 0) - (r.till[k] || 0);
      if (!d) continue;
      s.permMods[k] = Math.round(((s.permMods[k] || 0) + d) * 2) / 2;
      if (!s.permMods[k]) delete s.permMods[k];
      if (vill[k]) r.till[k] = vill[k]; else delete r.till[k];
      andrat = true;
    }
    if (andrat) { try { A()?.recomputeNation?.(); } catch { /* */ } }
    // krislånen och världens rädsla: en gång per speldag som gått
    const nu = dag(s);
    if (nu > r.kdag) {
      for (let d = r.kdag + 1; d <= nu; d++) {
        if (!aktiv(r)) break;
        const t = d - r.start;
        if (r.kost && t <= r.kostTon) s.res.money -= r.kost * (1 - t / r.kostTon);
        if (R.tryck) for (const c of Object.keys(s.rel || {})) if (!(s.allies || []).includes(c)) s.rel[c] = Math.max(-95, s.rel[c] - R.tryck);
      }
      r.kdag = nu;
      andrat = true;
    }
    return andrat;
  }

  // ---------- korten ----------
  const ko = [];
  const lugnt = () => !S()?.battle && !document.documentElement.classList.contains('gaktiv')
    && !document.querySelector('.overlay.show, #battle.show, #nation.show, #eventovl.show, #msheet.show, #appmeny.oppen, #mgora.show');
  function kort(html, knappar = [{ t: 'OK', amber: true }]) {
    let ov = $('#appscenkort');
    if (!ov) { ov = document.createElement('div'); ov.id = 'appscenkort'; ov.className = 'overlay'; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="card ogin">${html}<div class="ogkn">${knappar.map((k, i) => `<button class="btn${k.amber ? ' amber' : ''}" data-i="${i}">${k.t}</button>`).join('')}</div></div>`;
    ov.querySelectorAll('.ogkn .btn').forEach((b) => b.addEventListener('click', () => { ov.classList.remove('show'); knappar[+b.dataset.i]?.gor?.(); }));
    ov.classList.add('show');
  }
  function visaKo() {
    if (!ko.length || !lugnt()) return;
    const k = ko.shift();
    kort(k.html, k.knappar);
  }
  const tidText = (r, s) => `${Math.max(0, r.slutDag - dag(s))} DAGAR KVAR`;
  function introHtml(r, s) {
    if (r.typ === 'kris') {
      const k = krisFor(r.datum), h = HOT.find((x) => x.id === r.hot);
      return `<div class="ogband">\u{1F525} ${'DAGENS KRIS'} · ${esc(r.datum)}</div>
        <div class="logo" style="font-size:14px">${esc(k.namn)}</div>
        <div class="ogrubrik">${h.ikon} ${esc(h.namn)}</div><div class="ogtext">${esc(h.text)}</div>
        <div class="ogrubrik">${'MÅLET'}</div><div class="ogtext">${'KLARA RIKET I 240 DAGAR (TVÅ ÅR). POÄNG FÖR BNP-TILLVÄXT, STABILITET, LÅG ORO, ERÖVRADE LÄNDER OCH EN KASSA PÅ PLUS. ALLA SPELAR SAMMA KRIS I DAG – DITT BÄSTA GÅR TILL TOPPLISTAN.'}</div>
        <div class="ogtext">${stjarnor(1)} 1 500 · ${stjarnor(2)} 2 300 · ${stjarnor(3)} 3 200 ${'POÄNG'}</div>`;
    }
    const sc = scenAv(r.id);
    return `<div class="ogband">\u{1F5FA}\u{FE0F} ${'SCENARIO'} · ${esc(landNamn(sc.land, sc.reserv))}</div>
      <div class="logo" style="font-size:14px">${sc.ikon} ${esc(sc.namn)}</div>
      <div class="ogtext">${esc(sc.text)}</div>
      <div class="ogrubrik">${'HOTET'}</div><div class="ogtext">${esc(sc.hot)}</div>
      <div class="ogrubrik">${'MÅLET'}</div><div class="ogtext">${esc(sc.mal)}</div>
      <div class="ogtext">${'TID'}: ${sc.dagar} ${'DAGAR'} · ${stjarnor(3)} ${'INOM'} ${sc.dagar / 2} · ${stjarnor(2)} ${'INOM'} ${sc.dagar * 0.75}</div>
      ${s ? matarHtml(...regel(r).matare(s, r)) : ''}`;
  }
  const matarHtml = (nu, mal, t) => `<div class="scenmat"><span>${esc(t)}</span><div class="malbar"><i style="width:${Math.max(2, Math.min(100, (nu / (mal || 1)) * 100)).toFixed(1)}%"></i></div></div>`;

  // ---------- varje sekund: starta, tona hotet, mät, avsluta ----------
  let nytt = null;   // { s, r } tills partiet fått sitt saveId
  function lasNy() { try { return JSON.parse(sessionStorage.getItem(NY) || 'null'); } catch { return null; } }
  function tick() {
    const s = solo();
    const ny = lasNy();
    // ett nytt parti från en scenarioknapp: välj landet åt spelaren när kartan finns
    if (ny && s && !s.home && Object.keys(S()?.cities || {}).length) {
      const cid = ny.typ === 'kris' ? krisFor(ny.datum).cid : scenAv(ny.id)?.land;
      try {
        const g = A().globe, c = g.getCountry(cid);
        if (c && g.selectedId !== cid && !document.querySelector('.overlay.show')) { g.select(cid); g.onSelect(c); g.animateTo?.(c.centroid, 2.6, 1400); }
      } catch { /* kartan laddas */ }
    }
    // hemlandet och faktionen är valda: lägg hotet direkt, innan riket hunnit växa
    if (ny && s?.home && s.nation && s.stats && !$('#factionpick.show') && !nytt) {
      sessionStorage.removeItem(NY);
      const cid = ny.typ === 'kris' ? krisFor(ny.datum).cid : scenAv(ny.id)?.land;
      if (s.home !== cid) meddela(`\u{1F5FA}\u{FE0F} ${'SCENARIOT SPELAS FRÅN'} ${landNamn(cid, '')} – ${'DET HÄR BLEV ETT VANLIGT PARTI'}`, 6000);
      else {
        const r = skapa(ny, s);
        nytt = { s, r };
        try { A()?.recomputeNation?.(); } catch { /* */ }
        try { S()?.debug?.saveGame?.(); } catch { /* sparas ändå var 8:e sekund */ }
        ko.push({ html: introHtml(r, s), knappar: [{ t: 'STARTA', amber: true }] });
      }
    }
    if (nytt) {
      if (nytt.s !== s) nytt = null;
      else if (s.saveId) { st.p[s.saveId] = nytt.r; nytt = null; spara(); }
    }
    const r = nytt?.r || post();
    if (s && r) {
      let andrat = hotDag(s, r);
      if (aktiv(r)) andrat = (r.typ === 'kris' ? krisTick(s, r) : scenTick(s, r)) || andrat;
      if (andrat && !nytt) spara();
    }
    ritaBand(s, r);
    if ($('#mgora.show')) ritaAttGora(s, r);
    visaKo();
  }
  function scenTick(s, r) {
    const sc = scenAv(r.id);
    if (!sc) return false;
    const [nu, mal, , klar0] = sc.matare(s, r);
    const klar = klar0 ?? (nu >= mal);
    if (!klar && dag(s) < r.slutDag) return !!r.hall;   // r.hall ändras av mätaren
    const anvant = dag(s) - r.start;
    const n = klar ? stjFor(anvant, sc.dagar) : 0;
    r.slut = { dag: dag(s), stj: n };
    hotDag(s, r);   // hotet bort
    st.basta[sc.id] = Math.max(st.basta[sc.id] || 0, n);
    stat('scen_klar', { text: sc.id, stj: n });
    let gav = '';
    if (n) { try { const d = B()?.ge?.(sc.lon.map((x) => ({ ...x, dagar: x.dagar * n }))) || []; gav = d.length ? B().belopp(d) : ''; } catch { gav = ''; } }
    ko.push({ html: `<div class="ogband">\u{1F5FA}\u{FE0F} ${'SCENARIO'} · ${esc(sc.namn)}</div>
      <div class="logo" style="font-size:14px">${n ? 'MÅLET ÄR NÅTT' : 'TIDEN ÄR UTE'}</div>
      <div class="malstj">${stjarnor(n)}</div>
      <div class="ogtext" style="text-align:center">${n ? `${'PÅ'} ${anvant} ${'AV'} ${sc.dagar} ${'DAGAR'}` : esc(sc.matare(s, r)[2])}</div>
      ${gav ? `<div class="ogtext" style="text-align:center">${'BELÖNING'}: <b>+${esc(gav)}</b></div>` : ''}
      <div class="ogtext">${n === 3 ? 'BÄTTRE GÅR INTE. PROVA ETT ANNAT SCENARIO.' : 'SPELA IGEN FRÅN STARTSIDAN FÖR FLER STJÄRNOR. PARTIET FORTSÄTTER SOM VANLIGT.'}</div>`,
      knappar: [{ t: 'SPELA VIDARE', amber: true }] });
    return true;
  }
  function krisTick(s, r) {
    if (dag(s) < r.slutDag) return false;
    const p = krisPoang(s, r);
    r.slut = { dag: dag(s), stj: p.stj, poang: p.poang };
    hotDag(s, r);
    const fore = st.kris[r.datum]?.poang || 0;
    if (p.poang > fore) st.kris[r.datum] = { poang: p.poang, stj: p.stj, cid: r.cid };
    // gamla dagar behövs inte: behåll de 14 senaste
    for (const d of Object.keys(st.kris).sort().slice(0, -14)) delete st.kris[d];
    stat('kris_klar', { text: `${r.cid}:${r.hot}`, poang: p.poang, stj: p.stj });
    try { window.__imperiumGC?.vakt?.(); } catch { /* */ }
    const gc = !!window.__imperiumGC?.finns?.();
    ko.push({ html: `<div class="ogband">\u{1F525} ${'DAGENS KRIS'} · ${esc(r.datum)}</div>
      <div class="logo" style="font-size:14px">${esc(landNamn(r.cid, ''))}</div>
      <div class="krispoang">${tal(p.poang)} ${'POÄNG'}</div>
      <div class="malstj">${stjarnor(p.stj)}</div>
      <div class="krisdelar">${p.delar.map(([i, n, v, pt]) => `<div><span>${i} ${n}</span><span>${esc(v)}</span><b>${pt >= 0 ? '+' : ''}${tal(pt)}</b></div>`).join('')}</div>
      <div class="ogtext" style="text-align:center">${p.poang > fore ? (fore ? 'NYTT PERSONBÄSTA I DAG!' : 'DITT RESULTAT I DAG') : `${'DITT BÄSTA I DAG'}: ${tal(fore)}`}</div>
      <div class="ogtext" style="text-align:center">${'EN NY KRIS VÄNTAR I MORGON'}</div>`,
      knappar: [...(gc ? [{ t: '\u{1F3C6} TOPPLISTAN', gor: () => window.__imperiumGC?.visa?.() }] : []), { t: 'SPELA VIDARE', amber: true }] });
    return true;
  }

  // ---------- bandet under resursraden: målet, mätaren och tiden ----------
  function ritaBand(s, r) {
    let b = $('#scenband');
    const syns = s && r && aktiv(r) && $('#menu') && !$('#menu.show') && !$('#battle.show') && !$('#spaceview.show');
    if (!syns) { if (b) b.style.display = 'none'; return; }
    if (!b) {
      b = document.createElement('button');
      b.id = 'scenband';
      b.addEventListener('click', () => { const s2 = solo(), r2 = nytt?.r || post(); if (s2 && r2) kort(introHtml(r2, s2)); });
      document.body.appendChild(b);
    }
    const rb = $('#resbar')?.getBoundingClientRect();
    b.style.top = `${Math.round((rb && rb.height ? rb.bottom : 90) + 6)}px`;
    b.style.display = '';
    let h;
    if (r.typ === 'kris') {
      const gatt = dag(s) - r.start;
      h = `<b>\u{1F525} ${'DAGENS KRIS'}</b><span>${'DAG'} ${Math.min(KRIS_DAGAR, gatt)}/${KRIS_DAGAR} · ${tal(krisPoang(s, r).poang)} ${'POÄNG'}</span>${matarHtml(gatt, KRIS_DAGAR, '')}`;
    } else {
      const sc = scenAv(r.id);
      const [nu, mal, t] = sc.matare(s, r);
      h = `<b>${sc.ikon} ${esc(sc.namn)}</b><span>${esc(tidText(r, s))}</span>${matarHtml(nu, mal, t)}`;
    }
    if (b.dataset.h !== h) { b.innerHTML = h; b.dataset.h = h; }
  }

  // ---------- ATT GÖRA: scenariot överst ----------
  function ritaAttGora(s, r) {
    const w = $('#mgora .mgw');
    if (!w) return;
    let sek = $('#scensek');
    if (!s || !r) { sek?.remove(); return; }
    const mgh = w.querySelector('.mgh');
    if (!sek) { sek = document.createElement('div'); sek.id = 'scensek'; }
    if (mgh && sek.previousElementSibling !== mgh) mgh.after(sek);
    let h;
    if (r.typ === 'kris') {
      const k = krisFor(r.datum), hot = HOT.find((x) => x.id === r.hot), gatt = dag(s) - r.start;
      h = `<div class="malh">\u{1F525} ${'DAGENS KRIS'} <span>${esc(r.datum)}</span></div>
        <div class="malrad nu"><b>${esc(k.namn)} · ${hot.ikon} ${esc(hot.namn)}</b><span>${r.slut ? `${tal(r.slut.poang)} ${'POÄNG'}` : `${'DAG'} ${Math.min(KRIS_DAGAR, gatt)}/${KRIS_DAGAR}`}</span>
        <div class="maltext">${esc(hot.text)}</div>${r.slut ? '' : `<div class="maltext">${'POÄNG NU'}: ${tal(krisPoang(s, r).poang)}</div>${matarHtml(gatt, KRIS_DAGAR, '')}`}</div>`;
    } else {
      const sc = scenAv(r.id);
      const [nu, mal, t] = sc.matare(s, r);
      h = `<div class="malh">\u{1F5FA}\u{FE0F} ${'SCENARIO'} <span>${r.slut ? stjarnor(r.slut.stj) : esc(tidText(r, s))}</span></div>
        <div class="malrad ${r.slut ? 'klar' : 'nu'}"><b>${sc.ikon} ${esc(sc.namn)}</b><span>${r.slut ? (r.slut.stj ? '\u{2705}' : '\u{231B}') : ''}</span>
        <div class="maltext">${esc(sc.mal)}</div>${r.slut ? '' : matarHtml(nu, mal, t)}</div>`;
    }
    if (sek.dataset.h !== h) { sek.innerHTML = h; sek.dataset.h = h; }
  }

  // ---------- starta ett nytt parti ----------
  function starta(ny) {
    sessionStorage.setItem(NY, JSON.stringify(ny));
    $('#appscenlista')?.classList.remove('show');
    if ($('#menu.show')) { $('#btnSolo')?.click(); return; }
    // mitt i ett parti: spara det, och ladda om till ett nytt (som main.js reloadInto('new'))
    Promise.resolve(S()?.debug?.saveGame?.()).catch(() => {}).then(() => {
      try { sessionStorage.setItem(LOAD, 'new'); } catch { /* */ }
      location.reload();
    });
  }

  // ---------- startsidan: SCENARIER och DAGENS KRIS ----------
  function visaLista() {
    let ov = $('#appscenlista');
    if (!ov) { ov = document.createElement('div'); ov.id = 'appscenlista'; ov.className = 'overlay'; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="card ogin">
      <div class="logo" style="font-size:14px">\u{1F5FA}\u{FE0F} ${'SCENARIER'}</div>
      <div class="tagline">${'FÄRDIGA STARTLÄGEN MED ETT MÅL. NÅ DET FORT FÖR TRE STJÄRNOR.'}</div>
      <div class="scenlist">${SCEN.map((sc) => `<button class="scenval" data-id="${sc.id}">
        <b>${sc.ikon} ${esc(sc.namn)}</b><span class="malstj">${stjarnor(st.basta[sc.id] || 0)}</span>
        <small>${esc(landNamn(sc.land, sc.reserv))} · ${sc.dagar} ${'DAGAR'}</small>
        <i>${esc(sc.text)}</i><em>${'MÅL'}: ${esc(sc.mal)}</em></button>`).join('')}</div>
      <div class="ogkn"><button class="btn" data-x="1">${'STÄNG'}</button></div></div>`;
    ov.querySelector('[data-x]').addEventListener('click', () => ov.classList.remove('show'));
    ov.querySelectorAll('.scenval').forEach((b) => b.addEventListener('click', () => { stat('scen_knapp', { text: b.dataset.id }); starta({ typ: 'scen', id: b.dataset.id }); }));
    ov.classList.add('show');
    stat('scen_lista');
  }
  function visaKris() {
    const k = krisFor();
    const bast = st.kris[k.datum];
    const gc = !!window.__imperiumGC?.finns?.();
    kort(`<div class="ogband">\u{1F525} ${'DAGENS KRIS'} · ${esc(k.datum)}</div>
      <div class="logo" style="font-size:14px">${esc(k.namn)}</div>
      <div class="ogrubrik">${k.hot.ikon} ${esc(k.hot.namn)}</div><div class="ogtext">${esc(k.hot.text)}</div>
      <div class="ogtext">${'SAMMA KRIS FÖR ALLA I DAG. KLARA RIKET I 240 DAGAR – POÄNG FÖR BNP, STABILITET, LÅG ORO, ERÖVRADE LÄNDER OCH KASSAN.'}</div>
      ${bast ? `<div class="ogtext" style="text-align:center">${'DITT BÄSTA I DAG'}: <b>${tal(bast.poang)}</b> ${stjarnor(bast.stj)}</div>` : ''}`,
    [{ t: bast ? 'SPELA IGEN' : 'SPELA', amber: true, gor: () => { stat('kris_knapp'); starta({ typ: 'kris', datum: k.datum }); } },
      ...(gc ? [{ t: '\u{1F3C6} TOPPLISTAN', gor: () => window.__imperiumGC?.visa?.() }] : []),
      { t: 'STÄNG' }]);
  }
  function startsidan() {
    const kortEl = $('#menu .card');
    if (!kortEl) return setTimeout(startsidan, 300);
    let rad = $('#scenrad');
    if (!rad) {
      rad = document.createElement('div');
      rad.id = 'scenrad';
      rad.innerHTML = `<button class="btn" id="btnScen">\u{1F5FA}\u{FE0F} ${'SCENARIER'}</button><button class="btn" id="btnKris">\u{1F525} ${'DAGENS KRIS'}</button>`;
      rad.querySelector('#btnScen').addEventListener('click', visaLista);
      rad.querySelector('#btnKris').addEventListener('click', visaKris);
      const efter = $('#btnKampanj') || $('#btnSolo');
      if (!efter) return setTimeout(startsidan, 300);
      efter.after(rad);
    }
    const bast = st.kris[idag()];
    const t = `\u{1F525} ${'DAGENS KRIS'}${bast ? ` \u{2713} ${tal(bast.poang)}` : ''}`;
    const kb = $('#btnKris');
    if (kb && kb.dataset.t !== t) { kb.innerHTML = t; kb.dataset.t = t; }
  }
  setTimeout(startsidan, 400);   // efter mal.js, så att KAMPANJ står först
  setInterval(() => { if ($('#menu.show')) startsidan(); }, 1000);
  setInterval(tick, 1000);
  window.__scenario = { las: () => st, tick, SCEN, HOT, krisFor, krisPoang, visaKris, visaLista, starta,
    imorgon: () => { const d = new Date(); d.setDate(d.getDate() + 1); return krisFor(datumAv(d)); },
    // notisen dag 2: öppna dagens kris när startsidan syns
    oppnaKris: () => { const f = () => ($('#menu.show') ? visaKris() : setTimeout(f, 800)); setTimeout(f, 600); },
    nollstall: () => { st = { p: {}, basta: {}, kris: {} }; spara(); } };   // provkörningen
})();
