// IMPERIUM V5.33 RYMDEN — de främmande arternas förband.
// V5.34 (Carl 2026-12-11: «visa upp utomjordiska faktionernas enheter.. ska vara egna blendermodeller»): bilderna är
// renderingar av arternas egna Blender-modeller (ImperiumUE: soldat_fx_xhol/karmin/vesper.py, alien_fordon.py → tools/
// render_aliens.py → tools/aliens_bilder.py) i assets/aliens/<art>-<TYP>.png, nosen åt vänster. Pixelgrafiken nedan
// (16×16 teckenkartor: . = genomskinligt, d = kontur, b = mörk, a = grundfärg, c = ljus, e = glöd/ögon, f = andrafärg)
// ritas medan bilden laddas och om den inte går att ladda.

const PAL = {
  xhol: { d: '#06222a', b: '#127c94', a: '#3fd4ee', c: '#c8fbff', e: '#ffffff', f: '#a98cff' },
  karmin: { d: '#2a0904', b: '#7a2412', a: '#c8502c', c: '#f0a27a', e: '#ffd23e', f: '#e8d2a8' },
  // 1.6 Vesperhovet: gyllene kitin, syragrön glöd, ljusgröna membran (f)
  vesper: { d: '#2e2404', b: '#9a7414', a: '#ffd23a', c: '#fff3b8', e: '#b6ff3a', f: '#d8ff9a' },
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
  vesper: {
    // SYRAVAKTEN: en krigare i gyllene kitin med ett genomskinligt klockhuvud och en syralans
    INF: [
      '.....ffff.......',
      '....fccfff...e..',
      '....fceeff...a..',
      '....ffffff...a..',
      '....dbbbbd...a..',
      '....f.ff.f...a..',
      '....daaaad...a..',
      '...daaeaaadd.a..',
      '..bdaaeaaadbba..',
      '..b.daaaad...a..',
      '....dbbbbd...a..',
      '....da..ad...b..',
      '...dba..abd.....',
      '...da....ad.....',
      '..dda....add....',
      '................',
    ],
    // SVAVELKRÄFTAN: en sexbent kräfta med guldskal, klor och ögonstjälkar
    MEK: [
      '................',
      '................',
      '..........e.e...',
      '..........d.d...',
      '....ddddddddd...',
      '..fdaaaaaaaaad..',
      '.ffdacaaacaaaadd',
      'ffbdaaaaaaaaabcd',
      '..dbbbbbbbbbbd.c',
      '..d.d.d..d.d.d..',
      '.b..b..b.b..b..b',
      '.d..d..d.d..d..d',
      '................',
      '................',
      '................',
      '................',
    ],
    // TRYCKKOLOSSEN: en svävande pansarkupol med svavelkastare och lysande kärna under
    TANK: [
      '................',
      '.......ff.......',
      '......dccd......',
      '......dbbdaaaac.',
      '....dddddddd....',
      '...dacaaaacad...',
      '..dacaaaaaacad..',
      '.daaaaaaaaaaaad.',
      '.dbebebebebebed.',
      '.dbbbbbbbbbbbbd.',
      '..ddbbbbbbbbdd..',
      '...fdfdfdfdfdf..',
      '....f.f.e.f.f...',
      '.....e.eee.e....',
      '.......eee......',
      '................',
    ],
    // MOLNMANETEN: en manet med genomskinlig klocka, guldkant och lysande tentakler
    HELI: [
      '......dddd......',
      '....ddaaaadd....',
      '...dfffaafffd...',
      '..dffceeecffd...',
      '..dfceeeeecfd...',
      '.dffcceeeccffd..',
      '.dbabababababd..',
      '..f.e.fff.e.f...',
      '..e.f.fef.f.e...',
      '.f..e.fef.e..f..',
      '.e..f..e..f..e..',
      '..f.e.....e.f...',
      '..e..f...f..e...',
      '...f.......f....',
      '................',
      '................',
    ],
    // SOLSEGLAREN: tunna guldsegel runt en glödande kärna
    JAKT: [
      '................',
      'cc..............',
      '.dcc............',
      '.daacc..........',
      '..daaacc........',
      '...daaaacc......',
      '....dbbaafeef...',
      'ee.dbbbbbeeeeaac',
      'e..dbbbbbeeeebd.',
      '....dbbaafeef...',
      '...daaaacc......',
      '..daaacc........',
      '.daacc..........',
      'dcc.............',
      '................',
      '................',
    ],
  },
};

