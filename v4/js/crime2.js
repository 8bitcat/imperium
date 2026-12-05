// IMPERIUM V5.24 BROTT 2 — många fler brott, deras orsaker, lagarnas effekter och krönikan.
// Carl: «Lägg också till många många fler brott och fler events som är kopplade till brott,
// och utöka brottsstatistiken.»
//
// 35 nya mått i statistiken (statistics.js läser in dem: BR2_INDICATORS läggs till i
// INDICATORS, br2Model uppskattar dem per land, br2Follow låter dem följa sina orsaker och
// BR2_LAW_EFFECTS är de befintliga lagarnas effekter på dem). Verkliga tal ligger i BR2_T,
// allt annat är modeller som märks ~ — samma orsaker som de gamla brotten: mordtal,
// klyftor, städer, rättsstat, korruption, välstånd, gäng, alkohol och narkotika.
// Familjerna (se followers i statistics.js):
//   viol  våld, sexualbrott, brott i familjen och mot barn, upplopp, näthat
//   prop  stöld ur bil, metall, båtar, byggen, gods och häleri
//   org   vapen- och människosmuggling, barn i gängen, våld på beställning, beskyddar-
//         verksamhet, vittneshot, terror, dopning
//   eco   mutbrott, skattebrott, kort-, försäkrings- och kärleksbedrägerier, bokföring
//   traf  trafikbrott och drograttfylleri
// Fliken BROTT (main.js renderCrimeTab) får familjerna här (extendCrimeFamilies), fyra nya
// rutor (br2Tiles) och tre nya avsnitt (br2TabHtml): brotten i siffror per familj, de som
// ökar och minskar mest och uppklaringen per brottstyp. Krönikan får rubriker om de nya
// brotten (BR2_NEWS). Händelserna ligger i events/brott2.js (prefix br2_).
import { SHOCKS } from './realism.js';

// ---------- måtten ----------
export const BR2_INDICATORS = [
  // våld, sexualbrott, familj och barn
  { id: 'sexcrime', name: 'Sexualbrott', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.4, unrest: 0.15, welfare: -0.1, freedom: 0.15 }, desc: 'Anmälda sexualbrott per 100 000 invånare och år. Fler anmäls där folk litar på polisen' },
  { id: 'domviolence', name: 'Våld i nära relationer', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.3, welfare: -0.25, qol: -0.1, freedom: 0.1 }, desc: 'Misshandel och hot inom familjen eller mot en partner, anmälda fall per 100 000 och år' },
  { id: 'honorcrime', name: 'Hedersbrott', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { integration: -0.6, freedom: -0.2, welfare: -0.1 }, desc: 'Brott där släkten bestämmer vem någon får träffa, klä sig som eller gifta sig med, anmälda fall per 100 000 och år' },
  { id: 'childabuse', name: 'Brott mot barn', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { welfare: -0.4, safety: -0.2, qol: -0.1 }, desc: 'Barn som misshandlas, hotas eller far illa, anmälda fall per 100 000 invånare och år' },
  { id: 'stalking', name: 'Olaga förföljelse', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.3, freedom: -0.1 }, desc: 'Någon förföljs, bevakas eller kontaktas om och om igen mot sin vilja, per 100 000 och år' },
  { id: 'bluelight', name: 'Våld mot blåljuspersonal', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.4, unrest: 0.5, statepower: -0.2 }, desc: 'Poliser, ambulanspersonal och brandmän som hotas eller angrips i tjänsten, per 100 000 och år' },
  { id: 'riot', name: 'Upplopp', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { unrest: 0.8, stability: -0.4, safety: -0.3 }, desc: 'Våldsamma upplopp och kravaller med stenkastning och bränder, per 100 000 invånare och år' },
  { id: 'hooligan', name: 'Läktarvåld', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.3, unrest: 0.3 }, desc: 'Bråk, pyroteknik och slagsmål kring fotbollsmatcher och andra evenemang, per 100 000 och år' },
  { id: 'nethate', name: 'Näthat', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.2, integration: -0.3, freedom: 0.2, research: 0.1 }, desc: 'Hot, trakasserier och kränkningar på nätet som anmäls, per 100 000 invånare och år' },
  // stöld
  { id: 'fencing', name: 'Häleri', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.3, safety: -0.2, welfare: -0.15 }, desc: 'Någon köper eller säljer saker som de vet är stulna, upptäckta fall per 100 000 och år' },
  { id: 'carbreakin', name: 'Stöld ur bil', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.35, welfare: -0.15, unrest: 0.15 }, desc: 'Inbrott i bilar och stöld av det som ligger i dem, per 100 000 invånare och år' },
  { id: 'metaltheft', name: 'Metallstölder', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.3, factory: -0.1, safety: -0.15 }, desc: 'Koppar från järnvägen, katalysatorer från bilar och kablar från elnätet, per 100 000 och år' },
  { id: 'boattheft', name: 'Båtstölder', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.2, corruption: 0.15 }, desc: 'Stulna båtar och båtmotorer, per 100 000 invånare och år' },
  { id: 'sitetheft', name: 'Stölder på byggen', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.25, factory: -0.1, safety: -0.1 }, desc: 'Verktyg, maskiner och material som stjäls från byggarbetsplatser, per 100 000 och år' },
  { id: 'cargotheft', name: 'Godsstölder', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.3, factory: -0.15, safety: -0.15 }, desc: 'Lastbilar som töms och lager som plundras, upptäckta fall per 100 000 och år' },
  // organiserad brottslighet
  { id: 'armssmuggling', name: 'Vapensmuggling', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.4, corruption: 0.5, statepower: -0.3 }, desc: 'Upptäckta försök att smuggla in vapen och ammunition, per 100 000 invånare och år' },
  { id: 'humansmuggling', name: 'Människosmuggling', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.5, statepower: -0.3, welfare: -0.1 }, desc: 'Upptäckta fall där någon tar betalt för att föra människor olagligt över gränsen, per 100 000 och år' },
  { id: 'gangrecruit', name: 'Barn i gängen', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { welfare: -0.4, integration: -0.4, safety: -0.3, unrest: 0.2 }, desc: 'Barn och unga under 18 som gängen har fått att begå brott åt dem, per 100 000 invånare' },
  { id: 'contractviolence', name: 'Våld på beställning', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.5, corruption: 0.3, statepower: -0.3 }, desc: 'Våldsbrott som gängen beställer och betalar för, ofta utförda av tonåringar, per 100 000 och år' },
  { id: 'racket', name: 'Beskyddarverksamhet', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.6, safety: -0.3, factory: -0.1 }, desc: 'Krogar och butiker som tvingas betala gängen för att få vara i fred, anmälda fall per 100 000 och år' },
  { id: 'witnessintim', name: 'Vittneshot', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.4, statepower: -0.4, safety: -0.3 }, desc: 'Vittnen, brottsoffer och domare som hotas för att tiga (övergrepp i rättssak), per 100 000 och år' },
  { id: 'terror', name: 'Terrorbrott', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { stability: -0.6, unrest: 0.6, safety: -0.4, statepower: -0.2 }, desc: 'Terrordåd, försök och planer som stoppas i tid, per 100 000 invånare och år' },
  { id: 'dopingcrime', name: 'Dopningsbrott', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.2, welfare: -0.1, safety: -0.1 }, desc: 'Innehav av och handel med anabola steroider och andra dopningsmedel, per 100 000 och år' },
  // ekobrott
  { id: 'illegalgambling', name: 'Olagligt spel', group: 'ekb', fmt: 'pct', better: 'low', mode: 'add', min: 1, max: 90,
    fx: { corruption: 8, statepower: -3, freedom: 1 }, desc: 'Andel av allt spel om pengar som sker hos olicensierade bolag och i lönnspelhålor' },
  { id: 'bribecases', name: 'Mutbrott', group: 'ekb', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.2, statepower: 0.3 }, desc: 'Anmälda fall av mutor och bestickning, per 100 000 och år. Fler anmäls där polisen letar' },
  { id: 'taxcrime', name: 'Skattebrott', group: 'ekb', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.3, statepower: 0.2 }, desc: 'Anmälda skattebrott, som falska avdrag och svarta löner, per 100 000 invånare och år' },
  { id: 'cardfraud', name: 'Kortbedrägerier', group: 'ekb', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { research: 0.2, safety: -0.15, corruption: 0.1 }, desc: 'Kortnummer som stjäls och används för att handla, anmälda fall per 100 000 och år' },
  { id: 'insurancefraud', name: 'Försäkringsbedrägerier', group: 'ekb', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.3, welfare: -0.1 }, desc: 'Fejkade olyckor, stölder som aldrig hänt och uppblåsta skador, upptäckta fall per 100 000 och år' },
  { id: 'bookkeeping', name: 'Bokföringsbrott', group: 'ekb', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { corruption: 0.3, statepower: 0.15 }, desc: 'Företag som slarvar bort eller fejkar sin bokföring, anmälda fall per 100 000 och år' },
  { id: 'romancefraud', name: 'Kärleksbedrägerier', group: 'ekb', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { research: 0.15, welfare: -0.1, corruption: 0.1 }, desc: 'Bedragare som låtsas vara förälskade på nätet för att lura till sig pengar, per 100 000 och år' },
  // trafik
  { id: 'trafficcrime', name: 'Trafikbrott', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { statepower: 0.25, safety: -0.1 }, desc: 'Olovlig körning, vårdslöshet i trafik och andra brott mot trafiklagarna, per 100 000 och år' },
  { id: 'drugdriving', name: 'Drograttfylleri', group: 'brt', fmt: 'per100k', better: 'low', mode: 'mul',
    fx: { safety: -0.3, welfare: -0.1, statepower: 0.1 }, desc: 'Förare som kör påverkade av narkotika och åker fast, per 100 000 och år' },
  // rättsväsendet inifrån
  { id: 'policecorrupt', name: 'Poliskorruption', group: 'rtt', fmt: 'score100', better: 'low', mode: 'add', min: 0, max: 100,
    fx: { corruption: 25, statepower: -3, freedom: -2 }, desc: 'Hur vanligt det är att poliser tar mutor, säljer uppgifter eller hjälper kriminella (0 till 100)' },
  { id: 'prisonviolence', name: 'Fängelsevåld', group: 'rtt', fmt: 'per1000', better: 'low', mode: 'mul',
    fx: { welfare: -0.25, statepower: -0.2, corruption: 0.2 }, desc: 'Våld och hot mellan intagna och mot personalen, per 1 000 fångar och år' },
  { id: 'civguns', name: 'Civila vapen', group: 'rtt', fmt: 'per1000', better: null, mode: 'mul',
    fx: { freedom: 0.3, statepower: -0.2 }, desc: 'Skjutvapen som ägs av vanliga människor, lagliga och olagliga, per 1 000 invånare (Small Arms Survey 2017)' },
];

