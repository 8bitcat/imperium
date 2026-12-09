// IMPERIUM V5 — STRAFFEN (Carl 12-05): «för brott, ska du nu kunna bestämma vilket straff 10-20 brott
// ska få, dina lagar om brott ska påverka vilket straff du kan ge ut, och hur långt.»
//
// Fliken BROTT i NATION får underfliken ⚖️ STRAFFEN: 19 brott (CRIMES) där spelaren väljer straffet —
// böter, villkorlig dom/fotboja, samhällstjänst, fängelse med längd i år, livstid och dödsstraff, och
// dessutom de hårda straff som bara vissa lagar öppnar: straffarbete, spöstraff, utvisning, förvisning
// och straff mot hela familjen (TYPES).
//
// GRUNDREGEL (som budgeten): allt räknas mot landets STARTLÄGE. Startstraffen är landets verkliga nivå
// (Sverige som mall, skalad efter hur många landet har i fängelse, med några egna undantag: Norge 21 år
// för mord, Portugal 25 …). Står ett straff kvar där det började ändrar det ingenting.
//
// LAGARNA ÄR RAMEN (frameOf): strafflagen (punishments) sätter längsta fängelsetiden per brottsklass
// (lindriga, medelsvåra, grova), om livstid finns och ibland ett minsta straff. Dödsstraffslagen
// (death_penalty) bestämmer om döden får dömas ut och för vilka brott (DP_TIER: undantagsfall bara
// terror och landsförräderi, balanced mord, in use också våldtäkt och narkotikasmuggling …). De hårda
// straffen kräver en egen lag (GATES). Ändras en lag så att ett straff blir olagligt kläms det in i den
// nya ramen (legalize) och spelaren får veta det. Som i budgeten räknas straffets effekt mot startstraffet
// KLÄMT i lagens ram, så lagens egna effekter räknas en gång och straffet bara för det du drar förbi.
//
// VERKAN (sentEffects): ett strängare straff avskräcker — brottet sjunker med avtagande avkastning
// (exp(-el × g(ΔS)) där ΔS = skillnaden i stränghet), ett mildare straff gör att brottet stiger. Fler
// sitter inne längre: Fångar, Fulla fängelser och Strafftid stiger, och fängelserna kostar pengar varje
// dag. Kriminalvården (rehabilitation) avgör om fängelset botar eller lär ut brott (återfallen), och
// rättegångslagen (trials) hur fort det slår igenom. Nationsvärdena får frihet/statsmakt/trygghet och
// dödsstraff, spöstraff och familjestraff kostar stöd hos frihetliga ideologier (ctx.auth) och fördöms
// av omvärlden (sentShame → naturalRelTo i main.js).
//
// Ren logik, data och fliken — main.js håller tillståndet (state.solo.sentencing) och kopplar in det.
import { IND, fmtInd } from './statistics.js';
import { money } from './real.js';
import { STATS } from './stats.js';
import { LAWS } from './laws.js';
import { GRIEV_KINDS, YEAR_DAYS, LAW_SV } from './realism.js';

export const SENT_V = 3;   // 2: avrättningsmetoderna, rädslan, fem nya straff och åtta nya brott (V5.28) · 3: STRAFFEN V3 (V5.31)
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fin = (v) => Number.isFinite(v);
const ln1 = (y) => Math.log(1 + Math.max(0, y));

// ---------- längderna (år) som reglaget stannar på ----------
export const YEARS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 21, 22, 25, 30, 35, 40];
const snapY = (y) => YEARS.reduce((b, x) => (Math.abs(x - y) < Math.abs(b - y) ? x : b), YEARS[0]);

// ---------- straffen ----------
// sev = stränghet (avskräckningen räknas på skillnaden), yrs = år bakom galler per dom (fångarna),
// cost = vad ett fångår kostar mot ett vanligt fängelse, len = har en längd i år, shame = omvärldens fördömande
// V5.31 STRAFFEN V3 (Carl 12-09: «utöka straffen ännu mer … vilka straff du kan ge, för både dödstraffet men
// också annat»): nio nya straffarter och nya fält —
//   short   kort namn i ramtexten · maxCls = svåraste brottsklassen straffet får ges för (0 lindrigt, 1 medelsvårt)
//   care    statens kostnad per dom utanför fängelset (övervakning, vård, behandling) i fångår
//   rev     vad staten tar in per dom (böter, konfiskering) i fångår
//   rec     återfall (+ fler, − färre) · civ = demokratiindexets fri- och rättigheter per brott (demo_civ)
//   mulAll  statistikmått som rör sig när straffet tar över brotten (andelen av alla domar)
//   reg     REGIMEN: straffet kräver ett ofritt land — demokratiindex högst reg.demo ELLER en ideologi vars
//           auktoritära axel är minst reg.auth (utöver lagarna i GATES)
// Ordningen är listans i fliken: från det mildaste till det strängaste.
const prisonSev = (y) => 2.4 + 2.2 * ln1(y);
export const TYPES = {
  warn: { name: 'VARNING', short: 'VARNING', icon: '\u{261D}\u{FE0F}', sev: () => 0.4, yrs: () => 0, cost: 1, maxCls: 0, rec: 0.6,
    desc: 'Åklagaren nöjer sig med en varning och en anteckning i registret. Gratis för staten — och nästan ingen avskräckning.' },
  fine: { name: 'DAGSBÖTER', short: 'BÖTER', icon: '\u{1F4B5}', sev: () => 1, yrs: () => 0.02, cost: 1, rev: 0.03, desc: 'Dagsböter efter inkomst. Billigt för staten, men avskräcker bara den som har något att förlora.' },
  finehi: { name: 'HÖGA BÖTER EFTER INKOMST', short: 'HÖGA BÖTER', icon: '\u{1F9FE}', sev: () => 1.8, yrs: () => 0.01, cost: 1, rev: 0.12, maxCls: 1, rec: -0.3,
    desc: 'Böterna räknas på inkomst och förmögenhet — en miljonär kan få betala som för en villa. Statskassan tjänar, de rika gnisslar.' },
  cond: { name: 'VILLKORLIG DOM', short: 'VILLKORLIG', icon: '\u{231A}', sev: () => 1.6, yrs: () => 0.05, cost: 1, desc: 'Den dömde går hem med en prövotid. Ett nytt brott och det gamla straffet läggs till.' },
  tag: { name: 'FOTBOJA', short: 'FOTBOJA', icon: '\u{1F4E1}', sev: () => 1.9, yrs: () => 0.02, cost: 1, care: 0.08, maxCls: 1, rec: -0.8,
    desc: 'Straffet avtjänas hemma med en elektronisk fotboja. Den dömde kan jobba kvar — men övervakningen kostar, och den kan hackas.' },
  comm: { name: 'SAMHÄLLSTJÄNST', short: 'SAMHÄLLSTJÄNST', icon: '\u{1F9F9}', sev: () => 2, yrs: () => 0.04, cost: 1, care: 0.02, rec: -0.6, desc: 'Obetalt arbete för det allmänna: parker, klotter, äldreboenden. Färre återfall än fängelse.' },
  youth: { name: 'UNGDOMSVÅRD', short: 'UNGDOMSVÅRD', icon: '\u{1F9D2}', sev: () => 1.8, yrs: () => 0.1, cost: 1, care: 0.6, rec: -2.5, mulAll: { youthcrime: 0.7, gangrecruit: 0.85 },
    desc: 'Unga lagöverträdare får behandling, skola och en kontaktperson i stället för fängelse. Dyrt — men få kommer tillbaka.' },
  treat: { name: 'BEHANDLING FÖR MISSBRUK', short: 'BEHANDLING', icon: '\u{1FA7A}', sev: () => 1.5, yrs: () => 0.05, cost: 1, care: 0.4, maxCls: 1, rec: -3, mulAll: { druguse: 0.75, drugdeaths: 0.8, dui: 0.85, drugdriving: 0.85 },
    desc: 'Domen blir ett behandlingsprogram. Sköter den dömde sig slipper han fängelset — beroendet var ju orsaken.' },
  house: { name: 'HUSARREST', short: 'HUSARREST', icon: '\u{1F3E0}', sev: () => 2.3, yrs: () => 0.03, cost: 1, care: 0.03, desc: 'Den dömde får inte lämna hemmet på månader. Billigt, men grannarna vet.' },
  shamelist: { name: 'OFFENTLIG SKAMLISTA', short: 'SKAMLISTA', icon: '\u{1F4CB}', sev: () => 2.2, yrs: () => 0, cost: 1, care: 0.005, rec: 1, shame: 0.3, civ: -0.01,
    desc: 'Namn, bild och brott läggs ut i ett register som alla kan söka i. Grannarna vet — och arbetsgivarna också.' },
  rights: { name: 'INDRAGNA MEDBORGERLIGA RÄTTIGHETER', short: 'INDRAGNA RÄTTIGHETER', icon: '\u{1F6B7}', sev: () => 2.6, yrs: () => 0, cost: 1, harsh: true, shame: 0.6, rec: 0.4, civ: -0.06, reg: { demo: 8.5, auth: 45 },
    desc: 'Den dömde förlorar rösträtten, passet och rätten till offentliga uppdrag i flera år. Det märks inte — förrän det är val.' },
  pillory: { name: 'SKAMSTRAFF PÅ TORGET', short: 'SKAMSTRAFF', icon: '\u{1F4F8}', sev: () => 2.8, yrs: () => 0.01, cost: 1, harsh: true, shame: 1.2, civ: -0.04, reg: { demo: 6.5, auth: 55 },
    desc: 'Namn, bild och brott sätts upp på torget och i tidningen. Hela staden ser — och glömmer aldrig.' },
  psych: { name: 'RÄTTSPSYKIATRISK VÅRD', short: 'RÄTTSPSYKIATRI', icon: '\u{1F9E0}', sev: () => 4, yrs: () => 3, cost: 3, rec: -3,
    desc: 'Sluten vård tills läkarna säger att faran är över. Dyrt — men den som är sjuk blir frisk i stället för farligare.' },
  confisc: { name: 'KONFISKERING AV ALLT', short: 'KONFISKERING', icon: '\u{1F4B8}', sev: () => 4.5, yrs: () => 0, cost: 1, rev: 0.4, harsh: true, shame: 0.8, civ: -0.02,
    desc: 'Hus, bil, konton och företag tas av staten. Gängen hatar det mer än fängelse — och statskassan växer.' },
  prison: { name: 'FÄNGELSE', short: 'FÄNGELSE', icon: '\u{26D3}\u{FE0F}', len: true, sev: prisonSev, yrs: (y) => y * 0.67, cost: 1, desc: 'Den dömde sitter inne — oftast två tredjedelar av straffet, sedan villkorlig frigivning.' },
  deport: { name: 'FÄNGELSE + UTVISNING', short: 'FÄNGELSE + UTVISNING', icon: '\u{2708}\u{FE0F}', len: true, sev: (y, c) => prisonSev(y) + 0.3 + 0.03 * (c?.migrants || 10), yrs: (y) => y * 0.6, cost: 0.9, harsh: true,
    desc: 'Utländska medborgare sitter av straffet och utvisas sedan, med förbud att komma tillbaka.' },
  banish: { name: 'UTVISNING UTAN FÄNGELSE', short: 'UTVISNING', icon: '\u{1F6C2}', sev: (y, c) => 3 + 0.03 * (c?.migrants || 10), yrs: () => 0.01, cost: 1, harsh: true, shame: 0.5,
    desc: 'Utländska medborgare sätts direkt på ett plan hem, utan att sitta av något straff här. Billigt — men familjer splittras.' },
  labor: { name: 'STRAFFARBETE', short: 'STRAFFARBETE', icon: '\u{26CF}\u{FE0F}', len: true, sev: (y) => prisonSev(y) + 1, yrs: (y) => y * 0.85, cost: 0.3, harsh: true, shame: 2, civ: -0.08, reg: { demo: 6.5, auth: 55 },
    desc: 'Fångarna arbetar under bevakning i gruvor, skogar och på byggen. Fängelset betalar nästan sig självt — omvärlden ser det annorlunda.' },
  camp: { name: 'ARBETSLÄGER', short: 'ARBETSLÄGER', icon: '\u{1F3ED}', len: true, sev: (y) => prisonSev(y) + 1.4, yrs: (y) => y * 0.9, cost: 0.25, harsh: true, shame: 4, rec: 2, civ: -0.15, reg: { demo: 4, auth: 70 },
    desc: 'Avlägsna läger där fångarna arbetar för staten i åratal. Exportvarorna blir billiga — och omvärlden slutar köpa dem.' },
  reedu: { name: 'OMSKOLNINGSLÄGER', short: 'OMSKOLNINGSLÄGER', icon: '\u{1F3DA}\u{FE0F}', len: true, sev: (y) => prisonSev(y) + 1.6, yrs: (y) => y * 0.9, cost: 0.6, harsh: true, shame: 5, civ: -0.2, reg: { demo: 4, auth: 70 },
    desc: 'Läger där fångarna lär sig ledarens tankar utantill. Få kommer ut som samma människor.' },
  corporal: { name: 'SPÖSTRAFF', short: 'SPÖSTRAFF', icon: '\u{1FAB5}', sev: () => 5.2, yrs: () => 0.05, cost: 1, harsh: true, shame: 3, civ: -0.06, reg: { demo: 6.5, auth: 55 },
    desc: 'Prygel inför vittnen, som i Singapore. Kostar nästan ingenting — utom anseendet.' },
  exile: { name: 'FÖRVISNING', short: 'FÖRVISNING', icon: '\u{1F3D4}\u{FE0F}', sev: () => 6.5, yrs: () => 0, cost: 1, harsh: true, shame: 2, civ: -0.08, reg: { demo: 6.5, auth: 55 },
    desc: 'Den dömde förvisas till en avlägsen ort eller ut ur landet och får aldrig återvända.' },
  life: { name: 'LIVSTID', short: 'LIVSTID', icon: '\u{1F512}', sev: () => 11, yrs: () => 16, cost: 1.1, desc: 'Livstids fängelse. I praktiken 16–25 år innan en domstol kan tidsbestämma straffet.' },
  kin: { name: 'STRAFF MOT HELA FAMILJEN', short: 'FAMILJESTRAFF', icon: '\u{1F46A}', len: true, sev: (y) => prisonSev(y) + 2.5, yrs: (y) => y * 0.67 * 2.2, cost: 1, harsh: true, shame: 6, civ: -0.25, reg: { demo: 3, auth: 75 },
    desc: 'Föräldrar, syskon och barn straffas med den dömde. Skräcken avskräcker — och hela familjer går förlorade.' },
  death: { name: 'DÖDSSTRAFF', short: 'DÖDSSTRAFF', icon: '\u{1F480}', sev: () => 13, yrs: () => 1.5, cost: 2.5, harsh: true, shame: 4, civ: -0.05,
    desc: 'Avrättning efter dom. Åren i dödscell och överklagandena gör det dyrare än man tror.' },
};
export const TYPE_IDS = Object.keys(TYPES);
const LEN = (t) => !!TYPES[t]?.len;
// V5.31 REGIMEN: demokratiindex (ctx.demo, 0–10) och ideologins auktoritära axel (ctx.auth, 0–100)
const demoOf = (ctx) => (fin(ctx?.demo) ? ctx.demo : 5);
const authOf = (ctx) => (fin(ctx?.auth) ? ctx.auth : 40);
export const regOk = (R, ctx) => !R || demoOf(ctx) <= R.demo + 1e-9 || authOf(ctx) >= R.auth;
const regWhy = (R) => `KRÄVER ETT OFRIARE STYRE: DEMOKRATIINDEX HÖGST ${String(R.demo).replace('.', ',')} ELLER EN AUKTORITÄR IDEOLOGI (${R.auth}+)`;

