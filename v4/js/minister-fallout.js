// V5.38 FÖLJDERNA (Carl 12-20): «När ministrar blir förkrossade, väldigt pinsamma eller rasande, om de saboterar
// eller gör något pinsamt ska det vara en händelse, och en dålig sådan. Antingen för ditt image eller för landet
// eller för dem själva. Inte bara en liten pop up notis.»
//
// falloutEvent(trigger) bygger en händelse i samma format som events/*.js (main.js öppnar den med openEventDialog).
// trigger = { kind: 'deep' | 'sab' | 'bus' | 'impuls', post, postName, m (ministern), mood, text (vad som hände) }
// Skadan drabbar ett av tre mål (TARGETS): DIN IMAGE, LANDET eller MINISTERN SJÄLV. Det fria valet («låt det vara»)
// bär skadan fullt ut; de andra valen lindrar den men kostar ⚖️, pengar eller ministern.

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const rint = (lo, hi, r = Math.random) => lo + Math.floor(r() * (hi - lo + 1));

export const TARGETS = {
  image: { icon: '\u{1F4F8}', name: 'DIN IMAGE', w: 0.38 },
  land: { icon: '\u{1F3DB}\u{FE0F}', name: 'LANDET', w: 0.34 },
  self: { icon: '\u{1F494}', name: 'MINISTERN SJÄLV', w: 0.28 },
};
function rollTarget(r) {
  let x = r();
  for (const [k, T] of Object.entries(TARGETS)) { if (x < T.w) return k; x -= T.w; }
  return 'image';
}

// Vad som händer när känslan blir djup. {n} = förnamnet, {p} = posten (finansminister …), {h} = han/hon, {hs} = hans/hennes, {hm} = honom/henne
const DEEP_TXT = {
  rasande: {
    icon: '\u{1F92C}', title: '{N} ÄR RASANDE',
    open: [
      'Din {p} {n} smällde igen dörren till regeringssammanträdet så att en tavla föll ner. {H} skriker i korridoren att ingen lyssnar.',
      'Din {p} {n} har kastat en pärm i väggen och vägrar komma ut ur sitt rum. Personalen viskar.',
      '{n} skällde ut en reporter i direktsänd tv. Klippet går runt överallt.',
      'Din {p} {n} har skrivit ett argt mejl till hela regeringskansliet. Med versaler.',
      '{n} lämnade ett möte med fackföreningarna mitt i en mening. {H} var röd i ansiktet.',
    ],
  },
  forkrossad: {
    icon: '\u{1F62D}', title: '{N} ÄR FÖRKROSSAD',
    open: [
      'Din {p} {n} har inte kommit till jobbet på tre dagar. {H} svarar inte i telefon.',
      '{n} grät under en presskonferens och kunde inte avsluta. Pressen undrar vad som händer i regeringen.',
      'Din {p} {n} sitter tyst på alla möten och har slutat skriva under papper. Departementet står nästan still.',
      '{n} lade ut en lång och sorglig text i natt. Den har delats av hundratusentals.',
      'Din {p} {n} säger till sina medarbetare att {h} inte orkar mer.',
    ],
  },
  djupkrankt: {
    icon: '\u{1F494}', title: '{N} ÄR DJUPT KRÄNKT',
    open: [
      'Din {p} {n} känner sig utskämd av regeringen och har slutat hälsa på dig i korridoren.',
      '{n} har skrivit ett öppet brev om hur {h} blivit behandlad. Det ligger på förstasidan.',
      'Din {p} {n} vägrar sitta bredvid dig på mötena och kräver en offentlig ursäkt.',
      '{n} har berättat för vänner i pressen att {h} blivit förödmjukad. De skriver gärna om det.',
      'Din {p} {n} har tagit med sig sina viktigaste papper hem och säger att {h} «tänker på saken».',
    ],
  },
  jattepinsam: {
    icon: '\u{1FAE3}', title: '{N} SKÄMS SÅ {H2} INTE VET VART {H2} SKA TA VÄGEN',
    open: [
      'Din {p} {n} har blivit en levande meme. Varje gång {h} syns i tv skrattar halva landet.',
      'Efter de senaste tabbarna vågar din {p} {n} inte gå ut. Satirprogrammen har en egen vinjett för {hm}.',
      '{n} har blivit kallad «landets pinsammaste minister» i tre tidningar samma dag.',
      'Din {p} {n} har stängt alla sina konton efter en ny våg av hån. Utlandet har också börjat skratta.',
      'Skämten om {n} har nått utländska pratshower. Din regering är ett skämt utomlands.',
    ],
  },
};
// vad det betyder för målet (läggs till texten)
const HARM_TXT = {
  image: [
    'Det här smittar av sig på dig. Folk börjar undra om du har kontroll på din regering.',
    'Opinionen vänder. Oppositionen frågar varför du låter det fortsätta.',
    'Ditt namn står i varje rubrik, bredvid ordet «kaos».',
  ],
  land: [
    'Arbetet på departementet står still och det märks i hela landet.',
    'Medarbetarna har slutat lita på ledningen. Viktiga beslut skjuts upp.',
    'Myndigheterna vet inte vem som bestämmer. Det blir oro.',
  ],
  self: [
    '{n} mår allt sämre, och det syns i arbetet.',
    'Det här kan sluta med att {n} går in i väggen.',
    '{n} börjar tvivla på om {h} ens vill vara kvar.',
  ],
};

