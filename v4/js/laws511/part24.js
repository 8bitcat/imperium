// IMPERIUM 5.24 — del 24: tolv nya 💀 brutala val (Carl: «lägg också till mer brutala lagar»).
// Massdenaturalisering (medborgarskapet), nationalitetsförbud (visumen), reseförbud för oliktänkande
// (utvandringen), angiveriplikt (övervakningen), kollektiva straff (protesterna), nationell
// avstängning av internet, förbud mot oppositionen (valen), folkfiender (medborgerliga rättigheter),
// lojalitetsprov (skolan), störsändare (pressen), permanent utegångsförbud (polisen) och
// administrativ förvisning (rättegångarna). Som alla 💀 skalas de av tuning.js (kraft, spridning,
// statistiken 30 gånger fortare). Internering utan rättegång, tvångsarbetsläger och statlig
// ransonering finns redan (pretrial.indefinite, labor_duty.labourcamps, food_policy.rations).
const DEMOCRATS = ['liberalism', 'socialdemocracy', 'democracy', 'anarchism', 'greens', 'libertarianism', 'christdem', 'technocracy'];

export const EXTRAS = {
  citizenship: [
    { after: 'exitvisa', option: { id: 'massrevocation', name: 'Mass Denaturalization', brutal: true, shame: 20,
        mods: { integration: 26, ideopower: 22, statepower: 18, safety: 8, immigration: -40, freedom: -28, approval: -16, gdp: -14, manpower: -12, income: -14, unrest: 12, research: -6 },
        desc: 'Staten drar in medborgarskapet för alla som har fått det de senaste femtio åren och för deras barn, och de som inte längre är medborgare måste lämna landet inom ett år, ungefär som när Dominikanska republiken 2013 tog medborgarskapet från tiotusentals födda i landet. Regimen kan säga att bara det egna folket är kvar och sammanhållningen bland dem som stannar blir stark. Men grannar och klasskamrater blir statslösa över en natt, arbetsplatser töms och hela världen fördömer beslutet.' },
      locks: [...DEMOCRATS, 'socialism'] },
  ],
  visa_policy: [
    { after: 'kafala', option: { id: 'nationalityban', name: 'Nationality Bans', brutal: true, shame: 14,
        mods: { statepower: 18, ideopower: 16, integration: 18, safety: 10, immigration: -30, income: -16, gdp: -14, freedom: -16, approval: -8, research: -10, factory: -6 },
        desc: 'Medborgare från en lång lista med länder får inte längre resa in, inte ens för att hälsa på släkten eller studera, och de som redan bor här med sådana pass får sina tillstånd återkallade och måste ge sig av. Regeringen säger att gränsen äntligen är stängd för dem den inte litar på, och kontrollen vid gränsen blir enkel. Men familjer splittras, studenter och forskare uteblir, turister och affärsresenärer väljer andra länder och de drabbade länderna svarar med samma mynt.' },
      locks: [...DEMOCRATS, 'socialism'] },
  ],
  emigration: [
    { after: 'kinpunish', option: { id: 'dissidentban', name: 'Travel Bans for Dissidents', brutal: true, shame: 9,
        mods: { statepower: 20, polpower: 16, stability: 10, manpower: 6, freedom: -30, approval: -14, research: -14, income: -8, unrest: 8, qol: -6 },
        desc: 'Den som har kritiserat regeringen, skrivit på ett upprop eller har en släkting som gjort det får sitt pass indraget och sätts på en lista över personer som inte får lämna landet, som i Sovjetunionen där de som nekades utresa kallades refuseniks. Ingen kritiker kan längre fly utomlands och tala illa om regimen därifrån. Men forskare, läkare och konstnärer lever som fångar i sitt eget land, kontakterna med omvärlden torkar ut och fler och fler hamnar på listan.' },
      locks: [...DEMOCRATS] },
  ],
  surveillance: [
    { after: 'telescreen', option: { id: 'denunciation', name: 'Duty to Denounce', brutal: true, shame: 13,
        mods: { statepower: 24, safety: 14, ideopower: 14, stability: 10, freedom: -32, approval: -16, qol: -14, integration: -10, research: -6, unrest: 6 },
        desc: 'Varje invånare är skyldig att anmäla grannar, kolleger och släktingar som säger eller gör något misstänkt, och den som inte anmäler kan själv straffas, ungefär som angivarsystemet i Östtyskland där var sjunde vuxen rapporterade till Stasi. Polisen får plötsligt veta allt och nästan inget brott förblir oupptäckt. Men ingen litar längre på någon, vänskaper och familjer går sönder och många anmäler bara för att hämnas eller för att skydda sig själva.' },
      locks: [...DEMOCRATS, 'populism'] },
  ],
  protest: [
    { after: 'blacklist', option: { id: 'collectivepunish', name: 'Collective Punishment', brutal: true, shame: 16,
        mods: { stability: 20, statepower: 18, safety: 12, polpower: 10, freedom: -30, approval: -22, unrest: 14, qol: -12, integration: -14, income: -6 },
        desc: 'När någon protesterar straffas hela kvarteret: vattnet och elen stängs av, skolan och affärerna stängs och familjerna i området får böter eller förlorar sina bostäder, som när kolonialmakter straffade hela byar för en enda upprorsmakare. Nästan ingen vågar längre gå ut på gatan, eftersom grannarna får betala priset. Men oskyldiga drabbas varje dag, bitterheten växer i hela stadsdelar och omvärlden kallar politiken ett brott mot folkrätten.' },
      locks: [...DEMOCRATS, 'socialism', 'populism'] },
  ],
  internet: [
    { after: 'devicesban', option: { id: 'killswitch', name: 'National Kill Switch', brutal: true, shame: 12,
        mods: { statepower: 22, ideopower: 20, stability: 10, polpower: 8, freedom: -30, research: -22, gdp: -18, income: -14, approval: -14, factory: -8, qol: -10 },
        desc: 'Staten drar ur sladden till hela internet och mobilnätet för gott, och bara några statliga kontor har kvar en sluten förbindelse, ungefär som när flera länder har stängt av nätet i veckor under oroligheter, fast nu utan slut. Inga rykten, inga uppror och inga utländska idéer sprids längre, och regeringen bestämmer helt vad folket får veta. Men banker, företag, skolor och sjukhus tappar sina system, forskningen stannar och landet hamnar decennier efter resten av världen.' },
      locks: [...DEMOCRATS] },
  ],
  elections: [
    { after: 'pledges', option: { id: 'partyban', name: 'Opposition Parties Outlawed', brutal: true, shame: 14,
        mods: { polpower: 26, statepower: 18, stability: 12, ideopower: 14, freedom: -32, approval: -18, unrest: 12, corruption: 12, research: -4 },
        desc: 'Alla partier utom regeringens förbjuds, deras kontor stängs, tillgångarna tas och deras ledare döms för att ha hotat nationens enhet, som när de flesta partier förbjöds i flera europeiska länder under trettiotalet. Ingen kan längre utmana makten i ett val och parlamentet säger ja till allt. Men missnöjet försvinner inte, det går under jorden, ingen granskar längre makten och fusket och korruptionen växer i det tysta.' },
      locks: [...DEMOCRATS, 'populism', 'conservatism'] },
  ],
  civil_rights: [
    { after: 'familyguilt', option: { id: 'outlawry', name: 'Enemies of the People', brutal: true, shame: 18,
        mods: { statepower: 24, ideopower: 22, stability: 12, polpower: 10, freedom: -38, approval: -20, qol: -14, integration: -16, research: -8, unrest: 10, hdi: -6 },
        desc: 'Regimen kan när som helst förklara en person eller en hel grupp för folkfiender, och den som får stämpeln förlorar rätten att arbeta, äga, hyra, gå i skolan och vända sig till domstol, ungefär som de rättslösa i det medeltida Europa som stod helt utanför lagen. Fienderna försvinner ur samhället och alla andra lär sig snabbt att hålla sig på rätt sida. Men stämpeln kan träffa vem som helst, rättssäkerheten är borta och fattigdomen och hemlösheten sprider sig bland de utstötta.' },
      locks: [...DEMOCRATS, 'socialism', 'populism'] },
  ],
  education: [
    { after: 'harvestschool', option: { id: 'loyaltyexams', name: 'Loyalty Exams', brutal: true, shame: 7,
        mods: { ideopower: 26, statepower: 14, stability: 8, integration: 6, research: -24, freedom: -16, hdi: -8, approval: -8, gdp: -6 },
        desc: 'Varje elev och student måste klara ett prov i rätt politisk hållning för att få gå vidare i skolan, och bara den som kan regimens lära utantill och har en pålitlig familj får plats på universitetet, som under kulturrevolutionen i Kina när klassbakgrund vägde tyngre än kunskap. En hel generation växer upp med statens ideologi som enda sanning. Men de skarpaste hjärnorna stängs ute, universiteten fylls av dem som är lojala snarare än begåvade och många unga söker sig utomlands.' },
      locks: [...DEMOCRATS, 'conservatism'] },
  ],
  press: [
    { after: 'typewriters', option: { id: 'jamming', name: 'Foreign Broadcasts Jammed', brutal: true, shame: 8,
        mods: { ideopower: 24, statepower: 12, stability: 8, polpower: 6, freedom: -24, research: -12, approval: -8, income: -6, gdp: -4 },
        desc: 'Kraftiga störsändare täcker hela landet så att inga utländska radio- och tv-kanaler går att ta emot, parabolantenner beslagtas och den som lyssnar på utländska sändningar i smyg kan straffas, som när Östblocket störde Radio Free Europe under kalla kriget. Folket hör bara statens egna nyheter och omvärldens bild av landet når aldrig fram. Men sändarna kostar stora summor, sanningen sprids ändå som viskningar och förtroendet för de statliga nyheterna sjunker för varje år.' },
      locks: [...DEMOCRATS] },
  ],
  policing: [
    { after: 'kinpunish', option: { id: 'curfew', name: 'Permanent Curfew', brutal: true, shame: 9,
        mods: { safety: 26, stability: 14, statepower: 14, freedom: -30, qol: -18, approval: -14, gdp: -10, income: -6, unrest: 6 },
        desc: 'Ingen får vistas utomhus mellan klockan åtta på kvällen och sex på morgonen, varje dag året runt, och polis och militär patrullerar tomma gator med rätt att gripa alla som syns ute, som under långa undantagstillstånd i flera länder. Rånen, inbrotten och bråken på nätterna nästan försvinner och gatorna blir lugna. Men restauranger, biografer och nattskift slås ut, turisterna slutar komma och folket känner sig instängt i sina egna hem kväll efter kväll.' },
      locks: [...DEMOCRATS, 'socialism'] },
  ],
  trials: [
    { after: 'showtrials', option: { id: 'adminexile', name: 'Administrative Exile', brutal: true, shame: 12,
        mods: { statepower: 22, stability: 12, ideopower: 12, safety: 8, justtime: -10, freedom: -30, approval: -16, qol: -10, integration: -10, research: -8, unrest: 8 },
        desc: 'Tjänstemän får utan rättegång förvisa obekväma personer och hela familjer till avlägsna orter långt från huvudstaden, där de måste bo och arbeta i många år, som de förvisade i tsarens Ryssland och Sovjetunionen. Besluten tar en eftermiddag och ingen domstol kan ändra dem. Men människor rycks upp med rötterna, advokaterna blir maktlösa, domstolarna förlorar folkets förtroende och de förvisade bär med sig sin bitterhet vart de än skickas.' },
      locks: [...DEMOCRATS] },
  ],
};