// ---------- V5.28: hur dödsstraffet verkställs (Carl 12-08: «om det är humant är det bättre men är det
// grovt och helt enkelt "hell no" ska det kunna ge många händelser») ----------
// hum = hur humant (4 humant … 0 «hell no») · sev = extra stränghet · shame = omvärldens fördömande × ·
// cost = kostnaden × · fear = hur rädd folket blir · tier = dödsstraffslagens steg som krävs · pub = offentligt ·
// secret = ingen vet · hell = «hell no»
export const METHODS = {
  injection: { name: 'DÖDLIG INJEKTION', short: 'INJEKTION', icon: '\u{1F489}', hum: 4, sev: 0, shame: 0.7, cost: 1.3, fear: 0.5, tier: 0,
    desc: 'Den mest humana vägen — i den mån en avrättning kan vara det. Dyr, och läkemedelsbolagen vägrar ofta sälja.' },
  gas: { name: 'KVÄVGAS UNDER NARKOS', short: 'KVÄVGAS', icon: '\u{1F4A4}', hum: 3, sev: 0.1, shame: 0.85, cost: 1.1, fear: 0.8, tier: 0,
    desc: 'Den dömde sövs först. Kritiker säger att metoden inte är prövad — förespråkare att den är fridfull.' },
  firing: { name: 'ARKEBUSERING', short: 'ARKEBUSERING', icon: '\u{1F3AF}', hum: 2, sev: 0.3, shame: 1, cost: 0.9, fear: 1.5, tier: 0,
    desc: 'Snabbt och gammalt. Militärt — och det märks i hur folket pratar om staten.' },
  hanging: { name: 'HÄNGNING', short: 'HÄNGNING', icon: '\u{1FAA2}', hum: 2, sev: 0.5, shame: 1.2, cost: 0.8, fear: 2, tier: 0,
    desc: 'Den vanligaste metoden i världen. Billig, och omvärlden tycker illa om den.' },
  chair: { name: 'ELEKTRISKA STOLEN', short: 'ELSTOLEN', icon: '\u{26A1}', hum: 1, sev: 0.6, shame: 1.4, cost: 1.2, fear: 2.5, tier: 0,
    desc: 'En gammal amerikansk uppfinning som nästan alla övergett. Den har gått fel förut.' },
  behead: { name: 'HALSHUGGNING', short: 'HALSHUGGNING', icon: '\u{2694}\u{FE0F}', hum: 1, sev: 1.2, shame: 1.8, cost: 0.8, fear: 4, tier: 3,
    desc: 'Som för flera hundra år sedan. Ett budskap till alla som tänker bryta mot lagen.' },
  public: { name: 'OFFENTLIG AVRÄTTNING PÅ TORGET', short: 'PÅ TORGET', icon: '\u{1F3DB}\u{FE0F}', hum: 0, sev: 2, shame: 2.5, cost: 0.8, fear: 8, tier: 3, pub: true, hell: true,
    desc: 'Mitt på stora torget, inför alla. Skolorna stängs den dagen. Ingen i landet slipper se.' },
  stoning: { name: 'STENING', short: 'STENING', icon: '\u{1FAA8}', hum: 0, sev: 2.2, shame: 3, cost: 0.6, fear: 8.5, tier: 4, pub: true, hell: true,
    desc: 'Folket själva tvingas delta. Omvärlden ser det som något ur medeltiden.' },
  arena: { name: 'PÅ ARENAN — DIREKTSÄNT I TV', short: 'ARENAN I TV', icon: '\u{1F4FA}', hum: 0, sev: 2.5, shame: 3.2, cost: 1.5, fear: 10, tier: 4, pub: true, hell: true,
    desc: 'Arenan är full och tv sänder i alla kanaler. En show för att visa vem som bestämmer.' },
  vanish: { name: 'DE DÖMDA FÖRSVINNER', short: 'FÖRSVINNER', icon: '\u{1F311}', hum: 0, sev: 1.8, shame: 2.2, cost: 0.5, fear: 12, tier: 5, secret: true, hell: true,
    desc: 'Ingen dom offentliggörs, ingen kropp lämnas tillbaka. Alla vet att det händer. Ingen vet vem som står på tur.' },
  // V5.31: tre nya — uppskovet (Kinas «dödsdom med två års uppskov»), fältståndsrätten och massavrättningarna.
  // need = lagar där ett av valen räcker (utöver tier) · reg = regimen (se TYPES)
  reprieve: { name: 'DÖDSDOM MED TVÅ ÅRS UPPSKOV', short: 'MED UPPSKOV', icon: '\u{23F3}', hum: 4, sev: -3, shame: 0.5, cost: 1.6, fear: 0.3, tier: 0,
    desc: 'Domen verkställs bara om den dömde begår nya brott under två år. Nästan alla får livstid i stället — men ordet döden står kvar i domen.' },
  fieldcourt: { name: 'FÄLTSTÅNGSRÄTT', short: 'FÄLTSTÅNGSRÄTT', icon: '\u{1FA96}', hum: 1, sev: 1, shame: 2, cost: 0.4, fear: 5, tier: 4, need: [['trials', ['quick', 'tribunals', 'notrial', 'showtrials']]],
    desc: 'En militärdomstol dömer samma dag och domen verkställs genast. Ingen överklagan, inga advokater, inga andra chanser.' },
  mass: { name: 'MASSAVRÄTTNINGAR', short: 'MASSAVRÄTTNINGAR', icon: '\u{2620}\u{FE0F}', hum: 0, sev: 2.4, shame: 3.5, cost: 0.4, fear: 11, tier: 5, pub: true, hell: true, reg: { demo: 3, auth: 80 },
    desc: 'Domarna samlas ihop och verkställs många åt gången, och staten berättar om det i nyheterna. Ett budskap som ingen i landet missar.' },
};
// V5.31: de grymmaste metoderna kräver också ett ofritt styre (REGIMEN, som de hårda straffen)
for (const m of ['public', 'stoning', 'arena', 'vanish']) METHODS[m].reg ||= { demo: 5, auth: 60 };
export const METHOD_IDS = Object.keys(METHODS);
// hur landet avrättar när partiet börjar (de som har dödsstraff)
const START_METHOD = { 840: 'injection', 156: 'injection', 704: 'injection', 682: 'behead', 364: 'hanging', 392: 'hanging', 702: 'hanging',
  408: 'firing', 784: 'firing', 360: 'firing', 887: 'firing', 158: 'hanging', 818: 'hanging', 50: 'hanging', 586: 'hanging', 356: 'hanging',
  760: 'hanging', 368: 'hanging', 434: 'firing', 729: 'hanging', 414: 'hanging', 400: 'hanging', 634: 'firing', 48: 'firing', 512: 'firing' };
export const startMethod = (home) => START_METHOD[Number(home)] || 'hanging';
// en metod är tillåten om dödsstraffslagen når dess steg (de dömda som försvinner: också hemlig polis),
// V5.31: om dess lagkrav (need) är uppfyllt och regimen räcker (reg, ctx = { demo, auth })
const methodLaw = (m, laws) => {
  const M = METHODS[m];
  const D = DP[laws?.death_penalty] || DP.notinuse;
  return (D.tier >= M.tier || (m === 'vanish' && laws?.policing === 'secretpolice')) && (!M.need || M.need.some(([cat, ids]) => ids.includes(laws?.[cat])));
};
export function methodOk(m, laws, ctx) {
  return !!METHODS[m] && methodLaw(m, laws) && regOk(METHODS[m].reg, ctx);
}
const methodWhy = (m, laws) => {
  const M = METHODS[m];
  if (methodLaw(m, laws)) return regWhy(M.reg);
  const tierTxt = M.tier >= 5 ? 'MAJORITY / SUMMARY' : M.tier >= 4 ? 'HIGHLY IN USE ELLER HÅRDARE' : M.tier >= 3 ? 'IN USE ELLER HÅRDARE' : '';
  return `KRÄVER ${tierTxt ? `DÖDSSTRAFFET: ${tierTxt}` : ''}${m === 'vanish' ? ' \u{2014} ELLER HEMLIG POLIS' : ''}${M.need ? `${tierTxt ? ' \u{2014} OCH ' : ''}${M.need.map(([cat, ids]) => needText(cat, ids)).join(' ELLER ')}` : ''}`;
};
// närmaste tillåtna metod i humanitet (mildare först)
function fitMethod(m, laws, ctx) {
  if (methodOk(m, laws, ctx)) return m;
  const h = METHODS[m]?.hum ?? 4;
  const ok = METHOD_IDS.filter((x) => methodOk(x, laws, ctx));
  return ok.sort((a, b) => (Math.abs(METHODS[a].hum - h) - Math.abs(METHODS[b].hum - h)) || (METHODS[b].hum - METHODS[a].hum))[0] || 'injection';
}

