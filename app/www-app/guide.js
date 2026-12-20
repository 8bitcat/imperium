// GUIDEN TILL FÖRSTA SEGERN (grundregel 1c, Carl 12-15: «när den pekar på menyer att när man öppnar menyerna så kommer
// man till nästa steg … bättre att göra för att ta dig framåt i tutorialen»; apprapporten 12-17, förslag u1).
// Fem steg från första start till första erövrade landet:
//   1 DITT HEMLAND  ERÖVRA VÄRLDEN → tryck på ett land → GÖR TILL HEMLAND → en faktion
//   2 ARMÉN         ⚔️ ARMÉN → ett förband → BYGG
//   3 LAGARNA       🏛️ RIKET → POLITIK → ★-valet (partiets linje) → ANTA LAGEN
//   4 KRIGET        SÅ HÄR KRIGAR DU (hela gången, NÄSTA) → guiden väljer det svagaste grannlandet → RÄTTFÄRDIGA KRIG →
//                   ANNEKTERING → (dagarna går) → ANFALL
//   5 STRIDEN       SÅ HÄR STRIDER DU (NÄSTA) → drag för drag: välj förband → gå till en ljus ruta eller anfall en fiende
//                   som blinkar → nästa förband; tips om förband och terräng på fiendens tur (`strid()`, Carl 12-20:
//                   «lägga till hur man krigar och att de i första guiden tar över ett land») → FASTSTÄLL KRAVEN
//                   (ANNEKTERA LANDET är ikryssat, hela landet) → FORTSÄTT
// Pekar ett steg på en knapp är resten av skärmen nedtonad och tar inte emot tryck, knappen lyser och har en hand,
// och guiden går vidare först när spelaren har tryckt på just den (läget läses ur spelet var 250:e ms, guiden fångar
// inga tryck själv). Bara rutorna som förklarar något har NÄSTA eller KLART. HOPPA ÖVER finns alltid, och 🎓 GUIDEN i
// startmenyn och i ☰ öppnar den igen. Guiden bjuder på det som behövs (pengar, politisk makt, förband) så att inget
// steg fastnar och första kriget går att vinna.
// Visas av sig själv första gången: vid första starten (inga sparade partier) och annars när ett nytt parti startas.
// Bara solo. Provkörningarna (webdriver) får den bara med ?guide=1.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const API = () => window.__imperium || {};
  const solo = () => S()?.solo;
  const NYCKEL = 'imperium.app.guide';        // 'klar' | 'hoppad' – guiden har visats
  const LAGE = 'imperium.app.guide.nu';       // pågående guide (överlever en omladdning)
  const PROV = /[?&]guide=1/.test(location.search);
  const RUBRIK = ['', 'DITT HEMLAND', 'BYGG ARMÉN', 'STIFTA EN LAG', 'FÖRSTA KRIGET', 'VINN STRIDEN'];
  const stat = (h) => { try { window.__imperiumStat?.(h); } catch { /* ingen statistik */ } };
  const meddela = (t, ms = 4000) => { try { window.__appBelon?.meddela?.(t, ms); } catch { /* */ } };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* privat läge */ } return null; };

  let g = null;   // { fas, bas: {…}, mal, gav: {…}, slut }
  try { g = JSON.parse(ls(LAGE) || 'null'); } catch { g = null; }
  const spara = () => ls(LAGE, g ? JSON.stringify(g) : null);

  // ---------- hjälpare för spelets läge ----------
  const syns = (sel) => !!$(sel)?.classList.contains('show');
  function synlig(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }
  const visad = (el) => !!el && el.style.display !== 'none' && synlig(el);
  const riketOppet = () => syns('#nation');
  const flik = () => $('#nation')?.dataset.tab || '';
  const rail = (v) => $(`#mrail [data-v="${v}"]`);
  const forband = (s) => (s?.army?.units?.length || 0) + (s?.buildQueue || []).length;
  const lander = (s) => Object.keys(s?.claims || {}).length;
  // knappens namn som det står på skärmen (på spelarens språk, utan ikonen först): «TRYCK PÅ …» stämmer alltid
  const etikett = (el) => ((el?.querySelector?.('.ml') || el)?.innerText || el?.textContent || '').split('\n')[0].split(' — ')[0].replace(/^[^\p{L}\p{N}]+/u, '').replace(/[\s✕×]+$/u, '').trim();
  const tryck = (el) => `TRYCK PÅ ${etikett(el)}`;
  const kostnad = (el) => { const m = (el?.textContent || '').match(/(\d[\d\s.,]*)\s*\u{2696}/u); return m ? parseInt(m[1].replace(/\D/g, ''), 10) || 0 : 0; };
  const vapenvila = (s, cid) => (s.truces?.[cid] || 0) > (s.clock?.day || 0);

  // något annat ligger framför (en händelse, svitrutan, butiken, ☰ …): guiden väntar osynlig
  const VANTADE = new Set(['menu', 'factionpick', 'cbchooser', 'demands', 'bresult', 'chooser']);
  function annatFramfor() {
    for (const o of document.querySelectorAll('.overlay.show')) if (!VANTADE.has(o.id)) return true;
    if ($('#appmeny.oppen') || syns('#spaceview') || syns('#mgora')) return true;
    const m = S()?.mode;
    return m === 'tv' || m === 'player';
  }

  // ---------- gåvorna: så att inget steg fastnar ----------
  function bjud(vad, fn) {
    g.gav ||= {};
    if (g.gav[vad]) return;
    g.gav[vad] = 1;
    fn();
    spara();
    try { API().refreshInfoPanel?.(); } catch { /* */ }
  }
  function bjudMakt(behov) {
    const s = solo();
    if (!s?.res || s.res.pp >= behov) return;
    s.res.pp = behov + 5;
    meddela('\u{1F381} GUIDEN BJUDER PÅ POLITISK MAKT \u{2696}\u{FE0F}');
  }

  // ---------- steg 4: det svagaste grannlandet ----------
  function styrka(s, cid) {
    const k = s.countryArmies?.[cid]?.units;
    if (k) return vikt(k);
    return Math.max(1, (S()?.facts?.[cid]?.p || 5e6) / 2.5e6);   // ingen armé räknad än: folkmängden som riktmärke
  }
  function kanAnfalla(s, cid) {
    const G = API().globe;
    if (!cid || cid === s.home || s.claims?.[cid] || !G?.getCountry(cid)) return false;
    if ((s.allies || []).includes(cid) || vapenvila(s, cid)) return false;
    if (s.aiOwned?.[cid] || s.aiEmpires?.[cid]?.owned?.length) return false;   // ett AI-imperium mobiliserar hela riket
    return true;
  }
  function valjMal() {
    const s = solo(), G = API().globe;
    if (!s?.home || !G) return null;
    let kand = [...(G.neighbors?.[s.home] || [])].filter((c) => kanAnfalla(s, c));
    if (!kand.length) {   // ö-riken: de närmaste länderna
      const hem = G.getCountry(s.home)?.centroid;
      kand = (G.countries || []).map((c) => c.id).filter((c) => kanAnfalla(s, c) && G.getCountry(c)?.centroid && hem)
        .sort((a, b) => window.d3.geoDistance(hem, G.getCountry(a).centroid) - window.d3.geoDistance(hem, G.getCountry(b).centroid))
        .slice(0, 8);
    }
    kand.sort((a, b) => styrka(s, a) - styrka(s, b));
    return kand[0] || null;
  }
  let senastVal = 0;
  function valjLand(cid) {
    const G = API().globe, c = G?.getCountry(cid);
    if (!c) return;
    if (G.selectedId === cid && visad($('#infopanel'))) return;
    if (performance.now() - senastVal < 1500) return;
    senastVal = performance.now();
    G.select?.(cid);
    G.onSelect?.(c);
    try { G.animateTo?.(c.centroid, Math.max(2, G.zoom || 2), 1200); } catch { /* */ }
  }
  // förbandens styrka som i striden (unittypes.js UNIT_W): ett jaktplan väger mer än en skyttegrupp
  const VIKT = { INF: 1, MEK: 1.4, TANK: 1.9, HELI: 2.1, JAKT: 2.6, FLYG: 2.6 };
  const vikt = (units) => (units || []).reduce((a, u) => a + (VIKT[u.type] || 1) * ((u.hp ?? 10) / 10), 0);
  function bjudForband(s, cid) {
    const def = s.countryArmies?.[cid]?.units;
    if (!def || !s.army) return;
    // första kriget ska gå att vinna också för den som aldrig spelat taktik: minst tre gånger fiendens styrka.
    // Helikoptrar och stridsvagnar, eftersom markförbanden biter dåligt på helikoptrar (units.js DMG)
    const behov = vikt(def) * 3 + 2;
    if (vikt(s.army.units) >= behov) return;
    bjud('forband', () => {
      let n = 0;
      while (vikt(s.army.units) < behov && n < 16) { s.army.units.push({ type: n % 2 ? 'TANK' : 'HELI', side: 0, hp: 10 }); n++; }
      meddela(n === 1 ? '\u{1F381} GUIDEN BJUDER PÅ 1 FÖRBAND' : `\u{1F381} GUIDEN BJUDER PÅ ${n} FÖRBAND`, 5000);
    });
  }

  // ---------- vad visas nu? ----------
  // { steg, text, sub, mal (element som ska tryckas), dim, knapp, plats: 'upp' | 'ner' | 'mitt', liten }
  function nasta(fas) {
    const s = solo();
    g.fas = fas;
    g.bas = { forband: forband(s), lagar: JSON.stringify(s?.nation?.laws || {}), lander: lander(s) };
    if (fas === 3 || fas === 4) { try { $('#msheet.show .msx')?.click(); } catch { /* */ } }
    if (fas === 4) {
      if (riketOppet() || syns('#mgora')) rail('kartan')?.click();
      g.mal = valjMal();
    }
    spara();
  }
  // ---------- steg 5: striden, drag för drag (Carl 12-20: «lägga till hur man krigar») ----------
  // Läser BattleA (state.battle): sel = valt förband, reach = rutorna det kan gå till, attackFrom = fienderna det når,
  // turn/mySide = vems tur. Samma i 2D och appens 3D (taktik3d.js ritar samma läge).
  const TIPS = [
    () => 'HELIKOPTRAR SLÅR ALLT PÅ MARKEN. STRIDSVAGNAR SLÅR INFANTERI.',
    () => 'SKOG, BERG OCH STÄDER SKYDDAR. STÅ DÄR NÄR FIENDEN ANFALLER.',
    () => 'ETT FÖRBAND PÅ EN KULLE GÖR MER SKADA.',
    () => 'SKADADE FÖRBAND SLÅR SVAGARE. ANFALL DE SVAGASTE FIENDERNA FÖRST.',
    () => `GÅR DET ILLA KAN DU TRYCKA PÅ ${etikett($('#bRetreat'))} OCH FÖRSÖKA IGEN SENARE.`,
  ];
  let stridSel = false, stridTur = -1, tipsNr = 0;
  // en ruta på slagfältet i fönstrets punkter: 3D-vyn (taktik3d.js) eller den platta duken
  function stridSkarm(tx, ty) {
    const b = S()?.battle;
    if (!b?.canvas) return null;
    const v = b._v3;
    if (v?.klar && !v.trasig && !v.borta && v.skarm) return v.skarm(tx, ty);
    const r = b.canvas.getBoundingClientRect();
    if (!r.width) return null;
    return [r.left + (tx + 0.5) * 32 / b.canvas.width * r.width, r.top + (ty + 0.5) * 32 / b.canvas.height * r.height];
  }
  function strid() {
    const b = S()?.battle;
    g.lart ||= {};
    const liten = (text, sub, pek) => ({ steg: 5, text, sub, dim: false, plats: 'strid', liten: true, pek });
    if (!b || b.done) return liten('STRIDEN AVGÖRS', '');
    if (!g.las?.strid) {
      return { steg: 5, text: 'SÅ HÄR STRIDER DU', sub: 'DU OCH FIENDEN TURAS OM. PÅ DIN TUR FLYTTAR VARJE FÖRBAND OCH ANFALLER EN GÅNG. NÄR ALLA DINA FÖRBAND HAR GJORT SITT GÅR TUREN ÖVER. BESEGRA ALLA FIENDER SÅ VINNER DU.', dim: true, knapp: 'strid', plats: 'mitt' };
    }
    const min = b.turn === b.mySide;
    // handen (m13): vilket förband som ska väljas och vart det ska gå
    const levande = (b.units || []).filter((u) => u.hp > 0);
    const fiender = levande.filter((u) => u.side !== b.mySide);
    const narmast = (x, y) => Math.min(...fiender.map((f) => Math.abs(f.tx - x) + Math.abs(f.ty - y)), 99);
    const pekRuta = (x, y) => [x, y];
    if (b.turn !== stridTur) { if (stridTur === b.mySide) tipsNr++; stridTur = b.turn; }
    if (!min) return liten('FIENDEN GÖR SITT DRAG', TIPS[tipsNr % TIPS.length]());
    if (b.sel) {
      stridSel = true;
      if (!g.lart.valt) { g.lart.valt = 1; spara(); }
      if (b.attackFrom?.size) {
        const mal = [...b.attackFrom.keys()].sort((a, c) => a.hp - c.hp)[0];
        return liten('TRYCK PÅ EN FIENDE MED BLINKANDE RAM', 'FÖRBANDET GÅR FRAM OCH ANFALLER. FIENDEN SKJUTER TILLBAKA OM DEN NÅR.', mal && pekRuta(mal.tx, mal.ty));
      }
      let bast = null, bd = 1e9;
      for (const k of b.reach?.keys?.() || []) {
        const [x, y] = String(k).split(',').map(Number);
        const d = narmast(x, y);
        if (d < bd) { bd = d; bast = [x, y]; }
      }
      return liten('TRYCK PÅ EN AV DE LJUSA RUTORNA', 'DIT GÅR FÖRBANDET. INGEN FIENDE ÄR INOM RÄCKHÅLL ÄN, SÅ GÅ NÄRMARE.', bast && pekRuta(...bast));
    }
    if (stridSel) { stridSel = false; if (!g.lart.drag) { g.lart.drag = 1; spara(); } }
    const ledig = levande.filter((u) => u.side === b.mySide && !u.moved);
    const kvar = ledig.length;
    const nasta = ledig.sort((a, c) => narmast(a.tx, a.ty) - narmast(c.tx, c.ty))[0];
    const pek = nasta && pekRuta(nasta.tx, nasta.ty);
    if (!g.lart.drag) return liten('TRYCK PÅ ETT AV DINA FÖRBAND', 'DINA HAR RÖDA RINGAR, FIENDENS BLÅ. DET DU VÄLJER BLIR VITT, OCH DU SER VART DET KAN GÅ OCH VEM DET KAN ANFALLA.', pek);
    return liten(kvar === 1 ? 'TRYCK PÅ DITT SISTA FÖRBAND' : `TRYCK PÅ NÄSTA FÖRBAND – ${kvar} KVAR`,
      `NÄR ALLA HAR GJORT SITT GÅR TUREN ÖVER. DU KAN OCKSÅ TRYCKA PÅ ${etikett($('#bEndTurn'))}.`, pek);
  }

  function las() {
    const s = solo();
    // ett parti som laddats om: först tillbaka in i spelet
    if (g.fas > 1 && !s?.home) {
      if (syns('#menu') && visad($('#btnContinue'))) return { steg: g.fas, mal: $('#btnContinue'), text: tryck($('#btnContinue')).replace(/\s*[:(].*$/, ''), sub: 'GUIDEN FORTSÄTTER DÄR DU VAR' };
      if (syns('#menu')) nasta(1);
      else return null;
    }
    if (g.fas === 0) return { text: 'VÄLKOMMEN TILL IMPERIUM', sub: 'FEM KORTA STEG TILL DITT FÖRSTA ERÖVRADE LAND. TRYCK PÅ DET SOM LYSER.', dim: true, knapp: 'nasta', plats: 'mitt' };

    if (g.fas === 1) {
      if (s?.home && s.faction && !syns('#factionpick')) { nasta(2); return las(); }
      if (syns('#factionpick')) {
        const k = [...document.querySelectorAll('#factionlist .cbcard')].find((c) => !c.textContent.includes('\u{1F512}'));
        return { steg: 1, mal: k, text: 'TRYCK PÅ EN FAKTION', sub: 'DEN BESTÄMMER DINA FÖRBAND OCH DERAS BONUSAR' };
      }
      if (syns('#menu')) return { steg: 1, mal: $('#btnSolo'), text: tryck($('#btnSolo')), sub: 'DÅ BÖRJAR ETT NYTT PARTI' };
      if (s?.home) return null;
      const cb = $('#claimbtn');
      if (visad(cb)) return { steg: 1, mal: cb, text: tryck(cb), sub: 'LANDET DU VALDE BLIR DITT RIKE' };
      return { steg: 1, text: 'TRYCK PÅ ETT LAND PÅ JORDKLOTET', sub: 'DRA FÖR ATT SNURRA. LANDET DU TRYCKER PÅ BLIR DITT HEMLAND.', dim: false, plats: 'upp' };
    }
    if (!s?.nation) return null;

    if (g.fas === 2) {
      if (forband(s) > g.bas.forband) { nasta(3); return las(); }
      const sheetKnapp = $('#msheet.show .msbtn .btn.amber');
      if (sheetKnapp && riketOppet()) return { steg: 2, mal: sheetKnapp, text: tryck(sheetKnapp), sub: 'FÖRBANDET ÄR KLART OM NÅGRA DAGAR' };
      if (riketOppet() && $('#natbody .armybtn')) {
        let ab = [...document.querySelectorAll('#natbody .armybtn')].find((b) => !b.disabled);
        if (!ab) {
          bjud('pengar', () => { s.res.money = Math.max(s.res.money || 0, 0) + 150; s.res.man = (s.res.man || 0) + 10; meddela('\u{1F381} GUIDEN BJUDER PÅ PENGAR OCH REKRYTER'); });
          try { API().renderNationTab?.(); } catch { /* */ }
          ab = [...document.querySelectorAll('#natbody .armybtn')].find((b) => !b.disabled);
        }
        if (ab) return { steg: 2, mal: ab, text: tryck(ab), sub: 'ETT FÖRBAND KOSTAR PENGAR OCH REKRYTER' };
      }
      return { steg: 2, mal: rail('armen'), text: tryck(rail('armen')), sub: 'HÄR BYGGER DU FÖRBAND TILL KRIGET' };
    }

    if (g.fas === 3) {
      if (JSON.stringify(s.nation.laws || {}) !== g.bas.lagar) { nasta(4); return las(); }
      const sheetKnapp = $('#msheet.show .msbtn .btn.amber');
      if (sheetKnapp && flik() === 'lagar') {
        bjudMakt(kostnad($('#msheet .msinner')));
        return { steg: 3, mal: sheetKnapp, text: tryck(sheetKnapp), sub: 'EN LAG KOSTAR POLITISK MAKT \u{2696}\u{FE0F}' };
      }
      const ok = $('#lawconfirm .lcbtn.ok');
      if (S()?.pendingLaw && visad(ok)) return { steg: 3, mal: ok, text: tryck(ok), sub: 'DÅ TRÄDER LAGEN I KRAFT' };
      if (riketOppet() && flik() === 'lagar') {
        const alla = [...document.querySelectorAll('#natbody .lawcat')].filter((c) => c.style.display !== 'none');
        let o = null;
        for (const c of alla) { o = c.querySelector('.lawopt.fav:not(.cur):not(.locked)'); if (o) break; }
        if (o) return { steg: 3, mal: o, text: 'TRYCK PÅ VALET MED \u{2605}', sub: '\u{2605} ÄR DET DITT PARTI VILL HA – DET KOSTAR HALVA PRISET' };
        for (const c of alla) { o = c.querySelector('.lawopt:not(.cur):not(.locked):not(.utopia):not(.brutal)'); if (o) break; }
        return { steg: 3, mal: o, text: 'TRYCK PÅ LAGEN SOM LYSER', sub: 'LAGARNA STYR HUR DITT LAND MÅR' };
      }
      if (riketOppet() && $('#mgrupp')) {
        const pol = $('#mgrupp .mgr [data-g="politik"]');
        if (pol && !pol.classList.contains('on')) return { steg: 3, mal: pol, text: tryck(pol), sub: 'HÄR FINNS LAGARNA OCH IDEOLOGIN' };
        const lg = $('#mgrupp .msub [data-f="lagar"]');
        return { steg: 3, mal: lg, text: tryck(lg), sub: 'HÄR STIFTAR DU LAGAR' };
      }
      return { steg: 3, mal: rail('riket'), text: tryck(rail('riket')), sub: 'HÄR STYR DU DITT LAND' };
    }

    if (g.fas === 4) {
      if (S()?.battle || syns('#battle')) { nasta(5); return las(); }
      if (!g.mal || (!s.wars?.[g.mal] && !kanAnfalla(s, g.mal))) { g.mal = valjMal(); spara(); }
      if (!g.mal) { nasta(5); g.slut = 'ingen'; return las(); }
      const namn = (API().globe?.getCountry(g.mal)?.name || '').toUpperCase();
      // Carl 12-20: «lägga till hur man krigar» – hela gången först, innan spelaren trycker på något
      if (!g.las?.krig && !s.wars?.[g.mal] && !syns('#cbchooser')) {
        return { steg: 4, text: 'SÅ HÄR KRIGAR DU', sub: `1. RÄTTFÄRDIGA KRIGET – DET TAR NÅGRA DAGAR. 2. ANFALL MED DIN ARMÉ. 3. VINN STRIDEN PÅ SLAGFÄLTET. 4. KRÄV LANDET – DÅ BLIR ${namn} DITT.`, dim: true, knapp: 'krig', plats: 'mitt' };
      }
      if (syns('#cbchooser')) {
        const k = $('#cblist .cbcard');
        bjudMakt(kostnad(k));
        return { steg: 4, mal: k, text: tryck(k?.querySelector('.cbn') || k), sub: 'ANNEKTERING: NÄR DU VINNER BLIR HELA LANDET DITT' };
      }
      if (syns('#chooser')) return { steg: 4, mal: $('#chA'), text: tryck($('#chA')), sub: 'DU FLYTTAR DINA FÖRBAND I TURORDNING' };
      if (S()?.pendingTarget) return { steg: 4, text: `ARMÉN MARSCHERAR MOT ${namn}`, sub: 'STRIDEN BÖRJAR NÄR ARMÉN ÄR FRAMME', dim: false, plats: 'upp' };
      const w = s.wars?.[g.mal];
      if (w?.status === 'justifying') return { steg: 4, text: w.days === 1 ? 'KRIGET RÄTTFÄRDIGAS – 1 DAG KVAR' : `KRIGET RÄTTFÄRDIGAS – ${w.days} DAGAR KVAR`, sub: 'TIDEN GÅR AV SIG SJÄLV. DU KAN STYRA RIKET UNDERTIDEN.', dim: false, plats: 'upp' };
      if (riketOppet() || syns('#msheet')) return { steg: 4, mal: rail('kartan'), text: tryck(rail('kartan')), sub: 'KRIGET STARTAR DU PÅ JORDKLOTET' };
      valjLand(g.mal);
      if (!s.army) return null;
      bjudForband(s, g.mal);
      if (w) {
        const ab = $('#attackbtn');
        if (visad(ab)) return { steg: 4, mal: ab, text: tryck(ab), sub: `KRIGET MOT ${namn} ÄR RÄTTFÄRDIGAT` };
        return { steg: 4, text: `KRIGET MOT ${namn} ÄR RÄTTFÄRDIGAT`, sub: 'VÄNTA TILLS ARMÉN ÄR REDO', dim: false, plats: 'upp' };
      }
      const jb = $('#justifybtn');
      const def = s.countryArmies?.[g.mal]?.units?.length;
      const sub = def != null ? `${namn} HAR BARA ${def} FÖRBAND – DU HAR ${s.army.units.length}` : `${namn} ÄR DITT SVAGASTE GRANNLAND`;
      if (visad(jb)) return { steg: 4, mal: jb, text: tryck(jb), sub };
      return { steg: 4, text: `GUIDEN VISAR ${namn}`, sub, dim: false, plats: 'upp' };
    }

    if (g.fas === 5) {
      if (g.slut === 'ingen') return { text: 'GUIDEN ÄR KLAR', sub: 'INGET GRANNLAND GÅR ATT ANFALLA JUST NU. 📋 ATT GÖRA VISAR VAD SOM VÄNTAR, OCH GUIDEN FINNS KVAR UNDER ☰.', dim: true, knapp: 'klart', plats: 'mitt' };
      if (S()?.battle || syns('#battle')) return strid();
      if (syns('#demands')) return { steg: 5, mal: $('#demConfirm'), text: tryck($('#demConfirm')), sub: 'DU VANN! ANNEKTERA LANDET ÄR IKRYSSAT – HELA LANDET BLIR DITT' };
      if (syns('#bresult')) {
        const seger = lander(s) > g.bas.lander;
        const forlust = !seger && !s.wars?.[g.mal];
        if (seger) g.slut = 'seger'; else if (forlust) g.slut = 'nederlag';
        spara();
        return { steg: 5, mal: $('#bresBtn'), text: seger ? `SEGER! TRYCK PÅ ${etikett($('#bresBtn'))}` : forlust ? `NEDERLAG – TRYCK PÅ ${etikett($('#bresBtn'))}` : tryck($('#bresBtn')),
          sub: seger ? 'DITT FÖRSTA LAND ÄR ERÖVRAT' : forlust ? 'FIENDEN VANN DEN HÄR GÅNGEN' : 'ARMÉN DROG SIG TILLBAKA' };
      }
      if (g.slut === 'seger') return { text: 'DITT FÖRSTA LAND ÄR ERÖVRAT!', sub: 'NU ÄR VÄRLDEN DIN. 📋 ATT GÖRA VISAR VAD SOM VÄNTAR, OCH GUIDEN FINNS KVAR UNDER ☰.', dim: true, knapp: 'klart', plats: 'mitt' };
      if (g.slut === 'nederlag') return { text: 'BYGG FLER FÖRBAND OCH FÖRSÖK IGEN', sub: 'NÄR VAPENVILAN ÄR SLUT KAN DU ANFALLA IGEN. GUIDEN FINNS KVAR UNDER ☰.', dim: true, knapp: 'klart', plats: 'mitt' };
      if (S()?.pendingTarget) return { steg: 5, text: 'STRIDEN BÖRJAR SNART', sub: '', dim: false, plats: 'upp' };
      g.fas = 4; spara();   // reträtt: kriget står kvar, anfall igen
      return las();
    }
    return null;
  }

  // ---------- ritningen ----------
  let rot = null, kort = null, ring = null, hand = null;
  const dim = [];
  function bygg() {
    if (rot) return;
    rot = document.createElement('div');
    rot.id = 'appguide';
    for (let i = 0; i < 4; i++) { const d = document.createElement('div'); d.className = 'gdim'; rot.appendChild(d); dim.push(d); }
    ring = document.createElement('div'); ring.className = 'gring'; rot.appendChild(ring);
    hand = document.createElement('div'); hand.className = 'ghand'; hand.textContent = '\u{1F446}'; rot.appendChild(hand);
    kort = document.createElement('div');
    kort.className = 'gkort';
    kort.innerHTML = '<div class="gsteg"></div><div class="gtext"></div><div class="gsub"></div><div class="gknappar"><button class="btn amber gnasta"></button><button class="btn ghoppa"></button></div>';
    kort.querySelector('.ghoppa').textContent = 'HOPPA ÖVER';
    kort.querySelector('.gnasta').addEventListener('click', (e) => { e.stopPropagation(); trycktNasta(); });
    kort.querySelector('.ghoppa').addEventListener('click', (e) => { e.stopPropagation(); hoppa(); });
    rot.appendChild(kort);
    document.body.appendChild(rot);
  }
  let nu = null, malEl = null, senastSkroll = 0;
  function visa(v) {
    bygg();
    nu = v;
    const harMal = !!(v.mal && synlig(v.mal));
    malEl = harMal ? v.mal : null;
    rot.className = (v.dim === false || (!harMal && v.dim !== true) ? 'utan' : harMal ? 'mal' : 'hel') + (v.liten ? ' liten' : '');
    rot.style.display = '';
    kort.querySelector('.gsteg').textContent = v.steg ? `GUIDE ${v.steg}/5 · ${RUBRIK[v.steg]}` : 'GUIDE';
    kort.querySelector('.gtext').textContent = v.text || '';
    const sub = kort.querySelector('.gsub');
    sub.textContent = v.sub || '';
    sub.style.display = v.sub ? '' : 'none';
    const n = kort.querySelector('.gnasta');
    n.style.display = v.knapp ? '' : 'none';
    if (v.knapp === 'klart') n.textContent = 'KLART';
    else if (v.knapp) n.textContent = 'NÄSTA';
    kort.querySelector('.ghoppa').style.display = v.knapp === 'klart' ? 'none' : '';
    // knappen utanför skärmen (en lång panel): skrolla fram den
    if (malEl && performance.now() - senastSkroll > 700) {
      const r = malEl.getBoundingClientRect();
      // … eller när något annat ligger över den (kartlagerraden över landsfaktans nedre del)
      const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const skymd = !e || !(e === malEl || malEl.contains(e));
      if (r.top < 40 || r.bottom > innerHeight - 30 || skymd) { senastSkroll = performance.now(); try { malEl.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch { /* */ } }
    }
    placera();
  }
  function placera() {
    if (!rot || rot.style.display === 'none' || !nu) return;
    const W = innerWidth, H = innerHeight;
    const r = malEl && malEl.isConnected ? malEl.getBoundingClientRect() : null;
    const harMal = r && r.width > 2 && r.height > 2;
    if (harMal && rot.classList.contains('mal')) {
      const p = 5, t = Math.max(0, r.top - p), b = Math.min(H, r.bottom + p), l = Math.max(0, r.left - p), rr = Math.min(W, r.right + p);
      const s = (d, x, y, w, h) => { d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = Math.max(0, w) + 'px'; d.style.height = Math.max(0, h) + 'px'; };
      s(dim[0], 0, 0, W, t);
      s(dim[1], 0, b, W, H - b);
      s(dim[2], 0, t, l, b - t);
      s(dim[3], rr, t, W - rr, b - t);
      ring.style.cssText = `left:${l}px;top:${t}px;width:${rr - l}px;height:${b - t}px`;
      const under = r.bottom + 46 < H;
      hand.textContent = under ? '\u{1F446}' : '\u{1F447}';
      hand.style.left = Math.round(Math.min(W - 40, Math.max(4, r.left + r.width / 2 - 16))) + 'px';
      hand.style.top = Math.round(under ? r.bottom + 2 : r.top - 40) + 'px';
      hand.className = 'ghand ' + (under ? 'upp' : 'ner');
    } else {
      dim.forEach((d) => { d.style.width = '0px'; d.style.height = '0px'; });
    }
    // handen över en ruta på slagfältet (m13)
    const p = nu.pek && stridSkarm(nu.pek[0], nu.pek[1]);
    rot.classList.toggle('pek', !!p);
    if (p) {
      hand.textContent = '\u{1F446}';
      hand.style.left = Math.round(p[0] - 12) + 'px';
      hand.style.top = Math.round(p[1] + 4) + 'px';
      hand.className = 'ghand upp';
    }
    // kortet hamnar där knappen inte är. I striden: precis ovanför knapparna (AVSLUTA DRAG, RETRÄTT)
    let plats = nu.plats || (harMal ? (r.top + r.height / 2 > H * 0.5 ? 'upp' : 'ner') : 'mitt');
    kort.style.bottom = '';
    if (plats === 'strid') {
      plats = 'ner';
      const hud = document.querySelector('#battle.show #battlehud')?.getBoundingClientRect();
      if (hud?.height) kort.style.bottom = Math.round(Math.max(8, H - hud.top + 6)) + 'px';
    }
    kort.classList.remove('upp', 'ner', 'mitt');
    kort.classList.add(plats);
  }

  // ---------- start, slut, NÄSTA ----------
  function starta(fas, varifran) {
    g = { fas: 0, bas: {}, gav: {} };
    nasta(fas);
    stat('guide_start');
    if (varifran) stat('guide_' + varifran);
  }
  function sluta(hur) {
    ls(NYCKEL, hur);
    stat(hur === 'klar' ? 'guide_klar' : 'guide_hoppad');
    g = null;
    spara();
    if (rot) rot.style.display = 'none';
    nu = null; malEl = null;
  }
  function hoppa() {
    sluta('hoppad');
    meddela('\u{1F393} GUIDEN FINNS UNDER ☰ OM DU VILL SE DEN IGEN', 4500);
  }
  function trycktNasta() {
    if (!g) return;
    if (g.fas === 0) { nasta(1); tick(); return; }
    if (nu?.knapp === 'krig' || nu?.knapp === 'strid') { g.las ||= {}; g.las[nu.knapp] = 1; spara(); tick(); return; }
    sluta('klar');
  }
  function oppna() {   // 🎓 GUIDEN i startmenyn och ☰
    const s = solo();
    starta(s?.home && s.faction && !syns('#menu') ? 2 : 0, 'oppnad');
    tick();
  }

  // ---------- loopen ----------
  function tick() {
    // spelets lappar (#toasts) visas inte medan guiden syns – de hamnar ändå i ☰ VÄRLDSHISTORIK
    document.documentElement.classList.toggle('gaktiv', !!(g && rot && rot.style.display !== 'none' && nu));
    if (!g) { if (rot) rot.style.display = 'none'; return; }
    let v = null;
    try { v = annatFramfor() ? null : las(); } catch (e) { console.warn('guiden', e); v = null; }
    if (!g) return;
    if (!v) { if (rot) rot.style.display = 'none'; nu = null; malEl = null; return; }
    visa(v);
  }
  function ram() { placera(); requestAnimationFrame(ram); }

  // ---------- knapparna 🎓 GUIDEN och första gången ----------
  function knappar() {
    const meny = $('#appmeny'), ut = meny?.querySelector('[data-g="ut"]');
    if (ut && !$('#appguideknapp')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = 'appguideknapp';
      b.textContent = '\u{1F393} GUIDEN';
      b.addEventListener('click', (e) => { e.stopPropagation(); meny.classList.remove('oppen', 'frailen'); oppna(); });
      ut.before(b);
    }
    const efter = $('#btnVanner') || $('#btnJoin');
    if (efter && !$('#btnGuide')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = 'btnGuide';
      b.textContent = '\u{1F393} GUIDEN';
      b.addEventListener('click', oppna);
      efter.after(b);
    }
    if (!$('#appguideknapp') || !$('#btnGuide') || !$('#btnVanner')) setTimeout(knappar, 600);
  }
  const forsta = () => !ls(NYCKEL) && !g && (!navigator.webdriver || PROV);
  function koppla() {
    if (!$('#menu') || !$('#btnSolo') || !window.IMPERIUM) return setTimeout(koppla, 250);
    knappar();
    // ett nytt parti: första gången startar guiden här
    $('#btnSolo').addEventListener('click', () => { if (forsta()) starta(1, 'nytt'); }, true);
    // första starten: inga sparade partier (FORTSÄTT syns inte) → välkomstrutan i startmenyn
    setTimeout(() => {
      if (forsta() && syns('#menu') && !visad($('#btnContinue'))) starta(0, 'forsta');
    }, 2500);
    setInterval(tick, 250);
    requestAnimationFrame(ram);
    addEventListener('resize', placera);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  window.__guide = { las: () => g, nu: () => nu, starta, oppna, hoppa, nasta: trycktNasta, tick, valjMal };   // provkörningen
})();
