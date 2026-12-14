// IMPERIUM v4 — M9: de fyra faktionerna (godkända namn). Allt är data.
// Sprites: umrex (CC BY-NC-SA 3.0). Balans enligt faktionsunderlaget.
// V5.29: fem förbandstyper per fraktion (INF, MEK lätt mekaniserat, TANK, HELI helikopter, JAKT stridsflygplan),
// var och en med eget namn, egen stridsbonus och eget pris. Varje fraktion har egna 3D-fordon i appen.

export const FACTIONS = {
  jarngardet: {
    name: 'JÄRNGARDET', icon: '\u{1F6E1}\u{FE0F}',
    desc: 'Massarmén med bredast arsenal. Billig produktion, stark industri — bäst på inget, bra på allt.',
    color: '#57c46a', kenneyRow: 6,   // grön armé
    mods: { factory: 5, manpower: 5 },
    combat: { INF: 0, MEK: 0, TANK: 0, HELI: 0, JAKT: 0 },
    cost: { INF: 1, MEK: 0.9, TANK: 1, HELI: 1, JAKT: 1 },
    unitNames: { INF: 'SKYTTEGRUPP', MEK: 'PANSARBIL', TANK: 'HUVUDSTRIDSVAGN', HELI: 'ATTACKHELIKOPTER', JAKT: 'JAKTPLAN' },
    sprites: { TANK: 'jarngardet-tank.png' },
  },
  vintergardet: {
    name: 'VINTERGARDET', icon: '\u{2744}\u{FE0F}',
    desc: 'Elitgardet i rött och guld. Få men överlägsna soldater — dyra, men slår hårdast man mot man.',
    color: '#ff5a4a', kenneyRow: 8,   // röd armé
    mods: { readiness: 8, qol: 3, manpower: -5 },
    combat: { INF: 2, MEK: 1, TANK: 1, HELI: 1, JAKT: 0 },
    cost: { INF: 1.6, MEK: 1.3, TANK: 1.3, HELI: 1.3, JAKT: 1.2 },
    unitNames: { INF: 'LIVGARDIST', MEK: 'SNÖBANDVAGN', TANK: 'VINTERSTRIDSVAGN', HELI: 'GARDESHELIKOPTER', JAKT: 'KRONJAKT' },
    sprites: { INF: 'vintergardet-inf.png', TANK: 'vintergardet-tank.png' },
  },
  askgardet: {
    name: 'ASKGARDET', icon: '\u{1F32B}\u{FE0F}',
    desc: 'Skyttegravskåren. Billigast massinfanteri i spelet och tyngst artilleri — men långsamma och nästan utan flyg.',
    color: '#9aa4ae', kenneyRow: 5,   // grå armé
    mods: { manpower: 10, income: -5 },
    combat: { INF: 0, MEK: 0, TANK: 1, HELI: 0, JAKT: -1 },
    cost: { INF: 0.5, MEK: 0.7, TANK: 0.9, HELI: 1.5, JAKT: 1.8 },
    unitNames: { INF: 'ASKSOLDATER', MEK: 'HALVBANDARE', TANK: 'BELÄGRINGSVAGN', HELI: 'GUNSHIP', JAKT: 'STORMFLYGPLAN' },
    sprites: { INF: 'askgardet-inf.png', TANK: 'askgardet-tank.png' },
  },
  stjarnsamvaldet: {
    name: 'STJÄRNSAMVÄLDET', icon: '\u{1F6F8}',
    desc: 'Den hyperteknologiska federationen. Svävarteknik och rälskanoner — dyrt, fåtaligt, träffar först.',
    color: '#ffa53e', kenneyRow: 9,   // orange armé
    mods: { research: 8, gdp: 5, manpower: -8 },
    combat: { INF: 1, MEK: 1, TANK: 1, HELI: 2, JAKT: 2 },
    cost: { INF: 1.4, MEK: 1.3, TANK: 1.4, HELI: 1.3, JAKT: 1.3 },
    unitNames: { INF: 'ELDKRIGARE', MEK: 'SVÄVARTRANSPORT', TANK: 'SVÄVARTANK', HELI: 'FLÄKTSKEPP', JAKT: 'STJÄRNJAKT' },
    sprites: { INF: 'stjarnsamvaldet-inf.png', TANK: 'stjarnsamvaldet-tank.png', HELI: 'stjarnsamvaldet-flyg.png' },
  },
  // ---- V5.27 (Carl 2026-12-08): tre nya faktioner. I iPhone-appen köps de (premium: true, en för sig eller alla tre);
  // i webbspelet visas de låsta med en hänvisning till appen (main.js openFactionPick). Balanserade mot de fyra ovan: varje +1 i strid kostar ungefär +0,3 i enhetspris eller
  // några bonuspoäng, så ingen av dem är starkare totalt – bara annorlunda.
  skuggkaren: {
    name: 'SKUGGKÅREN', icon: '\u{1F311}', premium: true,
    desc: 'Specialförbandet som slår till i mörkret. Mörkerkikare, ljuddämpade vapen och helikopterinsatser — dyra elitsoldater som träffar först.',
    color: '#9b7dff', kenneyRow: 5,
    mods: { readiness: 6, research: 3, manpower: -5 },
    combat: { INF: 2, MEK: 1, TANK: 0, HELI: 2, JAKT: 1 },
    cost: { INF: 1.6, MEK: 1.2, TANK: 1.1, HELI: 1.3, JAKT: 1.2 },
    unitNames: { INF: 'SKUGGOPERATÖR', MEK: 'SKUGGBIL', TANK: 'SPANINGSVAGN', HELI: 'SMYGHELIKOPTER', JAKT: 'SMYGPLAN' },
  },
  sollegionen: {
    name: 'SOLLEGIONEN', icon: '\u{2600}\u{FE0F}', premium: true,
    desc: 'Ökenimperiets pretorianer i guld och keramik. Tung rustning och starka stridsvagnar, rik statskassa — men svagt flyg.',
    color: '#ffd23e', kenneyRow: 9,
    mods: { income: 5, gdp: 3, manpower: -4 },
    combat: { INF: 1, MEK: 1, TANK: 2, HELI: -1, JAKT: -1 },
    cost: { INF: 1.1, MEK: 1.1, TANK: 1.3, HELI: 1.3, JAKT: 1.3 },
    unitNames: { INF: 'LEGIONÄR', MEK: 'SANDLÖPARE', TANK: 'FALANXVAGN', HELI: 'SOLFALK', JAKT: 'SOLÖRN' },
  },
  vargharen: {
    name: 'VARGHÄREN', icon: '\u{1F43A}', premium: true,
    desc: 'Nordens råa stormtrupp i vargpäls och fjällpansar. Billiga, många och hårda i närstrid — men folket lider för kriget.',
    color: '#5fd0ff', kenneyRow: 6,
    mods: { manpower: 8, readiness: 3, qol: -4 },
    combat: { INF: 1, MEK: 1, TANK: 0, HELI: 0, JAKT: 0 },
    cost: { INF: 0.7, MEK: 0.8, TANK: 1.0, HELI: 1.3, JAKT: 1.3 },
    unitNames: { INF: 'VARGKRIGARE', MEK: 'VARGVAGN', TANK: 'ISBRYTARE', HELI: 'STORMKRÅKA', JAKT: 'NORDANVIND' },
  },
  // ---- V5.33 RYMDEN: de främmande arterna (space-data.js ALIENS). De går inte att välja när partiet börjar: först när
  // du har tagit artens huvudstad (modersskeppet på månen, Det sovande rådets sal på Mars) kan du ta över tekniken och
  // byta faktion i 🚀 RYMDEN. Starka i strid och dyra att bygga. Förbanden ritas av aliens-art.js (`art`).
  xhol: {
    name: 'XHOLSVÄRMEN', icon: '\u{1F48E}', alien: true, art: 'xhol',
    desc: 'Svärmens kristaller lyder nu dig. Läker själva, slår på långt håll — men varje kristall kostar mycket att odla.',
    color: '#7af0ff', kenneyRow: 9,
    mods: { research: 10, manpower: -10 },
    combat: { INF: 2, MEK: 2, TANK: 3, HELI: 2, JAKT: 2 },
    cost: { INF: 1.8, MEK: 1.6, TANK: 1.8, HELI: 1.6, JAKT: 1.6 },
    unitNames: { INF: 'SKÄRVDRÖNARE', MEK: 'GLASLÖPARE', TANK: 'MONOLITEN', HELI: 'PRISMASVÄRMEN', JAKT: 'SPEGELSKEPPET' },
  },
  karmin: {
    name: 'KARMINVÄLDET', icon: '\u{1F98E}', alien: true, art: 'karmin',
    desc: 'Rödvakterna och basaltkolosserna har svurit dig trohet. Sega och svåra att döda — men svaga i luften.',
    color: '#ff6a3d', kenneyRow: 8,
    mods: { stability: 8, manpower: -6 },
    combat: { INF: 3, MEK: 2, TANK: 3, HELI: 0, JAKT: 1 },
    cost: { INF: 1.7, MEK: 1.5, TANK: 1.8, HELI: 1.3, JAKT: 1.5 },
    unitNames: { INF: 'RÖDVAKTEN', MEK: 'DAMMKRYPAREN', TANK: 'BASALTKOLOSSEN', HELI: 'STORMSEGLAREN', JAKT: 'SANDSKÄRAN' },
  },
  // 1.6 VENUS: Vesperhovet (Molntronen på Maxwell Montes). Starkast av arterna och dyrast att bygga.
  vesper: {
    name: 'VESPERHOVET', icon: '\u{1FABC}', alien: true, art: 'vesper',
    desc: 'Syravakterna och molnmaneterna flyger nu under din flagga. Starka överallt och läker i luften — men varje varelse kostar en förmögenhet.',
    color: '#ffd23a', kenneyRow: 9,
    mods: { research: 6, ideopower: 6, manpower: -10 },
    combat: { INF: 3, MEK: 3, TANK: 3, HELI: 3, JAKT: 2 },
    cost: { INF: 2.0, MEK: 1.8, TANK: 2.0, HELI: 1.8, JAKT: 1.8 },
    unitNames: { INF: 'SYRAVAKTEN', MEK: 'SVAVELKRÄFTAN', TANK: 'TRYCKKOLOSSEN', HELI: 'MOLNMANETEN', JAKT: 'SOLSEGLAREN' },
  },
};