// ---------- verkliga tal (avrundade) ----------
// sexualbrott: BRÅ 2023, ONS 2023 (England och Wales), BKA PKS 2023, FBI 2022 (bara våldtäkt).
// civila vapen: Small Arms Survey 2017, per 1 000 invånare.
export const BR2_T = {
  sexcrime: { '752': 228, '826': 330, '276': 150, '840': 40 },
  civguns: { '840': 1205, '887': 528, '688': 391, '124': 347, '246': 324, '352': 317, '040': 300, '578': 288,
    '756': 276, '554': 263, '752': 231, '586': 223, '276': 196, '250': 196, '368': 196, '862': 185, '036': 145,
    '380': 144, '484': 129, '004': 125, '643': 123, '170': 101, '710': 97, '076': 83, '724': 75, '032': 74,
    '364': 73, '356': 53, '826': 50, '156': 36, '608': 36, '566': 29, '528': 26, '360': 5, '392': 3, '410': 2 },
};

const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ett lands startvärden, uppskattade ur samma orsaker som de gamla brotten
// (x = lokala tal ur setIndicatorData: mordtal H, klyftor G, städer urb, rättsstat law,
// korruption corr, välstånd rich, oro unst, bilar cars, alkohol alc, unga youth,
// brottsklimat C, fungerande stat eff, gängen gng)
export function br2Model(b, x) {
  const { cid, H, G, V, Net, urb, law, corr, rich, unst, cars, alc, youth, C, eff, gng } = x;
  const t = (k) => BR2_T[k]?.[cid];
  const fr = cl((V + 2.5) / 5, 0, 1);                       // fria länder anmäler mer
  const trade = Math.sqrt(((b.exports ?? 30) + (b.imports ?? 35)) / 70);
  const mig = b.migrants ?? 5, old = b.old ?? 8, dU = b.druguse ?? 3;
  return {
    sexcrime: t('sexcrime') ?? 90 * H ** 0.3 * urb * (0.3 + 0.7 * fr) * (0.6 + 0.4 * Math.min(3, rich) ** 0.5),
    domviolence: 200 * H ** 0.4 * (0.8 + alc / 30) * (0.5 + 0.5 * fr) * Math.sqrt(G / 34),
    honorcrime: 0.3 + 0.12 * mig ** 0.8 * (0.4 + 0.6 * fr) + 2 * (1 - fr) * Math.max(0, 1 - rich),
    childabuse: 330 * youth * H ** 0.3 * (0.5 + 0.5 * fr) * (0.6 + 0.4 * law),
    stalking: 25 * urb * (0.4 + 0.6 * fr) * (0.5 + Net / 100),
    bluelight: 60 * H ** 0.4 * urb * Math.sqrt(gng),
    riot: 0.1 + 0.3 * urb * gng + 2 * unst,
    hooligan: 1 + 3 * urb * Math.min(2, rich) ** 0.3 * C ** 0.5,
    nethate: 0.8 * Net * (0.5 + 0.5 * fr) * C ** 0.3,
    fencing: 10 + 25 * law * urb * C ** 0.5 * rich ** 0.1,
    carbreakin: 330 * cars * urb * law * C ** 0.6,
    metaltheft: 5 + 25 * law * corr ** 0.5 * Math.min(2, rich) ** 0.4,
    boattheft: 1 + 30 * Math.min(3, rich) ** 0.3 * law * (Number.isFinite(b.marine) && b.marine > 0 ? 1 : 0.3),
    sitetheft: 5 + 20 * rich ** 0.25 * law * (1 + (b.shadow ?? 20) / 50),
    cargotheft: 2 + 8 * law * urb * corr ** 0.5 * trade,
    armssmuggling: 0.3 + 2 * corr ** 1.2 * (1 + unst) * Math.sqrt(gng) * trade,
    humansmuggling: 0.5 + 3 * corr * (1 + 0.5 * unst) * trade,
    gangrecruit: 2 + 8 * gng ** 1.3 * youth * urb * Math.max(0.5, Math.sqrt(G / 34)),
    contractviolence: 0.2 + 1.5 * gng ** 1.1 * H ** 0.3 * urb * (0.3 + 0.7 * Math.min(1, rich)),
    racket: 1 + 6 * corr * gng * H ** 0.3,
    witnessintim: 3 + 45 * gng ** 0.6 * law * H ** 0.3,
    terror: 0.02 + 0.6 * unst ** 1.5 + 0.01 * urb,
    dopingcrime: 2 + 20 * Math.min(3, rich) ** 0.3 * Math.sqrt(gng) * law,
    illegalgambling: cl(5 + 30 * corr * law + 10 * (1 - fr), 3, 80),
    bribecases: 0.5 + 3 * corr * eff,
    taxcrime: 10 + 2.5 * (b.taxevasion ?? 15) * eff,
    cardfraud: 150 * (Net / 100) * Math.min(4, rich) ** 0.5 * (0.5 + 0.5 * law),
    insurancefraud: 5 + 12 * Math.min(4, rich) ** 0.4 * corr ** 0.5,
    bookkeeping: 3 + 10 * eff * Math.min(4, rich) ** 0.2 * (1 + (b.shadow ?? 20) / 30),
    romancefraud: 1 + 0.05 * Net * Math.min(4, rich) ** 0.3 * old / 15,
    trafficcrime: 80 + 700 * cars * (0.3 + 0.7 * eff) * Math.sqrt(law),
    drugdriving: 1 + 140 * cars * (dU / 5) ** 0.8 * eff,
    policecorrupt: cl(5 + 70 / (1 + Math.exp(2 * ((b.corruptgov ?? 0) + 0.3))), 2, 95),
    prisonviolence: 10 + 40 * ((b.prisonocc ?? 100) / 100) ** 1.2 * corr ** 0.5 * (1.2 - 0.4 * eff),
    civguns: t('civguns') ?? cl(30 + 100 * Math.min(2, rich) ** 0.5 * (1 + 0.5 * unst), 2, 600),
  };
}

// familjerna som följer orsakerna (statistics.js: followers)
export const BR2_FAMILIES = {
  viol: ['sexcrime', 'domviolence', 'honorcrime', 'childabuse', 'stalking', 'bluelight', 'riot', 'hooligan', 'nethate'],
  prop: ['fencing', 'carbreakin', 'metaltheft', 'boattheft', 'sitetheft', 'cargotheft'],
  org: ['armssmuggling', 'humansmuggling', 'gangrecruit', 'contractviolence', 'racket', 'witnessintim', 'terror', 'dopingcrime'],
  eco: ['bribecases', 'taxcrime', 'cardfraud', 'insurancefraud', 'bookkeeping', 'romancefraud'],
  traf: ['trafficcrime', 'drugdriving'],
};
// med i Anmälda brott (de som inte redan räknas som misshandel, hot eller utpressning)
export const BR2_SUM = ['sexcrime', 'stalking', 'bluelight', 'riot', 'fencing', 'carbreakin', 'metaltheft', 'boattheft',
  'sitetheft', 'cargotheft', 'armssmuggling', 'humansmuggling', 'contractviolence', 'witnessintim', 'terror', 'dopingcrime',
  'bribecases', 'taxcrime', 'cardfraud', 'insurancefraud', 'bookkeeping', 'romancefraud', 'trafficcrime', 'drugdriving'];
