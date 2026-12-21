// Kontrollerar händelsefiler (v4/js/events/*.js och v4/js/events.js).
//   node tools/check-events.mjs                  alla filer
//   node tools/check-events.mjs v4/js/events/x.js   en fil (dubbletter kollas ändå mot alla)
// Slutkod 0 = inga fel. Varningar stoppar inte men ska läsas.
//
// En händelse måste:
//  - ha unikt id (a-z0-9_), titel i VERSALER (≤ 40 tecken), brödtext 40–420 tecken
//  - ha ett when-villkor som aldrig kraschar och som slår till i 0,5–60 % av
//    slumpade lägen (400 lägen byggda på riktiga länders statistik)
//  - ha 2–5 val, val-texten i VERSALER, minst ETT val utan kostnad (annars kan
//    spelaren fastna) och varje val minst en effekt
//  - bara använda nationsvärden, lagar, modifierare, forskningsgrenar och
//    statistikmått som finns (felstavningar fångas här)
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const JS = join(ROOT, 'v4/js');
const imp = (p) => import(pathToFileURL(p).href);
const { STATS } = await imp(join(JS, 'stats.js'));
const { LAWS } = await imp(join(JS, 'laws.js'));
const { MODIFIERS } = await imp(join(JS, 'modifiers.js'));
const { IDEOLOGIES } = await imp(join(JS, 'ideologies.js'));
const { RESEARCH } = await imp(join(JS, 'research.js'));
const S = await imp(join(JS, 'statistics.js'));
const R = await imp(join(JS, 'realism.js'));   // V5.16
const AG = await imp(join(JS, 'agencies.js'));   // V5.21
const IDN = await imp(join(JS, 'identity.js'));   // V5.22
const SENT = await imp(join(JS, 'sentencing.js'));   // STRAFFEN
const MIN = await imp(join(JS, 'ministers.js'));   // V5.28 KABINETTET
const FAM = await imp(join(JS, 'family.js'));   // 5.35 FAMILJEN
const BUD = await imp(join(JS, 'budget.js'));   // STATISTIKEN V4: budgetposterna
const POL = await imp(join(JS, 'policy.js'));   // STATISTIKEN V4: politikens områden
const SOC = await imp(join(JS, 'social.js'));   // SOCIALA MEDIER
S.setIndicatorData(JSON.parse(readFileSync(join(ROOT, 'v4/data/indicators.json'), 'utf8')),
  JSON.parse(readFileSync(join(ROOT, 'v4/data/facts.json'), 'utf8')));

const STAT_IDS = Object.keys(STATS);
// V5.16: de nya måtten — rimliga värden om statistics.js ännu inte räknar dem
const FAKE_516 = { demo: [0.5, 9.8], regime: [0, 3], demo_el: [0, 10], demo_gov: [0, 10], demo_part: [1, 10], demo_cult: [1, 10],
  demo_civ: [0.5, 10], turnout: [35, 90], trustgov: [8, 80], trustparl: [8, 75], trustcourt: [10, 85], griev: [0, 100],
  protests: [0, 3000], strikes: [0, 400], polprisoners: [0, 5000], parties: [1, 12], unionrate: [2, 70],
  treasury: [-2e11, 5e11], budgetbal: [-12, 5], deficitusd: [-2e11, 5e10], revenue: [8, 55], debtusd: [0, 5e12], debtpc: [0, 1e5],
  rating: [0, 8], bondrate: [0.5, 25], interestusd: [0, 2e11], pensionx: [1, 15], socialx: [2, 25], corptax: [0, 40],
  incometax: [0, 60], vat: [0, 27], immig: [1e3, 1.5e6], emig: [1e3, 1e6], asylum: [0, 3e5],
  newcitizens: [0, 8e5], migemp: [30, 80], integ: [10, 90], segreg: [10, 80], exclusion: [0, 15], xenophobia: [5, 60],
  secondgen: [0, 30], migstock: [1e4, 5e7], medinc: [500, 60000], wage: [100, 7000], minwage: [0, 3500], houseprice: [3, 15],
  rentshare: [15, 50], homeless: [1e3, 2e6], housingshort: [0, 2e6], foodprice: [80, 220], fuelprice: [0.2, 2.5], elprice: [0.04, 0.5],
  hhdebt: [10, 220], retireage: [50, 72], workweek: [30, 52], vacationdays: [0, 40], parentalweeks: [0, 70], cars: [10, 850],
  commute: [15, 90], carewait: [5, 200], sickleave: [1, 10], mentalill: [5, 25], suicide: [1, 30], govhealth: [0.5, 10],
  pisa: [330, 560], learnpov: [3, 95], tertfem: [2, 130],
  depositrate: [0, 15], firmbribe: [0, 50], femown: [5, 60], fossilelec: [0, 100], gaselec: [0, 100],
  poverty365: [0, 80], poverty685: [0, 95], natpov: [3, 70] };
const IND_IDS = new Set([...S.INDICATORS.map((d) => d.id), ...Object.keys(FAKE_516)]);
const RES_KEYS = new Set(['money', 'pp', 'rp', 'man']);
const CHOICE_KEYS = new Set(['text', 'tip', 'cost', 'res', 'temp', 'perm', 'mod', 'unmod', 'rel', 'law', 'risk', 'next', 'undo', 'griev', 'ind', 'kanal', 'nykanal', 'fortroende', 'mynBudget', 'mynChef', 'mynSkill', 'mynStang', 'idn', 'straff', 'metod', 'radsla', 'minXp', 'minAvgang', 'minRen', 'minMuta', 'minHeder', 'minAvslojad', 'demo', 'straffTyp']);   // V5.31: + straffTyp   // V5.20: + medierna, V5.21: + myndigheterna, V5.22: + idn, V5.28: + rädslan, ministrarna och demo
const EVENT_KEYS = new Set(['id', 'icon', 'weight', 'cooldown', 'title', 'text', 'when', 'choices', 'rare', 'chain', 'kind', 'react', 'myn', 'min']);   // V5.21: + myn, V5.28: + min
// V5.15: utfallen i ett chansval (risk.win / risk.lose)
const OUTCOME_KEYS = new Set(['text', 'res', 'temp', 'perm', 'mod', 'unmod', 'rel', 'law', 'undo', 'griev', 'ind', 'kanal', 'nykanal', 'fortroende', 'mynBudget', 'mynChef', 'mynSkill', 'mynStang', 'idn', 'straff', 'metod', 'radsla', 'minXp', 'minAvgang', 'minRen', 'minMuta', 'minHeder', 'minAvslojad', 'straffTyp']);   // V5.16: + undo/griev/ind
const EFFECT_KEYS = ['res', 'temp', 'perm', 'mod', 'unmod', 'rel', 'law', 'undo', 'griev', 'ind', 'kanal', 'nykanal', 'fortroende', 'mynBudget', 'mynChef', 'mynSkill', 'mynStang', 'idn', 'straff', 'metod', 'radsla', 'minXp', 'minAvgang', 'minRen', 'minMuta', 'minHeder', 'minAvslojad', 'straffTyp'];
// KABINETTET V2: ministerns humör, lojalitet, korruption och ledighet + valets ideologi (ideo)
for (const k of ['minHumor', 'minKansla', 'minLojal', 'minKorr', 'minLedig']) { CHOICE_KEYS.add(k); OUTCOME_KEYS.add(k); EFFECT_KEYS.push(k); }
CHOICE_KEYS.add('ideo');
const PLACEHOLDERS = new Set(['rike', 'granne', 'land', 'stad', 'huvudstad', 'lag', 'utopi', 'utopilag', 'brutal', 'brutallag', 'kanal', 'ps', 'myndighet', 'slag', 'flagga', 'monument', 'orden', 'ambassadland', 'sang', 'valuta', 'minister', 'fornamn', 'post', 'kopare', 'han', 'hans', 'honom']);   // V5.28: + ministern   // V5.22: + identiteten   // V5.21: + myndighet/slag   // V5.20: + kanal/ps   // V5.17: + utopi/brutal
// SOCIALA MEDIER: plattform, influencer, verktyg, soc + fälten plat/infl + {hashtag}/{influencer}/{plattform}
for (const k of ['soc', 'plattform', 'influencer', 'verktyg']) { CHOICE_KEYS.add(k); OUTCOME_KEYS.add(k); EFFECT_KEYS.push(k); }
EVENT_KEYS.add('plat'); EVENT_KEYS.add('infl');
for (const k of ['hashtag', 'influencer', 'plattform']) PLACEHOLDERS.add(k);
// 5.35 FAMILJEN: fältet fam, valen famSpoil/famIn/famUt/famParty och {partner} {partnerord} {barn} {barnord}
for (const k of ['famSpoil', 'famIn', 'famUt', 'famParty', 'famOvm', 'famBitter']) { CHOICE_KEYS.add(k); OUTCOME_KEYS.add(k); EFFECT_KEYS.push(k); }   // FAMILJEN V2: + famOvm, famBitter
EVENT_KEYS.add('fam');
for (const k of ['partner', 'partnerord', 'barn', 'barnord']) PLACEHOLDERS.add(k);
const nextRefs = [];   // [var, id] — kontrolleras när alla filer är lästa
const CAPS = { money: 2500, pp: 60, rp: 150, man: 25 };

