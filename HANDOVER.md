# Överlämning (Imperium-appen)

Nästa punkter, i ordning. Bocka av och skriv beslutet i BESLUT.md när en punkt är gjord.

## 1. PPO-testet på 1.6.1 (när 1.6.1 är READY_FOR_SALE)

1.6.1 bygge 27 skickades in 2026-12-15 (inskick c542cdd0, AFTER_APPROVAL). Testet 8a501d5c («Skarmbilder: krig eller styre», 66 % trafik)
godkändes på 1.6 och avbryts när 1.6.1 går ut.

- Kolla läget med ett enda anrop: `node app/tools/asc-app.mjs koll`.
- När 1.6.1 är READY_FOR_SALE: `node app/tools/asc-ppo.mjs lage`. Lägg sedan upp samma test igen på 1.6.1 med samma två varianter, «Krig först» och
  «Styr landet», med 16 språk, iPhone 6,3" och iPad 13". Kör `asc-ppo.mjs skicka 1.6.1` och, när Apple har godkänt testet, `starta 1.6.1`.
- Släpp ingen ny version medan testet går, utom på Carls uttryckliga uppdrag.

## 2. Vänkoden i inbjudan (Kontrolltornet 12-15: «en försämring»)

Före 1.6.1 innehöll inbjudningslänken `8bitcat.github.io/imperium/rum/?k=ABCD&v=<vän-id>`. Den som öppnade länken blev din vän
(`vanner.js` → POST `/bli-vanner` på imperium.8bitcat.io) och fick en notis när du öppnade ett rum. Sedan 1.6.1 delas bara App Store-länken
med rumskoden, så en ny inbjudan gör inte längre mottagaren till vän. Gamla länkar och `imperium://rum/…?v=` fungerar fortfarande.

Det finns ingen «Lägg till vän med kod» i appen i dag. Rekommenderat val (tornet):
- **Vänkoden:** en kort kod per telefon, 6 tecken A–Z/2–9 utan förväxlingsbara tecken, som servern översätter till vid. Lägg till en ny väg
  på servern (`server/` i repot, Cloudflare Worker), till exempel `/vankod` som ger koden och `/bli-vanner` som också tar `{ kod }`.
  Visa aldrig hela vid:et (16 hex) för spelaren.
- **Delningstexten** i `notiser.js` (`delaText`): «… SKRIV MIN KOD: ABCD · MIN VÄNKOD: XXXXXX» och App Store-länken som förut,
  på 14 språk (i18n: `tools/i18n/svar/<id>-*.json` → `node app/tools/i18n-in.mjs`).
- **Appen:** knappen «🤝 LÄGG TILL VÄN MED KOD» i ☰-menyn och i rummets ruta (`kopplaRum`). Den visar din egen vänkod och har en ruta
  för kompisens kod som anropar `bliVan`. Peka på knappen i delningstexten.
- **Prov:** utöka `app/tools/marknad-test.mjs` avsnitt 6. Texten ska ha vänkoden, och koden ska ge vänskap mot en attrapp av servern.
- Kan släppas som en ny version. Appen har ingen självuppdatering, se punkt 1 om när.