// med i Brottslighet (indexet)
export const BR2_KEYS = ['sexcrime', 'domviolence', 'childabuse', 'carbreakin', 'metaltheft', 'gangrecruit',
  'contractviolence', 'racket', 'armssmuggling', 'bluelight'];

// de nya brotten följer sina orsaker — kallas inifrån followers med dess hjälpfunktioner
export function br2Follow(o) {
  const { v, set, mulK, d0, ratio, cl: clr, pw, prop, viol, org, rPol, rClr, rAlc, rDrug, gdpR } = o;
  const F = BR2_FAMILIES;
  mulK(F.prop, prop);
  mulK(F.viol, viol);
  mulK(F.org, org);
  // ekobrotten: arbetslöshet och fattigdom lite, uppklaringen avskräcker, rikedom ger mer att fuska med
  const eco = Math.max(0.6, Math.min(1.8, (1 + 0.01 * d0('unemp') + 0.01 * d0('poverty')) * pw(rClr, -0.15) * pw(gdpR, 0.1)));
  mulK(F.eco, eco);
  set('taxcrime', v.taxcrime * pw(clr(ratio('taxevasion'), 0.5, 2), 0.5));
  // alkoholen följer våldet i hemmet och på läktarna
  set('domviolence', v.domviolence * pw(rAlc, 0.4));
  set('hooligan', v.hooligan * pw(rAlc, 0.5));
  // gängen: barnen, beställningsvåldet och vittneshoten följer antalet gängmedlemmar
  const rG = clr(ratio('gangs'), 0.4, 2.5);
  set('gangrecruit', v.gangrecruit * pw(rG, 1) * Math.max(0.6, 1 + 0.02 * d0('youthunemp')));
  set('contractviolence', v.contractviolence * pw(rG, 0.8));
  set('witnessintim', v.witnessintim * pw(rG, 0.5));
  set('racket', v.racket * pw(rG, 0.5));
  // trafiken: fler poliser upptäcker fler trafikbrott, drogerna följer bruket
  set('trafficcrime', v.trafficcrime * pw(rPol, 0.4) * pw(clr(ratio('cars'), 0.5, 2), 0.6));
  set('drugdriving', v.drugdriving * pw(rDrug, 0.8) * pw(rPol, 0.3));
  set('dopingcrime', v.dopingcrime * pw(rDrug, 0.3));
  // rättsväsendet: trånga fängelser ger våld, mutorna smittar polisen
  set('prisonviolence', v.prisonviolence * pw(clr(ratio('prisonocc'), 0.5, 3), 0.8));
  set('policecorrupt', v.policecorrupt + 0.3 * d0('bribery') - 0.1 * d0('policetrust'));
}

