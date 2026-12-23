# Överlämning (Imperium) – 2026-12-23

**Läget nu:** appen 1.6.4 är ute i App Store, webben 5.43.0 «NY GRAFIK» är live och appen 1.6.5 (bygge 35) med samma grafik ligger i
TestFlight. Byggjobbet job-000455 är klart och omhändertaget (testare, tornsidan, notisen, framsteg). Inget arbete, bygge eller vakt pågår.
Kollat 23 dec: händelsen «Dagens kris» står WAITING_FOR_REVIEW. Äldre överlämningar finns i git-historiken: `git log -p HANDOVER.md`.

**Nästa steg:** översätt 5.42-texterna till 14 språk, läs PPO-testet i mitten av januari och skicka sedan in nästa version (se Väntar).

**Väck mig när:** App Review har beslutat om händelsen «Dagens kris» (2c2d5a3e). Blir den avvisad: rätta texten eller bilderna och skicka in igen med `asc-event.mjs skicka kris`.

**Bevis:**
- Byggloggen: scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\315618319302\scratchpad\bygg164c.log` (VALID kl. 22:20).
  Där finns också inskickskoll: 0 fel, 4 varningar.
- BESLUT.md: raderna för 2026-12-21 och 2026-12-22.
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
  `smoke --live` ger ALLT GRÖNT. Beskrivet i CLAUDE.md (5.42) och BESLUT.md. Appen får det i nästa version (tidigast mitten av januari).
- **s2:** händelsen «Dagens kris» är skapad på 16 språk med bilder och inskickad (2c2d5a3e).
- **Omritningen** (22 dec, Opus 5.6): all grafik är egen och ritad i kod. 942 pixelikoner i ett eget typsnitt (`tools/ikoner/`),
  sju arméer (`forband.js`), 13 terränger (`terrang.js`), tre främmande arter (`aliens-art.js`), jordgloben (`globfx.js`),
  3D-klotets sken, Ä Ö Ü É som hela versaler, appikonen och Game Center-bilderna. De lånade arken (Kenney, BerkleyToreno, umrex)
  är borta ur v4 och appen. Före och efter: https://kingensdator.taildec823.ts.net/rapport/imperium-omritning/
  (byggs av `tools/omritning-foto.mjs` + `omritning-sida.py`).
- Allt är pushat till main.

## Väntar

- **Appen 1.6.5 (bygge 35)** med den nya grafiken ligger i TestFlight sedan 23 dec (IN_BETA_TESTING, Carl INSTALLED). Inte inskickad.
- **sprak-test är inte upprepningsbart:** svenska mot svenska (`--bas`) ger ibland 4, ibland tusentals skillnader, även på koden före
  omritningen (0047811). Provet kan alltså inte visa språkfel förrän slumpen i det är låst på riktigt.
- **App Store-inskicket av den nya grafiken (OMRITNING.md).** Appikonen, App Store-bilderna och Game Center-bilderna i
  butiken visar den gamla grafiken. PPO-testet 8a501d5c pågår (slut 14 mars 2027, läses tidigast i mitten av januari), och en
  ny version skulle avbryta det. När testet är läst, skicka in nästa version med:
  1. App Store-bilderna (`app/tools/skarmbilder.mjs` på alla språk, sedan `asc-app.mjs bilder`). Ta med den vinnande varianten.
  2. Appikonen och startbilden (redan i bygget, ritas av `app/tools/ikon-glob.mjs` + `ikon.py`).
  3. De 19 prestationsbilderna i `app/store/gamecenter/` (`gamecenter-bilder.py`, laddas upp med `asc-gamecenter.mjs`).
  4. Översättningar av 5.42-texterna (de 18 ytterlighetslagarna, symbolerna) till 14 språk. De är inte gjorda, och bygget
     visar dem på svenska så länge.
- **På Apple:** granskningen av händelsen «Dagens kris» (inskickad 22 dec, id 2c2d5a3e). Den syns från 25 jan och pågår 1 feb–3 mars.
- **p6 (imperium-guide) och p5 (rapporten imperium):** väntar på att AdMob godkänner appen.
- **PPO-testet 8a501d5c** («Krig först» / «Styr landet», 66 %) går fortfarande. Läs resultatet i App Store Connect tidigast i mitten av januari (se kommentaren överst i `app/tools/asc-ppo.mjs`). Släpp ingen ny version innan dess.

## Att veta

- ASC-API:t svarade 429 (RATE_LIMIT) flera gånger 21 dec, och då stannade bygget i steg 2 och steg 5. Vänta tills
  gränsen släpper och kör igen med `--bygge <nr> --hoppa-over-windows`.
- Kör inte `i18n-nycklar.mjs` mellan `app/build.mjs` och `i18n-in.mjs`, eftersom nyckellistan då blir en annan.
- Rör inte andra sessioners ocommittade filer: `.gitignore`, `ios-linux/inskickskoll.py`, `ios-linux/paketera.sh`,
  `.smoke-venus/` och `app/grep.exe.stackdump`.
- Ett gammalt fel finns kvar: svenska pluraländelser som `ENHET${…'ER'}` blir halvsvenska på andra språk.

## Öppna frågor till Carl

- Är takten rätt nu när händelserna är 30 % färre (`EVENT_CUT` 0,7, `FLAVOR_EXTRA` 0,07 i main.js)?
- Ytterlighetslagarnas lättnad: full vid 200 miljoner invånare och stabilitet +60, högst 70 % (`xlawEase` i main.js). Lagom?
- Familjen blir bortskämd och övermodig på ungefär 400 dagar om man alltid ger efter. Är det för fort (`familyDay`)?
- Handeln kan som mest ge +150 % av dagsinkomsten (`GAIN_MAX` i trade.js). Är det rätt nivå?
