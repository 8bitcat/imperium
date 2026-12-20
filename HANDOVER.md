# Överlämning (Imperium) – 2026-12-20 kväll

**Läget nu:** klart. Inget arbete pågår. Ingen vakt, loop, byggkö eller grafikkortsjobb körs från den här sessionen
(`tools/vakt163.sh` är inte igång längre, eftersom 1.6.3 redan är inskickad).
Äldre överlämningar finns i git-historiken: `git log -p HANDOVER.md`.

## Klart

- **Webben 5.38.0 «VARDAGEN»:** e620d9a, ute på Pages, `smoke.mjs --live` ALLT GRÖNT. Innehållet beskrivs i CLAUDE.md
  (följderna, VARDAGEN, myndigheterna V2, unionsflaggan, släpp fritt) och valen står i BESLUT.md 2026-12-20.
- **Appen 1.6.3 (lobbyn, egen server, fanan, krigsherrepaketet) är inskickad till App Review** med bygge 33.
  - Inskicket gjordes för hand 20 dec, eftersom `vakt163.sh` föll på ett tillfälligt fel efter att ha skapat versionen.
  - Inskicks-id b350b15e, `AFTER_APPROVAL`, så den går ut av sig själv när Apple godkänner den.
  - Köpen `io.eightbitcat.imperium.server` (1,99 $), `.fana` (0,99 $) och `.paket.krigsherre` (2,99 $) ligger i samma inskick.
  - Game Center är kopplat.
- **Guiden lär ut kriget** (f305d19, pushat, Carl 12-20: «i guiden lägga till hur man krigar och att de i första guiden
  tar över ett land»):
  - `app/www-app/guide.js` har fått kortet SÅ HÄR KRIGAR DU, kortet SÅ HÄR STRIDER DU och sedan stöd drag för drag i striden
    (`strid()`: välj förband, gå till en ljus ruta eller anfalla en fiende med blinkande ram, nästa förband – N kvar).
    Tips om förband och terräng visas på fiendens tur.
  - Första guiden slutade redan med att annektera det svagaste grannlandet. Nu säger texterna det rakt ut.
  - 22 nya texter på alla 14 språk finns i `app/tools/i18n/ut/*.json`.
  - **Bevis:** `node app/build.mjs && node app/tools/guide-test.mjs` (och `--lang en`) ger ALLT GRÖNT på 390 och 430.
    Provet gör första stridsdraget som en spelare. Skärmbilderna `guide-*-så-här-krigar-du`, `-så-här-strider-du`
    och `-spelardrag` ligger i `.smoke/`.

## Väntar

- **På Apple:** godkännande av 1.6.3. Den släpps själv.

## Nästa steg (när tornet väcker mig för att 1.6.3 är godkänd)

1. **Översätt 5.38-texterna för appen före nästa bygge.** `node app/build.mjs` når ungefär 85 % per språk och engelska 82 %.
   - Lägg in regler för `js/agencies-data2.js` i `app/tools/i18n-lib.mjs` och `i18n-engelska.mjs`, på samma sätt som för
     `agencies-data.js`.
   - Översätt sedan de nya texterna: vardagen, följderna, myndigheterna och flaggorna.
   - **Nödväg** om det ska gå fort: bygg från v4 på 86d7116 (5.37) med bara den nya guiden.
2. Gör 1.6.4 med `asc-app.mjs ny-version` och What's New på 16 språk, där guiden och 5.38 är med.
3. Bygg hemma via byggkön (`jobb.mjs ny --ko bygg …` och `kor bygg:<nr> -- wsl.exe … bygg.sh imperium 1.6.4`).
4. Kör `asc-testflight.mjs --bundle io.eightbitcat.imperium`. Carl ska stå som ACCEPTED eller INSTALLED.
5. Skicka in med `asc-app.mjs skicka`.
6. **Håll andra sessioners ocommittade filer utanför bygget** och rör dem inte: `.gitignore`, `app/www-app/spelvy.css/js`,
   `taktik3d.js`, `ios-linux/inskickskoll.py`, `paketera.sh`, `.smoke-venus/`.

## Öppna frågor till Carl

- Ska symbolerna `bu_scythe` (en lie som kan se ut som döden) och `he_keys` (korsade nycklar, Vatikanens emblem) vara kvar
  i flaggskaparen?
- Kommer följdhändelserna för ministrarna för tätt? Spärren är en händelse var fjärde dag (`FALLOUT_GAP` i main.js).
- Guiden ger många förband till första kriget (14–16), så att första segern blir säker. Är det för generöst?