// ---------- lagarnas effekter på de nya måtten ----------
// Samma form som LAW_EFFECTS_518: ['*', f] gånger, ['+', n] plus. Bara skillnaden mot
// startläget räknas. ✨/💀-valen skrivs i en vanlig lags storlek — tuning.js skalar dem.
export const BR2_LAW_EFFECTS = {
  policing: {
    abolished: { riot: ['*', 2], bluelight: ['*', 0.7], witnessintim: ['*', 1.5], racket: ['*', 1.8], contractviolence: ['*', 1.6], carbreakin: ['*', 1.5], metaltheft: ['*', 1.5], fencing: ['*', 0.5], gangrecruit: ['*', 1.4], trafficcrime: ['*', 0.4], drugdriving: ['*', 0.4] },
    unarmed: { bluelight: ['*', 1.15], riot: ['*', 1.1] },
    community: { gangrecruit: ['*', 0.85], witnessintim: ['*', 0.85], domviolence: ['*', 1.1], policecorrupt: ['+', -3], riot: ['*', 0.85] },
    oversight: { policecorrupt: ['+', -6], bluelight: ['*', 0.95] },
    tough: { riot: ['*', 0.9], bluelight: ['*', 1.1], policecorrupt: ['+', 2], racket: ['*', 0.85], carbreakin: ['*', 0.9] },
    militarized: { riot: ['*', 0.8], terror: ['*', 0.8], bluelight: ['*', 1.2], policecorrupt: ['+', 4], contractviolence: ['*', 0.8], racket: ['*', 0.8] },
    predictive: { carbreakin: ['*', 0.85], metaltheft: ['*', 0.85], cargotheft: ['*', 0.85], contractviolence: ['*', 0.85], policecorrupt: ['+', 1] },
    secretpolice: { terror: ['*', 0.5], riot: ['*', 0.4], policecorrupt: ['+', 15], witnessintim: ['*', 0.7], nethate: ['*', 0.6], prisonviolence: ['*', 1.3], domviolence: ['*', 0.8] },
    zerocrime: { carbreakin: ['*', 0.8], fencing: ['*', 0.7], trafficcrime: ['*', 1.3], riot: ['*', 0.85], policecorrupt: ['+', 2], racket: ['*', 0.8] },
    kinpunish: { gangrecruit: ['*', 0.8], witnessintim: ['*', 0.8], contractviolence: ['*', 0.85], policecorrupt: ['+', 4], prisonviolence: ['*', 1.2], terror: ['*', 1.1] },
  },
  punishments: {
    forgiveness: { prisonviolence: ['*', 0.6], fencing: ['*', 1.2], carbreakin: ['*', 1.2], contractviolence: ['*', 1.2] },
    abolition: { carbreakin: ['*', 1.2], contractviolence: ['*', 1.25], prisonviolence: ['*', 0.4] },
    minimal: { carbreakin: ['*', 1.1], prisonviolence: ['*', 0.8] },
    restorative: { prisonviolence: ['*', 0.7], gangrecruit: ['*', 0.95], hooligan: ['*', 0.9] },
    low: { prisonviolence: ['*', 0.9] }, tagging: { prisonviolence: ['*', 0.8] },
    harsh: { prisonviolence: ['*', 1.2], carbreakin: ['*', 0.92], contractviolence: ['*', 0.9], gangrecruit: ['*', 1.05] },
    threestrikes: { prisonviolence: ['*', 1.4], contractviolence: ['*', 0.85], witnessintim: ['*', 1.15], gangrecruit: ['*', 1.1] },
    veryharsh: { prisonviolence: ['*', 1.4], contractviolence: ['*', 0.85], gangrecruit: ['*', 1.15] },
    penallabor: { prisonviolence: ['*', 1.6], gangrecruit: ['*', 1.1] },
    kinpunish: { gangrecruit: ['*', 0.85], witnessintim: ['*', 0.85], prisonviolence: ['*', 1.25] },
  },
  firearms: {
    riflehome: { civguns: ['*', 1.5], armssmuggling: ['*', 0.8], contractviolence: ['*', 1.1] },
    bearing: { civguns: ['*', 2], armssmuggling: ['*', 0.6], contractviolence: ['*', 1.3] },
    free: { civguns: ['*', 1.8], armssmuggling: ['*', 0.5], contractviolence: ['*', 1.25] },
    shallissue: { civguns: ['*', 1.4], armssmuggling: ['*', 0.8] }, licensed: { civguns: ['*', 1.15], armssmuggling: ['*', 0.9] },
    redflag: { civguns: ['*', 0.95], domviolence: ['*', 0.95] }, handgun: { civguns: ['*', 0.7], armssmuggling: ['*', 1.25] },
    buyback: { civguns: ['*', 0.6], armssmuggling: ['*', 1.1] }, ban: { civguns: ['*', 0.3], armssmuggling: ['*', 1.6] },
    stateonly: { civguns: ['*', 0.1], armssmuggling: ['*', 1.9] },
    militia: { civguns: ['*', 1.3], contractviolence: ['*', 1.1], armssmuggling: ['*', 0.9] },
  },
  drugs: {
    freesupply: { drugdriving: ['*', 1.6], gangrecruit: ['*', 0.8], contractviolence: ['*', 0.85], dopingcrime: ['*', 0.8] },
    freemarket: { drugdriving: ['*', 1.7], gangrecruit: ['*', 0.6], dopingcrime: ['*', 0.5] },
    legal: { drugdriving: ['*', 1.4], gangrecruit: ['*', 0.7], contractviolence: ['*', 0.8] },
    softlegal: { drugdriving: ['*', 1.25], gangrecruit: ['*', 0.85] }, decriminalized: { drugdriving: ['*', 1.1], gangrecruit: ['*', 0.95] },
    harmreduction: { drugdriving: ['*', 1.05] }, compulsory: { drugdriving: ['*', 0.9] }, strict: { drugdriving: ['*', 0.85], gangrecruit: ['*', 1.05] },
    war: { drugdriving: ['*', 0.8], gangrecruit: ['*', 1.3], contractviolence: ['*', 1.4], policecorrupt: ['+', 5], prisonviolence: ['*', 1.3], witnessintim: ['*', 1.2] },
    deathpenalty: { gangrecruit: ['*', 1.2], policecorrupt: ['+', 6], prisonviolence: ['*', 1.2] },
    detoxcamps: { drugdriving: ['*', 0.85], prisonviolence: ['*', 1.15] },
  },
  surveillance: {
    nospies: { terror: ['*', 1.2], nethate: ['*', 1.15], cardfraud: ['*', 1.1] }, none: { terror: ['*', 1.2], nethate: ['*', 1.1] },
    encryption: { cardfraud: ['*', 0.85], romancefraud: ['*', 0.95] }, oversight: { policecorrupt: ['+', -2] },
    retention: { terror: ['*', 0.9], contractviolence: ['*', 0.9] }, facial: { carbreakin: ['*', 0.85], hooligan: ['*', 0.7], riot: ['*', 0.8] },
    mass: { terror: ['*', 0.7], riot: ['*', 0.8], nethate: ['*', 0.8] }, total: { terror: ['*', 0.6], riot: ['*', 0.6], nethate: ['*', 0.6] },
    informant: { witnessintim: ['*', 0.7], nethate: ['*', 0.6], domviolence: ['*', 0.8] },
    telescreen: { terror: ['*', 0.8], riot: ['*', 0.8], nethate: ['*', 0.8] },
  },
  alcohol_policy: {
    dutyfree: { domviolence: ['*', 1.2], hooligan: ['*', 1.25], bluelight: ['*', 1.15] }, free: { domviolence: ['*', 1.12], hooligan: ['*', 1.15] },
    licensed: { domviolence: ['*', 1.05] }, mup: { domviolence: ['*', 0.92] }, monopoly: { domviolence: ['*', 0.9], hooligan: ['*', 0.9] },
    restricted: { domviolence: ['*', 0.88], hooligan: ['*', 0.85] }, rationing: { domviolence: ['*', 0.85], hooligan: ['*', 0.8] },
    prohibition: { domviolence: ['*', 0.85], contractviolence: ['*', 1.3], racket: ['*', 1.4], policecorrupt: ['+', 5] },
    sobernation: { domviolence: ['*', 0.85], hooligan: ['*', 0.8], racket: ['*', 1.2] },
    soberingcamps: { domviolence: ['*', 0.85], prisonviolence: ['*', 1.15], policecorrupt: ['+', 2] },
  },
  cash: {
    anonymous: { taxcrime: ['*', 1.2], bookkeeping: ['*', 1.15], racket: ['*', 1.15] },
    crypto: { romancefraud: ['*', 1.3], cardfraud: ['*', 0.9], taxcrime: ['*', 1.2] },
    limits: { taxcrime: ['*', 0.9], racket: ['*', 0.9] }, cardfirst: { cardfraud: ['*', 1.3], racket: ['*', 0.85] },
    cbdc: { cardfraud: ['*', 1.2], taxcrime: ['*', 0.8], racket: ['*', 0.8] }, tracked: { taxcrime: ['*', 0.6], racket: ['*', 0.7], bribecases: ['*', 0.8] },
    loyaltymoney: { cardfraud: ['*', 1.1], bribecases: ['*', 1.15] },
  },
  internet: {
    cyberfree: { nethate: ['*', 1.3], romancefraud: ['*', 1.3], cardfraud: ['*', 1.2] }, charter: { nethate: ['*', 1.1] },
    free: { nethate: ['*', 1.2], romancefraud: ['*', 1.1] }, ageverify: { nethate: ['*', 0.95] },
    realname: { nethate: ['*', 0.6], romancefraud: ['*', 0.8] }, censored: { nethate: ['*', 0.7] },
    shutdowns: { nethate: ['*', 0.5], riot: ['*', 1.2] }, firewall: { nethate: ['*', 0.5], romancefraud: ['*', 0.6] },
    intranet: { nethate: ['*', 0.3], romancefraud: ['*', 0.3], cardfraud: ['*', 0.5] },
    devicesban: { nethate: ['*', 0.7], romancefraud: ['*', 0.7], cardfraud: ['*', 0.75] },
  },
  anti_corruption: {
    aigov: { bribecases: ['*', 0.8], policecorrupt: ['+', -5] }, agency: { bribecases: ['*', 1.5], policecorrupt: ['+', -8] },
    opengov: { policecorrupt: ['+', -4], bribecases: ['*', 1.2] }, whistle: { bribecases: ['*', 1.3], policecorrupt: ['+', -4] },
    assetdecl: { policecorrupt: ['+', -3], bribecases: ['*', 1.1] }, gifts: { policecorrupt: ['+', 3], bribecases: ['*', 0.8] },
    immunity: { policecorrupt: ['+', 6], bribecases: ['*', 0.5] }, purges: { policecorrupt: ['+', 4], bribecases: ['*', 1.4] },
    patronage: { policecorrupt: ['+', 10], bribecases: ['*', 0.5] }, kleptocracy: { policecorrupt: ['+', 5], bribecases: ['*', 0.8], taxcrime: ['*', 0.85] },
  },
  juvenile_justice: {
    age25: { gangrecruit: ['*', 1.1] }, socialonly: { gangrecruit: ['*', 1.2] }, age16: { gangrecruit: ['*', 1.1] },
    conferences: { gangrecruit: ['*', 0.9] }, parental: { gangrecruit: ['*', 0.9] }, age12: { gangrecruit: ['*', 0.8], prisonviolence: ['*', 1.1] },
    bootcamp: { gangrecruit: ['*', 0.85], prisonviolence: ['*', 1.2] }, adults: { gangrecruit: ['*', 0.75], prisonviolence: ['*', 1.3] },
    labourcolonies: { gangrecruit: ['*', 0.85], prisonviolence: ['*', 1.2] },
  },
  organized_crime: {
    gangamnesty: { gangrecruit: ['*', 0.85], contractviolence: ['*', 0.85], witnessintim: ['*', 0.9] },
    publichealth: { gangrecruit: ['*', 0.8], contractviolence: ['*', 0.9] }, focused: { contractviolence: ['*', 0.8], gangrecruit: ['*', 0.85], racket: ['*', 0.85] },
    exitprog: { gangrecruit: ['*', 0.85], witnessintim: ['*', 0.9] }, gangregister: { racket: ['*', 0.85], witnessintim: ['*', 1.1] },
    membershipban: { gangrecruit: ['*', 0.85], racket: ['*', 0.8], prisonviolence: ['*', 1.15] }, stopzones: { armssmuggling: ['*', 0.9], riot: ['*', 1.15] },
    bossisolation: { contractviolence: ['*', 0.75], witnessintim: ['*', 0.8], prisonviolence: ['*', 1.2] },
    massarrest: { gangrecruit: ['*', 0.85], racket: ['*', 0.8], prisonviolence: ['*', 1.2], policecorrupt: ['+', 2] },
  },
  witnesses: {
    openwitness: { witnessintim: ['*', 0.85] }, confrontation: { witnessintim: ['*', 1.3] }, witnesssupport: { witnessintim: ['*', 0.85] },
    screened: { witnessintim: ['*', 0.9] }, anonymous: { witnessintim: ['*', 0.7] }, crownwitness: { witnessintim: ['*', 0.8], contractviolence: ['*', 0.85] },
    paidinformants: { witnessintim: ['*', 0.85], policecorrupt: ['+', 4] }, denounceduty: { witnessintim: ['*', 0.85], nethate: ['*', 0.85], policecorrupt: ['+', 2] },
  },
  criminal_assets: {
    robinhood: { fencing: ['*', 0.85], racket: ['*', 0.85] }, stolenonly: { racket: ['*', 1.2], fencing: ['*', 1.1] }, strictproof: { racket: ['*', 1.1] },
    socialreuse: { racket: ['*', 0.9] }, uwo: { racket: ['*', 0.85], bribecases: ['*', 1.1], fencing: ['*', 0.9] },
    civilforfeit: { racket: ['*', 0.8], policecorrupt: ['+', 4] }, luxuryseize: { racket: ['*', 0.75], fencing: ['*', 0.85] },
    kinseize: { racket: ['*', 0.85], policecorrupt: ['+', 2] },
  },
  private_security: {
    lovepatrols: { riot: ['*', 0.9], hooligan: ['*', 0.9] }, statemonopoly: { sitetheft: ['*', 1.15], cargotheft: ['*', 1.1] },
    cityguards: { carbreakin: ['*', 0.9], hooligan: ['*', 0.85] }, gated: { carbreakin: ['*', 0.85], sitetheft: ['*', 0.85] },
    privatepolice: { sitetheft: ['*', 0.75], cargotheft: ['*', 0.75], policecorrupt: ['+', 3] },
    armedresponse: { sitetheft: ['*', 0.7], cargotheft: ['*', 0.7], civguns: ['*', 1.1] },
    vigilantes: { sitetheft: ['*', 0.9], riot: ['*', 1.15], hooligan: ['*', 1.1] },
  },
  victims: {
    fullcomp: { domviolence: ['*', 1.05], sexcrime: ['*', 1.05] }, stateadvance: { sexcrime: ['*', 1.05] },
    supportcentres: { domviolence: ['*', 1.1], sexcrime: ['*', 1.1], honorcrime: ['*', 1.2] }, victimvoice: { sexcrime: ['*', 1.05] },
    insurance: { insurancefraud: ['*', 1.2] }, nosupport: { domviolence: ['*', 0.8], sexcrime: ['*', 0.8] },
    bloodmoney: { honorcrime: ['*', 1.15], contractviolence: ['*', 1.1] },
  },
  judiciary: {
    aijudges: { bribecases: ['*', 0.85], policecorrupt: ['+', -2] }, selfgoverning: { bribecases: ['*', 0.8] }, electedjudges: { bribecases: ['*', 1.1] },
    parliament: { bribecases: ['*', 1.1] }, govappoints: { bribecases: ['*', 1.2], policecorrupt: ['+', 3] },
    courtpacking: { policecorrupt: ['+', 5], bribecases: ['*', 0.8] }, loyaltyoath: { policecorrupt: ['+', 6] },
    partycourts: { policecorrupt: ['+', 3], bribecases: ['*', 0.85] },
  },
  pretrial: {
    honourword: { witnessintim: ['*', 1.15], contractviolence: ['*', 1.05] }, noncash: { witnessintim: ['*', 1.1] },
    mandatory: { witnessintim: ['*', 0.85], prisonviolence: ['*', 1.15] }, isolation: { witnessintim: ['*', 0.7], prisonviolence: ['*', 1.1] },
    gangdetention: { witnessintim: ['*', 0.7], contractviolence: ['*', 0.85], prisonviolence: ['*', 1.2] },
    indefinite: { witnessintim: ['*', 0.85], prisonviolence: ['*', 1.15] },
  },
  cybercrime_law: {
    hackerheroes: { cardfraud: ['*', 1.1] }, bugbounty: { cardfraud: ['*', 0.9] }, breachreport: { cardfraud: ['*', 0.9] },
    cyberpolice: { cardfraud: ['*', 0.8], romancefraud: ['*', 0.8], nethate: ['*', 0.85] }, statetrojans: { cardfraud: ['*', 0.85], terror: ['*', 0.85] },
    vulnstate: { cardfraud: ['*', 1.1] }, cyberwar: { cardfraud: ['*', 1.1] },
  },
  gambling: {
    casinonation: { illegalgambling: ['+', -3], racket: ['*', 1.1] }, nolimits: { illegalgambling: ['+', -6] }, freebetting: { illegalgambling: ['+', -5] },
    hubmalta: { illegalgambling: ['+', -3] }, losslimits: { illegalgambling: ['+', 4] }, monopoly: { illegalgambling: ['+', 8], racket: ['*', 1.05] },
    lotteryonly: { illegalgambling: ['+', 15], racket: ['*', 1.1] }, ban: { illegalgambling: ['+', 30], racket: ['*', 1.25], policecorrupt: ['+', 2] },
    jail: { illegalgambling: ['+', 6], racket: ['*', 1.1], prisonviolence: ['*', 1.05] },
  },
  sports: {
    statedoping: { dopingcrime: ['*', 0.8], hooligan: ['*', 1.05] }, megaevents: { hooligan: ['*', 1.3] }, academies: { gangrecruit: ['*', 0.9] },
    facilities: { gangrecruit: ['*', 0.9], hooligan: ['*', 0.95] }, clubsubs: { gangrecruit: ['*', 0.95] }, fees: { gangrecruit: ['*', 1.05] },
    payonly: { gangrecruit: ['*', 1.1] },
  },
  youth: {
    youthrule: { gangrecruit: ['*', 0.9] }, free: { gangrecruit: ['*', 1.05] }, grants: { gangrecruit: ['*', 0.9] },
    iceland: { gangrecruit: ['*', 0.75], drugdriving: ['*', 0.9], hooligan: ['*', 0.85] }, values: { gangrecruit: ['*', 0.95] },
    cadets: { gangrecruit: ['*', 0.9] }, pioneers: { gangrecruit: ['*', 0.85] }, partyyouth: { gangrecruit: ['*', 0.85], nethate: ['*', 0.8] },
    guards: { gangrecruit: ['*', 0.85], riot: ['*', 1.1] },
  },
  road_safety: {
    sharedspace: { trafficcrime: ['*', 0.85] }, nolimits: { trafficcrime: ['*', 0.5], drugdriving: ['*', 1.2] }, autobahn: { trafficcrime: ['*', 0.8] },
    lightenf: { trafficcrime: ['*', 0.8], drugdriving: ['*', 1.2] }, vision: { trafficcrime: ['*', 1.1], drugdriving: ['*', 0.9] },
    cameras: { trafficcrime: ['*', 1.4], drugdriving: ['*', 0.95] }, strict: { trafficcrime: ['*', 1.3], drugdriving: ['*', 0.8] },
    zerotol: { trafficcrime: ['*', 1.5], drugdriving: ['*', 0.6] }, travelpermits: { trafficcrime: ['*', 1.15] },
  },
  border_control: {
    peaceparks: { humansmuggling: ['*', 0.85], armssmuggling: ['*', 1.05] }, none: { humansmuggling: ['*', 0.5], armssmuggling: ['*', 1.6] },
    openunion: { humansmuggling: ['*', 0.8], armssmuggling: ['*', 1.2] }, spot: { armssmuggling: ['*', 1.1] },
    biometric: { humansmuggling: ['*', 0.9], armssmuggling: ['*', 0.9] }, scanning: { armssmuggling: ['*', 0.75] },
    fences: { humansmuggling: ['*', 1.3], armssmuggling: ['*', 0.85] }, wall: { humansmuggling: ['*', 1.5], armssmuggling: ['*', 0.8] },
    militarized: { humansmuggling: ['*', 1.6], armssmuggling: ['*', 0.7] }, clearedzone: { humansmuggling: ['*', 1.2], armssmuggling: ['*', 0.85] },
  },
  visa_policy: {
    goldenpass: { humansmuggling: ['*', 0.9] }, visafree: { humansmuggling: ['*', 0.6] }, onarrival: { humansmuggling: ['*', 0.8] },
    strict: { humansmuggling: ['*', 1.15] }, invitation: { humansmuggling: ['*', 1.3] }, alliesonly: { humansmuggling: ['*', 1.3] },
    guided: { humansmuggling: ['*', 1.4] }, closed: { humansmuggling: ['*', 1.6] }, kafala: { humansmuggling: ['*', 1.1] },
  },
  taxes: {
    laffer: { taxcrime: ['*', 0.9] }, haven: { taxcrime: ['*', 0.6], bookkeeping: ['*', 0.8] }, t0: { taxcrime: ['*', 0.4] }, t10: { taxcrime: ['*', 0.7] },
    t40: { taxcrime: ['*', 1.15] }, t60: { taxcrime: ['*', 1.35], bookkeeping: ['*', 1.2] }, confiscate: { taxcrime: ['*', 1.2], bookkeeping: ['*', 1.1] },
  },
  banking: {
    strict: { cardfraud: ['*', 0.85], taxcrime: ['*', 1.1] }, secrecy: { taxcrime: ['*', 0.7], bookkeeping: ['*', 0.8], bribecases: ['*', 0.8] },
    offshore: { taxcrime: ['*', 0.6], bookkeeping: ['*', 0.75] }, none: { cardfraud: ['*', 1.3] },
  },
  crypto: {
    banned: { romancefraud: ['*', 0.9] }, unregulated: { romancefraud: ['*', 1.3], taxcrime: ['*', 1.2] },
    bitcoincity: { romancefraud: ['*', 1.15], taxcrime: ['*', 1.1] },
  },
  social_media: {
    kindnet: { nethate: ['*', 0.85] }, platformfree: { nethate: ['*', 1.4], romancefraud: ['*', 1.2] }, anonymity: { nethate: ['*', 1.4] },
    dutyofcare: { nethate: ['*', 0.8] }, age16: { nethate: ['*', 0.95] }, idlogin: { nethate: ['*', 0.6], romancefraud: ['*', 0.7] },
    licensed: { nethate: ['*', 0.6] }, statechannel: { nethate: ['*', 0.85] },
  },
  speech: {
    absolute: { nethate: ['*', 1.3] }, broad: { nethate: ['*', 1.1] }, hatelaws: { nethate: ['*', 0.9] }, fakenews: { nethate: ['*', 0.85] },
    criminalized: { nethate: ['*', 0.6] }, harmony: { nethate: ['*', 0.85] }, reeducation: { nethate: ['*', 0.85] },
  },
  protest: {
    streetveto: { riot: ['*', 1.1] }, disobedience: { riot: ['*', 1.3] }, free: { riot: ['*', 1.05] }, restricted: { riot: ['*', 1.2] },
    banned: { riot: ['*', 1.4] }, staterallies: { riot: ['*', 1.3] }, blacklist: { riot: ['*', 1.15] },
  },
  equality: {
    full: { domviolence: ['*', 0.95], honorcrime: ['*', 0.9] }, strong: { domviolence: ['*', 0.95] }, homemaker: { domviolence: ['*', 1.05] },
    traditional: { honorcrime: ['*', 1.15], domviolence: ['*', 1.05] }, segregation: { honorcrime: ['*', 1.2] },
    restricted: { honorcrime: ['*', 1.3], domviolence: ['*', 1.15] }, schoolban: { honorcrime: ['*', 1.15], domviolence: ['*', 1.1] },
    castes: { honorcrime: ['*', 1.15] },
  },
  religion: {
    religiouslaw: { honorcrime: ['*', 1.3], sexcrime: ['*', 0.7] }, clergyrule: { honorcrime: ['*', 1.4], sexcrime: ['*', 0.6] },
    moralitypolice: { honorcrime: ['*', 1.15], sexcrime: ['*', 0.85], nethate: ['*', 0.9] },
  },
  civil_rights: {
    socialcredit: { nethate: ['*', 0.6], policecorrupt: ['+', 4] }, norights: { policecorrupt: ['+', 8], domviolence: ['*', 0.8] },
    familyguilt: { witnessintim: ['*', 0.85], policecorrupt: ['+', 3] },
  },
  rehabilitation: {
    freshstart: { prisonviolence: ['*', 0.8] }, open: { prisonviolence: ['*', 0.6] }, veryhigh: { prisonviolence: ['*', 0.75] },
    high: { prisonviolence: ['*', 0.85] }, private: { prisonviolence: ['*', 1.2], policecorrupt: ['+', 2] }, unavailable: { prisonviolence: ['*', 1.2] },
    nonexistent: { prisonviolence: ['*', 1.3] }, supermax: { prisonviolence: ['*', 0.8] }, reeducation: { prisonviolence: ['*', 1.15] },
  },
  mental_health: {
    weeklytherapy: { domviolence: ['*', 0.9] }, strongpsych: { domviolence: ['*', 0.9] }, nocare: { domviolence: ['*', 1.15] },
    confinement: { prisonviolence: ['*', 1.05] },
  },
  childcare: { kibbutz: { childabuse: ['*', 0.9] }, none: { childabuse: ['*', 1.1] }, childwork: { childabuse: ['*', 1.15] } },
  education: { boarding: { childabuse: ['*', 1.2] }, harvestschool: { childabuse: ['*', 1.15] } },
  consumer_protection: {
    ombudsman: { cardfraud: ['*', 0.9] }, arbitration: { cardfraud: ['*', 1.1] }, caveat: { insurancefraud: ['*', 1.2], cardfraud: ['*', 1.2], romancefraud: ['*', 1.1] },
  },
  digital_id: {
    noregister: { cardfraud: ['*', 1.2] }, bankid: { cardfraud: ['*', 1.1], romancefraud: ['*', 1.1] }, estonia: { cardfraud: ['*', 0.8] },
    chip: { cardfraud: ['*', 0.85] },
  },
  trials: { notrial: { policecorrupt: ['+', 5] }, showtrials: { policecorrupt: ['+', 3] } },
  death_penalty: { majority: { contractviolence: ['*', 0.9] }, summary: { policecorrupt: ['+', 3], witnessintim: ['*', 0.85] } },
  emergency_powers: {
    martial: { riot: ['*', 0.8], terror: ['*', 0.85], policecorrupt: ['+', 2] },
    permanentmartial: { riot: ['*', 0.8], terror: ['*', 0.85], policecorrupt: ['+', 3] },
  },
  arms_exports: { banned: { armssmuggling: ['*', 0.85] }, anyone: { armssmuggling: ['*', 1.3] }, warsforhire: { armssmuggling: ['*', 1.15] } },
  mercenaries: { wagner: { armssmuggling: ['*', 1.15], contractviolence: ['*', 1.1] } },
  intelligence: {
    nointel: { terror: ['*', 1.4] }, counterintel: { terror: ['*', 0.9] }, globalspies: { terror: ['*', 0.85] },
    spieseverywhere: { terror: ['*', 0.85], nethate: ['*', 0.9] },
  },
};

