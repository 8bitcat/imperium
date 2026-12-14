// IMPERIUM v3 — enheter, skadematris, detaljerade pixelsprites och biom
// (delas av båda stridsprototyperna och klinch-skärmen)
import { resourcesOf } from './resources.js';
import { WEALTH_TIER, armySizeOf } from './economy.js';
import { UNIT_ORDER, normType, splitTypes } from './unittypes.js';
export { UNIT_ORDER, isAir, compText, UNIT_ICON, UNIT_W, normType } from './unittypes.js';

// V5.29: fem förbandstyper (unittypes.js). MEK = lätt mekaniserat, HELI = helikopter, JAKT = stridsflygplan.
export const UNIT_TYPES = {
  INF:  { name: 'INFANTERI',       baseName: 'INFANTERI',       mv: 3, spd: 30, range: 58, aggro: 110 },
  MEK:  { name: 'LÄTT MEKANISERAT', baseName: 'LÄTT MEKANISERAT', mv: 6, spd: 54, range: 64, aggro: 120 },
  TANK: { name: 'STRIDSVAGN',      baseName: 'STRIDSVAGN',      mv: 5, spd: 46, range: 74, aggro: 130 },
  HELI: { name: 'HELIKOPTER',      baseName: 'HELIKOPTER',      mv: 6, spd: 68, range: 76, aggro: 150 },
  JAKT: { name: 'STRIDSFLYGPLAN',  baseName: 'STRIDSFLYGPLAN',  mv: 8, spd: 92, range: 90, aggro: 170 },
};
UNIT_TYPES.FLYG = UNIT_TYPES.JAKT;   // gamla sparfiler och gamla anrop

// Basskada i % (Advance Wars-stil): rad = anfallare, kolumn = försvarare.
// Sten–sax–påse: infanteri < MEK < stridsvagn < helikopter < jaktplan, och MEK:s automatkanoner biter på helikoptrar.
export const DMG = {
  INF:  { INF: 55, MEK: 30, TANK: 18, HELI: 12, JAKT: 6 },
  MEK:  { INF: 66, MEK: 42, TANK: 24, HELI: 20, JAKT: 8 },
  TANK: { INF: 70, MEK: 62, TANK: 45, HELI: 10, JAKT: 6 },
  HELI: { INF: 62, MEK: 64, TANK: 60, HELI: 35, JAKT: 10 },
  JAKT: { INF: 45, MEK: 48, TANK: 50, HELI: 66, JAKT: 45 },
};
for (const row of Object.values(DMG)) row.FLYG = row.JAKT;
DMG.FLYG = DMG.JAKT;

// mul (V5.30): skadefaktorn ur skyttens ruta — höjdfördelen på en kulle, infanteriet i höghusen (battlemaps.js)
export function attackDamage(att, def, terrDef = 0, mul = 1) {
  const base = DMG[normType(att.type)]?.[normType(def.type)] ?? 40;
  const dmg = base * (att.hp / 10) * (1 - 0.12 * terrDef) * mul;
  return Math.max(1, Math.round(dmg / 10));
}

export function mkUnit(type, side) { return { type, side, hp: 10 }; }

export const STARTER_ARMY = () => [
  mkUnit('INF', 0), mkUnit('INF', 0), mkUnit('INF', 0), mkUnit('MEK', 0),
  mkUnit('TANK', 0), mkUnit('TANK', 0), mkUnit('HELI', 0),
];

// Försvarsarmén skalar med landets EKONOMI: rika länder är feta byten
// men startar med mycket mer militär — och modernare vapenslag.
export function defenderArmy(country, facts) {
  const pop = facts?.p || 5e6;
  const n = armySizeOf(pop, country.id);
  const res = resourcesOf(country.id);
  const rich = (WEALTH_TIER[country.id] || 1) >= 2.5;
  const units = [];
  for (let i = 0; i < n; i++) {
    let t = 'INF';
    if (i % 3 === 2 && (rich || res.includes('JARN') || res.includes('OLJA'))) t = 'TANK';
    else if (i % 4 === 3 && (rich || res.includes('GULD'))) t = i % 8 === 7 && rich ? 'JAKT' : 'HELI';
    else if (i % 5 === 4) t = 'TANK';
    else if (i % 6 === 1) t = 'MEK';
    units.push(mkUnit(t, 1));
  }
  return units;
}