const cache = new Map();
const TYPER = ['INF', 'MEK', 'TANK', 'HELI', 'JAKT'];
const typAv = (type) => (type === 'FLYG' ? 'JAKT' : type);
const url = (faction, type, ikon) => new URL(`../assets/aliens/${faction}-${typAv(type)}${ikon ? '-ikon' : ''}.png`, import.meta.url).href;

// renderingarna: en bild per art och typ, laddas en gång; dukarna som väntar ritas om när den kommer
const bilder = new Map();
function bild(faction, type) {
  const k = faction + '-' + typAv(type);
  if (!bilder.has(k)) {
    const b = { img: new Image(), ok: false, vantar: [] };
    b.img.onload = () => { b.ok = true; for (const f of b.vantar.splice(0)) f(); };
    b.img.onerror = () => { b.vantar.length = 0; };
    b.img.src = url(faction, type);
    bilder.set(k, b);
  }
  return bilder.get(k);
}

function pixlar(c, faction, type, scale, facing, off = 0) {
  const map = ART[faction]?.[typAv(type)];
  const pal = PAL[faction];
  for (let y = 0; y < 16; y++) {
    const row = map[y] || '';
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (!ch || ch === '.') continue;
      c.fillStyle = pal[ch] || pal.a;
      const xx = facing === 1 ? x : 15 - x;
      c.fillRect(off + xx * scale, off + y * scale, scale, scale);
    }
  }
}

// renderingen i duken: hela bilden ryms, markförbanden står på nederkanten, flygarna i mitten; vänd mot höger när
// facing === 1 (bilderna tittar åt vänster)
function rita(cv, img, type, facing) {
  const c = cv.getContext('2d');
  const S = cv.width, pad = Math.round(S * 0.04);
  const k = Math.min((S - pad * 2) / img.naturalWidth, (S - pad * 2) / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k;
  const luft = type === 'HELI' || type === 'JAKT';
  const y = luft ? (S - h) / 2 : S - pad - h;
  // först bilden i en egen duk, sedan dess siluett som mörk kontur runt om (annars försvinner Rödvakten i Mars
  // röda stoft på kartan), sist bilden ovanpå
  const tmp = document.createElement('canvas');
  tmp.width = tmp.height = S;
  const t = tmp.getContext('2d');
  t.imageSmoothingEnabled = true;
  t.imageSmoothingQuality = 'high';
  if (facing === 1) { t.translate(S, 0); t.scale(-1, 1); }
  t.drawImage(img, (S - w) / 2, y, w, h);
  const sil = document.createElement('canvas');
  sil.width = sil.height = S;
  const s = sil.getContext('2d');
  s.drawImage(tmp, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = '#05070c';
  s.fillRect(0, 0, S, S);
  c.clearRect(0, 0, S, S);
  const r = S <= 48 ? 1 : 1.5;
  c.globalAlpha = 0.75;
  for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r, -r], [r, -r], [-r, r], [r, r]]) c.drawImage(sil, dx, dy);
  c.globalAlpha = 1;
  c.drawImage(tmp, 0, 0);
}

function draw(faction, type, size, facing) {
  const t = typAv(type);
  if (!ART[faction]?.[t] || !PAL[faction]) return null;
  const key = faction + t + size + facing;
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const b = bild(faction, t);
  if (b.ok) rita(cv, b.img, t, facing);
  else {
    const sc = Math.floor(size / 16);
    pixlar(cv.getContext('2d'), faction, t, sc, facing, Math.floor((size - sc * 16) / 2));
    b.vantar.push(() => rita(cv, b.img, t, facing));
  }
  cache.set(key, cv);
  return cv;
}

// på kartan: 32×32, vänd mot vänster (fienden står till höger)
export function alienTile(faction, type, facing = -1) { return draw(faction, type, 32, facing); }
// i klinchen: 96×96 (som jordens krigsbilder, 80–120 bildpunkter breda)
export function alienBig(faction, type, facing = -1) { return draw(faction, type, 96, facing); }
// till panelerna: ikonens adress (96 × 96 PNG); scale finns kvar för de gamla anropen
export function alienIcon(faction, type, scale = 2) { return ART[faction] ? url(faction, type, true) : ''; }
export const ALIEN_ART_TYPES = TYPER;
