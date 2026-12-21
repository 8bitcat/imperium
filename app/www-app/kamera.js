// KAMERAN OCH MARSCHEN i appen (apprapporten 17 dec), ovanpå webbspelet utan att ändra det:
//   • a4 FRÅN RYMDEN TILL HEMLANDET: när ett parti startas (FORTSÄTT) och när hemlandet har valts backar kameran ut
//     till hela klotet och åker sedan in mot hemlandet, i stället för att stå kvar där den råkade vara.
//   • a2 KAMERAN DYKER NER I STRIDEN: klotet zoomar in mot fronten medan slagfältet tonas fram på 1 s, i stället för ett
//     hårt klipp.
//   • a7 ARMÉN MARSCHERAR SYNLIGT: en streckad pil går från armén till målets huvudstad medan armén går, och landets
//     ruta fälls ihop till rubriken så att man ser marschen.
// Apprapporten 12-21 (imperium-guide):
//   • a5 LANDET OVANFÖR LANDSRUTAN: klotet centreras på hela skärmen, men nedtill ligger LANDSFAKTA och flikraden och
//     upptill resursraden. Kameran siktar därför en bit söder om landet (sikte), så att landet hamnar mitt i det som
//     syns. Är kameran redan nära (kampanjen flög dit nyss) går den direkt dit, utan att backa ut till hela klotet.
//   • a10 MARSCHEN SYNS: kameran ramar in hela vägen från armén till målet, armén går synligt längs pilen (gången del
//     hel, resten streckad, en markör ovanpå arméns ruta och «FRAMME OM N S» vid pilspetsen), och landsrutan hålls
//     stängd tills dyket ner i striden är klart.
//   • a6 ERÖVRINGEN FYLLS PÅ KLOTET: när SEGER-rutan stängs zoomar kameran in på det erövrade landet och din färg
//     sprider sig från huvudstaden över landet på ~1,5 s, med din flagga på huvudstaden. Under tiden har html klassen
//     .sverovrar: korten («NORGE ÄR DITT», PROVA RYMDEN, målen) och lapparna väntar tills den är borta.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s) => document.querySelector(s);
  const S = () => window.IMPERIUM;
  const G = () => window.__imperium?.globe;
  const html = document.documentElement;
  const syns = (s) => !!document.querySelector(s);
  const lugnt = () => !syns('#menu.show, #loading.show, .overlay.show:not(#loading), #battle.show');
  const klamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const stande = () => document.body.classList.contains('svp');

  // ---------- a5: det som syns av klotet, och var kameran ska sikta ----------
  // Övre kanten: resursraden (eller toppraden). Nedre: landsrutan om den är öppen, annars flikraden.
  // (medDold: räkna med landsrutan fast den är dold för stunden – erövringen döljer den, men den kommer tillbaka)
  function synligt(medDold = false) {
    let top = 0, bot = innerHeight;
    for (const sel of ['#topbar', '#resbar']) {
      const r = $(sel)?.getBoundingClientRect();
      if (r && r.height && r.bottom < innerHeight / 2) top = Math.max(top, r.bottom);
    }
    const p = $('#infopanel');
    if (p && p.style.display === 'block' && (medDold || getComputedStyle(p).visibility !== 'hidden')) {
      const r = p.getBoundingClientRect();
      // (medan armén går är rutan bara rubriken – räkna med den höjden direkt, inte med fällningen som pågår)
      const h = p.classList.contains('svmarsch') ? Math.min(r.height, 64) : r.height;
      if (h) bot = Math.min(bot, r.bottom - h);
    }
    const rail = $('#mrail')?.getBoundingClientRect();
    if (rail && rail.height && rail.top > innerHeight / 2) bot = Math.min(bot, rail.top);
    return { top, bot };
  }
  // radien på skärmen (punkter) vid en viss zoom – samma skala som globe._applyProjection och Globe3D.setCamera
  const radie = (g, zoom) => Math.max(10, (Math.min(g.buf.width, g.buf.height) / 2 - 4) * zoom) * (g.pixelSize || 1);
  // var en punkt hamnar på skärmen (y) om kameran stod på mitt/zoom – utan att flytta kameran. 3D-kameran har
  // perspektiv (en punkt en bit från mitten hamnar längre ut än i pixelklotet), så den räknas med 3D-kamerans egen
  // projektion och återställs direkt efteråt.
  function yVid(g, ll, mitt, zoom) {
    const R = Math.max(10, (Math.min(g.buf.width, g.buf.height) / 2 - 4) * zoom);
    let q = null;
    if (g.mode3d && g.g3?.setCamera) {
      const g3 = g.g3, spar = { center: g3.center, eye: g3.eye, dist: g3.dist, vp: g3._vp };
      try { g3.setCamera(mitt[0], mitt[1], R); q = g3.project(ll); } finally { g3.center = spar.center; g3.eye = spar.eye; g3.dist = spar.dist; g3._vp = spar.vp; }
    } else if (window.d3?.geoOrthographic) {
      q = window.d3.geoOrthographic().clipAngle(90).rotate([-mitt[0], -mitt[1], 0]).scale(R).translate([g.buf.width / 2, g.buf.height / 2])(ll);
    }
    const cv = $('#globe').getBoundingClientRect();
    return q ? cv.top + q[1] * (g.pixelSize || 1) : null;
  }
  function sikte(ll, zoom, medDold = false) {
    const g = G(), cv = $('#globe')?.getBoundingClientRect();
    if (!g?.buf || !cv || !stande()) return ll;
    const { top, bot } = synligt(medDold);
    if (bot - top < 80) return ll;
    const mal = (top + bot) / 2;
    const dy = cv.top + cv.height / 2 - mal;   // > 0: landet ska upp på skärmen
    // första gissningen ur pixelklotets formel, sedan sekantmetoden mot den riktiga projektionen
    let a = ll[1], b = klamp(ll[1] - Math.asin(klamp(dy / radie(g, zoom), -0.9, 0.9)) * 180 / Math.PI, -85, 85);
    let fa = (yVid(g, ll, [ll[0], a], zoom) ?? mal) - mal, fb = (yVid(g, ll, [ll[0], b], zoom) ?? mal) - mal;
    for (let i = 0; i < 4 && Math.abs(fb) > 1.5 && fb !== fa; i++) {
      const c = klamp(b - fb * (b - a) / (fb - fa), -85, 85);
      a = b; fa = fb; b = c;
      const y = yVid(g, ll, [ll[0], b], zoom);
      if (y == null) break;
      fb = y - mal;
    }
    return [ll[0], b];
  }
  const land = (id) => { const g = G(); return typeof id === 'object' ? id : g?.getCountry?.(id) || g?.getCountry?.(String(id)) || g?.getCountry?.(Number(id)); };
  function tillLand(id, zoom, ms = 1400, cb = null, medDold = false) {
    const g = G(), c = land(id);
    if (!c?.centroid || !g?.animateTo) return false;
    g.animateTo(sikte(c.centroid, zoom, medDold), zoom, ms, cb);
    return true;
  }
  // zoomen där landet fyller det som syns (som tvHighlight i main.js)
  function zoomFor(c, min = 1.8, max = 6) {
    const b = c?.bounds;
    if (!b) return 2.6;
    const [[x0, y0], [x1, y1]] = b;
    const span = Math.max(x1 < x0 ? x1 + 360 - x0 : x1 - x0, y1 - y0, 4);
    return klamp(60 / span, min, max);
  }

  // a5: trycker man på ett land långt ner öppnas LANDSFAKTA över det – då glider klotet så att landet syns ovanför rutan
  let valtSett = null;
  function vidVal() {
    const g = G(), s = S();
    const id = g?.selectedId;
    if (id == null || String(id) === String(valtSett)) { if (id == null) valtSett = null; return; }
    const p = $('#infopanel');
    if (!stande() || !p || p.style.display !== 'block' || g.anim || s?.solo?.armyMoving || html.classList.contains('sverovrar')) return;
    valtSett = id;
    const c = land(id);
    if (!c?.centroid) return;
    const q = skarm(g)(c.centroid);
    const { top, bot } = synligt();
    if (!q || q[1] > bot - 24 || q[1] < top + 12) tillLand(c, g.zoom, 700);
  }

  // ---------- a4: från rymden till hemlandet ----------
  let hemSett = null;      // hemlandet kameran senast åkte till
  let hemVantar = null;    // nytt hemland som väntar på att menyn eller faktionsvalet stängs
  function flygHem(id) {
    const g = G(), c = land(id);
    if (!c?.centroid || !g.animateTo) return;
    const mal = klamp(g.zoom || 0, 2.4, 3.2);
    // a5: redan nära (kampanjen valde Sverige och flög dit): direkt, utan att gå ut till hela klotet och in igen
    let nara = false;
    try {
      const mitt = g.anim ? [-g.anim.to[0], -g.anim.to[1]] : g._viewCenter();
      const z = g.anim ? g.anim.to[2] : g.zoom;
      nara = window.d3.geoDistance(mitt, c.centroid) < 0.5 && z >= 1.6;
    } catch { nara = false; }
    if (nara) { tillLand(c, mal, 900); return; }
    g.animateTo([c.centroid[0], Math.max(-60, Math.min(60, c.centroid[1] * 0.6))], g.minZoom || 0.85, 650, () => {
      if (hemSett === id) tillLand(c, mal, 1900);
    });
  }
  function hemland() {
    const s = S();
    const id = s?.mode === 'solo' ? s?.solo?.home : s?.mode === 'player' ? s?.me?.home : null;
    if (!id) { hemSett = null; hemVantar = null; return; }
    if (String(id) !== String(hemSett) && String(id) !== String(hemVantar)) hemVantar = id;
    if (hemVantar && lugnt()) {
      hemSett = hemVantar;
      hemVantar = null;
      flygHem(hemSett);
    }
  }

  // ---------- a2: dyket ner i striden ----------
  let dykTimer = 0;
  function dyk() {
    clearTimeout(dykTimer);
    html.classList.remove('svdyk', 'svdykklar');
    void html.offsetWidth;
    html.classList.add('svdyk');
    dykTimer = setTimeout(() => { html.classList.add('svdykklar'); html.classList.remove('svdyk'); setTimeout(() => html.classList.remove('svdykklar'), 60); }, 1000);
  }
  function vaktaStriden() {
    const b = $('#battle');
    if (!b) { setTimeout(vaktaStriden, 500); return; }
    let var_ = b.classList.contains('show');
    new MutationObserver(() => {
      const nu = b.classList.contains('show');
      if (nu && !var_) dyk();
      var_ = nu;
    }).observe(b, { attributes: true, attributeFilter: ['class'] });
  }
  vaktaStriden();

  // ---------- a7 + a10: marschen ----------
  let duk = null, fran = null, marschId = null, marschT0 = 0, framme = 0;
  function pilDuk() {
    if (duk) return duk;
    duk = document.createElement('canvas');
    duk.id = 'svpil';
    document.body.appendChild(duk);
    return duk;
  }
  function capLL(cid) {
    const cap = (S()?.cities?.[cid] || []).find((c) => c.c);
    return cap?.ll || G()?.getCountry?.(cid)?.centroid || null;
  }
  // storcirkeln mellan två punkter (samma bana som armén går, d3.geoInterpolate i main.js)
  function bana(a, b, n = 48) {
    const ip = window.d3?.geoInterpolate?.(a, b);
    return ip ? Array.from({ length: n + 1 }, (_, i) => ip(i / n)) : [a, b];
  }
  // punkt på klotet → skärmen (null bakom horisonten)
  function skarm(g) {
    const ps = g.pixelSize || 1;
    const rect = $('#globe')?.getBoundingClientRect() || { left: 0, top: 0 };
    return (ll, slack = 1.5) => { if (!g._front?.(ll, slack)) return null; const q = g._project?.(ll); return q ? [rect.left + q[0] * ps, rect.top + q[1] * ps] : null; };
  }
  // a10: kameran ramar in hela vägen, så att armén syns gå hela sträckan (förut zoomade den in på målet och en
  // grannlandsmarsch var 25 punkter lång)
  function ramaIn(a, b) {
    const g = G();
    if (!g?.buf || !window.d3) return;
    const d = window.d3.geoDistance(a, b);
    const mitt = window.d3.geoInterpolate(a, b)(0.5);
    const { top, bot } = synligt();
    const plats = Math.max(120, Math.min(innerWidth - 60, bot - top - 110)) * 0.75;
    const z = d > 0.002 ? klamp(plats / (d * radie(g, 1)), 1.15, 7) : 3;
    g.animateTo(sikte(mitt, z), z, 900);
  }
  const ARMEFARG = '#ffb02e';
  function ritaPil() {
    const s = S()?.solo, g = G();
    const mal = S()?.pendingTarget;
    const gar = s?.armyMoving && mal && g && !syns('#battle.show');
    // landsrutan: ihopfälld medan armén går, och stängd från framkomsten tills dyket ner i striden är klart (a10)
    if (gar) framme = 0;
    else if (fran && !framme) framme = performance.now();
    const halls = !!gar || (!!mal && !!framme && performance.now() - framme < 2500) || html.classList.contains('svdyk');
    const p = $('#infopanel');
    if (p) { p.classList.toggle('svmarsch', !!gar); p.classList.toggle('svdold', !gar && halls); }
    if (!gar) {
      if (!mal) framme = 0;
      fran = null; marschId = null;
      if (duk && duk.style.display !== 'none') duk.style.display = 'none';
      requestAnimationFrame(ritaPil);
      return;
    }
    const till = capLL(mal.id);
    if (marschId !== s._marchId) {
      marschId = s._marchId;
      fran = (s.army?.ll || []).slice();
      marschT0 = performance.now();
      if (fran.length && till) ramaIn(fran, till);
    }
    const c = pilDuk();
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    c.style.display = 'block';
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    if (!fran?.length || !till) { requestAnimationFrame(ritaPil); return; }
    const pt = skarm(g);
    const hela = window.d3.geoDistance(fran, till) || 1;
    const k = klamp(window.d3.geoDistance(fran, s.army.ll || fran) / hela, 0, 1);
    const N = 48, pts = bana(fran, till, N).map((ll) => pt(ll));
    const delad = Math.round(k * N);
    // linjen: mörk kant, den gångna delen hel, resten streckad bärnsten som rör sig mot målet
    const linje = (fr, ti, bredd, farg, streck) => {
      x.beginPath();
      let nere = false;
      for (let i = fr; i <= ti; i++) { const q = pts[i]; if (!q) { nere = false; continue; } if (nere) x.lineTo(q[0], q[1]); else { x.moveTo(q[0], q[1]); nere = true; } }
      x.lineWidth = bredd; x.strokeStyle = farg; x.setLineDash(streck || []); x.lineDashOffset = -(performance.now() / 40) % 20; x.stroke();
    };
    x.lineCap = 'round';
    linje(0, N, 7, 'rgba(10,6,0,0.6)');
    linje(0, delad, 4, ARMEFARG);
    linje(delad, N, 3, ARMEFARG, [10, 10]);
    x.setLineDash([]);
    // pilspetsen vid målet
    const a = pts[N], b = pts[N - 3] || pts[N - 1];
    if (a && b) {
      const v = Math.atan2(a[1] - b[1], a[0] - b[0]), L = 18;
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(a[0] - L * Math.cos(v - 0.45), a[1] - L * Math.sin(v - 0.45));
      x.lineTo(a[0] - L * Math.cos(v + 0.45), a[1] - L * Math.sin(v + 0.45));
      x.closePath();
      x.fillStyle = ARMEFARG; x.strokeStyle = 'rgba(10,6,0,0.8)'; x.lineWidth = 2;
      x.fill(); x.stroke();
    }
    // armén på pilen: en markör ovanpå arméns ruta, som går hela vägen
    const h = pt(s.army.ll);
    if (h) {
      const puls = 9 + 3 * Math.sin(performance.now() / 180);
      x.beginPath(); x.arc(h[0], h[1], puls, 0, Math.PI * 2);
      x.lineWidth = 3; x.strokeStyle = 'rgba(255,210,79,0.9)'; x.stroke();
      x.fillStyle = ARMEFARG; x.fillRect(h[0] - 4, h[1] - 4, 8, 8);
      x.strokeStyle = '#1a1004'; x.lineWidth = 2; x.strokeRect(h[0] - 4, h[1] - 4, 8, 8);
    }
    // hur länge kvar (samma restid som main.js armyFlyTo: 4 s + 60 s per radian)
    if (a) {
      const kvar = Math.max(0, Math.ceil((4000 + hela * 60000 - (performance.now() - marschT0)) / 1000));
      const t = `${'FRAMME OM'} ${kvar} S`;
      x.font = '8px "Press Start 2P", monospace';
      const tw = x.measureText(t).width;
      const tx = klamp(a[0] - tw / 2, 8, W - tw - 8), ty = klamp(a[1] - 22, 20, H - 10);
      x.fillStyle = 'rgba(6,12,20,0.85)'; x.fillRect(tx - 6, ty - 12, tw + 12, 18);
      x.fillStyle = ARMEFARG; x.fillText(t, tx, ty + 1);
    }
    requestAnimationFrame(ritaPil);
  }
  requestAnimationFrame(ritaPil);

  // ---------- a6: erövringen fylls på klotet ----------
  let sagErovring = S()?.lastVictory?.at || 0, erovrar = false;
  const flaggEmoji = (a2) => String(a2 || '').toUpperCase().replace(/[A-Z]/g, (c) => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65));
  // en ny seger vars land ska fyllas (null: ingen, eller den går inte att visa)
  function nyErovring() {
    const st = S(), v = st?.lastVictory, s = st?.solo;
    if (!v?.at || v.at === sagErovring || st.mode !== 'solo') return null;
    if (Date.now() - v.at > 120000 || !s?.claims?.[v.id] || s.partial?.[v.id] || String(v.id) === String(s.home)) return null;
    return land(v.id)?.feature ? v : null;
  }
  // ogonblick.js frågar den här innan «NORGE ÄR DITT» visas: dess vakt på SEGER-rutan hinner före vår
  const vantar = () => erovrar || !!nyErovring();
  function vaktaErovring() {
    const v = S()?.lastVictory;
    if (!v?.at || v.at === sagErovring || erovrar) return;
    if (syns('#bresult.show, #demands.show, #battle.show, #menu.show')) return;   // först när SEGER stängts
    const ny = nyErovring();
    sagErovring = v.at;
    if (!ny || !G()?.animateTo) return;
    const s = S().solo;
    erovra(land(ny.id), s.claims[ny.id]?.color || s.color || '#e8433a', s.home);
  }
  function erovra(c, farg, home) {
    erovrar = true;
    html.classList.add('sverovrar');
    const g = G();
    // in mot landet: så att det fyller bilden, men alltid lite närmare än nyss (aldrig ut)
    const z = klamp(Math.max(zoomFor(c, 1.8, 6), Math.min((g.zoom || 2) + 0.4, 3.2)), 1.8, 6);
    let startad = false;
    const starta = () => { if (!startad) { startad = true; sprid(c, farg, home); } };
    // (siktet räknar med landsrutan, som kommer tillbaka när färgen har spridit sig)
    g.animateTo(sikte(c.centroid, z, true), z, 800, starta);
    setTimeout(starta, 1100);   // (drar spelaren i klotet avbryts flygningen och svaret uteblir)
  }
  function sprid(c, farg, home) {
    const g = G();
    const ytan = document.createElement('canvas');
    ytan.id = 'sverovra';
    document.body.appendChild(ytan);
    const fl = document.createElement('div');
    fl.className = 'svflagga';
    fl.innerHTML = `<span class="ogstang"></span><span class="ogduk">${flaggEmoji(S()?.facts?.[home]?.a2) || '\u{1F6A9}'}</span>`;
    document.body.appendChild(fl);
    const cap = capLL(c.id) || c.centroid;
    const geo = c.feature.geometry || {};
    const polys = geo.type === 'Polygon' ? [geo.coordinates] : geo.type === 'MultiPolygon' ? geo.coordinates : [];
    const F = window.__kameraFart || 1;   // (provkörningen kan spela den i slow motion)
    const T = 1500 * F, HALL = 700 * F, UT = 450 * F, t0 = performance.now();
    const rita = () => {
      const t = performance.now() - t0;
      const W = innerWidth, H = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (ytan.width !== Math.round(W * dpr)) { ytan.width = Math.round(W * dpr); ytan.height = Math.round(H * dpr); }
      const x = ytan.getContext('2d');
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      const pt = skarm(g);
      const o = pt(cap, 1.6) || [W / 2, H / 2];
      const vag = new Path2D();
      let langst = 40;
      for (const poly of polys) {
        for (const ring of poly) {
          let nere = false;
          for (let i = 0; i < ring.length; i += ring.length > 600 ? 2 : 1) {
            const q = pt(ring[i], 1.6);
            if (!q) { nere = false; continue; }
            if (nere) vag.lineTo(q[0], q[1]); else { vag.moveTo(q[0], q[1]); nere = true; }
            langst = Math.max(langst, Math.hypot(q[0] - o[0], q[1] - o[1]));
          }
          vag.closePath();
        }
      }
      const q = Math.min(1, t / T), e = 1 - Math.pow(1 - q, 3);
      const r = Math.round((langst + 12) * e / 3) * 3;   // (i steg om 3 punkter – pixelstilen)
      const ut = t > T + HALL ? Math.min(1, (t - T - HALL) / UT) : 0;
      x.globalAlpha = 1 - ut;
      x.save();
      x.clip(vag, 'evenodd');
      // landet innan det är ditt: mörkt; din färg syns där vågen har gått (klotet har redan riket i din färg)
      x.fillStyle = 'rgba(6,12,20,0.72)';
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'destination-out';
      x.beginPath(); x.arc(o[0], o[1], r, 0, Math.PI * 2); x.fill();
      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = (1 - ut) * 0.4 * (1 - q * 0.6);
      x.fillStyle = farg;
      x.beginPath(); x.arc(o[0], o[1], r, 0, Math.PI * 2); x.fill();
      x.globalAlpha = 1 - ut;
      if (q < 1) {
        x.beginPath(); x.arc(o[0], o[1], r, 0, Math.PI * 2);
        x.lineWidth = 6; x.strokeStyle = farg; x.stroke();
        x.lineWidth = 2; x.strokeStyle = 'rgba(255,248,236,0.9)'; x.stroke();
      }
      x.restore();
      // kanten lyser i din färg när landet är fyllt
      if (q >= 1) {
        x.globalAlpha = (1 - ut) * (0.6 + 0.4 * Math.sin((t - T) / 120));
        x.lineWidth = 3; x.strokeStyle = farg; x.stroke(vag);
        x.globalAlpha = 1;
      }
      fl.style.left = o[0] + 'px';
      fl.style.top = o[1] + 'px';
      if (ut >= 1) {
        ytan.remove();
        fl.classList.add('ut');
        setTimeout(() => fl.remove(), 400);
        html.classList.remove('sverovrar');
        erovrar = false;
        return;
      }
      requestAnimationFrame(rita);
    };
    requestAnimationFrame(rita);
  }

  setInterval(hemland, 250);
  setInterval(vidVal, 250);
  setInterval(vaktaErovring, 250);
  // (a6) direkt när SEGER-rutan, kraven eller striden stängs – före ogonblick.js hinner visa nästa kort
  const vaktaStang = () => {
    const els = ['#bresult', '#demands', '#battle'].map((s) => $(s));
    if (els.some((e) => !e)) return void setTimeout(vaktaStang, 500);
    const mo = new MutationObserver(vaktaErovring);
    for (const e of els) mo.observe(e, { attributes: true, attributeFilter: ['class', 'style'] });
  };
  vaktaStang();
  window.__kamera = { flygHem, dyk, tillLand, sikte, synligt, vantar, erovra: (id) => { const s = S()?.solo; const c = land(id); if (c) erovra(c, s?.claims?.[c.id]?.color || s?.color || '#e8433a', s?.home); } };   // provkörningen (tillLand: mal.js, app.js)
})();