export function compOf(units) {
  const c = { INF: 0, MEK: 0, TANK: 0, HELI: 0, JAKT: 0 };
  for (const u of units) { const t = normType(u.type); c[t] = (c[t] || 0) + 1; }
  return c;
}

// Stora arméer slås ihop till DUBBELENHETER i strid: två likadana enheter
// blir en med hp upp till 20 (dubbel styrka, dubbel tålighet) så taktikkartan
// aldrig svämmar över. hp/10 skalar redan skadan, så en 20:a slår dubbelt.
// Slår ihop förband tills de får plats på kartan. Det finns INGET hp-tak —
// behövs det blir en bricka en hel armékår med t.ex. 80 HP. Sammanslagningen
// sker mellan de SVAGASTE av samma sort först, så styrkan fördelas jämnt.
export function consolidate(units, maxUnits = 12) {
  const out = units.map((u) => ({ ...u }));
  let guard = 0;
  while (out.length > maxUnits && guard++ < 4000) {
    let pair = null;
    // i första hand: slå ihop två av samma truppslag
    for (const t of UNIT_ORDER) {
      const l = out.filter((u) => u.type === t).sort((a, b) => a.hp - b.hp);
      if (l.length >= 2) {
        if (!pair || l[0].hp + l[1].hp < pair[0].hp + pair[1].hp) pair = [l[0], l[1]];
      }
    }
    // sista utväg: bara ett förband av varje sort kvar → slå ihop de svagaste
    if (!pair) {
      const l = [...out].sort((a, b) => a.hp - b.hp);
      if (l.length < 2) break;
      pair = [l[0], l[1]];
      pair[0].type = pair[0].hp >= pair[1].hp ? pair[0].type : pair[1].type;
    }
    pair[0].hp += pair[1].hp;
    out.splice(out.indexOf(pair[1]), 1);
  }
  return out;
}

// motsatsen efter striden: dubbelenheter delas upp igen till vanliga enheter
export function expandUnits(units) {
  const out = [];
  for (const u of units) {
    let left = Math.max(0, u.hp);
    if (left <= 10) { if (left > 0) out.push({ ...u, hp: left }); continue; }
    // en armékår delas upp i så många vanliga förband som styrkan räcker till
    while (left > 0 && out.length < 400) {
      const take = Math.min(10, left);
      out.push({ ...u, hp: take });
      left -= take;
    }
  }
  return out;
}

// ---------- snabbresultat (tärningsmodell) ----------
// V5.15: atkBoost/defBoost (valfria) = battleBoost(): extra skada per typ och
// up[typ].hp = forskningens hälsa i procent
export function autoResolve(atkUnits, defUnits, atkBoost = null, defBoost = null) {
  const a = atkUnits.map((u) => ({ ...u }));
  const d = defUnits.map((u) => ({ ...u }));
  let rounds = 0;
  while (a.some((u) => u.hp > 0) && d.some((u) => u.hp > 0) && rounds < 40) {
    rounds++;
    const volley = (from, to, defBonus, fb, tb) => {
      const alive = to.filter((u) => u.hp > 0);
      if (!alive.length) return;
      for (const u of from) {
        if (u.hp <= 0) continue;
        const target = alive[(rounds * 7 + u.hp * 3) % alive.length];
        if (target.hp <= 0) continue;
        const raw = attackDamage(u, target, defBonus) + (fb?.[normType(u.type)] || 0);
        const soak = 1 + (tb?.up?.[normType(target.type)]?.hp || 0) / 100;
        target.hp = Math.max(0, target.hp - Math.max(1, Math.round(raw / soak)));
      }
    };
    volley(a, d, 1, atkBoost, defBoost);
    volley(d, a, 0, defBoost, atkBoost);
  }
  const surA = a.filter((u) => u.hp > 0);
  const surD = d.filter((u) => u.hp > 0);
  return { winner: surA.length && !surD.length ? 0 : surD.length && !surA.length ? 1 : (surA.length >= surD.length ? 0 : 1), survivorsA: surA, survivorsD: surD, rounds };
}

