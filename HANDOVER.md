# Överlämning (Imperium) – 2026-12-21 kväll

**Läget nu:** webben 5.39.1 är klar och släppt. Inget arbete pågår. Ingen vakt, loop, byggkö eller grafikkortsjobb körs
från den här sessionen. Äldre överlämningar finns i git-historiken: `git log -p HANDOVER.md`.

## Klart

- **Webben 5.39.1 «STATSSKICKET»:** e156113 är pushad, Pages `built e156113`, och `smoke.mjs` och `smoke.mjs --live` ger
  ALLT GRÖNT. `check-events` ger 3 590 händelser och 0 fel. Det här är hela Carls begäran från 12-20:
  - **Takten:** högst 3 vardagshändelser per spelminut, oftast 1.
  - **Valen** följer statsskicket och politiken (`regime-choices.js`). Följderna drar sina val ur en pool.
  - **Kartorna IDEOLOGI och DEMOKRATI** med legend.
  - **Diktaturbandet:** relationer, allianser, block, handel och inga sanktioner mellan diktaturer.
  - **Handeln** (`trade.js`, c7bc171):
    - flöden per land, frihandelsavtal och embargo;
    - ett frihandelsblock betyder fri handel: inga tullar och inga sanktioner mellan medlemmarna;
    - fliken HANDEL och knapparna i landkortet.
    - Bevis: scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\315618319302\scratchpad\handel.png` och `kort.png`.
  - **Familjen V2** (merge 733eae3): 90 nya `fam2_`-händelser, övermod och bitterhet.
  - **VARDAGEN V2** (merge dfdc1aa): 179 nya reglage, nu 322 i 21 grupper, och en sökruta.
- **Appen 1.6.3 (lobbyn)** är inskickad: bygge 33, inskicks-id b350b15e, `AFTER_APPROVAL`.

## Byggt men inte släppt (appspåret, rapportval s4 s5 s8)

Agenterna har committat på egna grenar, som inte är inmergade i main än:

- **s4 Dagens kris och s5 Scenarier:** gren `worktree-agent-aa21ba0c7d2ab8741`, commits b838a12 och aec9d29. Fem
  Playwright-prov gick igenom.
  - Kvar: topplistan `io.eightbitcat.imperium.dagenskris` ska skapas i ASC (`node app/tools/asc-gamecenter.mjs skapa`,
    sedan `koppla <version>`). Den dagliga omstarten är inte provad mot API:t.
  - Gammalt fel: målet «BLI VÄRLDENS RIKASTE» blir klart direkt för USA (`mal.js`).
- **s8 Kompiskrig i turordning:** gren `worktree-agent-a0ba12ea6a8e48c4f`, commits c81e5bb (servern) och 4344ea9 (appen).
  Servertestet och tvåspelarprovet går igenom.
  - Servern kan deployas före appen: `bash tools/server-deploy.sh` och sedan `node server/test.mjs https://imperium.8bitcat.io`.
  - `app/build.mjs` kan krocka vid merge. Behåll båda sidor.

## Väntar

- **På Apple:** godkännande av 1.6.3. Ingen OTA och inget nytt inskick medan den granskas.

## Nästa steg när 1.6.3 är godkänd

1. Merga s4/s5 och s8 in i main och deploya servern för s8.
2. Översätt:
   - Kör översättningsworkflowen vidare (`resumeFromRunId: 'wf_3e1939dc-1e4'`). Där saknas de 04–07, id, nb, nl, pl, pt, tr
     och vi.
   - Översätt texterna från 5.39: regime-choices, minister-fallout, trade, familj2, budget-data7 (i18n-reglerna för
     `budget-data7.js` saknas), scenario.js och kompiskrig.js.
   - Avsluta med `i18n-in.mjs`.
3. Skapa topplistan i Game Center och sedan version 1.6.4 (`asc-app.mjs ny-version`, What's New på 16 språk).
4. Bygg via byggkön och kör `asc-testflight.mjs --bundle io.eightbitcat.imperium`. Carl ska stå som ACCEPTED eller INSTALLED.
5. Kör likhetskollen, skicka in och bocka av s4, s5 och s8 med `framsteg.mjs`. Skicka klart-notiser.
6. p3 (PPO) och p5 (AdMob) står på väntar.
7. Rör inte andra sessioners ocommittade filer: `.gitignore`, `ios-linux/inskickskoll.py`, `paketera.sh`, `.smoke-venus/`,
   `app/grep.exe.stackdump`.

## Öppna frågor till Carl

- Är en vardagshändelse per spelminut rätt takt (`FLAVOR_MAX` 3 och `FLAVOR_EXTRA` 0,1 i main.js)?
- Familjen blir bortskämd och övermodig på ungefär 400 dagar om man alltid ger efter. Är det för fort (`familyDay`)?
- Handeln kan som mest ge +150 % av dagsinkomsten (`GAIN_MAX` i trade.js). Är det rätt nivå?
