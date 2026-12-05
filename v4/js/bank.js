// IMPERIUM V5.13 — BANKEN (Henrys önskemål): har staten en skuld ska den betalas
// av varje månad tills den är borta, oavsett om den är 1 % eller 1 000 % av BNP.
// Hur mycket som betalas beror på hur stor skulden är och vad banken tillåter:
// banken sätter ett kreditbetyg, och betyget avgör räntan, hur lång
// avbetalningsplan man får välja och hur mycket mer man får låna.
//
// Ren logik — main.js håller tillståndet (state.solo.bank) och räknar
// pengarna. Ett spelår är 120 dagar, en månad 30 dagar → fyra betalningar per år.
export const BANK_MONTH = 30;
export const MONTHS_PER_YEAR = 4;

// Kreditbetygen. `max` = högsta "vägda skuld" (skuld i % av BNP delat med
// välståndsfaktorn) för betyget, `rate` = ränta i % per spelår, `term` = längsta
// avbetalningsplan i spelår, `limit` = vägd skuld som banken lånar ut upp till.
export const RATINGS = [
  { id: 'AAA', max: 20, rate: 1, term: 80, limit: 150, color: '#4ae37a' },
  { id: 'AA', max: 40, rate: 1.5, term: 60, limit: 120, color: '#4ae37a' },
  { id: 'A', max: 70, rate: 2, term: 50, limit: 100, color: '#9fe34a' },
  { id: 'BBB', max: 100, rate: 3, term: 40, limit: 80, color: '#e3d24a' },
  { id: 'BB', max: 140, rate: 4, term: 30, limit: 60, color: '#ffb02e' },
  { id: 'B', max: 200, rate: 6, term: 20, limit: 40, color: '#ff8a3d' },
  { id: 'CCC', max: 300, rate: 9, term: 15, limit: 20, color: '#ff6b5e' },
  { id: 'CC', max: 500, rate: 13, term: 10, limit: 0, color: '#ff4f4f' },
  { id: 'D', max: Infinity, rate: 12, term: 20, limit: 0, color: '#c21f1f' },   // efter en bankrutt: omstrukturerad skuld
];
export const PLAN_YEARS = [5, 10, 20, 30, 50, 80];
export const DEFAULT_PLAN = 30;
export const MISS_LIMIT = 3;            // så många missade månader i rad → statsbankrutt
export const DEFAULT_DAYS = 360;        // betyget D så länge efter en bankrutt
export const CRISIS_DAYS = 120;         // bankruttens kris i samhället
export const LOAN_SHARE = 0.05;         // ett lån = 5 % av BNP

// Rika länder bär större skulder (Japan, Italien) — skulden vägs efter välståndet
export const tierFactor = (tier) => 0.8 + 0.4 * (tier || 1);

// Betyget: vägd skuld ger grundbetyget, sedan steg upp eller ned för hur landet sköts.
// f = { pct, tier, stability, unrest, corruption, missed, defaulted, atWar, brake }
// brake = skuldbromsens steg (+ bättre, - sämre) från lagen Debt brake.
export function ratingOf(f) {
  if (f.defaulted) return { idx: RATINGS.length - 1, base: RATINGS.length - 1, notes: [['STATSBANKRUTT', -9]] };
  const eff = (f.pct || 0) / tierFactor(f.tier);
  let base = RATINGS.findIndex((r) => eff <= r.max);
  if (base < 0) base = RATINGS.length - 1;
  const notes = [];
  if ((f.stability ?? 0) >= 20 && (f.unrest ?? 0) <= 5) notes.push(['STABILT LAND', 1]);
  if ((f.unrest ?? 0) >= 30) notes.push(['ORO I LANDET', -1]);
  if ((f.corruption ?? 0) >= 25) notes.push(['KORRUPTION', -1]);
  if (f.atWar) notes.push(['I KRIG', -1]);
  if (f.brake) notes.push([f.brake > 0 ? 'SKULDBROMS' : 'LÅNAR UTAN GRÄNS', f.brake]);
  if (f.missed) notes.push([`MISSADE BETALNINGAR (${f.missed})`, -2 * f.missed]);
  let idx = base;
  for (const [, d] of notes) idx -= d;
  // en skuld över 1 000 % av BNP räddar ingen stabilitet
  idx = Math.max(eff > 500 ? RATINGS.length - 2 : 0, Math.min(RATINGS.length - 1, idx));
  return { idx, base, eff, notes };
}

