# IMPERIUM — Claude-kontext

XCOM × Rise of Nations: en jordglob (pixel eller 3D, XCOM 2 Geoscape-stil) är hela
spelplanen. Solo i webbläsaren, eller TV = värd + mobiler som spelare (QR-join).
Familjespel — håll innehållet familjevänligt (därför Tyska kejsardömet, inte Tredje riket).

## Vilken mapp är vilket spel

| Mapp | Version | Status |
|---|---|---|
| rot, `v2/`, `v3/` | V1–V3 | frysta, rör inte |
| **`v4/`** | **V5** (`VERSION` 5.x) | **huvudspelet — allt arbete sker här** |
| `v6/` | 6.0 "TRADE WARS" | ett **annat** spel som ärvt V5:s gränssnitt — rör bara om det uttryckligen gäller V6 |

Det finns ingen `v5/`-mapp. En bugg som finns i båda: fixa i `v4/`, nämn att `v6/` har samma.

## Köra

```bash
node dev-server.js 8480      # → http://localhost:8480/v4/
```

Ingen build: vanilla JS + ES-moduler, CDN-bibliotek (d3@7, topojson-client@3,
peerjs@1.5.4, qrcode-generator@1.4.4). `file://` funkar inte.

## Koden i v4/js

`main.js` (~6000 rader) är navet: meny, solo/TV/spelarläge, nationsmotorn
(`initNation`, `recomputeNation`, `tickDay`), krig, AI-världen (`aiWorldTick`,
`worldCtx()` = solo lokalt / TV på värden), alla paneler, `saveGame`/`loadGame`.
Övriga filer är mest **data** — balans justeras där, inte i main.js:

| Fil | Innehåll |
|---|---|
| `stats.js` | 22 nationsvärden + `computeStats` (V5.16: källan `protest` = missnöjet). Nya stat-nycklar MÅSTE finnas här, annars noll effekt utan fel. V5.15: varje värde har `total` (−100…100, det statistiken och allt gammalt läser) och `raw` (inget tak uppåt); `UNCAPPED` = de som producerar och visas med raw |
| `laws.js` · `ideologies.js` · `research.js` | lagar (133 kategorier, 1 445 alternativ — V5.17: ett ✨ och ett 💀 i varje; V5.18: +40 lagar; V5.19: +6 ytterlighetsval) · 19 ideologier/doktriner + axlar + sidogrenar · 27 grenar × 9 namngivna nivåer + OÄNDLIGT många till (`tierOf`, `tierCost`, `tierDays`), förkunskaper mellan grenar (`NEEDS`), förbandens egenskaper (`unit`: hp/rng/mv/heal → `unitUpgrades`) |
| `laws-extra.js` | V5.7: nya alternativ i befintliga lagar (`after`-position, `locks`, `effects`), splitsas in i LAWS vid laddning |
| `laws-more.js` | V5.8: helt nya lagkategorier som bär sin egen `axis`/`dir`, `locks` och `effects` — läses av laws.js, ideologies.js och statistics.js |
| `tuning.js` | V5.19 BUFFAR OCH DEBUFFAR: ett lager ovanpå lagar och ideologier. `LAW_TUNE` (lag.val → nivå) och `IDEO_TUNE` (ideologi eller ideologi.doktrin → nivå), nivåerna i `TIERS`. Läggs på sist i laws.js (`applyLawTuning`), ideologies.js (`applyIdeoTuning`) och statistics.js (`applyFxTuning`). V5.20: ✨/💀 får sin kraft per lag (`POWER`, `powerOf`), 💀 sprider sig (`RIPPLE_*`, `FX_RIPPLE_*`), och `indSpeed` gör statistiken snabbare |
| `media.js` · `media-news.js` | V5.20 MEDIERNA: public service (`PS_BUDGETS`/`PS_CONTROL`/`PS_FUNDING`/`PS_FOCUS`), kanalerna (`initMedia`, `stanceOf`, `channelTone`), medieklimatet (`mediaSummary` → `mediaMods`, `mediaIndTargets`), presslagens nivå (`PRESS_LEVEL`). Rubrikerna (840, 38 ämnen × 4 toner), vardagsnyheterna och kanalnamnen ligger i media-news.js |
| `agencies.js` · `agencies-data.js` | V5.21 MYNDIGHETERNA: 31 slag (`KINDS`: vad budgeten gör — nationsvärden `mods`/`big`/`cut`, statens intäkter `rev`/`cutRev`, statistiken `add`/`mul` (+ `big…`/`cut…`), driften `drift`), budgetstegen (`BUDGETS` 0 nedlagd … 6 enorm, `NORMAL` = 3), loggorna (`logoSvg`: 8 stilar `LOGO_STYLES` × 47 bilder `EMBLEMS`) och verkan (`agencyMods`, `agencyCostPct`, `agencyIndTargets`, `agencySummary`). agencies-data.js: 3 172 riktiga myndigheter i 242 länder och territorier — namnet på landets språk och skrift, latinska bokstäver, svenska, förkortning och loggans färger |
| `flagmaker.js` · `flagsymbols.js` · `flagdesigner.js` | V5.24: 143 symboler i 9 kategorier (flagsymbols.js), upp till 4 lager (`layers`: symbol, färg, kontur, plats/fri x,y, storlek, vridning, spegling, antal 1–50 i rad/kolumn/båge/ring/rutnät), 69 layouter, 6 färger, mönster, text, kant, frans och nya format; designern med ångra/gör om och slumpa ligger i flagdesigner.js (`renderFlagControls`). `cleanSpec` gör om gamla specar till ett lager och skriver första lagret tillbaka i de gamla fälten. V5.20 FLAGGSKAPAREN: en egen flagga är en spec (`layout` ur `LAYOUTS`, fyra färger, en form ur `SHAPES` eller en bild ur `EMOJI`, plats/storlek/antal, format) som ritas som SVG (`flagSvg`, `flagDataUrl`). `cleanSpec` städar en spec utifrån |
| `laws-511.js` + `laws511/part1–23.js` | V5.19: del 23 = Henrys sex nya ✨/💀-val. V5.18: del 18–22 = 40 nya lagar (brott och rätt, ekonomi, vardag, stat, försvar). V5.17: del 12–16 = ✨/💀-valen, del 17 = åtta nya lagar. V5.11 LAGARNAS MAKT: tre nya val i varje lag (`EXTRAS` → laws-extra.js), fyra nya lagar (`NEW` → laws-more.js) och en stark statistikuppsättning för VARJE alternativ (`FX` → statistics.js, läggs sist och vinner per mått) |
| `events.js` · `modifiers.js` · `development.js` | 2 870 händelser med villkor (V5.21: +47 om myndigheterna i `events/myndigheter.js`; V5.20: +96 om medierna i `events/medier.js`; V5.18: +60 om brott i `events/brott.js`; V5.17: +139 om utopier och brutala lagar; V5.15: +1 044 i nio nya teman; V5.16: +785 i sju teman som följer av vad spelaren gör — reaktioner, protester, migration, statsfinanser, demokrati, samhällsliv, konsekvenser) · 48 modifierare · stadsnivå/infrastruktur 0–100 |
| `war.js` · `integration.js` · `stance.js` | casus belli/krav/historiska riken (32 st — BARA grundlandet `core` kan utropa sitt rike, och ALLA `lands` krävs helt annekterade: lydstater och delvis tagna länder räknas inte, se `empireOwnedIds` i main.js) · integration av erövrat land · ländernas hållning |
| `geopolitics.js` | V5.8: VÄRLDSLÄGET — kalla krig (spänning 0–100, incidenter, kris → ibland varmt krig), val i demokratier, revolutioner/kupper som river upp lagarna. Ren logik; main.js kopplar in den via `geoApi(ctx)` i `aiWorldTick` |
| `diplomacy.js` · `blocs.js` · `ministers.js` · `ranking.js` | relationer/sanktioner · block + fanor · kabinett (V5.28 + V2: 24 poster, kandidater, unga ministrar, humör, oändliga nivåer, korruption — se KABINETTET) · världsrankning |
| `economy.js` · `resources.js` · `buildings.js` · `factions.js` · `leaders.js` | inkomst/arméstorlek · naturtillgångar · stadsbyggnader (85 st, 45 platser per stad — se Byggboom, Tillväxten och Makten och följderna) · 7 faktioner (3 köpfaktioner, se FAKTIONERNA) · 200+ ledare |
| `battleA.js` · `battlemaps.js` · `units.js` | taktikstriden (Advance Wars-lik, används för ALLA krig) · V5.30 slagfälten: terrängen, bonusarna och kartmallarna (ren logik, se SLAGFÄLTEN) · enheter/sprites, biomerna. `battleB.js` är oanvänd |
| `globe.js` · `globe3d.js` | pixelglob (d3) · WebGL-planet. All ritning går via `_project`/`_front` så den funkar i båda |
| `net.js` · `data.js` · `names.js` | PeerJS (värden äger världen) · kartdata · svenska landsnamn |
| `real.js` | V5.6: allt som VISAS i riktiga tal — 1 💰 = 100 miljoner $, 1 🧍 = 1 000 människor, förband i soldater. Spelet räknar internt i gamla enheter |
| `statistics.js` | V5.21: 421 mått i 21 grupper — +4 i gruppen MYNDIGHETER. V5.20: 417 mått i 20 grupper — +7 i gruppen MEDIER (`mediareach` …, ditt rike ur fliken MEDIA, övriga skattade). V5.18: 410 mått — +19 om brott och rätt (`model518`, `T518`, `LAW_EFFECTS_518`) och brottens orsaker i `followers`. V5.16: 391 verkliga mått i 19 grupper (tidigare 316 i 15) (V5.14: +37 Världsbanksmått `RAW_KEYS_514`, +18 brott i `model3`, lagarnas effekter på dem i `LAW_EFFECTS_514`) per land (data/indicators.json; brott är modeller, märkta ~) som nationsvärden + lagar (`LAW_EFFECTS`) flyttar; rikes-ihopräkning, rankningar, befolkningspyramid (`realmPyramid`, Världsbankens 5-årsgrupper per kön; `T = null` = startläget) |
| `events/*.js` | V5.6: händelser per tema, ihopslagna i `events.js` |
| `faith.js` · `country-data.js` | V5.12 TRON: folkets tro per land (`RELIGION_SHARES`, ungefär Pew 2020), statens tro via religionslagen (`faithKind`: state/neutral/none), omvändelse i steg per land och kaos när staten och folket tror olika (`chaosOf`, `chaosMods`) |
| `bank.js` | V5.13 BANKEN: kreditbetyg AAA–D (`ratingOf`: skuld delat med välstånd + stabilitet, oro, korruption, krig, skuldbroms, missade betalningar), ränta/längsta plan/lånetak per betyg, annuitet (`annuity`), bankruttkris (`crisisMods`) |
| `saves.js` | V5.18 SPARADE SPEL: partierna i IndexedDB (localStorage som reserv) — skriv, lista, läs, ta bort, byt namn, kopiera, ladda ner/upp, `persist` |
| `identity.js` · `identity-data.js` · `identity-news.js` | V5.22 STOLTHETEN: flaggans kvalitet (NAVA), stoltheten, flagglag/sångregel/ockupationsflagga, passets avgift/säkerhet/gyllene pass, ambassader, helgdagar, monument, ordnar, sedlar, frimärken · verklig data per land (WVS, Henley, Lowy, helgdagar, sång, valspråk) · nyhetsrubrikerna |
| `passport.js` | V5.12 NAMNET: landets identitet (`defaultIdent` ur `OFFICIAL` i country-data.js: officiellt namn, ISO alpha-3, passfärg) och passet med riktiga MRZ-rader (`passportHtml(p, sidor)`). V5.20: tre sidor (omslag, datasida, visumsida), mönster/tryckfärg/emblem, pixelfotot (`avatarSvg`, `AVATAR`), statsvapnet (`armsSvg`), titlar, månader och nationaldjur. `cleanPass`/`cleanArms` städar |

