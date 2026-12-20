// IMPERIUM V5.24 — FLAGGSKAPARENS REGLAGE (läget 'flag' i designfönstret #designer i main.js).
// Carl: «Utveckla också flaggskaparen med symboler och annat enormt mycket annat».
// main.js äger fönstret, förhandsvisningen (dzPreview, med NAVA-betyget) och flaggbytet (dekret/riksdag/folkomröstning);
// den här filen bygger reglagen: mallar i grupper, sex färger, upp till fyra symbollager ur biblioteket (sök + kategorier,
// färg, kontur, plats — också fritt genom att dra på flaggan —, storlek, vridning, spegling, antal och ordning), mönster,
// text och band, kant och fransar, format, färdiga förslag, slumpa och ångra/gör om.
// Utkastet (dz.draft) ändras på plats; varje ändring sparas i ångra-listan.
// 5.38: symbolbiblioteket har ~620 symboler i 21 kategorier (sökrutan söker i alla), och UNIONSFLAGGAN: opt.realm =
// länderna i riket ({ a2, name, kind }); de väljs till d.flags och ritas av mallarna i gruppen UNIONER, och fliken
// RIKETS FLAGGOR i biblioteket gör ett lager till ett lands flagga (s = '@SE').

import {
  LAYOUTS, LAYOUT_GROUPS, LAYOUT_COLORS, FLAG_PALETTE, SYMBOLS, SYMBOL_CATS, EMOJI, shapeSvg, flagSvg, cleanSpec, randomSpec, presetSpecs,
  specFromFlag, newLayer, MAX_LAYERS, COUNTS, ARRANGE, POSITIONS, PATTERNS, FONTS, TEXT_POS, RATIO_LIST,
  MAX_FLAGS, UNION_FLAGS, isUnionLayout, setRealFlagColors, loadRealFlag, hasRealFlag,
} from './flagmaker.js';
import { nationColors } from './blocs.js';

// riktiga flaggor som inte hämtats än ritas i landets färger (blocs.js), okända länder i en stabil färg ur koden
setRealFlagColors((a2) => nationColors(a2, a2.charCodeAt(0) * 31 + a2.charCodeAt(1)));
// när nya flaggbilder har hämtats ritas flaggskaparen om (main.js ritar om globens banér själv)
globalThis.addEventListener?.('imperium-realflags', () => { if (ui.draft && document.querySelector('#designer.show #dzPrev .dzflag')) ui.rerender?.(); });

const ui = { draft: null, undo: [], redo: [], pending: null, slot: 0, layer: 0, cat: 'stjarnor', q: '', lg: 'alla', lcol: 'fill', tcol: 'text', keys: false, rerender: null };
const MAX_UNDO = 80;
const eq = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// lagrets bild som liten ikon
const flagIcon = (a2, w = 24) => { loadRealFlag(a2); return `<img class="dzrf" src="https://flagcdn.com/w40/${a2.toLowerCase()}.png" width="${w}" height="${Math.round(w * 2 / 3)}" alt="${a2}" loading="lazy">`; };
const symIcon = (s, size = 22) => (SYMBOLS[s] ? `<svg viewBox="0 0 100 100" width="${size}" height="${size}">${shapeSvg(s, '#e8f4ff')}</svg>`
  : s?.[0] === '@' ? flagIcon(s.slice(1), Math.round(size * 1.1)) : `<span style="font-size:${Math.round(size * 0.8)}px;line-height:1">${s}</span>`);
// hur många symboler varje kategori har (räknas en gång)
let CAT_COUNT = null;
const catCount = () => { if (!CAT_COUNT) { CAT_COUNT = {}; for (const v of Object.values(SYMBOLS)) CAT_COUNT[v.cat] = (CAT_COUNT[v.cat] || 0) + 1; } return CAT_COUNT; };

function snapshot() { return JSON.stringify(ui.draft); }
function restore(str) {
  const d = ui.draft;
  for (const k of Object.keys(d)) delete d[k];
  Object.assign(d, JSON.parse(str));
}
function commit(before) {
  if (before == null || before === snapshot()) return;
  ui.undo.push(before);
  if (ui.undo.length > MAX_UNDO) ui.undo.shift();
  ui.redo = [];
}
function undo() { if (!ui.undo.length) return; ui.redo.push(snapshot()); restore(ui.undo.pop()); ui.rerender?.(); }
function redo() { if (!ui.redo.length) return; ui.undo.push(snapshot()); restore(ui.redo.pop()); ui.rerender?.(); }

