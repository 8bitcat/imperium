// IMPERIUM — SOCIALA MEDIER: fliken SOCIALA i NATION (FLÖDET, PLATTFORMARNA och REGERINGENS VERKTYG).
// Ritar bara — main.js (socialUiApi) skickar in läget och knapparnas funktioner. Stilen är MEDIA-flikens
// (.natgroup, .mgrid, .mbar, .lawopt, .mrow) plus flödets egna klasser (.spost …) i index.html.
import { PLATFORMS, PLATFORM_IDS, TONES, CAMPAIGNS, CAMPAIGN_DAYS, TOOLS, BLOCK_PP, UNBLOCK_PP, BLOCK_MAX_DEMO, SHUTDOWN_PP,
  SHUTDOWN_DAYS, SHUTDOWN_MAX_DEMO, BAN_INFL_MAX_DEMO, POST_PP, REPLY_PP, CAMPAIGN_PP, NICHE_ICON } from './social-data.js';
import { fmtK, fill, toolLock, toneLock, toolStepPP, platStatus, platformName, postCooldown, dealCost, campaignCost, feedLaw } from './social.js';

const KIND_ICON = { citizen: '\u{1F464}', meme: '\u{1F602}', infl: '\u{2B50}', opp: '\u{1F4E2}', foreign: '\u{1F310}', min: '\u{1F454}', gov: '\u{1F3DB}\u{FE0F}', troll: '\u{1F916}' };
const KIND_NAME = { opp: 'OPPOSITIONEN', foreign: 'UTLANDET', min: 'MINISTER', gov: 'REGERINGEN', infl: 'INFLUENCER', troll: '', meme: '', citizen: '' };
const n1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
const sign = (v) => (v > 0 ? '+' : '') + Math.round(v);

let SUB = 'flode';
try { SUB = localStorage.getItem('imperium.socialSub') || 'flode'; } catch { /* ingen lagring */ }