**Befolkningen lever (V5.7):** `state.facts[cid].p` ändras var 10:e dag (`tickPopulation`,
1 spelår = 120 dagar) med `popchange` ur statistics.js; startvärdet ligger i `p0`. Allt som
läser `facts.p` (inkomst, arméstorlek, statistik) följer med. Sparas som `pops` i sparfilen.

**Världen är lugnare (V5.8):** `AI_CALM` (main.js) skalar AI:ns expansion, erövrare vilar
(`world.rest`), och stater i kallt krig rustar hellre än anfaller. Spelarens färg ligger i
`state.solo.color` (`soloColor()`/`soloInk()`/`puppetColor()`); globe.js gör gråskalor ljusa
(`ownerFill`) och ger mörka riken ljus kant (`ownerEdge`).

**Spela med kompisar (V5.9):** tre lägen — `solo`, `tv` (värd som äger världen) och `player`.
SKAPA RUM (`createRoom`) startar värden i en dold iframe `?server=1&name=…` (TV-logiken,
`SERVER`-flaggan, `globe.sleeping` = ingen ritning) som postar rumskoden till sidan, som
sedan går med som vanlig `player` (`state.hosting`). Kompisar går med på koden (`#join`) eller
`?room=KOD`. Färg i ett rum = värdens `player.color` (meddelandet `color`). Värdrummet sparas i
`imperium.room` (`ROOM_KEY`, menyn: FORTSÄTT RUMMET), solo/TV som egna partier i `saves.js` (V5.18, se Sparade spel).

**Tron och namnet (V5.12):** fliken LANDET i NATION. `state.solo.faith` = { rel (statens tro), by: {cid: [[tro, andel]]} omvändelsesteg, chaos 0..1 } — `tickFaith` omvänder dagligen och ger incidenter; kaoset går in som egen källa `faith` i `computeStats` och via `setFaith` i statistiken. `religionFor(hemland)` följer statens tro. `state.solo.ident` = { off, short, code, cover, word, emblem, holder, renamed, day } — namnet byts EN gång; kortnamnet skrivs in i `globe.getCountry(cid).name` (`setCountryName`, originalet i `name0`) så det syns överallt. I rum skickas det som `realm` i `nation`-meddelandet (och `rename`), värden lägger det på `player.realm` och alla kör `applyIdent()` i `applyState`.

**Inga gränser (V5.15):** pengar, forskningspoäng, politisk makt och rekryter per dag räknas på `stats.X.raw` (tickDay) — oändlig forskning ger oändlig avkastning. Forskningspoäng = 1 + raw research × 0,08 + rikets verkliga FoU (`s.rdNow`, % av BNP ur `tickIndLag`) × `moneyPerDay()` × 3 + byggnader (`researchIncome`). Flera projekt samtidigt (`researchSlots`: ett till per 80 research), takten `researchSpeed`, en gren en nivå i taget och nivåer väntar på sina förkunskaper (`activeResearch`), slumpade genombrott/bakslag. Förbanden: `battleBoost().up` = `unitUpgrades` — battleA.js läser hälsa (dämpar skadan, `_soak`), räckvidd (`rangeOf`, motanfall bara inom räckvidd), rörlighet och läkning (`_heal` vid varje turstart); `autoResolve` tar boostarna som valfria argument.

**Händelserna (V5.15):** `nextEventGap()` lottar avståndet (ibland tätt, ibland långt), vikterna skakas om vid varje dragning, `eventInstance()` fyller i platshållarna ({rike} {granne} {land} {stad} {huvudstad}, versaler i titlar) och skalar pengarna efter rikets dagsinkomst. Val kan ha `risk` (utfallet lottas och visas i samma ruta) och `next` (följdhändelse om 10–45 dagar i `s.eventQueue`, sparas). `chain: true` = lottas aldrig, kommer bara via next; `rare: true` = väger en fjärdedel.

**Verkligheten (V5.16, `realism.js`):** saker tar tid.
- **Tröghet:** varje statistikmått glider mot sitt mål i verklig takt (`lagStep`: halveringstid i spelår + ibland ett tak per år, `SPEED`/`GROUP_HL`). Ett nytt parti börjar i verkligheten (`indLag` = 0), inte vid målet. Invandrarandelen kan inte växa fortare än nettoinvandringen (`migrantCap`). Härledda mått (BNP, demokratiindex, skuld i dollar) räknas om efter trögheten med `refreshDerived` (statistics.js), och de står i `NO_LAG`.
- **Lagar och ideologi glider in:** nationsvärdenas lag- och ideologikällor är `s.lawFx`/`s.ideoFx` (`tickPolicyPhase`, ungefär en månad). Målet visas med pilar i ÖVERSIKT (`policyGoalStats`).
- **Underskott:** `s.res.money` får gå under noll. `creditLine()` = min(bankens lånetak, ett halvårs inkomster), och bara när Income ≥ `DEFICIT_FLOOR` (-70). Alla köp går via `canAfford`/`spendable`, och händelserna läser `c.spend`. Underskottet kostar ränta (bankens + 2 %) och räknas in i kreditbetyget. Går det förbi krediten blir varje månad en missad betalning. En lag som pressar Income under -70 stoppas när kassan är under noll.
- **Missnöje:** `s.griev` = {slag: 0–100}, `GRIEV_KINDS`. Varje lagändring betygsätts (`lawPopularity`/`grievFromChange`) och loggas i `s.lawLog` (`noteLawChange` — anropa den vid VARJE lagändring). Underskott, kris och invandring som går fortare än integrationen fyller på (`tickGriev`). Missnöjet blir egen källa `protest` i `computeStats` (`protestMods`).
- **Demokratiindex:** EIU 2024 (`democracy-data.js`, 167 länder). Övriga skattas ur Världsbankens styrningsmått (`DEMO_FIT`). Fem delindex (`DEMO_SUBS`) som lagarna drar mot nivåer med operatorn `['~', nivå, styrka]` (`LAW_EFFECTS_516`).
- **Statistiken:** 391 mått i 19 grupper, varav 75 nya: DEMOKRATI & STYRE, STATSFINANSER, MIGRATION & INTEGRATION, VARDAG & PLÅNBOK, plus hälsa, skola och el. Verkliga tabeller ligger i `T516`, modellerna i `model516`.
- Nya fält i `state.solo`: lawFx, ideoFx, griev, lawLog, indHist (bilder var 30:e dag för `c.trend`).

**Ytterligheter (V5.17, `realism.js` + `laws511/part12–17.js`):** varje lag har ett ✨ och ett 💀 val, och det finns åtta nya lagar.
- **✨ Utopi** (`option.utopia`, `option.sting`): `mods` är lockelsen. Från dag `STING_START` (20) efter att lagen antogs växer stinget linjärt till fullt efter `STING_DAYS` (220) dagar till, och samtidigt halveras lockelsens positiva delar (`utopiaFx`). Det blir en egen källa `utopia` i `computeStats` (`utopiaMods`). Missnöjet växer och spelaren varnas i tre steg (`tickExtremes`).
- **💀 Brutalt** (`option.brutal`, `option.shame`): omvärlden fördömer valet. När lagen antas sjunker relationerna (`noteLawChange`), och så länge den gäller drar `naturalRelTo` ner det naturliga läget med `shame × shameWeight(auth)` (fria länder mest). Det leder till sanktioner via `worldSanction`. Folket glömmer inte: missnöjet fylls på i `tickExtremes`.
- **Partiets linje** (`preferredIndex`) och harmonins tolerans räknas bara bland de vanliga valen (`plainOptions`). Grannregeln i ideologies.js hoppar över ✨/💀-val. Ytterligheterna är alltid spelarens eget val.
- `s.lawSince` = {lag: dag} och sätts av `noteLawChange`. `s.utopiaWarned` håller reda på varningsstegen. Båda sparas.
- **Händelserna** (`events/ytterligheter.js`, prefix `yt_`): villkoren `c.utopias`, `c.utopiaCrack`, `c.utopiaAge`, `c.brutals`, `c.brutalAge` och `c.shame`; platshållarna `{utopi}`, `{utopilag}`, `{brutal}` och `{brutallag}`; valet `undo: 'utopi' | 'brutal'` (`undoExtreme`).

**Byggboom (V5.17, `buildings.js`):**
- Städerna har 45 platser (`CITY_SLOTS`, 15 före V5.23, 30 före V5.24), och stadspanelen visar ALLA städer (`cityPanelCities`). Spelaren bockar för städer och bygger i alla på en gång (`buildChooser` och `buildTargets`).
- Stadsbyggnaderna byggs parallellt, förbanden ett i taget.
- Nya fält:
  - `stats` ger nationsvärden efter täckning, alltså andelen av rikets folk som bor i en stad med byggnaden (`buildingCover` → `coverageMods`, källan `buildings`).
  - `drift` är driften i % av rikets dagsinkomst vid full täckning, och `driftFix` är % per byggnad.
  - `perCountry` begränsar hur många som får byggas i ett land, och `needs` anger råvaror som krävs.
