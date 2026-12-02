# Bygger app/vendor/fonts/press-start-2p-vi.woff2: de vietnamesiska bokstäver som Press Start 2P saknar (ạ ả ấ ầ ẩ
# ẫ ậ ắ … ơ ư Ơ Ư och versalerna), ritade i typsnittets eget 8×8-rutnät (en pixel = 125 enheter, 1000 per em).
# Kroppen tas ur Press Start 2P:s egna glyfer (a, â, ă, e, ı, o, u, y och de hoptryckta versalerna i À, Ă, Ì …),
# tecknen ovan och under ritas här som pixlar. press-start-2p.css laddar filen med family 'Press Start 2P' och
# unicode-range för just de här tecknen, så CSS och canvas behöver inte ändras.
#   python app/tools/typsnitt-vi.py          (körs av tools/hamta-vendor.mjs, som också låser filen i vendor/lås.json)
#   python app/tools/typsnitt-vi.py --visa   (skriver ut alla glyfer som text)
# Press Start 2P har det reserverade namnet "Press Start 2P" (SIL OFL 1.1), så den här härledda filen heter
# "Imperium Pixel VI" inuti; bara CSS:en kallar den 'Press Start 2P'.
import glob
import os
import sys
import unicodedata

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.pointInsidePen import PointInsidePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(APP, 'vendor', 'fonts')
UT = os.path.join(FONTS, 'press-start-2p-vi.woff2')
PX = 125  # en pixel i typsnittets enheter

# ---- Press Start 2P:s glyfer som pixelmängder {(kolumn, rad)}; rad 1 = baslinjen, rad 0 = under den ----
CMAP = {}
for f in sorted(glob.glob(os.path.join(FONTS, 'press-start-2p-*.woff2'))):
    if f == UT:
        continue
    t = TTFont(f)
    gs = t.getGlyphSet()
    for u, g in t.getBestCmap().items():
        CMAP.setdefault(u, (gs, g))


def pixlar(ch):
    gs, g = CMAP[ord(ch)]
    ut = set()
    for y in range(-3, 12):
        for x in range(8):
            p = PointInsidePen(gs, (x * PX + PX / 2, y * PX + PX / 2))
            gs[g].draw(p)
            if p.getResult():
                ut.add((x, y))
    return ut


def kropp(ch, upp=5):
    """bokstavens kropp utan tecknen ovanför (rad 6 och uppåt)"""
    return {(x, y) for x, y in pixlar(ch) if y <= upp}


def ritat(*rader, botten):
    """ASCII-pixlar: översta raden först, '#' = pixel; botten = radnumret för sista raden"""
    ut = set()
    for i, r in enumerate(rader):
        y = botten + len(rader) - 1 - i
        ut |= {(x, y) for x, c in enumerate(r) if c == '#'}
    return ut


# ---- tecknen (kolumn 0–6, kolumn 7 är mellanrummet) ----
# ett tecken ovanför: rad 6–7, som Press Start 2P:s egna à á ã â ă
GRAV = ritat('..#....', '...#...', botten=6)
AKUT = ritat('....#..', '...#...', botten=6)
TILDE = ritat('..##.#.', '.#.##..', botten=6)
KROK = ritat('..###..', '....#..', botten=6)          # dấu hỏi: som ett frågetecken utan punkt
CIRK = ritat('..###..', '.##.##.', botten=6)
BREVE = ritat('.#...#.', '..###..', botten=6)
# två tecken ovanför (vietnamesiskt: tonen till höger om cirkumflexen, ovanpå breven); går 1–2 pixlar över em-rutan,
# vilket ryms i spelets radavstånd (line-height 1.5–2)
CIRK2 = {
    0x0301: ritat('......#', '..#..#.', '.#.#...', botten=6),
    0x0300: ritat('.....#.', '..#...#', '.#.#...', botten=6),
    0x0309: ritat('....###', '..#...#', '.#.#...', botten=6),
    0x0303: ritat('...##.#', '..#.##.', '.#.....', '#.#....', botten=6),
}
BREVE2 = {
    0x0301: ritat('....#..', '...#...', '.#...#.', '..###..', botten=6),
    0x0300: ritat('..#....', '...#...', '.#...#.', '..###..', botten=6),
    0x0309: ritat('..###..', '....#..', '.#...#.', '..###..', botten=6),
    0x0303: ritat('..##.#.', '.#.##..', '.#...#.', '..###..', botten=6),
}
TONER = {0x0300: GRAV, 0x0301: AKUT, 0x0303: TILDE, 0x0309: KROK}


