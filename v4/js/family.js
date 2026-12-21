// IMPERIUM 5.35 — FAMILJEN I REGERINGEN (personkulten).
// Carl 12-12: «lite mer av en personkult-grej. Du ska nu även kunna ta in din familj i regeringen, din fru kan
// få vara med på möten och din dotter eller son kanske får läsa vissa filer. Om du väljer att göra det ökar
// korruptionen enormt, och om du tar in dina barn kan de be om saker, eller kräva att få vara med, helt enkelt
// de kan bli otroligt bortskämda. Men vad väljer du, din familj eller ditt parti?»
//
//  - s.family = { v, kon (ledarens kön), members: { partner, dotter, son }, party (partiets ilska 0–100), demo }
//    Varje medlem: { n, kon, age, in (i regeringen), since, spoil (bortskämd 0–100), asked (senaste kravet) }.
//  - familyMods: personkulten (ideologisk makt, stabilitet, politisk makt) mot ENORM korruption, och i en
//    demokrati sjunker godkännandet. Bortskämda barn gör korruptionen ännu värre.
//  - familyDay: barnen blir bortskämda dag för dag i regeringen, partiet blir argt (ministrarnas lojalitet
//    sjunker i main.js), och barnen kräver saker (händelserna fam_ i events/familj.js).
//  - Händelserna: fältet fam ('any' | 'partner' | 'barn' | 'bortskamd' | 'hemma'), villkoren c.fam.*, platshållarna
//    {partner} {partnerord} {barn} {barnord} (+ {han}/{hans}/{honom} = barnet, eller partnern för fam: 'partner'),
//    valen famSpoil ±N, famIn 'partner' | 'dotter' | 'son' | 'barnet', famUt 'partner' | 'barnet' | 'barnen' | 'alla',
//    famParty ±N.
//
// FAMILJEN V2 (FAM_V 2) — Carl 12-20: «många många mer events bland din familj om du skulle ta in dem, om de blir för
// bortskämda eller om du inte håller dem inne … ännu mer bortskämd = ännu mer bortskämda requests, eller att dina barn
// eller fru känner att de kan göra vad de vill. Dina barn kan också bli enormt pinsamma, elaka eller bortskämda, kan
// straffa dig och omvärlden hårt.»
//  - Partnern blir också bortskämd i regeringen (långsammare än barnen) och mindre hemma.
//  - ovm = ÖVERMOD 0–100 («de kan göra vad de vill»): växer när du ger efter (famSpoil > 0 ger ovm ≈ 0,4 × N),
//    dag för dag när spoil ≥ 90 (lite från 70), sjunker när du säger nej eller straffar (famSpoil < 0) och hemma.
//    Från OVERMOD (50) gör de saker utan att fråga (fam2_-händelserna med fam: 'overmodig'/'partnerovermodig').
//  - bitter 0–100 för den som är HEMMA: växer när någon annan i familjen sitter i regeringen men inte du, och mer de
//    första 60 dagarna efter att du skickats hem (left); sjunker när du tas in (−30) eller får uppmärksamhet.
//  - Kraven kommer oftare och blir värre ju högre spoil/ovm, och nu också från partnern och bittra barn hemma.
//  - Nya filter: nyss, partnernyss, overmodig, tyrann, bitter, partnerbortskamd, partnerovermodig, partnerbitter.
//  - Nya valnycklar (main.js applyFamChoice): famOvm ±N, famBitter ±N.
//  - Övermodiga och tyranniska barn (och en övermodig partner) sänker godkännandet och relationerna (familyRelPenalty).
export const FAM_V = 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

export const ROLES = {
  partner: { icon: '\u{1F48D}', act: 'MED PÅ REGERINGENS MÖTEN', corr: 10, mods: { stability: 2, ideopower: 4, polpower: 2 },
    desc: 'Sitter bredvid dig på varje möte och har åsikter om allt. Folket ser ett kungapar.' },
  dotter: { icon: '\u{1F467}', act: 'FÅR LÄSA REGERINGENS FILER', corr: 8, mods: { ideopower: 3, polpower: 3 },
    desc: 'Läser de hemliga mapparna på kvällarna. Vet snart mer än dina ministrar.' },
  son: { icon: '\u{1F466}', act: 'FÅR LÄSA REGERINGENS FILER', corr: 8, mods: { ideopower: 3, polpower: 3 },
    desc: 'Läser de hemliga mapparna på kvällarna. Vet snart mer än dina ministrar.' },
};
export const ROLE_IDS = Object.keys(ROLES);
export const KIDS = ['dotter', 'son'];
export const FAM_COST = 5;          // ⚖️ för att ta in eller skicka hem
export const SPOILED = 70;          // från hit är barnet BORTSKÄMT
export const TYRANT = 90;           // V2: från hit är barnet en TYRANN (övermodet växer av sig självt)
export const OVERMOD = 50;          // V2: från hit gör de vad de vill utan att fråga
export const BITTER = 40;           // V2: från hit är den som är hemma BITTER
export const NEW_DAYS = 40;         // V2: «nyss» — de första dagarna i regeringen

