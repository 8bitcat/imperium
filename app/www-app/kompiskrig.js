// KOMPISKRIG I TURORDNING (apprapporten s8, Carl 12-20). Bara i appen.
// Ett krig mot en vän där var och en gör sitt drag när den vill – över dagar – i stället för att båda måste vara inne
// samtidigt (rummen). Striden är webbspelets taktikstrid (BattleA, i appen ritad i 3D av taktik3d.js) i PvP-läget:
// bara mina förband går att flytta, och när jag trycker AVSLUTA DRAG (eller alla förband har gått) skickas LÄGET till
// vänservern (server/src/index.js, /krig/…), som ger vännen en notis «⚔️ CARL: DIN TUR».
//   • Läget = alla förband efter turen: [typ, sida, x, y, hp, max]. Skadan i BattleA har ingen slump, men läget är ändå
//     sanningen – dragen (flytta/anfall) skickas bara med för att spelas upp hos vännen innan det blir dennes tur.
//   • Båda börjar med samma armé (3 INF, 1 MEK, 1 TANK, 1 HELI) och ingen forskning – rättvist och oberoende av partierna.
//     Utmanaren är röd (sida 0) och börjar. Före första draget finns inget läge: BattleA ställer upp förbanden ur fröet
//     och biomet, lika hos båda.
//   • Kriget är slut när en sida har tagit slut på förband, när någon ger upp (🏳️ GE UPP, två tryck), eller efter
//     60 turer (BattleA:s 30 rundor) – då vinner den starkaste.
// Knapparna: ⚔️ KOMPISKRIG vid varje vän och listan ⚔️ MINA KOMPISKRIG överst i 🤝 VÄNNER (vanner.js), och ett märke på
// VÄNNER-knapparna när det är min tur. Notisen öppnar kriget (vanner.js skickar den hit).
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s) => document.querySelector(s);
  const S = () => window.IMPERIUM;
  const V = () => window.__vanner;
  const meddela = (t, ms) => (window.__appBelon?.meddela ? window.__appBelon.meddela(t, ms) : console.log(t));
  const stat = (namn, f) => {
    try {
      if (window.__appBelon?.stat) window.__appBelon.stat('h', namn, f);
      else if (window.stats8?.h) window.stats8.h(namn, f);
      else window.__imperiumStat?.(namn);
    } catch { /* ingen statistik */ }
  };
  const sov = (ms) => new Promise((r) => setTimeout(r, ms));
  const SETT = 'imperium.app.kompiskrig';         // { id: nr } – turerna jag har sett spelas upp
  const UT = 'imperium.app.kompiskrig.ut';        // ett drag som inte kom fram (inget nät) – skickas igen
  const ARME = ['INF', 'INF', 'INF', 'MEK', 'TANK', 'HELI'];
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* privat läge */ } return null; };
  const minNamn = () => String(V()?.namn?.() || '').slice(0, 16);
  async function post(vag, data = {}) {
    if (!V()?.post) return null;
    await V().sakra?.();
    return V().post(vag, { namn: minNamn(), ...data });
  }
  const versal = (s) => String(s || '?').toUpperCase();
  function sedan(t) {
    const m = Math.max(0, Math.round((Date.now() - (t || 0)) / 60000));
    if (m < 1) return 'NYSS';
    if (m < 60) return `${m} MIN SEDAN`;
    const h = Math.round(m / 60);
    if (h < 48) return `${h} TIM SEDAN`;
    return `${Math.round(h / 24)} DAGAR SEDAN`;
  }
  const FEL = {
    'inte vänner': 'NI ÄR INTE VÄNNER LÄNGRE', 'för många krig': 'DU HAR REDAN 10 KOMPISKRIG – AVSLUTA ETT FÖRST',
    'vännen har för många krig': 'DIN VÄN HAR REDAN 10 KOMPISKRIG', 'okänt krig': 'KRIGET FINNS INTE LÄNGRE',
    'okänd spelare': 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE',
  };
  const felText = (r) => (r ? FEL[r.fel] : null) || 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE';

  // ---------- slagfältet ----------
  let vy = null;   // { id, k (kriget från servern), b (BattleA), drag: [mina drag denna tur], spelar, skickar, poll }

  // BattleA kommer från taktik3d.js (en modul som laddas efter de vanliga skripten)
  async function battleKlass() {
    for (let i = 0; i < 60 && !window.__taktik3d?.BattleA; i++) await sov(250);
    return window.__taktik3d?.BattleA || null;
  }
  // läget in i striden: samma objekt behålls när förbanden är desamma (3D-vyn känner igen dem och låter dem gå)
  function satt(b, lage) {
    if (!lage?.u) return;
    const nya = lage.u, gamla = b.units;
    const samma = gamla.length === nya.length && gamla.every((u, i) => u.type === nya[i][0] && u.side === nya[i][1]);
    if (samma) {
      gamla.forEach((u, i) => { const [, , tx, ty, hp, max] = nya[i]; Object.assign(u, { tx, ty, hp, max: max ?? hp, moved: false }); });
    } else {
      b.units = nya.map(([type, side, tx, ty, hp, max]) => ({ type, side, tx, ty, hp, max: max ?? hp, moved: false }));
    }
  }
  const ogonblick = (b) => ({ u: b.units.filter((u) => u.hp > 0).map((u) => [u.type === 'FLYG' ? 'JAKT' : u.type, u.side, u.tx, u.ty, Math.round(u.hp), Math.round(u.max ?? u.hp)]) });
  const status = (t) => { const el = $('#bstatus'); if (el) el.textContent = t; };
  const mover = (k) => (k.nr - 1) % 2;   // sidan som gjorde den senaste turen (utmanaren gör tur 1)

  function hud(k, b) {
    $('#battle')?.classList.add('show');
    const titel = $('#btitle');
    if (titel) titel.textContent = `\u{2694}\u{FE0F} KOMPISKRIG MOT ${versal(k.mot)}${b?.mapName ? ` \u{2022} ${b.mapName}` : ''}`;
    const syns = (sel, ja) => { const el = $(sel); if (el) el.style.display = ja ? '' : 'none'; };
    const pagar = k.status === 'pagar';
    syns('#bEndTurn', pagar); syns('#bRetreat', pagar); syns('#bSelAll', false); syns('#bClose', false);
    const gu = $('#bRetreat');
    if (gu) { if (vy && vy.retreatText == null) vy.retreatText = gu.textContent; gu.textContent = '\u{1F3F3}\u{FE0F} GE UPP'; gu.classList.remove('kkfraga'); }
    let st = $('#kkStang');
    if (!st) {
      st = document.createElement('button');
      st.id = 'kkStang';
      st.className = 'tbtn';
      st.textContent = '\u{2715} STÄNG';
      st.addEventListener('click', () => stang(true));
      $('#battlehud')?.appendChild(st);
    }
  }
  // vad raden under kartan säger när ingen strid pågår på skärmen
  function lageText(k) {
    const farg = k.sida === 0 ? 'DU ÄR RÖD' : 'DU ÄR BLÅ';
    if (k.status !== 'pagar') return slutRubrik(k);
    if (k.min) return `DIN TUR (TUR ${k.nr + 1}) \u{2022} ${farg} \u{2022} FLYTTA DINA FÖRBAND OCH TRYCK AVSLUTA DRAG`;
    return `VÄNTAR PÅ ${versal(k.mot)} \u{2022} ${farg} \u{2022} DU FÅR EN NOTIS NÄR DET ÄR DIN TUR`;
  }
  function slutRubrik(k) {
    const mot = versal(k.mot);
    if (k.vann) return k.hur === 'gav' ? `\u{1F3F3}\u{FE0F} ${mot} GAV UPP – DU VANN KOMPISKRIGET` : '\u{1F3C6} DU VANN KOMPISKRIGET';
    return k.hur === 'gav' ? `\u{1F3F3}\u{FE0F} DU GAV UPP MOT ${mot}` : `\u{1F480} ${mot} VANN KOMPISKRIGET`;
  }

  async function bygg(k, startLage) {
    const BattleA = await battleKlass();
    if (!BattleA) { meddela('STRIDEN GÅR INTE ATT ÖPPNA JUST NU – FÖRSÖK IGEN', 4000); return null; }
    const arme = (side) => (k.arme || ARME).map((type) => ({ type, side, hp: 10 }));
    const v = vy;
    const b = new BattleA({
      canvas: $('#bcanvas'), klinchCanvas: $('#kcanvas'), klinchEl: $('#klinch'),
      biome: k.biom, atk: arme(0), def: arme(1), seed: k.fro, urban: !!k.urban,
      atkBoost: {}, defBoost: {}, faction: 'vintergardet',
      pvp: { role: k.sida === 1 ? 'def' : 'att', send: (act) => skickat(v, act) },
      setStatus: (t) => { if (!v.spelar) status(t); },
      onEnd: (r) => slutet(v, r),
    });
    b.__kompis = true;
    satt(b, startLage);
    // GE UPP: två tryck (BattleA:s retreat() avslutar direkt)
    b.retreat = () => {
      if (v.k.status !== 'pagar' || v.spelar || b.done) return;
      const gu = $('#bRetreat');
      if (!v.fraga) {
        v.fraga = setTimeout(() => { v.fraga = null; if (gu) { gu.textContent = '\u{1F3F3}\u{FE0F} GE UPP'; gu.classList.remove('kkfraga'); } }, 3500);
        if (gu) { gu.textContent = 'TRYCK IGEN FÖR ATT GE UPP'; gu.classList.add('kkfraga'); }
        return;
      }
      clearTimeout(v.fraga); v.fraga = null;
      Object.getPrototypeOf(b).retreat.call(b);
    };
    return b;
  }

  // öppnar (eller uppdaterar) kriget k på skärmen. Har vännen gjort en tur jag inte sett spelas den upp först.
  async function visa(k) {
    const sett = ls(SETT) || {};
    const spela = k.nr > 0 && k.drag?.length && mover(k) !== k.sida && (sett[k.id] || 0) < k.nr;
    // samma krig och jag väntade på precis den här turen: spela upp den på slagfältet som redan står (ingen omladdning)
    const pa = vy && vy.id === k.id && vy.b && !vy.b.done && vy.k.nr === k.nr - 1;
    if (!pa) {
      // (en strid i partiet använder samma duk – den får inte röras)
      if (S()?.battle && !S().battle.__kompis) return void meddela('AVSLUTA STRIDEN FÖRST', 3500);
      stang(false);
      vy = { id: k.id, k, drag: [] };
      const b = await bygg(k, spela ? k.fore : k.lage);
      if (!b) { vy = null; return; }
      vy.b = b;
      if (S()) S().battle = b;
      $('#appvan')?.classList.remove('show');
    }
    const b = vy.b, v = vy;
    v.k = k;
    hud(k, b);
    if (spela) {
      v.spelar = true;
      if (pa) satt(b, k.fore);   // (det jag skickade – redan på plats)
      b.turn = mover(k);
      b.round = Math.floor((k.nr - 1) / 2);
      b._deselect();
      status(`${versal(k.mot)} GÖR SITT DRAG…`);
      await sov(900);
      for (const a of k.drag) {
        if (vy !== v || b.done) break;
        b.applyRemote(a);
        const t0 = Date.now();
        while ((b._remoteQ.length || b._draining || b.busy) && Date.now() - t0 < 20000 && vy === v) await sov(120);
        await sov(a.t === 'mv' ? 650 : 300);
      }
      v.spelar = false;
      if (vy !== v) return;
    }
    sett[k.id] = k.nr; ls(SETT, sett);
    satt(b, k.lage);
    b.round = Math.floor(k.nr / 2);
    b.turn = k.status === 'pagar' ? k.tur : -2;   // (-2: ingens tur – slagfältet går bara att titta på)
    b.sel = null; b.reach.clear(); b.attackFrom.clear();
    v.drag = [];
    status(lageText(k));
    if (k.status !== 'pagar') { setTimeout(() => vy === v && visaSlut(k), spela ? 1200 : 300); return; }
    if (!k.min) vakta(v);
  }

  // ---------- mitt drag ----------
  function skickat(v, act) {
    if (v.spelar || vy !== v) return;
    if (act.t === 'mv' || act.t === 'atk') v.drag.push(act);
    else if (act.t === 'end') v.skickar = skickaTur(v);
  }
  async function skickaTur(v) {
    const k = v.k, ut = { id: k.id, nr: k.nr, lage: ogonblick(v.b), drag: v.drag.slice(0, 80) };
    v.drag = [];
    status('SKICKAR DITT DRAG…');
    const r = await post('/krig/tur', ut);
    if (!r) {
      ls(UT, ut);
      status('INGEN ANSLUTNING – DRAGET SKICKAS NÄR DU HAR NÄT IGEN');
      vakta(v);
      return null;
    }
    return tagEmot(v, r, 'tur');
  }
  function tagEmot(v, r, vad) {
    if (!r.ok) {
      meddela(r.fel === 'kriget är slut' || r.fel === 'inte din tur' || r.fel === 'fel tur' ? 'KRIGET HAR ÄNDRATS – LADDAR OM' : felText(r), 4000);
      oppna(v.k.id);
      return null;
    }
    const k = { ...v.k, ...r.krig };
    if (vy === v) {
      v.k = k;
      const sett = ls(SETT) || {}; sett[k.id] = k.nr; ls(SETT, sett);
    }
    stat(vad === 'gav' ? 'kompiskrig_ge_upp' : 'kompiskrig_tur', { nr: k.nr });
    if (k.status !== 'pagar') {
      stat('kompiskrig_slut', { vann: k.vann ? 1 : 0, hur: k.hur || '', nr: k.nr });
      if (vy === v) { v.b.turn = -2; status(slutRubrik(k)); setTimeout(() => vy === v && visaSlut(k), 900); }
      return k;
    }
    if (vy === v) { status(lageText(k)); meddela(`DRAGET ÄR SKICKAT – ${versal(k.mot)} FÅR EN NOTIS`, 3500); vakta(v); }
    return k;
  }
  // BattleA är slut: någon sida tog slut på förband, jag gav upp, eller 30 rundor gick (draget är redan skickat då)
  async function slutet(v, r) {
    if (v.spelar || vy !== v) return;   // (uppspelningen av vännens sista drag – servern har redan avgjort)
    if (r.retreat) { tagEmot(v, (await post('/krig/ge-upp', { id: v.k.id })) || { ok: false }, 'gav'); return; }
    if (r.timeout) { await v.skickar; return; }
    v.skickar = skickaTur(v);
  }
  // ett drag som inte kom fram skickas igen
  async function skickaIgen() {
    const ut = ls(UT);
    if (!ut) return;
    const r = await post('/krig/tur', ut);
    if (!r) return;
    ls(UT, null);
    if (vy && vy.id === ut.id) tagEmot(vy, r, 'tur');
  }

  // medan jag tittar och väntar: kolla var 15:e sekund om vännen har dragit (notisen kommer också hit)
  function vakta(v) {
    clearInterval(v.poll);
    v.poll = setInterval(() => { if (!document.hidden) kolla(v); }, 15000);
  }
  async function kolla(v) {
    if (vy !== v || v.spelar || v.kollar) return;
    v.kollar = true;
    try {
      if (ls(UT)) { await skickaIgen(); return; }
      if (v.k.status !== 'pagar' || v.k.min) { clearInterval(v.poll); return; }
      const r = await post('/krig/hamta', { id: v.id });
      if (vy === v && r?.ok && (r.krig.nr !== v.k.nr || r.krig.status !== v.k.status)) { clearInterval(v.poll); await visa(r.krig); }
    } finally { v.kollar = false; }
  }

  function visaSlut(k) {
    let ov = $('#kkslut');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'kkslut';
      ov.className = 'overlay';
      ov.innerHTML = '<div class="card"><div class="logo" id="kkslutRub"></div><div class="tagline" id="kkslutText"></div>'
        + '<button id="kkigen" class="btn amber"></button><button id="kktitta" class="btn"></button><button id="kktillbaka" class="btn"></button></div>';
      document.body.appendChild(ov);
      ov.querySelector('#kktitta').textContent = '\u{1F5FA}\u{FE0F} TITTA PÅ SLAGFÄLTET';
      ov.querySelector('#kktillbaka').textContent = 'TILLBAKA';
      ov.querySelector('#kktitta').addEventListener('click', () => ov.classList.remove('show'));
      ov.querySelector('#kktillbaka').addEventListener('click', () => { ov.classList.remove('show'); stang(true); });
      ov.querySelector('#kkigen').addEventListener('click', () => { const x = ov.k; ov.classList.remove('show'); if (x) utmana(x.motVid, x.mot); });
    }
    ov.k = k;
    ov.querySelector('#kkslutRub').textContent = slutRubrik(k);
    const hur = k.hur === 'tid' ? 'EFTER 60 TURER VANN DEN STARKASTE ARMÉN' : k.hur === 'gav' ? 'KRIGET AVGJORDES MED EN KAPITULATION' : 'ALLA FIENDENS FÖRBAND ÄR UTSLAGNA';
    ov.querySelector('#kkslutText').textContent = `${hur} \u{2022} ${k.nr} TURER`;
    ov.querySelector('#kkigen').textContent = `\u{2694}\u{FE0F} NYTT KRIG MOT ${versal(k.mot)}`;
    ov.classList.toggle('vann', !!k.vann);
    ov.classList.add('show');
  }

  // stänger slagfältet (tillbaka = öppna VÄNNER igen)
  function stang(tillbaka) {
    const v = vy;
    if (!v) return;
    vy = null;
    clearInterval(v.poll);
    clearTimeout(v.fraga);
    if (v.b) {
      v.b.destroy();
      if (S()?.battle === v.b) S().battle = null;
      $('#battle')?.classList.remove('show');
      const kl = $('#klinch'); if (kl) kl.style.display = 'none';
    }
    $('#kkslut')?.classList.remove('show');
    $('#kkStang')?.remove();
    const gu = $('#bRetreat');
    if (gu && v.retreatText != null) { gu.textContent = v.retreatText; gu.classList.remove('kkfraga'); }
    if (tillbaka) V()?.oppna?.();
  }

  // ---------- utmana och öppna ----------
  async function utmana(med, namn) {
    if (!/^[0-9a-f]{16}$/.test(String(med || ''))) return;
    const r = await post('/krig/utmana', { med });
    if (r?.ok) {
      stat('kompiskrig_utmana');
      meddela(`\u{2694}\u{FE0F} DU HAR UTMANAT ${versal(namn || r.krig.mot)} – DU BÖRJAR`, 3500);
      return visa(r.krig);
    }
    if (r?.fel === 'pågår redan' && r.id) return oppna(r.id);
    meddela(felText(r), 4000);
  }
  async function oppna(id) {
    if (S()?.battle && !S().battle.__kompis) return void meddela('AVSLUTA STRIDEN FÖRST', 3500);
    const r = await post('/krig/hamta', { id });
    if (!r?.ok) return void meddela(felText(r), 4000);
    stat('kompiskrig_oppna', { min: r.krig.min ? 1 : 0 });
    if (vy && vy.id !== id) stang(false);
    await visa(r.krig);
  }

  // ---------- listan MINA KOMPISKRIG (överst i 🤝 VÄNNER) och märket på VÄNNER-knapparna ----------
  function markera(lista) {
    const n = (lista || []).filter((k) => k.min).length;
    for (const b of [$('#btnVanner'), $('#appmeny [data-van]'), $('#appvanknapp')]) {
      if (!b) continue;
      if (n) b.dataset.kk = `\u{2694}\u{FE0F}${n}`; else delete b.dataset.kk;
    }
  }
  async function rita() {
    const kort = $('#appvan .card');
    if (!kort) return;
    let sek = $('#avkrigsek');
    if (!sek) {
      sek = document.createElement('div');
      sek.id = 'avkrigsek';
      sek.innerHTML = '<div class="tagline" id="avrubk"></div><div id="avkrig"></div>';
      sek.querySelector('#avrubk').textContent = '\u{2694}\u{FE0F} MINA KOMPISKRIG';
      kort.querySelector('.logo')?.after(sek);
    }
    const r = await post('/krig/mina');
    const l = r?.ok ? r.krig || [] : [];
    markera(l);
    sek.style.display = l.length ? '' : 'none';
    const box = sek.querySelector('#avkrig');
    box.textContent = '';
    for (const k of l.slice(0, 12)) {
      const rad = document.createElement('button');
      rad.className = 'kkrad' + (k.min ? ' min' : k.status !== 'pagar' ? ' slut' : '');
      rad.dir = 'auto';
      const a = document.createElement('span'), b = document.createElement('span');
      const mot = versal(k.mot);
      a.textContent = k.status !== 'pagar' ? slutRubrik(k) : k.min ? `\u{2694}\u{FE0F} ${mot} \u{2022} DIN TUR` : `\u{23F3} VÄNTAR PÅ ${mot}`;
      b.textContent = k.status !== 'pagar' ? sedan(k.t) : `TUR ${k.nr + 1} \u{2022} ${sedan(k.t)}`;
      rad.append(a, b);
      rad.addEventListener('click', () => oppna(k.id));
      box.appendChild(rad);
    }
  }

  // notisen: ett tryck öppnar kriget; kom den medan appen är öppen visas den, och står kriget på skärmen kollas det direkt
  function notis(n, tryck) {
    const id = String(n?.data?.krig || '');
    if (!/^[0-9a-f]{12}$/.test(id)) return;
    stat(tryck ? 'kompiskrig_notis_oppnad' : 'kompiskrig_notis');
    if (tryck) return void oppna(id);
    if (vy && vy.id === id) return void kolla(vy);
    if (n.title) meddela(String(n.title), 6000);
    if ($('#appvan')?.classList.contains('show')) rita();
  }

  // vid start: märket på VÄNNER om det är min tur någonstans (bara om servern redan känner mig – ingen registreras av
  // att bara starta appen) och ett drag som inte kom fram förra gången
  async function koppla() {
    if (!V() || !$('#menu')) return void setTimeout(koppla, 500);
    await sov(4000);
    if (!V().las?.()?.kand) return;
    skickaIgen();
    const r = await V().post('/krig/mina', {});
    if (r?.ok) markera(r.krig);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vy) kolla(vy); });

  window.__kompiskrig = { utmana, oppna, rita, notis, stang: () => stang(true), vy: () => vy };
})();