- Avkastningen (`daily`) är full i varje stad sedan V5.23 (`yieldWeight` = 1; förut avtog den efter 14 städer per sort). Pengarna växer med landets `countryGrowth`, och driften stannar på `DRIFT_MAX` (40 %) av inkomsten.
- Infrastruktur och stadsnivå har ingen kö-gräns. Varje land och slag bygger sitt första steg parallellt (`queueDev(cid, kind, steg)`, `devPlan`).

**Sparade spel (V5.18, `saves.js`):** varje parti har en egen sparplats som aldrig försvinner av sig själv.
- IndexedDB `imperium-saves`: `meta` är listan menyn visar och `data` är partiet som JSON-text. Går IndexedDB inte att öppna används localStorage (`imperium.saves.meta`, `imperium.save.<id>`). `persist()` ber webbläsaren att aldrig rensa.
- `gamePayload()` bygger partiet. `saveGame()` skriver det och returnerar ett löfte, var 8:e sekund, när fliken göms och från panelen. `saveMeta()` är det menyn visar. Sparplatsen är `state.solo.saveId` (TV: `state.tvSaveId`), och ett eget namn ligger i `saveName`.
- Menyn har FORTSÄTT (det senaste partiet) och 💾 SPARADE SPEL (`#saves`, `renderSavesPanel`): spela, byt namn, kopiera, ladda ner som fil, ta bort (två klick) och ladda upp. I spelet finns 💾 i resursraden med SPARA NU, SPARA SOM NYTT PARTI och NYTT PARTI.
- Byter man parti mitt i ett annat sparas det först, och sidan laddas om (`reloadInto(id)`, sessionStorage `imperium.load`, `'new'` = nytt parti). Två världar blandas aldrig.
- Det gamla enda sparet `imperium.game` (glömdes efter ett dygn) flyttas in en gång (`migrateLegacySave`). `imperium.room` och sessionen i spelarläget har inte heller någon tidsgräns längre.

**Lag och ordning (V5.18):** brottsstatistiken på riktigt.
- 19 nya mått i statistics.js: skjutningar, sprängningar, knivbrott, gängmord, narkotikabruk, narkotikadöd, dataintrång, utpressningsattacker, bedrägerier mot äldre, välfärdsfusk, arbetslivskriminalitet, mörkertal, uppklarade mord, strafftid, rymningar och väktare. Därtill summorna `crimetotal`, `crimecount` och `convicted`, som räknas i `refreshDerived` och står i `NO_LAG`. Verkliga tal ligger i `T518` och de gamla lagarnas effekter på måtten i `LAW_EFFECTS_518`.
- **Brotten följer sina orsaker** (`followers`): arbetslöshet, klyftor, utanförskap, fattigdom, alkohol, droger, polis, uppklaring och fångar, i tre familjer (`CRIME_PROP`, `CRIME_VIOL`, `CRIME_ORG`). Skjutningar och sprängningar följer gängen, och tryggheten och polisförtroendet följer brottsligheten. Kvoterna kläms (ungefär 0,6–1,8), eftersom lagarna redan har direkta effekter på brotten. Annars räknas samma sak två gånger: polisen avskaffad gav 3,4 gånger mer brott innan.
- Missnöjet `trygghet` (🚨 TRYGGHETEN) växer när brottsligheten stiger (`crimeRise()` = nu delat med start) eller när tryggheten är låg. `tickCrime` sköter `s.crimeStart`, `s.crimeHist` (en punkt var 30:e dag) och `s.crimeNews` (brottskrönikan), och alla tre sparas.
- Fliken BROTT (`renderCrimeTab`) visar översikten, kurvan, brotten per familj mot världens medianland (`worldMedian`), rättskedjan, orsakerna, lagarna som höjer eller sänker brotten (`crimeLaws`), städerna (`crimeCities`, där polisstation och övervakningscentral sänker) och krönikan.
- Händelserna ligger i `events/brott.js` (prefix `br_`) och har villkoret `c.crimeRise`. Brotten kan chockas (`SHOCKS`).
- 40 nya lagar finns i `laws511/part18–22.js`: brott och rätt, ekonomi och arbete, samhälle och vardag, stat och makt, försvar och framtid. LAGAR har en sökruta (`lawQuery`).

**Buffar och debuffar (V5.19, `tuning.js`):** Henry pekar ut val och ideologier som ska bli starkare eller svagare.
- Nivåerna: `buff2` (↑↑), `buff` (↑), `debuff` (↓) och `debuff2` (↓↓). Alla ✨ får `utopia` och alla 💀 får `brutal`. Varje nivå har `good` och `bad`, som är faktorer på nationsvärdena som är bra eller dåliga för landet (`inverted` räknas baklänges, invandringen skalas aldrig, tak ±60). Den har också `speed` (genomslaget) och `cost` (⚖️-priset). Utopinivån har dessutom `stingStart`/`stingDays`/`honeyFade` (spricker senare och långsammare, `stingFactor(age, o)` i realism.js).
- Valet behåller originalet i `mods0` och får `tune`. `check-laws.mjs` granskar ✨/💀-reglerna mot `mods0` och lagret för sig.
- Statistiken: `'+'` och `'*'` skalas åt det håll som är bra eller dåligt för måttet (`better`). `'~'`, `'='` och `'%pop'` lämnas som de är.
- **Genomslaget per lag:** `s.lawFxBy` = {lag: {värde: nu}} glider i det nya valets takt (`tickPolicyPhase`). `s.lawFx` är summan, som allt annat läser. Äldre partier byggs om av `lawFxByOf` (skillnaden ligger i `_rest`). Ideologin glider i `ideoTune(nation).speed`.
- Priserna: lagbyte × `o.tune.cost`, `ideologyCost(id)` och `doctrineCost(id, did)`. Knapparna får ↑/↓ sist (klasserna `tbuff`/`tdebuff`), och `tuneNote(t)` är raden i förhandsrutan.
- Market (startläget i economic_system) har egna effekter sedan V5.19. Fascism och nationalsocialism får välja 💀 Extreme Totalitarianism (`xtotal`).

**Utopier och revolutioner (V5.20, `tuning.js` + `realism.js`):** Henry: en utopi är "det bästa av det bästa", 5–20 gånger starkare än en vanlig lag, och brutala lagar är revolutionerande.
- **Kraften** räknas per lag (`powerOf`): målet är tio gånger lagens typiska vanliga val (medianen) och minst två och en halv gånger det starkaste buffade valet. Skalan `F` på det som skrevs hålls inom 2,5–12. `o.tune.power` är det spelaren ser: gånger ett vanligt val (10–35). Taket per nationsvärde är `POWER.cap` (220). Utopins stinget skalas lika mycket (`sting0` = som det skrevs). De brutala valens kostnader växer med `F × 0,45`.
- **💀 sprider sig:** nationsvärden och statistikmått som valet inte redan rör läggs till efter lagens slag (`LAW_KIND`) innan kraften skalas. `o.ripple` listar dem. Statistiken: ✨ det bra och 💀 allt `'+'` ×5, `'*'` upphöjt till 4, `'~'` drar 2,5 gånger hårdare.
- **Takten:** `TIERS.*.indSpeed` gör måtten som valet rör snabbare (`indBoost` → `lagStep(…, boost)`): ↑↑ 4, ✨ 3, 💀 30. Driver en lag ned invandrarandelen (boost > 1,5) gäller inte flödestaket, och befolkningen krymper lika mycket (`s.expelled`). Expulsion Acts: 21 % → 4 % på 60 dagar.
- **Sprickan är en risk:** `crackChance(ålder, val, nationsvärden, antal)` per månad (5 % från dag 50, +1 procentenhet i månaden, högst 25 %). Stabilitet sänker risken, och oro, korruption och fler utopier höjer den. `tickExtremes` slår var tionde dag och sätter `s.crackAt[lag]`, och sedan växer sprickan över `stingDays` (240). Partier från före 5.20 får `crackAt` av `migrateCrack`.
- **Demokratiindexet** har Henrys skala i elva steg (`REGIMES` i realism.js, `regime` = steget 0–10): 10 utopisk, 9–10 full, 8–9 stark, 7–8 begränsad, 6–7 svag demokrati, 4–6 hybridregim, 3–4 auktoritär, 2–3 mycket auktoritär, 1–2 totalitär och 0–1 mycket totalitär regim.

**Medierna (V5.20, `media.js`, fliken MEDIA):** `state.solo.media` skapas av `mediaState()` (kanalerna efter presslagens nivå) och `state.solo.news` är rubrikerna.
- **Public service** (`m.ps`): namn, budget 0–4 (drift i % av dagsinkomsten), styrning 0 fristående … 3 propaganda (presslagen sätter `minPress`/`maxPress`), finansiering och högst tre inriktningar.
- **Kanalerna** har ägare (`OWNERS`), lutning (`LEANS`, axlar som ideologierna), räckvidd, förtroende och status on/censored. Hållningen mot regeringen (`stanceOf`, i main.js importerad som `mediaStance` — `stanceOf` finns redan i stance.js) ger tonen i rubrikerna. Spelaren kan stödja, censurera, stänga, köpa upp, sälja, starta statskanaler och bevilja ansökningar (`m.apps`). Fri press (nivå 4) beviljar själv efter 30 dagar och tål ingen censur. Nivå 0 censurerar alla privata kanaler.
- **Effekter:** egen källa `media` i `computeStats` (`mediaSourceMods`). `m.fx` glider mot `mediaIndTargets` och läggs på pressfrihet, regeringsförtroende och demokratins delar i `applyGameToIndicators`. Statistikgruppen MEDIER har sju härledda mått (ditt rike ur fliken, övriga skattas ur pressfriheten i `refreshDerived`).
- **Nyheterna:** `newsFor(ämne, vars)` låter 1–3 kanaler skriva varsin rubrik i sin ton (lagar, händelser, krig, val, forskning, ideologi, bankrutt, flagga, namnbyte …). `tickMedia` lägger till vardagsnyheter och månadens läge, och nyhetsbandet `#newsticker` (`renderTicker`, 📺 i resursraden) visar de senaste.
- **Händelserna** (`events/medier.js`, `md_`, 96 st): villkoren `c.media.*`, platshållarna `{kanal}`/`{ps}` och valen `kanal`, `nykanal` och `fortroende` (`applyMediaChoice`).