// ---------- slumpade lägen ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const countries = Object.keys(JSON.parse(readFileSync(join(ROOT, 'v4/data/indicators.json'), 'utf8')));
const unknown = new Set();
function strictProxy(obj, kind, allowed) {
  return new Proxy(obj, {
    get(t, k) {
      if (typeof k === 'string' && !allowed.has(k) && k !== 'toJSON' && k !== 'then') unknown.add(`${kind}.${k}`);
      return t[k];
    },
  });
}
function sampleCtx(emptyInd = false) {
  const st = {};
  for (const id of STAT_IDS) st[id] = Math.round(rnd(-60, 60) * (Math.random() < 0.3 ? 0.3 : 1));
  const laws = {};
  for (const [cat, L] of Object.entries(LAWS)) laws[cat] = Math.random() < 0.45 ? (L.options.find((o) => o.default) || L.options[0]).id : pick(L.options).id;
  const ideo = pick(Object.keys(IDEOLOGIES));
  const docs = Object.keys(IDEOLOGIES[ideo].doctrines || {});
  const research = {};
  for (const b of Object.keys(RESEARCH)) research[b] = Math.floor(rnd(0, 7));
  const cid = pick(countries);
  const indRaw = emptyInd ? {} : (S.realmIndicators([{ cid }], {}) || {});
  if (!emptyInd) for (const [k, [lo, hi]] of Object.entries(FAKE_516)) if (!Number.isFinite(indRaw[k])) indRaw[k] = rnd(lo, hi);
  // V5.16: missnöje, lagändringar, statskassa, bank, invandring, demokrati
  const griev = {};
  for (const k of R.GRIEV_IDS) griev[k] = Math.random() < 0.55 ? 0 : Math.round(rnd(0, 70) * Math.random());
  const lawCheck = (name, cats) => {
    for (const cat of cats) if (!LAWS[cat]) unknown.add('c.' + name + "('" + cat + "')");
    if (!cats.length) unknown.add('c.' + name + '() utan lag');
  };
  const money = Math.floor(rnd(-1500, 4000));
  const rIdx = Math.min(8, Math.floor(Math.random() ** 1.6 * 9));
  return {
    st: strictProxy(st, 'c.st', new Set(STAT_IDS)),
    day: Math.floor(rnd(1, 2500)),
    money, pp: Math.floor(rnd(0, 400)), rp: Math.floor(rnd(0, 500)), man: Math.floor(rnd(0, 200)),
    ideo, doc: docs.length ? pick(docs) : null,
    harmony: Math.random(),
    law: (cat) => { if (!LAWS[cat]) unknown.add(`c.law('${cat}')`); return laws[cat]; },
    is: (cat, ...ids) => {
      if (!LAWS[cat]) unknown.add(`c.is('${cat}')`);
      else for (const id of ids) if (!LAWS[cat].options.some((o) => o.id === id)) unknown.add(`c.is('${cat}', '${id}')`);
      return ids.includes(laws[cat]);
    },
    atWar: Math.random() < 0.25, wars: Math.floor(rnd(0, 3)),
    coldWar: Math.random() < 0.2, worldRevolutions: Math.floor(rnd(0, 4)),   // V5.8
    claims: Math.floor(rnd(1, 15)), puppets: Math.floor(rnd(0, 3)), allies: Math.floor(rnd(0, 3)),
    res: (b) => { if (!RESEARCH[b]) unknown.add(`c.res('${b}')`); return research[b] || 0; },
    mod: (id) => { if (!MODIFIERS[id]) unknown.add(`c.mod('${id}')`); return Math.random() < 0.15; },
    ind: strictProxy(indRaw, 'c.ind', IND_IDS),
    griev: Math.min(100, Object.values(griev).reduce((a, b) => a + b, 0)),
    grievOf: (k) => { if (!R.GRIEV_KINDS[k]) unknown.add("c.grievOf('" + k + "')"); return griev[k] || 0; },
    cut: (...cats) => { lawCheck('cut', cats); return Math.random() < 0.15; },
    raised: (...cats) => { lawCheck('raised', cats); return Math.random() < 0.12; },
    changed: (...cats) => { lawCheck('changed', cats); return Math.random() < 0.2; },
    deficit: money < 0, spend: Math.max(0, money + 2000),
    debt: Math.round(rnd(5, 220)), rating: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'CC', 'D'][rIdx], ratingIdx: rIdx,
    migRate: Math.random() < 0.5 ? rnd(-0.5, 0.8) : rnd(0, 4) * Math.random(),
    demo: Number.isFinite(indRaw.demo) ? indRaw.demo : rnd(0.5, 9.8),
    trend: (id) => { if (!IND_IDS.has(id)) unknown.add("c.trend('" + id + "')"); return (Math.random() - 0.5) * 2 * Math.abs(indRaw[id] || 1) * 0.08; },
    // V5.17 YTTERLIGHETER
    ...(() => {
      const u = Math.random() < 0.3 ? Math.ceil(rnd(0, 3)) : 0, b = Math.random() < 0.3 ? Math.ceil(rnd(0, 3)) : 0;
      return { utopias: u, utopiaCrack: u ? Math.min(1, Math.random() * 1.2) : 0, utopiaAge: u ? Math.floor(rnd(0, 500)) : 0,
        brutals: b, brutalAge: b ? Math.floor(rnd(0, 400)) : 0, shame: b ? Math.round(rnd(4, 20) * b) : 0 };
    })(),
    // V5.18 LAG OCH ORDNING: hur mycket brottsligheten ändrats sedan start (1 = som förut)
    crimeRise: Math.random() < 0.5 ? rnd(0.85, 1.1) : rnd(0.6, 1.8),
    // V5.20 MEDIERNA
    media: (() => {
      const ctl = Math.floor(rnd(0, 4)), bud = Math.floor(rnd(0, 5)), n = Math.floor(rnd(0, 9));
      const crit = n ? Math.round(rnd(0, 70) * Math.random()) : 0, fr = n ? Math.round(rnd(0, 80) * Math.random()) : 0;
      return strictProxy({
        ps: strictProxy({ budget: bud, control: ctl, reach: bud ? Math.round(rnd(15, 95)) : 0, trust: Math.round(rnd(10, 90)) }, 'c.media.ps', new Set(['budget', 'control', 'reach', 'trust'])),
        channels: n, critical: crit, friendly: fr, stateShare: Math.round(rnd(0, 100)),
        censored: Math.random() < 0.2 ? Math.floor(rnd(1, 4)) : 0, banned: Math.random() < 0.15 ? Math.floor(rnd(1, 5)) : 0,
        trust: Math.round(rnd(10, 85)), climate: Math.round(rnd(-80, 80)), pressLevel: Math.floor(rnd(0, 5)),
      }, 'c.media', new Set(['ps', 'channels', 'critical', 'friendly', 'stateShare', 'censored', 'banned', 'trust', 'climate', 'pressLevel']));
    })(),
    // V5.21 MYNDIGHETERNA: kinds = budgetnivån (0 nedlagd … 7 maximal, 5.36: decimaler går) för den första av varje slag, −1 = ingen
    // 5.36: 53 slag och 15–26 myndigheter per land — de flesta har normal budget (75 %)
    myn: (() => {
      const kinds = {};
      for (const k of AG.KIND_IDS) kinds[k] = AG.CORE_KINDS.includes(k) || Math.random() < 0.45
        ? (Math.random() < 0.75 ? 3 : Math.random() < 0.08 ? 0 : Math.round(rnd(1, 7) * 20) / 20) : -1;
      const lv = Object.values(kinds).filter((v) => v >= 0);
      return strictProxy({
        count: lv.length, open: lv.filter((v) => v > 0).length, closed: lv.filter((v) => v === 0).length,
        big: lv.filter((v) => v > 3).length, cut: lv.filter((v) => v > 0 && v < 3).length,
        skill: rnd(1.5, 4.5), spend: Math.round(rnd(50, 220)),
        kinds: strictProxy(kinds, 'c.myn.kinds', new Set(AG.KIND_IDS)),
      }, 'c.myn', new Set(['count', 'open', 'closed', 'big', 'cut', 'skill', 'spend', 'kinds']));
    })(),
    poll: rnd(20, 70),   // V5.22: regeringens stöd i opinionen (%)
    // SOCIALA MEDIER: måtten, verktygen (stegen) och plattformarna/influencerna
    soc: (() => {
      const dem = Math.random();   // 0 ofritt … 1 fritt
      const lvl = (max, p) => (Math.random() < p ? Math.ceil(rnd(0, max)) : 0);
      const o = { users: Math.round(rnd(20, 97)), screen: +rnd(0.8, 4.2).toFixed(1), pol: Math.round(rnd(10, 85)), desinfo: Math.round(rnd(5, 85)),
        sent: Math.round(rnd(-70, 70)), follow: Math.round(rnd(2, 45)), vpn: Math.round(rnd(1, 50) * Math.random()), viral: Math.round(rnd(5, 95)),
        netfree: Math.round(rnd(3, 96)), polD: Math.round(rnd(-15, 25) * Math.random()), desinfoD: Math.round(rnd(-15, 25) * Math.random()), sentD: Math.round(rnd(-30, 30) * Math.random()),
        plats: Math.floor(rnd(2, 7)), blocked: dem < 0.3 ? Math.floor(rnd(0, 4)) : 0, gone: Math.random() < 0.06 ? 1 : 0, foreign: Math.floor(rnd(0, 6)),
        deals: Math.random() < 0.25 ? Math.ceil(rnd(0, 3)) : 0, critics: Math.floor(rnd(0, 5)), friends: Math.floor(rnd(0, 5)), banned: dem < 0.4 && Math.random() < 0.3 ? Math.ceil(rnd(0, 2)) : 0,
        party: Math.random() < 0.08 ? 1 : 0, camp: Math.random() < 0.15 ? 1 : 0, shutdown: dem < 0.2 && Math.random() < 0.1 ? 1 : 0, infl: Math.floor(rnd(5, 11)),
        konto: Math.floor(rnd(0, 6)), fakta: lvl(3, 0.4), presstod: lvl(1, 0.3), algoritm: lvl(2, 0.15), moder: lvl(2, 0.35), alder: lvl(3, 0.35),
        skarmtid: lvl(3, 0.2), skatt: lvl(3, 0.2), censur: dem < 0.5 ? lvl(3, 0.6) : 0, troll: dem < 0.6 ? lvl(3, 0.5) : 0, overv: dem < 0.6 ? lvl(3, 0.55) : 0,
        riksapp: dem < 0.35 && Math.random() < 0.4 ? 1 : 0, bots: 0, shown: 0 };
      o.bots = o.troll * 9; o.shown = Math.min(100, o.sent + o.censur * 12 + o.troll * 7);
      return strictProxy(o, 'c.soc', new Set(SOC.SOC_CTX_KEYS));
    })(),
    // V5.28 KABINETTET: antal ministrar per filter (MIN_FILTERS), snittnivå, vakanser, skandaler
    min: (() => {
      const n = Math.random() < 0.15 ? 0 : Math.floor(rnd(1, MIN.POST_IDS.length + 1));
      const k = (p) => { let x = 0; for (let i = 0; i < n; i++) if (Math.random() < p) x++; return x; };
      const o = { count: n, vacant: MIN.POST_IDS.length - n, avgLevel: n ? rnd(1, 12) : 0, maxLevel: n ? Math.floor(rnd(1, 25)) : 0, exposed: k(0.03), scandals: Math.floor(rnd(0, 6) * Math.random()),
        low: k(0.35), high: k(0.15), corrupt: k(0.06), bought: k(0.03), clash: k(0.15), old: k(0.12), young: k(0.12), fresh: k(0.12),
        smart: k(0.3), uneducated: k(0.12), honest: k(0.25), celeb: k(0.08) };
      for (const f of MIN.MIN_FILTER_IDS) if (f !== 'any' && o[f] == null) o[f] = k(0.1);   // V2: de nya filtren
      return strictProxy(o, 'c.min', new Set(Object.keys(o)));
    })(),
    // 5.35 FAMILJEN: vilka i familjen som sitter i regeringen, hur bortskämda barnen är och partiets ilska
    fam: (() => {
      const any = Math.random() < 0.3;
      const partner = any && Math.random() < 0.6 ? 1 : 0, dotter = any && Math.random() < 0.5 ? 1 : 0, son = any && (!partner && !dotter || Math.random() < 0.5) ? 1 : 0;
      const barn = dotter + son, n = partner + barn, spoiled = barn ? rnd(15, 100) : rnd(0, 40);
      const o = { any: n, in: n, partner, dotter, son, barn, hemma: 2 - barn, spoiled, bortskamd: barn && spoiled >= 70 ? Math.ceil(rnd(0, barn)) : 0,
        party: n ? Math.floor(rnd(0, 100)) : Math.floor(rnd(0, 20)) };
      // FAMILJEN V2: övermodet, tyrannerna, de nya, de bittra hemma och partnerns egna mått
      o.ovm = barn ? Math.round(spoiled >= 70 ? rnd(10, 100) : rnd(0, 60)) : 0;
      o.overmodig = o.ovm >= 50 ? Math.ceil(rnd(0, barn)) : 0;
      o.tyrann = barn && spoiled >= 90 ? Math.ceil(rnd(0, barn)) : 0;
      o.nyss = barn && Math.random() < 0.25 ? 1 : 0;
      o.bitter = o.hemma ? Math.round(n ? rnd(0, 100) : Math.random() < 0.3 ? rnd(0, 70) : 0) : 0;
      o.bittra = o.bitter >= 40 ? Math.ceil(rnd(0, o.hemma)) : 0;
      o.partnerSpoil = partner ? Math.round(rnd(0, 100)) : 0;
      o.partnerOvm = partner ? Math.round(rnd(0, 100) * (0.4 + o.partnerSpoil / 120)) : 0;
      o.partnerNyss = partner && Math.random() < 0.25 ? 1 : 0;
      o.partnerBitter = !partner && Math.random() < 0.45 ? Math.round(rnd(0, 100)) : 0;
      o.left = Math.random() < 0.6 ? 999 : Math.floor(rnd(0, 400));
      return strictProxy(o, 'c.fam', new Set(Object.keys(o)));
    })(),
    // STRAFFEN: antal brott per straff, skärpta/mildrade mot start, fångarna mot start
    sent: (() => {
      const n = (p, hi = 3) => (Math.random() < p ? Math.ceil(rnd(0, hi)) : 0);
      const h = n(0.4, 6), m = n(0.35, 6), any = h || m;
      const o = { death: n(0.15), corporal: n(0.08), kin: n(0.06), labor: n(0.08), exile: n(0.05), deport: n(0.1), life: Math.floor(rnd(0, 4)),
        harsher: h, milder: m, milderGrave: m ? Math.floor(rnd(0, m + 1)) : 0,
        prisonRise: any && Math.random() < 0.7 ? rnd(0.3, 2.4) : 1, sinceReform: any ? Math.floor(rnd(0, 1200)) : 9999, shame: Math.round(rnd(0, 20) * Math.random()) };
      // V5.28 RÄDSLAN: avrättningsmetoderna och folkets rädsla (0–100)
      const dd = o.death;
      o.hellno = dd && Math.random() < 0.45 ? Math.ceil(rnd(0, dd)) : 0;
      o.humane = dd ? Math.floor(rnd(0, dd - o.hellno + 1)) : 0;
      o.public = o.hellno ? Math.floor(rnd(0, o.hellno + 1)) : 0;
      o.secret = o.hellno && Math.random() < 0.3 ? 1 : 0;
      o.fear0 = Math.random() < 0.8 ? rnd(0, 12) : rnd(10, 45);
      o.fear = Math.min(100, o.fear0 + (o.hellno ? rnd(10, 70) : o.kin || o.corporal ? rnd(0, 30) : Math.random() < 0.2 ? rnd(0, 12) : 0));
      o.fearD = o.fear - o.fear0;
      // V5.31 STRAFFEN V3: antal brott per straffart, lägren, de milda straffen, metoderna och brotten
      for (const t of SENT.TYPE_IDS) if (o[t] == null) o[t] = n(['warn', 'fine', 'cond', 'prison'].includes(t) ? 0.7 : ['tag', 'comm', 'youth', 'treat', 'finehi', 'house', 'shamelist'].includes(t) ? 0.2 : 0.06, ['fine', 'cond', 'prison'].includes(t) ? 15 : 3);
      o.camps = o.labor + o.camp + o.reedu;
      o.soft = o.warn + o.fine + o.finehi + o.cond + o.tag + o.comm + o.youth + o.treat + o.house;
      o.softUp = Math.random() < 0.25 ? Math.ceil(rnd(0, 4)) : 0;
      o.polHarsh = Math.random() < 0.12 ? Math.ceil(rnd(0, 3)) : 0;
      o.reprieve = dd && Math.random() < 0.2 ? 1 : 0; o.mass = o.hellno && Math.random() < 0.2 ? 1 : 0; o.fieldcourt = dd && Math.random() < 0.1 ? 1 : 0;
      o.fakeOn = Math.random() < 0.3 ? 1 : 0; o.offCrimes = Math.floor(rnd(0, 3) * Math.random());
      o.careDay = o.soft && Math.random() < 0.3 ? -rnd(0, 3) : 0; o.revDay = Math.random() < 0.2 ? rnd(0, 2) : 0;
      return strictProxy(o, 'c.sent', new Set(Object.keys(o)));
    })(),
    // STATISTIKEN V4 (policy.js: policyEventCtx): områdenas poäng och dragkraft, posterna mot start, byggprojekten
    bud: (() => {
      const dom = {}, w = {}, calm = Math.random() < 0.7 ? rnd(0.4, 1) : rnd(0, 0.5);
      for (const k of POL.DOMAIN_IDS) {
        dom[k] = Math.random() < 0.5 ? 0 : Math.round(rnd(-20, 30) * Math.random() * 10) / 10;
        w[k] = POL.strengthOf(dom[k], calm) * rnd(0.3, 1);
      }
      const area = {}, proj = {};
      const touched = Math.random() < 0.35 ? rnd(0.1, 0.4) : 0;   // de flesta partier rör bara några poster
      for (const k of BUD.AREA_IDS) area[k] = Math.random() < touched ? rnd(0.2, 3) : 1;
      for (const k of BUD.PROJECT_IDS) proj[k] = Math.random() < 0.85 ? 0 : Math.random() < 0.5 ? 1 : 2;
      const o = {
        dom: strictProxy(dom, 'c.bud.dom', new Set(POL.DOMAIN_IDS)), w: strictProxy(w, 'c.bud.w', new Set(POL.DOMAIN_IDS)), calm,
        cuts: Object.values(area).filter((x) => x <= 0.6).length, ups: Object.values(area).filter((x) => x >= 1.5).length,
        area: (id) => { if (!BUD.AREAS[id]) unknown.add("c.bud.area('" + id + "')"); return area[id] ?? 1; },
        proj: (id) => { if (!BUD.PROJECTS[id]) unknown.add("c.bud.proj('" + id + "')"); return proj[id] ?? 0; },
      };
      return strictProxy(o, 'c.bud', new Set(Object.keys(o)));
    })(),
    // V5.22 STOLTHETEN: flaggan, passet, ambassaderna, helgdagarna, monumenten, ordnarna
    idn: (() => {
      const custom = Math.random() < 0.3, mons = Math.random() < 0.5 ? 0 : Math.floor(rnd(1, 6));
      const built = new Set(mons ? Object.keys(IDN.MONUMENTS).sort(() => Math.random() - 0.5).slice(0, mons) : []);
      const pride = rnd(10, 90), hol = Math.round(rnd(6, 20));
      const o = {
        pride, prideD: Math.random() < 0.5 ? rnd(-3, 3) : rnd(-20, 20), flagCustom: custom,
        flagScore: custom ? Math.round(rnd(25, 98)) : 70, flagYears: custom ? rnd(0, 15) : rnd(5, 220), attach: Math.random(),
        recog: rnd(3, 95), flagLaw: pick(Object.keys(IDN.FLAG_LAWS)), anthemRule: pick(Object.keys(IDN.ANTHEM_RULES)),
        occFlag: pick(Object.keys(IDN.OCC_FLAGS)), referendum: Math.random() < 0.05,
        holidays: hol, holidaysD: Math.random() < 0.6 ? 0 : Math.round(rnd(-4, 6)), holidayCut: Math.random() < 0.15 ? Math.floor(rnd(0, 120)) : 999,
        monuments: mons, hasMonument: (id) => { if (!IDN.MONUMENTS[id]) unknown.add("c.idn.hasMonument('" + id + "')"); return built.has(id); },
        building: Math.random() < 0.2 ? 1 : 0, cult: Math.random() < 0.15,
        embassies: Math.round(rnd(8, 160)), embassiesD: Math.random() < 0.6 ? 0 : Math.round(rnd(-10, 15)),
        visaFree: Math.round(rnd(25, 195)), passRank: Math.round(rnd(1, 110)),
        waivers: Math.random() < 0.6 ? 0 : Math.floor(rnd(1, 12)), bans: Math.random() < 0.8 ? 0 : Math.floor(rnd(1, 5)),
        golden: Math.random() < 0.85 ? 'off' : pick(['residence', 'citizenship']), goldenSold: 0,
        exitVisa: Math.random() < 0.06, dissidentPass: Math.random() < 0.08, passSec: Math.floor(rnd(0, 4)), passFee: Math.floor(rnd(0, 5)),
        orders: Math.random() < 0.6 ? 0 : Math.floor(rnd(1, 4)), awards: Math.floor(rnd(0, 8) * Math.random()), soldHonours: Math.random() < 0.9 ? 0 : Math.floor(rnd(1, 5)),
        prestige: rnd(20, 100), notes: pick(Object.keys(IDN.NOTES)), stampDays: Math.floor(rnd(0, 300)),
        halfmast: Math.random() < 0.05, tragedy: Math.random() < 0.15 ? Math.floor(rnd(0, 30)) : 999,
        wins: Math.random() < 0.6 ? 0 : Math.floor(rnd(1, 6)), losses: Math.random() < 0.7 ? 0 : Math.floor(rnd(1, 4)),
      };
      if (o.golden !== 'off') o.goldenSold = Math.floor(rnd(0, 2000));
      return strictProxy(o, 'c.idn', new Set(Object.keys(o)));
    })(),
  };
}
const SAMPLES = Array.from({ length: 400 }, () => sampleCtx());
const EMPTY_IND = Array.from({ length: 40 }, () => sampleCtx(true));