// opt: { rerender, preview, prev (#dzPrev), nc (landets färger), ideo (ideologins fana i blocs.js-format eller null) }
export function renderFlagControls(ctl, d, opt) {
  if (ui.draft !== d) {
    ui.draft = d; ui.undo = []; ui.redo = []; ui.pending = null; ui.layer = 0; ui.slot = 0;
    if (!Array.isArray(d.layers) || d.colors?.length < 6) restore(JSON.stringify(cleanSpec(d)));
    ui.lg = LAYOUTS.find(([id]) => id === d.layout)?.[2] || 'alla';   // mallgruppen som flaggan redan hör till
  }
  ui.rerender = opt.rerender;
  if (!ui.keys) {   // Ctrl+Z / Ctrl+Y när flaggskaparen är öppen
    ui.keys = true;
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) || !document.querySelector('#designer.show #dzPrev .dzflag')) return;
      const a = document.activeElement;
      if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'range' && a.type !== 'color'))) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    });
  }
  const el = (tag, cls, html) => { const x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; };
  const sec = (t, parent = ctl) => { const x = el('div', 'dzsec'); x.textContent = t; parent.appendChild(x); return x; };
  const row = (cls = 'dzrow', parent = ctl) => { const x = el('div', cls); parent.appendChild(x); return x; };
  const btn = (parent, html, on, fn, title = '') => {
    const b = el('button', 'dzb' + (on ? ' on' : ''), html);
    if (title) b.title = title;
    b.addEventListener('click', () => { const before = snapshot(); fn(); commit(before); opt.rerender(); });
    parent.appendChild(b);
    return b;
  };
  // mobilen: förhandsflaggan ligger annars längst ner, under alla reglage — en liten kopia följer med överst
  const mini = el('div', 'dzmobprev');
  ctl.appendChild(mini);
  const drawMini = () => { mini.innerHTML = flagSvg(d, 150); };
  drawMini();
  const preview = () => { opt.preview(); drawMini(); };
  // en ändring som pågår (reglage, färgväljare, text) sparas i ångra-listan när den är klar
  const live = (fn) => { if (ui.pending == null) ui.pending = snapshot(); fn(); preview(); };
  const done = (redraw = true) => { if (ui.pending != null) { commit(ui.pending); ui.pending = null; } if (redraw) opt.rerender(); };
  // en knapp som inte ändrar utkastet själv (ångra, gör om)
  const plain = (parent, html, fn, title, off) => {
    const b = el('button', 'dzb', html);
    if (title) b.title = title;
    if (off) b.style.opacity = '0.4';
    b.addEventListener('click', fn);
    parent.appendChild(b);
    return b;
  };
  const colorRow = (cur, fn, list = FLAG_PALETTE, parent = ctl) => {
    const r = row('dzrow dzcols', parent);
    for (const c of list) {
      const b = btn(r, '', eq(cur, c), () => fn(c), c.toUpperCase());
      b.style.background = c; b.classList.add('dzc');
    }
    const inp = el('input');
    inp.type = 'color'; inp.value = /^#[0-9a-f]{6}$/i.test(cur || '') ? cur : '#888888'; inp.title = 'EGEN FÄRG';
    inp.addEventListener('input', () => live(() => fn(inp.value)));
    inp.addEventListener('change', done);
    r.appendChild(inp);
  };
  const slider = (parent, label, min, max, step, val, fn, fmt = (v) => v) => {
    const w = el('label', 'dzrange');
    const s = el('span', null, label), o = el('b', null, fmt(val));
    const i = el('input');
    i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = val;
    i.addEventListener('input', () => live(() => { fn(+i.value); o.textContent = fmt(+i.value); }));
    i.addEventListener('change', done);
    w.append(s, i, o);
    parent.appendChild(w);
  };
  // texten ritas om medan man skriver; reglagen byggs bara om när något nytt ska visas (redraw), annars
  // försvinner knappen man klickar på mitt i klicket
  const textIn = (label, val, max, fn, redraw = () => false) => {
    const l = el('label', 'rnrow'); l.textContent = label;
    const i = el('input', 'field');
    i.maxLength = max; i.value = val || ''; i.spellcheck = false;
    i.addEventListener('input', () => live(() => fn(i.value.replace(/[<>"&]/g, ''))));
    i.addEventListener('change', () => done(redraw()));
    l.appendChild(i); ctl.appendChild(l);
  };

  // ---------- verktygsraden ----------
  const tb = row('dzrow dztools');
  plain(tb, `\u{21B6} ÅNGRA${ui.undo.length ? ` <small>${ui.undo.length}</small>` : ''}`, undo, 'CTRL+Z', !ui.undo.length);
  plain(tb, '\u{21B7} GÖR OM', redo, 'CTRL+Y', !ui.redo.length);
  btn(tb, '\u{1F3B2} SLUMPA ALLT', false, () => { restore(JSON.stringify({ ...randomSpec(opt.nc), name: d.name })); ui.layer = 0; });
  btn(tb, '\u{1F3A8} SLUMPA FÄRGER', false, () => {
    const pal = [...(opt.nc || []), ...FLAG_PALETTE];
    const used = new Set();
    d.colors = d.colors.map(() => { let c; for (let k = 0; k < 12; k++) { c = pick(pal); if (!used.has(c)) break; } used.add(c); return c; });
  });
  if (opt.nc?.length) btn(tb, '\u{1F6A9} LANDETS FÄRGER', false, () => { opt.nc.slice(0, 6).forEach((c, i) => { d.colors[i] = c; }); });

  // ---------- mallen ----------
  sec(`MALL — ${LAYOUTS.length} ATT VÄLJA MELLAN`);
  const gr = row('dzrow dztabs');
  for (const [k, t] of [['alla', 'ALLA'], ...LAYOUT_GROUPS]) btn(gr, t, ui.lg === k, () => { ui.lg = k; });
  const lr = row('dzrow dzlay');
  const bare = { ...d, layers: [], text: null, pat: null, edge: null, fringe: null, ratio: '3:2' };
  for (const [id, name, grp] of LAYOUTS) {
    if (ui.lg !== 'alla' && grp !== ui.lg) continue;
    btn(lr, flagSvg({ ...bare, layout: id }, 44) + `<small>${name}</small>`, d.layout === id, () => { d.layout = id; });
  }

  // ---------- färgerna ----------
  const nUsed = LAYOUT_COLORS[d.layout] || 4;
  sec('FÄRGER — VÄLJ FÄLT, SEDAN FÄRG');
  const sr = row();
  d.colors.forEach((c, i) => {
    const b = btn(sr, `<i style="background:${c}"></i>FÄLT ${i + 1}`, ui.slot === i, () => { ui.slot = i; }, i < nUsed ? '' : 'MALLEN ANVÄNDER INTE DEN HÄR FÄRGEN');
    b.classList.add('dzslot');
    if (i >= nUsed) b.style.opacity = '0.45';
  });
  btn(sr, '\u{21BB} FLYTTA RUNT', false, () => { const k = Math.max(2, nUsed); const head = d.colors.slice(0, k); d.colors.splice(0, k, ...head.slice(1), head[0]); }, 'FÄRGERNA BYTER FÄLT');
  colorRow(d.colors[ui.slot], (c) => { d.colors[ui.slot] = c; });

  // ---------- 5.38: unionsflaggan ----------
  const realm = (opt.realm || []).filter((x) => /^[A-Z]{2}$/.test(x.a2 || ''));
  const nameOf = (a2) => realm.find((x) => x.a2 === a2)?.name || a2;
  d.flags = Array.isArray(d.flags) ? d.flags : [];
  const fillFlags = () => { for (const x of realm) { if (d.flags.length >= MAX_FLAGS) break; if (!d.flags.includes(x.a2)) d.flags.push(x.a2); } };
  sec(`\u{1F30D} UNIONSFLAGGAN — ${realm.length} ${realm.length === 1 ? 'LAND' : 'LÄNDER'} I RIKET, ${d.flags.length} AV ${MAX_FLAGS} PÅ FLAGGAN`);
  if (realm.length < 2) ctl.appendChild(el('div', 'dzhint', 'ERÖVRA, ANNEKTERA ELLER GÖR LÄNDER TILL LYDSTATER — DÅ KAN DERAS FLAGGOR VARA MED I DIN FLAGGA'));
  const ur = row('dzrow dzunion');
  const others = d.flags.filter((a2) => !realm.some((x) => x.a2 === a2)).map((a2) => ({ a2, name: a2, kind: 'TIDIGARE' }));
  for (const x of [...realm, ...others]) {
    const on = d.flags.includes(x.a2);
    btn(ur, `${flagIcon(x.a2, 24)}<small>${esc(String(x.name).toUpperCase().slice(0, 16))}</small><small class="dzk">${on ? '\u{2714} ' + (d.flags.indexOf(x.a2) + 1) : esc(x.kind || '')}</small>`, on, () => {
      if (on) d.flags.splice(d.flags.indexOf(x.a2), 1);
      else if (d.flags.length < MAX_FLAGS) d.flags.push(x.a2);
      if (!on && !isUnionLayout(d.layout)) d.layout = d.flags.length >= 4 ? 'uQuarter' : d.flags.length >= 2 ? 'uSide' : 'uCanton';
    }, on ? 'TA BORT FLAGGAN UR UNIONEN' : 'TA MED FLAGGAN I UNIONEN');
  }
  if (realm.length || d.flags.length) {
    const ua = row();
    if (realm.length) btn(ua, '\u{2795} HELA RIKET', false, () => { fillFlags(); if (!isUnionLayout(d.layout)) d.layout = d.flags.length > 4 ? 'uGrid' : d.flags.length === 4 ? 'uQuarter' : 'uSide'; }, `ALLA LÄNDER I RIKET (HÖGST ${MAX_FLAGS})`);
    if (d.flags.length) btn(ua, '\u{2716} RENSA', false, () => { d.flags = []; });
    if (d.flags.length > 1) btn(ua, '\u{21BB} BYT ORDNING', false, () => { d.flags.push(d.flags.shift()); }, 'DEN FÖRSTA FLAGGAN HAMNAR SIST — I UNIONSHÖRNET SYNS DEN FÖRSTA');
    const ul = row('dzrow dzlay');
    const bare = { ...d, layers: [], text: null, pat: null, edge: null, fringe: null, ratio: '3:2', flags: d.flags.length ? d.flags : realm.slice(0, MAX_FLAGS).map((x) => x.a2) };
    for (const [id, name] of LAYOUTS.filter(([, , grp]) => grp === 'union')) {
      btn(ul, flagSvg({ ...bare, layout: id }, 44) + `<small>${name}</small>`, d.layout === id, () => { d.layout = id; if (!d.flags.length) fillFlags(); },
        UNION_FLAGS[id] ? `VISAR ${UNION_FLAGS[id] === 1 ? 'DEN FÖRSTA FLAGGAN' : `DE ${UNION_FLAGS[id]} FÖRSTA FLAGGORNA`}` : 'VISAR ALLA FLAGGOR');
    }
    ctl.appendChild(el('div', 'dzhint', '\u{1F3F3}\u{FE0F} ETT ENSKILT LANDS FLAGGA SOM SYMBOL: LÄGG TILL ETT LAGER OCH VÄLJ FLIKEN RIKETS FLAGGOR'));
  }

  // ---------- symbolerna ----------
  if (ui.layer >= d.layers.length) ui.layer = Math.max(0, d.layers.length - 1);
  const L = d.layers[ui.layer] || null;
  sec(`SYMBOLER — ${d.layers.length} AV ${MAX_LAYERS} LAGER`);
  const lt = row('dzrow dzlayers');
  d.layers.forEach((x, i) => btn(lt, `${symIcon(x.s, 18)}<small>LAGER ${i + 1}</small>`, ui.layer === i, () => { ui.layer = i; }));
  if (d.layers.length < MAX_LAYERS) {
    btn(lt, `<span style="font-size:14px">+</span><small>NYTT LAGER</small>`, false, () => {
      const c = pick(['#ffffff', '#ffcd00', '#000000'].filter((x) => !eq(x, d.colors[0])));
      d.layers.push(newLayer('star5', c,d.layers.length ? { p: pick(['canton', 'top', 'bottom', 'fly']), z: 0.4 } : {}));
      ui.layer = d.layers.length - 1;
    }, 'LÄGG TILL EN SYMBOL TILL');
  }
  if (L) {
    const la = row();
    btn(la, '\u{2716} TA BORT LAGRET', false, () => { d.layers.splice(ui.layer, 1); ui.layer = Math.max(0, ui.layer - 1); });
    if (d.layers.length < MAX_LAYERS) btn(la, '\u{29C9} KOPIERA', false, () => { d.layers.splice(ui.layer + 1, 0, { ...L, x: clamp01(L.x + 0.08), y: clamp01(L.y + 0.08) }); ui.layer++; });
    if (ui.layer < d.layers.length - 1) btn(la, '\u{2191} FRAMÅT', false, () => { const i = ui.layer; [d.layers[i], d.layers[i + 1]] = [d.layers[i + 1], d.layers[i]]; ui.layer++; }, 'RITAS OVANPÅ LAGRET EFTER');
    if (ui.layer > 0) btn(la, '\u{2193} BAKÅT', false, () => { const i = ui.layer; [d.layers[i], d.layers[i - 1]] = [d.layers[i - 1], d.layers[i]]; ui.layer--; }, 'RITAS UNDER LAGRET FÖRE');
  }
  // biblioteket: sökruta och kategorier
  const lib = el('div', 'dzlib'); ctl.appendChild(lib);
  const search = el('input', 'field dzsearch');
  search.placeholder = `\u{1F50D} SÖK BLAND ${Object.keys(SYMBOLS).length} SYMBOLER (T.EX. ÖRN, KRONA, SOL)`;
  search.value = ui.q; search.spellcheck = false;
  lib.appendChild(search);
  const ct = row('dzrow dztabs', lib);
  const cc = catCount();
  const flagTab = realm.length || d.flags.length ? [['flaggor', '\u{1F3F3}\u{FE0F} RIKETS FLAGGOR', realm.length + others.length]] : [];
  if (ui.cat === 'flaggor' && !flagTab.length) ui.cat = 'stjarnor';
  for (const [k, t, n] of [...flagTab, ...SYMBOL_CATS.map(([k2, t2]) => [k2, t2, cc[k2] || 0]), ['bilder', 'BILDER', EMOJI.length]]) {
    btn(ct, `${t} <small>${n}</small>`, !ui.q && ui.cat === k, () => { ui.cat = k; ui.q = ''; });
  }
  const grid = row('dzrow dzsyms', lib);
  const choose = (s) => {
    if (L) L.s = s;
    else { d.layers.push(newLayer(s, pick(['#ffffff', '#ffcd00', '#000000'].filter((x) => !eq(x, d.colors[0]))))); ui.layer = d.layers.length - 1; }
  };
  const fillGrid = () => {
    grid.innerHTML = '';
    const q = ui.q.trim().toUpperCase();
    if (!q && ui.cat === 'bilder') { for (const e of EMOJI) btn(grid, e, L?.s === e, () => choose(e)); return; }
    // rikets flaggor (fliken, eller länder vars namn matchar sökningen)
    const fl = [...realm, ...others].filter((x) => (q ? String(x.name).toUpperCase().includes(q) || x.a2 === q : !q && ui.cat === 'flaggor'));
    for (const x of fl) btn(grid, flagIcon(x.a2, 26), L?.s === '@' + x.a2, () => choose('@' + x.a2), String(x.name).toUpperCase()).classList.add('dzflagbtn');
    if (!q && ui.cat === 'flaggor') { if (!fl.length) grid.appendChild(el('div', 'dzsec', 'INGA LÄNDER I RIKET ÄN')); return; }
    const ids = Object.keys(SYMBOLS).filter((id) => (q ? SYMBOLS[id].n.includes(q) || id.toUpperCase().includes(q) : SYMBOLS[id].cat === ui.cat));
    for (const id of ids) btn(grid, symIcon(id), L?.s === id, () => choose(id), SYMBOLS[id].n);
    if (!ids.length && !fl.length) grid.appendChild(el('div', 'dzsec', 'INGEN SYMBOL HETER SÅ'));
  };
  search.addEventListener('input', () => { ui.q = search.value.replace(/[<>"&]/g, ''); [...ct.children].forEach((b) => b.classList.toggle('on', false)); fillGrid(); });
  fillGrid();
  // det valda lagret
  if (L) {
    const shape = !!SYMBOLS[L.s], isFlag = L.s[0] === '@';
    const lcol = isFlag ? 'outline' : ui.lcol;
    sec(`LAGER ${ui.layer + 1}: ${shape ? SYMBOLS[L.s].n : isFlag ? `FLAGGA — ${esc(String(nameOf(L.s.slice(1))).toUpperCase())}` : 'BILD'}`);
    if (shape || isFlag) {
      const tr = row();
      for (const [k, t, c] of isFlag ? [['outline', 'RAMEN', L.o || '#000000']] : [['fill', 'SYMBOLEN', L.c], ['outline', 'KONTUREN', L.o || '#000000']]) {
        btn(tr, `<i style="background:${c}"></i>${t}`, lcol === k, () => { ui.lcol = k; if (k === 'outline' && !L.o) { L.o = '#000000'; L.w = L.w || 4; } }).classList.add('dzslot');
      }
      if (lcol === 'outline') {
        for (const [w, t] of [[0, 'INGEN'], [2, 'TUNN'], [4, 'MELLAN'], [7, 'TJOCK']]) btn(tr, t, (L.w || 0) === w || (w === 0 && !L.o), () => { L.w = w; if (!w) L.o = null; else L.o ||= '#000000'; });
        colorRow(L.o, (c) => { L.o = c; if (!L.w) L.w = 4; });
      } else colorRow(L.c, (c) => { L.c = c; });
    }
    sec('PLATS');
    const pr = row();
    for (const [k, t] of POSITIONS) btn(pr, t, L.p === k, () => { L.p = k; });
    const sl = row('dzrow dzsliders');
    if (L.p === 'free') {
      slider(sl, 'SIDLED', 0, 1, 0.01, L.x, (v) => { L.x = v; }, (v) => Math.round(v * 100) + ' %');
      slider(sl, 'HÖJDLED', 0, 1, 0.01, L.y, (v) => { L.y = v; }, (v) => Math.round(v * 100) + ' %');
    }
    slider(sl, 'STORLEK', 0.1, 1.3, 0.02, L.z, (v) => { L.z = v; }, (v) => Math.round(v * 100) + ' %');
    slider(sl, 'VRIDNING', -180, 180, 5, L.r, (v) => { L.r = v; }, (v) => `${v}\u{00B0}`);
    const hint = el('div', 'dzhint', '\u{270B} DRA ELLER KLICKA PÅ FLAGGAN FÖR ATT FLYTTA LAGRET');
    ctl.appendChild(hint);
    const mr = row();
    btn(mr, '\u{21C4} SPEGLA', L.m, () => { L.m = !L.m; });
    btn(mr, '\u{27F2} RAK', false, () => { L.r = 0; L.m = false; });
    sec('ANTAL');
    const nr = row();
    for (const n of COUNTS) btn(nr, `\u{00D7}${n}`, L.n === n, () => { L.n = n; if (n >= 7 && L.a === 'row' && n !== 13) L.a = n >= 20 ? 'grid' : 'ring'; });
    if (L.n > 1) {
      const ar = row();
      for (const [k, t] of ARRANGE) btn(ar, t, L.a === k, () => { L.a = k; });
    }
  }

  // ---------- mönstret ----------
  sec('MÖNSTER ÖVER FÄLTEN');
  const mp = row();
  btn(mp, 'INGET', !d.pat, () => { d.pat = null; });
  for (const [k, t] of PATTERNS) btn(mp, t, d.pat?.k === k, () => { d.pat = { k, c: d.pat?.c || '#000000', o: d.pat?.o || 0.2 }; });
  if (d.pat) {
    const sl = row('dzrow dzsliders');
    slider(sl, 'STYRKA', 0.05, 0.6, 0.01, d.pat.o, (v) => { d.pat.o = v; }, (v) => Math.round(v * 100) + ' %');
    colorRow(d.pat.c, (c) => { d.pat.c = c; }, ['#000000', '#ffffff', ...FLAG_PALETTE.filter((c) => !['#000000', '#ffffff'].includes(c)).slice(0, 18)]);
  }

  // ---------- texten ----------
  sec('TEXT ELLER VALSPRÅK PÅ FLAGGAN (SÄNKER BETYGET)');
  const hadText = !!d.text;
  textIn('TEXT (HÖGST 24 TECKEN, TOMT = INGEN)', d.text?.t || '', 24, (v) => {
    const t = v.toUpperCase();
    if (!t.trim()) { d.text = null; return; }
    d.text ||= { t: '', f: 'serif', c: '#ffffff', b: '#c8102e', p: 'bottom', z: 2 };
    d.text.t = t;
  }, () => !!d.text !== hadText);
  if (d.text) {
    const T = d.text;
    const fr = row();
    for (const [k, t] of FONTS) btn(fr, t, T.f === k, () => { T.f = k; });
    for (const [k, t] of [[1, 'LITEN'], [2, 'MELLAN'], [3, 'STOR']]) btn(fr, t, T.z === k, () => { T.z = k; });
    const pr = row();
    for (const [k, t] of TEXT_POS) btn(pr, t, T.p === k, () => { T.p = k; });
    const cr = row();
    for (const [k, t, c] of [['text', 'TEXTEN', T.c], ['ribbon', 'BANDET', T.b]]) {
      if (k === 'ribbon' && T.p !== 'ribbon') continue;
      btn(cr, `<i style="background:${c}"></i>${t}`, ui.tcol === k, () => { ui.tcol = k; }).classList.add('dzslot');
    }
    if (ui.tcol === 'ribbon' && T.p === 'ribbon') colorRow(T.b, (c) => { T.b = c; });
    else colorRow(T.c, (c) => { T.c = c; });
  }

  // ---------- kanten och fransarna ----------
  sec('KANT OCH FRANSAR');
  const er = row();
  for (const [w, t] of [[0, 'INGEN KANT'], [1, 'TUNN'], [2, 'MELLAN'], [3, 'TJOCK']]) btn(er, t, (d.edge?.w || 0) === w, () => { d.edge = w ? { c: d.edge?.c || '#ffcd00', w } : null; });
  if (d.edge) colorRow(d.edge.c, (c) => { d.edge.c = c; });
  const fr = row();
  for (const [c, t] of [[null, 'INGA FRANSAR'], ['#d4af37', 'GULD'], ['#c0c0c0', 'SILVER'], ['#ffffff', 'VITA'], ['#c8102e', 'RÖDA']]) btn(fr, t, eq(d.fringe, c) || (!c && !d.fringe), () => { d.fringe = c; });

  // ---------- formatet ----------
  sec('FORMAT');
  const fo = row('dzrow dzratio');
  for (const [k, t] of RATIO_LIST) btn(fo, flagSvg({ layout: 'solid', colors: ['#37e0ff'], layers: [], ratio: k }, 26) + `<small>${t}</small>`, d.ratio === k, () => { d.ratio = k; });
  textIn('FLAGGANS NAMN', d.name, 28, (v) => { d.name = v; });

  // ---------- börja från ----------
  sec('BÖRJA FRÅN');
  const pre = row('dzrow dzlay');
  for (const p of presetSpecs(opt.nc)) btn(pre, flagSvg(p, 44) + `<small>${esc(p.name)}</small>`, false, () => { restore(JSON.stringify(cleanSpec(p))); ui.layer = 0; });
  if (opt.ideo) btn(pre, flagSvg(specFromFlag(opt.ideo), 44) + `<small>IDEOLOGINS FANA</small>`, false, () => { restore(JSON.stringify(cleanSpec(specFromFlag(opt.ideo)))); ui.layer = 0; });
  btn(pre, `<span style="font-size:20px">\u{1F3B2}</span><small>SLUMPA</small>`, false, () => { restore(JSON.stringify(randomSpec(opt.nc))); ui.layer = 0; });

  // ---------- dra lagret på förhandsflaggan (och på mobilens lilla kopia) ----------
  const drag = (box, sel) => {
    if (!box) return;
    box.onpointerdown = (e) => {
      const svg = e.target.closest?.(sel);
      const cur = d.layers[ui.layer];
      if (!svg || !cur || ui.draft !== d) return;
      e.preventDefault();
      ui.pending = snapshot();
      const move = (ev) => {
        const s = box.querySelector(sel);
        if (!s) return;
        const r = s.getBoundingClientRect();
        cur.p = 'free';
        cur.x = Math.round(clamp01((ev.clientX - r.left) / r.width) * 1000) / 1000;
        cur.y = Math.round(clamp01((ev.clientY - r.top) / r.height) * 1000) / 1000;
        preview();
      };
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); done(); };
      move(e);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };
  };
  drag(opt.prev, '.dzflag svg');
  drag(mini, 'svg');
}