**Flaggor, pass och symboler (V5.20, fliken LANDET):** samma designfönster `#designer` i tre lägen (`openDesigner('flag'|'pass'|'symbols')`).
- **Flaggan:** `s.flag = { type: 'custom', spec }`. `myFlag()` ger `{ custom: spec }`, och `flagHtml` (blocs.js) ritar den som SVG. `syncFlagVisuals` sätter den på NATION-rubriken och arméernas banér (`globe.setCustomFlag(a2, url)`). I rum skickas den som `flagSpec` i `nation`-meddelandet och syns i landsfakta för den spelarens länder.
- **Passet och symbolerna:** `s.symbols = { pass, arms, motto, anthem, natday {m}, animal, currency, capital, title }`. `passData()` slår ihop namnet (`s.ident`), designen och symbolerna. Visumsidan visar `passportPower()`: länder utan visum ur relationer, allianser, block, demokrati, välstånd, visumlagen, sanktioner och brutala lagar, jämfört med världens pass. Huvudstadens nya namn läggs på kartan (`applyCapitalName`). Nationaldagen (`tickNatDay`) firas första dagen i månaden varje spelår.

**Myndigheterna (V5.21, `agencies.js`, fliken MYNDIGHETER):** Henry: "minst 10 för varje land, som du själv bestämmer budgeten för och dess namn och logga … ta de som finns IRL … översätt till svenska … men ha kvar landets riktiga myndighet".
- `state.solo.agencies = { list, fx, mul, seq }` skapas av `agencyState()` ur hemlandets rad i agencies-data.js (`initAgencies`). Saknas landet byggs tio av slagen med `base`-namnen ("ANTARKTIS SKATTEMYNDIGHET"). En myndighet är `{ id, k, n, orig, sv, t, a, x, lvl, skill, logo, own, founded }`: id `a<i>` = rad i i datan (`originalLogo` läser den), `n<i>` = egen.
- **Budgeten** (7 steg): NORMAL finns redan i statsbudgeten, så den kostar inget extra och gör inget. Mer kostar `drift × (f − 1)` % av dagsinkomsten och ger `mods × g` (+ `big`). Mindre sparar och ger `cut` (vad som händer per steg nedskärning). Skatteverket och tullen tar in pengar (`rev`/`cutRev`) — ett nedlagt skatteverk kostar ~38 % av inkomsten. Två av samma slag räknas 1 + 0,6 + 0,4 + 0,25. Egna myndigheter kostar hela budgeten och ger bara plus (`BUDGETS[].own`). Generaldirektören (`skill` 1–5, `newBoss` 6 ⚖️, slumpad) gör plus 0,7–1,3 gånger så verksamt. Lägga ner 8 ⚖️, öppna igen 10, byta namn 2, grunda 20 ⚖️ + pengar. Nedskärningar i välfärd, trygghet och frihet ger missnöje (`KINDS.*.griev`).
- **Effekter:** egen källa `agencies` i `computeStats` (`agencySourceMods`). `tickAgencies` drar kostnaden (inte avrundad — en myndighet kostar ofta under 1 💰 om dagen) och låter `s.agencies.fx` (plus) och `.mul` (gånger) glida mot `agencyIndTargets`. De läggs på i `applyGameToIndicators`. Statistikgruppen MYNDIGHETER har fyra mått (övriga länder skattas i `refreshDerived` om inte `out._myn`).
- **Namn och logga:** `renameAgency` (`orig` behålls och visas som TIDIGARE). Loggan ritas i `#designer` i läget `'logo'` (`openDesigner('logo', id)`, `#dzReal` = ORIGINALLOGGAN). Landets riktiga namn visas med `t` (latinska bokstäver) och `sv` (PÅ SVENSKA), utom i Sverige. Annan skrift än latinsk ritas i reservfonten (`.agn`).
- **Nyheterna:** ämnena `agency_boost/cut/close/reopen/new/boss` i media-news.js med `{myndighet}`, `{slag}` och `{nivå}`.
- **Händelserna** (`events/myndigheter.js`, `myn_`, 47 st): fältet `myn: '<slag>' | 'any'` väljer myndigheten (`agencyEventVars`), platshållarna `{myndighet}`/`{slag}`, villkoren `c.myn.*` (`kinds.<slag>` = budgetnivån för den första av slaget, −1 = ingen) och valen `mynBudget ±N`, `mynChef`, `mynSkill ±N` och `mynStang` (`applyAgencyChoice`).
- Ny myndighet i datan: en rad `[slag, namn, svenska, förkortning, bild, färg1, färg2, stil?, latinska?, påhittad?]`, och `node tools/check-agencies.mjs` ska ge 0 fel.

**Stoltheten (V5.22, `identity.js` + `identity-data.js`, fliken LANDET med underflikar):** Carl: «grejer man kan göra med flaggan, passet alltså symboler och allt möjligt … gör spelet mycket realistiskt».
- **Verkligheten** (`identity-data.js`, `IDENTITY[cid] = [sång, år, text?, valspråk, nationaldag [m,d], flaggans år, djur, helgdagar, beskickningar, visumfria, stolthet]`): Wikipedia, python-holidays 2025, Lowy Global Diplomacy Index 2024, Henley Passport Index jan 2025, World Values Survey (andel «mycket stolta»). Läses in med dynamisk `import()` (`setIdentityData`). `tools/check-identity.mjs` kontrollerar den; `.idndata/build.py` (lokalt, inte i git) bygger om den. Ett nytt parti fyller i landets riktiga sång, valspråk, nationaldag och djur (`fillRealSymbols`).
- **Tillståndet** `state.solo.identity` (`idnState`/`idnSeed`): stolthet (`pride`/`pride0`), flaggans kännedom (`recog`), flagglag, sångregel, flaggan i ockuperade länder, folkomröstning (`ref`), passet (`pass`: avgift, säkerhet, gyllene pass, utresevisum, indragna pass), visum (`waive`/`recip`/`bans`/`theyBan`), ambassader (`emb`, `emb0`), helgdagar (`hol` = {named, trad}), monument (`mons`), ordnar, sedlar, frimärken, krig vunna/förlorade, statistikens `mul`. Sparas i båda payloads.
- **Flaggan:** `flagScore(spec, ctx)` = NAVA:s fem regler (enkel, mening, färger, utan sigill, egen), visas live i flaggskaparen. Byte via `proposeFlag(spec, 'decree'|'parliament'|'referendum')` → `hoistFlag`; folket är fäst vid flaggan efter ålder (`attachment`), och ett byte ger missnöjet `identitet` (nytt slag i realism.js). Folkomröstningen (`referendumYes`) säger ofta nej till att byta en gammal flagga.
- **Stoltheten** glider mot `prideTarget` (halveringstid 1,5 år) och blir källan `identity` i `computeStats` (`idnSourceMods`: stolthet, flagglag, sång, helgdagar, monument, sedlar, pass). `idnShame()` (helig flagga, tvångssång, ledarsedlar, gyllene pass, utresevisum) läggs till `brutalShame()` i `naturalRelTo`; `idnRelTo(cid)` ger ambassad/visum/inreseförbud.
- **Passet:** `passportPower()` utgår från landets Henley-värde och skalas med en mjuk summa (`soft`, sigmoid per land) mot startläget — plus säkerhet, ömsesidiga avtal, inreseförbud, EU/USA:s straff för gyllene pass. Platsen räknas som Henley (delade platser). Taket är världens starkaste +5.
- **Statistiken:** gruppen IDENTITET & SYMBOLER (12 mått, `countryIndicators` läser `realOf(cid)`), ditt rike skrivs över i `applyIdnSummary` (`out._idn`). Turism, utvandring, bedrägerier och BNP (helgdagarna, 0,1 % per dag) dras av `st.mul` (`idnIndTargets`).
- **Händelserna** (`events/identitet.js`, `idn_`): villkoren `c.idn.*` (se header i events.js och `idnCtx()`), valnyckeln `idn: { pride, recog, attach, prestige, topple, tragedy, golden: 'off', flagLaw, anthemRule, exitVisa: false, dissidentPass: false }`, platshållarna `{flagga} {monument} {orden} {ambassadland} {sang} {valuta}` (`{monument}`/`topple` kräver `c.idn.monuments`, `{orden}` `c.idn.orders`). Nyhetsrubrikerna ligger i `identity-news.js` och slås in i `HEADLINES` vid laddning.
- Testkrokar: `IMPERIUM.debug.idn.*`.

**Valen (V5.22):** `tickElections()` ersätter de gamla valen var 90:e dag. Valperiod 4 spelår (5 med `balanced`), `s.poll` = {gov, hist, terms, next, last}; stödet (`govSupportTarget`) mäts var tionde dag ur godkännande, oro, missnöje, BNP-tillväxt, arbetslöshet, inflation, regeringströtthet, stolthet och krig. Under `GOV_MAJORITY` (48 %) blir det maktskifte: -50 ⚖️, ledaren avgår och de två mest impopulära lagändringarna från mandatperioden rivs upp (`undoLaw`). NYVAL går att utlysa från ÖVERSIKT (15 ⚖️). `c.poll` finns i händelsernas villkor.

**Omvärlden (V5.22):** sanktionerna (`worldSanction`) kräver att en stor del av världsekonomin är fientlig (relation ≤ -35, ≤ -60 väger dubbelt) — förut räckte snittet av de åtta sämsta relationerna, så varje demokrati hade tullar från start. Relationerna återgår mot det naturliga läget med halveringstid ett spelår (`tickDiplomacy`), och en händelses `rel` slår 20–70 % per land och avtar mot ±100 (`worldRelChange`).