export function renderSocialTab(body, A) {
  body.innerHTML = '';
  const { S, sum, ctx } = A;
  if (!S || !sum) { body.innerHTML = '<div class="ftext">SOCIALA MEDIER STARTAR NÄR STATISTIKEN HAR LADDATS…</div>'; return; }
  const esc = A.esc;
  const bar = (v, col) => `<span class="mbar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${col}"></i></span>`;
  const arrow = (k, good) => {
    const t = sum.trend(k);
    if (Math.abs(t) < 0.5) return '';
    const ok = good === 0 ? null : (t > 0) === (good > 0);
    return ` <span class="${ok == null ? '' : ok ? 'sgood' : 'sbad'}">${t > 0 ? '\u{25B2}' : '\u{25BC}'}${Math.abs(Math.round(t))}</span>`;
  };
  const polCol = sum.pol >= 60 ? 'var(--red)' : sum.pol >= 40 ? 'var(--amber)' : '#4ae37a';
  const disCol = sum.desinfo >= 55 ? 'var(--red)' : sum.desinfo >= 35 ? 'var(--amber)' : '#4ae37a';
  const sentCol = sum.shown >= 20 ? '#4ae37a' : sum.shown <= -20 ? 'var(--red)' : 'var(--amber)';
  const hidden = Math.round(sum.shown) !== Math.round(sum.sent);
  // ▸ LÄGET PÅ NÄTET
  const g0 = document.createElement('div');
  g0.className = 'natgroup';
  g0.innerHTML = `<div class="gtitle">\u{1F4F1} LÄGET PÅ NÄTET${sum.shutdown ? ` <span class="sbad">\u{1F50C} INTERNET AVSTÄNGT — ${sum.shutdown} DAGAR KVAR</span>` : ''}</div>
    <div class="mgrid">
      <div>ANVÄNDARE${arrow('users', 0)}<b>${n1(sum.users)} % — ${A.people(ctx.pop * sum.users / 100)}</b>${bar(sum.users, 'var(--holo)')}</div>
      <div>SKÄRMTID<b>${n1(sum.screen)} TIMMAR / DAG</b>${bar(sum.screen / 5 * 100, sum.screen > 3 ? 'var(--amber)' : 'var(--holo)')}</div>
      <div>POLARISERING${arrow('pol', -1)}<b style="color:${polCol}">${Math.round(sum.pol)} / 100 ${sum.pol >= 60 ? 'DJUPT DELAT' : sum.pol >= 40 ? 'SPÄNT' : 'SAMTALSTON'}</b>${bar(sum.pol, polCol)}</div>
      <div>DESINFORMATION${arrow('desinfo', -1)}<b style="color:${disCol}">${Math.round(sum.desinfo)} / 100</b>${bar(sum.desinfo, disCol)}</div>
      <div>STÄMNINGEN OM REGERINGEN${arrow('sent', 1)}<b style="color:${sentCol}">${sign(sum.shown)}${hidden ? ` <span class="sdim">(VERKLIGEN ${sign(sum.sent)})</span>` : ''}</b>${bar(50 + sum.shown / 2, sentCol)}</div>
      <div>REGERINGENS FÖLJARE${arrow('follow', 1)}<b>${A.people(sum.followers)}${sum.bots >= 0.05 ? ` <span class="sdim">(${Math.round(sum.bots * 100)} % BOTAR)</span>` : ''}</b>${bar(sum.follow, 'var(--amber)')}</div>
      <div>VPN-ANVÄNDNING${arrow('vpn', 0)}<b>${n1(sum.vpn)} %</b>${bar(sum.vpn, 'var(--holo-dim)')}</div>
      <div>VIRALITET<b>${'\u{1F525}'.repeat(Math.max(1, Math.min(5, Math.ceil(sum.viral / 20))))} ${Math.round(sum.viral)}</b>${bar(sum.viral, '#ff7a3d')}</div>
      <div>INTERNETFRIHET<b>${Math.round(sum.netfree)} / 100</b>${bar(sum.netfree, sum.netfree >= 60 ? '#4ae37a' : 'var(--amber)')}</div>
    </div>
    <div class="ftext">SOCIALA MEDIER GER LANDET: ${A.deltaHtml(A.mods) || 'INGENTING MER ÄN VID START'}${A.costPerDay ? ` &nbsp;\u{00B7}&nbsp; KOSTNAD ${A.money(A.costPerDay)} / DAG` : ''}${feedLaw(ctx).txt ? `<br>\u{1F4F2} ALGORITMLAGEN: <span class="sdim">${feedLaw(ctx).txt}</span>` : ''}</div>`;
  body.appendChild(g0);

  // underflikarna
  const subs = document.createElement('div');
  subs.className = 'ssubs';
  for (const [id, label] of [['flode', '\u{1F4F1} FLÖDET'], ['plattformar', '\u{1F310} PLATTFORMAR & INFLUENCERS'], ['verktyg', '\u{1F6E0}\u{FE0F} REGERINGENS VERKTYG']]) {
    const b = document.createElement('button');
    b.className = 'lawopt ssub' + (SUB === id ? ' cur' : '');
    b.dataset.sub = id;
    b.textContent = label;
    b.addEventListener('click', () => { SUB = id; try { localStorage.setItem('imperium.socialSub', id); } catch { /* */ } renderSocialTab(body, A); });
    subs.appendChild(b);
  }
  body.appendChild(subs);
  if (SUB === 'plattformar') return renderPlatforms(body, A);
  if (SUB === 'verktyg') return renderTools(body, A);
  renderFeed(body, A, esc);
}