// ---------- färghjälpare ----------
function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function tint(hex, f) {
  const [r, g, b] = hexRgb(hex);
  return `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`;
}
export function lighten(hex, f) {
  const [r, g, b] = hexRgb(hex);
  return `rgb(${Math.round(r + (255 - r) * f)},${Math.round(g + (255 - g) * f)},${Math.round(b + (255 - b) * f)})`;
}

// ---------- biom ----------
// Tropikbandet (< ~16°) är djungel, oavsett tillgångar (Venezuela, Kongo, Indonesien…).
// Kurerade undantag för länder där heuristiken slår fel.
// V5.30 (Carl 12-09: «nya biomer»): SAVANN, TAIGA, HOGLAND och STEPP. Barrskogsbältet (55–66°) är taiga, polarländerna
// snö; Afrikas savannbälte och Centralasiens stäpp har egna regler; bergsländerna står i listan nedan.
const BIOME_OVERRIDE = {
  '818': 'OKEN',    // Egypten
  '729': 'OKEN',    // Sudan
  '478': 'OKEN',    // Mauretanien
  '504': 'OKEN',    // Marocko
  '148': 'OKEN',    // Tchad
  '562': 'OKEN',    // Niger
  '466': 'OKEN',    // Mali
  '682': 'OKEN',    // Saudiarabien
  '887': 'OKEN',    // Jemen
  '706': 'OKEN',    // Somalia
  '262': 'OKEN',    // Djibouti
  '232': 'OKEN',    // Eritrea
  '516': 'OKEN',    // Namibia (Namiböknen)
  '795': 'OKEN',    // Turkmenistan (Karakum)
  // savannerna
  '036': 'SAVANN',  // Australien (norra savannen och bushen)
  '404': 'SAVANN',  // Kenya
  '800': 'SAVANN',  // Uganda
  '834': 'SAVANN',  // Tanzania
  '710': 'SAVANN',  // Sydafrika (veldet)
  '748': 'SAVANN',  // Eswatini
  // djungel trots savannbältet
  '120': 'DJUNGEL', // Kamerun
  '430': 'DJUNGEL', // Liberia
  '694': 'DJUNGEL', // Sierra Leone
  '450': 'DJUNGEL', // Madagaskar
  // barrskogen
  '124': 'TAIGA',   // Kanada
  '643': 'TAIGA',   // Ryssland (Sibirien)
  '246': 'TAIGA',   // Finland
  '752': 'TAIGA',   // Sverige
  '578': 'TAIGA',   // Norge
  '233': 'TAIGA',   // Estland
  '428': 'TAIGA',   // Lettland
  // snö och is
  '304': 'SNO',     // Grönland
  '352': 'SNO',     // Island
  '010': 'SNO',     // Antarktis
  '260': 'SNO',     // Franska sydterritorierna
  // höglandet: bergsländerna
  '524': 'HOGLAND', // Nepal
  '064': 'HOGLAND', // Bhutan
  '004': 'HOGLAND', // Afghanistan
  '756': 'HOGLAND', // Schweiz
  '040': 'HOGLAND', // Österrike
  '020': 'HOGLAND', // Andorra
  '438': 'HOGLAND', // Liechtenstein
  '068': 'HOGLAND', // Bolivia
  '604': 'HOGLAND', // Peru
  '218': 'HOGLAND', // Ecuador
  '152': 'HOGLAND', // Chile
  '231': 'HOGLAND', // Etiopien
  '426': 'HOGLAND', // Lesotho
  '646': 'HOGLAND', // Rwanda
  '108': 'HOGLAND', // Burundi
  '417': 'HOGLAND', // Kirgizistan
  '762': 'HOGLAND', // Tadzjikistan
  '051': 'HOGLAND', // Armenien
  '268': 'HOGLAND', // Georgien
  '499': 'HOGLAND', // Montenegro
  // stäppen
  '398': 'STEPP',   // Kazakstan
  '496': 'STEPP',   // Mongoliet
  '804': 'STEPP',   // Ukraina
  '498': 'STEPP',   // Moldavien
  '860': 'STEPP',   // Uzbekistan
  '032': 'STEPP',   // Argentina (pampas)
  '858': 'STEPP',   // Uruguay (pampas)
  '792': 'STEPP',   // Turkiet (Anatoliens högslätt)
};