**Tillväxten (V5.23):** Carl: «när man researchar oavsett vilken level ska dess effekt inte avta … om jag research 10 levlar ska inte gdp per capitan stanna … om jag tar över ett land eller gör ett land till en lydstat ska jag gå starkt plus på det om jag researchar och investerar i landet».
- **Överskottet över 100:** nationsvärdena klipps vid ±100 (`total`), men BNP, fabriker, forskning och inkomst har `raw` utan tak. `statTotals` lägger överskottet i `T.o_gdp`, `o_factory`, `o_research` och `o_income`, och `countryIndicators` låter det driva måtten bara åt det goda hållet (`MODE_LIST[].ok`; procentmått där lågt är bra, som arbetslösheten, rörs inte). BNP per capita får det dubbelt (`OVER_BOOST`). Ekonomiforskning i Sverige: ×3,1 på nivå 10 och ×7,4 på nivå 16, och den sjunker aldrig.
- **Forskningen avtar aldrig** (research.js): en oändlig nivå ger den sista namngivna nivåns goda effekter × (1 + 0,08 n) (`ENDLESS_GROWTH`; förut en sjättedel). Namngivna nivåer som gav mindre av något gott än nivån före höjs vid laddning. Varje nivå i varje gren ger +2 BNP per capita (`TECH_SPILLOVER`), så ingen gren sänker BNP-målet.
- **Trögheten:** BNP per capita, köpkraften, BNI och produktiviteten får växa 20 % per spelår (halveringstid 1,5 år; förut 7 %) — `SPEED` i realism.js.
- **Utvecklingen** (development.js `devModsRealm`, main.js `devWeights`): hemlandet räknas fullt och varje annat land lägger till sin egen nivå efter sin tyngd jämfört med hemlandet (högst 1, lydstater ×0,5). Förut var det snittet, så ett outvecklat land drog ner riket. I statistiken får varje land sin egen nivå (`myRealmParts` → `dT`, `ownDevDelta`, `myTotalsFor`, `addStatDelta`).
- **Länderna växer** (`countryGrowth(cid)` = 1 + inkomst-raw/250 + infrastruktur × 1,2 + stadsnivå × 0,8): hemlandet, erövrade länder och lydstater. `countryYield(cid)` = grundinkomsten i integrationsfasen + tillväxten, varav 60/80/100/100 % slår igenom i ockupation/pacificering/assimilering/integrerat (`GROWTH_IN_PHASE`). Lydstatsskatten växer lika mycket. Utbyggnad i ett erövrat land snabbar på integrationen (`dailyRate({ dev })`, upp till +0,4 %/dag).
- **20 nya byggnader** (buildings.js): industripark, köpcentrum, logistikcenter, teknikpark, frihandelszon, skeppsvarv, bibliotek, yrkeshögskola, observatorium, vårdcentral, förskola, stadspark, konserthus, nöjespark, brandstation, tingsrätt, solcellspark, vattenkraftverk, oljeplattform och marinbas.
- `computeStats` räknar nu källan `identity` (V5.22 skickade in den, men den räknades aldrig).
- Testkrokar: `IMPERIUM.debug.gro.*` (`ind`, `yield`, `growth`, `conquer`, `puppet`, `invest`, `bYield`).

**Makten och följderna (V5.24):** Carl 12-05: «statistiken och även din stabilitet ska påverkas av hur mycket du har researchat … reglera många fler saker … en ideologi ska kunna vara enormt hatad … AI-länder ska kunna hålla greppet».
- **👶 BARNAFÖDANDE** (`research.js`, grenen `childbirth`): fruktsamhet, födslar, befolkningstillväxt; förkunskaper i healthcare/computing.
- **Forskningen drar statistiken direkt** (`research-effects.js`: `RESEARCH_IND`, läggs på rikets länder i statistics.js, 2,5 gånger snabbare tröghet) och **dämpar missnöjet** (unrest, safety, integration, political, corruption: mindre nytt missnöje, snabbare avklingning, svagare protestkälla, en klar nivå tar bort missnöje direkt). Raden syns under MISSNÖJE i ÖVERSIKT.
- **Skulden kommer av underskott** (bank.js `debtFlow`, main.js `s.fisc` = budgetsaldot som månadssnitt): i överskott täcks lagarnas skuldtryck och skulden amorteras (halva överskottet + ekonomibonus); i underskott växer den. Bankfliken förklarar varför.
- **💸 BUDGET** (`budget.js`, `s.budget`): inkomst-, bolags-, kapitalskatt och moms (Lafferkurva per skatt), utgifter per område i % av BNP (försvar, vård, skola, polis, välfärd, pensioner, infrastruktur, forskning, miljö, kultur, bistånd) och elva reglage (minimilön, pensionsålder, styrränta, arbetsvecka, värnplikt, invandringskvot, barnbidrag, a-kassa, alkohol/tobaksskatt, bensinskatt, tullar). Startvärdena = landets verkliga nivåer och allt räknas mot dem: en orörd budget ändrar ingenting. Åtta lagar sätter reglagens spann (`taxes`, `corporate_tax`, `retirement_age`, `workhours`, `minimum_wage`, `carbon_tax`, `military_service`, `immigration`). LÄGG FRAM BUDGETEN kostar ⚖️; källan `budget` i `computeStats`.
- **Budgeten V2 (`BUDGET_V` 2)** — Carl 12-05: «har du mega stark ekonomi ska du fortfarande klara dig även fast din budget är enorm … ännu mer val i budgeten, också byggnader du kan bygga».
  - **EKONOMINS BÄRKRAFT** (`carryOf`, `CARRY`): `budgetEcon()` (main.js) mäter nationsvärdenas raw (gdp/income/factory), ekonomiforskningen, statens dagsinkomst + byggnadernas avkastning delat med grundinkomsten (`ratio`), `bankY`, råvarorna och kreditbetyget. `s.budget.e0` = samma mätning när budgeten skapades; poängen räknas MOT den (index 100 = som vid start). `room` (0,3 % av BNP per poäng) bär utgifter och byggen över startläget utan underskott, `penRate` gör dem dyrare när ekonomin är svagare än vid start, `boost` höjer områdenas tak (högst 2,5 gånger). Bärkraften rör bara utgifter över start och ger aldrig mer än de kostar — en orörd budget ändrar fortfarande ingenting. `budgetCtx().carry` (cachad i `budgetCarry`) går in i `budgetEffects`, så `tickBudget`, sammanställningen, skuldprognosen och statistiken (revenue/tax/govspend/budgetbal) räknar lika. Sverige: ekonomiforskning nivå 3 ≈ 11 %, nivå 20 ≈ 290 % av BNP.
  - **Tio nya områden** (bostäder, jordbruksstöd, underrättelse & cyberförsvar, migration & integration, äldreomsorg, rymdprogram, digitalisering, kollektivtrafik, katastrofberedskap, idrott & folkhälsa) och **sju nya reglage** (fastighetsskatt, arvsskatt, sockerskatt, bankskatt, föräldraledighet, hyresreglering, studiemedel) med startvärden ur små tabeller per land (eller `parentalweeks`/`old`). Lagarna `inheritance_tax`, `parental_leave` och `housing` sätter ramen. `cleanBudget` fyller i nya poster i gamla partier.
  - **STATLIGA BYGGPROJEKT** (`PROJECTS`, 14 st): kostnad i % av BNP dras dag för dag under byggtiden (`projectRate`), krav på forskning (`needs`) eller lag (`notLaw`), ⚖️ för att starta (`projectPp`), bestående effekter + drift när de är klara (`projectEffect`), står still utan pengar och kredit (`projectTick`). Tillståndet är `s.budget.proj` = {id: {day, prog, done, stall}} och sparas med budgeten.
  - **Budgeten V3 (`BUDGET_V` 3, V5.28, `budget-data.js` slås in i AREAS/REGS/PROJECTS/LAW_RANGE)** — Carl 12-08: «utveckla budgeten enormt mycket». 13 nya områden (34), 13 nya reglage (31, bl.a. arbetsgivaravgift, koldioxidskatt i $/ton, karensdagar, ROT/RUT, trängselskatt, flygskatt), 14 nya byggprojekt (28). BUDGETPROPOSITIONEN (sektorer, investeringsandel, största ändringar) och BUDGETREGELN: lagen `debt_brake` sätter regeln, saldot mot startläget under samma regel; att gå under målet kostar stabilitet, betyg, förtroende och missnöje `ekonomi` (gyllene regeln räknar inte investeringar). En orörd budget är fortfarande helt neutral; `cleanBudget` uppgraderar v2.
  - Testkrokar: `__imperium.budget.carry()`, `.budgetEcon()`, `.effects(cur)`, `.startProject(id)`, `.cancelProject(id)`, `.projects`.
