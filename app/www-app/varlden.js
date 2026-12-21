// SPELET I VÄRLDEN (lobbyrapporten 12-19, Carl: «bygg allt vi har sagt»). Bara i appen, bara när man spelar med andra.
//   s4 SNABBMEDDELANDEN: 💬 nere till höger – tolv färdiga fraser med ikon, ingen fri text, så inget behöver modereras.
//      Värden skickar vidare (main.js t === 'app'), och lappen syns hos alla i avsändarens färg.
//   m6 VÄRDEN ÄR BORTA: main.js ansluter igen av sig själv i 5 minuter; här visas raden «⏸ CARL ÄR BORTA – VÄRLDEN
//      VÄNTAR 4:32», och kommer världen inte tillbaka visas topplistan och TILL MENYN.
//   s5 ÅSKÅDARE: raden «👁 DU TITTAR» med LÄMNA.
//   a4 NY SPELARE: «👋 ANNA KOM IN I VÄRLDEN» och «🚩 ANNA GICK IN SOM NORGE».
//   u5/m3 RUMMETS RUTA (tryck på RUM-koden): spelarna och deras länder, KASTA UT för värden, vännerna som är online med
//      SKICKA NOTIS, och s6 🏆 VÄRLDENS TOPPLISTA (flest länder, rikast, längst fred).
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const G = () => window.__imperium?.globe;
  const T = (s) => (window.__t ? window.__t(s) : s);
  const stat = (h, f) => { try { window.stats8?.h?.(h, f); } catch { /* */ } };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const upp = (s) => String(s || '').toUpperCase();
  const landNamn = (id) => (id ? (window.__lobby?.landNamn?.(id) || upp(G()?.getCountry?.(id)?.name || id)) : '');
  const iVarld = () => S()?.mode === 'player';
  const jag = () => S()?.me || {};

  // ---------- lapparna överst ----------
  function lapp(html, farg) {
    let box = $('#vbslips');
    if (!box) { box = document.createElement('div'); box.id = 'vbslips'; document.body.appendChild(box); }
    const d = document.createElement('div');
    d.className = 'vbslip';
    if (farg) d.style.borderColor = farg;
    d.innerHTML = html;
    box.appendChild(d);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { d.classList.add('ut'); setTimeout(() => d.remove(), 500); }, 4200);
  }

  // ---------- s4 snabbmeddelanden ----------
  const FRASER = [
    ['hej', '\u{1F44B}', 'HEJ!'], ['allians', '\u{1F91D}', 'ALLIANS?'], ['fred', '\u{1F54A}\u{FE0F}', 'FRED?'], ['anfall', '\u{2694}\u{FE0F}', 'ANFALL!'],
    ['hjalp', '\u{1F198}', 'HJÄLP!'], ['bra', '\u{1F44D}', 'BRA SPELAT!'], ['tack', '\u{1F64F}', 'TACK!'], ['gg', '\u{1F3C6}', 'GG!'],
    ['haha', '\u{1F602}', 'HAHA'], ['oj', '\u{1F631}', 'OJ!'], ['vanta', '\u{23F3}', 'VÄNTA'], ['nej', '\u{270B}', 'NEJ TACK'],
  ];
  const fras = (id) => FRASER.find((f) => f[0] === id);
  function byggSnabb() {
    if ($('#vbsnabb')) return;
    const b = document.createElement('button');
    b.id = 'vbsnabb';
    b.className = 'btn';
    b.textContent = '\u{1F4AC}';
    b.setAttribute('aria-label', T('SNABBMEDDELANDEN'));
    const p = document.createElement('div');
    p.id = 'vbpalett';
    p.innerHTML = FRASER.map(([id, ik, t]) => `<button class="btn" data-fras="${id}">${ik} ${esc(T(t))}</button>`).join('');
    b.addEventListener('click', () => p.classList.toggle('show'));
    p.addEventListener('click', (e) => {
      const id = e.target.closest('[data-fras]')?.dataset.fras;
      if (!id) return;
      p.classList.remove('show');
      window.__imperium?.roomSend?.('app', { k: 'snabb', v: id });
      stat('snabb', { fras: id });
    });
    document.body.append(b, p);
  }
  window.addEventListener('imperium-app', (e) => {
    const d = e.detail || {};
    if (d.k !== 'snabb') return;
    const f = fras(d.v);
    if (!f) return;
    e.preventDefault();   // (main.js visar då ingen egen rad)
    lapp(`<b style="color:${esc(/^#[0-9a-f]{6}$/i.test(d.color) ? d.color : '#ffb02e')}">${esc(upp(d.name))}</b> ${f[1]} ${esc(T(f[2]))}`, d.color);
  });

  // ---------- m6 värden är borta, s5 åskådare ----------
  let borta = null, bortaT = null;
  function rad(id) {
    let el = $('#' + id);
    if (!el) { el = document.createElement('div'); el.id = id; el.className = 'vbrad'; document.body.appendChild(el); }
    return el;
  }
  function ritaBorta() {
    const el = rad('vbborta');
    if (!borta) { el.classList.remove('show'); clearInterval(bortaT); return; }
    const kvar = Math.max(0, borta.t0 + borta.ms - Date.now()), m = Math.floor(kvar / 60000), s = Math.floor((kvar % 60000) / 1000);
    el.innerHTML = `\u{23F8} ${esc(T('{0} ÄR BORTA – VÄRLDEN VÄNTAR').replace('{0}', upp(borta.vard)))} ${m}:${String(s).padStart(2, '0')}`;
    el.classList.add('show');
  }
  window.addEventListener('imperium-room', (e) => {
    const d = e.detail || {};
    if (['borta', 'tillbaka', 'slut'].includes(d.hand)) e.preventDefault();   // (appens ruta ersätter webbens rad)
    if (d.hand === 'borta') { borta = d; clearInterval(bortaT); bortaT = setInterval(ritaBorta, 1000); ritaBorta(); stat('varld_vard_borta'); }
    if (d.hand === 'tillbaka') { borta = null; ritaBorta(); lapp(`\u{25B6} ${esc(T('VÄRLDEN ÄR TILLBAKA'))}`); stat('varld_tillbaka'); }
    if (d.hand === 'slut') { borta = null; ritaBorta(); visaTopp(true); stat('varld_slut'); }
    if (d.hand === 'inne') setTimeout(ritaTittar, 300);
  });
  function ritaTittar() {
    const el = rad('vbtittar');
    if (!iVarld() || !jag().spec) { el.classList.remove('show'); return; }
    el.innerHTML = `\u{1F441} ${esc(T('DU TITTAR PÅ VÄRLDEN'))} <button class="btn" data-lamna="1">${esc(T('LÄMNA'))}</button>`;
    el.classList.add('show');
    el.onclick = (e) => { if (e.target.closest('[data-lamna]')) location.href = location.pathname; };
  }

  // ---------- a4 nya spelare och länder ----------
  let kanda = null;   // namn → hemland
  function folj() {
    const s = S();
    if (!iVarld()) { kanda = null; return; }
    const nu = new Map((s.players || []).filter((p) => !p.spec).map((p) => [p.name, p.home || '']));
    if (kanda) {
      for (const [n, h] of nu) {
        if (n === jag().name) continue;
        if (!kanda.has(n)) lapp(`\u{1F44B} ${esc(T('{0} KOM IN I VÄRLDEN').replace('{0}', upp(n)))}`, '#7dff9a');
        else if (h && !kanda.get(n)) lapp(`\u{1F6A9} ${esc(T('{0} GICK IN SOM {1}').replace('{0}', upp(n)).replace('{1}', landNamn(h)))}`, '#7dff9a');
      }
    }
    kanda = nu;
  }

  // ---------- rummets ruta: spelarna, KASTA UT, vännerna (u5, m3) och topplistan (s6) ----------
  const vanOnline = () => {
    const kod = upp($('#qrcodeTxt')?.textContent || '').trim();
    const inne = new Set((S()?.players || []).map((p) => upp(p.name)));
    return (window.__lobby?.las?.()?.vanlage || []).filter((v) => v.on && v.push && v.kod !== kod && !inne.has(upp(v.namn)));
  };
  let skickat = false;
  function ritaRum() {
    const qp = $('#qrpanel');
    if (!qp || !iVarld() || qp.style.display === 'none' || !qp.style.display) return;
    let box = $('#vbrum');
    if (!box) { box = document.createElement('div'); box.id = 'vbrum'; qp.appendChild(box); box.addEventListener('click', rumKlick); }
    const s = S(), vard = !!s.hosting;
    const spelare = (s.players || []).filter((p) => !p.spec);
    const titta = (s.players || []).filter((p) => p.spec).length;
    const rader = spelare.map((p) => `<div class="vbsp">${window.__lobby?.fanaHtml?.(p.fana) || `<span style="color:${esc(p.color)}">\u{25CF}</span> `}${esc(upp(p.name))}${p.offline ? ' \u{23F8}' : ''}${p.koal ? ` \u{1F91D}${window.__imperium?.koal?.nr?.(p.koal) || ''}` : ''} <i>${p.home ? esc(landNamn(p.home)) : esc(T('VÄLJER LAND'))}</i>${vard && p.name !== jag().name ? ` <button class="btn vbut" data-ut="${esc(p.name)}">${esc(T('KASTA UT'))}</button>` : ''}</div>`).join('');
    const vo = vanOnline();
    const html = `<div class="tagline">${esc(T('SPELARNA'))} ${spelare.length}${titta ? ` \u{2022} \u{1F441} ${titta}` : ''}</div>${rader}
      ${vo.length ? `<button class="btn amber" data-notis="1" ${skickat ? 'disabled' : ''}>\u{1F7E2} ${esc((vo.length === 1 ? T('1 VÄN ÄR ONLINE') : T('{0} VÄNNER ÄR ONLINE').replace('{0}', vo.length)))} \u{2022} ${esc(skickat ? T('NOTIS SKICKAD') : T('SKICKA NOTIS'))}</button>` : ''}
      ${jag().spec || spelare.length < 2 ? '' : `<button class="btn" data-koal="1">\u{1F91D} ${esc(T('KOALITIONER'))}</button>`}
      <button class="btn" data-topp="1">\u{1F3C6} ${esc(T('VÄRLDENS TOPPLISTA'))}</button>`;
    if (box.dataset.sig !== html) { box.dataset.sig = html; box.innerHTML = html; }   // (ritas bara om när något ändrats – SÄKER? står kvar)
  }
  async function rumKlick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.ut) {
      if (b.dataset.sakert !== '1') { b.dataset.sakert = '1'; b.textContent = T('SÄKER?'); return; }
      window.__imperium?.kick?.(b.dataset.ut);
      stat('varld_kasta_ut');
      setTimeout(ritaRum, 600);
      return;
    }
    if (b.dataset.notis) {
      b.disabled = true; skickat = true;
      const kod = upp($('#qrcodeTxt')?.textContent || '').trim(), L = window.__lobby;
      await Promise.all(vanOnline().map((v) => L?.post?.('/bjud', { med: v.vid, kod, namn: jag().name || L?.namn?.() })));
      stat('varld_notis_vanner', { antal: vanOnline().length });
      ritaRum();
      return;
    }
    if (b.dataset.koal) { visaKoal(); stat('koal_oppnad', { plats: 'rum' }); return; }
    if (b.dataset.topp) visaTopp(false);
  }

  // topplistan: flest länder, rikast (💰 per dag), längst fred (dagar)
  let senasteSpelare = [];
  function visaTopp(slut) {
    const lista = (iVarld() ? (S()?.players || []) : senasteSpelare).filter((p) => !p.spec);
    let ov = $('#vbtopp');
    if (!ov) { ov = document.createElement('div'); ov.id = 'vbtopp'; ov.className = 'overlay'; document.body.appendChild(ov); }
    const del = (rub, f, fmt) => {
      const s = [...lista].sort((a, b) => f(b) - f(a)).slice(0, 5);
      return `<div class="vbdel"><div class="tagline">${esc(T(rub))}</div>${s.map((p, i) => `<div class="vbsp">${['\u{1F947}', '\u{1F948}', '\u{1F949}'][i] || (i + 1) + '.'} <span style="color:${esc(p.color)}">${esc(upp(p.name))}</span> <i>${esc(fmt(p))}</i></div>`).join('') || '<div class="vbsp">–</div>'}</div>`;
    };
    ov.innerHTML = `<div class="card"><div class="logo" style="font-size:13px">\u{1F3C6} ${esc(T('VÄRLDENS TOPPLISTA'))}</div>
      ${slut ? `<div class="err">${esc(T('VÄRLDEN KOM INTE TILLBAKA — VÄRDEN HAR STÄNGT'))}</div>` : ''}
      ${slut ? '' : segerHtml()}
      ${del('FLEST LÄNDER', (p) => (p.claims || []).length, (p) => `${(p.claims || []).length} ${T('LÄNDER')}`)}
      ${del('RIKAST', (p) => +p.rich || 0, (p) => `\u{1F4B0} ${(+p.rich || 0).toLocaleString(window.IM_LOCALE || 'sv-SE', { maximumFractionDigits: 1 })} / ${T('DAG')}`)}
      ${del('LÄNGST FRED', (p) => +p.fred || 0, (p) => `\u{1F54A}\u{FE0F} ${+p.fred || 0} ${T('DAGAR')}`)}
      ${window.__lobby?.publik?.() ? `<div class="qrhow">${esc(T('FLEST LÄNDER I PUBLIKA VÄRLDAR GÅR TILL GAME CENTER'))}</div>` : ''}
      <button class="btn amber" data-x="1">${esc(slut ? T('TILL MENYN') : T('STÄNG'))}</button></div>`;
    ov.classList.add('show');
    ov.onclick = (e) => { if (e.target.closest('[data-x]')) { ov.classList.remove('show'); if (slut) location.href = location.pathname; } };
    stat('topplista_visad', { slut: slut ? 1 : 0 });
  }

  // ---------- s8 KOALITIONER (apprapporten imperium-guide) ----------
  // Värden (main.js) äger koalitionerna: p.koal, p.koalInv och hostWorld.seger kommer med i state. Här: knappen 🤝, rutan
  // KOALITIONER (bjud in, din koalition, LÄMNA, världens segervillkor), inbjudan (JA/NEJ), lapparna och segerrutan.
  const K = () => window.__imperium?.koal || null;
  const spelarna = () => (S()?.players || []).filter((p) => !p.spec);
  const migSjalv = () => spelarna().find((p) => p.name === jag().name) || jag();
  const partner = (p) => !!(p && migSjalv().koal && p.koal === migSjalv().koal && p.name !== jag().name);
  const farg = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ffb02e');
  const marke = (p) => window.__lobby?.fanaHtml?.(p.fana) || `<span class="vbchip" style="background:${esc(farg(p.color || p.farg))}"></span>`;
  const landTal = (n) => `${n} ${T(n === 1 ? 'LAND' : 'LÄNDER')}`;
  // spelarna i grupper (koalition eller ensam) med samlade länder – samma räkning som värden gör
  function grupper() {
    const g = new Map();
    for (const p of spelarna()) {
      if (!p.koal && !p.home) continue;
      const k = p.koal || '@' + p.name;
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(p);
    }
    return [...g.entries()].map(([k, m]) => ({ koal: k[0] === '@' ? '' : k, m, lander: new Set(m.flatMap((p) => p.claims || [])).size }))
      .sort((a, b) => b.lander - a.lander);
  }
  const malet = () => S()?.roomSegerMal || K()?.mal?.() || 0;
  function segerHtml() {
    const mal = malet(), seger = S()?.roomSeger;
    if (!mal) return '';
    const rader = grupper().slice(0, 4).map((g) => {
      const andel = Math.max(2, Math.min(100, (g.lander / mal) * 100));
      const min = g.m.some((p) => p.name === jag().name);
      return `<div class="vbkg${min ? ' vbmin' : ''}"><div class="vbkn">${g.m.map((p) => `${marke(p)}<b style="color:${esc(farg(p.color))}">${esc(upp(p.name))}</b>`).join(' + ')}${g.koal ? ` <i>\u{1F91D}${K()?.nr?.(g.koal) || ''}</i>` : ''}<span>${g.lander}/${mal}</span></div><div class="vbbar"><i style="width:${andel.toFixed(1)}%;background:${esc(farg(g.m[0]?.color))}"></i></div></div>`;
    }).join('');
    return `<div class="vbdel"><div class="tagline">\u{1F3C6} ${esc(T('SEGER: FÖRST TILL {0} LÄNDER').replace('{0}', mal))}</div>
      <div class="vbinfo">${esc(T('EN KOALITIONS LÄNDER RÄKNAS IHOP'))}</div>
      ${seger ? `<div class="vbinfo vbvunnen">\u{1F3C6} ${esc(T('VÄRLDEN ÄR VUNNEN AV {0}').replace('{0}', (seger.m || []).map((m) => upp(m.namn)).join(' + ')))}</div>` : ''}
      ${rader || `<div class="vbinfo">${esc(T('INGEN HAR VALT LAND ÄN'))}</div>`}</div>`;
  }

  // knappen 🤝 bredvid 💬
  function byggKoalKnapp() {
    if ($('#vbkoal')) return;
    const b = document.createElement('button');
    b.id = 'vbkoal';
    b.className = 'btn';
    b.innerHTML = '\u{1F91D}<span id="vbkoalnr"></span>';
    b.setAttribute('aria-label', T('KOALITIONER'));
    b.addEventListener('click', () => { $('#vbpalett')?.classList.remove('show'); visaKoal(); stat('koal_oppnad'); });
    document.body.appendChild(b);
  }

  // rutan KOALITIONER
  const bjudna = new Map();   // namn → tid då jag bjöd in (knappen visar «INBJUDEN»)
  function ritaKoal() {
    const ov = $('#vbkoalp');
    if (!ov || !ov.classList.contains('show')) return;
    const mig = migSjalv(), max = K()?.KOAL_MAX || 4;
    const mina = mig.koal ? spelarna().filter((p) => p.koal === mig.koal) : [];
    const full = mina.length >= max;
    const andra = spelarna().filter((p) => p.name !== jag().name && !partner(p));
    const nu = Date.now();
    const dinKoal = mina.length ? `<div class="vbdel vbdin"><div class="tagline">\u{1F91D} ${esc(T('DIN KOALITION'))} \u{1F91D}${K()?.nr?.(mig.koal) || ''}</div>
      ${mina.map((p) => `<div class="vbsp">${marke(p)}<b style="color:${esc(farg(p.color))}">${esc(upp(p.name))}</b> <i>${p.home ? esc(landNamn(p.home)) : esc(T('VÄLJER LAND'))} \u{2022} ${esc(landTal((p.claims || []).length))}</i></div>`).join('')}
      <div class="vbinfo">${esc(T('TILLSAMMANS {0}').replace('{0}', landTal(new Set(mina.flatMap((p) => p.claims || [])).size)))} \u{2022} ${esc(T('NI KAN INTE ANFALLA VARANDRA'))}</div>
      <button class="btn vbkb" data-lamna="1">${esc(T('LÄMNA KOALITIONEN'))}</button></div>`
      : `<div class="vbinfo">${esc(T('BJUD IN ANDRA I VÄRLDEN. NI KAN INTE ANFALLA VARANDRA, OCH ERA LÄNDER RÄKNAS IHOP NÄR NI SKA VINNA VÄRLDEN.'))}</div>`;
    const rader = andra.map((p) => {
      const deras = p.koal ? T('I KOALITION {0}').replace('{0}', K()?.nr?.(p.koal) || '') : '';
      const vantar = nu - (bjudna.get(p.name) || 0) < 120000;
      const knapp = jag().spec ? '' : full ? '' : vantar ? `<button class="btn vbkb" disabled>${esc(T('\u{2713} INBJUDEN'))}</button>`
        : `<button class="btn amber vbkb" data-bjud="${esc(p.name)}">${esc(T('\u{1F91D} BJUD IN'))}</button>`;
      return `<div class="vbkrad">${marke(p)}<div class="vbkt"><b style="color:${esc(farg(p.color))}">${esc(upp(p.name))}</b><i>${p.home ? esc(landNamn(p.home)) : esc(T('VÄLJER LAND'))}${deras ? ' \u{2022} \u{1F91D} ' + esc(deras) : ''}${p.offline ? ' \u{23F8}' : ''}</i></div>${knapp}</div>`;
    }).join('');
    const html = `<div class="card"><div class="logo" style="font-size:13px">\u{1F91D} ${esc(T('KOALITIONER'))}</div>
      ${dinKoal}
      <div class="vbdel"><div class="tagline">${esc(T('SPELARNA'))}</div>
      ${full ? `<div class="vbinfo">${esc(T('KOALITIONEN ÄR FULL ({0} SPELARE)').replace('{0}', max))}</div>` : ''}
      ${rader || `<div class="vbinfo">${esc(mina.length > 1 ? T('ALLA ANDRA SPELARE ÄR I DIN KOALITION') : T('INGA ANDRA SPELARE I VÄRLDEN ÄN'))}</div>`}</div>
      ${segerHtml()}
      <button class="btn" data-x="1">${esc(T('STÄNG'))}</button></div>`;
    if (ov.dataset.sig !== html) { ov.dataset.sig = html; ov.innerHTML = html; }
  }
  function visaKoal() {
    let ov = $('#vbkoalp');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'vbkoalp';
      ov.className = 'overlay';
      document.body.appendChild(ov);
      ov.addEventListener('click', koalKlick);
    }
    ov.classList.add('show');
    ritaKoal();
  }
  function koalKlick(e) {
    const ov = $('#vbkoalp');
    if (e.target === ov || e.target.closest('[data-x]')) { ov.classList.remove('show'); return; }
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.bjud) {
      window.__imperium?.roomSend?.('koal', { a: 'bjud', med: b.dataset.bjud });
      bjudna.set(b.dataset.bjud, Date.now());
      stat('koal_bjud');
      ritaKoal();
      return;
    }
    if (b.dataset.lamna) {
      if (b.dataset.sakert !== '1') { b.dataset.sakert = '1'; b.textContent = T('SÄKER? TRYCK IGEN'); return; }
      window.__imperium?.roomSend?.('koal', { a: 'lamna' });
      stat('koal_lamna');
    }
  }

  // inbjudan: «ANNA VILL BILDA KOALITION MED DIG» – JA / NEJ TACK
  const svarade = new Set();
  function ritaInbjudan() {
    const inv = iVarld() && !jag().spec ? migSjalv().koalInv : null;
    const nyckelInv = inv ? `${inv.fran}:${inv.t}` : '';
    let ov = $('#vbkoalinv');
    if (!inv || svarade.has(nyckelInv)) { ov?.classList.remove('show'); return; }
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'vbkoalinv';
      ov.className = 'overlay';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => {
        const b = e.target.closest('[data-svar]');
        if (!b) return;
        svarade.add(ov.dataset.k);
        window.__imperium?.roomSend?.('koal', { a: b.dataset.svar });
        stat('koal_svar', { ja: b.dataset.svar === 'ja' ? 1 : 0 });
        ov.classList.remove('show');
      });
    }
    if (ov.dataset.k === nyckelInv && ov.classList.contains('show')) return;
    ov.dataset.k = nyckelInv;
    const fran = spelarna().find((p) => p.name === inv.fran) || { name: inv.fran, color: inv.farg };
    ov.innerHTML = `<div class="card"><div class="vbkikon">\u{1F91D}</div>
      <div class="logo" style="font-size:12px">${marke(fran)}<span style="color:${esc(farg(fran.color))}">${esc(T('{0} VILL BILDA KOALITION MED DIG').replace('{0}', upp(inv.fran)))}</span></div>
      <div class="vbinfo">${esc(T('NI KAN INTE ANFALLA VARANDRA, OCH ERA LÄNDER RÄKNAS IHOP NÄR NI SKA VINNA VÄRLDEN.'))}</div>
      ${migSjalv().koal ? `<div class="vbinfo vbvarn">${esc(T('SÄGER DU JA LÄMNAR DU DIN NUVARANDE KOALITION.'))}</div>` : ''}
      <button class="btn amber vbkb" data-svar="ja">${esc(T('\u{1F91D} JA, BILDA KOALITION'))}</button>
      <button class="btn vbkb" data-svar="nej">${esc(T('NEJ TACK'))}</button></div>`;
    ov.classList.add('show');
    stat('koal_inbjuden');
  }

  // lapparna: svaren från värden och vem som gick med eller lämnade
  window.addEventListener('imperium-app', (e) => {
    const d = e.detail || {};
    if (d.k !== 'koal') return;
    e.preventDefault();
    const n = upp(d.name);
    const t = { bjuden: ['\u{1F91D}', T('INBJUDAN SKICKAD TILL {0}')], nej: ['\u{270B}', T('{0} SA NEJ TACK TILL KOALITIONEN')],
      full: ['\u{1F91D}', T('KOALITIONEN ÄR FULL ({0} SPELARE)')], redan: ['\u{1F91D}', T('{0} ÄR REDAN I DIN KOALITION')],
      gammal: ['\u{23F3}', T('INBJUDAN GÄLLER INTE LÄNGRE')] }[d.h];
    if (t) lapp(`${t[0]} ${esc(t[1].replace('{0}', d.h === 'full' ? d.max || 4 : n))}`, d.h === 'nej' ? '#ff6b6b' : '#7dff9a');
    if (d.h === 'nej' || d.h === 'gammal') { bjudna.delete(d.name); ritaKoal(); }
  });
  let koalFore = null;   // namn → koalitionens id
  function foljKoal() {
    if (!iVarld()) { koalFore = null; return; }
    const nu = new Map(spelarna().map((p) => [p.name, p.koal || '']));
    if (koalFore) {
      const jagN = jag().name, minFore = koalFore.get(jagN) || '', minNu = nu.get(jagN) || '';
      const namnI = (karta, k) => [...karta].filter(([n, x]) => x === k && n !== jagN).map(([n]) => upp(n)).join(' + ');
      if (minNu !== minFore) {
        // min egen koalition har ändrats: en lapp om det (de andras byten i samma veva ingår i den)
        if (minNu) lapp(`\u{1F91D} ${esc(T('DU ÄR I EN KOALITION MED {0}').replace('{0}', namnI(nu, minNu)))}`, '#7dff9a');
        else lapp(`\u{1F91D} ${esc(T('KOALITIONEN MED {0} ÄR SLUT').replace('{0}', namnI(koalFore, minFore)))}`, '#ffb02e');
      }
      for (const [n, k] of nu) {
        const f = koalFore.get(n) ?? '';
        if (k === f || n === jagN || minNu !== minFore) continue;
        if (k && k === minNu) lapp(`\u{1F91D} ${esc(T('{0} GICK MED I DIN KOALITION').replace('{0}', upp(n)))}`, '#7dff9a');
        else if (f && f === minNu) lapp(`\u{1F91D} ${esc(T('{0} LÄMNADE DIN KOALITION').replace('{0}', upp(n)))}`, '#ff6b6b');
        else if (k) lapp(`\u{1F91D} ${esc(T('{0} GICK MED I KOALITION {1}').replace('{0}', upp(n)).replace('{1}', K()?.nr?.(k) || ''))}`);
      }
    }
    koalFore = nu;
  }

  // segerrutan: en gång per vunnen värld (och telefon)
  const SEGER_SETT = 'imperium.app.seger';
  const segerSett = () => { try { return JSON.parse(localStorage.getItem(SEGER_SETT) || '[]'); } catch { return []; } };
  function visaSeger(seger, tvinga) {
    if (!seger) return;
    const kod = upp($('#qrcodeTxt')?.textContent || '').trim(), id = `${kod}:${seger.t}`;
    const sett = segerSett();
    if (!tvinga && sett.includes(id)) return;
    try { localStorage.setItem(SEGER_SETT, JSON.stringify([id, ...sett].slice(0, 30))); } catch { /* */ }
    const m = seger.m || [];
    const vi = m.some((x) => x.namn === jag().name);
    const rub = vi ? (m.length > 1 ? T('NI VANN TILLSAMMANS!') : T('DU VANN VÄRLDEN!'))
      : T('{0} VANN VÄRLDEN').replace('{0}', m.map((x) => upp(x.namn)).join(' + '));
    let ov = $('#vbseger');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'vbseger';
      ov.className = 'overlay';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => {
        if (e.target.closest('[data-topp]')) { ov.classList.remove('show'); visaTopp(false); return; }
        if (e.target.closest('[data-x]')) ov.classList.remove('show');
      });
    }
    const stj = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 7) * 0.18}s;color:${esc(farg(m[i % (m.length || 1)]?.farg))}">\u{2726}</i>`).join('');
    ov.innerHTML = `<div class="card"><div class="vbstj" aria-hidden="true">${stj}</div><div class="vbpokal">\u{1F3C6}</div>
      <div class="logo" style="font-size:13px">${esc(T('VÄRLDEN ÄR VUNNEN!'))}</div>
      <div class="vbsegrub">${esc(rub)}</div>
      <div class="vbdel">${m.map((x) => `<div class="vbsp">${marke(x)}<b style="color:${esc(farg(x.farg))}">${esc(upp(x.namn))}</b> <i>${esc(landTal(x.lander || 0))}</i></div>`).join('')}</div>
      <div class="vbinfo">${esc((m.length > 1 ? T('TILLSAMMANS {0} – SEGERN KRÄVDE {1}') : T('{0} – SEGERN KRÄVDE {1}')).replace('{0}', landTal(seger.lander || 0)).replace('{1}', seger.mal || ''))}</div>
      <button class="btn" data-topp="1">\u{1F3C6} ${esc(T('VÄRLDENS TOPPLISTA'))}</button>
      <button class="btn amber" data-x="1">${esc(T('FORTSÄTT SPELA'))}</button></div>`;
    ov.classList.add('show');
    stat('varld_seger', { vi: vi ? 1 : 0, koal: m.length });
  }
  window.addEventListener('imperium-room', (e) => {
    const d = e.detail || {};
    if (d.hand !== 'seger') return;
    e.preventDefault();   // (appens segerruta ersätter webbens rad)
    setTimeout(() => visaSeger(d.seger), 400);
  });

  // ---------- vakten: en gång i sekunden ----------
  setInterval(() => {
    const v = iVarld();
    if (v) { byggSnabb(); byggKoalKnapp(); senasteSpelare = (S()?.players || []).map((p) => ({ ...p })); }
    $('#vbsnabb')?.classList.toggle('show', v && !jag().spec);
    const fler = v && !jag().spec && spelarna().length > 1;
    $('#vbkoal')?.classList.toggle('show', fler);
    const nr = $('#vbkoalnr');
    if (nr) { const k = v ? migSjalv().koal : ''; const t = k ? String(spelarna().filter((p) => p.koal === k).length) : ''; if (nr.textContent !== t) nr.textContent = t; }
    if (!v) { $('#vbpalett')?.classList.remove('show'); $('#vbkoalp')?.classList.remove('show'); }
    folj();
    foljKoal();
    ritaRum();
    ritaKoal();
    ritaInbjudan();
  }, 1000);
  window.__varlden = { lapp, visaTopp, ritaRum, fraser: () => FRASER.map((f) => f[0]), visaKoal, visaSeger, grupper };   // (testerna)
})();
