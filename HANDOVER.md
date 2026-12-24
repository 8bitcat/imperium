# Överlämning (Imperium) – 2026-12-24

**Läget nu:** appen 1.6.6 (bygge 37) är ute i App Store sedan 24 dec och har samma innehåll som webben 5.45.0 «RIKSPLANEN» (balansrundan,
RIKSPLANEN, köpfixen och självuppdateringen). Ingen självuppdatering väntar. De 19 Game Center-bilderna i den nya grafiken är
inskickade i ett eget inskick (`27662ace`, 24 dec kl. 17:16, WAITING_FOR_REVIEW). De gamla bilderna visas tills Apple har godkänt.
Händelsen «Dagens kris» är godkänd. PPO-testet 8a501d5c står kvar som APPROVED efter 1.6.6. Inget riktigt provköp är gjort med bygge 37.
Äldre överlämningar finns i git-historiken: `git log -p HANDOVER.md`.

**Nästa steg:** inget förrän Apple har svarat. Nya webbversioner når nu appen som självuppdatering: höj VERSION, committa och kör
`node tools/slapp.mjs "Vad som är nytt"`.

**Väck mig när:** App Review har beslutat om Game Center-bilderna (`27662ace`). Blir en bild avvisad: rätta filen i
`app/store/gamecenter/`, kör `asc-gamecenter.mjs bytbilder`, `inskick bara-bilder` och `skicka-inskick <id>` (provkörda 24 dec).

