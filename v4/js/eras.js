// IMPERIUM V5 — HISTORISKA STARTÅR (apprapporten imperium-guide s9): «Starta 1914, 1939, 1962 eller 1989 med den
// tidens gränser och ledare.» Ren data + ren logik; main.js kopplar in den (startEra, applyEraWorld, eraClaimHome).
//
// Ett startår sätter:
//   • RIKENA: imperier och unioner där kärnlandet äger andra länders id (aiOwned/aiEmpires, integrerade till 100 %).
//     Väljer spelaren ett land i ett rike styr hen hela riket från kärnlandet — eller gör landet självständigt.
//   • STATSSKICKET per land (state.world[cid] = ideologi + doktrin) och spelarens egen startideologi.
//   • LEDARNA (world.leaders och spelarens s.leader). Familjevänligt: inga diktatorer med namn — där sätts en
//     arketyp ur GENERIC_LEADERS eller ingen alls.
//   • BLOCKEN (s.aiBlocs) — är spelarens land med blir de andra medlemmarna allierade.
//   • KALLA KRIGEN (s.coldWars, geopolitics.js) med spänning och `hold` = dagar de håller i sig även om
//     ideologierna ligger nära (1914 var alla kejsare, men stormakterna litade ändå inte på varandra).
//   • NAMNEN på kartan (TYSKA KEJSARDÖMET, SOVJETUNIONEN …) och ÅRET i resursraden.
// 1939 är familjevänligt: Tyskland är «TYSKA RIKET» under militärstyre (CLAUDE.md), ingen nationalsocialism och
// inga symboler. Öst- och Västtyskland är förenklade till ett land (VÄSTTYSKLAND), liksom Nord- och Sydjemen m.fl.
// Befolkningen och statistiken är dagens — bara gränserna, styret och ledarna är tidens.
import { GENERIC_LEADERS } from './leaders.js';

export const ERA_IDS = ['1914', '1939', '1962', '1989'];
// arketyperna ur leaders.js (översätts där): 3 = Fältmarskalken, 1 = Järnkanslern, 14 = Den gamla räven
const ARKETYP = (i) => ({ ...GENERIC_LEADERS[i], m: { ...GENERIC_LEADERS[i].m } });

// Kolonier och unioner som återkommer
const SOVJET = ['233', '428', '440', '804', '112', '498', '268', '051', '031', '398', '860', '795', '417', '762'];
const JUGOSLAVIEN = ['191', '705', '070', '499', '807', 'Kosovo'];
const BRIT_ASIEN = ['356', '586', '050', '104', '144'];
const BRIT_AFRIKA = ['404', '800', '566', '288', '694', '716', '894', '454', '072', '729', '728'];
const FRANSKA_AFRIKA = ['012', '788', '504', '686', '466', '478', '562', '324', '384', '854', '204', '148', '140', '178', '266', '450'];
const INDOKINA = ['704', '418', '116'];
const PORTUGAL = ['024', '508', '624'];

