# Överlämning (Imperium-appen)

> **VAKTEN FÖR 1.6.2 – STARTA OM DEN OM SESSIONEN ÄR BORTA** (den dör med fönstret; den första kördes i imperium-dd 12-15 04:11).
> Från repots rot i Git Bash, som bakgrundsjobb:
>
> ```bash
> bash tools/vakt162.sh
> ```
>
> Den gör ett koll-anrop var 30:e minut. När 1.6.1 är godkänd skapar den 1.6.2 och kör `version`, `bygge` (bygge 28) och `skicka`
> (AFTER_APPROVAL). Den stannar om 1.6.1 avvisas och ger upp efter 5 dygn. Loggen hamnar i `tools/out/vakt162.log`.
> Kolla först att 1.6.2 inte redan är inskickad (`node app/tools/asc-app.mjs koll`), och kör aldrig två vakter samtidigt.

Nästa punkter, i ordning. Bocka av och skriv beslutet i BESLUT.md när en punkt är gjord.

## 1. 1.6.2 skickas in direkt när 1.6.1 är godkänd

- 1.6.1 bygge 27 (dela App Store-länken + Fler spel) står WAITING_FOR_REVIEW, inskick c542cdd0, AFTER_APPROVAL.
- 1.6.2 (vänkoden, 7368ad2) byggs i BYGGKO bygg:82.
- Apple har bara en appversion i granskning åt gången. Gör därför så här när 1.6.1 är READY_FOR_SALE:
  1. `node app/tools/asc-app.mjs ny-version --direkt` (package.json står på 1.6.2), sedan `version`, `bygge` och `skicka`.
  2. Kolla läget med enstaka GET (`asc-app.mjs koll`), inte i slinga. ASC-nyckeln delas av alla appar.

## 2. PPO-testet på 1.6.2, inte 1.6.1

Testet 8a501d5c («Skarmbilder: krig eller styre», 66 %) godkändes på 1.6 och avbryts när 1.6.1 går ut. 1.6.2 följer strax efter,
och varje nytt släpp avbryter testet igen, så det ska läggas på **1.6.2** (överlämning från imperium-55 / imperium-e7).
- Kör `node app/tools/asc-ppo.mjs lage` när 1.6.2 är READY_FOR_SALE.
- Vid behov `skapa`/`bilder` med samma två varianter, «Krig först» och «Styr landet», på 16 språk.
- Sedan `skicka 1.6.2` och, när Apple har godkänt testet, `starta 1.6.2`.
- Släpp ingen ny version medan testet går (minst 14 dagar), utom på Carls uttryckliga uppdrag.

## ✓ Klart: vänkoden (2026-12-15)

- **Servern:** imperium.8bitcat.io har `/vankod` och `/bli-vanner {kod}` (5294ecb, driftsatt version a944173f, provet mot den riktiga
  servern ALLT GRÖNT). Det är bakåtkompatibelt: `/bli-vanner {med}`, gamla appar och gamla länkar fungerar som förut.
- **Appen 1.6.2:** 🤝 VÄNNER finns i startmenyn, ☰-menyn och rummets ruta. Där syns din kod, du kan skriva in kompisens kod och se dina
  vänner. Inbjudan har «BLI MIN VÄN: TRYCK VÄNNER OCH SKRIV XXXXXX» på 14 språk. Prov: `marknad-test.mjs` avsnitt 7.
