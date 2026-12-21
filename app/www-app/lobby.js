// LOBBYN (Carl 12-17: «en lista över pågående matcher … antal online på startsidan … publika rundor med kod … vänner
// som syns»; 12-19: «fortsätt, har vi fått ut lobbyn?», och på kvällen «bygg allt vi har sagt»). Lobbyrapporten:
// u1 räknaren, u2 listan, u3 den tomma lobbyn, u4 skapa värld (spelare, fart, AI), u5 världens kort, u6 vännerna,
// s1 Kvällens krig, s2 SPELA NU, s5 titta på en full värld, p1 mätningen, a1/a2 animationerna. Bara i appen.
// Spelet i världen (snabbmeddelanden, värden borta, topplistan, utkastning) ligger i varlden.js.
// Rummen går fortfarande över PeerJS (webbspelets SKAPA RUM / GÅ MED, fyra teckens kod). Vänservern
// (imperium.8bitcat.io, server/src/index.js) vet bara att en värld finns:
//   • Värden: när rummet är öppet → /varld/oppna (publik eller bara med kod, max, fart, AI, Kvällens krig), sedan
//     /varld/puls en gång i minuten med antal spelare, spelår och spelarna med sina länder. Slutar pulsen försvinner
//     världen efter 3 min.
//   • SPELA MED KOMPISAR i startmenyn öppnar lobbyn i stället för webbens ruta. GÅ IN fyller i webbens ruta (namn + kod)
//     och trycker GÅ MED I RUMMET.
//   • Räknaren och vännernas läge: /online med appens vän-id och nyckel var 90:e sekund när appen syns (servern sparar
//     sha256(vid) i ett dygn för räknaren, och på spelaren var man är så att vännerna ser det).
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const G = () => window.__imperium?.globe;
  const T = (s) => (window.__t ? window.__t(s) : s);
  const stat = (h, f) => { try { if (window.stats8?.h) window.stats8.h(h, f); else window.__imperiumStat?.(h); } catch { /* ingen statistik */ } };   // p1: mätningen
  const SERVER = (() => { try { const q = new URLSearchParams(location.search).get('vanserver'); if (q) return q.replace(/\/+$/, ''); } catch { /* */ } return 'https://imperium.8bitcat.io'; })();
  const NAMN = 'imperium.app.namn', VAL = 'imperium.app.lobbyval';
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* */ } return null; };
  const syns = (el) => !!el && el.classList.contains('show');
  const nyckel = () => { const v = window.__vanner?.las?.() || {}; let h = ''; try { h = JSON.parse(localStorage.getItem('imperium.app.van') || '{}').hemlig || ''; } catch { /* */ } return { vid: v.vid || '', hemlig: h }; };
  const ver = () => (/(\d+\.\d+(?:\.\d+)?)/.exec($('#menuversion')?.textContent || '') || [])[1] || '';
  const lang = () => window.IM_LANG || 'sv';
  const tz = () => -new Date().getTimezoneOffset();
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // landets namn på spelarens språk (Intl, ur spelets egen kodlista – kartan är inte laddad i menyn) och flaggan
  let NAMN_MOD = null;
  try { import(new URL('js/names.js', document.baseURI).href).then((m) => { NAMN_MOD = m; }).catch(() => {}); } catch { /* */ }
  let dn = null;
  const landNamn = (id) => {
    if (!id) return '';
    const a2 = NAMN_MOD?.alpha2?.(id);
    try { if (a2) { dn ||= new Intl.DisplayNames([lang(), 'en'], { type: 'region' }); const n = dn.of(a2); if (n && n !== a2) return n.toUpperCase(); } } catch { /* */ }
    return String(G()?.getCountry?.(id)?.name || id).toUpperCase();
  };
  const flagga = (id) => { try { return NAMN_MOD?.flagEmoji?.(id) || ''; } catch { return ''; } };
  const upp = (s) => String(s || '').toUpperCase();

  async function post(vag, data, medNyckel = true) {
    try {
      const r = await fetch(SERVER + vag, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...(medNyckel ? nyckel() : {}), ...data }) });
      return await r.json().catch(() => null);
    } catch { return null; }
  }

  // ---------- räknaren (u1, a1) ----------
  let senast = null;   // senaste svaret från /varldar eller /online
  function raknarText(r) {
    if (!r?.ok) return '';
    if ((r.online || 0) < 3) return `\u{1F465} ${r.idag || 1} ${T('SPELADE I DAG')}`;
    return `\u{1F7E2} ${r.online} ${T('ONLINE')} \u{2022} ${r.spelar || 0} ${T('SPELAR')} \u{2022} ${r.antal || 0} ${T('VÄRLDAR')}`;
  }
  let forraMarke = 0;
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
    // märket på SPELA MED KOMPISAR: vänner som är inne just nu (a2: studsar när det blir fler)
    const join = $('#btnJoin');
    if (join) {
      const n = (senast?.vanlage || []).filter((v) => v.on).length || ((senast?.varldar || []).filter((w) => w.van).length + (senast?.vanner || []).length);
      let m = $('#lbmarke');
      if (n && !m) { m = document.createElement('span'); m.id = 'lbmarke'; join.appendChild(m); }
      if (m) {
        m.textContent = n ? `\u{1F91D} ${n} ${T('INNE')}` : '';
        m.style.display = n ? '' : 'none';
        if (n > forraMarke) { m.classList.remove('studs'); void m.offsetWidth; m.classList.add('studs'); }
      }
      forraMarke = n;
    }
  }
  async function pinga() {
    if (document.visibilityState !== 'visible' || !nyckel().vid) return;
    const s = S(), iSpel = s?.mode === 'player' || s?.mode === 'solo';
    const i = iSpel ? 'spel' : (syns($('#applobby')) ? 'lobby' : 'meny');
    const kod = s?.mode === 'player' && !s?.me?.spec ? kodNu() || '' : '';
    const r = await post('/online', { var: i, kod, land: kod ? s?.me?.home || '' : '' });
    if (r?.ok) senast = { ...(senast || {}), ...r };
    // i menyn: listan också (vännernas märke och läge)
    if (syns($('#menu'))) { const l = await post('/varldar', { tz: tz() }); if (l?.ok) senast = l; }
    ritaRaknare();
  }

  // ---------- lobbyn (u2–u6, s1, s2, s5) ----------
  const namn = () => ($('#lbnamn')?.value || ls(NAMN) || $('#joinname')?.value || '').trim().slice(0, 12);
  const val = (() => { try { return { publik: true, max: 8, fart: 'normal', ai: 'erovrar', ...JSON.parse(ls(VAL) || '{}') }; } catch { return { publik: true, max: 8, fart: 'normal', ai: 'erovrar' }; } })();
  const sparaVal = () => ls(VAL, JSON.stringify(val));
  let flik = 'varldar';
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
      <div id="lbkvall"></div>
      <button id="lbnu" class="btn amber"></button>
      <div class="lbrad2"><button id="lbskapa" class="btn"></button></div>
      <div id="lbform" style="display:none">
        <label id="lbvarldrub"></label>
        <input id="lbvarld" class="field" maxlength="24" autocomplete="off" spellcheck="false">
        <div class="lbval"><button id="lballa" class="btn"></button><button id="lbkod" class="btn"></button></div>
        <div id="lbvalinfo" class="qrhow"></div>
        <label id="lbmaxrub"></label>
        <div class="lbval lbsteg" id="lbmax"></div>
        <label id="lbfartrub"></label>
        <div class="lbval lbsteg" id="lbfart"></div>
        <label id="lbairub"></label>
        <div class="lbval lbsteg" id="lbai"></div>
        <div id="lbextra"></div>
        <button id="lbstarta" class="btn amber"></button>
      </div>
      <div class="lbkodrad"><input id="lbkodin" class="field" maxlength="4" placeholder="ABCD" autocapitalize="characters" autocomplete="off" spellcheck="false" dir="ltr"><button id="lbgo" class="btn amber"></button></div>
      <div id="lbsvar" class="err"></div>
      <div class="lbflikar"><button id="lbflikv" class="btn"></button><button id="lbvanner" class="btn"></button><button id="lbmina" class="btn"></button></div>
      <div id="lbvrub" class="tagline"></div>
      <div id="lblista"></div>
      <div id="lbvanlista" style="display:none"></div>
      <div id="lbminalista" style="display:none"></div>
      <button id="lbtillbaka" class="btn"></button>
    </div>
    <div id="lbkort" class="lbkort"></div>`;
    document.body.appendChild(ov);
    ov.querySelector('.logo').textContent = '\u{1F30D} SPELA MED ANDRA';
    $('#lbnamnrub', ov).textContent = 'DITT NAMN';
    $('#lbnamn', ov).placeholder = 'NAMN';
    $('#lbnu', ov).textContent = '\u{26A1} SPELA NU';
    $('#lbskapa', ov).textContent = '\u{1F3F0} SKAPA VÄRLD';
    $('#lbflikv', ov).textContent = '\u{1F30D} VÄRLDAR';
    $('#lbvanner', ov).textContent = '\u{1F91D} VÄNNER';
    $('#lbmina', ov).textContent = '\u{1F3F0} MINA';
    $('#lbvarldrub', ov).textContent = 'VÄRLDENS NAMN';
    $('#lballa', ov).textContent = '\u{1F30D} ALLA';
    $('#lbkod', ov).textContent = '\u{1F511} BARA MED KOD';
    $('#lbmaxrub', ov).textContent = 'SPELARE';
    $('#lbfartrub', ov).textContent = 'FART';
    $('#lbairub', ov).textContent = 'TOMMA LÄNDER';
    $('#lbstarta', ov).textContent = '\u{1F3F0} ÖPPNA VÄRLDEN';
    $('#lbgo', ov).textContent = 'GÅ MED';
    $('#lbtillbaka', ov).textContent = 'TILLBAKA';
    $('#lbnamn', ov).value = namn();
    $('#lbnamn', ov).addEventListener('change', () => ls(NAMN, namn()));
    $('#lbtillbaka', ov).addEventListener('click', () => { ov.classList.remove('show'); $('#menu')?.classList.add('show'); });
    $('#lbflikv', ov).addEventListener('click', () => visaFlik('varldar'));
    $('#lbvanner', ov).addEventListener('click', () => visaFlik('vanner'));
    $('#lbmina', ov).addEventListener('click', () => visaFlik('mina'));
    $('#lbskapa', ov).addEventListener('click', () => visaForm(!syns2($('#lbform', ov))));
    $('#lballa', ov).addEventListener('click', () => valj({ publik: true }));
    $('#lbkod', ov).addEventListener('click', () => valj({ publik: false }));
    $('#lbstarta', ov).addEventListener('click', () => skapa($('#lbvarld', ov).value, val.publik));
    $('#lbnu', ov).addEventListener('click', spelaNu);
    const go = () => ga($('#lbkodin', ov).value);
    $('#lbgo', ov).addEventListener('click', go);
    $('#lbkodin', ov).addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    // stegen i formuläret: spelare, fart, tomma länder (u4)
    const steg = (el, nyckel, lista) => {
      el.innerHTML = lista.map(([v, t]) => `<button class="btn" data-v="${v}">${esc(T(t))}</button>`).join('');
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; valj({ [nyckel]: nyckel === 'max' ? +b.dataset.v : b.dataset.v }); });
    };
    steg($('#lbmax', ov), 'max', [[2, '2'], [4, '4'], [6, '6'], [8, '8']]);
    steg($('#lbfart', ov), 'fart', [['lugn', '\u{1F422} LUGN'], ['normal', 'NORMAL'], ['snabb', '\u{26A1} SNABB']]);
    steg($('#lbai', ov), 'ai', [['erovrar', '\u{2694}\u{FE0F} AI ERÖVRAR'], ['still', '\u{1F54A}\u{FE0F} AI STÅR STILL']]);
    $('#lblista', ov).addEventListener('click', (e) => {
      const b = e.target.closest('[data-kod]');
      if (b) { ga(b.dataset.kod, b.dataset.van === '1' ? 'van' : 'lista', { spec: b.dataset.spec === '1' }); return; }
      if (e.target.closest('[data-lbtom]')) { skapa('', true); return; }
      if (e.target.closest('[data-lbbjud]')) { window.__vanner?.delaKod?.(); return; }
      const r = e.target.closest('[data-kort]');
      if (r) visaKort(r.dataset.kort);
    });
    $('#lbvanlista', ov).addEventListener('click', vanKlick);
    $('#lbkvall', ov).addEventListener('click', kvallKlick);
    $('#lbkort', ov).addEventListener('click', kortKlick);
    return ov;
  }
  const syns2 = (el) => el && el.style.display !== 'none';
  const forslag = () => { const n = namn(); return n ? T('{0}S VÄRLD').replace('{0}', n.toUpperCase()) : T('NY VÄRLD'); };
  function visaForm(pa) {
    const f = $('#lbform');
    f.style.display = pa ? '' : 'none';
    if (pa && !$('#lbvarld').value) $('#lbvarld').value = forslag();
    valj({});
    if (pa) stat('skapa_oppnad');
  }
  function valj(andring) {
    Object.assign(val, andring);
    sparaVal();
    $('#lballa').classList.toggle('amber', !!val.publik);
    $('#lbkod').classList.toggle('amber', !val.publik);
    for (const [id, v] of [['#lbmax', val.max], ['#lbfart', val.fart], ['#lbai', val.ai]]) {
      for (const b of $(id).querySelectorAll('[data-v]')) b.classList.toggle('amber', String(b.dataset.v) === String(v));
    }
    $('#lbvalinfo').textContent = val.publik ? 'VÄRLDEN SYNS I LISTAN – ALLA KAN GÅ IN. TOMMA LÄNDER SPELAS AV AI.' : 'VÄRLDEN SYNS INTE I LISTAN – BARA DE SOM FÅR KODEN KAN GÅ IN.';
    window.__lobbyExtra?.ritaForm?.($('#lbextra'), val);   // (egen server, lobby-server.js)
  }
  function kravNamn() {
    const n = namn();
    if (n) { ls(NAMN, n); return n; }
    $('#lbsvar').textContent = 'SKRIV DITT NAMN';
    $('#lbnamn').focus();
    return null;
  }

  // webbens ruta gör jobbet: namnet och koden fylls i, och dess knappar trycks
  let nastaVarld = null;   // { publik, varld, max, fart, ai, kvall } – läses när rummet har öppnats
  let inne = null;         // { kod, publik, varld, mal } – världen jag är på väg in i (a3, Game Center)
  function skapa(varld, publik, extra = {}) {
    const n = kravNamn();
    if (!n) return;
    const max = extra.max || val.max || 8;
    nastaVarld = { publik: !!publik, varld: String(varld || '').trim().slice(0, 24) || forslag(), max, fart: extra.fart || val.fart, ai: extra.ai || val.ai, kvall: !!extra.kvall };
    inne = { publik: !!publik, varld: nastaVarld.varld };
    window.__imperiumRoomOpts = { max, fart: nastaVarld.fart, ai: nastaVarld.ai };
    stat('varld_skapad', { plats: extra.kvall ? 'kvall' : publik ? 'publik' : 'kod', max, fart: nastaVarld.fart, ai: nastaVarld.ai });
    $('#applobby').classList.remove('show');
    $('#join')?.classList.add('show');
    $('#joinname').value = n;
    $('#btnCreate')?.click();
  }
  function ga(kod, varifran = 'kod', o = {}) {
    const n = kravNamn();
    const k = String(kod || '').trim().toUpperCase();
    if (!n) return;
    if (!/^[A-Z0-9]{4}$/.test(k)) { $('#lbsvar').textContent = 'KODEN ÄR 4 TECKEN'; return; }
    const w = (senast?.varldar || []).find((x) => x.kod === k);
    inne = { kod: k, publik: !!w, varld: w?.varld || '', mal: o.mal || null, vanLand: o.vanLand || vanLandI(w) };
    window.__imperiumJoinSpec = !!o.spec;
    stat(o.spec ? 'varld_titta' : 'varld_inne', { plats: varifran });
    $('#lbkort')?.classList.remove('show');
    $('#applobby').classList.remove('show');
    $('#join')?.classList.add('show');
    $('#joinname').value = n;
    $('#joincode').value = k;
    $('#btnJoinGo')?.click();
  }
  // SPELA NU (s2): den värld som passar bäst – Kvällens krig, vänner, samma version, plats kvar, samma språk, flest spelare
  function spelaNu() {
    if (!kravNamn()) return;
    const v = ver();
    const ok = (senast?.varldar || []).filter((w) => !w.min && (!v || !w.ver || w.ver === v) && w.spelare < w.max);
    ok.sort((a, b) => (!!b.kvall - !!a.kvall) || (b.van - a.van) || ((b.lang === lang()) - (a.lang === lang())) || (b.spelare - a.spelare));
    stat('spela_nu', { plats: ok[0] ? 'gick_in' : 'skapade' });
    if (ok[0]) ga(ok[0].kod, 'spela_nu'); else skapa('', true);
  }

  // ---------- listan med världar (u2, u3, s5) ----------
  const fartText = { lugn: '\u{1F422} LUGN', snabb: '\u{26A1} SNABB' };
  const vanNamn = () => new Set((senast?.vanlage || []).map((v) => upp(v.namn)).filter(Boolean));
  function vanLandI(w) {
    if (!w) return null;
    const fran = (senast?.vanlage || []).find((v) => v.kod === w.kod && v.land);
    if (fran) return fran.land;
    const vn = vanNamn();
    return (w.lista || []).find(([n, l]) => l && vn.has(upp(n)))?.[1] || null;
  }
  // lobbyfanan (p4): emblem i en färg, «varg:c0392b» → en liten ruta före namnet
  const EMBLEM = { varg: '\u{1F43A}', orn: '\u{1F985}', lejon: '\u{1F981}', drake: '\u{1F409}', krona: '\u{1F451}', svard: '\u{2694}\u{FE0F}', stjarna: '\u{2B50}', sol: '\u{2600}\u{FE0F}', skold: '\u{1F6E1}\u{FE0F}', ankare: '\u{2693}' };
  const fanaHtml = (f) => { const m = /^([a-z]{2,10}):([0-9a-f]{6})$/.exec(String(f || '')); return m && EMBLEM[m[1]] ? `<span class="lbfana" style="background:#${m[2]}">${EMBLEM[m[1]]}</span>` : ''; };
  let sett = new Set();   // a2: rader som redan har visats
  function rad(w, van) {
    const v = ver(), annan = v && w.ver && w.ver !== v, full = w.spelare >= w.max;
    const d = document.createElement('div');
    d.className = 'lbv' + (annan ? ' lbgra' : '') + (van ? ' lbvan' : '') + (w.kvall ? ' lbkv' : '') + (sett.size && !sett.has(w.kod) ? ' lbny' : '');
    d.dataset.kort = w.kod;
    const info = [w.vard ? `${T('VÄRD')}: ${esc(upp(w.vard))}` : '', `\u{1F465} ${w.spelare || 1}/${w.max || 8}`,
      w.ar ? `${T('ÅR')} ${w.ar}` : '', fartText[w.fart] ? esc(T(fartText[w.fart])) : '', w.ai === 'still' ? esc(T('\u{1F54A}\u{FE0F} AI STÅR STILL')) : '',
      w.lang ? esc(upp(w.lang)) : '', w.seger ? `\u{1F3C6} ${esc(T('VUNNEN'))}` : ''].filter(Boolean).join(' \u{2022} ');
    const knapp = annan ? `<span class="lbnot">${esc(T('ANNAN VERSION – UPPDATERA APPEN'))}</span>`
      : full ? `<button class="btn lbin" data-kod="${esc(w.kod)}" data-spec="1">${esc(T('\u{1F441} TITTA'))}</button>`
        : `<button class="btn amber lbin" data-kod="${esc(w.kod)}" data-van="${van ? 1 : 0}">${esc(T('GÅ IN'))}</button>`;
    const titel = w.kvall ? T('\u{2694}\u{FE0F} KVÄLLENS KRIG') : upp(w.varld || w.vard || w.kod);
    d.innerHTML = `<div class="lbtxt"><div class="lbnamn" dir="auto">\u{1F7E2} ${van ? '\u{1F91D} ' : ''}${fanaHtml(w.fana)}${esc(titel)}</div><div class="lbinfo" dir="auto">${info}</div></div>${knapp}`;
    return d;
  }
  function ritaLista() {
    const l = $('#lblista'), r = senast;
    if (!l) return;
    $('#lbrad').textContent = raknarText(r) || (r === null ? '…' : T('INGEN ANSLUTNING – FÖRSÖK IGEN SENARE'));
    l.textContent = '';
    ritaKvall();
    ritaVanner();
    if (!r?.ok) return;
    const varldar = (r.varldar || []).filter((w) => !w.min);
    const vn = vanNamn();
    const vanEgna = (r.vanner || []).map((x) => ({ kod: x.kod, vard: x.namn, varld: T('{0}S VÄRLD').replace('{0}', upp(x.namn)), spelare: 1, max: 8 }));
    $('#lbvrub').textContent = flik === 'varldar' && (varldar.length || vanEgna.length) ? 'PÅGÅENDE VÄRLDAR' : '';
    for (const w of vanEgna) l.appendChild(rad(w, true));
    for (const w of varldar) l.appendChild(rad(w, w.van || (w.lista || []).some(([n]) => vn.has(upp(n)))));
    if (!varldar.length && !vanEgna.length) {   // den tomma lobbyn (u3)
      const d = document.createElement('div');
      d.className = 'lbtom';
      d.innerHTML = `<div class="tagline">${esc(T('INGEN VÄRLD ÄR ÖPPEN JUST NU'))}</div>
        <button class="btn amber" data-lbtom="1">${esc(T('\u{1F30D} ÖPPNA EN PUBLIK VÄRLD – AI SPELAR RESTEN'))}</button>
        <button class="btn" data-lbbjud="1">${esc(T('\u{1F4E8} BJUD IN EN KOMPIS'))}</button>`;
      l.appendChild(d);
    }
    sett = new Set([...varldar, ...vanEgna].map((w) => w.kod).concat('-'));
  }
  function visaFlik(f) {
    flik = f;
    $('#lbflikv').classList.toggle('amber', f === 'varldar');
    $('#lbvanner').classList.toggle('amber', f === 'vanner');
    $('#lbmina').classList.toggle('amber', f === 'mina');
    $('#lblista').style.display = f === 'varldar' ? '' : 'none';
    $('#lbvanlista').style.display = f === 'vanner' ? '' : 'none';
    $('#lbminalista').style.display = f === 'mina' ? '' : 'none';
    if (f === 'vanner') stat('vanner_flik');
    if (f === 'mina') { stat('mina_flik'); window.__lobbyExtra?.ritaMina?.($('#lbminalista')); }
    ritaLista();
  }

  // ---------- världens kort (u5) ----------
  let kortKod = null;
  function narmastLediga(fran, tagna) {
    const g = G(), c0 = g?.getCountry?.(fran)?.centroid;
    if (!c0 || !g?.countries?.length) return null;
    const rad_ = Math.PI / 180;
    let bast = null, bd = Infinity;
    for (const c of g.countries) {
      if (!c?.id || tagna.has(c.id) || !c.centroid || c.id === fran) continue;
      const [lo, la] = c.centroid, dl = (lo - c0[0]) * Math.cos(((la + c0[1]) / 2) * rad_), dd = Math.hypot(dl, la - c0[1]);
      if (dd < bd) { bd = dd; bast = c.id; }
    }
    return bast;
  }
  function visaKort(kod) {
    const w = (senast?.varldar || []).find((x) => x.kod === kod) || (senast?.vanner || []).map((x) => ({ kod: x.kod, vard: x.namn, spelare: 1, max: 8 })).find((x) => x.kod === kod);
    if (!w) return;
    kortKod = kod;
    stat('varld_kort');
    const vn = vanNamn(), v = ver(), annan = v && w.ver && w.ver !== v, full = w.spelare >= w.max;
    const lista = w.lista?.length ? w.lista : [[w.vard || '?', '']];
    const tagna = new Set(lista.map(([, l]) => l).filter(Boolean));
    const vanIn = lista.find(([n, l]) => l && vn.has(upp(n)));
    const mal = vanIn ? narmastLediga(vanIn[1], tagna) : null;
    const spel = lista.map(([n, l, f, k]) => `<div class="lbsp">${vn.has(upp(n)) ? '\u{1F91D}' : '\u{25CF}'} ${fanaHtml(f)}${esc(upp(n))}${k ? ` <b class="lbkoal">\u{1F91D}${esc(k)}</b>` : ''} <span>${l ? `${flagga(l)} ${esc(landNamn(l))}` : esc(T('VÄLJER LAND'))}</span></div>`).join('');
    const info = [`${T('VÄRD')}: ${esc(upp(w.vard))}`, `\u{1F465} ${w.spelare || 1}/${w.max || 8}`, w.ar ? `${T('ÅR')} ${w.ar}` : '',
      esc(T(fartText[w.fart] || 'NORMAL')), esc(T(w.ai === 'still' ? '\u{1F54A}\u{FE0F} AI STÅR STILL' : '\u{2694}\u{FE0F} AI ERÖVRAR')), w.lang ? esc(upp(w.lang)) : ''].filter(Boolean).join(' \u{2022} ');
    const k = $('#lbkort');
    k.dataset.mal = mal || '';
    k.dataset.van = vanIn?.[1] || '';
    k.innerHTML = `<div class="card">
      <div class="logo" style="font-size:12px" dir="auto">\u{1F7E2} ${esc(w.kvall ? T('\u{2694}\u{FE0F} KVÄLLENS KRIG') : upp(w.varld || w.vard || w.kod))}</div>
      <div class="lbinfo" dir="auto">${info}</div>
      <div class="tagline">${esc(T('SPELARNA'))}</div>
      <div class="lbspel">${spel}</div>
      ${koalRad(lista)}
      ${w.seger ? `<div class="lbmal">\u{1F3C6} ${esc(T('VÄRLDEN ÄR VUNNEN AV {0}').replace('{0}', upp(w.seger)))}</div>` : ''}
      ${mal ? `<div class="lbmal">\u{1F4CD} ${esc(T('FÖRSLAG'))}: ${esc(landNamn(mal))} – ${esc(T('NÄRA {0}').replace('{0}', upp(vanIn[0])))}</div>` : ''}
      <div class="lbinfo ${annan ? 'lbfel' : 'lbok'}">${esc(annan ? T('ANNAN VERSION – UPPDATERA APPEN') : T('\u{2713} SAMMA VERSION SOM DIN'))}</div>
      ${annan ? '' : full ? `<button class="btn amber" data-ga="spec">${esc(T('\u{1F441} TITTA'))}</button>`
        : `<button class="btn amber" data-ga="in">${esc(T('GÅ IN'))}</button><button class="btn" data-ga="spec">${esc(T('\u{1F441} TITTA'))}</button>`}
      <button class="btn" data-ga="stang">${esc(T('STÄNG'))}</button>
    </div>`;
    k.classList.add('show');
  }
  // s8: koalitionerna i världen – «🤝 KOALITION 1: ANNA + BO»
  function koalRad(lista) {
    const g = new Map();
    for (const [n, , , k] of lista) if (k) { if (!g.has(k)) g.set(k, []); g.get(k).push(upp(n)); }
    return [...g].filter(([, m]) => m.length > 1).map(([k, m]) => `<div class="lbinfo">\u{1F91D} ${esc(T('KOALITION {0}').replace('{0}', k))}: ${esc(m.join(' + '))}</div>`).join('');
  }
  function kortKlick(e) {
    const k = $('#lbkort');
    if (e.target === k) { k.classList.remove('show'); return; }
    const g = e.target.closest('[data-ga]')?.dataset.ga;
    if (!g) return;
    if (g === 'stang') { k.classList.remove('show'); return; }
    ga(kortKod, 'kort', { spec: g === 'spec', mal: k.dataset.mal || null, vanLand: k.dataset.van || null });
  }

  // ---------- vännerna (u6) ----------
  const sedanText = (t) => {
    if (!t) return T('INTE SEDD ÄN');
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return T('SENAST SEDD {0} MIN SEDAN').replace('{0}', m);
    const h = Math.round(m / 60);
    if (h < 48) return T('SENAST SEDD {0} TIM SEDAN').replace('{0}', h);
    return T('SENAST SEDD {0} DAGAR SEDAN').replace('{0}', Math.round(h / 24));
  };
  let settVan = new Set();
  function ritaVanner() {
    const l = $('#lbvanlista');
    if (!l) return;
    const lage = senast?.vanlage || [];
    const on = lage.filter((v) => v.on).length;
    $('#lbvanner').textContent = `\u{1F91D} ${T('VÄNNER')}${on ? ` (${on})` : ''}`;
    if (flik !== 'vanner') return;
    const rader = lage.map((v) => {
      const var_ = !v.on ? sedanText(v.sedd)
        : v.privat ? T('I EN PRIVAT VÄRLD')
          : v.kod ? (v.land ? T('SPELAR I {0} SOM {1}').replace('{0}', upp(v.varld || v.kod)).replace('{1}', landNamn(v.land) || v.land) : T('I VÄRLDEN {0}').replace('{0}', upp(v.varld || v.kod)))
            : v.var === 'lobby' ? T('I LOBBYN') : v.var === 'spel' ? T('SPELAR SOLO') : T('I MENYN');
      const knapp = v.on && v.kod ? `<button class="btn amber lbin" data-vga="${esc(v.kod)}" data-vland="${esc(v.land || '')}">${esc(T('GÅ IN'))}</button>`
        : v.push ? `<button class="btn lbin" data-fraga="${esc(v.vid)}">${esc(T('\u{1F4E8} FRÅGA'))}</button>`
          : `<span class="lbnot">${esc(T('HAR INTE NOTISER PÅ'))}</span>`;
      const ny = settVan.size && v.on && !settVan.has(v.vid) ? ' lbny' : '';
      return `<div class="lbv${v.on ? ' lbvan' : ' lbav'}${ny}"><div class="lbtxt"><div class="lbnamn" dir="auto">${v.on ? '\u{1F7E2}' : '\u{26AA}'} ${fanaHtml(v.fana)}${esc(upp(v.namn) || '?')}</div><div class="lbinfo" dir="auto">${esc(var_)}</div></div>${knapp}</div>`;
    });
    settVan = new Set(lage.filter((v) => v.on).map((v) => v.vid).concat('-'));
    l.innerHTML = (rader.length ? rader.join('') : `<div class="tagline">${esc(T('DU HAR INGA VÄNNER I SPELET ÄN'))}</div>`)
      + `<button class="btn amber" data-lagg="1">${esc(T('\u{1F91D} LÄGG TILL VÄN'))}</button>`;
  }
  async function vanKlick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.lagg) { window.__vanner?.oppna?.(); return; }
    if (b.dataset.vga) { ga(b.dataset.vga, 'van', { vanLand: b.dataset.vland || null }); return; }
    if (b.dataset.fraga) {
      b.disabled = true;
      const r = await post('/fraga', { med: b.dataset.fraga, namn: namn() });
      stat('van_fraga', { ok: r?.skickad ? 1 : 0 });
      b.textContent = r?.skickad ? T('\u{2713} FRÅGAD') : r?.redan ? T('REDAN FRÅGAD') : T('GICK INTE');
    }
  }

  // ---------- Kvällens krig (s1) ----------
  const tidKvar = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? T('OM {0} TIM {1} MIN').replace('{0}', Math.floor(m / 60)).replace('{1}', m % 60) : T('OM {0} MIN').replace('{0}', m); };
  function ritaKvall() {
    const el = $('#lbkvall'), k = senast?.kvall;
    if (!el) return;
    if (!k) { el.innerHTML = ''; return; }
    let rub, info, knapp;
    if (k.pagar && k.kod) {
      rub = T('\u{2694}\u{FE0F} KVÄLLENS KRIG PÅGÅR'); info = `\u{1F465} ${k.spelare}/${k.max}`;
      knapp = k.spelare >= k.max ? `<button class="btn" data-kv="titta">${esc(T('\u{1F441} TITTA'))}</button>` : `<button class="btn amber" data-kv="in">${esc(T('GÅ IN'))}</button>`;
    } else if (k.pagar) {
      rub = T('\u{2694}\u{FE0F} KVÄLLENS KRIG BÖRJAR NU'); info = T('{0} HAR SAGT ATT DE KOMMER').replace('{0}', k.kommer);
      knapp = `<button class="btn amber" data-kv="oppna">${esc(T('\u{2694}\u{FE0F} ÖPPNA KVÄLLENS KRIG'))}</button>`;
    } else {
      rub = T('\u{2694}\u{FE0F} KVÄLLENS KRIG KL 20:00'); info = `${tidKvar(k.kvar)}${k.kommer ? ' \u{2022} ' + T('{0} HAR SAGT ATT DE KOMMER').replace('{0}', k.kommer) : ''}`;
      knapp = k.paminn ? `<button class="btn" data-kv="av">${esc(T('\u{2713} DU BLIR PÅMIND'))}</button>` : `<button class="btn amber" data-kv="paminn">${esc(T('\u{1F514} PÅMINN MIG'))}</button>`;
    }
    el.innerHTML = `<div class="lbv lbkv"><div class="lbtxt"><div class="lbnamn" dir="auto">${esc(rub)}</div><div class="lbinfo" dir="auto">${esc(info)}</div></div>${knapp.replace('class="btn', 'class="btn lbin')}</div>`;
  }
  async function kvallKlick(e) {
    const g = e.target.closest('[data-kv]')?.dataset.kv, k = senast?.kvall;
    if (!g || !k) return;
    if (g === 'in' || g === 'titta') { ga(k.kod, 'kvall', { spec: g === 'titta' }); return; }
    if (g === 'oppna') { skapa(T('KVÄLLENS KRIG'), true, { kvall: true, max: 12, fart: 'normal', ai: 'erovrar' }); return; }
    if (g === 'paminn' || g === 'av') {
      if (g === 'paminn') window.__vanner?.bjudIn?.();   // (frågar om notiser om spelaren inte har sagt ja än)
      const r = await post('/kvall/paminn', { tz: tz(), pa: g === 'paminn' });
      if (r?.ok) { senast = { ...(senast || {}), kvall: r.kvall }; ritaKvall(); }
      stat('kvall_paminn', { pa: g === 'paminn' ? 1 : 0 });
    }
  }

  let lbTimer = null;
  async function uppdatera() {
    const r = await post('/varldar', { tz: tz() });
    senast = r?.ok ? r : (senast?.ok ? senast : { ok: false });
    ritaLista();
    ritaRaknare();
  }
  function oppna(o = {}) {
    const ov = bygg();
    $('#menu')?.classList.remove('show');
    $('#lbsvar').textContent = o.svar || '';
    $('#lbnamn').value = namn();
    visaForm(false);
    visaFlik(o.flik || 'varldar');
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
  // [namn, land, fana?, koalition?] – s8: koalitionens nummer i världen (1, 2 …) sist, fanan '' om den saknas
  const spelarLista = () => (S()?.players || []).filter((p) => !p.spec).slice(0, 12).map((p) => {
    const r = [String(p.name || '').slice(0, 16), p.home || ''], nr = (p.koal && window.__imperium?.koal?.nr?.(p.koal)) || 0;
    if (p.fana || nr) r.push(p.fana || '');
    if (nr) r.push(nr);
    return r;
  });
  const segerText = () => (S()?.roomSeger?.m || []).map((m) => String(m.namn || '').slice(0, 16)).join(' + ').slice(0, 40);
  async function vardVakt() {
    const s = S();
    const kod = s?.hosting && s.mode === 'player' ? kodNu() : null;
    if (min && min.kod !== kod) { post('/varld/stang', { kod: min.kod }); min = null; }   // tillbaka i menyn eller nytt rum
    if (!kod) return;
    const spelare = Math.max(1, (s.players || []).filter((p) => !p.offline && !p.spec).length);
    const ar = Math.floor((s.solo?.clock?.day || 0) / 120) + 1;
    if (!min) {
      if (oppnar) return;   // (ett långsamt svar: nästa varv får inte anmäla världen en gång till, då utan namn och som privat)
      oppnar = true;
      try { await oppnaVarld(s, kod); } finally { oppnar = false; }
      return;
    }
    if (Date.now() - min.t > 55000) { min.t = Date.now(); post('/varld/puls', { kod, spelare, ar, max: min.max, lista: spelarLista(), seger: segerText() || undefined }); }
  }
  let oppnar = false;
  async function oppnaVarld(s, kod) {
    const v = nastaVarld || { publik: false, varld: '' };   // webbens SKAPA RUM utan lobbyn: bara med kod
    nastaVarld = null;
    const data = { kod, namn: s.me?.name || namn(), varld: v.varld || forslag(), publik: v.publik, max: v.max || 8, fart: v.fart || 'normal', ai: v.ai || 'erovrar', ver: ver(), lang: lang() };
    let r = await post('/varld/oppna', v.kvall ? { ...data, kvall: true, tz: tz(), max: v.max || 12 } : data);
    if (v.kvall && r && !r.ok) {
      // någon hann före: världen blir en vanlig publik värld (kvällens riktiga syns först i listan)
      r = await post('/varld/oppna', { ...data, varld: T('KVÄLLENS KRIG') + ' II', publik: true });
      window.__appBelon?.meddela?.(T('KVÄLLENS KRIG HADE REDAN ÖPPNATS – DIN VÄRLD SYNS OCKSÅ I LISTAN'), 6000);
    }
    if (r?.ok) { min = { kod, publik: v.publik || v.kvall, t: 0, max: v.max || 8 }; if (min.publik) stat('varld_publik'); if (inne) Object.assign(inne, { kod, publik: min.publik }); }
    else if (!r) nastaVarld = v;   // (ingen kontakt: försök igen nästa varv med samma val)
  }

  // ---------- in i världen: kameran till vännernas land (a3) och förslaget ----------
  window.addEventListener('imperium-room', (e) => {
    const h = e.detail?.hand;
    if (h === 'full') { oppna({ svar: T('VÄRLDEN ÄR FULL – DU KAN TITTA I STÄLLET') }); visaKort(e.detail.kod); return; }
    if (h !== 'inne' || e.detail.resume) return;
    const mal = inne?.mal, van = inne?.vanLand;
    if (!mal && !van) return;
    const flyg = (n = 0) => {
      const g = G(), c = g?.getCountry?.(mal || van);
      if (!c || !g.animateTo) { if (n < 40) setTimeout(() => flyg(n + 1), 400); return; }
      g.autoRotate = false;
      g.animateTo(c.centroid, 3.2, 1800, () => { if (mal && !e.detail.spec && !S()?.me?.home) { g.select?.(c.id); g.onSelect?.(c); } });
    };
    setTimeout(flyg, 900);
  });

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
  window.__lobby = {
    oppna, uppdatera, las: () => senast, landNamn, flagga, min: () => min, spelaNu, pinga, visaKort, post, nyckel, namn, inne: () => inne,
    ga, skapa, kravNamn, visaFlik, fanaHtml, EMBLEM, flik: () => flik, svar: (t) => { const e = $('#lbsvar'); if (e) e.textContent = t || ''; },
    // (lobby-server.js: världen som öppnas ur molnet registreras med sitt namn och sina regler)
    nasta: (v) => { nastaVarld = v; inne = { publik: !!v?.publik, varld: v?.varld || '' }; },
    puls: () => { if (min) min.t = 0; return vardVakt(); },
    publik: () => !!(min?.publik || inne?.publik),
  };   // (testerna, varlden.js, gamecenter.js)
})();