// ---------- brotten ----------
// cls: 0 lindrigt, 1 medelsvårt, 2 grovt (strafflagens ramar) · dp: vilket steg i dödsstraffslagen som krävs
// ind: statistikmåtten brottet drar i (vikt) — det första visas · el: hur mycket straffet avskräcker
// vol: domar per år (relativt, Sverige ungefär) · vis: hur mycket folket märker straffet · se: Sveriges straff
// V5.31 STRAFFEN V3: 43 brott i åtta grupper (grp, GROUPS). Nya fält:
//   natw / addw  nationsvärden / statistikmått som följer brottet: värdet när brottet fördubblas (× (m − 1))
//   sevw         statistikmått per steg strängare straff (spioneri, falska nyheter: pressfriheten …)
//   on(L, ctx)   brottet finns bara under vissa lagar eller ett visst styre (onWhy säger vad som krävs).
//                Är det inte ett brott räknas straffet inte alls.
export const GROUPS = {
  vald: 'VÅLD', stold: 'STÖLD & SKADEGÖRELSE', org: 'NARKOTIKA, VAPEN & GÄNG', eko: 'EKOBROTT & BEDRÄGERI',
  nat: 'NÄTET', trafik: 'TRAFIKEN', natur: 'MILJÖ & DJUR', stat: 'STATEN & POLITIKEN',
};
const FAKE_SPEECH = ['fakenews', 'lesemajeste', 'foreignagent', 'criminalized', 'harmony', 'reeducation'];
const FAKE_PRESS = ['licensed', 'state', 'censorboard', 'highstate', 'propaganda', 'typewriters', 'jamming'];
const DRUGS_LEGAL = ['freesupply', 'freemarket', 'legal', 'softlegal', 'decriminalized'];
export const CRIMES = {
  // ---- VÅLD ----
  murder: { name: 'MORD', icon: '\u{1F52A}', grp: 'vald', cls: 2, dp: 2, ind: { homicide: 1, gangmurders: 0.3 }, el: 0.05, vol: 0.15, vis: 1.2, se: ['life'],
    desc: 'Uppsåtligt dödande. Brott i stundens hetta avskräcks dåligt — men alla ser vad staten tycker att ett liv är värt.' },
  rape: { name: 'VÅLDTÄKT & SEXUALBROTT', icon: '\u{1F6AB}', grp: 'vald', cls: 2, dp: 3, ind: { sexcrime: 1 }, el: 0.05, vol: 1.2, vis: 1, se: ['prison', 4],
    desc: 'Våldtäkt och grova sexualbrott. Sverige har höjt minimistraffet för våldtäkt till tre år.' },
  assault: { name: 'GROV MISSHANDEL', icon: '\u{1F44A}', grp: 'vald', cls: 1, dp: 5, ind: { assault: 1, knifecrime: 0.7, threats: 0.4 }, el: 0.06, vol: 4, vis: 0.8, se: ['prison', 1.5],
    desc: 'Våld som ger svåra skador, ofta med kniv.' },
  domviolence: { name: 'VÅLD I NÄRA RELATION', icon: '\u{1F3DA}\u{FE0F}', grp: 'vald', cls: 1, dp: 5, ind: { domviolence: 1, honorcrime: 0.4 }, el: 0.06, vol: 4, vis: 0.8, se: ['prison', 1],
    desc: 'Misshandel, hot och kontroll i hemmet — mot en partner, ett barn eller en släkting. Mörkertalet är stort.' },
  childabuse: { name: 'BROTT MOT BARN', icon: '\u{1F9F8}', grp: 'vald', cls: 2, dp: 3, ind: { childabuse: 1 }, el: 0.05, vol: 0.6, vis: 1.2, se: ['prison', 3],
    desc: 'De brott som väcker mest ilska av alla. Folket kräver alltid hårdare straff.' },
  robbery: { name: 'RÅN', icon: '\u{1F4B0}', grp: 'vald', cls: 1, dp: 4, ind: { robbery: 1 }, el: 0.09, vol: 1.5, vis: 0.8, se: ['prison', 2],
    desc: 'Stöld med våld eller hot — butiker, värdetransporter och unga som rånas på mobilen.' },
  stalking: { name: 'OFREDANDE & STALKING', icon: '\u{1F441}\u{FE0F}', grp: 'vald', cls: 0, dp: 5, ind: { stalking: 1, harass: 0.6 }, el: 0.1, vol: 3, vis: 0.5, se: ['cond'],
    desc: 'Att förfölja, hota och trakassera någon — i trappuppgången eller på nätet.' },
  bluelight: { name: 'VÅLD MOT BLÅLJUSPERSONAL', icon: '\u{1F6A8}', grp: 'vald', cls: 1, dp: 4, ind: { bluelight: 1 }, el: 0.09, vol: 0.8, vis: 0.9, se: ['prison', 0.5],
    natw: { statepower: -1.5 }, desc: 'Poliser, ambulanssjukvårdare och brandmän som hotas eller angrips i tjänsten.' },
  // ---- STÖLD & SKADEGÖRELSE ----
  burglary: { name: 'INBROTT', icon: '\u{1F3E0}', grp: 'stold', cls: 0, dp: 5, ind: { burglary: 1, cargotheft: 0.4, sitetheft: 0.4, boattheft: 0.3 }, el: 0.12, vol: 4, vis: 0.6, se: ['prison', 0.5],
    desc: 'Inbrott i hem, sommarstugor, förråd och på byggen.' },
  theft: { name: 'STÖLD', icon: '\u{1F6B2}', grp: 'stold', cls: 0, dp: 5, ind: { theft: 1, pickpocket: 0.8, cartheft: 0.6, biketheft: 0.6, carbreakin: 0.6, metaltheft: 0.4, fencing: 0.4 }, el: 0.1, vol: 22, vis: 0.6, se: ['fine'],
    desc: 'Stöld, fickstölder, cykel- och bilstölder — de vanligaste brotten av alla.' },
  shoplift: { name: 'SNATTERI', icon: '\u{1F6D2}', grp: 'stold', cls: 0, dp: 5, ind: { shoplift: 1, pickpocket: 0.2 }, el: 0.12, vol: 12, vis: 0.4, se: ['fine'],
    desc: 'En chokladkaka, en mascara, en flaska schampo. Butikerna lägger stölderna på priserna.' },
  vandalism: { name: 'KLOTTER & SKADEGÖRELSE', icon: '\u{1F3A8}', grp: 'stold', cls: 0, dp: 5, ind: { vandalism: 1, graffiti: 1 }, el: 0.1, vol: 8, vis: 0.4, se: ['fine'],
    desc: 'Klotter, krossade rutor och sönderslagna busskurer.' },
  arson: { name: 'ANLAGD BRAND', icon: '\u{1F9EF}', grp: 'stold', cls: 1, dp: 4, ind: { arson: 1 }, el: 0.08, vol: 1.2, vis: 0.6, se: ['prison', 2],
    desc: 'Bilbränder, skolbränder och bränder i trapphus. Ofta unga gärningsmän — och ibland en försäkring som lockar.' },
  // ---- NARKOTIKA, VAPEN & GÄNG ----
  drugposs: { name: 'NARKOTIKA — INNEHAV & BRUK', icon: '\u{1F48A}', grp: 'org', cls: 0, dp: 5, ind: { druguse: 0.5, drugcrime: 0.4, dopingcrime: 0.3 }, el: 0.06, vol: 20, vis: 0.6, se: ['fine'],
    on: (L) => !DRUGS_LEGAL.includes(L.drugs), onWhy: 'NARKOTIKAPOLITIKEN TILLÅTER BRUKET \u{2014} KRÄVER EN STRÄNGARE NARKOTIKALAG',
    desc: 'Eget bruk och små mängder. Hårda straff skrämmer en del — beroendet bryr sig sällan.' },
  drugtraffic: { name: 'NARKOTIKASMUGGLING & LANGNING', icon: '\u{1F4E6}', grp: 'org', cls: 2, dp: 3, ind: { drugcrime: 0.8, smuggling: 0.5, drugdeaths: 0.4 }, el: 0.07, vol: 2, vis: 0.8, se: ['prison', 4],
    desc: 'Smuggling och försäljning. Gängen lever på det — och har alltid nya springpojkar.' },
  weapons: { name: 'VAPENBROTT & SKJUTNINGAR', icon: '\u{1F52B}', grp: 'org', cls: 1, dp: 4, ind: { weapons: 1, shootings: 1, bombings: 0.7, armssmuggling: 0.6 }, el: 0.08, vol: 2, vis: 0.8, se: ['prison', 3],
    desc: 'Illegala vapen, skjutningar och sprängningar.' },
  gangs: { name: 'GÄNGBROTT & ORGANISERAD BROTTSLIGHET', icon: '\u{1F578}\u{FE0F}', grp: 'org', cls: 2, dp: 4, ind: { gangs: 1, extortion: 0.8, racket: 0.8, contractviolence: 0.8, gangrecruit: 0.6, witnessintim: 0.6 }, el: 0.07, vol: 1.5, vis: 0.8, se: ['prison', 4],
    desc: 'Utpressning, beställt våld, vittneshot och att leda en kriminell organisation.' },
  humansmuggling: { name: 'MÄNNISKOSMUGGLING', icon: '\u{1F6A2}', grp: 'org', cls: 2, dp: 4, ind: { humansmuggling: 1 }, el: 0.09, vol: 0.2, vis: 0.5, se: ['prison', 3],
    desc: 'Att ta betalt för att föra människor olagligt över gränsen, ofta i livsfarliga båtar och lastbilar.' },
  trafficking: { name: 'MÄNNISKOHANDEL', icon: '\u{26D3}\u{FE0F}', grp: 'org', cls: 2, dp: 3, ind: { trafficking: 1, kidnapping: 0.3 }, el: 0.08, vol: 0.15, vis: 0.7, se: ['prison', 4],
    desc: 'Människor som säljs vidare och tvingas arbeta utan lön. Offren vågar sällan vittna.' },
  smuggle: { name: 'SMUGGLING AV SPRIT, TOBAK & VAROR', icon: '\u{1F6AC}', grp: 'org', cls: 1, dp: 4, ind: { smuggling: 0.7, counterfeit: 0.4 }, el: 0.1, vol: 1, vis: 0.4, se: ['prison', 0.5],
    desc: 'Lastbilar med cigaretter, sprit och förfalskade märkesvaror förbi tullen.' },
  // ---- EKOBROTT & BEDRÄGERI ----
  fraud: { name: 'BEDRÄGERI', icon: '\u{260E}\u{FE0F}', grp: 'eko', cls: 0, dp: 5, ind: { fraud: 1, cybercrime: 0.6, cardfraud: 0.6, idtheft: 0.5, insurancefraud: 0.5, romancefraud: 0.5 }, el: 0.12, vol: 8, vis: 0.4, se: ['cond'],
    desc: 'Falska fakturor, kortbedrägerier och kärleksbedragare på nätet. Kalkylerande brott — straffet räknas in.' },
  elderfraud: { name: 'BEDRÄGERI MOT ÄLDRE', icon: '\u{1F475}', grp: 'eko', cls: 1, dp: 5, ind: { elderfraud: 1, romancefraud: 0.2 }, el: 0.11, vol: 2, vis: 0.8, se: ['prison', 1],
    desc: 'Falska bankmän som ringer och lurar pensionärer på hela sparkapitalet. Folket vill se dem straffas hårt.' },
  corruption: { name: 'MUTOR & KORRUPTION HOS TJÄNSTEMÄN', icon: '\u{1F91D}', grp: 'eko', cls: 1, dp: 4, ind: { bribecases: 1, bribery: 0.6, embezzle: 0.6, firmbribe: 0.5, policecorrupt: 0.4 }, el: 0.14, vol: 0.3, vis: 0.6, se: ['cond'],
    natw: { corruption: 2 }, desc: 'Mutor, bestickning och förskingring hos tjänstemän, poliser och i statliga bolag.' },
  taxcrime: { name: 'SKATTEBROTT', icon: '\u{1F9FE}', grp: 'eko', cls: 1, dp: 5, ind: { taxcrime: 1, taxevasion: 0.6, bookkeeping: 0.5 }, el: 0.14, vol: 1.5, vis: 0.4, se: ['prison', 1],
    desc: 'Falska avdrag, gömda konton och bokföring som inte stämmer.' },
  laundering: { name: 'PENNINGTVÄTT', icon: '\u{1F9FC}', grp: 'eko', cls: 1, dp: 4, ind: { moneylaundering: 1, shadow: 0.2 }, el: 0.13, vol: 0.8, vis: 0.3, se: ['prison', 1],
    desc: 'Gängens pengar tvättas genom kassor, växlingskontor och fastigheter tills ingen kan se var de kom ifrån.' },
  welfare: { name: 'BIDRAGSFUSK', icon: '\u{1F4C4}', grp: 'eko', cls: 0, dp: 5, ind: { welfarefraud: 1 }, el: 0.14, vol: 3, vis: 0.5, se: ['cond'],
    desc: 'Falska intyg, påhittade barn och lönebidrag till företag som inte finns.' },
  laborcrime: { name: 'SVARTARBETE & ARBETSLIVSKRIMINALITET', icon: '\u{1F477}', grp: 'eko', cls: 0, dp: 5, ind: { laborcrime: 1, shadow: 0.3 }, el: 0.14, vol: 1.5, vis: 0.3, se: ['cond'],
    desc: 'Svarta löner, utnyttjade arbetare och byggen där ingen har papper.' },
  // ---- NÄTET ----
  cyber: { name: 'DATABROTT & HACKNING', icon: '\u{1F4BB}', grp: 'nat', cls: 1, dp: 5, ind: { hacking: 1, ransomware: 1, cybercrime: 0.3 }, el: 0.12, vol: 3, vis: 0.4, se: ['prison', 1],
    desc: 'Intrång, utpressningsvirus och stulna databaser. Gärningsmannen sitter ofta i ett annat land.' },
  nethate: { name: 'HOT & HAT PÅ NÄTET', icon: '\u{1F4AC}', grp: 'nat', cls: 0, dp: 5, ind: { nethate: 1, threats: 0.4, harass: 0.3 }, el: 0.1, vol: 4, vis: 0.5, se: ['fine'],
    sevw: { pressfree: -0.3 }, desc: 'Hot, trakasserier och kränkningar i kommentarsfält och sociala medier. Hårda straff tystar också debatten.' },
  hate: { name: 'HATBROTT & HETS MOT FOLKGRUPP', icon: '\u{1F4E2}', grp: 'nat', cls: 1, dp: 5, ind: { hatecrime: 1, harass: 0.3 }, el: 0.08, vol: 0.6, vis: 0.5, se: ['fine'],
    desc: 'Brott mot någon för vem den är, och hets mot folkgrupp.' },
  // ---- TRAFIKEN ----
  dui: { name: 'RATTFYLLERI', icon: '\u{1F37A}', grp: 'trafik', cls: 0, dp: 5, ind: { dui: 1, drugdriving: 0.8 }, el: 0.12, vol: 12, vis: 0.4, se: ['fine'],
    desc: 'Att köra påverkad av alkohol eller droger.' },
  speeding: { name: 'FORTKÖRNING & TRAFIKBROTT', icon: '\u{1F697}', grp: 'trafik', cls: 0, dp: 5, ind: { speeding: 1, trafficcrime: 0.6, hitrun: 0.4 }, el: 0.15, vol: 25, vis: 0.3, se: ['fine'],
    desc: 'Fortkörning, rödljus, olovlig körning och smitning. Kamerorna ser mycket — straffet avgör om folk bryr sig.' },
  // ---- MILJÖ & DJUR ----
  envcrime: { name: 'MILJÖBROTT', icon: '\u{1F332}', grp: 'natur', cls: 1, dp: 5, ind: { envcrime: 1, illegallog: 0.4 }, el: 0.13, vol: 0.5, vis: 0.4, se: ['fine'],
    desc: 'Gift i älven, olagligt avfall och skog som avverkas utan tillstånd.' },
  poaching: { name: 'TJUVJAKT', icon: '\u{1F98C}', grp: 'natur', cls: 1, dp: 5, ind: { poaching: 1 }, el: 0.12, vol: 0.3, vis: 0.5, se: ['prison', 0.5],
    desc: 'Jakt på fridlysta djur för horn, skinn och troféer. Turisterna kommer för djuren som är kvar.' },
  animal: { name: 'DJURPLÅGERI', icon: '\u{1F43E}', grp: 'natur', cls: 0, dp: 5, ind: { animalcruelty: 1 }, el: 0.1, vol: 0.4, vis: 0.6, se: ['fine'],
    desc: 'Att svälta, plåga eller överge djur. Djurvännerna följer varje dom.' },
  // ---- STATEN & POLITIKEN ----
  terror: { name: 'TERRORBROTT', icon: '\u{1F4A3}', grp: 'stat', cls: 2, dp: 1, ind: { terror: 1 }, el: 0.03, vol: 0.02, vis: 0.7, se: ['prison', 10],
    desc: 'Terrordåd, planer och finansiering. Den som är beredd att dö avskräcks sällan av ett straff.' },
  treason: { name: 'LANDSFÖRRÄDERI & UPPROR', icon: '\u{1F3DB}\u{FE0F}', grp: 'stat', cls: 2, dp: 1, ind: { riot: 0.4 }, el: 0.04, vol: 0.01, vis: 0.8, se: ['prison', 10], political: true,
    desc: 'Uppror, statskupper och — i ofria länder — att kritisera makten. Ju hårdare straff, desto fler politiska fångar.' },
  espionage: { name: 'SPIONERI', icon: '\u{1F575}\u{FE0F}', grp: 'stat', cls: 2, dp: 1, ind: {}, el: 0.04, vol: 0.01, vis: 0.6, se: ['prison', 6],
    natw: { statepower: -3, milpower: -2 }, sevw: { pressfree: -0.4 },
    desc: 'Att samla hemligheter åt en främmande makt. Hårda straff skrämmer spioner — och journalister som granskar försvaret.' },
  riot: { name: 'UPPLOPP', icon: '\u{1F525}', grp: 'stat', cls: 1, dp: 4, ind: { riot: 1, hooligan: 0.4 }, el: 0.08, vol: 0.8, vis: 0.9, se: ['prison', 1],
    desc: 'Brinnande bilar, stenkastning och kravaller på gatorna.' },
  electionfraud: { name: 'VALFUSK', icon: '\u{1F5F3}\u{FE0F}', grp: 'stat', cls: 1, dp: 4, ind: {}, el: 0.12, vol: 0.05, vis: 0.7, se: ['prison', 1],
    natw: { stability: -2, approval: -1 }, addw: { demo_el: -0.6, trustgov: -5, turnout: -3 },
    on: (L) => !['no', 'oneparty'].includes(L.elections), onWhy: 'DET FINNS INGA VAL ATT FUSKA I \u{2014} KRÄVER EN VALLAG MED VAL',
    desc: 'Köpta röster, fyllda valurnor och fusk med räkningen. Ett enda avslöjat fall får folk att tvivla på hela valet.' },
  desertion: { name: 'DESERTERING & VÄGRAN', icon: '\u{1FA96}', grp: 'stat', cls: 1, dp: 3, ind: {}, el: 0.08, vol: 0.1, vis: 0.5, se: ['prison', 0.5],
    natw: { milpower: -3, readiness: -4, manpower: -2 },
    desc: 'Soldater som lämnar förbandet och unga som vägrar mönstra. I krig blir det ett av de allvarligaste brotten.' },
  lese: { name: 'MAJESTÄTSBROTT — ATT HÅNA LEDAREN', icon: '\u{1F451}', grp: 'stat', cls: 1, dp: 3, ind: { protests: 0.6 }, el: 0.05, vol: 0.05, vis: 0.9, se: ['fine'], political: true,
    desc: 'En karikatyr, ett skämt på nätet, en buande publik. I fria länder knappt ett brott — i ofria det farligaste av alla.' },
  fakenews: { name: 'FALSKA NYHETER', icon: '\u{1F4F0}', grp: 'stat', cls: 0, dp: 4, ind: {}, el: 0.1, vol: 0.3, vis: 0.8, se: ['warn'], political: true,
    sevw: { pressfree: -1.2, mediatrust: -0.6 },
    on: (L, ctx) => FAKE_SPEECH.includes(L.speech) || FAKE_PRESS.includes(L.press) || demoOf(ctx) <= 4,
    onWhy: 'BARA UNDER AUKTORITÄRA LAGAR \u{2014} KRÄVER YTTRANDEFRIHETEN: FAKE NEWS ELLER HÅRDARE, EN STYRD PRESS ELLER DEMOKRATIINDEX HÖGST 4',
    desc: 'Att sprida «osanning» om staten. Vem som avgör vad som är sant är just frågan — straffen tystar journalister och vanligt folk.' },
};
export const CRIME_IDS = Object.keys(CRIMES);
export const crimeOn = (cid, laws, ctx) => !CRIMES[cid]?.on || !!CRIMES[cid].on(laws || {}, ctx);
const CLS_NAME = ['LINDRIGT', 'MEDELSVÅRT', 'GROVT'];

// ---------- lagarna ----------
// strafflagen: längsta fängelsetid per klass [lindrigt, medel, grovt], livstid, minsta stränghet per klass
const P2 = prisonSev(2), P4 = prisonSev(4), P1 = prisonSev(1), P6 = prisonSev(6);
export const PUN = {
  forgiveness: { max: [0, 0, 0], life: false, note: 'ALLA FÄNGELSER ÄR STÄNGDA' },
  abolition: { max: [0, 0, 4], life: false, note: 'FÄNGELSE BARA FÖR GROVA BROTT, HÖGST 4 ÅR' },
  minimal: { max: [2, 4, 10], life: false },
  restorative: { max: [1, 4, 14], life: false },
  low: { max: [2, 6, 16], life: false },
  tagging: { max: [3, 8, 20], life: true },
  balanced: { max: [4, 10, 25], life: true },
  harsh: { max: [8, 18, 40], life: true, min: [0, 1.6, P2] },
  threestrikes: { max: [10, 25, 40], life: true, lifeMid: true, min: [0, 1.6, P4] },
  veryharsh: { max: [12, 30, 40], life: true, lifeMid: true, min: [1.6, P1, P6] },
  penallabor: { max: [8, 18, 40], life: true, min: [0, 1.6, P2] },
  kinpunish: { max: [12, 30, 40], life: true, lifeMid: true, min: [1.6, P1, P6] },
};
// dödsstraffslagen: hur grova brott (dp-steg) som får dömas till döden · commuted = domarna verkställs inte
export const DP = {
  redemption: { tier: 0, cap: 10, noLife: true, note: 'INGET STRAFF ÖVER TIO ÅR' },
  nolife: { tier: 0, cap: 25, noLife: true, note: 'INGA LIVSTIDSSTRAFF, HÖGST 25 ÅR' },
  constban: { tier: 0 }, notinuse: { tier: 0 },
  moratorium: { tier: 2, commuted: true }, exceptional: { tier: 1 }, clemency: { tier: 2, commuted: true },
  balanced: { tier: 2 }, inuse: { tier: 3 }, mandatory: { tier: 3, mandatory: ['murder', 'drugtraffic'] },
  highlyinuse: { tier: 4 }, majority: { tier: 5 }, summary: { tier: 5 },
};
const DP_TIER_NAME = ['', 'TERROR, LANDSFÖRRÄDERI OCH SPIONERI', 'MORD', 'VÅLDTÄKT, NARKOTIKASMUGGLING, BROTT MOT BARN, MÄNNISKOHANDEL OCH DESERTERING', 'RÅN, GÄNG, VAPEN, KORRUPTION, PENNINGTVÄTT, VALFUSK, MORDBRAND M.FL.', 'ALLA BROTT'];
// de hårda straffen: [lag, [val], (bara för de här brotten)] — ett av villkoren räcker
export const GATES = {
  deport: [['immigration', ['managed', 'points', 'restricted', 'closed', 'exitban', 'deportation', 'expulsion']],
    ['punishments', ['harsh', 'threestrikes', 'veryharsh', 'penallabor', 'kinpunish']], ['citizenship', ['bloodline', 'denaturalize', 'massrevocation']]],
  labor: [['punishments', ['penallabor', 'kinpunish']], ['labor_duty', ['labourcamps', 'brigades']], ['rehabilitation', ['reeducation']],
    ['drugs', ['detoxcamps'], ['drugposs', 'drugtraffic']], ['price_controls', ['speculatorcamps'], ['taxcrime', 'corruption', 'fraud']]],
  corporal: [['punishments', ['veryharsh', 'kinpunish']], ['civil_rights', ['verylimited', 'norights', 'familyguilt', 'outlawry']], ['victims', ['bloodmoney']]],
  exile: [['trials', ['adminexile']], ['civil_rights', ['passports', 'outlawry']], ['citizenship', ['loyalty', 'denaturalize', 'massrevocation']], ['punishments', ['kinpunish']]],
  pillory: [['civil_rights', ['verylimited', 'norights', 'familyguilt', 'outlawry']], ['trials', ['showtrials', 'tribunals']], ['punishments', ['veryharsh', 'kinpunish']]],
  confisc: [['criminal_assets', ['uwo', 'civilforfeit', 'luxuryseize', 'robinhood']], ['punishments', ['harsh', 'veryharsh', 'kinpunish']]],
  reedu: [['rehabilitation', ['reeducation']], ['speech', ['reeducation']], ['labor_duty', ['labourcamps']]],
  kin: [['punishments', ['kinpunish']], ['policing', ['kinpunish']], ['civil_rights', ['familyguilt']], ['criminal_assets', ['kinseize']],
    ['protest', ['collectivepunish'], ['treason']], ['emigration', ['kinpunish'], ['treason']]],
};
// V5.31: utvisning utan fängelse som fängelse + utvisning, arbetslägren som straffarbetet (men inte brigaderna)
GATES.banish = GATES.deport;
GATES.camp = [['labor_duty', ['labourcamps']], ['punishments', ['penallabor', 'kinpunish']], ['rehabilitation', ['reeducation']],
  ['drugs', ['detoxcamps'], ['drugposs', 'drugtraffic']], ['price_controls', ['speculatorcamps'], ['taxcrime', 'corruption', 'fraud', 'laundering']]];
