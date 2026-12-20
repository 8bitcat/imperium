# Överlämning (Imperium) – 2026-12-20

## Nytt 20 dec: webben 5.38.0 «VARDAGEN» är ute

**Läget nu:** klart. Inget arbete pågår, och ingen vakt, loop, byggkö eller grafikkortsjobb körs från den här sessionen.

- **Klart och pushat:** e620d9a på `main` som 8bitcat. Pages är `built e620d9a`, och `node tools/smoke.mjs --live` gav ALLT GRÖNT på 5.38.0.
- **Innehåll (Carls fem punkter 12-20):**
  1. Ministrarnas följder blir dåliga händelser (`minister-fallout.js`). Den nya känslan heter väldigt pinsam. Händelser som inte har visats väger mer (`events.js` novelty). Ministrarna åldras fem gånger långsammare. Namnen kommer ur 26 regioner (`minister-names.js`).
  2. BUDGET har två vyer, BUDGETEN och VARDAGEN. VARDAGEN har 143 reglage, varav 70 nya (`budget-data6.js`). Skatten ger ×1,8 och följer folkmängden.
  3. Myndigheterna V2: 5 559 myndigheter (`agencies-data2.js`), en glidare, sammanslagning med mål och en starkare plussida.
  4. Flaggskaparen har 618 symboler (`flagsymbols-*.js`) och unionsflaggor med rikets flaggor.
  5. Länder kan släppas fria (`releaseCountry`). En kupp kan inte släppas.
- **Bevis:**
  - Kontrollerna `check-events`, `check-agencies` och `check-laws` ger 0 fel.
  - Röktestet ger ALLT GRÖNT lokalt och live, med skärmbilder i `.smoke/`.
  - Mina Playwright-prov och skärmbilder ligger i scratchpad: `p12/` (del 1–2), `myn/` (del 3), `union/` (del 4) och `release/` (del 5).
  - Allt står beskrivet i CLAUDE.md, och valen står i BESLUT.md 2026-12-20.
- **Nästa steg:**
  - Appen får 5.38 i nästa bygge.
  - Först behöver i18n-verktygen (`app/tools/i18n-lib.mjs`, `i18n-engelska.mjs`) samma regler för `js/agencies-data2.js` som för `agencies-data.js`.
- **Öppna frågor till Carl:**
  - Ska symbolerna `bu_scythe` (en lie som kan se ut som döden) och `he_keys` (korsade nycklar, Vatikanens emblem) vara kvar?
  - Är följdhändelserna för täta? Spärren är en var fjärde dag (`FALLOUT_GAP` i main.js).
- Andra sessioners ocommittade filer (`.gitignore`, `app/www-app/spelvy*`, `taktik3d.js`, `ios-linux/*`, `.smoke-venus/`) är orörda.

## Föregående överlämning (2026-12-19 18:45)


## Nytt 19 dec kväll: hela lobbyrapporten (utom p6)

- **Allt i lobbyrapporten är byggt** utom p6 Storservern (rapporten avråder). Server 9b5b676 + 1abce3c (i drift), app 2fdeaaa (5.37.0), pushat.
  - Runda 1: skapa värld med regler (u4), världens kort (u5), VÄNNER-fliken (u6), notis till vänner (m3), världen väntar 5 min (m6),
    Kvällens krig (s1), snabbmeddelanden (s4), åskådare (s5), världens topplista (s6), animationerna a1–a4. Filer: `lobby.js`, `varlden.js`.
  - Runda 2: Egen server (p3, u7, u8, m7, s3, a5) och lobbyfanan (p4, p5). Fil: `app/www-app/lobby-server.js`, köpen i `app.js`.
    Servern: `/kop/*`, `/fana`, `/server/*` i `server/src/index.js`, kvittot i `server/src/kvitto.js`.
- **Prov:** `node app/build.mjs && node app/tools/server-test.mjs [--lang en]` (ägare + medlem + värdbyte, ~5 min) och `lobby-test.mjs`.
  Rätten ges i provet med `/admin/ratt` (admin-nyckeln) – ett Apple-kvitto går inte att tillverka.
- **Köpen i ASC:** `.server` 1,99 $, `.fana` 0,99 $, `.paket.krigsherre` 2,99 $ – skapade med språk, pris, länder och granskningsbild
  (`app/store/iap/server-en.jpg`, `fana-en.jpg`, git-ignorerade). `asc-app.mjs skicka` lägger dem i 1.6.3-inskicket själv.
- **App Privacy:** PURCHASE_HISTORY (kopplat till dig) publicerad. integritet.html har stycken om vännernas läge och köpen.
- **Game Center-topplistan `imperium.lb.flerspel_lander`** var inte skapad när Apple svarade 429. Ett bakgrundsjobb försöker var 15:e
  minut. Dör sessionen: kör `node app/tools/asc-gamecenter.mjs skapa` själv (vakten kopplar sedan Game Center till 1.6.3).
