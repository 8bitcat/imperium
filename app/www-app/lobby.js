// LOBBYN (Carl 12-17: «en lista över pågående matcher … antal online på startsidan … publika rundor med kod … vänner
// som syns»; 12-19: «fortsätt, har vi fått ut lobbyn?»). Lobbyrapporten: u1 räknaren i startmenyn, u2 listan, u3 den
// tomma lobbyn, s2 SPELA NU, p1 mätningen. Bara i appen.
// Rummen går fortfarande över PeerJS (webbspelets SKAPA RUM / GÅ MED, fyra teckens kod). Vänservern
// (imperium.8bitcat.io, server/src/index.js) vet bara att en värld finns:
//   • Värden: när rummet är öppet → /varld/oppna (publik eller bara med kod), sedan /varld/puls en gång i minuten med
//     antal spelare och spelår. Slutar pulsen (värden låser telefonen, går till menyn) försvinner världen efter 3 min.
//   • SPELA MED KOMPISAR i startmenyn öppnar lobbyn i stället för webbens ruta: räknaren, SPELA NU, SKAPA VÄRLD, KOD,
//     vännernas och de publika världarna. GÅ IN fyller i webbens ruta (namn + kod) och trycker GÅ MED I RUMMET.
//   • Räknaren: /online med appens vän-id (servern sparar bara dess sha256 i ett dygn) var 90:e sekund när appen syns.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const T = (s) => (window.__t ? window.__t(s) : s);
  const stat = (h, f) => { try { if (window.stats8?.h) window.stats8.h(h, f); else window.__imperiumStat?.(h); } catch { /* ingen statistik */ } };   // p1: mätningen
  const SERVER = (() => { try { const q = new URLSearchParams(location.search).get('vanserver'); if (q) return q.replace(/\/+$/, ''); } catch { /* */ } return 'https://imperium.8bitcat.io'; })();
  const NAMN = 'imperium.app.namn';
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* */ } return null; };
  const syns = (el) => !!el && el.classList.contains('show');
  const nyckel = () => { const v = window.__vanner?.las?.() || {}; let h = ''; try { h = JSON.parse(localStorage.getItem('imperium.app.van') || '{}').hemlig || ''; } catch { /* */ } return { vid: v.vid || '', hemlig: h }; };
  const ver = () => (/(\d+\.\d+(?:\.\d+)?)/.exec($('#menuversion')?.textContent || '') || [])[1] || '';
  const lang = () => window.IM_LANG || 'sv';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function post(vag, data, medNyckel = true) {
    try {
      const r = await fetch(SERVER + vag, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...(medNyckel ? nyckel() : {}), ...data }) });
      return await r.json().catch(() => null);
    } catch { return null; }
  }

  // ---------- räknaren (u1) ----------
  let senast = null;   // senaste svaret från /varldar eller /online
  function raknarText(r) {
    if (!r?.ok) return '';
    if ((r.online || 0) < 3) return `\u{1F465} ${r.idag || 1} ${T('SPELADE I DAG')}`;
    return `\u{1F7E2} ${r.online} ${T('ONLINE')} \u{2022} ${r.spelar || 0} ${T('SPELAR')} \u{2022} ${r.antal || 0} ${T('VÄRLDAR')}`;
  }
  function ritaRaknare() {
    const menu = $('#menu .card');
    if (!menu) return;
    let rad = $('#lbraknare');
    if (!rad) {
      rad = document.createElement('div');
      rad.id = 'lbraknare';
      ($('#menuversion') || $('#menu .tagline'))?.after(rad);
    }
    const t = raknarText(senast);
    if (rad.textContent !== t) { rad.textContent = t; rad.classList.remove('rull'); void rad.offsetWidth; rad.classList.add('rull'); }
    // märket på SPELA MED KOMPISAR: vänner som är inne just nu
    const join = $('#btnJoin');
    if (join) {
      const n = (senast?.varldar || []).filter((w) => w.van).length + (senast?.vanner || []).length;
      let m = $('#lbmarke');
      if (n && !m) { m = document.createElement('span'); m.id = 'lbmarke'; join.appendChild(m); }
      if (m) { m.textContent = n ? `\u{1F91D} ${n} ${T('INNE')}` : ''; m.style.display = n ? '' : 'none'; }
    }
  }
  async function pinga() {
    if (document.visibilityState !== 'visible' || !nyckel().vid) return;
    const i = S()?.mode === 'player' || S()?.mode === 'solo' ? 'spel' : (syns($('#applobby')) ? 'lobby' : 'meny');
    const r = await post('/online', { vid: nyckel().vid, var: i }, false);
    if (r?.ok) senast = { ...(senast || {}), ...r };
    // i menyn: listan också (för vännernas märke)
    if (syns($('#menu'))) { const l = await post('/varldar', {}); if (l?.ok) senast = l; }
    ritaRaknare();
  }

  // ---------- lobbyn (u2, u3, s2) ----------
  const namn = () => ($('#lbnamn')?.value || ls(NAMN) || $('#joinname')?.value || '').trim().slice(0, 12);
  let publikVal = true;
  function bygg() {
    let ov = $('#applobby');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'applobby';
    ov.className = 'overlay';
    ov.innerHTML = `<div class="card">
      <div class="logo" style="font-size:14px"></div>
      <div id="lbrad" class="tagline"></div>
      <label id="lbnamnrub"></label>
      <input id="lbnamn" class="field" maxlength="12" autocomplete="off" spellcheck="false">
      <button id="lbnu" class="btn amber"></button>
      <div class="lbrad2"><button id="lbskapa" class="btn"></button><button id="lbvanner" class="btn"></button></div>
      <div id="lbform" style="display:none">
        <label id="lbvarldrub"></label>
        <input id="lbvarld" class="field" maxlength="24" autocomplete="off" spellcheck="false">
        <div class="lbval"><button id="lballa" class="btn"></button><button id="lbkod" class="btn"></button></div>
        <div id="lbvalinfo" class="qrhow"></div>
        <button id="lbstarta" class="btn amber"></button>
      </div>
      <div class="lbkodrad"><input id="lbkodin" class="field" maxlength="4" placeholder="ABCD" autocapitalize="characters" autocomplete="off" spellcheck="false" dir="ltr"><button id="lbgo" class="btn amber"></button></div>
      <div id="lbsvar" class="err"></div>
      <div id="lbvrub" class="tagline"></div>
      <div id="lblista"></div>
      <button id="lbtillbaka" class="btn"></button>
    </div>`;
    document.body.appendChild(ov);
    ov.querySelector('.logo').textContent = '\u{1F30D} SPELA MED ANDRA';
    $('#lbnamnrub', ov).textContent = 'DITT NAMN';
    $('#lbnamn', ov).placeholder = 'NAMN';
    $('#lbnu', ov).textContent = '\u{26A1} SPELA NU';
    $('#lbskapa', ov).textContent = '\u{1F3F0} SKAPA VÄRLD';
    $('#lbvanner', ov).textContent = '\u{1F91D} VÄNNER';
    $('#lbvarldrub', ov).textContent = 'VÄRLDENS NAMN';
    $('#lballa', ov).textContent = '\u{1F30D} ALLA';
    $('#lbkod', ov).textContent = '\u{1F511} BARA MED KOD';
    $('#lbstarta', ov).textContent = '\u{1F3F0} ÖPPNA VÄRLDEN';
    $('#lbgo', ov).textContent = 'GÅ MED';
    $('#lbtillbaka', ov).textContent = 'TILLBAKA';
    $('#lbnamn', ov).value = namn();
    $('#lbnamn', ov).addEventListener('change', () => ls(NAMN, namn()));
    $('#lbtillbaka', ov).addEventListener('click', () => { ov.classList.remove('show'); $('#menu')?.classList.add('show'); });
    $('#lbvanner', ov).addEventListener('click', () => window.__vanner?.oppna?.());
    $('#lbskapa', ov).addEventListener('click', () => visaForm(!syns2($('#lbform', ov))));
    $('#lballa', ov).addEventListener('click', () => valj(true));
    $('#lbkod', ov).addEventListener('click', () => valj(false));
    $('#lbstarta', ov).addEventListener('click', () => skapa($('#lbvarld', ov).value, publikVal));
    $('#lbnu', ov).addEventListener('click', spelaNu);
    const go = () => ga($('#lbkodin', ov).value);
    $('#lbgo', ov).addEventListener('click', go);
    $('#lbkodin', ov).addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    $('#lblista', ov).addEventListener('click', (e) => {
      const b = e.target.closest('[data-kod]');
      if (b) ga(b.dataset.kod, b.dataset.van === '1' ? 'van' : 'lista');
      if (e.target.closest('[data-lbtom]')) skapa('', true);
      if (e.target.closest('[data-lbbjud]')) window.__vanner?.delaKod?.();
    });
    return ov;
  }
  const syns2 = (el) => el && el.style.display !== 'none';
  const forslag = () => { const n = namn(); return n ? T('{0}S VÄRLD').replace('{0}', n.toUpperCase()) : T('NY VÄRLD'); };
  function visaForm(pa) {
    const f = $('#lbform');
    f.style.display = pa ? '' : 'none';
    if (pa && !$('#lbvarld').value) $('#lbvarld').value = forslag();
    valj(publikVal);
  }
  function valj(publik) {
    publikVal = publik;
    $('#lballa').classList.toggle('amber', publik);
    $('#lbkod').classList.toggle('amber', !publik);
    $('#lbvalinfo').textContent = publik ? 'VÄRLDEN SYNS I LISTAN – ALLA KAN GÅ IN. TOMMA LÄNDER SPELAS AV AI.' : 'VÄRLDEN SYNS INTE I LISTAN – BARA DE SOM FÅR KODEN KAN GÅ IN.';
  }
  function kravNamn() {
    const n = namn();
    if (n) { ls(NAMN, n); return n; }
    $('#lbsvar').textContent = 'SKRIV DITT NAMN';
    $('#lbnamn').focus();
    return null;
  }

  // webbens ruta gör jobbet: namnet och koden fylls i, och dess knappar trycks
  let nastaVarld = null;   // { publik, varld } – läses när rummet har öppnats
  function skapa(varld, publik) {
    const n = kravNamn();
    if (!n) return;
    nastaVarld = { publik: !!publik, varld: String(varld || '').trim().slice(0, 24) || forslag() };
    stat('varld_skapad', { plats: publik ? 'publik' : 'kod' });
    $('#applobby').classList.remove('show');
    $('#join')?.classList.add('show');
    $('#joinname').value = n;
    $('#btnCreate')?.click();
  }
  function ga(kod, varifran = 'kod') {
    const n = kravNamn();
    const k = String(kod || '').trim().toUpperCase();
    if (!n) return;
    if (!/^[A-Z0-9]{4}$/.test(k)) { $('#lbsvar').textContent = 'KODEN ÄR 4 TECKEN'; return; }
    stat('varld_inne', { plats: varifran });
    $('#applobby').classList.remove('show');
    $('#join')?.classList.add('show');
    $('#joinname').value = n;
    $('#joincode').value = k;
    $('#btnJoinGo')?.click();
  }
  // SPELA NU (s2): den värld som passar bäst – vänner, samma version, plats kvar, samma språk, flest spelare – annars en ny publik
  function spelaNu() {
    if (!kravNamn()) return;
    const v = ver();
    const ok = (senast?.varldar || []).filter((w) => !w.min && (!v || !w.ver || w.ver === v) && w.spelare < w.max);
    ok.sort((a, b) => (b.van - a.van) || ((b.lang === lang()) - (a.lang === lang())) || (b.spelare - a.spelare));
    stat('spela_nu', { plats: ok[0] ? 'gick_in' : 'skapade' });
    if (ok[0]) ga(ok[0].kod, 'spela_nu'); else skapa('', true);
  }

  function rad(w, van) {
    const v = ver(), annan = v && w.ver && w.ver !== v, full = w.spelare >= w.max;
    const d = document.createElement('div');
    d.className = 'lbv' + (annan || full ? ' lbgra' : '') + (van ? ' lbvan' : '');
    const info = [w.vard ? `${T('VÄRD')}: ${esc(String(w.vard).toUpperCase())}` : '', `\u{1F465} ${w.spelare || 1}/${w.max || 8}`,
      w.ar ? `${T('ÅR')} ${w.ar}` : '', w.lang ? esc(String(w.lang).toUpperCase()) : ''].filter(Boolean).join(' \u{2022} ');
    const knapp = annan ? `<span class="lbnot">${esc(T('ANNAN VERSION – UPPDATERA APPEN'))}</span>`
      : full ? `<span class="lbnot">${esc(T('FULL'))}</span>`
        : `<button class="btn amber lbin" data-kod="${esc(w.kod)}" data-van="${van ? 1 : 0}">${esc(T('GÅ IN'))}</button>`;
    d.innerHTML = `<div class="lbtxt"><div class="lbnamn" dir="auto">\u{1F7E2} ${van ? '\u{1F91D} ' : ''}${esc(String(w.varld || w.vard || w.kod).toUpperCase())}</div><div class="lbinfo" dir="auto">${info}</div></div>${knapp}`;
    return d;
  }
  function ritaLista() {
    const l = $('#lblista'), r = senast;
    if (!l) return;
    $('#lbrad').textContent = raknarText(r) || (r === null ? '…' : T('INGEN ANSLUTNING – FÖRSÖK IGEN SENARE'));
    l.textContent = '';
    if (!r?.ok) return;
    const varldar = (r.varldar || []).filter((w) => !w.min);
    const vanEgna = (r.vanner || []).map((x) => ({ kod: x.kod, vard: x.namn, varld: T('{0}S VÄRLD').replace('{0}', String(x.namn || '').toUpperCase()), spelare: 1, max: 8 }));
    $('#lbvrub').textContent = varldar.length || vanEgna.length ? 'PÅGÅENDE VÄRLDAR' : '';
    for (const w of vanEgna) l.appendChild(rad(w, true));
    for (const w of varldar) l.appendChild(rad(w, w.van));
    if (!varldar.length && !vanEgna.length) {   // den tomma lobbyn (u3)
      const d = document.createElement('div');
      d.className = 'lbtom';
      d.innerHTML = `<div class="tagline">${esc(T('INGEN VÄRLD ÄR ÖPPEN JUST NU'))}</div>
        <button class="btn amber" data-lbtom="1">${esc(T('\u{1F30D} ÖPPNA EN PUBLIK VÄRLD – AI SPELAR RESTEN'))}</button>
        <button class="btn" data-lbbjud="1">${esc(T('\u{1F4E8} BJUD IN EN KOMPIS'))}</button>`;
      l.appendChild(d);
    }
  }
  let lbTimer = null;
  async function uppdatera() {
    const r = await post('/varldar', {});
    senast = r?.ok ? r : (senast?.ok ? senast : { ok: false });
    ritaLista();
    ritaRaknare();
  }
  function oppna() {
    const ov = bygg();
    $('#menu')?.classList.remove('show');
    $('#lbsvar').textContent = '';
    $('#lbnamn').value = namn();
    visaForm(false);
    ov.classList.add('show');
    stat('lobby_oppnad');
    ritaLista();
    uppdatera();
    clearInterval(lbTimer);
    lbTimer = setInterval(() => { if (syns(ov) && document.visibilityState === 'visible') uppdatera(); else if (!syns(ov)) clearInterval(lbTimer); }, 15000);
  }

  // ---------- värden: öppna världen och pulsa ----------
  let min = null;   // { kod, publik }
  const kodNu = () => { const k = ($('#qrcodeTxt')?.textContent || '').trim().toUpperCase(); return /^[A-Z0-9]{4}$/.test(k) ? k : null; };
  async function vardVakt() {
    const s = S();
    const kod = s?.hosting && s.mode === 'player' ? kodNu() : null;
    if (min && min.kod !== kod) { post('/varld/stang', { kod: min.kod }); min = null; }   // tillbaka i menyn eller nytt rum
    if (!kod) return;
    const spelare = Math.max(1, (s.players || []).filter((p) => !p.offline).length);
    const ar = Math.floor((s.solo?.clock?.day || 0) / 120) + 1;
    if (!min) {
      const val = nastaVarld || { publik: false, varld: '' };   // webbens SKAPA RUM utan lobbyn: bara med kod
      nastaVarld = null;
      const r = await post('/varld/oppna', { kod, namn: s.me?.name || namn(), varld: val.varld || forslag(), publik: val.publik, max: 8, ver: ver(), lang: lang() });
      if (r?.ok) { min = { kod, publik: val.publik, t: 0 }; if (val.publik) stat('varld_publik'); }
      return;
    }
    if (Date.now() - min.t > 55000) { min.t = Date.now(); post('/varld/puls', { kod, spelare, ar, max: 8 }); }
  }

  function koppla() {
    const join = $('#btnJoin');
    if (!join || !$('#join') || !window.__vanner) return setTimeout(koppla, 300);
    // SPELA MED KOMPISAR öppnar lobbyn (före webbspelets egen lyssnare)
    join.addEventListener('click', (e) => { e.stopImmediatePropagation(); e.preventDefault(); oppna(); }, true);
    // webbens ruta: TILLBAKA går till lobbyn
    $('#btnJoinBack')?.addEventListener('click', (e) => { e.stopImmediatePropagation(); $('#join').classList.remove('show'); oppna(); }, true);
    // kompisens notis «rum ABCD» eller länken ?room= går förbi lobbyn som förut (webbens ruta)
    setInterval(vardVakt, 5000);
    setInterval(pinga, 90000);
    setTimeout(pinga, 2500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(pinga, 800); });
    new MutationObserver(() => { if (syns($('#menu'))) ritaRaknare(); }).observe($('#menu'), { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', koppla); else koppla();
  window.__lobby = { oppna, uppdatera, las: () => senast, min: () => min, spelaNu, puls: () => { if (min) min.t = 0; return vardVakt(); }, pinga };   // (testerna)
})();