export function biomeFor(country) {
  const o = BIOME_OVERRIDE[String(country.id)];
  if (o) return o;
  const [lon, latS] = country.centroid || [0, 0];
  const lat = Math.abs(latS);
  const res = resourcesOf(country.id);
  if (lat > 66) return 'SNO';
  if (lat > 55) return 'TAIGA';
  // Afrikas savannbälte (söder om Sahara, utanför Kongobäckenet)
  if (lon > -20 && lon < 52 && latS > -31 && latS < 17 && lat >= 5) return 'SAVANN';
  if (lat < 16) return 'DJUNGEL';
  if (res.includes('OLJA') && lat < 38) return 'OKEN';
  if (lat < 25 && res.includes('TIMMER')) return 'DJUNGEL';
  // Centralasiens och Östeuropas stäpp
  if (lat >= 40 && lat <= 55 && lon >= 30 && lon <= 120) return 'STEPP';
  return 'GRAS';
}

export const BIOMES = {
  GRAS: {
    name: 'GRÄSMARK', sky: '#8fc7e8',
    ground: '#4e9b57', ground2: '#459050', tuft: '#3b8347',
    tree1: '#6fc76f', tree2: '#3f9448', tree3: '#2a703a', trunk: '#6b4a2b',
    mount: '#8a8f96', mount2: '#a8adb4', mountShade: '#6b7076', snowcap: '#eef3f7',
    road: '#c9b389', roadEdge: '#94815c',
    water: '#3579c0', water2: '#5b9ad6',
    wall: '#e3d9c6', roof: '#c25b45', pine: false,
  },
  SNO: {
    name: 'SNÖ', sky: '#b8ccdd',
    ground: '#dfe9f1', ground2: '#d2dfe9', tuft: '#b8c9d8',
    tree1: '#5f8a7d', tree2: '#42695f', tree3: '#2d4a43', trunk: '#5a4632',
    mount: '#9fb0c0', mount2: '#c0cdd9', mountShade: '#7e8fa0', snowcap: '#ffffff',
    road: '#b0a68f', roadEdge: '#7e7663',
    water: '#7fb4d8', water2: '#a3cce6',
    wall: '#d8d2c5', roof: '#8a5b45', pine: true,
  },
  OKEN: {
    name: 'ÖKEN', sky: '#f0d9a8',
    ground: '#d9b878', ground2: '#cfae6e', tuft: '#b8965a',
    tree1: '#9fb453', tree2: '#7a9143', tree3: '#5b6f33', trunk: '#8a6a3a',
    mount: '#b08a5e', mount2: '#c9a878', mountShade: '#8a6a48', snowcap: '#e8d9b8',
    road: '#a89577', roadEdge: '#7a6c56',
    water: '#3a9ec4', water2: '#63bcd8',
    wall: '#e8dcc0', roof: '#a86a3a', pine: false,
  },
  DJUNGEL: {
    name: 'DJUNGEL', sky: '#7fb8a0',
    ground: '#2f7a44', ground2: '#296e3d', tuft: '#1f5c33',
    tree1: '#54b060', tree2: '#2f8443', tree3: '#1c5e30', trunk: '#4a3620',
    mount: '#6f7d68', mount2: '#8c9a84', mountShade: '#525e4d', snowcap: '#d8e0d0',
    road: '#a8895e', roadEdge: '#75613f',
    water: '#2a7aa8', water2: '#4a9cc4',
    wall: '#d9cfb0', roof: '#8a4a3a', pine: false,
  },
  // V5.30: de nya biomerna
  SAVANN: {
    name: 'SAVANN', sky: '#bcd6e2',
    ground: '#c2a54e', ground2: '#b89a46', tuft: '#9c8338',
    tree1: '#8fa64a', tree2: '#6f8a3a', tree3: '#52682c', trunk: '#6b4a2b',
    mount: '#a07a52', mount2: '#bf9a6c', mountShade: '#7d5d3e', snowcap: '#e0cfa8',
    road: '#b39a72', roadEdge: '#86714f',
    water: '#4a8fb0', water2: '#6dafca',
    wall: '#d9b98a', roof: '#8a6a3a', pine: false,
  },
  TAIGA: {
    name: 'TAIGA', sky: '#a9c3cf',
    ground: '#5a7a4e', ground2: '#4f6e45', tuft: '#3f5c38',
    tree1: '#3f6e4a', tree2: '#2d5638', tree3: '#1e3e29', trunk: '#5a4030',
    mount: '#8a9096', mount2: '#a7adb2', mountShade: '#6a7076', snowcap: '#f2f6f8',
    road: '#a89a7c', roadEdge: '#776b55',
    water: '#3d6f8e', water2: '#5f8fac',
    wall: '#b5553f', roof: '#4a4a4a', pine: true,
  },
  HOGLAND: {
    name: 'HÖGLAND', sky: '#9cc0e0',
    ground: '#7f8f5a', ground2: '#738452', tuft: '#5f7044',
    tree1: '#5f8a5a', tree2: '#44704a', tree3: '#2f5238', trunk: '#5a4632',
    mount: '#8d8a86', mount2: '#aeaaa4', mountShade: '#6b6864', snowcap: '#ffffff',
    road: '#a99c84', roadEdge: '#7b705e',
    water: '#4b8cc0', water2: '#74aad6',
    wall: '#e0d6c4', roof: '#6e4a3a', pine: true,
  },
  STEPP: {
    name: 'STÄPP', sky: '#b4d0e4',
    ground: '#a9a45e', ground2: '#9e9955', tuft: '#878246',
    tree1: '#8aa65a', tree2: '#6a8a44', tree3: '#4f6a34', trunk: '#6b4a2b',
    mount: '#9a8f7c', mount2: '#b6ac98', mountShade: '#786f5e', snowcap: '#ece6d6',
    road: '#b8a47e', roadEdge: '#8a7a5c',
    water: '#4380b4', water2: '#69a0cc',
    wall: '#ece2cc', roof: '#a24a3a', pine: false,
  },
  // V5.33 RYMDEN: månens regolit och Mars stoft (space: battleA ritar egna rutor, inte Kenneys gräs)
  MANE: {
    name: 'MÅNEN', sky: '#05070c', space: true,
    ground: '#8d8d88', ground2: '#84847f', tuft: '#6f6f6a', speck: '#b4b4ae', pit: '#4a4a47',
    tree1: '#7af0ff', tree2: '#3fd4ee', tree3: '#127c94', trunk: '#06222a',
    mount: '#77777a', mount2: '#a4a4a6', mountShade: '#4c4c50', snowcap: '#c4c4c2',
    road: '#6a6a66', roadEdge: '#5a5a57',
    water: '#141518', water2: '#24262b',
    wall: '#dfe4ea', roof: '#9aa6b4', pine: false,
  },
  MARS: {
    name: 'MARS', sky: '#c98a5a', space: true,
    ground: '#b5603a', ground2: '#ab5835', tuft: '#8e4527', speck: '#d48a5c', pit: '#6e2e18',
    tree1: '#4a3a36', tree2: '#3a2c29', tree3: '#2a1f1d', trunk: '#1c1412',
    mount: '#8e4a2e', mount2: '#b06842', mountShade: '#5e2e1c', snowcap: '#c47a50',
    road: '#8a4a2c', roadEdge: '#723c24',
    water: '#2a120a', water2: '#40200f',
    wall: '#e6ddd0', roof: '#b0b8c0', pine: false,
  },
  // 1.6 VENUS: svart och brun lava under ett gult dis, svavelkristaller och glödande lavafloder
  VENUS: {
    name: 'VENUS', sky: '#d8a64a', space: true,
    ground: '#a0803c', ground2: '#967636', tuft: '#7a5c28', speck: '#e8c860', pit: '#4a3416',
    tree1: '#fff2a0', tree2: '#ffd23a', tree3: '#a8860e', trunk: '#4a3a05',
    mount: '#4e3a28', mount2: '#6e5236', mountShade: '#2e2216', snowcap: '#ff7a1a',
    road: '#7a5e30', roadEdge: '#5e4624',
    water: '#ff6a14', water2: '#ffc23a',
    wall: '#e8d8a8', roof: '#b08a3a', pine: false,
  },
};

