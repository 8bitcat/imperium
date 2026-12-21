// SVITEN, NOTISERNA, NYTT I APPEN OCH BJUD IN EN KOMPIS (Carl 12-09: «notiser … om att spela och få streaks … bjuda in en
// kompis att spela med … när vi släpper nya saker ska vi kunna få notiser om att det kommit nya saker»). Bara i appen.
//
//   • SVITEN: varje dag du öppnar Imperium växer din svit (🔥 dagar i rad). Varje dag har en belöning i en vecka som
//     går runt (dag 7 = kistan), och varje ny vecka i rad ger 50 % mer (högst 3 gånger). Belöningen läggs i riket du
//     spelar solo, som köpen (app.js __appBelon); utan solospel väntar den. Aldrig i rummen (det vore fusk mot kompisarna).
//   • NOTISERNA är lokala (@capacitor/local-notifications): telefonen visar dem själv, ingen server och ingen data
//     lämnar telefonen. Frågan om lov kommer först efter den första belöningen, med vår egen ruta före Apples (Apple vill
//     att reklam och påminnelser är något spelaren valt). Högst en notis om dagen: i morgon din vanliga tid (din svit
//     och morgondagens belöning), i morgon kväll 21 om sviten är på väg att brytas, om tre dagar och om en vecka (riket
//     väntar). Varje gång appen öppnas eller läggs undan planeras de om, så den som spelar får inga påminnelser.
//     Av och på i ☰-menyn (🔔 NOTISER).
//   • NYTT I APPEN: första gången en ny version öppnas visas vad som är nytt (NYHETER nedan). Dessutom hämtas
//     https://8bitcat.github.io/imperium/nyheter.json när appen öppnas: en nyhet med ett datum i framtiden blir en
//     notis den dagen (så att alla som spelat på sistone får veta när en ny version eller ett nytt steg kommer), och en
//     nyhet från de senaste dagarna visas i appen. Filen ändras i repot, ingen ny app behövs.
//   • BJUD IN EN KOMPIS: rummets ruta (RUM ABCD — BJUD IN KOMPISAR) får knappen 📨 BJUD IN EN KOMPIS, som öppnar
//     telefonens dela-ruta (Meddelanden, WhatsApp …) med appens App Store-länk och rummets kod i texten (12-15).
//     Gamla inbjudningar (8bitcat.github.io/imperium/rum/?k=ABCD → imperium://rum/ABCD) går fortfarande in i rummet.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s) => document.querySelector(s);
  const S = () => window.IMPERIUM;
  const solo = () => S()?.solo;
  const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
  const plug = (n) => (native() ? window.Capacitor?.Plugins?.[n] || null : null) || window.__notisTest?.[n] || null;
  const B = () => window.__appBelon || null;
  // ett solospel med ett hemland, på kartan (inte startmenyn, inte ett rum)
  const iRiket = () => !!solo()?.home && !!solo()?.nation && S()?.mode !== 'player' && !document.querySelector('#menu')?.classList.contains('show');
  const meddela = (t, ms) => (B()?.meddela ? B().meddela(t, ms) : console.log(t));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const NYCKEL = 'imperium.app.svit';
  const NAMN = 'imperium.app.namn';
  const RUMLANK = 'imperium.app.rumlank';
  const NYHET_URL = 'https://8bitcat.github.io/imperium/nyheter.json';
  const APPSTORE_ID = '6840295031';
  const APPSTORE = 'https://apps.apple.com/app/id' + APPSTORE_ID;   // (samma länk som flerspel8.dela delar)

  const nyVarld = () => { try { return localStorage.getItem('imperium.nytt.venus') !== '1'; } catch { return false; } };
  // vad som är nytt i varje version (visas en gång, första gången versionen öppnas)
  const NYHETER = {
    '1.6': [
      '\u{1F7E1} NY VÄRLD: VENUS – 322 RIKTIGA TERRITORIER UR NASA:S KARTA OCH VESPERHOVET, DEN STARKASTE ARTEN HITTILLS',
      '\u{1F3FA} TOLV RELIKER PÅ MÅNEN, MARS OCH VENUS – HITTA ALLA OCH FÅ RIKETS GYLLENE GLANS',
      '\u{2728} RIKETS GLANS: SEX GLÖDANDE KANTER RUNT DITT RIKE PÅ JORDGLOBEN',
      '\u{1F3C6} SEX NYA PRESTATIONER OCH TOPPLISTAN RYMDRIKET I GAME CENTER',
    ],
    '1.5': [
      '\u{1F384} JULFREDEN 20–31 DECEMBER: TOLV LUCKOR MED JULGÅVOR OCH ETT JULUPPDRAG VARJE DAG',
      '\u{1F3C6} GAME CENTER: TOPPLISTOR OCH 13 PRESTATIONER – TRYCK PÅ GAME CENTER I MENYN',
    ],
    '1.4': [
      '\u{1F680} RYMDEN: FORSKA FRAM MÅNLANDNINGEN OCH MARS – 656 RIKTIGA TERRITORIER OCH TVÅ FRÄMMANDE ARTER',
      '\u{1F47D} BESEGRA EN FRÄMMANDE ART EN GÅNG – SEN KAN DU BÖRJA SOM DEN I ALLA NYA SPEL',
      '\u{1F50A} LJUDET: EPISK MUSIK PÅ JORDGLOBEN OCH RIKTIGA STRIDSLJUD – STÄNG AV MED MUSIK OCH LJUD',
      '\u{1F91D} VÄNNER: DEN DU BJUDER IN BLIR DIN VÄN OCH FÅR EN NOTIS NÄR DU ÖPPNAR ETT RUM',
      '\u{1F4B0} FYLL PÅ: RÄCKER INTE PENGARNA ELLER MAKTEN FINNS EN KNAPP DIREKT UNDER VARNINGEN',
    ],
    '1.3': [
      '\u{1F9ED} NYA MENYER: FASTA KNAPPAR TILL VÄNSTER, ATT GÖRA OCH RIKET I FEM GRUPPER',
      '\u{1F525} DIN SVIT: ÖPPNA IMPERIUM VARJE DAG OCH FÅ EN BELÖNING – DAG 7 ÄR KISTAN',
      '\u{1F4E8} BJUD IN EN KOMPIS TILL DITT RUM MED ETT TRYCK',
      '\u{1F3D9}\u{FE0F} STRIDER I STÄDER, KULLAR, TRÄSK OCH FYRA NYA NATURTYPER',
      '\u{1F454} KABINETTET: UNGA MINISTRAR, HUMÖR, LOJALITET OCH SAMTAL',
      '\u{1F4F1} SOCIALA MEDIER, STRAFFEN OCH TRE NYA LAGAR',
    ],
  };
  // (1.3 fick menyerna, sviten och slagfälten, som först var tänkta till 1.4 – 12-10 fick 1.4 en egen lista)

  // ---------- sparat ----------
  const las = () => {
    try { const v = JSON.parse(localStorage.getItem(NYCKEL) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
  };
  let st = las();
  st.vantar ||= [];
  st.timmar ||= [];
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch { /* fullt */ } };
  const datum = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dagFran = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return datum(d); };

  // ---------- belöningarna ----------
  const VECKA = [
    { ikon: '\u{1F4B0}', namn: 'STATSKASSA', innehall: [{ typ: 'pengar', dagar: 5 }] },
    { ikon: '\u{1F52C}', namn: 'FORSKNING', innehall: [{ typ: 'rp', dagar: 5 }] },
    { ikon: '\u{1F4B0}', namn: 'STOR STATSKASSA', innehall: [{ typ: 'pengar', dagar: 10 }] },
    { ikon: '\u{2696}\u{FE0F}', namn: 'POLITISK MAKT', innehall: [{ typ: 'pp', dagar: 10 }] },
    { ikon: '\u{1F52C}', namn: 'STORT FORSKNINGSANSLAG', innehall: [{ typ: 'rp', dagar: 15 }] },
    { ikon: '\u{1FA96}', namn: 'REKRYTER', innehall: [{ typ: 'man', dagar: 10 }] },
    { ikon: '\u{1F381}', namn: 'KISTAN', innehall: [{ typ: 'pengar', dagar: 20 }, { typ: 'rp', dagar: 20 }, { typ: 'pp', dagar: 10 }, { typ: 'man', dagar: 10 }] },
  ];
  const belonFor = (dag) => {
    const b = VECKA[(dag - 1) % 7];
    const f = 1 + 0.5 * Math.min(3, Math.floor((dag - 1) / 7));
    return { ...b, f, innehall: b.innehall.map((x) => ({ typ: x.typ, dagar: Math.round(x.dagar * f) })) };
  };
  const ENHET = { pengar: 'DAGARS INKOMST', rp: 'DAGARS FORSKNING', pp: 'DAGARS POLITISKA MAKT', man: 'DAGARS REKRYTER' };
  // vad belöningen är värd i riket du spelar nu, annars i dagar
  const vardeText = (b) => {
    const v = solo()?.nation && B()?.varde?.(b.innehall);
    if (v?.length) return '+' + B().belopp(v);
    return b.innehall.map((x) => `${x.dagar} ${ENHET[x.typ]}`).join(' + ');
  };

  // ---------- sviten ----------
  // räknas när appen öppnas eller kommer tillbaka: i går → +1, tidigare → börjar om
  function rakna() {
    const idag = datum();
    if (st.senast === idag) return false;
    const bruten = st.senast && st.senast !== dagFran(-1) ? st.dagar || 0 : 0;
    st.dagar = st.senast === dagFran(-1) ? (st.dagar || 0) + 1 : 1;
    st.bruten = bruten > 1 ? bruten : 0;
    st.senast = idag;
    st.basta = Math.max(st.basta || 0, st.dagar);
    spara();
    return true;
  }
  function noteraTimme() {
    const h = new Date().getHours();
    st.timmar = [...st.timmar.slice(-9), h];
    spara();
  }
  // din vanliga tid: medianen av de senaste öppningarna, mellan 9 och 20 (utan historik: 18)
  const vanligTimme = () => {
    const t = [...(st.timmar || [])].sort((a, b) => a - b);
    const m = t.length ? t[Math.floor(t.length / 2)] : 18;
    return Math.min(20, Math.max(9, m));
  };

  function visaSvit() {
    let ov = $('#appsvit');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appsvit';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    const dag = st.dagar || 1;
    const hamtad = st.hamtad === datum();
    const b = belonFor(dag);
    const start = Math.floor((dag - 1) / 7) * 7 + 1;
    const rutor = Array.from({ length: 7 }, (_, i) => {
      const d = start + i, x = belonFor(d);
      const kl = d < dag || (d === dag && hamtad) ? 'klar' : d === dag ? 'idag' : '';
      return `<div class="svd ${kl}"><small>DAG ${d}</small><span>${x.ikon}</span><b>${d < dag || (d === dag && hamtad) ? '\u{2713}' : x.namn}</b></div>`;
    }).join('');
    ov.innerHTML = `<div class="card svcard">
      <div class="svflamma">\u{1F525}</div>
      <div class="logo" style="font-size:16px">${dag === 1 ? 'DAG 1' : `${dag} DAGAR I RAD`}</div>
      <div class="tagline">${st.bruten ? `DIN SVIT PÅ ${st.bruten} DAGAR BRÖTS – EN NY BÖRJAR I DAG. ` : ''}ÖPPNA IMPERIUM VARJE DAG – DAG 7 ÄR KISTAN, OCH VARJE NY VECKA I RAD GER MER.</div>
      <div class="svrad">${rutor}</div>
      <div class="svbelon">${hamtad ? '\u{2705} DAGENS BELÖNING ÄR HÄMTAD – KOM TILLBAKA I MORGON' : `I DAG: ${b.ikon} ${b.namn}${b.f > 1 ? ` \u{00D7}${String(b.f).replace('.', ',')}` : ''} – ${esc(vardeText(b))}`}</div>
      ${hamtad ? '' : '<button id="svhamta" class="btn amber">\u{1F381} HÄMTA BELÖNINGEN</button>'}
      <button id="svstang" class="btn">${hamtad ? 'STÄNG' : 'SENARE'}</button>
      <div class="svbast">DIN BÄSTA SVIT: ${st.basta || dag} DAGAR</div>
    </div>`;
    ov.querySelector('#svstang').addEventListener('click', () => { ov.classList.remove('show'); efterSvit(); });
    ov.querySelector('#svhamta')?.addEventListener('click', (e) => {
      st.hamtad = datum();
      if (iRiket() && B()?.ge) {
        // a5: belöningen flyger till kassan och siffran räknar upp
        const fore = kassa();
        const v = B().ge(b.innehall);
        flygIn(e.currentTarget, b.innehall, fore);
        meddela(`\u{1F525} DAG ${dag}: +${B().belopp(v)}`, 5000);
      } else {
        st.vantar.push(b.innehall);
        meddela('\u{1F525} BELÖNINGEN LÄGGS I RIKET NÄR DU SPELAR ETT SOLOSPEL', 5000);
      }
      spara();
      ov.classList.remove('show');
      efterSvit();
    });
    ov.classList.add('show');
  }
  // ---------- belöningen flyger in (apprapporten a5) ----------
  // Mynten (eller forskningen, makten, rekryterna) flyger från knappen till sin siffra i resursraden, och siffran
  // räknar upp med spelets egna format (real.js).
  const RES = { pengar: ['#rmoney', 'money', '\u{1F4B0}'], rp: ['#rrp', 'rp', '\u{1F52C}'], pp: ['#rpp', 'pp', '\u{2696}\u{FE0F}'], man: ['#rman', 'man', '\u{1FA96}'] };
  const kassa = () => ({ ...(window.IMPERIUM?.solo?.res || {}) });
  let fmt = null;
  import('../js/real.js').then((m) => { fmt = m; }).catch(() => {});
  const visaTal = (k, v) => (k === 'money' && fmt?.money ? fmt.money(v) : k === 'man' && fmt?.people ? fmt.people(v) : String(Math.round(v)));
  function flygIn(fran, innehall, fore) {
    const a = fran?.getBoundingClientRect?.();
    if (!a) return;
    const typer = [...new Set((innehall || []).map((x) => x.typ))].filter((t) => RES[t]);
    typer.forEach((typ, ti) => {
      const [sel, k, ikon] = RES[typ];
      const mal = document.querySelector(sel);
      const m = mal?.getBoundingClientRect?.();
      if (!m || !m.width) return;
      for (let i = 0; i < 5; i++) {
        const f = document.createElement('div');
        f.className = 'svflyg';
        f.textContent = ikon;
        const x0 = a.left + a.width / 2 + (i - 2) * 10, y0 = a.top + a.height / 2;
        f.style.left = x0 + 'px';
        f.style.top = y0 + 'px';
        document.body.appendChild(f);
        const dx = m.left + m.width / 2 - x0, dy = m.top + m.height / 2 - y0;
        f.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 60}px)) scale(1.4)`, opacity: 1, offset: 0.45 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.5)`, opacity: 0.2 }],
        { duration: 850 + i * 70, delay: ti * 160, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }).onfinish = () => f.remove();
      }
      const v0 = fore?.[k], v1 = kassa()[k];
      if (typeof v0 !== 'number' || typeof v1 !== 'number' || v1 <= v0) return;
      setTimeout(() => {
        const t0 = performance.now(), T = 900;
        const steg = (t) => {
          const q = Math.min(1, (t - t0) / T);
          const el = document.querySelector(sel);   // resursraden ritas om, så elementet hämtas varje gång
          if (el) {
            el.classList.toggle('svraknar', q < 1);
            el.textContent = visaTal(k, q < 1 ? v0 + (v1 - v0) * (1 - Math.pow(1 - q, 3)) : window.IMPERIUM?.solo?.res?.[k] ?? v1);
          }
          if (q < 1) requestAnimationFrame(steg);
        };
        requestAnimationFrame(steg);
      }, 800 + ti * 160);
    });
  }
  // 12-21 a8: samma flygning för målen, kampanjen, julgåvorna och vinterns belöningar. delar = vad __appBelon.ge gav
  // ([{typ, v}]), redan lagt i kassan: siffran räknar upp från värdet före gåvan. fran = knappen (eller null = mitten).
  function flyg(fran, delar) {
    if (!Array.isArray(delar) || !delar.length) return;
    const RK = { pengar: 'money', rp: 'rp', pp: 'pp', man: 'man' };
    const fore = kassa();
    for (const d of delar) if (RK[d.typ] && typeof fore[RK[d.typ]] === 'number') fore[RK[d.typ]] -= d.v || 0;
    const el = fran?.getBoundingClientRect ? fran : { getBoundingClientRect: () => ({ left: innerWidth / 2 - 20, top: innerHeight * 0.45, width: 40, height: 40 }) };
    flygIn(el, delar.map((d) => ({ typ: d.typ })), fore);
  }
  // belöningar som väntar på ett solospel
  function vantandeBelon() {
    if (!st.vantar.length || !iRiket() || !B()?.ge) return;
    const alla = st.vantar.splice(0);
    spara();
    const fore = kassa();
    const v = alla.flatMap((x) => B().ge(x));
    const mitt = { getBoundingClientRect: () => ({ left: innerWidth / 2 - 20, top: innerHeight * 0.45, width: 40, height: 40 }) };
    flygIn(mitt, alla.flat(), fore);
    if (v.length) meddela(`\u{1F525} DIN SVITS BELÖNING LIGGER NU I RIKET: +${B().belopp(v)}`, 5000);
  }

  // när är det lugnt att visa en ruta: inte i en strid, en händelse eller en annan ruta
  const lugnt = () => !S()?.battle && !document.documentElement.classList.contains('sverovrar') && !document.querySelector('.overlay.show:not(#menu), #battle.show, #nation.show, #eventovl.show, #msheet.show');

  // ---------- notiserna ----------
  const LN = () => plug('LocalNotifications');
  const IDS = [9001, 9002, 9003, 9004];
  const kl = (dagar, timme, minut = 0) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(timme, minut, 0, 0); return d; };
  function rikeNamn() {
    const s = solo();
    if (!s?.home) return 'DITT RIKE';
    const f = s.nation?.formation?.name;
    const c = window.__imperium?.globe?.getCountry?.(s.home);
    return String(f || c?.name || 'DITT RIKE').toUpperCase();
  }
  function saknarText() {
    const s = solo();
    if (!s?.nation) return 'VÄRLDEN STÅR STILL OCH VÄNTAR PÅ DITT FÖRSTA DRAG. VÄLJ ETT LAND OCH BYGG DITT IMPERIUM.';
    const krig = Object.keys(s.wars || {}).length;
    if (krig) return 'KRIGET VÄNTAR PÅ DIN ORDER. FRONTEN STÅR STILL TILLS DU KOMMER TILLBAKA.';
    if (!(s.researchQueue || []).length) return 'FORSKARNA HAR INGET ATT GÖRA. VÄLJ NÄSTA UPPFINNING OCH HÅLL FÖRSPRÅNGET.';
    if ((s.res?.pp || 0) >= 60) return `DU HAR ${Math.round(s.res.pp)} \u{2696}\u{FE0F} POLITISK MAKT SOM VÄNTAR PÅ NÄSTA LAG.`;
    return 'FOLKET VÄNTAR PÅ DITT NÄSTA BESLUT. VÄRLDEN STÅR STILL TILLS DU KOMMER TILLBAKA.';
  }
  async function planera() {
    const P = LN();
    if (!P) return;
    try {
      await P.cancel({ notifications: IDS.map((id) => ({ id })) });
    } catch { /* inga planerade */ }
    if (st.notiser !== true) return;
    try {
      const lov = await P.checkPermissions();
      if (lov?.display !== 'granted') return;
    } catch { return; }
    const dag = st.hamtad === datum() ? (st.dagar || 1) : Math.max(0, (st.dagar || 1) - 1);
    const nasta = belonFor(dag + 1);
    const t = vanligTimme();
    // s4: notisen dag 2 pekar till DAGENS KRIS (scenario.js) – ett nytt land i kris, samma för alla, med topplista
    const kris = dag + 1 === 2 ? window.__scenario?.imorgon?.() : null;
    const lista = [
      kris
        ? { id: 9001, title: `\u{1F525} DAGENS KRIS: ${kris.namn}`, body: `${kris.hot.namn}. SAMMA KRIS FÖR ALLA I DAG – HUR MÅNGA POÄNG KLARAR DU? DAG 2 I RAD GER DESSUTOM ${nasta.ikon} ${nasta.namn}.`, schedule: { at: kl(1, t) }, lank: 'kris' }
        : { id: 9001, title: `\u{1F525} DAG ${dag + 1} I RAD VÄNTAR`, body: `ÖPPNA IMPERIUM OCH HÄMTA ${nasta.ikon} ${nasta.namn}. ${dag >= 2 ? `DIN SVIT ÄR ${dag} DAGAR – HÅLL DEN VID LIV!` : 'BÖRJA EN SVIT – DAG 7 ÄR KISTAN.'}`, schedule: { at: kl(1, t) } },
      { id: 9003, title: `\u{1F451} ${rikeNamn()} SAKNAR DIG`, body: saknarText(), schedule: { at: kl(3, t) } },
      // 1.6: den som slutat spela och aldrig öppnat Venus får veta att en ny värld är öppen (E6, «Ny värld öppen!»)
      nyVarld()
        ? { id: 9004, title: '\u{1F7E1} NY VÄRLD ÖPPEN!', body: 'VENUS OCH VESPERHOVET VÄNTAR: 322 NYA TERRITORIER, TOLV RELIKER ATT HITTA OCH EN TREDJE FRÄMMANDE ART.', schedule: { at: kl(7, t) } }
        : { id: 9004, title: '\u{1F30D} DITT IMPERIUM VÄNTAR', body: `DIN BÄSTA SVIT ÄR ${st.basta || 1} DAGAR. BÖRJA EN NY I DAG – DAG 1 GER EN STATSKASSA.`, schedule: { at: kl(7, t) } },
    ];
    // kvällen i morgon: sviten bryts vid midnatt (bara när det finns en svit att förlora, och inte samma timme)
    if (dag >= 2 && t < 21) lista.push({ id: 9002, title: `\u{23F3} DIN SVIT PÅ ${dag} DAGAR BRYTS I NATT`, body: `ETT TRYCK RÄDDAR DEN – OCH DAG ${dag + 1} GER ${nasta.ikon} ${nasta.namn}.`, schedule: { at: kl(1, 21) } });
    try {
      await P.schedule({ notifications: lista.map(({ lank, ...n }) => ({ ...n, title: tr(n.title), body: tr(n.body), extra: { lank: lank || 'svit' } })) });
    } catch (e) { console.warn('notiserna', e); }
  }
  // (texterna går genom språkens ordlista som allt annat; mallar med tal har sina delar redan översatta där det går)
  const tr = (x) => x;

  // vår egen fråga före Apples
  function fragaOmNotiser() {
    if (st.notiser === true || st.notiser === false || !LN()) return false;
    if ((st.fragat || 0) >= 2 || (st.fragatDag && st.fragatDag > dagFran(-3))) return false;
    let ov = $('#appnotisfraga');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appnotisfraga';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">\u{1F514} SKA VI PÅMINNA DIG?</div>
      <div class="tagline">VI SÄGER TILL INNAN DIN SVIT BRYTS, NÄR DIN BELÖNING VÄNTAR OCH NÄR DET KOMMIT NYTT I IMPERIUM. HÖGST EN NOTIS OM DAGEN – OCH DU KAN STÄNGA AV DEM I MENYN.</div>
      <button id="nfja" class="btn amber">\u{1F514} JA, PÅMINN MIG</button>
      <button id="nfnej" class="btn">INTE NU</button>
    </div>`;
    ov.querySelector('#nfnej').addEventListener('click', () => { st.fragat = (st.fragat || 0) + 1; st.fragatDag = datum(); spara(); ov.classList.remove('show'); setTimeout(visaNytt, 400); });
    ov.querySelector('#nfja').addEventListener('click', async () => {
      ov.classList.remove('show');
      await slaPa();
    });
    ov.classList.add('show');
    return true;
  }
  async function slaPa() {
    const P = LN();
    if (!P) return false;
    let ok = false;
    try { ok = (await P.requestPermissions())?.display === 'granted'; } catch { ok = false; }
    window.__imperiumStat?.(ok ? 'notis_ja' : 'notis_nej');   // 📊 statistiken (svaret på iOS-frågan)
    st.notiser = ok;
    st.fragat = (st.fragat || 0) + 1;
    st.fragatDag = datum();
    spara();
    if (ok) { meddela('\u{1F514} NOTISERNA ÄR PÅ – VI PÅMINNER DIG I MORGON', 4000); planera(); }
    else meddela('NOTISERNA ÄR AVSTÄNGDA FÖR IMPERIUM I TELEFONENS INSTÄLLNINGAR – SLÅ PÅ DEM DÄR', 5000);
    ritaMenyknapp();
    setTimeout(visaNytt, 900);
    return ok;
  }
  function efterSvit() {
    // efter den första belöningen: frågan om notiser, sedan nyheterna
    setTimeout(() => { if (!fragaOmNotiser()) visaNytt(); }, 400);
    planera();
  }

  // ---------- nytt i appen ----------
  let version = null;
  async function hamtaVersion() {
    try { version = (await plug('App')?.getInfo?.())?.version || null; } catch { version = null; }
    return version;
  }
  let nyttKo = [];
  function visaNytt() {
    if (!nyttKo.length || !lugnt()) return;
    const n = nyttKo.shift();
    let ov = $('#appnytt');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appnytt';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px">\u{2728} ${esc(n.titel)}</div>
      ${n.text ? `<div class="tagline">${esc(n.text)}</div>` : ''}
      ${n.rader?.length ? `<ul class="nyrader">${n.rader.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      <button id="nyok" class="btn amber">SPELA</button>
    </div>`;
    ov.querySelector('#nyok').addEventListener('click', () => { ov.classList.remove('show'); setTimeout(visaNytt, 300); });
    ov.classList.add('show');
  }
  async function kollaVersion() {
    const v = await hamtaVersion();
    if (!v) return;
    // en rättelse (1.4.1) visar sin huvudversions lista för den som inte redan sett den (1.3 → 1.4.1 ja, 1.4 → 1.4.1 nej)
    const huvud = (x) => String(x || '').split('.').slice(0, 2).join('.');
    const rader = NYHETER[v] || (huvud(st.version) !== huvud(v) ? NYHETER[huvud(v)] : null);
    if (st.version && st.version !== v && rader) nyttKo.push({ titel: `NYTT I IMPERIUM ${v}`, rader });
    st.version = v;
    spara();
  }
  // 1.4.1: {sprak: {sv: {titel, text, rader, rad}, …}} ger nyheten på spelarens språk; äldre appar visar titel/text
  const pasprak = (n) => ({ ...n, ...(n.sprak?.[window.IM_LANG] || {}) });
  const aldre = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };
  // RADEN ÖVERST I STARTMENYN (Carl 12-11: «på startmenyn»): finns en nyare version i App Store står en knapp högst upp
  // i startmenyn tills appen är uppdaterad, och den öppnar App Store. Styrs från nyheter.json med
  // {id: "senaste", senaste: "1.4.2", rad: "⬆️ …", sprak: {sv: {rad}, …}} (utan titel, så att 1.3/1.4 hoppar över den).
  // Sparas i telefonen, så att raden syns direkt när spelet startar, även utan nät.
  function ritaSenaste() {
    const card = $('#menu .card');
    if (!card) return;
    const s = st.senaste ? pasprak(st.senaste) : null;
    let el = $('#appuppd');
    if (!s || !version || !aldre(version, s.senaste)) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('button');
      el.id = 'appuppd';
      el.className = 'btn amber';
      el.addEventListener('click', () => {
        const url = APPSTORE + '?mt=8';
        if (window.__uppdTest) return void window.__uppdTest(url);
        try { window.open(url, '_blank'); } catch { location.href = url; }
      });
      card.prepend(el);
    }
    el.textContent = s.rad || `\u{2B06}\u{FE0F} ${s.senaste}`;
  }
  // nyheter.json: [{id, datum: "YYYY-MM-DDTHH:MM" (svensk tid, lokal i telefonen), titel, text, rader?, minVersion?}]
  async function hamtaNyheter() {
    let lista = null;
    try {
      const r = await fetch(NYHET_URL + '?t=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' });
      if (r.ok) lista = await r.json();
    } catch { return; }
    if (!Array.isArray(lista)) return;
    st.sett ||= [];
    const nu = Date.now();
    const framtid = [];
    // {tillVersion: "1.4.1"}: bara för äldre appar (t.ex. «uppdatera appen»); 1.4.1 och senare hoppar över den
    const v = version || await hamtaVersion();
    for (const n0 of lista.slice(0, 20)) {
      const n = n0 && pasprak(n0);
      if (!n?.id || !n.titel || !n.datum) continue;
      if (n.tillVersion && v && !aldre(v, n.tillVersion)) continue;
      const t = new Date(n.datum).getTime();
      if (!Number.isFinite(t)) continue;
      if (t <= nu && nu - t < 5 * 864e5 && !st.sett.includes(n.id)) { st.sett.push(n.id); nyttKo.push(n); }
      else if (t > nu && t - nu < 60 * 864e5) framtid.push({ n, t });
    }
    st.sett = st.sett.slice(-50);
    st.senaste = lista.find((x) => x?.id === 'senaste' && x.senaste) || null;
    spara();
    ritaSenaste();
    // kommande nyheter blir notiser den dagen (id 9100…)
    const P = LN();
    if (!P || st.notiser !== true) return;
    try {
      const vantande = (await P.getPending())?.notifications || [];
      const gamla = vantande.filter((x) => x.id >= 9100 && x.id < 9200).map((x) => ({ id: x.id }));
      if (gamla.length) await P.cancel({ notifications: gamla });
      if (framtid.length) {
        await P.schedule({ notifications: framtid.slice(0, 10).map(({ n, t }, i) => ({
          id: 9100 + i, title: `\u{2728} ${n.titel}`, body: n.text || 'DET HAR KOMMIT NYTT I IMPERIUM – ÖPPNA OCH SE!', schedule: { at: new Date(t) }, extra: { lank: 'nytt' },
        })) });
      }
    } catch (e) { console.warn('nyheterna', e); }
  }

  // ---------- bjud in en kompis ----------
  // (Carl 12-15, Kontrolltornet «Dela + Fler spel»: allt som delas till en kompis är appens riktiga App Store-länk,
  // aldrig en webbsida. Rummets kod står i texten; kompisen hämtar appen, trycker SPELA MED KOMPISAR och skriver koden.
  // flerspel8.js (kopierad oförändrad från appar-8bitcat/klient) delar via Capacitor Share → navigator.share → kopiera.
  // Den gamla rum-länken (8bitcat.github.io/imperium/rum/?k=…&v=<vän-id>) delas inte längre; sidan finns kvar för
  // länkar som redan skickats, och imperium://rum/ABCD?v=… fungerar fortfarande.)
  // 1.6.2: med vänkoden (vanner.js) i texten blir kompisen din vän under 🤝 VÄNNER; utan nät delas texten utan den
  const delaText = (kod, vk) => (vk
    ? `\u{2694}\u{FE0F} SPELA IMPERIUM MED MIG! HÄMTA APPEN, TRYCK SPELA MED KOMPISAR OCH SKRIV MIN KOD: ${kod} · BLI MIN VÄN: TRYCK VÄNNER OCH SKRIV ${vk}`
    : `\u{2694}\u{FE0F} SPELA IMPERIUM MED MIG! HÄMTA APPEN, TRYCK SPELA MED KOMPISAR OCH SKRIV MIN KOD: ${kod}`);
  // vänkoden, men aldrig mer än 3 sekunders väntan innan delningsrutan öppnas
  const vanKod = () => Promise.race([window.__vanner?.minKod?.() || Promise.resolve(null), new Promise((r) => setTimeout(() => r(null), 3000))]).catch(() => null);
  async function delaApp(kod) {
    const F = window.flerspel8;
    const text = delaText(kod, await vanKod());
    let svar = 'avbruten';
    try { svar = F ? await F.dela({ id: APPSTORE_ID, text, titel: 'IMPERIUM' }) : 'avbruten'; } catch { /* nedan */ }
    if (svar === 'kopierad') meddela('LÄNKEN ÄR KOPIERAD – KLISTRA IN DEN TILL DIN KOMPIS', 4000);
    else if (svar !== 'delad' && !F) meddela(`GE DIN KOMPIS KODEN ${kod}`, 5000);
    return svar;
  }
  async function bjudIn(kod) {
    window.__vanner?.bjudIn?.();   // (frågan om notiser, så att dina vänner kan få «kompis väntar»)
    return delaApp(kod);
  }
  // rummets ruta i appen: webbspelets QR och KOPIERA LÄNKEN pekar på capacitor://localhost/…?room= (sidan i appen,
  // som ingen kompis kan öppna). I appen visar QR-rutan App Store-länken, och KOPIERA LÄNKEN kopierar inbjudan med den.
  function rumRutan() {
    const kod = $('#qrcodeTxt')?.textContent.trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(kod || '')) return;
    window.__vanner?.minKod?.();   // (hämtas i förväg, så att kopiera/dela inte väntar på nätet efter trycket)
    const img = $('#qrimg img');
    if (img && window.qrcode && img.dataset.app !== APPSTORE) {
      try {
        const qr = window.qrcode(0, 'M');
        qr.addData(APPSTORE);
        qr.make();
        img.src = qr.createDataURL(5, 2);
        img.dataset.app = APPSTORE;
      } catch { /* QR:en får vara */ }
    }
    const u = $('#qrurl');
    const kort = APPSTORE.replace(/^https?:\/\//, '');
    if (u && u.textContent !== kort) u.textContent = kort;   // (annars väcker ändringen observatören igen)
    const c = $('#qrcopy');
    if (c) c.onclick = async () => {
      try { await navigator.clipboard.writeText(`${delaText(kod, await vanKod())} ${APPSTORE}`); meddela('LÄNKEN ÄR KOPIERAD – KLISTRA IN DEN TILL DIN KOMPIS', 4000); }
      catch { meddela(`GE DIN KOMPIS KODEN ${kod}`, 5000); }
    };
  }
  function kopplaRum() {
    const qp = $('#qrpanel');
    if (!qp) return;
    // (showRoomCode i main.js skriver koden, QR:en och onclick i samma svep; observatören körs efteråt och vinner)
    new MutationObserver(rumRutan).observe(qp, { childList: true, characterData: true, subtree: true });
    const knapp = document.createElement('button');
    knapp.id = 'appbjudin';
    knapp.className = 'btn amber';
    knapp.innerHTML = '\u{1F4E8} BJUD IN EN KOMPIS';
    knapp.addEventListener('click', () => { const k = $('#qrcodeTxt')?.textContent.trim(); if (k) bjudIn(k); });
    ($('#qrcopy') || qp.lastElementChild)?.before(knapp);
    // spara namnet, så att en inbjudan går direkt in i rummet nästa gång
    const sparaNamn = () => { const n = $('#joinname')?.value.trim(); if (n) try { localStorage.setItem(NAMN, n); } catch { /* */ } };
    $('#btnCreate')?.addEventListener('click', sparaNamn, true);
    $('#btnJoinGo')?.addEventListener('click', sparaNamn, true);
    $('#btnJoin')?.addEventListener('click', () => setTimeout(() => {
      const f = $('#joinname');
      if (f && !f.value) try { f.value = localStorage.getItem(NAMN) || ''; } catch { /* */ }
    }, 50));
  }
  // imperium://rum/ABCD (från inbjudningssidan): in i rummet från startmenyn
  function rumLank(url) {
    const m = /^(?:imperium:\/\/|\/?)rum\/([A-Z0-9]{4})\b/i.exec(String(url || '').trim());
    if (!m) return false;
    const kod = m[1].toUpperCase();
    if (!$('#menu')?.classList.contains('show')) {
      // mitt i ett parti: spara koden och gå till startmenyn (omladdningen sparar partiet, som TILL STARTMENYN)
      try { sessionStorage.setItem(RUMLANK, kod); } catch { /* */ }
      try { window.dispatchEvent(new Event('pagehide')); } catch { /* */ }
      location.reload();
      return true;
    }
    gaIn(kod);
    return true;
  }
  function gaIn(kod) {
    $('#btnJoin')?.click();
    setTimeout(() => {
      const kf = $('#joincode'), nf = $('#joinname');
      if (!kf || !nf) return;
      kf.value = kod;
      if (!nf.value) try { nf.value = localStorage.getItem(NAMN) || ''; } catch { /* */ }
      if (nf.value) $('#btnJoinGo')?.click();
      else { nf.focus(); $('#joinerr').textContent = 'SKRIV DITT NAMN OCH TRYCK GÅ MED I RUMMET'; }
    }, 300);
  }

  // ---------- ☰-menyn: din svit och notiserna ----------
  function ritaMenyknapp() {
    const b = $('#appnotisknapp');
    if (b) b.innerHTML = `\u{1F514} NOTISER: ${st.notiser === true ? 'PÅ' : 'AV'}`;
    const s = $('#appsvitknapp');
    if (s) s.innerHTML = `\u{1F525} DIN SVIT: ${st.dagar || 1} ${(st.dagar || 1) === 1 ? 'DAG' : 'DAGAR'}`;
  }
  function kopplaMeny() {
    const meny = $('#appmeny'), ut = meny?.querySelector('[data-g="ut"]');
    if (!ut) return setTimeout(kopplaMeny, 300);
    const ny = (id, fn) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = id;
      b.addEventListener('click', (e) => { e.stopPropagation(); meny.classList.remove('oppen', 'frailen'); fn(); });
      ut.before(b);
    };
    ny('appsvitknapp', visaSvit);
    if (LN()) {
      ny('appnotisknapp', async () => {
        if (st.notiser === true) { st.notiser = false; spara(); await planera(); meddela('\u{1F515} NOTISERNA ÄR AVSTÄNGDA', 3000); ritaMenyknapp(); }
        else await slaPa();
      });
    }
    ritaMenyknapp();
  }

  // ---------- öppna, lägga undan, komma tillbaka ----------
  let visadIdag = null;
  function vidOppning() {
    const forsta = !st.senast;   // m1: allra första gången går appen direkt till guiden, svitrutan först dag 2
    const ny = rakna();
    if (forsta) visadIdag = datum();
    noteraTimme();
    ritaMenyknapp();
    if ((ny || st.hamtad !== datum()) && visadIdag !== datum()) {
      const vanta = () => {
        if (!lugnt()) return void setTimeout(vanta, 1500);
        visadIdag = datum();
        visaSvit();
      };
      setTimeout(vanta, 1500);
    } else setTimeout(visaNytt, 1500);
    planera();
    hamtaNyheter().then(() => setTimeout(() => { if (lugnt()) visaNytt(); }, 2500));
  }
  function koppla() {
    if (!$('#menu') || !$('#appmeny') || !window.__appBelon) return setTimeout(koppla, 250);
    hamtaVersion().then(ritaSenaste);
    kopplaRum();
    kopplaMeny();
    const A = plug('App');
    // 📊 statistiken: appen öppnad genom ett tryck på en av våra notiser
    try {
      LN()?.addListener?.('localNotificationActionPerformed', (e) => {
        window.__imperiumStat?.('notis_oppnad');
        if (e?.notification?.extra?.lank === 'kris') window.__scenario?.oppnaKris?.();   // s4: notisen dag 2 öppnar dagens kris
      })?.catch?.(() => {});
    } catch { /* äldre */ }
    try {
      A?.addListener?.('appStateChange', (e) => { if (e?.isActive) vidOppning(); else planera(); })?.catch?.(() => {});
      A?.addListener?.('appUrlOpen', (e) => rumLank(e?.url))?.catch?.(() => {});
      A?.getLaunchUrl?.().then((r) => { if (r?.url) setTimeout(() => rumLank(r.url), 600); }).catch(() => {});
    } catch { /* äldre */ }
    try { const l = new URLSearchParams(location.search).get('lank'); if (l) setTimeout(() => rumLank(l), 800); } catch { /* */ }
    // en inbjudan som kom mitt i ett parti: appen har laddats om till startmenyn
    try {
      const kod = sessionStorage.getItem(RUMLANK);
      if (kod) { sessionStorage.removeItem(RUMLANK); setTimeout(() => gaIn(kod), 1200); }
    } catch { /* */ }
    kollaVersion().finally(vidOppning);
    setInterval(vantandeBelon, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  window.__notiser = { las: () => st, rakna, visaSvit, planera, bjudIn, rumLank, belonFor, hamtaNyheter, flyg, nytt: () => nyttKo };   // provkörningen (flyg: mal.js, jul.js, vinter.js)
})();
