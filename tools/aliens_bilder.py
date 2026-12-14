"""IMPERIUM — de främmande arternas bilder ur Blender-renderingarna (Carl 2026-12-11: «visa upp utomjordiska
faktionernas enheter»).

Källan är ImperiumUE/tools/render_aliens.py (Cycles, genomskinlig bakgrund, 1024 px per förband + en gruppbild per
art). Det här skriptet gör två saker av dem:

  1. visningsbilderna: tools/out/aliens-showcase/<art>-<TYP>.png (1024 × 1024) och <art>-gruppen.png (1600 × 1000)
     på en rymdbakgrund med artens färg och förbandets namn
  2. webbens bilder: v4/assets/aliens/<art>-<TYP>.png (beskuren, längsta sidan 192 px, nosen åt vänster) och
     <art>-<TYP>-ikon.png (96 × 96) som aliens-art.js ritar i striden, klinchen och rymdpanelen

    python -I tools/aliens_bilder.py
"""
import json, math, os, random, re, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.environ.get('ALIEN_RENDERS', 'D:/GamesProjects/ImperiumUE/Saved/AlienRenders')
SHOW = os.path.join(ROOT, 'tools', 'out', 'aliens-showcase')
WEB = os.path.join(ROOT, 'v4', 'assets', 'aliens')
TYPER = ['INF', 'MEK', 'TANK', 'HELI', 'JAKT']
# art → himlakropp (marken i visningsbilderna); välj en art med ALIEN_ARTER=vesper
ARTER = {'xhol': 'mane', 'karmin': 'mars', 'vesper': 'venus'}
if os.environ.get('ALIEN_ARTER'):
    ARTER = {k: ARTER[k] for k in os.environ['ALIEN_ARTER'].split(',')}
YTA = {'mane': (62, 62, 64), 'mars': (112, 48, 26), 'venus': (138, 92, 34)}
LJUS = {'mane': (190, 200, 210), 'mars': (255, 150, 90), 'venus': (255, 214, 110)}
KLASS = {'INF': 'INFANTERI', 'MEK': 'LÄTT MEKANISERAT', 'TANK': 'TUNGT PANSAR', 'HELI': 'ATTACKFLYG', 'JAKT': 'JAKTFLYG'}


def arter():
    """Namn och färger ur v4/js/space-data.js (ALIENS), så att bilderna följer spelets data."""
    s = open(os.path.join(ROOT, 'v4', 'js', 'space-data.js'), encoding='utf-8').read()
    ut = {}
    for k in ARTER:
        if f"key: '{k}'" not in s:
            continue
        i = s.index(f"key: '{k}'")
        blk = s[i:i + 4000]
        namn = re.search(r"name: '([^']+)'", blk).group(1)
        farg = re.search(r"color: '(#[0-9a-fA-F]{6})'", blk).group(1)
        ink = re.search(r"ink: '(#[0-9a-fA-F]{6})'", blk).group(1)
        un = re.search(r"unitNames: \{([^}]+)\}", blk).group(1)
        ut[k] = {'namn': namn, 'farg': farg, 'ink': ink, 'enheter': dict(re.findall(r"(\w+): '([^']+)'", un))}
    return ut


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def font(px, bold=True):
    for f in (['bahnschrift.ttf', 'segoeuib.ttf', 'arialbd.ttf'] if bold else ['segoeui.ttf', 'arial.ttf']):
        p = os.path.join('C:/Windows/Fonts', f)
        if os.path.exists(p):
            return ImageFont.truetype(p, px)
    return ImageFont.load_default()


