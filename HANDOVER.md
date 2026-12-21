# Överlämning (Imperium) – 2026-12-21 natt

**Läget nu:** klart för stunden. Webben 5.39.0 är släppt. Ingen vakt, loop, byggkö eller grafikkortsjobb körs från den här
sessionen. Tre bakgrundsagenter och en översättningsworkflow stoppades av 5-timmarsgränsen (se «Halvfärdigt» nedan).
Äldre överlämningar finns i git-historiken: `git log -p HANDOVER.md`.

## Klart

- **Webben 5.39.0 «STATSSKICKET»:** 6067f5c, pushad, Pages `built 6067f5c`, `smoke.mjs` och `smoke.mjs --live` ALLT GRÖNT.
  Carl 12-20 bad om färre händelser, varierade val som följer statsskicket, kartorna och att diktaturerna samarbetar.
  - Vardags- och ministerhändelser kommer högst 3 per spelminut, oftast 1 (`flavorOk` i main.js).
  - Varje händelse får 1–2 val som beror på statsskick, ideologi, lagar, krig och kassa (`v4/js/regime-choices.js`).
    Val som bara passar fria eller hårda stater döljs.
  - Följderna efter ministrarnas känslor drar sina val ur en pool (`minister-fallout.js`).
  - Två nya kartlager, IDEOLOGI och DEMOKRATI, med legend. Skärmbilderna finns i scratchpad `k539/ideo.png` och `demo.png`.
  - Diktaturbandet (`autoBond`): +22 i relationerna, inga ideologiska murar för allians, block och handel, 30 % billigare
    råvaruavtal och inga sanktioner mellan diktaturer.
- **Appen 1.6.3 (lobbyn)** är inskickad till App Review: bygge 33, inskicks-id b350b15e, `AFTER_APPROVAL`.
- **i18n-reglerna** för `agencies-data2.js` och `minister-names.js` är gjorda (79d2a17). Det saknas ~4 200 nycklar per språk.

## Halvfärdigt (stoppades av gränsen 20 dec, återupptas efter 00:40)

Allt detta är en del av Carls begäran 12-20 och ska ut i 5.39.x på webben:

1. **Handeln:** `v4/js/trade.js` är skriven men **inte inkopplad och inte committad**. Den innehåller flöden per land,
   frihandelsavtal, embargo och ett frihandelsblock = fri handel. Kvar att göra:
   - koppla in den i main.js: `s.handel` i `gamePayload`, `saveSession` och `restoreSession`, inkomsten i `tickDay`,
     `tradeMods` i `extra`-kedjan och `tradeIndMul` i `applyGameToIndicators`;
   - fliken 🚢 HANDEL i NATION;
   - knapparna FRIHANDELSAVTAL och EMBARGO i landkortet (`renderFactTrade`);
   - sanktionernas avdrag × (1 − andelen fri handel).
2. **Familjen:** agenten `ae8d24096cdb33a96` i worktree `.claude/worktrees/agent-ae8d24096cdb33a96` ska lägga till
   `family.js` FAM_V 2 och `events/familj2.js`. Återuppta den med SendMessage, granska och merga.
3. **VARDAGEN V7:** agenten `ad40b48671b8d626f` i worktree `.claude/worktrees/agent-ad40b48671b8d626f` ska skriva
   `budget-data7.js`. Återuppta den med SendMessage, granska och merga.
4. Appens CSS för `#pollegend` (`app.css` och `spelvy.css`, som `#infralegend`).
5. **Appspåret 1.6.4:**
   - Agent A (s4 + s5) i `.claude/worktrees/agent-aa21ba0c7d2ab8741` och agent B (s8) i
     `.claude/worktrees/agent-a0ba12ea6a8e48c4f` ska återupptas.
   - Översättningsworkflowen ska köras vidare: `Workflow({scriptPath: …imperium-i18n-538-wf_3e1939dc-1e4.js,
     resumeFromRunId: 'wf_3e1939dc-1e4'})`. de 04–07, id, nb, nl, pl, pt, tr och vi saknas.

## Väntar

- **På Apple:** godkännande av 1.6.3. Den släpps själv. Ingen OTA och inget nytt inskick medan den granskas.

## Nästa steg när 1.6.3 är godkänd

1. Gör klart översättningarna: `i18n-in.mjs`, och sedan 5.39-texterna.
2. Skapa 1.6.4 med `asc-app.mjs ny-version` och What's New på 16 språk.
3. Bygg via byggkön och kör `asc-testflight.mjs --bundle io.eightbitcat.imperium`. Carl ska stå som ACCEPTED eller INSTALLED.
4. Kör likhetskollen och skicka in med `asc-app.mjs skicka`.
5. Rör inte andra sessioners ocommittade filer: `.gitignore`, `ios-linux/inskickskoll.py`, `paketera.sh`, `.smoke-venus/`,
   `app/grep.exe.stackdump`.

## Öppna frågor till Carl

- Är en vardagshändelse per spelminut rätt takt (`FLAVOR_MAX` 3, `FLAVOR_EXTRA` 0,1 i main.js)?
- Ska symbolerna `bu_scythe` och `he_keys` vara kvar i flaggskaparen?