// ---------- chocker (händelsernas ind: { … }) ----------
Object.assign(SHOCKS, {
  sexcrime: { unit: '%', max: 25 }, domviolence: { unit: '%', max: 25 }, honorcrime: { unit: '%', max: 30 },
  childabuse: { unit: '%', max: 25 }, stalking: { unit: '%', max: 30 }, bluelight: { unit: '%', max: 30 },
  riot: { unit: '%', max: 60 }, hooligan: { unit: '%', max: 40 }, nethate: { unit: '%', max: 35 },
  fencing: { unit: '%', max: 30 }, carbreakin: { unit: '%', max: 30 }, metaltheft: { unit: '%', max: 40 },
  boattheft: { unit: '%', max: 40 }, sitetheft: { unit: '%', max: 35 }, cargotheft: { unit: '%', max: 35 },
  armssmuggling: { unit: '%', max: 40 }, humansmuggling: { unit: '%', max: 40 }, gangrecruit: { unit: '%', max: 30 },
  contractviolence: { unit: '%', max: 40 }, racket: { unit: '%', max: 35 }, witnessintim: { unit: '%', max: 35 },
  terror: { unit: '%', max: 60 }, dopingcrime: { unit: '%', max: 35 }, illegalgambling: { unit: 'pp', max: 6 },
  bribecases: { unit: '%', max: 40 }, taxcrime: { unit: '%', max: 30 }, cardfraud: { unit: '%', max: 35 },
  insurancefraud: { unit: '%', max: 30 }, bookkeeping: { unit: '%', max: 30 }, romancefraud: { unit: '%', max: 35 },
  trafficcrime: { unit: '%', max: 25 }, drugdriving: { unit: '%', max: 30 }, policecorrupt: { unit: 'pts', max: 10 },
  prisonviolence: { unit: '%', max: 35 }, civguns: { unit: '%', max: 15 },
});