GATES.labor[4][2].push('laundering');
// kriminalvården: el = hur mycket straffet avskräcker/oskadliggör, rec = återfall per enhet längre straff
export const REHAB = {
  freshstart: { el: 1.3, rec: -2.5 }, open: { el: 1.2, rec: -2 }, veryhigh: { el: 1.2, rec: -2 }, high: { el: 1.1, rec: -1.2 },
  halfway: { el: 1.1, rec: -1 }, extended: { el: 1.05, rec: -0.6 }, workrelease: { el: 1.1, rec: -1 }, balanced: { el: 1, rec: 0.4 },
  shortened: { el: 0.95, rec: 1 }, private: { el: 0.95, rec: 1 }, unavailable: { el: 0.85, rec: 2.5 }, nonexistent: { el: 0.8, rec: 3 },
  supermax: { el: 0.85, rec: 3 }, reeducation: { el: 0.9, rec: 2 },
};
// rättegångarna: hur fort de nya straffen slår igenom
export const TRIAL_SPEED = { massjury: 0.5, long: 0.6, jury: 0.8, extended: 0.8, legalaid: 0.9, balanced: 1, plea: 1.3, speedup: 1.5,
  quick: 2, tribunals: 2, notrial: 2, showtrials: 2, adminexile: 2 };

const lawName = (cat, id) => (LAWS[cat]?.options.find((o) => o.id === id)?.name || id).toUpperCase();
const catName = (cat) => (LAW_SV[cat] || LAWS[cat]?.name || cat).toUpperCase();
const needText = (cat, ids) => {
  const names = [...new Set(ids.map((i) => lawName(cat, i)))];
  return `${catName(cat)}: ${names.slice(0, 3).join(' / ')}${names.length > 3 ? ' \u{2026}' : ''}`;
};

// V5.31: ramarna räknas om bara när lagarna (de som rör straffen) eller regimen ändras — fliken frågar
// tusentals gånger per ritning. Lagkategorierna ur PUN/DP, GATES, metodernas need och brottens on.
const FRAME_LAWS = [...new Set(['punishments', 'death_penalty', 'drugs', 'policing', 'speech', 'press', 'elections', 'trials',
  ...Object.values(GATES).flat().map((g) => g[0]), ...Object.values(METHODS).flatMap((M) => (M.need || []).map((g) => g[0]))])];
const frameMemo = new Map();
const frameKey = (L, ctx) => FRAME_LAWS.map((k) => L[k] || '').join('|') + `|${demoOf(ctx)}|${authOf(ctx)}|${ctx?.migrants ?? ''}`;
// Ramen för ett brott under lagarna: { types: {t: {ok, why, lo, hi}}, methods, max, minSev, commuted, mand, off }
// (delas mellan anropen — ändra den aldrig)
export function frameOf(cid, laws, ctx) {
  const k = cid + '#' + frameKey(laws || {}, ctx);
  let f = frameMemo.get(k);
  if (f) return f;
  f = frameRaw(cid, laws, ctx);
  if (frameMemo.size > 6000) frameMemo.clear();
  frameMemo.set(k, f);
  return f;
}
function frameRaw(cid, laws, ctx) {
  const C = CRIMES[cid];
  const L = laws || {};
  const P = PUN[L.punishments] || PUN.balanced;
  const D = DP[L.death_penalty] || DP.notinuse;
  let max = P.max[C.cls];
  if (D.cap != null) max = Math.min(max, D.cap);
  const minSev = P.min?.[C.cls] || 0;
  const mand = D.mandatory?.includes(cid);
  const deathOk = D.tier >= C.dp || (cid === 'drugtraffic' && L.drugs === 'deathpenalty');
  const lifeOk = P.life && !D.noLife && (C.cls === 2 || (C.cls === 1 && P.lifeMid));
  const out = { types: {}, max, minSev: mand ? TYPES.death.sev() : minSev, commuted: !!D.commuted && deathOk, mand };
  const pNote = `STRAFFEN: ${lawName('punishments', L.punishments || 'balanced')}`;
  for (const t of TYPE_IDS) {
    const T = TYPES[t];
    let ok = true, why = '', lo = 0, hi = 0;
    if (T.len) {
      if (!(max > 0)) { ok = false; why = `${pNote} TILLÅTER INGET FÄNGELSE FÖR ${CLS_NAME[C.cls]} BROTT`; }
      else {
        const ys = YEARS.filter((y) => y <= max + 1e-9 && T.sev(y, ctx) >= out.minSev - 1e-9);
        if (!ys.length) { ok = false; why = `${pNote} KRÄVER ETT STRÄNGARE STRAFF`; }
        else { lo = ys[0]; hi = ys[ys.length - 1]; }
      }
    } else if (T.sev(0, ctx) < out.minSev - 1e-9) {
      ok = false; why = mand ? `DÖDSSTRAFFET: ${lawName('death_penalty', L.death_penalty)} — DÖDEN ÄR ENDA STRAFFET` : `${pNote} KRÄVER ETT STRÄNGARE STRAFF`;
    }
    if (ok && t === 'life' && !lifeOk) {
      ok = false;
      why = D.noLife ? `DÖDSSTRAFFET: ${lawName('death_penalty', L.death_penalty)} FÖRBJUDER LIVSTID` : `KRÄVER ${needText('punishments', ['tagging', 'balanced', 'harsh', 'threestrikes', 'veryharsh'])}${C.cls === 1 ? ' — OCH FÖR MEDELSVÅRA BROTT THREE STRIKES / VERY HARSH' : ''}`;
    }
    if (ok && t === 'death' && !deathOk) {
      const ids = Object.keys(DP).filter((k) => DP[k].tier >= C.dp).sort((a, b) => !!DP[a].commuted - !!DP[b].commuted);
      ok = false; why = `KRÄVER ${needText('death_penalty', ids)}${cid === 'drugtraffic' ? ' — ELLER NARKOTIKAPOLITIKEN: DEATH PENALTY FOR TRAFFICKING' : ''} (DÖDEN FÖR ${DP_TIER_NAME[C.dp]})`;
    }
    if (ok && T.maxCls != null && C.cls > T.maxCls) { ok = false; why = `GÅR INTE FÖR ${CLS_NAME[C.cls]} BROTT (BARA ${T.maxCls ? 'LINDRIGA OCH MEDELSVÅRA' : 'LINDRIGA'})`; }
    if (ok && GATES[t]) {
      const g = GATES[t].filter(([, , only]) => !only || only.includes(cid));
      if (!g.some(([cat, ids]) => ids.includes(L[cat]))) { ok = false; why = 'KRÄVER ' + g.slice(0, 3).map(([cat, ids]) => needText(cat, ids)).join(' — ELLER '); }
    }
    // V5.31 REGIMEN: de hårdaste straffen kräver dessutom ett ofritt styre eller en auktoritär ideologi
    if (ok && !regOk(T.reg, ctx)) { ok = false; why = regWhy(T.reg); }
    out.types[t] = { ok, why, lo, hi };
  }
  // V5.31: brott som bara finns under vissa lagar (falska nyheter, narkotikabruk, valfusk)
  if (!crimeOn(cid, L, ctx)) { out.off = true; out.offWhy = C.onWhy || 'INTE ETT BROTT UNDER DINA LAGAR'; }
  // V5.28: avrättningsmetoderna
  out.methods = {};
  for (const m of METHOD_IDS) out.methods[m] = methodOk(m, L, ctx) ? { ok: true, why: '' } : { ok: false, why: methodWhy(m, L) };
  return out;
}
// det tillåtna spannet i ord: "BÖTER – FÄNGELSE 10 ÅR · LIVSTID"
export function frameText(fr) {
  const ok = TYPE_IDS.filter((t) => fr.types[t].ok);
  if (!ok.length) return 'INGET';
  const parts = [];
  const soft = ok.filter((t) => !LEN(t) && TYPES[t].sev() < 3 && !TYPES[t].harsh);
  if (soft.length) parts.push(soft.length > 1 ? `${soft.length} MILDA (${TYPES[soft[0]].short} \u{2013} ${TYPES[soft[soft.length - 1]].short})` : TYPES[soft[0]].name);
  if (fr.types.prison.ok) parts.push(`FÄNGELSE ${fmtY(fr.types.prison.lo)}\u{2013}${fmtY(fr.types.prison.hi)}`);
  for (const t of ['life', 'death']) if (fr.types[t].ok) parts.push(t === 'death' && fr.commuted ? 'DÖDSSTRAFF (VERKSTÄLLS INTE)' : TYPES[t].name);
  const hard = ok.filter((t) => TYPES[t].harsh && t !== 'death');
  if (hard.length) parts.push(hard.map((t) => TYPES[t].short).join(', '));
  return parts.join(' \u{00B7} ');
}

// ---------- ett straff ----------
export const fmtY = (y) => (y < 1 ? `${Math.round(y * 12)} MÅN` : `${String(y).replace('.', ',')} ÅR`);
export function fmtSent(s) {
  if (!s || !TYPES[s.t]) return '–';
  if (s.t === 'death' && METHODS[s.m]) return `${TYPES.death.name} \u{2014} ${METHODS[s.m].short}`;
  return LEN(s.t) ? `${TYPES[s.t].name} ${fmtY(s.y)}` : TYPES[s.t].name;
}
export const sevOf = (s, ctx, fr) => {
  if (s.t === 'death' && fr?.commuted) return TYPES.life.sev() + 0.5;
  if (s.t === 'death') return TYPES.death.sev() + (METHODS[s.m]?.sev || 0);
  return TYPES[s.t].sev(s.y, ctx);
};
const yrsOf = (s, fr) => (s.t === 'death' && fr?.commuted ? TYPES.life.yrs() : TYPES[s.t].yrs(s.y || 0));
const same = (a, b) => a && b && a.t === b.t && (!LEN(a.t) || Math.abs((a.y || 0) - (b.y || 0)) < 1e-9) && (a.t !== 'death' || (a.m || 'injection') === (b.m || 'injection'));
const deathOf = (m, laws, ctx) => ({ t: 'death', m: fitMethod(m || 'injection', laws, ctx) });

// Kläm ett straff in i lagens ram: samma straff med längden klämd, annars det tillåtna straff som ligger
// närmast i stränghet (fängelse före de hårda straffen om de är lika nära).
export function clampSent(s, cid, laws, ctx, fr = frameOf(cid, laws, ctx)) {
  const T = fr.types[s.t];
  if (T?.ok && s.t === 'death') return deathOf(s.m, laws, ctx);
  if (T?.ok) return LEN(s.t) ? { t: s.t, y: clamp(snapY(s.y || 1), T.lo, T.hi) } : { t: s.t };
  const target = TYPES[s.t] ? sevOf(s, ctx, null) : 5;
  let best = null, bd = Infinity;
  for (const t of TYPE_IDS) {
    const F = fr.types[t];
    if (!F.ok) continue;
    let cand;
    if (LEN(t)) {
      let by = F.lo, bdy = Infinity;
      for (const y of YEARS) if (y >= F.lo - 1e-9 && y <= F.hi + 1e-9) { const d = Math.abs(TYPES[t].sev(y, ctx) - target); if (d < bdy) { bdy = d; by = y; } }
      cand = { t, y: by };
    } else cand = t === 'death' ? deathOf(s.m, laws, ctx) : { t };
    const d = Math.abs(TYPES[t].sev(cand.y || 0, ctx) - target) + (TYPES[t].harsh ? 0.6 : 0) + (t === 'prison' ? -0.05 : 0);
    if (d < bd) { bd = d; best = cand; }
  }
  return best || { t: 'fine' };
}

// ---------- startläget ----------
// Sveriges straff är mallen (CRIMES.se). Andra länder skalas efter hur många de har i fängelse jämfört
// med Sverige (~ 70 per 100 000): USA får längre straff och fängelse där Sverige ger böter, Norge kortare.
const SPECIAL = {
  578: { murder: ['prison', 21] },   // Norge: högst 21 år (förvaring finns, men inte livstid)
  620: { murder: ['prison', 25] },   // Portugal: inget livstidsstraff
  76: { murder: ['prison', 30] },    // Brasilien
  191: { murder: ['prison', 40] },   // Kroatien: lång tidsbestämd tid i stället för livstid
  724: { murder: ['prison', 25] },   // Spanien: oftast tidsbestämt
  352: { murder: ['prison', 16] },   // Island
};
const UP = { warn: ['fine'], fine: ['cond'], cond: ['prison', 0.5], comm: ['prison', 0.5] };
export function startSentence(cid, home, plain = {}) {
  const C = CRIMES[cid];
  const sp = SPECIAL[Number(home)]?.[cid];
  if (sp) return { t: sp[0], ...(sp[1] != null ? { y: sp[1] } : {}) };
  const p = fin(plain.prisoners) && plain.prisoners > 0 ? plain.prisoners : 70;
  const H = String(home) === '752' ? 1 : clamp(Math.pow(p / 70, 0.45), 0.65, 2.4);
  let [t, y] = C.se;
  if (H >= 1.5 && UP[t] && C.cls < 2) [t, y] = [UP[t][0], UP[t][1] ?? y];
  if (LEN(t)) y = snapY(clamp((y || 1) * H, 0.25, 40));
  return LEN(t) ? { t, y } : { t };
}
// plain = rikets mått utan politik (hemlandet) · laws = lagarna när partiet börjar (startstraffet kläms in)
export function initSentencing(home, plain = {}, laws = null) {
  const start = {};
  for (const cid of CRIME_IDS) {
    let s = startSentence(cid, home, plain);
    if (laws) s = clampSent(s.t === 'death' ? { ...s, m: startMethod(home) } : s, cid, laws, { migrants: plain.migrants, demo: plain.demo });
    if (s.t === 'death') s.m ||= startMethod(home);
    start[cid] = s;
  }
  return {
    v: SENT_V, home: String(home), start, cur: cloneSent(start),
    ctx0: { prisoners: fin(plain.prisoners) ? plain.prisoners : 70, migrants: fin(plain.migrants) ? plain.migrants : 8 },
    nat: {}, mul: {}, fx: {}, log: [], last: null, fear: null, fearX: 0,
    demo: fin(plain.demo) ? Math.round(plain.demo * 100) / 100 : null,   // V5.31: demokratiindexet (main.js uppdaterar det var tionde dag)
  };
}
export function cloneSent(c) {
  const o = {};
  for (const [k, s] of Object.entries(c || {})) o[k] = { ...s };
  return o;
}
export function cleanSentencing(st, fresh) {
  if (!st || typeof st !== 'object' || !st.start || !st.cur) return fresh;
  for (const cid of CRIME_IDS) {
    if (!TYPES[st.start[cid]?.t]) st.start[cid] = { ...fresh.start[cid] };
    if (!TYPES[st.cur[cid]?.t]) st.cur[cid] = { ...st.start[cid] };
    // V5.28: ett dödsstraff utan metod verkställs som landet gjorde vid start
    for (const x of [st.start[cid], st.cur[cid]]) if (x.t === 'death' && !METHODS[x.m]) x.m = startMethod(st.home);
  }
  st.ctx0 ||= fresh.ctx0;
  if (!Number.isFinite(st.fearX)) st.fearX = 0;
  if (!fin(st.demo)) st.demo = fresh.demo;   // V5.31: STRAFFEN V3 — nya brott och straff fylls i ovan
  st.nat ||= {}; st.mul ||= {}; st.fx ||= {}; st.log ||= [];
  st.v = SENT_V;
  return st;
}