**Bevis:**
- Byggloggen: scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\315618319302\scratchpad\bygg164c.log` (VALID kl. 22:20).
  Där finns också inskickskoll: 0 fel, 4 varningar.
- BESLUT.md: raderna för 2026-12-21 och 2026-12-22.
- Kollat 23 dec före inskicket av 1.6.5: 8a501d5c APPROVED, 66 %, två varianter × 16 språk. Efter inskicket: oförändrat (APPROVED, 66 %, samma slutdatum).
- Kollat 22 dec efter släppet: `asc-ppo.mjs lage` visar 8a501d5c APPROVED (inte stoppat). Bygge 34:s Info.plist har schemat
  `imperium` och `public/app/app.js` har `@kris`, och marknad-test öppnade krisen via länken (`.smoke/marknad-kris.png`).
- Apprapporternas framsteg: imperium-guide 48/49 och imperium 42/43.

## Klart

- **Appen 1.6.4** (apprapporten imperium-guide, 47 av 49 förslag): bygge 34 är VALID och står som `IN_BETA_TESTING`,
  och Carl står som INSTALLED. Den skickades in med inskicks-id `1bc47bc7` och är godkänd och ute i App Store sedan 22 dec.
  - Innehåll: nya guiden med en strid (m1–m9), menyn och lapparna, animationerna (a1–a14), striden, Dagens kris och
    scenarierna, molnsparning, veckoligan, kompiskrig i turordning, koalitioner och historiska startår.
  - Alla texter finns på 14 språk (53 219 nycklar, 100 %). Undertiteln och nyckelorden är nya på 16 språk.
  - Game Center: topplistorna Dagens kris och Veckans imperium (`DAILY;INTERVAL=7`, PT168H) är kopplade till 1.6.4.
- **Servern** är driftsatt (dbcb3012), och `server/test.mjs` live ger ALLT GRÖNT.
- **Webben 5.41.0 «HISTORISKA STARTÅR»** (1ca9a07): `smoke --live` ger ALLT GRÖNT.
- **Webben 5.42.0 «YTTERLIGHETSLAGARNA»** (7410ec5, 22 dec): 18 lagar med tio val (💀4…✨4) i en egen flik i LAGAR, lättnad för
  stora och stabila riken, rikets namn och fana gratis efter ett utropat historiskt rike, 136 politiska symboler (754 totalt) och
  händelserna 30 % mer sällan (`EVENT_RATE` 0,35). check-laws, check-events, eget prov (scratchpad `test542.mjs`) och
  `smoke --live` ger ALLT GRÖNT. Beskrivet i CLAUDE.md (5.42) och BESLUT.md. Appen får det i 1.6.5, översatt till 14 språk.
- **s2:** händelsen «Dagens kris» är skapad på 16 språk med bilder och inskickad (2c2d5a3e).
- **Omritningen** (22 dec, Opus 5.6): all grafik är egen och ritad i kod. 942 pixelikoner i ett eget typsnitt (`tools/ikoner/`),
  sju arméer (`forband.js`), 13 terränger (`terrang.js`), tre främmande arter (`aliens-art.js`), jordgloben (`globfx.js`),
  3D-klotets sken, Ä Ö Ü É som hela versaler, appikonen och Game Center-bilderna. De lånade arken (Kenney, BerkleyToreno, umrex)
  är borta ur v4 och appen. Före och efter: https://kingensdator.taildec823.ts.net/rapport/imperium-omritning/
  (byggs av `tools/omritning-foto.mjs` + `omritning-sida.py`).
- Allt är pushat till main.

## Väntar

- **Appen 1.6.5 (bygge 36)** är ute sedan natten till 24 dec: ny grafik, ny ikon, nya App Store-bilder och texter på 16 språk.
  Bygge 36 ersatte 35, eftersom 5.42-texterna var svenska på 14 språk och kartknapparna täckte SÄTT SOM HEMLAND på vietnamesiska i
  liggande läge.
- **sprak-test är inte upprepningsbart:** svenska mot svenska (`--bas`) ger ibland 4, ibland tusentals skillnader, även på koden före
  omritningen (0047811). Provet kan alltså inte visa språkfel förrän slumpen i det är låst på riktigt.
- **Händelsen «Dagens kris»** (2c2d5a3e) är godkänd. Den syns från 25 jan och pågår 1 feb–3 mars.
- **p6 (imperium-guide) och p5 (rapporten imperium):** väntar på att AdMob godkänner appen.
- **PPO-testet 8a501d5c** («Krig först» / «Styr landet», 66 %, 14 dec 2026–14 mars 2027) går vidare. En ny version avbryter det inte.
  - **App Store-bilderna byttes i 1.6.5** (inskickad 23 dec, bytet syns i butiken från släppdagen). Originalet får då den nya grafiken
    medan de två varianterna har kvar den gamla. Siffrorna före och efter släppdagen går därför inte att jämföra rakt av.
  - Läs resultatet i App Store Connect tidigast i mitten av januari.

## Att veta

- ASC-API:t svarade 429 (RATE_LIMIT) flera gånger 21 dec, och då stannade bygget i steg 2 och steg 5. Vänta tills
  gränsen släpper och kör igen med `--bygge <nr> --hoppa-over-windows`. Kvoten (3 600 per timme) delas av alla spel, och
  `asc-app.mjs`, `asc-gamecenter.mjs` och `asc-ppo.mjs` väntar nu ut den själva.
- Kör inte `i18n-nycklar.mjs` mellan `app/build.mjs` och `i18n-in.mjs`, eftersom nyckellistan då blir en annan.
- Rör inte andra sessioners ocommittade filer: `.gitignore`, `ios-linux/inskickskoll.py`, `ios-linux/paketera.sh`,
  `.smoke-venus/` och `app/grep.exe.stackdump`.
- Ett gammalt fel finns kvar: svenska pluraländelser som `ENHET${…'ER'}` blir halvsvenska på andra språk.

## Öppna frågor till Carl

- Är takten rätt nu när händelserna är 30 % färre (`EVENT_CUT` 0,7, `FLAVOR_EXTRA` 0,07 i main.js)?
- Ytterlighetslagarnas lättnad: full vid 200 miljoner invånare och stabilitet +60, högst 70 % (`xlawEase` i main.js). Lagom?
- Familjen blir bortskämd och övermodig på ungefär 400 dagar om man alltid ger efter. Är det för fort (`familyDay`)?
- Handeln kan som mest ge +150 % av dagsinkomsten (`GAIN_MAX` i trade.js). Är det rätt nivå?
