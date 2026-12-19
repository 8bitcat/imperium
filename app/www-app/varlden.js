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
    const rader = spelare.map((p) => `<div class="vbsp">${window.__lobby?.fanaHtml?.(p.fana) || `<span style="color:${esc(p.color)}">\u{25CF}</span> `}${esc(upp(p.name))}${p.offline ? ' \u{23F8}' : ''} <i>${p.home ? esc(landNamn(p.home)) : esc(T('VÄLJER LAND'))}</i>${vard && p.name !== jag().name ? ` <button class="btn vbut" data-ut="${esc(p.name)}">${esc(T('KASTA UT'))}</button>` : ''}</div>`).join('');
    const vo = vanOnline();
    const html = `<div class="tagline">${esc(T('SPELARNA'))} ${spelare.length}${titta ? ` \u{2022} \u{1F441} ${titta}` : ''}</div>${rader}
      ${vo.length ? `<button class="btn amber" data-notis="1" ${skickat ? 'disabled' : ''}>\u{1F7E2} ${esc((vo.length === 1 ? T('1 VÄN ÄR ONLINE') : T('{0} VÄNNER ÄR ONLINE').replace('{0}', vo.length)))} \u{2022} ${esc(skickat ? T('NOTIS SKICKAD') : T('SKICKA NOTIS'))}</button>` : ''}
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
      ${del('FLEST LÄNDER', (p) => (p.claims || []).length, (p) => `${(p.claims || []).length} ${T('LÄNDER')}`)}
      ${del('RIKAST', (p) => +p.rich || 0, (p) => `\u{1F4B0} ${(+p.rich || 0).toLocaleString(window.IM_LOCALE || 'sv-SE', { maximumFractionDigits: 1 })} / ${T('DAG')}`)}
      ${del('LÄNGST FRED', (p) => +p.fred || 0, (p) => `\u{1F54A}\u{FE0F} ${+p.fred || 0} ${T('DAGAR')}`)}
      ${window.__lobby?.publik?.() ? `<div class="qrhow">${esc(T('FLEST LÄNDER I PUBLIKA VÄRLDAR GÅR TILL GAME CENTER'))}</div>` : ''}
      <button class="btn amber" data-x="1">${esc(slut ? T('TILL MENYN') : T('STÄNG'))}</button></div>`;
    ov.classList.add('show');
    ov.onclick = (e) => { if (e.target.closest('[data-x]')) { ov.classList.remove('show'); if (slut) location.href = location.pathname; } };
    stat('topplista_visad', { slut: slut ? 1 : 0 });
  }

  // ---------- vakten: en gång i sekunden ----------
  setInterval(() => {
    const v = iVarld();
    if (v) { byggSnabb(); senasteSpelare = (S()?.players || []).map((p) => ({ ...p })); }
    $('#vbsnabb')?.classList.toggle('show', v && !jag().spec);
    if (!v) $('#vbpalett')?.classList.remove('show');
    folj();
    ritaRum();
  }, 1000);
  window.__varlden = { lapp, visaTopp, ritaRum, fraser: () => FRASER.map((f) => f[0]) };   // (testerna)
})();
