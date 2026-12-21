// RIKETS MÅL OCH KAMPANJEN i appen (apprapporten 17 dec), ovanpå webbspelet utan att ändra det:
//   • s3 MÅL ATT STRÄVA MOT: fyra mål i varje parti – ENA NORDEN, BLI VÄRLDENS RIKASTE, NÅ MÅNEN och ERÖVRA DIN
//     KONTINENT – med en mätare och en belöning som ges direkt när målet nås. De visas överst i ATT GÖRA, och
//     startsidan visar det närmaste målet under FORTSÄTT.
//   • s1 KAMPANJEN «FÖRSTA IMPERIET»: fem uppdrag i Norden (Sverige och en lag, tre förband, Danmark, håll
//     Danmark, ena Norden) med 1–3 stjärnor efter hur snabbt de klaras och startpengar för varje. Startas med
//     knappen 🎖️ KAMPANJ på startsidan och hör till det partiet.
// Allt sparas i telefonen per parti (saveId), inte i sparfilen: localStorage imperium.app.mal.
// 12-21 (apprapporten imperium-guide):
//   • malfix: BLI VÄRLDENS RIKASTE var klart direkt för USA (BNP:n är redan 29 000 mdr $). Ett rike som börjar nära
//     USA:s BNP ska i stället fördubbla sin egen (startvärdet sparas per parti: p.bnp0).
//   • a8: belöningen ges när spelaren trycker OK och flyger till resursraden (notiser.js flyg, som sviten), och
//     kampanjens stjärnor tänds en i taget. Kort som väntar sparas (p.ej), så att ingen belöning går förlorad.
//   • a9: ATT GÖRA får RIKETS MÅL innan rutan hinner visas (rutan hoppade när målen kom en sekund senare).
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const A = () => window.__imperium;
  const B = () => window.__appBelon;
  const solo = () => (S()?.mode === 'solo' ? S()?.solo : null);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const NYCKEL = 'imperium.app.mal';
  const NY_KAMPANJ = 'imperium.app.kampanjny';   // sessionStorage: nästa nya parti är kampanjen
  let st = {};
  try { st = JSON.parse(localStorage.getItem(NYCKEL) || '{}') || {}; } catch { st = {}; }
  st.p ||= {};
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch { /* fullt */ } };
  const stat = (h, f) => { try { B()?.stat?.('h', h, f); } catch { /* */ } };

  // ---------- kontinenterna (ISO alpha-2) ----------
  const KONT = {
    EUROPA: 'AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT XK LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM UA VA',
    ASIEN: 'AE AF AM AZ BD BH BN BT CN GE ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE',
    AFRIKA: 'AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RW SC SD SL SN SO SS ST SZ TD TG TN TZ UG ZA ZM ZW',
    NORDAMERIKA: 'AG BS BB BZ CA CR CU DM DO GD GL GT HN HT JM KN LC MX NI PA PR SV TT US VC',
    SYDAMERIKA: 'AR BO BR CL CO EC FK GF GY PE PY SR UY VE',
    OCEANIEN: 'AU FJ NZ PG SB VU NC KI WS TO FM MH PW NR TV',
  };
  const KONT_NAMN = { EUROPA: 'EUROPA', ASIEN: 'ASIEN', AFRIKA: 'AFRIKA', NORDAMERIKA: 'NORDAMERIKA', SYDAMERIKA: 'SYDAMERIKA', OCEANIEN: 'OCEANIEN' };
  const kontAv = {};
  for (const [k, l] of Object.entries(KONT)) for (const a2 of l.split(' ')) kontAv[a2] = k;
  const NORDEN = ['752', '578', '208', '246', '352'];   // Sverige, Norge, Danmark, Finland, Island

  // ---------- vad riket har ----------
  const egna = (s) => Object.keys(s?.claims || {}).filter((c) => !s.partial?.[c]);
  const forband = (s) => (s.army?.units?.length || 0) + Object.values(s.garrisons || {}).reduce((a, g) => a + (g?.length || 0), 0);
  const dag = (s) => s?.clock?.day || 0;
  const RIKAST = 2.9e13;   // USA:s BNP 2024 i dollar – världens största ekonomi
  // målet för just det här partiet: USA:s BNP, eller dubbla den egna för ett rike som redan är (nästan) lika rikt
  const rikMal = (p) => (p?.bnp0 >= RIKAST * 0.8 ? p.bnp0 * 2 : RIKAST);
  const mdr = (v) => Math.round(v / 1e9).toLocaleString('sv-SE');
  let bnpCache = { t: 0, v: 0 };
  function bnp() {
    if (performance.now() - bnpCache.t < 5000) return bnpCache.v;
    let v = 0;
    try { v = A()?.myIndicators?.()?.gdp || 0; } catch { v = 0; }
    bnpCache = { t: performance.now(), v };
    return v;
  }
  const rymdNiva = () => { try { return A()?.space?.ctx?.()?.research?.space || 0; } catch { return 0; } };
  function kontinent(s) {
    const facts = S()?.facts || {};
    const k = kontAv[facts[s.home]?.a2];
    if (!k) return null;
    const alla = Object.keys(facts).filter((c) => kontAv[facts[c]?.a2] === k);
    const mina = new Set(egna(s));
    return { k, alla: alla.length, mina: alla.filter((c) => mina.has(c)).length };
  }

  // ---------- s3: målen ----------
  // matare(s) → [nu, mål, text]; belöningen i dagar av rikets inkomst (app.js ge)
  const MAL = [
    { id: 'norden', ikon: '\u{1F1F8}\u{1F1EA}', namn: 'ENA NORDEN', text: 'SVERIGE, NORGE, DANMARK, FINLAND OCH ISLAND I DITT RIKE',
      matare: (s) => { const m = new Set(egna(s)); const n = NORDEN.filter((c) => m.has(c)).length; return [n, 5, `${n}/5 LÄNDER`]; },
      lon: [{ typ: 'pengar', dagar: 30 }, { typ: 'pp', dagar: 20 }] },
    { id: 'rikast', ikon: '\u{1F4B0}', namn: 'BLI VÄRLDENS RIKASTE', text: 'EN BNP STÖRRE ÄN USA:S I DAG (29 000 MDR $)',
      text2: (p) => `${'DU ÄR REDAN VÄRLDENS RIKASTE – FÖRDUBBLA DIN BNP'} (${mdr(rikMal(p))} ${'MDR $'})`,
      matare: (s, p) => { const v = bnp(), m = rikMal(p); return [Math.min(v, m), m, `${mdr(v)} / ${mdr(m)} ${'MDR $'}`]; },
      lon: [{ typ: 'pengar', dagar: 60 }, { typ: 'rp', dagar: 30 }] },
    { id: 'manen', ikon: '\u{1F315}', namn: 'NÅ MÅNEN', text: 'FORSKA FRAM RYMDEN V OCH LANDA PÅ MÅNEN',
      matare: (s) => { const land = !!s.space?.bodies?.moon?.landed; const n = Math.min(5, rymdNiva()) + (land ? 1 : 0); return [n, 6, land ? 'LANDAT' : `RYMDEN ${Math.min(5, rymdNiva())}/5`]; },
      lon: [{ typ: 'rp', dagar: 40 }, { typ: 'pengar', dagar: 20 }] },
    { id: 'kontinent', ikon: '\u{1F30D}', namn: 'ERÖVRA DIN KONTINENT', text: '',
      matare: (s) => { const k = kontinent(s); return k ? [k.mina, k.alla, `${k.mina}/${k.alla} I ${KONT_NAMN[k.k]}`] : [0, 1, '-']; },
      lon: [{ typ: 'pengar', dagar: 120 }, { typ: 'pp', dagar: 40 }, { typ: 'man', dagar: 30 }] },
  ];

  // ---------- s1: kampanjen FÖRSTA IMPERIET ----------
  // tre stjärnor inom `snabb` dagar från att uppdraget började, två inom dubbla tiden, annars en
  const UPPDRAG = [
    { id: 'k1', namn: 'ETT NYTT STYRE', text: 'GÖR SVERIGE TILL DITT HEMLAND OCH ANTA EN LAG UNDER ⚖️ LAGAR', snabb: 10,
      matare: (s) => { const n = (s.home === '752' ? 1 : 0) + ((s.lawLog || []).length ? 1 : 0); return [n, 2, s.home !== '752' ? 'VÄLJ SVERIGE' : n < 2 ? 'ANTA EN LAG' : 'KLART']; },
      lon: [{ typ: 'pengar', dagar: 10 }] },
    { id: 'k2', namn: 'RUSTA UPP', text: 'BYGG TRE FÖRBAND I ⚔️ ARMÉN', snabb: 20,
      matare: (s, k) => { const n = Math.max(0, forband(s) - (k.bas ?? forband(s))); return [Math.min(3, n), 3, `${Math.min(3, n)}/3 FÖRBAND`]; },
      lon: [{ typ: 'pengar', dagar: 15 }, { typ: 'man', dagar: 10 }] },
    { id: 'k3', namn: 'ÖVER SUNDET', text: 'TA DANMARK: RÄTTFÄRDIGA ETT KRIG OCH ANFALL', snabb: 40,
      matare: (s) => { const ja = egna(s).includes('208'); return [ja ? 1 : 0, 1, ja ? 'DANMARK ÄR DITT' : 'DANMARK ÄR FRITT']; },
      lon: [{ typ: 'pengar', dagar: 20 }, { typ: 'pp', dagar: 10 }] },
    { id: 'k4', namn: 'HÅLL STRANDHUGGET', text: 'HÅLL DANMARK I 60 DAGAR – BYGG UT LANDET SÅ GÅR INTEGRATIONEN FORTARE', snabb: 75,
      matare: (s, k) => {
        if (!egna(s).includes('208')) { k.hall = null; return [0, 60, 'TA TILLBAKA DANMARK']; }
        k.hall ??= dag(s);
        const n = Math.min(60, dag(s) - k.hall);
        return [n, 60, `${n}/60 DAGAR`];
      },
      lon: [{ typ: 'pengar', dagar: 20 }, { typ: 'rp', dagar: 15 }] },
    { id: 'k5', namn: 'ENA NORDEN', text: 'SVERIGE, NORGE, DANMARK, FINLAND OCH ISLAND I ETT RIKE', snabb: 300,
      matare: (s, k, p) => MAL[0].matare(s, p),
      lon: [{ typ: 'pengar', dagar: 60 }, { typ: 'pp', dagar: 30 }] },
  ];
  const stjarnor = (n) => '\u{2B50}'.repeat(n) + '\u{2606}'.repeat(3 - n);

  // ---------- partiet ----------
  const parti = () => {
    const s = solo();
    if (!s?.home || !s.saveId) return null;
    return (st.p[s.saveId] ||= { mal: {}, kampanj: null });
  };

  // ---------- korten när något nås ----------
  // p.ej = [{ t: 'mal', id } | { t: 'k', id, stj, steg, alla }]: korten som väntar på att visas (sparas). Belöningen
  // ges först när spelaren trycker OK, och flyger då från knappen till resursraden (a8).
  const lugnt = () => !S()?.battle && !document.documentElement.classList.contains('gaktiv') && !document.documentElement.classList.contains('sverovrar')
    && !document.querySelector('.overlay.show, #battle.show, #nation.show, #eventovl.show, #msheet.show, #appmeny.oppen, #mgora.show');
  // stjärnorna tänds en i taget (mal.css .stj)
  const stjHtml = (n, stor) => `<div class="malstj${stor ? ' stor' : ''}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'pa' : 'av'}" style="animation-delay:${(0.45 + i * 0.4).toFixed(2)}s">${i < n ? '\u{2B50}' : '\u{2606}'}</i>`).join('')}</div>`;
  function kortet(e, s, p) {
    if (e.t === 'mal') {
      const m = MAL.find((x) => x.id === e.id);
      if (!m) return null;
      const v = belopp(m.lon);
      return { lon: m.lon, html: `<div class="ogband">\u{1F3AF} ${'MÅLET ÄR NÅTT'}</div><div class="logo" style="font-size:14px">${m.ikon} ${esc(m.namn)}</div>
        ${v ? `<div class="ogtext" style="text-align:center">${'BELÖNING'}: <b>+${esc(v)}</b></div>` : ''}` };
    }
    const u = UPPDRAG.find((x) => x.id === e.id);
    if (!u) return null;
    const v = belopp(u.lon);
    const nasta = UPPDRAG[e.steg];
    return { lon: u.lon, html: `<div class="ogband">\u{1F396}\u{FE0F} ${'FÖRSTA IMPERIET'} · ${'UPPDRAG'} ${e.steg}/5</div>
      <div class="logo" style="font-size:14px">${esc(u.namn)}</div>
      ${stjHtml(e.stj, true)}
      ${v ? `<div class="ogtext" style="text-align:center">${'STARTPENGAR'}: <b>+${esc(v)}</b></div>` : ''}
      ${nasta ? `<div class="ogrubrik">${'NÄSTA UPPDRAG'}: ${esc(nasta.namn)}</div><div class="ogtext">${esc(nasta.text)}</div>`
        : `<div class="ogrubrik">${'KAMPANJEN ÄR KLAR'}:</div>${stjHtml(e.alla || 1)}<div class="ogtext">${'NORDEN ÄR ETT RIKE. NU ÄR RESTEN AV VÄRLDEN DIN.'}</div>`}` };
  }
  let visas = null;
  function visaKo() {
    const s = solo(), p = parti();
    if (visas || !p?.ej?.length || !lugnt()) return;
    const e = p.ej[0];
    const k = kortet(e, s, p);
    if (!k) { p.ej.shift(); spara(); return; }
    let ov = $('#appmal');
    if (!ov) { ov = document.createElement('div'); ov.id = 'appmal'; ov.className = 'overlay'; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="card ogin">${k.html}<div class="ogkn"><button class="btn amber">OK</button></div></div>`;
    visas = e;
    ov.querySelector('.btn').addEventListener('click', (ev) => {
      const i = p.ej.indexOf(e);
      if (i >= 0) p.ej.splice(i, 1);
      spara();
      // belöningen nu: mynten flyger från OK till resursraden och siffran räknar upp
      let d = [];
      try { d = B()?.ge?.(k.lon) || []; } catch { d = []; }
      if (d.length) { try { window.__notiser?.flyg?.(ev.currentTarget, d); } catch { /* bara utan animation */ } }
      ov.classList.remove('show');
      visas = null;
    }, { once: true });
    ov.classList.add('show');
  }
  const belopp = (lon) => { try { return B()?.belopp?.(B()?.varde?.(lon) || []) || ''; } catch { return ''; } };

  // ---------- varje sekund: räkna, belöna, spara ----------
  function kampanjStart(s, p) {
    p.kampanj = { start: dag(s), steg: 0, klar: [], bas: null };
    stat('kampanj_start');
  }
  function tick() {
    const s = solo();
    // ett nytt parti från knappen KAMPANJ: välj Sverige åt spelaren när kartan finns
    if (sessionStorage.getItem(NY_KAMPANJ) === '1' && s && !s.home && Object.keys(S()?.cities || {}).length) {
      try {
        const g = A().globe, c = g.getCountry('752');
        if (c && g.selectedId !== '752' && !document.querySelector('.overlay.show')) {
          g.select('752'); g.onSelect(c);
          // a5: rakt till Sverige, ovanför landsrutan (kamera.js räknar bort rutans höjd)
          if (window.__kamera?.tillLand) window.__kamera.tillLand('752', 2.6, 1400); else g.animateTo?.(c.centroid, 2.6, 1400);
        }
      } catch { /* kartan laddas */ }
    }
    const p = parti();
    if (!p) return visaKo();
    if (sessionStorage.getItem(NY_KAMPANJ) === '1') {
      sessionStorage.removeItem(NY_KAMPANJ);
      if (s.home !== '752') B()?.meddela?.(`\u{1F396}\u{FE0F} ${'KAMPANJEN SPELAS FRÅN SVERIGE – DET HÄR PARTIET FÅR RIKETS MÅL'}`, 5000);
      else if (!p.kampanj) kampanjStart(s, p);
    }
    let andrat = false;
    // malfix: rikets BNP när partiet började (ett parti som redan pågick när rättningen kom: USA fördubblar)
    if (p.bnp0 == null) {
      const v = bnp();
      if (v > 0 && (dag(s) <= 30 || s.home === '840')) { p.bnp0 = v; andrat = true; }
      else if (v > 0) { p.bnp0 = 0; andrat = true; }
    }
    p.ej ||= [];
    // målen
    for (const m of MAL) {
      if (p.mal[m.id]) continue;
      if (m.id === 'rikast' && p.bnp0 == null) continue;   // (målet räknas först när startvärdet finns)
      const [nu, mal] = m.matare(s, p);
      if (nu >= mal && mal > 0) {
        p.mal[m.id] = dag(s);
        p.ej.push({ t: 'mal', id: m.id });
        andrat = true;
        stat('mal_klart', { text: m.id });
      }
    }
    // kampanjen
    const k = p.kampanj;
    if (k && k.steg < UPPDRAG.length) {
      const u = UPPDRAG[k.steg];
      if (u.id === 'k2' && k.bas == null) { k.bas = forband(s); andrat = true; }
      const [nu, mal] = u.matare(s, k, p);
      if (nu >= mal) {
        const dagar = dag(s) - (k.sedan ?? k.start);
        const n = dagar <= u.snabb ? 3 : dagar <= u.snabb * 2 ? 2 : 1;
        k.klar.push({ id: u.id, dag: dag(s), stj: n });
        k.steg++;
        k.sedan = dag(s);
        k.bas = null;
        andrat = true;
        stat('kampanj_uppdrag', { text: u.id, plats: u.id, stj: n });
        stat('kampanj_' + u.id, { stj: n });   // p3: ett eget steg per uppdrag, så att tratten ser hur långt spelarna kommer
        p.ej.push({ t: 'k', id: u.id, stj: n, steg: k.steg, alla: Math.round(k.klar.reduce((a, x) => a + x.stj, 0) / 5) });
      }
    }
    // startsidan: det närmaste målet
    const sum = sammanfattning(s, p);
    if (sum !== st.sum?.text || s.saveId !== st.sum?.id) { st.sum = { id: s.saveId, text: sum }; andrat = true; }
    if (andrat) spara();
    if ($('#mgora.show')) ritaAttGora();
    visaKo();
  }
  function sammanfattning(s, p) {
    const k = p.kampanj;
    if (k && k.steg < UPPDRAG.length) { const u = UPPDRAG[k.steg]; return `\u{1F396}\u{FE0F} ${'UPPDRAG'} ${k.steg + 1}/5: ${u.namn} · ${u.matare(s, k, p)[2]}`; }
    let bast = null;
    for (const m of MAL) {
      if (p.mal[m.id]) continue;
      const [nu, mal, t] = m.matare(s, p);
      const andel = mal ? nu / mal : 0;
      if (!bast || andel > bast.andel) bast = { andel, text: `\u{1F3AF} ${m.namn} · ${t}` };
    }
    return bast?.text || `\u{1F3AF} ${'ALLA MÅL NÅDDA'}`;
  }

  // ---------- ATT GÖRA: kampanjen och målen överst ----------
  const matarHtml = (nu, mal) => `<div class="malbar"><i style="width:${Math.max(2, Math.min(100, (nu / (mal || 1)) * 100)).toFixed(1)}%"></i></div>`;
  function ritaAttGora() {
    const w = $('#mgora .mgw');
    const s = solo(), p = parti();
    if (!w) return;
    let sek = $('#malsek');
    if (!s || !p) { sek?.remove(); return; }
    if (!sek) { sek = document.createElement('div'); sek.id = 'malsek'; w.querySelector('.mgh')?.after(sek); }
    let h = '';
    const k = p.kampanj;
    if (k) {
      h += `<div class="malh">\u{1F396}\u{FE0F} ${'FÖRSTA IMPERIET'} <span>${k.klar.length}/5</span></div>`;
      UPPDRAG.forEach((u, i) => {
        const klar = k.klar.find((x) => x.id === u.id);
        if (klar) { h += `<div class="malrad klar"><b>${i + 1}. ${esc(u.namn)}</b><span class="malstj">${stjarnor(klar.stj)}</span></div>`; return; }
        if (i !== k.steg) { h += `<div class="malrad las"><b>${i + 1}. ${esc(u.namn)}</b><span>\u{1F512}</span></div>`; return; }
        const [nu, mal, t] = u.matare(s, k, p);
        h += `<div class="malrad nu"><b>${i + 1}. ${esc(u.namn)}</b><span>${esc(t)}</span><div class="maltext">${esc(u.text)}</div>${matarHtml(nu, mal)}</div>`;
      });
    }
    h += `<div class="malh">\u{1F3AF} ${'RIKETS MÅL'} <span>${MAL.filter((m) => p.mal[m.id]).length}/${MAL.length}</span></div>`;
    for (const m of MAL) {
      const [nu, mal, t] = m.matare(s, p);
      const klar = !!p.mal[m.id];
      const text = m.id === 'kontinent' ? `${'ALLA LÄNDER PÅ DIN KONTINENT'}` : m.text2 && rikMal(p) !== RIKAST ? m.text2(p) : m.text;
      h += `<div class="malrad ${klar ? 'klar' : ''}"><b>${m.ikon} ${esc(m.namn)}</b><span>${klar ? '\u{2705}' : esc(t)}</span>
        ${klar ? '' : `<div class="maltext">${esc(text)} · ${'BELÖNING'}: ${esc(belopp(m.lon))}</div>${matarHtml(nu, mal)}`}</div>`;
    }
    if (sek.dataset.h !== h) { sek.innerHTML = h; sek.dataset.h = h; }
  }
  // a9: målen ritas i samma ögonblick som ATT GÖRA öppnas (före första bildrutan), inte upp till en sekund senare
  const vaktaGora = () => {
    const g = $('#mgora');
    if (!g) return void setTimeout(vaktaGora, 300);
    new MutationObserver(() => { if (g.classList.contains('show')) ritaAttGora(); }).observe(g, { attributes: true, attributeFilter: ['class'] });
  };
  vaktaGora();

  // ---------- startsidan: KAMPANJ-knappen och det närmaste målet ----------
  function startsidan() {
    const kort = $('#menu .card');
    if (!kort) return setTimeout(startsidan, 300);
    if (!$('#btnKampanj')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = 'btnKampanj';
      b.innerHTML = `\u{1F396}\u{FE0F} ${'KAMPANJ: FÖRSTA IMPERIET'}`;
      b.addEventListener('click', () => {
        sessionStorage.setItem(NY_KAMPANJ, '1');
        stat('kampanj_knapp');
        $('#btnSolo')?.click();
      });
      $('#btnSolo')?.after(b);
    }
    let rad = $('#malmeny');
    if (!rad) { rad = document.createElement('div'); rad.id = 'malmeny'; $('#btnContinue')?.after(rad); }
    const syns = $('#btnContinue') && $('#btnContinue').style.display !== 'none';
    rad.textContent = syns && st.sum?.text ? st.sum.text : '';
  }
  startsidan();
  setInterval(() => { if ($('#menu.show')) startsidan(); }, 1000);

  setInterval(tick, 1000);
  window.__mal = { las: () => st, tick, MAL, UPPDRAG, parti, rikMal, nollstall: () => { st = { p: {} }; spara(); } };   // provkörningen
})();
