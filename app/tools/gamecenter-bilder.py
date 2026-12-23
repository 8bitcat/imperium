# Prestationsbilderna för Game Center (1024×1024 PNG utan alfa). Omritade 2026-12-22 (OMRITNING.md): spelets egna pixelikoner
# (tools/ikoner, samma som i menyerna) på ett rutnät 20×20, där en bildpunkt är 51. Panelen har spelets ram, en stjärnhimmel
# och ett ljus bakom ikonen. Ingen text, så samma bild passar alla språk; siffror ritas 3×5 i en bricka.
#   python app/tools/gamecenter-bilder.py      → app/store/gamecenter/<id>.png (id = sista delen av vendorIdentifier)
import importlib
import os
import sys

from PIL import Image

sys.dont_write_bytecode = True
HAR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HAR, '..', '..', 'tools', 'ikoner'))
from rita import hexa, rita  # noqa: E402

UT = os.path.join(HAR, '..', 'store', 'gamecenter')
I = {}
for m in ('data1', 'data2', 'data3', 'data4'):
    I.update(importlib.import_module(m).I)
SIFFROR = {'0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'],
           '3': ['111', '001', '111', '001', '111'], '5': ['111', '100', '111', '001', '111'], '7': ['111', '001', '010', '010', '010']}
N, S = 20, 51
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
# id: (ikon, siffra, ljusets färg)
BILDER = {
    'forsta_landet': ('🚩', '', '5a2436'), 'land_5': ('🗺', '5', '1f4a5e'), 'land_10': ('🗺', '10', '1f4a5e'), 'land_25': ('🗺', '25', '1f4a5e'),
    'europa': ('👑', '', '4e3a1a'), 'ar_1': ('⏳', '1', '3a3560'), 'ar_10': ('⏳', '10', '3a3560'), 'forskning_10': ('🧪', '10', '1c5046'),
    'lagar_10': ('📜', '10', '4a3a24'), 'byggnader_25': ('🏛', '25', '2a4668'), 'svit_7': ('🔥', '7', '5a2c1a'), 'svit_30': ('🔥', '30', '5a2c1a'),
    'julfreden': ('🎁', '', '5a1f2c'), 'venus_landning': ('🚀', '', '5a4418'), 'vesper_besegrad': ('🪼', '', '4a3a14'),
    'tre_arter': ('👽', '3', '24503a'), 'relik_forsta': ('🏺', '', '4e3a1a'), 'reliker_alla': ('🏺', '12', '4e3a1a'), 'hela_venus': ('🪐', '', '5a4418'),
}


def slå(k):
    return rita(I[k], slå)


def bild(ikon, siffra, ljus):
    im = Image.new('RGB', (N, N), rgb('04080f'))
    P = im.putpixel
    for y in range(N):
        for x in range(N):
            kant = min(x, y, N - 1 - x, N - 1 - y)
            if kant == 0:
                if (x in (0, N - 1)) and (y in (0, N - 1)):
                    continue
                P((x, y), rgb('ffd98a' if y == 0 or (x == 0 and y < 10) else 'a9651c' if y == N - 1 or (x == N - 1 and y > 9) else 'f0982c'))
                continue
            r = ((x - 9.5) ** 2 + (y - 9.5) ** 2) ** 0.5   # ljuset i tre band, varannan bildpunkt i övergången
            b = 2 if r < 6 or (r < 7.2 and (x + y) % 2) else 1 if r < 9 or (r < 10.2 and (x + y) % 2) else 0
            P((x, y), tuple(round(a + (c - a) * (0, 0.45, 1)[b]) for a, c in zip(rgb('0c1626'), rgb(ljus))))
    for x, y in ((2, 4), (16, 3), (17, 9), (2, 15), (15, 1)):
        P((x, y), rgb('bfe8ff'))
    G = rita(I[ikon], slå)
    dx, dy = (3, 2) if siffra else (4, 4)
    for y in range(12):
        for x in range(12):
            if G[y][x]:
                P((x + dx, y + dy), rgb(hexa(G[y][x])))
    if siffra:
        w = 4 * len(siffra) + 1
        x0 = N - 2 - w
        for y in range(12, 19):
            for x in range(x0, x0 + w):
                P((x, y), rgb('0a1420'))
        for k, c in enumerate(siffra):
            for y, rad in enumerate(SIFFROR[c]):
                for x, v in enumerate(rad):
                    if v == '1':
                        P((x0 + 1 + 4 * k + x, 13 + y), rgb('fff3c4' if y < 2 else 'ffc93c'))
    ut = Image.new('RGB', (1024, 1024), rgb('04080f'))
    ut.paste(im.resize((N * S, N * S), Image.NEAREST), (2, 2))
    return ut


if __name__ == '__main__':
    os.makedirs(UT, exist_ok=True)
    for namn, (ikon, siffra, ljus) in BILDER.items():
        bild(ikon if ikon in I else ikon + '\ufe0f', siffra, ljus).save(os.path.join(UT, namn + '.png'), optimize=True)
    print('klart:', len(BILDER))