// Statistiken (de råa värdena; 💀 i tuning.js gör '+' fem gånger större och '*' upphöjt till 4)
export const FX = {
  citizenship: {
    massrevocation: { migrants: ['*', 0.15], secondgen: ['*', 0.3], newcitizens: ['*', 0.1], netmig: ['%pop', -0.02], immig: ['*', 0.2], asylum: ['*', 0.2], xenophobia: ['+', 6], hatecrime: ['*', 1.6], birthreg: ['+', -4], rulelaw: ['+', -0.3], voice: ['+', -0.3], labor: ['*', 0.85] },
  },
  visa_policy: {
    nationalityban: { immig: ['*', 0.3], tourists: ['*', 0.4], migrants: ['*', 0.8], asylum: ['*', 0.3], airpax: ['*', 0.6], fdi: ['+', -1], exports: ['*', 0.9], xenophobia: ['+', 4], hatecrime: ['*', 1.4], tertiary: ['*', 0.95] },
  },
  emigration: {
    dissidentban: { emig: ['*', 0.5], netmig: ['*', 1], immig: ['*', 1], researchers: ['*', 0.8], articles: ['*', 0.7], voice: ['+', -0.4], demo_civ: ['~', 2, 0.6], airpax: ['*', 0.8], tourspend: ['*', 0.6], trustgov: ['+', -4], detention: ['+', 4] },
  },
  surveillance: {
    denunciation: { clearance: ['+', 6], darkfigure: ['+', -6], trustgov: ['+', -5], trustparl: ['+', -4], mentalill: ['+', 2], detention: ['+', 5], voice: ['+', -0.5], demo_civ: ['~', 1.5, 0.6], policetrust: ['+', -6], prisoners: ['*', 1.6], harass: ['*', 1.3], suicide: ['*', 1.2] },
  },
  protest: {
    collectivepunish: { protests: ['*', 0.2], strikes: ['*', 0.3], prisoners: ['*', 1.6], detention: ['+', 6], feelsafe: ['+', -5], voice: ['+', -0.5], demo_civ: ['~', 1, 0.7], trustgov: ['+', -5], homeless: ['*', 1.4], emig: ['*', 1.4], hatecrime: ['*', 1.3] },
  },
  internet: {
    killswitch: { internet: ['=', 1], broadband: ['*', 0.1], servers: ['*', 0.1], ictserv: ['*', 0.3], ictexp: ['*', 0.3], cybercrime: ['*', 0.3], hacking: ['*', 0.3], gdpgrowth: ['+', -1], mobile: ['*', 0.5], voice: ['+', -0.5], newbiz: ['*', 0.6] },
  },
  elections: {
    partyban: { demo_el: ['=', 0], demo_part: ['~', 0.5, 0.8], turnout: ['+', -6], voice: ['+', -0.5], trustparl: ['+', -6], protests: ['*', 0.5], detention: ['+', 4], corruptgov: ['+', -0.3], womenparl: ['+', -3] },
  },
  civil_rights: {
    outlawry: { demo_civ: ['=', 0], voice: ['+', -0.6], rulelaw: ['+', -0.4], trustcourt: ['+', -5], homeless: ['*', 1.5], poverty: ['*', 1.4], emig: ['*', 1.5], detention: ['+', 6], hatecrime: ['*', 1.4], feelsafe: ['+', -4], unemp: ['+', 1] },
  },
  education: {
    loyaltyexams: { tertiary: ['*', 0.6], bachelor: ['*', 0.7], researchers: ['*', 0.8], articles: ['*', 0.7], patents: ['*', 0.8], pisa: ['+', -10], emig: ['*', 1.3], tertfem: ['*', 0.8], schoolyears: ['+', -0.6] },
  },
  press: {
    jamming: { voice: ['+', -0.4], demo_civ: ['~', 2, 0.6], tourists: ['*', 0.8], articles: ['*', 0.8], internet: ['*', 0.85], trustgov: ['+', -3], fdi: ['+', -1], polstab: ['+', 0.05] },
  },
  policing: {
    curfew: { robbery: ['*', 0.6], burglary: ['*', 0.7], assault: ['*', 0.7], theft: ['*', 0.8], tourists: ['*', 0.6], tourrcpt: ['*', 0.6], detention: ['+', 5], feelsafe: ['+', 3], policetrust: ['+', -4], consumption: ['+', -2], mentalill: ['+', 1.5], prisoners: ['*', 1.4] },
  },
  trials: {
    adminexile: { trustcourt: ['+', -6], rulelaw: ['+', -0.4], courtwait: ['*', 0.5], detention: ['+', 5], urban: ['+', -1], emig: ['*', 1.3], voice: ['+', -0.4], demo_civ: ['~', 1.5, 0.6], lawyers: ['*', 0.7] },
  },
};
