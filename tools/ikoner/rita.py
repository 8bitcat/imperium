"""Ritspråket för spelets pixelikoner (omritningen 2026-12-22). 12×12 bildpunkter, samma bildpunkt som texten i Press Start 2P (1/8 em).
En ikon är en rad ord:  xywhC rektangel (hex) · q… avrundad · e… ellips · /x1y1x2y2C linje · .xyC punkt · M spegla vänster halva
=X börja med ikonen X · >ab byt färgramp a mot b.  Färg: liten bokstav = platt, stor = ljuskant uppe till vänster och skugga nere till
höger, + ljus ton, - mörk ton, z = sudda."""
R = {
 'w': ('fff8ec', 'e4dccb', 'b3a998'), 'g': ('c3cbd3', '8e99a5', '5b6672'), 'k': ('5a5464', '37323f', '1f1b28'),
 's': ('a9c2d6', '6a89a3', '3f5a72'), 'r': ('ff8a70', 'e0483c', '96262e'), 'o': ('ffbf6b', 'f08a2c', 'a9501c'),
 'y': ('fff0a0', 'ffc93c', 'c08a1e'), 'l': ('c4ee7a', '7fc63f', '45872f'), 'e': ('6fc07a', '3a8a4e', '1f5638'),
 'c': ('b8f6ff', '45d3ee', '1c86a8'), 'b': ('8ec4ff', '3f84e0', '2450a0'), 'n': ('6a80c0', '3d5496', '243468'),
 'p': ('cfa8ff', '9258e0', '5a2fa0'), 'm': ('ffb8d8', 'f06aa6', 'a83a74'), 't': ('e0b07a', 'b07a46', '744a28'),
 'd': ('9a6a48', '6a4430', '412820'), 'f': ('ffdcb4', 'eab07e', 'b8784e'), 'h': ('fff6d8', 'f0dfb0', 'c4a873'),
}
N = 12
def _farg(s):
    c = s[0]; lo = c.lower()
    return lo, c != lo, {'+': 0, '-': 2}.get(s[1:2], 1)
def karta(ord_, n=N):
    """@ramper rad/rad/… – 1 2 3 = mörk, mellan, ljus i första rampen, 4 5 6 i andra, 7 8 9 i tredje, a b c i fjärde. Rader med sex tecken speglas."""
    ramper, rader = ord_[1:].split(' ', 1)
    T = {'123456789abcdefghi'[i * 3 + j]: (r, 2 - j) for i, r in enumerate(ramper) for j in range(3)}
    G = []
    for r in rader.strip().split('/'):
        if len(r) == n // 2: r = r + r[::-1]
        G.append([T.get(c) for c in r.ljust(n, '.')[:n]])
    while len(G) < n: G.append([None] * n)
    return G[:n]
def rita(ord_, slå=None, n=N):
    if ord_[0] == '@': return karta(ord_, n)
    G = [[None] * n for _ in range(n)]
    def satt(x, y, v):
        if 0 <= x < n and 0 <= y < n: G[y][x] = v
    def form(x, y, w, h, inne, f):
        lo, bev, ton = _farg(f)
        for j in range(h):
            for i in range(w):
                if not inne(i, j): continue
                if lo == 'z': satt(x + i, y + j, None); continue
                t = ton
                if bev:
                    if w > 2 and (not inne(i + 1, j)): t = 2
                    if h > 2 and (not inne(i, j + 1)): t = 2
                    if (not inne(i, j - 1)) or (w > 3 and not inne(i - 1, j) and inne(i, j + 1)): t = 0
                satt(x + i, y + j, (lo, t))
    H = lambda c: int(c, 16)
    for o in ord_.split():
        if o == 'M':
            for r in G:
                for i in range(n // 2): r[n - 1 - i] = r[i]
        elif o[0] == '=' : G = [r[:] for r in slå(o[1:])]
        elif o[0] == '>':
            for r in G:
                for i in range(n):
                    if r[i] and r[i][0] == o[1]: r[i] = (o[2], r[i][1])
        elif o[0] == '/':
            x1, y1, x2, y2 = map(H, o[1:5]); lo, _, t = _farg(o[5:])
            k = max(abs(x2 - x1), abs(y2 - y1), 1)
            for i in range(k + 1): satt(round(x1 + (x2 - x1) * i / k), round(y1 + (y2 - y1) * i / k), None if lo == 'z' else (lo, t))
        elif o[0] == '.':
            lo, _, t = _farg(o[3:]); satt(H(o[1]), H(o[2]), None if lo == 'z' else (lo, t))
        else:
            slag = ''
            if o[0] in 'qe' and len(o.rstrip('+-')) == 6: slag, o = o[0], o[1:]
            x, y, w, h = map(H, o[:4])
            if slag == 'e':
                rx, ry = w / 2, h / 2
                inne = lambda i, j, rx=rx, ry=ry: ((i + .5 - rx) / rx) ** 2 + ((j + .5 - ry) / ry) ** 2 <= 1.03
            elif slag == 'q': inne = lambda i, j, w=w, h=h: 0 <= i < w and 0 <= j < h and not (i in (0, w - 1) and j in (0, h - 1))
            else: inne = lambda i, j, w=w, h=h: 0 <= i < w and 0 <= j < h
            form(x, y, w, h, inne, o[4:])
    return G
def hexa(v): return R[v[0]][v[1]]
