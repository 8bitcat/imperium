# Överlämning (Imperium-appen) – 2026-12-17

## 17 dec 10:55 – 1.6.1 avvisad (2.1 ATT) → 1.6.2 bygge 31 inskickad (imperium-7f)

**Läget:** 1.6.2 (31) står **WAITING_FOR_REVIEW** i inskick c542cdd0 (samma inskick som 1.6.1, som döptes om) med AFTER_APPROVAL.
ATT-frågan är rättad i 08c0255 (`app/www-app/app.js` SPÅRNINGSFRÅGAN, `gamecenter.js` väntar på `window.__imperiumATT`,
prov `node app/tools/att-test.mjs`). Bygge 31 är VALID och IN_BETA_TESTING, Carl INSTALLED. Notes förklarar ATT överst.
**Vakten `tools/vakt162.sh` är stoppad** (PID 37660, den skulle aldrig ha löst ut).
**Väntar på Carl:** en skärminspelning från en riktig iPhone eller iPad: radera appen, installera från TestFlight, öppna den,
ATT-frågan, svara och sedan menyn. Apple vill ha den i Notes (App Review Information). När den finns: ladda upp den
(t.ex. som fil på Pages/GitHub-länk) och lägg länken i Notes med `asc-app.mjs granskning` efter att `appstore-en.md` Notes har uppdaterats.
**Resolution Center:** svaret ligger som utkast i tråden ed6e38f0 (`D:\GamesProjects\appstore-oversikt\svara.rb`). iris-API:t kan
inte skicka det (resolutionCenterMessages tar varken messageBody eller relationer vid CREATE). Enligt App Store-läget låter vi det ligga,
eftersom förklaringen i Notes räcker. Be inte Carl trycka.
**Den andra sessionens ocommittade stridsvy** (u5: spelvy.css/js, taktik3d.js) ligger orörd i arbetsträdet och ingår inte i bygge 31.
**Inte pushat:** main ligger 15 commits före origin (äldre i18n- och spelvy-commits och mina). Webben v4 påverkas inte.
**Godkänns 1.6.2:** lägg PPO-testet (se nedan) på 1.6.2. **Avvisas den:** läs `ruby D:/GamesProjects/appstore-oversikt/svara.rb c542cdd0-8265-4dbb-a9fa-6c8ee40b392e`,
rätta, och skicka in igen med `PATCH reviewSubmissionItems/<id> {resolved:true}` + `PATCH reviewSubmissions/<id> {submitted:true}` (BESLUT.md 12-17 10:50).

## 17 dec 09:10 – förslagsrapport: lobbyer och egen server (sessionen stängd av Kontrolltornet)

**Läget:** klart. Carl bad om ett UX- och köpförslag för lobbyer: en lista över pågående världar, antal online på
startsidan, publika rundor med kod, vänner som syns i världen och en egen server för $2. Rapporten är publicerad i tornet:
**https://kingensdator.taildec823.ts.net/rapport/imperium-lobby/** (källa `D:\GamesProjects\kontrolltorn\app\rapporter\imperium-lobby\`,
fem flikar, 28 förslag med rutan «Börja med detta»). **Ingen kod är ändrad.** Rekommenderade val står i BESLUT.md 12-17 09:05:
$1.99 = 25 kr som engångsköp `io.eightbitcat.imperium.server` med molnsparning och stängd värld. Lobbyn byggs på vänservern
(`/varld/oppna|puls|stang`, `/varldar`, `/online`). Under 3 online visar räknaren «N spelade i dag». AI fyller tomma länder, och
Kvällens krig 20:00 ska motverka en tom lobby. Gamla appar behåller olistade rum.

