"""Provark: python ark.py <ut.png> [data-modul …] – alla ikoner i 5× (och 2×) på spelets mörka botten."""
import sys, importlib
from PIL import Image, ImageDraw
from rita import rita, hexa, N
I = {}; M = {}
for m in sys.argv[2:] or ['data1', 'data2', 'data3', 'data4']: mod = importlib.import_module(m); I.update(mod.I); M.update(getattr(mod, 'M', {}))
def slå(k): return rita(I[k], slå)
S, K = 4, 20
ks = list(I); W = Image.new('RGB', (K * 64, (len(ks) // K + 1) * 56), '#0b1a28'); d = ImageDraw.Draw(W)
for n, k in enumerate(ks):
    try: G = rita(I[k], slå)
    except Exception as e: print('FEL', n, ascii(k), I[k], e); continue
    x0, y0 = n % K * 64 + 6, n // K * 56 + 5
    for y in range(N):
        for x in range(N):
            if G[y][x]: d.rectangle([x0 + x * S, y0 + y * S, x0 + x * S + S - 1, y0 + y * S + S - 1], fill='#' + hexa(G[y][x]))

W2 = Image.new('RGB', (W.width, W.height + 180), '#0b1a28'); W2.paste(W, (0, 0)); d = ImageDraw.Draw(W2)
for n, (k, r) in enumerate(M.items()):
    x0, y0 = n % K * 64 + 6, W.height + n // K * 56 + 5
    for y, rad in enumerate(r):
        for x, c in enumerate(rad):
            if c == '#': d.rectangle([x0 + x * S, y0 + y * S, x0 + x * S + S - 1, y0 + y * S + S - 1], fill='#37e0ff')
W = W2
W.save(sys.argv[1]); print(len(ks))