const WOMEN = ['Anna', 'Maria', 'Karin', 'Eva', 'Lena', 'Kristina', 'Sofia', 'Helena', 'Johanna', 'Camilla', 'Louise', 'Victoria', 'Madeleine', 'Charlotte'];
const MEN = ['Johan', 'Anders', 'Mikael', 'Fredrik', 'Daniel', 'Stefan', 'Magnus', 'Henrik', 'Carl', 'Gustaf', 'Philip', 'Alexander', 'Oscar', 'Fabian'];
const GIRLS = ['Ella', 'Saga', 'Wilma', 'Alice', 'Stella', 'Nova', 'Juni', 'Molly', 'Ines', 'Tyra', 'Agnes', 'Majken'];
const BOYS = ['Liam', 'Noah', 'Hugo', 'Theo', 'Milo', 'Vincent', 'Casper', 'Love', 'Otto', 'Melvin', 'Isak', 'Malte'];
// ledare som är kvinnor (de historiska ledarna i leaders.js och vanliga förnamn) — alla andra räknas som män
const LEADER_WOMEN = /^(margareta|astrid|selma|sigrid|kristina|drottning|elizabeth|elisabeth|victoria|catherine|katarina|maria|golda|indira|angela|margaret|kleopatra|cleopatra|jacinda|benazir|eva|evita|wu|isabella|theresa|teresa|marie|ada|frida|rosa|florence|joan|jeanne|hatshepsut|nefertiti|amina|ellen|gro|vigdís|vigdis|sanna|mette|helle|tarja)(\s|$)/i;
export const leaderKon = (name) => (LEADER_WOMEN.test(String(name || '').trim()) ? 'k' : 'm');

