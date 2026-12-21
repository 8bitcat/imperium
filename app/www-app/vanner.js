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
          // kompiskriget (s8): «DIN TUR» öppnar kriget (kompiskrig.js)
          else if (a?.notification?.data?.krig) setTimeout(() => window.__kompiskrig?.notis?.(a.notification, true), 400);
        });
        // notisen kom medan spelet är öppet
        await P.addListener('pushNotificationReceived', (n) => {
          const kod = String(n?.data?.kod || '').toUpperCase(), fran = String(n?.data?.fran || '').slice(0, 16).toUpperCase();
          if (n?.data?.krig) return void window.__kompiskrig?.notis?.(n, false);   // (s8)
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

  // ---------- VÄNKODEN (12-15, app 1.6.2) ----------
  // Sedan 1.6.1 är inbjudan App Store-länken (inte rum/?k=…&v=<vid>), så vän-id:t följer inte med. I stället har
  // varje telefon en vänkod på 6 tecken (servern: POST /vankod), som står i delningstexten (notiser.js) och skrivs in
  // under 🤝 VÄNNER (startmenyn, ☰-menyn och rummets ruta). POST /bli-vanner {kod} gör er till vänner åt båda hållen.
  let kodLofte = null;
  function minKod() {
    if (st.vk) return Promise.resolve(st.vk);
    kodLofte ||= post('/vankod', { namn: namn(), lang: window.IM_LANG || 'sv' }).then((r) => {
      kodLofte = null;
      if (r?.ok && r.kod) { st.vk = r.kod; st.kand = true; spara(); }
      return st.vk || null;
    });
    return kodLofte;
  }
  // → { ok, namn } eller { ok: false, text } (texten visas i rutan)
  async function laggTillKod(kod) {
    const k = String(kod || '').toUpperCase().replace(/[\s-]/g, '');
    if (!/^[A-Z0-9]{6}$/.test(k)) return { ok: false, text: 'OKÄND VÄNKOD – KOLLA STAVNINGEN' };
    if (st.vk && k === st.vk) return { ok: false, text: 'DET ÄR DIN EGEN VÄNKOD' };
    await sakra();
    const r = await post('/bli-vanner', { kod: k, namn: namn() });
    if (!r) return { ok: false, text: 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE' };
    if (r.ok) { registrera({ fraga: true }); return { ok: true, namn: String(r.namn || '').toUpperCase() }; }
    const fel = { 'okänd kod': 'OKÄND VÄNKOD – KOLLA STAVNINGEN', 'din egen kod': 'DET ÄR DIN EGEN VÄNKOD', 'för många försök': 'FÖR MÅNGA FÖRSÖK – VÄNTA EN STUND', 'för många vänner': 'FÖR MÅNGA VÄNNER' };
    return { ok: false, text: fel[r.fel] || 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE' };
  }
  const vanText = (vk) => `\u{1F91D} BLI MIN VÄN I IMPERIUM! HÄMTA APPEN, TRYCK VÄNNER OCH SKRIV MIN VÄNKOD: ${vk}`;
  async function delaKod() {
    const vk = await minKod();
    if (!vk) return void meddela('INGEN ANSLUTNING – FÖRSÖK IGEN SENARE', 4000);
    const svar = window.flerspel8 ? await window.flerspel8.dela({ id: '6840295031', text: vanText(vk), titel: 'IMPERIUM' }).catch(() => 'avbruten') : 'avbruten';
    if (svar === 'kopierad') meddela('LÄNKEN ÄR KOPIERAD – KLISTRA IN DEN TILL DIN KOMPIS', 4000);
    registrera({ fraga: true });
  }
  // rutan 🤝 VÄNNER: din kod, kompisens kod och dina vänner (ritad som FLER SPEL: .overlay .card)
  async function oppnaVanner() {
    let ov = $('#appvan');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'appvan';
      ov.className = 'overlay';
      ov.innerHTML = '<div class="card"><div class="logo" style="font-size:14px"></div><div class="tagline" id="avrub1"></div>'
        + '<div id="avkod" dir="ltr"></div><button id="avdela" class="btn amber"></button>'
        + '<div class="tagline" id="avrub2"></div><input id="avin" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr">'
        + '<button id="avlagg" class="btn"></button><div id="avsvar" class="qrhow"></div>'
        + '<div class="tagline" id="avrub3"></div><div id="avlista"></div><button id="avstang" class="btn amber"></button></div>';
      document.body.appendChild(ov);
      ov.querySelector('.logo').textContent = '\u{1F91D} VÄNNER';
      ov.querySelector('#avrub1').textContent = 'DIN VÄNKOD';
      ov.querySelector('#avdela').textContent = '\u{1F4E8} DELA DIN VÄNKOD';
      ov.querySelector('#avrub2').textContent = 'KOMPISENS VÄNKOD';
      ov.querySelector('#avin').placeholder = 'ABC123';
      ov.querySelector('#avlagg').textContent = '\u{1F91D} LÄGG TILL VÄN';
      ov.querySelector('#avrub3').textContent = 'DINA VÄNNER';
      ov.querySelector('#avstang').textContent = 'STÄNG';
      ov.querySelector('#avstang').addEventListener('click', () => ov.classList.remove('show'));
      ov.querySelector('#avdela').addEventListener('click', delaKod);
      const lagg = async () => {
        const f = ov.querySelector('#avin'), ut = ov.querySelector('#avsvar');
        ut.textContent = '…';
        const r = await laggTillKod(f.value);
        if (r.ok) {
          ut.textContent = `\u{1F91D} ${T('DU OCH')} ${r.namn || '?'} ${T('ÄR NU VÄNNER – NI FÅR EN NOTIS NÄR DEN ANDRA ÖPPNAR ETT RUM')}`;
          f.value = '';
          ritaVanner();
        } else ut.textContent = r.text;
      };
      ov.querySelector('#avlagg').addEventListener('click', lagg);
      ov.querySelector('#avin').addEventListener('keydown', (e) => { if (e.key === 'Enter') lagg(); });
    }
    ov.querySelector('#avsvar').textContent = '';
    ov.classList.add('show');
    const kodEl = ov.querySelector('#avkod');
    kodEl.textContent = st.vk || '…';
    const vk = await minKod();
    kodEl.textContent = vk || '?';
    if (!vk) ov.querySelector('#avsvar').textContent = 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE';
    ritaVanner();
  }
  async function ritaVanner() {
    const l = $('#avlista');
    if (!l) return;
    const r = await post('/vanner', {});
    const v = r?.ok ? r.vanner || [] : [];
    l.textContent = '';
    if (!v.length) { l.textContent = r?.ok ? 'INGA VÄNNER ÄN – DELA DIN VÄNKOD' : ''; return; }
    for (const x of v) {
      const d = document.createElement('div');
      d.className = 'avvan';
      d.dir = 'auto';
      d.textContent = `${x.push ? '\u{1F514}' : '\u{1F515}'} ${String(x.namn || '?').toUpperCase()}`;
      // KOMPISKRIG I TURORDNING (s8): utmana vännen till en taktikstrid (kompiskrig.js)
      if (window.__kompiskrig) {
        const k = document.createElement('button');
        k.className = 'btn avkrig';
        k.textContent = '\u{2694}\u{FE0F} KOMPISKRIG';
        k.addEventListener('click', () => window.__kompiskrig.utmana(x.vid, x.namn));
        d.appendChild(k);
      }
      l.appendChild(d);
    }
    window.__kompiskrig?.rita?.();   // MINA KOMPISKRIG överst i rutan
  }
  // knapparna: startmenyn (efter SPELA MED KOMPISAR), ☰-menyn i spelet och rummets ruta
  function vanKnappar() {
    const join = $('#btnJoin');
    if (join && !$('#btnVanner')) {
      const b = document.createElement('button');
      b.id = 'btnVanner';
      b.className = 'btn';
      b.textContent = '\u{1F91D} VÄNNER';
      b.addEventListener('click', oppnaVanner);
      join.after(b);
    }
    const meny = $('#appmeny');
    if (meny && !meny.querySelector('[data-van]')) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.dataset.van = '1';
      b.textContent = '\u{1F91D} VÄNNER';
      b.addEventListener('click', () => { meny.classList.remove('oppen'); oppnaVanner(); });
      const ut = meny.querySelector('[data-g="ut"]');
      if (ut) ut.before(b); else meny.appendChild(b);
    }
    const qp = $('#qrpanel');
    if (qp && !$('#appvanknapp')) {
      const b = document.createElement('button');
      b.id = 'appvanknapp';
      b.className = 'btn';
      b.textContent = '\u{1F91D} VÄNNER';
      b.addEventListener('click', oppnaVanner);
      ($('#appbjudin') || $('#qrcopy') || qp.lastElementChild)?.after(b);
    }
    if (!$('#btnVanner') || !$('#appmeny')?.querySelector('[data-van]') || !$('#appvanknapp')) setTimeout(vanKnappar, 500);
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
    vanKnappar();   // (vänkoden hämtas först när spelaren bjuder in eller öppnar VÄNNER – ingen registreras av att bara starta)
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

  // ---------- MOLNSPARNINGEN (imperium-guide s7, 12-21) ----------
  // Solopartiet sparas i molnet hos vänservern (/moln/*), knutet till vän-id:t, så att riket följer med till en ny
  // telefon. Det sker av sig självt: när spelet har sparat ett nyare läge (saves.js, var 8:e sekund) och det gått minst
  // 5 minuter sedan förra uppladdningen – och när appen läggs undan (minst 30 s). Packat som Egen server (lobby-server.js):
  // gzip + base64 i delar om 1,8 MB. En ny telefon har ett nytt vän-id och hittar partierna på två sätt:
  //   • samma Apple-köp: app.js skickar kvittona (ÅTERSTÄLL KÖP och den tysta kollen vid start) → molnKop
  //   • MOLNKODEN från den gamla telefonen (8 tecken), som skrivs in i rutan ☁️ MOLNET
  // ☁️ HÄMTA FRÅN MOLNET i SPARADE SPEL öppnar rutan (#appmoln): partierna i molnet, SPARA I MOLNET NU, av/på och koden.
  const MOLN = 'imperium.app.moln';   // { av: true = avstängd, sent: {id: at}, kop: kvittonas fingeravtryck, tipsat, kod }
  const mo = lsJson(MOLN);
  mo.sent = mo.sent && typeof mo.sent === 'object' ? mo.sent : {};
  const sparaMo = () => { try { localStorage.setItem(MOLN, JSON.stringify(mo)); } catch { /* */ } };
  const MOLN_DEL = 1800000, MOLN_DELAR = 4, MOLN_MS = 5 * 60000, MOLN_BORT_MS = 30000;
  // automatiskt bara i appen (eller med en egen provserver) – webbläsarproven ska inte spara i den riktiga molnet
  const molnAuto = () => native() || /[?&]vanserver=/.test(location.search) || !!window.__molnTest;
  let SAVES = null;
  const saves = () => (SAVES ||= import('../js/saves.js').catch(() => { SAVES = null; return null; }));
  let NAMNMOD = null;
  import('../js/names.js').then((m) => { NAMNMOD = m; }).catch(() => {});
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const ub64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function packa(text) {
    const u8 = new TextEncoder().encode(text);
    if (typeof CompressionStream === 'undefined') return b64(u8);
    return b64(new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()));
  }
  async function packaUpp(s) {
    const u8 = ub64(s);
    if (u8[0] === 0x1f && u8[1] === 0x8b) return await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return new TextDecoder().decode(u8);
  }
  const soloNu = () => (S()?.mode === 'solo' && S()?.solo?.nation ? S().solo : null);

  let molnUpp = null, molnSenast = 0;
  // ladda upp partiet med id (som det ligger sparat i telefonen) → true/false
  function molnSpara(id, tvinga = false) {
    if (molnUpp) return molnUpp.then(() => (tvinga ? molnSpara(id, true) : true));
    molnUpp = (async () => {
      const M = await saves();
      const r = M ? await M.readSave(id) : null;
      if (!r?.data || r.data.mode !== 'solo') return false;
      const at = r.meta?.at || r.data.at || 0;
      if (!tvinga && (mo.sent[id] || 0) >= at) return true;
      await sakra();
      const data = await packa(JSON.stringify(r.data));
      const delar = Math.max(1, Math.ceil(data.length / MOLN_DEL));
      if (delar > MOLN_DELAR) return false;
      for (let i = 0; i < delar; i++) {
        const x = await post('/moln/spara', { id, del: i, delar, data: data.slice(i * MOLN_DEL, (i + 1) * MOLN_DEL), meta: r.meta || {} });
        if (!x?.ok) return false;
      }
      molnSenast = Date.now();
      mo.sent[id] = at; mo.t = molnSenast;
      const ids = Object.keys(mo.sent);
      if (ids.length > 12) for (const k of ids.sort((a, b) => mo.sent[a] - mo.sent[b]).slice(0, ids.length - 12)) delete mo.sent[k];
      sparaMo();
      return true;
    })().catch(() => false).finally(() => { setTimeout(() => { molnUpp = null; }, 0); });
    return molnUpp;
  }
  // vakten: partiet som spelas har ett nyare sparat läge än det i molnet, och det har gått en stund
  async function molnVakt(bort = false) {
    if (mo.av || !molnAuto() || molnUpp) return;
    const id = soloNu()?.saveId;
    if (!id) return;
    if (Date.now() - molnSenast < (bort ? MOLN_BORT_MS : MOLN_MS)) return;
    const M = await saves();
    const m = M ? (await M.listSaves()).find((x) => x.id === id) : null;
    if (!m?.at || (mo.sent[id] || 0) >= m.at) return;
    molnSpara(id);
  }
  setInterval(() => molnVakt(false), 30000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(() => molnVakt(true), 1500); });   // (main.js sparar först)

  // samma Apple-köp på två telefoner = samma spelare (app.js: alla köp som inte förbrukas). Skickas bara när kvittona
  // ändrats, eller när spelaren trycker ÅTERSTÄLL KÖP (tvinga). → { ok, kopplade, lankade } eller null
  async function molnKop(jws, tvinga = false) {
    const lista = (jws || []).filter((j) => typeof j === 'string' && j.split('.').length === 3).slice(0, 20);
    if (!lista.length) return null;
    const fp = lista.map((j) => j.slice(-24)).sort().join('|');
    if (!tvinga && mo.kop === fp) return null;
    await sakra();
    const r = await post('/moln/kop', { jws: lista });
    if (r?.ok) { mo.kop = fp; sparaMo(); }
    return r;
  }

  const molnNar = (t) => {
    if (!t) return '';
    const d = new Date(t), nu = new Date(), loc = window.IM_LOCALE || 'sv-SE';
    const hm = d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === nu.toDateString() ? `${T('I DAG')} ${hm}` : `${d.toLocaleDateString(loc, { day: 'numeric', month: 'short' }).toUpperCase()} ${hm}`;
  };
  const flagga = (home) => { try { return NAMNMOD?.flagEmoji?.(home) || '\u{1F3F3}\u{FE0F}'; } catch { return '\u{1F3F3}\u{FE0F}'; } };
  const molnSvar = (t) => { const e = $('#amsvar'); if (e) e.textContent = t; };
  const kodVisa = (k) => (k ? `${k.slice(0, 4)}-${k.slice(4)}` : '…');

  function byggMoln() {
    const ov = document.createElement('div');
    ov.id = 'appmoln';
    ov.className = 'overlay';
    ov.innerHTML = '<div class="card"><div class="logo" style="font-size:14px"></div><div class="tagline" id="amrub"></div>'
      + '<div id="amlista"></div><div id="amsvar" class="qrhow"></div>'
      + '<button id="amnu" class="btn amber"></button><button id="ampa" class="btn"></button>'
      + '<div class="tagline" id="amrub2"></div><div class="qrhow" id="amhur"></div><div id="amkod" dir="ltr"></div>'
      + '<input id="amin" maxlength="11" autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr">'
      + '<button id="amkoppla" class="btn"></button><button id="amstang" class="btn amber"></button></div>';
    document.body.appendChild(ov);
    ov.querySelector('.logo').textContent = '\u{2601}\u{FE0F} MOLNET';
    ov.querySelector('#amrub').textContent = 'DINA SOLOPARTIER SPARAS I MOLNET AV SIG SJÄLVA – SÅ FÖLJER RIKET MED TILL EN NY TELEFON';
    ov.querySelector('#amnu').textContent = '\u{2601}\u{FE0F} SPARA I MOLNET NU';
    ov.querySelector('#amrub2').textContent = 'NY TELEFON?';
    ov.querySelector('#amhur').textContent = 'DIN MOLNKOD STÅR HÄR UNDER – SKRIV UPP DEN. PÅ DEN NYA TELEFONEN SKRIVER DU IN KODEN HÄR. HAR DU KÖPT NÅGOT RÄCKER ÅTERSTÄLL KÖP I BUTIKEN.';
    ov.querySelector('#amin').placeholder = 'ABCD-EFGH';
    ov.querySelector('#amkoppla').textContent = '\u{1F517} HÄMTA MED KODEN';
    ov.querySelector('#amstang').textContent = 'STÄNG';
    ov.querySelector('#amstang').addEventListener('click', () => ov.classList.remove('show'));
    ov.querySelector('#ampa').addEventListener('click', () => { mo.av = !mo.av; sparaMo(); ritaPa(); });
    ov.querySelector('#amnu').addEventListener('click', async () => {
      const id = soloNu()?.saveId;
      if (!id) return;
      molnSvar('…');
      molnSvar(await molnSpara(id, true) ? `\u{2601}\u{FE0F} ${T('SPARAT I MOLNET')} ${molnNar(Date.now())}` : 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE');
      ritaMoln();
    });
    const koppla = async () => {
      const f = ov.querySelector('#amin'), k = String(f.value || '').toUpperCase().replace(/[\s-]/g, '');
      if (!/^[A-Z0-9]{8}$/.test(k)) return molnSvar('OKÄND MOLNKOD – KOLLA STAVNINGEN');
      if (k === mo.kod) return molnSvar('DET ÄR DIN EGEN MOLNKOD – SKRIV IN DEN PÅ DEN ANDRA TELEFONEN');
      molnSvar('…');
      await sakra();
      const r = await post('/moln/koppla', { kod: k });
      if (r?.ok) { f.value = ''; molnSvar(r.partier ? '\u{1F517} KLART – PARTIERNA FRÅN DIN ANDRA TELEFON STÅR I LISTAN' : '\u{1F517} KLART – DIN ANDRA TELEFON HAR INGA PARTIER I MOLNET ÄN'); ritaMoln(); return; }
      const fel = { 'okänd kod': 'OKÄND MOLNKOD – KOLLA STAVNINGEN', 'din egen kod': 'DET ÄR DIN EGEN MOLNKOD – SKRIV IN DEN PÅ DEN ANDRA TELEFONEN', 'för många försök': 'FÖR MÅNGA FÖRSÖK – VÄNTA EN STUND' };
      molnSvar(fel[r?.fel] || 'INGEN ANSLUTNING – FÖRSÖK IGEN SENARE');
    };
    ov.querySelector('#amkoppla').addEventListener('click', koppla);
    ov.querySelector('#amin').addEventListener('keydown', (e) => { if (e.key === 'Enter') koppla(); });
    return ov;
  }
  // utseendet: som 🤝 VÄNNER (app.css #appvan), plus raderna – läggs här och inte i app.css, rutan är appens egen
  function molnStil() {
    if ($('#appmolnstil')) return;
    const st = document.createElement('style');
    st.id = 'appmolnstil';
    // (css(…) med en sträng per argument: språkverktyget i18n-lib.mjs hoppar över anrop till css – det är inte text)
    const css = (...r) => r.join(' ');
    st.textContent = css(
      '#appmoln { z-index: 9050; } #appmoln .card { max-width: 440px; max-height: 92vh; overflow-y: auto; }',
      '#appmoln .tagline { margin-top: 12px; } #appmoln .btn { width: 100%; margin: 4px 0; min-height: 44px; }',
      '#appmoln #amkod { font-size: 20px; letter-spacing: 4px; color: #ffb02e; text-shadow: 0 0 10px rgba(255, 176, 46, .45); margin: 8px 0; text-align: center; }',
      '#appmoln #amin { display: block; width: 100%; box-sizing: border-box; margin: 6px 0; padding: 10px; min-height: 44px; font: inherit; font-size: 14px; letter-spacing: 3px; text-align: center; background: #050b12; color: #e8f6ff; border: 2px solid #2b4a63; }',
      '#appmoln #amsvar { min-height: 14px; margin: 6px 0; line-height: 1.6; }',
      '.amrad { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 8px 6px; margin: 6px 0; border: 2px solid #2b4a63; background: rgba(8, 20, 32, .8); text-align: left; }',
      '.amrad .amfl { font-size: 22px; flex: 0 0 auto; } .amrad .aminfo { flex: 1; min-width: 0; font-size: 8px; line-height: 1.7; }',
      '.amrad .amnamn { font-size: 9px; color: #e8f6ff; overflow-wrap: anywhere; } .amrad .amsub { opacity: .75; }',
      '.amrad .btn { flex: 1 1 100%; min-height: 44px; font-size: 8px; padding: 8px; margin: 0 !important; }',
      '.amtom { font-size: 8px; line-height: 1.8; opacity: .8; margin: 8px 0; }',
      '#saves .svtools .btn { min-height: 44px; }');
    document.head.appendChild(st);
  }
  function ritaPa() {
    const b = $('#ampa');
    if (b) b.textContent = mo.av ? '\u{1F4A4} MOLNSPARNING: AV' : '\u{2705} MOLNSPARNING: PÅ';
    const nu = $('#amnu');
    if (nu) nu.style.display = soloNu()?.saveId ? '' : 'none';
  }
  async function ritaMoln() {
    const l = $('#amlista');
    if (!l) return;
    ritaPa();
    await sakra();
    const [r, M, k] = await Promise.all([post('/moln/lista', {}), saves(), mo.kod ? Promise.resolve({ ok: true, kod: mo.kod }) : post('/moln/kod', {})]);
    if (k?.ok && k.kod) { mo.kod = k.kod; sparaMo(); }
    $('#amkod').textContent = kodVisa(mo.kod);
    l.textContent = '';
    if (!r?.ok) { molnSvar('INGEN ANSLUTNING – FÖRSÖK IGEN SENARE'); return; }
    const lokala = M ? await M.listSaves() : [];
    // samma parti kan ligga från två telefoner: det senast sparade visas
    const per = new Map();
    for (const p of r.partier || []) { const at = p.meta?.at || p.t; if (!per.has(p.id) || at > (per.get(p.id).meta?.at || per.get(p.id).t)) per.set(p.id, p); }
    const lista = [...per.values()].sort((a, b) => (b.meta?.at || b.t) - (a.meta?.at || a.t));
    if (!lista.length) {
      const d = document.createElement('div');
      d.className = 'amtom';
      d.textContent = mo.av ? 'MOLNSPARNINGEN ÄR AVSTÄNGD – SLÅ PÅ DEN, SÅ SPARAS DITT RIKE HÄR' : 'INGET I MOLNET ÄN – SPELA ETT SOLOSPEL, SÅ SPARAS DET HÄR AV SIG SJÄLVT';
      l.appendChild(d);
    }
    for (const p of lista) {
      const m = p.meta || {}, at = m.at || p.t;
      const lok = lokala.find((x) => x.id === p.id);
      const har = lok && (lok.at || 0) >= at;
      const n = m.countries || 1;
      const rad = document.createElement('div');
      rad.className = 'amrad';
      rad.innerHTML = '<span class="amfl"></span><div class="aminfo"><div class="amnamn" dir="auto"></div><div class="amsub"></div><div class="amsub amtid"></div></div><button class="btn"></button>';
      rad.querySelector('.amfl').textContent = flagga(m.home);
      rad.querySelector('.amnamn').textContent = String(m.name || 'MITT RIKE').toUpperCase();
      rad.querySelector('.amsub').textContent = `${T('DAG')} ${m.day || 1} \u{00B7} ${n} ${n === 1 ? T('LAND') : T('LÄNDER')}`;
      rad.querySelector('.amtid').textContent = `${T('SPARAT')} ${molnNar(at)}${p.egen ? '' : ` \u{00B7} ${T('FRÅN DIN ANDRA TELEFON')}`}`;
      const b = rad.querySelector('.btn');
      b.textContent = har ? '\u{2713} PÅ TELEFONEN' : lok ? '\u{2B07} HÄMTA (NYARE)' : '\u{2B07} HÄMTA';
      b.disabled = !!har;
      if (!har) b.classList.add('amber');
      b.addEventListener('click', () => molnHamta(p, b));
      l.appendChild(rad);
    }
  }
  async function molnHamta(p, knapp) {
    knapp.disabled = true;
    const fore = knapp.textContent;
    knapp.textContent = '…';
    const fel = (t) => { molnSvar(t); knapp.disabled = false; knapp.textContent = fore; };
    try {
      const f = await post('/moln/hamta', { agare: p.agare, id: p.id, del: 0 });
      if (!f?.ok || !f.delar) return fel('INGEN ANSLUTNING – FÖRSÖK IGEN SENARE');
      let data = f.data;
      for (let i = 1; i < f.delar; i++) {
        const x = await post('/moln/hamta', { agare: p.agare, id: p.id, del: i });
        if (!x?.ok) return fel('INGEN ANSLUTNING – FÖRSÖK IGEN SENARE');
        data += x.data;
      }
      const text = await packaUpp(data);
      const g = JSON.parse(text);
      if (g?.mode !== 'solo' || !g.solo?.nation) return fel('PARTIET I MOLNET GÅR INTE ATT LÄSA');
      const M = await saves();
      if (!M) return fel('PARTIET KUNDE INTE SPARAS PÅ TELEFONEN');
      const at = p.meta?.at || f.t || Date.now();
      let meta = { ...(p.meta || {}), id: p.id, mode: 'solo', at, molnet: true };
      // partiet spelas just nu på den här telefonen: molnets läge läggs bredvid som en kopia (inget skrivs över under spelet)
      if (soloNu()?.saveId === p.id) meta = { ...meta, id: M.newSaveId(), name: `${meta.name || 'MITT RIKE'} (${T('MOLNET')})`, custom: true, copy: true };
      if (!(await M.writeSave(meta, text))) return fel('PARTIET KUNDE INTE SPARAS PÅ TELEFONEN');
      mo.sent[meta.id] = at; sparaMo();
      knapp.textContent = '\u{2713} PÅ TELEFONEN';
      knapp.classList.remove('amber');
      molnSvar(`\u{2B07} ${String(meta.name || '').toUpperCase()} – ${T('LIGGER NU BLAND DINA SPARADE SPEL. TRYCK SPELA.')}`);
      if ($('#saves')?.classList.contains('show')) window.__imperium?.openSavesPanel?.();
      window.__imperiumStat?.('moln_hamtat');
    } catch { fel('PARTIET I MOLNET GÅR INTE ATT LÄSA'); }
  }
  async function oppnaMoln() {
    const ov = $('#appmoln') || byggMoln();
    molnSvar('');
    $('#amkod').textContent = kodVisa(mo.kod);
    ov.classList.add('show');
    await ritaMoln();
  }
  // knappen i SPARADE SPEL, före LADDA UPP SPARFIL
  function molnKnapp() {
    const upp = $('#saveup');
    if (!upp) return void setTimeout(molnKnapp, 500);
    if ($('#btnMoln')) return;
    molnStil();
    const b = document.createElement('button');
    b.id = 'btnMoln';
    b.className = 'btn amber';
    b.textContent = '\u{2601}\u{FE0F} HÄMTA FRÅN MOLNET';
    b.addEventListener('click', oppnaMoln);
    upp.before(b);
  }
  // en ny telefon utan partier, som redan hör ihop med en gammal (köpet): säg var riket finns – en gång
  async function molnTips() {
    if (mo.tipsat || !st.kand) return;
    const M = await saves();
    if (!M || (await M.listSaves()).length) return;
    const r = await post('/moln/lista', {});
    if (!r?.ok || !r.partier?.length) return;
    mo.tipsat = true; sparaMo();
    meddela('\u{2601}\u{FE0F} DITT RIKE FINNS I MOLNET – SPARADE SPEL \u{2192} HÄMTA FRÅN MOLNET', 8000);
  }
  setTimeout(molnTips, 9000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', molnKnapp); else molnKnapp();

  // notiser.js: inbjudan (länken får ditt vid, och frågan om notiser ställs när man bjuder in)
  window.__vanner = {
    vid: () => st.vid,
    bjudIn: async () => { await sakra(); registrera({ fraga: true }); },
    vanner: () => post('/vanner', {}),
    las: () => ({ ...st, hemlig: undefined }),
    registrera, lank, rumOppet, sakra,   // (sakra: lobby-server.js och köpen – servern måste känna spelaren)
    post, namn,   // (kompiskrig.js: samma vän-id och nyckel)
    minKod, laggTillKod, oppna: oppnaVanner, delaKod,
    // molnsparningen (s7): app.js skickar kvittona, provet når resten
    molnKop, molnSpara, molnVakt, oppnaMoln, molnLage: () => ({ ...mo }), post,
  };
})();