// ---------- detaljerade pixelsprites (16×14-rutnät, skala s) ----------
const INK = '#10151c';
const STEEL = '#4a5562';
const STEEL_D = '#2a323c';
const SKIN = '#e8c49a';

export function drawUnit(ctx, type, color, x, y, s = 2, facing = 1) {
  const dark = tint(color, 0.55);
  const light = lighten(color, 0.4);
  const r = (px, py, w, h, c) => {
    const xx = facing === 1 ? x + px * s : x + (16 - px - w) * s;
    ctx.fillStyle = c;
    ctx.fillRect(xx, y + py * s, w * s, h * s);
  };
  type = normType(type);
  if (type === 'INF') {
    r(3, 6, 1, 4, dark);            // ryggsäck
    r(5, 0, 5, 1, dark);            // hjälmtopp
    r(4, 1, 7, 2, color);           // hjälm
    r(4, 2, 7, 1, light);           // hjälmglans
    r(4, 3, 6, 1, dark);            // hjälmkant
    r(5, 4, 4, 2, SKIN);            // ansikte
    r(8, 4, 1, 1, INK);             // öga
    r(4, 6, 7, 3, color);           // jacka
    r(4, 6, 7, 1, light);           // axelhighlight
    r(4, 9, 7, 1, dark);            // bälte
    r(9, 6, 2, 1, SKIN);            // hand
    r(8, 7, 7, 1, INK);             // gevär
    r(14, 6, 2, 1, STEEL);          // mynning
    r(10, 8, 1, 2, INK);            // magasin
    r(5, 10, 2, 3, STEEL_D);        // ben
    r(8, 10, 2, 3, STEEL_D);
    r(5, 13, 3, 1, INK);            // kängor
    r(8, 13, 3, 1, INK);
  } else if (type === 'TANK') {
    r(3, 0, 1, 3, dark);            // antenn
    r(8, 4, 7, 1, STEEL_D);         // eldrör
    r(14, 3, 2, 2, STEEL);          // mynningsbroms
    r(4, 2, 6, 3, color);           // torn
    r(4, 2, 6, 1, light);           // tornglans
    r(6, 1, 2, 1, light);           // lucka
    r(1, 5, 14, 3, color);          // skrov
    r(1, 5, 14, 1, light);          // skrovglans
    r(1, 7, 14, 1, dark);           // skrovskugga
    r(0, 8, 16, 5, '#232a33');      // band
    r(0, 8, 16, 1, '#39424e');      // stänkskärm
    r(2, 10, 2, 2, STEEL);          // hjul
    r(5, 10, 2, 2, STEEL);
    r(8, 10, 2, 2, STEEL);
    r(11, 10, 2, 2, STEEL);
    r(14, 10, 1, 2, STEEL);
  } else if (type === 'MEK') {    // lätt mekaniserat — hjulpansarbil med vapenstation
    r(4, 1, 1, 3, dark);            // antenn
    r(9, 3, 6, 1, STEEL_D);         // automatkanon
    r(6, 2, 4, 2, color);           // vapenstation
    r(6, 2, 4, 1, light);
    r(1, 4, 14, 4, color);          // skrov
    r(1, 4, 13, 1, light);          // glans
    r(13, 5, 2, 2, lighten(color, 0.2));   // sluttande front
    r(1, 7, 14, 1, dark);           // skugga
    r(3, 5, 2, 1, '#bfe8ff');       // vinkelspegel
    r(1, 8, 15, 1, '#39424e');      // stänkskärm
    for (const x of [1, 5, 9, 12]) { r(x, 9, 3, 3, '#232a33'); r(x + 1, 10, 1, 1, STEEL); }   // hjulen
  } else if (type === 'HELI') {   // attackhelikopter
    r(0, 2, 16, 1, STEEL_D);        // huvudrotor
    r(7, 3, 2, 1, INK);             // rotormast
    r(0, 4, 1, 3, STEEL);           // stjärtrotor
    r(1, 5, 6, 1, dark);            // stjärtbom
    r(6, 4, 7, 4, color);           // kropp
    r(6, 4, 7, 1, light);
    r(11, 5, 3, 2, '#bfe8ff');      // kabin
    r(12, 5, 1, 1, '#ffffff');
    r(14, 6, 2, 1, STEEL_D);        // nosvapen
    r(7, 8, 5, 1, dark);            // stubbvinge
    r(7, 9, 2, 1, STEEL);           // raketkapsel
    r(7, 10, 7, 1, INK);            // medar
  } else { // JAKT — stridsflygplan
    r(0, 6, 1, 2, '#ff9f3e');       // efterbrännare
    r(1, 6, 1, 2, STEEL_D);         // utblås
    r(2, 3, 2, 3, dark);            // stjärtfena
    r(2, 3, 1, 1, light);
    r(2, 6, 12, 2, color);          // flygkropp
    r(2, 6, 12, 1, light);          // glans
    r(14, 6, 2, 1, light);          // nos
    r(11, 5, 3, 1, '#bfe8ff');      // cockpit
    r(12, 5, 1, 1, '#ffffff');      // glint
    r(4, 2, 2, 2, dark);            // övre vinge (svept)
    r(6, 3, 2, 2, dark);
    r(8, 4, 2, 2, dark);
    r(4, 10, 2, 2, dark);           // undre vinge
    r(6, 9, 2, 2, dark);
    r(8, 8, 2, 2, dark);
    r(5, 8, 3, 1, STEEL);           // robotar
  }
}