// Månadsbetalning (annuitet): samma belopp varje månad, skulden borta efter `months`
export function annuity(debt, ratePerYear, months) {
  if (!(debt > 0)) return 0;
  if (!(months > 1)) return debt * (1 + ratePerYear / 100 / MONTHS_PER_YEAR);
  const r = ratePerYear / 100 / MONTHS_PER_YEAR;
  if (r <= 0) return debt / months;
  return debt * r / (1 - (1 + r) ** -months);
}

// De planer banken tillåter med ett visst betyg
export const allowedPlans = (idx) => PLAN_YEARS.filter((y) => y <= RATINGS[idx].term);

// Hur mycket mer banken lånar ut (i pengar) innan den vägda skulden når taket
export function creditRoom(debt, Y, tier, idx) {
  const lim = RATINGS[idx].limit * tierFactor(tier) / 100 * Y;
  return Math.max(0, lim - debt);
}

// ---------- V5.24: SKULDEN KOMMER AV UNDERSKOTT ----------
// Carl: «har du bra ekonomi forskning och bra ekonomi generellt ska du inte ha någon statsskuld,
// utan den kommer om du är i deficit». Förut lade lagarnas skuldeffekt (s.debtPolicy) på skuld
// varje månad även när statskassan växte, så skulden steg i ett land med överskott.
// Nu avgör BUDGETENS SALDO (statskassans löpande in- och utflöde, ett månadssnitt — main.js: s.fisc):
//   ÖVERSKOTT  lagarnas kostnader täcks av överskottet (ingen ny skuld). Halva överskottet och
//              ekonomin (ekonomiforskningen, BNP- och inkomstvärdet: econBonus) betalar av skulden,
//              utöver bankens avbetalning — skulden går stadigt mot noll.
//   UNDERSKOTT lagarnas kostnader lånas till, och halva underskottet läggs på skulden. Den växer.
//   JÄMNT      ingen ny skuld; ekonomin betalar av lite.
// Allt i % av BNP per spelår (+ = skulden växer); main.js lägger på en fjärdedel varje månad.
export const SURPLUS_SHARE = 0.5;      // så stor del av överskottet som betalar av skulden
export const DEFICIT_SHARE = 0.5;      // så stor del av underskottet som blir ny skuld
export const BAL_EPS = 0.1;            // under så här (% av BNP per år) räknas budgeten som jämn
// Saldot mäts i spelets pengar per dag. I % av BNP: hela inkomsten som överskott ≈ BAL_SCALE % av
// BNP per år (staten tar in ungefär en tredjedel av BNP, men ett överskott på mer än några procent
// är sällsynt), högst ±BAL_MAX.
export const BAL_SCALE = 10, BAL_MAX = 10;
export function balPctOf(bal, income) {
  return Math.max(-BAL_MAX, Math.min(BAL_MAX, (bal || 0) / Math.max(10, income || 0) * BAL_SCALE));
}

// ekonomins egen avbetalning (% av BNP per år): ekonomiforskningen + BNP- och inkomstvärdet
export function econBonus({ tier = 0, gdp = 0, income = 0 } = {}) {
  const t = Math.min(tier, 9) + 0.5 * Math.max(0, tier - 9);
  const r = 0.4 * t, g = 0.03 * Math.max(0, Math.min(100, gdp)), i = 0.02 * Math.max(0, Math.min(100, income));
  return { total: Math.min(12, r + g + i), research: r, economy: g + i };
}

