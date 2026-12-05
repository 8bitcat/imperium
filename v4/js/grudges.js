// IMPERIUM V5 — HISTORIENS ÄRR. Carl: «en ideologi ska nu kunna vara enormt hatad i vissa länder …
// att implementera en ideologi i ett särskilt land ska också vara mycket mycket svårare».
//
// 1) GRUDGES: vissa ideologier i vissa länder väcker minnen som grannarna aldrig glömt. Tabellen
//    säger vem som avskyr vad och hur mycket (0–100). Den läses av diplomatin (naturalRelTo i
//    main.js), av AI-världen (kalla krig, krigsmål, hur svårt ett land är att hålla) och visas
//    som «HATAR DIN IDEOLOGI» i landkortet.
// 2) MOTSTÅNDET: hur långt en ny ideologi ligger från landets rötter (startideologin, demokrati-
//    indexet, tron). Det sätter priset, hur länge övergången skakar landet och risken att den
//    misslyckas i en kupp.
// Ren logik och data — main.js kopplar in den.
import { IDEOLOGIES, axesOf, ideologyDistance, countryIdeology, ideologyCost } from './ideologies.js';
import { DEMOCRACY } from './democracy-data.js';
import { COUNTRY_RELIGION } from './integration.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------- grupper av länder (ISO 3166-1 numeriskt) ----------
const SLAVIC = ['616', '643', '804', '112', '203', '703', '688', '191', '705', '100', '807', '070', '499'];
const BALTIC = ['233', '428', '440'];
const OCCUPIED_WEST = ['528', '056', '250', '578', '208', '300', '442'];
const ALLIED_WW2 = ['826', '840', '124', '036', '554'];
// Sovjetunionen och östblocket — där en ny kommunistisk regim väcker minnet av ockupationen
const SOVIET_SPHERE = ['643', '112', '804', '498', '268', '051', '031', '398', '860', '795', '762', '417',
  '233', '428', '440', '616', '203', '703', '348', '642', '100'];
const SOVIET_VICTIMS = ['233', '428', '440', '616', '804', '203', '348'];
const SOVIET_WARY = ['703', '642', '268', '498', '246', '100'];

// Fria styrelseskick — '@free' i tabellen. Hur hårt de reagerar beror också på demokratiindexet.
const FREE = { democracy: 1, liberalism: 1, socialdemocracy: 1, conservatism: 1, christdem: 1, greens: 1, libertarianism: 1, technocracy: 0.8, populism: 0.6 };
const LEFT = { communism: 1, socialism: 0.8, anarchism: 0.7 };

