// IMPERIUM-appen – EGEN SERVER och LOBBYFANAN (lobbyrapporten p3, p4, p5, u7, u8, m7, s3, a5; Carl 12-19 «bygg allt vi har sagt»).
//
// Egen server (köp 1,99 $): upp till tre världar som sparas på vänservern. Spelet har fortfarande ingen spelserver –
// världen körs hos den som öppnar den (värden, som förut i en dold ram), men sparfilen ligger i molnet. Därför kan
// vem som helst av medlemmarna väcka världen när ägaren sover, och om värden försvinner tar en medlem över (s3).
//   • Fliken 🏰 MINA i lobbyn: erbjudandet, mina servrar (kod, medlemmar, ändra, ny kod, ta bort), servrar jag är med i,
//     gå med på en serverkod och fanan.
//   • Värden laddar upp rummets sparfil (localStorage imperium.room, gzip + base64 i delar) en gång i minuten och
//     när appen göms, och pulsar /server/live med rumskoden så att medlemmarna hittar in.
//   • Öppna ur molnet: hämta delarna → packa upp → den förra imperium.room sparas som imperium.room.forra → skriv →
//     __imperium.openRoom(namn, true) (som FORTSÄTT RUMMET, samma rumskod som förra gången om den är ledig).
//   • Värdbyte (s3): när värden är borta (main.js «borta») frågar medlemmen servern var 20:e sekund. Får världen en ny
//     rumskod pekar window.__imperiumRejoinCode dit. Är värden borta i 60–100 s tar medlemmen över (/server/live ta: true,
//     servern släpper bara en på två minuter): sidan laddas om och öppnar världen ur molnet med sig själv som värd.
// Lobbyfanan (köp 0,99 $): emblem + färg som syns vid namnet i lobbyn, hos vännerna och i världarna (window.__imperiumFana).
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;   // (rummets dolda värdram)
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const T = (s) => (window.__t ? window.__t(s) : s);
  const L = () => window.__lobby;
  const GATE = () => window.__imperiumServerGate;
  const stat = (h, f) => { try { window.stats8?.h?.(h, f); } catch { /* */ } };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* */ } return null; };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const upp = (s) => String(s || '').toUpperCase();
  const post = (v, d) => (L()?.post ? L().post(v, d) : Promise.resolve(null));
  const toast = (t, ms) => window.__appBelon?.meddela?.(T(t), ms || 5000);
  const ROOM = 'imperium.room', NU = 'imperium.app.svnu', VACK = 'imperium.app.svvack', FANA = 'imperium.app.fana';
  const DEL = 1800000;   // tecken per del (servern tar 1,9 miljoner)

  // ---------- läget ----------
  let mina = null;          // senaste /server/mina
  let nu = null;            // { id, namn, vard: true|false, kod } – servervärlden jag är i (sessionStorage, överlever omladdning)
  try { nu = JSON.parse(sessionStorage.getItem(NU) || 'null'); } catch { /* */ }
  const sparaNu = () => { try { if (nu) sessionStorage.setItem(NU, JSON.stringify(nu)); else sessionStorage.removeItem(NU); } catch { /* */ } };
  const ratt = (r) => !!(mina?.ratt?.includes(r) || GATE()?.har?.(r));

  // ---------- sparfilen: packa och packa upp ----------
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const ub64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function packa(text) {
    const u8 = new TextEncoder().encode(text);
    if (typeof CompressionStream === 'undefined') return b64(u8);
    const st = new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'));
    return b64(new Uint8Array(await new Response(st).arrayBuffer()));
  }
  async function packaUpp(s) {
    const u8 = ub64(s);
    if (u8[0] === 0x1f && u8[1] === 0x8b) {   // gzip
      if (typeof DecompressionStream === 'undefined') throw new Error('gzip');
      const st = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
      return await new Response(st).text();
    }
    return new TextDecoder().decode(u8);
  }
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i += 97) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return `${s.length}:${h >>> 0}`; };

  // ---------- värden: ladda upp och pulsa ----------
  const kodNu = () => { const k = upp($('#qrcodeTxt')?.textContent || '').trim(); return /^[A-Z0-9]{4}$/.test(k) ? k : null; };
  let senastUpp = '', laddar = null, sistaPuls = 0;
  function laddaUpp(tvinga) {
    if (!nu?.vard) return Promise.resolve();
    if (laddar) return laddar.then(() => (tvinga ? laddaUpp(true) : null));   // (en sparning i taget – den tvingade körs efter)
    laddar = laddaUpp1(tvinga).finally(() => { laddar = null; });
    return laddar;
  }
  async function laddaUpp1(tvinga) {
    const text = ls(ROOM);
    if (!text) return;
    const h = hash(text);
    if (h === senastUpp && !tvinga) return;
    try {
      const data = await packa(text);
      const delar = Math.max(1, Math.ceil(data.length / DEL));
      if (delar > 8) { toast('VÄRLDEN ÄR FÖR STOR FÖR SERVERN', 8000); return; }
      const s = S();
      const ar = Math.floor((s?.solo?.clock?.day || 0) / 120) + 1, spelare = (s?.players || []).filter((p) => !p.spec && !p.offline).length;
      for (let i = 0; i < delar; i++) {
        const r = await post('/server/spara', { id: nu.id, del: i, delar, data: data.slice(i * DEL, (i + 1) * DEL), ar, spelare });
        if (!r?.ok) return;
      }
      senastUpp = h;
      nu.sparad = Date.now(); sparaNu();
    } catch { /* nästa varv */ }
  }
  async function vardVarv() {
    const s = S();
    if (nu && !nu.vard && s?.mode !== 'player' && !byte && Date.now() - (nu.start || 0) > 90000) { nu = null; sparaNu(); }   // (lämnade världen)
    if (!nu?.vard) return;
    const kod = s?.hosting && s.mode === 'player' ? kodNu() : null;
    if (!kod) {   // tillbaka i menyn: sista sparningen, och servern somnar (men inte medan rummet öppnas)
      if (s?.mode !== 'player' && Date.now() - (nu.start || 0) > 90000) { const id = nu.id; await laddaUpp(true); post('/server/live', { id, kod: '' }); nu = null; sparaNu(); }
      return;
    }
    if (Date.now() - sistaPuls > 55000 || nu.kod !== kod) {
      sistaPuls = Date.now();
      const r = await post('/server/live', { id: nu.id, kod, ta: !!nu.ta });
      nu.ta = false; nu.kod = kod; sparaNu();
      if (r && !r.ok && r.kod) {
        // en annan har blivit värd medan jag var borta: min kopia är gammal – sluta spara och gå in hos den nya värden
        const ny = r.kod;
        nu = { id: nu.id, namn: nu.namn, vard: false, kod: ny }; sparaNu();
        toast('VÄRLDEN HAR FÅTT EN NY VÄRD – DU FLYTTAS DIT', 7000);
        setTimeout(() => { try { sessionStorage.setItem(VACK, JSON.stringify({ id: nu.id, ga: ny })); } catch { /* */ } location.reload(); }, 2500);
        return;
      }
    }
    laddaUpp(false);
  }

  // ---------- öppna en servervärld ----------
  async function hamtaAllt(id) {
    const f = await post('/server/hamta', { id, del: 0 });
    if (!f?.ok) return { fel: f?.fel || 'INGEN ANSLUTNING' };
    if (!f.delar) return { tom: true, f };
    let data = f.data;
    for (let i = 1; i < f.delar; i++) {
      const r = await post('/server/hamta', { id, del: i });
      if (!r?.ok) return { fel: r?.fel || 'INGEN ANSLUTNING' };
      data += r.data;
    }
    return { text: await packaUpp(data), f };
  }
  async function vacka(w, o = {}) {
    const n = L()?.kravNamn?.();
    if (!n) return;
    if (w.live && !o.ta) { gaIn(w, w.live); return; }
    L()?.svar(T('VÄCKER VÄRLDEN…'));
    if (o.ta) {
      const c = await post('/server/live', { id: w.id, kod: o.fran, ta: true });
      if (!c?.ok) { if (c?.kod) gaIn(w, c.kod); return; }
    }
    let r;
    try { r = await hamtaAllt(w.id); } catch { r = { fel: 'SPARFILEN GICK INTE ATT LÄSA' }; }
    if (r.fel) { L()?.svar(T(r.fel === 'får inte öppna' ? 'BARA ÄGAREN FÅR ÖPPNA DEN HÄR VÄRLDEN' : r.fel)); return; }
    const rg = r.f.regler || {};
    window.__imperiumRoomOpts = { max: rg.max || 12, fart: rg.fart || 'normal', ai: rg.ai || 'erovrar' };
    nu = { id: w.id, namn: w.namn || r.f.namn || '', vard: true, ta: !!o.ta, start: Date.now() }; sparaNu();
    stat('server_vack', { ny: r.tom ? 1 : 0, ta: o.ta ? 1 : 0 });
    if (r.tom) {   // en ny server: en ny värld, som sparas första gången efter en minut
      L().skapa(nu.namn, false, { ...window.__imperiumRoomOpts });
      return;
    }
    let g = null;
    try { g = JSON.parse(r.text); } catch { /* */ }
    if (g?.mode !== 'tv') { L()?.svar(T('SPARFILEN GICK INTE ATT LÄSA')); nu = null; sparaNu(); return; }
    const forra = ls(ROOM);
    if (forra && !/"svid"/.test(forra.slice(0, 200))) ls(ROOM + '.forra', forra);   // (rummet från SKAPA RUM finns kvar)
    ls(ROOM, r.text);
    senastUpp = hash(r.text);
    L().nasta({ publik: false, varld: nu.namn, ...window.__imperiumRoomOpts });
    $('#applobby')?.classList.remove('show');
    window.__imperium?.openRoom?.(n, true);
  }
  function gaIn(w, kod) {
    nu = { id: w.id, namn: w.namn || '', vard: false, kod, start: Date.now() }; sparaNu();
    L().ga(kod, 'server');
  }

  // ---------- värdbytet (s3) ----------
  let byte = null;   // { t0, fran, slot }
  window.addEventListener('imperium-room', (e) => {
    const h = e.detail?.hand;
    if (h === 'borta' && nu && !nu.vard) {
      byte = { t0: Date.now(), fran: nu.kod || '', slot: 60000 + Math.random() * 40000 };
      window.__imperiumRejoinCode = '';
      byteVarv();
    }
    if (h === 'tillbaka' || h === 'inne' || h === 'slut') { byte = null; window.__imperiumRejoinCode = ''; }
    // gick in i en annan (vanlig) värld från lobbyn: servervärlden gäller inte längre
    if (h === 'inne' && nu && !nu.vard && L()?.inne?.()?.kod && L().inne().kod !== nu.kod) { nu = null; sparaNu(); }
  });
  async function byteVarv() {
    if (!byte || !nu) return;
    const r = await post('/server/mina', {});
    const w = [...(r?.egna || []), ...(r?.med || [])].find((x) => x.id === nu.id);
    if (!byte) return;
    if (w?.live && w.live !== byte.fran) { window.__imperiumRejoinCode = w.live; nu.kod = w.live; sparaNu(); }
    else if (w?.farOppna && Date.now() - byte.t0 > byte.slot) {
      // ingen ny värd – jag tar över: sidan laddas om och öppnar världen ur molnet
      const fran = byte.fran;
      byte = null;
      window.__imperium?.stopRejoin?.();
      toast('VÄRDEN ÄR BORTA – DU ÖPPNAR VÄRLDEN', 6000);
      try { sessionStorage.setItem(VACK, JSON.stringify({ id: nu.id, ta: true, fran })); } catch { /* */ }
      setTimeout(() => location.reload(), 1500);
      return;
    }
    setTimeout(byteVarv, 20000);
  }

  // ---------- fliken MINA (u7, u8, m7) ----------
  let el = null, taBort = null;
  async function ladda() {
    let r = await post('/server/mina', {});
    if (r && !r.ok && /okänd spelare/.test(r.fel || '') && window.__vanner?.sakra && await window.__vanner.sakra()) r = await post('/server/mina', {});
    if (r?.ok) mina = r;
    return mina;
  }
  const sedan = (t) => {
    if (!t) return T('INTE SPARAD ÄN');
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    return m < 60 ? T('SPARAD FÖR {0} MIN SEDAN').replace('{0}', m) : m < 2880 ? T('SPARAD FÖR {0} TIM SEDAN').replace('{0}', Math.round(m / 60)) : T('SPARAD FÖR {0} DAGAR SEDAN').replace('{0}', Math.round(m / 1440));
  };
  function erbjud(plats) {
    const butik = GATE()?.butik?.();
    return `<div class="svkort svbjud">
      <div class="lbnamn">${esc(T('\u{1F3F0} EGEN SERVER'))}</div>
      <div class="lbinfo">${esc(T('TRE EGNA VÄRLDAR SOM SPARAS I MOLNET – VÄNNERNA SPELAR GRATIS OCH KAN VÄCKA DEN NÄR DU SOVER'))}</div>
      <ul class="svlista"><li>${esc(T('VÄRLDEN FINNS KVAR NÄR DU STÄNGER APPEN'))}</li><li>${esc(T('UPP TILL 12 SPELARE OCH 24 MEDLEMMAR'))}</li><li>${esc(T('EN EGEN KOD SOM BARA DINA VÄNNER HAR'))}</li><li>${esc(T('TAR NÅGON ÖVER OM VÄRDEN FÖRSVINNER'))}</li></ul>
      ${butik ? `<button class="btn amber" data-sv="kop" data-plats="${plats}">${esc(T('\u{1F3F0} SKAFFA EGEN SERVER'))}</button>` : `<div class="lbnot">${esc(T('FINNS I IPHONE-APPEN'))}</div>`}
    </div>`;
  }
  function egenRad(w) {
    const borta = taBort === w.id;
    const med = (w.medlemmar || []).map((m) => `<div class="lbsp">${m.on ? '\u{1F7E2}' : '\u{26AA}'} ${esc(upp(m.namn) || '?')} <button class="btn svsmal" data-sv="ut" data-id="${esc(w.id)}" data-med="${esc(m.vid)}">${esc(T('KASTA UT'))}</button></div>`).join('');
    return `<div class="svkort${w.live ? ' svvaken' : ''}">
      <div class="lbnamn" dir="auto">${w.live ? '\u{1F7E2}' : '\u{1F4A4}'} ${esc(upp(w.namn))}</div>
      <div class="lbinfo">${esc(w.live ? T('VAKEN – RUM {0}').replace('{0}', w.live) : T('SOVER'))} \u{2022} ${esc(sedan(w.sparad))}${w.ar ? ` \u{2022} ${esc(T('ÅR'))} ${w.ar}` : ''} \u{2022} \u{1F465} ${(w.medlemmar || []).length}</div>
      <div class="svkod">${esc(T('SERVERKOD'))}: <b dir="ltr">${esc(w.kod)}</b></div>
      <div class="lbval"><button class="btn amber" data-sv="vack" data-id="${esc(w.id)}">${esc(w.live ? T('GÅ IN') : T('\u{25B6} VÄCK VÄRLDEN'))}</button><button class="btn" data-sv="dela" data-id="${esc(w.id)}">${esc(T('\u{1F4E8} DELA KODEN'))}</button></div>
      <div class="lbval"><button class="btn${w.oppna === 'alla' ? ' amber' : ''}" data-sv="oppna" data-id="${esc(w.id)}" data-v="alla">${esc(T('ALLA FÅR VÄCKA'))}</button><button class="btn${w.oppna === 'jag' ? ' amber' : ''}" data-sv="oppna" data-id="${esc(w.id)}" data-v="jag">${esc(T('BARA JAG'))}</button></div>
      ${med ? `<div class="tagline">${esc(T('MEDLEMMAR'))}</div><div class="lbspel">${med}</div>` : `<div class="lbinfo">${esc(T('INGA MEDLEMMAR ÄN – DELA KODEN'))}</div>`}
      <div class="lbval"><button class="btn" data-sv="nykod" data-id="${esc(w.id)}">${esc(T('NY KOD'))}</button><button class="btn${borta ? ' svfara' : ''}" data-sv="bort" data-id="${esc(w.id)}">${esc(borta ? T('SÄKER? TRYCK IGEN') : T('TA BORT'))}</button></div>
    </div>`;
  }
  function medRad(w) {
    const knapp = w.live ? `<button class="btn amber lbin" data-sv="vack" data-id="${esc(w.id)}">${esc(T('GÅ IN'))}</button>`
      : w.farOppna ? `<button class="btn amber lbin" data-sv="vack" data-id="${esc(w.id)}">${esc(T('\u{25B6} VÄCK'))}</button>`
        : `<span class="lbnot">${esc(T('VÄNTAR PÅ {0}').replace('{0}', upp(w.agarNamn)))}</span>`;
    return `<div class="lbv${w.live ? ' lbvan' : ''}"><div class="lbtxt"><div class="lbnamn" dir="auto">${w.live ? '\u{1F7E2}' : '\u{1F4A4}'} ${esc(upp(w.namn))}</div><div class="lbinfo" dir="auto">${esc(T('ÄGARE'))}: ${esc(upp(w.agarNamn))} \u{2022} ${esc(w.live ? T('VAKEN – RUM {0}').replace('{0}', w.live) : sedan(w.sparad))}</div></div>${knapp}</div>`;
  }
  const FARGER = ['c0392b', 'e67e22', 'f1c40f', '27ae60', '16a085', '2980b9', '8e44ad', '2c3e50', 'ecf0f1', '7f5539'];
  function fanaDel() {
    const EM = L()?.EMBLEM || {};
    const f = ls(FANA) || '';
    const [em, fa] = f.split(':');
    if (!ratt('fana')) {
      const butik = GATE()?.butik?.();
      return `<div class="svkort"><div class="lbnamn">${esc(T('\u{1F6A9} LOBBYFANAN'))} <span class="lbfana" style="background:#c0392b">${EM.varg || ''}</span><span class="lbfana" style="background:#2980b9">${EM.orn || ''}</span><span class="lbfana" style="background:#f1c40f">${EM.krona || ''}</span></div>
        <div class="lbinfo">${esc(T('TIO EMBLEM I VALFRI FÄRG VID DITT NAMN – I LOBBYN, HOS VÄNNERNA OCH I VÄRLDARNA'))}</div>
        ${butik ? `<button class="btn" data-sv="kopfana">${esc(T('\u{1F6A9} SKAFFA LOBBYFANAN'))}</button>` : `<div class="lbnot">${esc(T('FINNS I IPHONE-APPEN'))}</div>`}</div>`;
    }
    return `<div class="svkort"><div class="lbnamn">${esc(T('\u{1F6A9} DIN FANA'))} ${L()?.fanaHtml?.(f) || ''}</div>
      <div class="svemb">${Object.entries(EM).map(([k, e]) => `<button class="btn${k === em ? ' amber' : ''}" data-sv="emb" data-v="${k}">${e}</button>`).join('')}</div>
      <div class="svfarg">${FARGER.map((c) => `<button class="${c === fa ? 'vald' : ''}" data-sv="farg" data-v="${c}" style="background:#${c}" aria-label="${c}"></button>`).join('')}</div>
      ${f ? `<button class="btn" data-sv="ingenfana">${esc(T('INGEN FANA'))}</button>` : ''}</div>`;
  }
  async function ritaMina(mal) {
    el = mal || el;
    if (!el) return;
    if (!mina) el.innerHTML = '<div class="tagline">…</div>';
    await ladda();
    if (!mina) { el.innerHTML = `<div class="tagline">${esc(T('INGEN ANSLUTNING – FÖRSÖK IGEN SENARE'))}</div>`; return; }
    const egna = mina.egna || [], med = mina.med || [], ager = ratt('server');
    let h = '';
    if (ager) {
      h += `<div class="tagline">${esc(T('MINA SERVRAR'))} (${egna.length}/${mina.max || 3})</div>`;
      h += egna.map(egenRad).join('');
      if (egna.length < (mina.max || 3)) {
        h += `<div class="svkort"><label>${esc(T('NY SERVERVÄRLD'))}</label>
          <input id="svnamn" class="field" maxlength="24" autocomplete="off" spellcheck="false" placeholder="${esc(T('VÄRLDENS NAMN'))}">
          <button class="btn amber" data-sv="ny">${esc(T('\u{1F3F0} SKAPA SERVERVÄRLD'))}</button></div>`;
      }
      if (!mina.ager && GATE()?.kvitton) h += `<div class="lbinfo">${esc(T('KÖPET KONTROLLERAS…'))}</div>`;
    } else h += erbjud('mina');
    h += `<div class="tagline">${esc(T('SERVRAR JAG ÄR MED I'))}</div>`;
    h += med.length ? med.map(medRad).join('') : `<div class="lbinfo">${esc(T('SKRIV IN EN SERVERKOD FRÅN EN VÄN'))}</div>`;
    h += `<div class="lbkodrad"><input id="svkod" class="field" maxlength="6" placeholder="ABC234" autocapitalize="characters" autocomplete="off" spellcheck="false" dir="ltr"><button class="btn amber" data-sv="gamed">${esc(T('GÅ MED'))}</button></div>`;
    h += fanaDel();
    el.innerHTML = h;
    // köpt i appen men servern vet inte än (ny telefon, nätet borta vid köpet): skicka kvittot
    if (GATE()?.har?.('server') && !mina.ager) GATE().aktivera?.().then((r) => { if (r) ritaMina(); });
  }
  async function minaKlick(e) {
    const b = e.target.closest('[data-sv]');
    if (!b) return;
    const g = b.dataset.sv, id = b.dataset.id, w = [...(mina?.egna || []), ...(mina?.med || [])].find((x) => x.id === id);
    if (g === 'kop') { GATE()?.open?.('server', () => ritaMina(), b.dataset.plats || 'mina'); return; }
    if (g === 'kopfana') { GATE()?.open?.('fana', () => ritaMina(), 'mina'); return; }
    if (g === 'vack' && w) { vacka(w); return; }
    if (g === 'dela' && w) {
      const text = T('GÅ MED I MIN IMPERIUM-SERVER «{0}» – SERVERKOD {1}').replace('{0}', upp(w.namn)).replace('{1}', w.kod);
      stat('server_dela');
      try { const SH = window.Capacitor?.Plugins?.Share; if (SH) await SH.share({ text }); else if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard?.writeText(text); toast('KODEN ÄR KOPIERAD'); } } catch { /* avbrutet */ }
      return;
    }
    if (g === 'gamed') {
      const kod = upp($('#svkod')?.value).trim();
      if (!/^[A-Z2-9]{6}$/.test(kod)) { L()?.svar(T('SERVERKODEN ÄR 6 TECKEN')); return; }
      const r = await post('/server/ga-med', { kod });
      stat('server_gamed', { ok: r?.ok ? 1 : 0 });
      L()?.svar(r?.ok ? T('DU ÄR MED I {0}').replace('{0}', upp(r.varld?.namn)) : T(r?.fel === 'servern är full' ? 'SERVERN ÄR FULL' : 'OKÄND SERVERKOD'));
      ritaMina();
      return;
    }
    if (g === 'ny') {
      const namn = String($('#svnamn')?.value || '').trim() || T('MIN SERVER');
      const val = (() => { try { return JSON.parse(ls('imperium.app.lobbyval') || '{}'); } catch { return {}; } })();
      b.disabled = true;
      const r = await post('/server/ny', { namn, regler: { max: 12, fart: val.fart || 'normal', ai: val.ai || 'erovrar' } });
      stat('server_ny', { ok: r?.ok ? 1 : 0 });
      if (!r?.ok) L()?.svar(T(r?.fel === 'tre världar redan' ? 'DU HAR REDAN TRE SERVERVÄRLDAR' : 'DET GICK INTE – FÖRSÖK IGEN'));
      ritaMina();
      return;
    }
    if (g === 'oppna' && w) { await post('/server/andra', { id, oppna: b.dataset.v }); ritaMina(); return; }
    if (g === 'nykod' && w) { await post('/server/nykod', { id }); ritaMina(); return; }
    if (g === 'ut' && w) { await post('/server/ut', { id, med: b.dataset.med }); ritaMina(); return; }
    if (g === 'bort' && w) {
      if (taBort !== id) { taBort = id; ritaMina(); setTimeout(() => { if (taBort === id) { taBort = null; ritaMina(); } }, 5000); return; }
      taBort = null;
      await post('/server/ta-bort', { id });
      stat('server_bort');
      ritaMina();
      return;
    }
    if (g === 'emb' || g === 'farg' || g === 'ingenfana') {
      const [em, fa] = (ls(FANA) || 'varg:c0392b').split(':');
      const f = g === 'ingenfana' ? '' : g === 'emb' ? `${b.dataset.v}:${fa || 'c0392b'}` : `${em || 'varg'}:${b.dataset.v}`;
      const r = await post('/fana', { fana: f });
      if (r?.ok) { ls(FANA, r.fana || null); window.__imperiumFana = r.fana || ''; stat('fana_vald'); }
      ritaMina();
    }
  }

  // ---------- erbjudandet i formuläret SKAPA VÄRLD (u7) och i värdens rumspanel ----------
  function ritaForm(mal) {
    if (!mal) return;
    const ager = ratt('server');
    mal.innerHTML = `<button class="btn svform" data-svf="1">${esc(ager ? T('\u{1F3F0} SPARA I MOLNET – PÅ MIN SERVER') : T('\u{1F3F0} EGEN SERVER – SPARAS I MOLNET'))}</button>`;
    if (!mal.dataset.k) {
      mal.dataset.k = '1';
      mal.addEventListener('click', (e) => {
        if (!e.target.closest('[data-svf]')) return;
        if (ratt('server')) L()?.visaFlik?.('mina'); else GATE()?.open?.('server', () => L()?.visaFlik?.('mina'), 'form');
      });
    }
  }
  // värden i en vanlig värld: «🏰 FLYTTA VÄRLDEN TILL MIN SERVER» (eller köpet). Bara när rumspanelen är öppen.
  function rumRad() {
    const p = $('#qrpanel'), s = S();
    if (!p || !s?.hosting || s.mode !== 'player') return;
    let d = $('#svrum');
    if (nu?.vard) { if (d) d.remove(); return; }
    if (!d) { d = document.createElement('div'); d.id = 'svrum'; d.addEventListener('click', rumKlick); ($('#vbrum') || p.lastElementChild)?.after(d); }
    const html = `<button class="btn svform" data-svr="1">${esc(ratt('server') ? T('\u{1F3F0} FLYTTA VÄRLDEN TILL MIN SERVER') : T('\u{1F3F0} SPARA VÄRLDEN I MOLNET – EGEN SERVER'))}</button>`;
    if (d.dataset.h !== html) { d.dataset.h = html; d.innerHTML = html; }
  }
  async function rumKlick(e) {
    if (!e.target.closest('[data-svr]')) return;
    if (!ratt('server')) { GATE()?.open?.('server', () => rumRad(), 'rum'); return; }
    await ladda();
    if ((mina?.egna || []).length >= (mina?.max || 3)) { toast('DU HAR REDAN TRE SERVERVÄRLDAR – TA BORT EN I LOBBYN', 7000); return; }
    const s = S(), namn = L()?.inne?.()?.varld || T('MIN SERVER');
    const r = await post('/server/ny', { namn, regler: { max: Math.max(2, (window.__imperiumRoomOpts || {}).max || 12), fart: (window.__imperiumRoomOpts || {}).fart, ai: (window.__imperiumRoomOpts || {}).ai } });
    if (!r?.ok) { toast('DET GICK INTE – FÖRSÖK IGEN'); return; }
    nu = { id: r.varld.id, namn: r.varld.namn, vard: true }; sparaNu();
    sistaPuls = 0;
    stat('server_flytta', { spelare: (s?.players || []).length });
    toast(T('VÄRLDEN SPARAS NU PÅ DIN SERVER – SERVERKOD {0}').replace('{0}', r.varld.kod), 9000);
    vardVarv();
  }

  // ---------- start ----------
  window.__lobbyExtra = { ...(window.__lobbyExtra || {}), ritaMina, ritaForm };
  function koppla() {
    if (!L() || !$('#menu')) return setTimeout(koppla, 300);
    window.__imperiumFana = ls(FANA) || '';
    document.addEventListener('click', (e) => { if (e.target.closest('#lbminalista')) minaKlick(e); });
    window.addEventListener('imperium-ratt', () => { mina = null; if (L()?.flik?.() === 'mina') ritaMina(); });
    setInterval(vardVarv, 5000);
    setInterval(rumRad, 2000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') laddaUpp(true); });
    // efter omladdningen: ta över eller gå in hos den nya värden (s3)
    let v = null;
    try { v = JSON.parse(sessionStorage.getItem(VACK) || 'null'); sessionStorage.removeItem(VACK); } catch { /* */ }
    if (v?.id) {
      const go = async (n = 0) => {
        if (!window.__imperium?.openRoom || !L()?.kravNamn) { if (n < 50) setTimeout(() => go(n + 1), 300); return; }
        await ladda();
        const w = [...(mina?.egna || []), ...(mina?.med || [])].find((x) => x.id === v.id) || { id: v.id, namn: nu?.namn || '' };
        if (v.ga) gaIn(w, v.ga); else vacka({ ...w, live: '' }, { ta: !!v.ta, fran: v.fran });
      };
      setTimeout(go, 600);
    } else if (nu?.vard) { nu = null; sparaNu(); }   // (en omladdning utan värdbyte: rummet är stängt)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  window.__lobbyServer = { ritaMina, vacka, laddaUpp, packa, packaUpp, nu: () => nu, mina: () => mina, vardVarv, byteVarv, rumRad, byte: () => byte };   // (testerna)
})();