def flytta_x(p, dx):
    return {(x + dx, y) for x, y in p}


def punkt_under(k):
    """dấu nặng: en 2×1-punkt mitt under kroppen, med en tom rad emellan"""
    botten = min(y for _, y in k)
    rad = sorted(x for x, y in k if y == botten)
    mitt = sum(rad) / len(rad)
    x0 = round(mitt - 0.5)
    return {(x0, botten - 2), (x0 + 1, botten - 2)}


# hoptryckta versaler (rad 1–5) ur Press Start 2P:s egna versaler med accent
HOPTRYCKT = {'A': 'À', 'E': 'È', 'I': 'Ì', 'O': 'Ò', 'U': 'Ù', 'Y': 'Ý'}
GEMEN = {'a': 'a', 'e': 'e', 'i': 'ı', 'o': 'o', 'u': 'u', 'y': 'y'}


def horn(k):
    """dấu móc på o/u: hornet går snett upp till höger från kroppens övre högra hörn, ut i mellanrumskolumnen
    (en pixel rakt upp syntes inte i 10 px)"""
    topp = max(y for _, y in k)
    return set(k) | {(6, topp), (7, topp + 1)}


def glyf(u):
    d = unicodedata.normalize('NFD', chr(u))
    bas, tecken = d[0], {ord(c) for c in d[1:]}
    versal = bas.isupper()
    ton = next((m for m in tecken if m in TONER), None)
    ovan = 0x0302 if 0x0302 in tecken else 0x0306 if 0x0306 in tecken else None
    har_horn = 0x031B in tecken
    nedan = 0x0323 in tecken
    nagot_ovan = ton is not None or ovan is not None
    # kroppen
    if versal:
        k = kropp(HOPTRYCKT[bas]) if nagot_ovan else pixlar(bas)
    elif bas == 'i' and not nagot_ovan:
        k = pixlar('i')  # ị behåller i-pricken
    else:
        k = kropp(GEMEN[bas])
    if har_horn:
        k = horn(k)
    p = set(k)
    # tecknen ovanför
    if ovan == 0x0302:
        p |= CIRK2[ton] if ton else CIRK
    elif ovan == 0x0306:
        p |= BREVE2[ton] if ton else BREVE
    elif ton == 0x0309 and bas == 'i':
        p |= flytta_x(KROK, 1)  # över ı skulle krokens stapel fortsätta i-staplen och bli en etta
    elif ton:
        p |= TONER[ton]
    if nedan:
        p |= punkt_under(k)
    return p


def kontur(pixel):
    """pixelmängd → slutna konturer medurs (TrueType), sammanslagna så att inga skarvar syns vid kantutjämning"""
    kanter = {}
    for x, y in pixel:
        for a, b in (((x, y), (x, y + 1)), ((x, y + 1), (x + 1, y + 1)), ((x + 1, y + 1), (x + 1, y)), ((x + 1, y), (x, y))):
            if (b, a) in kanter:
                del kanter[(b, a)]
            else:
                kanter[(a, b)] = True
    ut_fran = {}
    for a, b in kanter:
        ut_fran.setdefault(a, []).append(b)
    slingor = []
    while ut_fran:
        start = min(ut_fran)
        slinga, a, riktning = [start], start, None
        while True:
            val = ut_fran[a]
            if len(val) == 1:
                b = val.pop()
            else:  # två pixlar möts i ett hörn: sväng höger (håll ihop varje pixelgrupp för sig)
                def sving(b):
                    d = (b[0] - a[0], b[1] - a[1])
                    if riktning is None:
                        return 0
                    kors = riktning[0] * d[1] - riktning[1] * d[0]
                    return 0 if kors < 0 else 1 if kors == 0 else 2
                val.sort(key=sving)
                b = val.pop(0)
            if not val:
                del ut_fran[a]
            riktning = (b[0] - a[0], b[1] - a[1])
            a = b
            if a == start:
                break
            slinga.append(a)
        # ta bort punkter mitt på raka sträckor
        n = len(slinga)
        rena = [slinga[i] for i in range(n)
                if (slinga[i][0] - slinga[i - 1][0]) * (slinga[(i + 1) % n][1] - slinga[i][1])
                != (slinga[i][1] - slinga[i - 1][1]) * (slinga[(i + 1) % n][0] - slinga[i][0])]
        slingor.append(rena)
    return slingor


