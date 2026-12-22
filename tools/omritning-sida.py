# Tornsidan med före och efter (OMRITNING.md): bilderna i tools/out/omritning → JPEG + index.html i tornet.
#   python tools/omritning-sida.py
import os
from PIL import Image
KALLA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'omritning')
UT = 'D:/GamesProjects/kontrolltorn/app/rapporter/imperium-omritning'
os.makedirs(UT + '/b', exist_ok=True)
NAT = [('oversikt', 'Översikt'), ('lagar', 'Lagar'), ('budget', 'Budget'), ('kabinett', 'Kabinett'), ('forskning', 'Forskning'), ('landet', 'Landet'), ('media', 'Media'), ('sociala', 'Sociala medier'), ('myndigheter', 'Myndigheter'), ('handel', 'Handel'), ('banken', 'Banken'), ('statistik', 'Statistik'), ('brott', 'Brott'), ('ideologi', 'Ideologi'), ('modifierare', 'Modifierare'), ('block', 'Block')]
DEL = [
    ('app', 'Appen', 'Menyn, kartan och panelerna. 942 egna ikoner ersätter telefonens emojier, och Ä, Ö och É är hela versaler.',
     [('app-meny', 'Menyn'), ('app-land', 'Välj hemland'), ('app-fraktion', 'Välj fraktion'), ('app-glob', 'Jordgloben i 3D: mjukt sken i stället för en hård ring'), ('app-glob-nara', 'Kartan nära'), ('app-terrang', 'Terrängen'), ('app-stader', 'Städer och byggnader')]),
    ('strid', 'Striderna', 'Rutorna, träden, bergen, vattnet och närbilden när två förband möts.',
     [('strid-gras', 'Gräs'), ('strid-sno', 'Snö'), ('strid-oken', 'Öken'), ('strid-djungel', 'Djungel'), ('strid-savann', 'Savann'), ('strid-taiga', 'Taiga'), ('strid-hogland', 'Högland'), ('strid-stepp', 'Stäpp'), ('stad-1', 'Stadsstrid 1'), ('stad-2', 'Stadsstrid 2'), ('stad-3', 'Stadsstrid 3')]),
    ('armeer', 'De sju arméerna', 'Varje fraktion har egna soldater, vagnar, helikoptrar och jaktplan.',
     [('fraktion-jarngardet', 'Järngardet'), ('fraktion-vintergardet', 'Vintergardet'), ('fraktion-askgardet', 'Askgardet'), ('fraktion-stjarnsamvaldet', 'Stjärnsamväldet'), ('fraktion-skuggkaren', 'Skuggkåren'), ('fraktion-sollegionen', 'Sollegionen'), ('fraktion-vargharen', 'Varghären')]),
    ('arter', 'De främmande arterna', 'Pixelversionerna är ritade efter dina Blender-modeller. Modellerna är kvar i appens 3D-strider.',
     [('art-xhol', 'Xholsvärmen på månen'), ('art-karmin', 'Karminväldet på Mars'), ('art-vesper', 'Vesperhovet på Venus')]),
    ('glob', 'Jordgloben i pixelläget (webben)', 'Moln, måne, städer, satelliter, raketer, krigsrök, berg och skyltarna med arméernas flaggor.',
     [('web-glob', 'Hela klotet'), ('web-arme', 'Arméernas skyltar, krigsrök och fyrverkeri'), ('web-glob-nara', 'Europa nära'), ('web-terrang', 'Terrängen'), ('web-3d', '3D-klotet'), ('web-meny', 'Menyn på webben')]),
    ('butiken', 'Appikonen och Game Center', 'Den nya ikonen följer med i nästa App Store-version. Game Center-bilderna laddas upp samtidigt.',
     [('ikon', 'Appikonen'), ('gamecenter', 'Prestationerna i Game Center')]),
    ('rymden', 'Rymden', 'Klotens kartor är NASA:s riktiga bilder och är kvar. Ikoner, skyltar och text är nya.',
     [('rymd-moon', 'Månen'), ('rymd-mars', 'Mars'), ('rymd-venus', 'Venus')]),
    ('riket', 'Riket – alla flikar i appen', 'Nya ikoner och versaler, och långa forskningsnamn bryts i stället för att sticka ut.', [('app-nation-' + k, n) for k, n in NAT]),
]
h, antal = '', 0
for id_, rub, text, lista in DEL:
    par = ''
    for n, namn in lista:
        ok = True
        for fas in ('fore', 'efter'):
            p = f'{KALLA}/{n}-{fas}.png'
            if not os.path.exists(p): ok = False; print('saknas', n, fas); break
            b = Image.open(p).convert('RGB'); b.save(f'{UT}/b/{n}-{fas}.jpg', quality=88, optimize=True)
        if not ok: continue
        antal += 1
        par += f'<h3>{namn}</h3><div class="par">' + ''.join(f'<figure><img loading="lazy" src="b/{n}-{f}.jpg" alt="{t}: {namn}"><figcaption class="{f}">{t}</figcaption></figure>' for f, t in (('fore', 'Före'), ('efter', 'Efter'))) + '</div>'
    h += f'<section id="{id_}"><h2>{rub}</h2><p>{text}</p>{par}</section>'
SLAPP = open(UT + '/slapp.txt', encoding='utf8').read().strip() if os.path.exists(UT + '/slapp.txt') else 'Släpps när proven är gröna.'
open(UT + '/index.html', 'w', encoding='utf8', newline='\n').write(f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Imperium – omritningen, före och efter</title>
<style>
body{{margin:0;background:#04080f;color:#d8f4ff;font:16px/1.5 system-ui,sans-serif}}
header{{background:#0a1826;padding:18px 20px;border-bottom:3px solid #37e0ff}}
h1{{margin:0 0 4px;font-size:22px;color:#37e0ff}} header p{{margin:4px 0 0;color:#a9c4d4;max-width:900px}} header b{{color:#ffb02e}}
nav{{position:sticky;top:0;background:#04080fee;padding:10px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #17384c}}
nav a{{color:#ffb02e;text-decoration:none;margin-right:14px;font-size:14px}}
main{{max-width:1100px;margin:0 auto;padding:12px}} section{{margin:0 0 32px;scroll-margin-top:50px}}
h2{{font-size:20px;color:#37e0ff;border-bottom:2px solid #17384c;padding-bottom:4px;margin-bottom:4px}} section>p{{margin:0;color:#a9c4d4}} h3{{font-size:15px;margin:18px 0 6px}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#0a1826;padding:8px;border-radius:8px}}
figure{{margin:0}} img{{width:100%;height:auto;border-radius:4px;display:block}} figcaption{{font-size:13px;color:#8aa4b4}} figcaption.efter{{color:#3ee6c8;font-weight:600}}
</style></head><body><header><h1>Imperium – all grafik omritad</h1>
<p>{antal} vyer, före till vänster och efter till höger. Allt är ritat i kod i spelets egen neonstil med en och samma pixelstorlek. Inga köpta eller lånade bilder är kvar.</p><p><b>{SLAPP}</b></p></header>
<nav>{"".join(f'<a href="#{i}">{r}</a>' for i, r, _, _ in DEL)}</nav><main>{h}</main></body></html>''')
print(antal, 'vyer')
