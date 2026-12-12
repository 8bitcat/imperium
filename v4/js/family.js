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
export const FAM_V = 1;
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
      partner: { n: nm(pick(pk === 'k' ? WOMEN : MEN, r)), kon: pk, age: 38 + Math.floor(r() * 18), in: false, since: 0, spoil: 0, asked: -999 },
      dotter: { n: nm(pick(GIRLS, r)), kon: 'k', age: 14 + Math.floor(r() * 9), in: false, since: 0, spoil: 15 + Math.floor(r() * 20), asked: -999 },
      son: { n: nm(pick(BOYS, r)), kon: 'm', age: 13 + Math.floor(r() * 9), in: false, since: 0, spoil: 15 + Math.floor(r() * 20), asked: -999 },
    },
  };
}
export function cleanFamily(f, leaderName) {
  if (!f || typeof f !== 'object' || !f.members) return makeFamily(leaderName);
  for (const id of ROLE_IDS) {
    const m = f.members[id];
    if (!m) { f.members[id] = makeFamily(leaderName).members[id]; continue; }
    m.in = !!m.in; m.spoil = clamp(+m.spoil || 0, 0, 100); m.asked ??= -999; m.since ??= 0;
  }
  f.party = clamp(+f.party || 0, 0, 100);
  f.v = FAM_V;
  return f;
}
// ord för relationen: fru/man, dotter/son
export const roleWord = (id, m) => (id === 'partner' ? (m?.kon === 'k' ? 'fru' : 'man') : id);
export const roleName = (id, m) => (id === 'partner' ? (m?.kon === 'k' ? 'DIN FRU' : 'DIN MAN') : id === 'dotter' ? 'DIN DOTTER' : 'DIN SON');
export const inGov = (f) => ROLE_IDS.filter((id) => f?.members?.[id]?.in);
export const kidsIn = (f) => KIDS.filter((id) => f?.members?.[id]?.in);
export const isSpoiled = (m) => (m?.spoil || 0) >= SPOILED;
export function spoilName(x) {
  return x >= 90 ? 'OTROLIGT BORTSKÄMD' : x >= SPOILED ? 'BORTSKÄMD' : x >= 45 ? 'KRÄVANDE' : x >= 20 ? 'VANLIG TONÅRING' : 'GOD';
}

// Verkan på nationsvärdena. demo = demokratiindexet (0–10).
// Personkulten ger makt och stabilitet. Korruptionen ökar enormt, mer ju mer bortskämda barnen är,
// och i en demokrati gillar folket inte att familjen styr.
export function familyMods(f, demo = f?.demo ?? 6) {
  const out = {};
  const add = (k, v) => { if (v) out[k] = (out[k] || 0) + v; };
  const ids = inGov(f);
  if (!ids.length) return out;
  for (const id of ids) {
    const R = ROLES[id], m = f.members[id];
    const sp = KIDS.includes(id) ? 1 + (m.spoil || 0) / 60 : 1;
    add('corruption', Math.round(R.corr * sp));
    // ofria länder: kulten bär (dubbel stabilitet), fria länder: kulten skaver
    for (const [k, v] of Object.entries(R.mods)) add(k, Math.round(v * (k === 'stability' && demo < 4 ? 2 : 1)));
  }
  const n = ids.length;
  add('freedom', -n);
  if (demo >= 6) { add('approval', -3 * n); add('unrest', n); }
  else if (demo >= 4) add('approval', -n);
  else add('stability', 1);
  if (f.party >= 50) add('polpower', -Math.round((f.party - 40) / 10));   // partiet bromsar
  return out;
}

// En dag. → { demands: [id] } (barnen som kräver något i dag). ctx = { day, demo }
export function familyDay(f, ctx = {}, r = Math.random) {
  const out = { demands: [] };
  if (!f?.members) return out;
  const day = ctx.day || 0;
  f.demo = ctx.demo ?? f.demo ?? 6;
  const ids = inGov(f);
  // partiet: argare för varje familjemedlem i regeringen, lugnar sig långsamt när de är hemma
  f.party = clamp((f.party || 0) + (ids.length ? 0.22 * ids.length : -0.35), 0, 100);
  for (const id of KIDS) {
    const m = f.members[id];
    if (m.in) m.spoil = clamp(m.spoil + 0.3 + (f.members.partner.in ? 0.1 : 0), 0, 100);
    else m.spoil = clamp(m.spoil - 0.08, 0, 100);
    m.age += 1 / 120;
    // kraven: oftare ju mer bortskämt barnet är, och de som är hemma kräver att få vara med
    const p = m.in ? 0.005 * (1 + m.spoil / 40) : ids.length ? 0.0015 * (1 + m.spoil / 50) : 0;
    if (p && day - (m.asked ?? -999) > 25 && r() < p) { m.asked = day; out.demands.push(id); }
  }
  f.members.partner.age += 1 / 120;
  return out;
}

// c.fam i händelsernas villkor
export function familyCtx(f) {
  const ids = inGov(f), kids = kidsIn(f);
  const M = f?.members || {};
  return {
    any: ids.length, in: ids.length, partner: M.partner?.in ? 1 : 0, dotter: M.dotter?.in ? 1 : 0, son: M.son?.in ? 1 : 0,
    barn: kids.length, hemma: KIDS.filter((id) => !M[id]?.in).length,
    spoiled: kids.reduce((a, id) => Math.max(a, M[id].spoil || 0), 0),
    bortskamd: kids.filter((id) => isSpoiled(M[id])).length,
    party: Math.round(f?.party || 0),
  };
}
// vilket barn/vilken medlem händelsen handlar om (fältet fam)
export const FAM_FILTERS = {
  any: (id, m) => m.in,
  partner: (id, m) => id === 'partner' && m.in,
  barn: (id, m) => KIDS.includes(id) && m.in,
  bortskamd: (id, m) => KIDS.includes(id) && m.in && isSpoiled(m),
  hemma: (id, m) => KIDS.includes(id) && !m.in,
};
export function familyPick(f, filter = 'barn', r = Math.random, prefer = null) {
  const F = FAM_FILTERS[filter] || FAM_FILTERS.barn;
  const list = ROLE_IDS.filter((id) => f?.members?.[id] && F(id, f.members[id]));
  if (!list.length) return null;
  const id = prefer && list.includes(prefer) ? prefer : pick(list, r);
  return { id, m: f.members[id] };
}