// f = { policy (lagarnas skuldtryck), balPct (budgetens saldo), known (finns ett saldo än?),
//       overdraft (statskassan under noll), econ: { tier, gdp, income } }
// → { mode: 'surplus' | 'deficit' | 'balanced', pct, parts: { policy, bal, econ, research } }
export function debtFlow(f) {
  const policy = f.policy || 0, bal = f.known ? f.balPct || 0 : 0;
  const eb = econBonus(f.econ);
  if (f.overdraft || bal < -BAL_EPS) {
    const gap = Math.min(BAL_MAX, Math.max(f.overdraft ? 1 : 0, -bal));
    const p = Math.max(0.25, policy + DEFICIT_SHARE * gap);
    return { mode: 'deficit', pct: p, parts: { policy, bal: DEFICIT_SHARE * gap, econ: 0, research: 0 } };
  }
  const fromBal = bal > BAL_EPS ? SURPLUS_SHARE * Math.min(BAL_MAX, bal) : 0;
  const econ = bal > BAL_EPS ? eb.total : eb.total * 0.5;
  const pct = Math.min(0, policy) - fromBal - econ;
  return { mode: bal > BAL_EPS ? 'surplus' : 'balanced', pct, parts: { policy: Math.min(0, policy), covered: Math.max(0, policy), bal: fromBal, econ, research: bal > BAL_EPS ? eb.research : eb.research * 0.5 } };
}

const pf = (v) => String(Math.round(Math.abs(v) * 10) / 10).replace('.', ',');
// raden i banken som förklarar varför skulden stiger eller sjunker
// share = saldot delat med statens dagsinkomst (visas i % av inkomsterna)
export function debtFlowText(df, balPct, econTier, share = 0) {
  const P = df.parts;
  const sh = `${Math.round(Math.abs(share) * 100)} % AV STATENS INKOMSTER`;
  if (df.mode === 'deficit') {
    return `<span style="color:var(--red)">\u{1F53B} BUDGETEN GÅR MED UNDERSKOTT${balPct < -BAL_EPS ? ` (-${sh}, -${pf(balPct)} % AV BNP PER ÅR)` : ' — STATSKASSAN ÄR UNDER NOLL'}: `
      + `STATEN LÅNAR ${pf(df.pct)} % AV BNP PER ÅR OCH SKULDEN VÄXER.</span>`
      + `<br><small>SKULDEN KOMMER AV UNDERSKOTT: ${P.policy > 0.05 ? `LAGARNAS KOSTNADER ${pf(P.policy)} % + ` : ''}HALVA UNDERSKOTTET ${pf(P.bal)} %`
      + `${P.policy < -0.05 ? ` - LAGARNAS ÖVERSKOTT ${pf(P.policy)} %` : ''}. `
      + 'FÅ BUDGETEN I ÖVERSKOTT SÅ BÖRJAR SKULDEN KRYMPA.</small>';
  }
  const head = df.mode === 'surplus'
    ? `<span style="color:#4ae37a">\u{2705} BUDGETEN GÅR MED ÖVERSKOTT (+${sh}, +${pf(balPct)} % AV BNP PER ÅR): SKULDEN KRYMPER MED ${pf(-df.pct)} % AV BNP PER ÅR UTÖVER AVBETALNINGEN.</span>`
    : `<span style="color:#4ae37a">\u{2696}\u{FE0F} BUDGETEN GÅR JÄMNT UPP: INGEN NY SKULD${df.pct < -0.05 ? ` — EKONOMIN BETALAR AV ${pf(-df.pct)} % AV BNP PER ÅR` : ''}.</span>`;
  const bits = [];
  if (P.bal > 0.05) bits.push(`HALVA ÖVERSKOTTET ${pf(P.bal)} %`);
  if (P.econ > 0.05) bits.push(`EKONOMIN ${pf(P.econ)} % (VARAV EKONOMIFORSKNING NIVÅ ${econTier || 0}: ${pf(P.research)} %)`);
  if (P.policy < -0.05) bits.push(`LAGARNAS ÖVERSKOTT ${pf(P.policy)} %`);
  return head + `<br><small>SKULDEN KOMMER BARA AV UNDERSKOTT. ${bits.length ? 'AVBETALAS AV: ' + bits.join(' + ') + '. ' : ''}`
    + (P.covered > 0.05 ? `LAGARNAS KOSTNADER (${pf(P.covered)} % AV BNP) TÄCKS AV ÖVERSKOTTET — INGEN NY SKULD.` : '') + '</small>';
}

// Statsbankruttens kris i samhället (avtar dag för dag)
export function crisisMods(left) {
  if (!(left > 0)) return {};
  const k = Math.min(1, left / CRISIS_DAYS);
  const r = (n) => Math.round(n * k);
  return { approval: r(-22), stability: r(-25), unrest: r(25), gdp: r(-14), income: r(-10), factory: r(-8), corruption: r(6) };
}