// ---------- fliken BROTT ----------
// nya mått i de befintliga familjerna och tre nya familjer (main.js: CRIME_FAMILIES)
const TAB_ADD = {
  'VÅLD': ['bluelight', 'riot', 'hooligan'],
  'STÖLD & SKADEGÖRELSE': ['carbreakin', 'metaltheft', 'boattheft', 'sitetheft', 'cargotheft', 'fencing'],
  'GÄNG & NARKOTIKA': ['gangrecruit', 'contractviolence', 'racket', 'witnessintim', 'dopingcrime'],
  'BEDRÄGERIER & NÄTBROTT': ['cardfraud', 'romancefraud', 'insurancefraud', 'nethate'],
  'EKOBROTT': ['bribecases', 'taxcrime', 'bookkeeping', 'illegalgambling'],
  'TRAFIK, NATUR & UNGA': ['trafficcrime', 'drugdriving'],
};
const TAB_NEW = [
  { after: 'VÅLD', icon: '\u{1F494}', name: 'SEXUALBROTT, FAMILJ & BARN', ids: ['sexcrime', 'domviolence', 'childabuse', 'honorcrime', 'stalking'] },
  { after: 'GÄNG & NARKOTIKA', icon: '\u{1F52B}', name: 'VAPEN, SMUGGLING & TERROR', ids: ['armssmuggling', 'civguns', 'humansmuggling', 'terror'] },
  { after: null, icon: '\u{2696}\u{FE0F}', name: 'RÄTTSVÄSENDET INIFRÅN', ids: ['policecorrupt', 'prisonviolence', 'prisonocc', 'recidivism', 'detention', 'prisonescape'] },
];
export function extendCrimeFamilies(list) {
  for (const f of list) for (const id of TAB_ADD[f.name] || []) if (!f.ids.includes(id)) f.ids.push(id);
  for (const nf of TAB_NEW) {
    if (list.some((f) => f.name === nf.name)) continue;
    const i = nf.after ? list.findIndex((f) => f.name === nf.after) : -1;
    const fam = { icon: nf.icon, name: nf.name, ids: [...nf.ids] };
    if (i >= 0) list.splice(i + 1, 0, fam); else list.push(fam);
  }
  return list;
}

// uppklaringen per brottstyp, gånger rikets andel uppklarade brott (BRÅ:s mönster: brott
// som polisen själv upptäcker klaras nästan alltid upp, stölder och nätbrott sällan)
export const CLEAR_FACTOR = {
  assault: 1.1, threats: 0.8, robbery: 0.6, burglary: 0.3, theft: 0.35, pickpocket: 0.1, cartheft: 0.3, shoplift: 1.9,
  vandalism: 0.3, arson: 0.5, weapons: 2, kidnapping: 1.3, extortion: 0.8, trafficking: 1, hatecrime: 0.5, dui: 2.3,
  drugcrime: 2.3, cybercrime: 0.25, fraud: 0.5, idtheft: 0.3, smuggling: 1.8, envcrime: 1, harass: 0.6, trespass: 0.8,
  biketheft: 0.08, graffiti: 0.2, hitrun: 0.6, knifecrime: 1.3, shootings: 0.6, bombings: 0.4, hacking: 0.15,
  elderfraud: 0.3, counterfeit: 1.2, forgery: 1.1, embezzle: 1.2, insider: 0.9, animalcruelty: 0.7,
  sexcrime: 0.6, domviolence: 1.1, honorcrime: 1, childabuse: 0.9, stalking: 0.9, bluelight: 1.8, riot: 0.5, hooligan: 0.9,
  nethate: 0.25, fencing: 1.9, carbreakin: 0.12, metaltheft: 0.2, boattheft: 0.15, sitetheft: 0.15, cargotheft: 0.3,
  armssmuggling: 1.7, humansmuggling: 1.6, contractviolence: 0.6, racket: 0.7, witnessintim: 0.8, terror: 1.5,
  dopingcrime: 2.2, bribecases: 1.2, taxcrime: 1.5, cardfraud: 0.15, insurancefraud: 1.2, bookkeeping: 1.6,
  romancefraud: 0.15, trafficcrime: 2.2, drugdriving: 2.4,
};
export function clearanceOf(id, now) {
  if (id === 'homicide') return now.murdersolved;
  const f = CLEAR_FACTOR[id];
  if (!f || !Number.isFinite(now.clearance)) return null;
  return cl(now.clearance * f, 1, 97);
}

