// IMPERIUM v2 — världskartdata + städer + landsfakta
import { svName } from './names.js';
import { localizeCities } from './city-names.js';

const ATLAS_110 = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
const ATLAS_50 = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json';

async function fetchCountries(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('atlas ' + res.status);
  const topo = await res.json();
  const feats = topojson.feature(topo, topo.objects.countries).features;
  const countries = feats.map((f) => {
    const id = String(f.id ?? f.properties?.name ?? '');
    return {
      id,
      feature: f,
      name: svName(id, f.properties?.name),
      bounds: d3.geoBounds(f),
      centroid: d3.geoCentroid(f),
    };
  }).filter((c) => c.id);
  return { countries, topo };
}

export async function loadWorld(onLevel) {
  const lo = await fetchCountries(ATLAS_110);
  onLevel(lo.countries, '110m', lo.topo);
  fetchCountries(ATLAS_50)
    .then((hi) => onLevel(hi.countries, '50m', hi.topo))
    .catch((e) => console.warn('50m-karta kunde inte laddas, kör vidare på 110m', e));
}

// Städer: { "752": [{n, ll:[lon,lat], p, c}] } — byggd från Natural Earth 10m (se README)
// u10 (21 dec): namnen tvättas och visas på spelarens språk (city-names.js) – MOSKVA på svenska, MOSKAU på tyska
export async function loadCities() {
  const res = await fetch('data/cities.json');
  if (!res.ok) throw new Error('cities ' + res.status);
  return localizeCities(await res.json(), (typeof window !== 'undefined' && window.IM_LANG) || 'sv');
}

// 5.35 Småstäderna: { "752": [{n, ll:[lon,lat], p}] } — riktiga orter ur GeoNames (CC BY 4.0),
// byggd av tools/build-towns.mjs. Startlistan först, sedan reserven som växer fram.
export async function loadTowns() {
  try {
    const res = await fetch('data/towns.json');
    if (!res.ok) throw new Error('towns ' + res.status);
    return await res.json();
  } catch (e) {
    console.warn('towns.json saknas — inga småstäder', e);
    return {};
  }
}

// Fakta: { "752": { p: befolkning, c: "Stockholm", a2: "SE" } }
export async function loadFacts() {
  try {
    const res = await fetch('data/facts.json');
    if (!res.ok) throw new Error('facts ' + res.status);
    return await res.json();
  } catch (e) {
    console.warn('facts.json saknas', e);
    return {};
  }
}

// V5.6: verkliga utgångsvärden för statistiken (tools/build-indicators.mjs)
export async function loadIndicators() {
  try {
    const res = await fetch('data/indicators.json');
    if (!res.ok) throw new Error('indicators ' + res.status);
    return await res.json();
  } catch (e) {
    console.warn('indicators.json saknas — statistiken visas inte', e);
    return {};
  }
}