// Lagarna har ändrats: kläm in varje straff som blivit olagligt → [{cid, from, to}]
export function legalize(st, laws, ctx) {
  const out = [];
  for (const cid of CRIME_IDS) {
    const s = st.cur[cid];
    const c2 = clampSent(s, cid, laws, ctx);
    if (!same(s, c2)) { out.push({ cid, from: { ...s }, to: c2 }); st.cur[cid] = c2; }
  }
  return out;
}

// ---------- verkan ----------
const gOf = (d) => (d >= 0 ? 3 * Math.log(1 + d / 3) : d);   // strängare: avtagande · mildare: rakt
// nationsvärden för ett straff (per brott, före vis): lib = 0 auktoritärt folk … 1 frihetligt
function natOf(s, fr, lib) {
  const o = {};
  const put = (k, v) => { if (v) o[k] = (o[k] || 0) + v; };
  const prisonish = (yrs) => { const L = ln1(yrs); put('statepower', 0.35 * L); put('freedom', -0.3 * L); put('safety', 0.25 * L); };
  switch (s.t) {
    case 'fine': put('freedom', 0.4); break;
    case 'cond': put('freedom', 0.3); break;
    case 'comm': put('freedom', 0.3); put('welfare', 0.15); break;
    case 'prison': prisonish(s.y); break;
    case 'life': prisonish(25); break;
    case 'deport': prisonish(s.y * 0.8); put('integration', -0.8); put('immigration', -0.5); put('approval', 0.5 * (1 - lib) - 0.5 * lib); break;
    case 'labor': prisonish(s.y); put('statepower', 1); put('freedom', -1.8); put('factory', 0.5); put('welfare', -0.6); put('approval', -1 * lib); break;
    case 'corporal': put('statepower', 1.2); put('safety', 0.5); put('freedom', -2); put('qol', -0.4); put('approval', 0.4 * (1 - lib) - 1.6 * lib); break;
    case 'exile': put('statepower', 1.2); put('freedom', -2); put('unrest', -0.3); put('approval', -0.8 * lib); break;
    case 'kin': prisonish(s.y); put('statepower', 2.5); put('freedom', -3); put('approval', -1.5 - 1.5 * lib); put('unrest', 1.5); put('stability', -0.6); put('safety', 0.6); break;
    case 'house': put('freedom', 0.2); put('qol', 0.1); break;
    case 'pillory': put('statepower', 0.6); put('freedom', -1.2); put('qol', -0.3); put('approval', 0.5 * (1 - lib) - 1 * lib); break;
    case 'psych': prisonish(3); put('hdi', 0.2); put('welfare', 0.2); break;
    case 'confisc': put('statepower', 1); put('income', 0.6); put('freedom', -1); put('corruption', 0.4); put('approval', 0.6 * (1 - lib) - 0.6 * lib); break;
    case 'reedu': prisonish(s.y); put('statepower', 1.5); put('ideopower', 1.5); put('freedom', -2.5); put('research', -0.6); put('approval', -1.2 * lib); break;
    // V5.31 STRAFFEN V3
    case 'warn': put('freedom', 0.5); put('safety', -0.3); put('approval', -0.4 * (1 - lib)); break;
    case 'finehi': put('freedom', 0.2); put('income', 0.15); put('approval', 0.3); break;
    case 'tag': put('freedom', 0.2); put('statepower', 0.2); break;
    case 'youth': put('welfare', 0.3); put('hdi', 0.1); put('approval', -0.2 * (1 - lib)); break;
    case 'treat': put('welfare', 0.3); put('hdi', 0.2); put('qol', 0.1); put('approval', -0.2 * (1 - lib)); break;
    case 'shamelist': put('statepower', 0.3); put('freedom', -0.5); put('safety', 0.2); put('approval', 0.4 * (1 - lib) - 0.3 * lib); break;
    case 'rights': put('statepower', 0.6); put('freedom', -1.2); put('stability', -0.2); put('approval', 0.3 * (1 - lib) - 0.8 * lib); break;
    case 'banish': put('statepower', 0.8); put('integration', -1); put('immigration', -0.6); put('approval', 0.5 * (1 - lib) - 0.6 * lib); break;
    case 'camp': prisonish(s.y); put('statepower', 1.5); put('freedom', -2.5); put('factory', 0.8); put('welfare', -0.8); put('hdi', -0.3); put('approval', -1.5 * lib); break;
    case 'death': {
      if (fr?.commuted) { prisonish(25); put('statepower', 0.5); put('freedom', -0.5); break; }
      // V5.28: hur det sker — humant kostar mindre stöd, «hell no» skrämmer och skakar
      const M = METHODS[s.m] || METHODS.injection, cruel = (4 - M.hum) / 4;
      put('statepower', 2 + cruel * 1.5); put('safety', 1); put('freedom', -2 - cruel * 2); put('stability', 0.3);
      put('approval', (1 + cruel * 0.5) * (1 - lib) - (2 * (0.6 + cruel)) * lib);
      if (M.hell) { put('qol', -0.8); put('unrest', M.secret ? -0.6 : 0.4); put('hdi', -0.3); }
      break;
    }
    default:
  }
  return o;
}
// ctx = { Y: rikets BNP per spelår (bankY), auth: ideologins auktoritära axel 0–100, migrants: % utrikes födda }
// → { mul: {mått: faktor}, add: {mått: tal}, nat, pct (% av BNP per år, + = kostar), moneyDay, prisMul, shame, items }
export function sentEffects(st, laws, ctx = {}, cur = null) {
  const L = laws || {};
  const use = cur || st.cur;
  const lib = clamp((60 - (ctx.auth ?? 40)) / 50, 0, 1);
  const R = REHAB[L.rehabilitation] || REHAB.balanced;
  const tot = { mul: {}, add: {}, nat: {}, pct: 0, moneyDay: 0, prisMul: 1, shame: 0, items: {}, count: {}, civ: 0, money: { prison: 0, care: 0, rev: 0 } };
  let PY0 = 0, PY1 = 0, CY0 = 0, CY1 = 0, N0 = 0, N1 = 0, rec = 0, shareSum = 0, VOL = 0;
  const shareOf = {}, dShare = {};
  for (const cid of CRIME_IDS) {
    const C = CRIMES[cid], fr = frameOf(cid, L, ctx);
    VOL += C.vol;
    // V5.31: ett brott som inte finns under lagarna (fr.off) döms inte — straffet räknas som startläget
    const ref = clampSent(st.start[cid], cid, L, ctx, fr), eff = fr.off ? ref : clampSent(use[cid] || st.start[cid], cid, L, ctx, fr);
    const y0 = yrsOf(ref, fr) * C.vol;
    shareOf[cid] = y0; shareSum += y0;
    const it = { ref, eff, m: 1, fr, off: !!fr.off };
    tot.items[cid] = it;
    if (!fr.commuted || eff.t !== 'death') tot.count[eff.t] = (tot.count[eff.t] || 0) + 1;
    PY0 += y0; CY0 += y0 * costOf(ref, fr) + C.vol * extraOf(ref);
    if (yrsOf(ref, fr) >= 0.3) N0 += C.vol;
    if (same(ref, eff)) {
      PY1 += y0; CY1 += y0 * costOf(ref, fr) + C.vol * extraOf(ref);
      if (yrsOf(ref, fr) >= 0.3) N1 += C.vol;
      continue;
    }
    const dS = sevOf(eff, ctx, fr) - sevOf(ref, ctx, fr);
    const m = clamp(Math.exp(-C.el * R.el * gOf(dS)), 0.4, 2.5);
    it.m = m;
    for (const [k, w] of Object.entries(C.ind)) tot.mul[k] = (tot.mul[k] ?? 1) * Math.pow(m, w);
    const y1 = yrsOf(eff, fr) * C.vol * m;
    PY1 += y1; CY1 += y1 * costOf(eff, fr) + C.vol * m * extraOf(eff);
    if (yrsOf(eff, fr) >= 0.3) N1 += C.vol * m;
    // V5.31: vad pengarna går till (för fliken) — fängelserna, övervakningen och vården, böterna in
    tot.money.prison += y1 * costOf(eff, fr) - y0 * costOf(ref, fr);
    tot.money.care += C.vol * (m * (TYPES[eff.t].care || 0) - (TYPES[ref.t].care || 0));
    tot.money.rev += C.vol * (m * (TYPES[eff.t].rev || 0) - (TYPES[ref.t].rev || 0));
    // V5.31: straffartens egna följder (andelen domar, fri- och rättigheterna) och brottets (natw/addw/sevw)
    dShare[eff.t] = (dShare[eff.t] || 0) + C.vol; dShare[ref.t] = (dShare[ref.t] || 0) - C.vol;
    tot.civ += C.vis * (civOf(eff, fr) - civOf(ref, fr));
    for (const [k, v] of Object.entries(C.natw || {})) tot.nat[k] = (tot.nat[k] || 0) + v * (m - 1);
    for (const [k, v] of Object.entries(C.addw || {})) tot.add[k] = (tot.add[k] || 0) + v * (m - 1);
    for (const [k, v] of Object.entries(C.sevw || {})) tot.add[k] = (tot.add[k] || 0) + v * clamp(dS, -6, 6);
    // återfallen: längre tid inne med dålig kriminalvård lär ut brott, med bra kriminalvård botar den
    const GONE = ['death', 'deport', 'exile', 'banish'];
    it.rec = (TYPES[eff.t].rec || 0) - (TYPES[ref.t].rec || 0) + (ln1(yrsOf(eff, fr)) - ln1(yrsOf(ref, fr))) * R.rec + (GONE.includes(eff.t) && !(eff.t === 'death' && fr.commuted) ? -1.5 : 0) - (GONE.includes(ref.t) ? -1.5 : 0);
    const a = natOf(eff, fr, lib), b = natOf(ref, fr, lib);
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = C.vis * ((a[k] || 0) - (b[k] || 0));
      if (x) tot.nat[k] = (tot.nat[k] || 0) + x;
    }
    if (C.political) {
      const f = (ln1(yrsOf(eff, fr)) + 0.2) / (ln1(yrsOf(ref, fr)) + 0.2);
      tot.mul.polprisoners = (tot.mul.polprisoners ?? 1) * clamp(f, 0.3, 6);
      tot.nat.unrest = (tot.nat.unrest || 0) - 1.2 * Math.sign(dS) * Math.min(3, Math.abs(dS) / 3);
      tot.nat.freedom = (tot.nat.freedom || 0) - 1.2 * Math.sign(dS) * Math.min(3, Math.abs(dS) / 3);
    }
  }
  // återfallen vägs efter hur stor del av fångarna brottet står för
  for (const cid of CRIME_IDS) if (tot.items[cid].rec) rec += tot.items[cid].rec * (0.3 + 0.7 * (shareSum > 0 ? shareOf[cid] / shareSum : 0)) * CRIMES[cid].vis;
  if (rec) tot.add.recidivism = clamp(rec, -15, 15);
  // V5.31: när en straffart tar över en del av alla domar rör sig dess mått (ungdomsvården: ungdomsbrotten …)
  for (const [t, dv] of Object.entries(dShare)) {
    const sh = clamp(3 * dv / Math.max(1e-9, VOL), -1, 1);
    if (Math.abs(sh) < 1e-6) continue;
    for (const [k, f] of Object.entries(TYPES[t].mulAll || {})) tot.mul[k] = (tot.mul[k] ?? 1) * Math.pow(f, sh);
  }
  // V5.31: de hårda straffen kostar fri- och rättigheter i demokratiindexet (demo_civ, 0–10)
  if (Math.abs(tot.civ) > 1e-4) tot.add.demo_civ = (tot.add.demo_civ || 0) + clamp(tot.civ, -3, 1);
  // fångarna: de andra brotten (ungdom, trafik …) står för en femtedel och rör sig inte
  const rest = 0.2 * PY0;
  tot.prisMul = clamp((PY1 + rest) / Math.max(1e-9, PY0 + rest), 0.05, 8);
  if (Math.abs(tot.prisMul - 1) > 1e-6) {
    tot.mul.prisoners = tot.prisMul;
    tot.mul.prisonocc = tot.prisMul;
    tot.mul.prisonviolence = Math.pow(tot.prisMul, 0.6);
  }
  const avg0 = PY0 / Math.max(1e-9, N0), avg1 = PY1 / Math.max(1e-9, N1);
  if (N1 > 0 && Math.abs(avg1 / avg0 - 1) > 1e-6) tot.mul.sentence = clamp(avg1 / avg0, 0.2, 6);
  // pengarna: ett fångår kostar ungefär 2,2 gånger BNP per invånare → 0,0022 % av BNP per fånge per 100 000
  const p0 = st.ctx0?.prisoners || 70;
  tot.pct = (CY1 - CY0) / Math.max(1e-9, PY0 + rest) * p0 * 2.2e-3;
  tot.moneyDay = -tot.pct / 100 * (ctx.Y || 0) / YEAR_DAYS;
  const toDay = (x) => -x / Math.max(1e-9, PY0 + rest) * p0 * 2.2e-3 / 100 * (ctx.Y || 0) / YEAR_DAYS;
  tot.money = { prison: toDay(tot.money.prison), care: toDay(tot.money.care), rev: -toDay(tot.money.rev) };
  // omvärlden
  tot.shame = sentShameOf(tot.count, tot.items);
  // V5.28 RÄDSLAN: hur rädda folket är för staten (0–100), mot hur det var vid start
  tot.fear0 = fearOf(tot.items, 'ref');
  tot.fear = clamp(fearOf(tot.items, 'eff') + (st.fearX || 0), 0, 100);
  tot.methods = {};
  for (const it of Object.values(tot.items)) if (it.eff.t === 'death' && !it.fr.commuted) tot.methods[it.eff.m] = (tot.methods[it.eff.m] || 0) + 1;
  fearFx(tot, (tot.fear - tot.fear0) / 100, lib);
  for (const k of Object.keys(tot.nat)) tot.nat[k] = clamp(tot.nat[k], -30, 30);
  for (const k of Object.keys(tot.mul)) tot.mul[k] = clamp(tot.mul[k], 0.15, 8);
  return tot;
}
// vad ett fångår kostar: dödsstraffet efter metoden
const costOf = (x, fr) => TYPES[x.t].cost * (x.t === 'death' && !fr?.commuted ? (METHODS[x.m]?.cost ?? 1) : 1);
// V5.31: kostnaden utanför fängelset (övervakning, vård) minus det staten tar in (böter, konfiskering), i fångår per dom
const extraOf = (x) => (TYPES[x.t].care || 0) - (TYPES[x.t].rev || 0);
// V5.31: fri- och rättigheterna — dödsstraffet efter metoden («hell no» dubbelt)
const civOf = (x, fr) => (x.t === 'death' && fr?.commuted ? 0 : (TYPES[x.t].civ || 0) * (x.t === 'death' && METHODS[x.m]?.hell ? 2.5 : 1));
// rädslan ur straffen: avrättningarnas metod, familjestraff, prygel, läger … vägt efter hur vanligt brottet är
const FEAR_TYPE = { kin: 6, camp: 4, reedu: 3.5, corporal: 2.2, exile: 1.6, labor: 1.6, pillory: 1.2, confisc: 0.8, rights: 0.6, shamelist: 0.4, banish: 0.4, deport: 0.3 };
export function fearOf(items, which = 'eff') {
  let F = 0;
  for (const [cid, it] of Object.entries(items)) {
    const x = it[which], C = CRIMES[cid];
    const w = (0.6 + 0.4 * Math.min(1, C.vol / 3)) * (C.political ? 1.5 : 1) * (0.7 + 0.3 * C.vis);
    if (x.t === 'death' && !it.fr.commuted) F += (METHODS[x.m]?.fear ?? 1) * w;
    else F += (FEAR_TYPE[x.t] || 0) * w;
  }
  return 100 * (1 - Math.exp(-F / 30));
}
// rädslans följder (d = rädslan mot start, -1…1): tyst och lydigt — och fattigare, ensammare, på flykt
const CRIME_ALL = () => [...new Set(CRIME_IDS.flatMap((c) => Object.keys(CRIMES[c].ind)))];
function fearFx(tot, d, lib) {
  if (Math.abs(d) < 0.005) return;
  const add = (k, v) => { if (v) tot.nat[k] = (tot.nat[k] || 0) + v; };
  const brittle = Math.max(0, d - 0.45);
  add('freedom', -14 * d); add('qol', -8 * d); add('unrest', -6 * d + 10 * brittle); add('statepower', 6 * d);
  add('approval', (2 * (1 - lib) - 6 * lib) * d); add('research', -5 * d); add('gdp', -4 * d); add('stability', 3 * d - 8 * brittle);
  const mul = (k, f) => { tot.mul[k] = (tot.mul[k] ?? 1) * f; };
  mul('tourists', Math.exp(-0.9 * d)); mul('emig', Math.exp(0.8 * d)); mul('protests', Math.exp(-1.5 * d));
  mul('happiness', Math.exp(-0.25 * d)); mul('consumption', Math.exp(-0.12 * d));
  for (const k of CRIME_ALL()) mul(k, Math.exp(-0.2 * d));
  tot.add.feelsafe = (tot.add.feelsafe || 0) - 20 * d;
  tot.add.trustgov = (tot.add.trustgov || 0) - 12 * d * lib;
}
function sentShameOf(count, items) {
  let sh = 0;
  // V5.28: dödsstraffet fördöms efter den grymmaste metoden
  const mShame = (which) => Math.max(0, ...Object.values(items).filter((it) => it[which].t === 'death' && !it.fr.commuted).map((it) => METHODS[it[which].m]?.shame ?? 1));
  const shOf = (t, which) => TYPES[t].shame * (t === 'death' ? mShame(which) || 1 : 1);
  for (const [t, n] of Object.entries(count)) {
    const s = TYPES[t]?.shame && shOf(t, 'eff');
    if (!s || !n) continue;
    // straff som redan fanns vid start räknas inte — men ett land som börjar med dem har ändå dödsstraffet i statistiken
    sh += s * (1 + 0.25 * (n - 1));
  }
  // det som gällde vid start (klämt) drar inte — bara det spelaren lagt till
  let base = 0;
  const c0 = {};
  for (const it of Object.values(items)) if (!(it.ref.t === 'death' && it.fr.commuted)) c0[it.ref.t] = (c0[it.ref.t] || 0) + 1;
  for (const [t, n] of Object.entries(c0)) if (TYPES[t]?.shame) base += shOf(t, 'ref') * (1 + 0.25 * (n - 1));
  return clamp(Math.round((sh - base) * 10) / 10, 0, 25);
}