def rymd(w, h, farg, seed, kropp, horisont=0.45):
    """Svart rymd med stjärnor, en dimma i artens färg och marken (månen grå, Mars röd) från horisonten och ned."""
    rnd = random.Random(seed)
    bg = Image.new('RGB', (w, h), (4, 6, 12))
    d = ImageDraw.Draw(bg)
    for _ in range(int(w * h / 900)):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        b = rnd.choice((90, 120, 160, 200, 255))
        r = 0.6 if rnd.random() < 0.9 else 1.3
        t = rnd.choice(((1, 1, 1), (0.8, 0.9, 1), (1, 0.9, 0.8)))
        d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(b * c) for c in t))
    neb = Image.new('RGB', (w, h), (0, 0, 0))
    nd = ImageDraw.Draw(neb)
    c = rgb(farg)
    for _ in range(14):
        x, y, r = rnd.uniform(0.1, 0.9) * w, rnd.uniform(0.15, 0.7) * h, rnd.uniform(0.12, 0.3) * w
        a = rnd.uniform(0.06, 0.16)
        nd.ellipse((x - r, y - r * 0.6, x + r, y + r * 0.6), fill=tuple(int(v * a) for v in c))
    bg = ImageChops.add(bg, neb.filter(ImageFilter.GaussianBlur(w / 14)))
    out = bg.convert('RGBA')
    # planetens kant: en stor båge längst ned, mörkare mot horisonten, med en tunn ljus atmosfär
    R = w * 1.6
    cx, cy = w * 0.5, h * (1 - horisont) + R
    yta = YTA[kropp]
    pl = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(pl).ellipse((cx - R, cy - R, cx + R, cy + R), fill=(*yta, 255))
    # marken ljusnar mot betraktaren (ett svagt ljus framifrån)
    grad = Image.new('L', (w, h), 0)
    gd = ImageDraw.Draw(grad)
    y0 = int(h * (1 - horisont))
    for y in range(y0, h):
        gd.line((0, y, w, y), fill=int(70 * ((y - y0) / max(1, h - y0)) ** 1.5))
    pl = Image.composite(Image.new('RGBA', (w, h), (*[min(255, int(c * 1.9)) for c in yta], 255)), pl, Image.composite(grad, Image.new('L', (w, h), 0), pl.getchannel('A')))
    out.alpha_composite(pl)
    sk = Image.new('L', (w, h), 0)
    ImageDraw.Draw(sk).ellipse((cx - R, cy - R, cx + R, cy + R), fill=255)
    sk2 = Image.new('L', (w, h), 0)
    ImageDraw.Draw(sk2).ellipse((cx - R * 0.995, cy - R * 0.995 + h * 0.03, cx + R * 0.995, cy + R * 0.995 + h * 0.03), fill=255)
    kant = ImageChops.subtract(sk, sk2).filter(ImageFilter.GaussianBlur(w / 60))
    skugga = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    skugga.putalpha(kant.point(lambda v: int(v * 0.7)))
    out.alpha_composite(skugga)
    ljus = LJUS[kropp]
    rand = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(rand).ellipse((cx - R, cy - R, cx + R, cy + R), outline=(*ljus, 210), width=max(2, w // 300))
    out.alpha_composite(rand.filter(ImageFilter.GaussianBlur(w / 220)))
    return out


def glod(w, h, farg, cx, cy, r, a=0.35):
    g = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse((cx - r, cy - r * 0.45, cx + r, cy + r * 0.45), fill=(*rgb(farg), int(255 * a)))
    return g.filter(ImageFilter.GaussianBlur(r / 2.5))


def text(d, xy, s, f, fill, skugga=(0, 0, 0, 200)):
    x, y = xy
    d.text((x + 2, y + 2), s, font=f, fill=skugga)
    d.text((x, y), s, font=f, fill=fill)


def skugga_mask(im):
    """Skuggfångarens skugga: svarta, halvgenomskinliga bildpunkter (modellernas mörka ytor är ogenomskinliga)."""
    r, g, b, a = im.split()
    mork = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v < 28 else 0)
    halv = a.point(lambda v: 255 if v < 250 else 0)
    return ImageChops.multiply(mork, halv)


def motiv_bb(im):
    a = im.getchannel('A').point(lambda v: 255 if v >= 16 else 0)
    return ImageChops.subtract(a, skugga_mask(im)).getbbox() or im.getbbox()


def stall(bild, im, ruta, botten, cx=None):
    """Lägger renderingen (med skugga) så att motivet ryms i ruta = (b, h), mitten i cx och nederkanten vid botten."""
    W, H = bild.size
    bb = motiv_bb(im)
    k = min(ruta[0] / (bb[2] - bb[0]), ruta[1] / (bb[3] - bb[1]))
    st = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    mx = (bb[0] + bb[2]) / 2 * k
    lager = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    lager.paste(st, (round((cx or W / 2) - mx), round(botten - bb[3] * k)))
    bild.alpha_composite(lager)


def visning(art, A, typ, src):
    W = H = 1024
    kropp = ARTER[art]
    bild = rymd(W, H, A['farg'], hash((art, typ)) & 0xffff, kropp, horisont=0.42)
    bild.alpha_composite(glod(W, H, A['farg'], W // 2, int(H * 0.62), W * 0.42, 0.22))
    flyger = typ in ('HELI', 'JAKT')
    stall(bild, Image.open(src).convert('RGBA'), (760, 600 if flyger else 640), H * (0.66 if flyger else 0.80))
    d = ImageDraw.Draw(bild)
    band = Image.new('RGBA', (W, 170), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    for y in range(170):
        bd.line((0, y, W, y), fill=(0, 0, 0, int(200 * (y / 170) ** 1.2)))
    bild.alpha_composite(band, (0, H - 170))
    text(d, (48, H - 128), A['enheter'][typ], font(64), (255, 255, 255))
    text(d, (50, H - 52), f"{A['namn']}  ·  {KLASS[typ]}", font(26, False), rgb(A['farg']))
    return bild.convert('RGB')


def grupp(art, A, src):
    W, H = 1600, 1000
    kropp = ARTER[art]
    bild = rymd(W, H, A['farg'], {'xhol': 7, 'karmin': 9}.get(art, 11), kropp, horisont=0.5)
    bild.alpha_composite(glod(W, H, A['farg'], W // 2, int(H * 0.6), W * 0.4, 0.22))
    stall(bild, Image.open(src).convert('RGBA'), (1440, 760), H * 0.93)
    d = ImageDraw.Draw(bild)
    text(d, (56, 40), A['namn'], font(72), rgb(A['farg']))
    text(d, (60, 128), '  ·  '.join(A['enheter'][t] for t in TYPER), font(24, False), (230, 236, 240))
    return bild.convert('RGB')


def webb(src, art, typ):
    """Webbens bild: utan skugga, tätt beskuren, längsta sidan 192 px; ikonen 96 × 96."""
    im = Image.open(src).convert('RGBA')
    a = ImageChops.subtract(im.getchannel('A'), skugga_mask(im)).point(lambda v: 0 if v < 10 else v)
    im.putalpha(a)
    im = im.crop(im.getbbox())
    k = 192 / max(im.size)
    sp = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    sp.save(os.path.join(WEB, f'{art}-{typ}.png'), optimize=True)
    ik = Image.new('RGBA', (96, 96), (0, 0, 0, 0))
    k2 = 92 / max(im.size)
    s2 = im.resize((max(1, round(im.width * k2)), max(1, round(im.height * k2))), Image.LANCZOS)
    ik.alpha_composite(s2, ((96 - s2.width) // 2, (96 - s2.height) // 2))
    ik.save(os.path.join(WEB, f'{art}-{typ}-ikon.png'), optimize=True)
    return sp.size


def main():
    os.makedirs(SHOW, exist_ok=True)
    os.makedirs(WEB, exist_ok=True)
    ART = arter()
    storlek = {}
    saknas = []
    for art, A in ART.items():
        for typ in TYPER:
            src = os.path.join(SRC, f'{art}_{typ}.png')
            if not os.path.exists(src):
                saknas.append(src)
                continue
            visning(art, A, typ, src).save(os.path.join(SHOW, f'{art}-{typ}.png'))
            storlek[f'{art}-{typ}'] = webb(src, art, typ)
        src = os.path.join(SRC, f'{art}_gruppen.png')
        if os.path.exists(src):
            grupp(art, A, src).save(os.path.join(SHOW, f'{art}-gruppen.png'))
        else:
            saknas.append(src)
    print('visning:', SHOW)
    print('webb:', WEB, storlek)
    if saknas:
        print('SAKNAS:', *saknas, sep='\n  ')
        sys.exit(1)


if __name__ == '__main__':
    main()
