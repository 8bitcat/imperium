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
    // a13: i spelvyn flyger flingorna till räknaren; utanför den (eller utan rörelse) en rad som förut
    if (!flyg(sno, varfor, fore)) meddela(`\u{2744}\u{FE0F} +${sno} ${'SNÖFLINGOR'} – ${varfor} (${st.sno} \u{2744}\u{FE0F})`, 5000);
    for (const t of STEGEN) if (fore < t.sno && st.sno >= t.sno) belona(t);
  }
  function belona(t) {
    if (st.fatt.includes(t.sno)) return;
    st.fatt.push(t.sno);
    if (t.drakt) { st.drakt = true; st.pa = true; kladsel(); spara(); stat('vinter_drakt'); lagg(draktRuta); return; }
    spara();
    // (12-21 a8: belöningen flyger till resursraden och räknas upp, som sviten – notiser.js flyg; a13: i snöns kö)
    if (iRiket() && B()?.ge) { const v = B().ge(t.innehall); if (v.length) lagg(() => { try { window.__notiser?.flyg?.($('#appvinter.show #vistang'), v); } catch { /* */ } meddela(`${t.ikon} ${t.namn}: +${B().belopp(v)}`, 6000); return 2500; }); }
  }

  // ---------- a13: snön faller, flingorna flyger till räknaren, vinterdräkten firas ----------
  // Under säsongen faller pixelsnö över klotet (bakom panelerna, bara när spelet syns). En ❄️-räknare står under
  // resursraden. Varje snöflinga man tar flyger från mitten av skärmen till räknaren, som räknar upp en i taget.
  // Händelserna köas: två «+10» ersätter inte längre varandra. Vid 20 ❄️ visas en egen ruta för vinterdräkten.
  const stilla = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  const spelSyns = () => lugnt() && !$('#spaceview')?.classList.contains('show') && !document.hidden;
  const KO = [];
  let vantarSno = 0;
  let koTills = 0;
  function lagg(f) { KO.push(f); korKo(); }
  function korKo() {
    if (!KO.length || Date.now() < koTills) return;
    if (KO[0].vantar && !spelSyns()) return;   // flingorna väntar tills rutorna är stängda
    const f = KO.shift();
    const ms = f() || 0;
    koTills = Date.now() + ms;
    if (KO.length) setTimeout(korKo, ms + 30);
  }
  setInterval(korKo, 300);

  function raknare() {
    let r = $('#vinraknare');
    const syns = pagar() && iRiket() && !$('#menu')?.classList.contains('show');
    if (!syns) { if (r) r.hidden = true; return null; }
    if (!r) {
      r = document.createElement('button');
      r.id = 'vinraknare';
      r.type = 'button';
      r.title = 'VINTEROFFENSIVEN';
      r.innerHTML = '<span>\u{2744}\u{FE0F}</span><b></b>';
      r.addEventListener('click', visa);
    }
    // i resursraden efter 💾 (raden ritas inte om av spelet, bara talen i den)
    const rb = $('#resbar'), sb = $('#savebtn');
    if (rb && r.parentElement !== rb) (sb && sb.parentElement === rb ? sb.after(r) : rb.appendChild(r));
    r.hidden = false;
    const b = r.querySelector('b');
    if (!r.dataset.rakna) { const t2 = String(st.sno - vantarSno); if (b.textContent !== t2) b.textContent = t2; }   // flingor i kön räknas när de landar
    return r;
  }

  // flingorna flyger: returnerar false om de inte kan visas (då blir det en vanlig rad)
  function flyg(sno, varfor, fran) {
    if (!iRiket() || !pagar()) return false;
    const f = () => {
      vantarSno = Math.max(0, vantarSno - sno);
      const r = raknare();
      if (!r) { meddela(`\u{2744}\u{FE0F} +${sno} ${'SNÖFLINGOR'} – ${varfor} (${st.sno} \u{2744}\u{FE0F})`, 4000); return 2000; }
      const mal = r.getBoundingClientRect();
      const mx = mal.left + 14, my = mal.top + mal.height / 2;
      const rubrik = document.createElement('div');
      rubrik.className = 'vinrubrik';
      rubrik.textContent = `+${sno} \u{2744}\u{FE0F} ${varfor}`;
      document.body.appendChild(rubrik);
      setTimeout(() => rubrik.remove(), 2600);
      const b = r.querySelector('b');
      r.dataset.rakna = '1';
      let nu = fran;
      b.textContent = String(nu);
      const n = Math.min(sno, 12), steg = stilla() ? 0 : 140;
      const cx = innerWidth / 2, cy = innerHeight * 0.42;
      for (let i = 0; i < n; i++) {
        const fl = document.createElement('i');
        fl.className = 'vinflinga';
        fl.textContent = '\u{2744}\u{FE0F}';
        const sx = cx + (Math.random() - 0.5) * 160, sy = cy + (Math.random() - 0.5) * 90;
        fl.style.left = sx + 'px';
        fl.style.top = sy + 'px';
        document.body.appendChild(fl);
        const sista = i === n - 1;
        const landa = () => {
          fl.remove();
          nu = sista ? fran + sno : Math.min(fran + sno, nu + Math.max(1, Math.round(sno / n)));
          b.textContent = String(nu);
          r.classList.remove('studs'); void r.offsetWidth; r.classList.add('studs');
          if (sista) delete r.dataset.rakna;
        };
        if (steg && fl.animate) {
          const a = fl.animate([
            { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
            { transform: 'translate(-50%, -50%) scale(1.3)', opacity: 1, offset: 0.25 },
            { transform: `translate(calc(${mx - sx}px - 50%), calc(${my - sy}px - 50%)) scale(0.7)`, opacity: 1 },
          ], { duration: 900, delay: i * steg, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' });
          a.onfinish = landa;
        } else setTimeout(landa, i * 60);
      }
      stat('vinter_flyg', { sno });
      return Math.max(1400, (n - 1) * steg + 1300);
    };
    f.vantar = true;
    vantarSno += sno;
    lagg(f);
    return true;
  }

  // vinterdräkten: en egen ruta med en soldat i vitt
  function draktRuta() {
    let ov = $('#appvindrakt');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appvindrakt';
      ov.className = 'overlay';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => {
        if (e.target.closest('#vdav')) { st.pa = !st.pa; kladsel(); spara(); stat('vinter_drakt_vaxla'); const k = $('#vdav'); if (k) k.textContent = `\u{1F9E5} ${'VINTERDRÄKTEN'}: ${st.pa ? 'PÅ' : 'AV'}`; return; }
        if (e.target.closest('#vdok')) ov.classList.remove('show');
      });
    }
    ov.innerHTML = `<div class="card">
      <canvas class="vdsno" width="120" height="120"></canvas>
      <div class="vdband">\u{2744}\u{FE0F} ${'20 SNÖFLINGOR'} \u{2744}\u{FE0F}</div>
      <div class="vdfigur">\u{1F9E5}</div>
      <div class="logo vilogo">${'VINTERDRÄKTEN ÄR DIN'}</div>
      <div class="ogtext">${'DINA FÖRBAND STRIDER NU I VINTERGARDETS VITA UNIFORMER. DRÄKTEN ÄR DIN FÖR ALLTID – SLÅ AV OCH PÅ DEN I VINTEROFFENSIVEN.'}</div>
      <button class="btn" id="vdav">\u{1F9E5} ${'VINTERDRÄKTEN'}: ${st.pa ? 'PÅ' : 'AV'}</button>
      <button class="btn amber" id="vdok">${'TILL STRIDEN!'}</button>
    </div>`;
    ov.classList.add('show');
    snoICanvas(ov.querySelector('.vdsno'), () => ov.classList.contains('show'));
    stat('vinter_drakt_visad');
    return 600;
  }
  draktRuta.vantar = true;

  // pixelsnön (samma uttryck som Julfredens: fyrkantiga flingor i gräddvitt)
  function snoICanvas(cv, lever, tathet = 1) {
    if (!cv || stilla()) return;
    const g = cv.getContext('2d');
    const fl = [];
    const ny = (topp) => ({ x: Math.random() * cv.width, y: topp ? -4 : Math.random() * cv.height, v: 0.15 + Math.random() * 0.35, s: Math.random() < 0.25 ? 2 : 1, d: Math.random() * 6.28 });
    const N = Math.round((cv.width * cv.height) / 900 * tathet);
    for (let i = 0; i < N; i++) fl.push(ny(false));
    const rita = () => {
      if (!cv.isConnected || !lever()) { g.clearRect(0, 0, cv.width, cv.height); cv.dataset.igang = ''; return; }
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = '#fff8ec';
      for (const f of fl) {
        f.y += f.v; f.d += 0.02; f.x += Math.sin(f.d) * 0.15;
        if (f.y > cv.height + 2) Object.assign(f, ny(true));
        g.globalAlpha = f.s === 2 ? 0.9 : 0.6;
        g.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
      }
      requestAnimationFrame(rita);
    };
    cv.dataset.igang = '1';
    requestAnimationFrame(rita);
  }
  // snön över klotet: en duk bakom panelerna (z 39, under spelets scanlines), en bildpunkt = 2 × 2 skärmpixlar
  function snoOverKlotet() {
    let cv = $('#vinsno');
    const pa = pagar() && iRiket() && !$('#spaceview')?.classList.contains('show') && !S()?.battle && !stilla();
    if (!pa) { if (cv) cv.hidden = true; return; }
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'vinsno';
      document.body.appendChild(cv);
    }
    const w = Math.ceil(innerWidth / 2), h = Math.ceil(innerHeight / 2);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.dataset.igang = ''; }
    cv.hidden = false;
    if (!cv.dataset.igang) snoICanvas(cv, () => !cv.hidden && !document.hidden, 0.6);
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
    raknare();
    snoOverKlotet();
    if (pagar() && st.visad !== idag() && lugnt()) { st.visad = idag(); spara(); visa(); }
  }, 1000);
  window.__vinter = { las: () => st, visa, vakt, ge, draktRuta, ko: () => KO.length, nollstall: () => { st = { sno: 0, dagar: [], veckor: [], segrar: [], fatt: [], drakt: false, pa: false, bas: null, vbas: null, visad: null }; spara(); kladsel(); } };
})();
