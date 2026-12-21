// ❄️ VINTEROFFENSIVEN (apprapporten s9): säsongen efter Julfreden, 2 januari–1 februari 2027 (31 dagar).
//   • SNÖFLINGOR ❄️ är säsongens poäng: dagens uppdrag (+3), veckans front (+10) och dagens första seger (+2).
//   • STEGEN: belöningar vid 5, 12, 20, 30, 45 och 60 ❄️. Vid 20 ❄️ får du VINTERDRÄKTEN: dina förband strider i
//     Vintergardets vita modeller (strid3d.js läser window.__imperiumDrakt). Dräkten är din för alltid och slås av
//     och på i säsongsrutan.
//   • Inget pass och inget köp (Kejsarpasset p6 rekommenderas inte nu). Allt sparas i telefonen: imperium.app.vinter.
//   • Knappen ❄️ VINTEROFFENSIVEN syns på startsidan från 26 december (nedräkning) till 1 februari.
// Test: window.__vinterIdag = 'YYYY-MM-DD' sätter dagen; window.__vinter = provkrokar.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s) => document.querySelector(s);
  const S = () => window.IMPERIUM;
  const solo = () => S()?.solo;
  const B = () => window.__appBelon || null;
  const stat = (h, f) => { try { B()?.stat?.('h', h, f); } catch { /* */ } };
  const meddela = (t, ms) => (B()?.meddela ? B().meddela(t, ms) : console.log(t));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const iRiket = () => !!solo()?.home && !!solo()?.nation && S()?.mode === 'solo' && !$('#menu')?.classList.contains('show');
  const lugnt = () => iRiket() && !S()?.battle && !document.documentElement.classList.contains('gaktiv') && !document.documentElement.classList.contains('sverovrar')
    && !document.querySelector('.overlay.show, #battle.show, #nation.show, #eventovl.show, #msheet.show, #mgora.show, #appmeny.oppen');

  const NYCKEL = 'imperium.app.vinter';
  const START = '2027-01-02', DAGAR = 31, TEASER = 7;
  const pad = (x) => String(x).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const idag = () => window.__vinterIdag || iso(new Date());
  const mellan = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const dagNr = () => mellan(START, idag()) + 1;                 // 1–31 under säsongen
  const pagar = () => dagNr() >= 1 && dagNr() <= DAGAR;
  const synlig = () => dagNr() >= 1 - TEASER && dagNr() <= DAGAR;
  const vecka = () => Math.min(4, Math.floor((dagNr() - 1) / 7));   // 0–4 (sista veckan är tre dagar)

  let st = { sno: 0, dagar: [], veckor: [], segrar: [], fatt: [], drakt: false, pa: false, bas: null, vbas: null, visad: null };
  try { st = { ...st, ...(JSON.parse(localStorage.getItem(NYCKEL) || 'null') || {}) }; } catch { /* trasigt */ }
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch { /* fullt */ } };
  const kladsel = () => { window.__imperiumDrakt = st.drakt && st.pa ? 'vinter' : null; };
  kladsel();

  // ---------- stegen ----------
  const STEGEN = [
    { sno: 5, ikon: '\u{1F4B0}', namn: 'VINTERKASSAN', innehall: [{ typ: 'pengar', dagar: 10 }] },
    { sno: 12, ikon: '\u{1F52C}', namn: 'POLARFORSKNINGEN', innehall: [{ typ: 'rp', dagar: 10 }] },
    { sno: 20, ikon: '\u{1F9E5}', namn: 'VINTERDRÄKTEN', drakt: true },
    { sno: 30, ikon: '\u{2696}\u{FE0F}', namn: 'VINTERTINGET', innehall: [{ typ: 'pp', dagar: 15 }] },
    { sno: 45, ikon: '\u{1F381}', namn: 'FROSTKISTAN', innehall: [{ typ: 'pengar', dagar: 20 }, { typ: 'rp', dagar: 15 }, { typ: 'man', dagar: 15 }] },
    { sno: 60, ikon: '\u{1F451}', namn: 'VINTERFÄLTHERREN', innehall: [{ typ: 'pengar', dagar: 40 }, { typ: 'rp', dagar: 30 }, { typ: 'pp', dagar: 20 }] },
  ];

  // ---------- uppdragen (mäts mot läget när dagen/veckan började) ----------
  let segrarIdag = 0, sagSeger = 0;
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
      seger: st.segrar.length,
    };
  };
  const DAGENS = [
    { mal: 'bygg', n: 2, text: 'BYGG TVÅ BYGGNADER I DINA STÄDER' },
    { mal: 'forsk', n: 1, text: 'FORSKA KLART EN NY TEKNIK' },
    { mal: 'dag', n: 30, text: 'STYR DITT RIKE I 30 DAGAR' },
    { mal: 'lagar', n: 1, text: 'ÄNDRA EN LAG I DITT LAND' },
    { mal: 'seger', n: 1, text: 'VINN EN STRID' },
    { mal: 'land', n: 1, text: 'ERÖVRA ELLER VINN ÖVER ETT NYTT LAND' },
  ];
  const FRONTER = [
    { namn: 'FROSTFRONTEN', mal: 'land', n: 2, text: 'ERÖVRA ELLER VINN ÖVER TVÅ LÄNDER' },
    { namn: 'ISBRYTAREN', mal: 'forsk', n: 3, text: 'FORSKA KLART TRE TEKNIKER' },
    { namn: 'VINTERVÄGEN', mal: 'bygg', n: 6, text: 'BYGG SEX BYGGNADER' },
    { namn: 'NORRSKENET', mal: 'seger', n: 3, text: 'VINN TRE STRIDER' },
    { namn: 'SLUTOFFENSIVEN', mal: 'land', n: 1, text: 'ERÖVRA ETT LAND INNAN SÄSONGEN TAR SLUT' },
  ];
  const dagens = () => DAGENS[(dagNr() - 1) % DAGENS.length];
  const front = () => FRONTER[vecka()];

  function ge(sno, varfor) {
    const fore = st.sno;
    st.sno += sno;
    spara();
    stat('vinter_sno', { text: varfor, sno: st.sno });
    meddela(`\u{2744}\u{FE0F} +${sno} SNÖFLINGOR – ${varfor} (${st.sno} \u{2744}\u{FE0F})`, 5000);
    for (const t of STEGEN) if (fore < t.sno && st.sno >= t.sno) belona(t);
  }
  function belona(t) {
    if (st.fatt.includes(t.sno)) return;
    st.fatt.push(t.sno);
    if (t.drakt) { st.drakt = true; st.pa = true; kladsel(); spara(); meddela('\u{1F9E5} VINTERDRÄKTEN ÄR DIN – DINA FÖRBAND STRIDER NU I VITT', 6000); stat('vinter_drakt'); return; }
    spara();
    // (12-21 a8: belöningen flyger till resursraden och räknas upp, som sviten – notiser.js flyg)
    if (iRiket() && B()?.ge) { const v = B().ge(t.innehall); if (v.length) { try { window.__notiser?.flyg?.($('#appvinter.show #vistang'), v); } catch { /* */ } meddela(`${t.ikon} ${t.namn}: +${B().belopp(v)}`, 6000); } }
  }

  function vakt() {
    if (!pagar() || !iRiket()) return;
    const m = matt();
    if (!m) return;
    // segrarna: state.lastVictory lämnas av main.js efter varje vunnen strid
    const v = S()?.lastVictory;
    if (v?.at && v.at !== sagSeger) {
      const forsta = !sagSeger && Date.now() - v.at > 20000;   // en gammal seger från före sidladdningen räknas inte
      sagSeger = v.at;
      if (!forsta) {
        st.segrar.push(idag());
        spara();
        if (st.segrar.filter((d) => d === idag()).length === 1) ge(2, 'DAGENS FÖRSTA SEGER');
      }
    }
    const n = dagNr(), w = vecka();
    if (!st.bas || st.bas.n !== n || st.bas.home !== m.home) { st.bas = { n, ...m }; spara(); }
    if (!st.vbas || st.vbas.w !== w || st.vbas.home !== m.home) { st.vbas = { w, ...m }; spara(); }
    const d = dagens();
    if (!st.dagar.includes(n) && m[d.mal] - st.bas[d.mal] >= d.n) { st.dagar.push(n); ge(3, 'DAGENS UPPDRAG'); }
    const f = front();
    if (!st.veckor.includes(w) && m[f.mal] - st.vbas[f.mal] >= f.n) { st.veckor.push(w); ge(10, f.namn); }
  }

  // ---------- rutan ----------
  function visa() {
    let ov = $('#appvinter');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appvinter';
      ov.className = 'overlay';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => {
        if (e.target.closest('#vidrakt')) { st.pa = !st.pa; kladsel(); spara(); stat('vinter_drakt_vaxla'); return void visa(); }
        if (e.target.closest('#vistang') || e.target === ov) ov.classList.remove('show');
      });
    }
    const n = dagNr();
    const fore = n < 1;
    const m = iRiket() ? matt() : null;
    const prog = (u, bas) => (m && bas && bas.home === m.home ? Math.max(0, Math.min(u.n, m[u.mal] - bas[u.mal])) : 0);
    const nasta = STEGEN.find((t) => st.sno < t.sno);
    let h = `<div class="card"><div class="logo vilogo">\u{2744}\u{FE0F} ${'VINTEROFFENSIVEN'}</div>`;
    if (fore) {
      h += `<div class="ogtext" style="text-align:center">${'SÄSONGEN BÖRJAR 2 JANUARI – OM'} <b>${1 - n}</b> ${1 - n === 1 ? 'DAG' : 'DAGAR'}.<br>${'SAMLA SNÖFLINGOR MED UPPDRAG OCH SEGRAR OCH VINN VINTERDRÄKTEN TILL DINA FÖRBAND.'}</div>`;
    } else {
      h += `<div class="visno"><b>${st.sno}</b> \u{2744}\u{FE0F} · ${'DAG'} ${Math.min(n, DAGAR)}/${DAGAR}${nasta ? ` · ${'NÄSTA BELÖNING VID'} ${nasta.sno} \u{2744}\u{FE0F}` : ''}</div>`;
      h += `<div class="malbar"><i style="width:${Math.min(100, (st.sno / 60) * 100).toFixed(1)}%"></i></div>`;
      h += '<div class="vistege">' + STEGEN.map((t) => `<div class="${st.sno >= t.sno ? 'fatt' : ''}"><span>${t.ikon}</span><b>${t.sno}</b><i>${esc(t.namn)}</i></div>`).join('') + '</div>';
      if (pagar()) {
        const d = dagens(), f = front();
        h += `<div class="ogrubrik">${'DAGENS UPPDRAG'} (+3 \u{2744}\u{FE0F})</div><div class="viupp ${st.dagar.includes(n) ? 'klar' : ''}">${st.dagar.includes(n) ? '\u{2705}' : `${prog(d, st.bas)}/${d.n}`} ${esc(d.text)}</div>`;
        h += `<div class="ogrubrik">${'VECKANS FRONT'}: ${esc(f.namn)} (+10 \u{2744}\u{FE0F})</div><div class="viupp ${st.veckor.includes(vecka()) ? 'klar' : ''}">${st.veckor.includes(vecka()) ? '\u{2705}' : `${prog(f, st.vbas)}/${f.n}`} ${esc(f.text)}</div>`;
        h += `<div class="ogtext vidim">${'DAGENS FÖRSTA SEGER GER +2'} \u{2744}\u{FE0F}${m ? '' : `. ${'UPPDRAGEN RÄKNAS NÄR DU SPELAR ETT SOLOPARTI.'}`}</div>`;
      } else h += `<div class="ogtext" style="text-align:center">${'SÄSONGEN ÄR SLUT. TACK FÖR ATT DU KÄMPADE!'}</div>`;
    }
    if (st.drakt) h += `<button class="btn" id="vidrakt">\u{1F9E5} ${'VINTERDRÄKTEN'}: ${st.pa ? 'PÅ' : 'AV'}</button>`;
    h += `<button class="btn amber" id="vistang">STÄNG</button></div>`;
    ov.innerHTML = h;
    ov.classList.add('show');
    stat('vinter_visad');
  }

  // ---------- startsidan och dagens första visning ----------
  function startsidan() {
    const kort = $('#menu .card');
    if (!kort) return;
    let b = $('#btnVinter');
    if (!synlig() && !st.drakt) { b?.remove(); return; }
    if (!b) {
      b = document.createElement('button');
      b.className = 'btn';
      b.id = 'btnVinter';
      b.addEventListener('click', visa);
      ($('#btnKampanj') || $('#btnSolo'))?.after(b);
    }
    const n = dagNr();
    const text = n < 1 ? `\u{2744}\u{FE0F} ${'VINTEROFFENSIVEN'} – ${'OM'} ${1 - n} ${1 - n === 1 ? 'DAG' : 'DAGAR'}` : `\u{2744}\u{FE0F} ${'VINTEROFFENSIVEN'}${pagar() ? ` · ${st.sno} \u{2744}\u{FE0F}` : ''}`;
    if (b.textContent !== text) b.textContent = text;
  }
  setInterval(() => {
    startsidan();
    vakt();
    if (pagar() && st.visad !== idag() && lugnt()) { st.visad = idag(); spara(); visa(); }
  }, 1000);
  window.__vinter = { las: () => st, visa, vakt, ge, nollstall: () => { st = { sno: 0, dagar: [], veckor: [], segrar: [], fatt: [], drakt: false, pa: false, bas: null, vbas: null, visad: null }; spara(); kladsel(); } };
})();