// ---------- effekter (ett val eller ett chansutfall) ----------
function effects(c, P, E) {
  for (const grp of ['temp', 'perm']) {
    for (const [k, v] of Object.entries(c[grp] || {})) {
      if (!STATS[k]) E(`${P}: ${grp}.${k} är inget nationsvärde`);
      else if (!Number.isInteger(v) || Math.abs(v) > (grp === 'perm' ? 20 : 30) || v === 0) E(`${P}: ${grp}.${k} = ${v} (heltal, ±${grp === 'perm' ? 20 : 30})`);
    }
  }
  if (c.mod != null && !MODIFIERS[c.mod]) E(`${P}: modifieraren "${c.mod}" finns inte`);
  if (c.unmod != null && !MODIFIERS[c.unmod]) E(`${P}: modifieraren "${c.unmod}" finns inte`);
  if (c.rel != null && (!Number.isInteger(c.rel) || Math.abs(c.rel) > 30)) E(`${P}: rel heltal ±30`);
  if (c.law != null) {
    const [cat, opt] = Array.isArray(c.law) ? c.law : [];
    if (!LAWS[cat]?.options.some((o) => o.id === opt)) E(`${P}: law ['${cat}', '${opt}'] finns inte`);
  }
  // V5.16
  if (c.undo != null && c.undo !== true && c.undo !== 'utopi' && c.undo !== 'brutal' && !LAWS[c.undo]) E(P + ": undo = true, 'utopi', 'brutal' eller en lagkategori");
  if (c.griev != null && (!Number.isInteger(c.griev) || !c.griev || Math.abs(c.griev) > 40)) E(P + ': griev heltal ±40 (inte 0)');
  // V5.20 MEDIERNA
  if (c.kanal != null && !['stang', 'censur', 'stod', 'fri', 'kop'].includes(c.kanal)) E(P + ": kanal = 'stang' | 'censur' | 'stod' | 'fri' | 'kop'");
  if (c.nykanal != null && c.nykanal !== true) E(P + ': nykanal = true eller utelämnas');
  if (c.fortroende != null && (!Number.isInteger(c.fortroende) || !c.fortroende || Math.abs(c.fortroende) > 20)) E(P + ': fortroende heltal ±20 (inte 0)');
  // V5.21 MYNDIGHETERNA
  if (c.mynBudget != null && (!Number.isInteger(c.mynBudget) || !c.mynBudget || Math.abs(c.mynBudget) > 3)) E(P + ': mynBudget heltal ±3 (inte 0)');
  if (c.mynSkill != null && (!Number.isInteger(c.mynSkill) || !c.mynSkill || Math.abs(c.mynSkill) > 2)) E(P + ': mynSkill heltal ±2 (inte 0)');
  if (c.mynChef != null && c.mynChef !== true) E(P + ': mynChef = true eller utelämnas');
  if (c.mynStang != null && c.mynStang !== true) E(P + ': mynStang = true eller utelämnas');
  // STRAFFEN: straff = [brott | 'mildast' | 'hardast' | straff-id, 'skarp' | 'mildra']
  if (c.straff != null) {
    const [tg, dir] = Array.isArray(c.straff) ? c.straff : [];
    if (!SENT.CRIMES[tg] && !SENT.SENT_TARGETS.includes(tg)) E(`${P}: straff[0] = ett brott (${SENT.CRIME_IDS.join(' ')}) eller ${SENT.SENT_TARGETS.join(' | ')}`);
    if (dir !== 'skarp' && dir !== 'mildra') E(`${P}: straff[1] = 'skarp' | 'mildra'`);
  }
  // V5.31 STRAFFEN V3: straffTyp = [brott | mål, straffart] — brottet får straffarten om lagen tillåter den
  if (c.straffTyp != null) {
    const [tg, typ] = Array.isArray(c.straffTyp) ? c.straffTyp : [];
    if (!SENT.CRIMES[tg] && !SENT.SENT_TARGETS.includes(tg)) E(`${P}: straffTyp[0] = ett brott eller ${SENT.SENT_TARGETS.slice(0, 4).join(' | ')} | en straffart`);
    if (!SENT.TYPES[typ]) E(`${P}: straffTyp[1] = en straffart (${SENT.TYPE_IDS.join(' ')})`);
  }
  // V5.28 RÄDSLAN: metod = 'human' | 'grym' (avrättningsmetoden ett steg), radsla = ±30 (folkets rädsla, klingar av)
  if (c.metod != null && c.metod !== 'human' && c.metod !== 'grym') E(P + ": metod = 'human' | 'grym'");
  if (c.radsla != null && (!Number.isInteger(c.radsla) || !c.radsla || Math.abs(c.radsla) > 30)) E(P + ': radsla heltal ±30 (inte 0)');
  // V5.28 KABINETTET: händelsens minister (ev.min)
  if (c.minXp != null && (!Number.isInteger(c.minXp) || !c.minXp || Math.abs(c.minXp) > 400)) E(P + ': minXp heltal ±400 dagar (inte 0)');
  if (c.minHeder != null && (!Number.isInteger(c.minHeder) || !c.minHeder || Math.abs(c.minHeder) > 40)) E(P + ': minHeder heltal ±40 (inte 0)');
  for (const k of ['minAvgang', 'minRen', 'minMuta', 'minAvslojad']) if (c[k] != null && c[k] !== true) E(`${P}: ${k} = true eller utelämnas`);
  // KABINETTET V2
  if (c.minHumor != null && (!Number.isInteger(c.minHumor) || !c.minHumor || Math.abs(c.minHumor) > 60)) E(P + ': minHumor heltal ±60 (inte 0)');
  if (c.minKansla != null && (!MIN.BAD_MOODS.includes(c.minKansla) || !(c.minHumor < 0))) E(P + `: minKansla = ${MIN.BAD_MOODS.join(' | ')} och kräver minHumor < 0`);
  if (c.minLojal != null && (!Number.isInteger(c.minLojal) || !c.minLojal || Math.abs(c.minLojal) > 40)) E(P + ': minLojal heltal ±40 (inte 0)');
  if (c.minKorr != null && (!Number.isInteger(c.minKorr) || !c.minKorr || Math.abs(c.minKorr) > 60)) E(P + ': minKorr heltal ±60 procentenheter (inte 0)');
  if (c.minLedig != null && (!Number.isInteger(c.minLedig) || c.minLedig < 1 || c.minLedig > 60)) E(P + ': minLedig heltal 1–60 dagar');
  // SOCIALA MEDIER: soc = { pol, desinfo, sent, follow, viral, vpn } (±30), plattform, influencer, verktyg ['id', ±1]
  if (c.soc != null) {
    if (typeof c.soc !== 'object' || !Object.keys(c.soc).length) E(P + ': soc = { pol, desinfo, sent, follow, viral, vpn }');
    for (const [k, v] of Object.entries(c.soc || {})) {
      if (!['pol', 'desinfo', 'sent', 'follow', 'viral', 'vpn'].includes(k)) E(`${P}: soc.${k} finns inte (pol desinfo sent follow viral vpn)`);
      else if (!Number.isInteger(v) || !v || Math.abs(v) > 30) E(`${P}: soc.${k} = ${v} (heltal ±30, inte 0)`);
    }
  }
  if (c.plattform != null && !['block', 'unblock', 'leave', 'back'].includes(c.plattform)) E(P + ": plattform = 'block' | 'unblock' | 'leave' | 'back'");
  if (c.influencer != null && !['deal', 'ban', 'unban', 'friend', 'foe', 'party', 'unparty'].includes(c.influencer)) E(P + ": influencer = 'deal' | 'ban' | 'unban' | 'friend' | 'foe' | 'party' | 'unparty'");
  if (c.verktyg != null) {
    const [id, st] = Array.isArray(c.verktyg) ? c.verktyg : [];
    if (!SOC.TOOLS[id]) E(`${P}: verktyg[0] = ${SOC.TOOL_IDS.join(' | ')}`);
    if (st !== 1 && st !== -1) E(`${P}: verktyg[1] = 1 | -1`);
  }
  // V5.22 STOLTHETEN: idn = { pride ±10, recog ±10, attach ±0.3, prestige ±40, topple, tragedy, golden: 'off', flagLaw, anthemRule, exitVisa: false, dissidentPass: false }
  if (c.idn != null) {
    const I = c.idn;
    if (typeof I !== 'object' || !Object.keys(I).length) E(P + ': idn = { … }');
    const NUM = { pride: 10, recog: 10, attach: 0.3, prestige: 40 };
    for (const [k, v] of Object.entries(I || {})) {
      if (NUM[k] != null) { if (!Number.isFinite(v) || !v || Math.abs(v) > NUM[k]) E(`${P}: idn.${k} = ${v} (±${NUM[k]}, inte 0)`); }
      else if (k === 'topple' || k === 'tragedy') { if (v !== true) E(`${P}: idn.${k} = true eller utelämnas`); }
      else if (k === 'golden') { if (v !== 'off') E(`${P}: idn.golden = 'off'`); }
      else if (k === 'flagLaw') { if (!IDN.FLAG_LAWS[v]) E(`${P}: idn.flagLaw = ${Object.keys(IDN.FLAG_LAWS).join(' | ')}`); }
      else if (k === 'anthemRule') { if (!IDN.ANTHEM_RULES[v]) E(`${P}: idn.anthemRule = ${Object.keys(IDN.ANTHEM_RULES).join(' | ')}`); }
      else if (k === 'exitVisa' || k === 'dissidentPass') { if (v !== false) E(`${P}: idn.${k} = false (bara att avskaffa)`); }
      else E(`${P}: idn.${k} finns inte (pride recog attach prestige topple tragedy golden flagLaw anthemRule exitVisa dissidentPass)`);
    }
  }
  if (c.ind != null) {
    if (typeof c.ind !== 'object' || !Object.keys(c.ind).length) E(P + ': ind = { mått: tal }');
    for (const [k, v] of Object.entries(c.ind || {})) {
      const sh = R.SHOCKS[k];
      if (!sh) E(P + ': ind.' + k + ' går inte att chocka (finns: ' + Object.keys(R.SHOCKS).join(' ') + ')');
      else if (!Number.isFinite(v) || !v || Math.abs(v) > sh.max) E(P + ': ind.' + k + ' = ' + v + ' (högst ±' + sh.max + ' ' + sh.unit + ')');
    }
  }
}