// en familj till ledaren (skapas första gången fliken öppnas). surname = ledarens efternamn om det finns.
export function makeFamily(leaderName, r = Math.random) {
  const kon = leaderKon(leaderName);
  const parts = String(leaderName || '').trim().split(/\s+/);
  const sur = parts.length > 1 ? parts[parts.length - 1] : '';
  const nm = (first) => (sur ? `${first} ${sur}` : first);
  const pk = kon === 'k' ? 'm' : 'k';
  return {
    v: FAM_V, kon, party: 0, demo: 6,
    members: {
      partner: { n: nm(pick(pk === 'k' ? WOMEN : MEN, r)), kon: pk, age: 38 + Math.floor(r() * 18), in: false, since: 0, spoil: 0, asked: -999, ovm: 0, bitter: 0, left: -999 },
      dotter: { n: nm(pick(GIRLS, r)), kon: 'k', age: 14 + Math.floor(r() * 9), in: false, since: 0, spoil: 15 + Math.floor(r() * 20), asked: -999, ovm: 0, bitter: 0, left: -999 },
      son: { n: nm(pick(BOYS, r)), kon: 'm', age: 13 + Math.floor(r() * 9), in: false, since: 0, spoil: 15 + Math.floor(r() * 20), asked: -999, ovm: 0, bitter: 0, left: -999 },
    },
  };
}
export function cleanFamily(f, leaderName) {
  if (!f || typeof f !== 'object' || !f.members) return makeFamily(leaderName);
  for (const id of ROLE_IDS) {
    const m = f.members[id];
    if (!m) { f.members[id] = makeFamily(leaderName).members[id]; continue; }
    m.in = !!m.in; m.spoil = clamp(+m.spoil || 0, 0, 100); m.asked ??= -999; m.since ??= 0;
    // V2: övermodet, bitterheten och dagen du skickades hem (gamla partier börjar på noll)
    m.ovm = clamp(+m.ovm || 0, 0, 100); m.bitter = clamp(+m.bitter || 0, 0, 100); m.left ??= -999;
  }
  f.party = clamp(+f.party || 0, 0, 100);
  f.day = +f.day || 0;
  f.v = FAM_V;
  return f;
}
// ord för relationen: fru/man, dotter/son
export const roleWord = (id, m) => (id === 'partner' ? (m?.kon === 'k' ? 'fru' : 'man') : id);
export const roleName = (id, m) => (id === 'partner' ? (m?.kon === 'k' ? 'DIN FRU' : 'DIN MAN') : id === 'dotter' ? 'DIN DOTTER' : 'DIN SON');
export const inGov = (f) => ROLE_IDS.filter((id) => f?.members?.[id]?.in);
export const kidsIn = (f) => KIDS.filter((id) => f?.members?.[id]?.in);
export const isSpoiled = (m) => (m?.spoil || 0) >= SPOILED;
export const isTyrant = (m) => (m?.spoil || 0) >= TYRANT;
export const isOvermod = (m) => (m?.ovm || 0) >= OVERMOD;
export const isBitter = (m) => !m?.in && (m?.bitter || 0) >= BITTER;
export const isNew = (m, day) => !!m?.in && (day || 0) - (m.since || 0) < NEW_DAYS;
export function spoilName(x) {
  return x >= 97 ? 'EN LITEN TYRANN' : x >= TYRANT ? 'OTROLIGT BORTSKÄMD' : x >= 80 ? 'SKÄMS INTE FÖR NÅGOT' : x >= SPOILED ? 'BORTSKÄMD'
    : x >= 45 ? 'KRÄVANDE' : x >= 20 ? 'VANLIG TONÅRING' : 'GOD';
}
// V2: partnern har egna ord (en vuxen är inte en tonåring)
export function partnerSpoilName(x) {
  return x >= TYRANT ? 'BETER SIG SOM EN MONARK' : x >= SPOILED ? 'BORTSKÄMD' : x >= 45 ? 'VAN VID LYX' : x >= 20 ? 'TRIVS MED MAKTEN' : 'JORDNÄRA';
}
export function ovmName(x) {
  return x >= 85 ? 'GÖR PRECIS VAD DEN VILL' : x >= 65 ? 'FRÅGAR ALDRIG' : x >= OVERMOD ? 'ÖVERMODIG' : x >= 25 ? 'KAXIG' : 'LYDER';
}
export function bitterName(x) {
  return x >= 80 ? 'GÅR TILL MOTSTÅNDARNA' : x >= 60 ? 'MYCKET BITTER' : x >= BITTER ? 'BITTER' : x >= 15 ? 'SÅRAD' : 'NÖJD';
}

// Verkan på nationsvärdena. demo = demokratiindexet (0–10).
// Personkulten ger makt och stabilitet. Korruptionen ökar enormt, mer ju mer bortskämda barnen är,
// och i en demokrati gillar folket inte att familjen styr.
export function familyMods(f, demo = f?.demo ?? 6) {
  const out = {};
  const add = (k, v) => { if (v) out[k] = (out[k] || 0) + v; };
  const ids = inGov(f);
  // V2: ett mycket bittert barn eller en bitter partner hemma pratar med pressen
  const bitterHome = ROLE_IDS.filter((id) => f?.members?.[id] && !f.members[id].in && (f.members[id].bitter || 0) >= 70).length;
  if (bitterHome) add('approval', -bitterHome);
  if (!ids.length) return out;
  for (const id of ids) {
    const R = ROLES[id], m = f.members[id];
    const sp = KIDS.includes(id) ? 1 + (m.spoil || 0) / 60 : 1;
    add('corruption', Math.round(R.corr * sp));
    // ofria länder: kulten bär (dubbel stabilitet), fria länder: kulten skaver
    for (const [k, v] of Object.entries(R.mods)) add(k, Math.round(v * (k === 'stability' && demo < 4 ? 2 : 1)));
    // V2: en övermodig familjemedlem gör som den vill, och en tyrann skämmer ut dig — folket ser allt
    const ovm = m.ovm || 0;
    if (ovm >= OVERMOD) add('approval', -Math.round((ovm - 30) / 20));
    if (KIDS.includes(id) && isTyrant(m)) { add('approval', -2); add('unrest', 1); }
    if (id === 'partner' && isSpoiled(m)) add('corruption', Math.round((m.spoil - 50) / 10));
  }
  const n = ids.length;
  add('freedom', -n);
  if (demo >= 6) { add('approval', -3 * n); add('unrest', n); }
  else if (demo >= 4) add('approval', -n);
  else add('stability', 1);
  if (f.party >= 50) add('polpower', -Math.round((f.party - 40) / 10));   // partiet bromsar
  return out;
}