// fyra nya rutor överst i fliken (samma form som main.js tiles: [ikon, rubrik, värde, under])
export function br2Tiles(now, h) {
  const { per, crimeCount, fmtInd, arrow } = h;
  return [
    ['\u{1F9D2}', 'BARN I GÄNGEN', crimeCount(per('gangrecruit')) + arrow('gangrecruit'), `VÅLD PÅ BESTÄLLNING ${crimeCount(per('contractviolence'))} PER ÅR`],
    ['\u{1F494}', 'VÅLD I NÄRA RELATIONER', crimeCount(per('domviolence')), `BROTT MOT BARN ${crimeCount(per('childabuse'))} \u{00B7} SEXUALBROTT ${crimeCount(per('sexcrime'))}`],
    ['\u{1F3DB}\u{FE0F}', 'POLISKORRUPTION', fmtInd('policecorrupt', now.policecorrupt) + arrow('policecorrupt'), `VITTNESHOT ${crimeCount(per('witnessintim'))} PER ÅR`],
    ['\u{1F52B}', 'CIVILA VAPEN', crimeCount((now.civguns || 0) * (now.pop || 0) / 1000), `SMUGGLADE VAPEN UPPTÄCKTA ${crimeCount(per('armssmuggling'))} PER ÅR`],
  ];
}

const RATE_FMT = new Set(['per100k', 'permillion', 'per1000']);
// tre nya avsnitt: brotten i siffror per familj, de som ökar och minskar mest, uppklaringen per brottstyp
export function br2TabHtml(c) {
  const { now, plain, IND, families, fmtInd, fmtNum, crimeCount, worldMedian, isEst } = c;
  const pop = now.pop || 1;
  const per100k = (id) => IND[id]?.fmt === 'per100k';
  const yearly = (id, src = now) => (per100k(id) && Number.isFinite(src?.[id]) ? src[id] * pop / 1e5 : 0);
  const pct = (d) => `${d > 0 ? '+' : ''}${Math.round(d * 100)} %`;
  let h = '';
  // 1) per familj
  const rows = families.map((f) => {
    const ids = f.ids.filter((id) => per100k(id) && IND[id]?.better === 'low' && Number.isFinite(now[id]));
    const n = ids.reduce((a, id) => a + yearly(id), 0);
    const n0 = ids.reduce((a, id) => a + yearly(id, plain), 0);
    const med = ids.reduce((a, id) => a + (worldMedian(id) || 0), 0);
    return { f, n, n0, k: n * 1e5 / pop, med };
  }).filter((r) => r.n > 0);
  const tot = rows.reduce((a, r) => a + r.n, 0) || 1;
  const COLS = ['#e35d4a', '#e3a04a', '#d9d24a', '#4ae37a', '#4ab8e3', '#8a6ae3', '#e34ab0', '#9aa0a6', '#c9844a'];
  h += `<div class="natgroup"><div class="gtitle">\u{1F4CA} BROTTEN I SIFFROR <span class="gcount">PER ÅR \u{00B7} PER 100 000 \u{00B7} ANDEL \u{00B7} SEDAN START</span></div>`
    + `<div class="br2bar">${rows.map((r, i) => `<i title="${r.f.name}" style="width:${(100 * r.n / tot).toFixed(1)}%;background:${COLS[i % COLS.length]}"></i>`).join('')}</div>`;
  rows.forEach((r, i) => {
    const d = r.n0 > 0 ? r.n / r.n0 - 1 : 0;
    const vm = r.med > 0 ? r.k / r.med : null;
    h += `<div class="br2row"><span><b style="color:${COLS[i % COLS.length]}">\u{25A0}</b> ${r.f.icon} ${r.f.name}</span>`
      + `<span>${crimeCount(r.n)}</span><span>${fmtNum(r.k)}</span><span>${Math.round(100 * r.n / tot)} %</span>`
      + `<span class="${Math.abs(d) < 0.01 ? 'flat' : d > 0 ? 'bad' : 'good'}">${Math.abs(d) < 0.01 ? 'SOM VID START' : pct(d)}</span>`
      + `<small>${vm != null ? `${fmtNum(vm)}\u{00D7} VÄRLDENS MEDIANLAND` : ''}</small></div>`;
  });
  h += `<div class="crnote">ALLA ANMÄLDA BROTT I FAMILJEN, I RIKET UNDER ETT ÅR. ETT BROTT KAN FINNAS I TVÅ RADER (VÅLD I NÄRA RELATIONER ÄR OCKSÅ MISSHANDEL).</div></div>`;
  // 2) ökar och minskar mest
  const ch = [];
  for (const f of families) for (const id of f.ids) {
    const d = IND[id];
    // bara antal brott (andelar som Mutor går från 0,5 till 3 % och ser ut att öka 500 %)
    if (!d || d.better !== 'low' || !RATE_FMT.has(d.fmt) || !(now[id] > 0) || !(plain?.[id] > 0)) continue;
    if (ch.some((x) => x.id === id)) continue;
    ch.push({ id, r: now[id] / plain[id] - 1, d });
  }
  const up = ch.filter((x) => x.r > 0.005).sort((a, b) => b.r - a.r).slice(0, 5);
  const down = ch.filter((x) => x.r < -0.005).sort((a, b) => a.r - b.r).slice(0, 5);
  const line = (x) => `<div><span>${x.d.name.toUpperCase()}${isEst(x.id) ? ' ~' : ''}</span><span class="${x.r > 0 ? 'bad' : 'good'}">${pct(x.r)}</span></div>`;
  h += `<div class="natgroup"><div class="gtitle">\u{1F4C8} SNABBAST ÖKANDE OCH MINSKANDE BROTT</div><div class="crcols">`
    + `<div class="crlist"><div class="sub">\u{25B2} ÖKAR MEST SEDAN START</div>${up.map(line).join('') || '<div class="sub">INGET BROTT ÖKAR</div>'}</div>`
    + `<div class="crlist"><div class="sub">\u{25BC} MINSKAR MEST SEDAN START</div>${down.map(line).join('') || '<div class="sub">INGET BROTT MINSKAR ÄN</div>'}</div>`
    + '</div><div class="crnote">NU JÄMFÖRT MED RIKET UTAN DINA LAGAR OCH DIN POLITIK.</div></div>';
  // 3) uppklaringen per brottstyp (de vanligaste brotten först)
  const seen = new Set();
  const cr = [];
  for (const f of families) for (const id of f.ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const q = clearanceOf(id, now);
    const n = id === 'homicide' ? (now.homicide || 0) * pop / 1e5 : yearly(id);
    if (q == null || !(n > 0)) continue;
    cr.push({ id, q, n });
  }
  cr.sort((a, b) => b.n - a.n);
  h += `<div class="natgroup"><div class="gtitle">\u{1F50E} UPPKLARING PER BROTTSTYP <span class="gcount">ANMÄLDA PER ÅR \u{00B7} UPPKLARADE</span></div>`;
  for (const x of cr.slice(0, 16)) {
    const col = x.q >= 50 ? '#4ae37a' : x.q >= 20 ? 'var(--amber)' : 'var(--red)';
    h += `<div class="br2clr"><span>${IND[x.id].name.toUpperCase()}</span><span>${crimeCount(x.n)}</span>`
      + `<span class="bar"><i style="width:${x.q.toFixed(1)}%;background:${col}"></i></span><span>${fmtInd('clearance', x.q)}</span>`
      + `<small>\u{2248} ${crimeCount(x.n * x.q / 100)} KLARAS UPP</small></div>`;
  }
  h += `<div class="crnote">BROTT SOM POLISEN SJÄLV UPPTÄCKER (RATTFYLLERI, NARKOTIKA, SMUGGLING) KLARAS NÄSTAN ALLTID UPP. CYKLAR, BILAR OCH NÄTBEDRÄGERIER SÄLLAN. FLER POLISER OCH MER FÖRTROENDE HÖJER ALLA.</div></div>`;
  return h;
}