- **1.6.3 bygge 33** (allt ovan) byggs i byggkön (job-000327). Vakten ska startas om med 33: `bash tools/vakt163.sh 33`.

## 19 dec förmiddag: lobbyn och 1.6.3

- **Lobbyn är byggd** (Carl: «fortsätt har vi fått ut lobbyn?»):
  - Servern `/varldar`, `/varld/*` och `/online` ligger i 6e65cb1 och är i drift.
  - Appen `app/www-app/lobby.js` ligger i 8de1b99.
  - Provet `node app/build.mjs && node app/tools/lobby-test.mjs [--lang en]` (två telefoner mot riktiga servern) är ALLT GRÖNT.
  - App Privacy har GAMEPLAY_CONTENT (publicerad) och integritet.html ett stycke om lobbyn. Allt är pushat.
- **1.6.3 bygge 32** (lobbyn + köpmätningen d0083ee):
  - Bygget är VALID och står IN_BETA_TESTING. Carl är INSTALLED.
  - What's New finns på 16 språk. Notes förklarar lobbyn och är **3972 av 4000 tecken**. Kortas när inspelningslänken ska in.
- **`tools/vakt163.sh 32` kör** som bakgrundsjobb i den här sessionen och kollar var 30:e minut. Logg: `tools/out/vakt163.log`.
  - När 1.6.2 är godkänd skapar den 1.6.3 (AFTER_APPROVAL), kopplar bygge 32 och Game Center och skickar in.
  - Om 1.6.2 avvisas stannar den.
  - **Dör sessionen:** starta den igen med `bash tools/vakt163.sh 32` (som bakgrundsjobb; `nohup … &` dör med kommandot).
- **Spelvyns oavslutade ändringar** (`spelvy.css/js`, `taktik3d.js`, en annan session, orörda sedan 17 dec) hölls utanför
  bygget och ligger kvar byte för byte. Committa dem inte i en annan sessions namn.
- **Nästa steg i lobbyrapporten:**
  - u4/u5;
  - s1 Kvällens krig;
  - p3 egen server, 25 kr (IAP `io.eightbitcat.imperium.server`, ny kostnad = nej, men nytt köp kräver pris från rapporten);
  - u6 vänner.
- **sprak-test är rött på gammalt sätt:** två körningar ger olika skillnader, även utan lobby.js. Det bör ses över för sig.

## Föregående överlämning (2026-12-17 11:10)

## Läget nu

**1.6.2 bygge 31 står WAITING_FOR_REVIEW** i inskicket `c542cdd0-8265-4dbb-a9fa-6c8ee40b392e` med AFTER_APPROVAL. Det
är samma inskick som avvisade 1.6.1. Versionen döptes om från 1.6.1 till 1.6.2, så vänkoden, ljudrättningen, guiden och
ATT-rättningen följer med.

- **Avslaget 17 dec 09:47 (2.1 Information Needed):** granskaren hittade ingen ATT-fråga på iPadOS 27 (iPad Air 5).
  Frågan ställdes bara när reklambrytaren (`app.json` `reklam`) var på, och den står på av. Den kom också efter
  Googles samtycke och samtidigt som Game Centers inloggning.
- **Rättat i 08c0255:** frågan ställs vid första start oberoende av brytaren, när appen är aktiv (+1,2 s), före Game
  Center, UMP och reklam, och ställs igen om iOS hoppade över den. Koden finns i `app/www-app/app.js` under
  SPÅRNINGSFRÅGAN, och `gamecenter.js` väntar på `window.__imperiumATT`.
- **Notes** i App Review Information förklarar ATT överst (`app/appstore-en.md`). ☰ är borttaget ur What's New på 16
  språk, eftersom Apple vägrar tecknet.
- **Vakten `tools/vakt162.sh` är stoppad.** Ingen vakt eller loop kör, och inget ligger i byggkön (bygg:151 COMPLETED)
  eller på grafikkortet från den här sessionen.

## Väntar

1. **Apples beslut om 1.6.2.** Tornet väcker sessionen.
2. **Carls skärminspelning** från en riktig iPhone eller iPad. Den ska visa: radera Imperium → installera bygge 31 från
   TestFlight → öppna → ATT-frågan → svara → menyn. App Store-läget har bett Carl om den. När den finns:
   - Ladda upp den och lägg länken överst i Notes (`app/appstore-en.md`, blocket **Notes**, högst 4000 tecken; nu 3676).
   - Kör `node app/tools/asc-app.mjs granskning` och committa.