export const ERAS = {
  1914: {
    year: 1914, icon: '\u{1F451}', name: 'KEJSARNAS VÄRLD', when: 'SOMMAREN 1914',
    desc: 'KEJSARDÖMEN OCH KOLONIALVÄLDEN DELAR UPP JORDEN. ENTENTEN STÅR MOT TRIPPELALLIANSEN, OCH PÅ BALKAN ÄR LUFTEN TJOCK AV SPÄNNING.',
    names: {
      '276': 'TYSKA KEJSARDÖMET', '643': 'RYSKA IMPERIET', '826': 'BRITTISKA IMPERIET', '040': 'ÖSTERRIKE-UNGERN',
      '792': 'OSMANSKA RIKET', '392': 'JAPANSKA KEJSARDÖMET', '156': 'REPUBLIKEN KINA',
    },
    empires: [
      { core: '826', color: '#d9576b', lands: [...BRIT_ASIEN, ...BRIT_AFRIKA, '372', '818', '458', '196', '036', '554', '124', '710'] },
      { core: '250', color: '#2f62b5', lands: [...FRANSKA_AFRIKA, ...INDOKINA] },
      { core: '643', color: '#3f8a4c', lands: [...SOVJET, '246', '616'] },
      { core: '276', color: '#6c7a89', lands: ['516', '834', '120', '768', '646', '108'] },
      { core: '040', color: '#d4a72c', lands: ['348', '203', '703', '705', '191', '070'] },
      { core: '792', color: '#8e44ad', lands: ['760', '368', '422', '376', '275', '400'] },
      { core: '380', color: '#2bb673', lands: ['434', '232', '706'] },
      { core: '056', color: '#e67e22', lands: ['180'] },
      { core: '620', color: '#16a085', lands: PORTUGAL },
      { core: '528', color: '#f39c12', lands: ['360', '740'] },
      { core: '840', color: '#5dade2', lands: ['608', '630'] },
      { core: '392', color: '#c0392b', lands: ['408', '410', '158'] },
      { core: '208', color: '#b03a2e', lands: ['352', '304'] },
      { core: '724', color: '#f1c40f', lands: ['732', '226'] },
      { core: '688', color: '#7f8c8d', lands: ['807', 'Kosovo'] },
    ],
    ideo: {
      '276': ['imperialism', null], '643': ['monarchism', 'absolute'], '826': ['monarchism', 'constitutional'],
      '250': ['liberalism', 'mixed'], '040': ['monarchism', 'absolute'], '792': ['monarchism', 'absolute'],
      '380': ['monarchism', 'constitutional'], '392': ['imperialism', null], '840': ['liberalism', 'right'],
      '156': ['nationalism', 'civic'], '752': ['monarchism', 'constitutional'], '578': ['monarchism', 'constitutional'],
      '208': ['monarchism', 'constitutional'], '724': ['monarchism', 'constitutional'], '528': ['monarchism', 'constitutional'],
      '056': ['monarchism', 'constitutional'], '620': ['liberalism', 'mixed'], '688': ['monarchism', 'constitutional'],
      '642': ['monarchism', 'constitutional'], '100': ['monarchism', 'constitutional'], '300': ['monarchism', 'constitutional'],
      '364': ['monarchism', 'absolute'], '764': ['monarchism', 'absolute'], '004': ['monarchism', 'absolute'],
      '484': ['stratocracy', 'caudillo'], '032': ['conservatism', 'liberal'], '076': ['conservatism', 'liberal'],
      '862': ['stratocracy', 'caudillo'], '682': ['monarchism', 'absolute'], '008': ['monarchism', 'absolute'],
    },
    leaders: {
      '276': { n: 'Kejsar Wilhelm II', m: { milpower: 12, statepower: 5 } },
      '643': { n: 'Tsar Nikolaj II', m: { statepower: 10, unrest: 5 } },
      '826': { n: 'Kung Georg V', m: { stability: 10, income: 5 } },
      '250': { n: 'Raymond Poincaré', m: { stability: 8, readiness: 5 } },
      '040': { n: 'Kejsar Frans Josef', m: { stability: 10 } },
      '792': { n: 'Sultan Mehmed V', m: { ideopower: 8, stability: 4 } },
      '380': { n: 'Kung Viktor Emanuel III', m: { stability: 8 } },
      '392': { n: 'Kejsar Taisho', m: { factory: 8, readiness: 4 } },
      '840': { n: 'Woodrow Wilson', m: { approval: 8, justtime: 5 } },
      '156': { n: 'Yuan Shikai', m: { statepower: 10 } },
      '752': { n: 'Kung Gustaf V', m: { readiness: 8, stability: 4 } },
      '688': { n: 'Kung Peter I', m: { manpower: 8 } },
    },
    blocs: [
      { name: 'ENTENTEN', lead: '826', rules: ['defense'], members: ['826', '250', '643'] },
      { name: 'TRIPPELALLIANSEN', lead: '276', rules: ['defense'], members: ['276', '040', '380'] },
    ],
    coldWars: [
      { a: '040', b: '688', t: 88, hold: 360 },
      { a: '276', b: '643', t: 70, hold: 600 },
      { a: '276', b: '250', t: 66, hold: 600 },
      { a: '276', b: '826', t: 58, hold: 600 },
    ],
  },

  1939: {
    year: 1939, icon: '\u{2694}\u{FE0F}', name: 'STORMEN NÄRMAR SIG', when: 'VÅREN 1939',
    desc: 'TYSKA RIKET STYRS AV GENERALERNA OCH HAR TAGIT ÖSTERRIKE OCH TJECKIEN. IMPERIERNA ÄR STÖRRE ÄN NÅGONSIN, OCH VÄRLDEN HÅLLER ANDAN.',
    names: {
      '276': 'TYSKA RIKET', '643': 'SOVJETUNIONEN', '826': 'BRITTISKA IMPERIET', '392': 'JAPANSKA IMPERIET',
      '688': 'JUGOSLAVIEN', '156': 'REPUBLIKEN KINA', '380': 'KUNGARIKET ITALIEN',
    },
    empires: [
      { core: '826', color: '#d9576b', lands: [...BRIT_ASIEN, ...BRIT_AFRIKA, '834', '458', '196', '376', '275', '400'] },
      { core: '250', color: '#2f62b5', lands: [...FRANSKA_AFRIKA, ...INDOKINA, '760', '422', '120', '768'] },
      { core: '643', color: '#b03a2e', lands: SOVJET.slice(3).filter((c) => c !== '498') },
      { core: '276', color: '#6c7a89', lands: ['040', '203'] },
      { core: '392', color: '#e67e22', lands: ['408', '410', '158'] },
      { core: '380', color: '#2bb673', lands: ['434', '232', '706', '231', '008'] },
      { core: '056', color: '#f5b041', lands: ['180', '646', '108'] },
      { core: '528', color: '#f39c12', lands: ['360', '740'] },
      { core: '620', color: '#16a085', lands: [...PORTUGAL, '626'] },
      { core: '840', color: '#5dade2', lands: ['608', '630'] },
      { core: '208', color: '#a93226', lands: ['352', '304'] },
      { core: '724', color: '#f1c40f', lands: ['732', '226'] },
      { core: '688', color: '#7f8c8d', lands: JUGOSLAVIEN },
      { core: '710', color: '#d68910', lands: ['516'] },
    ],
    ideo: {
      '276': ['stratocracy', 'praetorian'], '643': ['communism', 'leninism'], '826': ['monarchism', 'constitutional'],
      '250': ['liberalism', 'left'], '840': ['democracy', 'left'], '392': ['imperialism', null],
      '380': ['fascism', 'corporatism'], '724': ['stratocracy', 'caudillo'], '156': ['nationalism', 'civic'],
      '752': ['socialdemocracy', 'nordic'], '578': ['socialdemocracy', 'nordic'], '208': ['socialdemocracy', 'nordic'],
      '246': ['democracy', 'center'], '616': ['stratocracy', 'junta'], '348': ['conservatism', 'traditionalism'],
      '642': ['monarchism', 'absolute'], '688': ['monarchism', 'absolute'], '300': ['stratocracy', 'junta'],
      '100': ['monarchism', 'absolute'], '620': ['conservatism', 'traditionalism'], '792': ['nationalism', 'civic'],
      '364': ['monarchism', 'absolute'], '818': ['monarchism', 'constitutional'], '682': ['monarchism', 'absolute'],
      '764': ['stratocracy', 'junta'], '032': ['conservatism', 'liberal'], '076': ['populism', 'right'],
      '484': ['populism', 'left'], '862': ['stratocracy', 'caudillo'], '528': ['monarchism', 'constitutional'],
      '056': ['monarchism', 'constitutional'], '710': ['democracy', 'right'], '004': ['monarchism', 'absolute'],
    },
    leaders: {
      '276': ARKETYP(3),   // Fältmarskalken — generalerna styr, ingen diktator med namn
      '643': ARKETYP(1),   // Järnkanslern
      '826': { n: 'Neville Chamberlain', m: { justtime: 8, stability: 5 } },
      '250': { n: 'Édouard Daladier', m: { readiness: 8 } },
      '840': { n: 'Franklin D. Roosevelt', m: { factory: 10, approval: 5 } },
      '156': { n: 'Chiang Kai-shek', m: { milpower: 8, statepower: 5 } },
      '752': { n: 'Per Albin Hansson', m: { welfare: 10, stability: 5 } },
      '246': { n: 'Gustaf Mannerheim', m: { milpower: 12 } },
      '792': { n: 'İsmet İnönü', m: { stability: 10 } },
      '578': { n: 'Johan Nygaardsvold', m: { welfare: 8 } },
    },
    blocs: [
      { name: 'DE ALLIERADE', lead: '826', rules: ['defense'], members: ['826', '250', '616'] },
      { name: 'STÅLPAKTEN', lead: '276', rules: ['defense'], members: ['276', '380'] },
    ],
    coldWars: [
      { a: '276', b: '826', t: 86, hold: 600 },
      { a: '276', b: '250', t: 86, hold: 600 },
      { a: '276', b: '616', t: 92, hold: 360 },
      { a: '392', b: '156', t: 94, hold: 600 },
      { a: '392', b: '840', t: 60, hold: 600 },
    ],
  },

  1962: {
    year: 1962, icon: '\u{1F680}', name: 'KUBAKRISEN', when: 'OKTOBER 1962',
    desc: 'KALLA KRIGET PÅ SIN SPETS: NATO MOT WARSZAWAPAKTEN, RYMDKAPPLÖPNING OCH KÄRNVAPEN. SOVJETUNIONEN OCH JUGOSLAVIEN ÄR HELA. (ÖST- OCH VÄSTTYSKLAND ÄR ETT LAND HÄR.)',
    names: {
      '643': 'SOVJETUNIONEN', '688': 'JUGOSLAVIEN', '203': 'TJECKOSLOVAKIEN', '276': 'VÄSTTYSKLAND',
      '156': 'FOLKREPUBLIKEN KINA',
    },
    empires: [
      { core: '643', color: '#b03a2e', lands: SOVJET },
      { core: '688', color: '#7f8c8d', lands: JUGOSLAVIEN },
      { core: '203', color: '#c0392b', lands: ['703'] },
      { core: '620', color: '#16a085', lands: [...PORTUGAL, '626'] },
      { core: '826', color: '#d9576b', lands: ['404', '716', '894', '454', '072'] },
      { core: '724', color: '#f1c40f', lands: ['732', '226'] },
      { core: '710', color: '#d68910', lands: ['516'] },
      { core: '208', color: '#a93226', lands: ['304'] },
      { core: '528', color: '#f39c12', lands: ['740'] },
      { core: '729', color: '#a04000', lands: ['728'] },
      { core: '840', color: '#5dade2', lands: ['630'] },
      { core: '231', color: '#239b56', lands: ['232'] },
    ],
    ideo: {
      '840': ['liberalism', 'left'], '643': ['communism', 'leninism'], '826': ['conservatism', 'liberal'],
      '250': ['conservatism', 'national'], '276': ['christdem', 'conservative'], '156': ['communism', 'maoism'],
      '192': ['communism', 'leninism'], '356': ['socialdemocracy', 'reformist'], '392': ['conservatism', 'liberal'],
      '380': ['christdem', 'social'], '724': ['stratocracy', 'caudillo'], '620': ['conservatism', 'traditionalism'],
      '752': ['socialdemocracy', 'nordic'], '578': ['socialdemocracy', 'nordic'], '208': ['socialdemocracy', 'nordic'],
      '818': ['nationalism', 'left'], '360': ['nationalism', 'left'], '616': ['communism', 'leninism'],
      '348': ['communism', 'leninism'], '642': ['communism', 'leninism'], '100': ['communism', 'leninism'],
      '203': ['communism', 'leninism'], '008': ['communism', 'stalinism'], '688': ['socialism', 'hybrid'],
      '704': ['communism', 'leninism'], '364': ['monarchism', 'absolute'], '300': ['monarchism', 'constitutional'],
      '710': ['conservatism', 'national'], '032': ['stratocracy', 'junta'], '076': ['democracy', 'left'],
      '484': ['nationalism', 'civic'], '124': ['conservatism', 'liberal'], '036': ['conservatism', 'liberal'],
      '792': ['democracy', 'center'], '004': ['monarchism', 'absolute'], '368': ['nationalism', 'left'],
    },
    leaders: {
      '840': { n: 'John F. Kennedy', m: { approval: 10, research: 5 } },
      '643': { n: 'Nikita Chrusjtjov', m: { research: 8, statepower: 5 } },
      '826': { n: 'Harold Macmillan', m: { income: 8, stability: 4 } },
      '250': { n: 'Charles de Gaulle', m: { stability: 10 } },
      '276': { n: 'Konrad Adenauer', m: { stability: 10, income: 5 } },
      '156': { n: 'Liu Shaoqi', m: { factory: 8 } },
      '356': { n: 'Jawaharlal Nehru', m: { hdi: 8, stability: 5 } },
      '392': { n: 'Hayato Ikeda', m: { income: 10, gdp: 5 } },
      '380': { n: 'Amintore Fanfani', m: { welfare: 8 } },
      '752': { n: 'Tage Erlander', m: { welfare: 10, stability: 5 } },
      '818': { n: 'Gamal Abdel Nasser', m: { approval: 8, statepower: 5 } },
      '124': { n: 'John Diefenbaker', m: { freedom: 8 } },
      '688': ARKETYP(14),   // Den gamla räven
    },
    blocs: [
      { name: 'NATO', lead: '840', rules: ['defense'], members: ['840', '826', '250', '276', '380', '124', '528', '056', '442', '578', '208', '352', '620', '300', '792'] },
      { name: 'WARSZAWAPAKTEN', lead: '643', rules: ['defense', 'ideology'], members: ['643', '616', '348', '642', '100', '203'] },
    ],
    coldWars: [
      { a: '840', b: '643', t: 90, hold: 900 },
      { a: '840', b: '192', t: 88, hold: 600 },
      { a: '840', b: '156', t: 62, hold: 600 },
      { a: '643', b: '156', t: 40, hold: 480 },
      { a: '356', b: '156', t: 80, hold: 240 },
    ],
  },

  1989: {
    year: 1989, icon: '\u{1F9F1}', name: 'MUREN VACKLAR', when: 'HÖSTEN 1989',
    desc: 'SOVJETUNIONEN, JUGOSLAVIEN OCH TJECKOSLOVAKIEN FINNS KVAR, MEN ÖSTEUROPA VILL BLI FRITT. KALLA KRIGET TÖAR — VEM TAR VARA PÅ DET? (ÖST- OCH VÄSTTYSKLAND ÄR ETT LAND HÄR.)',
    names: {
      '643': 'SOVJETUNIONEN', '688': 'JUGOSLAVIEN', '203': 'TJECKOSLOVAKIEN', '276': 'VÄSTTYSKLAND',
      '156': 'FOLKREPUBLIKEN KINA',
    },
    empires: [
      { core: '643', color: '#b03a2e', lands: SOVJET, pct: { '233': 70, '428': 70, '440': 70 } },
      { core: '688', color: '#7f8c8d', lands: JUGOSLAVIEN, pct: { 'Kosovo': 75, '191': 85, '705': 85 } },
      { core: '203', color: '#c0392b', lands: ['703'] },
      { core: '231', color: '#239b56', lands: ['232'] },
      { core: '729', color: '#a04000', lands: ['728'] },
      { core: '710', color: '#d68910', lands: ['516'] },
      { core: '360', color: '#f39c12', lands: ['626'] },
      { core: '504', color: '#1abc9c', lands: ['732'] },
      { core: '208', color: '#a93226', lands: ['304'] },
      { core: '840', color: '#5dade2', lands: ['630'] },
    ],
    ideo: {
      '840': ['conservatism', 'liberal'], '643': ['communism', 'marxism'], '826': ['conservatism', 'neo'],
      '250': ['socialdemocracy', 'reformist'], '276': ['christdem', 'conservative'], '156': ['communism', 'leninism'],
      '392': ['conservatism', 'liberal'], '356': ['socialdemocracy', 'reformist'], '752': ['socialdemocracy', 'nordic'],
      '578': ['socialdemocracy', 'nordic'], '208': ['conservatism', 'liberal'], '246': ['democracy', 'center'],
      '616': ['socialism', 'democratic'], '348': ['socialism', 'democratic'], '203': ['communism', 'leninism'],
      '642': ['communism', 'leninism'], '100': ['communism', 'leninism'], '688': ['socialism', 'hybrid'],
      '008': ['communism', 'stalinism'], '724': ['socialdemocracy', 'reformist'], '620': ['liberalism', 'mixed'],
      '380': ['christdem', 'social'], '710': ['conservatism', 'national'], '364': ['theocracy', 'islamic'],
      '192': ['communism', 'leninism'], '152': ['stratocracy', 'junta'], '032': ['democracy', 'center'],
      '076': ['democracy', 'center'], '484': ['nationalism', 'civic'], '231': ['communism', 'leninism'],
      '704': ['communism', 'leninism'], '004': ['communism', 'leninism'], '368': ['nationalism', 'civic'],
      '124': ['conservatism', 'liberal'], '036': ['democracy', 'left'], '792': ['conservatism', 'liberal'],
    },
    leaders: {
      '840': { n: 'George H. W. Bush', m: { readiness: 8, income: 5 } },
      '643': { n: 'Michail Gorbatjov', m: { freedom: 10, approval: 5 } },
      '826': { n: 'Margaret Thatcher', m: { income: 10, stability: 5 } },
      '250': { n: 'François Mitterrand', m: { welfare: 8, stability: 4 } },
      '276': { n: 'Helmut Kohl', m: { stability: 10, income: 4 } },
      '356': { n: 'Rajiv Gandhi', m: { research: 8 } },
      '752': { n: 'Ingvar Carlsson', m: { welfare: 8 } },
      '616': { n: 'Tadeusz Mazowiecki', m: { freedom: 10 } },
      '710': { n: 'F. W. de Klerk', m: { freedom: 6, stability: 5 } },
      '724': { n: 'Felipe González', m: { income: 6, welfare: 4 } },
      '124': { n: 'Brian Mulroney', m: { income: 8 } },
      '392': { n: 'Toshiki Kaifu', m: { income: 8 } },
    },
    blocs: [
      { name: 'NATO', lead: '840', rules: ['defense'], members: ['840', '826', '250', '276', '380', '124', '528', '056', '442', '578', '208', '352', '620', '300', '792', '724'] },
      { name: 'WARSZAWAPAKTEN', lead: '643', rules: ['defense'], members: ['643', '616', '348', '642', '100', '203'] },
    ],
    coldWars: [
      { a: '840', b: '643', t: 32, hold: 360 },
      { a: '840', b: '192', t: 60, hold: 480 },
      { a: '410', b: '408', t: 72, hold: 900 },
    ],
  },
};

