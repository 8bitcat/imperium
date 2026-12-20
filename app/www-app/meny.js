// MENYERNA I APPEN (Carl 12-09: «jättebra menysystem lägg det till ios appen»). Förslaget och den klickbara skissen:
// https://claude.ai/artifact/6Sh2ns8U886iBSwi5irkRa. Webbspelet v4 ändras inte – allt här lägger sig ovanpå det:
//   • FASTA KNAPPAR till vänster: KARTAN, ATT GÖRA, RIKET, FORSKNING, ARMÉN och MER, med en siffra när något väntar.
//   • ATT GÖRA samlar det som väntar på ett beslut (lagförslag, lediga forskningsplatser, underskott, tom kassa, val,
//     krig, tomma ministerposter, politisk makt som ligger oanvänd). Varje kort leder direkt dit beslutet fattas.
//   • RIKET (förr NATION) visar webbens 15 flikar i fem grupper: POLITIK, EKONOMI, SAMHÄLLE, VÄRLDEN och LÄGET.
//     Gruppen minns sin senaste underflik. Forskningen har en egen knapp.
//   • ETT SÄTT ATT BESLUTA: webbens val visar vad de gör först när musen hovrar (mouseenter → #natpreview), och det
//     finns ingen mus på en telefon. Här ger ett tryck på ett val en platta nedifrån med det hovringen skulle ha visat:
//     kostnad, effekter och varför det är låst. Sedan ANTA (eller FORSKA, BYGG …) eller AVBRYT. En lag antas direkt
//     från plattan (webbens andra steg, GODKÄNN LAGEN, trycks av plattan). Låsta knappar (disabled, skälet bara i title)
//     får också en platta som säger varför.
//   • FORSKNINGEN visas som ett träd: en rad per gren som går att skrolla i sidled, nivåerna färgade efter läge (klar,
//     pågår, i kö, går att forska, låst), CIVIL/MILITÄR att välja mellan och kön med sina platser överst.
// Måste köras före webbspelets moduler (build.mjs lägger den som vanligt skript före app.js): hovringarna fångas när
// main.js lägger dem (addEventListener), så att plattan kan visa samma sak.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;

  // ---------- hovringarna: vilka element har en förhandsvisning ----------
  const HOV = new WeakMap();
  const lagg = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (typ, fn, o) {
    if (typ === 'mouseenter' && fn && this instanceof Element) {
      const a = HOV.get(this);
      if (a) a.push(fn); else HOV.set(this, [fn]);
    }
    return lagg.call(this, typ, fn, o);
  };

  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const API = () => window.__imperium || {};
  const solo = () => S()?.solo;
  const syns = (el) => !!el && el.classList.contains('show');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const tal = (v) => Math.round(v).toLocaleString(window.IM_LOCALE || 'sv-SE');

  // ---------- RIKETs grupper (webbens flikar, data-tab) ----------
  const GRUPPER = [
    { id: 'politik', namn: 'POLITIK', flikar: [['lagar', 'LAGAR'], ['ideologi', 'IDEOLOGI'], ['kabinett', 'KABINETT'], ['myndigheter', 'MYNDIGHETER']] },
    { id: 'ekonomi', namn: 'EKONOMI', flikar: [['budget', 'BUDGET'], ['banken', 'BANKEN']] },
    { id: 'samhalle', namn: 'SAMHÄLLE', flikar: [['brott', 'BROTT & STRAFF'], ['media', 'MEDIA'], ['sociala', 'SOCIALA MEDIER']] },
    { id: 'varlden', namn: 'VÄRLDEN', flikar: [['block', 'BLOCK'], ['landet', 'LANDET']] },
    { id: 'laget', namn: 'LÄGET', flikar: [['oversikt', 'ÖVERSIKT'], ['statistik', 'STATISTIK'], ['modifierare', 'MODIFIERARE']] },
  ];
  const GRUPP_AV = {};
  for (const g of GRUPPER) for (const [f] of g.flikar) GRUPP_AV[f] = g.id;
  const senast = {};   // grupp → senaste flik
  let armen = false;   // ARMÉN är vald (översikten, skrollad till armén)
  let gora = false;    // ATT GÖRA är öppen

  const iSpel = () => {
    const s = solo();
    if (!s?.nation || !s.home) return false;
    if (syns($('#menu')) || syns($('#battle')) || syns($('#chooser'))) return false;
    return $('#topbar')?.style.display !== 'none';
  };
  const flik = () => $('#nation')?.dataset.tab || 'oversikt';
  const riketOppet = () => syns($('#nation'));

  function oppnaFlik(tab) {
    stangGora();
    if (!riketOppet()) $('#nationbtn')?.click();
    if (!riketOppet()) return false;
    const knapp = $(`.nattab[data-tab="${tab}"]`);
    if (knapp && flik() !== tab) knapp.click();
    if (GRUPP_AV[tab]) senast[GRUPP_AV[tab]] = tab;
    if (tab !== 'oversikt') armen = false;
    rita();
    return true;
  }
  function stangRiket() { if (riketOppet()) $('#natclose')?.click(); }

  // ---------- ATT GÖRA ----------
  function uppgifter() {
    const st = S(), s = solo();
    if (!s?.nation) return [];
    const L = [];
    const dag = s.clock?.day || 0;
    if (st.pendingLaw) L.push({ ikon: '\u{2696}\u{FE0F}', t: 'ETT LAGFÖRSLAG VÄNTAR', d: 'ANTA DET ELLER DRA TILLBAKA DET', go: () => oppnaFlik('lagar'), viktig: true });
    // pengarna
    let perDag = null;
    try { perDag = API().moneyPerDay?.(); } catch { /* inget parti */ }
    if ((s.res?.money ?? 0) < 0) L.push({ ikon: '\u{1F3E6}', t: 'STATSKASSAN ÄR TOM', d: 'STATEN LEVER PÅ KREDIT – SE ÖVER LÅNEN I BANKEN', go: () => oppnaFlik('banken'), viktig: true });
    else if (perDag != null && perDag < 0) L.push({ ikon: '\u{1F4B8}', t: 'UNDERSKOTT VARJE DAG', d: 'BUDGETEN GÅR BACK – HÖJ SKATTERNA ELLER SKÄR NER', go: () => oppnaFlik('budget'), viktig: true });
    // forskningen
    const ledig = ledigaPlatser();
    if (ledig > 0) L.push({ ikon: '\u{1F52C}', t: ledig === 1 ? 'EN FORSKNINGSPLATS ÄR LEDIG' : `${ledig} FORSKNINGSPLATSER ÄR LEDIGA`, d: `DU HAR ${tal(s.res?.rp || 0)} \u{1F52C} ATT LÄGGA`, go: () => oppnaFlik('forskning'), viktig: true });
    // kriget
    const krig = Object.keys(s.wars || {}).length;
    if (krig) L.push({ ikon: '\u{2694}\u{FE0F}', t: krig === 1 ? 'DU ÄR I KRIG' : `DU ÄR I ${krig} KRIG`, d: 'FÖLJ FRONTEN PÅ KARTAN', go: () => { stangGora(); stangRiket(); }, viktig: true });
    // valet
    const P = s.poll;
    if (P?.next != null && P.next - dag <= 30 && P.next >= dag) L.push({ ikon: '\u{1F5F3}\u{FE0F}', t: `VAL OM ${Math.max(0, P.next - dag)} DAGAR`, d: `REGERINGEN HAR ${Math.round(P.gov ?? 0)} % I MÄTNINGARNA`, go: () => oppnaFlik('oversikt'), viktig: true });
    // kabinettet: tomma poster
    const kab = s.nation.cabinet;
    if (kab && typeof kab === 'object') {
      const tomma = Object.values(kab).filter((m) => !m).length;
      if (tomma) L.push({ ikon: '\u{1F454}', t: tomma === 1 ? 'EN MINISTERPOST ÄR TOM' : `${tomma} MINISTERPOSTER ÄR TOMMA`, d: 'UTSE NÅGON I KABINETTET', go: () => oppnaFlik('kabinett'), viktig: true });
    }
    // missnöje
    const stab = s.stats?.stability?.total;
    if (stab != null && stab < 0) L.push({ ikon: '\u{1F525}', t: 'OROLIGT I LANDET', d: 'STABILITETEN ÄR NEGATIV – SE VAD SOM DRAR NER DEN', go: () => oppnaFlik('oversikt'), viktig: true });
    // det som inte brådskar
    if ((s.res?.pp || 0) >= 60) L.push({ ikon: '\u{1F4DC}', t: `${tal(s.res.pp)} \u{2696}\u{FE0F} LIGGER OANVÄNDA`, d: 'POLITISK MAKT ATT LÄGGA PÅ LAGAR OCH BESLUT', go: () => oppnaFlik('lagar') });
    if (s.army && !(s.buildQueue || []).length && (s.res?.money || 0) > 0) L.push({ ikon: '\u{1FA96}', t: 'INGA FÖRBAND BYGGS', d: 'ARMÉN VÄXER INTE – BYGG NYA FÖRBAND', go: () => oppnaArmen() });
    return L;
  }
  function ledigaPlatser() {
    const s = solo();
    if (!s?.nation) return 0;
    const platser = 1 + Math.floor(Math.max(0, s.stats?.research?.raw ?? 0) / 80);   // main.js researchSlots()
    return Math.max(0, platser - (s.researchQueue || []).length);
  }
  function oppnaGora() {
    stangRiket();
    gora = true;
    ritaGora();
    $('#mgora').classList.add('show');
    rita();
  }
  function stangGora() {
    if (!gora) return;
    gora = false;
    $('#mgora')?.classList.remove('show');
    rita();
  }
  function ritaGora() {
    const L = uppgifter();
    const box = $('#mgoralista');
    box.innerHTML = L.length ? '' : '<div class="mtom">\u{2705} INGET VÄNTAR PÅ DIG JUST NU – LÅT TIDEN GÅ ELLER BYGG VIDARE PÅ RIKET</div>';
    L.forEach((u, i) => {
      const b = document.createElement('button');
      b.className = 'mkort' + (u.viktig ? ' viktig' : '');
      b.innerHTML = `<span class="mki">${u.ikon}</span><span class="mkt"><b>${esc(u.t)}</b><small>${esc(u.d)}</small></span><span class="mkp">\u{203A}</span>`;
      b.addEventListener('click', () => L[i].go());
      box.appendChild(b);
    });
  }

  // ---------- ARMÉN ----------
  function oppnaArmen() {
    if (!oppnaFlik('oversikt')) return;
    armen = true;
    rita();
    setTimeout(() => {
      const g = $('#natbody .armybuild')?.closest('.natgroup');
      if (g) $('#natbody').scrollTop = g.offsetTop - $('#natbody').offsetTop - 4;
    }, 60);
  }

  // ---------- de fasta knapparna ----------
  function byggRail() {
    const r = document.createElement('nav');
    r.id = 'mrail';
    r.innerHTML = `<button data-v="kartan"><span class="mi">\u{1F30D}</span><span class="ml">KARTAN</span></button>
      <button data-v="gora"><span class="mi">\u{1F4CB}</span><span class="ml">ATT GÖRA</span><span class="mb" hidden></span></button>
      <button data-v="riket"><span class="mi">\u{1F3DB}\u{FE0F}</span><span class="ml">RIKET</span></button>
      <button data-v="forsk"><span class="mi">\u{1F52C}</span><span class="ml">FORSKNING</span><span class="mb" hidden></span></button>
      <button data-v="armen"><span class="mi">\u{2694}\u{FE0F}</span><span class="ml">ARMÉN</span></button>
      <button data-v="rymden"><span class="mi">\u{1F680}</span><span class="ml">RYMDEN</span></button>
      <button data-v="mer"><span class="mi">\u{2630}</span><span class="ml">MER</span></button>`;
    document.body.appendChild(r);
    // 1.6: NYTT på RYMDEN tills Venus har öppnats (space-ui.js updateNewBadge tar bort det)
    try {
      const rb = r.querySelector('[data-v="rymden"]');
      rb.dataset.ny = { tag: 'NYTT' }.tag;
      if (localStorage.getItem('imperium.nytt.venus') !== '1') rb.classList.add('spnew');
    } catch { /* privat läge */ }
    r.addEventListener('click', (e) => {
      const v = e.target.closest('[data-v]')?.dataset.v;
      if (!v) return;
      e.stopPropagation();
      stangPlatta();
      if (v !== 'mer') $('#appmeny')?.classList.remove('oppen', 'frailen');
      if (v === 'kartan') { stangGora(); stangRiket(); }
      else if (v === 'gora') { if (gora) stangGora(); else oppnaGora(); }
      else if (v === 'riket') {
        const nu = riketOppet() && flik() !== 'forskning' && !armen;
        if (nu) return;
        const g = GRUPPER.find((x) => x.id === (GRUPP_AV[flik()] || 'politik'));
        oppnaFlik(senast[g.id] || g.flikar[0][0]);
      }
      else if (v === 'forsk') oppnaFlik('forskning');
      else if (v === 'armen') oppnaArmen();
      // RYMDEN (Carl 12-11: «en enkel väg med ett tryck till månen och mars»): samma som 🚀 i resursraden
      else if (v === 'rymden') { stangGora(); stangRiket(); $('#spacebtn')?.click(); }
      else if (v === 'mer') {
        const m = $('#appmeny');
        if (!m) return;
        const opp = m.classList.contains('oppen') && m.classList.contains('frailen');
        m.classList.toggle('oppen', !opp);
        m.classList.toggle('frailen', !opp);
      }
      rita();
    });
    // ☰ uppe till höger öppnar menyn på sin vanliga plats
    $('#appmenyknapp')?.addEventListener('click', () => $('#appmeny')?.classList.remove('frailen'), true);
    // MER: menyn får också SPARADE SPEL och BUTIK (förr små ikoner i resursraden och verktygsraden)
    const meny = $('#appmeny'), hist = meny?.querySelector('[data-g="hist"]');
    if (hist) {
      const extra = (ikon, text, sel) => {
        const b = document.createElement('button');
        b.className = 'btn';
        b.innerHTML = `${ikon} ${text}`;
        b.addEventListener('click', (e) => { e.stopPropagation(); meny.classList.remove('oppen', 'frailen'); $(sel)?.click(); });
        hist.before(b);
      };
      extra('\u{1F4BE}', 'SPARADE SPEL', '#savebtn');
      extra('\u{1F6D2}', 'BUTIK', '#btnShop');
    }
  }

  // ---------- RIKETs grupprad ----------
  function byggGrupper() {
    const wrap = $('#natwrap'), head = $('#nathead');
    if (!wrap || !head) return;
    const g = document.createElement('div');
    g.id = 'mgrupp';
    g.innerHTML = '<div class="mgr"></div><div class="msub"></div><div class="mforsk"></div>';
    head.after(g);
    g.querySelector('.mgr').innerHTML = GRUPPER.map((x) => `<button data-g="${x.id}">${x.namn}</button>`).join('');
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.g) {
        const x = GRUPPER.find((y) => y.id === b.dataset.g);
        oppnaFlik(senast[x.id] || x.flikar[0][0]);
      } else if (b.dataset.f) oppnaFlik(b.dataset.f);
      else if (b.dataset.fg) { forskGrupp = b.dataset.fg; forskTrad(); ritaGrupper(); }
    });
  }
  let forskGrupp = 'civil';
  function ritaGrupper() {
    const g = $('#mgrupp');
    if (!g) return;
    const tab = flik(), grupp = GRUPP_AV[tab];
    const forsk = tab === 'forskning';
    g.classList.toggle('forsk', forsk);
    g.querySelectorAll('.mgr button').forEach((b) => b.classList.toggle('on', b.dataset.g === grupp));
    const x = GRUPPER.find((y) => y.id === grupp);
    const sub = g.querySelector('.msub');
    const html = x ? x.flikar.map(([f, n]) => `<button data-f="${f}" class="${f === tab ? 'on' : ''}">${n}</button>`).join('') : '';
    if (sub.dataset.h !== html) { sub.innerHTML = html; sub.dataset.h = html; }
    const fh = `<span class="mfr">\u{1F52C} FORSKNINGEN</span>`
      + [['civil', 'CIVIL'], ['militar', 'MILITÄR'], ['alla', 'ALLA GRENAR'], ['forband', 'FÖRBANDEN']]
        .map(([id, n]) => `<button data-fg="${id}" class="${id === forskGrupp ? 'on' : ''}">${n}</button>`).join('');
    const fk = g.querySelector('.mforsk');
    if (fk.dataset.h !== fh) { fk.innerHTML = fh; fk.dataset.h = fh; }
  }

  // ---------- forskningen som ett träd ----------
  function forskTrad() {
    const body = $('#natbody');
    if (!body || flik() !== 'forskning') return;
    body.classList.add('mtrad');
    body.dataset.fg = forskGrupp;
    // m8: en rad som förklarar rutorna
    if (!body.querySelector('.mforklar')) {
      const f = document.createElement('div');
      f.className = 'mforklar';
      f.textContent = 'VARJE RUTA ÄR EN NIVÅ I GRENEN (N1, N2 …). SIFFRAN INOM PARENTES ÄR PRISET I \u{1F52C} FORSKNINGSPOÄNG. TRYCK PÅ EN RUTA FÖR ATT SE VAD DEN GER.';
      const forsta = body.querySelector('.gtitle');
      if (forsta) forsta.before(f); else body.prepend(f);
    }
    // direkta rubriker: [0] CIVIL, [1] MILITÄR (förbandstabellen har sin rubrik inuti .unitup)
    let grupp = null, n = 0;
    for (const el of body.children) {
      if (el.classList.contains('gtitle')) { grupp = n++ === 0 ? 'civil' : 'militar'; el.dataset.mg = grupp; continue; }
      if (el.classList.contains('resrow')) el.dataset.mg = grupp;
    }
    body.querySelectorAll('.resrow').forEach((row) => {
      let forsta = null;
      row.querySelectorAll('.tierbox').forEach((b) => {
        const t = b.textContent;
        b.classList.toggle('mpagar', t.includes('\u{25B6}'));
        b.classList.toggle('mko', t.includes('\u{23F3}'));
        if (!forsta && !b.classList.contains('done')) forsta = b;
      });
      // skrolla grenen så att nästa nivå syns (bara första gången raden ritas)
      if (forsta && !row.dataset.ms) {
        row.dataset.ms = '1';
        const namn = row.querySelector('.rname');
        row.scrollLeft = Math.max(0, forsta.offsetLeft - row.offsetLeft - (namn?.offsetWidth || 0) - 40);
      }
    });
  }

  // ---------- plattan nedifrån ----------
  let armerad = null;
  function byggPlatta() {
    const p = document.createElement('div');
    p.id = 'msheet';
    p.innerHTML = '<div class="msh"><div class="msinner"></div><button class="msx" aria-label="STÄNG">\u{2715}</button></div><div class="msbtn"></div>';
    document.body.appendChild(p);
    p.querySelector('.msx').setAttribute('aria-label', 'STÄNG');   // egen sträng så att den översätts (attribut i HTML-strängen följer inte med)
    p.querySelector('.msx').addEventListener('click', stangPlatta);
    const bak = document.createElement('div');
    bak.id = 'msbak';
    bak.addEventListener('click', stangPlatta);
    document.body.appendChild(bak);
  }
  function stangPlatta() {
    $('#msheet')?.classList.remove('show');
    $('#msbak')?.classList.remove('show');
    if (armerad?.__hovPrev != null) { /* inget */ }
    armerad = null;
  }
  // vad ett tryck på elementet gör, och vad knappen på plattan ska heta
  function slag(el) {
    if (el.matches('.tierbox')) {
      const s = solo();
      const t = el.textContent;
      if (el.classList.contains('done')) return { klar: 'KLAR' };
      if (t.includes('\u{25B6}')) return { klar: 'PÅGÅR' };
      if (t.includes('\u{23F3}')) return { klar: 'I KÖN' };
      if (el.classList.contains('locked')) return { last: true };
      return { knapp: ledigaPlatser() > 0 || !(s?.researchQueue || []).length ? '\u{1F52C} FORSKA' : '\u{23F3} LÄGG I KÖN' };
    }
    if (el.matches('.ideocard')) {
      if (el.classList.contains('cur')) return { klar: 'NUVARANDE' };
      if (el.classList.contains('far')) return { last: true };
      return { knapp: 'VÄLJ IDEOLOGIN' };
    }
    if (el.matches('.armybtn')) return el.disabled ? { last: true } : { knapp: '\u{1F528} BYGG' };
    if (el.matches('button, [role=button]')) {
      if (el.disabled || el.classList.contains('locked')) return { last: true };
      if (el.classList.contains('cur')) return { klar: 'VALT NU' };
      if (el.matches('.lawcat .lawopt')) return { knapp: '\u{2705} ANTA LAGEN', lag: true };
      return { knapp: '\u{2705} VÄLJ' };
    }
    return { info: true };   // en rubrik eller ett kort som bara förklarar
  }
  function visaPlatta(el) {
    const prev = $('#natpreview');
    if (prev) prev.innerHTML = '';
    for (const fn of HOV.get(el) || []) { try { fn.call(el, new MouseEvent('mouseenter')); } catch { /* webbens fel syns i konsolen */ } }
    const k = slag(el);
    let html = prev?.innerHTML.trim() || '';
    const varfor = el.getAttribute('title');
    if (!html || /^HOVRA|^<span class="dc">\s*<\/span>$/.test(html)) html = `<span class="dc">${el.innerHTML}</span>`;
    if (k.last && varfor && !html.includes(varfor)) html += `<div class="mslast">\u{1F512} ${esc(varfor)}</div>`;
    else if (!k.last && varfor && !html.includes(varfor) && !el.matches('.armybtn')) html += `<div class="mstip">${esc(varfor)}</div>`;
    if (el.matches('.armybtn') && !k.last) html = `<span class="dc">${el.innerHTML}</span><div class="mstip">BYGGET BÖRJAR DIREKT OCH BETALAS NU</div>`;
    // m8: vad N1 och (50 🔬) betyder, och att effekten gäller för alltid
    if (el.matches('.tierbox')) {
      const m = el.textContent.match(/^\s*(\S*?(\d+))\s*\(([\d\s\u00a0.,]+)/);
      if (m) {
        const lvl = `${esc(m[1])} = NIVÅ ${m[2]} I GRENEN`;
        const pris = `${esc(m[3].trim())} \u{1F52C} = PRISET I FORSKNINGSPOÄNG, SOM DU FÅR NYA AV VARJE DAG`;
        html += `<div class="mstip mfniva">${lvl}. ${pris}. ${'NÄR NIVÅN ÄR KLAR GÄLLER EFFEKTERNA OVAN FÖR ALLTID – PILEN VISAR VÄRDET NU OCH EFTER'}.</div>`;
      }
    }
    const sh = $('#msheet');
    sh.querySelector('.msinner').innerHTML = html;
    const knappar = sh.querySelector('.msbtn');
    knappar.innerHTML = '';
    const ny = (text, kl, fn) => { const b = document.createElement('button'); b.className = 'btn ' + kl; b.innerHTML = text; b.addEventListener('click', fn); knappar.appendChild(b); };
    if (k.knapp) {
      ny(k.knapp, 'amber', () => {
        stangPlatta();
        armerad = el;
        el.click();
        armerad = null;
        if (k.lag) {   // webbens andra steg: GODKÄNN LAGEN
          const ok = $('#lawconfirm .lcbtn.ok');
          if (ok && S()?.pendingLaw) ok.click();
        }
      });
      ny('AVBRYT', '', stangPlatta);
    } else {
      if (k.klar) knappar.insertAdjacentHTML('afterbegin', `<span class="msklar">\u{2713} ${k.klar}</span>`);
      ny(k.last ? 'OK' : 'STÄNG', '', stangPlatta);
    }
    sh.classList.toggle('last', !!k.last);
    sh.classList.add('show');
    $('#msbak').classList.add('show');
  }
  const INTERAKTIV = 'button, input, select, textarea, a, label, [role=button], .ideocard';
  function fanga(e) {
    if (!iSpel() || !riketOppet()) return;
    const t = e.target;
    if (!(t instanceof Element) || t.closest('#msheet, #mrail, #mgrupp, #msbak, #nattabs, #nathead')) return;
    const scope = $('#natbody');
    if (!scope?.contains(t)) return;
    const ia = t.closest(INTERAKTIV);
    if (ia && scope.contains(ia)) {
      if (ia === armerad) return;
      if (ia.matches('input, select, textarea, label, a')) return;
      const harHov = HOV.has(ia);
      if (!harHov && !ia.matches('.armybtn, .tierbox')) return;   // webbens egna knappar utan förhandsvisning
      e.stopPropagation(); e.preventDefault();
      visaPlatta(ia);
      return;
    }
    // ett tryck på en låst (disabled) knapp når bara föräldern (app.css: pointer-events: none)
    for (const b of scope.querySelectorAll('button:disabled')) {
      const r = b.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        e.stopPropagation(); e.preventDefault();
        visaPlatta(b);
        return;
      }
    }
    // rubriker och kort som bara har en förhandsvisning (budgetens rader, projekten)
    let h = t;
    while (h && h !== scope && !HOV.has(h)) h = h.parentElement;
    if (h && h !== scope && !h.matches('input, select, textarea')) { e.stopPropagation(); e.preventDefault(); visaPlatta(h); }
  }

  // ---------- läget: vilken knapp lyser, siffrorna, gruppraden ----------
  function rita() {
    const r = $('#mrail');
    if (!r) return;
    const pa = iSpel();
    r.style.display = pa ? '' : 'none';
    document.body.classList.toggle('mrail', pa);
    if (!pa) { stangGora(); stangPlatta(); return; }
    const tab = flik();
    const v = gora ? 'gora' : !riketOppet() ? 'kartan' : tab === 'forskning' ? 'forsk' : armen && tab === 'oversikt' ? 'armen' : 'riket';
    r.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-current', b.dataset.v === v ? 'true' : 'false'));
    const L = uppgifter().filter((u) => u.viktig).length;
    const mg = r.querySelector('[data-v="gora"] .mb');
    mg.hidden = !L; mg.textContent = L;
    const lp = ledigaPlatser();
    const mf = r.querySelector('[data-v="forsk"] .mb');
    mf.hidden = !lp; mf.textContent = lp;
    if (riketOppet()) { ritaGrupper(); if (tab === 'forskning') forskTrad(); }
    if (gora) ritaGora();
  }

  function byggGora() {
    const ov = document.createElement('div');
    ov.id = 'mgora';
    ov.innerHTML = '<div class="mgw"><div class="mgh"><span>\u{1F4CB} ATT GÖRA</span><button class="msx" aria-label="STÄNG">\u{2715}</button></div><div id="mgoralista"></div></div>';
    document.body.appendChild(ov);
    ov.querySelector('.msx').setAttribute('aria-label', 'STÄNG');
    ov.querySelector('.msx').addEventListener('click', stangGora);
    ov.addEventListener('click', (e) => { if (e.target === ov) stangGora(); });
  }

  function koppla() {
    if (!$('#natwrap') || !$('#appmeny')) return setTimeout(koppla, 200);
    document.documentElement.classList.add('mapp');
    byggRail();
    byggGrupper();
    byggPlatta();
    byggGora();
    addEventListener('click', fanga, true);
    // webbens flikbyten och omritningar (renderNationTab sätter data-tab och byter #natbody)
    const nat = $('#nation');
    new MutationObserver(() => { if (flik() !== 'oversikt') armen = false; rita(); }).observe(nat, { attributes: true, attributeFilter: ['class', 'data-tab'] });
    new MutationObserver(() => { if (flik() === 'forskning') forskTrad(); }).observe($('#natbody'), { childList: true });
    setInterval(rita, 1000);
    rita();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  window.__meny = { uppgifter, oppnaFlik, oppnaGora, oppnaArmen, visaPlatta };   // provkörningen
})();
