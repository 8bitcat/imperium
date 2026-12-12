// VÄNNER OCH «KOMPIS VÄNTAR» (Carl 12-10: «sätt upp en server»). Bara i appen.
// Servern är imperium.8bitcat.io (server/ i repot, Cloudflare Worker). Rummen går fortfarande över PeerJS – servern
// håller bara reda på vilka som är vänner och telefonernas pushkoder.
//   • Vän-id: telefonen får ett vid (16 hex) och en hemlig nyckel (32 hex) första gången. Nyckeln lämnar bara telefonen
//     till servern, som sparar dess sha256.
//   • Bli vänner: inbjudningslänken (notiser.js bjudIn) får &v=<ditt vid>. Den som öppnar länken i appen blir vän med
//     dig åt båda hållen (POST /bli-vanner) och får frågan om notiser.
//   • Kompis väntar: när du är värd och ditt rum öppnas får alla dina vänner med notiser på en pushnotis
//     «⚔️ CARL VÄNTAR PÅ DIG – RUM ABCD ÄR ÖPPET». Ett tryck öppnar appen och går in i rummet (notiser.js rumLank).
//     Servern skickar högst en notis per rum och var 5:e minut per spelare.
//   • Notiserna: telefonens fråga ställs när man bjuder in eller blir vän, aldrig vid start. Står appens NOTISER på AV
//     (☰-menyn, notiser.js) tas pushkoden bort från servern.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s) => document.querySelector(s);
  const S = () => window.IMPERIUM;
  const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
  const plug = (n) => (native() ? window.Capacitor?.Plugins?.[n] || null : null) || window.__notisTest?.[n] || null;
  const PN = () => plug('PushNotifications');
  const T = (s) => (window.__t ? window.__t(s) : s);
  const meddela = (t, ms) => (window.__appBelon?.meddela ? window.__appBelon.meddela(t, ms) : console.log(t));

  const SERVER = (() => { try { const q = new URLSearchParams(location.search).get('vanserver'); if (q) return q.replace(/\/+$/, ''); } catch { /* */ } return 'https://imperium.8bitcat.io'; })();
  const NYCKEL = 'imperium.app.van';     // { vid, hemlig, reg: pushkoden servern har, namn, kand: bool }
  const NAMN = 'imperium.app.namn';      // (notiser.js: namnet man skriver i rummet)
  const SVIT = 'imperium.app.svit';      // (notiser.js: notiser: true/false)
  const hex = (n) => { const b = new Uint8Array(n); crypto.getRandomValues(b); return [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); };
  const lsJson = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  let st = lsJson(NYCKEL);
  if (!/^[0-9a-f]{16}$/.test(st.vid || '') || !/^[0-9a-f]{32}$/.test(st.hemlig || '')) st = { vid: hex(8), hemlig: hex(16) };
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch { /* */ } };
  spara();
  const namn = () => { let n = ''; try { n = localStorage.getItem(NAMN) || ''; } catch { /* */ } return (n || $('#joinname')?.value || '').trim().slice(0, 16); };
  const notiserAv = () => lsJson(SVIT).notiser === false;

  async function post(vag, data) {
    try {
      const r = await fetch(SERVER + vag, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: st.vid, hemlig: st.hemlig, ...data }) });
      return await r.json().catch(() => null);
    } catch { return null; }
  }
  // servern måste känna till oss innan någon kan bli vän med oss (inbjudan) – en gång, sedan bara vid ändring
  async function sakra() {
    if (st.kand && st.namn === namn()) return true;
    const r = await post('/registrera', { namn: namn(), lang: window.IM_LANG || 'sv' });
    if (r?.ok) { st.kand = true; st.namn = namn(); spara(); }
    return !!r?.ok;
  }

  // ---------- pushkoden ----------
  let lyssnar = false;
  async function registrera({ fraga = false } = {}) {
    const P = PN();
    if (!P) return false;
    if (notiserAv()) { if (st.reg) { const r = await post('/avregistrera', {}); if (r?.ok) { st.reg = null; spara(); } } return false; }
    try {
      let perm = await P.checkPermissions();
      if (perm.receive !== 'granted' && perm.receive !== 'denied' && fraga) perm = await P.requestPermissions();
      if (perm.receive !== 'granted') return false;
      if (!lyssnar) {
        lyssnar = true;
        await P.addListener('registration', async ({ value } = {}) => {
          if (!value || st.reg === value) return;
          const r = await post('/registrera', { namn: namn(), token: value, lang: window.IM_LANG || 'sv' });
          if (r?.ok) { st.reg = value; st.kand = true; st.namn = namn(); spara(); }
        });
        // ett tryck på notisen: in i rummet
        await P.addListener('pushNotificationActionPerformed', (a) => {
          window.__imperiumStat?.('notis_oppnad');   // 📊 statistiken
          const kod = String(a?.notification?.data?.kod || '').toUpperCase();
          if (/^[A-Z0-9]{4}$/.test(kod)) setTimeout(() => window.__notiser?.rumLank?.('rum/' + kod), 400);
        });
        // notisen kom medan spelet är öppet
        await P.addListener('pushNotificationReceived', (n) => {
          const kod = String(n?.data?.kod || '').toUpperCase(), fran = String(n?.data?.fran || '').slice(0, 16).toUpperCase();
          if (/^[A-Z0-9]{4}$/.test(kod)) meddela(`\u{2694}\u{FE0F} ${fran} ${T('VÄNTAR PÅ DIG')} – ${T('SPELA MED KOMPISAR')}: ${kod}`, 7000);
        });
      }
      await P.register();
      return true;
    } catch { return false; }
  }

  // ---------- bli vänner (inbjudningslänken imperium://rum/ABCD?v=<vid>) ----------
  async function lank(url) {
    const m = /[?&]v=([0-9a-f]{16})\b/i.exec(String(url || ''));
    if (!m || m[1].toLowerCase() === st.vid) return;
    bliVan(m[1].toLowerCase());
  }
  // (sparas först: notiser.js laddar om sidan om länken kom mitt i ett parti, och då görs det klart vid nästa start)
  async function bliVan(med) {
    st.vantande = med; spara();
    await sakra();
    const r = await post('/bli-vanner', { med, namn: namn() });
    if (r && (r.ok || r.fel)) { delete st.vantande; spara(); }
    if (r?.ok) {
      if (r.namn) setTimeout(() => meddela(`\u{1F91D} ${T('DU OCH')} ${String(r.namn).toUpperCase()} ${T('ÄR NU VÄNNER – NI FÅR EN NOTIS NÄR DEN ANDRA ÖPPNAR ETT RUM')}`, 5000), 2500);
      registrera({ fraga: true });
    }
  }

  // ---------- kompis väntar: värdens rum är öppet ----------
  let sagtKod = null;
  async function rumOppet(kod) {
    if (!S()?.hosting || sagtKod === kod) return;
    sagtKod = kod;
    await sakra();
    const r = await post('/vantar', { namn: namn(), kod });
    if (r?.ok && r.skickade > 0 && !r.redan) {
      const rad = $('#appvanrad');
      if (rad) rad.textContent = `\u{1F514} ${r.skickade} ${r.skickade === 1 ? T('VÄN HAR FÅTT EN NOTIS') : T('VÄNNER HAR FÅTT EN NOTIS')}`;
    }
  }
  function kopplaRum() {
    const kodEl = $('#qrcodeTxt'), qp = $('#qrpanel');
    if (!kodEl || !qp) return setTimeout(kopplaRum, 400);
    const rad = document.createElement('div');
    rad.id = 'appvanrad';
    rad.className = 'qrhow';
    rad.style.cssText = 'color:#ffb02e;margin-top:6px';
    qp.appendChild(rad);
    new MutationObserver(() => {
      const kod = kodEl.textContent.trim().toUpperCase();
      if (/^[A-Z0-9]{4}$/.test(kod)) setTimeout(() => rumOppet(kod), 1500);   // (state.hosting sätts när rummet är öppnat)
    }).observe(kodEl, { childList: true, characterData: true, subtree: true });
  }

  function koppla() {
    if (!$('#menu') || !window.__notiser) return setTimeout(koppla, 300);
    kopplaRum();
    const A = plug('App');
    try {
      A?.addListener?.('appUrlOpen', (e) => lank(e?.url))?.catch?.(() => {});
      A?.getLaunchUrl?.().then((r) => { if (r?.url) lank(r.url); }).catch(() => {});
      A?.addListener?.('appStateChange', (e) => { if (e?.isActive) registrera(); })?.catch?.(() => {});
    } catch { /* */ }
    try { const l = new URLSearchParams(location.search).get('lank'); if (l) lank(l); } catch { /* */ }
    if (st.vantande) bliVan(st.vantande);
    registrera();   // (frågar inte – bara om lov redan finns)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();

  // notiser.js: inbjudan (länken får ditt vid, och frågan om notiser ställs när man bjuder in)
  window.__vanner = {
    vid: () => st.vid,
    bjudIn: async () => { await sakra(); registrera({ fraga: true }); },
    vanner: () => post('/vanner', {}),
    las: () => ({ ...st, hemlig: undefined }),
    registrera, lank, rumOppet,
  };
})();
