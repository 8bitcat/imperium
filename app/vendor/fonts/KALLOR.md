# Typsnitten i appen – källor och licenser

Alla filer här låses med sha256 i `app/vendor/lås.json` och hämtas eller byggs av `app/tools/hamta-vendor.mjs`.
`press-start-2p.css` laddar allt under family-namnet `'Press Start 2P'`, med `unicode-range` per fil, så att
spelets CSS och canvas (`ctx.font = '10px "Press Start 2P"'`) inte behöver ändras för något språk.
Licensfilerna ligger bredvid och följer med in i appen (`app/www/vendor/fonts/`), vilket OFL kräver.

## Press Start 2P (latin, latin-ext, kyrilliska, grekiska)
- Filer: `press-start-2p-{latin,latin-ext,cyrillic,cyrillic-ext,greek}.woff2`, `press-start-2p.css` (första delen)
- Upphov: CodeMan38 / The Press Start 2P Project Authors (cody@zone38.net)
- Licens: SIL Open Font License 1.1, reserverat namn «Press Start 2P» – `press-start-2p-OFL.txt`
- Källa: Google Fonts, `https://fonts.googleapis.com/css2?family=Press+Start+2P` (woff2-delarna som Google levererar);
  licenstexten från `https://raw.githubusercontent.com/google/fonts/main/ofl/pressstart2p/OFL.txt`

## Imperium Pixel VI (vietnamesiska)
- Fil: `press-start-2p-vi.woff2` (94 glyfer: U+01A0–01A1, U+01AF–01B0, U+1EA0–1EF9 utom dem Press Start 2P redan har)
- Upphov: byggd av `app/tools/typsnitt-vi.py` ur Press Start 2P:s egna glyfer (kroppen) med tecknen ovan/under ritade i
  samma 8×8-pixelrutnät. Tonen sitter till höger om cirkumflexen och ovanpå breven, som i vietnamesisk typografi;
  dubbla tecken går 1–2 pixlar över em-rutan.
- Licens: SIL Open Font License 1.1 (härlett verk av Press Start 2P). Eftersom «Press Start 2P» är ett reserverat
  namn heter filen «Imperium Pixel VI» i namntabellen; bara CSS:en kallar den `'Press Start 2P'`.
  Licenstext: `press-start-2p-OFL.txt`.

## Imperium Pixel Aring (Å och å, apprapporten 21 dec u2)
- Fil: `v4/assets/fonts/press-start-2p-aring.woff2` (ligger i webbspelet, inte här: både webben och appen använder den,
  och build.mjs kopierar `v4/assets` in i appen). Två glyfer: U+00C5 Å och U+00E5 å.
- Upphov: ritad av `tools/typsnitt-aring.py` i Press Start 2P:s 8×8-rutnät. Press Start 2P:s egen Å har ringen ihopsmält
  med A:ets spets; här får A:et samma hoptryckta kropp som Ä och ringen står fritt ovanför (går 2 pixlar över em-rutan).
- `v4/index.html` laddar den med family `'Press Start 2P'` och `unicode-range: U+00C5, U+00E5`, efter den här mappens
  CSS, så den vinner för de två tecknen. Licens: SIL Open Font License 1.1, namnet «Imperium Pixel Aring» i namntabellen;
  licenstexten ligger bredvid som `v4/assets/fonts/OFL.txt`.

## Rooyin Free Bold (arabiska)
- Fil: `rooyin-free-bold.woff2`, oförändrad (upphovsmannens egen woff2, version 1.100)
- Upphov: Mohamad Darvishi (fontiran.com), https://github.com/MohamadDarvishi/Rooyin
- Licens: SIL Open Font License 1.1, reserverat namn «Rooyin» – `rooyin-OFL.txt`
  (licensen tillåter inbäddning i en app som säljer köp i appen; bara typsnittet självt får inte säljas)
- Källa: `https://raw.githubusercontent.com/MohamadDarvishi/Rooyin/v1.1/Fonts/Webfont/RooyinFree-Bold.woff2`,
  licens `https://raw.githubusercontent.com/MohamadDarvishi/Rooyin/v1.1/OFL.txt` (tagg v1.1)
- Varför: ett pixeltypsnitt med riktig arabisk formning (GSUB `init`/`medi`/`fina` + lam-alef i `rlig`, GPOS `mark`
  för harakat som tanwin), alla arabiska bokstäver, ، ؛ ؟. Pixel = 1/10 em, så `size-adjust: 125%` ger samma
  pixelstorlek som Press Start 2P (1/8 em); alef blir 7 pixlar hög som versalerna.
- Inte subsettad: «Rooyin» är reserverat namn och fsType har biten «ingen delmängd», så filen ligger orörd
  (16 kB); `unicode-range` gör att den bara används för arabiska.
- Valdes framför Pixel AE (CC0, saknar harakat och ؛), Ghoulam (CC BY 4.0, ojämnt rutnät), Unixel/Sorena Pixel
  (tunna eller för små) och GNU Unifont (ingen arabisk GSUB, bara presentationsformer).