// skadan på målet när du «låter det vara» (det fria valet), grad 1 (tabbe) … 3 (sabotage)
function harm(target, grade, r, kansla) {
  const g = grade;
  if (target === 'image') return { temp: { approval: -rint(2 * g, 3 * g + 1, r) }, rel: g >= 2 ? -rint(1, 2 * g, r) : 0 };
  if (target === 'land') return { temp: { stability: -rint(g, 2 * g, r), unrest: rint(g, 2 * g + 1, r) } };
  return { minHumor: -rint(8 * g, 12 * g, r), minKansla: kansla, minLojal: -rint(4 * g, 7 * g, r), minXp: -rint(10 * g, 20 * g, r) };
}

function filler(m, postName, pron) {
  const n = m.first || String(m.n || '').split(' ')[0] || 'ministern';
  const H = pron.han;
  return (s) => String(s)
    .replace(/\{N\}/g, n.toUpperCase()).replace(/\{H2\}/g, H.toUpperCase())
    .replace(/\{n\}/g, n).replace(/\{p\}/g, postName)
    .replace(/\{H\}/g, H[0].toUpperCase() + H.slice(1)).replace(/\{h\}/g, H)
    .replace(/\{hs\}/g, pron.hans).replace(/\{hm\}/g, pron.honom);
}