export const eraOf = (id) => (id != null && ERAS[id]) || null;

// Året som visas: startåret + hela spelår (yearDays speldagar per år)
export function eraYear(id, day, yearDays) {
  const e = eraOf(id);
  return e ? e.year + Math.floor(Math.max(0, (day || 1) - 1) / yearDays) : null;
}

// Vilket rike hör landet till i startåret? → { core, lands } eller null
export function eraEmpireOf(id, cid) {
  const e = eraOf(id);
  if (!e) return null;
  return e.empires.find((x) => x.core === cid || x.lands.includes(cid)) || null;
}

// Startideologin för ett land i startåret ({ ideology, doctrine } eller null = landets vanliga)
export function eraIdeology(id, cid, ideologies) {
  const v = eraOf(id)?.ideo?.[cid];
  if (!v || !ideologies[v[0]]) return null;
  const doc = v[1] && ideologies[v[0]].doctrines?.[v[1]] ? v[1] : null;
  return { ideology: v[0], doctrine: doc };
}

// Bygger startårets värld. exists(cid) = landet finns på kartan. Returnerar det som main.js lägger in i
// state.solo (rikena, ledarna, blocken, de kalla krigen) och state.world (statsskicket).
export function eraWorld(id, exists) {
  const e = eraOf(id);
  if (!e) return null;
  const out = { aiOwned: {}, empires: [], aiInteg: {}, ideo: {}, leaders: {}, aiBlocs: [], coldWars: [], names: {} };
  for (const emp of e.empires) {
    if (!exists(emp.core)) continue;
    const lands = emp.lands.filter((c) => exists(c) && c !== emp.core && !out.aiOwned[c]);
    if (!lands.length) continue;
    for (const c of lands) {
      out.aiOwned[c] = emp.core;
      out.aiInteg[c] = { pct: emp.pct?.[c] ?? 100, unrestDays: 0 };
    }
    out.empires.push({ core: emp.core, color: emp.color, lands, name: e.names?.[emp.core] || null });
  }
  for (const [cid, v] of Object.entries(e.ideo || {})) if (exists(cid) && !out.aiOwned[cid]) out.ideo[cid] = v;
  for (const [cid, l] of Object.entries(e.leaders || {})) if (exists(cid) && !out.aiOwned[cid]) out.leaders[cid] = { n: l.n, m: { ...l.m } };
  for (const b of e.blocs || []) {
    const members = b.members.filter((c) => exists(c) && !out.aiOwned[c]);
    if (members.length < 2) continue;
    const founder = members.includes(b.lead) ? b.lead : members[0];
    // blockets ideologi = ledarlandets (main.js fyller i landets vanliga om startåret inte säger något)
    out.aiBlocs.push({ name: b.name, rules: [...b.rules], ideology: out.ideo[founder]?.[0] || null, founder, members, era: true });
  }
  for (const cw of e.coldWars || []) {
    if (exists(cw.a) && exists(cw.b) && !out.aiOwned[cw.a] && !out.aiOwned[cw.b]) out.coldWars.push({ a: cw.a, b: cw.b, since: 1, tension: cw.t, last: '', hold: cw.hold || 0 });
  }
  for (const [cid, n] of Object.entries(e.names || {})) if (exists(cid)) out.names[cid] = n;
  return out;
}