// nationsvärdena (källan `sentencing` i computeStats): det som glidit in, i hela tal
export function sentMods(st) {
  const out = {};
  for (const [k, v] of Object.entries(st?.nat || {})) {
    if (!STATS[k]) continue;
    const r = Math.round(v);
    if (r) out[k] = r;
  }
  return out;
}
// dagstakten: nationsvärdena ~ en månad, statistiken ~ ett spelår (rättegångarna snabbar på) → true om nationsvärdena ändrats
export function sentGlide(st, e, laws) {
  const before = JSON.stringify(sentMods(st));
  const sp = TRIAL_SPEED[laws?.trials] || 1;
  const r4 = (x) => Math.round(x * 1e5) / 1e5;
  const glide = (store, target, rate, neutral) => {
    for (const k of new Set([...Object.keys(target), ...Object.keys(store)])) {
      const v = store[k] ?? neutral, t = target[k] ?? neutral;
      const nv = r4(v + (t - v) * rate);
      if (t === neutral && Math.abs(nv - neutral) < 2e-3) delete store[k]; else store[k] = nv;
    }
  };
  glide(st.nat, e.nat, 0.045 * Math.min(1.5, sp), 0);
  glide(st.mul, e.mul, 0.02 * sp, 1);
  glide(st.fx, e.add, 0.02 * sp, 0);
  // V5.28: rädslan växer på en månad eller två och sjunker långsammare; en chock (fearX) klingar av
  if (!Number.isFinite(st.fear)) st.fear = e.fear0 ?? 0;
  const fr = e.fear > st.fear ? 0.04 * Math.min(1.5, sp) : 0.015;
  st.fear = r4(st.fear + ((e.fear ?? 0) - st.fear) * fr);
  st.fearX = Math.abs(st.fearX || 0) < 0.05 ? 0 : r4(st.fearX * 0.975);
  return JSON.stringify(sentMods(st)) !== before;
}

// statistiken (main.js: applyGameToIndicators) — det som glidit in, eller målet (target)
// crimeKeys = brotten som vägs ihop till Brottslighet (statistics.js)
export function sentApplyInd(out, st, e, crimeKeys, target = false) {
  if (!out || !st) return out;
  const mul = target && e ? e.mul : st.mul, add = target && e ? e.add : st.fx;
  const lim = (k, x) => { const d = IND[k]; return clamp(x, d?.min ?? 0, d?.max ?? 1e15); };
  let lsum = 0, n = 0;
  for (const k of crimeKeys || []) {
    if (!fin(out[k])) continue;
    n++;
    const f = mul[k];
    if (f && f !== 1) lsum += Math.log(f);
  }
  for (const [k, f] of Object.entries(mul || {})) if (fin(out[k]) && f !== 1) out[k] = lim(k, out[k] * f);
  for (const [k, v] of Object.entries(add || {})) if (fin(out[k]) && v) out[k] = lim(k, out[k] + v);
  // Brottslighet, tryggheten och förtroendet för polisen följer brotten (som i statistics.js)
  if (n && lsum && fin(out.crimeidx)) {
    const cr = lsum / n;
    out.crimeidx *= Math.exp(cr);
    if (fin(out.feelsafe)) out.feelsafe = lim('feelsafe', out.feelsafe - 14 * cr);
    if (fin(out.policetrust)) out.policetrust = lim('policetrust', out.policetrust - 6 * cr);
  }
  return out;
}

// missnöjet när reformen läggs fram: [[slag, mängd]]
export function sentGriev(st, from, to, laws, ctx = {}) {
  const lib = clamp((60 - (ctx.auth ?? 40)) / 50, 0, 1);
  let frihet = 0, trygghet = 0;
  for (const cid of CRIME_IDS) {
    const a = from[cid], b = to[cid];
    if (!a || !b || same(a, b)) continue;
    const fr = frameOf(cid, laws, ctx);
    const d = sevOf(b, ctx, fr) - sevOf(a, ctx, fr);
    if (d > 0) {
      frihet += (0.25 + 0.5 * lib) * Math.min(d, 6);
      if (TYPES[b.t].harsh && !TYPES[a.t].harsh) frihet += (TYPES[b.t].shame || 1) * (0.5 + lib);
      if (b.t === 'death' && METHODS[b.m]?.hell && !(a.t === 'death' && METHODS[a.m]?.hell)) frihet += 3 * (0.5 + lib);
    } else trygghet += -d * [0.4, 0.8, 1.4][CRIMES[cid].cls] * CRIMES[cid].vis;
  }
  const out = [];
  if (frihet > 0.05 && GRIEV_KINDS.frihet) out.push(['frihet', Math.round(clamp(frihet, 0, 30) * 10) / 10]);
  if (trygghet > 0.05 && GRIEV_KINDS.trygghet) out.push(['trygghet', Math.round(clamp(trygghet, 0, 30) * 10) / 10]);
  return out;
}
export function sentChanged(a, z) {
  return CRIME_IDS.filter((cid) => a[cid] && z[cid] && !same(a[cid], z[cid]));
}
// ⚖️ för en straffreform: 3 + 2 per ändrat straff (högst 25) + 3 för varje nytt hårt straff, högst 40
export function sentCost(a, z) {
  const ch = sentChanged(a, z);
  if (!ch.length) return 0;
  const hard = ch.filter((cid) => (TYPES[z[cid].t].harsh && !TYPES[a[cid].t].harsh) || (z[cid].t === 'death' && METHODS[z[cid].m]?.hell && !METHODS[a[cid].m]?.hell)).length;
  return Math.min(40, Math.min(25, 3 + 2 * ch.length) + 3 * hard);
}

// ett steg strängare (dir > 0) eller mildare för ett brott — händelsernas val
export function stepSentence(s, cid, dir, laws, ctx) {
  const fr = frameOf(cid, laws, ctx);
  const cur = clampSent(s, cid, laws, ctx, fr);
  if (LEN(cur.t) && !(dir < 0 && TYPES[cur.t].harsh)) {
    const T = fr.types[cur.t];
    const ys = YEARS.filter((y) => y >= T.lo - 1e-9 && y <= T.hi + 1e-9);
    const i = ys.indexOf(snapY(cur.y));
    const j = i + (dir > 0 ? 2 : -2);
    if (j >= 0 && j < ys.length) return { t: cur.t, y: ys[j] };
    if (dir < 0 && i > 0) return { t: cur.t, y: ys[0] };
  }
  // annars nästa tillåtna straff i stränghet (de hårda bara om de redan används — och aldrig när det mildras)
  const s0 = sevOf(cur, ctx, fr);
  const cands = [];
  for (const t of TYPE_IDS) {
    const F = fr.types[t];
    if (!F.ok || t === cur.t || (TYPES[t].harsh && (dir < 0 || !TYPES[cur.t].harsh))) continue;
    const y = LEN(t) ? (dir > 0 ? F.lo : F.hi) : undefined;
    const c = LEN(t) ? { t, y } : t === 'death' ? deathOf(s.m, laws, ctx) : { t };
    const sv = sevOf(c, ctx, fr);
    if (dir > 0 ? sv > s0 + 1e-9 : sv < s0 - 1e-9) cands.push([Math.abs(sv - s0), c]);
  }
  cands.sort((a, b) => a[0] - b[0]);
  return cands[0]?.[1] || cur;
}

// händelsernas villkor (c.sent)
export function sentCtx(st, laws, ctx, day) {
  const out = { harsher: 0, milder: 0, milderGrave: 0, prisonRise: 1, sinceReform: 9999, shame: 0,
    fear: 0, fear0: 0, fearD: 0, hellno: 0, humane: 0, public: 0, secret: 0,
    // V5.31 STRAFFEN V3: antal brott per straffart (alla TYPE_IDS), lägren, de milda straffen, metoderna och brotten
    camps: 0, soft: 0, softUp: 0, polHarsh: 0, reprieve: 0, mass: 0, fieldcourt: 0, fakeOn: 0, offCrimes: 0, careDay: 0, revDay: 0 };
  for (const t of TYPE_IDS) out[t] = 0;
  if (!st) return out;
  const e = sentEffects(st, laws, ctx);
  const SOFT = ['warn', 'fine', 'finehi', 'cond', 'tag', 'comm', 'youth', 'treat', 'house'];
  for (const cid of CRIME_IDS) {
    const it = e.items[cid];
    const t = it.eff.t;
    if (it.off) { out.offCrimes++; continue; }
    if (cid === 'fakenews') out.fakeOn = 1;
    if (t === 'death' && !it.fr.commuted) {
      out.death++;
      const M = METHODS[it.eff.m] || METHODS.injection;
      if (M.hell) out.hellno++;
      if (M.hum >= 3) out.humane++;
      if (M.pub) out.public++;
      if (M.secret) out.secret++;
      if (['reprieve', 'mass', 'fieldcourt'].includes(it.eff.m)) out[it.eff.m]++;
    }
    if (out[t] != null && t !== 'death') out[t]++;
    if (['labor', 'camp', 'reedu'].includes(t)) out.camps++;
    if (SOFT.includes(t)) { out.soft++; if (!SOFT.includes(it.ref.t)) out.softUp++; }
    const d = sevOf(it.eff, ctx, it.fr) - sevOf(it.ref, ctx, it.fr);
    if (d > 0.3) { out.harsher++; if (CRIMES[cid].political) out.polHarsh++; }
    if (d < -0.3) { out.milder++; if (CRIMES[cid].cls === 2) out.milderGrave++; }
  }
  out.careDay = e.money.care;   // övervakningen och vården mot start (pengar per dag, minus = kostar)
  out.revDay = e.money.rev;     // böterna och konfiskeringen mot start (plus = in)
  out.prisonRise = st.mul?.prisoners ?? 1;
  out.sinceReform = st.last != null ? Math.max(0, day - st.last) : 9999;
  out.shame = e.shame;
  out.fear0 = Math.round(e.fear0 * 10) / 10;
  out.fear = Math.round((Number.isFinite(st.fear) ? st.fear : e.fear0) * 10) / 10;
  out.fearD = Math.round((out.fear - out.fear0) * 10) / 10;
  return out;
}
// händelsernas val metod: 'human' | 'grym' — det brott vars avrättning är grymmast (human) eller mest
// human (grym) får nästa metod åt det hållet → { cid, from, to } eller null
export function stepMethod(st, laws, ctx, dir) {
  const e = sentEffects(st, laws, ctx);
  const ds = CRIME_IDS.filter((c) => e.items[c].eff.t === 'death' && !e.items[c].fr.commuted);
  if (!ds.length) return null;
  const hum = (c) => METHODS[e.items[c].eff.m]?.hum ?? 4;
  ds.sort((a, b) => (dir === 'human' ? hum(a) - hum(b) : hum(b) - hum(a)) || CRIMES[b].vol - CRIMES[a].vol);
  const cid = ds[0], from = e.items[cid].eff.m || 'injection', h0 = hum(cid);
  const ok = METHOD_IDS.filter((m) => methodOk(m, laws, ctx) && (dir === 'human' ? METHODS[m].hum > h0 : METHODS[m].hum < h0));
  if (!ok.length) return null;
  ok.sort((a, b) => Math.abs(METHODS[a].hum - h0) - Math.abs(METHODS[b].hum - h0) || (dir === 'human' ? METHODS[a].fear - METHODS[b].fear : METHODS[b].fear - METHODS[a].fear));
  return { cid, from, to: ok[0] };
}
export const fearLevel = (f) => (f >= 75 ? 'extreme' : f >= 55 ? 'high' : f >= 35 ? 'mid' : f >= 15 ? 'low' : null);
export const FEAR_NAME = { extreme: 'SKRÄCKVÄLDE', high: 'FOLKET ÄR SKRÄCKSLAGET', mid: 'FOLK ÄR RÄDDA', low: 'ORO FÖR STATEN' };
// händelsernas val straff: [mål, riktning] — målet är ett brott, 'mildast'/'hardast' (mot start), 'fangelse'
// (brottet som fyller fängelserna mest), eller ett straff ('death', 'corporal', 'kin', 'labor' … alla TYPE_IDS;
// 'dod' = 'death') = första brottet som har det
export const SENT_TARGETS = ['mildast', 'hardast', 'fangelse', 'dod', ...TYPE_IDS];
export function pickCrime(st, laws, ctx, target) {
  if (CRIMES[target]) return target;
  const e = sentEffects(st, laws, ctx);
  const tp = target === 'dod' ? 'death' : target;
  if (target === 'fangelse') return prisonOrder(e)[0] || null;
  let best = null, bv = target === 'mildast' ? Infinity : -Infinity;
  for (const cid of CRIME_IDS) {
    const it = e.items[cid];
    if (it.off) continue;
    if (TYPES[tp]) { if (it.eff.t === tp) return cid; continue; }
    // lika mot start: det mildaste bland de vanliga medelsvåra/grova brotten, det hårdaste som fyller fängelserna mest
    const tie = target === 'mildast' ? -1e-3 * CRIMES[cid].vol * (CRIMES[cid].cls > 0) : 1e-4 * CRIMES[cid].vol * yrsOf(it.eff, it.fr);
    const d = (sevOf(it.eff, ctx, it.fr) - sevOf(it.ref, ctx, it.fr)) * CRIMES[cid].vis + tie;
    if (target === 'mildast' ? d < bv : d > bv) { bv = d; best = cid; }
  }
  return best;
}
// V5.31: brotten efter hur många fångår de ger (de som sitter inne för brottet), flest först
function prisonOrder(e) {
  return CRIME_IDS.filter((c) => !e.items[c].off && yrsOf(e.items[c].eff, e.items[c].fr) >= 0.3)
    .sort((a, b) => yrsOf(e.items[b].eff, e.items[b].fr) * CRIMES[b].vol * e.items[b].m - yrsOf(e.items[a].eff, e.items[a].fr) * CRIMES[a].vol * e.items[a].m);
}
// V5.31 händelsernas val straffTyp: [mål, straffart] — målet som i straff (ett brott, 'mildast', 'hardast',
// 'fangelse' eller en straffart = brotten som har den), och det första av dem där lagen tillåter straffarten
// får den (med en längd mitt i ramen). → { cid, from, to } eller null om inget brott går
export function typeChoice(st, laws, ctx, choice) {
  const [tg, typ] = Array.isArray(choice) ? choice : [];
  if (!st?.start || !TYPES[typ]) return null;
  const e = sentEffects(st, laws, ctx);
  const tp = tg === 'dod' ? 'death' : tg;
  let cands;
  if (CRIMES[tg]) cands = [tg];
  else if (tg === 'fangelse') cands = prisonOrder(e);
  else if (TYPES[tp]) cands = CRIME_IDS.filter((c) => e.items[c].eff.t === tp);
  else { const c = pickCrime(st, laws, ctx, tg); cands = c ? [c] : []; }
  for (const cid of cands) {
    const fr = frameOf(cid, laws, ctx), F = fr.types[typ];
    if (fr.off || !F?.ok || e.items[cid].eff.t === typ) continue;
    const ys = LEN(typ) ? YEARS.filter((y) => y >= F.lo - 1e-9 && y <= F.hi + 1e-9) : null;
    const to = ys ? { t: typ, y: ys[Math.floor(ys.length / 3)] } : typ === 'death' ? deathOf('injection', laws, ctx) : { t: typ };
    return { cid, from: { ...st.cur[cid] }, to };
  }
  return null;
}