3. **Resolution Center:** svaret ligger som utkast `11218e9c` i tråden `ed6e38f0`. iris kan inte skicka det
   (`D:\GamesProjects\appstore-oversikt\svara.rb` läser tråden och skriver utkastet). Enligt App Store-läget får det
   ligga, eftersom Notes räcker. Be inte Carl trycka.

## När du väcks

**1.6.2 godkänd** (READY_FOR_SALE / PENDING_* / PROCESSING_FOR_APP_STORE):
- Skriv en rad i BESLUT.md.
- Lägg PPO-testet 8a501d5c («Skarmbilder: krig eller styre», «Krig först»/«Styr landet», 66 %) på 1.6.2. Kör först
  `node app/tools/asc-ppo.mjs lage`, vid behov `skapa`/`bilder` (16 språk), sedan `skicka 1.6.2`, och när Apple har
  godkänt testet `starta 1.6.2`.
- Släpp ingen ny version medan testet går (minst 14 dagar), utom på Carls uttryckliga uppdrag.
- Uppdateringsrutan för 1.6.2 (nyheter.json, `app/tools/uppdatera-nyhet.mjs`) handlar om vänkoden, guiden och ljudet.
  Lägg upp den om den inte finns.

**1.6.2 avvisad igen:**
- Läs skälet med `ruby D:/GamesProjects/appstore-oversikt/svara.rb c542cdd0-8265-4dbb-a9fa-6c8ee40b392e`. Säger den
  SESSION_UTGANGEN: kör `/apple-inloggning` en gång.
- Rätta, bygg hemma (`node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …`, sedan
  `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash
  /mnt/d/GamesProjects/imperium/ios-linux/bygg.sh imperium 1.6.2`). Använd Windows-sökvägen till jobb.mjs, annars gör
  MSYS_NO_PATHCONV den till `C:\d\…`.
- Kör `asc-testflight.mjs --bundle io.eightbitcat.imperium` och sedan `asc-app.mjs bygge`.
- **Skicka in ett avvisat inskick igen så här:**
  1. `PATCH /v1/reviewSubmissionItems/<item-id> {resolved: true}`. Objektet går från REJECTED till READY_FOR_REVIEW.
  2. `PATCH /v1/reviewSubmissions/<id> {submitted: true}`.
  - Det fungerar inte att ta bort objektet, lägga till det igen eller göra en ny submission
    (ITEM_PART_OF_ANOTHER_SUBMISSION).
  - Skripten finns i sessionens scratchpad (borta). Gör om dem ur asc-app.mjs:s `call`.

## Annat att veta

- **Den andra sessionens ocommittade stridsvy** (rapportens u5: `app/www-app/spelvy.css`, `spelvy.js`, `taktik3d.js`)
  ligger orörd i arbetsträdet. Den låg undan under bygge 31:s Windows-steg och ingår **inte** i bygget. Den är inte min:
  committa den inte utan att den är provad. `ios-linux/inskickskoll.py`, `paketera.sh` och `.gitignore` har också äldre
  ocommittade ändringar (12-13) som inte är mina.
- **Inte pushat:** main ligger cirka 17 commits före origin (äldre i18n- och spelvy-commits och mina). Webben v4 påverkas
  inte. Pusha med gh-kontot 8bitcat när någon släpper webben.
- **Lobbyrapporten** (https://kingensdator.taildec823.ts.net/rapport/imperium-lobby/) och **apprapporten**
  (…/rapport/imperium/) väntar på Carls val i tornet. Ordningen jag föreslog står i BESLUT.md 12-17 09:05.
- **Lärdomen** står i `D:\GamesProjects\APPLE-FEL.md` (2.1 Imperium 17 dec). Den gemensamma inskickskollen
  (`mobilfabriken/ios-linux/inskickskoll.py`) ger nu FEL om ATT finns i Info.plist utan anrop i JS, annars en VARNING
  med regeln. Den ändringen ligger ocommittad i mobilfabriken, ovanpå andras ocommittade ändringar.

## Bevis

- `node app/tools/att-test.mjs` ALLT GRÖNT: fem fall i iPad-mått. Frågan kommer med reklamen av, före Game Center och
  UMP, inte medan appen är inaktiv, igen när den ignoreras, och inte efter ett svar. gamecenter-test och marknad-test är
  också ALLT GRÖNT.
- Byggloggen `tools/out/bygg31.log`: inskickskoll 0 fel och 4 kända varningar, VALID 10:29.
- TestFlight: bygge 31 IN_BETA_TESTING, Carl INSTALLED.
- Inskicket: c542cdd0 WAITING_FOR_REVIEW 2026-12-17T09:50Z, version 1.6.2 med bygge 31.
- Commits 08c0255 (rättningen), f3f7e8d (Notes och What's New), BESLUT.md 12-17 10:50.
