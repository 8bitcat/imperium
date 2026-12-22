# Bygger v4/assets/fonts/press-start-2p-aring.woff2: Å och å i Press Start 2P:s 8×8-rutnät (en pixel = 125 enheter).
# Apprapporten 21 dec (u2): Press Start 2P ritar ringen ihop med A:ets spets, så «SPRÅK» syns som «SPRAK» i 8–10 punkter.
# Här får A:et samma hoptryckta kropp som Ä (rad 1–5), en tom rad, och ringen står fritt ovanför (rad 7–9).
# v4/index.html laddar filen med family 'Press Start 2P' och unicode-range U+00C5, U+00E5, deklarerad EFTER Google Fonts
# (och appens vendor/fonts/press-start-2p.css), så den vinner för just de två tecknen överallt: CSS, knappar och canvas.
# Måtten (ascent 1000, descent 0) är Press Start 2P:s, så radhöjden ändras inte.
#   python tools/typsnitt-aring.py           (skriver filen)
#   python tools/typsnitt-aring.py --visa    (skriver ut glyferna som text)
# Press Start 2P (CodeMan38) har det reserverade namnet "Press Start 2P" (SIL OFL 1.1), så filen heter
# "Imperium Pixel Aring" inuti; bara CSS:en kallar den 'Press Start 2P'.
import os
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UT = os.path.join(ROT, 'v4', 'assets', 'fonts', 'press-start-2p-aring.woff2')
PX = 125

# rad 9 överst … rad 1 (baslinjen) nederst; kolumn 0–7, som i Press Start 2P (A är 7 pixlar brett, kolumn 7 tom)
GLYFER = {
    'Aring': (0xC5, ['..###...',
                     '..#.#...',
                     '..###...',
                     '........',
                     '..###...',
                     '.##.##..',
                     '##...##.',
                     '#######.',
                     '##...##.']),
    'aring': (0xE5, ['..###...',
                     '..#.#...',
                     '..###...',
                     '........',
                     '.#####..',
                     '.....##.',
                     '.######.',
                     '##...##.',
                     '.######.']),
    # 5.43: Ä, Ö och Ü som riktiga versaler. Press Start 2P:s egna är fem rader höga och ser ut som gemener i «KÖPENHAMN».
    'Adieresis': (0xC4, ['##...##.',
                         '........',
                         '..###...',
                         '.##.##..',
                         '##...##.',
                         '##...##.',
                         '#######.',
                         '##...##.',
                         '##...##.']),
    'Odieresis': (0xD6, ['##...##.',
                         '........',
                         '.#####..',
                         '##...##.',
                         '##...##.',
                         '##...##.',
                         '##...##.',
                         '##...##.',
                         '.#####..']),
    'Udieresis': (0xDC, ['##...##.',
                         '........',
                         '##...##.',
                         '##...##.',
                         '##...##.',
                         '##...##.',
                         '##...##.',
                         '##...##.',
                         '.#####..']),
    # akut accent på hela versaler (ARMÉN)
    'Aacute': (0xC1, ['...###..', '........', '..###...', '.##.##..', '##...##.', '##...##.', '#######.', '##...##.', '##...##.']),
    'Eacute': (0xC9, ['...###..', '........', '#######.', '##......', '##......', '######..', '##......', '##......', '#######.']),
    'Iacute': (0xCD, ['...###..', '........', '.######.', '...##...', '...##...', '...##...', '...##...', '...##...', '.######.']),
    'Oacute': (0xD3, ['...###..', '........', '.#####..', '##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '.#####..']),
    'Uacute': (0xDA, ['...###..', '........', '##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '.#####..']),
}


def glyf(rader):
    pen = TTGlyphPen(None)
    for i, rad in enumerate(rader):
        y = (len(rader) - i) * PX
        x = 0
        while x < 8:
            if rad[x] != '#':
                x += 1
                continue
            s = x
            while x < 8 and rad[x] == '#':
                x += 1
            # en rektangel per sammanhängande bit (medurs, TrueTypes ytterkontur)
            pen.moveTo((s * PX, y))
            pen.lineTo((s * PX, y + PX))
            pen.lineTo((x * PX, y + PX))
            pen.lineTo((x * PX, y))
            pen.closePath()
    return pen.glyph()


if '--visa' in sys.argv:
    for namn, (kod, rader) in GLYFER.items():
        print(chr(kod), namn)
        print('\n'.join(rader))
    sys.exit(0)

fb = FontBuilder(1000, isTTF=True)
ordning = ['.notdef'] + list(GLYFER)
fb.setupGlyphOrder(ordning)
fb.setupCharacterMap({kod: namn for namn, (kod, _) in GLYFER.items()})
fb.setupGlyf({'.notdef': TTGlyphPen(None).glyph(), **{namn: glyf(r) for namn, (_, r) in GLYFER.items()}})
fb.setupHorizontalMetrics({g: (1000, 0) for g in ordning})
fb.setupHorizontalHeader(ascent=1000, descent=0, lineGap=0)
fb.setupNameTable({
    'familyName': 'Imperium Pixel Aring',
    'styleName': 'Regular',
    'copyright': 'Å/å drawn for Imperium in the style of Press Start 2P by CodeMan38 (SIL Open Font License 1.1)',
    'licenseDescription': 'SIL Open Font License 1.1',
    'licenseInfoURL': 'https://openfontlicense.org',
})
fb.setupOS2(sTypoAscender=1000, sTypoDescender=0, sTypoLineGap=0, usWinAscent=1000, usWinDescent=374, fsType=0, achVendID='8BIT')
fb.setupPost()
fb.font.flavor = 'woff2'
os.makedirs(os.path.dirname(UT), exist_ok=True)
fb.save(UT)
print(f'{os.path.relpath(UT, ROT)}: {os.path.getsize(UT)} byte')
