// IMPERIUM V5.24 — FORSKNINGENS VERKAN I LANDET (Carl: «statistiken och även din stabilitet
// av landet ska påverkas av hur mycket du har researchat, så om du har "Landet brinner" men
// du har hög forskning på unrest tex ska den ju såklart gå ner»).
//
// Två saker, båda ren logik — main.js och statistics.js kopplar in dem:
// 1) RESEARCH_IND — varje nivå i en gren flyttar sina statistikmått DIREKT, som en lag gör
//    (statistics.js: countryIndicators, efter lagarna). Förut nådde forskningen statistiken
//    bara via nationsvärdena, och de slår i taket ±100 efter några nivåer — så tio nivåer
//    trygghetsforskning syntes knappt i morden. Nu: mord, skjutningar och gäng sjunker med
//    tryggheten, arbetslösheten med ekonomin, livslängden och spädbarnsdödligheten med vården,
//    födslarna och barnen per kvinna med 👶 BARNAFÖDANDE osv. Måtten glider dit i sin egen takt
//    (realism.js: lagStep), men RESEARCH_IND_SPEED gånger fortare än annars.
// 2) researchCalm — forskningen i oro, trygghet, integration, politik och korruption dämpar
//    MISSNÖJET: mindre nytt missnöje (damp), det klingar av fortare (keep/drop) och protesterna
//    biter mindre på nationsvärdena (protestCut). Varje klar nivå i en sådan gren ger också en
//    lättnad direkt (reliefOf).

// En nivås vikt: de nio namngivna räknas fullt, de oändliga till hälften (måtten har ändå golv och tak).
export function levelWeight(L) {
  const n = Math.max(0, L || 0);
  return Math.min(n, 9) + 0.5 * Math.max(0, n - 9);
}

// ---------- 1) statistiken ----------
// gren → { mått: ['+', per nivå] | ['*', faktor per nivå] }. '+' i måttets egen enhet.
export const RESEARCH_IND = {
  childbirth: {
    fert: ['+', 0.1], birth: ['+', 0.8], popgrowth: ['+', 0.07], kids: ['+', 0.35],
    infmort: ['*', 0.94], neonatal: ['*', 0.93], u5mort: ['*', 0.95], matmort: ['*', 0.92],
    skilledbirth: ['+', 1.5], birthcare: ['+', 1.5], preschool: ['+', 2],
  },
  healthcare: {
    life: ['+', 0.35], lifefem: ['+', 0.35], lifemale: ['+', 0.35], death: ['+', -0.06],
    infmort: ['*', 0.95], u5mort: ['*', 0.95], matmort: ['*', 0.95], carewait: ['*', 0.94],
    doctors: ['*', 1.03], beds: ['*', 1.02], mentalill: ['+', -0.2],
  },
  medicine: { life: ['+', 0.08], carewait: ['*', 0.98] },
  education: {
    literacy: ['+', 0.8], youthlit: ['+', 0.6], schoolyears: ['+', 0.18], tertiary: ['+', 2],
    pisa: ['+', 6], learnpov: ['+', -1.5], researchers: ['*', 1.05], unempedu: ['+', -0.2],
  },
  economy: {
    unemp: ['+', -0.3], youthunemp: ['+', -0.6], gdpgrowth: ['+', 0.15], poverty: ['*', 0.96],
    stockcap: ['*', 1.04], newbiz: ['*', 1.03],
  },
  safety: {
    homicide: ['*', 0.95], robbery: ['*', 0.95], burglary: ['*', 0.95], assault: ['*', 0.96],
    shootings: ['*', 0.93], bombings: ['*', 0.93], gangs: ['*', 0.95], knifecrime: ['*', 0.95],
    feelsafe: ['+', 1.2], clearance: ['+', 1], murdersolved: ['+', 1.2], policetrust: ['+', 0.8],
    response: ['*', 0.96],
  },
  unrest: {
    protests: ['*', 0.92], strikes: ['*', 0.92], polstab: ['+', 0.06], trustgov: ['+', 0.8],
  },
  political: { polstab: ['+', 0.05], goveff: ['+', 0.05], trustgov: ['+', 0.5], trustparl: ['+', 0.5] },
  corruption: { corruptgov: ['+', 0.07], bribery: ['+', -0.8], firmbribe: ['+', -0.6], rulelaw: ['+', 0.04] },
  integration: { integ: ['+', 1.5], migemp: ['+', 1.2], segreg: ['+', -0.8], xenophobia: ['+', -0.6] },
  climate: { co2: ['*', 0.95], pm25: ['*', 0.95], renew: ['+', 1.5] },
  energy: { renewelec: ['+', 1.5], elprice: ['*', 0.97] },
  agriculture: { undernourish: ['*', 0.93], cerealyield: ['*', 1.04], foodprice: ['*', 0.97] },
  computing: { internet: ['+', 1.2], broadband: ['+', 1.2] },
  infrastructure: { rail: ['*', 1.03], lpi: ['+', 0.05], commute: ['+', -0.6] },
};
// hur många gånger fortare måtten forskningen drar glider dit (main.js: indBoost)
export const RESEARCH_IND_SPEED = 2.5;
const MUL_FLOOR = 0.15, MUL_CEIL = 4;