- **Brotten** (`crime2.js`, `events/brott2.js` prefix `br2_`): 35 nya mått, tre nya familjer, 60 lagar som rör dem, nya sektioner i BROTT (per 100 000, snabbast stigande/sjunkande, uppklaring per brott). 24 nya räknas i crimetotal/crimecount/convicted, resten överlappar gamla mått.
- **Migrationen på riktigt** (`LAW_EFFECTS_524` sist i statistics.js): gränslagarna sätter inflödet direkt och nettot/utvandringen följer. Utvisningarna tar andra generationen också (räknas i `s.expelled`). Massdeportation: utrikes födda 21 % → 5 %, andra generationen 10,7 → 3,4 %, invandrare 91 000 → 2 500/år på 60 dagar; Expulsion Acts 21 → 0,8 % och 10,7 → 0,3 %. `lawMovedIds` låter följdmåtten gå i lagens takt. Förhandsrutan visar lagens egna mått först och hur många som tvingas lämna landet.
- **Migrationen V2 (V5.28, `statistics-mig.js`)** — Carl 12-08: «utveckla invandringsstatistiken ännu mer». 19 nya mått i MIGRATION & INTEGRATION (arbetskrafts-/anhöriginvandring, utrikes födda män/kvinnor i arbete, år till första jobbet, språk, medborgarskap, dubbelt medborgarskap, vill ha mindre invandring, återvandring, pengar hem, diaspora, hjärnflykt) och den nya gruppen ASYL & GRÄNS 🛃 (`asy`: beviljad asyl, avslag, handläggningstid, väntande ärenden, kvotflyktingar, papperslösa, verkställda utvisningar, avvikna, frivillig återresa; `asylum` flyttad hit). Verkliga startvärden för 20–40 länder per mått, övriga skattade (~). `MIG_LAW_EFFECTS` (18 lagkategorier) läggs sist, efter 524. Nio härledda mått står i `NO_LAG`, och asyl och gräns har snabb tröghet i `SPEED` (realism.js).
- **12 nya 💀** i `laws511/part24.js` (check-laws granskar del 24).
- **45 byggplatser per stad** (`CITY_SLOTS`, förut 30) och **25 nya byggnader** (buildings.js, 85 st): luftvärnsbatteri, artilleriregemente, skyddsrum, bilfabrik, robotfabrik, kontorskvarter, tunnelbana, bioteklabb, gymnasium, universitetssjukhus (ett per land), psykiatrisk klinik, idrotts- och simhall, återvinningscentral, nationalmonument (ett per land), ungdomsgård, kasino, djurpark, underrättelsecentral (en per land), gränsstation, stadshus, gaskraftverk (kräver olja), fusionskraftverk (ett per land, energi T5), storjordbruk, stålverk (kräver järn) och pappersbruk (kräver timmer). Varje byggnad finns högst en gång per stad, så 45 av 85 måste väljas.
- **🐺 FAKTIONERNA (V5.27, köpfaktioner)**: `factions.js` har tre faktioner med `premium: true` — SKUGGKÅREN, SOLLEGIONEN, VARGHÄREN — balanserade mot de fyra fria (varje +1 i strid ≈ +0,3 i enhetspris eller några bonuspoäng). I iPhone-appen sätter `app/www-app/app.js` `window.__imperiumFactionGate = { locked(fid), open(fid, klar) }` och säljer dem (0,99 $ styck, alla tre 2,99 $, engångsköp `faktion.*`); på webben (ingen gate) visas de låsta med en hänvisning till appen. Deras 3D-soldater (`soldat_skugg/sol/varg`) kommer ur ImperiumUE `Art/blender/props/soldat_fx_<id>.py` och byts inte mot forskningens modeller (`strid3d.js` EGEN_SOLDAT). Inga runor eller andra symboler med extremistkoppling i modellerna (App Review-noterna lovar det).
- **⚖️ STRAFFEN** (`sentencing.js`, BROTT → underfliken STRAFFEN, `s.sentencing`): 19 brott (`CRIMES`) × 11 straff (`TYPES`: böter, villkorlig/fotboja, samhällstjänst, fängelse med år, utvisning, straffarbete, spöstraff, förvisning, livstid, familjestraff, dödsstraff). Startstraffen = Sverige som mall skalat efter landets fångar (`startSentence`), klämda i startlagarna; allt räknas mot dem (orört = ingen effekt). Lagarna är ramen (`frameOf`): `PUN` (punishments → längsta tid per klass, livstid, minimum), `DP` (death_penalty → vilka brott får dödsstraff, moratorium/clemency = omvandlas), `GATES` (de hårda straffen kräver egna lagar); låsta val visar «KRÄVER …». En lagändring klämmer straffen (`sentLawCheck` via `noteLawChange`, toast + logg). Verkan (`sentEffects`): avskräckning med avtagande avkastning, fångar/beläggning/strafftid, återfall efter kriminalvården (`REHAB`), takt efter rättegångarna (`TRIAL_SPEED`), kostnad per dag, källan `sentencing` i `computeStats`, `sentShame` i `naturalRelTo`. Reformen kostar ⚖️ (`sentCost`) och missnöje (`sentGriev`). Händelser `events/straff.js` (`st_`): villkoren `c.sent.*`, valet `straff: [brott|'mildast'|'hardast'|straff-id, 'skarp'|'mildra']`. Testkrokar: `window.__imperium.sentencing`.
- **⚖️ STRAFFEN V2 + 😨 RÄDSLAN (V5.28, `sentencing.js`, `SENT_V` 2)** — Carl 12-08: «har du grova straff eller dödsstraffet … ska du kunna välja vilket dödsstraff du vill ge för varje brott, om det är humant är det bättre men är det … "hell no" ska det kunna ge många händelser».
  - **Avrättningsmetoderna** (`METHODS`, 10 st): ett dödsstraff är `{ t: 'death', m }`. `hum` 4 humant … 0 «hell no», `sev` extra stränghet, `shame` × fördömandet (den grymmaste metoden styr), `cost` × kostnaden, `fear`, `tier` = dödsstraffslagens steg som krävs (`methodOk`; halshuggning/torget kräver IN USE, stening/arenan HIGHLY IN USE, «de försvinner» MAJORITY eller hemlig polis). Startmetoden per land `START_METHOD`. Fliken visar en andra rullista (`.stmeth`) när straffet är döden.
  - **Rädslan** (`fearOf`, `fearFx`): avrättningarnas metoder, familjestraff, läger, prygel och skamstraff, vägt efter hur vanligt brottet är → 0–100. Allt räknas mot startläget (`fear0`); rädslan över start sänker frihet, livskvalitet, forskning, BNP, turister, lycka och konsumtion, höjer utvandringen, kväser protesterna och oron (men över ~45 blir landet skört: oro och stabilitet slår tillbaka). `st.fear` glider (upp ~en månad, ned långsammare), `st.fearX` = chocker från händelserna. Nyhetsbandet får rader ur `radsla-news.js` (`tickFear`: FEAR_NEWS per nivå, THAW_NEWS när den sjunker).
  - **Fem nya straff** (husarrest, skamstraff på torget, rättspsykiatrisk vård, konfiskering av allt, omskolningsläger — de tre hårda bakom `GATES`) och **åtta nya brott** (databrott, stalking, brott mot barn, djurplågeri, miljöbrott, smuggling, upplopp, majestätsbrott; 27 totalt). `cleanSentencing` fyller i nya brott och metoder i gamla partier.
  - Händelser `events/radsla.js` (`rd_`): `c.sent.fear/fear0/fearD/hellno/humane/public/secret`, valen `metod: 'human' | 'grym'` (`stepMethod`) och `radsla: ±N`.
- **⚖️ STRAFFEN V3 (V5.31, `sentencing.js`, `SENT_V` 3)** — Carl 12-09: «utöka straffen ännu mer, även för brott du ska sätta straff för, vilka straff du kan ge, för både dödstraffet men också annat.»
  - **43 brott i 8 grupper** (`GROUPS`: våld, stöld, organiserat, ekonomiskt, nät, trafik, natur, staten; fältet `grp`). Nya: våld i nära relationer, våld mot blåljus, snatteri, mordbrand, människohandel, bedrägeri mot äldre, penningtvätt, välfärdsbrott, arbetslivsbrott, hot på nätet, fortkörning, tjuvjakt, spioneri, valfusk, desertering, falska nyheter. Brottet kan ha `natw`/`addw` (nationsvärden/mått vid fördubblad brottslighet) och `sevw` (per stränghetssteg). **`on`/`onWhy` (`crimeOn`)**: narkotikainnehav finns inte när drogerna är lagliga, valfusk inte utan val, falska nyheter bara under ofria yttrande-/presslagar eller demokratiindex ≤ 4. Ett brott som inte finns (`fr.off`) räknas som startläget och raden är grå.
  - **25 straffarter** (`TYPES`): nya varning, höga böter efter inkomst, fotboja, ungdomsvård, behandling, offentlig skamlista, indragna medborgerliga rättigheter, utvisning utan fängelse (`banish`), arbetsläger (`camp`). Nya fält: `maxCls` (högsta brottsklass, t.ex. varning bara lindriga), `care` (vårdkostnad), `rev` (bötesintäkt), `rec` (återfall), `civ` (fri- och rättigheter → `add.demo_civ`), `mulAll` (andelen domar), `reg: {demo, auth}` = **REGIMEN**: straffet går bara om demokratiindex ≤ `demo` ELLER ideologins auktoritära axel ≥ `auth` (`regOk`/`regWhy`; rättigheter 8,5/45, skamstraff/straffarbete/spö/förvisning 6,5/55, läger/omskolning 4/70, familjestraff 3/75). Ingen tortyr finns som straff.
  - **13 avrättningsmetoder**: nya dödsdom med två års uppskov (`reprieve`, humanast), fältståndsrätt (`fieldcourt`, kräver snabba/militära rättegångar) och massavrättningar (`mass`, hell no, REGIMEN 3/80). De grymma metoderna har REGIMEN 5/60.
  - **Styret**: `ctx.demo` = demokratiindexet, cachat i `st.demo` och uppdaterat var tionde dag i `tickSentencing` (+ `sentLawCheck('regim')`, toast «STYRET HAR ÄNDRATS»). Läses inte direkt ur `myIndicators` (rekursion via `sentFx`). `frameOf` memoiseras på lagarna + demo + auth + migranter — ramobjekten delas och får aldrig ändras.
  - **Kostnaden** (`tot.money` = fängelse/vård/böter) och fliken: rutorna STRAFFEN KOSTAR, STYRET och STRAFFARTERNA, brotten under grupprubriker, och avsnittet «STRAFFARTERNA — VAD DU KAN DÖMA UT» med varje straffarts lås och följder.
  - **Domsrubriker**: `radsla-news.js` `VERDICT_NEWS` (en lista per straffart + `death_hell`/`death_human`, `{brott}` fylls av `pickVerdict`), var nionde dag med 50 % chans i nyhetsbandet (`topic: 'verdict'`).
  - **Händelser `events/straff3.js` (`st3_`, 44 st)**: nya villkor `c.sent.<straffart>` för alla 25, `camps`, `soft`/`softUp`, `polHarsh`, `reprieve`/`mass`/`fieldcourt`, `fakeOn`, `offCrimes`, `careDay`/`revDay`. Nytt val **`straffTyp: [mål, straffart]`** (`typeChoice`): mål = brott, 'mildast', 'hardast', 'fangelse' (brottet som fyller cellerna mest) eller en straffart; går straffarten inte under lagarna visar valet 🔒 och inget ändras. Ett straffart-mål kräver att `when` frågar `c.sent.<straffart>` (check-events). Många val har `demo: [lo, hi]`.
  - **Gamla partier**: `cleanSentencing` fyller i nya brott, metoder och `st.demo` (5 tills första kollen).
