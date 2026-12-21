// 🎄 JULFREDEN (app 1.5, Carl 12-14: «en julhändelse i spelet, plus en händelse i App Store»; bonusregel 11)
// Tolv luckor 20–31 december:
//   • varje dag en julgåva i riket du spelar (som svitens belöningar, window.__appBelon). Julafton (lucka 5) och nyårsafton
//     (lucka 12) är kistor. Har du missat en dag kan du ta igen gårdagens lucka (förlåtande, RETENTION.md punkt 4).
//   • varje dag ett juluppdrag i ditt rike (erövra, forska, bygga, stifta lag, låta tiden gå) som ger en extra gåva.
//   • snö i startmenyn och i kalendern så länge händelsen pågår (och veckan före, med nedräkning).
// Kalendern visas av sig själv en gång om dagen, när sviten är klar och det är lugnt. Knappen 🎄 JULFREDEN finns i
// startmenyn och i ☰. Länken imperium://jul (App Store-händelsen, app/tools/asc-event.mjs) öppnar kalendern.
// Game Center (gamecenter.js) läser localStorage 'imperium.app.jul' {gavor:[1..12]} för prestationen «Julfreden».
// Test: tools/jul-test.mjs (window.__julIdag = 'YYYY-MM-DD' sätter dagen).
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s) => document.querySelector(s);
  const S = () => window.IMPERIUM;
  const solo = () => S()?.solo;
  const B = () => window.__appBelon || null;
  const stat = (h) => { try { window.__imperiumStat?.(h); } catch { /* ok */ } };
  const iRiket = () => !!solo()?.home && !!solo()?.nation && S()?.mode !== 'player' && !$('#menu')?.classList.contains('show');
  const meddela = (t, ms) => (B()?.meddela ? B().meddela(t, ms) : console.log(t));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // 12-21 a8: gåvan flyger till resursraden och räknas upp, som sviten (notiser.js flyg)
  const flyg = (fran, v) => { try { window.__notiser?.flyg?.(fran, v); } catch { /* bara utan animation */ } };
  // m4/m5: aldrig medan hemlandet och faktionen väljs (menyn är stängd men riket finns inte än) eller guiden syns
  const valjer = () => !$('#menu')?.classList.contains('show') && !(solo()?.home && solo()?.nation);
  const lugnt = () => !S()?.battle && !valjer() && !document.documentElement.classList.contains('gaktiv') && !document.documentElement.classList.contains('sverovrar')
    && !document.querySelector('.overlay.show:not(#menu), #battle.show, #nation.show, #eventovl.show, #msheet.show');

  const NYCKEL = 'imperium.app.jul';
  const START = '2026-12-20', LUCKOR = 12, TEASER = 7;   // 20–31 dec, nedräkning en vecka före
  const pad = (x) => String(x).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const idag = () => window.__julIdag || iso(new Date());
  const dagar = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  // luckans nummer i dag: 1–12 under händelsen, ≤0 före, >12 efter
  const lucka = () => dagar(START, idag()) + 1;
  const pagar = () => lucka() >= 1 && lucka() <= LUCKOR;
  const syns = () => lucka() >= 1 - TEASER && lucka() <= LUCKOR;

  let st = { gavor: [], uppdrag: [], vantar: [], visad: null, bas: null };
  try { st = { ...st, ...(JSON.parse(localStorage.getItem(NYCKEL) || 'null') || {}) }; } catch { /* trasigt */ }
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch { /* fullt */ } };

  // ---------- gåvorna (dagar av rikets inkomst, som sviten) ----------
  const GAVOR = [
    { ikon: '\u{1F4B0}', namn: 'JULPENGAR', innehall: [{ typ: 'pengar', dagar: 6 }] },
    { ikon: '\u{1F52C}', namn: 'JULFORSKNING', innehall: [{ typ: 'rp', dagar: 6 }] },
    { ikon: '\u{1FA96}', namn: 'FRIVILLIGA', innehall: [{ typ: 'man', dagar: 6 }] },
    { ikon: '\u{2696}\u{FE0F}', namn: 'JULFRID I RIKSDAGEN', innehall: [{ typ: 'pp', dagar: 8 }] },
    { ikon: '\u{1F381}', namn: 'JULAFTONSKISTAN', innehall: [{ typ: 'pengar', dagar: 15 }, { typ: 'rp', dagar: 15 }, { typ: 'pp', dagar: 8 }] },
    { ikon: '\u{1F4B0}', namn: 'JULKLAPPSPENGAR', innehall: [{ typ: 'pengar', dagar: 10 }] },
    { ikon: '\u{1F52C}', namn: 'MELLANDAGSFORSKNING', innehall: [{ typ: 'rp', dagar: 10 }] },
    { ikon: '\u{1FA96}', namn: 'VINTERREKRYTER', innehall: [{ typ: 'man', dagar: 10 }] },
    { ikon: '\u{2696}\u{FE0F}', namn: 'FOLKETS TACK', innehall: [{ typ: 'pp', dagar: 10 }] },
    { ikon: '\u{1F4B0}', namn: 'MELLANDAGSREA', innehall: [{ typ: 'pengar', dagar: 12 }, { typ: 'rp', dagar: 6 }] },
    { ikon: '\u{1F52C}', namn: 'NYÅRSLÖFTET', innehall: [{ typ: 'rp', dagar: 12 }, { typ: 'pp', dagar: 6 }] },
    { ikon: '\u{1F386}', namn: 'NYÅRSKISTAN', innehall: [{ typ: 'pengar', dagar: 25 }, { typ: 'rp', dagar: 25 }, { typ: 'pp', dagar: 12 }, { typ: 'man', dagar: 12 }] },
  ];
  const ENHET = { pengar: 'DAGARS INKOMST', rp: 'DAGARS FORSKNING', pp: 'DAGARS POLITISKA MAKT', man: 'DAGARS REKRYTER' };
  const vardeText = (innehall) => {
    const v = iRiket() && B()?.varde ? B().varde(innehall) : null;
    return v?.length ? B().belopp(v) : innehall.map((x) => `${x.dagar} ${ENHET[x.typ]}`).join(' + ');
  };

  // ---------- juluppdragen: mäts mot läget när dagen började i riket ----------
  const matt = () => {
    const s = solo();
    if (!s?.home || !s.nation) return null;
    return {
      home: s.home,
      land: Object.keys(s.claims || {}).length,
      forsk: Object.values(s.nation.research || {}).reduce((a, x) => a + (+x || 0), 0),
      bygg: Object.values(s.cityB || {}).reduce((a, x) => a + (Array.isArray(x) ? x.length : 0), 0),
      lagar: (s.lawLog || []).length,
      dag: s.clock?.day | 0,
    };
  };
  const UPPDRAG = [
    { mal: 'land', n: 1, text: 'ERÖVRA ELLER VINN ÖVER ETT NYTT LAND' },
    { mal: 'forsk', n: 1, text: 'FORSKA KLART EN NY TEKNIK' },
    { mal: 'bygg', n: 2, text: 'BYGG TVÅ BYGGNADER I DINA STÄDER' },
    { mal: 'lagar', n: 1, text: 'ÄNDRA EN LAG I DITT LAND' },
    { mal: 'dag', n: 30, text: 'STYR DITT RIKE I 30 DAGAR' },
    { mal: 'bygg', n: 1, text: 'BYGG EN BYGGNAD I EN STAD' },
  ];
  const uppdragFor = (n) => UPPDRAG[(n - 1) % UPPDRAG.length];
  const UPPDRAG_GAVA = [{ typ: 'pengar', dagar: 5 }, { typ: 'rp', dagar: 5 }];

  function uppdragVakt() {
    if (!pagar() || !iRiket()) return;
    const n = lucka(), m = matt();
    if (!m || st.uppdrag.includes(n)) return;
    if (!st.bas || st.bas.lucka !== n || st.bas.home !== m.home) { st.bas = { lucka: n, ...m }; spara(); return; }
    const u = uppdragFor(n);
    if (m[u.mal] - st.bas[u.mal] < u.n) return;
    st.uppdrag.push(n);
    spara();
    stat('jul_uppdrag');
    const v = B()?.ge ? B().ge(UPPDRAG_GAVA) : [];
    flyg($('#appjul.show #julstang'), v);
    meddela(`\u{1F384} JULUPPDRAGET ÄR KLART: +${v.length ? B().belopp(v) : '5 DAGARS INKOMST + 5 DAGARS FORSKNING'}`, 6000);
    if ($('#appjul')?.classList.contains('show')) visa();
  }

  // ---------- att öppna en lucka ----------
  const kanOppna = (n) => pagar() && !st.gavor.includes(n) && (n === lucka() || (n === lucka() - 1 && !st.gavor.includes(lucka() - 1) && st.tagitIgen !== idag()));
  function oppna(n, fran) {
    if (!kanOppna(n)) return;
    const g = GAVOR[n - 1];
    st.gavor.push(n);
    if (n !== lucka()) st.tagitIgen = idag();
    if (iRiket() && B()?.ge) {
      const v = B().ge(g.innehall);
      flyg(fran, v);
      meddela(`\u{1F381} LUCKA ${n}: +${B().belopp(v)}`, 5000);
    } else {
      st.vantar.push(g.innehall);
      meddela('\u{1F381} JULGÅVAN LÄGGS I RIKET NÄR DU SPELAR ETT SOLOSPEL', 5000);
    }
    spara();
    stat('jul_lucka');
    visa();
  }
  function vantandeGavor() {
    if (!st.vantar.length || !iRiket() || !B()?.ge) return;
    const alla = st.vantar.splice(0);
    spara();
    const v = alla.flatMap((x) => B().ge(x));
    flyg(null, v);
    if (v.length) meddela(`\u{1F381} DINA JULGÅVOR LIGGER NU I RIKET: +${B().belopp(v)}`, 5000);
  }

  // ---------- kalendern ----------
  function visa() {
    let ov = $('#appjul');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appjul';
      ov.className = 'overlay';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => {
        const l = e.target.closest('[data-lucka]');
        if (l) return void oppna(+l.dataset.lucka, l);
        if (e.target.closest('#julstang') || e.target === ov) { ov.classList.remove('show'); sno(false, ov); }
      });
    }
    const n = lucka();
    const rutor = GAVOR.map((g, i) => {
      const d = i + 1, datum = 19 + d;
      const tagen = st.gavor.includes(d), kan = kanOppna(d);
      const kl = tagen ? 'klar' : kan ? 'idag' : d < n ? 'missad' : '';
      return `<button class="jd ${kl}" data-lucka="${d}"${kan ? '' : ' disabled'}><small>${datum} DEC</small><span>${tagen || d < n || kan ? g.ikon : '\u{1F512}'}</span><b>${tagen ? '\u{2713}' : kan ? 'ÖPPNA' : d}</b></button>`;
    }).join('');
    const u = pagar() ? uppdragFor(n) : null;
    const klartU = u && st.uppdrag.includes(n);
    const igen = pagar() && kanOppna(n - 1);
    ov.innerHTML = `<div class="card julcard">
      <div class="julstjarna">\u{1F384}</div>
      <div class="logo" style="font-size:16px">JULFREDEN</div>
      <div class="tagline">${n < 1 ? `JULFREDEN BÖRJAR 20 DECEMBER – OM ${1 - n} ${1 - n === 1 ? 'DAG' : 'DAGAR'}. TOLV LUCKOR MED JULGÅVOR OCH ETT JULUPPDRAG VARJE DAG.`
        : n > LUCKOR ? 'JULFREDEN ÄR SLUT. TACK FÖR I ÅR – GOTT NYTT ÅR!'
          : 'EN LUCKA OM DAGEN TILL NYÅRSAFTON. JULAFTON OCH NYÅRSAFTON ÄR KISTOR.'}</div>
      <div class="julrad">${rutor}</div>
      ${pagar() ? `<div class="julgava">${st.gavor.includes(n) ? '\u{2705} DAGENS JULGÅVA ÄR ÖPPNAD – NÄSTA LUCKA I MORGON' : `I DAG: ${GAVOR[n - 1].ikon} ${GAVOR[n - 1].namn} – ${esc(vardeText(GAVOR[n - 1].innehall))}`}</div>` : ''}
      ${igen ? '<div class="julgava julmiss">MISSADE DU GÅRDAGEN? DU KAN ÖPPNA DEN LUCKAN OCKSÅ I DAG.</div>' : ''}
      ${u ? `<div class="juluppdrag${klartU ? ' klart' : ''}"><b>${klartU ? '\u{2705} JULUPPDRAGET ÄR KLART' : '\u{2B50} DAGENS JULUPPDRAG'}</b>${esc(u.text)}<small>${klartU ? 'KOM TILLBAKA I MORGON FÖR ETT NYTT' : 'BELÖNING: 5 DAGARS INKOMST + 5 DAGARS FORSKNING'}</small></div>` : ''}
      <button id="julstang" class="btn">STÄNG</button>
      <div class="julantal">${st.gavor.length} AV 12 JULGÅVOR</div>
    </div>`;
    ov.classList.add('show');
    sno(true, ov);
  }

  // ---------- snön (en canvas per ställe, pausas när den inte syns) ----------
  const snoar = new Map();
  function sno(pa, el) {
    let s = snoar.get(el);
    if (!pa) { if (s) { s.pa = false; s.c.remove(); snoar.delete(el); } return; }
    if (s) return;
    const c = document.createElement('canvas');
    c.className = 'julsno';
    el.prepend(c);
    const fl = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, v: 0.0006 + Math.random() * 0.0014, d: Math.random() * 6 }));
    s = { c, pa: true };
    snoar.set(el, s);
    const ctx = c.getContext('2d');
    const rita = (t) => {
      if (!s.pa) return;
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(235,245,255,0.85)';
      for (const f of fl) {
        f.y += f.v; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        const x = (f.x + Math.sin(t / 1400 + f.d) * 0.01) * w, y = f.y * h;
        ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(f.r), Math.ceil(f.r));   // fyrkantiga flingor: pixelstil
      }
      requestAnimationFrame(rita);
    };
    requestAnimationFrame(rita);
  }
  // snön i startmenyn så länge menyn syns
  function menySno() {
    const m = $('#menu');
    if (!m) return;
    sno(syns() && m.classList.contains('show'), m);
  }

  // ---------- knapparna ----------
  function knappText() {
    const n = lucka();
    return n < 1 ? `\u{1F384} JULFREDEN OM ${1 - n} ${1 - n === 1 ? 'DAG' : 'DAGAR'}`
      : st.gavor.includes(n) ? '\u{1F384} JULFREDEN' : `\u{1F384} JULFREDEN – LUCKA ${n}`;
  }
  function knappar() {
    if (!syns()) { $('#btnJul')?.remove(); $('#appjulknapp')?.remove(); return; }
    let b = $('#btnJul');
    if (!b) {
      const forst = $('#btnContinue') || $('#btnSolo');
      if (!forst) return;
      b = document.createElement('button');
      b.className = 'btn amber';
      b.id = 'btnJul';
      b.addEventListener('click', visa);
      forst.before(b);
    }
    b.textContent = knappText();
    b.classList.toggle('julny', pagar() && !st.gavor.includes(lucka()));
    const meny = $('#appmeny'), ut = meny?.querySelector('[data-g="ut"]');
    if (ut && !$('#appjulknapp')) {
      const m = document.createElement('button');
      m.className = 'btn';
      m.id = 'appjulknapp';
      m.addEventListener('click', (e) => { e.stopPropagation(); meny.classList.remove('oppen'); visa(); });
      meny.firstElementChild ? meny.firstElementChild.before(m) : ut.before(m);
    }
    const m = $('#appjulknapp');
    if (m) m.textContent = knappText();
  }

  // ---------- en gång om dagen: efter sviten, när det är lugnt ----------
  const startad = Date.now();
  function sjalv() {
    if (!pagar() || st.visad === idag() || st.gavor.includes(lucka()) || !lugnt()) return;
    const svit = window.__notiser?.las?.();
    const svitKlar = !svit || (svit.hamtad && svit.hamtad === svit.senast);   // dagens svitbelöning hämtad
    if (!svitKlar && Date.now() - startad < 25_000) return;   // sviten först
    st.visad = idag();
    spara();
    visa();
  }

  // ---------- länken imperium://jul ----------
  const arJul = (u) => /^(?:imperium:\/\/|\/?)jul\b/i.test(String(u || '').trim());
  function lank(u) { if (arJul(u) && syns()) { st.visad = idag(); spara(); setTimeout(visa, 400); } }

  function koppla() {
    if (!$('#menu') || !$('#appmeny') || !window.__appBelon) return setTimeout(koppla, 300);
    knappar();
    const A = (() => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.App : null; } catch { return null; } })() || window.__notisTest?.App;
    try {
      A?.addListener?.('appUrlOpen', (e) => lank(e?.url))?.catch?.(() => {});
      A?.getLaunchUrl?.().then((r) => lank(r?.url)).catch(() => {});
      A?.addListener?.('appStateChange', (e) => { if (e?.isActive) knappar(); })?.catch?.(() => {});
    } catch { /* äldre */ }
    try { const l = new URLSearchParams(location.search).get('lank'); if (l) lank(l); } catch { /* */ }
    setInterval(() => { knappar(); menySno(); sjalv(); uppdragVakt(); vantandeGavor(); }, 2000);
    menySno();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  window.__jul = { las: () => st, visa, lucka, oppna, uppdragFor, GAVOR };   // provkörningen
})();