// rikets forskning → { mått: [plus, gånger] } — statistics.js lägger på det (v × gånger + plus)
export function researchIndFx(research) {
  const out = {};
  for (const [b, fx] of Object.entries(RESEARCH_IND)) {
    const w = levelWeight(research?.[b]);
    if (!w) continue;
    for (const [id, [op, n]] of Object.entries(fx)) {
      const cur = (out[id] ||= [0, 1]);
      if (op === '*') cur[1] *= n ** w; else cur[0] += n * w;
    }
  }
  for (const v of Object.values(out)) v[1] = Math.max(MUL_FLOOR, Math.min(MUL_CEIL, v[1]));
  return out;
}

// måtten forskningen rör just nu
export function researchIndIds(research) {
  const ids = new Set();
  for (const [b, fx] of Object.entries(RESEARCH_IND)) if ((research?.[b] || 0) > 0) for (const id of Object.keys(fx)) ids.add(id);
  return ids;
}

// ---------- 2) missnöjet ----------
// gren → vikt. Oro väger tyngst; trygghet och integration tar bort orsakerna, en stark stat
// och en ren förvaltning gör att folk litar på att det rättas till.
export const CALM_WEIGHT = { unrest: 1, safety: 0.45, integration: 0.45, political: 0.35, corruption: 0.3 };
export const CALM_HALF = 10;   // så många vägda nivåer ger halva verkan

// rikets forskning → { c (0–1), pts, damp, keep, drop, protestCut, by: [[gren, nivå]] }
// c = pts / (pts + CALM_HALF): Unrest nivå 9 ensam ≈ 0,47, alla fem grenarna på nivå 9 ≈ 0,70.
export function researchCalm(research) {
  let pts = 0;
  const by = [];
  for (const [b, w] of Object.entries(CALM_WEIGHT)) {
    const L = research?.[b] || 0;
    if (!L) continue;
    pts += w * levelWeight(L);
    by.push([b, L]);
  }
  const c = pts / (pts + CALM_HALF);
  return {
    c, pts, by,
    damp: Math.min(0.8, c),              // så mycket mindre nytt missnöje
    keep: 0.988 - 0.018 * c,             // daglig avklingning (0,988 utan forskning: halverat på ~2 månader)
    drop: 0.04 * (1 + 3 * c),            // plus ett fast avdrag per dag
    protestCut: 0.6 * c,                 // protesternas verkan på nationsvärdena
  };
}

// hur många gånger fortare missnöjet klingar av (för texten): halveringstid utan / med forskning
export function calmSpeedup(cm) {
  const hl = (k) => Math.log(0.5) / Math.log(k);
  return hl(0.988) / hl(cm.keep);
}

// protesterna (realism.js: protestMods) dämpade av forskningen
export function calmProtest(mods, cm) {
  if (!cm?.protestCut) return mods;
  const out = {};
  for (const [k, v] of Object.entries(mods || {})) {
    const n = Math.round(v * (1 - cm.protestCut));
    if (n) out[k] = n;
  }
  return out;
}

// en klar nivå i en lugnande gren: så mycket missnöje försvinner direkt
export function reliefOf(branch, tier) {
  const w = CALM_WEIGHT[branch];
  return w ? Math.round(w * (4 + Math.min(tier, 12))) : 0;
}

