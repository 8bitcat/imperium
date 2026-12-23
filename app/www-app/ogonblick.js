// STRIDENS ÖGONBLICK i appen (apprapporten 17 dec): det som händer runt en strid, ovanpå webbspelet.
//   • NEDERLAGET (a8, m14, p4): rött blink och skak när NEDERLAG-rutan kommer, rutan glider in. Webbens text säger
//     varför (förbanden mot varandra) och vad man gör nu (main.js 5.38.1); här läggs MOBILISERING (köpet som redan
//     finns) bredvid FORTSÄTT, och gratisvägen: «ANFALL IGEN OM N DAGAR».
//   • SEGERN (m15, a3): SEGER glider in med en flagga som planteras, och räknaren för rikets länder slår om. Lapparna
//     väntar medan rutan syns (spelvy.js lappkö) och kommer sedan en åt gången.
//   • DET NYA LANDET (m16): efter den första erövringen förklarar ett kort integrationen och vad «saknar landgräns»
//     betyder, med vad man gör åt det. Väntar tills guiden är klar och inget annat ligger framme.
//   • STARTPAKETET SOM ERBJUDANDE (p2): en gång, efter första segern eller första nederlaget. Inget nytt pris och ingen
//     tidsgräns: kortet visar startpaketet (49 kr), som alltid ligger först i butiken.
//   • ETT ERBJUDANDE PER SPELPASS (balansrundan 12-22): startpaketet kommer före MOBILISERING, och aldrig båda i samma pass.
//   • MÄTNINGEN (p1): arme_byggd, krig_rattfardigat, strid (vinst/forlust), erbjudande_visat. Köpen mäts i app.js.
// Webbens main.js lämnar spåren: state.lastDefeat, state.lastVictory, state.firstConquest.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const B = () => window.__appBelon;
  const solo = () => S()?.solo;
  const syns = (el) => !!el && el.classList.contains('show');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const NYCKEL = 'imperium.app.ogonblick';
  let st = {};
  try { st = JSON.parse(localStorage.getItem(NYCKEL) || '{}') || {}; } catch { st = {}; }
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch { /* fullt */ } };
  const stat = (h, f) => { try { B()?.stat?.('h', h, f); } catch { /* ingen statistik */ } };
  // (12-21 a6: inte heller medan erövringen fylls på klotet – kamera.js – eller precis innan den börjar)
  const lugnt = () => !S()?.battle && !document.documentElement.classList.contains('gaktiv') && !document.documentElement.classList.contains('sverovrar') && !window.__kamera?.vantar?.()
    && !document.querySelector('.overlay.show, #battle.show, #nation.show, #eventovl.show, #msheet.show, #appmeny.oppen, #appogk.show');

  // ett spelpass slutar när appen startas om eller har legat undan i en halvtimme
  let passErbjud = false, undan = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) undan = Date.now(); else if (undan && Date.now() - undan > 30 * 60000) passErbjud = false; });

  // ---------- NEDERLAGET ----------
  let sagNederlag = 0;
  async function nederlag(d) {
    sagNederlag = d.at;
    stat('strid', { text: 'forlust' });
    blink();
    const kort = $('#bresult .card');
    if (!kort) return;
    kort.classList.remove('ogin'); void kort.offsetWidth; kort.classList.add('ogin', 'ogskak');
    $('#ogmob')?.remove();
    if (!st.p2 || passErbjud) return;   // startpaketet visas först (efterat), och bara ett erbjudande per pass
    const p = B()?.produkt?.('manskap');
    if (!p) return;
    passErbjud = true;
    const box = document.createElement('div');
    box.id = 'ogmob';
    box.innerHTML = `<div class="ogmobt">\u{1FA96} ${'VILL DU INTE VÄNTA?'}</div>
      <button class="btn amber" id="ogmobk">${esc(p.namn)}${p.mer ? ` (+${esc(p.mer)})` : ''}<span id="ogmobp" style="float:right"></span></button>
      <div class="ogmobg">${d.vila ? `GRATIS: BYGG FÖRBAND OCH ANFALL IGEN OM ${d.vila} DAGAR` : 'GRATIS: BYGG FÖRBAND OCH ANFALL IGEN'}</div>
      <div class="ogmobm"></div>`;
    $('#bresBtn')?.before(box);
    B()?.pris?.('manskap').then((pr) => { const e = $('#ogmobp'); if (e) e.textContent = pr || ''; });
    stat('erbjudande_visat', { plats: 'nederlag', sku: 'manskap' });
    $('#ogmobk').addEventListener('click', async () => {
      const k = $('#ogmobk');
      k.disabled = true;
      box.querySelector('.ogmobm').textContent = '…';
      const svar = await B()?.kop?.('manskap', 'nederlag');
      const m = box.querySelector('.ogmobm');
      if (m) m.textContent = svar || '';
      if (k && /TACK/.test(svar || '')) st.mobKopt = 1, spara();
      else if (k) k.disabled = false;
    });
  }
  function blink() {
    const b = document.createElement('div');
    b.className = 'ogblink';
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 900);
  }

  // ---------- SEGERN ----------
  let sagSeger = 0;
  function seger(v) {
    sagSeger = v.at;
    stat('strid', { text: 'vinst' });
    const kort = $('#bresult .card');
    if (!kort) return;
    kort.classList.remove('ogin'); void kort.offsetWidth; kort.classList.add('ogin');
    $('#ogflagga')?.remove();
    $('#ograknare')?.remove();
    const a2 = S()?.facts?.[v.id]?.a2;
    const f = document.createElement('div');
    f.id = 'ogflagga';
    f.innerHTML = `<span class="ogstang"></span><span class="ogduk">${a2 ? flaggEmoji(a2) : '\u{1F6A9}'}</span>`;
    kort.prepend(f);
    // räknaren: rikets länder (som toppraden), före → efter
    const s = solo();
    const n = 1 + Object.keys(s?.claims || {}).filter((c) => c !== s?.home).length;
    const r = document.createElement('div');
    r.id = 'ograknare';
    r.innerHTML = `DITT RIKE: <span class="ogtal"><b class="ogfore">${n - 1}</b><b class="ognu">${n}</b></span> ${n === 1 ? 'LAND' : 'LÄNDER'}`;
    $('#bresText')?.after(r);
    setTimeout(() => r.classList.add('slagit'), 900);
  }
  // landskoden som flaggemoji (regional indicator); appens typsnitt visar den som bild på iPhone
  const flaggEmoji = (a2) => String(a2).toUpperCase().replace(/[A-Z]/g, (c) => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65));

  // ---------- korten efteråt: det nya landet (m16) och startpaketet (p2) ----------
  function kort(html, knappar) {
    let ov = $('#appogk');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appogk';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="card">${html}<div class="ogkn"></div></div>`;
    const rad = ov.querySelector('.ogkn');
    for (const [text, kl, fn] of knappar) {
      const b = document.createElement('button');
      b.className = 'btn ' + kl;
      b.innerHTML = text;
      b.addEventListener('click', () => fn(b, ov));
      rad.appendChild(b);
    }
    ov.classList.add('show');
    const c = ov.querySelector('.card');
    c.classList.remove('ogin'); void c.offsetWidth; c.classList.add('ogin');
    return ov;
  }
  const stang = (ov) => ov.classList.remove('show');
  function nyttLand(fc) {
    st.m16 = 1;
    spara();
    const namn = S()?.globe?.getCountry?.(fc.cid)?.name?.toUpperCase?.() || '';
    kort(`<div class="logo" style="font-size:13px">\u{1F6A9} ${esc(namn)} ÄR DITT</div>
      <div class="ogtext">${'ETT ERÖVRAT LAND MÅSTE FÖRST INTEGRERAS. DET BÖRJAR I OCKUPATION OCH GER BARA EN DEL AV SIN INKOMST. NÄR INTEGRATIONEN NÅR 100 % ÄR DET EN DEL AV DITT RIKE FULLT UT.'}</div>
      <div class="ogrubrik">LÄGET NU: ${esc(fc.phase || '')} · ${fc.pct} %</div>
      ${fc.adj ? '' : `<div class="ogvarn">\u{2757} ${'LANDET SAKNAR LANDGRÄNS TILL DITT RIKE. DÅ GÅR INTEGRATIONEN MYCKET LÅNGSAMMARE (-60 %) OCH UPPROR BLIR VANLIGARE.'}</div>`}
      <div class="ogrubrik">SÅ GÅR DET FORTARE</div>
      <ul class="oglista">
        <li>${'BYGG UT LANDET: TRYCK PÅ DET OCH VÄLJ BYGG UT ELLER STÄDER'}</li>
        <li>${'HÅLL ORON NERE – LAGARNA OCH POLISEN HJÄLPER'}</li>
        ${fc.adj ? '' : `<li>${'ERÖVRA ETT LAND EMELLAN, SÅ ATT RIKET HÄNGER IHOP'}</li>`}
      </ul>`, [['OK', 'amber', (b, ov) => stang(ov)]]);
  }
  async function erbjudande(plats) {
    passErbjud = true;
    st.p2 = { visad: Date.now(), plats };
    spara();
    const p = B()?.produkt?.('start');
    if (!p) return;
    stat('erbjudande_visat', { plats, sku: 'start' });
    const ov = kort(`<div class="ogband">${'\u{2B50} BILLIGARE ÄN VAR FÖR SIG'}</div>
      <div class="logo" style="font-size:14px">${esc(p.namn)}</div>
      <div class="ogtext">${esc(p.text)}${p.mer ? `<br><b>+${esc(p.mer)}</b>` : ''}</div>
      <div class="ogmobm"></div>`, [
      [`${'KÖP'} <span class="ogpris"></span>`, 'amber', async (b, ov) => {
        b.disabled = true;
        const m = ov.querySelector('.ogmobm');
        m.textContent = '…';
        const svar = await B()?.kop?.('start', 'erbjudande_' + plats);
        m.textContent = svar || '';
        if (/TACK/.test(svar || '')) setTimeout(() => stang(ov), 1800); else b.disabled = false;
      }],
      ['SENARE', '', (b, ov) => stang(ov)],
    ]);
    B()?.pris?.('start').then((pr) => { const e = ov.querySelector('.ogpris'); if (e) e.textContent = pr ? `· ${pr}` : ''; });
  }
  // PROVA RYMDEN (s7): efter första segern en gratis landning på månen, så att spelaren ser vad RYMDEN-köpet ger.
  // space.js: s.space.trial.moon = 'free' gör månen upplåst och uppskjutningen gratis en gång (sedan 'used').
  const kanProva = () => S()?.mode === 'solo' && solo()?.home && !B()?.rymdAgd?.() && !solo()?.space?.trial?.moon
    && !!window.__imperium?.space?.state;
  function provaRymden() {
    st.s7 = 1;
    spara();
    const sp = window.__imperium.space.state();
    sp.trial = { ...(sp.trial || {}), moon: 'free' };
    stat('erbjudande_visat', { plats: 'seger', sku: 'rymden_prov' });
    kort(`<div class="ogband">\u{1F381} ${'EN GÅVA FÖR DIN FÖRSTA SEGER'}</div>
      <div class="logo" style="font-size:14px">\u{1F680} ${'PROVA RYMDEN'}</div>
      <div class="ogtext">${'DIN FÖRSTA EXPEDITION TILL MÅNEN ÄR GRATIS. VÄLJ EN LANDNINGSPLATS OCH SKJUT UPP – RAKETEN, FÖRBANDEN OCH RESAN KOSTAR INGENTING.'}</div>
      <div class="ogtext">${'PÅ MÅNEN FINNS HELIUM-3 OCH METALLER SOM GER PENGAR OCH FORSKNING VARJE DAG. MED RYMDEN-KÖPET OCH FORSKNINGEN RYMDEN V SKJUTER DU UPP FLER, TAR MARS OCH MÖTER DE FRÄMMANDE ARTERNA.'}</div>`, [
      [`\u{1F680} ${'TILL MÅNEN'}`, 'amber', (b, ov) => {
        stang(ov);
        stat('rymd_prov');
        try { window.__imperium.space.open('moon'); } catch { /* rymden laddas */ }
      }],
      ['SENARE', '', (b, ov) => { stang(ov); B()?.meddela?.('\u{1F680} DIN GRATIS LANDNING VÄNTAR UNDER RYMDEN', 4500); }],
    ]);
  }
  // det som väntar på att rutan stängs och det blir lugnt: först det nya landet, sedan erbjudandet
  let efterStrid = null;
  function efterat() {
    if (!efterStrid || !lugnt()) return;
    const fc = S()?.firstConquest;
    // m5: guiden har redan visat det nya landet som sitt steg 6 – då kommer inte kortet en gång till
    if (fc && !st.m16 && window.__guide?.landVisat?.(fc.cid)) { st.m16 = 1; spara(); }
    if (fc && !st.m16) { nyttLand(fc); return; }
    const { plats } = efterStrid;
    efterStrid = null;
    if (plats === 'seger' && !st.s7 && kanProva()) { provaRymden(); return; }
    if (!st.p2 && !passErbjud && solo()?.home) erbjudande(plats);
  }

  // ---------- mätningen (p1): förband och krig ----------
  let forband = null;
  const sagKrig = new Set();
  function matning() {
    const s = solo();
    // under och direkt efter en strid (kravskärmen, resultatrutan) ändras armén av striden, inte av bygget
    if (!s?.home || S()?.mode !== 'solo' || S()?.battle || document.querySelector('#demands.show, #bresult.show')) { forband = null; return; }
    const n = (s.army?.units?.length || 0) + Object.values(s.garrisons || {}).reduce((a, g) => a + (g?.length || 0), 0);
    if (forband != null && n > forband) stat('arme_byggd');
    forband = n;
    for (const [cid, w] of Object.entries(s.wars || {})) {
      const k = `${cid}:${w.total}`;
      if (w.status !== 'justifying' && !sagKrig.has(k)) { sagKrig.add(k); if (w.total) stat('krig_rattfardigat'); }
      if (w.status === 'justifying') sagKrig.delete(k);
    }
  }

  // ---------- HÄNDELSERUTAN GLIDER IN OCH TONAS UT (apprapporten 12-21 a3) ----------
  // Webbspelet slår bara av och på .show. In: CSS-animationen på .show (0,25 s upp och fram). Ut: rutan behåller
  // display i 0,25 s med klassen .evut (utan tryck) och tonas bort. Kommer en ny händelse under tiden visas den direkt.
  function glidRuta(id) {
    const ov = document.getElementById(id);
    if (!ov) return void setTimeout(() => glidRuta(id), 500);
    let var_ = ov.classList.contains('show'), t = 0;
    new MutationObserver(() => {
      const nu = ov.classList.contains('show');
      if (nu === var_) return;
      var_ = nu;
      clearTimeout(t);
      if (nu) { ov.classList.remove('evut'); return; }
      ov.classList.add('evut');
      // (borttagen när toningen är klar – en tung bildruta kan skjuta upp starten, därför inte en fast tid)
      t = setTimeout(() => ov.classList.remove('evut'), 900);
    }).observe(ov, { attributes: true, attributeFilter: ['class'] });
    ov.addEventListener('animationend', (e) => { if (e.target === ov && e.animationName === 'evtonaut') { clearTimeout(t); ov.classList.remove('evut'); } });
  }
  glidRuta('eventovl');
  glidRuta('modovl');

  // ---------- allt tillsammans ----------
  let resVisad = false;
  function tick() {
    const st_ = S();
    const res = syns($('#bresult'));
    if (res) {
      const d = st_?.lastDefeat, v = st_?.lastVictory;
      if (d?.at && d.at !== sagNederlag && Date.now() - d.at < 15000) { nederlag(d); efterStrid = { plats: 'nederlag' }; }
      if (v?.at && v.at !== sagSeger && Date.now() - v.at < 15000) { seger(v); efterStrid = { plats: 'seger' }; }
    } else if (resVisad) {
      $('#ogmob')?.remove();
      $('#ogflagga')?.remove();
      $('#ograknare')?.remove();
      $('#bresult .card')?.classList.remove('ogin', 'ogskak');
    }
    resVisad = res;
    efterat();
    matning();
  }
  setInterval(tick, 200);
  // (12-21 a9) NEDERLAG/SEGER läses av direkt när rutan visas – före första bildrutan – så att MOBILISERING och flaggan
  // finns från start och rutan inte glider in en gång till 200 ms senare
  const vaktaResultat = () => {
    const r = $('#bresult');
    if (!r) return void setTimeout(vaktaResultat, 500);
    new MutationObserver(() => { if (syns(r) !== resVisad) tick(); }).observe(r, { attributes: true, attributeFilter: ['class'] });
  };
  vaktaResultat();
  window.__ogonblick = { las: () => st, nollstall: () => { st = {}; spara(); }, tick, erbjudande, nyttLand };   // provkörningen
})();
