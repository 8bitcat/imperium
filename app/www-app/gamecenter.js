// GAME CENTER (bonusregel 12, Carl 2026-12-14: «Game Center med topplistor och prestationer … får spelare att komma
// tillbaka»). Pluginet är vårt eget (ios-linux/mall/GameCenterPlugin.swift, jsName GameCenter). Topplistorna och
// prestationerna skapas i App Store Connect med app/tools/asc-gamecenter.mjs – id:na här måste vara samma.
//   • Spelaren loggas in tyst vid start. Spelet väntar aldrig på Game Center, och utan inloggning händer ingenting.
//   • En vakt var 5:e sekund läser riket (window.IMPERIUM.solo) som app.js gör, och sviten och julgåvorna ur
//     localStorage. En prestation rapporteras en gång, och en topplista bara när resultatet blivit bättre.
//   • 🏆 GAME CENTER finns i startmenyn efter ⭐ BETYGSÄTT och i ☰-menyn. Den visar Game Center, eller Apples
//     inloggning om spelaren inte är inloggad.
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
        const r = await g.submitScore({ leaderboardId: id, score: v }).catch(() => null);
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

  function starta() {
    if (!GC()) return;   // webbläsaren: ingen Game Center
    knappar();
    // Apples spårningsfråga först: Game Centers inloggningsruta ovanpå appen fick iOS att tyst hoppa över den (App Review 17 dec)
    Promise.resolve(window.__imperiumATT).catch(() => {}).then(loggaIn).then(vakt);
    setInterval(vakt, 5000);
    // inloggningen kan bli klar senare (Apples ruta eller Inställningar): prova igen när appen kommer tillbaka
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !inloggad) loggaIn(); });
  }
  window.__imperiumGC = { lage, vakt, visa, EUROPA, KRIS_LB, finns: () => !!GC() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(starta, 1500));
  else setTimeout(starta, 1500);
})();