**Nästa steg:** vänta på Carls val i rapporten (tornet skickar valda förslag). Ordningen jag föreslår: p1 mätning → p2 servern →
lobbyn (u1–u3) → Kvällens krig (s1) → egen server (p3/u7/u8) → vänner (u6).
**Öppna frågor:** Mät storleken på en sparfil innan molnsparningen byggs (räkneexemplet utgår från 2 MB). Ingen ny kostnad
tillkommer så länge R2 ryms i gratisnivån.
**Bevis:** skärmbilder av dagens rumsflöde (rum 84UM, värd + kompis, 390×844) i rapportens `b/r1–r4-*.jpg`. Knapparna mätta
med elementFromPoint (tabellen i fliken UX). Rapportsidan kontrollerad i Playwright: inga konsolfel, ingen sidledsskroll i
390 px, 33 rutor. Skripten `rum.mjs`, `mat.mjs` och `koll.mjs` låg i sessionens scratchpad.
**Inget pågår:** dev-servern på 8486 är stoppad. Ingen vakt, inget i byggkön och inget på grafikkortet från den här sessionen.
Vakten `tools/vakt162.sh` (PID 37660, se nedan) körde fortfarande 09:10. Den är inte min och är inte rörd.

## 17 dec 02:40 – guiden (grundregel 1c)

**17 dec (guiden):** 1.6.2 är ombyggd som **bygge 30** = vänkoden + ljudrättningen + **guiden till första segern**
(`app/www-app/guide.js`, 2e49847 + 7f8f23c, 14 språk; prov `node app/tools/guide-test.mjs [--lang en]`). Utan guiden fick
1.6.2 inte skickas in. **Bygge 29 och 28 ska inte skickas in.** What's New (1.6.2) nämner guiden (e5f7114).
1.6.1 väntade fortfarande på granskning (WAITING_FOR_REVIEW) 12-17. Bygge 30 är VALID, IN_BETA_TESTING, Carl INSTALLED.
**Vakten `tools/vakt162.sh` kör** (startad 12-17 02:40 av sessionen «Imperium guide» som fristående Git Bash-process,
PID 37660, så den lever vidare när sessionen stängs men inte efter en omstart av datorn; logg `tools/out/vakt162.log`): ett koll-anrop var 30:e minut, och när 1.6.1 är godkänd skapar den 1.6.2,
fyller What's New, kopplar bygget **och kräver att det är bygge 30** och skickar in med AFTER_APPROVAL. Den stoppar vid
avslag (exit 3) eller efter 5 dygn. Dör vakten (sessionen stängs): kör stegen nedan för hand, och kontrollera att
`bygge` säger «✓ bygge 30».

## Tidigare (2026-12-15, fönstret stängt av Kontrolltornet)

**16 dec 02:55 (ljudet, superprio):** 1.6.2 är ombyggd som **bygge 29** = vänkoden + ljudrättningen (d111aa1, 55ac04b:
Capacitors status 0 på ljudfiler gjorde appen tyst på iPhone). Bygge 29 VALID, IN_BETA_TESTING, Carl INSTALLED. 1.6.1 ligger
kvar i granskning (inte tillbakadragen). `asc-app.mjs bygge` kopplar senaste VALID = 29 – stegen nedan gäller oförändrat.
Bygge 28 ska inte skickas in.

**Läget nu:** 1.6.1 bygge 27 väntar hos Apple (WAITING_FOR_REVIEW, inskick c542cdd0, AFTER_APPROVAL; senast kollat 12-15 04:11).
1.6.2 bygge 28 (vänkoden) är VALID och ligger i TestFlight men är **inte inskickad** – Apple tar bara en version i granskning åt
gången (409 vid `ny-version` medan 1.6.1 granskas). Ingen vakt kör: vakten stoppades 12-15 på tornets begäran (Carl: dela-fönstren
ska inte stå öppna). **Tornet väcker sessionen när Apple ändrar läget på 1.6.1.**

## När du väcks: gör så här

**1.6.1 godkänd** (READY_FOR_SALE, PENDING_DEVELOPER_RELEASE, PROCESSING_FOR_APP_STORE eller PENDING_APPLE_RELEASE):

