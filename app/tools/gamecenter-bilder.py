# Prestationsbilderna för Game Center (1024×1024 PNG utan alfa) i Imperiums pixelstil: mörk natthimmel (--bg #04080f),
# bärnstensram (--amber #ffb02e) och en pixelsymbol per prestation, ritad på ett rutnät 32×32 och förstorad ×32.
# Ingen text, så samma bild passar alla språk; siffror ritas med ett eget pixeltypsnitt 3×5.
#   python app/tools/gamecenter-bilder.py      → app/store/gamecenter/<id>.png (id = sista delen av vendorIdentifier)
import os
from PIL import Image, ImageDraw

UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'store', 'gamecenter')
N, S = 32, 32
BG, PANEL, AMBER, GUL, VIT, ROD, GRON, BLA, BRUN, GRA = (4, 8, 15), (16, 28, 46), (255, 176, 46), (255, 222, 120), (240, 240, 232), (214, 56, 48), (60, 170, 90), (70, 140, 230), (140, 90, 50), (120, 130, 145)

SIFFROR = {
    '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'],
    '3': ['111', '001', '111', '001', '111'], '5': ['111', '100', '111', '001', '111'], '7': ['111', '001', '010', '010', '010'],
}


def ny():
    im = Image.new('RGB', (N, N), BG)
    d = ImageDraw.Draw(im)
    # panel med ram i två steg och avskurna hörn (som spelets kort)
    d.rectangle([1, 1, 30, 30], fill=AMBER)
    d.rectangle([2, 2, 29, 29], fill=(120, 80, 20))
    d.rectangle([3, 3, 28, 28], fill=PANEL)
    for x, y in [(1, 1), (30, 1), (1, 30), (30, 30)]:
        im.putpixel((x, y), BG)
    # stjärnor
    for x, y in [(6, 6), (24, 5), (26, 12), (5, 20), (9, 26)]:
        im.putpixel((x, y), (90, 110, 140))
    return im, d


def ruta(d, x, y, w, h, f):
    if w <= 0 or h <= 0:
        return
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=f)


def tal(d, text, x, y, f=VIT, skala=1):
    for c in text:
        for r, rad in enumerate(SIFFROR[c]):
            for k, b in enumerate(rad):
                if b == '1':
                    ruta(d, x + k * skala, y + r * skala, skala, skala, f)
        x += 4 * skala


def flagga(d, x=10, y=8, f=ROD):
    ruta(d, x, y, 1, 16, GRA)            # stång
    ruta(d, x + 1, y, 9, 6, f)           # duk
    ruta(d, x + 1, y + 2, 9, 1, GUL)     # rand
    ruta(d, x - 2, y + 16, 5, 1, BRUN)   # fot


def krona(d, x=8, y=9, f=GUL):
    ruta(d, x, y + 4, 16, 6, f)
    for k in (0, 5, 10, 15):
        ruta(d, x + k, y + (0 if k in (0, 15) else 1), 1, 4, f)
    ruta(d, x + 7, y, 2, 4, f)
    for k, c in ((3, ROD), (8, BLA), (12, GRON)):
        ruta(d, x + k, y + 6, 2, 2, c)


def spara(namn, im):
    os.makedirs(UT, exist_ok=True)
    im.resize((N * S, N * S), Image.NEAREST).save(os.path.join(UT, namn + '.png'))


def forsta_landet():
    im, d = ny(); flagga(d, 12, 7); ruta(d, 6, 24, 20, 2, GRON); spara('forsta_landet', im)