// main.js skickar in pronVars (ministers.js) så modulen inte behöver importera något
export function falloutEvent(t, pronVars, r = Math.random) {
  const m = t.m;
  if (!m) return null;
  const pron = pronVars;
  const f = filler(m, t.postName || 'minister', pron);
  const target = t.target || rollTarget(r);
  const T = TARGETS[target];
  let icon, title, text, grade, kansla;
  if (t.kind === 'deep') {
    const D = DEEP_TXT[t.mood] || DEEP_TXT.rasande;
    icon = D.icon; title = D.title; text = pick(D.open, r);
    grade = 2;
    kansla = { rasande: 'arg', forkrossad: 'ledsen', djupkrankt: 'krankt', jattepinsam: 'pinsam' }[t.mood] || 'sur';
  } else if (t.kind === 'sab') {
    icon = t.icon || '\u{1F4A3}'; title = 'SABOTAGE! {N} HÄMNAS';
    text = t.text + '.';
    grade = 3; kansla = 'arg';
  } else if (t.kind === 'impuls') {
    icon = '\u{26A1}'; title = pick(['{N} GJORDE DET IGEN', 'EN IMPULSIV TABBE AV {N}', 'VAD HAR {N} GJORT NU?'], r);
    text = t.text + '.';
    grade = 1; kansla = 'pinsam';
  } else {
    icon = '\u{1F926}'; title = pick(['{N} BLEV TILL ÅTLÖJE', 'PINSAMT, {N}', 'HELA LANDET PRATAR OM {N}', 'SKANDALEN KRING {N}'], r);
    text = t.text + '.';
    grade = 1; kansla = 'pinsam';
  }
  text += ' ' + pick(HARM_TXT[target], r) + ` (${T.icon} DRABBAR ${T.name})`;
  const H = harm(target, grade, r, kansla);
  const choices = [];
  // 5.39 (Carl 12-20: «nästan varje kommer med exakt samma val oavsett händelse»): valen lottas ur förråd per slag
  // (känsla, sabotage, tabbe, pinsamhet) och per vem som drabbas. Statsskickets egna val läggs till i main.js
  // (regime-choices.js), så samma händelse ser olika ut i en demokrati och en diktatur.
  const soft = {};
  if (H.temp) soft.temp = Object.fromEntries(Object.entries(H.temp).map(([k, v]) => [k, Math.round(v / 3) || Math.sign(v)]));
  const lindra = (o) => ({ ...soft, ...o, temp: { ...(soft.temp || {}), ...(o.temp || {}) } });
  // 1. gratis: skadan slår fullt (alltid ett)
  const GRATIS = {
    deep: ['Låt {n} vara ifred tills det går över', 'Låtsas att du inte märkt något', 'Säg åt departementet att jobba runt {hm}'],
    sab: ['Tig och laga skadan i det tysta', 'Låt det passera — du har viktigare saker', 'Skriv ett internt pm och gå vidare'],
    impuls: ['Skratta bort det på presskonferensen', 'Låt det blåsa över', 'Säg att det var ett skämt'],
    bus: ['Gör ingenting och vänta på nästa nyhet', 'Säg att du inte har sett klippet', 'Låt {n} förklara sig själv'],
  };
  choices.push({ text: pick(GRATIS[t.kind] || GRATIS.bus, r), tip: 'Kostar inget, men skadan slår igenom fullt ut.', ...H });
  // 2. förrådet: två eller tre av de här, olika varje gång
  const pp = 2 + grade * 2, kr = 30 * grade;
  const POOL = [
    // samtalet
    { k: ['deep', 'sab'], text: 'Ta ett långt samtal med {n} i kväll', tip: 'Det lindrar skadan, men kostar politisk makt.', ...lindra({ cost: { pp }, minHumor: target === 'self' ? 15 : 8, minLojal: 3 }) },
    { k: ['deep'], text: 'Bjud {n} på middag hemma hos dig', tip: 'En kväll utan politik. {H} kommer tillbaka lugnare.', ...lindra({ cost: { money: Math.round(kr / 3) }, minHumor: 22, minLojal: 5 }) },
    { k: ['deep'], text: 'Ge {n} en ny och finare titel', tip: 'Titlar kostar inget. Men de andra ministrarna märker det.', ...lindra({ cost: { pp: pp + 2 }, minHumor: 30, minLojal: 6, temp: { polpower: -1 } }) },
    { k: ['deep'], text: 'Skicka {n} till en coach på statens bekostnad', tip: 'Tio samtal om känslor och andning. Det brukar hjälpa.', ...lindra({ cost: { money: kr }, minHumor: 35, minXp: 10 }) },
    { k: ['deep', 'bus'], text: 'Låt {n} hålla ett stort tal och få tillbaka självkänslan', tip: 'Går det bra är allt glömt. Går det dåligt blir det värre.', risk: { chance: 0.55, win: { text: 'Talet blev en succé.', minHumor: 40, temp: { approval: 2 } }, lose: { text: 'Talet blev ett nytt klipp på nätet.', minHumor: -10, temp: { approval: -3 } } } },
    // be om ursäkt och pr
    { k: ['bus', 'impuls'], text: 'Be om ursäkt å regeringens vägnar', tip: 'Det lindrar skadan, men kostar politisk makt.', ...lindra({ cost: { pp } }) },
    { k: ['bus', 'impuls'], text: 'Låt {n} be om ursäkt i direktsänd tv', tip: 'Pinsamt för {hm}, men folket gillar ärlighet.', ...lindra({ minHumor: -10, temp: { approval: 1 } }) },
    { k: ['bus', 'impuls', 'sab'], text: target === 'image' ? 'Betala en pr-byrå för att vända bilden' : target === 'land' ? 'Skicka in krisstöd till departementet' : 'Ge {n} hjälp och stöd', tip: 'Pengarna tar bort det mesta av skadan.', cost: { money: kr }, minHumor: target === 'self' ? 25 : 5 },
    { k: ['bus', 'impuls'], text: 'Gör det till ett skämt i din egen kanal', tip: 'Humor vinner ofta. Ibland skrattar folket åt dig i stället.', risk: { chance: 0.6, win: { text: 'Folket skrattade med dig.', temp: { approval: 3 } }, lose: { text: 'Skämtet föll platt.', temp: { approval: -2 } } } },
    { k: ['bus'], text: 'Låt {n} göra en välgörenhetsinsats', tip: '{H} delar ut soppa i en vecka. Kamerorna är på plats.', ...lindra({ cost: { money: Math.round(kr / 2) }, temp: { approval: 1, qol: 1 } }) },
    { k: ['impuls'], text: 'Ta ifrån {n} telefonen i en månad', tip: 'Inga fler impulsiva inlägg. {H} blir sur.', ...lindra({ minHumor: -15, minLojal: -3 }) },
    { k: ['impuls'], text: 'Sätt en rådgivare bredvid {n} varje dag', tip: 'Någon som säger «vänta» innan {h} gör något. Det kostar en lön.', cost: { money: Math.round(kr / 2), pp: 2 }, minXp: 5 },
    // sabotaget
    { k: ['sab'], text: 'Låt revisorerna gå igenom departementet', tip: 'De hittar vad som förstörts och lagar det. {n} vet att du vet.', ...lindra({ cost: { pp: pp + 1 }, minLojal: -4, temp: { corruption: -2 } }) },
    { k: ['sab'], text: 'Förlåt {n} offentligt och ge {hm} en chans till', tip: 'Storsint. Några kallar det svagt, men {n} glömmer det inte.', ...lindra({ cost: { pp }, minHumor: 20, minLojal: 12, temp: { polpower: -1 } }) },
    { k: ['sab'], text: 'Flytta {n} till ett mindre departement', tip: 'Ingen sparkas, men alla förstår.', cost: { pp: 4 }, minHumor: -10, minXp: -15, temp: { stability: 1 } },
    { k: ['sab'], text: 'Kräv att {n} betalar tillbaka skadan', tip: 'Rättvist. {H} blir ännu argare.', res: { money: Math.round(kr / 2) }, minHumor: -15, minLojal: -6 },
  ];
  const fits = POOL.filter((x) => x.k.includes(t.kind));
  for (let i = fits.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [fits[i], fits[j]] = [fits[j], fits[i]]; }
  for (const x of fits.slice(0, r() < 0.5 ? 2 : 3)) { const { k, ...ch } = x; choices.push(ch); }
  // 3. ledigt eller sparken
  if (t.kind === 'sab' || grade >= 2) {
    choices.push({ text: pick(['Sparka {n}', 'Be {n} lämna regeringen i dag', 'Låt {n} avgå «av personliga skäl»'], r), tip: 'Ministern försvinner. Några tycker att det var rätt, andra blir oroliga.',
      minAvgang: true, temp: { approval: target === 'image' ? -1 : 1, stability: -1 } });
  }
  if (t.kind !== 'sab' && r() < 0.6) {
    choices.push({ text: pick(['Ge {n} två veckor ledigt', 'Skicka {n} på semester', 'Ge {n} en tjänsteresa långt bort'], r), tip: 'Departementet står still under tiden, men ministern kommer tillbaka på bättre humör.',
      minLedig: 14, minHumor: 30, temp: target === 'land' ? { stability: -1 } : { approval: -1 } });
  }
  for (const ch of choices) {
    if (!ch.rel) delete ch.rel;
    ch.text = f(ch.text); if (ch.tip) ch.tip = f(ch.tip);
    if (ch.risk) for (const o of [ch.risk.win, ch.risk.lose]) o.text = f(o.text);
  }
  return {
    id: `mf_${t.kind}_${t.mood || 'x'}`, icon, title: f(title), text: f(text), target, fallout: true, choices,
  };
}