// ---------- FLÖDET ----------
function renderFeed(body, A, esc) {
  const { S, sum, ctx } = A;
  const wrap = document.createElement('div');
  wrap.className = 'scols';
  const feed = document.createElement('div');
  feed.className = 'sfeed';
  const posts = S.feed.slice(0, 40);
  feed.innerHTML = posts.length ? posts.map((p) => postHtml(S, p, ctx, esc)).join('') : '<div class="ftext">DET ÄR TYST PÅ NÄTET.</div>';
  const side = document.createElement('div');
  side.className = 'sside';
  // trendlistan
  const tr = S.trends.slice(0, 8);
  side.innerHTML = `<div class="gtitle">\u{1F4C8} TRENDAR NU</div>`
    + (tr.length ? tr.map((t, i) => `<div class="strend"><span class="sn">${i + 1}</span><b>${esc(t.tag)}</b><small>${fmtK(Math.round(t.heat * (ctx.pop || 1e6) * sum.users / 100 / 900))} INLÄGG</small></div>`).join('') : '<div class="ftext">INGA TRENDER</div>');
  // regeringens konto
  const T = TONES[S.tools.konto] || TONES[0];
  const acct = document.createElement('div');
  acct.className = 'sacct';
  acct.innerHTML = `<div class="gtitle">\u{1F3DB}\u{FE0F} REGERINGENS KONTO</div>
    <div class="ftext">${T.icon} TON: <b>${T.name}</b> &nbsp;\u{00B7}&nbsp; ${A.people(sum.followers)} FÖLJARE${sum.camp ? `<br>\u{1F4E3} KAMPANJ: ${esc(fill(CAMPAIGNS[sum.camp].name, { rike: ctx.rike }) || '')} (${Math.max(0, S.camp.until - ctx.day)} DAGAR KVAR)` : ''}</div>`;
  const cd = postCooldown(S, ctx);
  const btn = (label, title, fn, dis) => {
    const b = document.createElement('button');
    b.className = 'lawopt';
    b.innerHTML = label;
    b.title = title;
    if (dis) { b.disabled = true; b.title = dis; }
    b.addEventListener('mouseenter', () => A.setPreview(`<span class="dc">${dis || title}</span>`));
    b.addEventListener('mouseleave', () => A.setPreview());
    b.addEventListener('click', fn);
    acct.appendChild(b);
    return b;
  };
  const noAcct = !S.tools.konto ? 'REGERINGEN HAR INGET KONTO — VÄLJ EN TON UNDER REGERINGENS VERKTYG' : null;
  btn(`\u{1F4E3} POSTA OM DIN POLITIK — ${POST_PP} \u{2696}\u{FE0F}`, `TONEN ${T.name} AVGÖR HUR DET GÅR. KAN GÅ VIRALT — ELLER BLI PINSAMT`, () => A.act.post(), noAcct || (cd ? `VÄNTA ${cd} DAGAR` : null)).id = 'socPost';
  btn(`\u{1F4AC} SVARA SAKLIGT — ${REPLY_PP} \u{2696}\u{FE0F}`, 'SVARA PÅ DEN SENASTE KRITIKEN MED FAKTA. STÄMNINGEN STIGER LITE, POLARISERINGEN SJUNKER', () => A.act.reply('saklig'), noAcct);
  btn(`\u{1F94A} GE IGEN — ${REPLY_PP} \u{2696}\u{FE0F}`, 'SVARA HÅRT. FLER FÖLJARE OCH MER SPRIDNING — OCH MER POLARISERING', () => A.act.reply('angrip'), noAcct);
  side.appendChild(acct);
  // de som syns mest
  const top = [...S.infl].filter((i) => !i.banned).sort((a, b) => b.f - a.f).slice(0, 4);
  if (top.length) {
    const inf = document.createElement('div');
    inf.innerHTML = `<div class="gtitle">\u{2B50} STÖRST JUST NU</div>` + top.map((i) => `<div class="strend"><span class="sn">${NICHE_ICON[i.niche] || '\u{2B50}'}</span><b>${esc(i.n)}</b><small>${fmtK(i.f)} FÖLJARE \u{00B7} ${stanceTag(i, ctx)}</small></div>`).join('');
    side.appendChild(inf);
  }
  wrap.append(feed, side);
  body.appendChild(wrap);
}
function stanceTag(i, ctx) {
  if (i.banned) return '<span class="sbad">AVSTÄNGD</span>';
  if (i.deal > ctx.day) return `<span class="sgood">SAMARBETE ${i.deal - ctx.day} D</span>`;
  if (i.party) return '<span class="sbad">\u{1F6A9} EGET PARTI</span>';
  return i.st >= 25 ? '<span class="sgood">VÄNLIG</span>' : i.st <= -25 ? '<span class="sbad">KRITISK</span>' : 'OPOLITISK';
}
function postHtml(S, p, ctx, esc) {
  const P = PLATFORMS[p.p] || PLATFORMS.kvitter;
  const hue = p.k === 'gov' ? 45 : p.k === 'opp' ? 0 : p.k === 'foreign' ? 260 : p.k === 'min' ? 190 : p.k === 'troll' ? 100 : p.k === 'infl' ? 300 : (p.h || '').length * 37 % 360;
  const ini = KIND_ICON[p.k] && p.k !== 'citizen' ? KIND_ICON[p.k] : esc(String(p.a || '?').replace(/[^A-Za-zÅÄÖåäö]/g, '').slice(0, 1).toUpperCase() || '?');
  const tag = KIND_NAME[p.k] ? `<span class="skind k-${p.k}">${p.sub ? esc(p.sub) : KIND_NAME[p.k]}</span>` : '';
  return `<div class="spost k-${p.k} t-${p.tone}${p.rm ? ' rm' : ''}${p.re ? ' re' : ''}${p.hot ? ' hot' : ''}">
    <span class="savatar" style="--h:${hue}">${ini}</span>
    <div class="sbody"><div class="shead"><b>${esc(p.a)}</b>${p.v ? '<span class="sver">\u{2714}</span>' : ''}${p.y ? '<span class="sgenz">GEN Z</span>' : ''}${tag}
      <small>${esc(p.h || '')} \u{00B7} <span class="splatb" style="--h:${P.hue}">${P.icon} ${esc(platformName(S, p.p, ctx.ideo))}</span> \u{00B7} DAG ${p.d}</small></div>
      <div class="stext">${esc(p.t)}${p.ad ? ' <span class="sad">#REKLAM</span>' : ''}</div>
      ${p.fc ? `<div class="sfc">\u{26A0}\u{FE0F} ${esc(p.fc)}</div>` : ''}
      ${p.rm ? '' : `<div class="sfoot">\u{2764}\u{FE0F} ${fmtK(p.l)} &nbsp; \u{1F501} ${fmtK(p.r)}${p.hot || p.l > (ctx.pop || 1e6) * 0.004 ? ' &nbsp; <span class="shotb">\u{1F525} VIRALT</span>' : ''}</div>`}</div></div>`;
}