// ---------- riktiga krigssprites (BerkleyToreno, CC BY-NC-SA 3.0) ----------
// Används i klinch-skärmen. Spelarens fordon tonas röda; fiendens tank har
// en äkta blå livery. Arken pekar åt vänster — facing 1 speglas.
export const WAR_SPRITES = {};
const SPRITE_DEFS = {
  INF:  { fileP: 'apc-wheeled.png', tintP: '#ff5a4a', tintE: '#4fa8ff' }, // infanteriet åker pansarbil till fronten (DANA)
  MEK:  { fileP: 'apc-wheeled.png', tintP: '#ff5a4a', tintE: '#4fa8ff' }, // lätt mekaniserat (DANA)
  TANK: { fileP: 'tank-tan.png', fileE: 'tank-blue.png', tintP: '#ff5a4a', tintE: '#4fa8ff', enemyPretinted: true },
  HELI: { fileP: 'heli-gray.png', tintP: '#ff5a4a', tintE: '#4fa8ff' },
  // JAKT har ingen sprite: klinchskärmen ritar pixeljaktplanet (drawUnit)
};
const spriteCache = new Map();

export function loadWarSprites(base = 'assets/sprites/') {
  for (const [type, def] of Object.entries(SPRITE_DEFS)) {
    for (const [side, file] of [['P', def.fileP], ['E', def.fileE || def.fileP]]) {
      const img = new Image();
      img.onload = () => { WAR_SPRITES[type + '_' + side] = img; };
      img.src = base + file;
    }
  }
}

