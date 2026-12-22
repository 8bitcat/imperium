# Överlämning (Imperium) – 2026-12-22, fönstret stängs

**Läget nu:** appen 1.6.4 är inskickad och webben 5.41.0 är live. Inget arbete pågår. Ingen vakt, loop, byggkö eller
grafikkortsjobb körs från den här sessionen. Byggjobbet bygg:288 (job-000373) är klart och borta ur kön. Äldre
överlämningar finns i git-historiken: `git log -p HANDOVER.md`.

**Väck mig när:** Apple har godkänt 1.6.4 (READY_FOR_SALE). Gör då punkterna under «Väntar» i den här ordningen: s2-händelsen,
sedan PPO-testet. Blir 1.6.4 avvisad: läs Apples svar, rätta, bygg nästa bygge (35) och skicka in igen.

**Bevis:**
- Byggloggen: scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\315618319302\scratchpad\bygg164c.log` (VALID kl. 22:20).
  Där finns också inskickskoll: 0 fel, 4 varningar.
- BESLUT.md: raderna för 2026-12-21.
- Apprapporternas framsteg: imperium-guide 47/49 och imperium 41/43.

## Klart

- **Appen 1.6.4** (apprapporten imperium-guide, 47 av 49 förslag): bygge 34 är VALID och står som `IN_BETA_TESTING`,
  och Carl står som INSTALLED. Den skickades in till App Review med inskicks-id `1bc47bc7` och `AFTER_APPROVAL`.
  - Innehåll: nya guiden med en strid (m1–m9), menyn och lapparna, animationerna (a1–a14), striden, Dagens kris och
    scenarierna, molnsparning, veckoligan, kompiskrig i turordning, koalitioner och historiska startår.
  - Alla texter finns på 14 språk (53 219 nycklar, 100 %). Undertiteln och nyckelorden är nya på 16 språk.
  - Game Center: topplistorna Dagens kris och Veckans imperium (`DAILY;INTERVAL=7`, PT168H) är kopplade till 1.6.4.
- **Servern** är driftsatt (dbcb3012), och `server/test.mjs` live ger ALLT GRÖNT.
- **Webben 5.41.0 «HISTORISKA STARTÅR»** (1ca9a07): `smoke --live` ger ALLT GRÖNT.
- Allt är pushat till main.

## Väntar

- **På Apple:** godkännandet av 1.6.4. Ingen OTA och inget nytt inskick medan den granskas.
- **s2 (Dagens kris i februari):** när 1.6.4 är godkänd kör du följande, och sedan
  `framsteg.mjs --rapport imperium-guide --klar s2`:
  - `node app/tools/asc-event.mjs skapa kris`
  - `node app/tools/asc-event.mjs bilder kris app/store/event/kris` (bilderna finns redan lokalt, de är gitignorerade)
  - `node app/tools/asc-event.mjs skicka kris`
- **p6 (imperium-guide) och p5 (rapporten imperium):** väntar på att AdMob godkänner appen.
- **PPO-testet 8a501d5c** («Krig först» / «Styr landet», 66 %) går på den släppta versionen och avbryts när 1.6.4 går ut.
  Lägg då upp samma test igen med `node app/tools/asc-ppo.mjs skicka 1.6.4`, och kör `starta 1.6.4` när Apple har
  godkänt det. Efter det bockas p3 av: `framsteg.mjs --rapport imperium --klar p3`.

## Att veta

- ASC-API:t svarade 429 (RATE_LIMIT) flera gånger 21 dec, och då stannade bygget i steg 2 och steg 5. Vänta tills
  gränsen släpper och kör igen med `--bygge <nr> --hoppa-over-windows`.
- Kör inte `i18n-nycklar.mjs` mellan `app/build.mjs` och `i18n-in.mjs`, eftersom nyckellistan då blir en annan.
- Rör inte andra sessioners ocommittade filer: `.gitignore`, `ios-linux/inskickskoll.py`, `ios-linux/paketera.sh`,
  `.smoke-venus/` och `app/grep.exe.stackdump`.
- Ett gammalt fel finns kvar: svenska pluraländelser som `ENHET${…'ER'}` blir halvsvenska på andra språk.

## Öppna frågor till Carl

- Är en vardagshändelse per spelminut rätt takt (`FLAVOR_MAX` 3 och `FLAVOR_EXTRA` 0,1 i main.js)?
- Familjen blir bortskämd och övermodig på ungefär 400 dagar om man alltid ger efter. Är det för fort (`familyDay`)?
- Handeln kan som mest ge +150 % av dagsinkomsten (`GAIN_MAX` i trade.js). Är det rätt nivå?