// ---------- tabellen ----------
// ideos: ideologierna det gäller · by: landet som antar den ('*' = var som helst)
// doctrines: bara dessa doktriner (valfritt) · hate: [[land | [länder] | '@grupp', styrka 0–100]]
// why: skälet som visas i landkortet (kort, sakligt)
export const GRUDGES = [
  // Andra världskriget
  { ideos: ['natsoc'], by: '*', why: 'FÖRINTELSEN OCH ANDRA VÄRLDSKRIGET',
    hate: [['376', 100], ['@free', 70], ['@left', 60]] },
  { ideos: ['natsoc'], by: ['276', '040'], why: 'OCKUPATIONEN OCH FÖRINTELSEN UNDER ANDRA VÄRLDSKRIGET',
    hate: [['376', 100], [SLAVIC, 90], [BALTIC, 78], [OCCUPIED_WEST, 78], [ALLIED_WW2, 72]] },
  { ideos: ['fascism'], by: ['276', '040'], why: 'MINNET AV OCKUPATIONEN UNDER ANDRA VÄRLDSKRIGET',
    hate: [['376', 88], [SLAVIC, 72], [BALTIC, 60], [OCCUPIED_WEST, 62], [ALLIED_WW2, 50]] },
  { ideos: ['fascism'], by: '*', why: 'FASCISMENS BROTT I EUROPA',
    hate: [['376', 45], ['@free', 35], ['@left', 40]] },
  { ideos: ['fascism', 'imperialism', 'natsoc'], by: ['380'], why: 'ITALIENS KOLONIALKRIG OCH OCKUPATIONER',
    hate: [['231', 82], [['300', '008', '434'], 70], [['705', '191', '232', '706'], 55]] },
  { ideos: ['fascism', 'natsoc'], by: ['191'], why: 'USTASJAREGIMENS BROTT',
    hate: [['688', 88], ['070', 68], ['376', 62]] },
  { ideos: ['fascism', 'natsoc'], by: ['348', '642', '703'], why: 'KOLLABORATIONEN UNDER ANDRA VÄRLDSKRIGET',
    hate: [['376', 58], [['804', '643', '688'], 40]] },
  { ideos: ['imperialism', 'fascism', 'natsoc', 'stratocracy'], by: ['392'], why: 'JAPANS ERÖVRINGAR I ASIEN',
    hate: [[['156', '410', '408'], 86], [['608', '158'], 66], [['704', '360', '104', '458', '702', '764', '116'], 45]] },

  // Kommunismen i öst
  { ideos: ['communism'], by: ['643'], why: 'SOVJETOCKUPATIONEN OCH DEPORTATIONERNA',
    hate: [[SOVIET_VICTIMS, 86], [SOVIET_WARY, 55]] },
  { ideos: ['communism'], by: SOVIET_SPHERE, why: 'MINNET AV ÖSTBLOCKET OCH SOVJETOCKUPATIONEN',
    hate: [[SOVIET_VICTIMS, 72], [SOVIET_WARY, 42]] },
  { ideos: ['communism'], by: ['156'], why: 'INBÖRDESKRIGET OCH HOTET MOT TAIWAN',
    hate: [['158', 72], [['410', '392'], 30]] },
  { ideos: ['communism'], by: ['408'], why: 'KOREAKRIGET',
    hate: [['410', 78], ['392', 42]] },

  // Erövringar och imperier i närtid
  { ideos: ['imperialism'], by: ['643'], why: 'RYSKA ERÖVRINGAR OCH OCKUPATIONER',
    hate: [['804', 95], [['268', ...BALTIC], 80], [['616', '498'], 70], [['246', '203', '703'], 50]] },
  { ideos: ['imperialism'], by: ['276'], why: 'TYSKA ERÖVRINGAR I TVÅ VÄRLDSKRIG',
    hate: [['616', 80], [['203', '376'], 62], ['516', 60], [['250', ...BALTIC], 50], ['834', 35]] },
  { ideos: ['imperialism'], by: ['688'], why: 'KRIGEN PÅ BALKAN',
    hate: [['070', 82], ['191', 70], ['008', 55]] },
  { ideos: ['imperialism'], by: ['792'], why: 'OSMANSKA RIKETS ERÖVRINGAR',
    hate: [['051', 85], [['300', '196'], 72], [['760', '368'], 38]] },
  { ideos: ['imperialism'], by: ['156'], why: 'KINAS ANSPRÅK I GRANNSKAPET',
    hate: [['158', 86], [['704', '608', '356'], 52], [['392', '410'], 38]] },
  { ideos: ['imperialism'], by: ['840'], why: 'USA:S INGREPP I ANDRA LÄNDER',
    hate: [[['192', '364'], 58], [['862', '558'], 45], ['484', 32]] },

  // Kolonialmakterna
  { ideos: ['imperialism'], by: ['826'], why: 'BRITTISKA IMPERIET',
    hate: [[['372', '356'], 72], [['404', '716'], 60], [['586', '050', '566', '818', '368'], 50],
      [['710', '288', '104', '834', '800', '729', '196'], 42], [['144', '458'], 35]] },
  { ideos: ['imperialism'], by: ['250'], why: 'FRANSKA KOLONIALVÄLDET',
    hate: [['012', 86], [['466', '562', '854'], 62], [['704', '332'], 55], [['788', '450', '120', '324'], 50],
      [['504', '686', '148', '384'], 45], [['760', '116'], 40], [['422', '418'], 35]] },
  { ideos: ['imperialism'], by: ['056'], why: 'KONGOFRISTATEN OCH KOLONIALTIDEN',
    hate: [['180', 90], [['646', '108'], 55]] },
  { ideos: ['imperialism'], by: ['620'], why: 'PORTUGISISKA KOLONIALKRIGEN',
    hate: [[['024', '508'], 70], ['624', 65], [['626', '132'], 42], ['076', 25]] },
  { ideos: ['imperialism'], by: ['724'], why: 'SPANSKA KOLONIALVÄLDET',
    hate: [['068', 50], [['484', '604', '192', '226'], 45], [['862', '320'], 40], [['170', '218', '608'], 35],
      [['152', '032', '600'], 30]] },
  { ideos: ['imperialism'], by: ['528'], why: 'NEDERLÄNDSKA KOLONIALVÄLDET',
    hate: [['360', 75], ['740', 50], [['710', '144'], 25]] },

  // Prästerskapets styre och rivaliteten i Mellanöstern
  { ideos: ['theocracy'], by: ['364'], why: 'RIVALITETEN I MELLANÖSTERN',
    hate: [['376', 95], ['682', 66], [['784', '048'], 52], ['840', 50], ['368', 35]] },
  { ideos: ['theocracy'], by: ['682'], why: 'RIVALITETEN I MELLANÖSTERN',
    hate: [['364', 66], ['376', 50]] },
  { ideos: ['theocracy'], by: ['376'], why: 'EN RELIGIÖS STAT I EN KONFLIKTZON',
    hate: [['364', 75], [['422', '760'], 62], [['400', '818', '682'], 42]] },
  { ideos: ['theocracy'], by: ['004'], why: 'TALIBANERNAS STYRE',
    hate: [['@free', 40], [['364', '762', '586'], 35]] },
  { ideos: ['theocracy'], doctrines: ['islamic'], by: '*', why: 'PRÄSTERSKAPETS STYRE',
    hate: [['376', 60], ['@free', 22]] },

  // Milda: envälde och militärstyre
  { ideos: ['monarchism'], doctrines: ['absolute'], by: '*', why: 'ENVÄLDET', hate: [['@free', 14]] },
  { ideos: ['stratocracy'], by: '*', why: 'MILITÄRKUPPEN', hate: [['@free', 18]] },
  { ideos: ['anarchism'], by: '*', why: 'ANARKISTERNA SKRÄMMER REGIMERNA', hate: [['@auth', 18]] },
];

