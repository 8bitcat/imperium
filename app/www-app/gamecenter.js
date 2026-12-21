// GAME CENTER (bonusregel 12, Carl 2026-12-14: «Game Center med topplistor och prestationer … får spelare att komma
// tillbaka»). Pluginet är vårt eget (ios-linux/mall/GameCenterPlugin.swift, jsName GameCenter). Topplistorna och
// prestationerna skapas i App Store Connect med app/tools/asc-gamecenter.mjs – id:na här måste vara samma.
//   • Spelaren loggas in tyst vid start. Spelet väntar aldrig på Game Center, och utan inloggning händer ingenting.
//   • En vakt var 5:e sekund läser riket (window.IMPERIUM.solo) som app.js gör, och sviten och julgåvorna ur
//     localStorage. En prestation rapporteras en gång, och en topplista bara när resultatet blivit bättre.
//   • 🏆 GAME CENTER finns i startmenyn efter ⭐ BETYGSÄTT och i ☰-menyn. Den visar Game Center, eller Apples
//     inloggning om spelaren inte är inloggad.
//   • VECKOLIGAN (imperium-guide s5): veckans poäng (länder × 100 + dagsinkomsten i 💰) går till Game Centers
//     veckotopplista och till vänservern (/liga/poang, högst en gång i minuten och bara när den blivit bättre). Servern
//     delar veckans spelare i ligor om ~30 med liknande resultat. 🏅 VECKOLIGAN visar ligan, och de tio bästa i varje
//     liga får varje måndag en belöning i spelet (pengar, forskning, politisk makt och en medalj) – aldrig ett köp.
(() => {
  const $ = (s) => document.querySelector(s);
  const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
  const GC = () => (native() ? window.Capacitor?.Plugins?.GameCenter || null : null) || window.__gcTest || null;
  const S = () => window.IMPERIUM;
  const solo = () => S()?.mode === 'solo' && S()?.solo?.res ? S().solo : null;
  const ARETS_DAGAR = 120;   // v4/js/realism.js YEAR_DAYS

  const P = (x) => 'imperium.ach.' + x;
  const T = (x) => 'imperium.lb.' + x;
  // s4 DAGENS KRIS (scenario.js): dagens bästa poäng. Topplistan ska vara återkommande (en ny varje dygn) i App Store Connect.
  const KRIS_LB = 'io.eightbitcat.imperium.dagenskris';
  const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // dagens kris skickas en gång per dag och nytt bästa, de andra topplistorna när resultatet blivit bättre än någonsin
  const bastaNyckel = (id) => (id === KRIS_LB ? `${id}@${idag()}` : id);
  // Europa utan Ryssland (och utan Cypern, Turkiet och Kaukasus): ISO-numeriska id:n som i world-atlas
  const EUROPA = ['008', '040', '056', '070', '100', '112', '191', '203', '208', '233', '246', '250', '276', '300', '348',
    '352', '372', '380', '428', '440', '442', '498', '499', '528', '578', '616', '620', '642', '688', '703', '705', '724',
    '752', '756', '804', '807', '826'];

  const KEY = 'imperium.app.gc';
  const las = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch { return {}; } };
  let L = las();
  L.klara ||= []; L.basta ||= {};
  const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* fullt */ } };
  const lsJson = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };

  let inloggad = false, upptagen = false;

  async function loggaIn() {
    const g = GC();
    if (!g) return;
    try { inloggad = !!(await g.signIn())?.inloggad; } catch { inloggad = false; }
  }

  // läget just nu: vilka prestationer som är klara och vad topplistorna ska ha
  function lage() {
    const klara = [], poang = {};
    const s = solo();
    if (s?.home && s.nation) {
      const claims = Object.keys(s.claims || {});
      const erovrade = claims.filter((c) => c !== s.home).length;
      const forsk = Object.values(s.nation.research || {}).reduce((a, x) => a + (+x || 0), 0);
      const lagar = (s.lawLog || []).length;
      const bygg = Object.values(s.cityB || {}).reduce((a, x) => a + (Array.isArray(x) ? x.length : 0), 0);
      const ar = Math.floor((s.clock?.day | 0) / ARETS_DAGAR);
      if (erovrade >= 1) klara.push(P('forsta_landet'));
      if (erovrade >= 5) klara.push(P('land_5'));
      if (erovrade >= 10) klara.push(P('land_10'));
      if (erovrade >= 25) klara.push(P('land_25'));
      if (EUROPA.every((c) => s.claims?.[c])) klara.push(P('europa'));
      if (ar >= 1) klara.push(P('ar_1'));
      if (ar >= 10) klara.push(P('ar_10'));
      if (forsk >= 10) klara.push(P('forskning_10'));
      if (lagar >= 10) klara.push(P('lagar_10'));
      if (bygg >= 25) klara.push(P('byggnader_25'));
      poang[T('storsta_imperiet')] = claims.length;
      const vp = veckoPoang();
      if (vp) poang[`${T('veckans_imperium')}:${veckaAv(Date.now())}`] = vp.poang;
      poang[T('ar_vid_makten')] = ar;
    }
    const svit = lsJson('imperium.app.svit');
    const basta = Math.max(svit?.basta | 0, svit?.dagar | 0);
    if (basta >= 7) klara.push(P('svit_7'));
    if (basta >= 30) klara.push(P('svit_30'));
    if (basta > 0) poang[T('langsta_svit')] = basta;
    const jul = lsJson('imperium.app.jul');
    if (new Set(jul?.gavor || []).size >= 12) klara.push(P('julfreden'));
    // 1.6 VENUS och relikerna (v4/js/space.js): partiets rymd + de besegrade arterna (utanför sparfilerna)
    const sp = s?.space;
    if (sp) {
      const ven = sp.bodies?.venus;
      if (ven?.landed) klara.push(P('venus_landning'));
      if (ven?.alien?.defeated) klara.push(P('vesper_besegrad'));
      if (ven?.allMine) klara.push(P('hela_venus'));
      const rel = (sp.relics || []).length;
      if (rel >= 1) klara.push(P('relik_forsta'));
      if (rel >= 12) klara.push(P('reliker_alla'));
      let terr = 0;
      for (const b of Object.values(sp.bodies || {})) terr += Object.values(b?.owner || {}).filter((o) => o === 'me').length;
      if (terr > 0) poang[T('rymdriket')] = terr;
    }
    const arter = lsJson('imperium.arter') || [];
    if (['xhol', 'karmin', 'vesper'].every((a) => arter.includes(a))) klara.push(P('tre_arter'));
    // 1.6.3 (lobbyrapporten s6): flest länder i en publik värld (lobby.js vet om världen syns i listan)
    const me = S()?.mode === 'player' && !S()?.me?.spec ? S()?.me : null;
    if (me && window.__lobby?.publik?.()) { const n = (me.claims || []).length; if (n > 0) poang[T('flerspel_lander')] = n; }
    const kris = lsJson('imperium.app.scen')?.kris?.[idag()];
    if (kris?.poang > 0) poang[KRIS_LB] = kris.poang | 0;
    return { klara, poang };
  }

  async function vakt() {
    const g = GC();
    if (!g || !inloggad || upptagen) return;
    upptagen = true;
    try {
      const { klara, poang } = lage();
      for (const id of klara) {
        if (L.klara.includes(id)) continue;
        const r = await g.reportAchievement({ id, percent: 100 }).catch(() => null);
        if (r?.ok) { L.klara.push(id); spara(); }
      }
      for (const [id, v] of Object.entries(poang)) {
        const bk = bastaNyckel(id);
        if (!(v > (L.basta[bk] | 0))) continue;
        const r = await g.submitScore({ leaderboardId: id.split(':')[0], score: v }).catch(() => null);
        if (r?.ok) {
          L.basta[bk] = v;
          for (const k of Object.keys(L.basta)) if (k.startsWith(KRIS_LB + '@') && k !== bastaNyckel(KRIS_LB)) delete L.basta[k];   // gårdagens behövs inte
          spara();
        }
      }
    } finally { upptagen = false; }
  }

  async function visa() {
    const g = GC();
    if (!g) return;
    let r = null;
    try { r = await g.show(); } catch { r = null; }
    if (r?.ok === false && r?.inloggad === false) {
      window.__appBelon?.meddela?.('LOGGA IN I GAME CENTER UNDER INSTÄLLNINGAR PÅ DIN IPHONE', 6000);
    }
    // spelaren kan ha loggat in i Apples ruta: läs läget igen om en stund
    setTimeout(loggaIn, 4000);
  }

  function knappar() {
    // startmenyn: direkt efter ⭐ BETYGSÄTT (app.js lägger den efter SPRÅK)
    const bb = $('#btnBetyg'), meny = $('#appmeny');
    if (!bb || !meny) return void setTimeout(knappar, 300);
    if (!$('#btnGC')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = 'btnGC';
      b.innerHTML = '&#127942; GAME CENTER';
      b.addEventListener('click', visa);
      bb.after(b);
    }
    if (!meny.querySelector('[data-g="gc"]')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.dataset.g = 'gc';
      b.innerHTML = '&#127942; GAME CENTER';
      // app.js stänger menyn på klick i den; data-g="gc" känns inte igen där, så vi sköter klicket själva
      b.addEventListener('click', visa);
      const betyg = meny.querySelector('[data-g="betyg"]');
      if (betyg) betyg.after(b); else meny.querySelector('[data-g="ut"]')?.before(b);
    }
  }

  // ---------- VECKOLIGAN (imperium-guide s5) ----------
  // Veckan börjar måndag 00:00 UTC – samma räkning som vänservern (server/src/index.js veckaAv) och Game Centers
  // återkommande topplista (app/tools/asc-gamecenter.mjs, recurrenceStartDate en måndag, P7D).
  const VECKA_MS = 7 * 864e5;
  const veckaAv = (t) => Math.floor((t - 4 * 864e5) / VECKA_MS);
  const LIGA_MS = 60000;   // högst ett /liga/poang i minuten
  // belöningen för förra veckan efter platsen i ligan: dagar av rikets inkomst, som svitens belöningar (notiser.js)
  const PRIS = (plats) => plats === 1 ? [{ typ: 'pengar', dagar: 20 }, { typ: 'rp', dagar: 10 }, { typ: 'pp', dagar: 10 }]
    : plats <= 3 ? [{ typ: 'pengar', dagar: 12 }, { typ: 'rp', dagar: 6 }]
      : [{ typ: 'pengar', dagar: 6 }, { typ: 'rp', dagar: 3 }];
  const MEDALJ = (plats) => (plats === 1 ? '\u{1F947}' : plats === 2 ? '\u{1F948}' : plats === 3 ? '\u{1F949}' : '\u{1F3C5}');
  const LIGANAMN = ['KEJSARLIGAN', 'KUNGALIGAN', 'HERTIGLIGAN', 'GREVELIGAN', 'BARONLIGAN', 'RIDDARLIGAN', 'VÄPNARLIGAN', 'BORGARLIGAN', 'BONDELIGAN'];
  const ligaNamn = (nr) => (nr >= 1 && nr <= LIGANAMN.length ? LIGANAMN[nr - 1] : `LIGA ${nr}`);
  L.liga ||= {};
  L.liga.vantar ||= [];        // [{vecka, plats, nr}] – belöningar som väntar på ett solospel
  L.liga.medaljer ||= {};      // {'1': n, '2': n, '3': n, '10': n}
  // automatiskt bara i appen (eller med en egen provserver), som molnsparningen i vanner.js
  const ligaAuto = () => native() || /[?&]vanserver=/.test(location.search) || !!window.__ligaTest;
  const V = () => window.__vanner || null;
  let REAL = null, NAMN = null;
  import('../js/real.js').then((m) => { REAL = m; }).catch(() => {});
  import('../js/names.js').then((m) => { NAMN = m; }).catch(() => {});
  const flagga = (a2) => (/^[a-z]{2}$/i.test(a2 || '') ? [...a2.toUpperCase()].map((c) => String.fromCodePoint(0x1F1A5 + c.charCodeAt(0))).join('') : '\u{1F3F3}\u{FE0F}');
  const pengar = (v) => (REAL?.money ? REAL.money(v) : `${Math.round(v)} \u{1F4B0}`);
  const tid = (ms) => { const h = Math.max(0, Math.floor(ms / 3600e3)); return h >= 24 ? `${Math.floor(h / 24)} D ${h % 24} H` : `${h} H ${Math.max(0, Math.floor(ms / 60000) % 60)} MIN`; };
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // veckans poäng för soloriket: länder × 100 + dagsinkomsten (i spelets 💰). Samma formel som servern (ligaPoang).
  function veckoPoang() {
    const s = solo();
    if (!s?.home || !s.nation) return null;
    const lander = Object.keys(s.claims || {}).length;
    let rik = 0;
    try { rik = Math.round(window.__imperium?.moneyPerDay?.() || 0); } catch { rik = 0; }
    return { lander, rik, poang: lander * 100 + rik, a2: NAMN?.alpha2?.(s.home) || '' };
  }
  let ligaSkickad = 0, ligaUpptagen = false;
  async function ligaVakt() {
    const v = V();
    if (!v?.post || ligaUpptagen) return;
    ligaUpptagen = true;
    try {
      geLigaPris();
      const vp = veckoPoang();
      const vk = veckaAv(Date.now());
      if (!vp || Date.now() - ligaSkickad < LIGA_MS) return;
      if (L.liga.vecka === vk && vp.poang <= (L.liga.poang | 0)) return;
      ligaSkickad = Date.now();
      await v.sakra?.();
      let namn = '';
      try { namn = (localStorage.getItem('imperium.app.namn') || '').trim().slice(0, 16); } catch { /* */ }
      const r = await v.post('/liga/poang', { lander: vp.lander, rik: vp.rik, a2: vp.a2, namn });
      if (r?.ok) { L.liga.vecka = r.vecka; L.liga.poang = r.poang; spara(); }
    } finally { ligaUpptagen = false; }
  }
  // förra veckans belöning: servern säger om den finns och bokför att den är hämtad, sedan läggs den i riket
  let prisKollad = 0;
  async function kollaPris(lage) {
    const v = V();
    if (!v?.post) return false;
    prisKollad = Date.now();
    if (!lage) await v.sakra?.();
    const f = (lage || await v.post('/liga', {}))?.forra;
    if (!f?.pris || f.hamtad || L.liga.vantar.some((x) => x.vecka === f.vecka)) return false;
    const r = await v.post('/liga/pris', { vecka: f.vecka });
    if (!r?.ok) return false;
    L.liga.vantar.push({ vecka: r.vecka, plats: r.plats, nr: r.nr });
    const m = r.plats <= 3 ? String(r.plats) : '10';
    L.liga.medaljer[m] = (L.liga.medaljer[m] | 0) + 1;
    spara();
    if (solo()) geLigaPris();
    else window.__appBelon?.meddela?.(`${MEDALJ(r.plats)} VECKOLIGAN: PLATS ${r.plats} \u{2013} BELÖNINGEN LÄGGS I RIKET NÄR DU SPELAR ETT SOLOPARTI`, 7000);
    return true;
  }
  function geLigaPris() {
    const B = window.__appBelon;
    if (!L.liga.vantar.length || !solo() || !B?.ge) return;
    const alla = L.liga.vantar.splice(0);
    spara();
    for (const x of alla) {
      const v = B.ge(PRIS(x.plats));
      B.meddela?.(`${MEDALJ(x.plats)} VECKOLIGAN: PLATS ${x.plats} I ${ligaNamn(x.nr)} \u{2013} +${B.belopp(v)}`, 7000);
    }
  }

  function ligaStil() {
    if ($('#appligastil')) return;
    const st = document.createElement('style');
    st.id = 'appligastil';
    // (css(…) med en sträng per argument: språkverktyget i18n-lib.mjs hoppar över anrop till css – det är inte text)
    const css = (...r) => r.join(' ');
    st.textContent = css(
      '#appliga { z-index: 9050; } #appliga .card { max-width: 460px; max-height: 92vh; overflow-y: auto; padding-left: 12px; padding-right: 12px; }',
      '#appliga .tagline { margin-top: 8px; } #alnamn { font-size: 13px; color: #ffb02e; margin: 8px 0 2px; letter-spacing: 2px; }',
      '#alinfo, #alpris, #alforra { font-size: 8px; line-height: 1.7; color: #9fd8ff; margin: 6px 0; }',
      '#alforra { color: #ffb02e; } #almedalj { font-size: 12px; margin: 4px 0; }',
      '#allista { margin: 8px 0; border: 2px solid #1d3a55; } #allista:empty { display: none; }',
      '.alrad { display: grid; grid-template-columns: 26px 22px 1fr auto; gap: 4px 6px; align-items: center; padding: 5px 6px; font-size: 8px; text-align: left; border-top: 1px solid #12283c; }',
      '.alrad:first-child { border-top: 0; } .alrad .alpl { color: #9fd8ff; text-align: right; } .alrad .alfl { font-size: 14px; }',
      '.alrad .alnm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #e8f4ff; }',
      '.alrad .alsm { grid-column: 3 / 4; color: #6f97b8; font-size: 7px; } .alrad .alpo { color: #ffb02e; text-align: right; grid-row: 1 / 3; grid-column: 4; }',
      '.alrad.topp .alpl { color: #ffb02e; } .alrad.jag { background: rgba(255, 176, 46, .16); outline: 2px solid #ffb02e; outline-offset: -2px; }',
      '.alstreck { font-size: 7px; color: #ffb02e; text-align: center; padding: 4px; border-top: 2px dashed #ffb02e; letter-spacing: 1px; }',
      '#appliga .btn, #btnLiga, #appmeny [data-g="liga"] { min-height: 44px; }'
    );
    document.head.appendChild(st);
  }
  function byggLiga() {
    ligaStil();
    const ov = document.createElement('div');
    ov.id = 'appliga';
    ov.className = 'overlay';
    ov.innerHTML = '<div class="card"><div class="logo" style="font-size:14px"></div><div class="tagline" id="alrub"></div>'
      + '<div id="alnamn"></div><div id="alinfo"></div><div id="alforra"></div><div id="almedalj"></div><div id="allista"></div>'
      + '<div id="alpris"></div><button id="algc" class="btn"></button><button id="alstang" class="btn amber"></button></div>';
    document.body.appendChild(ov);
    ov.querySelector('.logo').textContent = '\u{1F3C5} VECKOLIGAN';
    ov.querySelector('#alrub').textContent = 'VARJE VECKA TÄVLAR DU MOT ~30 HÄRSKARE MED LIKNANDE RIKEN. FLER LÄNDER OCH STÖRRE INKOMST GER POÄNG.';
    ov.querySelector('#alpris').textContent = 'DE TIO BÄSTA I VARJE LIGA FÅR EN BELÖNING I SPELET VARJE MÅNDAG: \u{1F947} 20 DAGARS INKOMST + FORSKNING + POLITISK MAKT · \u{1F948}\u{1F949} 12 DAGAR + FORSKNING · \u{1F3C5} 6 DAGAR + FORSKNING';
    ov.querySelector('#algc').textContent = '\u{1F3C6} VISA I GAME CENTER';
    ov.querySelector('#alstang').textContent = 'STÄNG';
    ov.querySelector('#algc').addEventListener('click', visa);
    ov.querySelector('#alstang').addEventListener('click', () => ov.classList.remove('show'));
    return ov;
  }
  async function oppnaLiga() {
    const ov = $('#appliga') || byggLiga();
    ov.querySelector('#algc').style.display = GC() ? '' : 'none';
    ov.querySelector('#alnamn').textContent = '';
    ov.querySelector('#alforra').textContent = '';
    ov.querySelector('#allista').innerHTML = '';
    ov.querySelector('#alinfo').textContent = '…';
    ov.classList.add('show');
    ligaSkickad = 0;
    await V()?.sakra?.();
    await ligaVakt();
    const r = await V()?.post?.('/liga', {});
    if (!r?.ok) { ov.querySelector('#alinfo').textContent = 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE'; return; }
    ritaLiga(r);
    if (await kollaPris(r)) ritaLiga({ ...r, forra: { ...r.forra, hamtad: true } });
  }
  function ritaLiga(r) {
    const ov = $('#appliga');
    if (!ov) return;
    const kvar = tid(r.kvar);
    const med = L.liga.medaljer, medText = [['1', '\u{1F947}'], ['2', '\u{1F948}'], ['3', '\u{1F949}'], ['10', '\u{1F3C5}']].filter(([k]) => med[k]).map(([k, e]) => `${e}\u{00D7}${med[k]}`).join('  ');
    ov.querySelector('#almedalj').textContent = medText ? `DINA MEDALJER: ${medText}` : '';
    const f = r.forra;
    const vantar = f && L.liga.vantar.some((x) => x.vecka === f.vecka);
    ov.querySelector('#alforra').textContent = !f ? '' : !f.pris ? `FÖRRA VECKAN: PLATS ${f.plats} I ${ligaNamn(f.nr)}`
      : vantar ? `${MEDALJ(f.plats)} FÖRRA VECKAN: PLATS ${f.plats} I ${ligaNamn(f.nr)} \u{2013} BELÖNINGEN LÄGGS I RIKET NÄR DU SPELAR ETT SOLOPARTI`
        : `${MEDALJ(f.plats)} FÖRRA VECKAN: PLATS ${f.plats} I ${ligaNamn(f.nr)} \u{2013} BELÖNINGEN ÄR DIN`;
    if (!r.liga) {
      ov.querySelector('#alnamn').textContent = '';
      ov.querySelector('#alinfo').textContent = `SPELA ETT SOLOPARTI FÖR ATT GÅ MED I VECKANS LIGA \u{00B7} VECKAN SLUTAR OM ${kvar}`;
      return;
    }
    ov.querySelector('#alnamn').textContent = `${ligaNamn(r.liga.nr)}`;
    ov.querySelector('#alinfo').textContent = `LIGA ${r.liga.nr} AV ${r.liga.av} \u{00B7} DU ÄR PÅ PLATS ${r.plats} AV ${r.lista.length} \u{00B7} VECKAN SLUTAR OM ${kvar}`;
    let html = '';
    for (const x of r.lista) {
      if (x.plats === r.pris + 1) html += `<div class="alstreck">${esc('\u{25B2} DE TIO BÄSTA FÅR EN BELÖNING PÅ MÅNDAG')}</div>`;
      const nm = x.namn || 'OKÄND HÄRSKARE';
      html += `<div class="alrad${x.jag ? ' jag' : ''}${x.plats <= r.pris ? ' topp' : ''}"><span class="alpl">${x.plats}</span><span class="alfl">${flagga(x.a2)}</span>`
        + `<span class="alnm">${esc(x.jag ? `${nm} (DU)` : nm)}</span><span class="alpo">${x.poang.toLocaleString('sv-SE')}</span>`
        + `<span class="alsm">${esc(x.lander === 1 ? '1 LAND' : `${x.lander} LÄNDER`)} \u{00B7} ${esc(pengar(x.rik))}/DAG</span></div>`;
    }
    ov.querySelector('#allista').innerHTML = html;
    ov.querySelector('.alrad.jag')?.scrollIntoView?.({ block: 'nearest' });
  }
  function ligaKnappar() {
    const gc = $('#btnGC') || $('#btnBetyg'), meny = $('#appmeny');
    if (!gc || !meny) return void setTimeout(ligaKnappar, 300);
    ligaStil();
    if (!$('#btnLiga')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = 'btnLiga';
      b.textContent = '\u{1F3C5} VECKOLIGAN';
      b.addEventListener('click', oppnaLiga);
      gc.after(b);
    }
    if (!meny.querySelector('[data-g="liga"]')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.dataset.g = 'liga';
      b.textContent = '\u{1F3C5} VECKOLIGAN';
      // (som GAME CENTER: app.js stänger menyn, klicket sköter vi själva)
      b.addEventListener('click', oppnaLiga);
      const efter = meny.querySelector('[data-g="gc"]') || meny.querySelector('[data-g="betyg"]');
      if (efter) efter.after(b); else meny.querySelector('[data-g="ut"]')?.before(b);
    }
  }
  function ligaStart() {
    if (!ligaAuto()) return;
    ligaKnappar();
    setTimeout(() => kollaPris().catch(() => {}), 6000);
    setInterval(() => { ligaVakt().catch(() => {}); if (Date.now() - prisKollad > 30 * 60000) kollaPris().catch(() => {}); }, 5000);
  }

  function starta() {
    ligaStart();
    if (!GC()) return;   // webbläsaren: ingen Game Center
    knappar();
    // Apples spårningsfråga först: Game Centers inloggningsruta ovanpå appen fick iOS att tyst hoppa över den (App Review 17 dec)
    Promise.resolve(window.__imperiumATT).catch(() => {}).then(loggaIn).then(vakt);
    setInterval(vakt, 5000);
    // inloggningen kan bli klar senare (Apples ruta eller Inställningar): prova igen när appen kommer tillbaka
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !inloggad) loggaIn(); });
  }
  window.__imperiumGC = { lage, vakt, visa, EUROPA, KRIS_LB, finns: () => !!GC(), veckoPoang, veckaAv, oppnaLiga, ligaVakt, kollaPris, liga: () => JSON.parse(JSON.stringify(L.liga)) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(starta, 1500));
  else setTimeout(starta, 1500);
})();