def land(n):
    im, d = ny()
    flagga(d, 8, 4, ROD); flagga(d, 17, 4, BLA)
    s = str(n); tal(d, s, 16 - (4 * len(s) - 1) // 2, 23, GUL)
    spara(f'land_{n}', im)


def europa():
    im, d = ny(); krona(d, 8, 6)
    # ring av tolv punkter runt kronan = kontinenten samlad
    for x, y in [(16, 18), (11, 19), (21, 19), (8, 22), (24, 22), (11, 25), (21, 25), (16, 26)]:
        ruta(d, x, y, 1, 1, GUL)
    spara('europa', im)


def timglas(n):
    im, d = ny()
    ruta(d, 9, 5, 14, 2, BRUN); ruta(d, 9, 21, 14, 2, BRUN)
    for i in range(7):
        ruta(d, 10 + i, 7 + i, 12 - 2 * i, 1, (60, 80, 110))
        ruta(d, 10 + i, 20 - i, 12 - 2 * i, 1, (60, 80, 110))
    for i in range(3):
        ruta(d, 13 + i, 9 + i, 6 - 2 * i, 1, GUL)
    for i in range(4):
        ruta(d, 13 - i, 19 - i, 6 + 2 * i, 1, GUL)
    s = str(n); tal(d, s, 16 - (4 * len(s) - 1) // 2, 24, VIT)
    spara(f'ar_{n}', im)


def kolv():
    im, d = ny()
    ruta(d, 14, 6, 4, 6, (150, 190, 220)); ruta(d, 13, 5, 6, 1, VIT)
    for i in range(12):   # kolvens kropp vidgas nedåt; vätskan i nedre halvan
        ruta(d, 14 - i // 2 - 1, 12 + i, 6 + 2 * (i // 2), 1, GRON if i >= 5 else (150, 190, 220))
    for x, y in [(15, 18), (18, 20), (13, 21)]:
        ruta(d, x, y, 1, 1, VIT)
    spara('forskning_10', im)


def rulle():
    im, d = ny()
    ruta(d, 8, 6, 16, 20, (232, 214, 170)); ruta(d, 7, 5, 18, 2, BRUN); ruta(d, 7, 25, 18, 2, BRUN)
    for y in (9, 12, 15, 18):
        ruta(d, 10, y, 12 if y != 18 else 7, 1, (110, 90, 60))
    ruta(d, 18, 20, 4, 4, ROD)   # sigill
    spara('lagar_10', im)


def byggnad():
    im, d = ny()
    ruta(d, 6, 14, 20, 12, (180, 175, 160))
    for i in range(6):
        ruta(d, 6 + i, 13 - i, 20 - 2 * i, 1, (180, 175, 160))
    ruta(d, 5, 26, 22, 1, GRA)
    for x in (8, 12, 18, 22):
        ruta(d, x, 15, 2, 10, VIT)
    ruta(d, 15, 20, 2, 6, BRUN)
    ruta(d, 15, 4, 1, 4, GRA); ruta(d, 16, 4, 4, 2, AMBER)
    spara('byggnader_25', im)


def flamma(n):
    im, d = ny()
    rader = [(16, 1), (15, 3), (15, 3), (14, 5), (13, 7), (12, 8), (11, 10), (11, 10), (10, 12), (10, 12), (10, 12), (11, 10), (12, 8)]
    for i, (x, w) in enumerate(rader):
        ruta(d, x, 5 + i, w, 1, (240, 100, 30))
    for i, (x, w) in enumerate(rader[5:]):
        ruta(d, x + 3, 10 + i, max(1, w - 6), 1, GUL)
    s = str(n); tal(d, s, 16 - (4 * len(s) - 1) // 2, 21, VIT)
    spara(f'svit_{n}', im)


def gava():
    im, d = ny()
    ruta(d, 8, 13, 16, 13, ROD); ruta(d, 7, 10, 18, 4, (240, 70, 60))
    ruta(d, 15, 10, 2, 16, GUL)
    ruta(d, 11, 7, 4, 3, GUL); ruta(d, 17, 7, 4, 3, GUL); ruta(d, 15, 8, 2, 2, AMBER)
    for x, y in [(5, 9), (26, 8), (6, 15), (26, 18)]:
        ruta(d, x, y, 1, 1, VIT)   # snö
    spara('julfreden', im)


# 1.6 VENUS (Kontrolltornet 12-14)
SVAVEL, LAVA, SYRA = (255, 210, 58), (255, 106, 20), (182, 255, 58)


def klot(d, cx, cy, r, f, skugga):
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if x * x + y * y <= r * r:
                d.point((cx + x, cy + y), fill=skugga if x + y > r * 0.6 else f)


def venus_landning():
    im, d = ny()
    klot(d, 16, 19, 9, SVAVEL, (200, 140, 30))
    ruta(d, 10, 16, 6, 1, (230, 170, 40)); ruta(d, 17, 21, 6, 1, (230, 170, 40))
    # flaggan på toppen
    ruta(d, 15, 5, 1, 7, VIT); ruta(d, 16, 5, 5, 3, ROD)
    spara('venus_landning', im)


def vesper_besegrad():
    im, d = ny()
    # molntronen: en gyllene klocka (maneten) som spricker
    ruta(d, 10, 8, 12, 2, SVAVEL); ruta(d, 8, 10, 16, 6, SVAVEL); ruta(d, 8, 16, 16, 2, (200, 140, 30))
    for x in (9, 12, 15, 18, 21):
        ruta(d, x, 18, 1, 6 + (x % 3), SYRA)
    for i in range(7):
        d.point((16 - i // 2 + (i % 2), 8 + i), fill=BG)   # sprickan
    ruta(d, 13, 12, 2, 2, SYRA); ruta(d, 18, 12, 2, 2, SYRA)
    spara('vesper_besegrad', im)


def tre_arter():
    im, d = ny()
    klot(d, 8, 16, 4, (190, 190, 200), GRA)
    klot(d, 16, 16, 4, (220, 90, 50), (150, 50, 30))
    klot(d, 24, 16, 4, SVAVEL, (200, 140, 30))
    tal(d, '3', 15, 23, GUL)
    spara('tre_arter', im)


def urna(d, x, y, f=GUL):
    ruta(d, x + 2, y, 4, 1, f); ruta(d, x + 3, y + 1, 2, 1, f)
    ruta(d, x + 1, y + 2, 6, 1, f); ruta(d, x, y + 3, 8, 5, f); ruta(d, x + 1, y + 8, 6, 1, f); ruta(d, x + 2, y + 9, 4, 1, AMBER)
    ruta(d, x + 2, y + 4, 4, 1, AMBER)


def relik_forsta():
    im, d = ny()
    urna(d, 12, 10)
    for x, y in [(8, 8), (24, 9), (10, 22), (23, 21)]:
        d.point((x, y), fill=VIT)
    spara('relik_forsta', im)


def reliker_alla():
    im, d = ny()
    for i in range(12):
        x, y = 5 + (i % 4) * 6, 4 + (i // 4) * 6
        ruta(d, x + 1, y, 2, 1, GUL); ruta(d, x, y + 1, 4, 4, GUL if i % 3 else SVAVEL); ruta(d, x + 1, y + 5, 2, 1, AMBER)
    tal(d, '12', 13, 23, VIT)
    spara('reliker_alla', im)


def hela_venus():
    im, d = ny()
    klot(d, 16, 16, 11, SVAVEL, (200, 140, 30))
    for y in range(6, 27, 4):
        ruta(d, 8, y, 16, 1, (230, 170, 40))
    ruta(d, 12, 12, 8, 8, ROD); ruta(d, 13, 13, 6, 6, (240, 70, 60))   # ditt rikes färg över hela klotet
    spara('hela_venus', im)


if __name__ == '__main__':
    forsta_landet()
    for n in (5, 10, 25):
        land(n)
    europa()
    timglas(1); timglas(10)
    kolv(); rulle(); byggnad()
    flamma(7); flamma(30)
    gava()
    venus_landning(); vesper_besegrad(); tre_arter(); relik_forsta(); reliker_alla(); hela_venus()
    print('klart:', sorted(os.listdir(UT)))