// Byt spelarens sprites + enhetsnamn till vald faktion (fiendens blå behålls)
export function applyFaction(faction, base = 'assets/sprites/') {
  for (const [type, file] of Object.entries(splitTypes({ ...(faction.sprites || {}) }))) {
    if (!SPRITE_DEFS[type]) SPRITE_DEFS[type] = { tintP: '#ff5a4a', tintE: '#4fa8ff' };
    // fienden behåller standardspriten (blåtonad) — lås fast den innan bytet
    if (!SPRITE_DEFS[type].fileE) SPRITE_DEFS[type].fileE = SPRITE_DEFS[type].fileP;
    SPRITE_DEFS[type].fileP = file;
  }
  if (faction.color) {
    for (const def of Object.values(SPRITE_DEFS)) def.tintP = faction.color;
  }
  for (const T of UNIT_ORDER) UNIT_TYPES[T].name = UNIT_TYPES[T].baseName;   // ett fraktionsbyte nollar förra namnen
  for (const [k, n] of Object.entries(faction.unitNames || {})) {
    if (UNIT_TYPES[k]) UNIT_TYPES[k].name = n;
  }
  spriteCache.clear();
  loadWarSprites(base);
}

// V5.33 RYMDEN: i striderna mot de främmande arterna ritas fiendens förband av aliens-art.js (setEnemySkin)
let ENEMY_SKIN = null;
export function setEnemySkin(fn) { ENEMY_SKIN = fn || null; }
export function enemySkin() { return ENEMY_SKIN; }
// och spelarens egna förband när du har tagit över en främmande arts faktion
let OWN_SKIN = null;
export function setOwnSkin(fn) { OWN_SKIN = fn || null; }
export function ownSkin() { return OWN_SKIN; }

