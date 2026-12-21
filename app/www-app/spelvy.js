// SPELVYN PÅ EN STÅENDE TELEFON (apprapporten 17 dec, Carls val u2–u4, a1, m11, s2). Webbspelet v4 ändras inte:
// allt här lägger sig ovanpå det, och bara när telefonen står (body.svp). Liggande telefon och iPad är som förut.
//   • TOPPRADEN visar riket (flagga, namn, antal länder) i stället för «IMPERIUM V5.36.0 // GEOSCAPE». Innan ett
//     hemland är valt står «TRYCK PÅ ETT LAND FÖR ATT VÄLJA» där.
//   • RESURSRADEN går över hela bredden med stora knappar: PAUS, FART (×1 → ×2 → ×4) och SPARA. Ett år tar 4 minuter
//     i ×1 och 1 minut i ×4. Medan ett krig rättfärdigas går tiden ×4 av sig själv om spelaren inte valt något annat
//     och inget annat väntar (m11). En händelse pausar spelet som förut.
//   • LAPPKÖN (a1): spelets lappar (#toasts) visas en åt gången under resursraden, glider in och ut och säger «1 TILL»
//     när fler väntar. Röda varningar går först. Inga lappar medan en ruta med val ligger framme eller guiden syns.
//     Versionslappen («📦 IMPERIUM V5.39.0 — …») och «KARTDETALJ …» visas inte alls, inte heller liggande (12-21 a1).
//   • LAPPARNA VÄNTAR (apprapporten 12-21 u4/a4): medan ATT GÖRA, RIKET, en händelse, SEGER, kampanjen, vintern eller
//     erövringen på klotet syns står kön still (och lapparna åldras inte). ATT GÖRA och RIKET får en rad överst:
//     «🔔 3 NYHETER · <den senaste> · VISA ▸», som fäller ut alla som väntar. Appens egna meddelanden (app.js meddela)
//     går också genom kön när ett parti spelas, så att de inte ligger över rutorna eller den nedre raden.
//   • ⚙ KARTLAGER samlar de nio kartknapparna (STÄDER, TERRÄNG … TILLGÅNGAR) som förut låg i tre rader över landets ruta.
//   • LANDETS RUTA är en låda nedifrån, halvöppen från början. Tryck eller dra i kanten för att öppna den helt.
//     Knapparna ligger överst: GÖR TILL HEMLAND (fast längst ner medan hemlandet väljs, u2), i det egna landet
//     BYGG UT, BYGG FÖRBAND, STÄDER och NATION (u3), och i ett grannland styrkan mot din armé, en varning när fienden
//     är mycket starkare och RÄTTFÄRDIGA KRIG med pris och tid på knappen (u4). Fakta om landet ligger under.
//   • Medan hemlandet väljs: en rad om hur svår starten är, och fakta under MER OM LANDET ▾.
//   • De fasta knapparna (meny.js) ligger längst ner som en flikrad, där tummen når dem.
(() => {
  'use strict';
  if (/[?&]server=1/.test(location.search)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const S = () => window.IMPERIUM;
  const solo = () => S()?.solo;
  const API = () => window.__imperium || {};
  const STAND = matchMedia('(max-width: 820px) and (orientation: portrait)');
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* privat läge */ } return null; };

  // webbspelets moduler (samma instans som main.js använder, eftersom adressen är densamma)
  let M = {};
  Promise.all([import('../js/war.js'), import('../js/units.js'), import('../js/real.js'), import('../js/economy.js')])
    .then(([war, units, real, eco]) => { M = { war, units, real, eco }; })
    .catch((e) => console.warn('spelvy: modulerna', e));

  const iSpel = () => S()?.mode === 'solo' && !!solo()?.home && !$('#menu')?.classList.contains('show');
  const valjer = () => S()?.mode === 'solo' && !solo()?.home && !$('#menu')?.classList.contains('show') && !!Object.keys(S()?.cities || {}).length;
  const flagga = (cid) => {
    const a2 = S()?.facts?.[cid]?.a2;
    return a2 && /^[A-Z]{2}$/i.test(a2) ? String.fromCodePoint(...[...a2.toUpperCase()].map((c) => 0x1F1A5 + c.charCodeAt(0))) : '\u{1F3F3}\u{FE0F}';
  };
  const namn = (cid) => (API().globe?.getCountry?.(cid)?.name || '').toUpperCase();

  // ---------- toppraden ----------
  function toppraden() {
    let el = $('#svrike');
    if (!el) {
      el = document.createElement('div');
      el.id = 'svrike';
      $('#topbar')?.appendChild(el);
    }
    let t = '';
    if (iSpel()) {
      const s = solo();
      const n = Object.keys(s.claims || {}).length;
      const rike = (s.ident?.renamed || s.nation?.formation?.name || namn(s.home)).toUpperCase();
      t = `${flagga(s.home)} ${rike} · ${n} ${n === 1 ? 'LAND' : 'LÄNDER'}`;
    } else if (valjer()) t = '\u{1F30D} VÄLJ DITT HEMLAND';
    if (el.textContent !== t) el.textContent = t;
    document.body.classList.toggle('svtopp', !!t);
  }

  // ---------- fart: ×1, ×2, ×4 ----------
  const FART = 'imperium.app.fart';
  const FARTER = [1, 2, 4];
  let fartVald = +(ls(FART) || 1);
  if (!FARTER.includes(fartVald)) fartVald = 1;
  const rattfardigar = () => Object.values(solo()?.wars || {}).some((w) => w?.status === 'justifying');
  const autoFart = () => fartVald === 1 && rattfardigar() && !document.querySelector('.overlay.show, #nation.show, #mgora.show, #msheet.show');
  const fart = () => (autoFart() ? 4 : fartVald);
  function fartKnapp() {
    const pb = $('#pausebtn');
    if (!pb) return;
    let b = $('#svfart');
    if (!b) {
      b = document.createElement('button');
      b.id = 'svfart';
      b.type = 'button';
      pb.after(b);
      const br = document.createElement('i');
      br.className = 'svbr';
      pb.before(br);
      b.addEventListener('click', () => {
        fartVald = FARTER[(FARTER.indexOf(fartVald) + 1) % FARTER.length];
        ls(FART, String(fartVald));
        const c = solo()?.clock;
        if (c?.paused) { c.paused = false; API().renderResbar?.(); }
        tick();
      });
    }
    const f = fart();
    const t = `${f === 1 ? '\u{25B6}' : f === 2 ? '\u{23E9}' : '\u{23ED}\u{FE0F}'} ×${f}${autoFart() ? ' AUTO' : ''}`;
    if (b.textContent !== t) b.textContent = t;
    b.classList.toggle('on', f > 1);
    const c = solo()?.clock;
    if (c) {
      const ms = 2000 / f;
      if (c.msPerDay !== ms) { c.acc = Math.min(c.acc || 0, ms - 1); c.msPerDay = ms; }
    }
  }

  // ---------- lappkön ----------
  const KO = [];
  let visas = null, visasTills = 0;
  // (versionslappen börjar med 📦 sedan 5.36 – utan den i mönstret syntes den vid varje start, apprapporten 12-21 a1)
  const BORT = /^(?:\u{1F4E6}\s*)?(?:IMPERIUM V\d|KARTDETALJ)/u;
  const viktig = (cls) => /\bred\b/.test(cls);
  // rutorna som pausar kön (u4/a4): allt med val, ATT GÖRA, RIKET, NATION, ☰, guiden, striden och erövringen på klotet
  const RUTOR = '.overlay.show:not(#loading), #waralert.show, #msheet.show, #mgora.show, #appmeny.oppen, #appguide.show, #nation.show, #battle.show, #klinch[style*="flex"]';
  const valFramme = () => !!document.querySelector(RUTOR)
    || document.documentElement.classList.contains('gaktiv') || document.documentElement.classList.contains('sverovrar');
  function laggTill(text, cls) {
    if (!text || BORT.test(text)) return;
    if (visas?.text === text || KO.some((k) => k.text === text)) return;
    const k = { text, cls, t: Date.now(), in: Date.now() };
    if (viktig(cls)) KO.splice(KO.findIndex((x) => !viktig(x.cls)) + 1 || KO.length, 0, k);
    else KO.push(k);
    while (KO.length > 12) KO.splice(KO.findIndex((x) => !viktig(x.cls)), 1);
    tick();
  }
  function taEmot(n) {
    if (n.nodeType !== 1 || !n.classList.contains('toast') || n.classList.contains('svk')) return;
    const text = (n.textContent || '').trim();
    // versionslappen tas bort i alla lägen (liggande och iPad också), innan den hinner synas
    if (BORT.test(text)) { n.remove(); return; }
    if (!STAND.matches) return;
    const cls = n.className.replace(/\b(toast|out)\b/g, '').trim();
    n.remove();   // spelets egen timer tar bort en lapp som inte längre finns – det gör inget
    laggTill(text, cls);
  }
  // app.js meddela(): appens egna meddelanden i samma kö (bara i ett parti på en stående telefon)
  function lapp(text, cls = 'amber') {
    if (!STAND.matches || !document.body.classList.contains('svp')) return false;
    laggTill(String(text || '').trim(), cls);
    return true;
  }
  function ko() {
    const box = $('#toasts');
    if (!box) return;
    const nu = Date.now();
    const framme = valFramme();
    lappRad(framme);
    if (visas && nu < visasTills && !framme) { raknare(); return; }
    if (visas) {
      const el = visas.el;
      // en lapp som fick vika för en ruta kommer tillbaka först när rutan stängs (om den inte hann läsas klart)
      if (framme && visasTills - nu > 1200) KO.unshift({ text: visas.text, cls: visas.cls, t: nu, in: visas.in || nu });
      visas = null;
      el.classList.add('svut');
      setTimeout(() => el.remove(), 260);
    }
    if (framme) { for (const k of KO) k.t = nu; return; }   // kön står still och lapparna åldras inte
    // gamla världslappar är inte intressanta längre
    for (let i = KO.length - 1; i >= 0; i--) if (!viktig(KO[i].cls) && nu - KO[i].t > 45000) KO.splice(i, 1);
    const k = KO.shift();
    if (!k) return;
    const el = document.createElement('div');
    el.className = `toast svk ${k.cls}`;
    el.innerHTML = '<span class="svkt"></span><span class="svkn"></span>';
    el.querySelector('.svkt').textContent = k.text;
    box.appendChild(el);
    const ms = Math.min(5200, Math.max(2200, 1400 + k.text.length * 45)) * (KO.length > 4 ? 0.6 : 1);
    visas = { ...k, el };
    visasTills = nu + ms;
    raknare();
  }
  function raknare() {
    const n = visas?.el?.querySelector('.svkn');
    if (!n) return;
    const t = KO.length ? `${KO.length} TILL` : '';
    if (n.textContent !== t) n.textContent = t;
  }
  // raden överst i ATT GÖRA och RIKET: hur många lappar som väntar och den senaste; VISA fäller ut alla (då är de lästa)
  let radOppen = false, radLast = [];
  function lappRad(framme) {
    const ruta = $('#mgora.show .mgw') || $('#nation.show #natwrap');
    let rad = $('#svlapprad');
    if (!ruta || (!KO.length && !radOppen)) {
      if (rad) { rad.remove(); radOppen = false; radLast = []; }
      return;
    }
    if (!rad || rad.parentElement !== ruta) {
      rad?.remove();
      radOppen = false;
      rad = document.createElement('div');
      rad.id = 'svlapprad';
      rad.setAttribute('role', 'button');
      rad.addEventListener('click', (e) => {
        e.stopPropagation();
        radOppen = !radOppen;
        if (radOppen) { radLast = KO.splice(0).sort((a, b) => b.in - a.in); }
        rad.dataset.h = '';
        ritaRad(rad);
      });
      const huvud = ruta.querySelector(':scope > .mgh, :scope > #nathead');
      if (huvud) huvud.after(rad); else ruta.prepend(rad);
    }
    ritaRad(rad);
  }
  function ritaRad(rad) {
    let h;
    if (radOppen) {
      h = `<div class="svlrh"><span>\u{1F514} ${radLast.length} ${radLast.length === 1 ? 'NYHET' : 'NYHETER'}</span><b>${'DÖLJ'} \u{25B4}</b></div>`
        + radLast.map((k) => `<div class="svlrl${viktig(k.cls) ? ' red' : ''}">${esc(k.text)}</div>`).join('');
    } else {
      const sen = KO.reduce((a, k) => (!a || k.in >= a.in ? k : a), null);
      const roda = KO.some((k) => viktig(k.cls));
      h = `<div class="svlrh${roda ? ' red' : ''}"><span>\u{1F514} ${KO.length} ${KO.length === 1 ? 'NYHET' : 'NYHETER'}</span><i>${esc(sen?.text || '')}</i><b>${'VISA'} \u{25B8}</b></div>`;
    }
    if (rad.dataset.h !== h) { rad.innerHTML = h; rad.dataset.h = h; }
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function vaktaLappar() {
    const box = $('#toasts');
    if (!box) { setTimeout(vaktaLappar, 500); return; }
    new MutationObserver((ml) => { for (const m of ml) m.addedNodes.forEach(taEmot); }).observe(box, { childList: true });
  }

  // ---------- ⚙ KARTLAGER ----------
  function kartlager() {
    if ($('#svlager') || !$('#toggles')) return;
    const b = document.createElement('button');
    b.id = 'svlager';
    b.type = 'button';
    b.className = 'tbtn';
    b.textContent = '\u{2699}\u{FE0F} KARTLAGER';
    document.body.appendChild(b);
    b.addEventListener('click', (e) => { e.stopPropagation(); document.body.classList.toggle('svlageroppen'); });
    document.addEventListener('click', (e) => {
      if (!document.body.classList.contains('svlageroppen')) return;
      if (e.target.closest('#toggles, #svlager')) return;
      document.body.classList.remove('svlageroppen');
    }, true);
  }

  // ---------- landets ruta som låda nedifrån ----------
  function lada() {
    const p = $('#infopanel');
    if (!p || p.dataset.sv) return;
    p.dataset.sv = '1';
    const titel = p.querySelector('.ptitle');
    if (titel) {
      const h = document.createElement('span');
      h.className = 'svhandtag';
      h.innerHTML = '<i></i><b>DRA UPP FÖR MER</b>';
      titel.prepend(h);
      let y0 = null, dy = 0;
      titel.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
      titel.addEventListener('touchmove', (e) => { if (y0 != null) dy = e.touches[0].clientY - y0; }, { passive: true });
      titel.addEventListener('touchend', () => {
        if (y0 == null) return;
        if (dy < -24) p.classList.add('svhel');
        else if (dy > 24) p.classList.remove('svhel');
        y0 = null;
      });
      titel.addEventListener('click', (e) => {
        if (e.target.closest('.pclose')) return;
        if (Math.abs(dy) > 24) return;
        p.classList.toggle('svhel');
      });
    }
    const sum = document.createElement('div');
    sum.id = 'svsum';
    p.querySelector('#facthead')?.after(sum);
    const snabb = document.createElement('div');
    snabb.id = 'svsnabb';
    snabb.innerHTML = `<button type="button" class="btn amber" data-s="bygg"></button>
      <button type="button" class="btn" data-s="forband">\u{2694}\u{FE0F} BYGG FÖRBAND</button>
      <button type="button" class="btn" data-s="stader">\u{1F3D9}\u{FE0F} STÄDER</button>
      <button type="button" class="btn" data-s="nation">\u{1F3DB}\u{FE0F} RIKET</button>`;   // u11: ett namn, RIKET
    sum.after(snabb);
    snabb.addEventListener('click', (e) => {
      const v = e.target.closest('[data-s]')?.dataset.s;
      if (!v) return;
      if (v === 'bygg') $('#fdev .armybuild button')?.click();
      else if (v === 'forband') {
        p.classList.add('svhel');
        setTimeout(() => { const f = $('#fbuild'); if (f) p.scrollTop = f.offsetTop - 40; }, 60);
      } else if (v === 'stader') [...p.querySelectorAll('#fbuild button')].find((b) => /\u{1F3D9}/u.test(b.textContent))?.click();
      else if (v === 'nation') $('#nationbtn')?.click();
    });
    const styrka = document.createElement('div');
    styrka.id = 'svstyrka';
    styrka.hidden = true;
    snabb.after(styrka);
    const mer = document.createElement('button');
    mer.id = 'svmer';
    mer.type = 'button';
    mer.textContent = 'MER OM LANDET \u{25BE}';
    styrka.after(mer);
    mer.addEventListener('click', () => { p.classList.toggle('svmeroppen'); p.classList.add('svhel'); });
    const pris = document.createElement('small');
    pris.className = 'svpris';
    $('#justifybtn')?.appendChild(pris);
  }

  // en rad om hur svår starten är (u2): grannarnas storlek mot landets, och ekonomin
  function svarighet(cid) {
    const g = API().globe, f = S()?.facts || {};
    const p = f[cid]?.p || 5e6;
    const nb = [...(g?.neighbors?.[cid] || [])].filter((n) => g.getCountry?.(n));
    const storst = nb.reduce((m, n) => Math.max(m, f[n]?.p || 0), 0);
    let inkomst = 0;
    try { inkomst = M.eco?.countryIncomeOf?.(p, cid) || 0; } catch { /* */ }
    let poang = 0;
    if (!nb.length) poang -= 1;
    if (storst > p * 4) poang += 2; else if (storst > p * 1.6) poang += 1;
    if (nb.length >= 6) poang += 1;
    if (p < 3e6) poang += 1;
    if (inkomst && inkomst < 1.5) poang += 1; else if (inkomst > 6) poang -= 1;   // 💰 per dag, 1 = 100 mn $
    if (!nb.length) return { cls: 'medel', t: '\u{1F3DD}\u{FE0F} LUGN START: INGA LANDGRÄNSER, MEN INGEN GRANNE ATT TA FÖRST' };
    if (poang <= 0) return { cls: 'latt', t: '\u{2B50} LÄTT START: LUGNA GRANNAR, STARK EKONOMI' };
    if (poang <= 2) return { cls: 'medel', t: '\u{2B50}\u{2B50} MEDEL: NÅGRA STARKA GRANNAR' };
    return { cls: 'svar', t: '\u{2B50}\u{2B50}\u{2B50} SVÅR START: MÄKTIGA GRANNAR ELLER LITEN EKONOMI' };
  }

  // styrkan mot ett land (u4): spelets egen snabbstrid med samma förstärkningar som riktiga striden
  function styrka(cid) {
    const s = solo();
    const units = M.units;
    if (!s || !units) return null;
    const c = API().globe?.getCountry?.(cid);
    if (!c) return null;
    const deras = s.countryArmies?.[cid]?.units || units.defenderArmy(c, S().facts?.[cid]);
    const mina = (s.army?.units || []).filter((u) => u.hp > 0);
    let boost = null;
    try { boost = API().battleBoost?.() || null; } catch { /* */ }
    const vinner = (a) => a.length && units.autoResolve(a, deras, boost, null).winner === 0;
    let fler = 0;
    if (!vinner(mina)) {
      const extra = [...mina];
      while (fler < 25) { fler++; extra.push(units.mkUnit(fler % 3 === 0 ? 'MEK' : 'INF', 0)); if (vinner(extra)) break; }
      if (fler >= 25) fler = 25;
    }
    const sold = (u) => { try { return M.real.soldiersText(u); } catch { return ''; } };
    return { mina: mina.length, deras: deras.length, minaS: sold(mina), derasS: sold(deras), vinner: vinner(mina), fler, mycket: deras.length >= Math.max(3, mina.length * 2.5) };
  }

  function ritaLada() {
    const p = $('#infopanel');
    if (!p?.dataset.sv) return;
    const oppen = p.style.display === 'block';
    document.body.classList.toggle('svlada', oppen);
    if (!oppen) { p.classList.remove('svhel', 'svmeroppen'); return; }
    const cid = API().selected?.()?.id;
    const s = solo();
    if (cid && p.dataset.cid !== String(cid)) { p.dataset.cid = String(cid); p.classList.remove('svhel', 'svmeroppen'); p.scrollTop = 0; }
    const egen = !!(s?.claims && cid && s.claims[cid]);
    const valj = $('#claimbtn')?.style.display === 'block';
    if (p.classList.contains('svvalj') !== valj) p.classList.remove('svhel', 'svmeroppen');
    p.classList.toggle('svvalj', valj);
    p.classList.toggle('sveget', egen && !!s?.nation);
    // raden under namnet
    const sum = $('#svsum');
    let sumT = '', sumC = '';
    if (valj && cid) { const d = svarighet(cid); sumT = d.t; sumC = d.cls; }
    if (sum && (sum.textContent !== sumT || sum.dataset.c !== sumC)) { sum.textContent = sumT; sum.dataset.c = sumC; }
    // snabbknapparna i det egna landet
    const bygg = $('#svsnabb [data-s="bygg"]');
    if (bygg) {
      const fb = $('#fdev .armybuild button');
      const rad = fb ? (fb.innerText || '').split('\n').map((x) => x.trim()).filter(Boolean)[1] || '' : '';
      const kost = rad.split(' + ')[0].trim();
      const ny = `\u{1F528} BYGG UT${kost ? ' · ' + kost : ''}`;
      if (bygg.textContent !== ny) bygg.textContent = ny;
      bygg.disabled = !fb || fb.disabled;
      const st = $('#svsnabb [data-s="stader"]');
      if (st) st.hidden = ![...p.querySelectorAll('#fbuild button')].some((b) => /\u{1F3D9}/u.test(b.textContent));
      const na = $('#svsnabb [data-s="nation"]');
      if (na) na.hidden = $('#nationbtn')?.style.display !== 'block';
    }
    // styrkan och priset vid RÄTTFÄRDIGA KRIG
    const jb = $('#justifybtn');
    const box = $('#svstyrka');
    const krig = jb?.style.display === 'block' || $('#attackbtn')?.style.display === 'block';
    if (box) {
      const st = krig && cid && !egen ? styrka(cid) : null;
      let h = '';
      if (st) {
        h = `<div class="svsh">STYRKA</div>
          <div class="svsr"><span>DU</span><b>${st.mina} FÖRBAND</b><i>${st.minaS}</i></div>
          <div class="svsr"><span>${namn(cid)}</span><b>${st.deras} FÖRBAND</b><i>${st.derasS}</i></div>`;
        if (!st.mina) h += `<div class="svsv">\u{26A0}\u{FE0F} DU HAR INGEN ARMÉ. BYGG ${st.fler} FÖRBAND FÖRST: \u{2694}\u{FE0F} ARMÉN</div>`;
        else if (!st.vinner) h += `<div class="svsv">\u{26A0}\u{FE0F} DU FÖRLORAR TROLIGEN. BYGG ${st.fler} FÖRBAND TILL FÖRST.</div>`;
        else h += '<div class="svsok">\u{2714}\u{FE0F} DU BÖR VINNA</div>';
      }
      if (box.dataset.h !== h) { box.innerHTML = h; box.dataset.h = h; }
      box.hidden = !h;
      p.classList.toggle('svvarnar', !!st && !st.vinner);
    }
    const pris = jb?.querySelector('.svpris');
    if (pris && M.war && s?.stats?.justtime) {
      const pp = Object.values(M.war.CASUS_BELLI).map((c) => c.ppCost).filter((x) => x > 0);
      const lo = Math.min(...pp), hi = Math.max(...pp);
      let dagar = 0;
      try { dagar = M.war.justifyDays(s.stats.justtime.total); } catch { /* */ }
      const t = `${lo === hi ? lo : lo + '–' + hi} \u{2696}\u{FE0F}${dagar ? ` · ${dagar} DAGAR` : ''}`;
      if (pris.textContent !== t) pris.textContent = t;
    }
  }

  // ---------- striden (u5) ----------
  function striden() {
    const bat = $('#battle');
    if (!bat) return;
    const t = $('#btitle'), hud = $('#battlehud');
    // rubriken ovanför fältet (i stående läge), tillbaka i raden annars
    if (t && hud) {
      if (STAND.matches && t.parentElement === hud) bat.prepend(t);
      else if (!STAND.matches && t.parentElement === bat) hud.prepend(t);
    }
    let tips = $('#svtips');
    if (!tips) { tips = document.createElement('div'); tips.id = 'svtips'; $('#bstatus')?.after(tips); }
    const b = S()?.battle;
    let txt = '';
    // a2 (12-21): raden följer turen och säger samma sak som stridens statusrad. Förut stod «FIENDEN GÖR SITT DRAG» under
    // ditt eget anfall (b.busy), och realtidsstriden (ingen tur) fick fiendens rad hela tiden.
    const tur = b && bat.classList.contains('show') && !b.done && b.units && b.turn != null && (b.mySide ?? 0) >= 0;
    const egen = tur && b.turn === (b.mySide ?? 0);
    if (tur) {
      const me = b.mySide ?? 0;
      const mina = b.units.filter((u) => u.side === me && u.hp > 0);
      if (!egen) txt = 'FIENDEN GÖR SITT DRAG …';
      else if (b.busy) txt = 'DITT FÖRBAND ANFALLER …';
      else if (b.sel) txt = 'TRYCK PÅ EN LJUS RUTA FÖR ATT FLYTTA – ELLER PÅ EN FIENDE FÖR ATT ANFALLA';
      else if (mina.some((u) => u.moved) && mina.some((u) => !u.moved)) txt = 'NÄSTA FÖRBAND – ELLER TRYCK PÅ AVSLUTA DRAG \u{25B6}';
      else txt = 'DIN TUR: TRYCK PÅ DITT FÖRBAND, SEDAN PÅ EN RUTA ELLER EN FIENDE';
    }
    if (tips.textContent !== txt) tips.textContent = txt;
    tips.dataset.tur = !tur ? '' : egen ? 'din' : 'fiende';
    // AVSLUTA DRAG tonas ner medan fienden spelar och medan ditt anfall pågår (knappen gör då ingenting)
    const slut = $('#bEndTurn');
    if (slut) {
      const vantar = !!tur && (!egen || !!b.busy);
      if (slut.classList.contains('svvantar') !== vantar) { slut.classList.toggle('svvantar', vantar); slut.setAttribute('aria-disabled', vantar ? 'true' : 'false'); }
    }
    // statusraden ändras av striden själv: rita tipsraden direkt, inte först vid nästa varv (250 ms)
    const st = $('#bstatus');
    if (st && !st.__svObs) { st.__svObs = new MutationObserver(() => striden()); st.__svObs.observe(st, { childList: true, characterData: true, subtree: true }); }
    // förvalet i valet av stridstyp: taktik
    const a = $('#chA');
    if (a && !a.dataset.rek) a.dataset.rek = '\u{2605} REKOMMENDERAS';
  }

  // ---------- faktionsvalet (m4): det rekommenderade valet överst och markerat ----------
  // Järngardet («bäst på inget, bra på allt») är rekommenderat för nybörjare: kortet flyttas först och får ett märke.
  const REK_FX = 'jarngardet';
  function faktionerna() {
    const lista = $('#factionlist');
    if (!lista || !$('#factionpick')?.classList.contains('show')) return;
    const k = lista.querySelector(`.cbcard[data-fid="${REK_FX}"]`) || lista.querySelector('.cbcard');
    if (!k || k.classList.contains('svrek')) return;
    k.classList.add('svrek');
    k.dataset.rek = '\u{2605} REKOMMENDERAS';
    lista.prepend(k);
  }

  // ---------- skälet för krig (m10): det som passar förmarkerat, texterna på en rad med «MER» ----------
  // Annektering passar när politiska makten räcker (då blir hela landet ditt), annars det dyraste skälet som går att
  // betala. Kortets fyra rader fälls ihop till beskrivningens första rad; MER fäller ut resten.
  function skalen() {
    const lista = $('#cblist');
    if (!lista || !$('#cbchooser')?.classList.contains('show')) return;
    const kort = [...lista.querySelectorAll('.cbcard')];
    if (!kort.length || lista.dataset.svklar === String(kort.length) && kort[0].classList.contains('svkort')) return;
    const pp = S()?.solo?.res?.pp ?? 0;
    const pris = (k) => +(k.querySelector('.cbn')?.textContent.match(/(\d+)\s*\u{2696}/u)?.[1] || 0);
    const rad = kort.map((k, i) => ({ k, i, p: pris(k) }));
    const rek = (rad.find((r) => r.i === 0 && r.p <= pp) || rad.filter((r) => r.p <= pp).sort((a, b) => b.p - a.p)[0])?.k;
    for (const k of kort) {
      k.classList.add('svkort');
      k.classList.toggle('svrek', k === rek);
      if (k === rek) k.dataset.rek = '\u{2605} REKOMMENDERAS';
      if (!k.querySelector('.svmer')) {
        const m = document.createElement('button');
        m.className = 'svmer';
        m.textContent = 'MER';
        m.addEventListener('click', (e) => { e.stopPropagation(); k.classList.toggle('svoppen'); m.textContent = k.classList.contains('svoppen') ? 'MINDRE' : 'MER'; }, true);
        k.querySelector('.cbn')?.after(m);
      }
    }
    if (rek && lista.firstElementChild !== rek) lista.prepend(rek);
    lista.dataset.svklar = String(kort.length);
  }

  // ---------- RIKET → LAGAR (apprapporten 21 dec, u5): förklaringen på en rad som går att fälla ut ----------
  // Webben skriver tre rutor förklaring (byteskostnad, ideologisk harmoni, ✨/💀/buffad) före första lagen. De läggs i en
  // ihopfälld rad, så att lagarna syns direkt. Rutan ritas om av spelet vid varje lagbyte; raden minns om den är öppen.
  let lagInfoOppen = false;
  function lagInfo() {
    const nat = $('#nation');
    const body = $('#natbody');
    if (!body || !nat?.classList.contains('show') || nat.dataset.tab !== 'lagar') return;
    const pp = Math.floor(solo()?.res?.pp ?? 0);
    const sumText = `\u{24D8} ${'SÅ FUNGERAR LAGARNA'} · ${'DU HAR'} ${pp} \u{2696}\u{FE0F}`;
    let d = body.querySelector(':scope > details.svlaginfo');
    if (!d) {
      const forst = [];
      for (const el of body.children) {
        if (el.id === 'lawconfirm' || el.classList.contains('statbar') || el.classList.contains('lawcat')) break;
        if (el.tagName === 'DIV') forst.push(el);
      }
      if (!forst.length) return;
      d = document.createElement('details');
      d.className = 'svlaginfo';
      d.open = lagInfoOppen;
      d.innerHTML = '<summary><span></span><b>\u{25BE}</b></summary>';
      d.append(...forst);
      body.prepend(d);
      d.addEventListener('toggle', () => { lagInfoOppen = d.open; });
    }
    const sp = d.querySelector('summary span');
    if (sp && sp.textContent !== sumText) sp.textContent = sumText;
  }
  const vaktaLagar = () => {
    const b = $('#natbody');
    if (!b) { setTimeout(vaktaLagar, 500); return; }
    new MutationObserver(lagInfo).observe(b, { childList: true });
  };
  vaktaLagar();

  // ---------- RYMDEN (u9): nedre raden ligger kvar, KARTAN/RIKET … tar en tillbaka till jorden ----------
  const iRymden = () => !!$('#spaceview')?.classList.contains('show');
  document.addEventListener('click', (e) => {
    const v = e.target.closest?.('#mrail [data-v]')?.dataset.v;
    if (!v || !iRymden()) return;
    if (v === 'rymden') { e.stopPropagation(); e.preventDefault(); return; }   // redan där
    if (v !== 'mer') $('#spacetabs [data-body="earth"]')?.click();          // stänger rymden, sedan gör knappen sitt
  }, true);
  function rymden() {
    const pa = iRymden();
    document.body.classList.toggle('svrymd', pa);
    if (!pa || !STAND.matches) return;
    // upphovsraden under flikarna (förr låg den ovanpå panelens knapp)
    const tabs = $('#spacetabs')?.getBoundingClientRect(), cr = $('#spacecredit');
    if (tabs && cr && tabs.height) { const top = Math.round(tabs.bottom + 4) + 'px'; if (cr.style.top !== top) cr.style.top = top; }
    // lapparna under flikarna (de låg över JORDEN/MÅNEN/MARS), panelen slutar ovanför flikarna
    if (tabs?.height) {
      const v = Math.round(tabs.bottom + 30) + 'px';
      if (document.body.style.getPropertyValue('--svrymdtopp') !== v) document.body.style.setProperty('--svrymdtopp', v);
    }
  }

  // ---------- HELA RYMDEN efter den gratis månlandningen (p5) ----------
  // PROVA RYMDEN (ogonblick.js, s7) ger en gratis expedition till månen. När den har landat visas köpet HELA RYMDEN
  // (rymd-alla, finns redan i butiken – samma köp och pris) en gång, med vad Mars och Venus ger. Bara när rymden inte
  // redan är köpt, och bara när inget annat ligger framme.
  const P5 = 'imperium.app.helarymden';
  const B = () => window.__appBelon || null;
  const lugntP5 = () => !S()?.battle && !document.documentElement.classList.contains('gaktiv')
    && !document.querySelector('.overlay.show, #battle.show, #eventovl.show, #msheet.show, #appmeny.oppen, #appogk.show, #klinch[style*="flex"]');
  function helaRymden() {
    if (ls(P5) || S()?.mode !== 'solo') return;
    const sp = solo()?.space, mane = sp?.bodies?.moon;
    if (sp?.trial?.moon !== 'used' || !mane?.landed || mane.pending) return;
    const gate = window.__imperiumSpaceGate;
    let lasta = false;
    try { lasta = !!gate?.locked?.('moon') && !!gate?.locked?.('venus'); } catch { /* */ }
    if (!lasta) { ls(P5, 'agd'); return; }   // redan köpt (eller webben, där rymden är öppen): visas aldrig
    if (!lugntP5()) return;
    ls(P5, '1');
    visaHelaRymden();
  }
  function visaHelaRymden() {
    const b = B();
    const p = b?.produkt?.('rymd-alla');
    if (!p) return;
    try { b.stat?.('h', 'erbjudande_visat', { plats: 'manlandning', sku: 'rymden.alla' }); } catch { /* */ }
    let ov = $('#apphelarymd');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'apphelarymd';
      ov.className = 'overlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="card">
      <div class="hrband">\u{1F315} ${'DU HAR LANDAT PÅ MÅNEN!'}</div>
      <div class="logo">${p.namn}</div>
      <div class="hrtext">${'DIN GRATIS EXPEDITION ÄR FRAMME. MED HELA RYMDEN SKJUTER DU UPP SÅ MYCKET DU VILL – OCH TAR STEGET VIDARE.'}</div>
      <div class="hrrad"><span>\u{1F315}</span><div><b>${'MÅNEN'}</b>${'311 TERRITORIER, HELIUM-3 OCH METALLER. XHOLSVÄRMEN LANDAR PÅ BAKSIDAN.'}</div></div>
      <div class="hrrad"><span>\u{1F534}</span><div><b>${'MARS'}</b>${'345 TERRITORIER, IS OCH JÄRN. KARMINVÄLDET ÄGER PLANETEN OCH HÅLLER OLYMPUS MONS.'}</div></div>
      <div class="hrrad"><span>\u{1F7E1}</span><div><b>${'VENUS'}</b>${'322 TERRITORIER, DEN STARKASTE ARTEN – VESPERHOVET – OCH FYRA RELIKER.'}</div></div>
      <div class="hrtext hrdim">${'BESEGRA EN ART OCH DU KAN BÖRJA SOM DEN I NYA SPEL. KÖPET GÄLLER FÖR ALLTID.'}</div>
      <button class="btn amber" id="hrkop">\u{1F30C} ${'HELA RYMDEN'} <span id="hrpris"></span></button>
      <div class="err" id="hrmsg"></div>
      <button class="btn" id="hrsen">${'SENARE'}</button>
    </div>`;
    ov.classList.add('show');
    const stang = () => ov.classList.remove('show');
    ov.querySelector('#hrsen').addEventListener('click', () => { stang(); b.meddela?.(`\u{1F30C} ${'HELA RYMDEN FINNS I BUTIKEN'}`, 3500); });
    b.pris?.('rymd-alla').then((pr) => { const e = ov.querySelector('#hrpris'); if (e) e.textContent = pr ? `· ${pr}` : ''; });
    const k = ov.querySelector('#hrkop');
    k.addEventListener('click', async () => {
      k.disabled = true;
      const m = ov.querySelector('#hrmsg');
      m.textContent = '…';
      const svar = await b.kop?.('rymd-alla', 'efter_manlandning');
      m.textContent = svar || '';
      if (/TACK/.test(svar || '')) setTimeout(stang, 1800); else k.disabled = false;
    });
  }

  // ---------- allt tillsammans ----------
  function tick() {
    const pa = STAND.matches;
    document.body.classList.toggle('svp', pa);
    faktionerna();
    skalen();
    lagInfo();
    rymden();
    helaRymden();
    if (!pa) { striden(); return; }
    toppraden();
    fartKnapp();
    kartlager();
    lada();
    ritaLada();
    ko();
    striden();
    document.body.classList.toggle('svvaljer', valjer());
    document.body.classList.toggle('svispel', iSpel());
  }
  vaktaLappar();
  STAND.addEventListener?.('change', tick);
  setInterval(tick, 250);
  // landets ruta ritas om av spelet: rita lådan direkt efteråt, inte först vid nästa varv
  const vaktaRuta = () => {
    const p = $('#infopanel');
    if (!p) { setTimeout(vaktaRuta, 500); return; }
    new MutationObserver(() => requestAnimationFrame(ritaLada)).observe(p, { attributes: true, attributeFilter: ['style'], subtree: true, childList: true });
  };
  vaktaRuta();
  window.__spelvy = { tick, lapp, ko: () => ({ visas: visas?.text || null, vantar: KO.map((k) => k.text) }), styrka, svarighet, fart };
})();