// En dag. → { demands: [id] } (de som kräver något — eller gör något — i dag). ctx = { day, demo }
// V2: partnern blir bortskämd, övermodet och bitterheten rör sig, och kraven kommer oftare ju mer bortskämda och
// övermodiga de är (och från partnern och de bittra hemma).
export function familyDay(f, ctx = {}, r = Math.random) {
  const out = { demands: [] };
  if (!f?.members) return out;
  const day = ctx.day || 0;
  f.day = day;
  f.demo = ctx.demo ?? f.demo ?? 6;
  const ids = inGov(f), M = f.members;
  // partiet: argare för varje familjemedlem i regeringen, lugnar sig långsamt när de är hemma
  f.party = clamp((f.party || 0) + (ids.length ? 0.22 * ids.length : -0.35), 0, 100);
  for (const id of ROLE_IDS) {
    const m = M[id], kid = KIDS.includes(id);
    if (m.in) {
      // bortskämd: barnen fort (fortare med partnern bredvid), partnern långsammare
      m.spoil = clamp(m.spoil + (kid ? 0.3 + (M.partner.in ? 0.1 : 0) : 0.12), 0, 100);
      // övermodet: av sig självt hos en tyrann, lite hos de bortskämda, och det lägger sig hos de som är snälla
      m.ovm = clamp((m.ovm || 0) + (m.spoil >= TYRANT ? 0.3 : m.spoil >= SPOILED ? 0.08 : m.spoil < 45 ? -0.05 : 0), 0, 100);
      m.bitter = clamp((m.bitter || 0) - 0.5, 0, 100);
    } else {
      m.spoil = clamp(m.spoil - (kid ? 0.08 : 0.05), 0, 100);
      m.ovm = clamp((m.ovm || 0) - 0.1, 0, 100);
      // bitter: någon annan sitter i regeringen men inte jag — mest om det är syskonet (eller barnen för partnern),
      // och mer de första 60 dagarna efter att jag skickades hem
      const sib = kid ? KIDS.some((k) => k !== id && M[k].in) : KIDS.some((k) => M[k].in);
      const other = ids.length > 0;
      const sent = day - (m.left ?? -999) < 60;
      m.bitter = clamp((m.bitter || 0) + (other ? 0.12 + (sib ? 0.1 : 0) : -0.15) + (sent ? 0.15 : 0), 0, 100);
    }
    m.age += 1 / 120;
    // kraven: oftare ju mer bortskämd och övermodig (och de första dagarna i regeringen), och tätare mellan gångerna
    let p = 0;
    if (m.in) {
      p = (kid ? 0.005 : 0.003) * (1 + m.spoil / 40) * (1 + (m.ovm || 0) / 60);
      if (isNew(m, day)) p += 0.02;
    } else if (kid && ids.length) p = 0.0015 * (1 + m.spoil / 50) + (isBitter(m) ? 0.002 * (1 + m.bitter / 40) : 0);
    else if (isBitter(m)) p = 0.002 * (1 + m.bitter / 40);
    const gap = Math.max(10, 25 - m.spoil / 10 - (m.ovm || 0) / 10 - (isNew(m, day) ? 8 : 0));
    if (p && day - (m.asked ?? -999) > gap && r() < p) { m.asked = day; out.demands.push(id); }
  }
  return out;
}