def visa(u, p):
    print('U+%04X %s' % (u, chr(u)))
    for y in range(9, -3, -1):
        print('%3d ' % y + ''.join('#' if (x, y) in p else '.' for x in range(8)))


# alla vietnamesiska vokaler som saknas i Press Start 2P
SAKNAS = []
for u in list(range(0x1EA0, 0x1EFA)) + [0x01A0, 0x01A1, 0x01AF, 0x01B0]:
    if u not in CMAP and unicodedata.normalize('NFD', chr(u))[0] in 'aeiouyAEIOUY':
        SAKNAS.append(u)

if __name__ == '__main__':
    glyfer = {u: glyf(u) for u in SAKNAS}
    if '--visa' in sys.argv:
        for u, p in glyfer.items():
            visa(u, p)
        sys.exit()
    namn = ['.notdef'] + ['uni%04X' % u for u in SAKNAS]
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(namn)
    fb.setupCharacterMap({u: 'uni%04X' % u for u in SAKNAS})
    tt = {}
    for u, g in zip([None] + SAKNAS, namn):
        pen = TTGlyphPen(None)
        for s in (kontur(glyfer[u]) if u else []):
            pen.moveTo((s[0][0] * PX, s[0][1] * PX))
            for x, y in s[1:]:
                pen.lineTo((x * PX, y * PX))
            pen.closePath()
        tt[g] = pen.glyph()
    fb.setupGlyf(tt)
    glyf_tab = fb.font['glyf']
    for g in namn:
        glyf_tab[g].recalcBounds(glyf_tab)
    fb.setupHorizontalMetrics({g: (1000, glyf_tab[g].xMin if glyf_tab[g].numberOfContours else 0) for g in namn})
    # samma radmått som Press Start 2P
    fb.setupHorizontalHeader(ascent=1000, descent=0)
    fb.setupNameTable({
        'copyright': 'Copyright 2012 The Press Start 2P Project Authors (cody@zone38.net). '
                     'Vietnamese glyphs 2026 for IMPERIUM, derived from Press Start 2P.',
        'familyName': 'Imperium Pixel VI', 'styleName': 'Regular', 'uniqueFontIdentifier': '1.000;Imperium Pixel VI',
        'fullName': 'Imperium Pixel VI', 'version': 'Version 1.000', 'psName': 'ImperiumPixelVI-Regular',
        'licenseDescription': 'This Font Software is licensed under the SIL Open Font License, Version 1.1.',
        'licenseInfoURL': 'https://openfontlicense.org',
    })
    fb.setupOS2(sTypoAscender=1000, sTypoDescender=0, sTypoLineGap=0, usWinAscent=1000, usWinDescent=374,
                fsType=0, achVendID='NONE', usWeightClass=400, sxHeight=750, sCapHeight=1000)
    fb.setupPost()
    fb.setupHead(unitsPerEm=1000, created=3559334134, modified=3559334134)  # fast tid → samma fil varje gång
    fb.font['head'].flags = 0x000B
    fb.font.flavor = 'woff2'
    fb.save(UT)
    print(UT, len(SAKNAS), 'glyfer', os.path.getsize(UT), 'byte')
