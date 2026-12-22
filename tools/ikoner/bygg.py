"""Bygger v4/assets/fonts/imperium-ikoner.woff2 (COLRv0, 1 bildpunkt = 1/8 em som Press Start 2P)
och v4/js/ikoner.js (samma ikoner som SVG för flaggor och vapen, där webbtypsnitt inte når in)."""
import importlib, json, re, sys
from collections import Counter
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from rita import rita, hexa, N
I, M = {}, {}
for m in ('data1', 'data2', 'data3', 'data4'):
    mod = importlib.import_module(m); I.update(mod.I); M.update(getattr(mod, 'M', {}))
for k in M: I.pop(k, None)
def slå(k): return rita(I[k], slå)
P = 125

def konturer(ytor):
    """Ytterkanterna runt en mängd rutor (x, y uppåt), medurs, utan skarvar mellan rutorna."""
    kant = {}
    for (x, y) in ytor:
        for a, b, g in (((x, y), (x, y + 1), (x - 1, y)), ((x, y + 1), (x + 1, y + 1), (x, y + 1)), ((x + 1, y + 1), (x + 1, y), (x + 1, y)), ((x + 1, y), (x, y), (x, y - 1))):
            if g not in ytor: kant.setdefault(a, []).append(b)
    ut = []
    while kant:
        s = next(iter(kant)); v = [s]; p = s; r = None
        while True:
            val = kant[p]
            # i en korsning: sväng åt samma håll så att hörn som nuddar varandra blir två slingor
            if len(val) > 1 and r: val.sort(key=lambda q: -((q[0] - p[0]) * r[1] - (q[1] - p[1]) * r[0]))
            q = val.pop(0)
            if not val: del kant[p]
            r = (q[0] - p[0], q[1] - p[1]); p = q
            if p == s: break
            v.append(p)
        ut.append([b for a, b, c in zip(v[-1:] + v, v, v[1:] + v[:1]) if (b[0] - a[0]) * (c[1] - b[1]) != (b[1] - a[1]) * (c[0] - b[0])])
    return ut

def glyf(ytor, y0):
    pen = TTGlyphPen(None)
    for k in konturer(ytor):
        pen.moveTo((k[0][0] * P, k[0][1] * P + y0))
        for q in k[1:]: pen.lineTo((q[0] * P, q[1] * P + y0))
        pen.closePath()
    return pen.glyph()

tom = TTGlyphPen(None).glyph()
G = {'.notdef': tom, 'noll': tom}; A = {'.notdef': 1000, 'noll': 0}; C = {0xFE0F: 'noll', 0x200D: 'noll'}
for t in range(0x1F3FB, 0x1F400): C[t] = 'noll'
pal, colr, lig = [], {}, []
def farg(h):
    if h not in pal: pal.append(h)
    return pal.index(h)
def kod(s): return [ord(c) for c in s if c != '\ufe0f']
for k, r in M.items():
    n = 'm%x' % ord(k[0]); C[ord(k[0])] = n; A[n] = 1000
    G[n] = glyf({(x, 7 - y) for y, rad in enumerate(r) for x, c in enumerate(rad) if c == '#'}, 0)
bild = {}
for k in I:
    g = rita(I[k], slå); bild[k] = g; ks = kod(k)
    n = 'u' + '_'.join('%x' % c for c in ks)
    if n in G: continue
    px = {}
    for y in range(N):
        for x in range(N):
            if g[y][x]: px.setdefault(hexa(g[y][x]), set()).add((x, N - 1 - y))
    A[n] = 1500; alla = set().union(*px.values()) if px else set(); G[n] = glyf(alla, -250)
    lager, kvar = [], set(alla)
    for i, (h, ytor) in enumerate(sorted(px.items(), key=lambda e: -len(e[1]))):
        ln = f'{n}.{i}'; G[ln] = glyf(kvar, -250); A[ln] = 1500; lager.append((ln, farg(h))); kvar = kvar - ytor
    colr[n] = lager
    if len(ks) == 1: C[ks[0]] = n
    else: lig.append((ks, n))