```bash
node app/tools/asc-app.mjs koll                 # kolla först att 1.6.2 inte redan finns
node app/tools/asc-app.mjs ny-version --direkt  # package.json står på 1.6.2
node app/tools/asc-app.mjs version              # What's New (1.6.2) ur app/appstore*.md, 16 språk
node app/tools/asc-app.mjs bygge                # kopplar senaste VALID – ska vara bygge 30
node app/tools/asc-app.mjs skicka               # AFTER_APPROVAL
```

Samma steg finns i `tools/vakt162.sh` (kan köras en gång i stället, den kollar var 30:e minut och stoppar vid avslag).
Skriv sedan en rad i BESLUT.md, uppdatera memory `project_release_1.6.1-dela.md` och svara tornet («Nu: … · Nästa: …»).
Fråga inte Carl – inskick sker med rekommenderade val.

**1.6.1 avvisad** (REJECTED / METADATA_REJECTED): läs Apples skäl i ASC (Resolution Center), rätta, och skicka in igen.
Rör inte 1.6.2 förrän 1.6.1 är godkänd. Säg till tornet.

## Därefter: PPO-testet på 1.6.2

Testet 8a501d5c («Skarmbilder: krig eller styre», 66 %, godkänt på 1.6) avbryts när 1.6.1 går ut. Lägg det på **1.6.2**
(överlämning från imperium-55, BESLUT.md 4b7efab):
- `node app/tools/asc-ppo.mjs lage` när 1.6.2 är READY_FOR_SALE.
- Vid behov `skapa`/`bilder` med samma två varianter, «Krig först» och «Styr landet», 16 språk.
- `skicka 1.6.2`, och när Apple godkänt testet `starta 1.6.2`.
- Släpp ingen ny version medan testet går (minst 14 dagar), utom på Carls uttryckliga uppdrag.

## Klart

- **1.6.1 – Dela + Fler spel:** all delning ger `https://apps.apple.com/app/id6840295031` (koden i texten, `flerspel8.dela`),
  QR-koden och KOPIERA LÄNKEN pekar dit. Fler spel läser `appar.8bitcat.io/flerspel` via `flerspel8.hamta`, inbyggd lista som reserv.
  Commits a372118, 4374eb1, 31f17c4. Bygge 27 VALID, TestFlight IN_BETA_TESTING, Carl INSTALLED.
- **1.6.2 – vänkoden:** servern imperium.8bitcat.io har `/vankod` och `/bli-vanner {kod}` (5294ecb, driftsatt a944173f,
  bakåtkompatibelt med `{med}`). Appen har 🤝 VÄNNER i startmenyn, ☰ och rummets ruta; inbjudan har «BLI MIN VÄN …» på 14 språk
  (7368ad2). Bygge 28 VALID (byggkön bygg:82), inskickskoll 0 fel, TestFlight IN_BETA_TESTING, Carl INSTALLED.

## Väntar på

- Apple: granskningen av 1.6.1. Inget i byggkön eller på grafikkortet.

## Öppna frågor

- Inga. inskickskollens tre varningar (ATT, «Sega»/«Mario» i texten, iPad) är samma kända falsklarm som i 1.6.

## Bevis

- `node app/tools/marknad-test.mjs` – ALLT GRÖNT (avsnitt 4–7: Fler spel utan/med nät, delning sv/en, VÄNNER mot mockad server);
  skärmbilderna `marknad-*.png` i testets utmapp.
- `node server/test.mjs` mot https://imperium.8bitcat.io – ALLT GRÖNT, städar efter sig.
- Byggloggar i byggkön (bygg:80 = 1.6.1, bygg:82 = 1.6.2). BESLUT.md 12-15 03:50 och 04:12.
- Ej mina, lämnade ocommittade: `.gitignore`, `ios-linux/inskickskoll.py`, `ios-linux/paketera.sh`, `.smoke-venus/`, `app/grep.exe.stackdump`.
