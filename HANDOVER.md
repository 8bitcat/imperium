# Överlämning (Imperium) – 2026-12-22, fönstret stängs

**Läget nu:** appen 1.6.4 är godkänd och ute i App Store (22 dec), och webben 5.42.0 «YTTERLIGHETSLAGARNA» är live (7410ec5). Inget arbete pågår. Ingen vakt, loop, byggkö eller
grafikkortsjobb körs från den här sessionen. Äldre överlämningar finns i git-historiken: `git log -p HANDOVER.md`.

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
- Allt är pushat till main.

## Väntar

- **Omritningen (OMRITNING.md, tornet 22 dec 14:02) är inte påbörjad.** Uppdraget kräver Opus 5.6 (`claude-opus-5-6`),
  men sessionen som väcktes kör Opus 5.5 (`claude-opus-5-5`). Enligt uppdraget ritades därför ingenting, och App
  Store-läget har fått veta det. Nästa steg: väck en session på Opus 5.6 med samma uppdrag
  (`kontrolltorn\app\data\start-1797944548791.txt`, tornsidan `kontrolltorn\app\rapporter\imperium-omritning\`).
  «Mapp för implementerade rapporter» bekräftade 22 dec att kön startar omritningen via CLI:t med Opus 5.6, med Imperium först.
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
