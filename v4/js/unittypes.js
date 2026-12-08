// IMPERIUM V5.29 — FÖRBANDSTYPERNA (Carl 2026-12-08: «lätt mekaniserat blir ett eget förband, och helikopter och
// jaktplan blir två olika förband med egna priser och styrkor»).
//
// Förut fanns tre typer: INF, TANK och FLYG. Nu fem:
//   INF   infanteri
//   MEK   lätt mekaniserat (pansarbil, stridsfordon): snabbt, billigt, slår infanteri, biter lite på helikoptrar
//   TANK  stridsvagn
//   HELI  helikopter: slår allt på marken, sårbar för jaktplan och luftvärnskanonerna på MEK
//   JAKT  stridsflygplan: luftherravälde (slår helikoptrar och andra plan), dyrast
//
// Forskning, lagar och fraktioner som bara nämner de gamla typerna gäller vidare: TANK-bonusar gäller också MEK och
// FLYG-bonusar gäller både HELI och JAKT (splitTypes), om inte typen har ett eget värde. Gamla sparfiler: förband
// av typen FLYG blir JAKT (migrateUnits), det gamla flyget hette FLYGPLAN och var ett jaktplan.
// Modulen importerar ingenting, så att research.js, factions.js och units.js alla kan använda den.

export const UNIT_ORDER = ['INF', 'MEK', 'TANK', 'HELI', 'JAKT'];
export const BASE_OF = { INF: 'INF', MEK: 'TANK', TANK: 'TANK', HELI: 'FLYG', JAKT: 'FLYG' };
export const isAir = (t) => t === 'HELI' || t === 'JAKT' || t === 'FLYG';
export const normType = (t) => (t === 'FLYG' ? 'JAKT' : t);
export const UNIT_ICON = { INF: '\u{1FA96}', MEK: '\u{1F699}', TANK: '\u{1F6E1}\u{FE0F}', HELI: '\u{1F681}', JAKT: '\u{2708}\u{FE0F}' };
// styrkevärde per förband (AI:ns kalkyl och avgörandet när striden dragit ut)
export const UNIT_W = { INF: 1, MEK: 1.4, TANK: 1.9, HELI: 2.1, JAKT: 2.6, FLYG: 2.6 };

const copy = (v) => (v && typeof v === 'object' ? { ...v } : v);
// {INF, TANK, FLYG} → {INF, MEK, TANK, HELI, JAKT}: de nya typerna ärver förälderns värde om de saknar eget
export function splitTypes(o) {
  if (!o || typeof o !== 'object') return o;
  if (o.TANK != null && o.MEK == null) o.MEK = copy(o.TANK);
  if (o.FLYG != null) {
    if (o.HELI == null) o.HELI = copy(o.FLYG);
    if (o.JAKT == null) o.JAKT = copy(o.FLYG);
    delete o.FLYG;
  }
  return o;
}

// «🪖4 🚙1 🛡️2 🚁1 ✈️0» — sammansättningen i en rad (typer med 0 tas med så att raden inte hoppar)
export const compText = (c, skipZero = false) => UNIT_ORDER
  .filter((t) => !skipZero || (c?.[t] || 0) > 0).map((t) => UNIT_ICON[t] + (c?.[t] || 0)).join(' ');

// gamla sparfiler: varje förband (eller byggkö-post) av typen FLYG blir JAKT, oavsett var det ligger
export function migrateUnits(root) {
  const seen = new Set();
  let n = 0;
  const walk = (o, depth) => {
    if (!o || typeof o !== 'object' || seen.has(o) || depth > 14) return;
    seen.add(o);
    if (Array.isArray(o)) { for (const x of o) walk(x, depth + 1); return; }
    if (o.type === 'FLYG' && ('hp' in o || 'left' in o || 'side' in o)) { o.type = 'JAKT'; n++; }
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (v && typeof v === 'object') walk(v, depth + 1);
    }
  };
  walk(root, 0);
  return n;
}
