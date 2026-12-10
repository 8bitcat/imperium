// IMPERIUM V5.33 RYMDEN — de främmande arternas förband som pixelgrafik (16×16, ritas ×2 på kartan och ×4 i
// klinchen). Varje bild är en teckenkarta: . = genomskinligt, d = kontur, b = mörk, a = grundfärg, c = ljus,
// e = glöd/ögon, f = andrafärg. Paletterna per art ligger i PAL. Allt ritas en gång och sparas.

const PAL = {
  xhol: { d: '#06222a', b: '#127c94', a: '#3fd4ee', c: '#c8fbff', e: '#ffffff', f: '#a98cff' },
  karmin: { d: '#2a0904', b: '#7a2412', a: '#c8502c', c: '#f0a27a', e: '#ffd23e', f: '#e8d2a8' },
};

const ART = {
  xhol: {
    // SKÄRVDRÖNARE: en kristallkrigare med ljus i handflatan
    INF: [
      '.......c........',
      '......cac.......',
      '.....dacad......',
      '......aea.......',
      '.....dbab.......',
      '....cdaaabd.....',
      '...c.daaab.c....',
      '..c..daaab..ce..',
      '.....daaab...e..',
      '.....dabbd......',
      '.....da.bd......',
      '....dca..bd.....',
      '....da....bd....',
      '...dca....bcd...',
      '...ddd....ddd...',
      '................',
    ],
    // GLASLÖPARE: sexbent springare av rökglas
    MEK: [
      '................',
      '................',
      '.......ccc......',
      '.....dcaaacd....',
      '....dcaeaeaabd..',
      '...dbaaaaaaabd..',
      '...dbbaaaaabbd..',
      '....ddbbbbbdd...',
      '...c.c..c..c.c..',
      '..c..c..c..c..c.',
      '..a..a..a..a..a.',
      '.a...a..a..a...a',
      '.d...d..d..d...d',
      '................',
      '................',
      '................',
    ],
    // MONOLITEN: ett svävande block av svart kristall med glödande kärna
    TANK: [
      '................',
      '......dddd......',
      '.....dbccbd.....',
      '....dbbacbbd....',
      '....dbbaabbd....',
      '...dbbbeebbbd...',
      '...dbbaeeabbd...',
      '...dbbbaabbbd...',
      '....dbbaabbd....',
      '....dbbbbbbd....',
      '.....dbbbbd.....',
      '......dddd......',
      '................',
      '....c.c..c.c....',
      '.....a.cc.a.....',
      '......c..c......',
    ],
    // PRISMASVÄRMEN: ett moln av flygande skärvor
    HELI: [
      '................',
      '..c......c......',
      '.cad....cad..c..',
      '..d......d..cad.',
      '......c......d..',
      '.....cad........',
      '..c...d...c.....',
      '.cad.....cfd....',
      '..d...c...d..c..',
      '.....cfd....cad.',
      '......d......d..',
      '...c......c.....',
      '..cad....cad....',
      '...d......d.....',
      '................',
      '................',
    ],
    // SPEGELSKEPPET: en pilspets av spegelglas
    JAKT: [
      '................',
      '................',
      '................',
      'dd..............',
      'dcdd............',
      '.dccddd.........',
      '..daacccdd......',
      '...dbaaaecdddd..',
      '...dbaaaecccccd.',
      '..dbbbbbddddd...',
      '.dbbddd.........',
      'dbdd............',
      'dd..............',
      '................',
      '................',
      '................',
    ],
  },
  karmin: {
    // RÖDVAKTEN: en lång krigare i keramikrustning med spjut
    INF: [
      '..........e.....',
      '.....dd...c.....',
      '....dccd..c.....',
      '....dcedd.c.....',
      '.....daad.c.....',
      '....dffaadc.....',
      '...dfaaaadc.....',
      '...dbfaaabd.....',
      '....dbaaabc.....',
      '....dbaabd......',
      '....dbbbbd......',
      '....db..bd......',
      '...dbd..dbd.....',
      '...db....bd.....',
      '..ddd....ddd....',
      '................',
    ],
    // DAMMKRYPAREN: en åttabent krypare i segment
    MEK: [
      '................',
      '................',
      '................',
      '......dddddd....',
      '....ddaffaaadd..',
      '...dafaaaafaaed.',
      '..dbaaaaaaaaaed.',
      '..dbbbbbbbbbbdd.',
      '..d.d.d.d.d.d...',
      '.b.b.b.b.b.b.b..',
      '.d.d.d.d.d.d.d..',
      'd...............',
      '................',
      '................',
      '................',
      '................',
    ],
    // BASALTKOLOSSEN: en levande koloss av sten
    TANK: [
      '................',
      '.....dddd.......',
      '....dbaabd......',
      '....dbeaed......',
      '...ddbaabdd.....',
      '..dbbaaaaabbd...',
      '.dbaaacaacaaabd.',
      '.dbadaaaaaadabd.',
      '.dbd.daaaad.dbd.',
      '.db..dbffbd..bd.',
      '.dd..dbaabd..dd.',
      '.....dbddbd.....',
      '....dbd..dbd....',
      '....dbd..dbd....',
      '...dddd..dddd...',
      '................',
    ],
    // STORMSEGLAREN: en seglare på dammvinden
    HELI: [
      '................',
      '......d.........',
      '.....dfd........',
      '....dffcd.......',
      '...dfffcad......',
      '..dfffcaaad.....',
      '.dfffcaaaaad....',
      '..ddddabedddd...',
      '......dbaad.....',
      '.......dbbd.....',
      '........dd......',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    // SANDSKÄRAN: ett skärformat skepp
    JAKT: [
      '................',
      '................',
      '..ddd...........',
      '..dccdd.........',
      '...dcaadd.......',
      '....daaaaddd....',
      '....dbaaaaaedd..',
      '....dbaaaaaaecd.',
      '....dbbbbbbddd..',
      '...dbbddd.......',
      '..dbdd..........',
      '..dd............',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

const cache = new Map();

function draw(faction, type, scale, facing) {
  const map = ART[faction]?.[type === 'FLYG' ? 'JAKT' : type];
  const pal = PAL[faction];
  if (!map || !pal) return null;
  const key = faction + type + scale + facing;
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas');
  cv.width = 16 * scale; cv.height = 16 * scale;
  const c = cv.getContext('2d');
  for (let y = 0; y < 16; y++) {
    const row = map[y] || '';
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (!ch || ch === '.') continue;
      c.fillStyle = pal[ch] || pal.a;
      const xx = facing === 1 ? x : 15 - x;
      c.fillRect(xx * scale, y * scale, scale, scale);
    }
  }
  cache.set(key, cv);
  return cv;
}

// på kartan: 32×32, vänd mot vänster (fienden står till höger)
export function alienTile(faction, type, facing = -1) { return draw(faction, type, 2, facing); }
// i klinchen: 64×64
export function alienBig(faction, type, facing = -1) { return draw(faction, type, 4, facing); }
// till panelerna: en liten bild som data-URL
export function alienIcon(faction, type, scale = 2) { return draw(faction, type, scale, 1)?.toDataURL() || ''; }
export const ALIEN_ART_TYPES = ['INF', 'MEK', 'TANK', 'HELI', 'JAKT'];