// ---------- kontroll av en händelse ----------
function checkEvent(ev, where) {
  const err = [], warn = [];
  const E = (m) => err.push(`${where} ${ev?.id || '?'}: ${m}`);
  const W = (m) => warn.push(`${where} ${ev?.id || '?'}: ${m}`);
  if (!ev || typeof ev !== 'object') { E('inte ett objekt'); return { err, warn }; }
  for (const k of Object.keys(ev)) if (!EVENT_KEYS.has(k)) E(`okänt fält "${k}"`);
  if (!/^[a-z0-9_]+$/.test(ev.id || '')) E('id måste vara a-z0-9_');
  if (!ev.icon || typeof ev.icon !== 'string') E('icon saknas');
  if (ev.weight != null && ![1, 2, 3].includes(ev.weight)) E('weight måste vara 1, 2 eller 3');
  if (ev.cooldown != null && (ev.cooldown < 200 || ev.cooldown > 1500)) E('cooldown 200–1500');
  if (typeof ev.title !== 'string' || ev.title !== ev.title.toUpperCase() || ev.title.length < 3 || ev.title.length > 40) E('titel: VERSALER, 3–40 tecken');
  if (typeof ev.text !== 'string' || ev.text.length < 40 || ev.text.length > 420) E(`text 40–420 tecken (har ${ev.text?.length})`);
  else if (ev.text === ev.text.toUpperCase()) E('texten ska vara vanlig skrift, inte versaler');
  if (/\bundefined\b|\bNaN\b/.test(JSON.stringify(ev))) E('innehåller undefined/NaN');
  for (const m of JSON.stringify(ev).matchAll(/\{(\w*)\}/g)) if (!PLACEHOLDERS.has(m[1].toLowerCase()) || (m[1] !== m[1].toLowerCase() && m[1] !== m[1].toUpperCase() && m[1] !== m[1][0].toUpperCase() + m[1].slice(1).toLowerCase())) E(`okänd platshållare {${m[1]}} (finns: ${[...PLACEHOLDERS].join(', ')})`);
  // V5.32 (Carl 12-09): aldrig «hen» — bara han eller hon. {han}/{hans}/{honom} kräver en person (min eller infl).
  { const js = JSON.stringify(ev);
    if (/(^|[^\p{L}])(hen|hens|henom)(?![\p{L}])/iu.test(js)) E('«hen» i texten — skriv han/hon, eller {han} {hans} {honom}');
    if (/\{(han|hans|honom)\}/i.test(js) && !ev.min && !ev.infl && !ev.fam) E('{han}/{hans}/{honom} kräver fältet min, infl eller fam'); }
  // 5.35 FAMILJEN: fam väljer familjemedlemmen — villkoret måste fråga c.fam
  { const famKeys = (o) => o && (o.famSpoil || o.famIn || o.famUt || o.famParty || o.famOvm || o.famBitter);
    const usesFam = /\{(partner|partnerord|barn|barnord)\}/i.test(JSON.stringify(ev)) || (ev.choices || []).some((c) => famKeys(c) || famKeys(c.risk?.win) || famKeys(c.risk?.lose));
    if (ev.fam != null && !FAM.FAM_FILTERS[ev.fam]) E(`fam "${ev.fam}" finns inte (${Object.keys(FAM.FAM_FILTERS).join(', ')})`);
    if (usesFam && ev.fam == null) E(`{partner} / {barn} / fam…-val kräver fältet fam (${Object.keys(FAM.FAM_FILTERS).join(' | ')})`);
    const FNEED = { any: /c\.fam\.(any|in)\b/, partner: /c\.fam\.partner\b/, barn: /c\.fam\.(barn|dotter|son)\b/, bortskamd: /c\.fam\.bortskamd\b/, hemma: /c\.fam\.hemma\b/,
      // FAMILJEN V2
      nyss: /c\.fam\.nyss\b/, partnernyss: /c\.fam\.partnerNyss\b/, overmodig: /c\.fam\.(overmodig|ovm)\b/, tyrann: /c\.fam\.tyrann\b/,
      bitter: /c\.fam\.(bitter|bittra)\b/, partnerbortskamd: /c\.fam\.partnerSpoil\b/, partnerovermodig: /c\.fam\.partnerOvm\b/, partnerbitter: /c\.fam\.partnerBitter\b/ };
    if (ev.fam != null && !FNEED[ev.fam]) E(`fam: '${ev.fam}' saknar en regel i FNEED (tools/check-events.mjs)`);
    if (ev.fam != null && !ev.chain && FNEED[ev.fam] && !FNEED[ev.fam].test(String(ev.when))) E(`fam: '${ev.fam}' kräver att when frågar ${FNEED[ev.fam].source.replace(/\\/g, '')}`);
    for (const c of [...(ev.choices || []), ...(ev.choices || []).flatMap((x) => [x.risk?.win, x.risk?.lose])].filter(Boolean)) {
      if (c.famSpoil != null && (!Number.isInteger(c.famSpoil) || !c.famSpoil || Math.abs(c.famSpoil) > 50)) E('famSpoil heltal ±50 (inte 0)');
      if (c.famParty != null && (!Number.isInteger(c.famParty) || !c.famParty || Math.abs(c.famParty) > 50)) E('famParty heltal ±50 (inte 0)');
      if (c.famOvm != null && (!Number.isInteger(c.famOvm) || !c.famOvm || Math.abs(c.famOvm) > 50)) E('famOvm heltal ±50 (inte 0)');
      if (c.famBitter != null && (!Number.isInteger(c.famBitter) || !c.famBitter || Math.abs(c.famBitter) > 50)) E('famBitter heltal ±50 (inte 0)');
      if (c.famIn != null && !['partner', 'dotter', 'son', 'barnet', 'barnen', 'vem'].includes(c.famIn)) E("famIn = 'partner' | 'dotter' | 'son' | 'barnet' | 'barnen' | 'vem'");
      if (c.famUt != null && !['partner', 'dotter', 'son', 'barnet', 'barnen', 'alla', 'vem'].includes(c.famUt)) E("famUt = 'partner' | 'dotter' | 'son' | 'barnet' | 'barnen' | 'alla' | 'vem'");
    } }
  if (ev.rare != null && ev.rare !== true) E('rare ska vara true eller utelämnas');
  if (ev.react != null && ev.react !== true) E('react ska vara true eller utelämnas');
  if (ev.kind != null && !R.GRIEV_KINDS[ev.kind]) E('kind "' + ev.kind + '" finns inte (' + R.GRIEV_IDS.join(', ') + ')');
  // {lag} och undo: true betyder "lagen som just ändrats" — då måste villkoret fråga efter en ändring
  const undoTrue = (o) => o?.undo === true;
  const usesLag = /\{lag\}/i.test(JSON.stringify(ev)) || (ev.choices || []).some((c) => undoTrue(c) || undoTrue(c.risk?.win) || undoTrue(c.risk?.lose));
  if (usesLag && !ev.chain && !/c\.(cut|raised|changed)\(/.test(String(ev.when))) E('{lag} / undo: true kräver att when frågar c.cut(…), c.raised(…) eller c.changed(…)');
  // V5.17: {utopi}/undo: 'utopi' kräver en utopi, {brutal}/undo: 'brutal' en brutal lag
  for (const [kind, field] of [['utopi', 'utopias'], ['brutal', 'brutals']]) {
    const und = (o) => o?.undo === kind;
    const uses = new RegExp('\\{' + kind + '(lag)?\\}', 'i').test(JSON.stringify(ev))
      || (ev.choices || []).some((c) => und(c) || und(c.risk?.win) || und(c.risk?.lose));
    if (uses && !ev.chain && !new RegExp('c\\.' + field + '\\b').test(String(ev.when))) E(`{${kind}} / undo: '${kind}' kräver att when frågar c.${field}`);
  }
  // V5.20: {kanal} och kanal: '…' gäller en kanal som finns — villkoret måste fråga c.media.channels
  const usesKanal = /{kanal}/i.test(JSON.stringify(ev)) || (ev.choices || []).some((c) => c.kanal || c.risk?.win?.kanal || c.risk?.lose?.kanal);
  if (usesKanal && !ev.chain && !/c.media.channels/.test(String(ev.when))) E('{kanal} / kanal: kräver att when frågar c.media.channels (t.ex. c.media.channels >= 1)');
  // V5.22: {monument} kräver ett monument, {orden} en orden; idn.topple kräver ett monument
  const J = JSON.stringify(ev);
  if (/\{monument\}|"topple":true/i.test(J) && !ev.chain && !/c\.idn\.(monuments|hasMonument)/.test(String(ev.when))) E('{monument} / idn.topple kräver att when frågar c.idn.monuments eller c.idn.hasMonument(…)');
  if (/\{orden\}/i.test(J) && !ev.chain && !/c\.idn\.orders/.test(String(ev.when))) E('{orden} kräver att when frågar c.idn.orders (>= 1)');
  if (/\{ambassadland\}/i.test(J) && !ev.chain && !/c\.idn\.embassies/.test(String(ev.when))) E('{ambassadland} kräver att when frågar c.idn.embassies');
  // V5.21: {myndighet}/{slag} och myn…-valen gäller händelsens myndighet (ev.myn) — den måste finnas och vara öppen
  const mynKeys = (o) => o && (o.mynBudget || o.mynChef || o.mynSkill || o.mynStang);
  const usesMyn = /\{(myndighet|slag)\}/i.test(JSON.stringify(ev)) || (ev.choices || []).some((c) => mynKeys(c) || mynKeys(c.risk?.win) || mynKeys(c.risk?.lose));
  if (ev.myn != null && ev.myn !== 'any' && !AG.KINDS[ev.myn]) E(`myn "${ev.myn}" är inget myndighetsslag (${AG.KIND_IDS.join(', ')})`);
  if (usesMyn && ev.myn == null) E("{myndighet} / {slag} / myn…-val kräver fältet myn (ett slag eller 'any')");
  if (ev.myn != null && !ev.chain) {
    const need = ev.myn === 'any' ? /c\.myn\.open/ : new RegExp('c\\.myn\\.kinds\\.' + ev.myn + '\\b');
    if (!need.test(String(ev.when))) E(ev.myn === 'any' ? "myn: 'any' kräver att when frågar c.myn.open" : `myn: '${ev.myn}' kräver att when frågar c.myn.kinds.${ev.myn} (>= 1)`);
  }
  // STRAFFEN: straff: [straff-id, …] gäller ett brott som har det straffet — villkoret måste fråga c.sent.<straff>
  for (const c of [...(ev.choices || []), ...(ev.choices || []).flatMap((x) => [x.risk?.win, x.risk?.lose])]) {
    for (const tg of [c?.straff?.[0], c?.straffTyp?.[0]]) {
      const tp = tg === 'dod' ? 'death' : tg;
      if (tp && SENT.TYPES[tp] && !ev.chain && !new RegExp('c\\.sent\\.' + tp + '\\b').test(String(ev.when))) E(`straff: ['${tg}', …] kräver att when frågar c.sent.${tp} (>= 1)`);
    }
  }
  // V5.28: metod: 'human' kräver ett dödsstraff som verkställs (c.sent.death), 'grym' likaså
  for (const c of [...(ev.choices || []), ...(ev.choices || []).flatMap((x) => [x.risk?.win, x.risk?.lose])]) {
    if (c?.metod && !ev.chain && !/c\.sent\.(death|hellno|humane|public|secret)\b/.test(String(ev.when))) E("metod: kräver att when frågar c.sent.death (eller hellno/humane/public/secret) >= 1");
  }
  // V5.28 KABINETTET: {minister}/{fornamn}/{post}/{kopare} och min…-valen gäller händelsens minister (ev.min)
  const minKeys = (o) => o && (o.minXp || o.minAvgang || o.minRen || o.minMuta || o.minHeder || o.minAvslojad || o.minHumor || o.minLojal || o.minKorr || o.minLedig);
  const usesMin = /\{(minister|fornamn|post|kopare)\}/i.test(J) || (ev.choices || []).some((c) => minKeys(c) || minKeys(c.risk?.win) || minKeys(c.risk?.lose));
  if (ev.min != null && !MIN.MIN_FILTERS[ev.min]) E(`min "${ev.min}" finns inte (${MIN.MIN_FILTER_IDS.join(', ')})`);
  if (usesMin && ev.min == null) E("{minister} / {fornamn} / {post} / {kopare} / min…-val kräver fältet min (ett filter, t.ex. 'any')");
  if (/\{kopare\}/i.test(J) && ev.min !== 'bought') E("{kopare} kräver min: 'bought'");
  if (ev.min != null && !ev.chain) {
    const need = ev.min === 'any' ? /c\.min\.count/ : new RegExp('c\\.min\\.' + ev.min + '\\b');
    if (!need.test(String(ev.when))) E(ev.min === 'any' ? "min: 'any' kräver att when frågar c.min.count (>= 1)" : `min: '${ev.min}' kräver att when frågar c.min.${ev.min} (>= 1)`);
  }
  // SOCIALA MEDIER: plat/infl väljer plattformen/influencern — villkoret måste fråga att en sådan finns
  const PLAT_NEED = { any: 'plats', foreign: 'foreign', blocked: 'blocked', chat: 'plats', video: 'plats' };
  const INFL_NEED = { any: 'infl', critic: 'critics', friend: 'friends', deal: 'deals', banned: 'banned' };
  if (ev.plat != null && !PLAT_NEED[ev.plat]) E(`plat "${ev.plat}" finns inte (${Object.keys(PLAT_NEED).join(', ')})`);
  if (ev.infl != null && !INFL_NEED[ev.infl]) E(`infl "${ev.infl}" finns inte (${Object.keys(INFL_NEED).join(', ')})`);
  const allCh = [...(ev.choices || []), ...(ev.choices || []).flatMap((x) => [x.risk?.win, x.risk?.lose])].filter(Boolean);
  if (allCh.some((c) => c.plattform) && ev.plat == null) E("plattform: … kräver fältet plat ('any', 'foreign', 'blocked' …)");
  if (allCh.some((c) => c.influencer) && ev.infl == null) E("influencer: … kräver fältet infl ('any', 'critic', 'friend', 'deal', 'banned')");
  if (allCh.some((c) => c.plattform === 'unblock') && ev.plat !== 'blocked') E("plattform: 'unblock' kräver plat: 'blocked'");
  if (ev.plat != null && !ev.chain && !new RegExp('c\\.soc\\.' + PLAT_NEED[ev.plat] + '\\b').test(String(ev.when))) E(`plat: '${ev.plat}' kräver att when frågar c.soc.${PLAT_NEED[ev.plat]} (>= 1)`);
  if (ev.infl != null && !ev.chain && !new RegExp('c\\.soc\\.' + INFL_NEED[ev.infl] + '\\b').test(String(ev.when))) E(`infl: '${ev.infl}' kräver att when frågar c.soc.${INFL_NEED[ev.infl]} (>= 1)`);
  if (/\{influencer\}/i.test(J) && ev.infl == null) E("{influencer} kräver fältet infl");
  if (/\{plattform\}/i.test(J) && ev.plat == null) E("{plattform} kräver fältet plat");
  if (ev.chain != null && ev.chain !== true) E('chain ska vara true eller utelämnas');
  // villkoret (en kedjehändelse lottas aldrig — den behöver inget villkor)
  if (ev.chain) {
    if (ev.when != null) E('en kedjehändelse (chain: true) ska inte ha when — den kommer bara via next');
    if (ev.weight != null || ev.rare) E('en kedjehändelse ska inte ha weight/rare');
  } else if (typeof ev.when !== 'function') E('when saknas');
  else {
    unknown.clear();
    let hits = 0, crash = null;
    for (const c of SAMPLES) { try { if (ev.when(c)) hits++; } catch (e) { crash ||= e.message; } }
    for (const c of EMPTY_IND) { try { ev.when(c); } catch (e) { crash ||= `tom c.ind: ${e.message}`; } }
    if (crash) E(`when kraschar: ${crash}`);
    for (const u of unknown) E(`okänt namn i when: ${u}`);
    const pct = (hits / SAMPLES.length) * 100;
    // V5.32: sällsynta villkor (t.ex. protester.js pro_tackdemo) missade ibland alla 400 lägen — prova 4000 extra innan det blir fel
    let extra = 0;
    if (!hits && !crash) for (let i = 0; i < 4000 && !extra; i++) { try { if (ev.when(sampleCtx())) extra++; } catch {} }
    if (pct === 0 && !extra) E('when slår aldrig till (0 % av 4 400 lägen)');
    else if (pct < 0.5 && !ev.rare) W(`when slår nästan aldrig till (${pct.toFixed(1)} %)`);
    else if (pct > 60) E(`when slår till nästan alltid (${pct.toFixed(0)} %) — snäva in villkoret`);
  }
  // valen
  const ch = ev.choices;
  if (!Array.isArray(ch) || ch.length < 2 || ch.length > 5) { E('2–5 val krävs'); return { err, warn }; }
  let free = 0;
  ch.forEach((c, i) => {
    const P = `val ${i + 1}`;
    for (const k of Object.keys(c)) if (!CHOICE_KEYS.has(k)) E(`${P}: okänt fält "${k}"`);
    if (typeof c.text !== 'string' || c.text !== c.text.toUpperCase() || c.text.length < 3 || c.text.length > 70) E(`${P}: text i VERSALER, 3–70 tecken`);
    if (c.tip != null && (typeof c.tip !== 'string' || c.tip.length > 100)) E(`${P}: tip ≤ 100 tecken`);
    for (const [grp, src] of [['cost', c.cost], ['res', c.res], ['risk.win.res', c.risk?.win?.res], ['risk.lose.res', c.risk?.lose?.res]]) {
      for (const [k, v] of Object.entries(src || {})) {
        if (!RES_KEYS.has(k)) E(`${P}: ${grp}.${k} finns inte (money/pp/rp/man)`);
        else if (!(v > 0) || v > CAPS[k]) E(`${P}: ${grp}.${k} = ${v} (1–${CAPS[k]})`);
      }
    }
    effects(c, P, E);
    // V5.15: chansval — utfallet lottas när man väljer
    if (c.risk != null) {
      const r = c.risk;
      if (typeof r !== 'object' || !(r.chance >= 0.1 && r.chance <= 0.9)) E(`${P}: risk.chance 0.1–0.9`);
      for (const side of ['win', 'lose']) {
        const o = r?.[side];
        if (!o || typeof o !== 'object') { E(`${P}: risk.${side} saknas`); continue; }
        for (const k of Object.keys(o)) if (!OUTCOME_KEYS.has(k)) E(`${P}: risk.${side}: okänt fält "${k}" (cost går inte i ett utfall)`);
        if (typeof o.text !== 'string' || o.text.length < 10 || o.text.length > 120) E(`${P}: risk.${side}.text 10–120 tecken`);
        else if (o.text === o.text.toUpperCase()) E(`${P}: risk.${side}.text ska vara vanlig skrift`);
        effects(o, `${P} risk.${side}`, E);
        if (!EFFECT_KEYS.some((k) => o[k] != null)) E(`${P}: risk.${side} gör ingenting`);
      }
      for (const k of Object.keys(r || {})) if (!['chance', 'win', 'lose'].includes(k)) E(`${P}: risk: okänt fält "${k}"`);
    }
    if (c.next != null) {
      const list = Array.isArray(c.next) ? c.next : [c.next];
      if (!list.length || list.some((x) => x !== null && typeof x !== 'string')) E(`${P}: next = 'id' eller ['id', null, …]`);
      for (const id of list) if (id) nextRefs.push([`${where} ${ev.id} ${P}`, id]);
    }
    const isFree = !c.cost || Object.values(c.cost).every((v) => !v);
    if (isFree) free++;
    const hasEffect = ['cost', 'risk', 'next', ...EFFECT_KEYS].some((k) => c[k] != null && (typeof c[k] !== 'object' || Array.isArray(c[k]) || Object.keys(c[k]).length));
    if (!hasEffect) E(`${P}: valet gör ingenting`);
  });
  if (!free) E('inget val är gratis — spelaren kan fastna');
  // V5.28: demo: [lo, hi] = valet syns bara när demokratiindexet (c.demo, 0–10) ligger inom spannet.
  // För varje demokratinivå ska minst två val synas och ett av dem vara gratis.
  // KABINETTET V2: ideo: ['vanster' | 'mitten' | 'hoger' | 'auktoritar' | ideologi-id …] — valet syns bara för de ideologierna.
  // Samma krav för varje ideologi × demokratinivå.
  if (ch.some((c) => c.demo != null || c.ideo != null)) {
    ch.forEach((c, i) => {
      if (c.ideo != null && (!Array.isArray(c.ideo) || !c.ideo.length || c.ideo.some((g) => MIN.IDEO_GROUPS[g] == null && !IDEOLOGIES[g]))) E(`val ${i + 1}: ideo = [${Object.keys(MIN.IDEO_GROUPS).join(' | ')} | ideologi-id …]`);
      if (c.demo == null) return;
      const d = c.demo;
      if (!Array.isArray(d) || d.length !== 2 || !(d[0] >= 0) || !(d[1] <= 10) || !(d[0] < d[1])) E(`val ${i + 1}: demo = [lo, hi] inom 0–10, lo < hi`);
    });
    const ideos = ch.some((c) => c.ideo != null) ? Object.keys(IDEOLOGIES) : [null];
    outer: for (const io of ideos) {
      for (let x = 0; x <= 10; x += 0.5) {
        const vis = ch.filter((c) => (!c.demo || (x >= c.demo[0] && x <= c.demo[1])) && (io == null || MIN.ideoMatch(c.ideo, io)));
        const at = `demokratiindex ${x}${io ? ' och ' + io : ''}`;
        if (vis.length < 2) { E(`${at}: bara ${vis.length} val syns (minst 2)`); break outer; }
        if (!vis.some((c) => !c.cost || Object.values(c.cost).every((v) => !v))) { E(`${at}: inget gratis val syns`); break outer; }
      }
    }
  }
  return { err, warn };
}

// ---------- vilka filer ----------
const dir = join(JS, 'events');
let themeFiles = [];
try { themeFiles = readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => join(dir, f)); } catch { /* ingen mapp än */ }
// de ursprungliga 87 händelserna (events.js) läses bara för dubblettkollen —
// med --alla granskas även de
const args = process.argv.slice(2);
const all = args.includes('--alla');
const only = args.find((a) => !a.startsWith('--')) ? resolve(args.find((a) => !a.startsWith('--'))) : null;
const files = [join(JS, 'events.js'), ...themeFiles];
const seen = new Map();
let errors = 0, warnings = 0, total = 0;
for (const f of files) {
  let list;
  try {
    const m = await imp(f);
    list = f.endsWith('events.js') && !f.includes('events\\') && !f.includes('events/') ? m.BASE_EVENTS || m.EVENTS : m.EVENTS;
  } catch (e) {
    // en ANNAN fil som håller på att skrivas räknas inte mot den som kontrolleras
    if (!only || resolve(f) === only) { console.log(`✗ ${f}: kan inte läsas: ${e.message.split('\n')[0]}`); errors++; }
    continue;
  }
  if (!Array.isArray(list)) { console.log(`✗ ${f}: exporterar ingen EVENTS-lista`); errors++; continue; }
  const short = f.replace(ROOT, '').replace(/\\/g, '/');
  const isBase = resolve(f) === resolve(join(JS, 'events.js'));
  const report = only ? resolve(f) === only : (!isBase || all);
  let fe = 0, fw = 0;
  for (const ev of list) {
    if (seen.has(ev.id)) { if (report) console.log(`✗ ${short} ${ev.id}: id finns redan i ${seen.get(ev.id)}`); fe++; }
    seen.set(ev.id, short);
    if (!report) continue;
    const { err, warn } = checkEvent(ev, short);
    err.forEach((m) => console.log('✗ ' + m));
    warn.forEach((m) => console.log('! ' + m));
    fe += err.length; fw += warn.length;
  }
  if (report) console.log(`${fe ? '✗' : '✓'} ${short}: ${list.length} händelser, ${fe} fel, ${fw} varningar`);
  if (report) { errors += fe; warnings += fw; total += list.length; }
}
// V5.15: följdhändelser måste finnas, och en kedjehändelse måste nås av något val
const allEv = new Map();
for (const f of files) { try { const m = await imp(f); for (const e of (m.EVENTS || [])) allEv.set(e.id, e); } catch { /* redan rapporterat */ } }
const reached = new Set();
for (const [w, id] of nextRefs) {
  if (!seen.has(id)) { console.log(`✗ ${w}: next '${id}' finns inte`); errors++; }
  else if (!allEv.get(id)?.chain) { console.log(`! ${w}: next '${id}' är ingen kedjehändelse (chain: true) — den kan också lottas fram av sig själv`); warnings++; }
  reached.add(id);
}
for (const [id, e] of allEv) {
  if (!e.chain || reached.has(id)) continue;
  const f = seen.get(id) || '';
  if (!only || resolve(join(ROOT, f)) === only) { console.log(`✗ ${f} ${id}: kedjehändelsen nås aldrig — inget val har next: '${id}'`); errors++; }
}
// 5.39 (Carl 12-21): «på varje minister händelse, oavsett bra, dålig, pinsam och för familjen, får ingen ha samma val,
// alla måste ha olika». En valtext (platshållarna utbytta mot X) får bara finnas i EN av ministrarnas, de ungas,
// könens (konen.js), sabotagets, familjens och ytterligheternas händelser — och inte i någon av följderna
// (minister-fallout.js), som byggs här för varje sak och varje mål.
{
  const UNIQ_PRE = ['min_', 'ung_', 'kon_', 'sab_', 'fam_', 'fam2_', 'ex_'];
  const norm = (s) => String(s).replace(/\{[^}]*\}/g, 'X').toUpperCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
  const owners = new Map();   // normaliserad text → Set av var den finns
  const own = (txt, where) => { const k = norm(txt); if (!owners.has(k)) owners.set(k, new Set()); owners.get(k).add(where); };
  for (const f of files) {
    let list;
    try { list = (await imp(f)).EVENTS; } catch { continue; }
    const base = f.replace(/\\/g, '/').split('/').pop();
    for (const ev of list || []) {
      const id = String(ev?.id || '');
      if (!UNIQ_PRE.some((p) => id.startsWith(p))) continue;
      if (id.startsWith('kon_') && base !== 'konen.js') continue;   // konsekvenser.js har också prefixet kon_
      for (const c of ev.choices || []) own(c.text, id);
    }
  }
  // följderna: varje sak × varje mål, med ett kort namn (texterna) och ett långt (längden)
  let FO = null;
  try { FO = await imp(join(JS, 'minister-fallout.js')); } catch (e) { console.log(`✗ minister-fallout.js kan inte läsas: ${e.message.split('\n')[0]}`); errors++; }
  if (FO) {
    const fe0 = errors;
    const FE = (msg) => { console.log('✗ minister-fallout.js ' + msg); errors++; };
    const PX = { han: 'X', hans: 'X', honom: 'X' }, PLONG = { han: 'hon', hans: 'hennes', honom: 'henne' };
    const mX = { id: 'x', first: 'X', n: 'X X' }, mLong = { id: 'y', first: 'Maximiliana', n: 'Maximiliana Q' };
    const trig = [];
    for (const [mood, n] of Object.entries(FO.FALLOUT_KEYS.deep)) for (let i = 0; i < n; i++) trig.push({ kind: 'deep', mood, key: i });
    for (const k of FO.FALLOUT_KEYS.sab) trig.push({ kind: 'sab', key: k, text: 'Sabotage', mood: 'rasande' });
    for (const k of FO.FALLOUT_KEYS.impuls) trig.push({ kind: 'impuls', key: k, text: 'Tabbe' });
    for (const k of FO.FALLOUT_KEYS.bus) trig.push({ kind: 'bus', key: k, text: 'Pinsamt' });
    for (const kind of ['sab', 'impuls', 'bus']) trig.push({ kind, key: '__reserv', text: 'Reserv' });   // reserven när en sak saknas
    // varje sak som kan bli en följd i spelet måste ha egna val
    const need = [...MIN.SABOTAGE_IDS.map((k) => ['sab', k]),
      ...MIN.IMPULS.filter((x) => !MIN.impulsGood(x)).map((x) => ['impuls', x.k]),
      ...[...MIN.BUS, ...MIN.PINSAM].filter((b) => b[1] < 0).map((b) => ['bus', b[3]])];
    for (const [kind, k] of need) if (!k || !FO.FALLOUT_KEYS[kind].includes(k)) FE(`${kind} '${k}': saken saknar egna val (lägg till den i ${kind === 'sab' ? 'SAB_CHOICES' : kind === 'impuls' ? 'IMPULS_CHOICES' : 'BUS_CHOICES'})`);
    const keysIn = new Set([...MIN.BUS, ...MIN.PINSAM].map((b) => b[3]));
    if (keysIn.size !== MIN.BUS.length + MIN.PINSAM.length) FE('BUS/PINSAM: varje rad måste ha en egen nyckel (fjärde fältet)');
    if (new Set(MIN.IMPULS.map((x) => x.k)).size !== MIN.IMPULS.length) FE('IMPULS: varje rad måste ha en egen nyckel (k)');
    const ids = new Map();
    for (const t of trig) {
      const texts = new Set();
      let id = null;
      for (const target of Object.keys(FO.TARGETS)) {
        for (const [m, pron] of [[mX, PX], [mLong, PLONG]]) {
          const ev = FO.falloutEvent({ ...t, target, m, post: 'finance', postName: 'finansminister' }, pron, () => 0.3);
          if (!ev) { FE(`${t.kind} ${t.key}: ingen händelse`); continue; }
          id = ev.id;
          const ch = ev.choices || [];
          if (ch.length < 3 || ch.length > 5) FE(`${ev.id}: ${ch.length} val (3–5)`);
          if (!ch.some((c) => !c.cost || Object.values(c.cost).every((v) => !v))) FE(`${ev.id}: inget gratis val`);
          ch.forEach((c, i) => {
            if (!(c.text?.length <= 70)) FE(`${ev.id} val ${i + 1}: «${c.text}» är längre än 70 tecken med ett långt namn`);
            if (c.tip != null && !(c.tip.length <= 100)) FE(`${ev.id} val ${i + 1}: tipset är längre än 100 tecken med ett långt namn`);
            if (c.risk && !(c.risk.win.text?.length >= 10 && c.risk.lose.text?.length >= 10)) FE(`${ev.id} val ${i + 1}: risk saknar text`);
            if (/\{\w+\}|undefined|NaN/.test(JSON.stringify(c))) FE(`${ev.id} val ${i + 1}: ofylld platshållare eller undefined`);
            if (m === mX) texts.add(c.text);
          });
        }
      }
      if (!id) continue;
      if (t.key !== '__reserv' && !id.endsWith('_' + (t.kind === 'deep' ? `${t.mood}_${t.key}` : t.key))) FE(`${id}: id ska vara mf_${t.kind}_<sak>`);
      if (ids.has(id)) FE(`${id}: samma id för två saker`);
      ids.set(id, t);
      for (const x of texts) own(x, id);
    }
    if (errors === fe0) console.log(`✓ minister-fallout.js: ${ids.size} följder (en per sak), alla med egna val`);
  }
  let dup = 0;
  for (const [k, where] of owners) {
    if (where.size < 2) continue;
    dup++;
    console.log(`✗ samma val i ${where.size} händelser: «${k}» — ${[...where].join(', ')}`);
  }
  errors += dup;
  console.log(`${dup ? '✗' : '✓'} unika val: ${owners.size} valtexter i ministrarnas, familjens och följdernas händelser, ${dup} dubbletter`);
}
console.log(`\n${errors ? '✗' : '✓'} ${total} händelser kontrollerade — ${errors} fel, ${warnings} varningar`);
process.exit(errors ? 1 : 0);