// ---------- uppslag ----------
const asNation = (x) => (typeof x === 'string' ? { ideology: x, doctrine: null } : (x || {}));

// Hur hårt `hater` reagerar på en grupp-post
function groupWeight(group, hater, haterNation) {
  const h = asNation(haterNation);
  if (group === '@free') {
    const f = FREE[h.ideology] || 0;
    if (!f) return 0;
    const demo = DEMOCRACY[hater]?.[0];
    return f * (demo == null ? 0.8 : 0.55 + 0.45 * clamp(demo / 10, 0, 1));
  }
  if (group === '@left') return LEFT[h.ideology] || 0;
  if (group === '@auth') return h.ideology && axesOf(h).auth >= 70 ? 1 : 0;
  return 0;
}

function matchWho(who, hater, haterNation) {
  if (Array.isArray(who)) return who.includes(hater) ? 1 : 0;
  if (who[0] === '@') return groupWeight(who, hater, haterNation);
  return who === hater ? 1 : 0;
}

// Hur mycket `hater` (med sin egen ideologi haterNation) avskyr att `origin` styrs av `nation`?
// → { v: 0–100, why }. Delar landet själv ideologin dämpas avskyn kraftigt.
export function grudgeOf(nation, origin, hater, haterNation) {
  const n = asNation(nation);
  if (!n.ideology || !hater || origin === hater) return { v: 0, why: '' };
  let best = { v: 0, why: '' };
  for (const g of GRUDGES) {
    if (!g.ideos.includes(n.ideology)) continue;
    if (g.doctrines && !g.doctrines.includes(n.doctrine)) continue;
    if (g.by !== '*' && !g.by.includes(origin)) continue;
    for (const [who, str] of g.hate) {
      const w = matchWho(who, hater, haterNation);
      if (w && str * w > best.v) best = { v: str * w, why: g.why };
    }
  }
  if (best.v && asNation(haterNation).ideology === n.ideology) best.v *= 0.25;
  best.v = Math.round(best.v);
  return best;
}

// Åt båda hållen — det största avgör. dir: 'they' = b avskyr a:s ideologi, 'we' = a avskyr b:s.
export function mutualGrudge(aNation, aCid, bNation, bCid) {
  const they = grudgeOf(aNation, aCid, bCid, bNation);
  const we = grudgeOf(bNation, bCid, aCid, aNation);
  return they.v >= we.v ? { ...they, dir: 'they' } : { ...we, dir: 'we' };
}

export const GRUDGE_SHOW = 25;   // under detta visas inget i landkortet
// Hur mycket avskyn drar ner det naturliga läget i relationen
export const relPenaltyOf = (v) => Math.round(v * 0.8);
export function hateLabel(v) {
  if (v >= 85) return 'ENORMT';
  if (v >= 65) return 'STARKT';
  if (v >= 45) return 'TYDLIGT';
  return 'LITE';
}

// Vilka länder skulle avsky `nation` i `origin`? cids = kandidaterna, ideoOf(cid) = deras ideologi.
export function hatersOf(nation, origin, cids, ideoOf, min = GRUDGE_SHOW) {
  const out = [];
  for (const cid of cids) {
    if (cid === origin) continue;
    const g = grudgeOf(nation, origin, cid, ideoOf(cid));
    if (g.v >= min) out.push({ cid, v: g.v, why: g.why });
  }
  return out.sort((a, b) => b.v - a.v);
}