// c.fam i händelsernas villkor
// V2: ovm (högsta övermodet bland barnen i regeringen), overmodig/tyrann/nyss (antal barn), bitter (högsta bitterheten
// bland barnen hemma), bittra (antal), partnerSpoil/partnerOvm/partnerNyss (partnern i regeringen, annars 0),
// partnerBitter (partnern hemma, annars 0) och left (dagar sedan någon skickades hem, 999 = aldrig).
export function familyCtx(f) {
  const ids = inGov(f), kids = kidsIn(f);
  const M = f?.members || {}, day = f?.day || 0;
  const home = KIDS.filter((id) => M[id] && !M[id].in);
  const P = M.partner;
  const lastLeft = ROLE_IDS.reduce((a, id) => Math.max(a, M[id]?.left ?? -999), -999);
  return {
    any: ids.length, in: ids.length, partner: P?.in ? 1 : 0, dotter: M.dotter?.in ? 1 : 0, son: M.son?.in ? 1 : 0,
    barn: kids.length, hemma: KIDS.filter((id) => !M[id]?.in).length,
    spoiled: kids.reduce((a, id) => Math.max(a, M[id].spoil || 0), 0),
    bortskamd: kids.filter((id) => isSpoiled(M[id])).length,
    party: Math.round(f?.party || 0),
    // V2
    ovm: Math.round(kids.reduce((a, id) => Math.max(a, M[id].ovm || 0), 0)),
    overmodig: kids.filter((id) => isOvermod(M[id])).length,
    tyrann: kids.filter((id) => isTyrant(M[id])).length,
    nyss: kids.filter((id) => isNew(M[id], day)).length,
    bitter: Math.round(home.reduce((a, id) => Math.max(a, M[id].bitter || 0), 0)),
    bittra: home.filter((id) => isBitter(M[id])).length,
    partnerSpoil: P?.in ? Math.round(P.spoil || 0) : 0,
    partnerOvm: P?.in ? Math.round(P.ovm || 0) : 0,
    partnerNyss: P && isNew(P, day) ? 1 : 0,
    partnerBitter: P && !P.in ? Math.round(P.bitter || 0) : 0,
    left: lastLeft < -900 ? 999 : Math.max(0, day - lastLeft),
  };
}
// vilket barn/vilken medlem händelsen handlar om (fältet fam). f = familjen (för dagen i nyss)
export const FAM_FILTERS = {
  any: (id, m) => m.in,
  partner: (id, m) => id === 'partner' && m.in,
  barn: (id, m) => KIDS.includes(id) && m.in,
  bortskamd: (id, m) => KIDS.includes(id) && m.in && isSpoiled(m),
  hemma: (id, m) => KIDS.includes(id) && !m.in,
  // V2
  nyss: (id, m, f) => KIDS.includes(id) && isNew(m, f?.day),
  partnernyss: (id, m, f) => id === 'partner' && isNew(m, f?.day),
  overmodig: (id, m) => KIDS.includes(id) && m.in && isOvermod(m),
  tyrann: (id, m) => KIDS.includes(id) && m.in && isTyrant(m),
  bitter: (id, m) => KIDS.includes(id) && isBitter(m),
  partnerbortskamd: (id, m) => id === 'partner' && m.in && isSpoiled(m),
  partnerovermodig: (id, m) => id === 'partner' && m.in && isOvermod(m),
  partnerbitter: (id, m) => id === 'partner' && isBitter(m),
};
// V2: filtren som handlar om partnern ({han} = partnern, famSpoil/famOvm/famBitter träffar partnern)
export const PARTNER_FILTERS = ['partner', 'partnernyss', 'partnerbortskamd', 'partnerovermodig', 'partnerbitter'];
// V2: hur allvarligt ett filter är — maybeFamilyEvent tar helst det allvarligaste som passar
export const FAM_SEVERITY = { tyrann: 5, overmodig: 4, partnerovermodig: 4, bitter: 4, partnerbitter: 4, bortskamd: 3, partnerbortskamd: 3,
  nyss: 3, partnernyss: 3, hemma: 2, barn: 1, partner: 1, any: 0 };
export function familyPick(f, filter = 'barn', r = Math.random, prefer = null) {
  const F = FAM_FILTERS[filter] || FAM_FILTERS.barn;
  const list = ROLE_IDS.filter((id) => f?.members?.[id] && F(id, f.members[id], f));
  if (!list.length) return null;
  const id = prefer && list.includes(prefer) ? prefer : pick(list, r);
  return { id, m: f.members[id] };
}
// V2: vilka filter en familjemedlem passar i dag (allvarligast först)
export function filtersFor(f, id) {
  const m = f?.members?.[id];
  if (!m) return [];
  return Object.keys(FAM_FILTERS).filter((k) => FAM_FILTERS[k](id, m, f)).sort((a, b) => (FAM_SEVERITY[b] || 0) - (FAM_SEVERITY[a] || 0));
}
// V2: omvärlden ser en tyrann och en övermodig familj — relationerna sjunker (main.js naturalRelTo), högst 10
export function familyRelPenalty(f) {
  let p = 0;
  for (const id of inGov(f)) {
    const m = f.members[id];
    if ((m.ovm || 0) >= OVERMOD) p += (m.ovm - 30) / 20;
    if (KIDS.includes(id) && isTyrant(m)) p += 2;
  }
  return Math.min(10, Math.round(p));
}
// V2: verkan av ett val på en medlem — famSpoil drar också övermodet (ge efter: upp, säga nej: ned)
export function applySpoil(m, n) {
  if (!m || !n) return;
  m.spoil = clamp((m.spoil || 0) + n, 0, 100);
  m.ovm = clamp((m.ovm || 0) + (n > 0 ? n * 0.4 : n * 0.5), 0, 100);
}