- **🪖 FÖRBANDEN (V5.29, `unittypes.js`)** — Carl 12-08: «lätt mekaniserat blir ett eget förband, och helikopter och jaktplan blir två olika förband med egna priser och styrkor». Fem typer i stället för tre: INF, MEK (lätt mekaniserat), TANK, HELI (helikopter), JAKT (stridsflygplan). FLYG finns inte längre.
  - `unittypes.js` (importerar inget): `UNIT_ORDER`, `isAir`, `normType` (FLYG→JAKT), `UNIT_W` (styrkevärde), `compText` (🪖🚙🛡️🚁✈️-raden), `splitTypes` och `migrateUnits`.
  - **Bonusar:** forskningens `combat`/`unit` skrivs fortfarande med INF/TANK/FLYG och delas upp vid laddning (`splitTypes` i research.js): TANK gäller också MEK, FLYG gäller både HELI och JAKT. Vill en nivå ge en ny typ något eget: skriv nyckeln (MEK/HELI/JAKT) direkt.
  - **Fraktionerna** (`factions.js`) har egna namn, `combat` och `cost` för alla fem typer.
  - **Skadetabellen** (`DMG` i units.js) är sten–sax–påse: MEK slår infanteri och biter på helikoptrar, helikoptrar slår allt på marken, jaktplan har luftherravälde.
  - **Bygget** (`UNIT_BUILD`): MEK på kasernen utan forskning (järn), HELI och JAKT på flygbasen efter Air T1 (JAKT kräver också guld).
  - **Gamla sparfiler:** `migrateUnits` i `resumeGame` och `restoreSession` gör FLYG till JAKT. `UNIT_TYPES.FLYG` och `DMG.FLYG` finns kvar som alias.
  - **Striderna:** `isAir` i battleA/battleB. MEK tar sig över berg (kostnad 3), och Kenney-kolumnerna är MEK 7 och HELI 11. Pixelsprites för MEK och HELI finns i `drawUnit`.
- **🗺️ SLAGFÄLTEN (V5.30, `battlemaps.js`)** — Carl 12-09: «mängder av olika kartor baserat på vilken miljö man fightas … bonusar om vi är på kullar … nya biomer, modeller för allt, man ska kunna fighta i stora städer».
  - **Terrängkoderna** (0–6 betyder samma sak som förut): 0 slätt, 1 skog, 2 berg, 3 väg, 4 vatten, 5 bro, 6 stad, **7 KULLE** (försvar +1, höjdfördel: markförband på en kulle gör ×1,25 skada mot mål som inte står på en kulle, `HILL_BONUS`), **8 TRÄSK** (försvar −1, infanteri 2, MEK 3, TANK kommer inte fram), **9 RUIN** (+2, fordon 2), **10 IS** (infanteri och MEK 1, TANK kommer inte fram), **11 HÖGHUS** (+3, bara infanteri; infanteri som skjuter därifrån ×1,15, `TOWER_BONUS`), **12 TORG/PARK** (som slätt). Kullen kostar fordon 2 och infanteri 1,5; flyget bryr sig inte om terrängen. Allt står i `DEF_BONUS`, `TERR_NAME`, `moveCost`, `canStand`, `edgeMul` (skadefaktorn, 4:e argumentet till `attackDamage`) och `coverOf` (AI:ns skydd).
  - **Kartmallarna** (`MALLAR`, `genBattleMap(biom, seed, urban, mall)`): fyra per biom × åtta biomer (GRAS, SNO, OKEN, DJUNGEL och de nya SAVANN, TAIGA, HOGLAND, STEPP) + tre stadsmallar (`URBAN`: STADSKÄRNAN, FÖRORTEN, DEN SÖNDERBOMBADE STADEN). Varje karta kontrolleras (`checkMap`): minst `MIN_PLATS` (18) rutor där en TANK kan stå i de fyra yttersta kolumnerna per sida, och fordonen och fotfolket hänger ihop; annars nästa variant, nästa mall, sist det öppna fältet. Samma seed ger exakt samma karta.
  - **Biomerna** (`biomeFor` i units.js): lat > 66 SNO, > 55 TAIGA, Afrikas savannbälte SAVANN, < 16 DJUNGEL, olja och < 38 OKEN, 40–55° N och 30–120° Ö STEPP, annars GRAS; `BIOME_OVERRIDE` för undantagen (HOGLAND: Nepal, Bhutan, Schweiz, Anderna, Kaukasus …). Färgerna i `BIOMES`, `BIOME_WASH` (battleA) och `BIOME_COLORS`/`BIOME_ICON` (main.js).
  - **Stadsstrid** (`battleUrban` i main.js): alltid i stadsstater (`CITY_STATES`) och små länder, annars en seedad chans på 22–34 % efter hur stora städerna är. PvP och åskådaren räknar den ur samma `seedFrom(target.id)` som kartan (samma karta hos båda); solo blandar in dagen (`soloSeed`). Kartans namn står i rubriken.
  - **AI:n** (`_aiTurn` i battleA, samma för båda sidor): flödesfält till rutorna varifrån förbandet kan skjuta, poäng för skada × terrängfaktor och dödande, och den föredrar skydd (`coverOf`). `o.quick` hoppar över pauser och klinchen (testerna).
  - **Appens 3D** (`app/www-app/taktik3d.js`): kullarna är en höjdkarta (`hojdKarta`) som förbanden går upp och ned på, träsket pölar och vass, isen blank, ruinerna och höghusen modeller som tonas bort när ett förband står i eller bakom dem. Modellerna per terräng i `TERRANG` (taktik3d.js) och per biom i `NATUR` (strid3d.js: `trad`, `buske`, `sten`, `hus`, `gras` och de valfria `klippa`, `extra`, `rand`). En ny modell måste också in i `app/tools/modeller.mjs` NATUR (kör `node app/tools/modeller.mjs`).
- **🏛️ KABINETTET (V5.28, `ministers.js`, fliken KABINETT)** — Carl 12-08: «välja minister … från alla ideologier och område, kan skapa debatt eller unrest … levla hur mycket som helst, men … ministrar kan bli korrupta, eller bli uppköpta … ålder och utbildning … ditt demokratiska index kan påverka vilka val du har».
  - 18 poster (`POSTS`, med `fields` = yrken som passar). VÄLJ MINISTER visar fem kandidater (`makeCandidates`: ideologi ur hela spannet i fria länder, partilinjen i ofria; yrke `FIELDS`, utbildning `EDU`, ålder, egenskaper `TRAITS`, talang, heder, karisma; äldre och partibroilrar börjar högre och kostar `appointCost`). NYA KANDIDATER 6 ⚖️, AVSKEDA 10 ⚖️.
  - Effekten = postens `mods` × `clashEff` (1 / 0,8 / 0,55 / 0,3) × `levelMult` × `competence` × korruption (−35 %) eller uppköpt (−25 % = sabotage). Utrikesministern ger relationer (`cabinetRelBonus` i `naturalRelTo`).
  - **Nivåerna har inget tak**: 45 xp per nivå till 10, sedan 15 % längre per nivå; ×8 på nivå 10, sedan +0,5 per nivå (`levelTitle`: … STATSBÄRARE, LEVANDE LEGEND, MYTOMSPUNNEN, ODÖDLIG, HALVGUD). Xp per dag = `xpRate` (utbildning, ålder, yrke, egenskaper). Åldern går (`ministerDay`).
  - **Twisten** (`ministerMonth`, dag 15 i varje månad): makt korrumperar (nivå, låg heder, lågt demokratiindex, korruption) och ministrar köps upp (`minBuyers`: fientliga länder, koncerner, oligarker, gäng; mer i kallt krig). Det syns inte — bara rykten med fri press (`rumorOf`) — förrän en händelse avslöjar det.
  - **Tillsättningen** (`appointReaction`): fritt land (demo ≥ 6) debatterar — godkännande, oro, och massprotester mot extremister; hybrid grälar; ofritt muttrar eliten (stabilitet).
  - Händelser `events/ministrar.js` (`min_`): fältet `min` (filter i `MIN_FILTERS`: any, low, high, corrupt, bought, clash, old, young, fresh, smart, uneducated, honest, celeb), villkoren `c.min.*` (`ministerCtx`), platshållarna `{minister} {fornamn} {post} {kopare}`, valen `minXp`, `minAvgang`, `minRen`, `minMuta`, `minHeder`, `minAvslojad`. **Alla val kan ha `demo: [lo, hi]`** — de syns bara när demokratiindexet är inom spannet (openEventDialog filtrerar; check-events kräver minst två synliga val och ett gratis för varje nivå). Rubrikerna `minister_*` ligger i `minister-news.js`.
- **👶 KABINETTET V2 (`ministers.js` MIN_V 3, `events/unga.js`)** — Carl 12-09: «väldigt unga ministrar 18–29 … kaxiga, trotsiga, lättkränkta, humöriga … blir lättare korrupta … men levlar snabbare och är mer lojala».
  - **24 poster** (nya: UNGDOMS-, KOMMUNIKATIONS-, IDROTTS-, BOSTADS-, JÄMSTÄLLDHETS- och ÄLDREMINISTER), nya yrken (influencer, idrott, student, esport), **12 nya egenskaper** (kaxig, trotsig, lättkränkt, viral, teknik, empatisk, perfekt, impulsiv, diplomatisk, nattuggla, gamer, stadig) med `vol` (humörsvängar), `loy` och `gz` (vanligare bland unga).
  - **Unga ministrar (`GENZ`)**: ≈30 % av kandidaterna 18–29 år, minst en per lista; knappen BARA UNGA KANDIDATER (kostar som NYA KANDIDATER). Xp ×2,2, nivåbonus ×1,3, talang 0,95–1,3, lojalitet 65–95, korruption ×2,5, uppköpta ×1,8, humörsvängar ×1,6 och 6 %/dag, dippar 15–40, återhämtning 2,5/dag, pinsamhet («bus») 1,2 %/dag. Märket UNG + generation (GEN Z/MILLENNIAL/GEN X/BOOMER) på kortet.
  - **Humör och lojalitet** (`m.hum`, `m.kansla`, `m.loy`): GLAD ×1,15, NÖJD 1, SUR 0,88, KRÄNKT 0,82, LEDSEN 0,78, ARG 0,72 (+oro); lojaliteten ger ×0,85–1,15 och sänker korruptionsrisken. `ministerMult` samlar allt (0 när ministern är LEDIG). `ministerMood` körs dagligen (bus-notiser + rubriker `minister_genz`/`minister_viral`).
  - **Samtalen** (`TALK`, knapparna på kortet): PEPPA och TILLRÄTTAVISA 2 ⚖️, SAMTAL 1 ⚖️ (kan avslöja korruption), GE LEDIGT 10 dagar (45 dagars spärr). Spärr 12 dagar per minister.
  - **95 händelser** `ung_` i `events/unga.js` (86 dragna + 9 kedjor), plus `maybeYouthEvent` i main.js (0,8 %/dag per ung minister, högst 4 %). Nya filter i `MIN_FILTERS`: genz, ungsur, ungglad, ungkorrupt, ungtrogen, glad, sur, krankt, arg, ledsen, trogen, illojal, viral, ledig. Nya valnycklar: `minHumor` ±60 (+`minKansla`), `minLojal` ±40, `minKorr` ±60, `minLedig` 1–60. **Val kan ha `ideo: [...]`** (grupperna vanster/mitten/hoger/auktoritar eller ideologi-id, `ideoMatch`); check-events kräver två synliga val per ideologi × demonivå.
  - Gamla sparfiler: `cleanMinister` fyller gen/hum/kansla/loy/off/talk/leave.