// ---------- MOTSTÅNDET mot en ny ideologi ----------
const firstDoctrine = (id) => Object.keys(IDEOLOGIES[id]?.doctrines || {})[0] || null;
const toNation = (x) => (typeof x === 'string' ? { ideology: x, doctrine: firstDoctrine(x) } : x);

// 0.05–1: hur hårt landets folk och institutioner står emot. Rötterna (startideologin) väger
// tyngst, sedan steget från den nuvarande, ett starkt demokratiindex mot diktatur, och tron.
export function ideologyResistance(homeCid, from, to, { religion } = {}) {
  const t = toNation(to);
  if (!t?.ideology) return 0.05;
  const roots = countryIdeology(homeCid);
  const rootsD = ideologyDistance(roots, t) / 100;
  const stepD = from ? ideologyDistance(asNation(from), t) / 100 : 0;
  const demo = DEMOCRACY[homeCid]?.[0] ?? 5;
  const auth = axesOf(t).auth;
  let r = 0.45 * rootsD + 0.3 * stepD;
  // ett fritt folk står emot diktaturen — ju friare, desto hårdare
  if (auth >= 60 && demo > 5) r += 0.45 * ((demo - 5) / 5) * Math.min(1, (auth - 55) / 45);
  // och de gamla eliterna står emot friheten
  if (auth <= 35 && demo < 4) r += 0.12 * (4 - demo) / 4;
  if (t.ideology === 'theocracy') {
    const rel = religion || COUNTRY_RELIGION[homeCid];
    const want = { islamic: 'ISLAM', jewish: 'JUDISK', christian: ['KRISTEN', 'KATOLSK', 'ORTODOX'] }[t.doctrine];
    if (rel === 'SEKULAR') r += 0.35;
    else if (want && !(Array.isArray(want) ? want.includes(rel) : want === rel)) r += 0.3;
  }
  return Math.round(clamp(r, 0.05, 1) * 100) / 100;
}
export function resistanceLabel(r) {
  if (r >= 0.75) return 'ENORMT';
  if (r >= 0.55) return 'STARKT';
  if (r >= 0.35) return 'MÄRKBART';
  return 'SVAGT';
}

export const EXTREME_IDEOS = ['fascism', 'natsoc', 'anarchism', 'imperialism', 'stratocracy', 'theocracy'];
export const SHIFT_STAB_REQ = -20;   // stabiliteten som krävs för ett stort skifte (motstånd ≥ 0,45)

// Planen för ett ideologibyte: pris, övergångens längd och risken per månad att den misslyckas.
// midShift = ett annat byte pågår redan (det som är kvar av det läggs ovanpå).
export function shiftPlan(homeCid, from, toId, { religion, stability = 0, midShift = null, day = 0 } = {}) {
  let res = ideologyResistance(homeCid, from, toId, { religion });
  let left = 0;
  if (midShift) {
    left = Math.max(0, midShift.day0 + midShift.days - day);
    res = Math.min(1, Math.max(res, midShift.res * left / Math.max(1, midShift.days)) + 0.1);
  }
  const cost = Math.round(ideologyCost(toId) * (2 + 3 * res) * (midShift ? 1.4 : 1));
  const days = Math.round(90 + 330 * res + left * 0.5);
  const risk = shiftRisk(res, toId, stability);
  const blocked = res >= 0.45 && stability < SHIFT_STAB_REQ
    ? `LANDET ÄR FÖR INSTABILT FÖR ETT SÅ STORT SKIFTE (STABILITET ${Math.round(stability)}, KRÄVER ${SHIFT_STAB_REQ})` : null;
  return { res, cost, days, risk, blocked };
}

// Risken per månad att övergången slutar i en kupp: bara stora skiften, ytterligheter mer,
// och ett instabilt land mycket mer.
export function shiftRisk(res, toId, stability = 0) {
  let risk = Math.max(0, res - 0.35) * 0.12;
  if (EXTREME_IDEOS.includes(toId)) risk *= 1.3;
  return risk * (1 + Math.max(0, -stability) / 60);
}

// Övergångens skakningar som nationsvärden — störst i början, borta när den är klar
export function shiftTurbulence(shift, day) {
  if (!shift) return {};
  const f = 1 - clamp((day - shift.day0) / Math.max(1, shift.days), 0, 1);
  if (f <= 0) return {};
  const r = shift.res;
  return {
    stability: -Math.round((6 + 30 * r) * f),
    unrest: Math.round((5 + 28 * r) * f),
    approval: -Math.round((4 + 18 * r) * f),
    polpower: -Math.round((3 + 12 * r) * f),
  };
}
// Den nya ideologins fördelar slår igenom långsammare så länge folket står emot
export const shiftSpeed = (shift) => (shift ? Math.max(0.35, 1 - 0.55 * shift.res) : 1);