for ks, n in lig:
    for c in ks:
        if c not in C: C[c] = 'e%x' % c; G['e%x' % c] = tom; A['e%x' % c] = 0
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(list(G)); fb.setupCharacterMap(C); fb.setupGlyf(G)
fb.setupHorizontalMetrics({n: (A[n], getattr(G[n], 'xMin', 0) if G[n].numberOfContours else 0) for n in G})
fb.setupHorizontalHeader(ascent=1000, descent=0); fb.setupNameTable({'familyName': 'Imperium Ikoner', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=1000, sTypoDescender=0, sTypoLineGap=0, usWinAscent=1250, usWinDescent=374); fb.setupPost()
fb.setupCOLR(colr); fb.setupCPAL([[tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)) + (1.0,) for h in pal]])
lig.sort(key=lambda e: -len(e[0]))
addOpenTypeFeaturesFromString(fb.font, 'languagesystem DFLT dflt;\nfeature ccmp {\n' + ''.join('  sub %s by %s;\n' % (' '.join(C[c] for c in ks), n) for ks, n in lig) + '} ccmp;\n')
fb.font.flavor = 'woff2'; ut = '../../v4/assets/fonts/imperium-ikoner.woff2'; fb.font.save(ut)
cs = sorted(C); spann = []
for c in cs:
    if spann and c == spann[-1][1] + 1: spann[-1][1] = c
    else: spann.append([c, c])
ur = ', '.join('U+%X' % a if a == b else 'U+%X-%X' % (a, b) for a, b in spann)
html = open('../../v4/index.html', encoding='utf8', newline='').read()
nl = '\r\n' if '\r\n' in html else '\n'
ny = nl.join(['  /* IKONERNA: byggs av tools/ikoner/bygg.py */', "  @font-face {", "    font-family: 'Press Start 2P'; font-style: normal; font-weight: 400; font-display: block;", "    src: url(assets/fonts/imperium-ikoner.woff2) format('woff2');", '    unicode-range: ' + ur + ';', '  }', "  @font-face { font-family: 'Imperium Ikoner'; font-display: block; src: url(assets/fonts/imperium-ikoner.woff2) format('woff2'); unicode-range: " + ur + '; }', '  /* /IKONERNA */', ''])
html = re.sub(r'  /\* IKONERNA:.*?/\* /IKONERNA \*/\r?\n', '', html, flags=re.S)
html = html.replace('  :root {', ny + '  :root {', 1); open('../../v4/index.html', 'w', encoding='utf8', newline='').write(html)
# SVG: bara det flaggor och vapen kan rita
txt = open('../../v4/js/flagmaker.js', encoding='utf8').read() + open('../../v4/js/passport.js', encoding='utf8').read() + open('../../v4/js/identity-data.js', encoding='utf8').read()
txt = re.sub(r'\\u\{([0-9A-Fa-f]+)\}', lambda m: chr(int(m[1], 16)), txt).replace('\ufe0f', '')
D = {}
for k in I:
    if k.replace('\ufe0f', '') in txt:
        px = {}
        for y, rad in enumerate(bild[k]):
            for x, v in enumerate(rad):
                if v: px.setdefault(hexa(v), set()).add((x, N - 1 - y))
        s = []; kvar = set().union(*px.values())
        for h, ytor in sorted(px.items(), key=lambda e: -len(e[1])):
            s.append(h + ''.join('M' + 'L'.join(f'{x} {N - y}' for x, y in kk) + 'z' for kk in konturer(kvar))); kvar = kvar - ytor
        D[k.replace('\ufe0f', '')] = s
open('../../v4/js/ikoner.js', 'w', encoding='utf8').write('''// Spelets egna ikoner som SVG (byggs av tools/ikoner/bygg.py – ändra inte för hand).
// Typsnittet imperium-ikoner.woff2 ritar samma ikoner i text; i SVG-bilder (flaggor, vapen) når inget webbtypsnitt in.
const D = ''' + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('],', '],\n') + ''';
export const harIkon = e => !!D[String(e || '').replace(/\\ufe0f/g, '')];
/** Ikonen centrerad runt (0,0) i storleken s, eller '' om den inte finns. */
export function ikonSvg(e, s) {
  const d = D[String(e || '').replace(/\\ufe0f/g, '')];
  if (!d) return '';
  const k = s / 12;
  return `<g transform="scale(${+k.toFixed(4)}) translate(-6 -6)" shape-rendering="crispEdges">${d.map(p => `<path fill="#${p.slice(0, 6)}" d="${p.slice(6)}"/>`).join('')}</g>`;
}
''')
import os; print(len(I), 'ikoner', len(M), 'symboler', len(pal), 'färger', os.path.getsize(ut) // 1024, 'kB', len(D), 'svg', os.path.getsize('../../v4/js/ikoner.js') // 1024, 'kB')