// ---------- PLATTFORMAR & INFLUENCERS ----------
function renderPlatforms(body, A) {
  const { S, ctx } = A;
  const esc = A.esc;
  const g = document.createElement('div');
  g.className = 'natgroup';
  g.innerHTML = '<div class="gtitle">\u{1F310} PLATTFORMARNA I LANDET</div>';
  const list = document.createElement('div');
  list.className = 'splats';
  for (const id of PLATFORM_IDS) {
    const P = PLATFORMS[id], st = platStatus(S, id), pl = S.plat[id] || { share: 0 };
    if (P.state && !S.tools.riksapp) continue;
    const card = document.createElement('div');
    card.className = 'splat' + (st === 'blocked' ? ' blocked' : st === 'gone' ? ' gone' : '');
    card.innerHTML = `<span class="mlogo" style="--h:${P.hue}">${P.icon}</span>
      <div class="mci"><b>${esc(platformName(S, id, ctx.ideo))}</b>
        <small>${P.kind} — ${esc(P.like)}${P.foreign ? ' \u{00B7} \u{1F310} UTLÄNDSKT BOLAG' : P.state ? ' \u{00B7} \u{1F3DB}\u{FE0F} STATLIG' : ''}${P.enc ? ' \u{00B7} \u{1F512} KRYPTERAD' : ''}</small>
        <small>${st === 'blocked' ? '<span class="sbad">\u{26D4} BLOCKERAD — BARA VIA VPN</span>' : st === 'gone' ? '<span class="sbad">\u{1F44B} HAR LÄMNAT LANDET</span>' : 'ANVÄNDS AV'} ${n1(pl.share)} % AV FOLKET</small>
        <span class="mbar"><i style="width:${Math.min(100, pl.share)}%;background:hsl(${P.hue},70%,60%)"></i></span></div>`;
    if (!P.state && st !== 'gone') {
      const acts = document.createElement('div');
      acts.className = 'macts';
      const b = document.createElement('button');
      b.className = 'lawopt';
      if (st === 'blocked') {
        b.innerHTML = `\u{1F513} SLÄPP — ${UNBLOCK_PP} \u{2696}\u{FE0F}`;
        b.addEventListener('click', () => A.act.block(id, false));
      } else {
        const lock = (ctx.demo ?? 5) > BLOCK_MAX_DEMO ? `KRÄVER DEMOKRATIINDEX UNDER ${String(BLOCK_MAX_DEMO).replace('.', ',')}` : null;
        b.innerHTML = lock ? `\u{1F512} BLOCKERA — ${lock}` : `\u{26D4} BLOCKERA — ${Math.round(BLOCK_PP * (0.5 + (100 - (ctx.auth ?? 40)) / 100))} \u{2696}\u{FE0F}`;
        if (lock) { b.disabled = true; b.title = lock; }
        b.addEventListener('mouseenter', () => A.setPreview(lock ? `<span class="dn">\u{1F512} ${lock}</span>` : '<span class="dc">ANVÄNDARNA FÖRSVINNER ELLER SKAFFAR VPN. FRIHETEN SJUNKER, OMVÄRLDEN PROTESTERAR, MISSNÖJET VÄXER</span>'));
        b.addEventListener('mouseleave', () => A.setPreview());
        b.addEventListener('click', () => {
          if (card.dataset.armed !== '1') { card.dataset.armed = '1'; A.toast(`TRYCK IGEN FÖR ATT BLOCKERA ${P.name}`, 'red', 3000); return; }
          A.act.block(id, true);
        });
      }
      acts.appendChild(b);
      card.appendChild(acts);
    }
    list.appendChild(card);
  }
  g.appendChild(list);
  body.appendChild(g);
  // influencerna
  const gi = document.createElement('div');
  gi.className = 'natgroup';
  gi.innerHTML = '<div class="gtitle">\u{2B50} INFLUENCERS</div>';
  const il = document.createElement('div');
  il.className = 'splats';
  for (const i of [...S.infl].sort((a, b) => b.f - a.f)) {
    const P = PLATFORMS[i.plat] || PLATFORMS.flikk;
    const card = document.createElement('div');
    card.className = 'splat' + (i.banned ? ' blocked' : '');
    card.innerHTML = `<span class="mlogo" style="--h:${i.hue}">${NICHE_ICON[i.niche] || '\u{2B50}'}</span>
      <div class="mci"><b>${esc(i.n)}</b><small>${esc(i.h)} \u{00B7} ${i.niche} \u{00B7} ${P.icon} ${P.name}</small>
        <small>${fmtK(i.f)} FÖLJARE \u{00B7} ${stanceTag(i, ctx)}</small></div>`;
    const acts = document.createElement('div');
    acts.className = 'macts';
    const add = (label, hover, fn, lock) => {
      const b = document.createElement('button');
      b.className = 'lawopt';
      b.innerHTML = label;
      if (lock) { b.disabled = true; b.title = lock; }
      b.addEventListener('mouseenter', () => A.setPreview(lock ? `<span class="dn">\u{1F512} ${lock}</span>` : `<span class="dc">${hover}</span>`));
      b.addEventListener('mouseleave', () => A.setPreview());
      b.addEventListener('click', fn);
      acts.appendChild(b);
    };
    if (i.banned) add('\u{1F50A} SLÄPP', 'INFLUENCERN FÅR POSTA IGEN — 4 \u{2696}\u{FE0F}', () => A.act.ban(i.id, false));
    else {
      if (i.deal <= ctx.day) add(`\u{1F91D} SAMARBETA — ${A.money(dealCost(S, i, ctx))}`, 'TRE MÅNADER AV VÄNLIGA INLÄGG OM REGERINGEN. EN KRITIKER KAN SÄGA NEJ — HÖGT', () => A.act.deal(i.id));
      add('\u{1F507} STÄNG AV', 'KONTOT STÄNGS. FÖLJARNA RASAR, VPN-ANVÄNDNINGEN STIGER', () => A.act.ban(i.id, true),
        (ctx.demo ?? 5) > BAN_INFL_MAX_DEMO ? `KRÄVER DEMOKRATIINDEX UNDER ${BAN_INFL_MAX_DEMO}` : null);
    }
    card.appendChild(acts);
    il.appendChild(card);
  }
  gi.appendChild(il);
  body.appendChild(gi);
}

