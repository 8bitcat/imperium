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
  // 1. låt det vara: gratis, men skadan slår fullt
  choices.push({ text: pick(['Låt det blåsa över', 'Gör ingenting', 'Tig och hoppas att det går över'], r), tip: 'Kostar inget, men skadan slår igenom fullt ut.', ...H, ...(H.rel ? {} : { rel: undefined }) });
  // 2. ta ett samtal / be om ursäkt: ⚖️ — lindrar
  const soft = {};
  if (H.temp) soft.temp = Object.fromEntries(Object.entries(H.temp).map(([k, v]) => [k, Math.round(v / 3) || Math.sign(v)]));
  if (target === 'self') { soft.minHumor = 15; soft.minLojal = 4; } else { soft.minHumor = 8; }
  choices.push({ text: t.kind === 'bus' || t.kind === 'impuls' ? 'Be om ursäkt å regeringens vägnar' : `Ta ett långt samtal med ${f('{n}')}`,
    tip: 'Det lindrar skadan, men kostar politisk makt.', cost: { pp: 2 + grade * 2 }, ...soft });
  // 3. pengar: köp tystnad / plåstra om
  choices.push({ text: target === 'image' ? 'Betala en pr-byrå för att vända bilden' : target === 'land' ? 'Skicka in krisstöd till departementet' : `Ge ${f('{n}')} hjälp och stöd`,
    tip: 'Pengarna tar bort det mesta av skadan.', cost: { money: 30 * grade }, minHumor: target === 'self' ? 25 : 5, ...(target === 'self' ? { minLojal: 6 } : {}) });
  // 4. ledigt eller sparken
  if (t.kind === 'sab' || grade >= 2) {
    choices.push({ text: `Sparka ${f('{n}')}`, tip: 'Ministern försvinner. Några tycker att det var rätt, andra blir oroliga.',
      minAvgang: true, temp: { approval: target === 'image' ? -1 : 1, stability: -1 } });
  }
  if (t.kind !== 'sab') {
    choices.push({ text: `Ge ${f('{n}')} två veckor ledigt`, tip: 'Departementet står still under tiden, men ministern kommer tillbaka på bättre humör.',
      minLedig: 14, minHumor: 30, temp: target === 'land' ? { stability: -1 } : { approval: -1 } });
  }
  for (const ch of choices) { if (!ch.rel) delete ch.rel; ch.text = f(ch.text); }
  return {
    id: `mf_${t.kind}_${t.mood || 'x'}`, icon, title: f(title), text: f(text), target, fallout: true, choices,
  };
}
