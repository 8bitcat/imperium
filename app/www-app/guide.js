// GUIDEN TILL FÖRSTA SEGERN (grundregel 1c, Carl 12-15: «när den pekar på menyer att när man öppnar menyerna så kommer
// man till nästa steg … bättre att göra för att ta dig framåt i tutorialen»; apprapporterna 12-17 och 12-21).
// Sex steg från första start till första erövrade landet:
//   1 DITT HEMLAND  ERÖVRA VÄRLDEN → tryck på ett land → GÖR TILL HEMLAND → en faktion
//   2 ARMÉN         ⚔️ ARMÉN → ett förband → BYGG
//   3 LAGARNA       🏛️ RIKET → POLITIK → ★-valet (partiets linje) → ANTA LAGEN
//   4 KRIGET        SÅ HÄR KRIGAR DU (fyra rader med bockar, m6) → guiden väljer det svagaste grannlandet →
//                   RÄTTFÄRDIGA KRIG → ANNEKTERING → (dagarna går) → ANFALL
//   5 STRIDEN       SÅ HÄR STRIDER DU → drag för drag: välj förband → gå till en ljus ruta eller anfall en fiende som
//                   blinkar → nästa förband. Tipsen om förband och terräng när ett förband väljs (m7). Efter första hela
//                   turen: SPELA SJÄLV eller LÅT GENERALEN SPELA (m3). Kraven: ringen visar ANNEKTERA LANDET, sedan
//                   FASTSTÄLL KRAVEN (m9) → FORTSÄTT
//   6 HÅLL LANDET   klotet zoomar in när landet byter färg → ringen visar ockupationen och upproret → STÄDER & BYGGNADER →
//                   + BYGG → INTEGRATIONSKONTOR (m5). PROVA RYMDEN och NORGE ÄR DITT (ogonblick.js) väntar på guiden.
// Den första striden är liten (m2): guiden bjuder på högst tre starka förband, och i guidens strid försvarar bara de två
// svagaste fienderna landet (state.guideBattle → main.js startBattle). Fiendens tur går dubbelt så fort (BattleA._fart).
// Pekar ett steg på en knapp är resten av skärmen nedtonad och tar inte emot tryck, knappen lyser och har en hand,
// och guiden går vidare först när spelaren har tryckt på just den (läget läses ur spelet var 250:e ms och direkt efter
// ett tryck, guiden fångar inga tryck själv). Bara rutorna som förklarar något har NÄSTA eller KLART; pekar en sådan
// ruta på något (krysset, mätaren) är det spärrat (titta). HOPPA ÖVER är en liten länk som frågar en gång om spelaren
// är säker (m4), och guide_hoppad skickar steget. 🎓 GUIDEN i startmenyn och i ☰ öppnar den igen.
// ⚡ SNABBSTART (s4): ett val bredvid guiden – färdigt land, faktion och armé, och guiden börjar med SÅ HÄR KRIGAR DU.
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
  const LANDET = 'imperium.app.guide.land';   // landet som steg 6 visade (ogonblick.js visar då inte NORGE ÄR DITT)
  const SNABB = 'imperium.app.snabbstart';    // sessionStorage: nästa nya parti är en snabbstart
  const PROV = /[?&]guide=1/.test(location.search);
  const STEG = 6;
  const RUBRIK = ['', 'DITT HEMLAND', 'BYGG ARMÉN', 'STIFTA EN LAG', 'FÖRSTA KRIGET', 'VINN STRIDEN', 'HÅLL LANDET'];
  const MAX_FIENDER = 2;                      // m2: guidens strid möter högst två fiender
  const FIENDE_FART = 2;                      // m7: fiendens tur dubbelt så fort i guidens strid
  const GENERAL_FART = 3;                     // m3: generalen spelar snabbt till slutet
  const KONTOR = 'INTEGRATIONSKONTOR';        // byggnadens namn som det står på knappen (översätts med resten)
  // 📊 statistiken (p3): namn, och fält som plats när appen har stats8 v2 (__appBelon.stat)
  const stat = (h, f) => {
    try { if (window.__appBelon?.stat) window.__appBelon.stat('h', h, f); else window.__imperiumStat?.(h); } catch { /* ingen statistik */ }
  };
  const meddela = (t, ms = 4000) => { try { window.__appBelon?.meddela?.(t, ms); } catch { /* */ } };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* privat läge */ } return null; };
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { /* */ } return null; };

  let g = null;   // { fas, bas: {…}, mal, gav: {…}, las: {…}, lart: {…}, krig: {…}, slut, land, zoomat }
  try { g = JSON.parse(ls(LAGE) || 'null'); } catch { g = null; }
  const spara = () => ls(LAGE, g ? JSON.stringify(g) : null);
  let fragar = false;   // HOPPA ÖVER är tryckt: «ÄR DU SÄKER?» visas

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
  const kon = (s) => (s?.buildQueue || []).filter((q) => q.type && !q.building).length;   // förband som byggs
  const forband = (s) => (s?.army?.units?.length || 0) + (s?.buildQueue || []).length;
  const lander = (s) => Object.keys(s?.claims || {}).length;
  // knappens namn som det står på skärmen (på spelarens språk, utan ikonen först): «TRYCK PÅ …» stämmer alltid
  const etikett = (el) => ((el?.querySelector?.('.ml') || el)?.innerText || el?.textContent || '').split('\n')[0].split(' — ')[0].replace(/^[^\p{L}\p{N}]+/u, '').replace(/[\s✕×]+$/u, '').trim();
  const tryck = (el) => `TRYCK PÅ ${etikett(el)}`;
  const kostnad = (el) => { const m = (el?.textContent || '').match(/(\d[\d\s.,]*)\s*\u{2696}/u); return m ? parseInt(m[1].replace(/\D/g, ''), 10) || 0 : 0; };
  const vapenvila = (s, cid) => (s.truces?.[cid] || 0) > (s.clock?.day || 0);
  const landNamn = (cid) => (API().globe?.getCountry(cid)?.name || '').toUpperCase();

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
  function valjLand(cid, zoom = 2) {
    const G = API().globe, c = G?.getCountry(cid);
    if (!c) return;
    if (G.selectedId === cid && visad($('#infopanel'))) return;
    if (performance.now() - senastVal < 1500) return;
    senastVal = performance.now();
    G.select?.(cid);
    G.onSelect?.(c);
    try { G.animateTo?.(c.centroid, Math.max(zoom, G.zoom || 2), 1200); } catch { /* */ }
  }
  // förbandens styrka som i striden (unittypes.js UNIT_W): ett jaktplan väger mer än en skyttegrupp
  const VIKT = { INF: 1, MEK: 1.4, TANK: 1.9, HELI: 2.1, JAKT: 2.6, FLYG: 2.6 };
  const vikt = (units) => (units || []).reduce((a, u) => a + (VIKT[u.type] || 1) * ((u.hp ?? 10) / 10), 0);
  // de fiender som möter dig i guidens strid: de svagaste (samma ordning som main.js startBattle)
  const motstand = (def) => [...(def || [])].sort((a, b) => vikt([a]) - vikt([b])).slice(0, MAX_FIENDER);
  // m2: en liten första strid – två eller tre starka förband (helikopter och stridsvagn, som slår markförbanden) så att
  // spelaren har fyra mot två, med förbandet spelaren själv byggde. Inte upp till 16 som förut.
  function bjudForband(s, cid) {
    const def = s.countryArmies?.[cid]?.units;
    if (!def || !s.army) return;
    const behov = vikt(motstand(def)) * 2.5 + 1;
    const egna = () => s.army.units.length + kon(s);
    if (egna() >= 4 && vikt(s.army.units) >= behov) return;
    bjud('forband', () => {
      const TYPER = ['HELI', 'TANK', 'HELI'];
      let n = 0;
      while (n < TYPER.length && (vikt(s.army.units) < behov || egna() < 4)) { s.army.units.push({ type: TYPER[n], side: 0, hp: 10 }); n++; }
      if (!n) return;
      const alla = egna();
      meddela(n === 1 ? `\u{1F381} GUIDEN BJUDER PÅ 1 FÖRBAND – MED DINA EGNA ÄR DE ${alla}` : `\u{1F381} GUIDEN BJUDER PÅ ${n} FÖRBAND – MED DINA EGNA ÄR DE ${alla}`, 5000);
      try { API().updateArmyMarker?.(); } catch { /* */ }
    });
  }
  // m2/m7: guidens strid är liten och fiendens tur går fort (läses av main.js startBattle)
  function stridsregler() {
    const st = S();
    if (!st) return;
    const vill = g && (g.fas === 4 || g.fas === 5) && g.mal ? g.mal : null;
    if (vill) { if (st.guideBattle?.cid !== vill) st.guideBattle = { cid: vill, maxDef: MAX_FIENDER, fart: FIENDE_FART }; }
    else if (st.guideBattle) st.guideBattle = null;
  }

  // ---------- m6: krigsgången som en lista med bockar ----------
  const KRIG = [
    ['\u{2696}\u{FE0F}', 'RÄTTFÄRDIGA KRIGET'],
    ['\u{2694}\u{FE0F}', 'ANFALL MED DIN ARMÉ'],
    ['\u{1F3C6}', 'VINN STRIDEN'],
    ['\u{1F4DC}', 'KRÄV LANDET'],
  ];
  // hur långt kriget har kommit: 0 = inget gjort … 4 = landet är ditt. Går bara framåt.
  function krigLage(s) {
    if (!g || !s || (g.fas !== 4 && g.fas !== 5)) return;
    const w = g.mal && s.wars?.[g.mal];
    let n = 0;
    if ((w && w.status !== 'justifying') || S()?.pendingTarget || S()?.battle || g.fas === 5) n = 1;
    if (S()?.pendingTarget || S()?.battle || syns('#battle')) n = 2;
    if (syns('#demands') || g.slut === 'seger') n = 3;
    if (g.krigBas != null && lander(s) > g.krigBas) n = 4;
    if (n > (g.krig || 0)) { g.krig = n; g.krigNy = Date.now(); spara(); }
  }
  function listHtml(namn, liten) {
    const k = g?.krig || 0, ny = g?.krigNy && Date.now() - g.krigNy < 1500;
    return KRIG.map(([ikon, text], i) => {
      const t = i === 3 && namn && !liten ? `${text} – DÅ BLIR ${namn} DITT` : text;
      const kl = 'gk' + (i < k ? ' klar' : i === k ? ' nu' : '') + (ny && i === k - 1 ? ' ny' : '');
      return `<div class="${kl}"><span class="gkb">${i < k ? '\u{2713}' : i + 1}</span><span class="gki">${ikon}</span>${liten ? '' : `<span class="gkt">${esc(t)}</span>`}</div>`;
    }).join('');
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---------- vad visas nu? ----------
  // { steg, text, sub, mal (element som ska tryckas), mer (fler element i ringen), titta (ringen visar, inget tryck),
  //   dim, knapp, plats: 'upp' | 'ner' | 'mitt' | 'strid', liten, lista (krigsgången), pek (en ruta på slagfältet) }
  function nasta(fas) {
    const s = solo();
    g.fas = fas;
    g.bas = { forband: forband(s), lagar: JSON.stringify(s?.nation?.laws || {}), lander: lander(s) };
    if (fas === 3 || fas === 4) { try { $('#msheet.show .msx')?.click(); } catch { /* */ } }
    if (fas === 4) {
      if (riketOppet() || syns('#mgora')) rail('kartan')?.click();
      g.mal = valjMal();
      g.krigBas = lander(s);
    }
    if (fas >= 1) stat('guide_steg' + fas);
    spara();
    stridsregler();
  }

  // ---------- steg 5: striden, drag för drag (Carl 12-20: «lägga till hur man krigar») ----------
  // Läser BattleA (state.battle): sel = valt förband, reach = rutorna det kan gå till, attackFrom = fienderna det når,
  // turn/mySide = vems tur. Samma i 2D och appens 3D (taktik3d.js ritar samma läge).
  // m7: tipsen visas när spelaren väljer ett förband – om just det förbandet och marken det kan gå till
  function tips(b, u) {
    const nar = new Set();
    for (const k of b.reach?.keys?.() || []) { const [x, y] = String(k).split(',').map(Number); nar.add(b.terr?.[y]?.[x]); }
    const luft = u.type === 'HELI' || u.type === 'JAKT' || u.type === 'FLYG';
    if (!luft && (u.hp ?? 10) <= 5) return 'SKADADE FÖRBAND SLÅR SVAGARE. ANFALL DE SVAGASTE FIENDERNA FÖRST.';
    if (!luft && nar.has(7)) return 'ETT FÖRBAND PÅ EN KULLE GÖR MER SKADA.';
    if (u.type === 'HELI') return 'HELIKOPTRAR SLÅR ALLT PÅ MARKEN. STRIDSVAGNAR SLÅR INFANTERI.';
    if (u.type === 'JAKT' || u.type === 'FLYG') return 'JAKTPLANEN ÄGER LUFTEN – DE SLÅR HELIKOPTRAR.';
    if (u.type === 'TANK' || u.type === 'MEK') return 'STRIDSVAGNAR SLÅR INFANTERI. HELIKOPTRAR SLÅR ALLT PÅ MARKEN.';
    return 'SKOG, BERG OCH STÄDER SKYDDAR. STÅ DÄR NÄR FIENDEN ANFALLER.';
  }
  let stridSel = false, stridTur = -1, stridB = null, generalKor = false;
  // m3: LÅT GENERALEN SPELA – spelets egen AI (BattleA._aiTurn) spelar dina förband snabbt till slutet
  async function generalSpela() {
    if (generalKor) return;
    generalKor = true;
    try {
      for (let varv = 0; varv < 400; varv++) {
        const b = S()?.battle;
        if (!b || b.done || !g || g.lart?.general !== 'ai') break;
        b.o.generalFart = GENERAL_FART;
        b.o.fiendeFart = Math.max(b.o.fiendeFart || 1, GENERAL_FART);
        if (b.turn === b.mySide && !b.busy) {
          b._deselect?.();
          await b._aiTurn(b.mySide);
          if (!b.done && b.turn === b.mySide && !b.busy) b.endTurn();
        }
        await new Promise((r) => setTimeout(r, 150));
      }
    } catch (e) { console.warn('generalen', e); } finally { generalKor = false; }
  }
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
    const liten = (text, sub, pek) => ({ steg: 5, text, sub, dim: false, plats: 'strid', liten: true, pek, lista: true });
    if (!b || b.done) return liten('STRIDEN AVGÖRS', '');
    if (b !== stridB) { stridB = b; stridTur = b.turn; }
    if (b.o && (b.o.fiendeFart || 1) < FIENDE_FART && S()?.guideBattle) b.o.fiendeFart = FIENDE_FART;   // m7
    if (!g.las?.strid) {
      return { steg: 5, text: 'SÅ HÄR STRIDER DU', sub: 'DU OCH FIENDEN TURAS OM. PÅ DIN TUR FLYTTAR VARJE FÖRBAND OCH ANFALLER EN GÅNG. NÄR ALLA DINA FÖRBAND HAR GJORT SITT GÅR TUREN ÖVER. BESEGRA ALLA FIENDER SÅ VINNER DU.', dim: true, knapp: 'strid', plats: 'mitt' };
    }
    const min = b.turn === b.mySide;
    // en hel tur är klar när fienden har spelat och det är din tur igen
    if (b.turn !== stridTur) {
      if (stridTur !== b.mySide && min) { g.lart.turer = (g.lart.turer || 0) + 1; spara(); }
      stridTur = b.turn;
    }
    if (g.lart.general === 'ai') {
      generalSpela();
      return liten('GENERALEN SPELAR DINA FÖRBAND', 'STRIDEN AVGÖRS SNART. SE HUR GENERALEN ANFALLER.');
    }
    if (!min) return liten('FIENDEN GÖR SITT DRAG', 'SNART ÄR DET DIN TUR IGEN.');
    if (g.lart.turer >= 1 && !g.lart.general && !b.busy && !b.sel) {
      return { steg: 5, text: 'BRA! DU HAR GJORT EN HEL TUR', sub: 'NU KAN DU SPELA VIDARE SJÄLV ELLER LÅTA GENERALEN AVSLUTA STRIDEN. GENERALEN SPELAR DINA FÖRBAND SNABBT TILL SLUTET.', dim: true, knapp: 'general', plats: 'strid', lista: true };
    }
    // handen (m13): vilket förband som ska väljas och vart det ska gå
    const levande = (b.units || []).filter((u) => u.hp > 0);
    const fiender = levande.filter((u) => u.side !== b.mySide);
    const narmast = (x, y) => Math.min(...fiender.map((f) => Math.abs(f.tx - x) + Math.abs(f.ty - y)), 99);
    if (b.sel) {
      if (!stridSel) { stridSel = true; g.lart.valt = (g.lart.valt || 0) + 1; spara(); }
      const forst = g.lart.valt <= 1;
      if (b.attackFrom?.size) {
        const mal = [...b.attackFrom.keys()].sort((a, c) => a.hp - c.hp)[0];
        return liten('TRYCK PÅ EN FIENDE MED BLINKANDE RAM', forst ? 'FÖRBANDET GÅR FRAM OCH ANFALLER. FIENDEN SKJUTER TILLBAKA OM DEN NÅR.' : tips(b, b.sel), mal && [mal.tx, mal.ty]);
      }
      let bast = null, bd = 1e9;
      for (const k of b.reach?.keys?.() || []) {
        const [x, y] = String(k).split(',').map(Number);
        const d = narmast(x, y);
        if (d < bd) { bd = d; bast = [x, y]; }
      }
      return liten('TRYCK PÅ EN AV DE LJUSA RUTORNA', forst ? 'DIT GÅR FÖRBANDET. INGEN FIENDE ÄR INOM RÄCKHÅLL ÄN, SÅ GÅ NÄRMARE.' : tips(b, b.sel), bast);
    }
    if (stridSel) { stridSel = false; if (!g.lart.drag) { g.lart.drag = 1; spara(); } }
    const ledig = levande.filter((u) => u.side === b.mySide && !u.moved);
    const kvar = ledig.length;
    const nasta = ledig.sort((a, c) => narmast(a.tx, a.ty) - narmast(c.tx, c.ty))[0];
    const pek = nasta && [nasta.tx, nasta.ty];
    if (!g.lart.drag) return liten('TRYCK PÅ ETT AV DINA FÖRBAND', 'DINA HAR RÖDA RINGAR, FIENDENS BLÅ. DET DU VÄLJER BLIR VITT, OCH DU SER VART DET KAN GÅ OCH VEM DET KAN ANFALLA.', pek);
    // går det illa: reträtten (förut ett tips på fiendens tur)
    const illa = vikt(levande.filter((u) => u.side === b.mySide)) < vikt(fiender) * 0.8;
    return liten(kvar === 1 ? 'TRYCK PÅ DITT SISTA FÖRBAND' : `TRYCK PÅ NÄSTA FÖRBAND – ${kvar} KVAR`,
      illa ? `GÅR DET ILLA KAN DU TRYCKA PÅ ${etikett($('#bRetreat'))} OCH FÖRSÖKA IGEN SENARE.`
        : `NÄR ALLA HAR GJORT SITT GÅR TUREN ÖVER. DU KAN OCKSÅ TRYCKA PÅ ${etikett($('#bEndTurn'))}.`, pek);
  }

  // ---------- steg 6: håll landet (m5) ----------
  const harKontor = (s, cid) => Object.entries(s.cityB || {}).some(([k, l]) => k.startsWith(cid + ':') && (l || []).includes('integration'))
    || (s.buildQueue || []).some((q) => q.building === 'integration' && (q.dest === cid || String(q.cityKey || '').startsWith(cid + ':')));
  function zooma(cid) {
    const G = API().globe, c = G?.getCountry(cid);
    if (!c) return;
    try { G.animateTo?.(c.centroid, Math.max(3.2, (G.zoom || 2) * 1.5), 1800); } catch { /* */ }
  }
  function hall(s) {
    const cid = g.land, namn = landNamn(cid);
    const slut = { steg: 6, text: 'DITT FÖRSTA LAND ÄR ERÖVRAT!', sub: 'NU ÄR VÄRLDEN DIN. 📋 ATT GÖRA VISAR VAD SOM VÄNTAR, OCH GUIDEN FINNS KVAR UNDER ☰.', dim: true, knapp: 'klart', plats: 'mitt' };
    if (!cid || !s.claims?.[cid]) return slut;   // landet är inte ditt längre (eller blev en lydstat): guiden är klar
    if (g.las?.kontor || harKontor(s, cid)) {
      if (!g.las?.kontor) { g.las ||= {}; g.las.kontor = 1; spara(); }
      return { ...slut, sub: `${namn} INTEGRERAS NU STEG FÖR STEG. 📋 ATT GÖRA VISAR VAD SOM VÄNTAR, OCH GUIDEN FINNS KVAR UNDER ☰.` };
    }
    // klotet zoomar in medan landet byter färg
    if (!g.zoomat) { g.zoomat = Date.now(); spara(); $('#citypanel.show #cpclose')?.click(); zooma(cid); }
    if (Date.now() - g.zoomat < 2600) return { steg: 6, text: `${namn} ÄR DITT!`, sub: 'SE HUR LANDET BYTER FÄRG PÅ KARTAN.', dim: false, plats: 'upp' };
    if (riketOppet() || syns('#msheet')) return { steg: 6, mal: rail('kartan'), text: tryck(rail('kartan')), sub: `${namn} SYNS PÅ JORDKLOTET` };
    // pengar till kontoret, om de inte räcker
    bjud('kontor', () => { if ((s.res?.money || 0) < 320) { s.res.money = Math.max(0, s.res.money || 0) + 320; meddela('\u{1F381} GUIDEN BJUDER PÅ PENGAR TILL ETT INTEGRATIONSKONTOR'); } });
    // städerna: + BYGG i huvudstaden, sedan INTEGRATIONSKONTOR
    if (syns('#citypanel')) {
      const kb = [...document.querySelectorAll('#citypanel .citychooser .armybtn')].find((b) => b.textContent.includes(KONTOR) && !b.disabled);
      if (kb) return { steg: 6, mal: kb, text: `TRYCK PÅ ${KONTOR}`, sub: 'KONTORET GÖR ATT LANDET INTEGRERAS FORTARE' };
      const rad = $('#citypanel .cityrow');
      const plus = rad && [...rad.querySelectorAll('.cityicons button')].pop();
      if (plus) return { steg: 6, mal: plus, text: tryck(plus), sub: 'BYGG ETT INTEGRATIONSKONTOR I HUVUDSTADEN' };
      return null;
    }
    const G = API().globe;
    if (G?.selectedId !== cid || !visad($('#infopanel'))) { valjLand(cid, 3); return { steg: 6, text: `${namn} ÄR DITT!`, sub: 'SE HUR LANDET BYTER FÄRG PÅ KARTAN.', dim: false, plats: 'upp' }; }
    const fi = $('#finteg');
    if (!g.las?.land && visad(fi)) {
      ls(LANDET, cid);
      const delar = ['.ihead', '.igar', '.ibar', '.iphases'].map((k) => fi.querySelector(k)).filter(Boolean);
      // raden «OROLIGT – n DAGAR TILL UPPROR» (sist i .isub, bara när oron är hög) hör till mätaren
      const oro = fi.querySelector('.isub')?.lastChild;
      if (oro?.nodeType === 1 && oro.tagName === 'SPAN') delar.push(oro);
      return { steg: 6, mal: delar[0] || fi, mer: delar.slice(1), titta: true, text: `${namn} ÄR OCKUPERAT`,
        sub: 'FOLKET GILLAR DET INTE. MÄTAREN VISAR HUR LANDET INTEGRERAS. ÄR ORON FÖR STOR BLIR DET UPPROR – HÅLL FÖRBAND I LANDET TILLS FAS 3, SÅ BLIR DET EN DEL AV RIKET.', knapp: 'land' };
    }
    const sb = [...document.querySelectorAll('#fbuild .btn')].find((b) => b.textContent.includes('\u{1F3D9}'));
    if (sb && visad(sb)) return { steg: 6, mal: sb, text: tryck(sb), sub: `BYGG ETT ${KONTOR} I ${namn} – DÅ GÅR INTEGRATIONEN FORTARE` };
    return null;
  }

  function las() {
    const s = solo();
    // ett parti som laddats om: först tillbaka in i spelet
    if (g.fas > 1 && !s?.home) {
      if (syns('#menu') && visad($('#btnContinue'))) return { steg: g.fas, mal: $('#btnContinue'), text: tryck($('#btnContinue')).replace(/\s*[:(].*$/, ''), sub: 'GUIDEN FORTSÄTTER DÄR DU VAR' };
      if (syns('#menu')) nasta(1);
      else return null;
    }
    if (g.fas === 0) return { text: 'VÄLKOMMEN TILL IMPERIUM', sub: 'TA DITT FÖRSTA LAND PÅ 3 MINUTER. SEX KORTA STEG – TRYCK PÅ DET SOM LYSER.', dim: true, knapp: 'start', plats: 'mitt' };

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
      if (!g.mal || (!s.wars?.[g.mal] && !kanAnfalla(s, g.mal))) { g.mal = valjMal(); spara(); stridsregler(); }
      if (!g.mal) { nasta(5); g.slut = 'ingen'; return las(); }
      const namn = landNamn(g.mal);
      // Carl 12-20: «lägga till hur man krigar» – hela gången först, innan spelaren trycker på något (m6: fyra rader)
      if (!g.las?.krig && !s.wars?.[g.mal] && !syns('#cbchooser')) {
        return { steg: 4, text: 'SÅ HÄR KRIGAR DU', sub: `FYRA STEG TILL ${namn}. BOCKARNA VISAR HUR LÅNGT DU HAR KOMMIT.`, dim: true, knapp: 'krig', plats: 'mitt', lista: 'hel', namn };
      }
      const L = { lista: true };
      if (syns('#cbchooser')) {
        const k = $('#cblist .cbcard');
        bjudMakt(kostnad(k));
        return { ...L, steg: 4, mal: k, text: tryck(k?.querySelector('.cbn') || k), sub: 'ANNEKTERING: NÄR DU VINNER BLIR HELA LANDET DITT' };
      }
      if (syns('#chooser')) return { ...L, steg: 4, mal: $('#chA'), text: tryck($('#chA')), sub: 'DU FLYTTAR DINA FÖRBAND I TURORDNING' };
      if (S()?.pendingTarget) return { ...L, steg: 4, text: `ARMÉN MARSCHERAR MOT ${namn}`, sub: 'STRIDEN BÖRJAR NÄR ARMÉN ÄR FRAMME', dim: false, plats: 'upp' };
      const w = s.wars?.[g.mal];
      if (w?.status === 'justifying') return { ...L, steg: 4, text: w.days === 1 ? 'KRIGET RÄTTFÄRDIGAS – 1 DAG KVAR' : `KRIGET RÄTTFÄRDIGAS – ${w.days} DAGAR KVAR`, sub: 'TIDEN GÅR AV SIG SJÄLV. DU KAN STYRA RIKET UNDERTIDEN.', dim: false, plats: 'upp' };
      if (riketOppet() || syns('#msheet')) return { ...L, steg: 4, mal: rail('kartan'), text: tryck(rail('kartan')), sub: 'KRIGET STARTAR DU PÅ JORDKLOTET' };
      valjLand(g.mal);
      if (!s.army) return null;
      bjudForband(s, g.mal);
      if (w) {
        const ab = $('#attackbtn');
        if (visad(ab)) return { ...L, steg: 4, mal: ab, text: tryck(ab), sub: `KRIGET MOT ${namn} ÄR RÄTTFÄRDIGAT` };
        return { ...L, steg: 4, text: `KRIGET MOT ${namn} ÄR RÄTTFÄRDIGAT`, sub: 'VÄNTA TILLS ARMÉN ÄR REDO', dim: false, plats: 'upp' };
      }
      const jb = $('#justifybtn');
      const def = s.countryArmies?.[g.mal]?.units?.length;
      const egna = s.army.units.length + kon(s);
      const sub = def != null ? `${namn} HAR ${def} FÖRBAND. I GUIDENS STRID MÖTER DU BARA ${Math.min(def, MAX_FIENDER)} AV DEM – DU HAR ${egna}` : `${namn} ÄR DITT SVAGASTE GRANNLAND`;
      if (visad(jb)) return { ...L, steg: 4, mal: jb, text: tryck(jb), sub };
      return { ...L, steg: 4, text: `GUIDEN VISAR ${namn}`, sub, dim: false, plats: 'upp' };
    }

    if (g.fas === 5) {
      if (g.slut === 'ingen') return { text: 'GUIDEN ÄR KLAR', sub: 'INGET GRANNLAND GÅR ATT ANFALLA JUST NU. 📋 ATT GÖRA VISAR VAD SOM VÄNTAR, OCH GUIDEN FINNS KVAR UNDER ☰.', dim: true, knapp: 'klart', plats: 'mitt' };
      if (S()?.battle || syns('#battle')) return strid();
      if (syns('#demands')) {
        // m9: ringen visar först krysset ANNEKTERA LANDET (kortet längst ner), sedan FASTSTÄLL KRAVEN
        const kryss = $('#dem_annex');
        const rad = kryss?.closest('.demrow') || kryss;
        if (kryss && kryss.checked && !g.las?.kraven && synlig(rad)) {
          return { steg: 5, mal: rad, titta: true, text: 'DU VANN! ANNEKTERA LANDET ÄR IKRYSSAT', sub: 'DÅ BLIR HELA LANDET DITT. DE ANDRA KRAVEN KAN DU LÅTA VARA.', knapp: 'kraven', plats: 'ner', lista: true };
        }
        return { steg: 5, mal: $('#demConfirm'), text: tryck($('#demConfirm')), sub: 'HELA LANDET BLIR DITT', lista: true };
      }
      if (syns('#bresult')) {
        const seger = lander(s) > g.bas.lander;
        const forlust = !seger && !s.wars?.[g.mal];
        if (seger) g.slut = 'seger'; else if (forlust) g.slut = 'nederlag';
        spara();
        return { steg: 5, mal: $('#bresBtn'), text: seger ? `SEGER! TRYCK PÅ ${etikett($('#bresBtn'))}` : forlust ? `NEDERLAG – TRYCK PÅ ${etikett($('#bresBtn'))}` : tryck($('#bresBtn')),
          sub: seger ? 'DITT FÖRSTA LAND ÄR ERÖVRAT' : forlust ? 'FIENDEN VANN DEN HÄR GÅNGEN' : 'ARMÉN DROG SIG TILLBAKA', lista: true };
      }
      if (g.slut === 'seger') { const land = g.mal; nasta(6); g.land = land; spara(); return las(); }
      if (g.slut === 'nederlag') return { text: 'BYGG FLER FÖRBAND OCH FÖRSÖK IGEN', sub: 'NÄR VAPENVILAN ÄR SLUT KAN DU ANFALLA IGEN. GUIDEN FINNS KVAR UNDER ☰.', dim: true, knapp: 'klart', plats: 'mitt' };
      if (S()?.pendingTarget) return { steg: 5, text: 'STRIDEN BÖRJAR SNART', sub: '', dim: false, plats: 'upp', lista: true };
      g.fas = 4; spara();   // reträtt: kriget står kvar, anfall igen
      return las();
    }
    if (g.fas === 6) return hall(s);
    return null;
  }

  // ---------- ritningen ----------
  let rot = null, kort = null, ring = null, hand = null, skydd = null;
  const dim = [];
  function bygg() {
    if (rot) return;
    rot = document.createElement('div');
    rot.id = 'appguide';
    for (let i = 0; i < 4; i++) { const d = document.createElement('div'); d.className = 'gdim'; rot.appendChild(d); dim.push(d); }
    ring = document.createElement('div'); ring.className = 'gring'; rot.appendChild(ring);
    skydd = document.createElement('div'); skydd.className = 'gskydd'; rot.appendChild(skydd);   // titta: hålet tar inga tryck
    hand = document.createElement('div'); hand.className = 'ghand'; hand.textContent = '\u{1F446}'; rot.appendChild(hand);
    kort = document.createElement('div');
    kort.className = 'gkort';
    kort.innerHTML = '<div class="ghuvud"><div class="gsteg"></div><button class="ghoppa"></button></div><div class="gtext"></div><div class="gsub"></div><div class="glista"></div><div class="gknappar"><button class="btn amber gnasta"></button><button class="btn gandra"></button></div>';
    kort.querySelector('.ghoppa').textContent = 'HOPPA ÖVER';
    kort.querySelector('.gnasta').addEventListener('click', (e) => { e.stopPropagation(); trycktNasta(); });
    kort.querySelector('.gandra').addEventListener('click', (e) => { e.stopPropagation(); trycktAndra(); });
    kort.querySelector('.ghoppa').addEventListener('click', (e) => { e.stopPropagation(); fragar = true; tick(); });
    rot.appendChild(kort);
    document.body.appendChild(rot);
  }
  const KNAPPAR = {   // [NÄSTA-knappen, den andra knappen]
    start: ['STARTA GUIDEN', '\u{26A1} SNABBSTART'],
    general: ['SPELA SJÄLV', 'LÅT GENERALEN SPELA'],
    saker: ['FORTSÄTT GUIDEN', 'JA, HOPPA ÖVER'],
    klart: ['KLART', null],
  };
  let nu = null, malEl = null, merEl = [], senastSkroll = 0, senastText = '';
  const tillf = new Set();   // klasser som bara sitter en kort stund (a12)
  function tillfallig(k, ms, omstart) {
    if (omstart && rot.classList.contains(k)) { rot.classList.remove(k); void rot.offsetWidth; }
    tillf.add(k);
    rot.classList.add(k);
    clearTimeout(tillfallig[k]);
    tillfallig[k] = setTimeout(() => { tillf.delete(k); rot?.classList.remove(k); }, ms);
  }
  function visa(v) {
    bygg();
    nu = v;
    const harMal = !!(v.mal && synlig(v.mal));
    malEl = harMal ? v.mal : null;
    merEl = harMal ? (v.mer || []).filter(synlig) : [];
    const klass = (v.dim === false || (!harMal && v.dim !== true) ? 'utan' : harMal ? 'mal' : 'hel') + (v.liten ? ' liten' : '') + (harMal && v.titta ? ' titta' : '');
    // a12: kortet och nedtoningen tonas in på 0,2 s när de dyker upp, och hålet och ringen glider bara mellan två knappar
    // (inte in från ingenstans): gstilla stänger av glidningen ett par bildrutor, gin tonar in
    const forra = rot.style.display === 'none' ? '' : rot.className.split(' ')[0], ny = klass.split(' ')[0];
    if (ny === 'mal' && forra !== 'mal') tillfallig('gstilla', 50);
    if (ny !== 'utan' && ny !== forra) tillfallig('gin', 260, true);
    rot.className = [klass, ...tillf].join(' ');
    rot.style.display = '';
    kort.querySelector('.gsteg').textContent = v.steg ? `GUIDE ${v.steg}/${STEG} · ${RUBRIK[v.steg]}` : 'GUIDE';
    kort.querySelector('.gtext').textContent = v.text || '';
    if (v.text !== senastText) { senastText = v.text; kort.classList.remove('gny'); void kort.offsetWidth; kort.classList.add('gny'); }
    const sub = kort.querySelector('.gsub');
    sub.textContent = v.sub || '';
    sub.style.display = v.sub ? '' : 'none';
    const lista = kort.querySelector('.glista');
    lista.style.display = v.lista ? '' : 'none';
    lista.classList.toggle('kort', !!v.liten || v.lista !== 'hel');
    if (v.lista) { const h = listHtml(v.namn, !!v.liten); if (lista.innerHTML !== h) lista.innerHTML = h; }
    const [t1, t2] = KNAPPAR[v.knapp] || ['NÄSTA', null];
    const n = kort.querySelector('.gnasta'), a = kort.querySelector('.gandra');
    n.style.display = v.knapp ? '' : 'none';
    n.textContent = t1;
    a.style.display = v.knapp && t2 ? '' : 'none';
    if (t2) a.textContent = t2;
    kort.querySelector('.ghoppa').style.display = v.knapp === 'klart' || v.knapp === 'saker' ? 'none' : '';
    // knappen utanför skärmen (en lång panel): skrolla fram den
    if (malEl && performance.now() - senastSkroll > 700) {
      const r = malEl.getBoundingClientRect();
      // … eller när något annat ligger över den (kartlagerraden över landsfaktans nedre del)
      const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const skymd = !v.titta && (!e || !(e === malEl || malEl.contains(e)));
      if (r.top < 40 || r.bottom > innerHeight - 30 || skymd) { senastSkroll = performance.now(); try { malEl.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch { /* */ } }
    }
    placera();
  }
  // ringens ruta: knappen och de element som hör till den (mätaren i steg 6)
  function malRuta() {
    if (!malEl || !malEl.isConnected) return null;
    let { left, top, right, bottom } = malEl.getBoundingClientRect();
    for (const e of merEl) { if (!e.isConnected) continue; const r = e.getBoundingClientRect(); if (r.width < 2) continue; left = Math.min(left, r.left); top = Math.min(top, r.top); right = Math.max(right, r.right); bottom = Math.max(bottom, r.bottom); }
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }
  function placera() {
    if (!rot || rot.style.display === 'none' || !nu) return;
    const W = innerWidth, H = innerHeight;
    const r = malRuta();
    const harMal = r && r.width > 2 && r.height > 2;
    const s = (d, x, y, w, h) => { d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = Math.max(0, w) + 'px'; d.style.height = Math.max(0, h) + 'px'; };
    if (harMal && rot.classList.contains('mal')) {
      const p = 5, t = Math.max(0, r.top - p), b = Math.min(H, r.bottom + p), l = Math.max(0, r.left - p), rr = Math.min(W, r.right + p);
      s(dim[0], 0, 0, W, t);
      s(dim[1], 0, b, W, H - b);
      s(dim[2], 0, t, l, b - t);
      s(dim[3], rr, t, W - rr, b - t);
      s(ring, l, t, rr - l, b - t);
      s(skydd, l, t, rr - l, b - t);
      ring.classList.remove('tom');
      const under = r.bottom + 46 < H;
      hand.textContent = under ? '\u{1F446}' : '\u{1F447}';
      hand.style.left = Math.round(Math.min(W - 40, Math.max(4, r.left + r.width / 2 - 16))) + 'px';
      hand.style.top = Math.round(under ? r.bottom + 2 : r.top - 40) + 'px';
      hand.className = 'ghand ' + (under ? 'upp' : 'ner');
      hand.style.display = nu.titta ? 'none' : '';
    } else {
      dim.forEach((d) => { d.style.width = '0px'; d.style.height = '0px'; });
      skydd.style.width = '0px';
      hand.style.display = '';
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
    // kortet hamnar där knappen inte är. I striden (m8): ovanför raden med förbandets namn och HP, och överst om handen
    // pekar dit kortet skulle ligga
    let plats = nu.plats || (harMal ? (r.top + r.height / 2 > H * 0.5 ? 'upp' : 'ner') : 'mitt');
    kort.style.bottom = '';
    if (plats === 'strid') {
      plats = 'ner';
      const tak = ['#battle.show #bstatus', '#battle.show #svtips', '#battle.show #battlehud']
        .map((q) => $(q)).filter((e) => e && e.textContent.trim() && synlig(e)).map((e) => e.getBoundingClientRect().top);
      if (tak.length) kort.style.bottom = Math.round(Math.max(8, H - Math.min(...tak) + 4)) + 'px';
      if (p) {
        const h = kort.offsetHeight || 80, botten = H - (parseFloat(kort.style.bottom) || 30);
        if (p[1] + 40 > botten - h && p[1] - 34 < botten) { plats = 'upp'; kort.style.bottom = ''; }
      }
    }
    kort.classList.remove('upp', 'ner', 'mitt');
    kort.classList.add(plats);
  }

  // ---------- start, slut, NÄSTA ----------
  function starta(fas, varifran) {
    g = { fas: 0, bas: {}, gav: {} };
    fragar = false;
    nasta(fas);
    stat('guide_start');
    if (varifran) stat('guide_' + varifran);
  }
  function sluta(hur) {
    const fas = g?.fas;
    ls(NYCKEL, hur);
    if (hur === 'klar') stat('guide_klar');
    else stat('guide_hoppad', { plats: 'steg' + (fas ?? 0) });   // p3/m4: var spelaren hoppar ur guiden
    g = null;
    fragar = false;
    spara();
    stridsregler();
    if (rot) rot.style.display = 'none';
    document.documentElement.classList.remove('gaktiv');
    nu = null; malEl = null;
  }
  function hoppa() {
    sluta('hoppad');
    meddela('\u{1F393} GUIDEN FINNS UNDER ☰ OM DU VILL SE DEN IGEN', 4500);
  }
  function trycktNasta() {
    if (!g) return;
    const k = nu?.knapp;
    if (k === 'saker') { fragar = false; tick(); return; }
    if (g.fas === 0) { nasta(1); tick(); return; }
    if (k === 'krig' || k === 'strid' || k === 'land' || k === 'kraven') { g.las ||= {}; g.las[k] = 1; spara(); tick(); return; }
    if (k === 'general') { g.lart ||= {}; g.lart.general = 'sjalv'; spara(); stat('guide_spela_sjalv'); tick(); return; }
    sluta('klar');
  }
  function trycktAndra() {
    if (!g) return;
    const k = nu?.knapp;
    if (k === 'saker') { hoppa(); return; }
    if (k === 'start') { snabbstart(); return; }
    if (k === 'general') { g.lart ||= {}; g.lart.general = 'ai'; spara(); stat('guide_general'); generalSpela(); tick(); }
  }
  function oppna() {   // 🎓 GUIDEN i startmenyn och ☰
    const s = solo();
    starta(s?.home && s.faction && !syns('#menu') ? 2 : 0, 'oppnad');
    tick();
  }

  // ---------- ⚡ SNABBSTART (s4): färdigt land och armé, guiden börjar med SÅ HÄR KRIGAR DU ----------
  function snabbstart() {
    stat('guide_snabbstart');
    if (g) { g = null; spara(); }
    fragar = false;
    if (rot) rot.style.display = 'none';
    ss(SNABB, '1');
    snabbT = Date.now();
    // ett nytt parti, som ERÖVRA VÄRLDEN (ett pågående parti sparas först av spelet)
    if (syns('#menu')) $('#btnSolo')?.click();
    else { try { API().openMenu?.(); } catch { /* */ } setTimeout(() => $('#btnSolo')?.click(), 300); }
  }
  let snabbT = 0;
  // hemlandet: landet telefonen står på (regionen i språkinställningen) om det har grannar att kriga mot, annars Sverige
  function snabbLand() {
    const G = API().globe, facts = S()?.facts || {};
    const reg = (navigator.language || '').split('-')[1]?.toUpperCase();
    const cid = reg && Object.keys(facts).find((c) => facts[c]?.a2 === reg);
    if (cid && G?.getCountry(cid) && (G.neighbors?.[cid] || []).length) return cid;
    return G?.getCountry('752') ? '752' : null;
  }
  function snabbTick() {
    if (ss(SNABB) !== '1') return false;
    const st = S(), s = st?.solo;
    if (st?.mode !== 'solo' || !s || syns('#menu')) return true;
    if (!s.home) {
      const G = API().globe, cid = snabbLand(), c = cid && G?.getCountry(cid);
      if (!c || !$('#claimbtn') || !Object.keys(st.cities || {}).length) return true;
      G.select(cid); G.onSelect(c);
      $('#claimbtn').click();
      return true;
    }
    if (syns('#factionpick')) {
      const k = [...document.querySelectorAll('#factionlist .cbcard')].find((c) => !c.textContent.includes('\u{1F512}'));
      k?.click();
      return true;
    }
    if (!s.faction || !s.nation || !s.army) return true;
    // färdig armé: ett eget förband, som om spelaren hade byggt det (guiden bjuder på resten i steg 4)
    if (!s.army.units.length) s.army.units.push({ type: 'INF', side: 0, hp: 10 });
    try { API().updateArmyMarker?.(); } catch { /* */ }
    ss(SNABB, null);
    starta(4, 'snabbstart_klar');
    g.snabb = snabbT || Date.now();
    spara();
    return false;
  }

  // ---------- loopen ----------
  function tick() {
    // spelets lappar (#toasts) visas inte medan guiden syns – de hamnar ändå i ☰ VÄRLDSHISTORIK
    document.documentElement.classList.toggle('gaktiv', !!(g && rot && rot.style.display !== 'none' && nu));
    if (snabbTick()) return;
    if (!g) { if (rot) rot.style.display = 'none'; return; }
    stridsregler();
    let v = null;
    try {
      if (annatFramfor()) v = null;
      else if (fragar) v = { text: 'ÄR DU SÄKER?', sub: 'GUIDEN TAR DIG TILL DITT FÖRSTA LAND PÅ 3 MINUTER, OCH DEN BJUDER PÅ FÖRBANDEN.', dim: true, knapp: 'saker', plats: 'mitt' };
      else { v = las(); krigLage(solo()); }
    } catch (e) { console.warn('guiden', e); v = null; }
    if (!g) return;
    if (g.snabb && g.fas === 5 && !g.snabbStrid) { g.snabbStrid = Math.round((Date.now() - g.snabb) / 1000); spara(); stat('snabbstart_strid'); }
    if (!v) { if (rot) rot.style.display = 'none'; nu = null; malEl = null; return; }
    visa(v);
  }
  function ram() { placera(); requestAnimationFrame(ram); }
  // a12: efter ett tryck läses läget direkt, så att ringen glider till nästa knapp utan att stå kvar på en tom plats
  function efterTryck() {
    if (!g || !rot || rot.style.display === 'none') return;
    if (malEl) ring.classList.add('tom');
    for (const ms of [40, 120, 260]) setTimeout(tick, ms);
  }

  // ---------- knapparna 🎓 GUIDEN, ⚡ SNABBSTART och första gången ----------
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
    if ($('#btnGuide') && !$('#btnSnabb')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.id = 'btnSnabb';
      b.textContent = '\u{26A1} SNABBSTART: STRID PÅ EN MINUT';
      b.addEventListener('click', snabbstart);
      $('#btnGuide').after(b);
    }
    if (!$('#appguideknapp') || !$('#btnGuide') || !$('#btnVanner') || !$('#btnSnabb')) setTimeout(knappar, 600);
  }
  const forsta = () => !ls(NYCKEL) && !g && (!navigator.webdriver || PROV);
  function koppla() {
    if (!$('#menu') || !$('#btnSolo') || !window.IMPERIUM) return setTimeout(koppla, 250);
    knappar();
    // ett nytt parti: första gången startar guiden här (inte vid en snabbstart, den har sin egen början)
    $('#btnSolo').addEventListener('click', () => { if (forsta() && ss(SNABB) !== '1') starta(1, 'nytt'); }, true);
    // första starten: inga sparade partier (FORTSÄTT syns inte) → välkomstrutan i startmenyn
    setTimeout(() => {
      if (forsta() && syns('#menu') && !visad($('#btnContinue'))) starta(0, 'forsta');
    }, 2500);
    setInterval(tick, 250);
    requestAnimationFrame(ram);
    addEventListener('resize', placera);
    addEventListener('click', efterTryck, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  window.__guide = {   // provkörningen, och ogonblick.js (landVisat)
    las: () => g, nu: () => nu, starta, oppna, hoppa, nasta: trycktNasta, andra: trycktAndra, tick, valjMal, snabbstart,
    landVisat: (cid) => !!cid && ls(LANDET) === String(cid),
  };
})();
