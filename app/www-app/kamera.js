// KAMERAN OCH MARSCHEN i appen (apprapporten 17 dec), ovanpå webbspelet utan att ändra det:
//   • a4 FRÅN RYMDEN TILL HEMLANDET: när ett parti startas (FORTSÄTT) och när hemlandet har valts backar kameran ut
//     till hela klotet och åker sedan in mot hemlandet, i stället för att stå kvar där den råkade vara.
//   • a2 KAMERAN DYKER NER I STRIDEN: klotet zoomar in mot fronten medan slagfältet tonas fram på 1 s, i stället för ett
//     hårt klipp.
//   • a7 ARMÉN MARSCHERAR SYNLIGT: en streckad pil går från armén till målets huvudstad medan armén går, och landets
//     ruta fälls ihop till rubriken så att man ser marschen.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s) => document.querySelector(s);
  const S = () => window.IMPERIUM;
  const G = () => window.__imperium?.globe;
  const html = document.documentElement;
  const syns = (s) => !!document.querySelector(s);
  const lugnt = () => !syns('#menu.show, #loading.show, .overlay.show:not(#loading), #battle.show');

  // ---------- a4: från rymden till hemlandet ----------
  let hemSett = null;      // hemlandet kameran senast åkte till
  let hemVantar = null;    // nytt hemland som väntar på att menyn eller faktionsvalet stängs
  function flygHem(id) {
    const g = G(), c = g?.getCountry?.(id) || g?.getCountry?.(Number(id));
    if (!c?.centroid || !g.animateTo) return;
    const mal = Math.max(2.4, Math.min(3.2, g.zoom || 0));
    g.animateTo([c.centroid[0], Math.max(-60, Math.min(60, c.centroid[1] * 0.6))], g.minZoom || 0.85, 650, () => {
      if (hemSett === id) g.animateTo(c.centroid, mal, 1900);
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

  // ---------- a7: marschpilen ----------
  let duk = null, fran = null, marschId = null;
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
  function ritaPil() {
    const s = S()?.solo, g = G();
    const mal = S()?.pendingTarget;
    const gar = s?.armyMoving && mal && g && !syns('#battle.show');
    const p = $('#infopanel');
    if (p) p.classList.toggle('svmarsch', !!gar);
    if (!gar) {
      fran = null; marschId = null;
      if (duk && duk.style.display !== 'none') duk.style.display = 'none';
      requestAnimationFrame(ritaPil);
      return;
    }
    if (marschId !== s._marchId) { marschId = s._marchId; fran = (s.army?.ll || []).slice(); }
    const till = capLL(mal.id);
    const c = pilDuk();
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    c.style.display = 'block';
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    if (!fran?.length || !till) { requestAnimationFrame(ritaPil); return; }
    const ps = g.pixelSize || 1;
    const rect = $('#globe')?.getBoundingClientRect() || { left: 0, top: 0 };
    const pt = (ll) => { if (!g._front?.(ll, 1.5)) return null; const q = g._project?.(ll); return q ? [rect.left + q[0] * ps, rect.top + q[1] * ps] : null; };
    const pts = bana(fran, till).map(pt);
    // linjen: mörk kant och streckad bärnsten som rör sig mot målet
    const linje = (bredd, farg, streck) => {
      x.beginPath();
      let nere = false;
      for (const q of pts) { if (!q) { nere = false; continue; } if (nere) x.lineTo(q[0], q[1]); else { x.moveTo(q[0], q[1]); nere = true; } }
      x.lineWidth = bredd; x.strokeStyle = farg; x.setLineDash(streck || []); x.lineDashOffset = -(performance.now() / 40) % 20; x.stroke();
    };
    x.lineCap = 'round';
    linje(6, 'rgba(10,6,0,0.55)');
    linje(3, '#ffb02e', [10, 10]);
    x.setLineDash([]);
    // pilspetsen vid målet
    const n = pts.length;
    const a = pts[n - 1], b = pts[n - 4] || pts[n - 2];
    if (a && b) {
      const v = Math.atan2(a[1] - b[1], a[0] - b[0]), L = 16;
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(a[0] - L * Math.cos(v - 0.45), a[1] - L * Math.sin(v - 0.45));
      x.lineTo(a[0] - L * Math.cos(v + 0.45), a[1] - L * Math.sin(v + 0.45));
      x.closePath();
      x.fillStyle = '#ffb02e'; x.strokeStyle = 'rgba(10,6,0,0.8)'; x.lineWidth = 2;
      x.fill(); x.stroke();
    }
    requestAnimationFrame(ritaPil);
  }
  requestAnimationFrame(ritaPil);

  setInterval(hemland, 250);
  window.__kamera = { flygHem, dyk };   // provkörningen
})();