// ---------- brottskrönikan ----------
// rubriker per brott ({STAD} = en stad i riket). Läggs till i main.js CRIME_NEWS.
export const BR2_NEWS = {
  sexcrime: ['\u{1F6A8}', ['FLER ANMÄLER SEXUALBROTT I {STAD} — STÖDCENTRET HAR KÖ', 'POLISEN I {STAD} FÅR EN NY GRUPP FÖR SEXUALBROTT']],
  domviolence: ['\u{1F3E0}', ['KVINNOJOUREN I {STAD} ÄR FULLBELAGD — SÖKER NYA LOKALER', 'LARMEN OM VÅLD I HEMMET ÖKAR I {STAD} EFTER HELGERNA']],
  childabuse: ['\u{1F9F8}', ['SKOLKURATORERNA I {STAD} SLÅR LARM OM BARN SOM FAR ILLA', 'BARNAHUSET I {STAD} HAR REKORDMÅNGA FÖRHÖR']],
  honorcrime: ['\u{1F9E3}', ['UNG KVINNA I {STAD} FICK SKYDDAT BOENDE EFTER HOT FRÅN SLÄKTEN', 'SKOLAN I {STAD} UTBILDAR LÄRARE OM HEDERSFÖRTRYCK']],
  stalking: ['\u{1F440}', ['MAN I {STAD} DÖMD FÖR ATT HA FÖRFÖLJT SIN FÖRRA PARTNER I TVÅ ÅR', 'NY APP I {STAD} LÅTER DEN SOM FÖRFÖLJS SAMLA BEVIS']],
  bluelight: ['\u{1F691}', ['AMBULANS ANGREPS MED STENAR I {STAD} — PERSONALEN VILL HA POLISESKORT', 'BRANDMÄN I {STAD} HOTADES UNDER EN SLÄCKNING']],
  riot: ['\u{1F525}', ['UPPLOPP I {STAD} I NATT — BILAR BRANN OCH POLISEN BESKÖTS MED STEN', 'KRAVALLER EFTER EN DEMONSTRATION I {STAD}']],
  hooligan: ['\u{26BD}', ['MATCHEN I {STAD} AVBRÖTS EFTER BRÅK PÅ LÄKTAREN', 'SUPPORTRAR SLOGS VID TÅGSTATIONEN I {STAD} INFÖR DERBYT']],
  nethate: ['\u{1F4AC}', ['LOKALPOLITIKER I {STAD} SLUTAR EFTER HOT PÅ NÄTET', 'NÄTHATET MOT LÄRARE I {STAD} ÖKAR — FACKET KRÄVER STÖD']],
  fencing: ['\u{1F4E6}', ['POLISEN HITTADE ETT LAGER MED STÖLDGODS I {STAD}', 'HÄLARE I {STAD} SÅLDE STULNA CYKLAR PÅ NÄTET']],
  carbreakin: ['\u{1F697}', ['TJUGO BILAR UPPBRUTNA PÅ EN NATT I {STAD}', 'BILTJUVAR I {STAD} TAR NU HELA RATTARNA']],
  metaltheft: ['\u{1F6E4}\u{FE0F}', ['KOPPARSTÖLD STOPPADE TÅGEN VID {STAD} I SEX TIMMAR', 'KATALYSATORER STULNA FRÅN TRETTIO BILAR I {STAD}']],
  boattheft: ['\u{26F5}', ['BÅTMOTORER FÖRSVANN FRÅN HAMNEN I {STAD} I NATT', 'STULNA BÅTAR FRÅN {STAD} HITTADE I ETT ANNAT LAND']],
  sitetheft: ['\u{1F3D7}\u{FE0F}', ['GRÄVMASKIN STULEN FRÅN BYGGET I {STAD}', 'BYGGFÖRETAGEN I {STAD} ANLITAR VAKTER EFTER STÖLDERNA']],
  cargotheft: ['\u{1F69A}', ['LASTBIL TÖMDES PÅ RASTPLATSEN UTANFÖR {STAD}', 'LIGA SOM PLUNDRADE LAGER I {STAD} GRIPEN']],
  armssmuggling: ['\u{1F52B}', ['TULLEN STOPPADE VAPEN GÖMDA I EN SKÅPBIL VID {STAD}', 'AUTOMATVAPEN HITTADE I EN CONTAINER I HAMNEN I {STAD}']],
  humansmuggling: ['\u{1F6A2}', ['SMUGGLARE LÄMNADE TJUGO MÄNNISKOR I EN LASTBIL VID {STAD}', 'MÄNNISKOSMUGGLARLIGA GRIPEN I {STAD}']],
  gangrecruit: ['\u{1F9D2}', ['FJORTONÅRING I {STAD} HADE FÅTT ETT UPPDRAG AV GÄNGET', 'SOCIALTJÄNSTEN I {STAD}: GÄNGEN VÄRVAR ALLT YNGRE BARN']],
  contractviolence: ['\u{1F4F1}', ['VÅLD BESTÄLLT I EN CHATTAPP — TONÅRING GRIPEN I {STAD}', 'POLISEN I {STAD} STOPPADE ETT BESTÄLLT DÅD I SISTA STUND']],
  racket: ['\u{1F37D}\u{FE0F}', ['KROGÄGARE I {STAD} VITTNAR OM KRAV PÅ SKYDDSPENGAR', 'FRISÖRER I {STAD} TVINGADES BETALA GÄNGET VARJE MÅNAD']],
  witnessintim: ['\u{1F910}', ['VITTNE I {STAD} DROG TILLBAKA SITT VITTNESMÅL EFTER HOT', 'ÅKLAGARE I {STAD} FICK POLISSKYDD UNDER RÄTTEGÅNGEN']],
  terror: ['\u{1F6A7}', ['SÄKERHETSPOLISEN STOPPADE EN TERRORPLAN I {STAD}', 'HÖJD TERRORHOTNIVÅ — FLER POLISER VID STATIONEN I {STAD}']],
  dopingcrime: ['\u{1F4AA}', ['DOPNINGSRAZZIA PÅ ETT GYM I {STAD}', 'TULLEN HITTADE TIOTUSEN DOPNINGSTABLETTER I ETT PAKET TILL {STAD}']],
  illegalgambling: ['\u{1F3B2}', ['LÖNNSPELHÅLA STÄNGD I EN KÄLLARE I {STAD}', 'OLAGLIGA SPELSAJTER LOCKAR UNGA I {STAD}']],
  bribecases: ['\u{1F4BC}', ['KOMMUNTJÄNSTEMAN I {STAD} MISSTÄNKT FÖR MUTBROTT', 'BYGGLOV MOT BETALNING — UTREDNING I {STAD}']],
  taxcrime: ['\u{1F9FE}', ['SKATTEBROTT FÖR MILJONER AVSLÖJAT I {STAD}', 'FALSKA FAKTUROR I {STAD} — TIO FÖRETAG UTREDS']],
  cardfraud: ['\u{1F4B3}', ['KORTSKIMNING I BANKOMATEN VID TORGET I {STAD}', 'TUSENTALS KORTNUMMER FRÅN EN BUTIK I {STAD} LÄCKTE']],
  insurancefraud: ['\u{1F4C4}', ['FEJKADE BILOLYCKOR I {STAD} — FÖRSÄKRINGSBOLAGET POLISANMÄLER', 'MAN I {STAD} ANMÄLDE SAMMA KLOCKA STULEN FEM GÅNGER']],
  bookkeeping: ['\u{1F4DA}', ['BYGGFIRMA I {STAD} SAKNADE BOKFÖRING FÖR TRE ÅR', 'REVISORERNA I {STAD} HITTADE FALSKA KVITTON']],
  romancefraud: ['\u{1F498}', ['PENSIONÄR I {STAD} LURAD PÅ HELA SITT SPARANDE AV EN NÄTKÄRLEK', 'BANKEN I {STAD} VARNAR FÖR FALSKA FRIARE PÅ NÄTET']],
  trafficcrime: ['\u{1F6A6}', ['POLISEN I {STAD} STOPPADE FEMTIO FÖRARE UTAN KÖRKORT PÅ EN VECKA', 'VÅRDSLÖSA FÖRARE PÅ LEDEN GENOM {STAD} — NYA KAMEROR UPP']],
  drugdriving: ['\u{1F48A}', ['DROGPÅVERKAD FÖRARE STOPPAD MED BARN I BILEN I {STAD}', 'FLER KÖR DROGPÅVERKADE I {STAD} — POLISEN SKÄRPER KONTROLLERNA']],
  policecorrupt: ['\u{1F46E}', ['POLIS I {STAD} MISSTÄNKT FÖR ATT HA SÅLT UPPGIFTER TILL ETT GÄNG', 'INTERNUTREDNING AV POLISEN I {STAD}']],
  prisonviolence: ['\u{26D3}\u{FE0F}', ['KRAVALL PÅ ANSTALTEN I {STAD} — TRE VAKTER SKADADE', 'KRIMINALVÅRDARE I {STAD} KRÄVER FLER KOLLEGOR EFTER HOT']],
};
export const BR2_GOOD = ['FÄRRE BARN VÄRVAS TILL GÄNGEN I {STAD} — FRITIDSGÅRDEN FICK ÄNTLIGEN PENGAR',
  'INGA BILINBROTT PÅ EN MÅNAD I {STAD}', 'TULLEN I {STAD} STOPPADE TVÅ VAPENSMUGGLARE I SAMMA VECKA'];
export const BR2_ODD = ['TJUV I {STAD} STAL EN HEL BUSSKUR', 'GÄNG I {STAD} STAL 400 TRÄDGÅRDSTOMTAR — HITTADE I EN SKOGSGLÄNTA',
  'MAN I {STAD} FÖRSÖKTE BETALA BÖTERNA MED STULNA SEDLAR', 'BEDRAGARE I {STAD} LURADE SIN EGEN MAMMA — HON KÄNDE IGEN RÖSTEN'];