export function warSprite(type, side, facing) {
  type = normType(type);
  if (side === 1 && ENEMY_SKIN?.big) return ENEMY_SKIN.big(type, facing);
  if (side !== 1 && OWN_SKIN?.big) return OWN_SKIN.big(type, facing);
  const def = SPRITE_DEFS[type];
  if (!def) return null;
  const imgKey = type + '_' + (side === 1 ? 'E' : 'P');
  const img = WAR_SPRITES[imgKey];
  if (!img) return null;
  const key = imgKey + '|' + facing;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  if (facing === 1) { c.translate(img.width, 0); c.scale(-1, 1); }
  c.drawImage(img, 0, 0);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const tintCol = side === 0 ? def.tintP : (def.enemyPretinted ? null : def.tintE);
  if (tintCol) {
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = 0.28;
    c.fillStyle = tintCol;
    c.fillRect(0, 0, cv.width, cv.height);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
  spriteCache.set(key, cv);
  return cv;
}

// HP-siffra (1–10) i Advance Wars-stil — större bricka med kant så den syns
export function drawHpBadge(ctx, hp, x, y, s = 1) {
  const shown = Math.max(1, Math.floor(hp)); // aldrig decimaler, avrunda nedåt
  const w = (4 + String(shown).length * 6) * s; // växer med antalet siffror
  const h = 9 * s;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - s, y - s, w + 2 * s, h + 2 * s);
  ctx.fillStyle = '#0a0f14';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = hp > 6 ? '#ffffff' : hp > 3 ? '#ffd24f' : '#ff6b5e';
  ctx.font = `${6 * s}px "Press Start 2P", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(String(shown), x + s, y + 2 * s);
}

// ---------- terrängritning (delas av battleA/battleB) ----------
export function drawTree(ctx, B, x, y, s = 1) {
  const r = (px, py, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + px * s, y + py * s, w * s, h * s); };
  if (B.pine) {
    r(5, 12, 2, 3, B.trunk);
    r(2, 9, 8, 3, B.tree3);
    r(3, 6, 6, 3, B.tree2);
    r(4, 3, 4, 3, B.tree1);
    r(5, 1, 2, 2, B.tree1);
    r(3, 6, 1, 1, '#eef3f7');
  } else {
    r(5, 11, 2, 4, B.trunk);
    r(1, 6, 10, 5, B.tree3);
    r(2, 4, 8, 4, B.tree2);
    r(3, 2, 6, 3, B.tree1);
    r(4, 3, 2, 1, lighten(B.tree1, 0.4));
  }
}

export function drawHouse(ctx, B, x, y, s = 1) {
  const r = (px, py, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + px * s, y + py * s, w * s, h * s); };
  r(1, 6, 12, 8, B.wall);
  r(1, 6, 12, 1, tint(B.wall, 0.75));
  r(0, 3, 14, 3, B.roof);
  r(2, 1, 10, 2, B.roof);
  r(2, 1, 10, 1, lighten(B.roof, 0.3));
  r(3, 9, 3, 5, tint(B.wall, 0.45));   // dörr
  r(8, 8, 3, 3, '#9fd8ff');            // fönster
  r(8, 8, 3, 1, '#ffffff');
  r(1, 13, 12, 1, tint(B.wall, 0.6));
}

export function drawMountain(ctx, B, x, y, s = 1) {
  const r = (px, py, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + px * s, y + py * s, w * s, h * s); };
  r(1, 10, 14, 4, B.mountShade);
  r(2, 7, 12, 3, B.mount);
  r(4, 4, 8, 3, B.mount);
  r(6, 2, 4, 2, B.mount);
  r(4, 4, 3, 3, B.mount2);            // ljussida
  r(2, 7, 4, 3, B.mount2);
  r(6, 1, 4, 2, B.snowcap);           // snötopp
  r(7, 3, 2, 1, B.snowcap);
}