// ---------- texter ----------
const STAT_SV = {
  fert: 'BARN PER KVINNA', birth: 'FÖDELSETAL', popgrowth: 'BEFOLKNINGSTILLVÄXT', kids: 'ANDEL BARN',
  infmort: 'SPÄDBARNSDÖDLIGHET', neonatal: 'NYFÖDDAS DÖDLIGHET', u5mort: 'BARNADÖDLIGHET', matmort: 'MÖDRADÖDLIGHET',
  skilledbirth: 'FÖRLOSSNING MED BARNMORSKA', birthcare: 'MÖDRAVÅRD', preschool: 'FÖRSKOLA',
  life: 'LIVSLÄNGD', lifefem: 'LIVSLÄNGD KVINNOR', lifemale: 'LIVSLÄNGD MÄN', death: 'DÖDSTAL', carewait: 'VÅRDKÖER',
  doctors: 'LÄKARE', beds: 'VÅRDPLATSER', mentalill: 'PSYKISK OHÄLSA', literacy: 'LÄSKUNNIGHET', youthlit: 'UNGAS LÄSKUNNIGHET',
  schoolyears: 'ÅR I SKOLAN', tertiary: 'HÖGSKOLA', pisa: 'PISA', learnpov: 'LÄSSVAGA BARN', researchers: 'FORSKARE',
  unempedu: 'ARBETSLÖSA AKADEMIKER', unemp: 'ARBETSLÖSHET', youthunemp: 'UNGDOMSARBETSLÖSHET', gdpgrowth: 'BNP-TILLVÄXT',
  poverty: 'FATTIGDOM', stockcap: 'BÖRSVÄRDE', newbiz: 'NYA FÖRETAG', homicide: 'MORD', robbery: 'RÅN', burglary: 'INBROTT',
  assault: 'MISSHANDEL', shootings: 'SKJUTNINGAR', bombings: 'SPRÄNGNINGAR', gangs: 'GÄNG', knifecrime: 'KNIVBROTT',
  feelsafe: 'TRYGGHET', clearance: 'UPPKLARADE BROTT', murdersolved: 'UPPKLARADE MORD', policetrust: 'FÖRTROENDE FÖR POLISEN',
  response: 'POLISENS UTRYCKNINGSTID', protests: 'PROTESTER', strikes: 'STREJKER', polstab: 'POLITISK STABILITET',
  trustgov: 'FÖRTROENDE FÖR REGERINGEN', trustparl: 'FÖRTROENDE FÖR RIKSDAGEN', goveff: 'EFFEKTIV FÖRVALTNING',
  corruptgov: 'KONTROLL AV KORRUPTION', bribery: 'MUTOR', firmbribe: 'MUTOR I FÖRETAG', rulelaw: 'RÄTTSSTATEN',
  integ: 'INTEGRATION', migemp: 'INVANDRARES SYSSELSÄTTNING', segreg: 'SEGREGATION', xenophobia: 'FRÄMLINGSFIENTLIGHET',
  co2: 'UTSLÄPP', pm25: 'LUFTFÖRORENINGAR', renew: 'FÖRNYBAR ENERGI', renewelec: 'FÖRNYBAR EL', elprice: 'ELPRIS',
  undernourish: 'UNDERNÄRING', cerealyield: 'SKÖRDAR', foodprice: 'MATPRISER', internet: 'INTERNET', broadband: 'BREDBAND',
  rail: 'JÄRNVÄG', lpi: 'LOGISTIK', commute: 'PENDLINGSTID',
};
const LOW_GOOD = new Set(['infmort', 'neonatal', 'u5mort', 'matmort', 'death', 'carewait', 'mentalill', 'learnpov', 'unempedu',
  'unemp', 'youthunemp', 'poverty', 'homicide', 'robbery', 'burglary', 'assault', 'shootings', 'bombings', 'gangs', 'knifecrime',
  'response', 'protests', 'strikes', 'bribery', 'firmbribe', 'segreg', 'xenophobia', 'co2', 'pm25', 'elprice', 'undernourish',
  'foodprice', 'commute']);
const nf = (v) => String(Math.round(v * 100) / 100).replace('.', ',');

// raden i forskningens förhandsruta: vad EN nivå i grenen gör med statistiken
export function researchIndNote(branch) {
  const fx = RESEARCH_IND[branch];
  if (!fx) return '';
  const parts = Object.entries(fx).map(([id, [op, n]]) => {
    const good = op === '*' ? (n < 1) === LOW_GOOD.has(id) : (n < 0) === LOW_GOOD.has(id);
    const txt = op === '*' ? `${n < 1 ? '-' : '+'}${Math.round(Math.abs(1 - n) * 100)} %` : `${n > 0 ? '+' : '-'}${nf(Math.abs(n))}`;
    return `<span class="${good ? 'dp' : 'dn'}">${STAT_SV[id] || id.toUpperCase()} ${txt}</span>`;
  });
  return ` <span class="desc">STATISTIK PER NIVÅ:</span> ${parts.join(' ')}`;
}