- **Historiens ärr** (`grudges.js`): ideologi × land → länder som hatar den (Tyskland + nationalsocialism → Israel, de slaviska länderna m.fl.). Läggs i `naturalRelTo` + en chock när ideologin antas; landkortet visar «HATAR DIN IDEOLOGI». Ett ideologibyte kostar 2–5 gånger mer efter avståndet från landets rötter och har en övergång (`s.ideoShift`) med fallande stabilitet och kupprisk; misslyckas den kommer den gamla ideologin och lagarna tillbaka (`s.ideoCooldown` 120 dagar). AI-imperierna får garnisoner och erövrar bara det de kan hålla (2000 dagar: uppror 17–31 → 0, erövringar 18–35 → 10–11). AI-länder kan i kris välja fascism, nationalsocialism, anarkism, imperialism, militärstyre eller teokrati (`aiIdeologyShift`, geopolitics.js).
- Testkrokar: `IMPERIUM.debug.v524`, `IMPERIUM.debug.ideo`, `window.__imperium.budget`. Röktestet tar porten ur `SMOKE_PORT`.

**Statsskulden (V5.13):** `state.solo.bank` = { debt (💰), plan (år), months kvar, missed, defaultUntil, crisis, log }. Rikets BNP i spelets pengar = `bankY()` (fyra spelår av grundinkomsten). Startskulden = rikets verkliga statsskuld i % av BNP. `tickBank` betalar var 30:e dag; räcker pengarna inte läggs resten på skulden och efter 3 missade månader blir det statsbankrutt (halva skulden struken, betyget D i ett år, kris). Lagarnas och nationsvärdenas skuldeffekt (`s.debtPolicy` från `tickIndLag`) blir ett månadsunderskott eller -överskott (/40 per månad). Statsskuld och Räntekostnader i STATISTIK skrivs över med bankens siffror (`applyBankToIndicators`), och förhandsrutan för lagar visar skuldeffekten som "STATEN LÅNAR X % AV BNP MER PER ÅR".

Land-id = ISO 3166-1 numeriskt som sträng (`'752'` = Sverige).

### Regler som gäller för nya saker
- **Ny lagkategori:** alternativen i ordning pol→pol, exakt ett `default`, och en rad i
  `LAW_AXIS` (ideologies.js) — annars har ideologierna ingen åsikt om den.
- **Varje alternativ utom default ska ha minst 5 statistikeffekter** (V5.11) — Henry vill att
  lagarna syns i STATISTIK. Ett helt varv i en lag kostar högst 90 ⚖️ (`lawStepCost`), hur många
  val lagen än har. Nytt val bredvid ett som en ideologi KRÄVER kan tappa kravet (grannregeln i
  ideologies.js) — jämför `requires` före/efter.
- **Ny ideologi:** lägg den som sidogren (`branchOf`) om den inte självklart hör hemma
  i ett led, och lägg till den i `IDEO_AXIS` (integration.js) och `IDEO_FLAGS` (blocs.js).
- **Statistiken:** bara skillnaden mot landets STARTLÄGE flyttar måtten (det verkliga
  datat har redan landets politik). Ny data: `node tools/build-indicators.mjs`.
- **Ny händelse:** minst ett val utan kostnad (annars kan spelaren fastna i rutan),
  och `node tools/check-events.mjs` ska ge 0 fel. Kedjehändelser (`chain: true`) har inget
  `when` och måste nås av ett `next`; kontrollen säger till annars.
- **V5.16-händelser:** `kind` (missnöjets slag) och `react: true` (en reaktion som väger fem
  gånger mer). Valen kan ha `undo` (true = lagen händelsen handlar om), `griev` (±40) och
  `ind` (chocker i statistiken, bara mått i `SHOCKS`). `{lag}`/`undo: true` kräver att `when`
  frågar `c.cut`/`c.raised`/`c.changed`. Villkoren har också `c.griev`, `c.grievOf`, `c.deficit`,
  `c.spend`, `c.debt`, `c.rating(Idx)`, `c.migRate`, `c.demo` och `c.trend(id)` (se events.js).
- **Ny lagändring i koden:** anropa `noteLawChange(cat, från, till)`, annars märker folket inget.
- **Nya ✨/💀-val (V5.17):**
  - En utopi kräver `sting` med minst 4 nationsvärden, alla dåliga och minst 1,3 × lockelsen.
  - Ett brutalt val kräver `shame` 4–25, vinster på minst 30 och kostnader på minst 45.
  - `node tools/check-laws.mjs` ska ge 0 fel. Den kontrollerar också att inget partis linje hamnar på ett val partiet inte tillåter.
  - Nya lagar bär `kind` (missnöjets slag) och `sv` (svenskt namn i bestämd form), och realism.js läser in dem.

## Fällor som redan kostat tid

- **Nya fält i `state.solo` måste in i BÅDE `gamePayload` (soloblocket) och `saveSession`** (och läsas
  tillbaka i `restoreSession`). Annars tappar ett omladdat parti dem. (V5.19: `lawFxBy`. V5.20: `crackAt`,
  `expelled`, `media`, `news`, `symbols`. V5.21: `agencies`.)
- Ändra inte `option.mods` eller `option.sting` efter att laws.js laddats — tuning.js har redan skalat dem
  (originalen i `mods0`/`sting0`). Nya ✨/💀 skrivs med sina råa värden och skalas automatiskt.
- V5.20: en händelse med `{kanal}` eller `kanal: …` måste fråga `c.media.channels` i `when`.
- V5.21: en händelse med `{myndighet}`/`{slag}` eller `myn…`-val måste ha fältet `myn` och fråga `c.myn.kinds.<slag>` (`'any'`: `c.myn.open`) i `when`.
- `saveGame()` är asynkron (IndexedDB). Ett test som laddar om sidan direkt efteråt måste `await`:a den.
- Pixelfonten saknar U+2212 (−) — skriv vanligt bindestreck i text som visas.
- `show(el)` sätter inline `display` och slår ut `.show`-klassen — blanda inte de två på samma element.
- Topbaren är `pointer-events: none` — nya knappar där behöver `pointer-events: auto`.
- Mobil-CSS (@820px): `#nation` är dimman bakom panelen — krymp `#natwrap`.
- Hovertext i forskning använder klassen `.desc` (`.dp` är den gröna deltafärgen).
- Resursnyckeln heter `'DIAMANT'`, inte `'DIAMANTER'`.
- Saldon klampas i `tickDay` — ny inkomst/kostnad ska gå genom samma ställe.
- 3D: linjer ritas additivt → håll alfa lågt. `uniform` som finns i båda shadrarna
  måste deklareras `highp` i fragmentshadern.
- d3-polygon ritad medurs täcker resten av jorden — testa `geoContains` och vänd ringen.
- Multiplayer: TV:n äger världen. Ändringar i spellogiken måste fungera både solo och via `worldCtx()`.
  I spelarläget är `worldCtx().world` spelarens EGEN nation — världen därifrån ligger i
  `state.aiWorldRemote` (fylls av `aiWorldSummary()` på värden; nya världsfält måste in där).
- `node --check fil.js` släpper igenom syntaxfel i de här ES-modulerna (Node 22, ingen
  package.json). Kontrollera med `node --input-type=module --check < v4/js/main.js`.

## Testa

```bash
node tools/smoke.mjs          # lokal kod, startar egen server på 8481
node tools/smoke.mjs --live   # mot 8bitcat.github.io efter push
node tools/check-events.mjs   # händelserna i events/ (--alla tar med de 87 ursprungliga)
node tools/check-laws.mjs     # V5.17: lagarna — ✨/💀-valen, FX-måtten, partiernas krav
node tools/check-agencies.mjs # V5.21: myndigheterna — datan per land, slagen, loggorna
node tools/check-identity.mjs # V5.22: symbolerna i verkligheten — täckning och rimliga värden
node tools/check-battlemaps.mjs # V5.30: alla slagfältsmallar × 400 frön — spelbara och deterministiska
```

Spelar ett soloparti (hemland → faktion → 120 dagar + AI → alla NATION-flikar →
kartlager + 3D → spara/fortsätt). Slutkod 0 = `ALLT GRÖNT`. **Titta alltid på
skärmbilderna i `.smoke/`** — tom konsol betyder inte att det ser rätt ut.
Ny funktion = skriv ett eget Playwright-skript (i scratchpad) som når just den och
ta en skärmbild av den. Testkrokar: `window.IMPERIUM` (state), `IMPERIUM.debug.*`,
`window.__imperium`. Playwright lånas från `D:\Qisy\QISYFrontend\QISYFrontend-1\node_modules`
(`PLAYWRIGHT_DIR` pekar om). Röktestet täcker bara solo — ändras nätkod, testa TV + två mobiler.

## Släppa en version

1. Höj `VERSION` / `VERSION_DATE` / `VERSION_NAME` överst i `v4/js/main.js` — enda
   sanningskällan (syns i menyn, topbaren och som starttoast). Fix = 5.5.x, nytt = 5.x.0.
2. `node tools/smoke.mjs` → ALLT GRÖNT + skärmbilderna granskade.
3. Commit på `main`: `feat(v5): …` / `fix(v5): …`, bodyn förklarar varför.
4. `git push` med gh-kontot **8bitcat** aktivt (`gh auth status`; `gh auth switch --user 8bitcat`).
5. Vänta på Pages: `gh api repos/8bitcat/imperium/pages/builds/latest --jq '.status+" "+.commit[0:7]'`
   ska visa `built <ny commit>`. Sedan `node tools/smoke.mjs --live`.
6. Spelarna behöver Ctrl+F5 — Pages cachar i upp till 10 minuter.

Live: https://8bitcat.github.io/imperium/v4/ (V5) · https://8bitcat.github.io/imperium/v6/ (TRADE WARS)

## Licenser

Sprites i striderna: **BerkleyToreno** och **umrex** (CC BY-NC-SA 3.0 — kreditering
krävs, aldrig kommersiellt; bakgrunderna i BerkleyTorenos ark är Nintendo-material och
får inte användas). Taktikkartans tiles: **Kenney Tiny Battle** (CC0). Credits står i
menyn och README.