// ---------- REGERINGENS VERKTYG ----------
function renderTools(body, A) {
  const { S, ctx } = A;
  const demo = ctx.demo ?? 5, auth = ctx.auth ?? 40;
  const regime = demo >= 8 ? 'FULL DEMOKRATI' : demo >= 6 ? 'BRISTFÄLLIG DEMOKRATI' : demo >= 4 ? 'HYBRIDREGIM' : 'AUKTORITÄR REGIM';
  const head = document.createElement('div');
  head.className = 'natgroup';
  head.innerHTML = `<div class="ftext">\u{1F5F3}\u{FE0F} DEMOKRATIINDEX <b>${n1(demo)}</b> — ${regime}. ${demo > 6.5 ? 'MAKTENS VERKTYG (CENSUR, TROLL, ÖVERVAKNING, BLOCKERING) ÄR LÅSTA I ETT FRITT LAND.' : demo < 3 ? 'DET FRIA SAMTALETS VERKTYG ÄR SVÅRA ATT FÅ ATT FUNGERA.' : 'BÅDE DET FRIA SAMTALET OCH MAKTENS VERKTYG GÅR ATT ANVÄNDA — DELVIS.'}
    <br>\u{1F9ED} IDEOLOGIN (AUKTORITET ${Math.round(auth)} / 100): MAKTENS VERKTYG KOSTAR \u{00D7}${n1(0.5 + (100 - auth) / 100)} \u{2696}\u{FE0F}, DET FRIA SAMTALET \u{00D7}${n1(0.6 + auth / 100)}.${auth > 60 ? ' DIN IDEOLOGI TYCKER ILLA OM FRITT SAMTAL — VARJE STEG KOSTAR IDEOLOGIKRAFT.' : ''}</div>`;
  body.appendChild(head);
  const group = (title) => {
    const g = document.createElement('div');
    g.className = 'natgroup';
    g.innerHTML = `<div class="gtitle">${title}</div>`;
    body.appendChild(g);
    return g;
  };
  const row = (g, title, items, note) => {
    const r = document.createElement('div');
    r.className = 'mrow';
    r.innerHTML = `<span class="mlab">${title}</span>`;
    const box = document.createElement('div');
    box.className = 'mopts';
    for (const it of items) box.appendChild(it);
    if (note) { const s = document.createElement('small'); s.className = 'snote'; s.innerHTML = note; box.appendChild(s); }
    r.appendChild(box);
    g.appendChild(r);
  };
  const opt = (label, on, lock, hover, click) => {
    const b = document.createElement('button');
    b.className = 'lawopt' + (on ? ' cur' : '');
    b.innerHTML = label;
    if (lock) { b.disabled = true; b.title = lock; }
    b.addEventListener('mouseenter', () => A.setPreview(lock ? `<span class="dn">\u{1F512} ${lock}</span>` : hover));
    b.addEventListener('mouseleave', () => A.setPreview());
    b.addEventListener('click', click);
    return b;
  };
  // kontot och kampanjerna
  const g1 = group('\u{1F4E3} REGERINGENS RÖST');
  row(g1, 'KONTOTS TON', TONES.map((T, i) => opt(`${T.icon} ${T.name}`, S.tools.konto === i, toneLock(i, demo),
    `<span class="dc">${T.name} — 4 \u{2696}\u{FE0F}</span> &nbsp; <span class="lawdesc">${fill(T.desc, { stad: ctx.huvudstad }) || T.desc}</span>`,
    () => S.tools.konto !== i && A.act.tone(i))));
  const campOn = S.camp && S.camp.until > ctx.day;
  row(g1, `KAMPANJ (${CAMPAIGN_DAYS} DAGAR)`, Object.entries(CAMPAIGNS).map(([id, C]) => {
    const name = fill(C.name, { rike: ctx.rike }) || C.name;
    const lock = C.minDemo != null && demo < C.minDemo ? `KRÄVER DEMOKRATIINDEX ÖVER ${C.minDemo}` : campOn && S.camp.id !== id ? 'EN KAMPANJ PÅGÅR REDAN' : null;
    return opt(`${C.icon} ${name}`, campOn && S.camp.id === id, lock,
      `<span class="dc">${name} — ${CAMPAIGN_PP} \u{2696}\u{FE0F} + ${A.money(campaignCost(ctx))}</span> &nbsp; <span class="lawdesc">${C.desc}</span>`,
      () => !campOn && A.act.campaign(id));
  }), campOn ? `PÅGÅR: ${Math.max(0, S.camp.until - ctx.day)} DAGAR KVAR` : null);
  const toolRows = (g, ids) => {
    for (const id of ids) {
      const T = TOOLS[id];
      const pp = toolStepPP(id, auth);
      row(g, `${T.icon} ${T.name}`, T.levels.map((N, lvl) => {
        const cur = S.tools[id] || 0;
        const lock = lvl > cur ? toolLock(id, lvl, demo) : null;
        const steps = Math.abs(lvl - cur);
        const money = T.money ? ` \u{00B7} ${A.money(Math.round(T.money * Math.max(0, lvl - (S.t0[id] || 0)) / 100 * (ctx.moneyPerDay || 10)))} / DAG` : '';
        return opt(N + (S.t0[id] === lvl && lvl ? ' \u{2022}' : ''), cur === lvl, lock,
          `<span class="dc">${T.name}: ${N} — ${steps * pp} \u{2696}\u{FE0F}${T.startDays && lvl > cur ? ' + ' + A.money(T.startDays * (ctx.moneyPerDay || 10)) : ''}${money}</span> &nbsp; <span class="lawdesc">${T.desc}${S.t0[id] === lvl ? ' (SÅ VAR DET VID START — RÄKNAS SOM INGEN ÄNDRING)' : ''}</span>`,
          () => lvl !== cur && A.act.tool(id, lvl));
      }));
    }
  };
  toolRows(group('\u{1F54A}\u{FE0F} DET FRIA SAMTALET'), ['fakta', 'presstod', 'algoritm']);
  toolRows(group('\u{1F4DC} REGLER FÖR PLATTFORMARNA'), ['moder', 'alder', 'skarmtid', 'skatt']);
  const gm = group('\u{1F441}\u{FE0F} MAKTENS VERKTYG');
  toolRows(gm, ['censur', 'troll', 'overv', 'riksapp']);
  const off = S.shutdown > ctx.day;
  const lock = demo > SHUTDOWN_MAX_DEMO ? `KRÄVER DEMOKRATIINDEX UNDER ${SHUTDOWN_MAX_DEMO}` : off ? 'INTERNET ÄR REDAN AVSTÄNGT' : null;
  const sb = opt(`\u{1F50C} STÄNG AV INTERNET I ${SHUTDOWN_DAYS} DAGAR — ${SHUTDOWN_PP} \u{2696}\u{FE0F}`, off, lock,
    '<span class="dc">ALLT TYSTNAR: INGA RYKTEN, INGA PROTESTER SOM SPRIDS — OCH INGA BANKER, BUTIKER ELLER SKOLOR SOM FUNGERAR. VÄRLDEN FÖRDÖMER DET</span>',
    () => {
      if (sb.dataset.armed !== '1') { sb.dataset.armed = '1'; A.toast('TRYCK IGEN FÖR ATT STÄNGA AV INTERNET', 'red', 3000); return; }
      A.act.shutdown();
    });
  row(gm, '\u{1F6A8} NÖDBROMSEN', [sb]);
  const note = document.createElement('div');
  note.className = 'ftext';
  note.innerHTML = '\u{2022} = SÅ VAR DET VID START. ALLT RÄKNAS MOT STARTLÄGET: DET LANDET REDAN HADE ÄR REDAN MED I STATISTIKEN.';
  body.appendChild(note);
}