// V5.31: en domsrubrik till nyhetsbandet — ett brott vars straff ändrats mot start, och en rad ur NEWS[straffart]
// (radsla-news.js VERDICT_NEWS; dödsstraffet: 'death_hell' / 'death_human' / 'death'). {brott} fylls i här,
// {stad} {huvudstad} {rike} i main.js. → text eller null
export function pickVerdict(st, laws, ctx, NEWS) {
  if (!st?.start || !NEWS) return null;
  const e = sentEffects(st, laws, ctx);
  const ch = CRIME_IDS.filter((c) => !e.items[c].off && !same(e.items[c].eff, e.items[c].ref));
  if (!ch.length) return null;
  const cid = ch[Math.floor(Math.random() * ch.length)], x = e.items[cid].eff;
  const M = x.t === 'death' && !e.items[cid].fr.commuted ? METHODS[x.m] : null;
  const list = (M && (M.hell ? NEWS.death_hell : M.hum >= 3 ? NEWS.death_human : null)) || NEWS[x.t];
  if (!list?.length) return null;
  return list[Math.floor(Math.random() * list.length)].replace(/\{brott\}/g, CRIMES[cid].name.split(' \u{2014} ')[0].toLowerCase());
}

// ---------- fliken ⚖️ STRAFFEN ----------
// api (main.js): { st, laws, ctx, ind, goal, pp, deltaHtml, setPreview, apply, rerender, toast }
let draft = null, draftOf = null;
const nf = (v, d = 1) => {
  const x = Math.round(v * 10 ** d) / 10 ** d;
  return String(Object.is(x, -0) ? 0 : x).replace('.', ',');
};
const sgnPct = (f) => { const p = Math.round((f - 1) * 100); return `${p > 0 ? '+' : ''}${p} %`; };
const moneyDay = (m) => `${m > 0 ? '+' : m < 0 ? '-' : '\u{00B1}'}${money(Math.abs(m))} / DAG`;
const escH = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function renderSentTab(body, api) {
  const { st, laws, ctx } = api;
  if (!st) {
    const g = document.createElement('div');
    g.className = 'natgroup';
    g.innerHTML = '<div class="gtitle">▸ STRAFFEN</div><div class="ftext">STATISTIKEN LADDAS FORTFARANDE — FÖRSÖK IGEN OM EN STUND.</div>';
    body.appendChild(g);
    return;
  }
  const key = JSON.stringify(st.cur);
  if (!draft || draftOf !== key) { draft = cloneSent(st.cur); draftOf = key; }
  // utkastet hålls lagligt (lagarna kan ha ändrats sedan det skrevs)
  for (const cid of CRIME_IDS) draft[cid] = clampSent(draft[cid] || st.cur[cid], cid, laws, ctx);
  const wrap = document.createElement('div');
  wrap.className = 'bgwrap stwrap';
  body.appendChild(wrap);
  const ind = api.ind || {}, goal = api.goal || {};
  const eCur = () => sentEffects(st, laws, ctx);
  const eDraft = () => sentEffects(st, laws, ctx, draft);

  // ▸ STRAFFEN — ramen, fångarna, pengarna och omvärlden
  const g0 = document.createElement('div');
  g0.className = 'natgroup';
  wrap.appendChild(g0);
  const prop = document.createElement('div');
  const drawSummary = () => {
    const ec = eCur(), ed = eDraft();
    const L = laws || {};
    const p = PUN[L.punishments] || PUN.balanced, D = DP[L.death_penalty] || DP.notinuse;
    const deaths = CRIME_IDS.filter((c) => ec.items[c].eff.t === 'death').length;
    const fearNow = Number.isFinite(st.fear) ? st.fear : ec.fear0;
    // V5.31: straffarterna och styret
    const frs = CRIME_IDS.map((c) => frameOf(c, laws, ctx));
    const regLocked = TYPE_IDS.filter((t) => TYPES[t].reg && !regOk(TYPES[t].reg, ctx)).length + METHOD_IDS.filter((m) => METHODS[m].reg && !regOk(METHODS[m].reg, ctx)).length;
    const offN = frs.filter((f) => f.off).length;
    const usedT = new Set(CRIME_IDS.filter((c) => !ec.items[c].off).map((c) => ec.items[c].eff.t)).size;
    const okT = TYPE_IDS.filter((t) => frs.some((f) => !f.off && f.types[t].ok)).length;
    g0.innerHTML = `<div class="gtitle">▸ STRAFFEN \u{2014} VAD VARJE BROTT GER</div>
      <div class="mgrid bgsum">
        <div>STRAFFLAGEN<b>${lawName('punishments', L.punishments || 'balanced')}</b><small>LÄNGST ${p.max.map((m, i) => `${CLS_NAME[i]} ${m ? fmtY(Math.min(m, D.cap ?? 99)) : 'INGET FÄNGELSE'}`).join(' \u{00B7} ')}${p.note ? ' \u{00B7} ' + p.note : ''}</small></div>
        <div>DÖDSSTRAFFET<b>${lawName('death_penalty', L.death_penalty || 'notinuse')}</b><small>${D.tier ? `FÅR DÖMAS UT FÖR ${DP_TIER_NAME[D.tier]}${D.commuted ? ' \u{2014} MEN VERKSTÄLLS INTE' : ''}${D.mandatory ? ' \u{2014} OBLIGATORISKT FÖR MORD OCH SMUGGLING' : ''}` : (D.note || 'FÅR INTE DÖMAS UT')}</small></div>
        <div>KRIMINALVÅRDEN<b>${lawName('rehabilitation', L.rehabilitation || 'balanced')}</b><small>${(REHAB[L.rehabilitation] || REHAB.balanced).rec < 0 ? 'LÄNGRE STRAFF GER FÄRRE ÅTERFALL' : 'LÄNGRE STRAFF LÄR UT BROTT \u{2014} FLER ÅTERFALL'}</small></div>
        <div>RÄTTEGÅNGARNA<b>${lawName('trials', L.trials || 'balanced')}</b><small>NYA STRAFF SLÅR IGENOM ${nf(TRIAL_SPEED[L.trials] || 1, 1)} \u{00D7} SÅ FORT</small></div>
        <div>FÅNGAR<b>${fmtInd('prisoners', ind.prisoners)}</b><small>MOT START ${sgnPct(st.mul?.prisoners ?? 1)} \u{00B7} MÅLET ${sgnPct(ec.prisMul)} \u{00B7} FULLT TILL ${fmtInd('prisonocc', ind.prisonocc)}</small></div>
        <div>STRAFFEN KOSTAR<b style="color:${ec.moneyDay < -1e-3 ? 'var(--red)' : ec.moneyDay > 1e-3 ? '#4ae37a' : 'inherit'}">${moneyDay(ec.moneyDay)}</b><small>MOT START \u{00B7} ${nf(ec.pct, 2)} % AV BNP PER ÅR \u{00B7} FÄNGELSER ${moneyDay(ec.money.prison)} \u{00B7} ÖVERVAKNING & VÅRD ${moneyDay(ec.money.care)} \u{00B7} BÖTER & BESLAG ${moneyDay(ec.money.rev)}</small></div>
        <div>STYRET<b>DEMOKRATIINDEX ${nf(demoOf(ctx), 1)}</b><small>${regLocked ? `${regLocked} STRAFF OCH METODER KRÄVER ETT OFRIARE STYRE ELLER EN AUKTORITÄR IDEOLOGI` : 'INGET STRAFF ÄR LÅST AV STYRET'}${offN ? ` \u{00B7} ${offN} BROTT FINNS INTE UNDER DINA LAGAR` : ''}</small></div>
        <div>STRAFFARTERNA<b>${usedT} AV ${TYPE_IDS.length} I BRUK</b><small>${okT} GÅR ATT DÖMA UT FÖR NÅGOT BROTT \u{00B7} ${CRIME_IDS.length} BROTT \u{00B7} ${METHOD_IDS.length} SÄTT ATT VERKSTÄLLA DÖDSSTRAFFET</small></div>
        <div>OMVÄRLDEN<b style="color:${ec.shame > 0 ? 'var(--red)' : 'inherit'}">${ec.shame > 0 ? `FÖRDÖMER (${nf(ec.shame, 0)})` : 'TIGER'}</b><small>${deaths ? `DÖDSSTRAFF FÖR ${deaths} BROTT` : 'INGET DÖDSSTRAFF'}</small></div>
        <div id="stFear">\u{1F628} RÄDSLAN<b style="color:${fearNow - ec.fear0 > 15 ? 'var(--red)' : fearNow - ec.fear0 > 5 ? 'var(--amber)' : 'inherit'}">${nf(fearNow, 0)} / 100${fearLevel(fearNow - ec.fear0) ? ' \u{2014} ' + FEAR_NAME[fearLevel(fearNow - ec.fear0)] : ''}</b><small>VID START ${nf(ec.fear0, 0)} \u{00B7} MÅLET ${nf(ec.fear, 0)}${Math.abs(ed.fear - ec.fear) > 0.5 ? ` \u{00B7} MED REFORMEN ${nf(ed.fear, 0)}` : ''} \u{00B7} FOLKET SLUTAR PROTESTERA, MEN TURISTERNA, FRIHETEN OCH DE UNGA FÖRSVINNER</small></div>
      </div>
      <div class="ftext">VÄLJ STRAFF FÖR VARJE BROTT. ALLT RÄKNAS MOT LANDETS VERKLIGA STARTLÄGE \u{2014} ETT ORÖRT STRAFF ÄNDRAR INGENTING. STRÄNGARE STRAFF AVSKRÄCKER (MINDRE OCH MINDRE FÖR VARJE STEG) MEN FYLLER FÄNGELSERNA OCH KOSTAR. MILDARE STRAFF ÄR BILLIGA OCH FRIA \u{2014} OCH BROTTEN ÖKAR. LAGARNA (STRAFFEN, DÖDSSTRAFFET, KRIMINALVÅRDEN, RÄTTEGÅNGARNA M.FL.) SÄTTER RAMEN. VERKAN KOMMER GRADVIS UNDER ETT HALVÅR TILL ETT ÅR.</div>`;
    const ch = sentChanged(st.cur, draft);
    prop.className = 'bgprop' + (ch.length ? '' : ' idle');
    if (!ch.length) { prop.innerHTML = '<span class="lctxt">VÄLJ ETT NYTT STRAFF NEDAN FÖR ATT SKRIVA EN STRAFFREFORM. INGET ÄNDRAS FÖRRÄN DU LÄGGER FRAM DEN.</span>'; return; }
    const cost = sentCost(st.cur, draft);
    const gr = sentGriev(st, st.cur, draft, laws, ctx);
    const dm = ed.moneyDay - ec.moneyDay;
    prop.innerHTML = `<span class="lctxt">\u{1F4DD} DIN STRAFFREFORM: ${ch.length} BROTT \u{00B7} FÅNGAR ${sgnPct(ed.prisMul / ec.prisMul)} \u{00B7} STATSKASSAN <b style="color:${dm >= 0 ? '#4ae37a' : 'var(--red)'}">${moneyDay(dm)}</b>`
      + (ed.shame > ec.shame ? ` \u{00B7} <span style="color:var(--red)">OMVÄRLDEN FÖRDÖMER +${nf(ed.shame - ec.shame, 0)}</span>` : '')
      + (ed.fear > ec.fear + 0.5 ? ` \u{00B7} <span style="color:var(--red)">\u{1F628} RÄDSLAN +${nf(ed.fear - ec.fear, 0)}</span>` : ed.fear < ec.fear - 0.5 ? ` \u{00B7} <span style="color:#4ae37a">\u{1F628} RÄDSLAN ${nf(ed.fear - ec.fear, 0)}</span>` : '')
      + (gr.length ? `<br><span style="color:var(--red)">MISSNÖJE: ${gr.map(([k, x]) => `${GRIEV_KINDS[k].icon} ${GRIEV_KINDS[k].name} +${nf(x, 0)}`).join(' \u{00B7} ')}</span>` : '') + '</span>';
    const ok = document.createElement('button');
    ok.className = 'lcbtn ok';
    ok.id = 'stApply';
    ok.innerHTML = `\u{2714} LÄGG FRAM STRAFFREFORMEN \u{2014} ${cost} \u{2696}\u{FE0F}`;
    ok.disabled = (api.pp || 0) < cost;
    ok.addEventListener('click', () => api.apply(cloneSent(draft)));
    const no = document.createElement('button');
    no.className = 'lcbtn no';
    no.textContent = '\u{2716} RIV FÖRSLAGET';
    no.addEventListener('click', () => { draft = cloneSent(st.cur); api.rerender(); });
    prop.append(ok, no);
  };
  wrap.appendChild(prop);
  drawSummary();

  // brotten
  const g = document.createElement('div');
  g.className = 'natgroup';
  g.innerHTML = '<div class="gtitle">▸ BROTTEN OCH STRAFFEN</div>';
  const list = document.createElement('div');
  list.className = 'bglist stlist';
  let lastGrp = null;
  for (const cid of CRIME_IDS) {
    const C = CRIMES[cid];
    const fr = frameOf(cid, laws, ctx);
    // V5.31: brotten i grupper
    if (C.grp !== lastGrp) {
      lastGrp = C.grp;
      const h = document.createElement('div');
      h.className = 'stgrp';
      h.textContent = `\u{25B8} ${GROUPS[C.grp] || ''}`;
      list.appendChild(h);
    }
    const k0 = Object.keys(C.ind).find((k) => fin(ind[k])) || Object.keys(C.ind)[0];
    const row = document.createElement('div');
    row.className = 'bgrow strow' + (fr.off ? ' stoff' : '');
    row.dataset.k = cid;
    const v = k0 ? ind[k0] : undefined, t = k0 ? goal[k0] : undefined;
    const arrow = k0 && fin(v) && fin(t) && fmtInd(k0, v) !== fmtInd(k0, t) ? ` <span class="${t < v ? 'dp' : 'dn'}">\u{2192} ${fmtInd(k0, t)}</span>` : '';
    const ref = clampSent(st.start[cid], cid, laws, ctx, fr);
    const locked = TYPE_IDS.filter((x) => !fr.types[x].ok);
    const meas = k0 && IND[k0] ? `${IND[k0].name.toUpperCase()} ${fmtInd(k0, v)}${arrow}` : Object.keys(C.natw || {}).map((k) => (STATS[k]?.name || k).toUpperCase()).join(', ');
    row.innerHTML = `<div class="bglab">${C.icon} ${C.name}<small>${CLS_NAME[C.cls]} BROTT${C.political ? ' \u{00B7} POLITISKT' : ''} \u{00B7} ${meas}</small>`
      + `<small class="strange">${fr.off ? `\u{1F6AB} INTE ETT BROTT: ${fr.offWhy}` : `LAGEN TILLÅTER: ${frameText(fr)}`}</small></div>`
      + `<div class="stctl"><select class="stsel" aria-label="STRAFF FÖR ${C.name}">${TYPE_IDS.map((x) => {
        const F = fr.types[x];
        return `<option value="${x}"${F.ok ? '' : ' disabled'} title="${escH(F.ok ? TYPES[x].desc : F.why)}">${F.ok ? '' : '\u{1F512} '}${TYPES[x].name}${F.ok ? '' : ' \u{2014} ' + escH(F.why)}</option>`;
      }).join('')}</select><select class="stmeth" aria-label="AVRÄTTNINGSMETOD FÖR ${C.name}">${METHOD_IDS.map((m) => {
        const F = fr.methods[m], M = METHODS[m];
        return `<option value="${m}"${F.ok ? '' : ' disabled'} title="${escH(F.ok ? M.desc : F.why)}">${F.ok ? '' : '\u{1F512} '}${M.icon} ${M.name}${M.hell ? ' \u{2014} HELL NO' : M.hum >= 3 ? ' \u{2014} HUMAN' : ''}${F.ok ? '' : ' \u{2014} ' + escH(F.why)}</option>`;
      }).join('')}</select><input type="range" class="bgrange" min="0" max="0" step="1" aria-label="LÄNGD"></div>`
      + `<div class="bgval"><b></b><small>START ${fmtSent(st.start[cid])}${same(ref, st.start[cid]) ? '' : ` (LAGEN: ${fmtSent(ref)})`}</small></div>`
      + `<div class="bgfx"></div>`;
    const sel = row.querySelector('select.stsel'), meth = row.querySelector('select.stmeth'), inp = row.querySelector('input'), val = row.querySelector('.bgval b'), fx = row.querySelector('.bgfx');
    const yearsFor = (tp) => { const F = fr.types[tp]; return YEARS.filter((y) => y >= F.lo - 1e-9 && y <= F.hi + 1e-9); };
    const sync = () => {
      const s = draft[cid];
      sel.value = s.t;
      sel.disabled = !!fr.off;   // V5.31: inte ett brott under lagarna
      meth.style.display = s.t === 'death' && !fr.commuted ? '' : 'none';
      if (s.t === 'death') meth.value = s.m || 'injection';
      if (LEN(s.t)) {
        const ys = yearsFor(s.t);
        inp.style.visibility = 'visible';
        inp.max = String(Math.max(0, ys.length - 1));
        inp.value = String(Math.max(0, ys.indexOf(snapY(s.y))));
        inp.disabled = ys.length < 2;
      } else { inp.style.visibility = 'hidden'; inp.disabled = true; }
    };
    const refresh = () => {
      const s = draft[cid];
      val.textContent = fmtSent(s);
      val.className = same(s, st.cur[cid]) ? '' : 'pend';
      const e = sentEffects(st, laws, ctx, { ...st.cur, [cid]: s });
      const it = e.items[cid];
      const bits = [];
      if (Math.abs(it.m - 1) > 0.005) bits.push(`<span class="${it.m < 1 ? 'dp' : 'dn'}">${C.name.split(' ')[0]} ${sgnPct(it.m)} MOT START</span>`);
      const cm = e.moneyDay - sentEffects(st, laws, ctx, { ...st.cur, [cid]: ref }).moneyDay;
      if (Math.abs(cm) > 1e-3) bits.push(`<span class="${cm > 0 ? 'dp' : 'dn'}">STATSKASSAN ${moneyDay(cm)}</span>`);
      // V5.31: återfallen och fri- och rättigheterna
      if (Math.abs(it.rec || 0) > 0.2) bits.push(`<span class="${it.rec < 0 ? 'dp' : 'dn'}">ÅTERFALL ${it.rec > 0 ? 'FLER' : 'FÄRRE'}</span>`);
      if (civOf(s, fr) < civOf(ref, fr) - 1e-6) bits.push('<span class="dn">FRI- OCH RÄTTIGHETER \u{2193}</span>');
      if (TYPES[s.t].reg) bits.push('<span class="dc">BARA I OFRIA LÄNDER</span>');
      if (fr.off) { fx.innerHTML = '<span class="dc">INTE ETT BROTT UNDER DINA LAGAR \u{2014} STRAFFET GÄLLER INTE</span>'; return; }
      if (s.t === 'death' && !fr.commuted) {
        const pop = ind.pop || 0, rate = ind[k0] || 0;
        const solved = (cid === 'murder' ? ind.murdersolved : ind.clearance) ?? 40;
        if (IND[k0]?.fmt === 'per100k' && pop) bits.push(`<span class="dn">\u{2248} ${Math.round(rate * pop / 1e5 * solved / 100 * 0.6)} AVRÄTTNINGAR PER ÅR</span>`);
      }
      if (s.t === 'death' && fr.commuted) bits.push('<span class="dc">DOMARNA OMVANDLAS TILL LIVSTID</span>');
      if (s.t === 'death' && !fr.commuted && METHODS[s.m]) {
        const M = METHODS[s.m];
        bits.push(`<span class="${M.hell ? 'dn' : M.hum >= 3 ? 'dp' : 'dc'}">${M.icon} ${M.hell ? 'HELL NO \u{2014} RÄDSLAN SPRIDER SIG' : M.hum >= 3 ? 'HUMANT \u{2014} MINDRE FÖRDÖMANDE' : M.name}</span>`);
      }
      fx.innerHTML = bits.length ? bits.join(' \u{00B7} ') : '<span class="dc">SOM VID START</span>';
    };
    const preview = () => {
      const was = st.cur[cid], now = draft[cid];
      const e0 = sentEffects(st, laws, ctx), e1 = sentEffects(st, laws, ctx, { ...st.cur, [cid]: now });
      const head = `<span class="dc">${C.icon} ${C.name}: ${fmtSent(was)} \u{2192} ${fmtSent(now)}</span>`;
      const lockTxt = locked.length ? `<span class="lawdesc">\u{1F512} ${locked.slice(0, 4).map((x) => `${TYPES[x].name} ${fr.types[x].why}`).join(' \u{00B7} ')}${locked.length > 4 ? ' \u{2026}' : ''}</span>` : '';
      if (same(was, now)) { api.setPreview(`${head} &nbsp; SOM IDAG \u{00B7} LAGEN TILLÅTER: ${frameText(fr)}<span class="lawdesc">${C.desc} ${TYPES[now.t].desc}</span>${lockTxt}`); return; }
      const m0 = e0.items[cid].m, m1 = e1.items[cid].m;
      const dn = {};
      for (const k of new Set([...Object.keys(e0.nat), ...Object.keys(e1.nat)])) { const x = Math.round((e1.nat[k] || 0) - (e0.nat[k] || 0)); if (x) dn[k] = x; }
      const dm = e1.moneyDay - e0.moneyDay;
      const parts = [`<span class="${m1 < m0 ? 'dp' : 'dn'}">${IND[k0]?.name.toUpperCase() || C.name} ${sgnPct(m1 / m0)}${fin(v) ? ` (${fmtInd(k0, v)} \u{2192} ${fmtInd(k0, v * m1 / m0)})` : ''}</span>`,
        `<span class="dc">FÅNGAR ${sgnPct(e1.prisMul / e0.prisMul)}</span>`];
      if (Math.abs(dm) > 1e-3) parts.push(`<span class="${dm > 0 ? 'dp' : 'dn'}">STATSKASSAN ${moneyDay(dm)}</span>`);
      if (e1.shame > e0.shame) parts.push(`<span class="dn">OMVÄRLDEN FÖRDÖMER +${nf(e1.shame - e0.shame, 0)}</span>`);
      if (Math.abs(e1.fear - e0.fear) > 0.5) parts.push(`<span class="${e1.fear > e0.fear ? 'dn' : 'dp'}">\u{1F628} RÄDSLAN ${e1.fear > e0.fear ? '+' : ''}${nf(e1.fear - e0.fear, 0)}</span>`);
      // V5.31: återfallen och demokratiindexets fri- och rättigheter
      const dr = (e1.add.recidivism || 0) - (e0.add.recidivism || 0), dc = (e1.add.demo_civ || 0) - (e0.add.demo_civ || 0);
      if (Math.abs(dr) > 0.05) parts.push(`<span class="${dr < 0 ? 'dp' : 'dn'}">ÅTERFALL ${dr > 0 ? '+' : ''}${nf(dr, 1)} %-ENH.</span>`);
      if (Math.abs(dc) > 0.005) parts.push(`<span class="${dc > 0 ? 'dp' : 'dn'}">FRI- OCH RÄTTIGHETER ${dc > 0 ? '+' : ''}${nf(dc, 2)}</span>`);
      api.setPreview(`${head} &nbsp; ${parts.join(' &nbsp; ')} &nbsp; ${Object.keys(dn).length ? api.deltaHtml(dn) : ''}<span class="lawdesc">${TYPES[now.t].desc}${now.t === 'death' && METHODS[now.m] ? ' ' + METHODS[now.m].desc : ''} VERKAN KOMMER GRADVIS.</span>${lockTxt}`);
    };
    sel.addEventListener('change', () => {
      const tp = sel.value;
      if (!fr.types[tp]?.ok) { sync(); return; }
      if (LEN(tp)) {
        const ys = yearsFor(tp);
        const y0 = LEN(draft[cid].t) ? draft[cid].y : ys[Math.floor(ys.length / 3)];
        draft[cid] = { t: tp, y: ys.reduce((b, x) => (Math.abs(x - y0) < Math.abs(b - y0) ? x : b), ys[0]) };
      } else draft[cid] = tp === 'death' ? deathOf(draft[cid].m || (st.cur[cid].t === 'death' ? st.cur[cid].m : 'injection'), laws, ctx) : { t: tp };
      sync(); refresh(); preview(); drawSummary();
    });
    meth.addEventListener('change', () => {
      if (draft[cid].t !== 'death' || !fr.methods[meth.value]?.ok) { sync(); return; }
      draft[cid] = { t: 'death', m: meth.value };
      sync(); refresh(); preview(); drawSummary();
    });
    inp.addEventListener('input', () => {
      const ys = yearsFor(draft[cid].t);
      draft[cid] = { t: draft[cid].t, y: ys[Number(inp.value)] ?? ys[0] };
      refresh(); preview(); drawSummary();
    });
    for (const el of [sel, meth, inp, row.querySelector('.bglab')]) { el.addEventListener('mouseenter', preview); el.addEventListener('focus', preview); }
    sync(); refresh();
    list.appendChild(row);
  }
  g.appendChild(list);
  wrap.appendChild(g);

  // ▸ STRAFFARTERNA (V5.31) — vad varje straff gör, och vad som krävs för att få döma ut det
  const gT = document.createElement('div');
  gT.className = 'natgroup';
  const frsT = CRIME_IDS.map((c) => frameOf(c, laws, ctx)).filter((f) => !f.off);
  const ecT = eCur();
  const tags = (t) => {
    const T = TYPES[t], o = [];
    const cost = (T.yrs(4) * T.cost + (T.care || 0) - (T.rev || 0));
    o.push(cost > 1 ? 'DYRT' : cost > 0.15 ? 'KOSTAR' : cost < -0.05 ? 'STATEN TJÄNAR' : 'BILLIGT');
    if ((T.rec || 0) < -0.5) o.push('FÄRRE ÅTERFALL'); else if ((T.rec || 0) > 0.5) o.push('FLER ÅTERFALL');
    if (FEAR_TYPE[t] || t === 'death') o.push('RÄDSLA');
    if (T.shame) o.push(T.shame >= 2 ? 'OMVÄRLDEN FÖRDÖMER' : 'KRITIK');
    if (T.civ) o.push('KOSTAR FRIHET');
    return o.join(' \u{00B7} ');
  };
  gT.innerHTML = '<div class="gtitle">▸ STRAFFARTERNA \u{2014} VAD DU KAN DÖMA UT</div>' + '<div class="ftext sttypes">' + TYPE_IDS.map((t) => {
    const n = frsT.filter((f) => f.types[t].ok).length, used = CRIME_IDS.filter((c) => !ecT.items[c].off && ecT.items[c].eff.t === t).length;
    const why = n ? '' : (frsT.find((f) => f.types[t].why)?.types[t].why || '');
    return `<div class="sttype${n ? '' : ' locked'}" title="${escH(TYPES[t].desc)}">${TYPES[t].icon} <b>${TYPES[t].name}</b> \u{2014} ${n ? `TILLÅTET FÖR ${n} BROTT${used ? ` \u{00B7} I BRUK FÖR ${used}` : ''}` : `\u{1F512} ${escH(why)}`}<br><small>${tags(t)}${TYPES[t].reg ? ` \u{00B7} BARA MED DEMOKRATIINDEX HÖGST ${nf(TYPES[t].reg.demo, 1)} ELLER AUKTORITÄR IDEOLOGI` : ''}</small></div>`;
  }).join('') + '</div>';
  wrap.appendChild(gT);

  // ▸ ÅTERSTÄLL
  const g9 = document.createElement('div');
  g9.className = 'natgroup';
  g9.innerHTML = '<div class="gtitle">▸ HELA REFORMEN</div>';
  const acts = document.createElement('div');
  acts.className = 'macts';
  const btn = (html, title, fn) => {
    const x = document.createElement('button');
    x.className = 'lawopt';
    x.innerHTML = html;
    x.title = title;
    x.addEventListener('mouseenter', () => api.setPreview(`<span class="dc">${title}</span>`));
    x.addEventListener('click', fn);
    acts.appendChild(x);
  };
  btn('\u{21BA} TILLBAKA TILL STARTLÄGET', 'FYLLER I FÖRSLAGET MED LANDETS VERKLIGA STRAFF (KLÄMDA I DINA LAGAR) \u{2014} LÄGG FRAM DET FÖR ATT ÅNGRA ALLT', () => {
    draft = {}; for (const cid of CRIME_IDS) draft[cid] = clampSent(st.start[cid], cid, laws, ctx); api.rerender();
  });
  btn('\u{2B06}\u{FE0F} SKÄRP ALLT ETT STEG', 'VARJE BROTT FÅR NÄSTA STRÄNGARE STRAFF SOM LAGEN TILLÅTER (INTE DE HÅRDA STRAFFEN)', () => {
    for (const cid of CRIME_IDS) draft[cid] = stepSentence(draft[cid], cid, 1, laws, ctx); api.rerender();
  });
  btn('\u{2B07}\u{FE0F} MILDRA ALLT ETT STEG', 'VARJE BROTT FÅR NÄSTA MILDARE STRAFF SOM LAGEN TILLÅTER', () => {
    for (const cid of CRIME_IDS) draft[cid] = stepSentence(draft[cid], cid, -1, laws, ctx); api.rerender();
  });
  if (st.log?.length) {
    const lg = document.createElement('div');
    lg.className = 'ftext';
    lg.innerHTML = st.log.slice(0, 6).map((x) => `DAG ${x.day}: ${escH(x.t)}`).join('<br>');
    g9.appendChild(lg);
  }
  g9.appendChild(acts);
  wrap.appendChild(g9);
}
// testkrokar: förslaget som fliken visar
export function sentDraft() { return draft; }
// cur = straffen som gäller nu (annars skriver fliken över utkastet nästa gång den ritas)
export function setSentDraft(d, cur = null) { draft = d ? cloneSent(d) : null; draftOf = d && cur ? JSON.stringify(cur) : null; }
