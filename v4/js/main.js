// IMPERIUM v4 — huvudflöde: nationssystem (stats/lagar/ideologi/forskning) + erövringsläge
import { Net } from './net.js';
import { loadWorld, loadCities, loadFacts, loadIndicators, loadTowns } from './data.js';
import { Globe } from './globe.js';
import { RESOURCES, RECIPES, resourcesOf } from './resources.js';
import { STARTER_ARMY, defenderArmy, compOf, autoResolve, biomeFor, BIOMES, mkUnit, UNIT_TYPES, consolidate, expandUnits } from './units.js';
import { UNIT_ORDER, UNIT_W, compText, migrateUnits, isAir } from './unittypes.js';
import { BattleA } from './battleA.js';
import { BattleB } from './battleB.js';
import { ljud } from './ljud.js';   // V5.34 musiken och stridsljuden
import { STATS, STAT_GROUPS, computeStats, statGoodness, UNCAPPED } from './stats.js';
import { LAWS, defaultLaws, lawMods, lawChangeCost, lawOption } from './laws.js';
import { IDEOLOGIES, countryIdeology, ideologyMods, lawLockedBy, enforceRequirements, IDEOLOGY_COST, DOCTRINE_COST, IDEOLOGY_TRACKS, trackOf, switchBlockedBy, branchesOf,
  ideologyHarmony, lawCostFactor, preferredIndex, ideologyDistance, tradeCostFactor, tradeBlockedBy, allyBlockedBy, blocBlockedBy, axesOf,
  ideoTune, ideologyCost, doctrineCost } from './ideologies.js';
import { tuneNote } from './tuning.js';   // V5.19 BUFFAR OCH DEBUFFAR
import { initMedia, mediaSummary, mediaMods, mediaCostPct, mediaIndTargets, pressLevelOf, PRESS_NAMES, PS_BUDGETS, PS_CONTROL,
  PS_FUNDING, PS_FOCUS, PS_FOCUS_MAX, LEANS, OWNERS, TONES, COSTS, stanceOf as mediaStance, channelTone, psTone, psReach, channelTrust,
  activeChannels, headline, filler, applicant, stateChannel, channelInitials } from './media.js';   // V5.20 MEDIERNA
import { initSocial, cleanSocial, bindSocial, socialSummary, socialMods, socialCostPct, socialIndTargets, tickSocialDay, socialReact,
  setTool as socialSetTool, setTone as socialSetTone, blockPlatform, shutdownInternet, startCampaign, govPost, govReply, dealInfluencer,
  banInfluencer, socialEventCtx, socialEventVars, applySocialChoice, socialEffectBits, socialPush, socialPost, socialTrend, socialViral,
  TOOLS as SOCIAL_TOOLS } from './social.js';   // SOCIALA MEDIER
import { renderSocialTab } from './social-ui.js';
import { shapeChoices } from './regime-choices.js';
import { tradeState, tradeFlows, tradeRatio, tradeIncome, tradeMods, tradeIndMul, ftaChance, FTA_PP, FTA_COOLDOWN, EMB_PP as EMBARGO_PP, DEAL_FREE_PRICE, DEAL_FREE_UPKEEP, TAG_INFO, theirTariff } from './trade.js';   // 5.39 HANDELN   // 5.39 STATSSKICKET STYR VALEN   // SOCIALA MEDIER: fliken
import { BUDGETS as AG_BUDGETS, NORMAL as AG_NORMAL, SKILLS as AG_SKILLS, AG_COSTS, KINDS as AG_KINDS, KIND_IDS as AG_KIND_IDS,
  LOGO_STYLES, EMBLEMS, emblemSvg, logoSvg, cleanLogo, defaultLogo, agencyListFor, initAgencies, newAgency, agencyMods,
  agencyCostPct, agencyBudgetPct, agencyIndTargets, agencySummary, agencyModsAt, rollSkill, hasRealAgencies,
  budgetAt as agBudgetAt, budgetName as agBudgetName, MAX_LVL as AG_MAX, cleanAgencies, mergeAgencies, mergeBlock, mergeCostPP, mergeName,
  kindsOf as agKindsOf, hasKind as agHasKind, goalFactors, goalShares, setGoals, synergyOf, dipDays, tickAgencyDay, partCount,
  rawDrift, agencyRevPct, agencyIndAt, MERGE_MAX } from './agencies.js';   // V5.21 MYNDIGHETERNA (5.36: glidare, sammanslagning, mål)
import { BUDGET_V, initBudget, cleanBudget, budgetEffects, budgetMods, budgetGlide, budgetMonth, budgetApplyInd, budgetGriev, budgetCost,
  changedItems as budgetChanged, renderBudgetTab, budgetDraft, setBudgetDraft, clone as budgetClone,
  carryOf, projectTick, projectCheck, projectPp, PROJECTS as BUDGET_PROJECTS } from './budget.js';   // BUDGETEN (+ bärkraften och byggprojekten)
import { SENT_V, CRIMES as SENT_CRIMES, CRIME_IDS as SENT_IDS, TYPES as SENT_TYPES, initSentencing, cleanSentencing, legalize as sentLegalize,
  sentEffects, sentMods, sentGlide, sentApplyInd, sentGriev, sentCost, sentChanged, sentCtx, stepSentence, pickCrime, fmtSent,
  cloneSent, frameOf as sentFrameOf, renderSentTab, sentDraft, setSentDraft,
  METHODS as SENT_METHODS, stepMethod, fearLevel, FEAR_NAME, typeChoice as sentTypeChoice, pickVerdict } from './sentencing.js';   // STRAFFEN (+ V5.28 avrättningsmetoderna och rädslan, V5.31 STRAFFEN V3)
import { CRIME_IDX_KEYS } from './statistics.js';
import { RESEARCH, researchMods, combatBonus, hasUnlock, logisticsRange, satCoverage, espionageTier,
  tierOf, tierCost, researchDays, tierDays, missingNeeds, unitUpgrades, UNIT_STATS, ENDLESS_NAME, ENDLESS_GROWTH, roman } from './research.js';
import { MODIFIERS, modifierMods, tickModifiers, tickTrend, grant as grantMod, revoke as revokeMod, activeList as modList } from './modifiers.js';
import { EVENTS, pickEvent, pickWeighted, affordable, EVENT_COUNT, EVENT_BY_ID, nextEventGap, fillText, rollNext } from './events.js';
import { DEV_MAX, DEV_STEP, DEV_KINDS, DEV_RAMP, stepCost, devOf, raiseDev, realmDev, devMods, devModsRealm, tradeDevFactor, devColor, devLabel, devColorMap, aiDevStep } from './development.js';
import { BUILDINGS, CITY_SLOTS, UNIT_NEEDS_BUILDING, TRADE_PRICES, TRADE_DEFAULT,
  BUILD_CATS, coverageMods, buildingEffects, yieldWeight, DRIFT_MAX } from './buildings.js';
import { countryIncomeOf, armySizeOf, econOf, WEALTH_TIER } from './economy.js';
import { CASUS_BELLI, justifyDays, seizeAmount, FEDERATION_FORMS, HISTORICAL_EMPIRES, DYNAMIC_GOALS, formableEmpires, empireProgress, empireComplete } from './war.js';
import { FACTIONS } from './factions.js';
import { applyFaction, setEnemySkin, setOwnSkin } from './units.js';
import { initSpaceUI, openSpace, refreshSpace, spaceIsOpen, spaceDebug, beatenAliens, updateNewBadge } from './space-ui.js';   // V5.33 RYMDEN
import { tickSpace, spaceState, BODIES as SPACE_BODIES, ALIENS, RELICS, ownerOf as spaceOwnerOf, relicTid as spaceRelicTid } from './space.js';
import { GLANS, glansHtml, bindGlans, chosenGlans, markRelicsDone, glansOpen } from './glans.js';   // 1.6 RIKETS GLANS
import { alienTile, alienBig } from './aliens-art.js';
import { pickLeader, leaderDesc } from './leaders.js';
import { RELIGIONS, religionOf, startPercent, PHASES, phaseOf, phaseIndex, pushCost, dailyRate, garrisonNeeded } from './integration.js';
import { STANCES, stanceOf, setStance } from './stance.js';
import { relLabel, naturalRelation, REL_EVENTS, sanctionFor, SANCTION_LEVELS, ALLY_MIN_REL, TRUCE_DAYS,
  aiAcceptsAlliance, BLOC_TYPES, BLOC_COST } from './diplomacy.js';
import { scoreCountry, medalFor } from './ranking.js';
import { money, people, soldiersOf, soldiersText, PEOPLE_PER_MAN } from './real.js';
import { INDICATORS, IND, IND_GROUPS, RANKINGS, fmtInd, setIndicatorData, hasIndicatorData, isEstimated,
  baseOf as baseOfInd, countryIndicators, realmIndicators, biggestChanges, rankBy, realmPyramid, setFaith, refreshDerived,
  worldMedian, lawFxIds, addStatDelta, OVER_STATS } from './statistics.js';
import { BR2_NEWS, BR2_GOOD, BR2_ODD, extendCrimeFamilies, br2Tiles, br2TabHtml } from './crime2.js';   // V5.24 BROTT 2
import { lawMovedIds } from './statistics.js';   // V5.24: följdmåtten följer lagens takt
import { rippleFxIds } from './tuning.js';        // V5.24: förhandsrutan visar lagens egna mått först
import { newSaveId, writeSave, listSaves, readSave, deleteSave, renameSave, copySave, exportSave, importSave,
  persist as persistSaves, storageInfo } from './saves.js';   // V5.18 SPARADE SPEL
import { svName, alpha2 } from './names.js';
import { YEAR_DAYS, DEFICIT_FLOOR, RECENT_DAYS, GRIEV_KINDS, GRIEV_IDS, LAW_KIND, LAW_SV, grievFromChange, protestMods,
  grievTotal, SHOCKS, DEMO_SUBS, NO_LAG, lagStep, migrantCap, regimeOf, REGIMES,
  STING_START, STING_DAYS, stingFactor, utopiaFx, shameWeight, LAW_PHASE_DAYS, crackChance } from './realism.js';   // V5.16 VERKLIGHETEN + V5.17 YTTERLIGHETER
import { PASS_COVERS, PASS_EMBLEMS, passportHtml, defaultIdent, PASS_INKS, PASS_PATTERNS, AVATAR, TITLES, MONTHS, ANIMALS, SHIELDS,
  DIVISIONS, DEFAULT_ARMS, armsSvg, cleanPass, cleanArms } from './passport.js';
import { PALETTE, LAYOUTS, SHAPES, EMOJI, flagSvg, flagDataUrl, randomSpec, presetSpecs, specFromFlag, cleanSpec, shapeSvg } from './flagmaker.js';   // V5.20
import { renderFlagControls } from './flagdesigner.js';   // V5.24
import { DEMOCRACY } from './democracy-data.js';   // V5.20: världens pass
import { BANK_MONTH, MONTHS_PER_YEAR, RATINGS, PLAN_YEARS, DEFAULT_PLAN, MISS_LIMIT, DEFAULT_DAYS, CRISIS_DAYS, LOAN_SHARE,
  ratingOf, annuity, creditRoom, crisisMods } from './bank.js';
// V5.24: forskningen i statistiken och missnöjet, skulden ur underskottet
import { researchIndFx, researchIndIds, RESEARCH_IND_SPEED, researchCalm, calmSpeedup, calmProtest, reliefOf,
  researchIndNote } from './research-effects.js';
import { setResearchFx } from './statistics.js';
import { setCalm, SOFT_IDS, softAfter } from './statistics.js';   // STATISTIKEN V4: de mjuka taken
import { calmOf, policyTargets, policyGlide, applyPolicy, policyEventCtx, DOMAINS as POL_DOMAINS } from './policy.js';   // STATISTIKEN V4: politikens mål
import { debtFlow, debtFlowText, balPctOf } from './bank.js';
import { FAITHS, FAITH_KEYS, faithKind, convertRate, sharesOf, compositionOf, majorityFaith, mismatch, chaosOf, chaosLabel, chaosMods } from './faith.js';
import { POSTS, POST_IDS, MINISTER_COST, REROLL_COST, FIRE_COST, makeCandidates, clashOf, cabinetMods, cabinetRelBonus, loyaltyLevel,
  levelOf, levelMult, xpToNext, xpFor, levelTitle, FIELDS, EDU, TRAITS, competence, integrity, xpRate, cleanMinister, appointCost,
  appointReaction, ministerDay, ministerMonth, rumorOf, ministerCtx, ministerPick, clashEff } from './ministers.js';   // V5.28 KABINETTET
import { MIN_V, GENS, MOODS, moodOf, isGenz, levelMultOf, ministerMult, ministerMood, moodShift, loyShift, TALK, TALK_IDS, talkTo, talkBlocked,
  ideoMatch, konOf, pronVars, ministerRule, youngAllowed } from './ministers.js';   // KABINETTET V2 (+ V5.32 han/hon, ministerreglerna)
import { SABOTAGE, isDeep, profileOf, fillPron, BUS, PINSAM, IMPULS, impulsGood } from './ministers.js';   // KABINETTET V3 (5.35): kön, ålder, de djupa känslorna
import { falloutEvent } from './minister-fallout.js';   // V5.38 FÖLJDERNA: tabbar och djupa känslor som händelser
import { ROLES as FAM_ROLES, ROLE_IDS as FAM_IDS, KIDS as FAM_KIDS, FAM_COST, SPOILED as FAM_SPOILED, makeFamily, cleanFamily, roleWord, roleName,
  inGov as famInGov, kidsIn as famKidsIn, spoilName, familyMods, familyDay, familyCtx, familyPick } from './family.js';   // 5.35 FAMILJEN
import { PARTNER_FILTERS as FAM_PARTNER_FILTERS, FAM_SEVERITY, filtersFor as famFiltersFor, familyRelPenalty, applySpoil as famApplySpoil,
  partnerSpoilName, ovmName, bitterName, OVERMOD as FAM_OVERMOD, BITTER as FAM_BITTER } from './family.js';   // FAMILJEN V2
import { BLOC_RULES, BLOC_FOUND_COST, BLOC_INVITE_COST, BLOC_NAMES, canJoinBloc,
  IDEO_FLAGS, EMPIRE_FLAGS, flagHtml, nationColors, ideologyFlagFor, FLAG_COLORS } from './blocs.js';
import { YEAR as IDN_YEAR, START_YEAR as IDN_START_YEAR, setIdentityData, realOf, hasIdentityData, worldMedianOf, animalEmoji, flagScore, gradeOf, REAL_FLAG_SCORE,
  attachment, FLAG_METHODS, referendumYes, FLAG_LAWS, ANTHEM_RULES, OCC_FLAGS, PASS_FEES, PASS_SEC, SEC_DAYS, SEC_COST_PCT, GOLDEN, goldenApplicants,
  HOLIDAY_GDP, HOLIDAYS, startHolidays, holidayCount, holidayAllowed, MONUMENTS, monumentAllowed, ORDER_COST_PP, AWARDS, PRESTIGE_HIT, PRESTIGE_REGEN,
  NOTES, NOTE_COST_PCT, NOTE_DAYS, STAMP_TOPICS, STAMP_GAP, MISPRINT_CHANCE, EMB_OPEN_USD, EMB_YEAR_USD, EMB_PP, embassiesGuess, prideStep, prideMods,
  sumMods } from './identity.js';   // V5.22 STOLTHETEN
import { tickGeopolitics, findColdWar, coldWarsOf, otherSide, tensionLabel, recentRevolutions } from './geopolitics.js';
// HISTORIENS ÄRR: hatade ideologier, svåra ideologibyten, AI som håller sina erövringar och väljer ytterligheter
import { grudgeOf, mutualGrudge, hatersOf, hateLabel, relPenaltyOf, GRUDGE_SHOW, ideologyResistance, resistanceLabel,
  shiftPlan, shiftRisk, shiftTurbulence, shiftSpeed } from './grudges.js';
import { isExtreme, extremePick, crisisLevel, doctrineFor, provokeColdWar, reformLaws as geoReformLaws, revolutionRisk } from './geopolitics.js';
import { hateIntegration, aiIntegRate } from './integration.js';
import { ERAS, ERA_IDS, eraOf, eraYear, eraIdeology, eraWorld } from './eras.js';   // HISTORISKA STARTÅR (imperium-guide s9)

const $ = (s) => document.querySelector(s);
const PLAYER_COLORS = ['#ff4f4f', '#4fa8ff', '#ffd24f', '#b06bff', '#ff9f3e', '#3ee6c8', '#ff6fd8', '#a4e34a'];
const SOLO_COLOR_DEFAULT = '#ff4f4f';
// V5.8: spelaren väljer själv sitt lands färg — allt från vitt till svart
// (i ett rum äger värden färgerna — där gäller färgen värden gett dig)
const soloColor = () => (state.mode === 'player' ? state.me?.color : state.solo?.color) || SOLO_COLOR_DEFAULT;
function lumOf(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
}
function mixHex(hex, to, f) {
  const a = parseInt(String(hex).slice(1), 16), b = parseInt(String(to).slice(1), 16);
  const ch = (sh) => Math.round(((a >> sh) & 255) * (1 - f) + ((b >> sh) & 255) * f);
  return '#' + [16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, '0')).join('');
}
// samma färg men läsbar som text och markör mot den mörka bakgrunden
function soloInk() { const c = soloColor(); return lumOf(c) < 70 ? mixHex(c, '#c8d6e0', 0.75) : c; }
// lydstater får en ljusare (eller, för vita riken, gråare) variant av din färg
function puppetColor() { const c = soloColor(); return lumOf(c) > 200 ? mixHex(c, '#808080', 0.35) : mixHex(c, '#ffffff', 0.45); }

const net = new Net();
// Version: höj vid varje release så alla ser vilken version de spelar
export const VERSION = '5.44.0';
export const VERSION_DATE = '2026-12-23';
export const VERSION_NAME = 'FORSKNINGEN';

const globe = new Globe($('#globe'));

// V5.9: SPELA MED KOMPISAR. Den som skapar ett rum kör rummets värd (samma
// värdlogik som TV-läget) osynligt i en dold ram med ?server=1, och går själv
// med i rummet som spelare — så värden spelar precis som kompisarna.
const PARAMS = new URLSearchParams(location.search);
const SERVER = PARAMS.has('server');
if (SERVER) globe.sleeping = true;   // ingen ser globen i den dolda ramen — rita inget
// 5.36 (lobbyrapporten u4/u5/m6): rummets inställningar från SKAPA VÄRLD (appens lobby lägger dem i ramens adress)
const ROOM_HOST = String(PARAMS.get('name') || '').trim().slice(0, 12);
const ROOM_MAX = Math.max(2, Math.min(12, +PARAMS.get('max') || 8));
const ROOM_FART = ['lugn', 'normal', 'snabb'].includes(PARAMS.get('fart')) ? PARAMS.get('fart') : 'normal';
const ROOM_AI = PARAMS.get('ai') === 'still' ? 'still' : 'erovrar';
const ROOM_KICKED = new Set();   // namn som värden har kastat ut (versaler)

const state = {
  mode: null,          // 'tv' | 'player' | 'solo'
  players: [],
  me: null,
  cities: {},
  facts: {},
  mapLevel: null,
  tvTimer: null,
  solo: null,          // {claims:{}, home, army:{units,ll,at}, prevAt}
  battle: null,
  pendingTarget: null,
};

window.IMPERIUM = state; // för test/debug
state.globe = globe;
state.debug = {
  aiTick: () => aiWorldTick(), arrivals: () => checkArrivals(), worldCtx: () => worldCtx(),
  updateMarkers: () => updateMovingMarkers(), updateCountryArmies: () => updateCountryArmyMarkers(),
  startInteg: (cid) => startIntegration(cid), tickDay: () => tickDay(), applyState: () => applyState(),
  aiCanReach: (w, a, t) => aiCanReach(w, a, t), aiDistanceTo: (w, a, t) => aiDistanceTo(w, a, t),
  aiReach: (w, c) => aiReach(w, c), warAlert: (a, t, w) => warAlert(a, t, w), saveGame: () => saveGame(), loadGame: () => listSaves(),
  openDemands: (t, cb, r) => openDemands(t, cb, r), offerFlag: (ty, id) => offerFlag(ty, id),
  demandState: () => demandState, myFlag: () => myFlag(), research: RESEARCH,
  cabinetMods: (n) => cabinetMods(n), tickMinisters: () => tickMinisters(), levelOf: (m) => levelOf(m),
  // 5.35 KABINETTET V3 och FAMILJEN
  sabotage: (post, kind) => { state.flavorAt = []; state.solo.evFree = {}; state.lastFallout = -99; state.falloutQ = []; applySabotage({ post, m: state.solo.nation.cabinet[post], kind, mood: 'rasande' }); flushFallout(); return !!state.pendingEvent; },
  // V5.38 FÖLJDERNA: en ministers tabbe eller djupa känsla som händelse (kind 'deep' | 'bus' | 'impuls' | 'sab')
  // 5.39: key = saken (BUS/PINSAM/IMPULS-nyckeln, SABOTAGE-slaget eller öppningstextens nummer för 'deep')
  fallout: (post, kind = 'deep', mood = 'forkrossad', key = null) => {
    const m = state.solo.nation.cabinet[post];
    if (!m) return false;
    if (kind === 'deep') { m.hum = 5; m.kansla = { rasande: 'arg', forkrossad: 'ledsen', djupkrankt: 'krankt', jattepinsam: 'pinsam' }[mood] || 'ledsen'; }
    state.lastFallout = -99;
    state.falloutQ = [];
    state.flavorAt = []; state.solo.evFree = {};
    const src = [...BUS, ...PINSAM].find((b) => b[3] === key) || IMPULS.find((x) => x.k === key);
    const text = src ? fillPron(String(src[0] || src.t).replace(/\{fornamn\}/g, m.first || m.n).replace(/\{post\}/g, POSTS[post]?.sv || 'minister'), konOf(m))
      : SABOTAGE[key] ? fillPron(SABOTAGE[key].t.replace(/\{fornamn\}/g, m.first || m.n).replace(/\{post\}/g, POSTS[post]?.sv || 'minister').replace(/\{myndighet\}/g, 'en myndighet').replace(/\{land\}/g, 'grannlandet'), konOf(m))
      : `${m.first} skickade fel bild till hela regeringen`;
    queueFallout({ kind, post, m, mood, key, text, icon: SABOTAGE[key]?.icon });
    flushFallout();
    return !!state.pendingEvent;
  },
  evRepeat: { cause: (id) => causeBased(EVENT_BY_ID[id]), blocked: (id) => repeatBlocked(EVENT_BY_ID[id]), mark: (id) => markShown(EVENT_BY_ID[id]), free: () => state.solo.evFree, get rate() { return EVENT_RATE; } },   // 5.40
  xlaw: { ease: () => { xlEaseCache.day = -1; return xlawEase(); }, mods: (cat, id) => xlMods(cat, lawOption(cat, id)), cost: (cat) => xlCostMul(cat) },   // 5.42 YTTERLIGHETSLAGARNA
  empireName: (id) => adoptEmpireName(HISTORICAL_EMPIRES.find((e) => e.id === id)), restoreName: () => restoreOwnName(),   // 5.42
  family: () => familyState(), familyEvent: (kid, id) => { state.flavorAt = []; state.solo.evFree = {}; return maybeFamilyEvent(kid, id); }, famToggle: (id) => famToggle(id),   // FAMILJEN V2: id = en bestämd händelse
  trade: { now: () => tradeNow(true), fta: (cid) => { const h = tradeState(state.solo); h.fta[cid] = state.solo.clock.day; tradeDirty = true; return tradeNow(true); }, emb: (cid) => toggleEmbargo(cid), income: () => tradeIncomeNow(), bond: (cid) => autoBond(cid) },   // 5.39 HANDELN
  saveSession: () => saveSession(), aiBlocs: () => tickAiBlocs(),
  // V5.22 STOLTHETEN
  idn: { state: () => idnState(), ctx: () => idnCtx(), mods: () => idnSourceMods(), target: () => prideTarget(idnState()), flagNow: () => flagNow(), pass: () => passportPower(),
    openEmbassy: (c) => openEmbassy(c), closeEmbassy: (c) => closeEmbassy(c), recall: (c) => recallAmbassador(c), waive: (c) => waiveVisa(c), unwaive: (c) => unwaiveVisa(c), ban: (c) => banEntry(c), lift: (c) => liftBan(c),
    monument: (id) => buildMonument(id), demolish: (i) => demolishMonument(i), holiday: (id) => toggleHoliday(id), trad: (d) => cutTradHoliday(d),
    order: (n, a, b) => foundOrder(n, a, b), award: (k, t) => award(k, t), notes: (k) => setNotes(k), stamp: (t) => issueStamp(t), sec: (i) => upgradePassSec(i),
    golden: (k) => setGolden(k), rule: (k) => togglePassRule(k), fee: (i) => setPassFee(i), policy: (k, v) => setIdnPolicy(k, v), propose: (spec, m) => proposeFlag(spec, m), halfMast: () => halfMast(),
    setLandSub: (x) => { landSub = x; } },
  // V5.23 TILLVÄXTEN
  gro: { ind: (t) => myIndicators(t), recompute: () => recomputeNation(), yield: (c) => countryYield(c), growth: (c) => countryGrowth(c),
    bYield: () => buildingYield(), parts: () => myRealmParts(), dev: () => state.solo.nationSources?.development,
    conquer: (c) => { const s = state.solo; s.claims[c] = { color: soloColor(), playerName: 'DU' }; startIntegration(c); recomputeNation(); },
    puppet: (c) => { state.solo.claims[c] = { color: puppetColor(), playerName: 'DIN LYDSTAT', puppet: true }; recomputeNation(); },
    invest: (c, kind, n) => { raiseDev(worldCtx().world, c, kind, n); recomputeNation(); } },
  // SLÄPP FRITT
  release: { go: (c) => releaseCountry(c), plan: (c) => releasePlan(c), blocked: (c) => releaseBlocked(c) },
  // HISTORIENS ÄRR
  ideo: { adopt: (id) => adoptIdeology(id), plan: (id) => ideoPlanFor(id), shift: () => state.solo?.ideoShift, fail: () => failIdeoShift(),
    rel: (c) => relOf(c), natural: (c) => naturalRelTo(c), grudge: (c) => mutualGrudge(state.solo.nation, state.solo.home, ideoOf(c), c),
    aiShift: (c) => aiIdeologyShift(worldCtx().world, c, true), canHold: (a, t) => aiCanHold(worldCtx().world, a, t), crisis: (c) => aiCrisis(worldCtx().world, c) },
};

document.fonts?.load('10px "Press Start 2P"').then(() => { globe.sceneDirty = true; }).catch(() => {});

// ---------- hjälpare ----------
function show(el, on = true) { el.style.display = on ? 'block' : 'none'; }
function overlay(id, on) {
  $(id).classList.toggle('show', on);
}

function toast(msg, cls = '', ms = 3500) {
  const el = document.createElement('div');
  el.className = 'toast ' + cls;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); }, ms);
  // allt av betydelse hamnar också i världshistoriken (☰ uppe i hörnet)
  if (ms >= 4000) logEvent(msg, { war: cls === 'red', mine: isAboutMe(msg) });
}

// rör händelsen mitt eget rike? (styr historikens MITT RIKE-filter)
function isAboutMe(msg) {
  const s = state.solo;
  if (/\bDU\b|\bDITT\b|\bDINA\b|\bDIN\b|\bDIG\b/.test(msg)) return true;
  if (!s?.claims) return false;
  const up = msg.toUpperCase();
  for (const cid of Object.keys(s.claims)) {
    const n = globe.getCountry(cid)?.name;
    if (n && up.includes(n.toUpperCase())) return true;
  }
  return false;
}

function fmtPop(p) {
  if (!p) return 'OKÄNT';
  if (p >= 1e9) return (p / 1e9).toFixed(2).replace('.', ',') + ' MILJARDER';
  if (p >= 1e6) return (p / 1e6).toFixed(1).replace('.', ',') + ' MILJONER';
  return Math.round(p).toLocaleString('sv-SE');
}

function resIcons(countryId) {
  return resourcesOf(countryId).map((r) => RESOURCES[r].icon).join('');
}

function mergeMods(a, b) {
  const out = { ...(a || {}) };
  for (const [k, v] of Object.entries(b || {})) out[k] = (out[k] || 0) + v;
  return out;
}

// V5.16: lagar som glider in har bråkdelar — nationsvärdena visas och räknas i heltal
function roundMods(m) {
  const out = {};
  for (const [k, v] of Object.entries(m || {})) { const r = Math.round(v); if (r) out[k] = r; }
  return out;
}

function aiClaimsInto(m, world) {
  if (!world) return m;
  for (const [cid, conq] of Object.entries(world.aiOwned || {})) {
    if (m[cid]) continue;
    const emp = world.aiEmpires?.[conq];
    m[cid] = { color: emp?.color || '#7f8c8d', playerName: emp?.name || (globe.getCountry(conq)?.name ?? 'AI') };
  }
  for (const [conq, emp] of Object.entries(world.aiEmpires || {})) {
    if (emp.owned.length && !m[conq]) m[conq] = { color: emp.color, playerName: emp.name };
  }
  return m;
}

// Delvis erövrade länder: bara den yta du faktiskt tog målas i din färg.
// polys = det du ritat med gränspennan (en per krig), discs = området runt de
// städer du valde. Resten av landet är fortfarande ett självständigt land.
function partialsMap() {
  const s = state.solo;
  if (!s?.partial) return {};
  const out = {};
  for (const [cid, p] of Object.entries(s.partial)) {
    if (!s.claims[cid]) continue;
    out[cid] = { polys: partPolys(p), discs: p.discs || [], color: soloColor() };
  }
  return out;
}

// äldre sparfiler har ett enda `poly`; nya kan ha flera ritade bitar
function partPolys(p) { return p?.polys || (p?.poly ? [p.poly] : []); }

// hur många av landets orter täcks av det du tagit (ritade gränser + stadsringar)?
function partialCover(cid, polys, discs) {
  const all = state.cities[cid] || [];
  return { taken: all.filter((c) => inPart(polys, discs, c.ll)).length, of: all.length };
}

// ligger punkten i den del av landet du tagit?
function inPart(polys, discs, ll) {
  return polys.some((pg) => d3.geoContains(pg, ll))
    || discs.some((d) => d3.geoDistance(d.ll, ll) <= (d.deg * Math.PI) / 180);
}

// är landet delat — en del är din, resten är fortfarande självständig?
function isSplit(cid) { return !!(state.solo?.partial?.[cid] && state.solo.claims?.[cid]); }

function claimsMap() {
  if (state.mode === 'solo') {
    return aiClaimsInto({ ...(state.solo?.claims || {}) }, state.solo);
  }
  // multiplayer: alla spelares välden + AI-världen från värden
  const claims = {};
  for (const p of state.players) {
    for (const cid of (p.claims || (p.home ? [p.home] : []))) {
      claims[cid] = { color: p.color, playerName: p.name, puppet: p.puppets?.includes(cid) };
    }
  }
  return aiClaimsInto(claims, state.mode === 'tv' ? state.hostWorld : state.aiWorldRemote);
}

// vilken spelare äger ett land? (multiplayer)
function playerOwning(cid) {
  return state.players.find((p) => (p.claims || (p.home ? [p.home] : [])).includes(cid)) || null;
}

function capitalLL(countryId) {
  const cap = (state.cities[countryId] || []).find((c) => c.c);
  return cap ? cap.ll : globe.getCountry(countryId)?.centroid || [0, 0];
}

// 5.37 (lobbyrapporten p4): LOBBYFANAN – ett emblem i en färg som syns vid namnet (köps i appen, värden litar på appen)
const FANA_EMBLEM = { varg: '\u{1F43A}', orn: '\u{1F985}', lejon: '\u{1F981}', drake: '\u{1F409}', krona: '\u{1F451}', svard: '\u{2694}\u{FE0F}', stjarna: '\u{2B50}', sol: '\u{2600}\u{FE0F}', skold: '\u{1F6E1}\u{FE0F}', ankare: '\u{2693}' };
const fanaOk = (f) => { const m = /^([a-z]{2,10}):([0-9a-f]{6})$/.exec(String(f || '')); return m && FANA_EMBLEM[m[1]] ? m[0] : ''; };

// KOALITIONER (apprapporten imperium-guide s8: «spelare i samma värld kan bilda koalition och vinna tillsammans»).
// Värden äger koalitionerna. Allt ligger på spelarna och följer med i state och sparfilen: p.koal (koalitionens id),
// p.koalInv ({ fran, t, farg }: en inbjudan som väntar på svar) och p.koalFred ({ namn: tid }: vapenvila efter att någon
// lämnat). Medlemmarna kan inte anfalla varandra (värden nekar 'pvp'), och världens segervillkor – först till
// SEGER_ANDEL av världens länder – räknar koalitionens samlade länder. Segern (hostWorld.seger) sätts en gång.
const KOAL_MAX = 4, KOAL_INV_MS = 120000, KOAL_FRED_MS = 120000, SEGER_ANDEL = 0.25;
const samKoal = (a, b) => !!(a && b && a !== b && a.koal && a.koal === b.koal);
const koalFred = (a, b) => Math.max(+(a?.koalFred?.[b?.name] || 0), +(b?.koalFred?.[a?.name] || 0)) > Date.now();
const koalMedlemmar = (id) => (id ? state.players.filter((p) => !p.spec && p.koal === id) : []);
const segerMal = () => Math.max(2, Math.ceil((globe.countries.length || 0) * SEGER_ANDEL));
// koalitionernas nummer i världen (1, 2 …) – i spelarnas ordning, så att alla ser samma nummer
function koalNr(id) {
  if (!id) return 0;
  const ids = [];
  for (const p of state.players) if (p.koal && !p.spec && !ids.includes(p.koal)) ids.push(p.koal);
  return ids.indexOf(id) + 1;
}
// spelarna i grupper: en koalition eller en ensam spelare, med samlade länder
function koalGrupper() {
  const g = new Map();
  for (const p of state.players) {
    if (p.spec || (!p.koal && !p.home)) continue;
    const k = p.koal || '@' + p.name;
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(p);
  }
  return [...g.entries()].map(([k, m]) => ({ koal: k[0] === '@' ? '' : k, m, lander: new Set(m.flatMap((p) => p.claims || [])).size }));
}
function lamnaKoal(p) {
  const kvar = koalMedlemmar(p.koal).filter((x) => x !== p);
  const tills = Date.now() + KOAL_FRED_MS;
  for (const x of kvar) { (x.koalFred ||= {})[p.name] = tills; (p.koalFred ||= {})[x.name] = tills; }
  delete p.koal;
  if (kvar.length < 2) for (const x of kvar) delete x.koal;
}
// (värden) koalitioner med en medlem upplöses, gamla inbjudningar och vapenvilor glöms
function stadaKoal() {
  const nu = Date.now(), n = {};
  for (const p of state.players) if (p.koal && !p.spec) n[p.koal] = (n[p.koal] || 0) + 1;
  for (const p of state.players) {
    if (p.koal && (p.spec || n[p.koal] < 2)) delete p.koal;
    if (p.koalInv && (nu - p.koalInv.t > KOAL_INV_MS || !state.players.some((x) => x.name === p.koalInv.fran && !x.spec))) delete p.koalInv;
    if (p.koalFred) { for (const [k, t] of Object.entries(p.koalFred)) if (t < nu) delete p.koalFred[k]; if (!Object.keys(p.koalFred).length) delete p.koalFred; }
  }
}
// (värden) världens segervillkor: den första spelaren eller koalitionen som äger segerMal() länder vinner världen
function kollaSeger() {
  const w = state.hostWorld;
  if (!w || w.seger || !globe.countries.length) return;
  const mal = segerMal();
  const vinn = koalGrupper().filter((g) => g.lander >= mal).sort((a, b) => b.lander - a.lander)[0];
  if (!vinn) return;
  w.seger = { t: Date.now(), mal, lander: vinn.lander, koal: vinn.koal,
    m: vinn.m.map((p) => ({ namn: p.name, farg: p.color, fana: fanaOk(p.fana), lander: (p.claims || []).length })) };
  const namn = vinn.m.map((p) => p.name.toUpperCase()).join(' + ');
  toast(`\u{1F3C6} ${namn} HAR VUNNIT VÄRLDEN — ${vinn.lander} LÄNDER`, 'amber', 12000);
}

function renderRoster() {
  const list = $('#rosterlist');
  list.innerHTML = '';
  for (const p of state.players.filter((x) => !x.spec)) {   // 5.36: åskådare syns inte bland befälhavarna
    const row = document.createElement('div');
    row.className = 'row';
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.style.background = p.color;
    const fana = fanaOk(p.fana);
    if (fana) { chip.className = 'chip fana'; chip.textContent = FANA_EMBLEM[fana.split(':')[0]]; chip.style.background = '#' + fana.split(':')[1]; }
    const name = document.createElement('span');
    name.textContent = p.name;
    const home = document.createElement('span');
    home.className = 'home';
    const nClaims = (p.claims || []).length;
    // har spelaren utropat ett rike visas rikets namn i stället för hemlandet
    const label = p.formation?.name
      ? `${p.formation.icon || ''} ${p.formation.name}`
      : (globe.getCountry(p.home)?.name || '?');
    home.textContent = p.home
      ? `— ${label} ${p.factionIcon || ''}${p.ideoIcon || IDEOLOGIES[countryIdeology(p.home).ideology].icon}${nClaims > 1 ? ` \u{1F30D}${nClaims}` : ''}${p.koal ? ` \u{1F91D}${koalNr(p.koal)}` : ''}${p.busy ? ' \u{2694}' : ''}`
      : '— väljer land…';
    row.append(chip, name, home);
    list.appendChild(row);
  }
  show($('#roster'), state.players.length > 0 && $('#roster').dataset.closed !== '1');
}

function renderTopbar() {
  $('#topleft').textContent = `IMPERIUM V${VERSION} // GEOSCAPE`;
  const el = $('#topright');
  if (state.mode === 'tv') el.textContent = `RUM ${net.code} • ${state.players.filter((p) => !p.spec).length} SPELARE`;
  else if (state.mode === 'player') {
    // V5.9: tryck på rumskoden för att visa den igen och bjuda in fler
    const n = state.players.filter((p) => !p.offline && !p.spec).length;
    el.textContent = `${state.me?.spec ? '\u{1F441} ' : ''}${state.me?.name || ''} • RUM ${net.code || ''} • \u{1F465} ${n}`;
  } else if (state.mode === 'solo') {
    const n = Object.keys(state.solo?.claims || {}).length;
    const form = state.solo?.nation?.formation;
    const named = ownName(state.solo);   // V5.12: ett nytt namn står överst (5.42: också rikets namn)
    el.textContent = named || form ? `${realmName().toUpperCase()} • ${n} LÄNDER` : (n ? `ERÖVRADE LÄNDER: ${n}` : 'ERÖVRINGSLÄGE');
  }
  el.classList.toggle('roomlink', state.mode === 'player');
}

function applyState() {
  applyIdent();   // V5.12: nya namn på kartan
  applyGlans();   // 1.6: rikets glans
  globe.setClaims(claimsMap());
  globe.setPartials(partialsMap());
  updateLabelOverrides();
  renderRoster();
  renderTopbar();
  refreshInfoPanel();
}

// Erövrade länder bär erövrarens namn på globen. Under integrationen visas
// hur långt den kommit, så man ser vilka provinser som fortfarande är oroliga.
function updateLabelOverrides() {
  const s = state.solo;
  const map = {};
  if (s?.home) {
    const homeName = globe.getCountry(s.home)?.name || '';
    for (const cid of Object.keys(s.claims || {})) {
      if (cid === s.home) continue;
      if (s.claims[cid].puppet) continue;      // lydstater behåller sitt namn
      if (isSplit(cid)) continue;              // delat land: resten är självständig och heter som förut
      const it = integOf(cid);
      map[cid] = !it || it.pct >= 100 ? homeName : `${homeName} ${Math.floor(Math.max(0, it.pct))}%`;
    }
  }
  // AI-imperier: kärnlandets namn på allt de ANNEKTERAT.
  // Lydstater behåller sitt eget namn — de är fortfarande egna länder.
  const world = state.mode === 'tv' ? state.hostWorld : (s || state.aiWorldRemote);
  for (const [cid, conq] of Object.entries(world?.aiOwned || {})) {
    if (world.aiPuppets?.[cid]) continue;
    const emp = world.aiEmpires?.[conq];
    map[cid] = emp?.name || globe.getCountry(conq)?.name || '';
  }
  globe.setLabelOverride(map);
}

// ---------- armé (solo-prototypen) ----------
// Ingen gratisarmé — den börjar TOM och byggs enhet för enhet i NATION-panelen
function spawnArmy(countryId) {
  state.solo.army = { units: [], ll: capitalLL(countryId), at: countryId };
  updateArmyMarker();
}

function updateArmyMarker() {
  const s = state.solo;
  const a = s?.army;
  globe.setArmy(a && a.units.length
    ? { ll: a.ll, comp: compOf(a.units), color: soloInk(), warn: !!s.supplyBad }
    : null);
  // garnisoner i alla länder man bygger i — banér med BYGGARENS flagga (ditt hemland)
  const homeA2 = s?.home ? state.facts[s.home]?.a2 || null : null;
  const gl = Object.entries(s?.garrisons || {})
    .filter(([, units]) => units.length)
    .map(([cid, units]) => ({ ll: capitalLL(cid), comp: compOf(units), color: puppetColor(), a2: homeA2 }));
  globe.setGarrisons(gl);
}

// avstånd (radianer) från armén till närmaste eget territorium.
// Står armén INUTI ett eget land är försörjningen alltid tryggad (0).
function supplyDistance() {
  const s = state.solo;
  if (!s?.army) return 0;
  const inside = globe.countryAtLL(s.army.ll);
  if (inside && (s.claims[inside.id] || inside.id === s.home)) return 0;
  let min = Infinity;
  for (const cid of [s.home, ...Object.keys(s.claims)]) {
    const c = globe.getCountry(cid);
    if (!c) continue;
    min = Math.min(min, d3.geoDistance(s.army.ll, c.centroid), d3.geoDistance(s.army.ll, capitalLL(cid)));
  }
  return min === Infinity ? 0 : min;
}

// långt hemifrån utan logistik → trupperna börjar långsamt dö
function supplyTick() {
  const s = state.solo;
  if (!s?.army?.units.length) { s.supplyBad = 0; return; }
  const dist = supplyDistance();
  const range = logisticsRange(s.nation);
  if (dist <= range) {
    if (s.supplyBad) { toast('\u{2705} FÖRSÖRJNINGSLINJERNA ÅTERUPPRÄTTADE', 'amber', 4000); }
    s.supplyBad = 0;
    return;
  }
  s.supplyBad = (s.supplyBad || 0) + 1;
  if (s.supplyBad === 1) {
    toast('\u{26A0}\u{FE0F} LOGISTIKEN SVIKTAR — TRUPPERNA BÖRJAR LÅNGSAMT DÖ. VÄND OM ELLER FORSKA LOGISTIK!', 'red', 9000);
  }
  // max 2 HP/dag — man hinner alltid vända om, men det KOSTAR
  const excess = dist - range;
  const dmg = Math.min(2, 0.4 + excess * 2);
  for (const u of s.army.units) u.hp -= dmg;
  const before = s.army.units.length;
  s.army.units = s.army.units.filter((u) => u.hp > 0);
  const lost = before - s.army.units.length;
  if (lost > 0) toast(`\u{1F480} ${lost} ENHET${lost > 1 ? 'ER' : ''} FÖRLORAD${lost > 1 ? 'E' : ''} I FÄLT — LOGISTIKEN RÄCKER INTE`, 'red', 6000);
  if (!s.army.units.length) toast('ARMÉN HAR SVULTIT IHJÄL — EN NY MÅSTE BYGGAS HEMMA', 'red', 8000);
  updateArmyMarker();
}

// Arméer marscherar långsamt — restiden beror på avståndet
function armyFlyTo(targetLL, _ms, done) {
  const s = state.solo;
  const a = s.army;
  const dist = d3.geoDistance(a.ll, targetLL);
  const ms = 4000 + dist * 60000; // grannland ≈ 10 s, andra sidan jorden ≈ minuter
  const interp = d3.geoInterpolate(a.ll, targetLL);
  const t0 = performance.now();
  const token = (s._marchId = (s._marchId || 0) + 1);
  s.chase = null; // en ny marschorder avbryter en pågående genskjutning
  s.armyMoving = true;
  toast(`ARMÉN MARSCHERAR — FRAMME OM ~${Math.round(ms / 1000)} SEK`, '', 4000);
  const step = (t) => {
    if (s._marchId !== token) return; // avbruten av nyare order
    const k = Math.min(1, (t - t0) / ms);
    a.ll = interp(k);
    updateArmyMarker();
    if (k < 1) requestAnimationFrame(step);
    else { s.armyMoving = false; done?.(); }
  };
  requestAnimationFrame(step);
}

// ---------- landsfakta-panelen ----------
let selectedCountry = null;

// V5: vem äger landet EGENTLIGEN? Ett annekterat land är inte längre sig självt —
// det är en del av erövrarens rike och ska heta så. En lydstat däremot finns kvar
// som land, den lyder bara någon annan.
//   annexed → visa ERÖVRARENS namn (originalet som underrubrik)
//   puppet  → visa ORIGINALNAMNET + "lydstat under X"
function ownerInfo(cid) {
  const s = state.solo;
  const orig = (globe.getCountry(cid)?.name || '?').toUpperCase();
  const world = state.mode === 'tv' ? state.hostWorld : (s || state.aiWorldRemote || {});
  if (s?.claims?.[cid] && cid !== s.home) {
    const myName = (globe.getCountry(s.home)?.name || 'DITT RIKE').toUpperCase();
    // delat land: det är fortfarande sig självt, du äger bara en bit av det
    if (isSplit(cid)) return { kind: 'split', title: orig, orig, ownerName: myName, mine: true };
    return s.claims[cid].puppet
      ? { kind: 'puppet', title: orig, orig, ownerName: myName, mine: true }
      : { kind: 'annexed', title: myName, orig, ownerName: myName, mine: true };
  }
  const master = world?.aiPuppets?.[cid];
  if (master) {
    const mName = (world.aiEmpires?.[master]?.name || globe.getCountry(master)?.name || '?').toUpperCase();
    return { kind: 'puppet', title: orig, orig, ownerName: mName };
  }
  const conq = world?.aiOwned?.[cid];
  if (conq && conq !== cid) {
    const eName = (world.aiEmpires?.[conq]?.name || globe.getCountry(conq)?.name || '?').toUpperCase();
    return { kind: 'annexed', title: eName, orig, ownerName: eName };
  }
  return { kind: 'free', title: orig, orig, ownerName: null };
}

function refreshInfoPanel() {
  const panel = $('#infopanel');
  if (!selectedCountry) { show(panel, false); return; }
  const c = selectedCountry;
  const fact = state.facts[c.id] || {};
  // rubriken speglar vem landet tillhör, inte vad det en gång hette
  const own = ownerInfo(c.id);
  $('#iname').innerHTML = own.kind === 'annexed'
    ? `${own.title}<br><small style="font-size:6px;color:var(--holo-dim);letter-spacing:1px">\u{1F3F4} ANNEKTERADE ${own.orig}</small>`
    : own.kind === 'puppet'
    ? `${own.title}<br><small style="font-size:6px;color:var(--amber);letter-spacing:1px">\u{1F517} LYDSTAT UNDER ${own.ownerName}</small>`
    : own.kind === 'split'
    ? `${own.title}<br><small style="font-size:6px;color:var(--amber);letter-spacing:1px">\u{2702}\u{FE0F} DELVIS ERÖVRAT AV ${own.ownerName}</small>`
    : own.title;

  const flag = $('#fflag');
  // V5: har du hissat en egen fana visas den över dina länder
  // egen fana över dina länder — eller lydstatens nya fana i dess egna färger
  const sf = state.solo?.stateFlags?.[c.id];
  const other = !state.solo?.claims?.[c.id] && (state.players || []).find((p) => p.flagSpec && (p.home === c.id || p.claims?.includes?.(c.id)));
  const ownFlag = sf ? ideoFlag(c.id, sf.id) : (state.solo?.claims[c.id] && !isSplit(c.id) && myFlag())
    || (other ? { custom: cleanSpec(other.flagSpec), name: '' } : null);   // V5.20
  const fw = $('#fownflag');
  fw.innerHTML = ownFlag ? flagHtml(ownFlag, 34, 22) : '';
  fw.style.display = ownFlag ? 'block' : 'none';
  if (!ownFlag && fact.a2) {
    flag.src = `https://flagcdn.com/w80/${fact.a2.toLowerCase()}.png`;
    flag.style.display = 'block';
  } else {
    flag.style.display = 'none';
  }

  // V5.7: befolkningen lever — visa hur mycket den ändrats sedan start
  const popCh = fact.p0 ? (fact.p / fact.p0 - 1) * 100 : 0;
  $('#fpop').innerHTML = `<b>INVÅNARE:</b> ${fmtPop(fact.p)}`
    + (Math.abs(popCh) >= 0.05 ? ` <span style="color:${popCh > 0 ? '#4ae37a' : 'var(--red)'}">(${popCh > 0 ? '+' : '-'}${Math.abs(popCh).toFixed(1).replace('.', ',')} % SEDAN START)</span>` : '');
  $('#fcap').innerHTML = fact.c ? `<b>HUVUDSTAD:</b> ${fact.c.toUpperCase()}` : '';
  const nCities = (state.cities[c.id] || []).length;
  $('#fcity').innerHTML = nCities ? `<b>STÄDER:</b> ${nCities}` : '';

  // ideologi + doktrin + ledare på egna rader (för ALLA länder).
  // Egna länder speglar DIN nation direkt — även i multiplayer — och andra
  // spelares länder speglar deras senast synkade ideologi.
  const mine = state.solo?.claims[c.id] && (state.mode === 'solo' || state.mode === 'player');
  const ownerPlayer = state.mode !== 'solo' ? playerOwning(c.id) : null;
  let ideoObj, docName = '', leaderLine = '';
  if (mine && state.solo?.nation) {
    ideoObj = IDEOLOGIES[state.solo.nation.ideology];
    docName = state.solo.nation.doctrine && ideoObj?.doctrines?.[state.solo.nation.doctrine]?.name || '';
    if (state.solo.leader) leaderLine = `${state.solo.leader.n.toUpperCase()} — ${leaderDesc(state.solo.leader)}`;
  } else if (ownerPlayer?.ideoKey && IDEOLOGIES[ownerPlayer.ideoKey]) {
    ideoObj = IDEOLOGIES[ownerPlayer.ideoKey];
    docName = ownerPlayer.docKey && ideoObj?.doctrines?.[ownerPlayer.docKey]?.name || '';
    if (ownerPlayer.leader) leaderLine = `${ownerPlayer.leader.toUpperCase()}${ownerPlayer.leaderDesc ? ' — ' + ownerPlayer.leaderDesc : ''}`;
  } else {
    const wi = state.world?.[c.id] || countryIdeology(c.id);
    ideoObj = IDEOLOGIES[wi.ideology];
    docName = wi.doctrine && ideoObj?.doctrines?.[wi.doctrine]?.name || '';
    const wl = worldCtx().world?.leaders?.[c.id];
    if (wl) leaderLine = `${wl.n.toUpperCase()} — ${leaderDesc(wl)}`;
  }
  $('#fideo').innerHTML = ideoObj
    ? `<b>IDEOLOGI:</b> ${ideoObj.icon} ${ideoObj.name.toUpperCase()}`
    : '';
  $('#fdoc').innerHTML = docName ? `<b>DOKTRIN:</b> ${docName.toUpperCase()}` : '';
  // tillfällig ledare sitter till nästa val
  $('#fleader').innerHTML = leaderLine
    ? `<b>\u{1F3A9} LEDARE:</b> <span style="color:var(--amber)">${leaderLine}</span>`
    : '';
  const BIOME_ICON = { GRAS: '\u{1F33E}', SNO: '\u{2744}\u{FE0F}', OKEN: '\u{1F3DC}\u{FE0F}', DJUNGEL: '\u{1F334}', SAVANN: '\u{1F992}', TAIGA: '\u{1F332}', HOGLAND: '\u{1F3D4}\u{FE0F}', STEPP: '\u{1F40E}' };
  const bio = biomeFor(c);
  $('#ftype').innerHTML = `<b>LANDSTYP:</b> ${BIOME_ICON[bio] || ''} ${BIOMES[bio]?.name || bio}`;
  // V5: världsplacering i landkortet
  const rk = (state.rankCache ||= { at: 0, rows: [] });
  if (Date.now() - rk.at > 4000) { rk.rows = computeRanking(); rk.at = Date.now(); }
  const myRank = rk.rows.find((r) => r.cid === c.id);
  $('#frank').innerHTML = myRank
    ? `<b>VÄRLDSPLACERING:</b> ${medalFor(myRank.place)} #${myRank.place} <span style="color:var(--holo-dim)">(${myRank.score} POÄNG)</span>`
    : '';
  // V5.6: verklig statistik för landet (för ett rike: hela rikets värden)
  if (hasIndicatorData() && baseOfInd(c.id)) {
    const irows = computeIndicatorRows();
    const realmRow = irows.find((r) => r.key === c.id);
    const so = state.solo;
    const mineC = so?.stats && (so.home === c.id || (so.claims?.[c.id] && !isSplit(c.id)));
    const ownerC = worldCtx().world?.aiOwned?.[c.id] || c.id;
    const v = realmRow?.ind || countryIndicators(c.id, mineC ? myTotalsFor(c.id) : nationTotalsOf(ownerC),
      baselineTotalsOf(c.id), mineC ? so.nation?.laws : state.world?.[ownerC]?.laws || null);
    const placeOf = (id) => {
      if (!realmRow) return '';
      const r = rankBy(irows, id).find((x) => x.key === c.id);
      return r ? ` <span style="color:var(--amber)">#${r.place}</span>` : '';
    };
    if (v) {
      $('#frank').innerHTML += `${myRank ? '<br>' : ''}<b>BNP PER CAPITA:</b> ${fmtInd('gdppc', v.gdppc)}${placeOf('gdppc')}`
        + `<br><b>HDI:</b> ${fmtInd('hdi', v.hdi)}${placeOf('hdi')} &nbsp;<b>LIVSLÄNGD:</b> ${fmtInd('life', v.life)}`;
    }
  }
  const rel = religionFor(c.id);
  const stKey = stanceOf(worldCtx().world || {}, c.id);
  const st = STANCES[stKey] || STANCES.neutral;
  // V5.8: kalla krig och nyliga revolutioner syns direkt i landsfakta
  const wld = geoWorld();
  const homeId = state.mode === 'solo' ? state.solo?.home : null;
  const cold = coldWarsOf(wld.coldWars, c.id)
    .map((cw) => `<br><b>\u{2744}\u{FE0F} KALLT KRIG:</b> <span style="color:#9fd8ff">MOT ${otherSide(cw, c.id) === homeId ? 'DIG' : cname(otherSide(cw, c.id))} — ${tensionLabel(cw.tension)}</span>`).join('');
  const rev = (wld.revolutions || []).find((r) => r.cid === c.id);
  const revLine = rev
    ? `<br><b>${rev.kind === 'kupp' ? '\u{1F396}\u{FE0F} KUPP' : '\u{270A} REVOLUTION'}:</b> <span style="color:var(--amber)">DAG ${rev.day} — ${(IDEOLOGIES[rev.from]?.name || rev.from).toUpperCase()} \u{2192} ${(IDEOLOGIES[rev.to]?.name || rev.to).toUpperCase()}</span>`
    : '';
  $('#freli').innerHTML = `<b>RELIGION:</b> ${faithLine(c.id)}`
    + `<br><b>HÅLLNING:</b> <span style="color:${st.color}">${st.icon} ${st.name}</span>`
    + `<br><span style="font-size:6px;color:var(--holo-dim)">${st.desc}</span>`
    + cold + revLine;
  const part = state.solo?.partial?.[c.id];
  const inc = countryIncomeOf(fact.p, c.id) * (part?.share ?? 1);
  const mineInc = state.solo?.claims[c.id];
  const itg = integOf(c.id);
  const factor = itg ? phaseOf(itg.pct).income : 1;
  // V5.23: ditt eget land växer med din forskning och det du investerat där
  const yNow = mineInc ? countryYield(c.id) : inc;
  const gro = mineInc ? countryGrowth(c.id) : 1;
  $('#finc').innerHTML = (part ? `<b style="color:var(--amber)">DIN DEL:</b> ${part.taken}/${part.of} ORTER (${Math.round(part.share * 100)}%) — RESTEN ÄR SJÄLVSTÄNDIG<br>` : '')
    + `<b>INKOMST:</b> ${yNow >= 0 ? '+' : ''}${money(Math.round(yNow * 10) / 10)}/DAG`
    + (mineInc ? (gro > 1.005 ? ` <span style="color:#4ae37a">(GRUND ${money(inc)} \u{00D7}${gro.toFixed(2).replace(".", ",")} TILLVÄXT)</span>` : '')
      + (factor < 1 ? ` <span style="color:var(--red)">EJ INTEGRERAT</span>` : '')
      : ' <span style="color:var(--holo-dim)">VID ERÖVRING</span>');

  renderFactDev(c);

  const fres = $('#fres');
  fres.innerHTML = '';
  for (const r of resourcesOf(c.id)) {
    const chipEl = document.createElement('span');
    chipEl.className = 'reschip';
    chipEl.style.borderColor = RESOURCES[r].color;
    chipEl.textContent = `${RESOURCES[r].icon} ${RESOURCES[r].name.toUpperCase()}`;
    fres.appendChild(chipEl);
  }

  const claim = claimsMap()[c.id];
  const claimBtn = $('#claimbtn');
  const attackBtn = $('#attackbtn');
  const nationBtn = $('#nationbtn');
  const justifyBtn = $('#justifybtn');
  const wpBtn = $('#wpbtn');
  show(claimBtn, false);
  show(attackBtn, false);
  show(nationBtn, false);
  show(justifyBtn, false);
  show(wpBtn, false);
  show($('#nukebtn'), false);
  show($('#interceptbtn'), false);
  show($('#movebtn'), false);
  if ($('#erafree')) show($('#erafree'), false);   // HISTORISKA STARTÅR
  const fb = $('#fbuild');
  fb.innerHTML = '';
  show(fb, false);
  const ftr = $('#ftrade');
  ftr.innerHTML = '';
  show(ftr, false);
  $('#finteg').innerHTML = '';
  show($('#finteg'), false);
  $('#fdiplo').innerHTML = '';
  show($('#fdiplo'), false);

  if (state.mode === 'solo' || (state.mode === 'player' && state.solo)) {
    const s = state.solo;
    // ett delat land visas som ett eget land (resten är självständig) — utom
    // när din bit gör uppror, då gäller upprorskontrollerna först
    if (s.claims[c.id] && (!isSplit(c.id) || integOf(c.id)?.revolt)) {
      $('#istatus').textContent = s.claims[c.id].puppet ? 'DIN LYDSTAT' : 'DITT TERRITORIUM';
      $('#istatus').style.color = soloInk();
      show(nationBtn, !!s.nation);
      if (s.army?.units.length && s.army.at !== c.id && !state.battle) {
        $('#movebtn').innerHTML = `\u{1F6A9} FLYTTA ARMÉN HIT${s.garrisons?.[c.id]?.length ? ' (SLÅ IHOP MED GARNISONEN)' : ''}`;
        show($('#movebtn'), true);
      }
      // pågående uppror i egen provins — slå ner det
      if (integOf(c.id)?.revolt) {
        $('#istatus').textContent = `\u{1F525} UPPROR — ${countryArmy(c.id).units.length} REBELLER`;
        $('#istatus').style.color = 'var(--red)';
        if (s.army?.units.length && !state.battle) {
          attackBtn.innerHTML = '\u{1F525} SLÅ NER UPPRORET';
          show(attackBtn, true);
        }
      } else {
        attackBtn.innerHTML = '\u{2694} ANFALL MED ARMÉN';
      }
      renderFactIntegration(c);
      renderFactBuild(c);
    } else if (!s.home) {
      $('#istatus').textContent = 'FRITT TERRITORIUM';
      $('#istatus').style.color = '';
      claimBtn.textContent = 'GÖR TILL HEMLAND';
      show(claimBtn, true);
      renderEraChoice(c, claimBtn);   // HISTORISKA STARTÅR: ett land i ett rike
    } else {
      const defUnits = state.mode === 'solo' ? countryArmy(c.id).units : defenderArmy(c, state.facts[c.id]);
      const defN = defUnits.length;
      const ownerP = state.mode === 'player' ? playerOwning(c.id) : null;
      const world = state.mode === 'player' ? (state.aiWorldRemote || {}) : s;
      // V5: skilj på annekterat (uppgått i erövraren) och lydstat (finns kvar)
      let conqTxt = ownerP ? ` • TILLHÖR ${ownerP.name.toUpperCase()}`
        : own.kind === 'annexed' ? ` • ANNEKTERAT AV ${own.ownerName}`
        : own.kind === 'puppet' ? ` • LYDSTAT UNDER ${own.ownerName}` : '';
      const threat = (world.aiWars || []).find((w) => w.target === c.id) || (world.moving || []).find((m) => m.target === c.id);
      if (threat) conqTxt += ` • \u{26A0}\u{FE0F} HOTAS AV ${cname(threat.att)}`;
      // delat land: din bit sköts härifrån också, resten är ett eget land
      const split = isSplit(c.id);
      if (split) {
        show(nationBtn, !!s.nation);
        if (s.army?.units.length && s.army.at !== c.id && !state.battle) {
          $('#movebtn').innerHTML = `\u{1F6A9} FLYTTA ARMÉN TILL DIN DEL${s.garrisons?.[c.id]?.length ? ' (SLÅ IHOP MED GARNISONEN)' : ''}`;
          show($('#movebtn'), true);
        }
        renderFactIntegration(c);
        renderFactBuild(c);
      }
      const setStatus = (text, color) => {
        $('#istatus').innerHTML = (split ? `<span style="color:${soloInk()}">\u{2702}\u{FE0F} EN DEL ÄR DIN — RESTEN ÄR SJÄLVSTÄNDIG</span><br>` : '') + text;
        $('#istatus').style.color = color;
      };
      const war = s.wars[c.id];
      // s8: en koalitionspartners land går inte att anfalla – inte heller under vapenvilan efter att någon lämnat
      const mig = state.mode === 'player' ? state.players.find((p) => p.id === net.myId) || state.me : null;
      if (ownerP && (samKoal(mig, ownerP) || koalFred(mig, ownerP))) {
        setStatus(`FÖRSVAR: ${soldiersText(defUnits)} (${defN} FÖRBAND)${conqTxt}`, '');
        $('#istatus').innerHTML += samKoal(mig, ownerP)
          ? `<br><span style="color:#4ae37a">\u{1F91D} DIN KOALITION — NI KAN INTE ANFALLA VARANDRA</span>`
          : `<br><span style="color:var(--holo)">\u{1F54A}\u{FE0F} VAPENVILA EFTER KOALITIONEN</span>`;
        renderFactDiplomacy(c);
        renderFactTrade(c);
      } else if (!war) {
        const truce = truceLeft(c.id);
        setStatus(`FÖRSVAR: ${soldiersText(defUnits)} (${defN} FÖRBAND)${conqTxt}`, '');
        if (truce) {
          $('#istatus').innerHTML += `<br><span style="color:var(--holo)">\u{1F54A}\u{FE0F} VAPENVILA — ${Math.ceil(truce)} DAGAR KVAR</span>`;
        } else if (isAlly(c.id)) {
          $('#istatus').innerHTML += `<br><span style="color:#4ae37a">\u{1F91D} ALLIERAD — NI FÖRSVARAR VARANDRA</span>`;
        } else if (s.army?.units.length && !state.battle) {
          show(justifyBtn, true);
        }
        renderFactDiplomacy(c);
        renderFactTrade(c);
      } else if (war.status === 'justifying') {
        setStatus(`RÄTTFÄRDIGAR KRIG (${CASUS_BELLI[war.cb].name.toUpperCase()}) — ${war.days} DAGAR KVAR${conqTxt}`, 'var(--amber)');
        show(wpBtn, true);
        renderFactTrade(c, true); // aktiva avtal ska kunna sägas upp även under krig
      } else {
        setStatus(`KRIG RÄTTFÄRDIGAT: ${CASUS_BELLI[war.cb].name.toUpperCase()} — REDO ATT ANFALLA${conqTxt}`, 'var(--red)');
        if (s.army?.units.length && !state.battle) show(attackBtn, true);
        if (!state.battle && hasUnlock(s.nation, 'nuke')) show($('#nukebtn'), true);
        show(wpBtn, true);
        renderFactTrade(c, true);
      }
    }
  } else if (claim) {
    const mine = state.me && state.me.home === c.id;
    // utropade riken syns för alla — även på TV:n och andra spelares skärmar
    const owner = playerOwning(c.id);
    const form = owner?.formation;
    $('#istatus').innerHTML = (mine ? 'DITT HEMLAND' : `TAGET AV ${claim.playerName.toUpperCase()}`)
      + (form ? `<br><span style="color:var(--amber)">${form.icon || ''} ${form.name.toUpperCase()}</span>` : '');
    $('#istatus').style.color = claim.color;
  } else {
    $('#istatus').textContent = 'FRITT TERRITORIUM';
    $('#istatus').style.color = '';
    claimBtn.textContent = 'GÖR TILL HEMLAND';
    show(claimBtn, state.mode === 'player');
  }
  renderFactRelease(c);   // SLÄPP FRITT
  show(panel, true);
}

// SLÄPP FRITT i landkortet: syns för varje land under din flagga utom hemlandet (inte efter en
// statskupp — den ger inget land). Två tryck: det första visar vad som händer, det andra släpper.
let releaseArmed = null;
function renderFactRelease(c) {
  let el = $('#frelease');
  if (!el) {
    el = document.createElement('div');
    el.id = 'frelease';
    $('#fbuild').after(el);
  }
  el.innerHTML = '';
  const s = state.solo;
  const own = (state.mode === 'solo' || state.mode === 'player') && s?.nation && s.claims?.[c.id] && c.id !== s.home;
  if (!own) { show(el, false); if (releaseArmed === c.id) releaseArmed = null; return; }
  const armed = releaseArmed === c.id;
  const blocked = releaseBlocked(c.id);
  if (armed) {
    const box = document.createElement('div');
    box.className = 'isub';
    box.style.cssText = 'font-size:7px;line-height:1.9;margin-top:5px;border:1px solid var(--amber);padding:4px 5px';
    box.innerHTML = `\u{1F54A}\u{FE0F} <b>SLÄPPA ${cname(c.id)} FRITT?</b><br>` + releaseSummaryHtml(c.id);
    el.appendChild(box);
  }
  const btn = document.createElement('button');
  btn.className = 'btn' + (armed ? ' amber' : '');
  btn.style.marginTop = '5px';
  btn.innerHTML = armed ? `\u{2714} JA, SLÄPP ${cname(c.id)} FRITT` : `\u{1F54A}\u{FE0F} SLÄPP FRITT <small>${RELEASE_PP} \u{2696}\u{FE0F}</small>`;
  if (blocked) { btn.disabled = true; btn.title = blocked; }
  btn.addEventListener('click', () => {
    if (blocked) { warn(blocked); return; }
    if (!armed) { releaseArmed = c.id; refreshInfoPanel(); return; }
    releaseArmed = null;
    releaseCountry(c.id);
  });
  el.appendChild(btn);
  if (armed) {
    const no = document.createElement('button');
    no.className = 'btn';
    no.style.marginTop = '3px';
    no.textContent = 'AVBRYT';
    no.addEventListener('click', () => { releaseArmed = null; refreshInfoPanel(); });
    el.appendChild(no);
  }
  show(el, true);
}

// V5: infrastruktur + stadsnivå för landet. Syns för ALLA länder (så du ser hur
// utvecklad en granne är innan du ger dig på den); äger du landet kan du bygga.
function renderFactDev(c) {
  const el = $('#fdev');
  el.innerHTML = '';
  const world = worldCtx().world;
  const d = devOf(world, c.id);
  const mine = !!state.solo?.claims?.[c.id];
  for (const kind of ['infra', 'tier']) {
    const lvl = d[kind] || 0;
    const row = document.createElement('div');
    row.className = 'devrow';
    row.innerHTML = `<span class="dvname">${DEV_KINDS[kind].icon} ${DEV_KINDS[kind].name}</span>`
      + `<span class="devbar"><i style="width:${lvl}%;background:${devColor(lvl)}"></i></span>`
      + `<span class="dvlvl">${lvl} <span style="color:${devColor(lvl)}">${devLabel(lvl)}</span></span>`;
    el.appendChild(row);
    if (!mine || !state.solo?.nation) continue;
    const queued = (state.solo.devQueue || []).filter((q) => q.cid === c.id && q.kind === kind).length;
    if (lvl + queued * DEV_STEP >= DEV_MAX) continue;
    // en etapp (+25) eller hela vägen, betald på en gång. Hela riket byggs ut i RIKSPLANEN
    const wrap = document.createElement('div');
    wrap.className = 'armybuild';
    for (const steps of [5, 20]) {
      const p = devPlan(c.id, kind, steps);
      if (!p.steps || (steps === 20 && p.steps <= 5)) continue;
      const nej = !canAfford(p.money) ? poorWhy(p.money) : state.solo.res.rp < p.rp ? `KRÄVER ${p.rp} \u{1F52C} — DU HAR ${Math.round(state.solo.res.rp)}` : null;
      const btn = document.createElement('button');
      btn.className = 'armybtn';
      btn.innerHTML = `\u{1F528} ${steps === 20 ? 'TILL MAX' : 'BYGG UT'} +${p.steps * DEV_STEP}<br>${money(p.money)} + ${p.rp} \u{1F52C} \u{00B7} ${p.days} DAGAR`
        + (steps === 5 && queued ? `<br><span style="color:var(--amber)">${queued} REDAN I KÖN</span>` : '');
      if (nej) { btn.disabled = true; btn.title = nej; }
      btn.addEventListener('click', () => { if (nej) { warn(nej); return; } queueDev(c.id, kind, p.steps); });
      wrap.appendChild(btn);
    }
    el.appendChild(wrap);
  }
  // vad din samlade nivå ger dig just nu
  if (mine) {
    // V5.23: varje land LÄGGER TILL i riket (devModsRealm) — och växer självt med det du satsar
    const m = state.solo.nationSources?.development || devModsRealm(world, devWeights());
    const bits = Object.entries(m).filter(([, v]) => v).map(([k, v]) => `+${v} ${STATS[k].name.toUpperCase()}`);
    const g = countryGrowth(c.id);
    const note = document.createElement('div');
    note.style.cssText = 'font-size:6px;color:var(--holo-dim);line-height:1.9;margin-top:3px';
    note.innerHTML = `LANDETS EKONOMI: <span style="color:#4ae37a">\u{00D7}${g.toFixed(2).replace(".", ",")}</span> AV DIN FORSKNING OCH DET DU BYGGT HÄR`
      + `<br>HELA RIKETS BONUS (VARJE LAND LÄGGER TILL)${bits.length ? `: <span style="color:#4ae37a">${bits.join(', ')}</span>` : ': INGEN ÄN'}`;
    el.appendChild(note);
  }
}

// V5: relationsraden + allians-knappen i landkortet
function renderFactDiplomacy(c) {
  const s = state.solo;
  const el = $('#fdiplo');
  el.innerHTML = '';
  if (!s?.nation || (s.claims[c.id] && !isSplit(c.id))) { show(el, false); return; }
  const rel = Math.round(relOf(c.id));
  const lab = relLabel(rel);
  const ally = isAlly(c.id);
  const head = document.createElement('div');
  head.style.cssText = 'font-size:7px;line-height:1.9;margin-bottom:4px';
  head.innerHTML = `<b>RELATION:</b> <span style="color:${lab.color}">${rel > 0 ? '+' : ''}${rel} ${lab.name}</span>`
    + (ally ? ' <span style="color:#4ae37a">\u{1F91D} ALLIERAD</span>' : '');
  el.appendChild(head);
  // HISTORIENS ÄRR: ideologin som landet aldrig förlåtit — eller som ditt folk avskyr hos dem
  const gr = mutualGrudge(s.nation, s.home, ideoOf(c.id), c.id);
  if (gr.v >= GRUDGE_SHOW) {
    const hb = document.createElement('div');
    hb.className = 'grudge';
    hb.style.cssText = `font-size:7px;line-height:2;color:${gr.v >= 65 ? 'var(--red)' : 'var(--amber)'}`;
    hb.innerHTML = gr.dir === 'they'
      ? `\u{1F525} <b>${gr.v >= 45 ? 'HATAR' : 'OGILLAR'} DIN IDEOLOGI</b> (${hateLabel(gr.v)}) <span style="color:var(--holo-dim)">— ${gr.why}</span>`
      : `\u{1F525} <b>DITT FOLK AVSKYR DERAS IDEOLOGI</b> (${hateLabel(gr.v)}) <span style="color:var(--holo-dim)">— ${gr.why}</span>`;
    el.appendChild(hb);
  }
  // tillhör landet ett AI-block? det gör en attack farligare — hela blocket ser det
  const aib = aiBlocOf(c.id);
  if (aib) {
    const bi = document.createElement('div');
    bi.style.cssText = 'font-size:7px;color:var(--amber);line-height:2';
    bi.innerHTML = `\u{1F91D} <b>${aib.name}</b> <span style="color:var(--holo-dim)">— ${aib.members.length} MEDLEMMAR`
      + `${aib.rules.includes('defense') ? ', FÖRSVARSPAKT' : ''}</span>`;
    el.appendChild(bi);
  }
  // BUG-FIX: förut gick det inte att komma en allierad till undsättning.
  // Är de under angrepp visas nu en knapp som skickar din armé dit — är
  // fiendens styrka redan på marsch blir det en mötesstrid.
  if (ally) {
    const world = worldCtx().world;
    const march = (world.moving || []).find((m) => m.target === c.id);
    const war = (world.aiWars || []).find((w) => w.target === c.id);
    if (march || war) {
      const who = cname(march?.att || war.att);
      const box = document.createElement('div');
      box.style.cssText = 'font-size:7px;color:var(--red);line-height:2;margin:4px 0';
      box.innerHTML = `\u{2694}\u{FE0F} <b>${cname(c.id)} ANFALLS AV ${who}</b>`;
      el.appendChild(box);
      const help = document.createElement('button');
      help.className = 'btn amber';
      help.innerHTML = march ? '🛡️ GENSKJUT ANFALLET' : '🛡️ SKICKA ARMÉN TILL UNDSÄTTNING';
      help.addEventListener('click', () => helpAlly(c.id, march));
      el.appendChild(help);
    }
  }
  // block: bjud in landet
  const bl = myBloc();
  if (bl && !bl.members.includes(c.id)) {
    const ib = document.createElement('button');
    ib.className = 'btn';
    ib.innerHTML = `\u{1F91D} BJUD IN TILL ${bl.name} <small>(${BLOC_INVITE_COST} \u{2696}\u{FE0F})</small>`;
    ib.addEventListener('click', () => inviteToBloc(c.id));
    el.appendChild(ib);
  } else if (bl) {
    const m = document.createElement('div');
    m.style.cssText = 'font-size:7px;color:#4ae37a;line-height:2';
    m.textContent = `\u{1F91D} MEDLEM I ${bl.name}`;
    el.appendChild(m);
  }
  if (!ally) {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.innerHTML = `\u{1F91D} FÖRESLÅ ALLIANS <small>(KRÄVER RELATION ${ALLY_MIN_REL})</small>`;
    // V5: ideologin kan göra allians omöjlig oavsett hur bra relationen är
    const bond = autoBond(c.id);   // 5.39: två diktaturer bryr sig inte om ideologins avgrund
    const ideoWall = bond ? null : allyBlockedBy(s.nation, ideoOf(c.id));
    const blocked = ideoWall ? ideoWall
      : rel < ALLY_MIN_REL ? `RELATIONEN ÄR FÖR SVAG (${rel}/${ALLY_MIN_REL})`
      : s.wars[c.id] ? 'NI ÄR I KONFLIKT' : null;
    if (blocked) { btn.disabled = true; btn.title = blocked; }
    btn.addEventListener('click', () => {
      if (blocked) { warn(blocked); return; }
      const world = worldCtx().world;
      const threatened = (world.aiWars || []).some((w) => w.target === c.id);
      if (bond ? aiAcceptsAlliance(rel + 15, stanceOf(world, c.id), threatened)
        : aiAcceptsAlliance(rel, stanceOf(world, c.id), threatened, s.nation, ideoOf(c.id))) {
        (s.allies ||= []).push(c.id);
        (s.allySince ||= {})[c.id] = s.clock.day;   // 5.38.1: efter ett år kan alliansen bli en union
        relChange(c.id, REL_EVENTS.ally, 'ALLIANS SLUTEN');
        toast(`\u{1F91D} ALLIANS MED ${c.name.toUpperCase()} — NI FÖRSVARAR VARANDRA`, 'amber', 8000);
        logEvent(`\u{1F91D} ALLIANS MED ${cname(c.id)}`, { mine: true });
      } else {
        relChange(c.id, -5);
        toast(`${c.name.toUpperCase()} TACKAR NEJ TILL ALLIANS — BYGG RELATIONEN FÖRST`, 'red', 6000);
      }
      refreshInfoPanel();
    });
    el.appendChild(btn);
    const gift = document.createElement('button');
    gift.className = 'btn';
    gift.innerHTML = `\u{1F381} SKICKA GÅVA (${money(200)}) <small>+12 RELATION</small>`;
    gift.addEventListener('click', () => {
      if (!canAfford(200)) { warn('FÖR LITE PENGAR'); return; }
      s.res.money -= 200;
      relChange(c.id, REL_EVENTS.gift, 'GÅVA MOTTAGEN');
      renderResbar();
      toast(`\u{1F381} GÅVA TILL ${c.name.toUpperCase()} — RELATIONEN FÖRBÄTTRAS`, 'amber', 5000);
      refreshInfoPanel();
    });
    el.appendChild(gift);
  } else {
    const brk = document.createElement('button');
    brk.className = 'btn warbtn';
    brk.textContent = '\u{1F494} BRYT ALLIANSEN';
    brk.addEventListener('click', () => {
      s.allies = s.allies.filter((x) => x !== c.id);
      relChange(c.id, REL_EVENTS.breakAlly, 'ALLIANSEN BRUTEN');
      toast(`ALLIANSEN MED ${c.name.toUpperCase()} ÄR BRUTEN`, 'red', 6000);
      refreshInfoPanel();
    });
    el.appendChild(brk);
  }
  renderPeacefulJoin(c, el);
  show(el, true);
}

// ---------- 5.38.1 VINNA UTAN KRIG (apprapporten s6) ----------
// En allians som hållit ett år och har en relation på minst 80 kan bli en UNION: landet ansluter sig frivilligt
// och börjar långt fram i integrationen. Ett grannland med samma (eller nästan samma) ideologi kan hålla en
// FOLKOMRÖSTNING om att ansluta sig. Ett sätt att växa för den som förlorar strider.
const UNION_DAYS = 120, UNION_REL = 80, UNION_PP = 40, VOTE_REL = 55, VOTE_PP = 30, VOTE_GAP = 22, VOTE_WAIT = 360;
function joinBlocked(cid) {
  const s = state.solo;
  if (state.mode !== 'solo' || !s?.nation) return 'BARA I SOLOSPEL';
  if (s.claims[cid]) return 'LANDET ÄR REDAN DITT';
  if (s.aiOwned?.[cid] || s.aiPuppets?.[cid]) return 'LANDET LYDER UNDER ETT ANNAT RIKE';
  if (s.wars?.[cid]) return 'NI ÄR I KONFLIKT';
  if ((worldCtx().world.aiWars || []).some((w) => w.att === cid)) return 'LANDET FÖR KRIG';
  return null;
}
function unionReady(cid) {
  const s = state.solo;
  if (!isAlly(cid)) return { ok: false };
  s.allySince ||= {};
  s.allySince[cid] ??= s.clock.day;   // allianser från före 5.38.1 räknas från nu
  const left = Math.max(0, Math.ceil(s.allySince[cid] + UNION_DAYS - s.clock.day));
  const rel = Math.round(relOf(cid));
  const why = joinBlocked(cid) || (left ? `ALLIANSEN MÅSTE HÅLLA ETT ÅR TILL (${left} DAGAR KVAR)` : rel < UNION_REL ? `RELATIONEN MÅSTE VARA MINST ${UNION_REL} (NU ${rel})` : s.res.pp < UNION_PP ? `KRÄVER ${UNION_PP} \u{2696}\u{FE0F}` : null);
  return { ok: !why, why, left, rel };
}
// chansen att folket röstar ja: relationen, ideologin, din stabilitet och hur mycket större du är
function voteChance(cid) {
  const s = state.solo;
  const rel = relOf(cid), gap = ideoGap(cid);
  const stab = s.stats?.stability?.total ?? 0;
  const myPop = Object.keys(s.claims).reduce((a, x) => a + (state.facts[x]?.p || 0), 0);
  const theirPop = state.facts[cid]?.p || 1;
  const size = Math.max(-20, Math.min(15, Math.log2(myPop / theirPop) * 5));
  return Math.max(0.1, Math.min(0.85, 0.3 + (rel - VOTE_REL) * 0.008 + (VOTE_GAP - gap) * 0.006 + stab * 0.002 + size / 100));
}
function voteReady(cid) {
  const s = state.solo;
  if (isAlly(cid) || !isAdjacentToRealm(cid)) return { ok: false, hide: true };
  const gap = ideoGap(cid);
  if (gap > VOTE_GAP) return { ok: false, hide: true };
  s.joinTried ||= {};
  const wait = s.joinTried[cid] != null ? Math.max(0, Math.ceil(s.joinTried[cid] + VOTE_WAIT - s.clock.day)) : 0;
  const rel = Math.round(relOf(cid));
  const why = joinBlocked(cid) || (wait ? `FOLKET SA NEJ – NY OMRÖSTNING OM ${wait} DAGAR` : rel < VOTE_REL ? `RELATIONEN MÅSTE VARA MINST ${VOTE_REL} (NU ${rel})` : s.res.pp < VOTE_PP ? `KRÄVER ${VOTE_PP} \u{2696}\u{FE0F}` : null);
  return { ok: !why, why };
}
function peacefulJoin(cid, how) {
  const s = state.solo;
  const held = s.aiOwned?.[cid];
  delete s.aiOwned?.[cid];
  delete s.aiPuppets?.[cid];
  if (held && s.aiEmpires?.[held]) s.aiEmpires[held].owned = s.aiEmpires[held].owned.filter((x) => x !== cid);
  s.claims[cid] = { color: soloColor(), playerName: 'DU' };
  startIntegration(cid, how);
  if (s.integ?.[cid]) s.integ[cid].pct = Math.max(s.integ[cid].pct, how === 'union' ? 60 : 40);
  // landets egen armé går över till dig och vaktar landet
  const own = countryArmy(cid).units || [];
  if (own.length) { (s.garrisons ||= {})[cid] = [...(s.garrisons[cid] || []), ...own.map((u) => ({ ...u, side: 0 }))]; countryArmy(cid).units = []; }
  s.allies = (s.allies || []).filter((x) => x !== cid);
  delete s.allySince?.[cid];
  delete s.truces?.[cid];
  const nb = Object.keys(state.facts).filter((x) => x !== cid && !s.claims[x] && globe.bordersAny?.(x, [cid]));
  for (const x of nb) relChange(x, 4);
  recomputeNation();
  applyState();
  renderResbar();
  refreshInfoPanel();
}
function renderPeacefulJoin(c, el) {
  const s = state.solo;
  if (state.mode !== 'solo' || !s?.nation || s.claims[c.id]) return;
  if (isAlly(c.id)) {
    const u = unionReady(c.id);
    const b = document.createElement('button');
    b.className = u.ok ? 'btn amber' : 'btn';
    b.innerHTML = `\u{1F451} FÖRESLÅ UNION <small>(${UNION_PP} \u{2696}\u{FE0F})</small>`;
    if (!u.ok) { b.disabled = true; b.title = u.why; }
    b.addEventListener('click', () => {
      const r = unionReady(c.id);
      if (!r.ok) { warn(r.why); return; }
      s.res.pp -= UNION_PP;
      peacefulJoin(c.id, 'union');
      toast(`\u{1F451} ${cname(c.id)} OCH DITT RIKE ÄR NU EN UNION — UTAN ETT SKOTT`, 'amber', 9000);
      logEvent(`\u{1F451} UNION MED ${cname(c.id)}`, { mine: true });
    });
    el.appendChild(b);
    if (!u.ok && u.why) { const n = document.createElement('div'); n.className = 'joinwhy'; n.textContent = u.why; el.appendChild(n); }
    return;
  }
  const v = voteReady(c.id);
  if (v.hide) return;
  const b = document.createElement('button');
  b.className = v.ok ? 'btn amber' : 'btn';
  b.innerHTML = `\u{1F5F3}\u{FE0F} FOLKOMRÖSTNING OM ANSLUTNING <small>(${VOTE_PP} \u{2696}\u{FE0F} · ${Math.round(voteChance(c.id) * 100)} % JA)</small>`;
  if (!v.ok) { b.disabled = true; b.title = v.why; }
  b.addEventListener('click', () => {
    const r = voteReady(c.id);
    if (!r.ok) { warn(r.why); return; }
    s.res.pp -= VOTE_PP;
    const p = voteChance(c.id);
    const yes = Math.round((Math.random() * 0.3 - 0.15 + p) * 100);
    if (Math.random() < p) {
      peacefulJoin(c.id, 'vote');
      toast(`\u{1F5F3}\u{FE0F} ${cname(c.id)} RÖSTADE JA (${Math.max(51, yes)} %) — LANDET ANSLUTER SIG TILL DITT RIKE`, 'amber', 9000);
      logEvent(`\u{1F5F3}\u{FE0F} ${cname(c.id)} ANSLÖT SIG EFTER EN FOLKOMRÖSTNING`, { mine: true });
    } else {
      (s.joinTried ||= {})[c.id] = s.clock.day;
      relChange(c.id, -5);
      toast(`\u{1F5F3}\u{FE0F} ${cname(c.id)} RÖSTADE NEJ (${Math.min(49, Math.max(15, yes))} % JA) — BYGG RELATIONEN OCH FÖRSÖK OM ETT ÅR`, 'red', 8000);
      refreshInfoPanel();
    }
  });
  el.appendChild(b);
  if (!v.ok && v.why) { const n = document.createElement('div'); n.className = 'joinwhy'; n.textContent = v.why; el.appendChild(n); }
}

// Integrationspanelen: mätare, faser och möjligheten att köpa på integrationen
function renderFactIntegration(c) {
  const s = state.solo;
  const el = $('#finteg');
  const it = integOf(c.id);
  el.innerHTML = '';
  if (!it || !s?.nation) { show(el, false); return; }
  const pct = it.pct;
  const idx = phaseIndex(pct);
  const ph = PHASES[idx];
  const tier = s.nation.research?.integration || 0;
  const cost = pushCost(state.facts[c.id]?.p, pct, tier);
  const myRel = religionFor(s.home), theirRel = religionFor(c.id);
  const theirIdeo = (state.world?.[c.id] || countryIdeology(c.id)).ideology;
  const adj = isAdjacentToRealm(c.id);
  const troops = forcesIn(c.id);
  const needed = neededIn(c.id);
  const rate = integRate(c.id);
  const daysLeft = rate > 0.02 ? Math.ceil((100 - pct) / rate) : null;

  const up = rate > 0.02, down = rate < -0.02;
  const arrow = up ? '\u{2B06}\u{FE0F}' : down ? '\u{2B07}\u{FE0F}' : '\u{27A1}\u{FE0F}';
  const col = up ? '#4ae37a' : down ? 'var(--red)' : 'var(--holo-dim)';
  const head = document.createElement('div');
  head.className = 'ihead';
  head.innerHTML = pct >= 100
    ? `\u{2705} FULLT INTEGRERAT — 100%`
    : `\u{1F91D} INTEGRATION ${Math.floor(pct)}% <span style="color:${col}">${arrow} ${rate > 0 ? '+' : ''}${rate.toFixed(2)}%/DAG</span>`
      + `<br>FAS ${idx + 1} AV 3: ${ph.name}`;
  el.appendChild(head);
  // V5.23: ett fullt integrerat land är ditt — ingen ockupationsstyrka, ingen glidning
  if (pct >= 100) {
    const g = countryGrowth(c.id);
    const done = document.createElement('div');
    done.className = 'isub';
    done.innerHTML = `${ph.desc}<br><span style="color:#4ae37a">INKOMST ${money(Math.round(countryYield(c.id) * 10) / 10)}/DAG \u{00B7} TILLVÄXT \u{00D7}${g.toFixed(2).replace(".", ",")}</span>`;
    el.appendChild(done);
    show(el, true);
    return;
  }

  // ockupationsstyrkan: den viktigaste knappen på hela panelen
  const gar = document.createElement('div');
  gar.className = 'igar ' + (troops >= needed ? 'ok' : 'bad');
  gar.innerHTML = troops >= needed
    ? `\u{2694} OCKUPATIONSSTYRKA ${troops}/${needed} \u{2713} TILLRÄCKLIG`
    : `\u{26A0}\u{FE0F} OCKUPATIONSSTYRKA ${troops}/${needed} — SKICKA ${needed - troops} FÖRBAND TILL, ANNARS TAPPAR DU LANDET`;
  el.appendChild(gar);

  const bar = document.createElement('div');
  bar.className = 'ibar';
  const fill = document.createElement('div');
  if (pct < 0) { fill.className = 'ineg'; fill.style.width = `${Math.min(100, -pct)}%`; }
  else { fill.className = 'ifill'; fill.style.width = `${pct}%`; }
  bar.appendChild(fill);
  el.appendChild(bar);

  const phs = document.createElement('div');
  phs.className = 'iphases';
  PHASES.slice(0, 3).forEach((p, i) => {
    const d = document.createElement('div');
    d.className = 'iph' + (i < idx ? ' done' : i === idx ? ' cur' : '');
    d.innerHTML = `FAS ${i + 1}<br>${p.name}<br>${p.at}%`;
    phs.appendChild(d);
  });
  el.appendChild(phs);

  const sub = document.createElement('div');
  sub.className = 'isub';
  const bonuses = [];
  if (hasOfficeIn(c.id)) bonuses.push('\u{1F3DB}\u{FE0F} KONTOR +0.5%/DAG');
  if (tier) bonuses.push(`\u{1F52C} FORSKNING +${(0.15 * tier).toFixed(2)}%/DAG`);
  const dv = devOf(worldCtx().world, c.id), dvSum = (dv.infra || 0) + (dv.tier || 0);   // V5.23
  if (dvSum) bonuses.push(`\u{1F3D7}\u{FE0F} UTBYGGNAD +${(0.4 * Math.min(200, dvSum) / 200).toFixed(2)}%/DAG`);
  sub.innerHTML = `${ph.desc}<br>`
    + `<span style="color:${col}">${daysLeft ? `KLART OM CA ${daysLeft} DAGAR` : down ? 'LANDET GLIDER UR HÄNDERNA — MER TRUPP KRÄVS' : 'STÅR STILL'}</span><br>`
    + `IDEOLOGI: ${IDEOLOGIES[theirIdeo]?.name.toUpperCase() || '?'} MOT DIN ${IDEOLOGIES[s.nation.ideology]?.name.toUpperCase() || '?'}<br>`
    + `RELIGION: ${RELIGIONS[theirRel]?.icon || ''} ${RELIGIONS[theirRel]?.name.toUpperCase() || '?'} MOT DIN ${RELIGIONS[myRel]?.icon || ''} ${RELIGIONS[myRel]?.name.toUpperCase() || '?'}<br>`
    + (adj ? '' : `<span style="color:var(--red)">\u{2757} INGEN LANDGRÄNS TILL DITT RIKE — STÖRSTA HINDRET (TAKTEN -60%)</span><br>`)
    + (bonuses.length ? bonuses.join(' \u{2022} ') : 'INGA BONUSAR — BYGG \u{1F3DB}\u{FE0F} INTEGRATIONSKONTOR ELLER SKICKA TRUPP')
    + (ph.unrest >= 30 ? `<br><span style="color:var(--red)">\u{26A0}\u{FE0F} OROLIGT — ${it.unrestDays}/${forcesIn(c.id) ? 26 : 14} DAGAR TILL UPPROR</span>` : '');
  el.appendChild(sub);

  const btn = document.createElement('button');
  btn.className = 'btn amber';
  btn.style.marginTop = '5px';
  btn.innerHTML = `\u{1F91D} INTEGRERA SNABBARE (+${cost.gain}%)<br>${money(cost.money)} + ${cost.pp} \u{2696}\u{FE0F}`;
  const blocked = !canAfford(cost.money) ? poorWhy(cost.money)
    : s.res.pp < cost.pp ? 'FÖR LITE POLITICAL POWER' : null;
  if (blocked) { btn.disabled = true; btn.title = blocked; }
  btn.addEventListener('click', () => {
    if (blocked) { warn(blocked); return; }
    if (!canAfford(cost.money) || s.res.pp < cost.pp) { warn('RESURSERNA RÄCKER INTE LÄNGRE'); refreshInfoPanel(); return; }
    s.res.money -= cost.money;
    s.res.pp -= cost.pp;
    it.pct = Math.min(100, it.pct + cost.gain);
    it.unrestDays = Math.max(0, it.unrestDays - 3);
    renderResbar();
    if (it.pct >= 100) toast(`\u{1F389} ${c.name.toUpperCase()} ÄR FULLT INTEGRERAT!`, 'amber', 8000);
    else toast(`\u{1F91D} INTEGRATIONEN AV ${c.name.toUpperCase()} DRIVS PÅ — ${Math.floor(it.pct)}%`, 'amber', 5000);
    applyState();
    refreshInfoPanel();
  });
  el.appendChild(btn);
  show(el, true);
}

// Bygg armé i valfritt eget land — kostar pengar + manpower + råvaror,
// enheterna hamnar i det landets garnison (eller ansluter armén om den står där)
function renderFactBuild(c) {
  const s = state.solo;
  if (!s?.nation) return;
  const fb = $('#fbuild');
  fb.innerHTML = '';
  const title = document.createElement('div');
  title.style.cssText = 'font-size:7px;color:var(--holo-dim);margin:6px 0 2px';
  title.textContent = `\u{1F3ED} BYGG ARMÉ I ${c.name.toUpperCase()}`;
  fb.appendChild(title);
  const row = document.createElement('div');
  row.className = 'armybuild';
  const owned = ownedResources(), grupp = forbandGrupp();
  for (const [type, b] of Object.entries(UNIT_BUILD)) {
    const missing = b.needs.filter((r) => !owned.has(r));
    const fCost = Math.round(b.money * (FACTIONS[s.faction]?.cost?.[type] ?? 1)) * grupp, fMan = b.man * grupp, dagar = forbandDagar(b, grupp);
    const uName = UNIT_TYPES[type].name;
    const btn = document.createElement('button');
    btn.className = 'armybtn';
    btn.innerHTML = `${grupp > 1 ? grupp + ' \u{00D7} ' : ''}${uName}<br>${money(fCost)} + ${people(fMan)} \u{1F9CD}${b.needs.length ? '<br>KRÄVER ' + b.needs.map((r) => RESOURCES[r].icon).join('') : ''}`;
    const resReq = b.research && (s.nation.research[b.research[0]] || 0) < b.research[1]
      ? `KRÄVER FORSKNING: ${RESEARCH[b.research[0]].name.toUpperCase()} T${b.research[1]}` : null;
    const blocked = unitBuildingBlocked(c.id, type)
      || resReq
      || (missing.length ? 'SAKNAR ' + missing.map((r) => RESOURCES[r].name.toUpperCase()).join(', ')
      : !canAfford(fCost) ? poorWhy(fCost)
      : s.res.man < fMan ? 'FÖR LITE MANPOWER' : null);
    if (blocked) { btn.disabled = true; btn.title = blocked; }
    btn.addEventListener('click', () => {
      if (blocked) { warn(blocked); return; }
      s.res.money -= fCost;
      s.res.man -= fMan;
      s.buildQueue ||= [];
      for (let i = 0; i < grupp; i++) s.buildQueue.push({ type, name: uName, left: dagar, total: dagar, dest: c.id });
      renderBuildCorner();
      renderResbar();
      toast(grupp > 1 ? `\u{1F528} ${grupp} \u{00D7} ${uName} PÅBÖRJADE I ${c.name.toUpperCase()} — KLARA ETT I TAGET, ${dagar} DAGAR VAR` : `\u{1F528} ${uName} PÅBÖRJAD I ${c.name.toUpperCase()} — KLAR OM ${b.days} DAGAR`, 'amber');
      refreshInfoPanel();
    });
    row.appendChild(btn);
  }
  fb.appendChild(row);
  const cbtn = document.createElement('button');
  cbtn.className = 'btn';
  cbtn.style.marginTop = '6px';
  cbtn.innerHTML = `\u{1F3D9} STÄDER & BYGGNADER (${(state.cities[c.id] || []).length})`;
  cbtn.addEventListener('click', () => openCityPanel(c.id));
  fb.appendChild(cbtn);
  show(fb, true);
}

// ---------- stadspanelen: byggnader per stad ----------
function openCityPanel(cid) {
  state.cityPanelCid = cid;
  state.cityPanelExpand = null;
  $('#citypanel').classList.add('show');
  renderCityPanel(cid);
}

// RIKSPLANEN öppnas från NATION: hemlandets stadspanel med planen utfälld
function openRiksplan() {
  const s = state.solo;
  if (!s?.nation) return;
  $('#nation').classList.remove('show');
  openCityPanel(s.home);
  state.cityPanelExpand = 'ALL';
  renderCityPanel(s.home);
}

function renderCityPanel(cid) {
  const s = state.solo;
  const c = globe.getCountry(cid);
  $('#cptitle').textContent = `\u{1F3D9} ${c?.name.toUpperCase() || ''} — STÄDER & BYGGNADER`;
  const body = $('#cpbody');
  const scroll = body.scrollTop;   // panelen ritas om när byggen blir klara — behåll skrollningen
  body.innerHTML = '';
  const idx = cityPanelCities(cid);
  if (!idx.length) {
    body.innerHTML = '<div style="font-size:8px;color:var(--holo-dim)">INGA STÄDER REGISTRERADE</div>';
    return;
  }
  // V5.17: ALLA städer visas, och du bockar för dem du vill bygga i
  const keys = idx.map(({ i }) => cid + ':' + i);
  const sel = (state.citySel ||= {})[cid] = new Set([...(state.citySel[cid] || [])].filter((k) => keys.includes(k)));
  const by = buildingYield();
  const info = document.createElement('div');
  info.style.cssText = 'font-size:7px;color:var(--holo-dim);margin-bottom:8px;line-height:1.8';
  info.innerHTML = `${idx.length} STÄDER · ${CITY_SLOTS} BYGGPLATSER I VARJE · ALLA BYGGEN PÅGÅR SAMTIDIGT. BOCKA FÖR STÄDER (ELLER VÄLJ ALLA) OCH BYGG I ALLA PÅ EN GÅNG. `
    + `STORA STÄDER VÄGER TYNGST, FÖR DÄR BOR FLEST. VARJE BYGGNAD GER FULLT I VARJE STAD — INGET MÄTTAS, OCH DRIFTEN STANNAR PÅ HÖGST ${DRIFT_MAX} % AV INKOMSTEN.<br>HELA RIKET: <span class="dp">+${money(Math.round(by.money))}/DAG</span>`
    + (by.rp >= 0.5 ? ` <span class="dp">+${Math.round(by.rp)} \u{1F52C}/DAG</span>` : '')
    + (by.upkeep >= 0.5 ? ` · DRIFT <span class="dn">-${money(Math.round(by.upkeep))}/DAG</span> (${Math.round(by.driftPct)} % AV INKOMSTEN)` : '');
  body.appendChild(info);
  // verktygsraden: välj städer och bygg i dem
  const tools = document.createElement('div');
  tools.className = 'cptools';
  const pickBtn = (label, fn) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.addEventListener('click', () => { fn(); renderCityPanel(cid); });
    tools.appendChild(b);
  };
  pickBtn('\u{2611} ALLA', () => { keys.forEach((k) => sel.add(k)); });
  pickBtn('\u{2610} INGA', () => { sel.clear(); });
  for (const n of [5, 10, 25]) if (keys.length > n) pickBtn(`${n} STÖRSTA`, () => { sel.clear(); keys.slice(0, n).forEach((k) => sel.add(k)); });
  const go = document.createElement('button');
  go.className = 'go';
  go.textContent = state.cityPanelExpand === '*' ? '\u{2715} STÄNG BYGGMENYN' : `\u{1F528} BYGG I VALDA (${sel.size})`;
  go.disabled = !sel.size;
  go.addEventListener('click', () => { state.cityPanelExpand = state.cityPanelExpand === '*' ? null : '*'; renderCityPanel(cid); });
  tools.appendChild(go);
  const cnt = document.createElement('span');
  cnt.className = 'cpsel';
  cnt.textContent = `${sel.size} AV ${keys.length} VALDA`;
  tools.appendChild(cnt);
  body.appendChild(tools);
  // 5.35.1 (Carl): bygg i ALLA städer i ALLA dina länder på en gång — nu RIKSPLANEN
  const allB = document.createElement('button');
  allB.className = 'go goall';
  allB.dataset.buildall = '1';
  allB.textContent = state.cityPanelExpand === 'ALL' ? '\u{2715} STÄNG' : '\u{1F30D} RIKSPLANEN — BYGG I HELA RIKET';
  allB.addEventListener('click', () => { state.cityPanelExpand = state.cityPanelExpand === 'ALL' ? null : 'ALL'; renderCityPanel(cid); });
  tools.appendChild(allB);
  const egna = riksplan().egna, egen = egna.includes(cid);
  if (Object.keys(s.claims || {}).length > 1) {
    const eg = document.createElement('button');
    eg.className = 'goall';
    eg.textContent = egen ? '\u{2610} LANDET STYRS FÖR SIG — TA MED DET I RIKSPLANEN' : '\u{2611} LANDET FÖLJER RIKSPLANEN — STYR DET FÖR SIG';
    eg.addEventListener('click', () => { if (egen) egna.splice(egna.indexOf(cid), 1); else egna.push(cid); renderCityPanel(cid); });
    tools.appendChild(eg);
  }
  if (state.cityPanelExpand === 'ALL') {
    const realmKeys = planStader(), owned = planLander().length;
    const note = document.createElement('div');
    note.className = 'plannote';
    note.textContent = `RIKSPLANEN GÄLLER ${realmKeys.length} STÄDER I ${owned} ${owned === 1 ? 'LAND' : 'LÄNDER'}. DET DU VÄLJER BYGGS ÖVERALLT DÄR DET SAKNAS OCH BETALAS PÅ EN GÅNG. NÄR DU TAR ETT NYTT LAND BYGGS DET IKAPP AV SIG SJÄLVT, FÖR HÖGST EN FEMTEDEL AV INKOMSTEN.`
      + (s.planTakt ? ` ${'PRISET FÖLJER RIKETS INKOMST OCH STIGER FÖR VARJE BESLUT I PLANEN, SÅ VÄLJ DET VIKTIGASTE FÖRST.'}` : '');
    body.appendChild(note);
    body.appendChild(planDevVal(cid));
    body.appendChild(buildChooser('*', realmKeys, true));
  }
  if (state.cityPanelExpand === '*' && sel.size) body.appendChild(buildChooser(cid, keys.filter((k) => sel.has(k)), true));
  for (const { city, i } of idx) {
    const key = cid + ':' + i;
    const built = s.cityB?.[key] || [];
    const queued = (s.buildQueue || []).filter((q) => q.cityKey === key);
    const row = document.createElement('div');
    row.className = 'cityrow' + (sel.has(key) ? ' sel' : '');
    const chk = document.createElement('button');
    chk.className = 'citycheck';
    chk.textContent = sel.has(key) ? '\u{2713}' : '';
    chk.title = 'VÄLJ STADEN';
    chk.addEventListener('click', () => { if (sel.has(key)) sel.delete(key); else sel.add(key); renderCityPanel(cid); });
    const name = document.createElement('div');
    name.className = 'cityname';
    name.innerHTML = `${city.c ? '\u{2B50} ' : ''}${city.n.toUpperCase()}${city.c ? ' <small>(HUVUDSTAD)</small>' : (city.tier ?? 2) === 3 ? ' <small>(SMÅSTAD)</small>' : ''}`
      + ` <small>${people(Math.round((city.p || 0) / PEOPLE_PER_MAN))} INV. · ${built.length + queued.length}/${CITY_SLOTS}</small>`;
    name.addEventListener('click', () => chk.click());
    const icons = document.createElement('div');
    icons.className = 'cityicons';
    for (const b of built) {
      const el = document.createElement('span');
      el.className = 'b';
      el.textContent = BUILDINGS[b]?.icon || '?';
      el.title = BUILDINGS[b]?.name || b;
      icons.appendChild(el);
    }
    for (const q of queued) {
      const el = document.createElement('span');
      el.className = 'q';
      el.textContent = BUILDINGS[q.building]?.icon || '\u{23F3}';
      el.title = `${BUILDINGS[q.building]?.name} — ${q.left} DAGAR KVAR`;
      icons.appendChild(el);
    }
    if (built.length + queued.length < CITY_SLOTS) {
      const add = document.createElement('button');
      add.textContent = state.cityPanelExpand === key ? '\u{2715}' : '+ BYGG';
      add.addEventListener('click', () => {
        state.cityPanelExpand = state.cityPanelExpand === key ? null : key;
        renderCityPanel(cid);
      });
      icons.appendChild(add);
    }
    row.append(chk, name, icons);
    body.appendChild(row);
    if (state.cityPanelExpand === key) body.appendChild(buildChooser(cid, [key], false));
  }
  body.scrollTop = scroll;
}

// städerna i panelen: i ett delat land bara de i din del, huvudstaden alltid först
function cityPanelCities(cid) {
  const s = state.solo;
  const cities = state.cities[cid] || [];
  const part = isSplit(cid) ? s.partial[cid] : null;
  const idx = cities.map((city, i) => ({ city, i }))
    .filter(({ city }) => !part || inPart(partPolys(part), part.discs || [], city.ll));
  idx.sort((a, b) => (b.city.c ? 1 : 0) - (a.city.c ? 1 : 0)
    || (a.city.tier ?? 2) - (b.city.tier ?? 2)
    || (b.city.p || 0) - (a.city.p || 0));
  return idx;
}

// 5.35.1: alla städer i alla dina länder (i ett delat land bara din del), största först
function allRealmCityKeys() {
  const s = state.solo;
  const out = [];
  for (const c of Object.keys(s?.claims || {})) for (const { i, city } of cityPanelCities(c)) out.push({ k: c + ':' + i, p: city.p || 0 });
  return out.sort((a, b) => b.p - a.p).map((x) => x.k);
}
const keyCid = (key) => key.slice(0, key.lastIndexOf(':'));
// byggena i kön per land och stad. Räknas om när kön har ändrats (ett stort rike har tusentals byggen i kön)
let koCache = null;
function koIndex(cid) {
  const q = state.solo.buildQueue || [];
  if (koCache?.q !== q || koCache.n !== q.length || koCache.forst !== q[0] || koCache.sist !== q[q.length - 1]) {
    const by = {};
    for (const x of q) {
      if (!x.building) continue;
      const c = (by[x.dest] ||= { stad: {}, land: [] });
      c.land.push(x.building);
      (c.stad[x.cityKey] ||= []).push(x.building);
    }
    koCache = { q, n: q.length, forst: q[0], sist: q[q.length - 1], by };
  }
  return koCache.by[cid] || { stad: {}, land: [] };
}
// V5.17: vilka av städerna kan få byggnaden (ledig plats, inte redan där, inom landets tak)
// 5.35.1: cid '*' = hela riket — varje land räknas för sig (perCountry), ordningen behålls
function buildTargets(cid, keys, bid) {
  if (cid === '*') {
    const by = {};
    for (const k of keys) (by[keyCid(k)] ||= []).push(k);
    const ok = new Set();
    const ett = BUILDINGS[bid].office;   // integrationskontoret räknas per land: för hela riket räcker ett i varje land
    for (const [c, ks] of Object.entries(by)) {
      if (ett && (hasOfficeIn(c) || koIndex(c).land.includes(bid))) continue;
      for (const k of ett ? buildTargets(c, ks, bid).slice(0, 1) : buildTargets(c, ks, bid)) ok.add(k);
    }
    return keys.filter((k) => ok.has(k));
  }
  const s = state.solo;
  const B = BUILDINGS[bid];
  const { stad, land } = koIndex(cid);
  let room = Infinity;
  if (B.perCountry) {
    const have = cityBuildingsIn(cid).filter((x) => x === bid).length
      + land.filter((b) => b === bid).length;
    room = Math.max(0, B.perCountry - have);
  }
  const out = [];
  for (const key of keys) {
    if (out.length >= room) break;
    const built = s.cityB?.[key] || [];
    const queued = stad[key] || [];
    if (built.includes(bid) || queued.includes(bid)) continue;
    if (built.length + queued.length >= CITY_SLOTS) continue;
    out.push(key);
  }
  return out;
}

// riksplanens två utvecklingsknappar: nästa etapp av infrastrukturen och stadsnivån i alla länder
function planDevVal(cid) {
  const s = state.solo, box = document.createElement('div');
  box.className = 'citychooser';
  box.classList.add('riksplan');
  for (const kind of ['infra', 'tier']) {
    const p = planDevPris(kind), btn = document.createElement('button');
    btn.className = 'armybtn';
    const namn = `${DEV_KINDS[kind].icon} ${DEV_KINDS[kind].name}`;
    const nej = !p ? `${DEV_KINDS[kind].name} ÄR REDAN PÅ MAXNIVÅ` : !canAfford(p.money) ? poorWhy(p.money)
      : s.res.rp < p.rp ? `KRÄVER ${p.rp} \u{1F52C} — DU HAR ${Math.round(s.res.rp)}` : null;
    btn.innerHTML = p ? `${namn} \u{2192} NIVÅ ${p.niva}<br>${money(p.money)} + ${p.rp} \u{1F52C}<span class="bn">BYGGS I ${p.lander} ${p.lander === 1 ? 'LAND' : 'LÄNDER'}</span><small style="display:block">${DEV_KINDS[kind].desc.toUpperCase()}</small>`
      : `${namn}<br>\u{2713} ALLA LÄNDER ÄR PÅ MAXNIVÅ`;
    if (nej) { btn.disabled = true; btn.title = nej; }
    btn.addEventListener('click', () => {
      const q = planDev(kind);   // räknas om vid klicket
      if (!q) { warn(nej || poorWhy(p?.money)); renderCityPanel(cid); return; }
      renderBuildCorner(); renderResbar(); renderCityPanel(cid);
      toast(`${DEV_KINDS[kind].icon} RIKSPLANEN: ${DEV_KINDS[kind].name} TILL NIVÅ ${q.niva} I ${q.lander} ${q.lander === 1 ? 'LAND' : 'LÄNDER'} (-${money(q.money)})`, 'amber', 6000);
    });
    box.appendChild(btn);
  }
  return box;
}

// byggmenyn — för en stad eller för alla valda (multi), eller för hela riket ('*' = riksplanen)
function buildChooser(cid, keys, multi) {
  const s = state.solo;
  const box = document.createElement('div');
  const riks = cid === '*', iPlanen = riks ? riksplan().b : {};
  box.className = 'citychooser';
  box.classList.toggle('riksplan', riks);
  const owned = ownedResources();
  let lastCat = null;
  const order = Object.keys(BUILD_CATS);
  const list = Object.entries(BUILDINGS).sort((a, b) => order.indexOf(a[1].cat) - order.indexOf(b[1].cat));
  for (const [bid, B] of list) {
    if (B.cat !== lastCat) {
      lastCat = B.cat;
      const h = document.createElement('div');
      h.className = 'bcat';
      h.textContent = '▸ ' + (BUILD_CATS[B.cat] || '');
      box.appendChild(h);
    }
    const targets = buildTargets(cid, keys, bid), pris = husPris(bid);
    const n = targets.length;
    const canBuy = Math.min(n, Math.floor(Math.max(0, spendable()) / pris));
    const resReq = B.research && (s.nation.research[B.research[0]] || 0) < B.research[1]
      ? `KRÄVER FORSKNING: ${RESEARCH[B.research[0]].name.toUpperCase()} T${B.research[1]}` : null;
    const missing = (B.needs || []).filter((r) => !owned.has(r));
    const needReq = missing.length ? 'KRÄVER ' + missing.map((r) => RESOURCES[r].name.toUpperCase()).join(', ') : null;
    const klar = riks && (iPlanen[bid] || !n && !resReq && !needReq);   // redan beslutad: nya städer byggs av sig själva
    const blocked = resReq || needReq
      || (riks && iPlanen[bid] ? 'FINNS REDAN I RIKSPLANEN — NYA STÄDER FÅR DEN AV SIG SJÄLVA' : null)
      || (riks && n && !canAfford(pris * n) ? poorWhy(pris * n) : null)
      || (!n && riks ? null : !n ? (multi ? 'FINNS REDAN (ELLER INGEN PLATS) I DE VALDA STÄDERNA' : B.perCountry ? `HÖGST ${B.perCountry} I LANDET — ELLER FINNS REDAN` : 'FINNS REDAN I STADEN') : null)
      || (!canBuy && n ? poorWhy(pris) : null);
    const btn = document.createElement('button');
    btn.className = 'armybtn';
    const fx = buildingEffects(B, STATS);
    btn.innerHTML = `${B.icon} ${B.name}<br>${money(pris)} \u{2022} ${B.days}D<small style="display:block">${B.desc}</small>`
      + (fx.length ? `<span class="bfx">${fx.join(' · ')}</span>` : '')
      + (riks && klar ? `<span class="bn">${iPlanen[bid] ? '\u{2713} I RIKSPLANEN' : 'FINNS I ALLA STÄDER — LÄGG TILL FÖR NYA LÄNDER, GRATIS'}</span>` : riks && n ? `<span class="bn">I ${n} STÄDER: ${money(pris * n)}${B.drift ? ` · DRIFT +${fmtNum(B.drift * popShareOf(targets))} % AV INKOMSTEN` : ''}</span>` : multi && n ? `<span class="bn">${canBuy < n ? `RÄCKER TILL ${canBuy} AV ${n} STÄDER` : `I ${n} STÄDER: ${money(pris * n)}`}`
        + (B.drift ? ` · DRIFT +${fmtNum(B.drift * popShareOf(targets.slice(0, canBuy || n)))} % AV INKOMSTEN` : '') + '</span>' : '');
    if (blocked) { btn.disabled = true; btn.title = blocked; }
    btn.addEventListener('click', () => {
      if (blocked) { warn(blocked); return; }
      if (riks) {
        const q = planBygg(bid);   // räknas om vid klicket
        if (!q) { warn(poorWhy(pris * n)); renderCityPanel(state.cityPanelCid); return; }
        renderBuildCorner(); renderResbar(); renderCityPanel(state.cityPanelCid);
        toast(q.n ? `\u{1F528} RIKSPLANEN: ${B.name} PÅBÖRJAD I ${q.n} STÄDER (-${money(q.money)}) — KLAR OM ${B.days} DAGAR` : `\u{2713} RIKSPLANEN: ${B.name} BYGGS I ALLA NYA STÄDER`, 'amber');
        return;
      }
      if (!s.claims[cid]) { warn('LANDET ÄR INTE LÄNGRE DITT'); $('#citypanel').classList.remove('show'); return; }
      // omkontroll vid klicket — saldot kan ha ändrats sedan panelen ritades
      const list = buildTargets(cid, keys, bid).slice(0, Math.floor(Math.max(0, spendable()) / pris));
      if (!list.length) { warn(poorWhy(pris)); renderCityPanel(cid); return; }
      for (const key of list) {
        s.res.money -= pris;
        const city = cityOfKey(key);
        (s.buildQueue ||= []).push({ building: bid, cityKey: key, cityName: city?.n || '', name: `${B.icon} ${B.name}`, left: B.days, total: B.days, dest: keyCid(key), pris });
      }
      if (!multi) state.cityPanelExpand = null;
      renderBuildCorner();
      renderResbar();
      renderCityPanel(cid);
      toast(list.length > 1
        ? `\u{1F528} ${B.name} PÅBÖRJAD I ${list.length} STÄDER (-${money(pris * list.length)}) — KLAR OM ${B.days} DAGAR`
        : `\u{1F528} ${B.name} PÅBÖRJAD I ${cityOfKey(list[0])?.n.toUpperCase() || ''} — KLAR OM ${B.days} DAGAR`, 'amber');
    });
    box.appendChild(btn);
  }
  return box;
}

// ---------- handel: råvaruavtal med andra länder ----------
// dealsOnly = true under krig: bara AVBRYT-knappar, inga nya köp
function renderFactTrade(c, dealsOnly = false) {
  const s = state.solo;
  if (!s?.nation) return;
  const ft = $('#ftrade');
  ft.innerHTML = '';
  const deals = (s.trade || []).filter((d) => d.cid === c.id);
  const owned = ownedResources();
  const embargo = !!s.handel?.emb?.[c.id];   // 5.39: embargo = inga nya råvaruavtal
  const theirs = dealsOnly || embargo ? [] : resourcesOf(c.id).filter((r) => !owned.has(r));
  const pacts = !dealsOnly && !s.claims?.[c.id] && c.id !== s.home;
  if (!deals.length && !theirs.length && !pacts) return;
  const title = document.createElement('div');
  title.style.cssText = 'font-size:7px;color:var(--holo-dim);margin:6px 0 2px';
  // 5.39 HANDELN: flödet med landet och tullarna
  const fl = pacts ? tradeNow()?.list.find((x) => x.cid === c.id) : null;
  const flTxt = fl ? ` \u{00B7} FLÖDE ${fl.flow.toFixed(1)} \u{00B7} ${fl.free ? 'TULLFRITT' : `TULL ${fl.myT} % / ${fl.thT} %`}${fl.emb ? ' \u{00B7} EMBARGO' : ''}` : '';
  title.textContent = `\u{1F91D} HANDEL (${(s.trade || []).length}/${tradeSlots()} AVTAL)${flTxt}`;
  ft.appendChild(title);
  if (pacts) ft.appendChild(tradePactButtons(c));
  const row = document.createElement('div');
  row.className = 'armybuild';
  for (const d of deals) {
    const btn = document.createElement('button');
    btn.className = 'armybtn';
    btn.innerHTML = `AVBRYT: ${RESOURCES[d.res].icon} ${RESOURCES[d.res].name.toUpperCase()}<br>(${money(d.upkeep)}/DAG)`;
    btn.addEventListener('click', () => {
      s.trade = s.trade.filter((x) => x !== d);
      toast(`AVTALET OM ${RESOURCES[d.res].name.toUpperCase()} AVSLUTAT`, '', 4000);
      renderResbar();
      refreshInfoPanel();
    });
    row.appendChild(btn);
  }
  // V5: ideologisk fiendskap fördyrar handeln — och stoppar den helt till slut.
  // 5.39: två diktaturer handlar utan friktion och 30 % billigare
  const bond = autoBond(c.id);
  const ideoWall = bond ? null : tradeBlockedBy(s.nation, ideoOf(c.id));
  // ideologisk fiendskap fördyrar; egen infrastruktur gör handeln billigare
  const infraCut = tradeDevFactor(worldCtx().world, Object.keys(s.claims || {}));
  const freeT = tradeFta(c.id);   // 5.39: med frihandel blir avtalen billigare
  const priceMul = (freeT ? DEAL_FREE_PRICE : 1) * (bond || freeT ? (bond ? 0.7 : 1) : tradeCostFactor(s.nation, ideoOf(c.id))) * infraCut;
  if (bond) {
    const note = document.createElement('div');
    note.style.cssText = 'font-size:6px;line-height:1.9;margin:2px 0;color:#ffb03a';
    note.textContent = '\u{1F985} DIKTATURBANDET: INGEN IDEOLOGISK FRIKTION, 30 % BILLIGARE AVTAL';
    ft.appendChild(note);
  }
  if (!ideoWall && (Math.abs(priceMul - 1) > 0.01 || infraCut < 1)) {
    const bits = [];
    if (ideoGap(c.id) > 35) bits.push(`<span style="color:var(--red)">\u{26A0}\u{FE0F} IDEOLOGISK FRIKTION (${ideoGap(c.id)})</span>`);
    if (infraCut < 1) bits.push(`<span style="color:#4ae37a">\u{1F309} DIN INFRASTRUKTUR -${Math.round((1 - infraCut) * 100)}%</span>`);
    const diff = Math.round((priceMul - 1) * 100);
    bits.push(diff === 0 ? 'NORMALPRIS' : `<span style="color:${diff > 0 ? 'var(--red)' : '#4ae37a'}">SLUTPRIS ${diff > 0 ? '+' : ''}${diff}%</span>`);
    const note = document.createElement('div');
    note.style.cssText = 'font-size:6px;line-height:1.9;margin:2px 0;color:var(--holo-dim)';
    note.innerHTML = bits.join(' \u{00B7} ');
    ft.appendChild(note);
  }
  for (const r of theirs) {
    const [basePrice, baseUpkeep] = TRADE_PRICES[r] || TRADE_DEFAULT;
    const price = Math.round(basePrice * priceMul);
    const upkeep = Math.round(baseUpkeep * priceMul * (freeT ? DEAL_FREE_UPKEEP / DEAL_FREE_PRICE : 1));
    const btn = document.createElement('button');
    btn.className = 'armybtn';
    btn.innerHTML = `KÖP ${RESOURCES[r].icon} ${RESOURCES[r].name.toUpperCase()}<br>${money(price)} + ${money(upkeep)}/DAG`;
    const blocked = ideoWall ? ideoWall
      : (s.trade || []).length >= tradeSlots()
      ? `MAX ${tradeSlots()} AVTAL — BYGG \u{1F91D} HANDELSMARKNAD I EN STAD`
      : !canAfford(price) ? poorWhy(price) : null;
    if (blocked) { btn.disabled = true; btn.title = blocked; }
    btn.addEventListener('click', () => {
      if (blocked) { warn(blocked); return; }
      // omkontroll vid klicket — saldo och slots kan ha ändrats sedan render
      if (!canAfford(price)) { warn('FÖR LITE PENGAR'); refreshInfoPanel(); return; }
      if ((s.trade || []).length >= tradeSlots()) { warn('AVTALSPLATSERNA ÄR FULLA'); refreshInfoPanel(); return; }
      s.res.money -= price;
      (s.trade ||= []).push({ res: r, cid: c.id, upkeep });
      toast(`\u{1F91D} HANDELSAVTAL: ${RESOURCES[r].icon} ${RESOURCES[r].name.toUpperCase()} FRÅN ${c.name.toUpperCase()}`, 'amber', 6000);
      renderResbar();
      refreshInfoPanel();
    });
    row.appendChild(btn);
  }
  ft.appendChild(row);
  show(ft, true);
}

globe.onSelect = (c) => {
  selectedCountry = c;
  refreshInfoPanel();
};

// klick på en marscherande armé → visa + möjlighet att genskjuta
globe.onSelectArmy = (m) => {
  // har man redan valt sin egen armé → jakten börjar direkt
  if (state.armSelected && state.mode === 'solo' && state.solo?.army?.units.length && !state.battle && !state.solo.chase) {
    state.armSelected = false;
    startChase(m);
    return;
  }
  selectedCountry = null;
  const panel = $('#infopanel');
  const world = worldCtx().world;
  const pct = Math.round(Math.min(1, (performance.now() - m.start) / m.dur) * 100);
  // spionageforskningen avgör vad man vet: 1=destination, 2=nationalitet, 3=antal, 4=sammansättning
  const esp = state.mode === 'tv' ? 4 : espionageTier(state.solo?.nation);
  $('#fflag').style.display = 'none';
  $('#iname').textContent = esp >= 2 ? `\u{2694} ARMÉ PÅ MARSCH` : `\u{2694} OKÄND ARMÉ PÅ MARSCH`;
  $('#fpop').innerHTML = (esp >= 2 ? `<b>FRÅN:</b> ${cname(m.att)}` : `<b>FRÅN:</b> OKÄNT <span style="color:var(--holo-dim)">(KRÄVER SPIONAGE T2)</span>`)
    + (esp >= 1 ? ` <b>MOT:</b> ${cname(m.target)}` : ` <b>MOT:</b> ? <span style="color:var(--holo-dim)">(T1)</span>`);
  $('#fcap').innerHTML = esp >= 3
    ? `<b>STYRKA:</b> ${soldiersText(m.units)} (${m.units.length} FÖRBAND)`
    : `<b>STYRKA:</b> OKÄND <span style="color:var(--holo-dim)">(KRÄVER SPIONAGE T3)</span>`;
  $('#fcity').innerHTML = esp >= 1 ? `<b>FRAMME:</b> ${pct}% AV VÄGEN` : '';
  if (esp >= 4) {
    const mc = compOf(m.units);
    $('#fideo').innerHTML = `<b>ENHETER:</b> ${compText(mc)}`;
  } else {
    $('#fideo').innerHTML = m.goal && esp >= 2 ? `<b>MÅL:</b> ${m.goal.icon} ${m.goal.name.toUpperCase()}` : '';
  }
  $('#fdoc').innerHTML = '';
  $('#ftype').innerHTML = '';
  $('#fres').innerHTML = '';
  $('#istatus').textContent = '';
  for (const id of ['claimbtn', 'attackbtn', 'nukebtn', 'justifybtn', 'wpbtn', 'nationbtn', 'fbuild', 'movebtn', 'ftrade']) show($('#' + id), false);
  const ib = $('#interceptbtn');
  show(ib, state.mode === 'solo' && !!state.solo?.army?.units.length && !state.battle && !state.solo?.chase);
  state.pendingIntercept = m;
  show(panel, true);
};

// klick på egen armé → välj den för genskjutning ("välj din armé, klicka sen på deras")
globe.onSelectOwnArmy = () => {
  const s = state.solo;
  if (state.mode !== 'solo' || !s?.army?.units.length || state.battle) return;
  if (s.chase) { warn('ARMÉN GENSKJUTER REDAN'); return; }
  state.armSelected = true;
  toast('\u{2694} DIN ARMÉ ÄR VALD — KLICKA PÅ EN FIENTLIG ARMÉ FÖR ATT GENSKJUTA', 'amber', 6000);
};

$('#interceptbtn').addEventListener('click', () => {
  const m = state.pendingIntercept;
  if (!m || !state.solo?.army?.units.length || state.battle || state.solo.chase) return;
  startChase(m);
});

// Genskjutning är en MARSCH: armén går mot fiendens armé i realtid.
// Hinner vi ifatt → mötesstrid. Hinner fienden fram till sitt mål först → vi vänder tillbaka.
// Undsättning av en allierad. Är fiendens styrka redan på marsch jagar vi ifatt
// den (mötesstrid); annars marscherar armén dit och står som garnison — kommer
// anfallet senare möts det av dig i stället för av dem.
function helpAlly(cid, march) {
  const s = state.solo;
  if (!s?.army?.units?.length) { warn('DU HAR INGEN ARMÉ ATT SKICKA'); return; }
  if (march) {
    startChase(march);
    toast(`\u{1F6E1}\u{FE0F} DIN ARMÉ RYCKER UT MOT ${cname(march.att)}`, 'amber', 6000);
    logEvent(`\u{1F6E1}\u{FE0F} DU GICK ${cname(cid)} TILL UNDSÄTTNING MOT ${cname(march.att)}`, { mine: true, war: true });
  } else {
    s.army.at = cid;
    armyFlyTo(capitalLL(cid));
    toast(`\u{1F6E1}\u{FE0F} DIN ARMÉ MARSCHERAR TILL ${cname(cid)}`, 'amber', 6000);
    logEvent(`\u{1F6E1}\u{FE0F} DU SKICKADE ARMÉN TILL ${cname(cid)}S FÖRSVAR`, { mine: true, war: true });
  }
  relChange(cid, 12, 'DU KOM TILL UNDSÄTTNING');
  refreshInfoPanel();
}

function startChase(m) {
  const s = state.solo;
  s.chase = { id: m.id };
  s._marchId = (s._marchId || 0) + 1; // avbryt ev. pågående vanlig marsch
  s.armyMoving = true;
  const from = s.army.at;
  const src = (worldCtx().world.moving || []).find((x) => x.id === m.id) || m;
  toast(`\u{2694} GENSKJUTNING — ARMÉN MARSCHERAR MOT ${cname(src.att)}S ARMÉ`, 'amber', 6000);
  const SPEED = 1 / 45000; // radianer/ms — lite snabbare än AI:ns marsch så jakten kan lyckas
  let last = performance.now();
  const step = (t) => {
    if (!s.chase || s.chase.id !== m.id) return;
    const dt = t - last; last = t;
    if (!s.army?.units.length) { s.chase = null; s.armyMoving = false; return; }
    const world = worldCtx().world;
    const mm = (world.moving || []).find((x) => x.id === m.id);
    if (!mm) {
      // fienden hann fram och invasionen avgjordes — vänd om
      s.chase = null;
      toast('\u{26A0}\u{FE0F} FIENDEN NÅDDE FRAM FÖRE OSS — ARMÉN VÄNDER TILLBAKA', 'red', 7000);
      armyFlyTo(capitalLL(from), 0, () => { s.army.at = from; updateArmyMarker(); refreshInfoPanel(); });
      return;
    }
    if (state.battle) { requestAnimationFrame(step); return; }
    const k = Math.max(0, Math.min(1, (performance.now() - mm.start) / mm.dur));
    const e = d3.geoInterpolate(mm.fromLL, mm.toLL)(k);
    const rem = d3.geoDistance(s.army.ll, e);
    if (rem < 0.02) {
      s.chase = null;
      s.armyMoving = false;
      openInterceptBattle(mm);
      return;
    }
    s.army.ll = d3.geoInterpolate(s.army.ll, e)(Math.min(1, (SPEED * dt) / rem));
    updateArmyMarker();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function openInterceptBattle(m) {
  const targetC = globe.getCountry(m.target);
  const biome = targetC ? biomeFor(targetC) : 'GRAS';
  $('#battle').classList.add('show');
  $('#btitle').textContent = `GENSKJUTNING — ${cname(m.att)}S ARMÉ`;
  show($('#bEndTurn'), true);
  show($('#bSelAll'), false);
  const opts = {
    canvas: $('#bcanvas'),
    klinchCanvas: $('#kcanvas'),
    klinchEl: $('#klinch'),
    biome,
    atk: state.solo.army.units.map((u) => ({ ...u })),
    def: m.units.map((u) => ({ ...u })),
    seed: seedFrom(m.att),
    urban: false,   // V5.30: genskjutningen sker ute på fältet
    atkBoost: battleBoost(),
    faction: state.solo.faction,
    setStatus: (s) => { $('#bstatus').textContent = s; },
    setTerrain: renderTerrBadge,
    onEnd: (result) => finishIntercept(m, result),
  };
  state.battle = new BattleA(opts);
  if (state.battle.mapName) $('#btitle').textContent += ` • ${state.battle.mapName}`;   // V5.30
}

function finishIntercept(m, result) {
  state.battle?.destroy?.();
  state.battle = null;
  $('#battle').classList.remove('show');
  $('#klinch').style.display = 'none';
  const s = state.solo;
  const world = worldCtx().world;
  if (result.winner === 0) {
    world.moving = world.moving.filter((x) => x.id !== m.id);
    s.army.units = expandUnits(result.survivors);
    s.res.money += 100;
    $('#bresTitle').textContent = 'GENSKJUTNING LYCKAD!';
    $('#bresTitle').style.color = 'var(--amber)';
    $('#bresText').innerHTML = `${cname(m.att)}S INVASION AV ${cname(m.target)} ÄR STOPPAD<br>+${money(100)} KRIGSBYTE`;
  } else if (result.retreat) {
    s.army.units = expandUnits(result.survivors);
    $('#bresTitle').textContent = 'RETRÄTT';
    $('#bresTitle').style.color = 'var(--holo)';
    $('#bresText').textContent = 'DU DROG DIG UR — INVASIONEN FORTSÄTTER.';
  } else {
    spawnArmy(s.home);
    $('#bresTitle').textContent = 'NEDERLAG';
    $('#bresTitle').style.color = 'var(--red)';
    $('#bresText').textContent = 'DIN ARMÉ KROSSADES — INVASIONEN FORTSÄTTER. NY ARMÉ MOBILISERAS.';
  }
  updateArmyMarker();
  updateMovingMarkers();
  applyState();
  renderResbar();
  overlay('#bresult', true);
  state.pendingIntercept = null;
}

$('#claimbtn').addEventListener('click', () => {
  if (!selectedCountry) return;
  if (state.mode === 'solo') {
    const s = state.solo;
    if (s.home) return;
    if (s.era) { eraClaimHome(selectedCountry.id); return; }   // HISTORISKA STARTÅR: riket följer med
    s.home = selectedCountry.id;
    s.claims[selectedCountry.id] = { color: soloColor(), playerName: 'DU' };
    initNation(selectedCountry.id);
    spawnArmy(selectedCountry.id);
    applyState();
    toast(`${selectedCountry.name.toUpperCase()} ÄR DITT HEMLAND`, 'amber', 5000);
    openFactionPick();
    return;
  }
  if (state.mode !== 'player') return;
  if (state.me?.spec) { toast('\u{1F441} DU TITTAR – GÅ MED I EN ANNAN VÄRLD FÖR ATT SPELA', 'red'); return; }
  $('#claimbtn').disabled = true;
  setTimeout(() => { $('#claimbtn').disabled = false; }, 1500);
  net.send('claim', { country: selectedCountry.id });
});

// ---------- nationsmotorn: init, beräkning, resurser, tid ----------
// V5.29: fem förbandstyper. Lätt mekaniserat byggs på kasernen utan forskning (järn räcker), helikoptern kräver
// inte guld och är billigare än jaktplanet; båda byggs på flygbasen efter första flygforskningen.
const UNIT_BUILD = {
  INF: { name: 'INFANTERI', man: 3, money: 50, days: 3, needs: [] },
  MEK: { name: 'LÄTT MEKANISERAT', man: 3, money: 80, days: 4, needs: ['JARN'] },
  TANK: { name: 'STRIDSVAGN', man: 5, money: 120, days: 6, needs: ['JARN', 'OLJA'], research: ['tanks', 1] },
  HELI: { name: 'HELIKOPTER', man: 3, money: 150, days: 6, needs: ['JARN', 'OLJA'], research: ['aircraft', 1] },
  JAKT: { name: 'STRIDSFLYGPLAN', man: 4, money: 220, days: 8, needs: ['JARN', 'OLJA', 'GULD'], research: ['aircraft', 1] },
};

// ---------- stående arméer: varje land har en armé som växer och tar stryk ----------
function countryArmy(cid) {
  const world = worldCtx().world;
  world.countryArmies ||= {};
  if (!world.countryArmies[cid]) {
    const c = globe.getCountry(cid);
    world.countryArmies[cid] = { units: c ? defenderArmy(c, state.facts[cid]) : [] };
  }
  return world.countryArmies[cid];
}

function armyCap(cid) {
  return armySizeOf(state.facts[cid]?.p || 5e6, cid);
}

function initNation(countryId) {
  const s = state.solo;
  const start = (s.era && eraIdeology(s.era, countryId, IDEOLOGIES)) || countryIdeology(countryId);   // HISTORISKA STARTÅR
  s.nation = { laws: defaultLaws(), ideology: start.ideology, doctrine: start.doctrine, research: {} };
  enforceRequirements(s.nation);
  s.res = { money: 500, man: 20, rp: 0, pp: 100 };
  s.extra = {};
  s.planTakt = state.mode === 'solo' ? 1 : undefined;   // RIKSPLANEN: priset följer riket, bara nya solopartier
  s.forskTakt = state.mode === 'solo' ? 3 : undefined;   // BALANSRUNDAN: forskningens takt (research.js), bara nya solopartier
  s.clock = { day: 1, paused: false, acc: 0, msPerDay: 2000 };
  // huvudstaden startar med en gratis kasern — utan den kan inget infanteri byggas
  const capIdx = Math.max(0, (state.cities[countryId] || []).findIndex((x) => x.c));
  s.cityB = { [countryId + ':' + capIdx]: ['kasern'] };
  s.trade = [];
  s.rel = {}; s.allies = []; s.truces = {}; s.disarmed = [];   // V5-diplomatin
  s.partial = {}; s.bloc = null; s.aiBlocs = []; s.stateFlags = {};                // V5: delvis annekterat + block
  s.mods = {}; s.seenEvents = {}; s.trend = null; s.devQueue = []; s.plan = null;                 // V5: modifierare, händelser, utveckling
  s.nextEvent = 1 + Math.floor(Math.random() * 25);   // första händelsen kommer tidigt
  // V5.16: lagarna är i kraft från start, inget missnöje än, statistiken börjar i verkligheten
  s.lawFx = null; s.ideoFx = null; s.griev = {}; s.lawLog = []; s.indLag = null; s.indHist = [];
  s.lawFxBy = null;   // V5.19: varje lags genomslag för sig
  s.crimeHist = []; s.crimeNews = []; s.crimeStart = 0;   // V5.18
  s.media = null; s.news = [];   // V5.20: medierna skapas när de först behövs (mediaState)
  s.social = null;               // SOCIALA MEDIER: skapas när statistiken finns (socialStateMain)
  s.family = null;               // 5.35 FAMILJEN: skapas när kabinettet öppnas (familyState)
  s.agencies = null;             // V5.21: myndigheterna likaså (agencyState)
  s.budget = null;               // BUDGETEN: skapas ur landets verkliga nivåer när statistiken finns (budgetState)
  s.sentencing = null;           // STRAFFEN: skapas ur landets verkliga straff när statistiken finns (sentState)
  s.lawSince = {}; s.utopiaWarned = {}; s.crackAt = {};   // V5.17: när ytterlighetslagarna antogs (V5.20: + när utopin sprack)
  recomputeNation();
  $('#resbar').style.display = 'flex';
  renderResbar();
  const ideo = IDEOLOGIES[s.nation.ideology];
  toast(`GRUNDIDEOLOGI: ${ideo.icon} ${ideo.name.toUpperCase()}`, '', 5000);
}

function recomputeNation() {
  const s = state.solo;
  if (!s?.nation) return;
  // V5: modifierarna och utvecklingsnivåerna räknas in som egna källor, så de
  // syns separat i NATION-fliken i stället för att smälta in i "extra".
  s.mods ||= {};
  const devSrc = devModsRealm(worldCtx().world, devWeights());   // V5.23: varje land lägger till
  // V5.16: lagarna och ideologin slår igenom gradvis — s.lawFx/s.ideoFx glider mot
  // målet i tickPolicyPhase. Ett nytt parti börjar med lagarna redan i kraft.
  s.lawFx ||= { ...myLawMods(s.nation.laws) };
  s.ideoFx ||= { ...ideologyMods(s.nation) };
  s.nationSources = {
    laws: roundMods(s.lawFx),
    ideology: roundMods(mergeMods(s.ideoFx, ideoShiftMods())),   // HISTORIENS ÄRR: övergångens skakningar
    research: researchMods(s.nation),
    modifiers: modifierMods(s.mods),
    development: devSrc,
    extra: mergeMods(mergeMods(mergeMods(mergeMods(mergeMods(s.extra, s.permMods), s.factionMods), s.leaderMods), cabinetMods(s.nation)), mergeMods(familyMods(s.family), tradeModsNow())),   // 5.35: + familjen
    faith: chaosMods(s.faith?.chaos || 0),   // V5.12: religiöst kaos
    bank: crisisMods(s.bank?.crisis || 0),   // V5.13: statsbankruttens kris
    // V5.16: missnöjet — protester och strejker. V5.24: forskningen i oro m.m. dämpar dem
    protest: calmProtest(protestMods(grievTotal(s.griev)), researchCalm(s.nation.research)),
    utopia: utopiaMods(),                        // V5.17: utopier som spricker
    buildings: buildingMods(),                   // V5.17: stadsbyggnaderna (täckning i riket)
    media: mediaSourceMods(),                    // V5.20: public service och nyhetskanalerna
    agencies: agencySourceMods(),                // V5.21: myndigheternas budget
    identity: idnSourceMods(),                   // V5.22: stoltheten, flaggan, passet och symbolerna
    budget: budgetMods(state.solo.budget),       // BUDGETEN: skatter, anslag och regleringar mot startläget
    sentencing: sentMods(state.solo.sentencing), // STRAFFEN: straffen för brotten mot startläget
    social: socialSourceMods(),                  // SOCIALA MEDIER: plattformarna och regeringens verktyg mot startläget
  };
  s.stats = computeStats(s.nation, s.nationSources);
  syncFaith();
  syncResearchFx();   // V5.24
}

// V5.24: forskningens direkta verkan på statistikmåtten i rikets länder (research-effects.js)
function syncResearchFx() {
  const s = state.solo;
  if (!s?.nation) { setResearchFx(null); return; }
  setResearchFx({ cids: new Set([s.home, ...Object.keys(s.claims || {})]), fx: researchIndFx(s.nation.research) });
  setCalm({ cids: new Set([s.home, ...Object.keys(s.claims || {})]), c: polCalm().c });   // STATISTIKEN V4: de mjuka taken
}

// V5.23 TILLVÄXTEN: hemlandet först (vikt 1), sedan varje annat land efter sin ekonomiska tyngd
// jämfört med hemlandet (högst 1) och den del du äger. Lydstaterna räknas till hälften.
function devWeights() {
  const s = state.solo;
  const inc = (cid) => countryIncomeOf(state.facts[cid]?.p, cid) || 1;
  const h = inc(s.home);
  const list = [{ cid: s.home, w: 1 }];
  for (const [cid, cl] of Object.entries(s.claims || {})) {
    if (cid === s.home) continue;
    const w = Math.min(1, inc(cid) / h) * (s.partial?.[cid]?.share ?? 1) * (cl.puppet ? 0.5 : 1);
    if (w > 0) list.push({ cid, w });
  }
  return list;
}

function ownedResources() {
  const set = new Set();
  for (const cid of Object.keys(state.solo?.claims || {})) for (const r of resourcesOf(cid)) set.add(r);
  for (const b of allBuildings()) if (BUILDINGS[b]?.resource) set.add(BUILDINGS[b].resource);
  for (const d of state.solo?.trade || []) set.add(d.res);
  return set;
}

// ---------- V5: DIPLOMATI ----------
// Relationen till varje land driver långsamt mot ett naturligt läge och
// hoppar till vid händelser. Allt annat i diplomatin läser detta värde.
// V5: ideologi + doktrin för VILKET land som helst, i den form ideologies.js vill
// ha den. Doktrinen räknas med i avståndsberäkningen, så en anarkokapitalist och
// en anarkokommunist inte längre är samma sak för omvärlden.
function ideoOf(cid) {
  if (state.solo?.nation && cid === state.solo.home) return state.solo.nation;
  const w = state.world?.[cid] || countryIdeology(cid);
  return { ideology: w.ideology, doctrine: w.doctrine || null };
}

// Hur främmande är landet för DIG? 0 = samma sak, 100 = ärkefiende.
function ideoGap(cid) {
  const s = state.solo;
  if (!s?.nation || !cid) return 0;
  return ideologyDistance(s.nation, ideoOf(cid));
}

function relOf(cid) {
  const s = state.solo;
  if (!s?.nation || !cid || cid === s.home) return 100;
  s.rel ||= {};
  if (s.rel[cid] == null) {
    s.rel[cid] = naturalRelTo(cid);   // V5.17: brutala lagar fördöms
  }
  return s.rel[cid];
}

function relChange(cid, delta, why) {
  const s = state.solo;
  if (!s?.nation || !cid) return;
  const before = relOf(cid);
  s.rel[cid] = Math.max(-100, Math.min(100, before + delta));
  if (Math.abs(delta) >= 20 && why) {
    logEvent(`${delta > 0 ? '\u{1F91D}' : '\u{1F4A2}'} ${cname(cid)}: ${why} (${delta > 0 ? '+' : ''}${delta})`, { mine: true });
  }
}

// V5.22: något som hela världen märker. Alla bryr sig inte lika mycket (20–70 %), och ju närmare ±100
// relationen redan är, desto mindre flyttar den sig.
function worldRelChange(delta) {
  const s = state.solo;
  const day = s.clock?.day || 0;
  for (const cid of Object.keys(s.rel || {})) {
    const r = relOf(cid);
    const care = 0.2 + 0.5 * ((seedFrom(cid + ':' + day) % 1000) / 1000);
    const room = delta > 0 ? (100 - r) / 100 : (100 + r) / 100;
    relChange(cid, delta * care * Math.max(0.05, room));
  }
}

// Varje avslutat krig ger en treårig vapenvila — ingen får gå till krig igen
const FIRST_DEFEAT_TRUCE = 60;   // 5.38.1 (m14): dagar efter det första nederlaget
function endWarTruce(cid) {
  const s = state.solo;
  if (!s?.clock || !cid) return;
  (s.truces ||= {})[cid] = s.clock.day + TRUCE_DAYS;
  relChange(cid, REL_EVENTS.truce);
  toast(`\u{1F54A}\u{FE0F} VAPENVILA MED ${cname(cid)} I 3 ÅR — INGA KRIG UNDER TIDEN`, '', 7000);
  newsFor('peace', { land: cname(cid) });   // V5.20
  logEvent(`\u{1F54A}\u{FE0F} VAPENVILA MED ${cname(cid)} (3 ÅR)`, { mine: true });
}

// V5: genomfart. Ligger ett främmande land mellan dig och målet kan det
// genskjuta dig — men bra militärforskning gör det osannolikt.
function transitInterception(targetId) {
  const s = state.solo;
  if (!s?.army || !targetId) return null;
  const from = capitalLL(s.prevAt || s.home), to = capitalLL(targetId);
  const mid = d3.geoInterpolate(from, to)(0.5);
  const between = globe.countryAtLL(mid);
  if (!between || between.id === targetId || s.claims[between.id]) return null;
  if (isAlly(between.id) || truceLeft(between.id)) return null;
  const tech = (s.nation?.research?.infantry || 0) + (s.nation?.research?.logistics || 0);
  const rel = relOf(between.id);
  let risk = 0.4 - tech * 0.06 - Math.max(0, rel) / 250;   // vänliga länder släpper förbi
  if (rel < -30) risk += 0.2;
  return Math.random() < Math.max(0, risk) ? between.id : null;
}

function isAlly(cid) { return !!state.solo?.allies?.includes(cid); }
function truceLeft(cid) {
  const t = state.solo?.truces?.[cid];
  return t ? Math.max(0, t - (state.solo.clock?.day || 0)) : 0;
}

// daglig drift mot det naturliga läget + sanktionernas effekt
function tickDiplomacy() {
  const s = state.solo;
  if (!s?.nation) return;
  s.rel ||= {}; s.allies ||= []; s.truces ||= {};
  const keys = Object.keys(s.rel);
  // driva några länder per dag räcker — hela världen varje dag vore slöseri
  for (let i = 0; i < Math.min(8, keys.length); i++) {
    const cid = keys[(s.relCursor = ((s.relCursor || 0) + 1) % keys.length)];
    if (isAlly(cid)) continue;
    const target = naturalRelTo(cid);
    const cur = s.rel[cid];
    // V5.22: tillbaka mot det naturliga läget med en halveringstid på ett spelår (förut 0,35 per besök,
    // ungefär 1,4 om året — en händelse satt kvar i en evighet och världen kunde älska eller hata dig helt)
    const k = 1 - Math.pow(0.5, (keys.length / 8) / YEAR_DAYS);
    if (Math.abs(cur - target) > 0.5) s.rel[cid] = cur + (target - cur) * k + Math.sign(target - cur) * 0.2;
  }
  // vapenvilor löper ut
  for (const [cid, until] of Object.entries(s.truces)) {
    if ((s.clock?.day || 0) >= until) {
      delete s.truces[cid];
      toast(`\u{1F54A}\u{FE0F} VAPENVILAN MED ${cname(cid)} HAR LÖPT UT`, '', 5000);
    }
  }
  // allierade driver uppåt
  for (const cid of s.allies) s.rel[cid] = Math.min(100, (s.rel[cid] || 50) + 0.2);
  tickAiBlocs();
}

// V5: AI-länderna sluter sina EGNA allianser. Var 40:e dag söker likasinnade,
// obundna länder varandra och bildar — eller växer — ett block. Står du utanför
// märks det: deras medlemmar ser dig som konkurrent.
function tickAiBlocs() {
  const s = state.solo;
  s.aiBlocs ||= [];
  const day = s.clock?.day || 0;
  // de första åren håller sig världen avvaktande — block växer fram med tiden
  if (day < 150 || day % 60 !== 0) return;
  const pool = globe.countries.filter((c) => !s.claims[c.id] && !s.aiOwned[c.id] && c.id !== s.home);
  if (pool.length < 6) return;
  const ideoOf = (cid) => (state.world?.[cid] || countryIdeology(cid)).ideology;
  const inBloc = new Set(s.aiBlocs.flatMap((b) => b.members));

  // 1) växa befintliga block med likasinnade
  for (const b of s.aiBlocs) {
    if (b.members.length >= 8) continue;
    const cand = pool.find((c) => !inBloc.has(c.id) && ideoOf(c.id) === b.ideology);
    if (!cand) continue;
    b.members.push(cand.id);
    inBloc.add(cand.id);
    logEvent(`\u{1F91D} ${cname(cand.id)} GICK MED I ${b.name}`);
    if (!b.members.includes(s.home)) relChange(cand.id, -4);
  }

  // 2) nytt block när minst tre obundna länder delar ideologi — högst ett vart 3:e år
  if (s.aiBlocs.length < 4 && day >= 150 + s.aiBlocs.length * 900) {
    const byIdeo = {};
    for (const c of pool) if (!inBloc.has(c.id)) (byIdeo[ideoOf(c.id)] ||= []).push(c.id);
    const [ideo, members] = Object.entries(byIdeo).sort((a, b) => b[1].length - a[1].length)[0] || [];
    if (members && members.length >= 3) {
      const taken = new Set(s.aiBlocs.map((b) => b.name));
      const name = BLOC_NAMES.find((n) => !taken.has(n) && n !== s.bloc?.name) || `${cname(members[0])}-PAKTEN`;
      // ytterligheterna sluter sig samman kring ideologin, mitten kring handeln
      const tr = trackOf(ideo);
      const hardline = tr && (tr.track === 3 || tr.step >= 2);
      const rules = hardline ? ['defense', 'ideology'] : ['defense', 'trade'];
      const bloc = { name, rules, ideology: ideo, founder: members[0], members: members.slice(0, 5) };
      s.aiBlocs.push(bloc);
      const kinds = rules.map((r) => BLOC_RULES[r].name).join(' + ');
      toast(`\u{1F91D} ${name} HAR BILDATS — ${bloc.members.length} LÄNDER (${kinds})`, 'amber', 9000);
      logEvent(`\u{1F91D} ${name} BILDADES AV ${bloc.members.map(cname).join(', ')} — ${kinds}`, { war: true });
      const same = ideo === s.nation.ideology;
      for (const m of bloc.members) relChange(m, same ? 6 : -6);
    }
  }
}

// V5.4: har du ett eget block hör länder av sig SJÄLVA. Var 20:e dag söker ett
// likasinnat land med god relation medlemskap — du svarar ja eller nej.
function tickBlocApplications() {
  const s = state.solo;
  const b = myBloc();
  if (!b || !s?.nation) return;
  if ((s.clock?.day || 0) % 20 !== 0) return;
  if (b.members.length >= 9 || state.blocOffer) return;
  const cand = globe.countries.filter((c) => {
    if (b.members.includes(c.id) || s.claims[c.id] || s.aiOwned[c.id]) return false;
    if (relOf(c.id) < 25) return false;
    const theirIdeo = (state.world?.[c.id] || countryIdeology(c.id)).ideology;
    return canJoinBloc(b, theirIdeo);
  });
  if (!cand.length) return;
  cand.sort((x, y) => relOf(y.id) - relOf(x.id));   // den som gillar dig mest först
  const who = cand[Math.floor(Math.random() * Math.min(3, cand.length))];
  state.blocOffer = who.id;
  const io = IDEOLOGIES[(state.world?.[who.id] || countryIdeology(who.id)).ideology];
  $('#blocText').innerHTML = `<b>${cname(who.id)}</b> ANSÖKER OM MEDLEMSKAP I ${b.name}.`
    + `<br><span style="color:var(--holo-dim)">${io?.icon || ''} ${io?.name.toUpperCase() || ''}`
    + ` \u{2022} RELATION ${Math.round(relOf(who.id))}</span>`;
  overlay('#blocask', true);
  toast(`\u{1F91D} ${cname(who.id)} VILL GÅ MED I ${b.name}`, 'amber', 8000);
}

// V5.4: ministrarna växer in i ämbetet. V5.28: utan tak, i sin egen takt (utbildning, ålder, yrke),
// och en gång i månaden lockar makten — korruption och uppköp (ministerMonth) som ingen ser förrän det avslöjas.
const MIN_BUYERS = [
  { by: 'MEGAKONCERNEN OMNIKORP', kind: 'bolag' }, { by: 'BYGGJÄTTEN STÅLBERG & SÖNER', kind: 'bolag' }, { by: 'OLJEBOLAGET PETRONORD', kind: 'bolag' },
  { by: 'OLIGARKEN VIKTOR KRASNOV', kind: 'oligark' }, { by: 'MILJARDÄREN ISABELLA VANCE', kind: 'oligark' },
  { by: 'NÄTVERKET KOBRAN', kind: 'gang' }, { by: 'VAPENHANDLAREN MARCUS VELL', kind: 'gang' },
];
function minBuyers() {
  const s = state.solo;
  const foes = Object.entries(s.rel || {}).filter(([c]) => c !== s.home && !s.claims?.[c] && globe.getCountry(c))
    .sort((a, b) => a[1] - b[1]).slice(0, 4).map(([cid]) => ({ by: cname(cid), kind: 'land', cid }));
  return [...foes, ...MIN_BUYERS];
}
const demoNow = () => myIndicators()?.demo ?? 5;
function tickMinisters() {
  const s = state.solo, n = s?.nation;
  if (!n?.cabinet) return;
  for (const [p, m] of Object.entries(n.cabinet)) {
    if (!m) continue;
    if (!POSTS[p]) { delete n.cabinet[p]; continue; }
    if (m.v !== MIN_V) cleanMinister(m, p);
  }
  const ups = ministerDay(n, YEAR_DAYS);
  // KABINETTET V2: humöret svänger och de unga busar
  const md = ministerMood(n, { day: s.clock.day });
  for (const b of md.bus) {
    if (b.approval) s.extra.approval = (s.extra.approval || 0) + b.approval;
    logEvent(`${GENS[b.m.gen]?.icon || '\u{1F9E2}'} ${b.text.toUpperCase()}`, { mine: true });
    if (Math.random() < 0.5) newsFor(b.approval > 0 ? 'minister_viral' : 'minister_genz', { minister: b.m.n, post: POSTS[b.post].sv });
    // V5.38: en pinsam tabbe är en händelse (och en dålig sådan) — det som gick bra är fortfarande en notis
    if (b.approval < 0) queueFallout({ kind: 'bus', post: b.post, m: b.m, key: b.key, text: b.text });
    else toast(`${b.approval > 0 ? '\u{1F4F1}' : '\u{1F926}'} ${b.text.toUpperCase()}`, b.approval > 0 ? 'amber' : '', 6000);
  }
  // KABINETTET V3: sabotaget med flit och de unga killarnas impulsiva tabbar
  for (const x of md.sab) applySabotage(x);
  for (const x of md.impuls) applyImpuls(x);
  // V5.38: en minister som just blivit rasande, förkrossad, djupt kränkt eller väldigt pinsam blir en händelse
  for (const [p, m] of Object.entries(n.cabinet)) {
    if (!m) continue;
    const deep = isDeep(m);
    if (deep && !m.wasDeep && !(m.off > 0)) queueFallout({ kind: 'deep', post: p, m, mood: moodOf(m) });
    m.wasDeep = deep;
  }
  flushFallout();
  if (md.bus.length || md.swings.length || md.sab.length || md.impuls.length) recomputeNation();
  tickFamily();   // 5.35 FAMILJEN
  maybeYouthEvent();
  if (ups.length) {
    recomputeNation();
    for (const u of ups) {
      toast(`\u{1F396}\u{FE0F} ${u.m.n.toUpperCase()} HAR BLIVIT ${levelTitle(u.to)} (NIVÅ ${u.to})`, 'amber', 7000);
      logEvent(`\u{1F396}\u{FE0F} ${u.m.n.toUpperCase()} (${POSTS[u.post]?.name || u.post}) NÅDDE NIVÅ ${u.to}`, { mine: true });
      if (u.to % 5 === 0) newsFor('minister_level', { minister: u.m.n, post: POSTS[u.post].sv });
    }
  }
  if (s.clock.day % 30 === 15) {
    const hap = ministerMonth(n, { demo: demoNow(), press: pressLevelNow(), corruption: s.stats?.corruption?.total || 0,
      coldWar: coldWarsOf(s.coldWars, s.home).length > 0, buyers: minBuyers(), day: s.clock.day });
    // fri press anar något — men vet inget säkert
    for (const h of hap) if (pressLevelNow() >= 3 && Math.random() < 0.35) toast(`\u{1F4F0} RYKTEN I PRESSEN OM ${h.m.n.toUpperCase()} \u{2014} NÅGOT ÄR INTE SOM DET SKA`, '', 6000);
    if (hap.length || Object.values(n.cabinet).some((m) => m?.corrupt > 0.05)) recomputeNation();
  }
}

// KABINETTET V2: de unga ställer till det oftare — utöver den vanliga lottningen kommer en ung_-händelse
// med chansen 0,8 % per dag och ung minister (högst 4 %), om ingen annan ruta är öppen.
// V3 (5.35): + kon_-händelserna (unga killar och tjejer) och sab_-händelserna (de djupa känslorna, 1,5 % per
// minister som är rasande, förkrossad eller djupt kränkt).
const YOUTH_PREFIX = ['ung_', 'kon_', 'sab_'];
function maybeYouthEvent() {
  const s = state.solo;
  if (state.battle || state.pendingEvent || $('#eventovl')?.classList.contains('show')) return;
  if (!flavorOk()) return;   // 5.39 TAKTEN
  const all = Object.values(s.nation?.cabinet || {}).filter(Boolean);
  if (!all.length) return;
  const young = all.filter((m) => isGenz(m)).length, deep = all.filter((m) => isDeep(m)).length;
  // V5.38: + de vardagliga ministerhändelserna (min_ och de andra med fältet min) för hela kabinettet:
  // 0,25 % per dag och minister (högst 3 %), så att fler av de hundratals händelserna dyker upp
  const pYouth = (young || deep ? Math.min(0.06, 0.008 * young + 0.015 * deep) : 0) * EVENT_RATE;   // 5.40: hälften
  const pDaily = Math.min(0.03, 0.0025 * all.length) * EVENT_RATE;
  const x = Math.random();
  const kind = x < pYouth ? 'youth' : x < pYouth + pDaily ? 'daily' : null;
  if (!kind) return;
  const c = eventCtx(), seen = (s.seenEvents ||= {});
  const ok = (e) => e.min && !e.chain && !repeatBlocked(e) && !(seen[e.id] && c.day - seen[e.id] < (e.cooldown || 400))
    && (() => { try { return !e.when || e.when(c); } catch { return false; } })();
  const isYouth = (e) => YOUTH_PREFIX.some((p) => e.id.startsWith(p));
  const pool = EVENTS.filter((e) => (kind === 'youth' ? isYouth(e) : !e.react) && ok(e));
  if (!pool.length) return;
  const ev = pickWeighted(pool, c, seen);   // V5.38: de du inte sett väger mer
  seen[ev.id] = c.day;
  state.flavorPass = true;
  openEventDialog(eventInstance(ev, null));
}

// KABINETTET V3: sabotaget med flit — verkan av SABOTAGE[kind] (ministers.js)
function randomForeign() {
  const s = state.solo;
  const ids = globe.countries.map((x) => x.id).filter((id) => id !== s.home && !s.claims?.[id]);
  return ids.length ? ids[Math.floor(Math.random() * ids.length)] : null;
}
function applySabotage(x) {
  const s = state.solo, S = SABOTAGE[x.kind], m = x.m;
  if (!S || !m) return;
  const vars = { fornamn: m.first || m.n, post: POSTS[x.post]?.sv || 'minister', myndighet: 'en myndighet', land: '' };
  if (S.myn) {
    const ag = agencyState?.();
    const list = (ag?.list || []).filter((a) => (a.lvl ?? 3) >= 2);
    const a = list[Math.floor(Math.random() * list.length)];
    if (a) { a.lvl = Math.max(1, a.lvl - 2); vars.myndighet = a.sv || a.n; }
  }
  if (S.money) s.res.money -= Math.round(moneyPerDay() * -S.money);
  if (S.corrupt && !m.bought) m.corrupt = Math.min(1, (m.corrupt || 0) + S.corrupt);
  if (S.approval) s.extra.approval = (s.extra.approval || 0) + S.approval;
  if (S.stability) s.extra.stability = (s.extra.stability || 0) + S.stability;
  if (S.unrest) s.extra.unrest = (s.extra.unrest || 0) + S.unrest;
  if (S.pp) s.res.pp = Math.max(0, s.res.pp + S.pp);
  if (S.strejk) m.off = Math.max(m.off || 0, S.strejk);
  if (S.rel) { const cid = randomForeign(); if (cid) { vars.land = cname(cid); relChange(cid, S.rel); } }
  const text = fillPron(S.t.replace(/\{(\w+)\}/g, (k, w) => vars[w] ?? k), konOf(m));
  logEvent(`${S.icon} SABOTAGE: ${text.toUpperCase()}`, { mine: true });
  newsFor('minister_scandal', { minister: m.n, post: POSTS[x.post]?.sv || 'minister' });
  // V5.38: sabotaget är en händelse, inte bara en notis
  queueFallout({ kind: 'sab', post: x.post, m, key: x.kind, text, icon: S.icon, mood: x.mood });
}

// ---------- V5.38 FÖLJDERNA: ministrarnas tabbar och djupa känslor som händelser (minister-fallout.js) ----------
// Högst en sådan ruta var FALLOUT_GAP:e dag och aldrig ovanpå en annan; resten väntar i en kort kö (state, sparas inte).
const FALLOUT_GAP = 11, FALLOUT_Q = 4;   // 5.40: var 8:e dag (förut 4), hälften så många · 5.42: var 11:e (30 % färre)
function minVarsOf(post, m) {
  return { minId: m.id, minPost: post, minister: m.n, fornamn: m.first || m.n.split(' ')[0], post: POSTS[post]?.sv || 'minister',
    kopare: m.bought?.by?.toLowerCase?.() || 'en okänd köpare', ...pronVars(konOf(m)) };
}
function queueFallout(t) {
  const q = (state.falloutQ ||= []);
  if (q.some((x) => x.m.id === t.m.id && x.kind === t.kind)) return;
  q.push(t);
  if (q.length > FALLOUT_Q) {
    const old = q.shift();   // för många på en gång: den äldsta blir en notis
    toast(`\u{1F926} ${(old.text || `${old.m.n} mår dåligt`).toUpperCase()}`, 'red', 6000);
  }
}
function flushFallout() {
  const s = state.solo, q = state.falloutQ;
  if (!q?.length || !s?.nation) return;
  if (state.battle || state.pendingEvent || $('#eventovl')?.classList.contains('show')) return;
  const day = s.clock?.day || 0;
  if (day - (state.lastFallout ?? -99) < FALLOUT_GAP) return;
  if (!flavorOk()) return;   // 5.39 TAKTEN: ministrarnas följder räknas till de vardagliga
  while (q.length) {
    const t = q.shift();
    if (s.nation.cabinet?.[t.post]?.id !== t.m.id) continue;   // ministern har gått
    if (t.kind === 'deep' && !isDeep(t.m)) continue;            // känslan har gått över
    const ev = falloutEvent({ ...t, postName: POSTS[t.post]?.sv || 'minister' }, pronVars(konOf(t.m)));
    if (!ev || repeatBlocked(ev)) continue;   // 5.40: samma följd tidigast om 30–40 minuter
    state.lastFallout = day;
    state.flavorPass = true;
    openEventDialog(eventInstance(ev, minVarsOf(t.post, t.m)));
    return;
  }
}
// KABINETTET V3: de unga killarnas impulsiva tabbar (IMPULS i ministers.js)
function applyImpuls(x) {
  const s = state.solo;
  if (x.money) s.res.money += Math.round(moneyPerDay() * x.money);
  if (x.approval) s.extra.approval = (s.extra.approval || 0) + x.approval;
  if (x.stability) s.extra.stability = (s.extra.stability || 0) + x.stability;
  if (x.pp) s.res.pp = Math.max(0, s.res.pp + x.pp);
  if (x.rel) { const cid = randomForeign(); if (cid) relChange(cid, x.rel); }
  const good = impulsGood(x);
  if (good) toast(`\u{26A1} ${x.text.toUpperCase()}`, 'amber', 7000);
  else queueFallout({ kind: 'impuls', post: x.post, m: x.m, key: x.key, text: x.text });   // V5.38: en dålig tabbe är en händelse
  logEvent(`\u{26A1} IMPULSIVT: ${x.text.toUpperCase()}`, { mine: true });
  if (Math.random() < 0.5) newsFor(good ? 'minister_viral' : 'minister_genz', { minister: x.m.n, post: POSTS[x.post]?.sv || 'minister' });
}

// ---------- 5.35 FAMILJEN I REGERINGEN (family.js) ----------
function familyState() {
  const s = state.solo;
  if (!s) return null;
  const who = s.leader?.n || state.me?.name || '';
  s.family = s.family ? cleanFamily(s.family, who) : makeFamily(who);
  return s.family;
}
function tickFamily() {
  const s = state.solo, f = s.family;
  if (!f?.members) return;
  const day = s.clock.day;
  const fd = familyDay(f, { day, demo: day % 10 === 0 ? demoNow() : undefined });
  const nIn = famInGov(f).length;
  // partiet eller familjen: partiet blir argt och ministrarnas lojalitet sjunker
  if (nIn) for (const m of Object.values(s.nation?.cabinet || {})) if (m) loyShift(m, -0.04 * nIn * (f.party >= 50 ? 2 : 1));
  if (nIn && day % 10 === 0) recomputeNation();
  if (fd.demands.length && Math.random() < EVENT_RATE) maybeFamilyEvent(fd.demands[0]);   // 5.40: hälften så många
}
// FAMILJEN V2: händelserna ur både familj.js (fam_) och familj2.js (fam2_). Den som kräver något får helst en
// händelse ur sitt allvarligaste filter (tyrann > övermodig/bitter > bortskämd/nyss > barn/hemma/partner > any):
// 65 % chans per steg att stanna där, så att en tyrann oftast beter sig som en tyrann. forceId = debug.
const FAM_PREFIX = /^fam2?_/;
function maybeFamilyEvent(kid, forceId = null) {
  const s = state.solo;
  if (!forceId && (state.battle || state.pendingEvent || $('#eventovl')?.classList.contains('show'))) return;
  const f = s.family || familyState(), m = f?.members?.[kid];
  if (!m && !forceId) return;
  const c = eventCtx(), seen = (s.seenEvents ||= {});
  let ev = null;
  if (forceId) ev = EVENTS.find((e) => e.id === forceId) || null;
  else {
    const want = famFiltersFor(f, kid);
    const pool = EVENTS.filter((e) => FAM_PREFIX.test(e.id) && !e.chain && want.includes(e.fam) && !repeatBlocked(e)
      && !(seen[e.id] && c.day - seen[e.id] < (e.cooldown || 400))
      && (() => { try { return e.when(c); } catch { return false; } })());
    if (!pool.length) return;
    let use = pool;
    const tiers = [...new Set(pool.map((e) => FAM_SEVERITY[e.fam] || 0))].sort((a, b) => b - a);
    for (const t of tiers) { if (Math.random() < 0.65) { use = pool.filter((e) => (FAM_SEVERITY[e.fam] || 0) === t); break; } }
    ev = pickWeighted(use, c, seen);
  }
  if (!ev) return;
  seen[ev.id] = c.day;
  openEventDialog(eventInstance(ev, famEventVars(ev.fam || 'any', !ev.min, kid)));
}
// platshållarna: {partner} {partnerord} {barn} {barnord} (+ {han} {hans} {honom} = den händelsen handlar om)
function famEventVars(filter, pron = true, prefer = null) {
  const f = familyState();
  const P = f.members.partner;
  const p = familyPick(f, filter, Math.random, prefer);
  const kid = p && FAM_KIDS.includes(p.id) ? p : (familyPick(f, 'barn', Math.random, prefer) || familyPick(f, 'hemma', Math.random, prefer) || { id: 'dotter', m: f.members.dotter });
  const who = p || kid;
  const v = { famId: who.id, kidId: kid.id, famFilter: filter, partner: P.n.split(' ')[0], partnerord: roleWord('partner', P), barn: kid.m.n.split(' ')[0], barnord: kid.id };
  if (pron) Object.assign(v, pronVars(who.m.kon));
  return v;
}
const famChoiceAny = (ch) => ch && (ch.famSpoil || ch.famIn || ch.famUt || ch.famParty || ch.famOvm || ch.famBitter);
// FAMILJEN V2: vem famSpoil/famOvm/famBitter träffar — partnern i partnerns händelser, annars barnet (eller båda barnen)
function famTargets(ch, M) {
  if (FAM_PARTNER_FILTERS.includes(ch.vars?.famFilter)) return ['partner'];
  const kid = ch.vars?.kidId && M[ch.vars.kidId] ? ch.vars.kidId : null;
  return kid ? [kid] : FAM_KIDS;
}
// skicka hem: bitter av att bli bortvald (mer ju mer bortskämd), och dagen minns (left)
function famSendHome(m, day) {
  if (!m?.in) return;
  m.in = false; m.left = day;
  m.bitter = Math.min(100, (m.bitter || 0) + 15 + (m.spoil || 0) / 5);
}
function famTakeIn(m, day) {
  if (!m || m.in) return;
  m.in = true; m.since = day;
  m.bitter = Math.max(0, (m.bitter || 0) - 30);
}
function applyFamChoice(ch) {
  if (!famChoiceAny(ch)) return;
  const s = state.solo, f = familyState(), M = f.members;
  const kid = ch.vars?.kidId && M[ch.vars.kidId] ? ch.vars.kidId : null;
  const who = ch.vars?.famId && M[ch.vars.famId] ? ch.vars.famId : kid;
  const tg = famTargets(ch, M);
  const cl = (x) => Math.max(0, Math.min(100, x));
  if (ch.famSpoil) for (const id of tg) famApplySpoil(M[id], ch.famSpoil);   // V2: drar också övermodet
  if (ch.famOvm) for (const id of tg) M[id].ovm = cl((M[id].ovm || 0) + ch.famOvm);
  if (ch.famBitter) for (const id of tg) M[id].bitter = cl((M[id].bitter || 0) + ch.famBitter);
  const ref = (x) => (x === 'barnet' ? (kid ? [kid] : []) : x === 'barnen' ? FAM_KIDS : x === 'alla' ? FAM_IDS : x === 'vem' ? (who ? [who] : []) : FAM_IDS.includes(x) ? [x] : []);
  if (ch.famIn) for (const id of ref(ch.famIn)) famTakeIn(M[id], s.clock.day);
  if (ch.famUt) for (const id of ref(ch.famUt)) famSendHome(M[id], s.clock.day);
  if (ch.famParty) f.party = Math.max(0, Math.min(100, (f.party || 0) + ch.famParty));
  recomputeNation();
}
function famEffectBits(ch) {
  if (!famChoiceAny(ch)) return [];
  const M = familyState().members, out = [];
  const kidName = (ch.vars?.barn || 'BARNET').toUpperCase();
  const nm = (x) => (x === 'barnet' ? kidName : x === 'barnen' ? 'BARNEN' : x === 'alla' ? 'HELA FAMILJEN' : x === 'vem' ? (ch.vars?.famId && M[ch.vars.famId] ? M[ch.vars.famId].n.split(' ')[0].toUpperCase() : kidName) : M[x] ? M[x].n.split(' ')[0].toUpperCase() : String(x).toUpperCase());
  const tg = FAM_PARTNER_FILTERS.includes(ch.vars?.famFilter) ? (ch.vars?.partner || 'PARTNERN').toUpperCase() : ch.vars?.kidId ? kidName : 'BARNEN';
  const sg = (n) => (n > 0 ? '+' : '') + n;
  if (ch.famSpoil) out.push(`<span class="${ch.famSpoil < 0 ? 'ep' : 'en'}">\u{1F451} ${tg} ${ch.famSpoil > 0 ? 'MER' : 'MINDRE'} BORTSKÄMD (${sg(ch.famSpoil)})</span>`);
  if (ch.famOvm) out.push(`<span class="${ch.famOvm < 0 ? 'ep' : 'en'}">\u{1F60F} ${tg} ${ch.famOvm > 0 ? 'MER' : 'MINDRE'} ÖVERMODIG (${sg(ch.famOvm)})</span>`);
  if (ch.famBitter) out.push(`<span class="${ch.famBitter < 0 ? 'ep' : 'en'}">\u{1F612} ${tg} ${ch.famBitter > 0 ? 'MER' : 'MINDRE'} BITTER (${sg(ch.famBitter)})</span>`);
  if (ch.famIn) out.push(`<span class="ec">\u{1F3DB}\u{FE0F} ${nm(ch.famIn)} IN I REGERINGEN \u{2014} KORRUPTIONEN STIGER</span>`);
  if (ch.famUt) out.push(`<span class="ec">\u{1F3E0} ${nm(ch.famUt)} UT UR REGERINGEN</span>`);
  if (ch.famParty) out.push(`<span class="${ch.famParty < 0 ? 'ep' : 'en'}">\u{1F3DB}\u{FE0F} PARTIETS ILSKA ${sg(ch.famParty)}</span>`);
  return out;
}
function famToggle(id) {
  const s = state.solo, f = familyState(), m = f.members[id];
  if (!m) return;
  if (s.res.pp < FAM_COST) { warn(`KRÄVER ${FAM_COST} \u{2696}\u{FE0F}`); return; }
  s.res.pp -= FAM_COST;
  const first = m.n.split(' ')[0].toUpperCase();
  if (!m.in) {
    famTakeIn(m, s.clock.day);   // V2: bitterheten lägger sig
    f.party = Math.min(100, (f.party || 0) + 8);
    toast(`${FAM_ROLES[id].icon} ${roleName(id, m)} ${first} ${FAM_ROLES[id].act} \u{2014} KORRUPTIONEN STIGER OCH PARTIET MUTTRAR`, 'red', 7000);
    logEvent(`${FAM_ROLES[id].icon} ${roleName(id, m)} ${first} IN I REGERINGEN`, { mine: true });
  } else {
    famSendHome(m, s.clock.day);   // V2: bortvald — bitter, och mer ju mer bortskämd
    f.party = Math.max(0, (f.party || 0) - 5);
    // ett bortskämt barn tar det inte bra
    if (FAM_KIDS.includes(id) && m.spoil >= 45 && Math.random() < 0.6) {
      s.extra.approval = (s.extra.approval || 0) - 1;
      toast(`\u{1F624} ${first} SMÄLLER IGEN DÖRREN OCH LÄGGER UT EN ARG VIDEO OM DIG`, 'red', 7000);
    } else toast(`\u{1F3E0} ${roleName(id, m)} ${first} ÄR TILLBAKA HEMMA. PARTIET ANDAS UT`, 'amber', 6000);
    logEvent(`\u{1F3E0} ${roleName(id, m)} ${first} LÄMNAR REGERINGEN`, { mine: true });
  }
  recomputeNation(); renderResbar(); renderNationTab();
}
function renderFamily(body) {
  const s = state.solo, f = familyState();
  if (!f) return;
  const g = document.createElement('div');
  g.className = 'natgroup famgroup';
  const fx = familyMods(f);
  const n = famInGov(f).length;
  let h = `<div class="gtitle">\u{1F46A} FAMILJEN I REGERINGEN \u{2014} DIN FAMILJ ELLER DITT PARTI?</div>`
    + `<div style="font-size:7px;color:var(--holo-dim);line-height:2;margin-bottom:6px">TA IN DIN FAMILJ: PERSONKULTEN GER MAKT OCH STABILITET, MEN KORRUPTIONEN ÖKAR ENORMT. `
    + `BARNEN BLIR BORTSKÄMDA OCH KRÄVER SAKER, OCH PARTIET BLIR ARGT \u{2014} MINISTRARNAS LOJALITET SJUNKER FÖR VARJE DAG.</div>`;
  for (const id of FAM_IDS) {
    const m = f.members[id], R = FAM_ROLES[id], kid = FAM_KIDS.includes(id);
    const sp = Math.round(m.spoil || 0), ov = Math.round(m.ovm || 0), bt = Math.round(m.bitter || 0);
    h += `<div class="cabrow famrow" data-fam="${id}"><div class="cabinfo">${R.icon} ${roleName(id, m)} ${escHtml(m.n.toUpperCase())} \u{2022} ${Math.floor(m.age)} ÅR`
      + `<br><span style="color:${m.in ? 'var(--amber)' : 'var(--holo-dim)'}">${m.in ? '\u{1F3DB}\u{FE0F} ' + R.act : '\u{1F3E0} HEMMA'}</span>`
      + ` \u{2022} <span style="color:${sp >= FAM_SPOILED ? 'var(--red)' : sp >= 45 ? 'var(--amber)' : 'var(--text)'}">\u{1F451} ${kid ? spoilName(sp) : partnerSpoilName(sp)} ${sp}/100</span>`
      // FAMILJEN V2: övermodet (i regeringen) och bitterheten (hemma)
      + (ov >= 10 ? ` \u{2022} <span style="color:${ov >= FAM_OVERMOD ? 'var(--red)' : 'var(--amber)'}">\u{1F60F} ${ovmName(ov)} ${ov}/100</span>` : '')
      + (!m.in && bt >= 10 ? ` \u{2022} <span style="color:${bt >= FAM_BITTER ? 'var(--red)' : 'var(--amber)'}">\u{1F612} ${bitterName(bt)} ${bt}/100</span>` : '')
      + `<br><span style="color:var(--holo-dim)">${escHtml(R.desc.toUpperCase())}</span></div>`
      + `<div class="cabbtns"><button class="armybtn" data-famtoggle="${id}">${m.in ? 'SKICKA<br>HEM' : 'TA IN'} ${FAM_COST} \u{2696}\u{FE0F}</button></div></div>`;
  }
  h += `<div style="font-size:7px;line-height:2;margin-top:4px">${n ? `<span style="color:var(--red)">\u{1F3AD} PERSONKULT: ${modSummary(fx, 7)}</span>` : '<span style="color:var(--holo-dim)">INGEN I FAMILJEN SITTER I REGERINGEN.</span>'}`
    + ` \u{2022} <span style="color:${f.party >= 50 ? 'var(--red)' : f.party >= 20 ? 'var(--amber)' : 'var(--holo-dim)'}">\u{1F3DB}\u{FE0F} PARTIETS ILSKA ${Math.round(f.party)}/100</span></div>`;
  g.innerHTML = h;
  g.querySelectorAll('[data-famtoggle]').forEach((b) => {
    b.disabled = s.res.pp < FAM_COST;
    b.addEventListener('click', () => famToggle(b.dataset.famtoggle));
  });
  body.appendChild(g);
}

// Ingår landet i ett AI-block? (visas i landsfaktan)
function aiBlocOf(cid) { return (state.solo?.aiBlocs || []).find((b) => b.members.includes(cid)) || null; }

// Övriga världens block — vem har slutit sig samman mot vem?
function renderRivalBlocs(body) {
  const blocs = state.solo?.aiBlocs || [];
  const g = document.createElement('div');
  g.className = 'natgroup';
  g.innerHTML = '<div class="gtitle">\u{1F30D} ÖVRIGA BLOCK I VÄRLDEN</div>';
  if (!blocs.length) {
    g.innerHTML += '<div style="font-size:7px;color:var(--holo-dim);line-height:2">INGA ANDRA BLOCK HAR BILDATS ÄN.</div>';
  } else {
    for (const b of blocs) {
      const io = IDEOLOGIES[b.ideology];
      g.innerHTML += `<div style="margin:8px 0;border-left:2px solid var(--amber);padding-left:7px">`
        + `<div style="font-size:7px;color:var(--amber);line-height:2">\u{1F91D} ${b.name} <span style="color:var(--holo-dim)">`
        + `${b.rules.map((r) => BLOC_RULES[r].name).join(' + ')}</span></div>`
        + `<div style="font-size:6px;color:var(--holo-dim);line-height:2">${io?.icon || ''} ${io?.name.toUpperCase() || ''} \u{2022} ${b.members.length} MEDLEMMAR</div>`
        + `<div style="font-size:6px;color:var(--text);line-height:2">${b.members.map(cname).join(' \u{2022} ')}</div></div>`;
    }
  }
  body.appendChild(g);
}

// hur hårt sanktioneras jag av omvärlden? (medel av de mest fientliga)
function worldSanction() {
  const s = state.solo;
  if (!s?.rel) return null;
  // V5.22: sanktioner kräver att en stor del av världsekonomin vänder sig emot dig (som väst mot Ryssland
  // 2022). Förut räckte snittet av de åtta sämsta relationerna — då hade varje demokrati tullar från start,
  // eftersom några diktaturer alltid ogillar den, och ett par händelser gjorde Sverige uteslutet ur FN.
  let tot = 0, hostile = 0, deep = 0;
  for (const c of globe.countries) {
    const cid = c.id;
    if (cid === s.home || s.claims[cid] || isAlly(cid) || autoBond(cid) || tradeFta(cid)) continue;   // 5.39: frihandel = inga sanktioner   // 5.39: diktaturer sanktionerar inte varandra
    const w = Math.max(0.2, econOf(state.facts[cid]?.p, cid));
    tot += w;
    const r = s.rel[cid] ?? 0;
    if (r <= -35) hostile += w;
    if (r <= -60) deep += w;
  }
  if (!tot) return null;
  const h = (hostile + deep) / 2 / tot;   // andel av världsekonomin som är fientlig (de mest fientliga väger dubbelt)
  const i = h >= 0.55 ? 3 : h >= 0.4 ? 2 : h >= 0.25 ? 1 : h >= 0.12 ? 0 : -1;
  return i >= 0 ? { ...SANCTION_LEVELS[i], share: h } : null;
}

// ---------- V5: BLOCK (faktioner) ----------
function myBloc() { return state.solo?.bloc || null; }

function foundBloc(rules, name) {
  const s = state.solo;
  if (!s?.nation) return;
  s.res.pp -= BLOC_FOUND_COST;
  s.bloc = {
    name: name || BLOC_NAMES[Math.floor(Math.random() * BLOC_NAMES.length)],
    rules, ideology: s.nation.ideology, founder: s.home, members: [s.home],
  };
  const kinds = rules.map((r) => BLOC_RULES[r].name).join(' + ');
  toast(`\u{1F91D} ${s.bloc.name} HAR GRUNDATS — ${kinds}`, 'amber', 9000);
  logEvent(`\u{1F91D} DU GRUNDADE ${s.bloc.name} (${kinds})`, { mine: true });
  renderResbar();
  renderNationTab();
}

// Bjud in ett land. Ideologiska block släpper bara in likasinnade.
function inviteToBloc(cid) {
  const s = state.solo;
  const b = myBloc();
  if (!b || b.members.includes(cid)) return;
  const theirIdeo = (state.world?.[cid] || countryIdeology(cid)).ideology;
  if (!canJoinBloc(b, theirIdeo)) { warn(`${cname(cid)} HAR FEL IDEOLOGI FÖR DETTA BLOCK`); return; }
  // V5: för stort ideologiskt avstånd → de går aldrig med, oavsett relation
  const ideoWall = autoBond(cid) ? null : blocBlockedBy(s.nation, ideoOf(cid));   // 5.39: diktaturbandet
  if (ideoWall) { warn(`${cname(cid)}: ${ideoWall}`); return; }
  if (s.res.pp < BLOC_INVITE_COST) { warn(`KRÄVER ${BLOC_INVITE_COST} \u{2696}\u{FE0F}`); return; }
  s.res.pp -= BLOC_INVITE_COST;
  const chance = (relOf(cid) + 20) / 100 + (b.rules.includes('trade') ? 0.15 : 0) - ideoGap(cid) / 150;
  if (Math.random() < chance) {
    b.members.push(cid);
    relChange(cid, 15, `GICK MED I ${b.name}`);
    toast(`\u{1F91D} ${cname(cid)} GÅR MED I ${b.name}!`, 'amber', 8000);
    logEvent(`\u{1F91D} ${cname(cid)} GICK MED I ${b.name}`, { mine: true });
  } else {
    relChange(cid, -3);
    toast(`${cname(cid)} TACKAR NEJ TILL ${b.name}`, 'red', 6000);
  }
  renderResbar();
  refreshInfoPanel();
}

$('#blocYes').addEventListener('click', () => {
  const b = myBloc(), cid = state.blocOffer;
  if (b && cid) {
    b.members.push(cid);
    relChange(cid, 18, `GICK MED I ${b.name}`);
    toast(`\u{1F91D} ${cname(cid)} ÄR NU MEDLEM I ${b.name}`, 'amber', 8000);
    logEvent(`\u{1F91D} ${cname(cid)} GICK MED I ${b.name}`, { mine: true });
  }
  state.blocOffer = null;
  overlay('#blocask', false);
  renderNationTab();
});
$('#blocNo').addEventListener('click', () => {
  const cid = state.blocOffer;
  if (cid) {
    relChange(cid, -10, 'DU AVSLOG DERAS ANSÖKAN');
    toast(`${cname(cid)} TOG ILLA VID SIG`, 'red', 6000);
  }
  state.blocOffer = null;
  overlay('#blocask', false);
});

// ---------- V5: FLAGGOR ----------
// Ett lands färger ur dess verkliga flagga (ISO alpha-2 ur landsfakta)
function colorsOf(cid) {
  return nationColors(state.facts[cid]?.a2, Number(cid) || 0);
}

// Ideologifanan ska kännas igen som DERAS fana: Sverige som blir kommunistiskt
// får blått-gult-blått med hammaren och skäran, inte en generisk röd duk.
function ideoFlag(cid, ideoId) {
  return ideologyFlagFor(colorsOf(cid), ideoId) || IDEO_FLAGS[ideoId] || null;
}

function myFlag() {
  const s = state.solo;
  if (!s?.flag) return null;
  if (s.flag.type === 'empire') return EMPIRE_FLAGS[s.flag.id];
  if (s.flag.type === 'custom') return s.flag.spec ? { custom: s.flag.spec, name: (s.flag.spec.name || 'EGEN FLAGGA').toUpperCase() } : null;   // V5.20
  return ideoFlag(s.home, s.flag.id);
}

// Erbjud flaggbyte när man utropar ett rike eller byter ideologi
function offerFlag(type, id) {
  const flag = type === 'empire' ? EMPIRE_FLAGS[id] : ideoFlag(state.solo?.home, id);
  if (!flag) return;
  state.flagOffer = { type, id, flag };
  $('#flagPreview').innerHTML = flagHtml(flag, 90, 58);
  $('#flagName').textContent = flag.name;
  $('#flagText').textContent = type === 'empire'
    ? 'DITT NYA RIKE HAR EN EGEN FANA — VILL DU HISSA DEN?'
    : 'DIN NYA IDEOLOGI HAR EN EGEN FANA — VILL DU HISSA DEN?';
  overlay('#flagpick', true);
}

$('#flagYes').addEventListener('click', () => {
  const o = state.flagOffer;
  if (o && state.solo) {
    state.solo.flag = { type: o.type, id: o.id };
    toast(`\u{1F6A9} ${o.flag.name} HISSAS ÖVER DITT RIKE`, 'amber', 8000);
    logEvent(`\u{1F6A9} DU HISSADE ${o.flag.name}`, { mine: true });
    applyState();
    refreshInfoPanel();
  }
  state.flagOffer = null;
  overlay('#flagpick', false);
});
$('#flagNo').addEventListener('click', () => { state.flagOffer = null; overlay('#flagpick', false); });

// V5.8: utropar du ett historiskt rike hissas dess fana direkt — utropar du
// Sovjetunionen blir det hammaren och skäran, Romarriket får SPQR osv.
function hoistEmpireFlag(e) {
  const s = state.solo;
  const flag = EMPIRE_FLAGS[e.id];
  if (!s || !flag) return;
  s.flag = { type: 'empire', id: e.id };
  toast(`\u{1F6A9} ${flag.name} HISSAS ÖVER ${e.name.toUpperCase()}`, 'amber', 8000);
  newsFor('empire', { val: e.name }, 3);   // V5.20
  logEvent(`\u{1F6A9} ${e.name.toUpperCase()} HISSADE ${flag.name}`, { mine: true });
  applyState();
  refreshInfoPanel();
}

// ---------- V5: VÄRLDSRANKNING ----------
function computeRanking() {
  const s = state.solo;
  const world = worldCtx().world;
  const rows = [];
  for (const c of globe.countries) {
    const pop = state.facts[c.id]?.p || 0;
    if (!pop) continue;
    const mine = s?.claims[c.id];
    const owner = world?.aiOwned?.[c.id];
    if (owner && owner !== c.id) continue;                 // provinser räknas in i sitt rike
    // utan stående armé används landets normalstyrka
    let army = world?.countryArmies?.[c.id]?.units?.length ?? armySizeOf(pop, c.id);
    let popSum = pop;
    if (mine && s.home === c.id) {
      army = (s.army?.units.length || 0) + Object.values(s.garrisons || {}).flat().length;
      for (const cid of Object.keys(s.claims)) if (cid !== c.id) popSum += state.facts[cid]?.p || 0;
    } else if (world?.aiEmpires?.[c.id]?.owned?.length) {
      for (const o of world.aiEmpires[c.id].owned) popSum += state.facts[o]?.p || 0;
    } else if (mine) continue;                             // egna provinser räknas i hemlandet
    const [[x0, y0], [x1, y1]] = c.bounds;
    const areaRank = Math.min(1, (Math.abs(x1 - x0) * Math.abs(y1 - y0)) / 4000);
    const sc = scoreCountry({ pop: popSum, cid: c.id, areaRank, army, stats: mine ? s.stats : null });
    rows.push({
      cid: c.id,
      name: mine && s.home === c.id && (ownName(s) || s.nation?.formation) ? realmName()
        : (world?.aiEmpires?.[c.id]?.name || c.name),
      mine: !!mine, score: sc.total, parts: sc.parts,
    });
  }
  rows.sort((a, b) => b.score - a.score);
  rows.forEach((r, i) => { r.place = i + 1; });
  return rows;
}

// ---------- V5.6: STATISTIK — verkliga mått som lagarna flyttar ----------
// V5.23 TILLVÄXTEN: värdet (−100…100) och för det som produceras även överskottet över 100
// (o_gdp, o_factory, o_research, o_income) — statistiken växer vidare med det (statistics.js)
const OVER_KEYS = new Set(OVER_STATS);
function statTotals(stats) {
  const T = {};
  for (const [k, v] of Object.entries(stats || {})) {
    T[k] = v.total;
    if (OVER_KEYS.has(k) && v.raw > v.total) T['o_' + k] = v.raw - v.total;
  }
  return T;
}

// rikets delar: hemlandet + erövrade länder (delvis tagna med sin andel).
// Lydstater är egna länder och räknas inte in.
// V5.23: dT = landets EGEN utvecklingsnivå i stället för rikets bonus — en satsning i ett erövrat
// land syns i det landet, och ett outvecklat land drar inte ner hemlandets siffror.
function myRealmParts() {
  const s = state.solo;
  if (!s?.home) return [];
  const parts = [{ cid: s.home, share: 1, dT: ownDevDelta(s.home) }];
  for (const cid of Object.keys(s.claims || {})) {
    if (cid === s.home || s.claims[cid].puppet) continue;
    parts.push({ cid, share: s.partial?.[cid]?.share ?? 1, dT: ownDevDelta(cid) });
  }
  return parts;
}

// V5.23: hur mycket ett av dina länders egen utveckling skiljer sig från rikets bonus i nationsvärdena
function ownDevDelta(cid) {
  const realm = state.solo?.nationSources?.development;
  if (!realm) return null;
  const own = devMods(worldCtx().world, [cid]);
  const d = {};
  for (const k of new Set([...Object.keys(own), ...Object.keys(realm)])) {
    const x = (own[k] || 0) - (realm[k] || 0);
    if (x) d[k] = x;
  }
  return Object.keys(d).length ? d : null;
}
// nationsvärdena för ETT av dina länder (landkortet, befolkningen)
function myTotalsFor(cid) {
  return addStatDelta(statTotals(state.solo.stats), ownDevDelta(cid));
}

// V5.23 TILLVÄXTEN: ett lands ekonomi växer med din forskning (Income, utan tak) och med
// landets EGEN infrastruktur och stadsnivå. Gäller hemlandet, erövrade länder och lydstater —
// den som forskar och investerar i ett land går plus på det.
function countryGrowth(cid) {
  const inc = Math.max(0, state.solo?.stats?.income?.raw ?? 0);
  const d = devOf(worldCtx().world, cid);
  return 1 + inc / 250 + (d.infra || 0) / 100 * 1.2 + (d.tier || 0) / 100 * 0.8;
}
// av tillväxten slår så här mycket igenom redan under integrationen (ockupation … integrerat)
const GROWTH_IN_PHASE = [0.6, 0.8, 1, 1];
// dagsinkomsten från ett av dina länder: grundinkomsten i integrationens fas + tillväxten
function countryYield(cid) {
  const s = state.solo;
  const base = countryIncomeOf(state.facts[cid]?.p, cid) * (s.partial?.[cid]?.share ?? 1);
  const g = countryGrowth(cid) - 1;
  const it = integOf(cid);
  if (!it) return base * (1 + g);
  const pi = phaseIndex(it.pct);
  return base * PHASES[pi].income + base * g * GROWTH_IN_PHASE[pi];
}

// V5.14: länder som räknas för ett historiskt rike — hemlandet och allt du äger
// HELT (annekterat). Lydstater och delvis tagna länder räknas inte.
function empireOwnedIds() {
  return myRealmParts().filter((p) => p.share >= 1 && !isSplit(p.cid)).map((p) => p.cid);
}

function mySoldiers() {
  const s = state.solo;
  return soldiersOf([...(s?.army?.units || []), ...Object.values(s?.garrisons || {}).flat()]);
}

// Dina mått. Två lager: "utan politik" = rikets länder med sina verkliga
// värden, och målet = samma länder med din politik (nationsvärden + lagar).
// Politiken slår igenom gradvis: `indLag` är hur långt varje mått kommit från
// "utan politik" mot målet. V5.16: i verklig takt — varje mått har sin egen
// halveringstid och ibland ett tak per år (realism.js: lagStep), och ett nytt parti
// börjar i verkligheten, inte vid målet. En erövring syns däremot direkt,
// eftersom den ändrar "utan politik".
// target = vart riket är på väg om inget mer ändras.
function myIndicators(target = false) {
  const s = state.solo;
  if (!s?.stats || !hasIndicatorData()) return null;
  const parts = myRealmParts();
  const extra = { soldiers: mySoldiers(), reserve: (s.res?.man || 0) * PEOPLE_PER_MAN, treasury: myTreasury() };
  const goal = realmIndicators(parts, statTotals(s.stats), extra, baselineTotalsOf, s.nation?.laws);
  if (!goal) return null;
  if (target) return applyGameToIndicators(goal, true);   // STRAFFEN: målet, inte det som glidit in
  const plain = realmIndicators(parts, null, extra, baselineTotalsOf, null, true);
  const now = {};
  for (const [id, g] of Object.entries(goal)) {
    now[id] = !Number.isFinite(plain?.[id]) || NO_LAG.has(id) ? g : plain[id] + (s.indLag?.[id] ?? 0);
  }
  return applyGameToIndicators(now);   // V5.13: skulden glider inte — den är bankens
}

// V5.20: hur många gånger fortare varje mått rör sig, ur valen som gäller (tuning.js: indSpeed).
// Rör flera lagar samma mått gäller den snabbaste — en debuff saktar bara ner om ingen annan lag driver på.
function indBoost() {
  const s = state.solo, out = {};
  for (const [cat, id] of Object.entries(s?.nation?.laws || {})) {
    const o = lawOption(cat, id), k = o?.tune?.indSpeed;
    if (!k || k === 1) continue;
    // V5.24: ✨, 💀 och de snabbaste valen driver ALLA mått de flyttar, också följdmåtten
    const all = k > 1 && s.home && (o.brutal || o.utopia || k >= 6);
    for (const m of (all ? lawMovedIds(cat, id, o.mods, s.home) : lawFxIds(cat, id))) {
      const cur = out[m];
      out[m] = cur == null ? k : (k > 1 || cur > 1 ? Math.max(cur, k) : Math.min(cur, k));
    }
  }
  // V5.24: måtten forskningen drar (research-effects.js) glider dit fortare
  for (const m of researchIndIds(s?.nation?.research)) out[m] = Math.max(out[m] || 1, RESEARCH_IND_SPEED);
  return out;
}

function tickIndLag() {
  const s = state.solo;
  if (!s?.stats || !hasIndicatorData()) return;
  const parts = myRealmParts();
  const goal = realmIndicators(parts, statTotals(s.stats), {}, baselineTotalsOf, s.nation?.laws);
  const plain = realmIndicators(parts, null, {}, baselineTotalsOf, null, true);
  if (!goal || !plain) return;
  // V5.13: lagarnas och nationsvärdenas skuldeffekt blir bankens månadsunderskott
  s.debtPolicy = Number.isFinite(goal.debt) && Number.isFinite(plain.debt) ? goal.debt - plain.debt : 0;
  s.indLag ||= {};
  // V5.16: invandrarandelen kan inte växa fortare än folk faktiskt flyttar hit
  const migCap = migrantCap(plain.netmig + (s.indLag.netmig ?? 0), plain.pop);
  const boost = indBoost();
  // V5.24: andra generationen utvisas också (Mass deportation, Expulsion Acts) och lämnar landet
  const migSum = () => (s.indLag.migrants ?? 0) + ((boost.secondgen || 1) > 1.5 ? s.indLag.secondgen ?? 0 : 0);
  const mig0 = migSum();
  for (const id of Object.keys(goal)) {
    if (NO_LAG.has(id) || !Number.isFinite(goal[id]) || !Number.isFinite(plain[id])) continue;
    s.indLag[id] = lagStep(id, IND[id]?.group, s.indLag[id] ?? 0, goal[id] - plain[id], plain[id], migCap, boost[id] || 1);
  }
  // V5.20: utvisas folk i en lags takt lämnar de också landet — befolkningen krymper lika mycket
  const out = mig0 - migSum();
  if ((boost.migrants || 1) > 1.5 && out > 1e-4 && Number.isFinite(plain.migrants)) {
    const f = Math.min(0.5, out / 100);
    for (const { cid } of parts) if (state.facts[cid]?.p) state.facts[cid].p = Math.max(1000, state.facts[cid].p * (1 - f));
    s.expelled = (s.expelled || 0) + f * (plain.pop || 0);
  }
  // V5.15: rikets FoU i % av BNP just nu — forskningspoängen räknas på den
  s.rdNow = Number.isFinite(plain.rnd) ? Math.max(0, plain.rnd + (s.indLag.rnd || 0)) : null;
  // V5.16: hur långt politiken hunnit slå igenom i flyttningar, födslar och dödsfall —
  // befolkningen (tickPopulation) växer med det, inte med lagens fulla effekt direkt
  const prog = (id) => {
    const d = goal[id] - plain[id];
    return Number.isFinite(d) && Math.abs(d) > 1e-9 ? Math.max(0, Math.min(1.5, (s.indLag[id] ?? 0) / d)) : 1;
  };
  s.popLagF = { mig: prog('netmig'), birth: prog('birth'), death: prog('death') };
}

// ---------- V5.16 VERKLIGHETEN (realism.js) ----------
// Det spelet själv vet bättre än statistiken: statskassan, missnöjet, banken.
function applyGameToIndicators(out, target = false) {
  const s = state.solo;
  if (!out) return out;
  const softPre = polSoftPre(out);   // STATISTIKEN V4: de mjuka taken räknas från här
  applyBankToIndicators(out);
  out.griev = grievTotal(s?.griev);
  // V5.20: medierna drar pressfriheten, förtroendet och demokratins delar (glider i tickMedia)
  if (s?.media?.fx) {
    for (const [k, v] of Object.entries(s.media.fx)) {
      if (!Number.isFinite(out[k]) || !v) continue;
      const d = IND[k];
      out[k] = Math.max(d?.min ?? (k === 'pressfree' ? 0 : -1e9), Math.min(d?.max ?? (k === 'pressfree' ? 100 : 1e9), out[k] + v));
    }
  }
  // V5.21: myndigheterna drar sina mått — plus (fx) eller gånger (mul), glider i tickAgencies
  const ag = s?.agencies;
  if (ag) {
    for (const [k, v] of Object.entries(ag.fx || {})) {
      if (!Number.isFinite(out[k]) || !v) continue;
      const d = IND[k];
      out[k] = Math.max(d?.min ?? -1e15, Math.min(d?.max ?? 1e15, out[k] + v));
    }
    for (const [k, f] of Object.entries(ag.mul || {})) {
      if (!Number.isFinite(out[k]) || !f || f === 1) continue;
      const d = IND[k];
      out[k] = Math.max(d?.min ?? 0, Math.min(d?.max ?? 1e15, out[k] * f));
    }
  }
  applyBudgetToIndicators(out);   // BUDGETEN: skattesatserna, anslagen och regleringarnas utfall
  applyPolicyToIndicators(out, target, softPre);   // STATISTIKEN V4: politikens mål (budget + forskning + lagar)
  applySocialFx(out);             // SOCIALA MEDIER: psykisk hälsa, förtroende, valdeltagande, pressfrihet …
  applySentToIndicators(out, target);   // STRAFFEN: brotten, fångarna, strafftiden och återfallen
  applyTradeToIndicators(out);   // 5.39 HANDELN: exporten och importen följer handeln
  applyIdnToIndicators(out);   // V5.22: turismen, utvandringen, förfalskningarna och helgdagarnas BNP
  if (s?.bank && hasIndicatorData()) {
    out.rating = bankRating().idx;
    // underskottet i statskassan är en del av budgetunderskottet
    if (Number.isFinite(out.budgetbal)) {
      // V5.24: lagarnas skuldtryck räknas bara i underskott (bank.js: debtFlow)
      out.budgetbal -= debtFlowNow().pct + 100 * Math.max(0, -(s.res?.money || 0)) / Math.max(1, bankY());
    }
  }
  refreshDerived(out);
  const ms = s?.media ? mediaSum() : null;
  if (ms) {
    out._media = true;
    Object.assign(out, { mediareach: ms.reach, mediatrust: ms.trust, psreach: ms.psReach, statemedia: ms.stateShare,
      critmedia: ms.critical, channels: ms.channels, censored: ms.censored });
  }
  if (s?.identity) applyIdnSummary(out);   // V5.22
  if (s?.social) applySocialSummary(out);  // SOCIALA MEDIER: gruppen SOCIALA MEDIER för ditt rike
  if (ag) {
    const as = agencySummary(ag);
    out._myn = true;
    Object.assign(out, { agencies: as.open, agencyspend: as.spend, agencyskill: Math.max(0, (as.skill - 1) * 2.5), agencyclosed: as.closed });
  }
  if (s?.bank && Number.isFinite(out.debtusd)) {
    const R = RATINGS[bankRating().idx];
    out.bondrate = R.rate + (s.res?.money < 0 ? 2 : 0) + Math.max(0, (out.infl || 0) - 2) * 0.5;
    out.interestusd = out.debtusd * out.bondrate / 100;
  }
  return out;
}

const myTreasury = () => (state.solo?.res?.money || 0) * 1e8;   // 1 💰 = 100 miljoner $

// Lagarna och ideologin glider mot sitt mål: ungefär en månad för en stor ändring.
// V5.19: varje lag glider för sig (s.lawFxBy = {lag: {värde: nu}}) i det nya valets takt —
// en buffad lag (tuning.js) slår igenom upp till tre gånger fortare, en debuffad långsammare.
// s.lawFx är summan, som allt annat läser.
function lawFxByOf(s) {
  if (s.lawFxBy) return s.lawFxBy;
  // ett äldre parti: lagarna räknas som i kraft, och det som ännu inte slagit igenom
  // (skillnaden mot den gamla summan) ligger i _rest och glider bort i vanlig takt
  const by = {}, rest = { ...(s.lawFx || lawMods(s.nation.laws)) };
  for (const [cat, id] of Object.entries(s.nation.laws)) {
    const m = lawOption(cat, id)?.mods;
    if (!m || !Object.keys(m).length) continue;
    by[cat] = { ...m };
    for (const [k, v] of Object.entries(m)) rest[k] = (rest[k] || 0) - v;
  }
  for (const k of Object.keys(rest)) if (Math.abs(rest[k]) < 0.01) delete rest[k];
  if (Object.keys(rest).length) by._rest = rest;
  return (s.lawFx = sumFx(by), s.lawFxBy = by);
}
function sumFx(by) {
  const out = {};
  for (const m of Object.values(by)) for (const [k, v] of Object.entries(m)) out[k] = (out[k] || 0) + v;
  return out;
}

// ----- 5.42 YTTERLIGHETSLAGARNA (laws511/part28–33, `extreme: true`) -----
// Carl 12-22: «dessa lagar är extremt kraftfulla … men om ditt land är stort och stabilt kan de vara rätt simpelt».
// xlawEase() = 0 … XL_EASE_MAX: hur mycket lättare riket bär dem. Storleken (rikets folk: 5 miljoner → 0, 200 miljoner → 1)
// och stabiliteten (0 → 0, +60 → 1) vägs ihop (geometriskt medel), och oron drar ner. Lättnaden tar bort en del av det
// dåliga i 💀-valen och i ✨-valens spricka (xlMods, xlUtopia), av fördömandet (xlShame), missnöjet vid bytet och priset.
const XL_EASE_MAX = 0.7, XL_COST = 2;
let xlEaseCache = { day: -1, v: 0 };
function xlawEase() {
  const s = state.solo;
  if (!s?.nation) return 0;
  const day = s.clock?.day ?? 0;
  if (xlEaseCache.day === day) return xlEaseCache.v;
  let p = 0;
  try { for (const { cid, share } of myRealmParts()) p += (state.facts[cid]?.p || 0) * share; } catch { p = state.facts[s.home]?.p || 0; }
  const size = Math.max(0, Math.min(1, (Math.log10(Math.max(1, p)) - 6.7) / 1.6));
  const stab = Math.max(0, Math.min(1, (s.stats?.stability?.total ?? 0) / 60));
  const calm = Math.max(0, Math.min(1, 1 - Math.max(0, s.stats?.unrest?.total ?? 0) / 80));
  const v = Math.round(XL_EASE_MAX * Math.sqrt(size * stab) * calm * 100) / 100;
  xlEaseCache = { day, v };
  return v;
}
const isXL = (cat) => !!LAWS[cat]?.extreme;
// valets nationsvärden med lättnaden: det dåliga krymper
function xlMods(cat, o) {
  const m = o?.mods || {};
  if (!isXL(cat)) return m;
  const e = xlawEase();
  if (!e) return m;
  const out = {};
  for (const [k, v] of Object.entries(m)) out[k] = (INVERTED_STATS.has(k) ? v > 0 : v < 0) ? Math.round(v * (1 - e)) : v;
  return out;
}
function myLawMods(laws) {
  const sum = {};
  for (const [cat, id] of Object.entries(laws || {})) {
    const o = lawOption(cat, id);
    if (!o) continue;
    for (const [k, v] of Object.entries(xlMods(cat, o))) sum[k] = (sum[k] || 0) + v;
  }
  return sum;
}
const xlUtopia = (cat, o) => {
  const e = isXL(cat) ? xlawEase() : 0;
  if (!e || !o.sting) return o;
  return { ...o, sting: Object.fromEntries(Object.entries(o.sting).map(([k, v]) => [k, v * (1 - e)])) };
};
const xlShame = (cat, sh) => (isXL(cat) ? sh * (1 - 0.6 * xlawEase()) : sh);
const xlCostMul = (cat) => (isXL(cat) ? XL_COST * (1 - 0.6 * xlawEase()) : 1);
function tickPolicyPhase() {
  const s = state.solo;
  if (!s?.nation) return false;
  let moved = false;
  const glide = (cur, goal, speed = 1) => {
    for (const k of new Set([...Object.keys(cur), ...Object.keys(goal)])) {
      const g = goal[k] || 0, c = cur[k] || 0, d = g - c;
      if (!d) continue;
      const n = c + Math.sign(d) * Math.min(Math.abs(d), Math.max(0.34, Math.abs(d) * 0.07) * speed);
      if (Math.abs(g - n) < 0.01) { if (g) cur[k] = g; else delete cur[k]; } else cur[k] = n;
      moved = true;
    }
  };
  const by = lawFxByOf(s);
  for (const cat of new Set([...Object.keys(by), ...Object.keys(s.nation.laws)])) {
    if (cat === '_rest') continue;
    const o = lawOption(cat, s.nation.laws[cat]);
    const goal = xlMods(cat, o);   // 5.42: ytterlighetslagarna bärs lättare av stora, stabila riken
    if (!by[cat] && !Object.keys(goal).length) continue;
    glide((by[cat] ||= {}), goal, o?.tune?.speed || 1);
    if (!Object.keys(by[cat]).length) delete by[cat];
  }
  if (by._rest) { glide(by._rest, {}); if (!Object.keys(by._rest).length) delete by._rest; }
  if (moved) s.lawFx = sumFx(by);
  glide(s.ideoFx ||= {}, ideologyMods(s.nation), (ideoTune(s.nation)?.speed || 1) * shiftSpeed(s.ideoShift));   // HISTORIENS ÄRR: folket står emot
  return moved;
}
// V5.19: ungefär hur många dagar ett val tar på sig att slå igenom
const phaseDays = (t) => Math.round(LAW_PHASE_DAYS / (t?.speed || 1));

// vart nationsvärdena är på väg när lagarna slagit igenom helt
function policyGoalStats() {
  const s = state.solo;
  return computeStats(s.nation, { ...s.nationSources, laws: myLawMods(s.nation.laws), ideology: ideologyMods(s.nation) });
}

// ----- missnöjet -----
function addGriev(kind, amt) {
  const g = (state.solo.griev ||= {});
  const k = GRIEV_KINDS[kind] ? kind : 'ekonomi';
  if (amt > 0) amt *= 1 - researchCalm(state.solo.nation?.research).damp;   // V5.24: forskningen dämpar nytt missnöje
  g[k] = Math.max(0, Math.min(100, (g[k] || 0) + amt));
  if (!(g[k] > 0.05)) delete g[k];
}

// En lag har ändrats (av dig, en händelse eller en revolution): folket bedömer den
function noteLawChange(cat, from, to) {
  const s = state.solo;
  if (!s?.clock || !LAWS[cat] || from === to) return;
  const r = grievFromChange(cat, lawOption(cat, from)?.mods, lawOption(cat, to)?.mods);
  (s.lawLog ||= []).unshift({ cat, from, to, day: s.clock.day, kind: r.kind, delta: Math.round(r.delta) });
  // V5.17: när lagen antogs — utopins klocka börjar om, omvärlden reagerar på brutala val
  (s.lawSince ||= {})[cat] = s.clock.day;
  if (s.utopiaWarned) delete s.utopiaWarned[cat];
  if (s.crackAt) delete s.crackAt[cat];   // V5.20: en ny utopi har inte spruckit
  const neu = lawOption(cat, to);
  if (neu?.brutal) {
    const sh = xlShame(cat, neu.shame || 6);   // 5.42
    for (const cid of Object.keys(s.rel || {})) {
      if (s.claims?.[cid]) continue;
      relChange(cid, -Math.round(sh * shameWeight(axesOf(ideoOf(cid)).auth)));
    }
    toast(`\u{1F480} VÄRLDEN FÖRDÖMER ${LAW_SV[cat].toUpperCase()}: ${neu.name.toUpperCase()} — RELATIONERNA SJUNKER`, 'red', 8000);
    logEvent(`\u{1F480} ${neu.name.toUpperCase()} INFÖRS — OMVÄRLDEN FÖRDÖMER (${LAW_SV[cat].toUpperCase()})`, { mine: true });
  }
  if (neu?.utopia) {
    toast(`\u{2728} ${neu.name.toUpperCase()}: FOLKET JUBLAR — DRÖMMEN BÖRJAR I DAG`, 'amber', 7000);
    logEvent(`\u{2728} UTOPIN ${neu.name.toUpperCase()} INFÖRS (${LAW_SV[cat].toUpperCase()})`, { mine: true });
  }
  s.lawLog.length = Math.min(s.lawLog.length, 30);
  queueMicrotask(sentLawCheck);   // STRAFFEN: ett straff som blivit olagligt kläms in i den nya ramen (lagen är satt när detta körs)
  // V5.20: kanalerna rapporterar
  newsFor(neu?.brutal ? 'law_brutal' : neu?.utopia ? 'law_utopia' : r.delta < -1 ? 'law_bad' : 'law_good', { lag: LAW_SV[cat], val: neu?.name || to });
  if (r.amt > 0 && isXL(cat)) r.amt = Math.round(r.amt * (1 - xlawEase()));   // 5.42: ett stort, stabilt rike skakar mindre
  if (r.amt) addGriev(r.kind, r.amt);
  const k = GRIEV_KINDS[r.kind];
  if (r.amt >= 8) {
    toast(`${k.icon} FOLKET GILLAR INTE ÄNDRINGEN AV ${LAW_SV[cat].toUpperCase()} — MISSNÖJET VÄXER (+${r.amt})`, 'red', 7000);
    // reaktionen låter inte vänta på sig
    s.nextEvent = Math.min(s.nextEvent ?? 99, 3 + Math.floor(Math.random() * 10));
  } else if (r.amt <= -8) {
    toast(`${k.icon} FOLKET GLÄDS ÅT ÄNDRINGEN AV ${LAW_SV[cat].toUpperCase()} — MISSNÖJET MINSKAR`, 'amber', 6000);
  }
}

// har någon av lagarna ändrats senaste spelåret? dir -1 = sämre för folket, 1 = bättre, 0 = alls
function recentChange(cats, dir) {
  const s = state.solo;
  const since = (s.clock?.day || 0) - RECENT_DAYS;
  return (s.lawLog || []).some((e) => e.day >= since && cats.includes(e.cat)
    && (dir === 0 || (dir < 0 ? e.delta <= -2 : e.delta >= 2)));
}

// senaste lagändringen av ett slag (eller alls) — {lag} och undo: true i händelserna
function lastLawChange(kind) {
  const s = state.solo;
  const since = (s.clock?.day || 0) - RECENT_DAYS;
  return (s.lawLog || []).find((e) => e.day >= since && (!kind || e.kind === kind)) || null;
}

// lagen tillbaka till hur den var före den senaste ändringen
function undoLaw(cat) {
  const s = state.solo;
  const e = (s.lawLog || []).find((x) => x.cat === cat);
  if (!e || s.nation.laws[cat] !== e.to) return false;
  if (lawLockedBy(s.nation, cat, e.from)) return false;
  s.nation.laws[cat] = e.from;
  noteLawChange(cat, e.to, e.from);
  toast(`\u{21A9}\u{FE0F} ${LAW_SV[cat].toUpperCase()} ÅTERSTÄLLS: ${lawOption(cat, e.from)?.name.toUpperCase() || ''}`, 'amber', 6000);
  return true;
}

// ----- V5.17 YTTERLIGHETER: utopier och brutala lagar -----
// Aktiva ytterlighetsval: { utopia: [{cat, o, age, f}], brutal: [{cat, o, age}] }.
// f = hur långt utopin har spruckit (0..1, stingFactor).
function extremeLaws() {
  const s = state.solo;
  const out = { utopia: [], brutal: [] };
  if (!s?.nation?.laws) return out;
  const day = s.clock?.day || 0;
  for (const [cat, id] of Object.entries(s.nation.laws)) {
    const o = lawOption(cat, id);
    if (!o?.utopia && !o?.brutal) continue;
    const since = ((s.lawSince ||= {})[cat] ??= day);   // en revolution kan ha skrivit lagen
    const age = Math.max(0, day - since);
    // V5.20: sprickan börjar när oturen slår till (s.crackAt) och växer sedan i lagens takt
    const at = s.crackAt?.[cat];
    if (o.utopia) out.utopia.push({ cat, o, age, cracked: at != null, f: at != null ? stingFactor(day - at + (o.stingStart ?? STING_START), o) : 0 });
    else out.brutal.push({ cat, o, age });
  }
  out.utopia.sort((a, b) => b.f - a.f || b.age - a.age);
  out.brutal.sort((a, b) => a.age - b.age);
  return out;
}
const INVERTED_STATS = new Set(Object.keys(STATS).filter((k) => STATS[k].inverted));
// utopiernas verklighet som egen källa i nationsvärdena
function utopiaMods() {
  const out = {};
  for (const u of extremeLaws().utopia) {
    for (const [k, v] of Object.entries(utopiaFx(xlUtopia(u.cat, u.o), u.f, INVERTED_STATS))) out[k] = (out[k] || 0) + v;
  }
  return roundMods(out);
}
// hur hårt omvärlden fördömer dina brutala lagar (summa shame)
function brutalShame() {
  return extremeLaws().brutal.reduce((a, b) => a + xlShame(b.cat, b.o.shame || 6), 0);   // 5.42: lättnaden
}
// relationen ett land vill ha till dig: ideologin + fördömandet av brutala lagar
// 5.39 DIKTATURBANDET — Carl 12-20: «Länder som är totalitära eller diktaturer ska kunna samarbeta mycket
// bättre». En diktatur = demokratiindex under 4 eller en ideologi med auktoritär axel ≥ 70. Två diktaturer
// litar på varandra (+22), ideologins murar för allianser, block och handel faller, och handeln blir billig.
// Demokratiindexen läses om var tionde dag (computeIndicatorRows är dyr).
const AUTO_DEMO = 4, AUTO_AUTH = 70;
let autoCache = { day: -99, by: {}, me: false };
function autoRefresh() {
  const day = state.solo?.clock?.day ?? 0;
  if (Math.abs(day - autoCache.day) < 10) return autoCache;
  autoCache.day = day;   // spärr: statistiken kan fråga om relationerna medan den räknas
  let by = {};
  try { by = demoMap(); } catch { by = autoCache.by; }
  let me = false;
  try { me = demoNow() < AUTO_DEMO || axesOf(state.solo.nation).auth >= AUTO_AUTH; } catch {}
  autoCache = { day, by, me };
  return autoCache;
}
function isAutocracy(cid) {
  const c = autoRefresh();
  const d = c.by[cid];
  return (d != null && d < AUTO_DEMO) || axesOf(ideoOf(cid)).auth >= AUTO_AUTH;
}
function autoBond(cid) {
  if (!state.solo?.nation || !cid || cid === state.solo.home) return false;
  return autoRefresh().me && isAutocracy(cid);
}
const AUTO_BOND_REL = 22;

function naturalRelTo(cid) {
  const s = state.solo;
  let base = naturalRelation(s.nation, ideoOf(cid), religionFor(s.home), religionFor(cid)) + idnRelTo(cid);   // V5.22: ambassad, visum
  if (autoBond(cid)) base += AUTO_BOND_REL;   // 5.39: diktaturerna håller ihop
  // HISTORIENS ÄRR: en ideologi som landet aldrig förlåtit (eller som du själv avskyr hos dem)
  const g = mutualGrudge(s.nation, s.home, ideoOf(cid), cid);
  if (g.v) base = Math.max(-95, base - relPenaltyOf(g.v));
  // V5.28: utrikesministern drar upp alla relationer — en uppköpt sådan gynnar bara sin köpare
  const fm = s.nation?.cabinet?.foreign;
  base += cabinetRelBonus(s.nation) + (fm?.bought?.cid === cid ? 15 : 0);
  base -= familyRelPenalty(s.family);   // FAMILJEN V2: en övermodig familj och en liten tyrann skämmer ut dig i världen
  const sh = brutalShame() + idnShame() + sentShame();   // V5.22: symbolpolitiken · STRAFFEN: avrättningar, spöstraff, familjestraff
  return sh ? Math.max(-95, Math.round(base - sh * shameWeight(axesOf(ideoOf(cid)).auth))) : Math.max(-95, Math.min(95, Math.round(base)));
}
// utopin spricker: varna en gång när det börjar märkas, och fyll på missnöjet
function tickExtremes() {
  const s = state.solo;
  const ex = extremeLaws();
  if (ex.utopia.length && s.clock.day % 6 === 0) recomputeNation();   // stinget växer dag för dag
  if (s.clock.day % 5 !== 0) return;
  s.utopiaWarned ||= {};
  // V5.20: var tionde dag — spricker någon utopi nu? (risken är per månad, så en tredjedel)
  if (s.clock.day % 10 === 0) {
    const st = statTotals(s.stats);
    for (const u of ex.utopia) {
      if (u.cracked) continue;
      const pm = crackChance(u.age, u.o, st, ex.utopia.length);
      if (pm > 0 && Math.random() < 1 - (1 - pm) ** (1 / 3)) {
        (s.crackAt ||= {})[u.cat] = s.clock.day;
        toast(`\u{2728}\u{1F4A5} UTOPIN ${u.o.name.toUpperCase()} HAR BÖRJAT SPRICKA — VERKLIGHETEN KOMMER IKAPP. RIV DEN I LAGAR ELLER HÅLL UT`, 'red', 10000);
        logEvent(`\u{2728}\u{1F4A5} ${u.o.name.toUpperCase()} BÖRJAR SPRICKA (${LAW_SV[u.cat].toUpperCase()})`, { mine: true });
        newsFor('utopia_crack', { lag: LAW_SV[u.cat], val: u.o.name });
      }
    }
  }
  for (const u of ex.utopia) {
    if (u.f > 0.3) addGriev(LAW_KIND[u.cat] || 'ekonomi', u.f * 1.1);
    const step = u.f >= 0.95 ? 3 : u.f >= 0.6 ? 2 : u.f >= 0.2 ? 1 : 0;
    if (step > (s.utopiaWarned[u.cat] || 0)) {
      s.utopiaWarned[u.cat] = step;
      const msg = step === 1 ? 'BÖRJAR SPRICKA — DRÖMMEN MÖTER VERKLIGHETEN'
        : step === 2 ? 'SPRICKER PÅ ALLVAR — FOLKET BÖRJAR TVIVLA'
        : 'HAR SPRUCKIT HELT — DET FUNGERADE INTE';
      toast(`\u{2728} UTOPIN I ${LAW_SV[u.cat].toUpperCase()} (${u.o.name.toUpperCase()}) ${msg}`, step >= 2 ? 'red' : 'amber', 8000);
      logEvent(`\u{2728} ${u.o.name.toUpperCase()}: ${msg}`, { mine: true });
    }
  }
  // brutala lagar: folket glömmer inte — ett stilla tillskott av missnöje
  for (const b of ex.brutal) addGriev(LAW_KIND[b.cat] || 'frihet', 0.5 + (b.o.shame || 6) / 40);
}

// vilken lag ett undo-val gäller: true = {lag}, 'utopi'/'brutal' = {utopi}/{brutal}, annars kategorin
function undoCat(ch) {
  return ch.undo === true ? ch.vars?.lagcat : ch.undo === 'utopi' ? ch.vars?.utopicat
    : ch.undo === 'brutal' ? ch.vars?.brutalcat : ch.undo;
}
// riv en utopi eller brutal lag: tillbaka till hur den var, annars ett steg mot startläget
function undoExtreme(cat) {
  const s = state.solo;
  const cur = lawOption(cat, s?.nation?.laws?.[cat]);
  if (!cur || (!cur.utopia && !cur.brutal)) return false;
  const e = (s.lawLog || []).find((x) => x.cat === cat);
  const prev = e && e.to === cur.id ? lawOption(cat, e.from) : null;
  if (prev && !prev.utopia && !prev.brutal && undoLaw(cat)) return true;
  const opts = LAWS[cat].options;
  const at = opts.indexOf(cur);
  const def = Math.max(0, opts.findIndex((o) => o.default));
  const dir = Math.sign(def - at) || 1;
  for (let i = at + dir; i >= 0 && i < opts.length; i += dir) {
    const o = opts[i];
    if (o.utopia || o.brutal || lawLockedBy(s.nation, cat, o.id)) continue;
    s.nation.laws[cat] = o.id;
    noteLawChange(cat, cur.id, o.id);
    toast(`↩️ ${LAW_SV[cat].toUpperCase()}: ${cur.name.toUpperCase()} RIVS — NU ${o.name.toUpperCase()}`, 'amber', 6000);
    return true;
  }
  return false;
}

// Missnöjet klingar av (ungefär halverat på två månader) — men fylls på av ett
// underskott, en kris i ekonomin och invandring som går fortare än integrationen.
function tickGriev() {
  const s = state.solo;
  const g = (s.griev ||= {});
  const before = Math.round(grievTotal(g));
  const cm = researchCalm(s.nation?.research);   // V5.24: forskningen får missnöjet att klinga av fortare
  for (const k of Object.keys(g)) {
    g[k] = g[k] * cm.keep - cm.drop;
    if (!(g[k] > 0.05)) delete g[k];
  }
  if (s.res.money < 0) addGriev('underskott', 0.12 + 0.35 * Math.min(2, -s.res.money / Math.max(1, creditLine())));
  if (s.clock.day % 5 === 0) {
    const ind = myIndicators();
    if (ind) {
      const kris = Math.max(0, (ind.unemp ?? 0) - 9) * 0.06 + Math.max(0, (ind.infl ?? 0) - 7) * 0.05
        + Math.max(0, -1 - (ind.gdpgrowth ?? 0)) * 0.12;
      if (kris > 0) addGriev('kris', kris * 5);
      const rate = ind.pop ? (ind.netmig || 0) / ind.pop * 100 : 0;
      const integ = s.stats?.integration?.total ?? 0;
      if (rate > 1) addGriev('migration', (rate - 1) * 1.75 * (1 + Math.max(0, -integ) / 50) / (1 + Math.max(0, integ) / 40));
      // V5.18: brott som ökar och gator där folk inte vågar gå gör landet otryggt
      const cr = crimeRise(ind);
      if (cr > 1.06) addGriev('trygghet', Math.min(3, (cr - 1.06) * 5));
      if ((ind.feelsafe ?? 80) < 45) addGriev('trygghet', (45 - ind.feelsafe) * 0.04);
    }
  }
  if (Math.round(grievTotal(g)) !== before) recomputeNation();
}

// V5.24: raden under MISSNÖJE — vad forskningen i oro, trygghet, integration, politik och
// korruption gör med missnöjet (research-effects.js: researchCalm)
function calmLine() {
  const cm = researchCalm(state.solo?.nation?.research);
  if (!(cm.c > 0.001)) {
    return '<div class="rsub">\u{1F52C} INGEN FORSKNING DÄMPAR MISSNÖJET ÄN — FORSKA I UNREST, SAFETY, INTEGRATION, POLITICAL ELLER CORRUPTION</div>';
  }
  const pc = (x) => Math.round(x * 100);
  const by = cm.by.map(([b, L]) => `${RESEARCH[b].name.toUpperCase()} ${L}`).join(', ');
  return `<div class="rsub">\u{1F52C} <span class="dp">FORSKNINGEN DÄMPAR MISSNÖJET</span>: NYTT MISSNÖJE -${pc(cm.damp)} % `
    + `\u{00B7} KLINGAR AV ${fmtNum(calmSpeedup(cm))} GGR FORTARE \u{00B7} PROTESTERNAS VERKAN -${pc(cm.protestCut)} % (${by})</div>`;
}

function calmShort() {
  const cm = researchCalm(state.solo?.nation?.research);
  return cm.c > 0.001 ? `NYTT MISSNÖJE -${Math.round(cm.damp * 100)} %, KLINGAR AV ${fmtNum(calmSpeedup(cm))} GGR FORTARE`
    : 'ÄNNU INGET (UNREST, SAFETY, INTEGRATION, POLITICAL, CORRUPTION)';
}

// V5.24: en klar nivå i en lugnande gren tar bort en del av missnöjet direkt
function researchRelief(branch, tier) {
  const s = state.solo;
  const amt = reliefOf(branch, tier);
  const tot = grievTotal(s.griev);
  if (!amt || !(tot >= 1)) return;
  const cut = Math.min(amt, tot);
  for (const k of Object.keys(s.griev)) addGriev(k, -cut * s.griev[k] / tot);
  toast(`\u{1F52C} ${RESEARCH[branch].icon} FORSKNINGEN LUGNAR LANDET — MISSNÖJET -${Math.round(cut)}`, 'amber', 6000);
  recomputeNation();
}

// ----- chocker i statistiken (händelsernas ind: { … }) -----
function applyShock(id, v) {
  const s = state.solo;
  const sh = SHOCKS[id];
  if (!sh || !Number.isFinite(v) || !hasIndicatorData()) return;
  const plain = realmIndicators(myRealmParts(), null, {}, baselineTotalsOf, null, true);
  s.indLag ||= {};
  for (const k of id === 'demo' ? DEMO_SUBS : [id]) {
    if (!Number.isFinite(plain?.[k])) continue;
    const now = plain[k] + (s.indLag[k] ?? 0);
    const def = IND[k];
    const next = Math.max(def?.min ?? -Infinity, Math.min(def?.max ?? Infinity, now + (sh.unit === '%' ? now * v / 100 : v)));
    s.indLag[k] = next - plain[k];
  }
}

// ----- trender: en bild av statistiken var 30:e dag, fem bilder sparas -----
function tickIndHist() {
  const s = state.solo;
  if (s.clock.day % 30 !== 0) return;
  const now = myIndicators();
  if (!now) return;
  const v = {};
  for (const [k, x] of Object.entries(now)) if (Number.isFinite(x)) v[k] = +x.toPrecision(5);
  (s.indHist ||= []).push({ day: s.clock.day, v });
  while (s.indHist.length > 5) s.indHist.shift();
}

// hur mycket ett mått ändrats per spelår, mätt mot bilden för ungefär ett år sedan
function trendOf(id, now) {
  const s = state.solo;
  const day = s.clock?.day || 0;
  const old = (s.indHist || []).find((e) => day - e.day <= YEAR_DAYS + 15);
  if (!old || !Number.isFinite(old.v[id]) || !Number.isFinite(now?.[id])) return 0;
  return (now[id] - old.v[id]) * YEAR_DAYS / Math.max(30, day - old.day);
}

// V5.18 LAG OCH ORDNING: brottsligheten nu delat med den vid start (1 = som förut).
// Startläget räknas om var 30:e dag (tickCrime), eftersom riket kan ha vuxit.
function crimeRise(ind = myIndicators()) {
  const s = state.solo;
  if (!(s?.crimeStart > 0) && hasIndicatorData() && s?.home) {
    s.crimeStart = realmIndicators(myRealmParts(), null, {}, baselineTotalsOf, null, true)?.crimeidx || 0;
  }
  const now = ind?.crimeidx;
  return Number.isFinite(now) && s?.crimeStart > 0 ? now / s.crimeStart : 1;
}

// ---------- V5.18 LAG OCH ORDNING: brottskurvan och brottskrönikan ----------
// Var 30:e dag: startläget räknas om (riket kan ha vuxit), en punkt läggs på kurvan
// och krönikan får en rubrik om det brott som sticker ut mest just nu.
function tickCrime() {
  const s = state.solo;
  if (!s?.home || s.clock.day % 30 !== 0 || !hasIndicatorData()) return;
  const plain = realmIndicators(myRealmParts(), null, {}, baselineTotalsOf, null, true);
  if (plain?.crimeidx > 0) s.crimeStart = plain.crimeidx;
  const now = myIndicators();
  if (!Number.isFinite(now?.crimeidx)) return;
  (s.crimeHist ||= []).push({ d: s.clock.day, i: +now.crimeidx.toFixed(1), n: Math.round(now.crimecount || 0),
    f: +(now.feelsafe ?? 0).toFixed(1), c: +(now.clearance ?? 0).toFixed(1) });
  while (s.crimeHist.length > 160) s.crimeHist.shift();
  crimeNewsTick(now, plain);
}

// rubriker per brott ({STAD} = en stad i riket, de stora oftare)
const CRIME_NEWS = {
  shootings: ['\u{1F52B}', ['SKOTTLOSSNING I {STAD} I NATT — POLISEN SPÄRRAR AV KVARTERET', 'NY SKJUTNING I {STAD} — GRANNARNA KRÄVER FLER POLISER',
    'SKOTT MOT EN PORT I {STAD} — INGEN SKADAD']],
  bombings: ['\u{1F4A5}', ['SPRÄNGNING I ETT TRAPPHUS I {STAD} — INGEN SKADAD', 'DETONATION VID EN PORTUPPGÅNG I {STAD} I NATT',
    'BOMBTEKNIKER KALLADES TILL ETT GARAGE I {STAD}']],
  burglary: ['\u{1F3E0}', ['INBROTTSVÅG I VILLAOMRÅDENA I {STAD}', 'TJUVAR TÖMDE TIO SOMMARSTUGOR UTANFÖR {STAD}']],
  robbery: ['\u{1F4B0}', ['VÄRDETRANSPORT RÅNAD I {STAD}', 'BUTIKSRÅN I {STAD} — RÅNARNA FLYDDE PÅ MOPED']],
  elderfraud: ['\u{260E}\u{FE0F}', ['TELEFONBEDRAGARE LURADE PENSIONÄRER I {STAD} PÅ MILJONER', 'FALSKA BANKMÄN RINGER ÄLDRE I {STAD} — POLISEN VARNAR']],
  ransomware: ['\u{1F4BB}', ['HACKARE LÅSTE KOMMUNENS DATORER I {STAD}', 'SJUKHUSET I {STAD} DRABBAT AV EN UTPRESSNINGSATTACK']],
  drugcrime: ['\u{1F48A}', ['REKORDBESLAG AV NARKOTIKA I HAMNEN I {STAD}', 'TULLEN STOPPADE EN LASTBIL MED NARKOTIKA VID {STAD}']],
  drugdeaths: ['\u{1F691}', ['NY FARLIG DROG I {STAD} — VÅRDEN VARNAR', 'ÖVERDOSERNA ÖKAR I {STAD} — SPRUTBYTET HAR KÖ']],
  gangs: ['\u{1F578}\u{FE0F}', ['GÄNGKONFLIKT I {STAD} — POLISEN INFÖR VISITATIONSZON', 'TONÅRINGAR VÄRVAS AV GÄNG I {STAD} — FÖRÄLDRARNA SLÅR LARM']],
  knifecrime: ['\u{1F52A}', ['KNIVBRÅK UTANFÖR EN NATTKLUBB I {STAD}', 'POLISEN BESLAGTOG 40 KNIVAR VID EN KONTROLL I {STAD}']],
  theft: ['\u{1F6B2}', ['CYKELSTÖLDERNA ÖKAR I {STAD}', 'FICKTJUVAR PÅ TÅGSTATIONEN I {STAD}']],
  graffiti: ['\u{1F3A8}', ['KLOTTRARE MÅLADE ETT HELT PENDELTÅG I {STAD}']],
  welfarefraud: ['\u{1F4C4}', ['BIDRAGSFUSK FÖR MILJONER AVSLÖJAT I {STAD}']],
  laborcrime: ['\u{1F3D7}\u{FE0F}', ['SVARTJOBB PÅ STORBYGGET I {STAD} — 40 ARBETARE UTAN PAPPER']],
  prisonescape: ['\u{26D3}\u{FE0F}', ['EN FÅNGE RYMDE FRÅN ANSTALTEN I {STAD}']],
};
const CRIME_GOOD = ['TRYGGHETEN ÖKAR I {STAD} — FLER VÅGAR GÅ UT PÅ KVÄLLEN', 'POLISEN I {STAD} KLARADE UPP EN STOR STÖLDLIGA',
  'LUGNASTE MÅNADEN PÅ ÅR I {STAD}', 'FRITIDSGÅRDEN I {STAD} FULL VARJE KVÄLL — UNGDOMSBROTTEN MINSKAR'];
const CRIME_ODD = ['TJUV STAL 300 KILO OST I {STAD}', 'RÅNARE GLÖMDE SIN PLÅNBOK PÅ BANKEN I {STAD}',
  'KYRKKLOCKAN I {STAD} STULEN — HITTAD I EN LADA', 'PAPEGOJA AVSLÖJADE INBROTTSTJUV I {STAD}'];
// V5.24 BROTT 2: krönikan skriver också om de nya brotten (crime2.js)
Object.assign(CRIME_NEWS, BR2_NEWS); CRIME_GOOD.push(...BR2_GOOD); CRIME_ODD.push(...BR2_ODD);

function crimeCityPick() {
  const list = [];
  for (const p of myRealmParts()) for (const c of state.cities?.[p.cid] || []) if (c.n) list.push(c);
  if (!list.length) return realmName();
  let r = Math.random() * list.reduce((a, c) => a + (c.p || 1e4) ** 0.7, 0);
  for (const c of list) { r -= (c.p || 1e4) ** 0.7; if (r <= 0) return c.n; }
  return list[0].n;
}

function crimeNewsTick(now, plain) {
  const s = state.solo;
  const add = (icon, text) => {
    (s.crimeNews ||= []).unshift({ d: s.clock.day, i: icon, t: text.replace('{STAD}', String(crimeCityPick()).toUpperCase()) });
    while (s.crimeNews.length > 14) s.crimeNews.shift();
  };
  // det som sticker ut: högt mot världen och på väg upp mot startläget
  const w = Object.keys(CRIME_NEWS).map((k) => {
    const med = worldMedian(k), x = now[k], x0 = plain?.[k];
    if (!(x > 0) || !(med > 0)) return [k, 0];
    return [k, Math.max(0, x / med - 0.6) * (1 + 2 * Math.max(0, (x0 > 0 ? x / x0 : 1) - 1))];
  });
  const tot = w.reduce((a, [, v]) => a + v, 0);
  const pick = () => {
    let r = Math.random() * tot;
    for (const [k, v] of w) { r -= v; if (r <= 0) return k; }
    return w[0][0];
  };
  const rise = crimeRise(now);
  if (tot > 0) {
    const k = pick();
    add(CRIME_NEWS[k][0], CRIME_NEWS[k][1][Math.floor(Math.random() * CRIME_NEWS[k][1].length)]);
    if (rise > 1.15 && Math.random() < 0.6) { const k2 = pick(); add(CRIME_NEWS[k2][0], CRIME_NEWS[k2][1][0]); }
  }
  if (rise < 0.95 && Math.random() < 0.5) add('\u{1F31F}', CRIME_GOOD[Math.floor(Math.random() * CRIME_GOOD.length)]);
  if (Math.random() < 0.1) add('\u{1F9C0}', CRIME_ODD[Math.floor(Math.random() * CRIME_ODD.length)]);
}

// ----- underskottet: banken lånar ut till statskassan -----
// Upp till ett halvt års inkomster och aldrig mer än banken lånar ut totalt —
// och bara så länge Income är DEFICIT_FLOOR (-70) eller högre.
function creditLine() {
  const s = state.solo;
  if (!s?.nation || !hasIndicatorData()) return 0;
  const b = bankState();
  const Y = bankY();
  const room = creditRoom(b.debt, Y, WEALTH_TIER[s.home] || 1, bankRating().idx);
  return Math.max(0, Math.floor(Math.min(room, Y / 8)));
}
const incomeOk = () => (state.solo?.stats?.income?.total ?? 0) >= DEFICIT_FLOOR;
// vad du kan lägga just nu: kassan plus bankens kredit (om Income tillåter)
function spendable() {
  const m = state.solo?.res?.money || 0;
  return incomeOk() ? m + creditLine() : Math.max(0, m);
}
const canAfford = (cost) => (cost || 0) <= spendable();


// ---------- V5.22: VALEN — valperiod, opinionen och maktskiftet ----------
// Förut hölls val var 90:e dag (oftare än en gång per spelår) och utfallet var bara «godkänt eller inte».
// Nu: val vart fjärde spelår (vart femte med 'balanced'), regeringens stöd mäts varje månad ur godkännandet,
// oron, missnöjet, ekonomin, inflationen, regeringströttheten och stoltheten. Under ~48 % (en koalition behövs)
// förlorar regeringen makten: den politiska makten rasar, ledaren avgår och den nya regeringen river upp de
// mest impopulära lagarna från förra mandatperioden. Spelaren kan utlysa nyval när opinionen ser bra ut.
const ELECTION_FREE = ['entirelyfree', 'free', 'mostlyfree', 'balanced'];
const GOV_MAJORITY = 48;
function electionTerm() { return state.solo?.nation?.laws?.elections === 'balanced' ? 5 : 4; }
function pollState() {
  const s = state.solo;
  s.poll ||= { gov: null, hist: [], terms: 0, unemp0: null, next: null, last: null };
  return s.poll;
}
function govSupportTarget() {
  const s = state.solo, st = s.stats || {}, P = pollState();
  const ind = idnInd() || {};
  if (P.unemp0 == null && Number.isFinite(ind.unemp)) P.unemp0 = ind.unemp;
  let t = 44 + (st.approval?.total || 0) * 0.22 - Math.max(0, st.unrest?.total || 0) * 0.1 - grievTotal(s.griev) * 0.12;
  if (Number.isFinite(ind.gdpgrowth)) t += clampN((ind.gdpgrowth - 2) * 1.5, -8, 6);
  if (Number.isFinite(ind.unemp) && Number.isFinite(P.unemp0)) t -= clampN((ind.unemp - P.unemp0) * 1.2, -5, 10);
  if (Number.isFinite(ind.infl)) t -= clampN((ind.infl - 3) * 0.6, 0, 8);
  t -= (P.terms || 0) * 2.5;                       // regeringströtthet
  if ((s.res?.money || 0) < 0) t -= 3;
  if (s.identity) t += (s.identity.pride - s.identity.pride0) * 0.15;
  if (Object.values(s.wars || {}).some((w) => w.status === 'ready')) t += 2;   // samling kring flaggan
  return clampN(t, 12, 72);
}
function tickElections() {
  const s = state.solo;
  const P = pollState();
  if (!ELECTION_FREE.includes(s.nation.laws.elections)) { P.next = null; return; }
  const day = s.clock.day;
  if (P.gov == null) P.gov = govSupportTarget();
  // första valet: någonstans i den pågående mandatperioden (spelet börjar inte på valdagen)
  if (P.next == null) P.next = day + Math.round(electionTerm() * YEAR_DAYS * (0.2 + Math.random() * 0.8));
  if (day % 10 === 0) {
    P.gov = clampN(P.gov + (govSupportTarget() - P.gov) * 0.12 + (Math.random() - 0.5) * 1.6, 5, 85);
    P.hist.push(Math.round(P.gov * 10) / 10);
    if (P.hist.length > 48) P.hist.shift();
  }
  if (day >= P.next) holdElection(false);
}
function holdElection(early) {
  const s = state.solo, P = pollState();
  const noise = (Math.random() + Math.random() + Math.random() - 1.5) * 3;   // mätningarna slår fel ibland
  const share = Math.round(clampN(P.gov + noise, 3, 92) * 10) / 10;
  const won = share >= GOV_MAJORITY;
  const day = s.clock.day;
  P.next = day + electionTerm() * YEAR_DAYS;
  P.last = { day, share, won, early: !!early };
  if (won) {
    P.terms = (P.terms || 0) + 1;
    s.res.pp += 60;
    toast(`\u{1F5F3}\u{FE0F} VALSEGER! REGERINGEN FICK ${String(share).replace('.', ',')} % — +60 \u{2696}\u{FE0F} OCH ${electionTerm()} ÅR TILL`, 'amber', 8000);
    logEvent(`\u{1F5F3}\u{FE0F} ${early ? 'NYVAL' : 'VAL'}: REGERINGEN VANN MED ${share} %`, { mine: true });
    newsFor('election_won');
    globe.addFireworks(capitalLL(s.home), 6000);
    if (Math.random() < 0.35) {
      const l = pickLeader(s.home);
      s.leader = l; s.leaderMods = { ...l.m };
      toast(`\u{1F3A9} ${l.n.toUpperCase()} LEDER NU LANDET — ${leaderDesc(l)}`, 'amber', 8000);
    }
  } else {
    P.terms = 0;
    s.res.pp = Math.max(0, s.res.pp - 50);
    if (s.leader) { toast(`${s.leader.n.toUpperCase()} AVGÅR EFTER VALFÖRLUSTEN`, 'red', 6000); s.leader = null; s.leaderMods = {}; }
    // den nya regeringen river upp det folket tyckte sämst om under förra mandatperioden (högst två lagar)
    const since = day - electionTerm() * YEAR_DAYS;
    const bad = (s.lawLog || []).filter((e) => e.day >= since && e.delta < 0 && s.nation.laws[e.cat] === e.to)
      .sort((a, b) => a.delta - b.delta);
    const done = new Set();
    for (const e of bad) {
      if (done.size >= 2 || done.has(e.cat)) continue;
      if (undoLaw(e.cat)) done.add(e.cat);
    }
    toast(`\u{1F5F3}\u{FE0F} VALFÖRLUST — REGERINGEN FICK BARA ${String(share).replace('.', ',')} %. MAKTSKIFTE: -50 \u{2696}\u{FE0F}${done.size ? ` OCH DEN NYA REGERINGEN RIVER UPP ${[...done].map((c) => LAW_SV[c]).join(' OCH ').toUpperCase()}` : ''}`, 'red', 11000);
    logEvent(`\u{1F5F3}\u{FE0F} ${early ? 'NYVAL' : 'VAL'}: MAKTSKIFTE (${share} %)`, { mine: true });
    newsFor('election_lost');
    P.gov = 50 + Math.random() * 4;   // den nya regeringens smekmånad
  }
  recomputeNation();
  renderResbar();
}
function callEarlyElection() {
  const s = state.solo, P = pollState();
  if (!ELECTION_FREE.includes(s.nation.laws.elections)) return;
  if (P.last && s.clock.day - P.last.day < YEAR_DAYS) { warn('DET VAR VAL FÖR MINDRE ÄN ETT ÅR SEDAN'); return; }
  if (!mediaPay(15)) return;
  holdElection(true);
  if ($('#nation').classList.contains('show')) renderNationTab();
}
function pollLine() {
  const s = state.solo, P = s?.poll;
  if (!s?.nation || !ELECTION_FREE.includes(s.nation.laws.elections) || !P || P.gov == null || P.next == null) return '';
  const left = P.next - s.clock.day;
  const col = P.gov >= GOV_MAJORITY + 3 ? '#4ae37a' : P.gov >= GOV_MAJORITY - 2 ? 'var(--amber)' : 'var(--red)';
  const h = P.hist.slice(-24);
  const spark = h.length > 1 ? `<span class="pollspark">${h.map((v) => `<i style="height:${clampN((v - 20) * 1.6, 2, 70)}%;background:${v >= GOV_MAJORITY ? '#4ae37a' : 'var(--red)'}"></i>`).join('')}</span>` : '';
  return `<div class="rline"><span>\u{1F5F3}\u{FE0F} OPINIONEN</span><b style="color:${col}">REGERINGEN ${String(Math.round(P.gov * 10) / 10).replace('.', ',')} %</b>${spark}`
    + `<small>${GOV_MAJORITY} % BEHÖVS FÖR ATT BEHÅLLA MAKTEN \u{00B7} VAL OM ${left} DAGAR (VART ${electionTerm()}:E ÅR)${P.terms ? ` \u{00B7} ${P.terms} VUNNA VAL I RAD` : ''}${P.last ? ` \u{00B7} SENAST ${String(P.last.share).replace('.', ',')} % ${P.last.won ? 'VINST' : 'FÖRLUST'}` : ''}</small></div>`;
}

// LÄGET I LANDET överst i ÖVERSIKT: demokratin, missnöjet, statskassan och lagar som slår igenom
function realityBox() {
  const s = state.solo;
  const div = document.createElement('div');
  div.className = 'natgroup reality';
  const ind = myIndicators();
  const lines = [];
  const pl = pollLine();   // V5.22: opinionen och nästa val
  if (pl) lines.push(pl);
  if (Number.isFinite(ind?.demo)) {
    const rg = regimeOf(ind.demo);
    const tr = trendOf('demo', ind);
    lines.push(`<div class="rline"><span>\u{1F5F3}\u{FE0F} DEMOKRATIINDEX</span><b style="color:${rg.color}">${fmtNum(ind.demo)} / 10 — ${rg.name}</b>`
      + (Math.abs(tr) >= 0.05 ? `<small class="${tr > 0 ? 'dp' : 'dn'}">${tr > 0 ? '+' : ''}${fmtNum(tr)} SENASTE ÅRET</small>` : '') + '</div>');
  }
  // V5.18: brottsligheten
  if (Number.isFinite(ind?.crimeidx)) {
    const pct = Math.round((crimeRise(ind) - 1) * 100);
    const col = ind.crimeidx > 150 ? 'var(--red)' : ind.crimeidx > 90 ? 'var(--amber)' : '#4ae37a';
    lines.push(`<div class="rline"><span>\u{1F6A8} BROTTSLIGHET</span><b style="color:${col}">${fmtInd('crimeidx', ind.crimeidx)}</b>`
      + (Math.abs(pct) >= 2 ? `<small class="${pct > 0 ? 'dn' : 'dp'}">${pct > 0 ? '+' : ''}${pct} % SEDAN START</small>` : '')
      + `<small>TRYGGHET ${fmtInd('feelsafe', ind.feelsafe)} \u{00B7} ${fmtInd('crimecount', ind.crimecount)} BROTT PER ÅR \u{00B7} SE FLIKEN BROTT</small></div>`);
  }
  const g = s.griev || {};
  const tot = grievTotal(g);
  const causes = GRIEV_IDS.filter((k) => g[k] >= 1).sort((a, b) => g[b] - g[a]);
  const col = tot >= 60 ? 'var(--red)' : tot >= 30 ? 'var(--amber)' : '#4ae37a';
  const mood = tot >= 80 ? 'LANDET BRINNER' : tot >= 60 ? 'STREJKER OCH KRAVALLER' : tot >= 30 ? 'PROTESTER' : tot >= 10 ? 'KNOT' : 'LUGNT';
  lines.push(`<div class="rline"><span>\u{1F620} MISSNÖJE</span><b style="color:${col}">${Math.round(tot)} / 100 — ${mood}</b></div>`
    + `<div class="gbar"><div style="width:${Math.min(100, tot)}%;background:${col}"></div></div>`
    + (causes.length ? `<div class="rsub">${causes.slice(0, 4).map((k) => `${GRIEV_KINDS[k].icon} ${GRIEV_KINDS[k].name} ${Math.round(g[k])}`).join(' &nbsp;\u{00B7}&nbsp; ')}</div>` : ''));
  lines.push(calmLine());   // V5.24: hur mycket forskningen dämpar missnöjet
  const m = s.res.money;
  const cl = creditLine();
  if (m < 0) {
    const r = RATINGS[bankRating().idx].rate + 2;
    lines.push(`<div class="rline"><span>\u{1F3E6} UNDERSKOTT</span><b style="color:var(--red)">${money(m)}</b></div>`
      + `<div class="rsub">STATEN LEVER PÅ BANKENS KREDIT (${money(cl)} TOTALT, RÄNTA ${r} % PER ÅR). `
      + (incomeOk() ? '' : `<span class="dn">INCOME ÄR UNDER ${DEFICIT_FLOOR} — BANKEN LÅNAR INTE UT MER.</span> `)
      + (m < -cl ? '<span class="dn">KREDITEN ÄR SLUT — VARJE MÅNAD RÄKNAS SOM EN MISSAD BETALNING.</span>'
        : 'FÅ UPP KASSAN ÖVER NOLL: HÖJ INCOME ELLER DRA NER PÅ UTGIFTERNA.') + '</div>');
  } else {
    lines.push(`<div class="rsub">\u{1F3E6} BANKENS KREDIT: STATSKASSAN KAN GÅ ${money(cl)} UNDER NOLL — SÅ LÄNGE INCOME ÄR ${DEFICIT_FLOOR} ELLER HÖGRE.</div>`);
  }
  // V5.17: stadsbyggnaderna — vad de ger och vad de kostar att driva
  const by = buildingYield();
  if (by.money >= 0.5 || by.upkeep >= 0.5 || by.rp >= 0.5) {
    lines.push(`<div class="rsub">🏗️ BYGGNADERNA: <span class="dp">+${money(Math.round(by.money))}/DAG</span>`
      + (by.rp >= 0.5 ? ` <span class="dp">+${Math.round(by.rp)} 🔬</span>` : '')
      + (by.upkeep >= 0.5 ? ` · DRIFT <span class="dn">-${money(Math.round(by.upkeep))}/DAG</span> (${Math.round(by.driftPct)} % AV INKOMSTEN)` : '') + '</div>');
  }
  // V5.17: utopier som spricker och brutala lagar som omvärlden fördömer
  const ex = extremeLaws();
  for (const u of ex.utopia) {
    const col = u.f >= 0.6 ? 'var(--red)' : u.f > 0 ? 'var(--amber)' : '#4ae37a';
    lines.push(`<div class="rline"><span>\u{2728} UTOPI: ${u.o.name.toUpperCase()}</span><b style="color:${col}">`
      + (u.f > 0 ? `SPRICKER ${Math.round(u.f * 100)} %` : 'DRÖMMEN HÅLLER — ÄN SÅ LÄNGE') + '</b></div>'
      + `<div class="gbar"><div style="width:${Math.round(u.f * 100)}%;background:${col}"></div></div>`);
  }
  if (ex.brutal.length) {
    const sh = brutalShame();
    lines.push(`<div class="rline"><span>\u{1F480} BRUTALA LAGAR (${ex.brutal.length})</span><b style="color:var(--red)">VÄRLDEN FÖRDÖMER: -${Math.round(sh * shameWeight(20))} HOS FRIA LÄNDER</b></div>`
      + `<div class="rsub">${ex.brutal.map((b) => b.o.name.toUpperCase()).join(' \u{00B7} ')}</div>`);
  }
  // HISTORIENS ÄRR: ideologiskiftet som pågår, och länderna som aldrig förlåtit din ideologi
  if (s.ideoShift) {
    const sh = s.ideoShift;
    const pct = Math.round(100 * Math.min(1, (s.clock.day - sh.day0) / Math.max(1, sh.days)));
    lines.push(`<div class="rline"><span>\u{231B} ÖVERGÅNG TILL ${(IDEOLOGIES[sh.to]?.name || '').toUpperCase()}</span><b style="color:var(--amber)">${pct} % — MOTSTÅND ${resistanceLabel(sh.res)}</b></div>`
      + `<div class="gbar"><div style="width:${pct}%;background:var(--amber)"></div></div>`);
  }
  const hatedBy = hatersOf(s.nation, s.home, globe.countries.map((c) => c.id).filter((cid) => !s.claims[cid]), ideoOf, 45);
  if (hatedBy.length) {
    lines.push(`<div class="rline"><span>\u{1F525} ${hatedBy.length} LÄNDER HATAR DIN IDEOLOGI</span><b style="color:var(--red)">${hatedBy.slice(0, 3).map((h) => cname(h.cid)).join(', ')}</b></div>`
      + `<div class="rsub">${hatedBy[0].why}</div>`);
  }
  const goal = policyGoalStats();
  const moving = Object.keys(STATS).filter((k) => Math.round(goal[k].total - s.stats[k].total) !== 0).length;
  if (moving) lines.push(`<div class="rsub">\u{1F4DC} LAGAR OCH IDEOLOGI SLÅR IGENOM — ${moving} VÄRDEN ÄR PÅ VÄG (PILARNA NEDAN)</div>`);
  div.innerHTML = `<div class="gtitle">▸ LÄGET I LANDET</div>${lines.join('')}`;
  if (pl && !(s.poll?.last && s.clock.day - s.poll.last.day < YEAR_DAYS)) {   // V5.22: nyval
    const b = document.createElement('button');
    b.className = 'lawopt';
    b.innerHTML = `\u{1F5F3}\u{FE0F} UTLYS NYVAL NU <small>15 \u{2696}\u{FE0F}</small>`;
    b.title = 'Ser opinionen bra ut kan ett nyval ge fyra år till — men mätningarna kan slå fel';
    b.addEventListener('click', callEarlyElection);
    div.appendChild(b);
  }
  return div;
}
function poorWhy(cost) {
  const m = state.solo?.res?.money || 0;
  if (!incomeOk() && m < cost) return `INCOME UNDER ${DEFICIT_FLOOR} — BANKEN LÅNAR INTE UT`;
  return m < cost ? 'FÖR LITE PENGAR — ÄVEN MED BANKENS KREDIT' : 'FÖR LITE PENGAR';
}

// ---------- V5.7: LEVANDE BEFOLKNING ----------
// Ett spelår = 120 dagar (samma som årstiderna på globen). Var 10:e dag växer
// eller krymper varje land med sin verkliga takt (Världsbanken) plus det som
// politiken ändrat i födda, döda och flyttningar — dina lagar i ditt rike,
// AI-ländernas egna lagar hos dem. Befolkningen (state.facts[cid].p) styr sedan
// inkomster, arméernas storlek och statistiken; startvärdet sparas i p0.
const DAYS_PER_YEAR = 120;
function tickPopulation() {
  if (!hasIndicatorData()) return;
  const s = state.solo;
  const world = worldCtx().world;
  const step = 10 / DAYS_PER_YEAR;
  for (const c of globe.countries) {
    const fact = state.facts[c.id];
    const base = baseOfInd(c.id);
    if (!fact?.p || !base) continue;
    fact.p0 ??= fact.p;
    const mine = !!s?.stats && (s.home === c.id || !!s.claims?.[c.id]);
    const owner = world?.aiOwned?.[c.id] || c.id;
    const T0 = baselineTotalsOf(c.id);
    const v = countryIndicators(c.id, mine ? myTotalsFor(c.id) : nationTotalsOf(owner), T0,
      mine ? s.nation?.laws : state.world?.[owner]?.laws || null);
    if (!v) continue;
    // samma tal som STATISTIK visar som "befolkningsförändring per år".
    // V5.16: i ditt rike bara så långt politiken hunnit slå igenom (s.popLagF)
    let change = v.popchange;
    const f = mine ? s.popLagF : null;
    if (f) {
      const p0 = countryIndicators(c.id, T0, T0, null);
      if (p0) change = p0.popchange + (v.births - p0.births) * f.birth - (v.deaths - p0.deaths) * f.death + ((v.netmig || 0) - (p0.netmig || 0)) * f.mig;
    }
    if (mine && polBirthD) change += polBirthD / 1000 * fact.p;   // STATISTIKEN V4: familjepolitikens barn
    fact.p = Math.max(1000, fact.p + change * step);
  }
  if (state.indRankCache) state.indRankCache.at = 0;
  popMilestone();
  tickTowns();   // 5.35: småstäderna växer, och nya växer fram
}

// en notis när rikets befolkning passerar en ny jämn milstolpe (uppåt eller nedåt)
function popMilestone() {
  const s = state.solo;
  if (!s?.home) return;
  let pop = 0;
  for (const { cid, share } of myRealmParts()) pop += (state.facts[cid]?.p || 0) * share;
  if (!pop) return;
  const step = 10 ** Math.max(5, Math.floor(Math.log10(pop)) - 1);
  const mark = Math.floor(pop / step);
  if (s.popMark == null || s.popStep !== step) { s.popMark = mark; s.popStep = step; return; }
  if (mark === s.popMark) return;
  const up = mark > s.popMark;
  s.popMark = mark;
  const name = (s.nation?.formation?.name || globe.getCountry(s.home)?.name || '').toUpperCase();
  toast(`${up ? '\u{1F476}' : '\u{1F4C9}'} ${name}S BEFOLKNING ${up ? 'PASSERAR' : 'SJUNKER UNDER'} ${fmtPop((up ? mark : mark + 1) * step)}`, up ? 'amber' : 'red', 7000);
}

// befolkningen sparas för de länder som ändrats sedan start
function savedPops() {
  const out = {};
  for (const [cid, f] of Object.entries(state.facts || {})) if (f.p0 && f.p !== f.p0) out[cid] = Math.round(f.p);
  return out;
}
function applyPendingPops() {
  const pp = state.pendingPops;
  if (!pp || !Object.keys(state.facts || {}).length) return;
  for (const [cid, p] of Object.entries(pp)) {
    const f = state.facts[cid];
    if (!f) continue;
    f.p0 ??= f.p;
    f.p = p;
  }
  state.pendingPops = null;
}

// Landets nationsvärden i STARTLÄGET: standardlagar + dess verkliga ideologi.
// Det verkliga datat innehåller redan landets politik, så statistiken flyttas
// bara av skillnaden mot detta (statistics.js: minus).
const baselineCache = new Map();
function baselineTotalsOf(cid) {
  if (baselineCache.has(cid)) return baselineCache.get(cid);
  const ide = countryIdeology(cid);
  const nation = { laws: defaultLaws(), ideology: ide.ideology, doctrine: ide.doctrine, research: {} };
  enforceRequirements(nation);
  const T = statTotals(computeStats(nation, { laws: lawMods(nation.laws), ideology: ideologyMods(nation) }));
  baselineCache.set(cid, T);
  return T;
}

// nationsvärdena för ett land som inte är ditt: dess egna lagar och ideologi
const aiStatCache = new Map();
function nationTotalsOf(cid) {
  const hit = aiStatCache.get(cid);
  if (hit && Date.now() - hit.at < 8000) return hit.T;
  const w = state.world?.[cid];
  const ide = ideoOf(cid);
  const nation = { laws: { ...defaultLaws(), ...(w?.laws || {}) }, ideology: ide.ideology, doctrine: ide.doctrine, research: {} };
  const T = statTotals(computeStats(nation, { laws: lawMods(nation.laws), ideology: ideologyMods(nation) }));
  aiStatCache.set(cid, { at: Date.now(), T });
  return T;
}

// Alla världens riken med sina mått — samma enheter som världsrankningen:
// ditt rike, AI-imperierna (kärnland + provinser) och fria länder.
function computeIndicatorRows() {
  const s = state.solo;
  const cache = (state.indRankCache ||= { at: 0, rows: [], sig: '' });
  // byggs om direkt när ditt rike ändras (hemland, erövringar, delade länder)
  const sig = `${s?.home || ''}|${Object.keys(s?.claims || {}).length}|${Object.keys(s?.partial || {}).length}`;
  if (Date.now() - cache.at < 5000 && cache.rows.length && cache.sig === sig) return cache.rows;
  cache.sig = sig;
  const world = worldCtx().world;
  const rows = [];
  if (!hasIndicatorData()) return rows;
  const armySoldiers = (cid) => {
    const units = world?.countryArmies?.[cid]?.units;
    return units ? soldiersOf(units) : armySizeOf(state.facts[cid]?.p || 5e6, cid) * 3000;
  };
  for (const c of globe.countries) {
    if (!baseOfInd(c.id)) continue;
    const owner = world?.aiOwned?.[c.id];
    if (owner && owner !== c.id) continue;                 // provinser räknas i sitt rike
    if (s?.claims?.[c.id] && c.id !== s.home && !isSplit(c.id)) continue;
    if (s?.home === c.id) {
      const ind = myIndicators();
      if (ind) rows.push({ key: c.id, name: s.nation?.formation?.name || c.name, mine: true, ind });
      continue;
    }
    const parts = [{ cid: c.id, share: isSplit(c.id) ? 1 - (s.partial[c.id].share || 0) : 1 }];
    let soldiers = armySoldiers(c.id);
    for (const o of world?.aiEmpires?.[c.id]?.owned || []) { parts.push({ cid: o, share: 1 }); soldiers += armySoldiers(o); }
    const ind = realmIndicators(parts, nationTotalsOf(c.id), { soldiers }, baselineTotalsOf, state.world?.[c.id]?.laws || null);
    if (ind) rows.push({ key: c.id, name: world?.aiEmpires?.[c.id]?.name || c.name, mine: false, ind });
  }
  cache.rows = rows;
  cache.at = Date.now();
  return rows;
}

// din placering i ett mått (null om det inte går att räkna)
function myPlaceIn(id) {
  const ranked = rankBy(computeIndicatorRows(), id);
  const me = ranked.find((r) => r.mine);
  return me ? { place: me.place, of: ranked.length } : null;
}

// ---------- V5.8: VÄRLDSLÄGET — kalla krig, val och revolutioner ----------
// Logiken bor i geopolitics.js; här kopplas den till världen, kartan och dig.
const AI_CALM = 0.5;   // hur mycket mindre krigiska AI-länderna är än före 5.8

function worldDay() {
  return state.mode === 'tv' ? (state.hostDay || 0) : (state.solo?.clock?.day || 0);
}

// Världen som världsläget ska VISAS ur: på mobilerna är det TV:ns värld
// (aiWorldSummary), inte spelarens egen lokala nation
function geoWorld() {
  if (state.mode === 'player') return state.aiWorldRemote || {};
  return worldCtx().world || {};
}

// AI-landets egen nation (ideologi, doktrin, lagar) — samma post som lagdriften använder
function aiNation(cid) {
  const wstate = (state.world ||= {});
  return (wstate[cid] ||= { laws: defaultLaws(), ...countryIdeology(cid) });
}

// Stormakt = folkmängd × militär utveckling × välstånd, plus det riket erövrat
function powerOf(world, cid) {
  const pop = (state.facts[cid]?.p || 0) / 1e6;
  const mil = world.dev?.[cid]?.mil || 0;
  const held = world.aiEmpires?.[cid]?.owned?.length || 0;
  return pop * (1 + mil * 0.3) * (WEALTH_TIER[cid] || 1) + held * 15;
}
function playerPower() {
  const s = state.solo;
  if (!s?.home) return 0;
  let pop = 0;
  for (const cid of Object.keys(s.claims || {})) pop += (state.facts[cid]?.p || 0) / 1e6;
  return pop * (1 + Math.max(0, s.stats?.milpower?.total || 0) / 100) * (WEALTH_TIER[s.home] || 1);
}

function geoApi(ctx) {
  const { world, blocked } = ctx;
  const s = state.solo;
  const home = state.mode === 'solo' && s?.home ? s.home : null;
  const free = (cid) => !!globe.getCountry(cid) && !blocked.has(cid) && !world.aiOwned?.[cid];
  const dev = (cid) => (world.dev[cid] ||= { mil: 0, eco: 0, wel: 0, space: 0 });
  const mineLand = (cid) => !!home && !!s?.claims?.[cid];
  const hot = (x, y) => (world.aiWars || []).some((w) => w.att === x && (w.target === y || world.aiOwned?.[w.target] === y || (y === home && mineLand(w.target))))
    || (world.moving || []).some((m) => !m.defensive && m.att === x && (m.target === y || (y === home && mineLand(m.target))));
  return {
    world, day: worldDay(), playerHome: home,
    exists: (cid) => cid === home || free(cid),
    powers: () => {
      const list = globe.countries.filter((c) => free(c.id))
        .map((c) => ({ id: c.id, power: powerOf(world, c.id) }))
        .sort((a, b) => b.power - a.power).slice(0, 16);
      // du räknas alltid som en möjlig motpart — stormakterna lägger märke till dig
      if (home) list.push({ id: home, power: Math.max(playerPower(), list[list.length - 1]?.power || 1) });
      return list;
    },
    ideoOf: (cid) => ideoOf(cid),
    nationOf: (cid) => (free(cid) ? aiNation(cid) : null),
    base: (cid) => baseOfInd(cid),
    candidates: () => globe.countries.filter((c) => free(c.id)).map((c) => c.id),
    atWar: (a, b) => hot(a, b) || hot(b, a),
    allied: (a, b) => (!!home && ((a === home && isAlly(b)) || (b === home && isAlly(a))))
      || (!!aiBlocOf(a) && aiBlocOf(a) === aiBlocOf(b)),
    proxyTarget: (cw) => {
      const near = [cw.a, cw.b].flatMap((x) => nearestCountryIds(globe.getCountry(x), 6, ctx) || [])
        .filter((id) => id !== cw.a && id !== cw.b && free(id) && (state.facts[id]?.p || 0) < 60e6);
      return near.length ? near[Math.floor(Math.random() * near.length)] : null;
    },
    arms: (cid) => { if (cid !== home && (dev(cid).mil || 0) < 4 && Math.random() < 0.4) dev(cid).mil = (dev(cid).mil || 0) + 1; },
    space: (cid) => {
      if (cid === home) return;
      const d = dev(cid);
      if ((d.space || 0) < 4 && Math.random() < 0.4) d.space = (d.space || 0) + 1;
      if (d.space >= 2 && !(world.spaceNations ||= []).includes(cid)) { world.spaceNations.push(cid); updateSpaceNations(); }
    },
    hotWar: (cw) => coldWarTurnsHot(ctx, cw),
    regimeChanged: (cid, from, to, kind, changes, sponsor) => onRegimeChange(world, cid, from, to, kind, changes, sponsor),
    reformed: (cid, changes) => {
      // bara större länders reformer syns — annars drunknar historiken
      if ((state.facts[cid]?.p || 0) < 20e6) return;
      const c = changes[0];
      const text = `\u{1F4DC} ${cname(cid)} REFORMERAR: ${LAWS[c.cat].name.toUpperCase()} \u{2192} ${(lawOption(c.cat, c.to)?.name || c.to).toUpperCase()}`;
      if ((state.facts[cid]?.p || 0) > 50e6) toast(text, '', 4000);
      logEvent(text);
    },
    relChange: home ? (cid, d) => relChange(cid, d) : null,
    // HISTORIENS ÄRR: ärren gör kalla krig troligare, krisen föder ytterligheter, och bara den
    // som kan hålla det den tar låter ett kallt krig bli varmt
    grudge: (a, b) => mutualGrudge(ideoOf(a), a, ideoOf(b), b).v,
    crisis: (cid) => aiCrisis(world, cid),
    religion: (cid) => religionFor(cid),
    canHotWar: (cw) => {
      if (home && (cw.a === home || cw.b === home)) return true;
      const [att, target] = powerOf(world, cw.a) >= powerOf(world, cw.b) ? [cw.a, cw.b] : [cw.b, cw.a];
      return aiCanHold(world, att, target);
    },
    say: (t, k, ms) => toast(t, k, ms),
    log: (t, o) => logEvent(t, o),
    name: (cid) => cname(cid),
  };
}

// Kalla kriget slår över: AI-sidan anfaller. Mot dig går det via krigsvarningen.
function coldWarTurnsHot(ctx, cw) {
  const { world } = ctx;
  const home = state.mode === 'solo' ? state.solo?.home : null;
  if (home && (cw.a === home || cw.b === home)) {
    const att = otherSide(cw, home);
    if (isAlly(att) || truceLeft(att)) return;
    world.aiWars.push({ att, target: home, ticks: 3 + Math.floor(Math.random() * 3), vsPlayer: true });
    markKnown(att, home);
    warAlert(att, home, `DET KALLA KRIGET HAR BLIVIT VARMT — ${cname(att)} GÅR TILL ANFALL`);
    return;
  }
  const [att, target] = powerOf(world, cw.a) >= powerOf(world, cw.b) ? [cw.a, cw.b] : [cw.b, cw.a];
  world.aiWars.push({ att, target, ticks: 2 + Math.floor(Math.random() * 3) });
  markKnown(att, target);
  shiftStance(world, att, 'aggressive', 'KALLA KRIGET BLEV VARMT');
}

// En regim har fallit (revolution, kupp, ombud) eller bytts i val
function onRegimeChange(world, cid, from, to, kind, changes, sponsor) {
  const F = (IDEOLOGIES[from]?.name || from).toUpperCase();
  const T = (IDEOLOGIES[to]?.name || to).toUpperCase();
  const ico = IDEOLOGIES[to]?.icon || '';
  const big = (state.facts[cid]?.p || 0) > 40e6;
  const lagar = changes.length ? ` — ${changes.length} LAGAR ÄNDRAS` : '';
  let text;
  if (kind === 'val') text = `\u{1F5F3}\u{FE0F} VAL I ${cname(cid)}: ${ico} ${T} TAR ÖVER EFTER ${F}`;
  else if (kind === 'kupp') text = `\u{1F396}\u{FE0F} MILITÄRKUPP I ${cname(cid)}! ${F} \u{2192} ${ico} ${T}${lagar}`;
  else if (kind === 'ombud') text = `\u{270A} REVOLUTION I ${cname(cid)} MED STÖD FRÅN ${cname(sponsor)}! ${F} \u{2192} ${ico} ${T}${lagar}`;
  else text = `\u{270A} REVOLUTION I ${cname(cid)}! ${F} \u{2192} ${ico} ${T}${lagar}`;
  if (kind === 'val') {
    if (big) toast(text, '', 5000);
    // val i småstater och öterritorier skulle dränka historiken
    if ((state.facts[cid]?.p || 0) > 3e6) logEvent(text);
  } else {
    toast(text, big ? 'red' : 'amber', 8000);
    delete world.leaders?.[cid];   // den gamla ledaren är borta
    logEvent(text, { war: kind === 'kupp' });
  }
  // HISTORIENS ÄRR: ett steg till en ytterlighet syns tydligt, och grannarna som avskyr den reagerar
  if (isExtreme(to) && !isExtreme(from)) aiTurnedExtreme(world, cid, from, to);
  regimeRelShock(cid, from, to);
  // en ny regim som avskyr din ideologi säger upp alliansen
  const s = state.solo;
  if (s?.nation && isAlly(cid) && !autoBond(cid) && allyBlockedBy(s.nation, ideoOf(cid))) {
    s.allies = s.allies.filter((x) => x !== cid);
    toast(`\u{1F494} ${cname(cid)}S NYA REGIM SÄGER UPP ALLIANSEN MED DIG`, 'red', 8000);
    logEvent(`\u{1F494} ${cname(cid)} LÄMNADE ALLIANSEN EFTER REGIMSKIFTET`, { mine: true });
  }
  if (selectedCountry?.id === cid) refreshInfoPanel();
}

// Det du själv kan göra i ett kallt krig du står i
function coldWarAction(cw, kind) {
  const s = state.solo;
  if (!s?.home || !cw) return;
  const foe = otherSide(cw, s.home);
  const day = s.clock.day;
  const wait = 20 - (day - (cw.actDay ?? -999));
  if (wait > 0) { warn(`DU KAN AGERA IGEN OM ${wait} DAGAR`); return; }
  if (kind === 'summit') {
    if (s.res.pp < 40) { warn('KRÄVER 40 \u{2696}\u{FE0F} POLITICAL POWER'); return; }
    s.res.pp -= 40;
    cw.tension = Math.max(0, cw.tension - 15);
    relChange(foe, 8);
    toast(`\u{1F91D} TOPPMÖTE MED ${cname(foe)} — SPÄNNINGEN SJUNKER`, 'amber', 6000);
    logEvent(`\u{1F91D} DU HÖLL TOPPMÖTE MED ${cname(foe)}`, { mine: true });
  } else if (kind === 'arms') {
    if (!canAfford(300)) { warn(`KRÄVER ${money(300)}`); return; }
    s.res.money -= 300;
    s.extra.milpower = (s.extra.milpower || 0) + 12;
    cw.tension = Math.min(100, cw.tension + 8);
    toast(`\u{1F680} DU KAPPRUSTAR MOT ${cname(foe)} — MILITÄRMAKTEN STIGER, SPÄNNINGEN OCKSÅ`, 'red', 6000);
    logEvent(`\u{1F680} DU KAPPRUSTADE MOT ${cname(foe)}`, { mine: true });
  } else if (kind === 'spy') {
    if (!canAfford(150)) { warn(`KRÄVER ${money(150)}`); return; }
    s.res.money -= 150;
    if (Math.random() < 0.6) {
      s.res.rp += 30;
      toast(`\u{1F575}\u{FE0F} DINA SPIONER STAL HEMLIGHETER FRÅN ${cname(foe)} — +30 FORSKNINGSPOÄNG`, 'amber', 6000);
      logEvent(`\u{1F575}\u{FE0F} DU SPIONERADE PÅ ${cname(foe)}`, { mine: true });
    } else {
      cw.tension = Math.min(100, cw.tension + 12);
      relChange(foe, -10);
      toast(`\u{1F6A8} DINA SPIONER ÅKTE FAST I ${cname(foe)} — SPÄNNINGEN STIGER`, 'red', 6000);
      logEvent(`\u{1F6A8} DINA SPIONER AVSLÖJADES I ${cname(foe)}`, { mine: true });
    }
  }
  cw.actDay = day;
  renderResbar();
  renderHistory();
}

function renderWorldSituation(list) {
  const world = geoWorld();
  const day = worldDay();
  const s = state.solo;
  const home = state.mode === 'solo' ? s?.home : null;
  const cws = world.coldWars || [];
  const revs = world.revolutions || [];
  const wars = world.aiWars || [];
  const avg = cws.length ? cws.reduce((a, c) => a + c.tension, 0) / cws.length : 0;
  const tcol = (t) => (t >= 70 ? '#ff6b5b' : t >= 45 ? 'var(--amber)' : 'var(--holo)');
  const bar = (t) => `<span class="tbar"><i style="width:${Math.round(t)}%;background:${tcol(t)}"></i></span>`;
  const sec = (t) => `<div class="wsec">▸ ${t}</div>`;
  let h = `<div class="hrow">\u{1F30D} VÄRLDENS SPÄNNING ${bar(avg)} <span style="color:${tcol(avg)}">${cws.length ? tensionLabel(avg) : 'LUGNT'}</span><br>`
    + `\u{2744}\u{FE0F} ${cws.length} KALLA KRIG · \u{2694}\u{FE0F} ${wars.length} KRIG · \u{270A} ${recentRevolutions(world, day)} REVOLUTIONER SENASTE ÅRET</div>`;
  h += sec('KALLA KRIG');
  if (!cws.length) h += '<div class="hrow" style="color:var(--holo-dim)">INGA KALLA KRIG JUST NU</div>';
  cws.forEach((cw, i) => {
    const mine = home && (cw.a === home || cw.b === home);
    const A = cw.a === home ? 'DU' : cname(cw.a), B = cw.b === home ? 'DU' : cname(cw.b);
    h += `<div class="hrow${mine ? ' mine' : ''}">\u{2744}\u{FE0F} ${A} \u{2194} ${B} ${bar(cw.tension)}`
      + ` <span style="color:${tcol(cw.tension)}">${tensionLabel(cw.tension)} (${Math.round(cw.tension)})</span>`
      + `<br><span style="color:var(--holo-dim)">SEDAN DAG ${cw.since || 0}${cw.crisis ? ' · \u{2622}\u{FE0F} KRIS!' : ''}${cw.last ? ' · ' + cw.last : ''}</span>`
      + (mine ? `<br><button class="cwbtn" data-cw="${i}" data-act="summit">\u{1F91D} TOPPMÖTE (40 \u{2696}\u{FE0F})</button>`
        + `<button class="cwbtn" data-cw="${i}" data-act="arms">\u{1F680} KAPPRUSTA (${money(300)})</button>`
        + `<button class="cwbtn" data-cw="${i}" data-act="spy">\u{1F575}\u{FE0F} SPIONERA (${money(150)})</button>` : '')
      + '</div>';
  });
  h += sec('PÅGÅENDE KRIG');
  if (!wars.length) h += '<div class="hrow" style="color:var(--holo-dim)">INGA KRIG — VÄRLDEN ÄR I FRED</div>';
  for (const w of wars.slice(0, 10)) {
    h += `<div class="hrow war">\u{2694}\u{FE0F} ${cname(w.att)} \u{2192} ${s?.claims?.[w.target] ? 'DIG (' + cname(w.target) + ')' : cname(w.target)}${w.goal ? ` <span style="color:var(--holo-dim)">${w.goal.icon || ''} ${(w.goal.name || '').toUpperCase()}</span>` : ''}</div>`;
  }
  h += sec('REVOLUTIONER & KUPPER');
  if (!revs.length) h += '<div class="hrow" style="color:var(--holo-dim)">INGA REVOLUTIONER ÄN</div>';
  for (const r of revs.slice(0, 10)) {
    const ico = r.kind === 'kupp' ? '\u{1F396}\u{FE0F}' : '\u{270A}';
    h += `<div class="hrow"><span class="hday">DAG ${r.day}</span> ${ico} ${cname(r.cid)}: ${(IDEOLOGIES[r.from]?.name || r.from).toUpperCase()} \u{2192} ${IDEOLOGIES[r.to]?.icon || ''} ${(IDEOLOGIES[r.to]?.name || r.to).toUpperCase()}${r.sponsor ? ` <span style="color:var(--holo-dim)">(STÖD FRÅN ${cname(r.sponsor)})</span>` : ''}</div>`;
  }
  h += sec('STORMAKTERNA');
  const blocked = worldCtx().blocked || new Set();
  const powers = globe.countries.filter((c) => !blocked.has(c.id) && !world.aiOwned?.[c.id])
    .map((c) => ({ id: c.id, p: powerOf(world, c.id) })).sort((a, b) => b.p - a.p).slice(0, 8);
  powers.forEach((p, i) => {
    const n = ideoOf(p.id);
    const foes = coldWarsOf(cws, p.id).map((cw) => (otherSide(cw, p.id) === home ? 'DIG' : cname(otherSide(cw, p.id))));
    h += `<div class="hrow"><span class="hday">#${i + 1}</span> ${cname(p.id)} ${IDEOLOGIES[n.ideology]?.icon || ''} <span style="color:var(--holo-dim)">${(IDEOLOGIES[n.ideology]?.name || '').toUpperCase()}${foes.length ? ' · \u{2744}\u{FE0F} MOT ' + foes.join(', ') : ''}</span></div>`;
  });
  list.innerHTML = h;
  list.querySelectorAll('.cwbtn').forEach((b) => b.addEventListener('click', () => coldWarAction(cws[Number(b.dataset.cw)], b.dataset.act)));
}

// ---------- VÄRLDSHISTORIK: allt som händer loggas och går att bläddra i ----------
function logEvent(text, opts = {}) {
  state.history ||= [];
  const clean = String(text).replace(/<[^>]*>/g, '');
  // samma händelse loggas inte två gånger (toast + explicit anrop)
  if (state.history[0]?.text === clean) {
    if (opts.mine) state.history[0].mine = true;
    if (opts.war) state.history[0].war = true;
    return;
  }
  state.history.unshift({
    day: state.solo?.clock?.day || state.hostDay || 0,
    text: clean,
    mine: !!opts.mine,
    war: !!opts.war,
  });
  if (state.history.length > 300) state.history.length = 300;
  if ($('#histpanel').classList.contains('show')) renderHistory();
}

let histFilter = 'all';
let rankKind = 'total';   // V5.6: vilken rankning som visas
function renderHistory() {
  const list = $('#histlist');
  if (histFilter === 'world') { renderWorldSituation(list); return; }   // V5.8
  // V5: rankningsfliken visar världens starkaste nationer
  // V5.6: … och rankningar i BNP, HDI, livslängd m.m. med verkliga värden
  if (histFilter === 'rank') {
    const picks = [{ id: 'total', name: 'TOTALT' }, ...(hasIndicatorData() ? RANKINGS : [])];
    const pickHtml = `<div class="rankpick">${picks.map((p) => `<button data-rk="${p.id}" class="${p.id === rankKind ? 'on' : ''}">${p.name}</button>`).join('')}</div>`;
    const wire = () => list.querySelectorAll('[data-rk]').forEach((b) => b.addEventListener('click', () => { rankKind = b.dataset.rk; renderHistory(); }));
    if (rankKind !== 'total') {
      const ranked = rankBy(computeIndicatorRows(), rankKind);
      const me = ranked.find((r) => r.mine);
      const row = (r) => `<div class="hrow${r.mine ? ' mine' : ''}"><span class="hday">${medalFor(r.place) || '#' + r.place}</span> ${r.name.toUpperCase()}`
        + ` <span style="color:var(--holo-dim)">${fmtInd(rankKind, r.value)}</span></div>`;
      list.innerHTML = pickHtml + (ranked.length
        ? ranked.slice(0, 25).map(row).join('') + (me && me.place > 25 ? `<div class="hrow" style="color:var(--holo-dim)">…</div>${row(me)}` : '')
        : '<div class="hrow" style="color:var(--holo-dim)">VÄRLDEN LADDAS…</div>');
      wire();
      return;
    }
    const rk = computeRanking().slice(0, 25);
    list.innerHTML = pickHtml + (rk.length
      ? rk.map((r) => `<div class="hrow${r.mine ? ' mine' : ''}">`
        + `<span class="hday">${medalFor(r.place) || '#' + r.place}</span> ${r.name.toUpperCase()}`
        + ` <span style="color:var(--holo-dim)">${r.score}</span>`
        + `<br><span style="font-size:5px;color:var(--holo-dim)">`
        + `\u{2694}${Math.round(r.parts.military)} \u{1F4B0}${Math.round(r.parts.economy)} `
        + `\u{1F5FA}\u{FE0F}${Math.round(r.parts.size)} \u{1F465}${Math.round(r.parts.population)} `
        + `\u{2696}\u{FE0F}${Math.round(r.parts.stability)} \u{1F60A}${Math.round(r.parts.qol)} `
        + `\u{1F4DA}${Math.round(r.parts.hdi)}</span></div>`).join('')
      : '<div class="hrow" style="color:var(--holo-dim)">VÄRLDEN LADDAS…</div>');
    wire();
    return;
  }
  const rows = (state.history || []).filter((h) =>
    histFilter === 'all' || (histFilter === 'mine' && h.mine) || (histFilter === 'war' && h.war));
  list.innerHTML = rows.length
    ? rows.map((h) => `<div class="hrow${h.mine ? ' mine' : ''}${h.war ? ' war' : ''}"><span class="hday">DAG ${h.day}</span> — ${h.text}</div>`).join('')
    : '<div class="hrow" style="color:var(--holo-dim)">INGET HAR HÄNT ÄN</div>';
}

$('#histbtn').addEventListener('click', () => {
  const el = $('#histpanel');
  const open = !el.classList.contains('show');
  el.classList.toggle('show', open);
  if (open) renderHistory();
});
$('#histclose').addEventListener('click', () => $('#histpanel').classList.remove('show'));
document.querySelectorAll('.htab').forEach((b) => b.addEventListener('click', () => {
  histFilter = b.dataset.h;
  document.querySelectorAll('.htab').forEach((x) => x.classList.toggle('on', x === b));
  renderHistory();
}));

// ---------- KRIGSVARNING: omöjlig att missa när någon går mot DIG ----------
function warAlert(attId, targetId, why) {
  const s = state.solo;
  const a2 = (cid) => state.facts[cid]?.a2;
  const flag = (cid) => (a2(cid) ? `<img src="https://flagcdn.com/w40/${a2(cid).toLowerCase()}.png" alt="">` : '');
  $('#watitle').textContent = 'KRIGSFÖRKLARING MOT DIG';
  newsFor('war_start', { land: cname(attId) });   // V5.20
  $('#wavs').innerHTML = `${flag(attId)} ${cname(attId)} <span style="color:var(--red)">VS</span> ${cname(targetId)} ${flag(targetId)}`;
  $('#watext').innerHTML = `${why || 'RÄTTFÄRDIGAR KRIG MOT DITT RIKE'}<br>FÖRBERED FÖRSVARET — BYGG TRUPP OCH BEVAKA DERAS ARMÉER`;
  $('#waralert').classList.add('show');
  logEvent(`\u{2694} ${cname(attId)} RÄTTFÄRDIGAR KRIG MOT ${cname(targetId)}`, { mine: true, war: true });
  if (s?.clock) s.clock.paused = true; // pausa så man hinner reagera
}
$('#waok').addEventListener('click', () => {
  $('#waralert').classList.remove('show');
  const s = state.solo;
  if (s?.clock) { s.clock.paused = false; renderResbar(); }
});

// ---------- INTEGRATION av erövrade länder ----------
// Ett nytt land är oroligt, kostar pengar och ger inget förrän det integrerats.
// V5.12: ditt hemland har den tro staten valt — eller ingen, med ateism.
function religionFor(cid) {
  const s = state.solo;
  if (s?.nation && cid === s.home) {
    const kind = faithKind(faithLaw());
    if (kind === 'state') return stateFaith();
    if (kind === 'none') return 'SEKULAR';
  }
  return religionOf(cid, globe.getCountry(cid)?.centroid);
}

// ---------- V5.12: TRON ----------
// Folket har sin tro (faith.js), staten sin genom religionslagen. Med en
// statsreligion omvänds folket långsamt; så länge många troende har en annan
// tro än staten blir det oro — och väljer staten en tro som folket inte har
// blir det totalt kaos tills omvändelsen hunnit ikapp.
const FAITH_TITLE = { established: 'STATSKYRKA', statereligion: 'STATSRELIGION', religiouslaw: 'RELIGIÖS LAG', clergyrule: 'PRÄSTERSKAPET STYR' };
const FAITH_PICK_COST = 40;
const relName = (k) => `${RELIGIONS[k]?.icon || ''} ${(RELIGIONS[k]?.name || '?').toUpperCase()}`;

function faithLaw() { return state.solo?.nation?.laws?.religion || 'secularism'; }
function faithState() {
  const s = state.solo;
  s.faith ||= { rel: null, by: {}, chaos: 0 };
  s.faith.by ||= {};
  return s.faith;
}

// rikets tro just nu, vägd efter befolkning och med omvändelserna inräknade
function realmFaith() {
  const f = faithState();
  const S = Object.fromEntries(FAITH_KEYS.map((k) => [k, 0]));
  let tot = 0;
  for (const { cid, share } of myRealmParts()) {
    const w = (state.facts[cid]?.p || 0) * share;
    if (!(w > 0)) continue;
    const c = compositionOf(cid, f.by[cid]);
    for (const k of FAITH_KEYS) S[k] += (c[k] || 0) * w;
    tot += w;
  }
  if (tot > 0) for (const k of FAITH_KEYS) S[k] /= tot;
  else Object.assign(S, sharesOf(state.solo?.home));
  return S;
}

// statens tro: den valda, annars den folket är mest anknutet till
function stateFaith() {
  const f = faithState();
  return f.rel || majorityFaith(realmFaith());
}

// statistics.js visar omvändelsen och kaoset bara i spelarens rike
function syncFaith() {
  const s = state.solo;
  if (!s?.nation) { setFaith(null); return; }
  const f = faithState();
  const kind = faithKind(faithLaw());
  setFaith({
    cids: new Set(myRealmParts().map((p) => p.cid)),
    steps: (cid) => f.by[cid] || null,
    rel: kind === 'state' ? stateFaith() : null,
    chaos: f.chaos || 0,
  });
}

function updateFaithChaos() {
  const f = faithState();
  f.chaos = chaosOf(realmFaith(), stateFaith(), faithLaw());
  return f.chaos;
}

// daglig omvändelse, kaos och religiösa incidenter
function tickFaith() {
  const s = state.solo;
  if (!s?.nation) return;
  const f = faithState();
  const opt = faithLaw();
  if (faithKind(opt) === 'state') {
    if (!f.rel) f.rel = majorityFaith(realmFaith());
    const rate = convertRate(opt);
    for (const { cid } of myRealmParts()) {
      const steps = (f.by[cid] ||= []);
      let last = steps[steps.length - 1];
      if (!last || last[0] !== f.rel) steps.push((last = [f.rel, 0]));
      last[1] = Math.min(1, last[1] + rate);
    }
  }
  const before = f.chaos || 0;
  const ch = updateFaithChaos();
  if (ch >= 0.7 && before < 0.7) {
    toast(`\u{1F525} TOTALT KAOS — FOLKET VÄGRAR ${relName(stateFaith())}!`, 'red', 10000);
    logEvent(`\u{1F525} RELIGIÖST KAOS: FOLKET GÅR EMOT STATENS TRO ${relName(stateFaith())}`, { mine: true });
  } else if (ch >= 0.45 && before < 0.45) {
    toast(`\u{26A0}\u{FE0F} RELIGIÖSA UPPLOPP — DE TROENDE PROTESTERAR MOT STATENS TRO`, 'red', 8000);
  } else if (ch < 0.08 && before >= 0.25) {
    toast(`\u{1F54A}\u{FE0F} DET RELIGIÖSA LUGNET ÄR TILLBAKA`, 'amber', 6000);
    logEvent(`\u{1F54A}\u{FE0F} FOLKET HAR ACCEPTERAT ${relName(stateFaith())}`, { mine: true });
  }
  if (ch >= 0.25 && s.clock.day % 15 === 0) faithIncident(ch);
}

// religiösa incidenter — värre ju större kaoset är
function faithIncident(ch) {
  const s = state.solo;
  const S = realmFaith();
  const rel = stateFaith();
  const other = FAITHS.filter((k) => k !== rel).sort((a, b) => (S[b] || 0) - (S[a] || 0))[0];
  const who = `${(RELIGIONS[other]?.name || 'DE TROENDE').toUpperCase()}S ANHÄNGARE`;
  if (ch >= 0.7) {
    // provinser med annan tro kan bryta sig loss
    const provs = Object.keys(s.claims).filter((cid) => cid !== s.home && !s.claims[cid].puppet && integOf(cid) && !integOf(cid).revolt
      && majorityFaith(compositionOf(cid, s.faith.by[cid])) !== rel);
    if (provs.length && Math.random() < 0.3) {
      const cid = provs[Math.floor(Math.random() * provs.length)];
      logEvent(`\u{1F525} RELIGIÖST UPPROR I ${cname(cid)}`, { mine: true, war: true });
      revolt(cid);
      return;
    }
    const loss = Math.round(s.res.money * 0.08);
    s.res.money -= loss; s.res.pp = Math.max(0, s.res.pp - 12);
    toast(`\u{1F525} KAOS: GUDSHUS STÄNGS OCH ${who} BLOCKERAR STÄDERNA (-${money(loss)} -12 \u{2696}\u{FE0F})`, 'red', 9000);
    logEvent(`\u{1F525} ${who} BLOCKERAR STÄDERNA — KAOSET KOSTAR ${money(loss)}`, { mine: true });
  } else if (ch >= 0.45) {
    const loss = Math.round(s.res.money * 0.04);
    s.res.money -= loss; s.res.pp = Math.max(0, s.res.pp - 6);
    toast(`\u{26A0}\u{FE0F} UPPLOPP: ${who} DEMONSTRERAR MOT STATENS TRO (-${money(loss)} -6 \u{2696}\u{FE0F})`, 'red', 7000);
  } else {
    s.res.pp = Math.max(0, s.res.pp - 3);
    toast(`\u{1F64F} ${who} KRÄVER SAMMA RÄTTIGHETER SOM STATENS TRO (-3 \u{2696}\u{FE0F})`, '', 6000);
  }
  renderResbar();
}

// byt statens tro (bara med en religionslag som ger staten en tro)
function pickFaith(rel) {
  const s = state.solo;
  const f = faithState();
  if (faithKind(faithLaw()) !== 'state' || rel === stateFaith()) return;
  if (s.res.pp < FAITH_PICK_COST) { warn(`KRÄVER ${FAITH_PICK_COST} \u{2696}\u{FE0F} — DU HAR ${s.res.pp}`); return; }
  s.res.pp -= FAITH_PICK_COST;
  f.rel = rel;
  const ch = updateFaithChaos();
  recomputeNation(); renderResbar(); renderNationTab();
  refreshInfoPanel();
  toast(`${relName(rel)} ÄR NU STATENS TRO — ${chaosLabel(ch)}`, ch >= 0.45 ? 'red' : 'amber', 8000);
  logEvent(`\u{1F64F} STATEN BYTTE TRO TILL ${relName(rel)} — ${chaosLabel(ch)}`, { mine: true });
}

// raden RELIGION i landsfakta: statens tro, eller den landet är mest anknutet till
function faithLine(cid) {
  const s = state.solo;
  if (s?.nation && cid === s.home) {
    const opt = faithLaw(), kind = faithKind(opt), S = realmFaith(), maj = majorityFaith(S);
    if (kind === 'state') {
      const ch = s.faith?.chaos || 0;
      return `${relName(stateFaith())} — ${FAITH_TITLE[opt] || 'STATSRELIGION'}`
        + (ch >= 0.08 ? ` <span style="color:${ch >= 0.45 ? 'var(--red)' : 'var(--amber)'}">(${chaosLabel(ch)})</span>` : '');
    }
    if (kind === 'none') return `\u{1F6AB} ${opt === 'banned' ? 'RELIGION FÖRBJUDEN' : 'ATEISTISK STAT'} · FOLKET ÄR MEST ANKNUTET TILL ${relName(maj)}`;
    return `${opt === 'pluralism' ? '\u{1F91D} ALLA TROR LIKA' : '\u{1F52C} SEKULÄR STAT'} · MEST ANKNUTET TILL ${relName(maj)} (${Math.round(S[maj])}%)`;
  }
  const rel = religionFor(cid);
  const S = sharesOf(cid), maj = majorityFaith(S);
  if (rel === 'SEKULAR') return `\u{1F52C} SEKULÄRT · MEST ANKNUTET TILL ${relName(maj)} (${Math.round(S[maj])}%)`;
  // "Kristendom" i spelets gamla tabell = alla kristna kyrkor tillsammans
  const pct = rel === 'KRISTEN' ? (S.KRISTEN || 0) + (S.KATOLSK || 0) + (S.ORTODOX || 0) : S[rel] ?? S[maj];
  return `${relName(rel)} (${Math.round(pct)}%)`;
}

// gränsar landet till resten av riket? (en exklav är mycket svårare att hålla)
function isAdjacentToRealm(cid) {
  const s = state.solo;
  if (!s) return true;
  const mine = Object.keys(s.claims || {}).filter((x) => x !== cid);
  if (!mine.length) return true;
  return globe.bordersAny(cid, mine);
}

function startIntegration(cid, how = null) {
  const s = state.solo;
  if (!s || !cid || cid === s.home) return;
  s.integ ||= {};
  if (s.integ[cid]) return;
  const theirIdeo = (state.world?.[cid] || countryIdeology(cid)).ideology;
  const adj = isAdjacentToRealm(cid);
  // HISTORIENS ÄRR: ett folk som avskyr din ideologi börjar djupare i minus
  const pct = Math.max(-95, startPercent(s.nation?.ideology, theirIdeo, religionFor(s.home), religionFor(cid), adj) - occFriction(cid).startPen);
  if (!adj) toast(`\u{2757} ${cname(cid)} SAKNAR LANDGRÄNS TILL DITT RIKE — INTEGRATIONEN BLIR MYCKET SVÅR. TA LANDET EMELLAN ELLER BYGG UT ${cname(cid)} FÖR ATT SNABBA PÅ`, 'red', 9000);
  // 5.38.1 (apprapporten m16): appen förklarar integrationen efter den första erövringen
  if (!Object.keys(s.integ).length) state.firstConquest = { cid, pct: Math.floor(pct), adj, phase: phaseOf(pct).name };
  s.integ[cid] = { pct, unrestDays: 0 };
  const p = phaseOf(pct);
  if (!how) toast(`\u{1F6A9} ${cname(cid)} ÄR ERÖVRAT — ${p.name}: ${p.desc} (INTEGRATION ${Math.floor(pct)}%)`, 'red', 9000);
}

function integOf(cid) { return state.solo?.integ?.[cid] || null; }

// har jag trupp i landet? (armén på plats eller en garnison)
// hur MÅNGA förband står i landet? (armén på plats + garnisonen) — fler trupper
// pacificerar snabbare, så en riktig ockupationsstyrka gör tydlig skillnad
function forcesIn(cid) {
  const s = state.solo;
  if (!s) return 0;
  const army = s.army?.units.length && s.army.at === cid && !s.armyMoving ? s.army.units.length : 0;
  return army + (s.garrisons?.[cid] || []).length;
}

function hasOfficeIn(cid) { return cityBuildingsIn(cid).includes('integration'); }

// hur stor ockupationsstyrka landet kräver för att integrationen ska gå framåt
function neededIn(cid) {
  const s = state.solo;
  if (!s?.nation) return 0;
  const theirIdeo = (state.world?.[cid] || countryIdeology(cid)).ideology;
  return Math.round(garrisonNeeded(state.facts[cid]?.p, s.nation.ideology, theirIdeo,
    religionFor(s.home), religionFor(cid), isAdjacentToRealm(cid)) * occFriction(cid).needMul);   // HISTORIENS ÄRR
}

// HISTORIENS ÄRR: hur hårt folket i ett erövrat land eller en lydstat står emot din ideologi —
// historiens ärr (grudges.js) och det ideologiska avståndet till landets egen
function occFriction(cid) {
  const s = state.solo;
  if (!s?.nation) return hateIntegration(0, 0);
  // en tvingad ideologi (lydstatens fana) ändrar inte vad folket tycker — då räknas landets rötter
  const own = s.stateFlags?.[cid]?.type === 'ideology' ? countryIdeology(cid) : (state.world?.[cid] || countryIdeology(cid));
  const theirs = { ideology: own.ideology, doctrine: own.doctrine || null };
  return hateIntegration(grudgeOf(s.nation, s.home, cid, theirs).v, ideologyDistance(s.nation, theirs));
}

// dagens integrationstakt för ett land (negativ = landet glider ur händerna)
function integRate(cid) {
  const s = state.solo;
  const theirIdeo = (state.world?.[cid] || countryIdeology(cid)).ideology;
  const r = dailyRate({
    researchTier: s.nation?.research?.integration || 0,
    office: hasOfficeIn(cid),
    armyUnits: forcesIn(cid),
    needed: neededIn(cid),
    sameIdeo: theirIdeo === s.nation?.ideology,
    adjacent: isAdjacentToRealm(cid),
    dev: (devOf(worldCtx().world, cid).infra || 0) + (devOf(worldCtx().world, cid).tier || 0),   // V5.23
  });
  // V5.22: din flagga på stadshusen snabbar på när det går framåt, landets egen saktar in
  const f = OCC_FLAGS[s.identity?.occFlag]?.integ ?? 1;
  return r > 0 ? r * f * occFriction(cid).rateMul : r;   // HISTORIENS ÄRR: ett fientligt folk integreras långsammare
}

// daglig integration + oro + risk för uppror
function tickIntegration() {
  const s = state.solo;
  if (!s?.integ) return;
  const tier = s.nation?.research?.integration || 0;
  for (const [cid, it] of Object.entries(s.integ)) {
    if (!s.claims[cid]) { delete s.integ[cid]; continue; }
    if (it.pct >= 100) continue;
    const before = it.pct;
    it.pct = Math.max(-95, Math.min(100, it.pct + integRate(cid)));
    it.trend = it.pct > before ? 1 : it.pct < before ? -1 : 0;
    if (it.pct >= 100) {
      toast(`\u{1F389} ${cname(cid)} ÄR FULLT INTEGRERAT — FULL INKOMST`, 'amber', 9000);
      applyState();
      continue;
    }
    // djupt ockuperad provins: bryter sig ur om oron får pyra för länge
    if (it.pct < 20) {
      it.unrestDays++;
      const calm = forcesIn(cid) ? 45 : 25;   // trupp på plats håller ordning längre
      if (it.unrestDays >= Math.floor(calm * 0.6) && !it.warned) {
        it.warned = true;
        toast(`\u{26A0}\u{FE0F} ORON VÄXER I ${cname(cid)} — INTEGRERA ELLER SKICKA TRUPP!`, 'red', 9000);
        logEvent(`\u{26A0}\u{FE0F} ORO I ${cname(cid)} — UPPROR HOTAR`, { mine: true });
      }
      if (it.unrestDays >= calm) revolt(cid);
    } else {
      it.unrestDays = Math.max(0, it.unrestDays - 1);
      if (it.unrestDays === 0) it.warned = false;
    }
  }
}

// upproret: har du trupp i landet måste du slå upprorsarmén, annars är landet förlorat
function revolt(cid) {
  const s = state.solo;
  const c = globe.getCountry(cid);
  if (!c) return;
  const n = Math.max(3, armySizeOf(state.facts[cid]?.p, cid) - 2);
  const rebels = Array.from({ length: n }, (_, i) => mkUnit(i % 3 === 2 ? 'TANK' : 'INF', 1));
  countryArmy(cid).units = rebels;
  if (forcesIn(cid)) {
    // trupp på plats → provinsen är i öppet uppror tills du slagit ner det.
    // Integrationen står stilla och landet ger fortsatt ingenting.
    const it = s.integ[cid];
    if (it) { it.pct = Math.min(it.pct, 5); it.unrestDays = 0; it.warned = false; it.revolt = true; }
    toast(`\u{1F525} UPPROR I ${c.name.toUpperCase()}! SLÅ NER DET — TRYCK PÅ LANDET OCH ANFALL`, 'red', 12000);
    logEvent(`\u{1F525} UPPROR I ${cname(cid)} — DINA TRUPPER MÅSTE SLÅ NER DET`, { mine: true, war: true });
  } else {
    delete s.claims[cid];
    delete s.integ[cid];
    delete s.wars[cid];
    delete s.partial?.[cid];
    for (const k of Object.keys(s.cityB || {})) if (k.startsWith(cid + ':')) delete s.cityB[k];
    if (s.garrisons) delete s.garrisons[cid];
    s.trade = (s.trade || []).filter((d) => d.cid !== cid);
    toast(`\u{1F4A5} ${c.name.toUpperCase()} HAR BRUTIT SIG UR DITT RIKE — INGEN TRUPP FANNS PÅ PLATS`, 'red', 12000);
    logEvent(`\u{1F4A5} ${cname(cid)} BRÖT SIG UR DITT RIKE`, { mine: true, war: true });
    applyState();
  }
  refreshInfoPanel();
}

// slå ner ett pågående uppror i en egen provins
function crushRevolt(cid) {
  const s = state.solo;
  const c = globe.getCountry(cid);
  if (!c || !s?.army?.units.length || state.battle) return;
  state.pendingTarget = c;
  s.prevAt = s.army.at;
  s.revoltTarget = cid;
  startBattle('A');
}

// ---------- SLÄPP FRITT: ett land du styr blir självständigt igen ----------
// Gäller allt som står under din flagga (s.claims): annekterat i alla integrationsfaser,
// lydstater och din del av ett delat land. En statskupp ger dig inget land (bara en ny
// regim där) och kan därför inte släppas. Hemlandet kan aldrig släppas.
const RELEASE_PP = 10;
function releaseBlocked(cid) {
  const s = state.solo;
  if (state.mode !== 'solo' && state.mode !== 'player') return 'GÅR BARA I DITT EGET RIKE';
  if (!s?.nation || !cid) return 'INGEN NATION ÄN';
  if (cid === s.home) return 'HEMLANDET KAN ALDRIG SLÄPPAS';
  if (!s.claims?.[cid]) return 'LANDET STÅR INTE UNDER DIN KONTROLL';
  if (state.battle) return 'INTE MITT I EN STRID';
  if ((s.res?.pp || 0) < RELEASE_PP) return `KRÄVER ${RELEASE_PP} \u{2696}\u{FE0F} - DU HAR ${Math.floor(s.res?.pp || 0)}`;
  return null;
}
// vad som händer om landet släpps (förhandsrutan och releaseCountry räknar lika)
function releasePlan(cid) {
  const s = state.solo;
  const cl = s.claims[cid];
  const kind = cl.puppet ? 'puppet' : isSplit(cid) ? 'part' : 'annex';
  const it = integOf(cid);
  const pct = it ? it.pct : 100;
  // hur ockuperat landet känns: 1 = djup ockupation eller uppror, 0 = fullt integrerat
  const occ = kind === 'puppet' ? 0.35 : it?.revolt ? 1 : Math.max(0, Math.min(1, (100 - pct) / 100));
  const homeP = state.facts[s.home]?.p || 1;
  const p = (state.facts[cid]?.p || 1) * (s.partial?.[cid]?.share ?? 1);
  const w = Math.max(0.2, Math.min(1.5, Math.sqrt(p / homeP)));   // landets tyngd mot hemlandet
  const buildings = Object.entries(s.cityB || {}).reduce((a, [k, arr]) => a + (keyCid(k) === cid ? arr.length : 0), 0);
  const queued = (s.buildQueue || []).filter((b) => b.building && keyCid(b.cityKey || '') === cid).length
    + (s.devQueue || []).filter((q) => q.cid === cid).length;
  const troops = (s.garrisons?.[cid] || []).length + (s.army?.units.length && s.army.at === cid ? s.army.units.length : 0);
  const shrink = kind === 'annex' && pct >= 100;   // ett integrerat land: folket ser riket krympa
  return {
    kind, pct, occ, w, buildings, queued, troops, shrink,
    income: Math.max(0, countryYield(cid)),
    tribute: kind === 'puppet' ? Math.round(countryIncomeOf(state.facts[cid]?.p, cid) * 15 * countryGrowth(cid)) : 0,
    stab: Math.round(3 + 9 * occ), unrest: Math.round(3 + 12 * occ), ideo: Math.round(2 + 4 * w),
    approval: shrink ? -3 : occ >= 0.5 ? 3 : 1,
    world: Math.round(2 + 6 * occ * w + (kind === 'puppet' ? 2 : 0)),
    griefCut: Math.round(5 + 15 * occ * w),
  };
}
function releaseKindText(cid, P) {
  if (P.kind === 'puppet') return 'LYDSTAT - LYDSTATSSKATTEN UPPHÖR';
  if (P.kind === 'part') return `DIN DEL AV LANDET (${Math.round((state.solo.partial?.[cid]?.share ?? 1) * 100)}%) - RESTEN ÄR REDAN FRI`;
  if (integOf(cid)?.revolt) return 'ANNEKTERAT - I ÖPPET UPPROR';
  return `ANNEKTERAT - ${phaseOf(P.pct).name} (INTEGRATION ${Math.floor(Math.max(0, P.pct))}%)`;
}
// förhandsrutan: vad du förlorar och vad du vinner
function releaseSummaryHtml(cid, compact = false) {
  const P = releasePlan(cid);
  const lose = [`INKOMST ${money(Math.round(P.income * 10) / 10)}/DAG`];
  if (P.tribute) lose.push(`LYDSTATSSKATT ${money(P.tribute)}/MÅNAD`);
  if (P.buildings) lose.push(`${P.buildings} BYGGNADER`);
  if (P.queued) lose.push(`${P.queued} BYGGEN AVBRYTS (HALVA PENGARNA TILLBAKA)`);
  const gain = [`RELATION MINST +60 MED LANDET`, `OMVÄRLDEN +${P.world}`, `STABILITET +${P.stab}`, `ORO -${P.unrest}`,
    `IDEOLOGISK MAKT +${P.ideo}`, `MISSNÖJE (FÖRSVARET) -${P.griefCut}`, 'VAPENVILA 3 ÅR'];
  // förhandsrutan i NATION är låg: två rader, det viktigaste först
  if (compact) {
    return `<span style="color:var(--red)">FÖRLORAR: ${lose.join(' \u{00B7} ')}${P.troops ? ` \u{00B7} ${P.troops} FÖRBAND GÅR HEM` : ''}${P.shrink ? ' \u{00B7} FOLKET SER RIKET KRYMPA' : ''}</span>`
      + `<br><span style="color:#4ae37a">FÅR: ${gain.join(' \u{00B7} ')}</span>`;
  }
  return `<b>${releaseKindText(cid, P)}</b>`
    + `<br><span style="color:var(--red)">DU FÖRLORAR: ${lose.join(' \u{00B7} ')}</span>`
    + (P.troops ? `<br>DINA ${P.troops} FÖRBAND DÄR GÅR HEM` : '')
    + `<br><span style="color:#4ae37a">DU FÅR: ${gain.join(' \u{00B7} ')}</span>`
    + (P.shrink ? `<br><span style="color:var(--amber)">\u{26A0}\u{FE0F} LANDET ÄR FULLT INTEGRERAT - FOLKET SER RIKET KRYMPA (MISSNÖJE, GODKÄNNANDE -3)</span>` : '')
    + `<br>KOSTAR ${RELEASE_PP} \u{2696}\u{FE0F}`;
}
function releaseCountry(cid) {
  const s = state.solo;
  const why = releaseBlocked(cid);
  if (why) { warn(why); return false; }
  const P = releasePlan(cid);
  const c = globe.getCountry(cid);
  const name = cname(cid);
  const world = worldCtx().world;   // solo och spelarläget: det egna läget (värden friger landet i rummet)
  s.res.pp -= RELEASE_PP;
  // 1) landet lämnar riket: flaggan, integrationen, delningen, tvingade fanan och avväpningen
  delete s.claims[cid];
  delete s.integ?.[cid];
  delete s.partial?.[cid];
  delete s.wars?.[cid];
  delete s.stateFlags?.[cid];
  delete s.aiOwned?.[cid];
  delete s.aiPuppets?.[cid];
  delete s.faith?.by?.[cid];
  if (s.disarmed) s.disarmed = s.disarmed.filter((x) => x !== cid);
  // 2) städerna och byggnaderna följer med landet; påbörjade byggen avbryts (halva pengarna tillbaka)
  for (const k of Object.keys(s.cityB || {})) if (keyCid(k) === cid) delete s.cityB[k];
  let refund = 0;
  s.buildQueue = (s.buildQueue || []).filter((b) => {
    if (b.building && keyCid(b.cityKey || '') === cid) { refund += Math.round((b.pris ?? BUILDINGS[b.building]?.money ?? 0) * 0.5); return false; }
    if (!b.building && b.dest === cid) b.dest = s.home;   // förband som skulle mönstra där mönstrar hemma
    return true;
  });
  const lvl = devOf(world, cid);
  s.devQueue = (s.devQueue || []).filter((q) => {
    if (q.cid !== cid) return true;
    refund += Math.round((q.pris ?? stepCost(lvl[q.kind] || 0).money ?? 0) * 0.5);
    return false;
  });
  s.res.money += refund;
  // 3) trupperna går hem: garnisonen till hemlandets garnison, armén marscherar hem
  const gar = s.garrisons?.[cid] || [];
  if (gar.length) (s.garrisons[s.home] ||= []).push(...gar);
  if (s.garrisons) delete s.garrisons[cid];
  if (s.army?.units.length && s.army.at === cid) {
    s.army.at = s.home;
    if (!s.armyMoving) armyFlyTo(capitalLL(s.home), 0, () => { updateArmyMarker(); refreshInfoPanel(); });
  }
  // 4) det fria landet: egen regering och en armé att försvara sig med
  if (c) {
    const ca = countryArmy(cid);
    const fresh = defenderArmy(c, state.facts[cid]);
    if (ca.units.length < fresh.length) ca.units = fresh;
  }
  if (P.kind !== 'puppet') (world.leaders ||= {})[cid] = pickLeader(cid);
  // 5) omvärlden: landet blir en vän, grannarna och världen ser det med gillande
  relChange(cid, Math.max(40, 60 - relOf(cid)), 'SJÄLVSTÄNDIGHETEN ÅTERGIVEN');
  (s.truces ||= {})[cid] = (s.clock?.day || 0) + TRUCE_DAYS;
  for (const n of globe.neighbors?.[cid] || []) if (n !== s.home && !s.claims[n] && globe.getCountry(n)) relChange(n, 8);
  worldRelChange(P.world);
  // 6) hemma: ockupationen är över (tillfälligt, klingar av i tickDay), missnöjet med kriget minskar
  const add = (k, v) => { if (v) s.extra[k] = (s.extra[k] || 0) + v; };
  add('stability', P.stab); add('unrest', -P.unrest); add('ideopower', P.ideo); add('approval', P.approval);
  addGriev('forsvar', -P.griefCut);
  if (P.shrink) addGriev('identitet', Math.round(4 + 4 * P.w));
  // 7) i ett rum äger värden världen — den friger landet för alla
  if (state.mode === 'player') {
    (state.releasing ||= {})[cid] = true;
    net.send('release', { country: cid, puppet: P.kind === 'puppet' });
  }
  newsFor('release', { land: c?.name || name });
  toast(`\u{1F54A}\u{FE0F} ${name} ÄR FRITT IGEN${refund ? ` - ${money(refund)} TILLBAKA FRÅN AVBRUTNA BYGGEN` : ''}`, 'amber', 9000);
  logEvent(`\u{1F54A}\u{FE0F} DU SLÄPPTE ${name} FRITT (${P.kind === 'puppet' ? 'LYDSTAT' : P.kind === 'part' ? 'DIN DEL' : 'ANNEKTERAT'})`, { mine: true });
  recomputeNation();
  updateArmyMarker();
  renderBuildCorner();
  renderResbar();
  applyState();
  if ($('#nation').classList.contains('show')) renderNationTab();
  return true;
}
// ÖVERSIKT: listan över dina länder (utom hemlandet), var och en med SLÄPP FRITT (två tryck)
let releaseListArmed = null;
function realmListBox() {
  const s = state.solo;
  const div = document.createElement('div');
  div.className = 'natgroup';
  const ids = Object.keys(s?.claims || {}).filter((cid) => cid !== s.home && globe.getCountry(cid))
    .sort((a, b) => (state.facts[b]?.p || 0) - (state.facts[a]?.p || 0));
  const t = document.createElement('div');
  t.className = 'gtitle';
  t.textContent = `\u{25B8} DINA LÄNDER (${ids.length})`;
  div.appendChild(t);
  if (!ids.length) {
    const none = document.createElement('div');
    none.style.cssText = 'font-size:7px;color:var(--holo-dim);line-height:1.8';
    none.textContent = 'INGA ERÖVRADE LÄNDER ELLER LYDSTATER ÄN. HEMLANDET KAN ALDRIG SLÄPPAS.';
    div.appendChild(none);
    return div;
  }
  if (releaseListArmed && !ids.includes(releaseListArmed)) releaseListArmed = null;
  for (const cid of ids) {
    const P = releasePlan(cid);
    const row = document.createElement('div');
    row.className = 'relrow';
    row.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:7px;margin:4px 0;line-height:1.8';
    const txt = document.createElement('span');
    txt.style.flex = '1';
    txt.innerHTML = `${cname(cid)} <span style="color:var(--holo-dim)">${releaseKindText(cid, P)} \u{00B7} ${money(Math.round(P.income * 10) / 10)}/DAG</span>`;
    row.appendChild(txt);
    const armed = releaseListArmed === cid;
    const blocked = releaseBlocked(cid);
    const b = document.createElement('button');
    b.className = 'lawopt';
    b.dataset.release = cid;
    b.innerHTML = armed ? `\u{2714} TRYCK IGEN: SLÄPP` : `\u{1F54A}\u{FE0F} SLÄPP FRITT (${RELEASE_PP} \u{2696}\u{FE0F})`;
    if (armed) b.style.color = 'var(--amber)';
    if (blocked) { b.disabled = true; b.title = blocked; }
    b.addEventListener('mouseenter', () => setPreview(`<span class="dc">\u{1F54A}\u{FE0F} SLÄPP ${cname(cid)} FRITT</span> &nbsp; ` + releaseSummaryHtml(cid, true)));
    b.addEventListener('mouseleave', () => setPreview());
    b.addEventListener('click', () => {
      if (blocked) { warn(blocked); return; }
      if (!armed) {
        releaseListArmed = cid;
        renderNationTab();
        setPreview(`<span class="dc">\u{1F54A}\u{FE0F} SLÄPP ${cname(cid)} FRITT?</span> &nbsp; ` + releaseSummaryHtml(cid, true));
        return;
      }
      releaseListArmed = null;
      setPreview();
      releaseCountry(cid);
    });
    row.appendChild(b);
    div.appendChild(row);
  }
  return div;
}

// ---------- stadsbyggnader: hjälpare ----------
// bara byggnader i länder man FORTFARANDE äger räknas (förlorade länder ger inget)
function allBuildings() {
  const s = state.solo;
  const out = [];
  for (const [k, arr] of Object.entries(s?.cityB || {})) {
    if (s.claims[k.split(':')[0]]) out.push(...arr);
  }
  return out;
}

// V5.17: staden bakom en byggnyckel 'cid:index'
function cityOfKey(key) {
  const i = key.lastIndexOf(':');
  return state.cities?.[key.slice(0, i)]?.[+key.slice(i + 1)] || null;
}
// V5.17: täckningen — hur stor del av rikets folk som bor i en stad med varje sorts byggnad
const cityPopCache = {};
function countryCityPop(cid) {
  const list = state.cities?.[cid] || [];
  const key = cid + ':' + list.length;   // småstäderna läggs till efter laddningen
  return (cityPopCache[key] ??= list.reduce((a, c) => a + (c.p || 0), 0));
}
function buildingCover() {
  const s = state.solo;
  const cover = {}, count = {};
  if (!s?.cityB || !state.cities) return { cover, count };
  const total = Object.keys(s.claims || {}).reduce((a, cid) => a + countryCityPop(cid), 0);
  for (const [k, arr] of Object.entries(s.cityB)) {
    if (!s.claims[k.split(':')[0]]) continue;
    const p = total ? (cityOfKey(k)?.p || 0) / total : 0;
    for (const b of new Set(arr)) { cover[b] = (cover[b] || 0) + p; count[b] = (count[b] || 0) + 1; }
  }
  return { cover, count };
}
// rikets andel av folket i de här städerna (byggmenyn: vad driften blir)
function popShareOf(keys) {
  const total = Object.keys(state.solo?.claims || {}).reduce((a, cid) => a + countryCityPop(cid), 0);
  return total ? keys.reduce((a, k) => a + (cityOfKey(k)?.p || 0), 0) / total : 0;
}
// V5.17: byggnadernas avkastning och drift per dag.
// Driften (drift) är en andel av rikets dagsinkomst: sjukhus i varje stad kostar 7 % av
// inkomsten, i städer med halva folket 3,5 %. V5.23: ingen mättnad längre, pengarna växer
// med landets tillväxt (countryGrowth: din forskning + landets utveckling) och driften
// stannar på DRIFT_MAX %.
function buildingYield() {
  const s = state.solo;
  const out = { money: 0, rp: 0, man: 0, upkeep: 0 };
  const n = {};   // 'cid|byggnad' → antal hittills
  const gro = {};
  let driftPct = 0;
  for (const [k, arr] of Object.entries(s?.cityB || {})) {
    const cid = k.split(':')[0];
    if (!s.claims[cid]) continue;
    for (const b of arr) {
      const B = BUILDINGS[b];
      if (!B) continue;
      out.upkeep += B.upkeep || 0;
      driftPct += B.driftFix || 0;
      if (!B.daily) continue;
      const key = cid + '|' + b;
      const w = yieldWeight(n[key] = (n[key] ?? -1) + 1);
      out.money += (B.daily.money || 0) * w * (gro[cid] ??= countryGrowth(cid));
      out.rp += (B.daily.rp || 0) * w;
      out.man += (B.daily.man || 0) * w;
    }
  }
  const { cover } = buildingCover();
  for (const [b, share] of Object.entries(cover)) driftPct += (BUILDINGS[b]?.drift || 0) * Math.min(1, share);
  driftPct = Math.min(DRIFT_MAX, driftPct);   // V5.23: fler byggnader gör aldrig riket fattigare
  out.driftPct = driftPct;
  out.upkeep += driftPct / 100 * (moneyPerDay() + out.money);
  return out;
}
function buildingMods() {
  return coverageMods(buildingCover().cover);
}

function cityBuildingsIn(cid) {
  const out = [];
  for (const [k, arr] of Object.entries(state.solo?.cityB || {})) {
    if (k.startsWith(cid + ':')) out.push(...arr);
  }
  return out;
}

// enhetsproduktion kräver rätt byggnad någonstans i landet man bygger i
function unitBuildingBlocked(cid, type) {
  const need = UNIT_NEEDS_BUILDING[type];
  if (!need) return null;
  if (cityBuildingsIn(cid).includes(need)) return null;
  return `KRÄVER ${BUILDINGS[need].icon} ${BUILDINGS[need].name} I LANDET`;
}

function tradeSlots() {
  return 1 + allBuildings().filter((b) => BUILDINGS[b]?.tradeSlot).length;
}

// ---------- 5.39 HANDELN (trade.js) ----------
function homeNear(cid) { const nb = globe.neighbors?.[state.solo?.home]; return !!nb && (nb.has ? nb.has(cid) : [...nb].includes(cid)); }
// Flödena räknas om var femte dag eller när något ändras (`tradeDirty`). Allt mot startläget `h.s0`.
let tradeCache = null, tradeDirty = true;
function tradeBlocFree(cid) {   // ett frihandelsblock: fri handel mellan alla medlemmar
  const b = state.solo?.bloc;
  return !!(b && b.rules?.includes('trade') && b.members?.includes(cid));
}
function tradeFta(cid) { return !!state.solo?.handel?.fta?.[cid] || tradeBlocFree(cid); }
function tradeCtx() {
  const s = state.solo;
  const h = tradeState(s);
  const myE = econOf(state.facts[s.home]?.p, s.home);
  const near = new Set();
  for (const cid of [s.home, ...Object.keys(s.claims || {})]) for (const n of globe.neighbors?.[cid] || []) near.add(n);
  const owned = ownedResources();
  const sanc = s.sanction ? 1 : 0;
  return {
    myE, econ: (cid) => econOf(state.facts[cid]?.p, cid), near: (cid) => near.has(cid),
    bloc: tradeBlocFree, fta: (cid) => !!h.fta[cid], emb: (cid) => !!h.emb[cid], rel: (cid) => relOf(cid),
    bond: (cid) => autoBond(cid), fric: (cid) => tradeCostFactor(s.nation, ideoOf(cid)),
    complement: (cid) => resourcesOf(cid).filter((r) => !owned.has(r)).length,
    myTariff: s.budget?.cur?.reg?.tariff ?? 5, sanction: sanc,
    infra: 2 - tradeDevFactor(worldCtx().world, Object.keys(s.claims || {})),
  };
}
function tradeNow(force = false) {
  const s = state.solo;
  if (!s?.nation || !globe.countries?.length) return null;
  const day = s.clock?.day ?? 0;
  if (!force && !tradeDirty && tradeCache && day - tradeCache.day < 5) return tradeCache;
  const h = tradeState(s);
  const cids = globe.countries.map((c) => c.id).filter((id) => id !== s.home && !s.claims?.[id]);
  const t = tradeFlows(tradeCtx(), cids);
  if (!h.f0) {   // startläget: första mätningen, per land
    h.f0 = {};
    for (const f of t.list) h.f0[f.cid] = Math.round(f.flow * 1000) / 1000;
    h.s0 = t.total || 1;
  }
  t.ratio = tradeRatio(t.list, h.f0);
  t.day = day;
  tradeCache = t; tradeDirty = false;
  return t;
}
function tradeIncomeNow() { const t = tradeNow(); return t ? tradeIncome(t.ratio, moneyPerDay()) : 0; }
function tradeModsNow() {
  if (!state.solo?.handel?.s0) return {};
  const t = tradeCache; return t ? tradeMods(t.ratio, t.freeShare) : {};
}
function applyTradeToIndicators(out) {
  const t = tradeCache;
  if (!out || !t || !state.solo?.handel?.s0) return;
  for (const [k, f] of Object.entries(tradeIndMul(t.ratio, t.freeShare))) {
    if (!Number.isFinite(out[k]) || f === 1) continue;
    const d = IND[k];
    out[k] = Math.max(d?.min ?? 0, Math.min(d?.max ?? 1e15, out[k] * f));
  }
}
function tickTrade() {
  const s = state.solo;
  const t = tradeNow();
  if (!t) return;
  const inc = tradeIncome(t.ratio, moneyPerDay());
  const h = s.handel;
  h.acc = (h.acc || 0) + inc;
  const whole = Math.trunc(h.acc);
  if (whole) { s.res.money += whole; h.acc -= whole; }
  if (s.clock.day % 30 === 0) {
    h.hist.push([s.clock.day, Math.round(t.ratio * 100)]);
    if (h.hist.length > 40) h.hist.shift();
  }
  if (s.clock.day % 5 === 0) recomputeNation();
}
function proposeFta(cid) {
  const s = state.solo, h = tradeState(s);
  if (h.fta[cid] || tradeBlocFree(cid)) return;
  if ((s.res.pp || 0) < FTA_PP) { warn(`FRIHANDELSAVTAL KOSTAR ${FTA_PP} \u{2696}\u{FE0F}`); return; }
  if (h.cd[cid] && s.clock.day - h.cd[cid] < FTA_COOLDOWN) { warn(`${cname(cid)} VILL INTE PRATA HANDEL IGEN ÄN (${FTA_COOLDOWN - (s.clock.day - h.cd[cid])} DAGAR)`); return; }
  s.res.pp -= FTA_PP;
  const p = ftaChance(relOf(cid), { bond: autoBond(cid), near: homeNear(cid), war: !!s.wars?.[cid] });
  if (Math.random() < p) {
    h.fta[cid] = s.clock.day;
    delete h.emb[cid];
    relChange(cid, 6, 'FRIHANDELSAVTAL');
    toast(`\u{1F4DC} FRIHANDELSAVTAL MED ${cname(cid)} — INGA TULLAR, INGA SANKTIONER MELLAN ER`, 'amber', 8000);
    logEvent(`\u{1F4DC} FRIHANDELSAVTAL MED ${cname(cid)}`, { mine: true });
    newsFor('trade', { land: globe.getCountry(cid)?.name || '?' });
  } else {
    h.cd[cid] = s.clock.day;
    s.res.pp += Math.round(FTA_PP / 2);
    toast(`\u{1F4DC} ${cname(cid)} SA NEJ TILL FRIHANDEL (CHANS ${Math.round(p * 100)} %)`, 'red', 6000);
  }
  tradeDirty = true; recomputeNation(); renderResbar(); refreshInfoPanel();
  if (natTab === 'handel') renderNationTab();
}
function endFta(cid) {
  const h = tradeState(state.solo);
  if (!h.fta[cid]) return;
  delete h.fta[cid];
  relChange(cid, -10, 'FRIHANDELSAVTALET UPPSAGT');
  toast(`\u{1F4DC} FRIHANDELSAVTALET MED ${cname(cid)} ÄR UPPSAGT`, '', 5000);
  tradeDirty = true; recomputeNation(); refreshInfoPanel();
  if (natTab === 'handel') renderNationTab();
}
function toggleEmbargo(cid) {
  const s = state.solo, h = tradeState(s);
  if (h.emb[cid]) {
    delete h.emb[cid];
    toast(`\u{1F6AB} EMBARGOT MOT ${cname(cid)} ÄR HÄVT`, 'amber', 5000);
  } else {
    if ((s.res.pp || 0) < EMBARGO_PP) { warn(`EMBARGO KOSTAR ${EMBARGO_PP} \u{2696}\u{FE0F}`); return; }
    s.res.pp -= EMBARGO_PP;
    h.emb[cid] = s.clock.day;
    delete h.fta[cid];
    s.trade = (s.trade || []).filter((d) => d.cid !== cid);
    relChange(cid, -18, 'EMBARGO');
    toast(`\u{1F6AB} EMBARGO MOT ${cname(cid)} — ALL HANDEL STOPPAD`, 'red', 6000);
    logEvent(`\u{1F6AB} EMBARGO MOT ${cname(cid)}`, { mine: true });
  }
  tradeDirty = true; recomputeNation(); renderResbar(); refreshInfoPanel();
  if (natTab === 'handel') renderNationTab();
}
// knapparna i landkortet
function tradePactButtons(c) {
  const s = state.solo, h = tradeState(s);
  const wrap = document.createElement('div');
  wrap.className = 'armybuild';
  const free = tradeFta(c.id);
  const btn = (html, fn, why) => {
    const b = document.createElement('button');
    b.className = 'armybtn';
    b.innerHTML = html;
    if (why) { b.disabled = true; b.title = why; }
    b.addEventListener('click', () => { if (why) { warn(why); return; } fn(); });
    wrap.appendChild(b);
  };
  if (tradeBlocFree(c.id)) {
    btn('\u{1F91D} FRIHANDELSBLOCK<br>FRI HANDEL GÄLLER', () => {}, 'NI ÄR I SAMMA FRIHANDELSBLOCK — FRI HANDEL GÄLLER');
  } else if (h.fta[c.id]) {
    btn('\u{1F4DC} SÄG UPP<br>FRIHANDELSAVTALET', () => endFta(c.id));
  } else if (!h.emb[c.id]) {
    const p = ftaChance(relOf(c.id), { bond: autoBond(c.id), near: homeNear(c.id), war: !!s.wars?.[c.id] });
    btn(`\u{1F4DC} FRIHANDELSAVTAL<br>${FTA_PP} \u{2696}\u{FE0F} · CHANS ${Math.round(p * 100)} %`, () => proposeFta(c.id),
      s.wars?.[c.id] ? 'NI ÄR I KRIG' : (s.res.pp || 0) < FTA_PP ? `KRÄVER ${FTA_PP} \u{2696}\u{FE0F}` : null);
  }
  if (!free) btn(h.emb[c.id] ? '\u{1F6AB} HÄV EMBARGOT' : `\u{1F6AB} EMBARGO<br>${EMBARGO_PP} \u{2696}\u{FE0F}`, () => toggleEmbargo(c.id));
  return wrap;
}

function battleBoost() {
  const s = state.solo;
  if (!s?.stats) return { INF: 0, MEK: 0, TANK: 0, HELI: 0, JAKT: 0 };
  const cb = combatBonus(s.nation);
  const fc = FACTIONS[s.faction]?.combat || {};
  const r = Math.round(Math.max(0, s.stats.readiness.total) / 25);
  const out = { up: unitUpgrades(s.nation) };   // V5.15: hälsa, räckvidd, rörlighet, läkning
  for (const T of UNIT_ORDER) out[T] = (cb[T] || 0) + r + (fc[T] || 0);
  return out;
}

function renderResbar() {
  const s = state.solo;
  if (!s?.res) return;
  $('#rday').textContent = 'DAG ' + s.clock.day + eraYearText();   // HISTORISKA STARTÅR: + året
  renderTicker();   // V5.20: nyhetsbandet (ritas bara om när rubrikerna ändrats)
  $('#rmoney').textContent = money(s.res.money);
  $('#rmoney').classList.toggle('neg', s.res.money < 0);   // V5.16: underskott
  $('#rman').textContent = people(s.res.man);
  $('#rrp').textContent = s.res.rp;
  $('#rpp').textContent = s.res.pp;
  $('#pausebtn').innerHTML = s.clock.paused ? '&#9654; SPELA' : '&#9208; PAUS';
  // resursraden inne i NATION-panelen — så beslut kan fattas utan att stänga
  $('#natres').innerHTML = `<span>DAG <b>${s.clock.day}</b></span>` +
    `<span>\u{1F4B0} <b${s.res.money < 0 ? ' class="neg"' : ''}>${money(s.res.money)}</b></span>` +
    `<span>\u{1F9CD} <b>${people(s.res.man)}</b></span>` +
    `<span>\u{1F52C} <b>${s.res.rp}</b></span>` +
    `<span>\u{2696}\u{FE0F} <b>${s.res.pp}</b></span>`;
}

// Förhandsvisning högst upp i panelen: förändring MOT IDAG, +grönt / −rött
function setPreview(html) {
  $('#natpreview').innerHTML = html || 'HOVRA ÖVER ETT ALTERNATIV FÖR ATT SE FÖRÄNDRINGEN MOT IDAG';
}

// Fel i panelen: toast + rött i förhandsraden (toasts låg tidigare under panelen)
function warn(msg) {
  toast(msg, 'red');
  setPreview(`<span class="dn">\u{26A0}\u{FE0F} ${msg}</span>`);
}

// Visar varje förändring i relation till DAGENS värde: "FACTORY OUTPUT 0 → −10"
function deltaHtml(deltaMods) {
  const stats = state.solo?.stats;
  const parts = [];
  for (const [k, d] of Object.entries(deltaMods)) {
    if (!d) continue;
    const good = statGoodness(k, d) > 0;
    // V5.15: produktionsvärden (UNCAPPED) har inget tak — visa raw
    const free = UNCAPPED.has(k);
    const cur = free ? (stats?.[k]?.raw ?? stats?.[k]?.total ?? 0) : (stats?.[k]?.total ?? 0);
    const next = free ? Math.max(-100, cur + d) : Math.max(-100, Math.min(100, cur + d));
    const r1 = (x) => Math.round(x * 10) / 10;   // V5.32: inte 63.099999999999994
    parts.push(`<span class="${good ? 'dp' : 'dn'}">${(STATS[k]?.name || k).toUpperCase()} ${r1(cur)} \u{2192} ${r1(next)}</span>`);
  }
  return parts.join(' &nbsp;') || '<span class="dc">INGEN FÖRÄNDRING</span>';
}

function diffMods(newMods, curMods) {
  const keys = new Set([...Object.keys(newMods || {}), ...Object.keys(curMods || {})]);
  const out = {};
  for (const k of keys) out[k] = (newMods?.[k] || 0) - (curMods?.[k] || 0);
  return out;
}

function tickDay() {
  const s = state.solo;
  s.clock.day++;
  const money0 = s.res.money;   // V5.24: budgetens saldo i dag (noteFiscalDay)
  tickIndLag();   // V5.6: statistiken glider mot det läge politiken pekar ut
  if (tickPolicyPhase()) recomputeNation();   // V5.16: lagarna slår igenom gradvis
  if (state.mode === 'solo' && s.clock.day % 10 === 0) tickPopulation();   // V5.7
  const st = s.stats;
  // V5.15 INGA GRÄNSER: inkomst, forskning, politisk makt och rekrytering räknas
  // på raw-värdet (utan tak vid 100) — oändlig forskning ger oändlig avkastning.
  // V5.16: statskassan får gå under noll — banken lånar ut (se creditLine)
  const raw = (k) => st[k]?.raw ?? st[k]?.total ?? 0;
  s.res.money += Math.round(10 + raw('income') * 0.3);
  // varje ägt land bidrar efter sin ekonomiska tyngd — MEN erövrade länder ger
  // inget förrän de integrerats: i ockupationsfasen kostar de i stället.
  let occUnrest = 0;
  for (const cid of Object.keys(s.claims)) {
    // tog du bara en del av städerna får du bara den delen av inkomsten.
    // V5.23: inkomsten växer med din forskning och landets utveckling (countryYield)
    s.res.money += Math.round(countryYield(cid));
    const it = integOf(cid);
    if (!it) continue;
    const ph = phaseOf(it.pct);
    if (ph.pp < 0) s.res.pp += Math.round(2 * ph.pp);   // ockupation kostar pol. makt
    occUnrest += ph.unrest * 0.25;                      // oron RÄKNAS OM varje dag
  }
  tickIntegration();
  tickFaith();   // V5.12
  tickBank();    // V5.13: statsskulden betalas av varje månad
  // V5.16: underskottet i statskassan kostar ränta varje dag (bankens ränta + 2 %)
  if (s.res.money < 0 && hasIndicatorData()) {
    const r = (RATINGS[bankRating().idx].rate + 2) / 100 / YEAR_DAYS;
    s.res.money -= Math.max(1, Math.round(-s.res.money * r));
  }
  // V5.16: första dagen under noll — det dröjer inte länge innan någon reagerar
  if (s.res.money < 0 && !s.inDeficit) { s.inDeficit = true; s.nextEvent = Math.min(s.nextEvent ?? 99, 4 + Math.floor(Math.random() * 12)); newsFor('deficit'); }
  else if (s.res.money >= 0) s.inDeficit = false;
  tickExtremes(); // V5.17: utopier spricker, brutala lagar glöms inte
  tickGriev();    // V5.16: missnöjet klingar av eller växer
  tickIndHist();  // V5.16: bilder av statistiken för trenderna
  tickCrime();    // V5.18: brottskurvan och brottskrönikan
  tickMedia();    // V5.20: medierna, deras kostnad och nyhetsbandet
  tickSocial();   // SOCIALA MEDIER: måtten, flödet och kostnaden
  tickAgencies(); // V5.21: myndigheternas budget och vart de drar statistiken
  tickBudget();   // BUDGETEN: saldot mot startläget, effekterna glider in, överskottet amorterar
  tickSentencing();   // STRAFFEN: fängelsernas kostnad, effekterna glider in
  tickIdentity(); // V5.22: stoltheten, flaggan, passet, ambassaderna, helgdagarna och monumenten
  tickNatDay();   // V5.20: nationaldagen
  tickDiplomacy();
  tickIdeoShift();   // HISTORIENS ÄRR: ideologibytet skakar landet, och kan sluta i en kupp
  tickBlocApplications();
  tickMinisters();
  // V5: lydstaterna betalar halva sin inkomst, forskning och politiska makt till
  // sin herre varje månad — kärnregel, oavsett vad fredsavtalet i övrigt sa
  if (s.clock.day % 30 === 0) {
    let tax = 0, taxRp = 0, taxPp = 0, n = 0;
    for (const [cid, cl] of Object.entries(s.claims)) {
      if (!cl.puppet) continue;
      // V5.23: lydstaten växer med din forskning och det du investerat där — och skatten med den
      const g = countryGrowth(cid);
      tax += Math.round(countryIncomeOf(state.facts[cid]?.p, cid) * 15 * g);
      taxRp += Math.round(econOf(state.facts[cid]?.p, cid) * 0.5 * Math.sqrt(g));
      taxPp += 3;
      n++;
    }
    if (n) {
      s.res.money += tax; s.res.rp += taxRp; s.res.pp += taxPp;
      toast(`\u{1F4B0} LYDSTATSSKATT FRÅN ${n} LYDSTAT${n > 1 ? 'ER' : ''}: +${money(tax)} +${taxRp} \u{1F52C} +${taxPp} \u{2696}\u{FE0F}`, 'amber', 7000);
    }
  }
  // V5: omvärldens sanktioner biter på ekonomin
  s.sanction = worldSanction();
  tickTrade();   // 5.39 HANDELN: flödena mot startläget blir pengar varje dag
  if (s.sanction) {
    // 5.39: med frihandelsavtal och frihandelsblock biter sanktionerna bara på resten av handeln
    const hit = Math.round(Math.abs(s.sanction.income) * 30 * (1 - (tradeCache?.freeShare || 0)));
    s.res.money -= hit;
    if (s.clock.day % 40 === 0) {
      toast(`${s.sanction.icon} ${s.sanction.name} — ${s.sanction.desc} (-${money(hit)}/DAG)`, 'red', 8000);
    }
  }
  // V5.17: byggnadernas drift (integrationskontor, sjukhus, skolor …), efter stadens storlek
  const by = buildingYield();
  s.res.money -= Math.round(by.upkeep);
  // ockupationsoron sätts (inte ackumuleras). V5.16: pengarna får gå under noll
  // (underskott), politisk makt får det inte
  if (occUnrest > 0) s.occUnrest = Math.min(45, occUnrest); else delete s.occUnrest;
  s.res.pp = Math.max(0, s.res.pp);
  s.res.man += Math.max(0, Math.round(2 + raw('manpower') * 0.06));
  // V5.15: forskningspoängen har bråkdelar (FoU-delen) — de sparas till nästa dag
  const rg = researchIncome();
  s.rpAcc = (s.rpAcc || 0) + rg.base + rg.stat + rg.rd;
  const wholeRp = Math.floor(s.rpAcc);
  s.res.rp += wholeRp;
  s.rpAcc -= wholeRp;
  s.res.pp += Math.max(0, Math.round(2 + raw('polpower') * 0.04));

  // stadsbyggnadernas dagliga avkastning (V5.17: efter stadens storlek, bråkdelar sparas)
  s.bldAcc ||= { money: 0, rp: 0, man: 0 };
  for (const k of ['money', 'rp', 'man']) {
    s.bldAcc[k] += by[k];
    const whole = Math.floor(s.bldAcc[k]);
    s.res[k] += whole;
    s.bldAcc[k] -= whole;
  }
  // handelsavtalens dagliga kostnad — utan pengar spricker avtalet.
  // Erövrar man avtalslandet äger man råvaran själv → avtalet upplöses gratis.
  for (const deal of [...(s.trade || [])]) {
    if (s.claims[deal.cid]) {
      s.trade = s.trade.filter((x) => x !== deal);
      toast(`\u{1F91D} ${cname(deal.cid)} ÄR NU DITT — AVTALET OM ${RESOURCES[deal.res].name.toUpperCase()} BEHÖVS INTE LÄNGRE`, '', 5000);
    } else if (canAfford(deal.upkeep)) {   // V5.16: avtalen löper vidare på kredit
      s.res.money -= deal.upkeep;
    } else {
      s.trade = s.trade.filter((x) => x !== deal);
      toast(`\u{1F91D} AVTALET OM ${RESOURCES[deal.res].name.toUpperCase()} MED ${cname(deal.cid)} HAR SPRUCKIT — PENGARNA TOG SLUT`, 'red', 6000);
    }
  }

  // tillfälliga effekter (händelser, atomslag) klingar av
  let decayed = false;
  for (const k of Object.keys(s.extra)) {
    s.extra[k] -= Math.sign(s.extra[k]) * 0.5;
    if (Math.abs(s.extra[k]) < 0.5) delete s.extra[k];
    decayed = true;
  }
  if (decayed) recomputeNation();

  // oro får konsekvenser
  if (st.unrest.total > 40 && s.clock.day % 12 === 0) {
    s.res.money -= 120;
    toast(`STREJKER! ORON KOSTAR ${money(120)}`, 'red', 5000);
  }
  // V5.22: valen — en valperiod på fyra–fem spelår, opinionen mäts varje månad (förut: val var 90:e dag)
  tickElections();
  // krigsrättfärdiganden tickar ner
  for (const [tid, w] of Object.entries(s.wars)) {
    if (w.status === 'justifying' && --w.days <= 0) {
      w.status = 'ready';
      toast(`KRIG MOT ${(globe.getCountry(tid)?.name || '?').toUpperCase()} RÄTTFÄRDIGAT — REDO ATT ANFALLA`, 'red', 6000);
      if (selectedCountry?.id === tid) refreshInfoPanel();
    }
  }
  renderBuildCorner();
  // krigsskadestånd flödar in
  for (const rep of s.reparations) { s.res.money += rep.daily; rep.days--; }
  s.reparations = s.reparations.filter((r) => {
    if (r.days > 0) return true;
    toast(`SKADESTÅNDET FRÅN ${r.from.toUpperCase()} HAR LÖPT UT`, '', 4000);
    return false;
  });
  // lydstater gör uppror om din stabilitet är för låg (under "40%")
  const puppetIds = Object.keys(s.claims).filter((cid) => s.claims[cid].puppet);
  // HISTORIENS ÄRR: en lydstat vars folk avskyr din ideologi gör uppror redan när stabiliteten är högre
  const restless = puppetIds.filter((cid) => st.stability.total < -20 + 60 * (1 - occFriction(cid).rateMul));
  if (restless.length && s.clock.day % 15 === 0 && Math.random() < 0.5) {
    const cid = restless[Math.floor(Math.random() * restless.length)];
    delete s.claims[cid];
    for (const k of Object.keys(s.cityB || {})) if (k.startsWith(cid + ':')) delete s.cityB[k];
    toast(`SJÄLVSTÄNDIGHETSUPPROR! ${(globe.getCountry(cid)?.name || '?').toUpperCase()} LÄMNAR DITT VÄLDE`, 'red', 7000);
    applyState();
  }

  planIkapp();
  // byggkön: förbanden byggs ett i taget, stadsbyggnaderna (V5.17) alla samtidigt.
  // Är armén hemma ansluter enheten direkt — annars bildas en GARNISON hemma.
  if (s.buildQueue?.length) {
    const firstUnit = s.buildQueue.find((q) => !q.building);
    const doneB = {};   // byggnad → { n, city }, så att 86 universitet blir EN rad
    const touched = new Set();
    for (const b of [...s.buildQueue]) {
      if (!b.building && b !== firstUnit) continue;
      if (--b.left > 0) continue;
      s.buildQueue.splice(s.buildQueue.indexOf(b), 1);
      const dest = b.dest || s.home;
      if (b.building) {
        // stadsbyggnad färdig
        ((s.cityB ||= {})[b.cityKey] ||= []).push(b.building);
        const d = (doneB[b.building] ||= { n: 0, city: b.cityName });
        d.n++;
        touched.add(dest);
      } else if (s.army && s.army.at === dest && !s.armyMoving && !s.chase) {
        // en marscherande armé kan inte ta emot nya enheter — de blir garnison i huvudstaden
        s.army.units.push(mkUnit(b.type, 0));
        // 5.38.1 (apprapporten m6): förbandet står som en figur på klotet – lappen säger var, och det första förbandet
        // vrider klotet dit så att man ser sin armé
        toast(`\u{2705} ${b.name} FÄRDIGBYGGD — STÅR MED ARMÉN I ${cname(dest)}`, 'amber', 5000);
        if (s.army.units.length === 1 && !state.battle) { try { globe.animateTo(s.army.ll, Math.max(2, globe.zoom), 1400); } catch { /* */ } }
      } else {
        ((s.garrisons ||= {})[dest] ||= []).push(mkUnit(b.type, 0));
        toast(`\u{2705} ${b.name} KLAR I ${cname(dest)} — FLYTTA ARMÉN DIT FÖR ATT SLÅ IHOP`, 'amber', 6000);
      }
    }
    for (const [bid, d] of Object.entries(doneB)) {
      const B = BUILDINGS[bid];
      toast(`\u{2705} ${B.icon} ${B.name} FÄRDIG ${d.n > 1 ? `I ${d.n} STÄDER` : `I ${d.city?.toUpperCase() || ''}`}`, 'amber', 6000);
    }
    if (touched.size) {
      recomputeNation();   // V5.17: byggnaderna ger nationsvärden
      if ($('#citypanel').classList.contains('show')) renderCityPanel(state.cityPanelCid);
      if (selectedCountry && touched.has(selectedCountry.id)) refreshInfoPanel();
    }
    updateArmyMarker();
    renderBuildCorner();
  }

  // forskning tar tid. V5.15: flera projekt samtidigt (researchSlots), takten
  // följer Research output (researchSpeed) och labben ger ibland genombrott
  // eller bakslag — man vet aldrig exakt när något blir klart.
  if (s.researchQueue?.length) {
    const active = activeResearch();
    const speed = researchSpeed();
    for (const rq of active) {
      rq.left -= speed;
      const r = Math.random();
      // BALANSRUNDAN: lika många genombrott och bakslag per projekt även när projektet är längre (gamla partier: langre = 1)
      const langre = Math.max(1, rq.total / tierDays(rq.tier - 1));
      if (rq.left > 2 && r < 0.004 / langre) {
        rq.left = Math.max(1, rq.left * 0.4);
        toast(`\u{1F4A1} GENOMBROTT I LABBET: ${rq.name.toUpperCase()} BLIR KLAR MYCKET TIDIGARE`, 'amber', 7000);
        logEvent(`\u{1F4A1} GENOMBROTT: ${rq.name.toUpperCase()}`, { mine: true });
      } else if (r > 1 - 0.003 / langre) {
        rq.left += Math.round(rq.total * 0.2);
        toast(`\u{1F9EA} BAKSLAG I LABBET: ${rq.name.toUpperCase()} DRÖJER ${Math.round(rq.total * 0.2)} DAGAR TILL`, 'red', 7000);
      }
    }
    for (const rq of active) {
      if (rq.left > 0) continue;
      s.researchQueue.splice(s.researchQueue.indexOf(rq), 1);
      s.nation.research[rq.branch] = Math.max(s.nation.research[rq.branch] || 0, rq.tier);
      recomputeNation();
      researchRelief(rq.branch, rq.tier);   // V5.24: oro, trygghet m.m. lugnar landet direkt
      toast(`\u{1F52C} FORSKNING KLAR: ${rq.name.toUpperCase()}`, 'amber', 5000);
      if (Math.random() < 0.5) newsFor('research', { val: rq.name });   // V5.20
      if (rq.unlock === 'nuke') toast('\u{2622}\u{FE0F} KÄRNVAPEN UPPLÅST — NY KNAPP VID RÄTTFÄRDIGAT KRIG', 'red', 7000);
    }
    renderBuildCorner();
  }

  // V5: utvecklingsbyggen (infrastruktur / stadsnivå) färdigställs. V5.17: ingen gräns
  // för hur många — varje land och slag bygger sitt första steg samtidigt som de andra.
  if (s.devQueue?.length) {
    const busy = new Set();
    const done = [];
    for (const b of [...s.devQueue]) {
      const chain = b.cid + ':' + b.kind;
      if (busy.has(chain)) continue;
      busy.add(chain);
      if (--b.left > 0) continue;
      s.devQueue.splice(s.devQueue.indexOf(b), 1);
      raiseDev(worldCtx().world, b.cid, b.kind, DEV_STEP);
      done.push(b);
    }
    if (done.length) {
      recomputeNation();
      for (const b of done.slice(0, 3)) {
        const lvl = devOf(worldCtx().world, b.cid)[b.kind];
        toast(`${DEV_KINDS[b.kind].icon} ${DEV_KINDS[b.kind].name} I ${cname(b.cid)} \u{2192} NIVÅ ${lvl} (${devLabel(lvl)})`, 'amber', 6000);
        logEvent(`${DEV_KINDS[b.kind].icon} ${cname(b.cid)}: ${DEV_KINDS[b.kind].name} NIVÅ ${lvl}`, { mine: true });
      }
      if (done.length > 3) toast(`\u{1F6A7} ${done.length - 3} UTBYGGNADER TILL ÄR KLARA I DAG`, 'amber', 6000);
      if (state.infraLayer) refreshInfraLayer();
      if (selectedCountry && done.some((b) => b.cid === selectedCountry.id)) refreshInfoPanel();
    }
    renderBuildCorner();
  }

  // V5: modifierarna omprövas varje dag mot landets faktiska läge
  tickModifiersNow();

  // Skyddsnät: skulle händelserutan försvinna utan att ett val gjordes sitter
  // pendingEvent kvar och INGA fler händelser skulle komma resten av partiet.
  // Går rutan inte att se längre släpper vi flaggan.
  if (state.pendingEvent && !$('#eventovl').classList.contains('show')) state.pendingEvent = null;

  // V5: händelser, men bara om något i landets läge faktiskt matchar en händelse.
  // V5.15: avståndet lottas (nextEventGap) — ibland flera i rad, ibland en lång
  // tystnad — och en följdhändelse vars dag har kommit hoppar före kön.
  const due = !state.pendingEvent && (s.eventQueue || []).some((q) => q.day <= s.clock.day);
  if (!state.pendingEvent && (--s.nextEvent <= 0 || due)) {
    if (s.nextEvent <= 0) s.nextEvent = Math.round(nextEventGap() / EVENT_RATE);   // 5.40: hälften så många
    maybeFireEvent();
  }

  // försörjningskontroll varje dag
  supplyTick();
  if (state.polLayer && s.clock.day % 10 === 0) refreshPolLayer();   // 5.39 ideologi- och demokratikartan följer världen

  // ländernas stående arméer växer med tiden
  if (s.clock.day % 20 === 0) {
    for (let i = 0; i < 3; i++) {
      const c = globe.countries[Math.floor(Math.random() * globe.countries.length)];
      if (!c || s.claims[c.id]) continue;
      const ca = countryArmy(c.id);
      if (ca.units.length < armyCap(c.id)) ca.units.push(mkUnit(Math.random() < 0.3 ? 'TANK' : 'INF', 1));
    }
  }

  // AI-världen körs lokalt i solo; i multiplayer sköter TV:n den
  if (state.mode === 'solo' && s.clock.day % 4 === 0) aiWorldTick();
  spaceDay();   // V5.33 RYMDEN: resorna, utposterna, de främmande och avkastningen från månen och Mars
  noteFiscalDay(money0);   // V5.24: överskott eller underskott — avgör om skulden växer
}

// ---------- V5.33 RYMDEN (space.js, space-ui.js) ----------
// Månen och Mars är egna klot med riktiga territorier. Rymdforskningen öppnar dem (nivå V månen, nivå VII Mars).
function spaceCtx() {
  const s = state.solo;
  return {
    s, day: s.clock.day, mpd: moneyPerDay(), research: s.nation?.research || {},
    hasUnlock: (k) => hasUnlock(s.nation, k), canAfford, money,
    toast, news: (t) => logEvent(t, { mine: true }), autoResolve, myBoost: spaceBoost(),
    // 1.6 relikerna: hela samlingen låser upp DEN GYLLENE GLANSEN (i alla partier)
    onRelic: (r, n) => { if (n >= RELICS.length) { markRelicsDone(); renderColorPick(); } },
  };
}
// stridsbonusen i rymden: samma som på jorden, och de sena rymdnivåerna ger mer (asteroidindustrin, interplanetär nation)
function spaceBoost() {
  const b = battleBoost();
  const lvl = state.solo?.nation?.research?.space || 0;
  const extra = lvl >= 9 ? 2 : lvl >= 8 ? 1 : 0;
  if (extra) for (const T of UNIT_ORDER) b[T] = (b[T] || 0) + extra;
  return b;
}
function spaceDay() {
  const s = state.solo;
  if (!s?.space) return;
  tickSpace(spaceCtx());
  if (spaceIsOpen()) refreshSpace();
}
// en strid i rymden: taktisk (BattleA på månens eller Mars slagfält, mot de främmandes egna förband) eller snabb
function fightSpace(setup, tactic, done) {
  const A = ALIENS[setup.alien];
  const boost = spaceBoost();
  if (!tactic) {
    const r = autoResolve(setup.atk, setup.def, boost, setup.defBoost);
    done({ winner: r.winner, survivors: r.survivorsA, defSurvivors: r.survivorsD, auto: true });
    return;
  }
  setEnemySkin({ tile: (t, f) => alienTile(setup.alien, t, f), big: (t, f) => alienBig(setup.alien, t, f) });
  $('#battle').classList.add('show');
  $('#btitle').textContent = `${SPACE_BODIES[setup.key].icon} ${setup.landing ? 'LANDNINGEN' : 'ANFALLET'} • ${setup.name.toUpperCase()} • ${A.name}`;
  show($('#bEndTurn'), true);
  show($('#bSelAll'), false);
  show($('#bRetreat'), true);
  state.battle = new BattleA({
    canvas: $('#bcanvas'), klinchCanvas: $('#kcanvas'), klinchEl: $('#klinch'),
    biome: setup.biome, mapId: setup.mapId, atk: setup.atk, def: setup.def, seed: setup.seed,
    atkBoost: boost, defBoost: setup.defBoost, enemyNames: A.unitNames,
    faction: state.solo.faction,
    setStatus: (t) => { $('#bstatus').textContent = t; },
    setTerrain: (t) => renderTerrBadge(t, setup.biome),
    onEnd: (result) => {
      state.battle?.destroy?.();
      state.battle = null;
      $('#battle').classList.remove('show');
      $('#klinch').style.display = 'none';
      $('#terrbadge').style.display = 'none';
      setEnemySkin(null);
      done(result);
    },
  });
  if (state.battle.mapName) $('#btitle').textContent += ` • ${state.battle.mapName}`;
}
// de besegrade arternas faktion (factions.js, alien: true) — byts i rymdpanelen
function setAlienSkin(fid) {
  const art = FACTIONS[fid]?.art;
  setOwnSkin(art ? { tile: (t, f) => alienTile(art, t, f), big: (t, f) => alienBig(art, t, f) } : null);
}
function takeAlienFaction(fid) {
  const s = state.solo, f = FACTIONS[fid];
  if (!f || !spaceState(s).unlocked.includes(fid)) return;
  s.faction = fid;
  s.factionMods = { ...f.mods };
  applyFaction(f);
  setAlienSkin(fid);
  recomputeNation();
  renderResbar();
  toast(`${f.icon} ${f.name} — DIN ARMÉ BYGGS NU AV DERAS TEKNIK`, 'amber', 8000);
}
initSpaceUI({
  s: () => state.solo,
  ctx: spaceCtx,
  money,
  toast,
  news: (t) => logEvent(t, { mine: true }),
  myColor: soloColor,
  renderRes: renderResbar,
  hasTanks: () => (state.solo?.nation?.research?.tanks || 0) >= 1,
  setEarthSleeping: (on) => { if (!SERVER) { globe.sleeping = on; if (!on) globe.sceneDirty = true; } },
  fight: fightSpace,
  setFaction: takeAlienFaction,
});
updateNewBadge();   // 1.6: «NYTT» på 🚀 tills Venus har öppnats
$('#spacebtn').addEventListener('click', () => {
  if (!state.solo?.nation) { toast('STARTA ETT PARTI FÖRST', 'red'); return; }
  openSpace();
});

// ---------- V5: MODIFIERARE & HÄNDELSER ----------
// Villkorsobjektet som både modifierare och händelser läser. Allt en händelse
// behöver veta om landets läge finns här — inget annat.
function eventCtx() {
  const s = state.solo;
  const st = {};
  for (const [k, v] of Object.entries(s.stats || {})) st[k] = v.total;
  const ind = myIndicators() || {};
  const rt = hasIndicatorData() && s.nation ? bankRating() : null;
  const ex = extremeLaws();
  return {
    st, day: s.clock?.day || 0,
    money: s.res?.money || 0, pp: s.res?.pp || 0, rp: s.res?.rp || 0, man: s.res?.man || 0,
    ideo: s.nation?.ideology, doc: s.nation?.doctrine,
    harmony: ideologyHarmony(s.nation),
    law: (cat) => s.nation?.laws?.[cat],
    is: (cat, ...ids) => ids.includes(s.nation?.laws?.[cat]),
    atWar: Object.values(s.wars || {}).some((w) => w.status === 'ready') || !!state.battle,
    wars: Object.keys(s.wars || {}).length,
    claims: Object.keys(s.claims || {}).length,
    puppets: Object.values(s.claims || {}).filter((c) => c.puppet).length,
    allies: (s.allies || []).length,
    res: (branch) => s.nation?.research?.[branch] || 0,
    mod: (id) => !!s.mods?.[id],
    // V5.6: rikets verkliga statistik (statistics.js) — tom innan datat laddats
    ind,
    // V5.8: står du i ett kallt krig, och hur många revolutioner har skett i år?
    coldWar: coldWarsOf(s.coldWars, s.home).length > 0,
    worldRevolutions: recentRevolutions(s, s.clock?.day || 0),
    // V5.16 VERKLIGHETEN: missnöje, lagändringar, underskott, bank, invandring, demokrati
    griev: grievTotal(s.griev),
    grievOf: (k) => s.griev?.[k] || 0,
    cut: (...cats) => recentChange(cats, -1),
    raised: (...cats) => recentChange(cats, 1),
    changed: (...cats) => recentChange(cats, 0),
    deficit: (s.res?.money || 0) < 0,
    spend: spendable(),
    debt: hasIndicatorData() && s.bank ? debtPct() : (ind.debt ?? 0),
    rating: rt ? RATINGS[rt.idx].id : 'BBB', ratingIdx: rt ? rt.idx : 3,
    migRate: ind.pop ? (ind.netmig || 0) / ind.pop * 100 : 0,
    demo: ind.demo ?? 5,
    trend: (id) => trendOf(id, ind),
    // V5.17 YTTERLIGHETER: utopier som spricker och brutala lagar
    utopias: ex.utopia.length,
    utopiaCrack: ex.utopia.reduce((a, u) => Math.max(a, u.f), 0),
    utopiaAge: ex.utopia.reduce((a, u) => Math.max(a, u.age), 0),
    brutals: ex.brutal.length,
    brutalAge: ex.brutal.length ? Math.min(...ex.brutal.map((b) => b.age)) : 0,
    shame: ex.brutal.reduce((a, b) => a + (b.o.shame || 6), 0),
    // V5.18 LAG OCH ORDNING: brottsligheten nu delat med den vid start (1 = som förut)
    crimeRise: crimeRise(ind),
    // V5.20 MEDIERNA
    media: mediaCtx(),
    myn: agencyCtx(),   // V5.21
    idn: idnCtx(),      // V5.22
    sent: sentEventCtx(),   // STRAFFEN
    min: ministerCtx(s.nation, s.clock?.day || 0),   // V5.28 KABINETTET
    fam: familyCtx(s.family),   // 5.35 FAMILJEN
    bud: polEventCtx(),   // STATISTIKEN V4: budgetens och forskningens politik (policy.js)
    soc: socialEvCtx(),   // SOCIALA MEDIER
    poll: state.solo.poll?.gov ?? 50,   // V5.22: regeringens stöd i opinionen
  };
}

// Modifierarna omprövas varje dag: tilldelade kommer och går med läget,
// tillfälliga tickar ut, och trenden (går det uppåt eller nedåt?) mäts.
function tickModifiersNow() {
  const s = state.solo;
  s.mods ||= {};
  const day = s.clock.day;
  const { added, removed, expired } = tickModifiers(s.mods, eventCtx(), day);
  const trend = tickTrend(s, s.stats, day);
  if (trend && !s.mods[trend]) {
    revokeMod(s.mods, trend === 'boom' ? 'downturn' : 'boom');
    grantMod(s.mods, trend, day);
    added.push({ id: trend, ...MODIFIERS[trend] });
  }
  if (!added.length && !removed.length && !expired.length) return;
  for (const m of added) announceMod(m, 'ny');
  for (const m of removed) {
    toast(`\u{2705} ${m.icon} ${m.name} ÄR BORTA — DU HAR RÄTTAT TILL DET`, 'amber', 7000);
    logEvent(`\u{2705} ${m.icon} ${m.name} UPPHÖRDE`, { mine: true });
  }
  for (const m of expired) {
    toast(`${m.icon} ${m.name} HAR KLINGAT AV`, '', 5000);
  }
  recomputeNation();
  if ($('#nation').classList.contains('show')) renderNationTab();
}

function announceMod(m, why) {
  const cls = m.tone === 'good' ? 'amber' : m.tone === 'bad' ? 'red' : '';
  const tag = m.kind === 'assigned' ? 'TILLDELAD' : m.kind === 'perm' ? 'PERMANENT' : 'TILLFÄLLIG';
  toast(`${m.icon} ${tag}: ${m.name}`, cls, 9000);
  logEvent(`${m.icon} ${m.name} (${tag})`, { mine: true });
  // Bär modifieraren åtgärder får spelaren välja direkt — men bara en ruta i
  // taget och inte oftare än varje halvminut. Slår flera tillstånd till
  // samtidigt vore det outhärdligt att klicka bort dem en och en; de ligger
  // kvar i MODIFIERARE-fliken och går att ta upp när man vill.
  if (!m.actions?.length) return;
  const now = performance.now();
  if (now - (state.lastModDialog || 0) < 30000) return;
  state.lastModDialog = now;
  setTimeout(() => openModActions(m.id), 900);
}

// En tilldelad modifierare kan bära 1–2 åtgärder. Oftast finns bara ett sätt
// att komma åt problemet — ibland två, och då får du välja.
function openModActions(id) {
  const def = MODIFIERS[id];
  if (!def?.actions?.length || state.pendingEvent) return;
  // aldrig två rutor ovanpå varandra — en händelse eller en annan modifierare
  // som redan ligger uppe måste bli klar först
  if ($('#eventovl').classList.contains('show') || $('#modovl').classList.contains('show')) return;
  const s = state.solo;
  $('#modicon').textContent = def.icon;
  $('#modtitle').textContent = def.name;
  $('#modtext').textContent = def.desc || '';
  $('#modfix').innerHTML = def.fix ? `\u{1F527} SÅ BLIR DU AV MED DEN: ${def.fix}` : '';
  const box = $('#modchoices');
  box.innerHTML = '';
  const c = eventCtx();
  for (const a of def.actions) {
    const btn = document.createElement('button');
    btn.className = 'evchoice';
    const cant = affordable(a, c);
    btn.innerHTML = `${a.text}${effectHtml(a)}${a.tip ? `<span class="etip">${a.tip}</span>` : ''}`
      + (cant ? `<span class="efx en">\u{1F512} ${cant}</span>` : '');
    if (cant) btn.disabled = true;
    btn.addEventListener('click', () => {
      if (affordable(a, eventCtx())) { warn('DU HAR INTE RÅD'); return; }
      applyChoice(a);
      overlay('#modovl', false);
      toast(`${def.icon} ${a.text}`, 'amber', 6000);
    });
    box.appendChild(btn);
  }
  const skip = document.createElement('button');
  skip.className = 'evchoice';
  skip.innerHTML = 'INTE NU<span class="etip">Du kan ta upp den igen från NATION-fliken.</span>';
  skip.addEventListener('click', () => overlay('#modovl', false));
  box.appendChild(skip);
  overlay('#modovl', true);
}

// ---------- HÄNDELSER ----------
function maybeFireEvent() {
  const s = state.solo;
  if (state.battle || state.pendingEvent) return;
  const c = eventCtx();
  // V5.15: följdhändelser (kedjor) går före lottningen när deras dag har kommit
  // En följd ärver namnen (grannland, stad …) från händelsen som startade den.
  let ev = null, vars = null, queued = false;
  const qi = (s.eventQueue || []).findIndex((q) => q.day <= c.day);
  if (qi >= 0) {
    const q = s.eventQueue.splice(qi, 1)[0];
    ev = EVENT_BY_ID[q.id] || null;
    vars = q.vars || null;
    queued = !!ev;
  }
  // 5.39 TAKTEN: följder av dina val och reaktioner på din politik kommer alltid; de vardagliga bara när grinden är öppen
  if (!ev) {
    const open = flavorOk();
    ev = pickEvent(c, s.seenEvents || {}, { reactOnly: !open, blocked: repeatBlocked });
    if (!ev) { if (!open) s.nextEvent = Math.min(s.nextEvent, 3 + Math.floor(Math.random() * 5)); return; }
    if (isFlavor(ev)) state.flavorPass = true;
  }
  (s.seenEvents ||= {})[ev.id] = c.day;
  openEventDialog({ ...eventInstance(ev, vars), queued });
}

// V5.15: rikets dagsinkomst ungefär — händelsernas belopp följer den
function moneyPerDay() {
  const s = state.solo;
  let m = 10 + (s.stats?.income?.raw ?? 0) * 0.3;
  for (const cid of Object.keys(s.claims || {})) m += Math.max(0, countryYield(cid));   // V5.23
  return Math.max(10, m);
}

// V5.15: vad platshållarna i en händelse blir just nu
function eventVars() {
  const s = state.solo;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const name = (cid) => globe.getCountry(cid)?.name || '?';
  const owned = Object.keys(s.claims || {});
  if (!owned.length) owned.push(s.home);
  const foreign = globe.countries.map((x) => x.id).filter((id) => !s.claims?.[id] && id !== s.home);
  const near = new Set();
  for (const cid of owned) for (const n of globe.neighbors?.[cid] || []) if (!s.claims?.[n] && n !== s.home && globe.getCountry(n)) near.add(n);
  const granne = pick(near.size ? [...near] : foreign);
  const far = foreign.filter((id) => id !== granne);
  const cities = owned.flatMap((cid) => (state.cities[cid] || []).map((x) => x.n)).filter(Boolean);
  const cap = (state.cities[s.home] || []).find((x) => x.c)?.n || cities[0] || realmName();
  return {
    rike: realmName() || name(s.home), granne: name(granne), land: name(pick(far.length ? far : foreign)),
    stad: pick(cities.length ? cities : [cap]), huvudstad: cap,
  };
}

// V5.15: en händelse som den ser ut DEN HÄR gången — platshållarna ifyllda och
// pengarna skalade efter rikets ekonomi (plus lite slump), så samma händelse
// aldrig blir exakt likadan två gånger. Originalet i EVENTS rörs inte.
function eventInstance(ev, vars = null) {
  const v = { ...eventVars(), ...(vars || {}) };
  // V5.16: händelsens slag av missnöje och {lag} = lagen som senast ändrats av det
  // slaget. En kedjehändelse ärver båda från händelsen som startade kedjan.
  v.kind = ev.kind || v.kind || null;
  if (!v.lagcat) {
    const e = lastLawChange(v.kind);
    if (e) { v.lagcat = e.cat; v.lag = LAW_SV[e.cat]; } else v.lag = 'den nya lagen';
  }
  // V5.17: {utopi}/{utopilag} = den mest spruckna utopin, {brutal}/{brutallag} = den senaste brutala lagen
  if (!v.utopicat || !v.brutalcat) {
    const ex = extremeLaws();
    const u = ex.utopia[0], b = ex.brutal[0];
    if (!v.utopicat && u) { v.utopicat = u.cat; v.utopi = u.o.name; v.utopilag = LAW_SV[u.cat]; }
    if (!v.brutalcat && b) { v.brutalcat = b.cat; v.brutal = b.o.name; v.brutallag = LAW_SV[b.cat]; }
    v.utopi ||= 'utopin'; v.utopilag ||= 'den nya lagen';
    v.brutal ||= 'den hårda lagen'; v.brutallag ||= 'den nya lagen';
  }
  // V5.20: {kanal} = den största kritiska kanalen (annars den största), {ps} = public service
  if (!v.kanalId && !v.ps) Object.assign(v, mediaEventVars());
  // V5.21: {myndighet} = myndigheten av händelsens slag (ev.myn), {slag} = vad den sysslar med
  if (ev.myn && !v.mynId) Object.assign(v, agencyEventVars(ev.myn));
  if (ev.min && !v.minId) Object.assign(v, minEventVars(ev.min));   // V5.28: {minister} {fornamn} {post} {kopare}
  if (ev.fam && !v.famId) Object.assign(v, famEventVars(ev.fam, !ev.min));   // 5.35: {partner} {barn} … (+ {han} = familjemedlemmen)
  if (!v.flagga) Object.assign(v, idnEventVars());   // V5.22: {flagga} {monument} {orden} {ambassadland} {sang} {valuta}
  if (!v.hashtag) {   // SOCIALA MEDIER: {plattform} {influencer} {hashtag}
    const sv = socialEventVars(socialStateMain(), ev, socialCtx());
    if (ev.min || v.minId || ev.fam || v.famId) { delete sv.han; delete sv.hans; delete sv.honom; }   // V5.32: {han} = ministern i första hand (5.35: eller familjen)
    Object.assign(v, sv);
  }
  const f = Math.max(1, Math.sqrt(moneyPerDay() / 80)) * (0.8 + Math.random() * 0.45);
  const jit = () => 0.8 + Math.random() * 0.45;
  const scale = (o) => {
    if (!o) return o;
    const out = { ...o };
    if (out.money) out.money = Math.max(1, Math.round(out.money * f / 10) * 10);
    for (const k of ['pp', 'rp', 'man']) if (out[k]) out[k] = Math.max(1, Math.round(out[k] * jit()));
    return out;
  };
  const fill = (t) => fillText(t, v);
  const outcome = (o) => o && { ...o, text: fill(o.text), res: scale(o.res), vars: v, kind: v.kind };
  return {
    ...ev, title: fill(ev.title), text: fill(ev.text),
    choices: ev.choices.map((ch) => ({
      ...ch, text: fill(ch.text), tip: fill(ch.tip), cost: scale(ch.cost), res: scale(ch.res), vars: v, kind: v.kind,
      risk: ch.risk && { chance: ch.risk.chance, win: outcome(ch.risk.win), lose: outcome(ch.risk.lose) },
    })),
  };
}

function effectHtml(ch) {
  const bits = [];
  const cost = ch.cost || {};
  if (cost.money) bits.push(`<span class="ec">-${money(cost.money)}</span>`);
  if (cost.pp) bits.push(`<span class="ec">-${cost.pp} \u{2696}\u{FE0F}</span>`);
  if (cost.rp) bits.push(`<span class="ec">-${cost.rp} \u{1F52C}</span>`);
  if (cost.man) bits.push(`<span class="ec">-${people(cost.man)} \u{1FA96}</span>`);
  const res = ch.res || {};
  if (res.money) bits.push(`<span class="ep">+${money(res.money)}</span>`);
  if (res.pp) bits.push(`<span class="ep">+${res.pp} \u{2696}\u{FE0F}</span>`);
  if (res.rp) bits.push(`<span class="ep">+${res.rp} \u{1F52C}</span>`);
  if (res.man) bits.push(`<span class="ep">+${people(res.man)} \u{1FA96}</span>`);
  for (const [grp, tag] of [['temp', ' (TILLF.)'], ['perm', ' (PERM.)']]) {
    for (const [k, v] of Object.entries(ch[grp] || {})) {
      const good = statGoodness(k, v) > 0;
      bits.push(`<span class="${good ? 'ep' : 'en'}">${v > 0 ? '+' : ''}${v} ${STATS[k].name.toUpperCase()}${tag}</span>`);
    }
  }
  if (ch.mod) bits.push(`<span class="${MODIFIERS[ch.mod]?.tone === 'good' ? 'ep' : 'en'}">${MODIFIERS[ch.mod]?.icon} ${MODIFIERS[ch.mod]?.name}</span>`);
  if (ch.unmod) bits.push(`<span class="ep">\u{2713} ${MODIFIERS[ch.unmod]?.name} FÖRSVINNER</span>`);
  if (ch.rel) bits.push(`<span class="${ch.rel > 0 ? 'ep' : 'en'}">${ch.rel > 0 ? '+' : ''}${ch.rel} RELATION MED VÄRLDEN</span>`);
  if (ch.law) bits.push(`<span class="ec">\u{1F4DC} LAGEN ÄNDRAS</span>`);
  // V5.16: lagen tillbaka, missnöjet och chocker i statistiken
  if (ch.undo) {
    const cat = undoCat(ch);
    if (cat && LAW_SV[cat]) bits.push(`<span class="ec">\u{21A9}\u{FE0F} ${LAW_SV[cat].toUpperCase()} ÅTERSTÄLLS</span>`);
  }
  if (ch.griev) bits.push(`<span class="${ch.griev < 0 ? 'ep' : 'en'}">${ch.griev > 0 ? '+' : ''}${ch.griev} MISSNÖJE${ch.kind && GRIEV_KINDS[ch.kind] ? ' (' + GRIEV_KINDS[ch.kind].name + ')' : ''}</span>`);
  for (const [k, v] of Object.entries(ch.ind || {})) {
    const d = IND[k === 'demo' ? 'demo' : k];
    if (!d) continue;
    const good = d.better === 'high' ? v > 0 : d.better === 'low' ? v < 0 : null;
    const unit = { pp: ' %-ENH.', '%': ' %', pts: '', yrs: ' ÅR' }[SHOCKS[k]?.unit] ?? '';
    bits.push(`<span class="${good == null ? 'ec' : good ? 'ep' : 'en'}">\u{1F4CA} ${d.name.toUpperCase()} ${v > 0 ? '+' : ''}${fmtNum(v)}${unit}</span>`);
  }
  bits.push(...mediaEffectBits(ch));   // V5.20
  bits.push(...agencyEffectBits(ch));  // V5.21
  bits.push(...sentEffectBits(ch));    // STRAFFEN
  bits.push(...minEffectBits(ch));     // V5.28 KABINETTET
  bits.push(...famEffectBits(ch));     // 5.35 FAMILJEN
  bits.push(...socialEffectBits(ch).map(([c, t]) => `<span class="${c}">${escHtml(t)}</span>`));   // SOCIALA MEDIER
  // V5.15: chansval (egen rad) och följder
  if (ch.next) bits.push('<span class="enext">\u{23F3} DET HÄR KAN FÅ FÖLJDER…</span>');
  let risk = '';
  if (ch.risk) {
    const inner = (o) => effectHtml(o).replace(/^<span class="efx">|<\/span>$/g, '') || 'INGET';
    risk = `<span class="erisk">\u{1F3B2} ${Math.round(ch.risk.chance * 100)} % CHANS: ${inner(ch.risk.win)}`
      + ` &nbsp;/&nbsp; ANNARS: ${inner(ch.risk.lose)}</span>`;
  }
  return bits.length || risk ? `<span class="efx">${bits.join(' &nbsp;\u{00B7}&nbsp; ')}${risk}</span>` : '';
}

// ---------- 5.39 TAKTEN (Carl 12-20: «Allt för många event händer nu … så att bara max 3 kan hända varje minut,
// men helst 1 varje minut (som inte har koppling till din politik eller agerande)») ----------
// De vardagliga händelserna (allt som inte är en reaktion på din politik, en följd av ett val du gjort eller en kedja)
// räknas i speltid i verkliga millisekunder (state.playMs, paus räknas inte). Högst FLAVOR_MAX på en minut, och efter
// den första bara med chansen FLAVOR_EXTRA, så det blir oftast en i minuten.
const FLAVOR_WINDOW = 60000, FLAVOR_MAX = 3, FLAVOR_EXTRA = 0.07;   // 5.42: 0,1 → 0,07 (30 % färre)
const isFlavor = (ev) => !(ev?.react || ev?.chain || ev?.queued);
// ---------- 5.40 HÄLFTEN SÅ MÅNGA OCH 30–40 MINUTER MELLAN SAMMA HÄNDELSE (Carl 12-21: «sänk chansen att få en händelse
// (oavsett vilket eller kategori) med 50 %. Och om man har fått en händelse så ska man inte kunna få den händelsen igen
// på en spann av 30-40 minuter … för minister händelser och vardagliga händelser men inte händelser som man får av en
// specifik orsak, till exempel om din politik, ideologi, eller budget») ----------
// EVENT_RATE skalar alla vägar in: avståndet till nästa lottade händelse (s.nextEvent), ministrarnas och de ungas
// chans per dag, familjens krav och följdernas mellanrum (FALLOUT_GAP). Spärren räknas i sparad speltid
// (s.playMs, verkliga millisekunder utan paus): s.evFree[id] = när händelsen får komma igen.
// 5.42 (Carl 12-22: «gör event oavsett vilken kategori, att det är 30% lägre chans att få dem»): EVENT_CUT 0,7 på allt.
const EVENT_CUT = 0.7;
const EVENT_RATE = 0.5 * EVENT_CUT, EV_REPEAT_MIN = 30 * 60000, EV_REPEAT_MAX = 40 * 60000;
// Orsakade händelser (reaktioner, kedjor, köade följder och händelser vars villkor läser din politik, ideologi,
// budget, lagar, straff, ytterligheter eller missnöje) spärras inte.
const CAUSE_PREFIX = /^(bu_|yt_|st_|st3_|rd_)/;
const CAUSE_WHEN = /c\.(cut|raised|changed|utopia|brutal|bud\b|bud\.|sent\b|sent\.|crimeRise|deficit|griev|shame|migRate|ideo\b|law\(|poll)/;
const causeCache = new Map();
function causeBased(ev) {
  if (!ev) return true;
  if (ev.react || ev.chain || ev.queued) return true;
  const id = ev.id || '';
  if (causeCache.has(id)) return causeCache.get(id);
  let v = CAUSE_PREFIX.test(id);
  if (!v && !ev.min && !ev.fam && !ev.fallout && !/^(min_|ung_|kon_|sab_|fam|mf_)/.test(id)) {
    try { v = CAUSE_WHEN.test(String(ev.when || '')); } catch { v = false; }
  }
  causeCache.set(id, v);
  return v;
}
function repeatBlocked(ev) {
  const s = state.solo;
  if (!s || causeBased(ev)) return false;
  const free = s.evFree?.[ev.id];
  return free != null && (s.playMs || 0) < free;
}
function markShown(ev) {
  const s = state.solo;
  if (!s || !ev?.id || causeBased(ev)) return;
  const now = s.playMs || 0;
  s.evFree ||= {};
  s.evFree[ev.id] = now + EV_REPEAT_MIN + Math.random() * (EV_REPEAT_MAX - EV_REPEAT_MIN);
  for (const [k, t] of Object.entries(s.evFree)) if (t < now) delete s.evFree[k];   // håll listan kort
}
// statsskickets val (regime-choices.js): samma val inte två gånger på 30 minuter
const recentVal = (t) => (state.solo?.valFree?.[t] || 0) > (state.solo?.playMs || 0);
const markVal = (t) => { const s = state.solo; if (s) (s.valFree ||= {})[t] = (s.playMs || 0) + EV_REPEAT_MIN; };
function flavorOk() {
  const now = state.playMs || 0;
  state.flavorAt = (state.flavorAt || []).filter((t) => now - t < FLAVOR_WINDOW);
  if (state.flavorAt.length >= FLAVOR_MAX) return false;
  return !state.flavorAt.length || Math.random() < FLAVOR_EXTRA;
}
function openEventDialog(ev) {
  // 5.39 TAKTEN: en vardaglig händelse som inte redan gått genom grinden (familjen, andra vägar) prövas här
  if (isFlavor(ev)) {
    if (!state.flavorPass && !flavorOk()) return false;
    state.flavorPass = false;
    state.flavorAt = [...(state.flavorAt || []), state.playMs || 0];
  }
  markShown(ev);   // 5.40: samma händelse tidigast om 30–40 minuter
  // en händelse har företräde framför en modifierares åtgärdsruta
  overlay('#modovl', false);
  state.pendingEvent = ev;
  const wasPaused = state.solo.clock.paused;
  state.solo.clock.paused = true;            // världen väntar på ditt beslut
  $('#evicon').textContent = ev.icon;
  $('#evtitle').textContent = ev.title;
  $('#evtext').textContent = ev.text;
  const box = $('#evchoices');
  box.innerHTML = '';
  const c = eventCtx();
  // V5.28: val med demo: [lo, hi] syns bara när demokratiindexet ligger inom spannet
  // KABINETTET V2: val med ideo: [...] syns bara för de ideologierna (ministers.js ideoMatch)
  if (ev.choices.some((ch) => ch.demo || ch.ideo)) {
    ev = { ...ev, choices: ev.choices.filter((ch) => (!ch.demo || (c.demo >= ch.demo[0] && c.demo <= ch.demo[1])) && ideoMatch(ch.ideo, c.ideo)) };
    state.pendingEvent = ev;
  }
  // 5.39 STATSSKICKET STYR VALEN: val som inte går i ditt land göms, och ditt statsskick och din politik ger egna val
  try {
    ev = { ...ev, choices: shapeChoices(ev, { ...c, mpd: moneyPerDay() }, Math.random, { recent: recentVal, mark: markVal }) };
    state.pendingEvent = ev;
  } catch (e) { console.warn('shapeChoices', e); }
  // V5.22: går inget val att välja (tom kassa, ingen kredit) får staten ändå svara — med folkets missnöje som pris
  if (ev.choices.every((ch) => affordable(ch, c))) {
    ev = { ...ev, choices: [...ev.choices, { text: 'VI HAR INTE RÅD — STATEN GÖR INGENTING', tip: 'Kassan är tom. Folket märker det.', temp: { approval: -6, unrest: 6, stability: -3 }, griev: 5, kind: 'underskott' }] };
    state.pendingEvent = ev;
  }
  ev.choices.forEach((ch, i) => {
    const btn = document.createElement('button');
    btn.className = 'evchoice';
    const cant = affordable(ch, c);
    btn.innerHTML = `${i + 1}. ${ch.text}${effectHtml(ch)}${ch.tip ? `<span class="etip">${ch.tip}</span>` : ''}`
      + (cant ? `<span class="efx en">\u{1F512} ${cant}</span>` : '');
    if (cant) btn.disabled = true;
    btn.addEventListener('click', () => {
      const out = applyChoice(ch);
      const close = () => {
        state.pendingEvent = null;
        state.solo.clock.paused = wasPaused;
        overlay('#eventovl', false);
      };
      logEvent(`${ev.icon} ${ev.title} \u{2192} ${ch.text}`, { mine: true });
      if (/^min_(gaffe|bra)_/.test(ev.id) && ch.vars?.minister) newsFor(ev.id.startsWith('min_gaffe') ? 'minister_gaffe' : 'minister_praise', { minister: ch.vars.minister, post: ch.vars.post });   // V5.28
      else if (Math.random() < 0.55) newsFor(/katastrof|kat_/.test(ev.id) ? 'disaster' : 'event', { titel: ev.title });   // V5.20
      if (!out) {
        close();
        toast(`${ev.icon} ${ev.title}: ${ch.text}`, 'amber', 7000);
        return;
      }
      // V5.15: ett chansval — visa hur det gick i samma ruta innan den stängs
      logEvent(`\u{1F3B2} ${out.won ? 'LYCKADES' : 'MISSLYCKADES'}: ${out.o.text}`, { mine: true });
      $('#evtext').innerHTML = `<b style="color:${out.won ? '#4ae37a' : 'var(--red)'}">\u{1F3B2} ${out.won ? 'DET GICK VÄGEN!' : 'DET GICK INTE SOM DU TÄNKT…'}</b><br>`
        + escHtml(out.o.text) + effectHtml(out.o);
      box.innerHTML = '';
      const ok = document.createElement('button');
      ok.className = 'evchoice';
      ok.textContent = 'OK';
      ok.addEventListener('click', close);
      box.appendChild(ok);
    });
    box.appendChild(btn);
  });
  overlay('#eventovl', true);
  toast(`${ev.icon} HÄNDELSE: ${ev.title}`, 'amber', 6000);
}

// Verkställ ett val — från en händelse eller från en modifierares åtgärd.
function applyChoice(ch) {
  const s = state.solo;
  const cost = ch.cost || {};
  s.res.money -= cost.money || 0;   // V5.16: får gå under noll — banken lånar ut
  s.res.pp = Math.max(0, s.res.pp - (cost.pp || 0));
  s.res.rp = Math.max(0, s.res.rp - (cost.rp || 0));
  s.res.man = Math.max(0, s.res.man - (cost.man || 0));
  const res = ch.res || {};
  s.res.money += res.money || 0;
  s.res.pp += res.pp || 0;
  s.res.rp += res.rp || 0;
  s.res.man += res.man || 0;
  // tillfälliga effekter klingar av i tickDay; permanenta sitter kvar
  for (const [k, v] of Object.entries(ch.temp || {})) s.extra[k] = (s.extra[k] || 0) + v;
  for (const [k, v] of Object.entries(ch.perm || {})) (s.permMods ||= {})[k] = (s.permMods[k] || 0) + v;
  if (ch.mod) {
    // V5.6: en tilldelad modifierare från ett val sitter kvar i minst 90 dagar
    const def = grantMod(s.mods, ch.mod, s.clock.day, { hold: 90 });
    if (def) announceMod({ id: ch.mod, ...def }, 'val');
  }
  if (ch.unmod) revokeMod(s.mods, ch.unmod);
  if (ch.law) {
    const [cat, opt] = ch.law;
    // V5.6: en händelse får inte ge en lag som din ideologi förbjuder
    // (t.ex. militärjunta i en demokrati) — då står lagen kvar som den var
    const locked = lawLockedBy(s.nation, cat, opt);
    if (LAWS[cat]?.options.some((o) => o.id === opt) && !locked) {
      const was = s.nation.laws[cat];
      s.nation.laws[cat] = opt;
      noteLawChange(cat, was, opt);   // V5.16: folket reagerar på lagen, vem som än ändrade den
    } else if (locked) toast(`\u{1F512} ${LAWS[cat].name.toUpperCase()}: ${locked.toUpperCase()} — LAGEN STÅR KVAR`, '', 5000);
  }
  // V5.16: lagen tillbaka, missnöjet och chocker i statistiken
  if (ch.undo) {
    // V5.17: 'utopi'/'brutal' river den utopi eller brutala lag händelsen handlar om
    const cat = undoCat(ch);
    if (ch.undo === 'utopi' || ch.undo === 'brutal') undoExtreme(cat); else undoLaw(cat);
  }
  if (ch.griev) {
    const g = s.griev || {}, tot = grievTotal(g);
    if (ch.kind) addGriev(ch.kind, ch.griev);
    else if (ch.griev < 0 && tot > 0) for (const k of Object.keys(g)) addGriev(k, ch.griev * g[k] / tot);
    else addGriev(lastLawChange()?.kind || 'ekonomi', ch.griev);
  }
  for (const [k, v] of Object.entries(ch.ind || {})) applyShock(k, v);
  if (ch.rel) worldRelChange(ch.rel);   // V5.22: olika hårt mot olika länder, avtar mot ytterlägena
  applyMediaChoice(ch);   // V5.20: kanal / nykanal / fortroende
  applyAgencyChoice(ch);  // V5.21: mynBudget / mynChef / mynSkill / mynStang
  applyIdnChoice(ch);     // V5.22: stoltheten, flaggan, monumenten, passen
  applySentChoice(ch);    // STRAFFEN: straff: [brott, 'skarp' | 'mildra'] · V5.28: metod, radsla
  applyMinChoice(ch);     // V5.28 KABINETTET: minXp, minAvgang, minRen, minMuta, minHeder, minAvslojad
  applyFamChoice(ch);     // 5.35 FAMILJEN: famSpoil, famIn, famUt, famParty
  for (const t of applySocialChoice(socialStateMain(), ch, socialCtx())) toast(t, 'amber', 6000);   // SOCIALA MEDIER: soc, plattform, influencer, verktyg
  // V5.15: följdhändelse om 10–45 dagar (kanske — next kan innehålla null)
  const nx = rollNext(ch.next);
  if (nx) (s.eventQueue ||= []).push({ id: nx, day: s.clock.day + 10 + Math.floor(Math.random() * 36), vars: ch.vars || null });
  // V5.15: chansval — utfallet lottas nu och verkställs som ett eget val
  let out = null;
  if (ch.risk) {
    const won = Math.random() < ch.risk.chance;
    out = { won, o: won ? ch.risk.win : ch.risk.lose };
    applyChoice(out.o);
  }
  recomputeNation();
  renderResbar();
  if ($('#nation').classList.contains('show')) renderNationTab();
  return out;
}

// ---------- 5.39 IDEOLOGIKARTAN OCH DEMOKRATIKARTAN (Carl 12-20: «Lägg till ideologi karta, och demokrati karta») ----------
// Samma färglager som terrängen och infrastrukturen (globe.setTerrainColors), ett i taget. state.polLayer = 'ideo' | 'demo'.
const IDEO_MAP_COLORS = {
  liberalism: '#f2c94c', socialdemocracy: '#e0457b', conservatism: '#2f6fb3', democracy: '#56b4e9', socialism: '#d7301f',
  communism: '#9e0c0c', anarchism: '#6d6d6d', populism: '#ff8c1a', nationalism: '#7b3fa0', fascism: '#6b4a2b',
  natsoc: '#3a2f2f', imperialism: '#b5651d', theocracy: '#1f8a5b', monarchism: '#d4af37', greens: '#4caf50',
  libertarianism: '#e8e46a', technocracy: '#00a6a6', christdem: '#ff9f40', stratocracy: '#6b7a2e',
};
// vem styr landet: du, ett AI-imperium eller landet självt
function rulerOf(cid) {
  const s = state.solo;
  if (s?.home && (cid === s.home || (s.claims?.[cid] && !isSplit(cid)))) return { me: true, cid: s.home };
  const owner = worldCtx().world?.aiOwned?.[cid];
  return { me: false, cid: owner && owner !== cid ? owner : cid };
}
function countryIdeoId(cid) {
  const r = rulerOf(cid);
  return r.me ? state.solo.nation?.ideology : ideoOf(r.cid)?.ideology;
}
// demokratiindexet per land (samma som STATISTIK, cachat i computeIndicatorRows)
function demoMap() {
  const by = {};
  for (const r of computeIndicatorRows()) if (r.ind?.demo != null) by[r.key] = r.ind.demo;
  return by;
}
function countryDemo(cid, by = demoMap()) {
  const r = rulerOf(cid);
  if (r.me) return demoNow();
  return by[r.cid] ?? by[cid] ?? null;
}
function refreshPolLayer() {
  const kind = state.polLayer;
  if (!kind) return;
  const map = {}, count = {};
  if (kind === 'ideo') {
    for (const c of globe.countries) {
      const id = countryIdeoId(c.id);
      if (!id) continue;
      map[c.id] = IDEO_MAP_COLORS[id] || '#888888';
      count[id] = (count[id] || 0) + 1;
    }
  } else {
    const by = demoMap();
    for (const c of globe.countries) {
      const d = countryDemo(c.id, by);
      if (d == null) continue;
      const rg = regimeOf(d);
      map[c.id] = rg?.color || '#888888';
      if (rg) count[rg.id] = (count[rg.id] || 0) + 1;
    }
  }
  globe.setTerrainColors(map);
  globe.setShowTerrain(true);
  const lg = $('#pollegend');
  if (!lg) return;
  const mine = kind === 'ideo' ? state.solo?.nation?.ideology : regimeOf(demoNow())?.id;
  if (kind === 'ideo') {
    const ids = Object.keys(count).sort((a, b) => count[b] - count[a]);
    lg.innerHTML = '<div class="ilhead">\u{1F3DB}\u{FE0F} IDEOLOGIERNA I VÄRLDEN</div><div class="plgrid">'
      + ids.map((id) => `<span class="plchip${id === mine ? ' me' : ''}"><i style="background:${IDEO_MAP_COLORS[id] || '#888'}"></i>${IDEOLOGIES[id]?.icon || ''} ${escHtml((IDEOLOGIES[id]?.name || id).toUpperCase())} <b>${count[id]}</b></span>`).join('')
      + '</div><div class="plnote">DIKTATURER SAMARBETAR LÄTTARE MED VARANDRA</div>';
  } else {
    lg.innerHTML = '<div class="ilhead">\u{1F5F3}\u{FE0F} DEMOKRATIN I VÄRLDEN (DEMOKRATIINDEX 0–10)</div><div class="plgrid">'
      + [...REGIMES].reverse().filter((r) => count[r.id]).map((r) => `<span class="plchip${r.id === mine ? ' me' : ''}"><i style="background:${r.color}"></i>${Math.floor(r.min)}+ ${r.name} <b>${count[r.id]}</b></span>`).join('')
      + '</div>';
  }
}
function setPolLayer(kind) {
  state.polLayer = state.polLayer === kind ? null : kind;
  $('#tgIdeo')?.classList.toggle('on', state.polLayer === 'ideo');
  $('#tgDemo')?.classList.toggle('on', state.polLayer === 'demo');
  $('#pollegend')?.classList.toggle('show', !!state.polLayer);
  if (state.polLayer) {
    // ett färglager i taget: terrängen och infrastrukturen släcks
    state.infraLayer = false;
    $('#infralegend')?.classList.remove('show');
    $('#tgInfra')?.classList.remove('on');
    $('#tgTerrain')?.classList.remove('on');
    refreshPolLayer();
  } else globe.setShowTerrain(false);
  toast(state.polLayer === 'ideo' ? '\u{1F3DB}\u{FE0F} IDEOLOGIKARTAN PÅ' : state.polLayer === 'demo' ? '\u{1F5F3}\u{FE0F} DEMOKRATIKARTAN PÅ' : '\u{1F5FA}\u{FE0F} KARTLAGRET AV', '', 3000);
}
function clearPolLayer() {
  if (!state.polLayer) return;
  state.polLayer = null;
  $('#pollegend')?.classList.remove('show');
  $('#tgIdeo')?.classList.remove('on');
  $('#tgDemo')?.classList.remove('on');
}

// ---------- V5: INFRASTRUKTUR- OCH STADSNIVÅLAGRET PÅ KARTAN ----------
function refreshInfraLayer() {
  if (!state.infraLayer) return;
  const kind = state.infraKind || 'infra';
  globe.setTerrainColors(devColorMap(worldCtx().world, globe.countries, kind));
  globe.setShowTerrain(true);
  $('#ilkind').textContent = DEV_KINDS[kind].name;
  $('#ilswap').innerHTML = kind === 'infra' ? '\u{1F3D9}\u{FE0F} VISA STADSNIVÅ' : '\u{1F6A7} VISA INFRASTRUKTUR';
  const bar = $('#ilbar');
  bar.style.background = `linear-gradient(90deg, ${DEV_RAMP.map((r) => `${r.color} ${r.at}%`).join(', ')})`;
}

// Lägg utvecklingssteg i kön för ett land du äger. V5.17: inget tak på kön — så många
// steg du har råd med (varje steg byggs efter det förra i samma land och slag).
function devPlan(cid, kind, steps) {
  const s = state.solo;
  const lvl = devOf(worldCtx().world, cid)[kind] || 0;
  const already = (s.devQueue || []).filter((q) => q.cid === cid && q.kind === kind).length;
  const out = { steps: 0, money: 0, rp: 0, days: 0 };
  for (let i = 0; i < steps; i++) {
    const at = lvl + (already + i) * DEV_STEP;
    if (at >= DEV_MAX) break;
    const c = stepCost(at);
    out.steps++; out.money += devPris(c); out.rp += c.rp; out.days += c.days;
  }
  return out;
}
function queueDev(cid, kind, steps = 1) {
  const s = state.solo;
  const world = worldCtx().world;
  const lvl = devOf(world, cid)[kind] || 0;
  let done = 0, days = 0, why = null;
  for (let i = 0; i < steps; i++) {
    const already = (s.devQueue || []).filter((q) => q.cid === cid && q.kind === kind).length;
    const at = lvl + already * DEV_STEP;
    if (at >= DEV_MAX) { why = why || `${DEV_KINDS[kind].name} ÄR REDAN PÅ MAXNIVÅ`; break; }
    const cost = stepCost(at);
    cost.money = devPris(cost);
    if (!canAfford(cost.money)) { why = `KRÄVER ${money(cost.money)} — ${poorWhy(cost.money)}`; break; }
    if (s.res.rp < cost.rp) { why = `KRÄVER ${cost.rp} \u{1F52C} — DU HAR ${s.res.rp}`; break; }
    s.res.money -= cost.money;
    s.res.rp -= cost.rp;
    (s.devQueue ||= []).push({ cid, kind, left: cost.days, total: cost.days, pris: cost.money });
    done++; days += cost.days;
  }
  if (!done) { warn(why || 'GÅR INTE ATT BYGGA UT'); return; }
  renderResbar(); renderBuildCorner(); refreshInfoPanel();
  toast(`${DEV_KINDS[kind].icon} ${DEV_KINDS[kind].name} I ${cname(cid)}: ${done > 1 ? `${done} STEG (+${done * DEV_STEP})` : 'ETT STEG'} PÅBÖRJAT — KLART OM ${days} DAGAR`
    + (done < steps && why ? ` (${why})` : ''), 'amber', 7000);
}

// ---------- RIKSPLANEN: ett beslut för hela riket i stället för ett klick per stad ----------
// s.plan = { b: {byggnad: 1}, dev: {infra, tier}, egna: [cid] }. Det som står i planen byggs av sig självt i nya länder.
const PLAN_ETAPP = 5, PLAN_ANDEL = 0.2;   // en etapp = +5 nivåer · högst en femtedel av inkomsten går till att bygga ikapp nya länder
function riksplan() {
  const s = state.solo;
  s.plan ||= { b: {}, dev: { infra: 0, tier: 0 }, egna: [] };
  return s.plan;
}
const planLander = () => Object.keys(state.solo.claims || {}).filter((c) => !riksplan().egna.includes(c));
const planStader = () => { const egna = riksplan().egna; return allRealmCityKeys().filter((k) => !egna.includes(keyCid(k))); };
// PRISET FÖLJER RIKET (bara nya solopartier, s.planTakt): ett beslut för hela riket kostar ett antal dagsinkomster, fler ju
// mer som redan står i planen. En stad eller ett land för sig kostar sin andel. Äldre partier behåller grundpriserna.
const PLAN_DAG0 = 8, PLAN_DAG = 8, OVNING = 2.5;
const planTal = () => { const p = riksplan(); return Object.keys(p.b).length + (p.dev.infra + p.dev.tier) / PLAN_ETAPP; };
let planInkCache = null;
function planInkomst() {
  const s = state.solo;
  if (planInkCache?.s !== s || planInkCache.dag !== s.clock.day) {
    const y = buildingYield();
    planInkCache = { s, dag: s.clock.day, v: Math.max(10, moneyPerDay() + y.money - y.upkeep), stader: allRealmCityKeys().length };
  }
  return planInkCache;
}
const planBeslut = () => (PLAN_DAG0 + PLAN_DAG * planTal()) * planInkomst().v;   // vad ett beslut för hela riket kostar i dag
function husPris(bid) {
  const B = BUILDINGS[bid], s = state.solo;
  if (!s.planTakt) return B.money;
  const platser = B.perCountry || B.office ? Object.keys(s.claims).length * (B.perCountry || 1) : planInkomst().stader;
  return Math.max(B.money, Math.round(planBeslut() / Math.max(1, platser)));
}
function devPris(cost) {
  if (!state.solo.planTakt) return cost.money;
  return Math.max(cost.money, Math.round(planBeslut() / (Math.max(1, Object.keys(state.solo.claims).length) * PLAN_ETAPP / DEV_STEP)));
}
const forbandDagar = (b, grupp) => (state.solo.planTakt && grupp > 1 ? Math.round(b.days * OVNING) : b.days);   // en grupp övar ihop sig
// städerna som saknar byggnaden, och vad hela omgången kostar
function planByggPris(bid) {
  const keys = buildTargets('*', planStader(), bid);
  return { keys, n: keys.length, money: keys.length * husPris(bid) };
}
function planKoa(bid, keys, pris) {
  const s = state.solo, B = BUILDINGS[bid];
  for (const key of keys) {
    s.res.money -= pris;
    (s.buildQueue ||= []).push({ building: bid, cityKey: key, cityName: cityOfKey(key)?.n || '', name: `${B.icon} ${B.name}`, left: B.days, total: B.days, dest: keyCid(key), pris });
  }
}
function planBygg(bid) {
  const p = planByggPris(bid);
  if (p.n && !canAfford(p.money)) return null;
  planKoa(bid, p.keys, husPris(bid));
  riksplan().b[bid] = 1;
  return p;
}
// stegen som fattas för att varje land ska nå nivån
function planDevJobb(kind, niva) {
  const world = worldCtx().world, ko = {};
  for (const q of state.solo.devQueue || []) if (q.kind === kind) ko[q.cid] = (ko[q.cid] || 0) + 1;
  const jobb = [];
  for (const cid of planLander()) for (let at = (devOf(world, cid)[kind] || 0) + (ko[cid] || 0) * DEV_STEP; at < niva; at += DEV_STEP) jobb.push({ cid, ...stepCost(at) });
  return jobb;
}
function planDevPris(kind) {
  let niva = riksplan().dev[kind] || 0, jobb = [];
  while (niva < DEV_MAX && !jobb.length) { niva = Math.min(DEV_MAX, niva + PLAN_ETAPP); jobb = planDevJobb(kind, niva); }
  if (!jobb.length) return null;
  return { niva, jobb, lander: new Set(jobb.map((j) => j.cid)).size, money: jobb.reduce((a, j) => a + devPris(j), 0), rp: jobb.reduce((a, j) => a + j.rp, 0) };
}
function planDevKoa(kind, jobb, grund) {
  const s = state.solo;
  for (const j of jobb) { const pris = grund ? j.money : devPris(j); s.res.money -= pris; s.res.rp -= j.rp; (s.devQueue ||= []).push({ cid: j.cid, kind, left: j.days, total: j.days, pris }); }
}
function planDev(kind) {
  const p = planDevPris(kind);
  if (!p || !canAfford(p.money) || state.solo.res.rp < p.rp) return null;
  planDevKoa(kind, p.jobb);
  riksplan().dev[kind] = p.niva;
  return p;
}
// nya länder och städer byggs ikapp planen, var femte dag och bara för pengar som finns
function planIkapp() {
  const s = state.solo, plan = s.plan;
  if (!plan || s.clock.day % 5) return;
  // andelen sparas i plan.pott tills den räcker till nästa bygge, högst ett halvårs andel
  const andel = planInkomst().v * 5 * PLAN_ANDEL, pott = Math.min((plan.pott || 0) + andel, Math.max(andel * 36, 3000));
  const start = Math.min(Math.max(0, s.res.money), pott);
  let kvar = start;
  const own = ownedResources(), stader = Object.keys(plan.b).length ? planStader() : [];
  for (const bid of Object.keys(plan.b)) {
    const B = BUILDINGS[bid];
    if (!B || B.money > kvar || (B.needs || []).some((r) => !own.has(r))) continue;
    const keys = buildTargets('*', stader, bid).slice(0, Math.floor(kvar / B.money));
    kvar -= keys.length * B.money;
    planKoa(bid, keys, B.money);   // nya länder byggs ikapp till grundpriset
  }
  for (const kind of ['infra', 'tier']) {
    const ta = [];
    let rp = s.res.rp * PLAN_ANDEL;
    for (const j of planDevJobb(kind, plan.dev[kind] || 0)) { if (j.money > kvar || j.rp > rp) break; kvar -= j.money; rp -= j.rp; ta.push(j); }
    planDevKoa(kind, ta, true);
  }
  plan.pott = pott - (start - kvar);
}
// förbanden beställs i grupper som växer med riket: samma pris, manskap och byggtid per förband
function forbandGrupp() {
  const n = Object.keys(state.solo.claims || {}).length;
  return n >= 30 ? 12 : n >= 10 ? 8 : n >= 3 ? 4 : n >= 2 ? 2 : 1;
}

// ---------- byggkö-widgeten i hörnet ----------
// samlad progress-kö: byggen + forskning + krigsrättfärdiganden
function renderBuildCorner() {
  const s = state.solo;
  const el = $('#buildcorner');
  if (!s) { el.style.display = 'none'; return; }
  const row = (icon, name, left, total, active) => {
    const pct = active ? Math.round(((total - left) / total) * 100) : 0;
    const sub = active ? `${Math.max(0, left)} DAGAR KVAR` : `I KÖ (${total} DAGAR)`;
    return `<div style="margin-bottom:7px">
      <div style="font-size:8px">${icon} ${name}</div>
      <div class="pbar"><div class="pfill" style="width:${pct}%"></div></div>
      <div style="font-size:7px;color:var(--holo-dim)">${sub}</div>
    </div>`;
  };
  const rows = [];
  // V5.17: förbanden ett i taget, stadsbyggnaderna samtidigt och grupperade per sort
  (s.buildQueue || []).filter((b) => !b.building).forEach((b, i) => rows.push(row('\u{1F528}', b.name, b.left, b.total, i === 0)));
  const groups = {};
  for (const b of s.buildQueue || []) if (b.building) (groups[b.building] ||= []).push(b);
  for (const [bid, list] of Object.entries(groups)) {
    const B = BUILDINGS[bid];
    const lead = list.reduce((a, b) => (b.left < a.left ? b : a));
    rows.push(row('\u{1F528}', list.length > 1 ? `${B.icon} ${B.name} \u{00D7} ${list.length}` : `${lead.name} — ${(lead.cityName || '').toUpperCase()}`, lead.left, lead.total, true));
  }
  // V5.15: flera projekt pågår samtidigt och dagarna räknas med forskningstakten
  const resOn = activeResearch(), resSpeed = researchSpeed();
  (s.researchQueue || []).forEach((r) => rows.push(row('\u{1F52C}', r.name,
    Math.max(0, Math.ceil(r.left / resSpeed)), Math.ceil(r.total / resSpeed), resOn.includes(r))));
  // V5.17: en rad per land och slag (det första steget byggs, resten väntar)
  const chains = {};
  for (const d of s.devQueue || []) (chains[d.cid + ':' + d.kind] ||= []).push(d);
  for (const list of Object.values(chains)) {
    const d = list[0];
    rows.push(row(DEV_KINDS[d.kind].icon, `${DEV_KINDS[d.kind].name} — ${cname(d.cid)}${list.length > 1 ? ` (+${list.length - 1} STEG I KÖ)` : ''}`, d.left, d.total, true));
  }
  for (const [tid, w] of Object.entries(s.wars || {})) {
    if (w.status === 'justifying') rows.push(row('\u{2696}\u{FE0F}', `KRIG: ${cname(tid)}`, w.days, w.total || w.days, true));
  }
  if (!rows.length) { el.style.display = 'none'; state.bcHidden = false; return; }
  // stängd av spelaren? håll den stängd tills något NYTT läggs i kön
  if (rows.length > (state.bcRows || 0)) state.bcHidden = false;
  state.bcRows = rows.length;
  if (state.bcHidden) { el.style.display = 'none'; return; }
  const scroll = el.scrollTop; // panelen byggs om varje speldag — behåll skrollningen
  el.innerHTML = `<div class="ptitle">&#9654; PÅGÅR <button class="pclose" id="bcclose">&#10005;</button></div>${rows.join('')}`;
  $('#bcclose').addEventListener('click', () => { state.bcHidden = true; el.style.display = 'none'; });
  el.style.display = 'block';
  el.scrollTop = scroll;
}

// AI-världen lever: lagbyten, historiska riken som återuppstår, granninvasioner
const AI_COLORS = ['#7f5fa0', '#5f8fa0', '#a08f5f', '#5fa06f', '#a05f6f', '#8f6f4f'];

// AI-imperier får ALDRIG en färg som liknar en spelares (eller ett annat imperiums) —
// annars går det inte att se vems länder som är vems på globen
const AI_FALLBACK_COLORS = ['#7f5fa0', '#5f8fa0', '#a08f5f', '#5fa06f', '#8f6f4f', '#4f7f7f', '#6f5f8f', '#7f7f4f', '#5f6f8f', '#8f7f9f'];
function colorDist(a, b) {
  if (!a || !b || a[0] !== '#' || b[0] !== '#') return 999;
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]);
}
function distinctEmpireColor(want, world) {
  const taken = [
    ...(state.mode === 'solo' ? [soloColor()] : state.players.map((p) => p.color)),
    ...Object.values(world.aiEmpires || {}).map((e) => e.color),
  ].filter(Boolean);
  const ok = (c) => taken.every((t) => colorDist(c, t) > 110);
  if (ok(want)) return want;
  for (const c of AI_FALLBACK_COLORS) if (ok(c)) return c;
  return AI_FALLBACK_COLORS[Math.floor(Math.random() * AI_FALLBACK_COLORS.length)];
}

// Världskontext: solo kör AI-världen lokalt, TV:n kör den för hela rummet
function worldCtx() {
  if (state.mode === 'tv') {
    const blocked = new Set();
    for (const p of state.players) {
      for (const c of (p.claims || (p.home ? [p.home] : []))) blocked.add(c);
    }
    return { world: state.hostWorld, blocked };
  }
  // state.solo saknas innan hemlandet valts (och efter eliminering) — då finns ingen värld
  const s = state.solo;
  if (!s) return { world: state.aiWorldRemote || { aiOwned: {}, aiEmpires: {}, moving: [], aiWars: [], votes: [], leaders: {} }, blocked: new Set() };
  return { world: s, blocked: new Set([...Object.keys(s.claims || {}), s.home].filter(Boolean)) };
}

function ensureAiEmpire(world, coreId, hist) {
  let h = 7;
  for (const ch of String(coreId)) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return (world.aiEmpires[coreId] ||= {
    name: globe.getCountry(coreId)?.name || '?',
    color: distinctEmpireColor(hist?.color || AI_COLORS[Math.abs(h) % AI_COLORS.length], world),
    owned: [], empireId: null,
  });
}

function countryFree(cid, ctx) {
  const { world, blocked } = ctx;
  return !!globe.getCountry(cid) && !blocked.has(cid) && !world.aiOwned[cid]
    && !(world.aiEmpires[cid]?.owned.length);
}

function cname(cid) { return (globe.getCountry(cid)?.name || '?').toUpperCase(); }

function nearestCountryIds(c, n, ctx) {
  return globe.countries
    .filter((o) => o.id !== c.id && countryFree(o.id, ctx))
    .map((o) => ({ id: o.id, d: d3.geoDistance(c.centroid, o.centroid) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.id);
}

// AI-imperier vågar sig också på SPELARENS länder när de blivit starka nog.
// Då slår den stora krigsvarningen till så man hinner förbereda försvaret.
// Står landet under din kontroll? Lydstater räknas — de är dina, och en
// lydstat får aldrig gå i krig mot sin herre eller herrens allierade.
function underMyFlag(cid) {
  const s = state.solo;
  if (s?.claims?.[cid]) return true;
  return state.mode === 'tv' && state.players.some((p) => (p.claims || []).includes(cid));
}

function isPuppetOf(cid) { return !!state.solo?.claims?.[cid]?.puppet; }

// ---------- V5: AI:ns STRATEGISKA OMDÖME ----------
// Hur mycket kan imperiet faktiskt skicka? Kärnlandets armé plus en andel av
// garnisonerna i det de äger — samma tal som tickAiWars mobiliserar med.
function aiMight(world, cid) {
  let v = forceValue(countryArmy(cid).units);
  const emp = world.aiEmpires?.[cid];
  if (emp) for (const held of emp.owned || []) v += forceValue(countryArmy(held).units) * 0.4;
  return v * (1 + (world.dev?.[cid]?.mil || 0) * 0.18);
}

// Hur väl försvarat är målet — inklusive spelarens garnison och hemmaarmé.
function aiDefenceAt(cid) {
  const s = state.solo;
  let v = forceValue(countryArmy(cid).units);
  if (s?.claims?.[cid]) {
    v += forceValue(s.garrisons?.[cid] || []);
    if (s.army?.units.length && s.army.at === cid && !s.armyMoving) v += forceValue(s.army.units);
    v += Math.max(0, (s.stats?.milpower?.total || 0)) * 0.08;   // upprustning avskräcker
  }
  return v;
}

// Hur värt är målet att ta? Folkmängd, råvaror och utbyggnad.
function aiTargetValue(world, cid) {
  const pop = (state.facts[cid]?.p || 1e6) / 1e7;
  const res = resourcesOf(cid).length * 0.6;
  const d = devOf(world, cid);
  return pop + res + (d.infra + d.tier) / 40;
}

// Ska landet överhuvudtaget öppna en NY front just nu? En stat som redan är i
// krig, som håller mer än den kan smälta, eller som själv är hotad, avstår.
function aiShouldExpand(world, cid) {
  if (world.aiWars.some((w) => w.att === cid) || world.moving.some((m) => m.att === cid)) return false;
  if (world.aiWars.some((w) => w.target === cid)) return false;          // försvarar sig själv
  const emp = world.aiEmpires?.[cid];
  const held = emp?.owned?.length || 0;
  const capacity = 2 + (world.dev?.[cid]?.mil || 0) * 2 + (world.dev?.[cid]?.eco || 0);
  if (held > capacity) return false;                                     // överansträngt rike
  // V5.8: världen är lugnare — efter en erövring vilar riket, och den som står
  // i ett kallt krig rustar och spionerar hellre än anfaller
  if ((world.rest?.[cid] || 0) > worldDay()) return false;
  const st = STANCES[stanceOf(world, cid)] || STANCES.neutral;
  const cold = coldWarsOf(world.coldWars, cid).length ? 0.6 : 1;
  return Math.random() < ((st.focusMil ?? 0.3) + 0.25) * AI_CALM * cold;
}

// Anfaller AI:t bara om det faktiskt tror sig vinna? Ultra-aggressiva chansar,
// försiktiga stater kräver klar överlägsenhet.
function aiWantsFight(world, att, target) {
  const might = aiMight(world, att);
  const def = aiDefenceAt(target);
  const stance = stanceOf(world, att);
  const need = stance === 'ultra' ? 1.05 : stance === 'aggressive' ? 1.3 : 1.7;
  return might >= def * need;
}

// ---------- HISTORIENS ÄRR: AI:n håller det den tar — och tar bara det den kan hålla ----------
// Carl: «om de invaderar ett land ska det kunna hålla kvar det utan problem, annars ska det inte
// vara aggressiva». Ockupationen kräver en garnison efter landets storlek, ideologi, tro och hur
// mycket folket avskyr erövrarens ideologi. Riket orkar bara bära så många garnisoner samtidigt.
function aiGarrisonNeed(world, conq, cid) {
  const a = ideoOf(conq), b = ideoOf(cid);
  const fr = hateIntegration(grudgeOf(a, conq, cid, b).v, ideologyDistance(a, b));
  const near = aiDistanceTo(world, conq, cid) <= aiReach(world, conq) * 0.5;   // nära baserna = sammanhängande
  const base = garrisonNeeded(state.facts[cid]?.p, a.ideology, b.ideology, religionFor(conq), religionFor(cid), near);
  return Math.max(2, Math.round(base * 0.5 * fr.needMul));
}
// Hur många garnisonsförband riket orkar hålla uppe (kärnlandets ekonomi och utveckling)
function aiHoldBudget(world, cid) {
  const d = world.dev?.[cid] || {};
  return 4 + econOf(state.facts[cid]?.p, cid) + (d.mil || 0) * 3 + (d.eco || 0) * 2;
}
// Kan riket hålla målet? Logistiken räcker, inget halvsmält land kvar (under pacificeringen),
// och garnisonerna för det som ännu inte assimilerats + det nya ryms i budgeten.
function aiCanHold(world, att, target, { reconquer = false } = {}) {
  if (!globe.getCountry(target)) return false;
  if (aiDistanceTo(world, att, target) > aiReach(world, att) * 0.85) return false;
  let committed = 0;
  for (const h of world.aiEmpires?.[att]?.owned || []) {
    const it = world.aiInteg?.[h];
    if (!it || it.pct >= 75) continue;
    if (it.pct < 40 && !reconquer) return false;   // smält det förra först
    committed += aiGarrisonNeed(world, att, h);
  }
  return committed + aiGarrisonNeed(world, att, target) <= aiHoldBudget(world, att);
}

// Hur djup är krisen i ett AI-land? 0..1 — verkliga mått, förlorade krig och land, angrepp.
function aiCrisis(world, cid) {
  const day = worldDay();
  const d = world.defeats?.[cid];
  const recent = d && day - d.day < 240;
  return crisisLevel(baseOfInd(cid), {
    defeated: !!recent,
    attacked: (world.aiWars || []).some((w) => w.target === cid) || (world.moving || []).some((m) => m.target === cid && !m.defensive),
    lostLand: recent ? d.n : 0,
  });
}
function noteDefeat(world, cid) {
  if (!cid) return;
  const day = worldDay();
  const d = (world.defeats ||= {})[cid];
  world.defeats[cid] = { day, n: d && day - d.day < 240 ? d.n + 1 : 1 };
}

// Ett AI-land har tagit steget till en ytterlighet: tydligt besked, grannarna som avskyr den
// rustar, och den starkaste av dem kan se landet som sin huvudfiende.
function aiTurnedExtreme(world, cid, from, to) {
  const T = (IDEOLOGIES[to]?.name || to).toUpperCase();
  const F = (IDEOLOGIES[from]?.name || from).toUpperCase();
  const text = `\u{26A0}\u{FE0F} ${cname(cid)} HAR TAGIT STEGET TILL ${IDEOLOGIES[to]?.icon || ''} ${T} (FÖRUT ${F})`;
  toast(text, 'red', 10000);
  logEvent(text, { war: true });
  (world.aiTally ||= {}).extremes = (world.aiTally.extremes || 0) + 1;
  const n = { ideology: to, doctrine: ideoOf(cid).doctrine };
  const ctx = worldCtx();
  const pool = globe.countries.map((c) => c.id).filter((x) => x !== cid && !ctx.blocked.has(x) && !world.aiOwned?.[x]);
  const haters = hatersOf(n, cid, pool, ideoOf, 55);
  if (!haters.length) return;
  const near = new Set(nearestCountryIds(globe.getCountry(cid), 6, ctx) || []);
  for (const h of haters) if (near.has(h.cid) && stanceOf(world, h.cid) === 'neutral') shiftStance(world, h.cid, 'defensive', `HATAR ${T} I ${cname(cid)}`);
  logEvent(`\u{1F525} ${haters.slice(0, 4).map((h) => cname(h.cid)).join(', ')} AVSKYR ${T} I ${cname(cid)} — ${haters[0].why}`, { war: true });
  const big = haters.filter((h) => h.v >= 70).sort((a, b) => powerOf(world, b.cid) - powerOf(world, a.cid))[0];
  if (big && Math.random() < 0.5) provokeColdWar(geoApi(ctx), big.cid, cid, `${big.why}`);
}

// En ny regim i ett AI-land: blir avskyn mellan er större slår det igenom i relationen direkt
function regimeRelShock(cid, from, to) {
  const s = state.solo;
  if (state.mode !== 'solo' || !s?.nation || s.rel?.[cid] == null || s.claims?.[cid]) return;
  const doc = ideoOf(cid).doctrine;
  const g0 = mutualGrudge(s.nation, s.home, { ideology: from, doctrine: null }, cid).v;
  const g1 = mutualGrudge(s.nation, s.home, { ideology: to, doctrine: doc }, cid);
  if (g1.v - g0 < 20) return;
  relChange(cid, -Math.round((g1.v - g0) * 0.5));
  toast(`\u{1F525} ${cname(cid)}: ${g1.dir === 'they' ? 'DEN NYA REGIMEN HATAR DIN IDEOLOGI' : 'DITT FOLK AVSKYR DEN NYA REGIMEN'} — ${g1.why}`, 'red', 8000);
}

function maybeAttackPlayer(ctx) {
  const { world } = ctx;
  const mine = state.mode === 'tv'
    ? state.players.flatMap((p) => (p.claims || []).map((cid) => ({ cid, who: p.name })))
    : Object.keys(state.solo?.claims || {}).map((cid) => ({ cid, who: 'DU' }));
  if (!mine.length) return;
  // bara imperier med militär tyngd och något att vinna
  // BUG-FIX: kandidatlistan filtrerade inte bort länder under spelarens flagga,
  // så en lydstat kunde förklara krig mot sin egen herre.
  const cands = Object.keys(world.aiEmpires || {})
    .filter((cid) => (world.dev?.[cid]?.mil || 0) >= 2 && !underMyFlag(cid) && aiShouldExpand(world, cid));
  if (!cands.length) return;
  // V5: den STARKASTE lämpade angriparen agerar, inte en slumpvis
  const att = cands.sort((a, b) => aiMight(world, b) - aiMight(world, a))[0];
  const s = state.solo;
  // allierade och vapenvilor respekteras; ideologiskt närstående låter dig vara
  // allierade och vapenvilor respekteras
  if (isAlly(att) || truceLeft(att)) return;
  // V5.8: står ni i kallt krig skramlar de hellre med vapnen än anfaller
  const cwP = s?.home ? findColdWar(world.coldWars, att, s.home) : null;
  // HISTORIENS ÄRR: en makt som avskyr din ideologi skramlar mindre och anfaller oftare
  const hates = !!s?.nation && mutualGrudge(s.nation, s.home, ideoOf(att), att).v >= 70;
  if (cwP && Math.random() < (hates ? 0.35 : 0.65)) {
    cwP.tension = Math.min(100, cwP.tension + 6);
    toast(`\u{1F6E1}\u{FE0F} ${cname(att)} SKRAMLAR MED VAPNEN MOT DIG — MEN ANFALLER INTE`, 'red', 6000);
    return;
  }
  const options = mine
    .filter((m) => aiCanReach(world, att, m.cid) && !world.aiWars.some((w) => w.target === m.cid));
  if (!options.length) return;
  // V5: värdera varje mål — svagt försvar och högt värde först
  const scored = options.map((m) => ({
    ...m,
    score: aiTargetValue(world, m.cid) * 2 - aiDefenceAt(m.cid) * 0.5 - aiDistanceTo(world, att, m.cid) * 4,
  })).sort((a, b) => b.score - a.score);
  const tgt = scored[0];
  if (!aiWantsFight(world, att, tgt.cid)) return;   // de vågar inte — än
  if (!aiCanHold(world, att, tgt.cid)) return;      // HISTORIENS ÄRR: de kan inte hålla det — då låter de bli
  // ideologisk fiendskap gör dem villigare att gå på dig
  if (s?.nation && ideologyDistance(s.nation, ideoOf(att)) < 25 && Math.random() < 0.6) return;
  world.aiWars.push({ att, target: tgt.cid, ticks: 3 + Math.floor(Math.random() * 3), vsPlayer: true });
  markKnown(att, tgt.cid);
  if (state.mode !== 'tv') warAlert(att, tgt.cid, `${cname(att)} VILL LÄGGA ${cname(tgt.cid)} UNDER SIG`);
  else toast(`\u{2620}\u{FE0F} ${cname(att)} FÖRKLARAR KRIG MOT ${tgt.who.toUpperCase()} (${cname(tgt.cid)})`, 'red', 10000);
  logEvent(`\u{2620}\u{FE0F} ${cname(att)} FÖRKLARAR KRIG MOT ${cname(tgt.cid)}`, { mine: true, war: true });
}

function aiWorldTick() {
  const ctx = worldCtx();
  const { world, blocked } = ctx;
  world.aiWars ||= []; world.moving ||= []; world.aiGoals ||= {}; world.votes ||= [];
  world.leaders ||= {}; world.dev ||= {}; world.known ||= new Set();
  world.aiPuppets ||= {}; world.devLevels ||= {};   // V5: lydstater + utvecklingsnivåer
  world.coldWars ||= []; world.revolutions ||= []; world.rest ||= {};   // V5.8: världsläget
  if (state.mode === 'tv') state.hostDay = (state.hostDay || 0) + 4;
  const r = Math.random();
  if (r < 0.12) {
    aiElectLeader(ctx);
  } else if (r < 0.24) {
    aiDevTick(ctx);
  } else if (r < 0.42) {
    // lagdrift utifrån ländernas verkliga grundideologier
    const others = globe.countries.filter((c) => !blocked.has(c.id));
    if (others.length) {
      const c = others[Math.floor(Math.random() * others.length)];
      const cats = Object.keys(LAWS);
      const cat = cats[Math.floor(Math.random() * cats.length)];
      const wstate = (state.world ||= {});
      const wn = (wstate[c.id] ||= { laws: defaultLaws(), ...countryIdeology(c.id) });
      const opts = LAWS[cat].options;
      // en lag som tillkommit efter att landet skapades börjar i startläget
      const found = opts.findIndex((o) => o.id === wn.laws[cat]);
      const cur = found >= 0 ? found : Math.max(0, opts.findIndex((o) => o.default));
      // V5.8: lagarna glider oftast åt det håll landets ideologi vill
      const want = preferredIndex(wn, cat);
      const dir = want != null && want !== cur && Math.random() < 0.7 ? Math.sign(want - cur) : (Math.random() < 0.5 ? -1 : 1);
      const next = Math.max(0, Math.min(opts.length - 1, cur + dir));
      // 5.42: AI-länderna glider aldrig in i ytterlighetslagarnas 💀/✨ av sig själva
      if (next !== cur && !(LAWS[cat].extreme && (opts[next].utopia || opts[next].brutal))) {
        wn.laws[cat] = opts[next].id;
        toast(`${c.name.toUpperCase()}: ${LAWS[cat].name.toUpperCase()} \u{2192} ${opts[next].name.toUpperCase()}`, '', 4000);
      }
    }
  } else if (r < 0.62) {
    maybeStartVote(ctx);
  } else {
    advanceGoals(ctx);
  }
  tickVotes(ctx);
  tickGeopolitics(geoApi(ctx));   // V5.8: kalla krig, val och revolutioner
  aiDevelopmentTick(ctx);
  if (Math.random() < 0.05) maybeAttackPlayer(ctx);   // V5.8: var 0.08
  tickAiWars(ctx);
  tickDefenses(ctx);
  tickAiIntegration(ctx);
  aiMergeArmies(ctx);
  updateSpaceNations();
  updateCountryArmyMarkers();
}

// AI-länder väljer historiska ledare som ger dem buffar
function aiElectLeader(ctx) {
  const { blocked } = ctx;
  const world = ctx.world;
  const others = globe.countries.filter((c) => !blocked.has(c.id));
  const c = others[Math.floor(Math.random() * others.length)];
  if (!c || (world.leaders[c.id] && Math.random() < 0.7)) return;
  const l = pickLeader(c.id);
  world.leaders[c.id] = l;
  toast(`\u{1F3A9} ${c.name.toUpperCase()} HAR VALT ${l.n.toUpperCase()} — ${leaderDesc(l)}`, '', 7000);
}

// varje land har en miniekonomi och forskar utifrån sin läggning
const MIL_IDEOLOGIES = new Set(['nationalism', 'fascism', 'imperialism', 'communism', 'natsoc', 'monarchism']);
// ---------- HÅLLNING: hur landet ser på världen, och hur den smittar ----------
function shiftStance(world, cid, next, why) {
  const ch = setStance(world, cid, next);
  if (!ch) return;
  const st = STANCES[next];
  toast(`${st.icon} ${cname(cid)} BLIR ${st.name}${why ? ' — ' + why : ''}`, next === 'ultra' ? 'red' : '', 7000);
  logEvent(`${st.icon} ${cname(cid)} BLIR ${st.name}`, { war: next === 'aggressive' || next === 'ultra' });
  if (selectedCountry?.id === cid) refreshInfoPanel();
}

// Aggressiva grannar tvingar fram upprustning runt omkring
function spreadDefensive(world, cid) {
  const c = globe.getCountry(cid);
  if (!c) return;
  for (const n of nearestCountryIds(c, 4, worldCtx()) || []) {
    if (stanceOf(world, n) === 'neutral') shiftStance(world, n, 'defensive', `HOTAS AV ${cname(cid)}`);
  }
}

// Varje land har en egen dröm: militärmakt, rikedom, välfärd eller rymden.
// Doktrinen lottas en gång per land så att alla inte jagar samma sak.
const AI_DREAMS = ['mil', 'eco', 'wel', 'space'];
function aiDream(world, cid) {
  world.dream ||= {};
  if (!world.dream[cid]) {
    const ideo = (state.world?.[cid] || countryIdeology(cid)).ideology;
    const bias = MIL_IDEOLOGIES.has(ideo) ? ['mil', 'mil', 'eco', 'space']
      : ideo === 'socialdemocracy' || ideo === 'socialism' ? ['wel', 'wel', 'eco', 'space']
      : ['eco', 'wel', 'space', 'mil'];
    world.dream[cid] = bias[Math.floor(Math.random() * bias.length)];
  }
  return world.dream[cid];
}

function aiDevTick(ctx) {
  const { blocked } = ctx;
  const world = ctx.world;
  const all = globe.countries.filter((c) => !blocked.has(c.id));
  // Utvecklingen KONCENTRERAS: oftast fortsätter ett land som redan satsat.
  // Annars fastnar alla på nivå 1 och ingen når rymden eller moderna arméer.
  const started = all.filter((c) => world.dev[c.id]);
  const others = started.length >= 8 && Math.random() < 0.7 ? started : all;
  const c = others[Math.floor(Math.random() * others.length)];
  if (!c) return;
  const ideo = (state.world?.[c.id] || countryIdeology(c.id)).ideology;
  const hasGoal = !!world.aiGoals[c.id];
  const dream = aiDream(world, c.id);
  const st = STANCES[stanceOf(world, c.id)] || STANCES.neutral;
  // hållningen avgör hur ofta satsningen går till militären
  const threatened = world.aiWars.some((w) => w.target === c.id) || (world.moving || []).some((m) => m.target === c.id);
  if (threatened && stanceOf(world, c.id) === 'neutral') shiftStance(world, c.id, 'defensive', 'HOTAS AV KRIG');
  const focus = hasGoal || threatened || Math.random() < st.focusMil ? 'mil'
    : Math.random() < 0.7 ? dream
    : AI_DREAMS[Math.floor(Math.random() * AI_DREAMS.length)];
  const d = (world.dev[c.id] ||= { mil: 0, eco: 0, wel: 0, space: 0 });
  if ((d[focus] || 0) >= 4) { aiIdeologyShift(world, c.id); return; }
  d[focus] = (d[focus] || 0) + 1;
  const label = { mil: 'KRIGSINDUSTRI', eco: 'EKONOMI', wel: 'VÄLFÄRD', space: 'RYMDPROGRAM' }[focus];
  toast(`\u{1F52C} ${c.name.toUpperCase()} SATSAR PÅ ${label} — NIVÅ ${d[focus]}`, '', 5000);
  logEvent(`\u{1F52C} ${cname(c.id)} SATSAR PÅ ${label} (NIVÅ ${d[focus]})`);
  if (focus === 'mil') {
    // Hållningen avgör antal vs kvalitet: aggressiva bygger MÅNGA förband,
    // defensiva bygger färre men moderniserar dem hårt.
    const ca = countryArmy(c.id);
    const tech = d.mil + (st.tech >= 2 ? 2 : st.tech >= 1 ? 0 : -1);
    const add = Math.min(armyCap(c.id) - ca.units.length, Math.max(0, Math.round((1 + d.mil) * st.units)));
    for (let i = 0; i < add; i++) {
      ca.units.push(mkUnit(tech >= 3 && i % 3 === 0 ? (i % 2 ? 'JAKT' : 'HELI') : tech >= 2 ? (i % 4 === 1 ? 'MEK' : 'TANK')
        : (i % 2 ? 'MEK' : 'INF'), 1));
    }
    // defensiva länder moderniserar sina gamla förband varje satsning: infanteri → MEK → stridsvagn → helikopter
    const NEXT = { INF: 'MEK', MEK: 'TANK', TANK: 'HELI', HELI: 'JAKT' };
    const upgrades = st.tech >= 2 ? 2 : tech >= 3 ? 1 : 0;
    for (let i = 0; i < upgrades; i++) {
      const old = ca.units.find((u) => u.type === 'INF') || ca.units.find((u) => u.type === 'MEK')
        || (st.tech >= 2 ? ca.units.find((u) => u.type === 'TANK') || ca.units.find((u) => u.type === 'HELI') : null);
      if (old) old.type = NEXT[old.type];
    }
  }
  // rymdprogrammet i mål → landet skjuter upp satelliter som syns på globen
  if (focus === 'space' && d.space >= 2) {
    world.spaceNations ||= [];
    if (!world.spaceNations.includes(c.id)) {
      world.spaceNations.push(c.id);
      toast(`\u{1F680} ${c.name.toUpperCase()} HAR SKJUTIT UPP SIN FÖRSTA SATELLIT!`, 'amber', 8000);
      logEvent(`\u{1F680} ${cname(c.id)} SKJUTER UPP SIN FÖRSTA SATELLIT`);
      updateSpaceNations();
    }
  }
}

// V5: världens länder bygger ut infrastruktur och stadsnivå.
// Detta körs VARJE världstick över flera länder — låg det kvar i aiDevTick (som
// bara nås på ~24% av ticken och då för ett enda land) hann kartan aldrig
// förändras under ett parti, och hela INFRASTRUKTUR-lagret var meningslöst.
const AI_DEV_PER_TICK = 4;
function aiDevelopmentTick(ctx) {
  const { world, blocked } = ctx;
  const all = globe.countries.filter((c) => !blocked.has(c.id));
  if (!all.length) return;
  let changed = false;
  for (let i = 0; i < AI_DEV_PER_TICK; i++) {
    const c = all[Math.floor(Math.random() * all.length)];
    const d = (world.dev[c.id] ||= { mil: 0, eco: 0, wel: 0, space: 0 });
    const atWar = world.aiWars.some((w) => w.att === c.id || w.target === c.id);
    const wealth = Math.min(2, (WEALTH_TIER[c.id] || 1) * (1 + (d.eco || 0) * 0.35));
    const built = aiDevStep(world, c.id, { wealth, atWar, dream: aiDream(world, c.id) });
    if (!built) continue;
    changed = true;
    // erövrade områden lyfts med kärnlandet, men långsammare
    for (const held of world.aiEmpires?.[c.id]?.owned || []) {
      if (Math.random() < 0.4) raiseDev(world, held, built.kind, Math.ceil(DEV_STEP / 2));
    }
    if (built.level % 25 === 0) {
      toast(`${DEV_KINDS[built.kind].icon} ${c.name.toUpperCase()}: ${DEV_KINDS[built.kind].name} NIVÅ ${built.level} (${devLabel(built.level)})`, '', 5000);
      logEvent(`${DEV_KINDS[built.kind].icon} ${cname(c.id)} NÅR ${DEV_KINDS[built.kind].name} ${built.level}`);
    }
  }
  if (changed && state.infraLayer) refreshInfraLayer();
}

/// Länder byter ideologi när de kört fast — för att låsa upp nya fördelar.
// HISTORIENS ÄRR: folket står emot en ideologi långt från landets rötter (många försök rinner ut
// i sanden), och i en kris kan landet ta steget till en ytterlighet — sällan, men det händer.
// force = testkrok: bytet blir av.
function aiIdeologyShift(world, cid, force = false) {
  if (!force && Math.random() > 0.25) return;
  const wstate = (state.world ||= {});
  const wn = (wstate[cid] ||= { laws: defaultLaws(), ...countryIdeology(cid) });
  const dream = aiDream(world, cid);
  const religion = religionFor(cid);
  const crisis = aiCrisis(world, cid);
  // ytterligheten: ~3 % av bytena i lugna tider, mycket mer i djup kris, oftare i militärstater
  const xChance = (0.03 + 0.35 * crisis * crisis) * (dream === 'mil' ? 1.8 : 1);
  let next = Math.random() < xChance && (state.facts[cid]?.p || 0) > 2e5 ? extremePick(wn.ideology, cid, crisis, religion) : null;
  const extreme = !!next;
  if (!next) {
    const wanted = {
      mil: ['nationalism', 'conservatism', 'monarchism'],
      eco: ['liberalism', 'conservatism', 'democracy'],
      wel: ['socialdemocracy', 'socialism', 'democracy'],
      space: ['democracy', 'liberalism', 'communism', 'socialdemocracy'],
    }[dream];
    next = wanted[Math.floor(Math.random() * wanted.length)];
  }
  if (!IDEOLOGIES[next] || next === wn.ideology) return;
  // ju längre från rötterna, desto oftare stoppas bytet (ytterligheten kommer i en kris, inte i ett beslut)
  if (!extreme && !force && Math.random() < ideologyResistance(cid, wn, next, { religion }) * 0.8) return;
  const from = wn.ideology;
  const old = IDEOLOGIES[from]?.name || '?';
  wn.ideology = next;
  wn.doctrine = extreme ? doctrineFor(next, religion) : (Object.keys(IDEOLOGIES[next].doctrines || {})[0] || wn.doctrine);
  if (extreme) {
    geoReformLaws(wn, 2, 8);   // den nya regimen river upp lagarna
    aiTurnedExtreme(world, cid, from, next);
  } else {
    toast(`\u{1F5F3}\u{FE0F} ${cname(cid)} BYTER IDEOLOGI: ${old.toUpperCase()} \u{2192} ${IDEOLOGIES[next].name.toUpperCase()}`, '', 7000);
    logEvent(`\u{1F5F3}\u{FE0F} ${cname(cid)} BYTER IDEOLOGI TILL ${IDEOLOGIES[next].name.toUpperCase()}`);
  }
  regimeRelShock(cid, from, next);
  if (selectedCountry?.id === cid) refreshInfoPanel();
}

// satellitnationernas banor ritas på globen (syns i TV-läget och för spelare
// med tillräcklig satellittäckning)
function updateSpaceNations() {
  const world = worldCtx().world;
  const list = (world?.spaceNations || []).map((cid) => ({
    cid, ll: capitalLL(cid), color: world.aiEmpires?.[cid]?.color || '#cfe8ff',
  }));
  globe.setSpaceNations(list);
}

// AI-arméer slår ihop sig när en större styrka hotar i närheten
function aiMergeArmies(ctx) {
  const { world } = ctx;
  const empires = Object.keys(world.aiEmpires || {});
  for (const core of empires) {
    const emp = world.aiEmpires[core];
    if (!emp?.owned?.length) continue;
    // hittar imperiet ett hot inom räckhåll drar det ihop trupperna till det landet
    const lands = [core, ...emp.owned];
    const threat = (world.moving || []).find((m) => lands.includes(m.target) && !m.defensive);
    if (!threat) continue;
    const dest = countryArmy(threat.target);
    if (dest.units.length >= armyCap(threat.target)) continue;
    for (const cid of lands) {
      if (cid === threat.target) continue;
      const src = countryArmy(cid);
      if (src.units.length <= 3) continue;
      const move = src.units.splice(0, Math.min(3, src.units.length - 3));
      if (!move.length) continue;
      dest.units.push(...move);
      toast(`\u{1F91D} ${emp.name.toUpperCase()} SLÅR IHOP SINA ARMÉER I ${cname(threat.target)} (${dest.units.length} ENHETER)`, 'red', 6000);
      logEvent(`\u{1F91D} ${emp.name.toUpperCase()} SAMLAR SINA ARMÉER I ${cname(threat.target)}`, { war: true });
      break;
    }
  }
}

// AI-imperiernas provinser har egna integrationsmätare — och gör uppror.
// HISTORIENS ÄRR: ett AI-rike som valt sitt krig klokt håller det det tagit. Garnisonen fylls på
// upp till det landet kräver (aiGarrisonNeed), integrationen går stadigt framåt med full garnison,
// och ett uppror måste slå garnisonen för att lyckas — gör det det, försöker riket ta tillbaka landet.
function tickAiIntegration(ctx) {
  const { world } = ctx;
  world.aiInteg ||= {};
  // ett rike som tagit mer än det orkar (garnisonerna över budgeten) får inte fram trupp i tid
  const over = {};
  for (const [cid, conq] of Object.entries(world.aiOwned || {})) {
    if ((world.aiInteg[cid]?.pct ?? 0) < 75) over[conq] = (over[conq] || 0) + aiGarrisonNeed(world, conq, cid);
  }
  for (const conq of Object.keys(over)) over[conq] = over[conq] > aiHoldBudget(world, conq);
  for (const [cid, conq] of Object.entries(world.aiOwned || {})) {
    const a = ideoOf(conq), b = ideoOf(cid);
    const fr = hateIntegration(grudgeOf(a, conq, cid, b).v, ideologyDistance(a, b));
    const it = (world.aiInteg[cid] ||= {
      pct: Math.max(-95, Math.round(startPercent(a.ideology, b.ideology, religionFor(conq), religionFor(cid)) * 0.7) - fr.startPen),
      unrestDays: 0,
    });
    if (it.pct >= 100) continue;
    const need = aiGarrisonNeed(world, conq, cid);
    const gar = countryArmy(cid);
    // riket skickar och värvar ockupationstrupp tills garnisonen räcker
    if (gar.units.length < need && Math.random() < (over[conq] ? 0.12 : 0.6)) gar.units.push(mkUnit(Math.random() < 0.25 ? 'TANK' : 'INF', 1));
    const ratio = gar.units.length / need;
    it.pct = Math.max(-95, Math.min(100, it.pct + aiIntegRate({ ratio, eco: world.dev?.[conq]?.eco || 0, puppet: !!world.aiPuppets?.[cid], rateMul: fr.rateMul })));
    if (it.pct >= 20 || ratio >= 1) { it.unrestDays = Math.max(0, it.unrestDays - 2); continue; }
    it.unrestDays++;
    if (it.unrestDays < 12 || Math.random() > 0.15) continue;
    // upproret måste slå garnisonen
    const emp = world.aiEmpires[conq];
    const ename = (emp?.name || cname(conq)).toUpperCase();
    const n = Math.max(2, Math.round(armySizeOf(state.facts[cid]?.p, cid) * 0.5 * fr.needMul));
    const rebels = Array.from({ length: n }, (_, i) => mkUnit(i % 3 === 2 ? 'TANK' : 'INF', 0));
    const r = autoResolve(rebels, gar.units);
    world.aiTally ||= {};
    if (r.winner !== 0) {
      gar.units = r.survivorsD.map((u) => ({ ...u, side: 1 }));
      it.unrestDays = 0;
      world.aiTally.crushed = (world.aiTally.crushed || 0) + 1;
      logEvent(`\u{1F6E1}\u{FE0F} ${ename} SLÅR NER UPPRORET I ${cname(cid)}`, { war: true });
      continue;
    }
    // provinsen sliter sig loss ur imperiet
    delete world.aiOwned[cid];
    delete world.aiInteg[cid];
    delete world.aiPuppets?.[cid];   // V5: lydstatsbandet bryts också
    if (emp) emp.owned = emp.owned.filter((x) => x !== cid);
    gar.units = r.survivorsA.slice(0, 8).map((u) => ({ ...u, side: 1 }));
    if (gar.units.length < 2) gar.units.push(mkUnit('INF', 1), mkUnit('INF', 1));
    world.aiTally.lost = (world.aiTally.lost || 0) + 1;
    noteDefeat(world, conq);
    toast(`\u{1F525} ${cname(cid)} GÖR UPPROR OCH BRYTER SIG UR ${ename}!`, 'amber', 9000);
    logEvent(`\u{1F525} ${cname(cid)} BRÖT SIG UR ${ename}`, { war: true });
    // riket försöker genast ta tillbaka landet — om det fortfarande står och når dit
    if (globe.getCountry(conq) && !world.aiOwned[conq] && !ctx.blocked.has(conq) && aiCanReach(world, conq, cid)
      && !world.aiWars.some((w) => w.att === conq && w.target === cid)) {
      world.aiWars.push({ att: conq, target: cid, ticks: 1, reconquer: true });
      logEvent(`\u{2694}\u{FE0F} ${ename} SKICKAR TRUPPER FÖR ATT TA TILLBAKA ${cname(cid)}`, { war: true });
    }
    worldChanged();
  }
}

// synliga stående arméer i länder man känner till (krig, marscher, imperier)
function markKnown(...cids) {
  const world = worldCtx().world;
  world.known ||= new Set();
  for (const cid of cids) if (cid) world.known.add(cid);
}

function updateCountryArmyMarkers() {
  const world = worldCtx().world;
  if (!world?.known) { globe.setCountryArmies([]); return; }
  // satellittäckning avgör vilka länders arméer man ser (TV:n ser allt)
  const tv = state.mode === 'tv';
  const cov = tv ? Infinity : satCoverage(state.solo?.nation);
  const homeLL = !tv && state.solo?.home ? capitalLL(state.solo.home) : null;
  const list = [];
  for (const cid of world.known) {
    if (state.solo?.claims[cid] && !isSplit(cid)) continue;   // ett delat lands rest har kvar sin armé
    const c = globe.getCountry(cid);
    if (!c) continue;
    const ll = capitalLL(cid);
    if (homeLL && cov !== Infinity && d3.geoDistance(homeLL, ll) > cov) continue;
    const n = (world.countryArmies?.[cid]?.units || []).length;
    if (!n) continue;
    const conq = world.aiOwned[cid];
    // spionageforskningen avgör hur mycket brickan avslöjar (TV:n ser allt)
    const esp = state.mode === 'tv' ? 4 : espionageTier(state.solo?.nation);
    list.push({
      ll,
      // erövrade länders arméer byggs av imperiet → imperiets flagga, inte landets
      a2: esp >= 2 ? (state.facts[conq || cid]?.a2 || null) : null,
      color: conq ? (world.aiEmpires[conq]?.color || '#7f8c8d') : '#8a97a5',
      comp: esp >= 4 ? compOf(world.countryArmies[cid].units) : null,
      n: esp >= 3 ? n : null,
    });
    if (list.length >= 40) break;
  }
  globe.setCountryArmies(list);
}

// AI-länder RÖSTAR om sina ambitioner — historiska riken eller helt egna mål
function maybeStartVote(ctx) {
  const { world, blocked } = ctx;
  if (Object.keys(world.aiGoals).length >= 4 || world.votes.length) return;
  let cand = null;
  const hist = HISTORICAL_EMPIRES.filter((e) =>
    !world.aiGoals[e.core] && !blocked.has(e.core) && !world.aiOwned[e.core]
    && e.lands.some((l) => countryFree(l, ctx)) && Math.random() < e.aiChance * AI_CALM);
  if (hist.length) {
    const e = hist[Math.floor(Math.random() * hist.length)];
    cand = { cid: e.core, name: e.name, icon: e.icon, targets: [...e.lands], empireId: e.id };
  } else if (Math.random() < DYNAMIC_GOALS.VARLDSHERRAVALDE.chance * AI_CALM) {
    const bigs = globe.countries.filter((c) => (state.facts[c.id]?.p || 0) > 60e6 && !blocked.has(c.id) && !world.aiGoals[c.id]);
    const c = bigs[Math.floor(Math.random() * bigs.length)];
    if (c) cand = { cid: c.id, name: 'VÄRLDSHERRAVÄLDE', icon: '\u{1F30D}', targets: nearestCountryIds(c, 40, ctx) };
  } else if (Math.random() < DYNAMIC_GOALS.KONTINENT.chance * 3 * AI_CALM) {
    const cands = globe.countries.filter((c) => (state.facts[c.id]?.p || 0) > 2e6 && !blocked.has(c.id) && !world.aiGoals[c.id] && !world.aiOwned[c.id]);
    const c = cands[Math.floor(Math.random() * cands.length)];
    if (c) cand = { cid: c.id, name: 'KONTINENTAL DOMINANS', icon: '\u{1F5FA}\u{FE0F}', targets: nearestCountryIds(c, 8, ctx) };
  }
  if (!cand || !cand.targets.length) return;
  world.votes.push({ ...cand, ticks: 2 });
  toast(`\u{1F5F3}\u{FE0F} ${cname(cand.cid)} RÖSTAR OM: ${cand.name.toUpperCase()}…`, '', 7000);
}

function tickVotes(ctx) {
  const { world } = ctx;
  for (const v of [...world.votes]) {
    if (--v.ticks > 0) continue;
    world.votes = world.votes.filter((x) => x !== v);
    if (Math.random() < 0.65) {
      world.aiGoals[v.cid] = v;
      toast(`\u{2705} ${cname(v.cid)} HAR RÖSTAT JA — MÅLET ÄR ${v.icon} ${v.name.toUpperCase()}!`, 'amber', 8000);
      globe.addFireworks(capitalLL(v.cid), 7000);
      logEvent(`\u{2705} ${cname(v.cid)} SIKTAR PÅ ${v.name.toUpperCase()}`, { war: true });
      // ett land som röstat för erövring blir expansivt — och grannarna rustar
      // världsherravälde/kontinental dominans = ultra, historiska riken = aggressiv
      shiftStance(world, v.cid, v.empireId ? 'aggressive' : 'ultra', v.name.toUpperCase());
      spreadDefensive(world, v.cid);
    } else {
      toast(`\u{274C} ${cname(v.cid)} RÖSTADE NEJ OM ${v.name.toUpperCase()}`, '', 5000);
    }
  }
}

// aktivt mål → rättfärdiga krig ÖPPET mot nästa land i planen
function advanceGoals(ctx) {
  const { world } = ctx;
  const cids = Object.keys(world.aiGoals);
  if (!cids.length) return;
  const cid = cids[Math.floor(Math.random() * cids.length)];
  const goal = world.aiGoals[cid];
  if (world.aiOwned[cid]) { delete world.aiGoals[cid]; return; }
  // lydstater och egna länder driver inga erövringsplaner
  if (underMyFlag(cid)) { delete world.aiGoals[cid]; return; }
  // V5: ett rike som redan är i krig, hotat eller överansträngt öppnar ingen ny front
  if (!aiShouldExpand(world, cid)) return;
  // V5.8: ibland lägger riket planerna på hyllan och blir en fredlig stat igen
  if (Math.random() < 0.05) {
    delete world.aiGoals[cid];
    shiftStance(world, cid, 'neutral', 'FREDLIGARE TIDER');
    logEvent(`\u{1F54A}\u{FE0F} ${cname(cid)} LÄGGER ${goal.name.toUpperCase()} PÅ HYLLAN`);
    return;
  }
  // smart målval: inom logistisk räckvidd, och nu värderat på styrka OCH värde
  const free = goal.targets.filter((t) => countryFree(t, ctx) && !isAlly(t) && !underMyFlag(t));
  const reachable = free.filter((t) => aiCanReach(world, cid, t));
  const score = (t) => aiTargetValue(world, t) * 2
    - aiDefenceAt(t) * 0.6
    - aiDistanceTo(world, cid, t) * 7
    // mål som gränsar till det man redan äger är värda mycket mer — sammanhängande rike
    + (nearestCountryIds(globe.getCountry(t), 3, ctx) || []).filter((n) => world.aiOwned[n] === cid || n === cid).length * 3
    // HISTORIENS ÄRR: ett folk som avskyr erövrarens ideologi är dyrt att hålla — och tvärtom lockar avskyn
    - grudgeOf(ideoOf(cid), cid, t, ideoOf(t)).v / 10 + grudgeOf(ideoOf(t), t, cid, ideoOf(cid)).v / 15;
  reachable.sort((a, b) => score(b) - score(a));
  // ta det bästa målet man faktiskt vågar sig på — och kan HÅLLA (HISTORIENS ÄRR)
  const next = reachable.find((t) => aiWantsFight(world, cid, t) && aiCanHold(world, cid, t)) || null;
  if (!next && reachable.length) {
    // inget mål går att hålla just nu: oftast väntar riket, ibland läggs planen på is
    if (Math.random() < 0.06 && !reachable.some((t) => aiCanHold(world, cid, t))) {
      delete world.aiGoals[cid];
      shiftStance(world, cid, 'neutral', 'KAN INTE HÅLLA MER');
      logEvent(`\u{1F54A}\u{FE0F} ${cname(cid)} LÄGGER ${goal.name.toUpperCase()} PÅ IS — RIKET KAN INTE HÅLLA MER LAND`);
    }
    return;   // bygg upp styrkan först, ge inte upp målet
  }
  if (!next && free.length) {
    // målen finns kvar men ligger utanför räckhåll — vänta tills riket vuxit närmare
    return;
  }
  if (!next) {
    delete world.aiGoals[cid];
    toast(`\u{1F3C1} ${cname(cid)} HAR FULLBORDAT ${goal.name.toUpperCase()}`, 'amber', 6000);
    return;
  }
  world.aiWars.push({ att: cid, target: next, ticks: 2 + Math.floor(Math.random() * 3), goal });
  logEvent(`\u{2696}\u{FE0F} ${cname(cid)} RÄTTFÄRDIGAR KRIG MOT ${cname(next)} (${goal.name.toUpperCase()})`, { war: true });
  markKnown(cid, next);
  toast(`\u{2696}\u{FE0F} ${cname(cid)} RÄTTFÄRDIGAR KRIG MOT ${cname(next)} (${goal.name.toUpperCase()})`, 'red', 7000);
}

// ---------- AI:ns fältherrekunskap ----------
function forceValue(units) {
  return (units || []).reduce((a, u) => a + (UNIT_W[u.type] || 1) * ((u.hp || 10) / 10), 0);
}

// Styrkan sätts ihop för att KONTRA försvararen: stridsvagnar mot infanteri,
// flyg mot pansar, alltid en kärna infanteri. Bara utvecklade länder har flyg.
function craftForce(budget, defUnits, cid) {
  const d = compOf(defUnits || []);
  const tier = WEALTH_TIER[cid] || 1;
  const res = resourcesOf(cid);
  const canFly = tier >= 2 || res.includes('GULD');
  const canTank = tier >= 1.3 || res.includes('JARN') || res.includes('OLJA');
  const units = [mkUnit('INF', 1), mkUnit('INF', 1)];
  let val = 2;
  const push = (t) => { units.push(mkUnit(t, 1)); val += UNIT_W[t]; };
  let guard = 0;
  // V5.29: helikoptrar mot pansar, jaktplan mot fiendens flyg, MEK mot helikoptrar och infanteri
  const n = (t) => units.filter((u) => u.type === t).length;
  const dArmor = d.TANK + d.MEK, dAir = d.HELI + d.JAKT;
  while (val < budget && units.length < 16 && guard++ < 80) {
    if (canFly && tier >= 2.5 && dAir > 0 && n('JAKT') < Math.ceil(dAir / 2)) push('JAKT');
    else if (canFly && dArmor > 0 && n('HELI') < Math.ceil(dArmor / 2)) push('HELI');
    else if (canTank && d.INF > 0 && n('TANK') < Math.ceil(d.INF / 3)) push('TANK');
    else if (d.HELI > 0 && n('MEK') < d.HELI) push('MEK');
    else if (canTank && units.length % 3 === 2) push('TANK');
    else if (units.length % 4 === 3) push('MEK');
    else push('INF');
  }
  return units;
}

// AI:ns logistiska räckvidd: mätt från NÄRMASTE eget territorium (kolonier och
// erövringar räknas som baser) och begränsad av landets militära utveckling.
// Storbritannien marscherar alltså inte till Sydafrika utan baser på vägen.
function aiReach(world, cid) {
  const mil = world.dev?.[cid]?.mil || 0;
  return 0.34 + 0.13 * mil;              // ~2 grannländer, upp till halva jorden vid nivå 4
}

function aiDistanceTo(world, cid, targetId) {
  const to = capitalLL(targetId);
  const bases = [cid, ...(world.aiEmpires?.[cid]?.owned || [])];
  let min = Infinity;
  for (const b of bases) min = Math.min(min, d3.geoDistance(capitalLL(b), to));
  return min;
}

function aiCanReach(world, cid, targetId) {
  return aiDistanceTo(world, cid, targetId) <= aiReach(world, cid);
}

// AI:n ger upp ett mål som visat sig för hårt och går vidare till nästa
function abandonTarget(world, att, target, msg) {
  const g = world.aiGoals?.[att];
  if (g) g.targets = g.targets.filter((t) => t !== target);
  if (msg) toast(msg, '', 6000);
}

// Rättfärdigande klart → AI:n MOBILISERAR tills styrkan räcker, sedan marscherar
// den synligt (och kan genskjutas). Den kastar inte längre bort armé efter armé.
function tickAiWars(ctx) {
  // en lydstat lägger ned vapnen: krig den startat innan underkastelsen bryts
  const w0 = ctx.world;
  if (w0.aiWars?.length) {
    const before = w0.aiWars.length;
    w0.aiWars = w0.aiWars.filter((w) => !underMyFlag(w.att));
    if (w0.aiWars.length !== before) w0.moving = (w0.moving || []).filter((m) => !underMyFlag(m.att));
  }
  const { world } = ctx;
  world.fails ||= {};
  for (const w of [...world.aiWars]) {
    if (--w.ticks > 0) continue;
    if (!countryFree(w.target, worldCtx())) { world.aiWars = world.aiWars.filter((x) => x !== w); continue; }
    const key = w.att + '>' + w.target;
    const fails = world.fails[key] || 0;
    const pop = state.facts[w.att]?.p || 10e6;
    const econ = econOf(pop, w.att);
    // krav: försvarets styrka + marginal som VÄXER för varje misslyckat försök
    const need = Math.max(4, forceValue(countryArmy(w.target).units) * (1.5 + fails * 0.4));
    const cap = Math.max(6, econ * 1.6);          // vad landet realistiskt orkar resa
    const perTick = Math.max(1.2, econ / 5);      // mobiliseringstakt
    w.mob = (w.mob || perTick * 2) + perTick;
    w.waits = (w.waits || 0) + 1;
    if (w.mob < Math.min(need, cap) && w.waits < 14) {
      w.ticks = 2; // fortsätt bygga upp och invänta rätt läge
      if (w.waits === 1) toast(`\u{1F3ED} ${cname(w.att)} MOBILISERAR MOT ${cname(w.target)} — FÖRSVARET ÄR STARKT`, '', 6000);
      continue;
    }
    world.aiWars = world.aiWars.filter((x) => x !== w);
    if (w.mob < need * 0.75) {
      // orkar inte bygga tillräckligt — hellre backa än offra armén igen
      world.fails[key] = fails + 1;
      abandonTarget(world, w.att, w.target, `\u{1F6AB} ${cname(w.att)} AVSTÅR FRÅN ATT ANFALLA ${cname(w.target)} — FÖRSVARET ÄR FÖR STARKT`);
      continue;
    }
    // hann målet hamna utanför räckhåll (bas förlorad)? blås av fälttåget
    if (!aiCanReach(world, w.att, w.target)) {
      abandonTarget(world, w.att, w.target, `\u{1F69B} ${cname(w.att)} BLÅSER AV FÄLTTÅGET MOT ${cname(w.target)} — FÖR LÅNGT FRÅN FÖRSÖRJNINGEN`);
      continue;
    }
    const units = craftForce(w.mob, countryArmy(w.target).units, w.att);
    // marscher nära räckviddsgränsen kostar trupp i svinn
    const stretch = aiDistanceTo(world, w.att, w.target) / aiReach(world, w.att);
    if (stretch > 0.75) {
      const lose = Math.min(units.length - 2, Math.round((stretch - 0.75) * 8));
      if (lose > 0) units.splice(0, lose);
    }
    const from = capitalLL(w.att), to = capitalLL(w.target);
    const dist = d3.geoDistance(from, to);
    world.moving.push({
      id: Math.random().toString(36).slice(2, 8),
      att: w.att, target: w.target, goal: w.goal, units,
      fromLL: from, toLL: to,
      start: performance.now(), dur: 10000 + dist * 120000,
    });
    markKnown(w.att, w.target);
    const comp = compOf(units);
    toast(`\u{1F6A9} ${cname(w.att)}S ARMÉ (${compText(comp, true)}) MARSCHERAR MOT ${cname(w.target)}`, 'red', 7000);
    updateMovingMarkers();
  }
}

// framme vid målet → strid mot landets STÅENDE armé
function checkArrivals() {
  const ctx = worldCtx();
  const world = ctx.world;
  if (!world?.moving?.length) return;
  const now = performance.now();
  for (const m of [...world.moving]) {
    if (now < m.start + m.dur) continue;
    world.moving = world.moving.filter((x) => x !== m);
    // försvarsvågor: förstärk garnisonen om landet fortfarande är imperiets
    if (m.defensive) {
      const stillHeld = world.aiOwned[m.target] === m.att || m.target === m.att;
      if (stillHeld) {
        const ca = countryArmy(m.target);
        ca.units.push(...m.units.slice(0, Math.max(0, 14 - ca.units.length)));
        toast(`\u{1F6E1}\u{FE0F} FÖRSTÄRKNINGAR FRAMME I ${cname(m.target)} — FÖRSVARET NU ${ca.units.length} ENHETER`, 'red', 6000);
        if (selectedCountry?.id === m.target) refreshInfoPanel();
      }
      updateMovingMarkers();
      continue;
    }
    // invasion av SPELARENS land: garnisonen försvarar, annars faller landet
    const s = state.solo;
    if (s?.claims[m.target]) {
      const gar = s.garrisons?.[m.target] || [];
      const home = s.army?.units.length && s.army.at === m.target && !s.armyMoving ? s.army.units : [];
      const defenders = [...gar, ...home].map((u) => ({ ...u, side: 1 }));
      const r0 = autoResolve(m.units, defenders);
      if (r0.winner === 0) {
        delete s.claims[m.target];
        delete s.integ?.[m.target];
        if (gar.length) delete s.garrisons[m.target];
        if (home.length) { s.army.units = []; }
        countryArmy(m.target).units = r0.survivorsA.map((u) => ({ ...u, side: 1 }));
        (world.aiOwned ||= {})[m.target] = m.att;
        ensureAiEmpire(world, m.att).owned.push(m.target);
        toast(`\u{1F4A5} ${cname(m.att)} HAR TAGIT ${cname(m.target)} FRÅN DIG!`, 'red', 12000);
        logEvent(`\u{1F4A5} ${cname(m.att)} EROVRADE ${cname(m.target)} FRÅN DIG`, { mine: true, war: true });
      } else {
        const left = r0.survivorsD.map(({ type, hp }) => ({ type, hp }));
        if (home.length) s.army.units = left.slice(0, home.length);
        if (gar.length) s.garrisons[m.target] = left.slice(home.length);
        toast(`\u{1F6E1}\u{FE0F} DITT FÖRSVAR SLOG TILLBAKA ${cname(m.att)}S INVASION AV ${cname(m.target)}!`, 'amber', 10000);
        logEvent(`\u{1F6E1}\u{FE0F} DU SLOG TILLBAKA ${cname(m.att)} I ${cname(m.target)}`, { mine: true, war: true });
      }
      updateArmyMarker();
      applyState();
      updateMovingMarkers();
      continue;
    }
    if (!countryFree(m.target, worldCtx())) { updateMovingMarkers(); continue; }
    const defA = countryArmy(m.target);
    const r = autoResolve(m.units, defA.units);
    const attName = world.aiEmpires[m.att]?.empireId ? world.aiEmpires[m.att].name.toUpperCase() : cname(m.att);
    if (r.winner === 0) {
      const histE = m.goal?.empireId ? HISTORICAL_EMPIRES.find((e) => e.id === m.goal.empireId) : null;
      const emp = ensureAiEmpire(world, m.att, histE);
      world.aiOwned[m.target] = m.att;
      emp.owned.push(m.target);
      (world.rest ||= {})[m.att] = worldDay() + 40 + Math.floor(Math.random() * 80);   // V5.8: riket vilar
      (world.aiTally ||= {}).conquests = (world.aiTally.conquests || 0) + 1;   // HISTORIENS ÄRR
      defA.units = r.survivorsA.map((u) => ({ ...u, side: 1 })); // ockupationsstyrka
      // V5: ett klokt imperium annekterar inte allt. Stora, avlägsna eller
      // ideologiskt närstående länder blir LYDSTATER i stället — billigare att
      // hålla, och de behåller sitt eget namn på kartan.
      const far = aiDistanceTo(world, m.att, m.target) > aiReach(world, m.att) * 0.6;
      const big = (state.facts[m.target]?.p || 0) > (state.facts[m.att]?.p || 1) * 0.7;
      const kin = ideologyDistance(ideoOf(m.att), ideoOf(m.target)) < 30;
      if ((far || big || kin) && Math.random() < 0.55) {
        (world.aiPuppets ||= {})[m.target] = m.att;
        toast(`\u{1F517} ${attName} GÖR ${cname(m.target)} TILL LYDSTAT!`, 'red', 7000);
        logEvent(`\u{1F517} ${cname(m.target)} BLIR LYDSTAT UNDER ${attName}`, { war: true });
      } else {
        delete world.aiPuppets?.[m.target];
        toast(`\u{1F525} ${attName} HAR ANNEKTERAT ${cname(m.target)}!`, 'red', 7000);
      }
      // V5.14: lydstater räknas inte — riket kräver ALLA gamla länder annekterade
      if (histE && histE.core === m.att && !emp.empireId
        && empireComplete(histE, [m.att, ...emp.owned.filter((c) => !world.aiPuppets?.[c])])) {
        emp.empireId = histE.id; emp.name = histE.name; emp.color = histE.color;
        toast(`${histE.icon} ${histE.name.toUpperCase()} HAR ÅTERUPPSTÅTT!`, 'amber', 9000);
      }
      if (m.goal && !m.goal.empireId && emp.owned.length === 5) {
        toast(`${m.goal.icon} ${attName} DOMINERAR SIN REGION!`, 'amber', 8000);
      }
      worldChanged();
    } else {
      defA.units = r.survivorsD;
      noteDefeat(world, m.att);   // HISTORIENS ÄRR: ett förlorat fälttåg skakar angriparen
      toast(`\u{1F6E1}\u{FE0F} ${cname(m.target)} SLOG TILLBAKA ${attName}S INVASION!`, 'amber', 7000);
      // AI:n lär sig: nästa försök kräver en större styrka — och efter tre
      // misslyckanden ger den upp målet i stället för att mala på i evighet
      world.fails ||= {};
      const key = m.att + '>' + m.target;
      world.fails[key] = (world.fails[key] || 0) + 1;
      if (world.fails[key] >= 3) {
        abandonTarget(world, m.att, m.target, `\u{1F3F3}\u{FE0F} ${attName} GER UPP FÖRSÖKEN ATT TA ${cname(m.target)}`);
      }
    }
    updateMovingMarkers();
  }
}

function updateMovingMarkers() {
  const world = worldCtx().world;
  // spionage avgör hur mycket man vet om främmande arméer (TV:n vet allt)
  const esp = state.mode === 'tv' ? 4 : espionageTier(state.solo?.nation);
  globe.setMovingArmies((world?.moving || []).map((m) => ({
    ...m,
    color: world.aiEmpires?.[m.att]?.color || '#c0392b',
    name: globe.getCountry(m.att)?.name || '?',
    a2: esp >= 2 ? (state.facts[m.att]?.a2 || null) : null,
    intel: { dir: esp >= 1, nat: esp >= 2, num: esp >= 3, comp: esp >= 4 },
  })));
  // krigsrök över länder som just nu invaderas eller är i öppet krig med spelaren
  const zones = new Set((world?.moving || []).map((m) => m.target));
  for (const [tid, w] of Object.entries(state.solo?.wars || {})) {
    if (w.status && w.status !== 'justifying') zones.add(tid);
  }
  globe.setWarZones([...zones].map((cid) => ({ ll: capitalLL(cid) })));
}

// efter AI-världsförändring: rita om + (TV) broadcasta till alla spelare
function worldChanged() {
  applyState();
  if (state.mode === 'tv') broadcastState();
}

setInterval(() => {
  const s = state.solo;
  if (!s?.clock || s.clock.paused || state.battle || document.hidden) return;
  if (state.mode === 'solo') checkArrivals();
  state.playMs = (state.playMs || 0) + 250;   // 5.39 TAKTEN: speltid i verkliga millisekunder (paus räknas inte)
  if (state.solo) state.solo.playMs = (state.solo.playMs || 0) + 250;   // 5.40: sparas, för spärren 30–40 min
  s.clock.acc += 250;
  let ticked = false;
  while (s.clock.acc >= s.clock.msPerDay) {
    s.clock.acc -= s.clock.msPerDay;
    tickDay();
    ticked = true;
  }
  if (ticked) renderResbar();
  globe.setDayFloat(s.clock.day + s.clock.acc / s.clock.msPerDay);
  // raketramp i hemlandet när rymdnära forskning finns
  const r = s.nation?.research || {};
  globe.setPlayerLaunch((r.aircraft >= 3 || r.nuclear >= 1 || r.satellites >= 1) ? capitalLL(s.home) : null);
  // satellitnätverket på globen speglar forskningen
  globe.setSatCoverage(s.home ? { center: capitalLL(s.home), ang: satCoverage(s.nation), tier: r.satellites || 0 } : null);
}, 250);

$('#pausebtn').addEventListener('click', () => {
  const s = state.solo;
  if (!s?.clock) return;
  s.clock.paused = !s.clock.paused;
  renderResbar();
});

// ---------- NATION-panelen ----------
let natTab = 'oversikt';
let natIdeoPick = null;   // förhandsvald ideologi (bekräftas i rutan längst ner)

// rubriken i NATION-panelen (V5.12: följer med när landet byter namn)
function setNatTitle() {
  const s = state.solo;
  const home = globe.getCountry(s?.home);
  const form = s?.nation?.formation;
  $('#natname').textContent = form
    ? `${form.icon} ${form.name.toUpperCase()} — ${home?.name.toUpperCase() || ''}`
    : `DIN NATION — ${home?.name.toUpperCase() || ''}`;
}

function openNation() {
  const s = state.solo;
  if (!s?.nation || !s.home) return;
  const home = globe.getCountry(s.home);
  const fact = state.facts[s.home] || {};
  setNatTitle();
  const flag = $('#natflag');
  const spec = myFlagSpec();   // V5.20: din egen flagga
  if (spec) { flag.src = flagDataUrl(spec, 80); flag.style.display = 'block'; }
  else if (fact.a2) { flag.src = `https://flagcdn.com/w80/${fact.a2.toLowerCase()}.png`; flag.style.display = 'block'; }
  else flag.style.display = 'none';
  renderNationTab();
  $('#nation').classList.add('show');
}

function modSummary(mods, max = 4) {
  return Object.entries(mods).slice(0, max)
    .map(([k, v]) => `${STATS[k]?.name || k} ${v > 0 ? '+' : ''}${v}`)
    .join(', ');
}

// V5.6: STATISTIK — verkliga mått för ditt rike, vart de är på väg och din
// plats i världen. Lagarna slår igenom dag för dag, så "→" visar målet.
// V5.8: 224 mått — en sökruta och hopfällbara grupper gör fliken överblickbar.
// Ekonomi och brott är utfällda från start; en sökning visar träffar i alla grupper.
let statQuery = '';
let lawQuery = '';   // V5.18: sökrutan i LAGAR
const statShut = new Set(IND_GROUPS.map((g) => g.id).filter((id) => !['eko', 'fin', 'dmk', 'brt', 'dem', 'rel'].includes(id)));   // V5.16: demokratin och statsfinanserna öppna
const PYRAMID_GROUP = IND_GROUPS.some((x) => x.id === 'dem') ? 'dem' : 'bef';

// V5.10: befolkningspyramiden — män till vänster, kvinnor till höger, äldst överst.
// Staplarna visar dit din politik leder; den streckade ramen är hur det såg ut från start.
function pyramidHtml(now, start) {
  if (!now?.male?.length) return '';
  const max = Math.max(...now.male, ...now.female, ...(start ? [...start.male, ...start.female] : [])) || 1;
  const pct = (v) => (100 * v / max).toFixed(1) + '%';
  const rows = [];
  for (let i = now.groups.length - 1; i >= 0; i--) {
    const m = now.male[i], f = now.female[i];
    const tip = `${now.groups[i]} ÅR: ${people(m / PEOPLE_PER_MAN)} MÄN, ${people(f / PEOPLE_PER_MAN)} KVINNOR`;
    rows.push(`<div class="prow" title="${tip}">`
      + `<span class="pm"><i style="width:${pct(m)}"></i>${start ? `<b style="width:${pct(start.male[i])}"></b>` : ''}</span>`
      + `<span class="pg">${now.groups[i]}</span>`
      + `<span class="pf"><i style="width:${pct(f)}"></i>${start ? `<b style="width:${pct(start.female[i])}"></b>` : ''}</span></div>`);
  }
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const median = Number.isFinite(now.medianAge) ? now.medianAge.toFixed(1).replace('.', ',') : '–';
  const was = start && Number.isFinite(start.medianAge) && Math.abs(start.medianAge - now.medianAge) >= 0.1
    ? ` <span class="pwas">(FRÅN START ${start.medianAge.toFixed(1).replace('.', ',')})</span>` : '';
  return `<div class="pyr"><div class="ptitle2">\u{1F4CA} BEFOLKNINGSPYRAMID${now.estimated ? ' <span class="est">~</span>' : ''}</div>`
    + `<div class="plegend"><span class="lm">\u{2642} MÄN ${people(sum(now.male) / PEOPLE_PER_MAN)}</span>`
    + `<span>MEDIANÅLDER ${median} ÅR${was}</span>`
    + `<span class="lf">KVINNOR ${people(sum(now.female) / PEOPLE_PER_MAN)} \u{2640}</span></div>`
    + rows.join('')
    + `<div class="pnote">STAPLARNA = DIT DIN POLITIK LEDER · STRECKAT = SOM DET VAR FRÅN START</div></div>`;
}

function applyStatFilter(body) {
  const q = statQuery.trim().toUpperCase();
  for (const grp of body.querySelectorAll('.natgroup[data-g]')) {
    let hits = 0;
    for (const row of grp.querySelectorAll('.indrow')) {
      const ok = !q || row.dataset.k.includes(q);
      row.style.display = ok ? '' : 'none';
      if (ok) hits++;
    }
    // pyramiden syns när man söker på något som har med befolkningen att göra
    const pyr = grp.querySelector('.pyr');
    const pyrHit = /PYRAMID|ÅLDER|BEFOLKNING|DEMOGRAFI|MÄN|KVINNOR/.test(q);
    if (pyr) pyr.style.display = q && !pyrHit ? 'none' : '';
    grp.style.display = q && !hits && !(pyr && pyrHit) ? 'none' : '';
    grp.classList.toggle('shut', !q && statShut.has(grp.dataset.g));
  }
  const all = body.querySelector('#statall');
  if (all) all.textContent = statShut.size ? 'VISA ALLA' : 'FÄLL IHOP ALLA';
}

function renderStatsTab(body) {
  const typing = document.activeElement?.id === 'statq';
  body.innerHTML = '';
  const now = myIndicators();
  const goal = myIndicators(true);
  if (!now) {
    body.innerHTML = '<div class="natgroup" style="font-size:7px;color:var(--holo-dim)">STATISTIKEN LADDAS…</div>';
    return;
  }
  const rows = computeIndicatorRows();
  const place = {};
  for (const d of INDICATORS) {
    const me = rankBy(rows, d.id).find((r) => r.mine);
    if (me) place[d.id] = me.place;
  }
  const intro = document.createElement('div');
  intro.style.cssText = 'font-size:6px;color:var(--holo-dim);line-height:2;margin-bottom:8px';
  intro.textContent = `VERKLIGA VÄRDEN FÖR DITT RIKE. LAGAR, IDEOLOGI OCH FORSKNING FLYTTAR DEM — I VERKLIG TAKT: PRISER OCH FÖRTROENDE PÅ MÅNADER, ARBETSLÖSHET OCH BROTT PÅ ETT PAR ÅR, UTBILDNING, LIVSLÄNGD OCH BEFOLKNING PÅ ÅRTIONDEN. PILEN VISAR VART VÄRDET ÄR PÅ VÄG. # = DIN PLATS AV ${rows.length} RIKEN. ~ = UPPSKATTAT. (1 SPELÅR = 120 DAGAR)`;
  body.appendChild(intro);
  const bar = document.createElement('div');
  bar.className = 'statbar';
  bar.innerHTML = `<input id="statq" type="search" autocomplete="off" placeholder="SÖK BLAND ${INDICATORS.length} MÅTT — T.EX. STÖLD, BNP, EL">`
    + '<button class="lawopt" id="statall"></button>';
  body.appendChild(bar);
  const input = bar.querySelector('#statq');
  input.value = statQuery;
  input.addEventListener('input', () => { statQuery = input.value; applyStatFilter(body); });
  bar.querySelector('#statall').addEventListener('click', () => {
    if (statShut.size) statShut.clear();
    else for (const g of IND_GROUPS) statShut.add(g.id);
    applyStatFilter(body);
  });
  const parts = myRealmParts();
  for (const g of IND_GROUPS) {
    const list = INDICATORS.filter((x) => x.group === g.id);
    const grp = document.createElement('div');
    grp.className = 'natgroup';
    grp.dataset.g = g.id;
    grp.innerHTML = `<div class="gtitle gtoggle">${g.icon} ${g.name} <span class="gcount">(${list.length})</span></div>`;
    grp.querySelector('.gtitle').addEventListener('click', () => {
      if (statShut.has(g.id)) statShut.delete(g.id); else statShut.add(g.id);
      applyStatFilter(body);
    });
    // V5.10: befolkningspyramiden överst i demografigruppen
    if (g.id === PYRAMID_GROUP) {
      const s = state.solo;
      const box = document.createElement('div');
      box.innerHTML = pyramidHtml(
        realmPyramid(parts, statTotals(s.stats), baselineTotalsOf, s.nation?.laws),
        realmPyramid(parts, null, baselineTotalsOf, null));
      if (box.firstElementChild) grp.appendChild(box.firstElementChild);
    }
    const grid = document.createElement('div');
    grid.className = 'indgrid';
    for (const d of list) {
      const v = now[d.id], t = goal?.[d.id];
      const moving = Number.isFinite(t) && Number.isFinite(v) && fmtInd(d.id, t) !== fmtInd(d.id, v);
      const good = d.better === 'high' ? t > v : d.better === 'low' ? t < v : null;
      const est = parts.some((p) => isEstimated(p.cid, d.id));
      const row = document.createElement('div');
      row.className = 'indrow';
      row.dataset.k = `${d.name} ${d.desc} ${g.name}`.toUpperCase();
      row.innerHTML = `<span class="iname">${d.name.toUpperCase()}<small>${d.desc.toUpperCase()}</small></span>`
        + `<span class="ival">${est ? '<span class="est">~</span>' : ''}${fmtInd(d.id, v)}`
        + (moving ? `<span class="to ${good == null ? 'flat' : good ? 'good' : 'bad'}">\u{2192} ${fmtInd(d.id, t)}</span>` : '')
        + `</span><span class="irank">${place[d.id] ? '#' + place[d.id] : ''}</span>`;
      grid.appendChild(row);
    }
    grp.appendChild(grid);
    body.appendChild(grp);
  }
  applyStatFilter(body);
  // en omritning mitt i en sökning (t.ex. när en modifierare kommer) tappar inte rutan
  if (typing) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
}

// V5.6: vad en lag skulle göra med den verkliga statistiken — visas i
// förhandsrutan bredvid nationsvärdena när man hovrar ett alternativ
function indicatorPreview(deltaMods, laws2 = null, cat = null, o = null) {
  const s = state.solo;
  if (!s?.stats || !hasIndicatorData()) return '';
  const T = statTotals(s.stats);
  const T2 = addStatDelta(T, deltaMods || {});   // V5.23: forskningen över 100 räknas också
  const parts = myRealmParts();
  const laws = s.nation?.laws || null;
  const a = realmIndicators(parts, T, {}, baselineTotalsOf, laws);
  const b = realmIndicators(parts, T2, {}, baselineTotalsOf, laws2 || laws);
  // V5.13: skulden flyttas inte direkt — politiken blir ett under- eller överskott hos banken
  const dd = (b?.debt ?? 0) - (a?.debt ?? 0);
  const budget = Math.abs(dd) >= 0.5
    ? `<span class="${dd > 0 ? 'dn' : 'dp'}">\u{1F3E6} ${dd > 0 ? 'STATEN LÅNAR' : 'ÖVERSKOTT BETALAR AV'} ${fmtNum(Math.abs(dd) / 10)} % AV BNP MER PER ÅR</span>` : '';
  // V5.24: ✨, 💀 och kraftigt buffade val visar fler mått, och lagens egna mått först
  const big = !!(o && (o.brutal || o.utopia || (o.tune?.indSpeed || 1) >= 4));
  const n = big ? 9 : 4;
  let all = biggestChanges(a, b, 60).filter((c) => c.id !== 'debt' && c.id !== 'interestpay');
  if (big && cat) {
    // lagens egna mått (utan 💀-spridningen) först, och först av allt de i lagens egen grupp
    const rip = o.brutal ? rippleFxIds(cat) : new Set();
    const own = lawFxIds(cat, o.id).filter((id) => !rip.has(id));
    const cnt = {};
    for (const id of own) { const g = IND[id]?.group; if (g) cnt[g] = (cnt[g] || 0) + 1; }
    const home = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0];
    const rank = (c) => (IND[c.id]?.group === home && own.includes(c.id) ? 0 : own.includes(c.id) ? 1 : 2);
    all = [...all.filter((c) => rank(c) === 0).slice(0, 7), ...all.filter((c) => rank(c) === 1), ...all.filter((c) => rank(c) === 2)];
  }
  const ch = all.slice(0, n);
  // V5.24: lagar som utvisar säger hur många som tvingas lämna landet (main.js: tickIndLag, s.expelled)
  let exp = '';
  if (o && (o.tune?.indSpeed || 1) > 1.5 && Number.isFinite(a?.migrants) && Number.isFinite(b?.migrants) && b.migrants < a.migrants - 0.5
    && cat && lawFxIds(cat, o.id).includes('migrants')) {
    const gone = Math.max(0, a.migrants - b.migrants) + Math.max(0, (a.secondgen ?? 0) - (b.secondgen ?? 0));
    exp = `<span class="dn">\u{1F9F3} ${fmtInd('migstock', gone / 100 * (a.pop || 0))} MÄNNISKOR TVINGAS LÄMNA LANDET</span>`;
  }
  const extra = [exp, budget].filter(Boolean).join(' &nbsp;\u{00B7}&nbsp; ');
  if (!ch.length) return extra ? '<br>' + extra : '';
  return '<br>\u{1F4CA} ' + ch.map((c) => `<span class="${c.good == null ? 'dc' : c.good ? 'dp' : 'dn'}">`
    + `${c.name.toUpperCase()} ${fmtInd(c.id, c.from)} \u{2192} ${fmtInd(c.id, c.to)}</span>`).join(' &nbsp;\u{00B7}&nbsp; ')
    + (extra ? ' &nbsp;\u{00B7}&nbsp; ' + extra : '');
}

// ---------- V5.18 LAG OCH ORDNING: fliken BROTT ----------
// Hela brottsläget på ett ställe: hur mycket och vilka brott, rättskedjan från brott
// till fängelse, vad som driver brotten, lagarna som höjer och sänker dem, de
// farligaste och tryggaste städerna och brottskrönikan.
const CRIME_FAMILIES = [
  { icon: '\u{1F52A}', name: 'VÅLD', ids: ['homicide', 'assault', 'threats', 'robbery', 'knifecrime', 'shootings', 'bombings', 'kidnapping', 'arson', 'harass', 'hatecrime'] },
  { icon: '\u{1F3E0}', name: 'STÖLD & SKADEGÖRELSE', ids: ['theft', 'burglary', 'cartheft', 'biketheft', 'pickpocket', 'shoplift', 'vandalism', 'graffiti', 'trespass'] },
  { icon: '\u{1F578}\u{FE0F}', name: 'GÄNG & NARKOTIKA', ids: ['gangs', 'gangmurders', 'extortion', 'weapons', 'drugcrime', 'druguse', 'drugdeaths', 'trafficking', 'smuggling'] },
  { icon: '\u{1F4BB}', name: 'BEDRÄGERIER & NÄTBROTT', ids: ['fraud', 'elderfraud', 'cybercrime', 'idtheft', 'hacking', 'ransomware', 'counterfeit', 'forgery'] },
  { icon: '\u{1F4BC}', name: 'EKOBROTT', ids: ['embezzle', 'insider', 'bribery', 'moneylaundering', 'taxevasion', 'welfarefraud', 'laborcrime', 'shadow'] },
  { icon: '\u{1F697}', name: 'TRAFIK, NATUR & UNGA', ids: ['dui', 'hitrun', 'traffic', 'speeding', 'youthcrime', 'animalcruelty', 'envcrime', 'poaching', 'illegallog'] },
];
extendCrimeFamilies(CRIME_FAMILIES);   // V5.24 BROTT 2: de nya brotten och tre nya familjer
// vad som driver brotten: 'up' = mer av det ger mer brott
const CRIME_DRIVERS = [
  ['unemp', 'ARBETSLÖSHET', 'up', 'DRIVER STÖLD OCH VÅLD'], ['youthunemp', 'UNGDOMSARBETSLÖSHET', 'up', 'UNGA UTAN JOBB DRAS TILL GÄNGEN'],
  ['gini', 'INKOMSTSKILLNADER', 'up', 'KLYFTOR GER VÅLD OCH RÅN'], ['exclusion', 'UTANFÖRSKAP', 'up', 'GÄNGEN VÄXER I UTANFÖRSKAPET'],
  ['poverty', 'FATTIGDOM', 'up', 'FATTIGDOM GER STÖLD'], ['alcohol', 'ALKOHOL', 'up', 'GER MISSHANDEL OCH RATTFYLLERI'],
  ['druguse', 'NARKOTIKABRUK', 'up', 'GÄNGEN LEVER PÅ NARKOTIKAN'], ['gangs', 'GÄNGMEDLEMMAR', 'up', 'GÄNGEN SKJUTER OCH SPRÄNGER'],
  ['police', 'POLISER', 'down', 'POLISEN FÖREBYGGER OCH KLARAR UPP'], ['clearance', 'UPPKLARADE BROTT', 'down', 'BROTT SOM KLARAS UPP AVSKRÄCKER'],
  ['policetrust', 'FÖRTROENDE FÖR POLISEN', 'down', 'FÖRTROENDE GER FLER VITTNEN'],
  ['prisoners', 'FÅNGAR', 'down', 'DEN SOM SITTER INNE BEGÅR INGA BROTT, MEN DET ÄR DYRT'],
];
const crimeCount = (n) => (Number.isFinite(n) ? fmtInd('crimecount', n) : '–');

function crimeSpark(hist, start) {
  const pts = (hist || []).filter((h) => Number.isFinite(h.i));
  if (pts.length < 2) return '<div class="crnote">KURVAN VÄXER FRAM MÅNAD FÖR MÅNAD — EN PUNKT VAR 30:E DAG</div>';
  const W = 600, H = 70, vals = pts.map((p) => p.i);
  let lo = Math.min(...vals, start || vals[0]), hi = Math.max(...vals, start || vals[0]);
  if (hi - lo < 4) { hi += 2; lo -= 2; }
  const x = (i) => (i / (pts.length - 1)) * W;
  const y = (v) => H - 4 - ((v - lo) / (hi - lo)) * (H - 8);
  const line = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.i).toFixed(1)}`).join(' ');
  return `<svg class="crspark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`
    + (start ? `<line class="ref" x1="0" x2="${W}" y1="${y(start).toFixed(1)}" y2="${y(start).toFixed(1)}"/>` : '')
    + `<polyline points="${line}"/></svg>`
    + `<div class="crlbl"><span>DAG ${pts[0].d}</span><span>STRECKAT = STARTLÄGET (${fmtInd('crimeidx', start)})</span><span>DAG ${pts[pts.length - 1].d}</span></div>`;
}

// brottsligheten stad för stad: landets nivå, större städer lite mer, en polisstation
// eller övervakningscentral i staden drar ner den
function crimeCities(now, goal) {
  const s = state.solo;
  const T = statTotals(s.stats);
  const k = goal?.crimeidx > 0 && now?.crimeidx > 0 ? now.crimeidx / goal.crimeidx : 1;
  const out = [];
  for (const p of myRealmParts()) {
    const ci = realmIndicators([{ cid: p.cid, share: 1 }], T, {}, baselineTotalsOf, s.nation?.laws)?.crimeidx;
    if (!Number.isFinite(ci)) continue;
    const list = cityPanelCities(p.cid);
    const ps = list.map(({ city }) => city.p || 1e4).sort((a, b) => a - b);
    const med = ps[ps.length >> 1] || 1e5;
    for (const { city, i } of list) {
      const b = new Set(s.cityB?.[`${p.cid}:${i}`] || []);
      let f = ((city.p || 1e4) / med) ** 0.08;
      if (b.has('polis')) f *= 0.85;
      if (b.has('overvakning')) f *= 0.9;
      if (b.has('skola')) f *= 0.97;
      out.push({ name: city.n || '?', v: ci * k * f, b, cap: !!city.c });
    }
  }
  return out;
}

// lagarna som höjer och sänker brotten mest (hemlandet: lagen mot startläget)
function crimeLaws() {
  const s = state.solo;
  const laws = s.nation?.laws || {};
  const T = statTotals(s.stats);
  const home = [{ cid: s.home, share: 1 }];
  const base = realmIndicators(home, T, {}, baselineTotalsOf, laws)?.crimeidx;
  if (!(base > 0)) return [];
  const out = [];
  for (const [cat, opt] of Object.entries(laws)) {
    const L = LAWS[cat];
    const def = L?.options.find((o) => o.default);
    if (!def || def.id === opt) continue;
    const o = L.options.find((x) => x.id === opt);
    if (!o) continue;
    const T2 = { ...T };
    for (const [k, v] of Object.entries(o.mods || {})) T2[k] = (T2[k] || 0) - v;
    const v2 = realmIndicators(home, T2, {}, baselineTotalsOf, { ...laws, [cat]: def.id })?.crimeidx;
    if (v2 > 0) out.push({ cat, o, d: base / v2 - 1 });
  }
  return out;
}

function renderCrimeTab(body) {
  const s = state.solo;
  body.innerHTML = '';
  crimeSubBar(body);   // STRAFFEN: underflikarna
  if (crimeSub === 'straffen') return renderSentTab(body, sentApi());
  const now = myIndicators(), goal = myIndicators(true);
  if (!now || !Number.isFinite(now.crimeidx)) {
    body.innerHTML = '<div class="natgroup crnote">BROTTSSTATISTIKEN LADDAS…</div>';
    return;
  }
  const rows = computeIndicatorRows();
  const placeOf = (id) => rankBy(rows, id).find((r) => r.mine)?.place;
  const pop = now.pop || 1;
  const per = (id) => (IND[id]?.fmt === 'per100k' ? (now[id] || 0) * pop / 1e5 : IND[id]?.fmt === 'permillion' ? (now[id] || 0) * pop / 1e6 : null);
  // brotten per 100 000 visas som bara talet — enheten står i rubriken
  const cv = (id, x) => (IND[id]?.fmt !== 'per100k' || !Number.isFinite(x) ? fmtInd(id, x) : x < 1 ? x.toFixed(2).replace('.', ',') : fmtNum(x));
  const arrow = (id, short = false) => {
    const v = now[id], t = goal?.[id], d = IND[id];
    if (!Number.isFinite(t) || !Number.isFinite(v) || fmtInd(id, t) === fmtInd(id, v)) return '';
    const good = d?.better === 'high' ? t > v : d?.better === 'low' ? t < v : null;
    return ` <span class="${good == null ? 'flat' : good ? 'good' : 'bad'}">\u{2192} ${short ? cv(id, t) : fmtInd(id, t)}</span>`;
  };
  const wrap = document.createElement('div');
  wrap.className = 'crtab';
  const rise = crimeRise(now);
  const pct = Math.round((rise - 1) * 100);
  const pl = placeOf('crimeidx');
  const prisonersN = (now.prisoners || 0) * pop / 1e5;
  const tiles = [
    ['\u{1F6A8}', 'BROTTSLIGHET', fmtInd('crimeidx', now.crimeidx) + arrow('crimeidx'),
      `100 = ETT TYPISKT LAND${pl ? ` \u{00B7} #${pl} AV ${rows.length}` : ''}${Math.abs(pct) >= 1 ? ` \u{00B7} <span class="${pct > 0 ? 'bad' : 'good'}">${pct > 0 ? '+' : ''}${pct} % SEDAN START</span>` : ''}`],
    ['\u{1F4CB}', 'ANMÄLDA BROTT PER ÅR', crimeCount(now.crimecount), `UNGEFÄR ${crimeCount((now.crimecount || 0) / 365)} OM DAGEN`],
    ['\u{1F6E1}\u{FE0F}', 'TRYGGHET', fmtInd('feelsafe', now.feelsafe) + arrow('feelsafe'), 'KÄNNER SIG TRYGGA UTE PÅ KVÄLLEN'],
    ['\u{1F50E}', 'UPPKLARADE BROTT', fmtInd('clearance', now.clearance) + arrow('clearance'), `MORDEN: ${fmtInd('murdersolved', now.murdersolved)}`],
    ['\u{1F52B}', 'SKJUTNINGAR PER ÅR', crimeCount(per('shootings')), `${fmtInd('shootings', now.shootings)} \u{00B7} SPRÄNGNINGAR ${crimeCount(per('bombings'))}`],
    ['\u{1F46E}', 'POLISER', crimeCount(per('police')), `${fmtInd('police', now.police)} \u{00B7} VÄKTARE ${crimeCount(per('guards'))}`],
    ['\u{26D3}\u{FE0F}', 'FÅNGAR', crimeCount(prisonersN), `${fmtInd('prisoners', now.prisoners)} \u{00B7} FYLLT TILL ${fmtInd('prisonocc', now.prisonocc)}`],
    ['\u{1F620}', 'OTRYGGHETEN', `${Math.round(s.griev?.trygghet || 0)} / 100`, 'MISSNÖJET ÖVER BROTTEN (LÄGET I LANDET)'],
  ];
  tiles.push(...br2Tiles(now, { per, crimeCount, fmtInd, arrow }));   // V5.24 BROTT 2
  let h = `<div class="crintro">ALLA BROTT I RIKET, I VERKLIGA TAL. LAGAR, POLIS, ARBETSLÖSHET, KLYFTOR OCH GÄNG FLYTTAR DEM — PÅ ETT PAR ÅR, INTE PÅ EN DAG. PILEN VISAR VART DE ÄR PÅ VÄG. ~ = UPPSKATTAT.</div>`;
  h += '<div class="crtiles">' + tiles.map(([i, t, v, sub]) => `<div class="crtile"><div class="ct">${i} ${t}</div><div class="cv">${v}</div><div class="cs">${sub}</div></div>`).join('') + '</div>';
  // kurvan
  h += `<div class="natgroup"><div class="gtitle">\u{1F4C8} BROTTSLIGHETEN ÖVER TID</div>${crimeSpark(s.crimeHist, s.crimeStart)}</div>`;
  // V5.24 BROTT 2: brotten i siffror per familj, de som ökar och minskar mest, uppklaringen per brottstyp
  const plain0 = realmIndicators(myRealmParts(), null, {}, baselineTotalsOf, null, true) || {};
  h += br2TabHtml({ now, plain: plain0, IND, families: CRIME_FAMILIES, fmtInd, fmtNum, crimeCount, worldMedian,
    isEst: (id) => isEstimated(s.home, id) });
  // brotten
  for (const fam of CRIME_FAMILIES) {
    const ids = fam.ids.filter((id) => IND[id] && Number.isFinite(now[id]));
    if (!ids.length) continue;
    const famN = ids.reduce((a, id) => a + (IND[id].fmt === 'per100k' && IND[id].better === 'low' ? per(id) : 0), 0);   // V5.24
    h += `<div class="natgroup"><div class="gtitle">${fam.icon} ${fam.name} <span class="gcount">${famN > 0 ? `\u{2248} ${crimeCount(famN)} BROTT PER ÅR \u{00B7} ` : ''}PER 100 000 OCH ÅR \u{00B7} MOT VÄRLDEN \u{00B7} PLATS</span></div>`;
    for (const id of ids) {
      const d = IND[id], v = now[id], med = worldMedian(id);
      const r = med > 0 ? v / med : 1;
      const pos = Math.max(2, Math.min(98, 50 + 25 * Math.log2(Math.max(1e-3, r))));
      const bad = d.better === 'low' ? r > 1.05 : d.better === 'high' ? r < 0.95 : null;
      const col = bad == null ? 'var(--amber)' : bad ? 'var(--red)' : '#4ae37a';
      const n = per(id);
      const place = placeOf(id);
      h += `<div class="crrow"><span class="crn">${d.name.toUpperCase()}<small>${d.desc.toUpperCase()}</small></span>`
        + `<span class="crv">${isEstimated(s.home, id) ? '<span class="est">~</span>' : ''}${cv(id, v)}${arrow(id, true)}${n != null ? `<small>${crimeCount(n)} PER ÅR</small>` : ''}</span>`
        + `<span class="crb" title="JÄMFÖRT MED MEDIANLANDET I VÄRLDEN"><i style="left:${Math.min(50, pos)}%;width:${Math.abs(pos - 50)}%;background:${col}"></i><em>${med > 0 ? fmtNum(r) + '\u{00D7} VÄRLDEN' : ''}</em></span>`
        + `<span class="crp">${place ? '#' + place : ''}</span></div>`;
    }
    h += '</div>';
  }
  // rättskedjan
  const reported = now.crimecount || 0;
  const committed = reported / Math.max(0.05, 1 - (now.darkfigure ?? 50) / 100);
  const chain = [
    ['\u{1F319}', 'BROTT SOM BEGÅS', committed, `MÖRKERTAL ${fmtInd('darkfigure', now.darkfigure)} — ANMÄLS ALDRIG`],
    ['\u{1F4CB}', 'ANMÄLS', reported, 'TILL POLISEN'],
    ['\u{1F50E}', 'KLARAS UPP', reported * (now.clearance || 0) / 100, `${fmtInd('clearance', now.clearance)} AV DE ANMÄLDA`],
    ['\u{2696}\u{FE0F}', 'LAGFÖRS', (now.convicted || 0) * pop / 1e5, `VÄNTAN PÅ DOM ${fmtInd('courtwait', now.courtwait)} \u{00B7} HÄKTADE UTAN DOM ${fmtInd('detention', now.detention)}`],
    ['\u{26D3}\u{FE0F}', 'SITTER I FÄNGELSE', prisonersN, `STRAFFTID ${fmtInd('sentence', now.sentence)} \u{00B7} RYMNINGAR ${fmtInd('prisonescape', now.prisonescape)}`],
    ['\u{1F501}', 'ÅTERFALLER INOM TRE ÅR', prisonersN * (now.recidivism || 0) / 100, `${fmtInd('recidivism', now.recidivism)} AV DE SOM SLÄPPS`],
  ];
  h += `<div class="natgroup crfun"><div class="gtitle">\u{2696}\u{FE0F} RÄTTSKEDJAN — FRÅN BROTT TILL STRAFF</div>`
    + chain.map(([i, t, n, sub]) => `<div class="fr"><span>${i} ${t}<small>${sub}</small></span>`
      + `<span><span class="fb" style="width:${Math.max(1.5, 100 * Math.sqrt(Math.max(0, n) / Math.max(1, committed))).toFixed(1)}%"></span><span class="fn">${crimeCount(n)}</span></span></div>`).join('')
    + '</div>';
  // orsakerna
  const plain = realmIndicators(myRealmParts(), null, {}, baselineTotalsOf, null, true) || {};
  h += `<div class="natgroup"><div class="gtitle">\u{1F9ED} VAD DRIVER BROTTEN — VID START OCH NU</div>`;
  for (const [id, name, dir, why] of CRIME_DRIVERS) {
    const a = plain[id], b = now[id];
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    const same = fmtInd(id, a) === fmtInd(id, b);
    const worse = same ? null : (b > a) === (dir === 'up');
    h += `<div class="crdrv"><span>${name}</span><span>${fmtInd(id, a)} \u{2192} <b class="${worse == null ? '' : worse ? 'bad' : 'good'}">${fmtInd(id, b)}</b></span>`
      + `<small>${same ? 'SOM VID START' : (worse ? '\u{25B2} HÖJER BROTTEN' : '\u{25BC} SÄNKER BROTTEN') + ' \u{2014} ' + why}</small></div>`;
  }
  h += '</div>';
  // lagarna
  const cl = crimeLaws();
  const up = cl.filter((x) => x.d > 0.01).sort((a, b) => b.d - a.d).slice(0, 6);
  const down = cl.filter((x) => x.d < -0.01).sort((a, b) => a.d - b.d).slice(0, 6);
  const lawLine = (x) => `<div><span>${(LAW_SV[x.cat] || LAWS[x.cat].name).toUpperCase()}: ${x.o.name.toUpperCase()}</span><span class="${x.d > 0 ? 'bad' : 'good'}">${x.d > 0 ? '+' : ''}${Math.round(x.d * 100)} %</span></div>`;
  h += `<div class="natgroup"><div class="gtitle">\u{1F4DC} DINA LAGAR OCH BROTTEN</div><div class="crcols">`
    + `<div class="crlist"><div class="sub">\u{25B2} HÖJER BROTTSLIGHETEN</div>${up.map(lawLine).join('') || '<div class="sub">INGEN AV DINA LAGAR</div>'}</div>`
    + `<div class="crlist"><div class="sub">\u{25BC} SÄNKER BROTTSLIGHETEN</div>${down.map(lawLine).join('') || '<div class="sub">INGEN AV DINA LAGAR ÄN — PRÖVA POLISEN, STRAFFEN ELLER VAPENLAGARNA</div>'}</div>`
    + '</div><div class="crnote">JÄMFÖRT MED OM LAGEN STOD KVAR I STARTLÄGET, I HEMLANDET.</div></div>';
  // städerna
  const cities = crimeCities(now, goal).sort((a, b) => b.v - a.v);
  if (cities.length) {
    const cityLine = (c) => `<div><span>${c.cap ? '\u{2B50} ' : ''}${escHtml(String(c.name).toUpperCase())}${c.b.has('polis') ? ' \u{1F693}' : ''}${c.b.has('overvakning') ? ' \u{1F4F9}' : ''}</span><span class="${c.v > 120 ? 'bad' : c.v < 70 ? 'good' : 'flat'}">${fmtNum(c.v)}</span></div>`;
    const n = Math.min(6, Math.ceil(cities.length / 2));
    h += `<div class="natgroup"><div class="gtitle">\u{1F3D9}\u{FE0F} STÄDERNA — BROTTSLIGHET (100 = ETT TYPISKT LAND)</div><div class="crcols">`
      + `<div class="crlist"><div class="sub">FARLIGAST</div>${cities.slice(0, n).map(cityLine).join('')}</div>`
      + `<div class="crlist"><div class="sub">TRYGGAST</div>${cities.slice(-n).reverse().map(cityLine).join('')}</div>`
      + '</div><div class="crnote">\u{1F693} POLISSTATION OCH \u{1F4F9} ÖVERVAKNINGSCENTRAL SÄNKER BROTTEN I SIN STAD. DE STÖRSTA STÄDERNA HAR LITE MER BROTT.</div></div>';
  }
  // krönikan
  h += `<div class="natgroup crnews"><div class="gtitle">\u{1F4F0} BROTTSKRÖNIKAN</div>`
    + ((s.crimeNews || []).map((n) => `<div><span class="d">DAG ${n.d}</span>${n.i} ${escHtml(n.t)}</div>`).join('')
      || '<div class="crnote">KRÖNIKAN FYLLS PÅ EN GÅNG I MÅNADEN</div>')
    + '</div>';
  wrap.innerHTML = h;
  body.appendChild(wrap);
}

function renderNationTab() {
  const body = $('#natbody');
  document.querySelectorAll('.nattab').forEach((el) => el.classList.toggle('on', el.dataset.tab === natTab));
  // fliken styr förhandsrutans fasta höjd (se #natpreview i index.html)
  $('#nation').dataset.tab = natTab;
  recomputeNation();
  if (natTab === 'statistik') return renderStatsTab(body);
  if (natTab === 'brott') return renderCrimeTab(body);   // V5.18
  if (natTab === 'landet') return renderLandTab(body);   // V5.12
  if (natTab === 'media') return renderMediaTab(body);   // V5.20
  if (natTab === 'sociala') return renderSocialTab(body, socialUiApi());   // SOCIALA MEDIER
  if (natTab === 'myndigheter') return renderAgencyTab(body);   // V5.21
  if (natTab === 'budget') return renderBudgetTab(body, budgetApi());   // BUDGETEN
  if (natTab === 'banken') return renderBankTab(body);   // V5.13
  if (natTab === 'handel') return renderTradeTab(body);   // 5.39 HANDELN
  if (natTab === 'lagar') return renderLawsTab(body);
  if (natTab === 'ideologi') return renderIdeologyTab(body);
  if (natTab === "forskning") return renderResearchTab(body);
  if (natTab === "modifierare") return renderModifiersTab(body);
  if (natTab === "kabinett") return renderCabinetTab(body);
  if (natTab === "block") return renderBlocTab(body);
  const stats = state.solo.stats;
  body.innerHTML = '';
  body.appendChild(realityBox());   // V5.16: demokratin, missnöjet och statskassan överst

  // ARMÉ-sektionen: bygg enheter med pengar + manpower + tillgångskrav
  const s = state.solo;
  const armyDiv = document.createElement('div');
  armyDiv.className = 'natgroup';
  const at = document.createElement('div');
  at.className = 'gtitle';
  at.textContent = '▸ ARMÉ & PRODUKTION';
  armyDiv.appendChild(at);
  const owned = ownedResources();
  const comp = s.army ? compOf(s.army.units) : null;
  const info = document.createElement('div');
  info.style.cssText = 'font-size:7px;color:var(--holo-dim);margin-bottom:4px;line-height:1.8';
  info.innerHTML = (s.army
    ? `NUVARANDE STYRKA: ${soldiersText(s.army.units)} — ${compText(comp)} FÖRBAND &nbsp;•&nbsp; DINA TILLGÅNGAR: ${[...owned].map((r) => RESOURCES[r].icon).join(' ') || '–'}`
    : 'INGEN ARMÉ — EN NY MOBILISERAS EFTER NEDERLAG')
    + (s.leader ? `<br>\u{1F3A9} LEDARE: ${s.leader.n.toUpperCase()} (${leaderDesc(s.leader)})` : '');
  armyDiv.appendChild(info);
  const build = document.createElement('div');
  build.className = 'armybuild';
  const grupp = forbandGrupp();
  for (const [type, b] of Object.entries(UNIT_BUILD)) {
    const missing = b.needs.filter((r) => !owned.has(r));
    const fCost = Math.round(b.money * (FACTIONS[s.faction]?.cost?.[type] ?? 1)) * grupp, fMan = b.man * grupp, dagar = forbandDagar(b, grupp);
    const uName = UNIT_TYPES[type].name; // faktionens namn efter applyFaction
    const btn = document.createElement('button');
    btn.className = 'armybtn';
    btn.innerHTML = `${grupp > 1 ? grupp + ' \u{00D7} ' : ''}${uName}<br>${money(fCost)} + ${people(fMan)} \u{1F9CD}${b.needs.length ? '<br>KRÄVER ' + b.needs.map((r) => RESOURCES[r].icon).join('') : ''}`;
    const resReq = b.research && (s.nation.research[b.research[0]] || 0) < b.research[1]
      ? `KRÄVER FORSKNING: ${RESEARCH[b.research[0]].name.toUpperCase()} T${b.research[1]}` : null;
    const blocked = !s.army ? 'INGEN ARMÉ'
      : unitBuildingBlocked(s.home, type)
      || resReq
      || (missing.length ? 'SAKNAR ' + missing.map((r) => RESOURCES[r].name.toUpperCase()).join(', ')
      : !canAfford(fCost) ? poorWhy(fCost)
      : s.res.man < fMan ? 'FÖR LITE MANPOWER' : null);
    if (blocked) { btn.disabled = true; btn.title = blocked; }
    btn.addEventListener('click', () => {
      if (blocked) { warn(blocked); return; }
      s.res.money -= fCost;
      s.res.man -= fMan;
      s.buildQueue ||= [];
      for (let i = 0; i < grupp; i++) s.buildQueue.push({ type, name: uName, left: dagar, total: dagar });
      renderBuildCorner();
      renderResbar();
      renderNationTab();
      toast(grupp > 1 ? `\u{1F528} ${grupp} \u{00D7} ${uName} PÅBÖRJADE — KLARA ETT I TAGET, ${dagar} DAGAR VAR` : `\u{1F528} ${uName} PÅBÖRJAD — KLAR OM ${b.days} DAGAR`, 'amber');
    });
    build.appendChild(btn);
  }
  armyDiv.appendChild(build);
  body.appendChild(armyDiv);
  const planBtn = document.createElement('button');
  planBtn.className = 'btn riksplanbtn';
  planBtn.textContent = '\u{1F30D} RIKSPLANEN — BYGG I HELA RIKET';
  planBtn.addEventListener('click', openRiksplan);
  body.appendChild(planBtn);
  body.appendChild(realmListBox());   // SLÄPP FRITT: dina länder, med knappen att släppa dem

  // RIKEN & STATSFÖRBUND: utropa historiska riken (kräver grundlandet + territorier)
  // eller bilda union/konfederation/federation/imperium av dina länder
  const ownedIds = Object.keys(s.claims);
  // V5.14: bara HELA egna länder räknas för ett historiskt rike — inte lydstater
  // och inte länder där du bara tagit en del av städerna
  const fullIds = empireOwnedIds();
  const myEmpires = HISTORICAL_EMPIRES.filter((e) => e.core === s.home);
  if (ownedIds.length >= 2 || myEmpires.length) {
    const fDiv = document.createElement('div');
    fDiv.className = 'natgroup';
    const ft = document.createElement('div');
    ft.className = 'gtitle';
    ft.textContent = '▸ RIKEN & STATSFÖRBUND';
    fDiv.appendChild(ft);
    if (s.nation.formation) {
      const curLine = document.createElement('div');
      curLine.style.cssText = 'font-size:8px;color:var(--amber);margin-bottom:6px';
      curLine.textContent = `NUVARANDE: ${s.nation.formation.icon} ${s.nation.formation.name.toUpperCase()}`;
      fDiv.appendChild(curLine);
      // 5.42: ett utropat historiskt rike kan ta rikets namn och fana — gratis, och det går att ångra
      const fe = s.nation.formation.type === 'empire' && HISTORICAL_EMPIRES.find((x) => x.id === s.nation.formation.id);
      if (fe) {
        const er = document.createElement('div');
        er.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 8px';
        const mk = (txt, on, title) => {
          const b = document.createElement('button');
          b.className = 'lawopt';
          b.textContent = txt;
          if (title) b.title = title;
          b.addEventListener('click', on);
          er.appendChild(b);
          return b;
        };
        if (s.ident?.empire !== fe.id) {
          mk(`\u{270F}\u{FE0F} TA NAMNET ${fe.name.toUpperCase()} (GRATIS)`, () => adoptEmpireName(fe),
            'Kartan, passet och listorna får rikets namn. Ditt enda namnbyte finns kvar.');
        } else {
          mk(`\u{21A9}\u{FE0F} TILLBAKA TILL ${(s.ident.prev?.short || globe.getCountry(s.home)?.name0 || '').toUpperCase() || 'DET GAMLA NAMNET'} (GRATIS)`, restoreOwnName);
        }
        const ef = EMPIRE_FLAGS[fe.id];
        if (ef && !(s.flag?.type === 'empire' && s.flag.id === fe.id)) mk(`\u{1F6A9} HISSA ${ef.name} (GRATIS)`, () => { hoistEmpireFlag(fe); renderNationTab(); });
        fDiv.appendChild(er);
      }
    }
    const formRow = (label, sub, cost, canForm, onForm, hoverMods) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:7px;margin:4px 0;line-height:1.8';
      const txt = document.createElement('span');
      txt.style.flex = '1';
      txt.innerHTML = `${label} <span style="color:var(--holo-dim)">${sub}</span>`;
      row.appendChild(txt);
      if (canForm) {
        const b = document.createElement('button');
        b.className = 'lawopt';
        b.textContent = `UTROPA (${cost} \u{2696}\u{FE0F})`;
        b.addEventListener('mouseenter', () => setPreview(`<span class="dc">${label} — ${cost} \u{2696}\u{FE0F}</span> &nbsp; ` + deltaHtml(hoverMods)));
        b.addEventListener('mouseleave', () => setPreview());
        b.addEventListener('click', onForm);
        row.appendChild(b);
      }
      fDiv.appendChild(row);
    };
    // V5.14: ett historiskt rike kan BARA utropas av sitt grundland — Sverige som
    // erövrar Tyskland blir inte Tyska kejsardömet, Sovjetunionen utropas av Ryssland
    for (const e of myEmpires) {
      const prog = empireProgress(e, fullIds);
      if (!prog.hasCore) continue;
      // V5.8: ALLA rikets gamla länder krävs — de som saknas visas med namn
      const formable = prog.have >= e.need && s.nation.formation?.id !== e.id;
      const missing = prog.missing.slice(0, 6).map((id) => cname(id)).join(', ') + (prog.missing.length > 6 ? ` +${prog.missing.length - 6}` : '');
      formRow(`${e.icon} ${e.name.toUpperCase()}`, `${prog.have}/${e.need} HISTORISKA LÄNDER${missing ? ' — SAKNAS: ' + missing : ''}`, 120, formable, () => {
        if (s.res.pp < 120) { warn('KRÄVER 120 \u{2696}\u{FE0F} POLITICAL POWER'); return; }
        s.res.pp -= 120;
        s.nation.formation = { type: 'empire', id: e.id, name: e.name, icon: e.icon };
        s.permMods = { ...e.mods };
        recomputeNation(); renderResbar(); renderNationTab(); renderTopbar();
        toast(`${e.icon} ${e.name.toUpperCase()} HAR UTROPATS!`, 'amber', 8000);
        globe.addFireworks(capitalLL(s.home), 9000);
        hoistEmpireFlag(e);
        adoptEmpireName(e);   // 5.42: rikets namn direkt (gratis, kan bytas tillbaka i ÖVERSIKT)
      }, e.mods);
    }
    for (const f of FEDERATION_FORMS) {
      if (ownedIds.length < f.min) continue;
      if (f.req.ideologies && !f.req.ideologies.includes(s.nation.ideology)) continue;
      if (s.nation.formation?.id === f.id) continue;
      formRow(`${f.icon} ${f.name.toUpperCase()}`, f.desc, f.ppCost, true, () => {
        if (s.res.pp < f.ppCost) { warn(`KRÄVER ${f.ppCost} \u{2696}\u{FE0F} POLITICAL POWER`); return; }
        s.res.pp -= f.ppCost;
        s.nation.formation = { type: 'federation', id: f.id, name: f.name, icon: f.icon };
        s.permMods = { ...f.mods };
        recomputeNation(); renderResbar(); renderNationTab(); renderTopbar();
        toast(`${f.icon} ${f.name.toUpperCase()} HAR BILDATS!`, 'amber', 7000);
        globe.addFireworks(capitalLL(s.home), 8000);
      }, f.mods);
    }
    body.appendChild(fDiv);
  }

  const goalStats = policyGoalStats();   // V5.16: vart värdena är på väg när lagarna slagit igenom
  for (const g of STAT_GROUPS) {
    const div = document.createElement('div');
    div.className = 'natgroup';
    const title = document.createElement('div');
    title.className = 'gtitle';
    title.textContent = '▸ ' + g.name;
    div.appendChild(title);
    for (const [id, def] of Object.entries(STATS)) {
      if (def.group !== g.id) continue;
      // V5.15: produktionsvärden visas utan tak (raw) — stapeln är full vid 100
      const v = UNCAPPED.has(id) ? (stats[id].raw ?? stats[id].total) : stats[id].total;
      const gv = UNCAPPED.has(id) ? (goalStats[id]?.raw ?? goalStats[id]?.total) : goalStats[id]?.total;
      const good = statGoodness(id, v);
      const row = document.createElement('div');
      row.className = 'statrow';
      const name = document.createElement('div');
      name.className = 'sname';
      name.innerHTML = `${def.icon} ${def.name.toUpperCase()}<small>${def.desc}</small>`;
      const bar = document.createElement('div');
      bar.className = 'sbar';
      if (v !== 0) {
        const fill = document.createElement('div');
        fill.className = 'sfill';
        fill.style.background = good > 0 ? '#4ae37a' : '#ff6b5e';
        const half = Math.min(100, Math.abs(v)) / 2;
        if (v > 0) { fill.style.left = '50%'; fill.style.width = half + '%'; }
        else { fill.style.left = (50 - half) + '%'; fill.style.width = half + '%'; }
        bar.appendChild(fill);
      }
      const val = document.createElement('div');
      val.className = 'sval ' + (v === 0 ? 'zero' : good > 0 ? 'pos' : 'neg');
      val.textContent = v > 0 ? '+' + v : String(v);
      if (Number.isFinite(gv) && Math.round(gv) !== v) {   // V5.16: lagen har inte slagit igenom än
        const to = document.createElement('small');
        to.className = 'sto ' + (statGoodness(id, gv - v) > 0 ? 'pos' : 'neg');
        to.textContent = `\u{2192}${gv > 0 ? '+' : ''}${Math.round(gv)}`;
        val.appendChild(to);
      }
      row.append(name, bar, val);
      div.appendChild(row);
    }
    body.appendChild(div);
  }
}

// ---------- V5.12: NAMNET OCH PASSET ----------
// Landets identitet: officiellt namn, kortnamn (det som står på kartan) och
// förkortning. Startar som landets verkliga (country-data.js) och kan bytas EN
// gång per parti — då designar man också ett nytt pass.
const escHtml = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function myIdent() {
  const s = state.solo;
  if (s?.ident) return s.ident;
  const c = globe.getCountry(s?.home);
  return defaultIdent(s?.home, c?.name0 || c?.name || '');
}

// kortnamnet gäller överallt där landets namn läses (kartan, landsfakta, listor)
function setCountryName(cid, name) {
  const c = globe.getCountry(cid);
  if (!c) return;
  c.name0 ||= c.name;
  c.name = name || c.name0;
}

function applyIdent() {
  const s = state.solo;
  applyEraNames();   // HISTORISKA STARTÅR: tidens namn (SOVJETUNIONEN …) — ett eget namn på hemlandet går före
  if (s?.home && ownName(s)) setCountryName(s.home, s.ident.short);
  if (s?.symbols?.capital != null) applyCapitalName();   // V5.20
  if (s?.home) syncFlagVisuals();
  // spelare i samma rum som bytt namn
  for (const p of state.players || []) {
    if (p.home && p.realm && p.home !== s?.home) setCountryName(p.home, p.realm);
    else if (p.home && !p.realm && p.home !== s?.home && globe.getCountry(p.home)?.name0) setCountryName(p.home, '');   // 5.42: tillbaka till det gamla namnet
  }
}

// 5.42: ett eget namn — antingen det enda namnbytet (renamed) eller rikets namn efter ett utropat historiskt rike (empire)
function ownName(s) { return !!(s?.ident?.renamed || s?.ident?.empire); }

function realmName() {
  const s = state.solo;
  if (ownName(s)) return s.ident.short;
  return s?.nation?.formation?.name || globe.getCountry(s?.home)?.name || '';
}

function myFlagHtml(w = 42, h = 28) {
  const s = state.solo;
  const f = myFlag();
  if (f) return flagHtml(f, w, h);
  const a2 = state.facts[s?.home]?.a2;
  return a2 ? `<img src="https://flagcdn.com/w80/${a2.toLowerCase()}.png" alt="">` : '';
}


function openRename() {
  const s = state.solo;
  if (!s?.home || s.ident?.renamed) return;
  const cur = myIdent();
  const draft = { ...cur };
  let armed = false;
  $('#rnOff').value = cur.off;
  $('#rnShort').value = cur.short;
  $('#rnCode').value = cur.code;
  $('#rnWord').value = cur.word;
  $('#rnErr').textContent = '';
  const clean = (v, n) => String(v || '').replace(/[<>"&]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const read = () => {
    draft.off = clean($('#rnOff').value, 48);
    draft.short = clean($('#rnShort').value, 22);
    draft.code = clean($('#rnCode').value, 5).toUpperCase().replace(/[^A-ZÅÄÖ]/g, '');
    draft.word = clean($('#rnWord').value, 14).toUpperCase() || 'PASSPORT';
  };
  const draw = () => {
    read();
    $('#rnPreview').innerHTML = passportHtml(passData(draft));
    armed = false;
    $('#rnGo').textContent = '\u{2705} BYT NAMN FÖR ALLTID';
  };
  const swatches = (box, list, key, render) => {
    box.innerHTML = '';
    for (const v of list) {
      const b = document.createElement('button');
      render(b, v);
      if (draft[key] === v) b.classList.add('on');
      b.addEventListener('click', () => {
        draft[key] = v;
        box.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
        draw();
      });
      box.appendChild(b);
    }
  };
  swatches($('#rnCovers'), PASS_COVERS, 'cover', (b, v) => { b.style.background = v; b.title = v; });
  swatches($('#rnEmblems'), [null, ...PASS_EMBLEMS], 'emblem', (b, v) => {
    if (v) b.textContent = v;
    else { b.textContent = 'FLAGGAN'; b.classList.add('flagopt'); }
  });
  for (const id of ['#rnOff', '#rnShort', '#rnCode', '#rnWord']) $(id).oninput = draw;
  $('#rnNo').onclick = () => overlay('#renamebox', false);
  $('#rnGo').onclick = () => {
    read();
    const err = draft.off.length < 3 ? 'DET OFFICIELLA NAMNET ÄR FÖR KORT'
      : draft.short.length < 2 ? 'DET KORTA NAMNET ÄR FÖR KORT'
      : draft.code.length < 2 ? 'FÖRKORTNINGEN BEHÖVER 2–5 BOKSTÄVER' : '';
    $('#rnErr').textContent = err;
    if (err) return;
    if (!armed) {   // två tryck — det går bara en gång
      armed = true;
      $('#rnGo').textContent = `\u{26A0}\u{FE0F} TRYCK IGEN — ${draft.short.toUpperCase()} FÖR ALLTID`;
      return;
    }
    overlay('#renamebox', false);
    applyRename(draft);
  };
  draw();
  overlay('#renamebox', true);
}

// 5.42 (Carl 12-22: «om ett land nu tar tillbaka sitt förra imperium eller union etc, ska det kunna byta till den
// flaggan och namnet själv. (Utan att det kostar namnbytet)»): rikets namn är gratis och kan bytas tillbaka. Det enda
// namnbytet (renamed) rörs inte — det går fortfarande att använda efteråt. s.ident.prev = namnet före riket.
function empireCode(name) {
  return String(name || '').toUpperCase().replace(/[^A-ZÅÄÖ]/g, '').replace(/[ÅÄ]/g, 'A').replace(/Ö/g, 'O').slice(0, 3) || 'IMP';
}
function adoptEmpireName(e) {
  const s = state.solo;
  if (!s?.home || !e) return;
  const cur = myIdent();
  const old = realmName();
  const prev = s.ident?.empire ? s.ident.prev : { ...cur };
  s.ident = { ...cur, off: e.name, short: e.name, code: empireCode(e.name), empire: e.id, prev: prev || null,
    renamed: !!s.ident?.renamed, ...(s.ident?.day ? { day: s.ident.day } : {}) };
  setCountryName(s.home, s.ident.short);
  setNatTitle();
  toast(`${e.icon} ${old.toUpperCase()} HETER NU ${e.name.toUpperCase()} — RIKETS NAMN ÄR TILLBAKA (GRATIS)`, 'amber', 8000);
  logEvent(`${e.icon} ${old.toUpperCase()} TOG NAMNET ${e.name.toUpperCase()}`, { mine: true });
  newsFor('rename', { val: e.name, rike: e.name }, 2);
  if (state.mode === 'player') net.send('rename', { realm: e.name });
  saveGame();
  applyState();
  renderNationTab();
}
function restoreOwnName() {
  const s = state.solo;
  if (!s?.ident?.empire) return;
  const old = realmName();
  const prev = s.ident.prev;
  if (prev?.renamed) s.ident = { ...prev };   // det egna namnet från före riket
  else delete s.ident;                        // landets riktiga namn
  setCountryName(s.home, '');   // tillbaka till kartans namn (eller tidens namn nedan)
  applyIdent();
  setNatTitle();
  toast(`\u{21A9}\u{FE0F} ${old.toUpperCase()} HETER ${realmName().toUpperCase()} IGEN`, 'amber', 6000);
  if (state.mode === 'player') net.send('rename', { realm: ownName(s) ? s.ident.short : '' });
  saveGame();
  applyState();
  renderNationTab();
}

function applyRename(draft) {
  const s = state.solo;
  const old = realmName();
  const { empire: _e, prev: _p, ...own } = draft;   // 5.42: ett eget namn ersätter rikets namn
  s.ident = { ...own, renamed: true, day: s.clock?.day || 1, holder: s.leader?.n || state.me?.name || '' };
  setCountryName(s.home, s.ident.short);
  setNatTitle();
  toast(`\u{1F389} ${old.toUpperCase()} HETER NU ${s.ident.off.toUpperCase()} — NYA PASS DELAS UT!`, 'amber', 9000);
  logEvent(`\u{270F}\u{FE0F} ${old.toUpperCase()} BYTTE NAMN TILL ${s.ident.off.toUpperCase()} (${s.ident.code})`, { mine: true });
  globe.addFireworks(capitalLL(s.home), 7000);
  newsFor('rename', { val: s.ident.short, rike: s.ident.short }, 2);   // V5.20
  if (state.mode === 'player') net.send('rename', { realm: s.ident.short });
  saveGame();
  applyState();
  renderNationTab();
}

// ---------- V5.20: FLAGGSKAPAREN, PASSKONTORET och RIKETS SYMBOLER ----------
// state.solo.flag = { type: 'custom', spec } (flagmaker.js) · state.solo.symbols = { pass, arms,
// motto, anthem, natday {m}, animal, currency {name, code, sym}, capital, title }.
// Allt designas i samma fönster (#designer) i tre lägen: 'flag', 'pass' och 'symbols'.
function symbolsOf() {
  const s = state.solo;
  s.symbols ||= { pass: cleanPass({}), arms: null, motto: '', anthem: '', natday: null, animal: null, currency: null, capital: '', title: '' };
  s.symbols.pass ||= cleanPass({});
  return s.symbols;
}
// passet så som det ser ut nu: namnet (ident) + designen (symbols.pass) + symbolerna
function passData(id) {
  const s = state.solo;
  const sy = s ? symbolsOf() : {};
  const P = sy.pass || {};
  return {
    ...id,
    cover: P.cover || id.cover, word: P.word || id.word, emblem: P.emblem ?? id.emblem,
    pattern: P.pattern, ink: P.ink, emblemKind: P.emblemKind, shape: P.shape, pageHue: P.pageHue, avatar: P.avatar,
    arms: sy.arms, motto: sy.motto, title: sy.title,
    capital: sy.capital || (state.cities[s?.home] || []).find((x) => x.c)?.n || '',
    flag: myFlagHtml(),
    holder: P.holder || id.holder || s?.leader?.n || state.me?.name || 'MEDBORGARE',   // passet utfärdas till den som styr
    issued: `DAG ${id.day || s?.clock?.day || 1}`,
    stamps: passStamps(), strength: passportPower(),
  };
}

// ----- passets styrka: hur många länder man kan resa till utan visum -----
const VISA_POLICY_BONUS = { goldenpass: 12, visafree: 15, onarrival: 10, evisa: 5, standard: 0, strict: -8, invitation: -15, alliesonly: -12, guided: -20, closed: -30, kafala: -10 };
function visaScore(cid, s, demo) {
  const rel = relOf(cid);
  const bloc = s.bloc?.members?.includes(cid) ? 25 : 0;
  return rel + (isAlly(cid) ? 40 : 0) + bloc + (demo - 5) * 6 + ((WEALTH_TIER[s.home] || 1) - 1) * 10
    + (VISA_POLICY_BONUS[s.nation?.laws?.visa_policy] || 0) - (s.sanction ? 25 : 0) - brutalShame() * 0.6;
}
function passportPower() {
  const s = state.solo;
  if (!s?.nation || !globe.countries.length) return null;
  const at = s.clock?.day || 0;
  if (s._pp && s._pp.at === at) return s._pp.v;
  const demo = (s.identity ? idnInd() : myIndicators())?.demo ?? 5;
  const others = globe.countries.filter((c) => c.id !== s.home && !s.claims?.[c.id]);
  const scored = others.map((c) => ({ cid: c.id, v: visaScore(c.id, s, demo) })).sort((a, b) => b.v - a.v);
  const rawCount = scored.filter((x) => x.v >= 18).length;
  // V5.22: utgångsläget är landets riktiga pass (Henley Passport Index) — sedan flyttar relationerna, passets
  // säkerhet, ömsesidiga avtal, inreseförbud och omvärldens straff för gyllene pass siffran. Varje land räknas
  // mjukt (en sannolikhet ur sigmoid), annars föll passet från 191 till 0 när alla relationer sjönk lite samtidigt.
  const soft = scored.reduce((a, x) => a + 1 / (1 + Math.exp(-(x.v - 18) / 12)), 0);
  const st = s.identity;
  const real = realOf(s.home).visaFree;
  let count = rawCount;
  if (st && Number.isFinite(real)) {
    if (!(st.pp0Soft > 0)) st.pp0Soft = soft;
    st.pp0Raw ??= rawCount;
    count = real * soft / st.pp0Soft;
  }
  const theyBan = st ? st.theyBan : {};
  if (st) {
    count += (PASS_SEC[st.pass.sec]?.visa || 0) - (PASS_SEC[st.sec0]?.visa || 0) + Object.keys(st.recip).length - Object.keys(theyBan).length;
    if (st.pass.penaltyUntil > at) count -= st.pass.penalty || 0;
  }
  count = Math.round(Math.max(0, Math.min(others.length, count)));
  const recipIds = st ? Object.keys(st.recip).filter((c) => !theyBan[c] && !s.claims?.[c]) : [];
  const listIds = [...recipIds, ...scored.map((x) => x.cid).filter((c) => !recipIds.includes(c) && !theyBan[c])].slice(0, count);
  // världens pass: de riktiga siffrorna, annars demokrati och välstånd (ungefär som de riktiga passindexen)
  const theirs = globe.countries.filter((c) => c.id !== s.home).map((c) => {
    const rv = realOf(c.id).visaFree;
    if (Number.isFinite(rv)) return rv;
    const d = DEMO_SCORE(c.id);
    return Math.round(Math.max(5, Math.min(180, 18 + d * 15 + ((WEALTH_TIER[c.id] || 1) - 1) * 32)));
  });
  // inget pass kommer långt förbi världens starkaste (Henley: Singapore 195 av 227 resmål)
  const topReal = Math.max(150, ...globe.countries.map((c) => realOf(c.id).visaFree).filter(Number.isFinite));
  if (count > topReal + 5) { count = topReal + 5; listIds.length = Math.min(listIds.length, count); }
  // som Henley: delade platser — platsen är antalet olika poäng som är högre, plus ett
  const rank = 1 + new Set(theirs.filter((x) => x > count)).size;
  const v = { count, of: globe.countries.length, rank, list: listIds, dbg: { raw: rawCount, soft: Math.round(soft), soft0: Math.round(st?.pp0Soft || 0), demo } };
  s._pp = { at, v };
  return v;
}
function DEMO_SCORE(cid) {
  const d = DEMOCRACY[cid]?.[0];
  return Number.isFinite(d) ? d : demoGuess(cid);
}
function demoGuess(cid) {
  const ideo = ideoOf(cid);
  const auth = axesOf(ideo).auth ?? 40;
  return Math.max(0.5, Math.min(9.6, 9.5 - auth / 11));
}
// stämplarna: de närmaste vännerna först
function passStamps() {
  const s = state.solo;
  const pw = passportPower();
  if (!pw) return [];
  const list = pw.list.map((cid) => ({ cid, r: relOf(cid) + (isAlly(cid) ? 50 : 0) })).sort((a, b) => b.r - a.r).slice(0, 9);
  const num = (cid) => parseInt(cid, 10) || seedFrom(String(cid));   // V5.22: Kosovo, N. Cypern … har namnet som id
  const hue = (cid) => (num(cid) * 47) % 360;
  return list.map(({ cid }, i) => ({
    name: globe.getCountry(cid)?.name || '?', a2: state.facts[cid]?.a2 || '', day: Math.max(1, (s.clock?.day || 1) - ((num(cid) * 7) % 90)),
    color: `hsl(${hue(cid)},55%,38%)`, rot: ((num(cid) % 13) - 6) + (i % 2 ? 3 : -2), label: s.identity?.recip?.[cid] != null ? 'AVTAL' : isAlly(cid) ? 'ALLIERAD' : 'VISUMFRITT',
  }));
}

// ----- flaggan överallt -----
function myFlagSpec() {
  const f = myFlag();
  if (!f) return null;
  return f.custom || specFromFlag(f);
}
function syncFlagVisuals() {
  const s = state.solo;
  if (!s?.home) return;
  const a2 = state.facts[s.home]?.a2;
  const spec = myFlagSpec();
  if (a2) globe.setCustomFlag?.(a2, spec ? flagDataUrl(spec, 40) : null);
  for (const p of state.players || []) {
    const pa2 = p.home && p.home !== s.home ? state.facts[p.home]?.a2 : null;
    if (pa2) globe.setCustomFlag?.(pa2, p.flagSpec ? flagDataUrl(cleanSpec(p.flagSpec), 40) : null);
  }
  const nf = $('#natflag');
  if (nf && $('#nation').classList.contains('show')) {
    if (spec) { nf.src = flagDataUrl(spec, 80); nf.style.display = 'block'; }
  }
}
// 5.38 UNIONSFLAGGAN: unionens flaggbilder hämtas i bakgrunden (flagmaker.js) — rita om banéret när de finns
window.addEventListener('imperium-realflags', () => { if (state.solo?.home) syncFlagVisuals(); });
// länderna i riket som kan vara med i flaggan: hemlandet, erövrade/ockuperade länder och lydstater
function flagRealm() {
  const s = state.solo;
  if (!s?.home) return [];
  const ids = [s.home, ...Object.keys(s.claims || {}).filter((cid) => cid !== s.home)];
  return ids.map((cid) => {
    const a2 = state.facts[cid]?.a2;
    if (!a2) return null;
    const it = integOf(cid);
    const kind = cid === s.home ? 'HEMLAND' : s.claims[cid]?.puppet ? 'LYDSTAT' : isSplit(cid) ? 'DELVIS' : it ? PHASES[phaseIndex(it.pct)].name : 'ANNEKTERAT';
    return { cid, a2: String(a2).toUpperCase(), name: globe.getCountry(cid)?.name || a2, kind };
  }).filter(Boolean);
}

// ----- designfönstret -----
const dz = { mode: null, draft: null, slot: 0, symTab: 'shape', agency: null };
function openDesigner(mode, agencyId = null) {
  const s = state.solo;
  if (!s?.home) return;
  const nc = colorsOf(s.home);
  dz.mode = mode; dz.slot = 0;
  if (mode === 'logo') {
    // V5.21: en myndighets logga
    const a = agencyById(agencyId);
    if (!a) return;
    dz.agency = a.id;
    dz.draft = cleanLogo(a.logo);
  } else if (mode === 'flag') {
    const cur = s.flag?.type === 'custom' ? s.flag.spec : null;
    dz.draft = cleanSpec(cur || myFlagSpec() || { ...presetSpecs(nc)[0], name: '' });
  } else if (mode === 'pass') {
    const id = myIdent(), P = symbolsOf().pass;
    dz.draft = { ...cleanPass(P), cover: P.cover || id.cover, word: P.word || id.word, emblem: P.emblem ?? id.emblem,
      emblemKind: P.emblemKind || (id.emblem ? 'emoji' : 'flag'), holder: P.holder || s.leader?.n || state.me?.name || '' };
  } else {
    const sy = symbolsOf();
    dz.draft = {
      arms: cleanArms(sy.arms || { ...DEFAULT_ARMS, field: nc[0], field2: nc[1] || '#ffcd00', chargeColor: nc[1] || '#ffcd00' }),
      motto: sy.motto || '', anthem: sy.anthem || '', natday: sy.natday || null, animal: sy.animal || null,
      currency: sy.currency || { name: '', code: '', sym: '' }, capital: sy.capital || '', title: sy.title || '',
    };
  }
  renderDesigner();
  overlay('#designer', true);
}
function dzPreview() {
  const d = dz.draft;
  const box = $('#dzPrev');
  if (dz.mode === 'logo') {
    const a = agencyById(dz.agency);
    box.innerHTML = `<div class="dzlogo">${logoSvg(d, 170)}</div>
      <div class="dzname">${escHtml(a?.n || '')}</div>
      <div class="dzmini"><span>${logoSvg(d, 24)}</span> <span>${logoSvg(d, 46)}</span> <span>${logoSvg(d, 80)}</span></div>`;
  } else if (dz.mode === 'flag') {
    // V5.22: flaggans kvalitet enligt NAVA:s fem regler, medan man ritar
    const sc = flagScore(cleanSpec(d), flagCtx());
    const G = gradeOf(sc.total);
    box.innerHTML = `<div class="dzflag">${flagSvg(d, 240)}</div>
      <div class="dzname">${escHtml((d.name || 'EGEN FLAGGA').toUpperCase())}</div>
      <div class="dzmini"><span>${flagSvg(d, 34)}</span> PÅ KARTAN &nbsp; <span>${flagSvg(d, 60)}</span> I LANDSFAKTA</div>
      <div class="dzscore">KVALITET <b style="color:${sc.total >= 72 ? '#4ae37a' : sc.total >= 55 ? 'var(--amber)' : 'var(--red)'}">${sc.total}/100 — ${G.id} ${G.name}</b>
        ${sc.parts.map((p) => `<div class="idnpart"><span>${p.name}</span>${idnMeter(p.v, 100, p.v >= 70 ? '#4ae37a' : p.v >= 50 ? 'var(--amber)' : 'var(--red)')}<b>${Math.round(p.v)}</b></div>`).join('')}
        ${sc.parts.filter((p) => p.v < 70).map((p) => `<small>• ${escHtml(p.tip.toUpperCase())}</small>`).join('<br>')}</div>`;
  } else if (dz.mode === 'pass') {
    box.innerHTML = passportHtml({ ...passData(myIdent()), ...d, emblem: d.emblem, holder: d.holder || 'MEDBORGARE' }, ['cover', 'data']);
  } else {
    const t = d.title ? d.title : 'STATSCHEF';
    box.innerHTML = `<div class="dzarms">${armsSvg(d.arms, 120)}</div>
      <div class="dzsym">${d.motto ? `<div>VALSPRÅK<b>\u{201C}${escHtml(d.motto.toUpperCase())}\u{201D}</b></div>` : ''}
      ${d.anthem ? `<div>NATIONALSÅNG<b>\u{266B} ${escHtml(d.anthem.toUpperCase())}</b></div>` : ''}
      ${d.natday ? `<div>NATIONALDAG<b>${MONTHS[d.natday.m]}</b></div>` : ''}
      ${d.animal ? `<div>NATIONALDJUR<b style="font-size:20px">${d.animal}</b></div>` : ''}
      ${d.currency?.name ? `<div>VALUTA<b>${escHtml(d.currency.name.toUpperCase())}${d.currency.code ? ' (' + escHtml(d.currency.code) + ')' : ''} ${escHtml(d.currency.sym || '')}</b></div>` : ''}
      ${d.capital ? `<div>HUVUDSTAD<b>${escHtml(d.capital.toUpperCase())}</b></div>` : ''}
      <div>STATSCHEF<b>${escHtml(t)}</b></div></div>`;
  }
}
function renderDesigner() {
  const d = dz.draft;
  const ctl = $('#dzCtl');
  ctl.innerHTML = '';
  $('#dzTitle').textContent = dz.mode === 'logo' ? '\u{1F3A8} LOGGAN' : dz.mode === 'flag' ? '\u{1F6A9} FLAGGSKAPAREN' : dz.mode === 'pass' ? '\u{1F6C2} PASSKONTORET' : '\u{1F6E1}\u{FE0F} RIKETS SYMBOLER';
  $('#dzGo').textContent = dz.mode === 'logo' ? '\u{2705} ANVÄND LOGGAN' : dz.mode === 'flag' ? '\u{1F6A9} HISSA FLAGGAN' : dz.mode === 'pass' ? '\u{1F6C2} TRYCK DE NYA PASSEN' : '\u{2705} SPARA SYMBOLERNA';
  $('#dzReal').style.display = dz.mode === 'flag' || dz.mode === 'logo' ? '' : 'none';
  $('#dzReal').textContent = dz.mode === 'logo' ? 'ORIGINALLOGGAN' : 'LANDETS RIKTIGA FLAGGA';
  const sec = (t) => { const x = document.createElement('div'); x.className = 'dzsec'; x.textContent = t; ctl.appendChild(x); return x; };
  const row = (cls = 'dzrow') => { const x = document.createElement('div'); x.className = cls; ctl.appendChild(x); return x; };
  const btn = (parent, html, on, fn, title = '') => {
    const b = document.createElement('button');
    b.className = 'dzb' + (on ? ' on' : '');
    b.innerHTML = html;
    if (title) b.title = title;
    b.addEventListener('click', () => { fn(); renderDesigner(); });
    parent.appendChild(b);
    return b;
  };
  const colorRow = (cur, fn, list = PALETTE) => {
    const r = row('dzrow dzcols');
    for (const c of list) {
      const b = btn(r, '', String(cur).toLowerCase() === c.toLowerCase(), () => fn(c));
      b.style.background = c; b.classList.add('dzc');
    }
    const inp = document.createElement('input');
    inp.type = 'color';
    inp.value = /^#[0-9a-f]{6}$/i.test(cur) ? cur : '#888888';
    inp.title = 'EGEN FÄRG';
    inp.addEventListener('input', () => { fn(inp.value); dzPreview(); });
    inp.addEventListener('change', () => renderDesigner());
    r.appendChild(inp);
  };
  const text = (label, val, max, fn) => {
    const l = document.createElement('label');
    l.className = 'rnrow';
    l.textContent = label;
    const i = document.createElement('input');
    i.className = 'field'; i.maxLength = max; i.value = val || ''; i.spellcheck = false;
    i.addEventListener('input', () => { fn(i.value.replace(/[<>"&]/g, '')); dzPreview(); });
    l.appendChild(i);
    ctl.appendChild(l);
  };
  if (dz.mode === 'logo') {
    sec('STIL');
    const lr = row('dzrow dzlay');
    for (const [id, name] of Object.entries(LOGO_STYLES)) btn(lr, logoSvg({ ...d, st: id }, 40) + `<small>${name}</small>`, d.st === id, () => { d.st = id; });
    sec('FÄRGER — VÄLJ RUTA, SEDAN FÄRG');
    const sr = row();
    ['BAKGRUNDEN', 'BILDEN OCH TEXTEN'].forEach((t, i) => {
      const b = btn(sr, `<i style="background:${i ? d.fg : d.bg}"></i>${t}`, dz.slot === i, () => { dz.slot = i; });
      b.classList.add('dzslot');
    });
    colorRow(dz.slot ? d.fg : d.bg, (c) => { if (dz.slot) d.fg = c; else d.bg = c; });
    const sw = row();
    btn(sw, '\u{21C4} BYT PLATS PÅ FÄRGERNA', false, () => { [d.bg, d.fg] = [d.fg, d.bg]; });
    sec('BILD');
    const er = row('dzrow dzsyms');
    for (const e of EMBLEMS) btn(er, `<svg viewBox="0 0 100 100" width="22" height="22">${emblemSvg(e, '#e8f4ff', '#0b1620')}</svg>`, d.em === e, () => { d.em = e; });
    text('TEXT I LOGGAN (HÖGST 6 TECKEN, TOMT = BARA BILDEN)', d.tx, 6, (v) => { d.tx = v.toUpperCase(); });
  } else if (dz.mode === 'flag') {
    // V5.24: reglagen bor i flagdesigner.js — mallar i grupper, sex färger, fyra symbollager ur biblioteket,
    // mönster, text, kant och fransar, format, förslag, slumpa och ångra/gör om
    renderFlagControls(ctl, d, { rerender: renderDesigner, preview: dzPreview, prev: $('#dzPrev'), nc: colorsOf(state.solo.home), ideo: ideoFlag(state.solo.home, state.solo.nation?.ideology), realm: flagRealm() });
    // V5.22: hur flaggan byts — folket är fäst vid den gamla
    sec(`SÅ BYTS FLAGGAN — FOLKET ÄR FÄST VID DEN NUVARANDE TILL ${Math.round(flagAttach() * 100)} %`);
    const mr = row();
    dz.method ||= 'decree';
    for (const [k, M] of Object.entries(FLAG_METHODS)) {
      const extra = M.costPct ? ` + ${money(gdpCost(M.costPct))}` : '';
      btn(mr, `${M.icon} ${M.name} <small>${M.pp} \u{2696}\u{FE0F}${extra}${M.days ? ` • ${M.days} D` : ''}</small>`, dz.method === k, () => { dz.method = k; }, M.desc);
    }
    const Mx = FLAG_METHODS[dz.method];
    const note = document.createElement('div');
    note.className = 'dzsec';
    note.style.cssText = 'text-transform:none;opacity:.85';
    note.textContent = Mx.desc.toUpperCase() + (dz.method === 'referendum' ? ` CHANSEN FÖR ETT JA NU: ~${Math.round(referendumYes({ newScore: flagScore(cleanSpec(d), flagCtx()).total, oldScore: flagNow().total, attach: flagAttach(), approval: state.solo.stats?.approval?.total || 0, pride: state.solo.identity?.pride || 50 }) * 100)} %.` : '');
    ctl.appendChild(note);
    $('#dzGo').textContent = `${Mx.icon} ${dz.method === 'decree' ? 'HISSA FLAGGAN' : dz.method === 'parliament' ? 'LÄGG FRAM FÖR RIKSDAGEN' : 'UTLYS FOLKOMRÖSTNING'}`;
  } else if (dz.mode === 'pass') {
    sec('OMSLAGETS FÄRG');
    colorRow(d.cover, (c) => { d.cover = c; }, PASS_COVERS);
    sec('MÖNSTER');
    const pr = row();
    for (const [k, [t]] of Object.entries(PASS_PATTERNS)) btn(pr, t, d.pattern === k, () => { d.pattern = k; });
    sec('TRYCKFÄRG');
    const ir = row();
    for (const [k, [t, c]] of Object.entries(PASS_INKS)) btn(ir, `<i style="background:${c}"></i>${t}`, d.ink === k, () => { d.ink = k; }).classList.add('dzslot');
    sec('EMBLEM');
    const er = row('dzrow dzsyms');
    btn(er, 'FLAGGAN', d.emblemKind === 'flag', () => { d.emblemKind = 'flag'; }).style.fontSize = '7px';
    btn(er, 'STATSVAPNET', d.emblemKind === 'arms', () => { d.emblemKind = 'arms'; }).style.fontSize = '7px';
    for (const [id, name] of Object.entries(SHAPES)) btn(er, `<svg viewBox="0 0 100 100" width="20" height="20">${shapeSvg(id, '#e2c26a', '#0b1620')}</svg>`, d.emblemKind === 'shape' && d.shape === id, () => { d.emblemKind = 'shape'; d.shape = id; }, name);
    for (const e of PASS_EMBLEMS) btn(er, e, d.emblemKind === 'emoji' && d.emblem === e, () => { d.emblemKind = 'emoji'; d.emblem = e; });
    text('ORDET PÅ PASSET', d.word, 14, (v) => { d.word = v.toUpperCase() || 'PASSPORT'; });
    sec('DATASIDANS FÄRG');
    const hr = row('dzrow dzcols');
    for (const h of [210, 160, 120, 60, 30, 0, 330, 280, 250]) {
      const b = btn(hr, '', d.pageHue === h, () => { d.pageHue = h; });
      b.classList.add('dzc'); b.style.background = `hsl(${h},45%,82%)`;
    }
    text('INNEHAVARE', d.holder, 32, (v) => { d.holder = v; });
    sec('FOTOT');
    const av = d.avatar;
    const pick = (label, key, list, show) => {
      const r = row();
      const l = document.createElement('span'); l.className = 'dzlab'; l.textContent = label; r.appendChild(l);
      list.forEach((v, i) => {
        const b = btn(r, show ? show(v, i) : v, av[key] === i, () => { av[key] = i; });
        if (!show && typeof v === 'string' && v.startsWith('#')) { b.innerHTML = ''; b.classList.add('dzc'); b.style.background = v; }
      });
    };
    pick('HY', 'skin', AVATAR.skin);
    pick('HÅRFÄRG', 'hairColor', AVATAR.hairColor);
    pick('FRISYR', 'hair', AVATAR.hair);
    pick('ÖGON', 'eyes', AVATAR.eyes);
    pick('SKÄGG', 'beard', AVATAR.beard);
    pick('GLASÖGON', 'glasses', AVATAR.glasses);
    pick('HUVUDBONAD', 'hat', AVATAR.hat);
    sec('TRÖJA');
    colorRow(av.shirt || d.cover, (c) => { av.shirt = c; });
  } else {
    const a = d.arms;
    sec('STATSVAPNET — SKÖLDEN');
    const sr = row();
    for (const [k, t] of Object.entries(SHIELDS)) btn(sr, t, a.shield === k, () => { a.shield = k; });
    const dr = row();
    for (const [k, t] of Object.entries(DIVISIONS)) btn(dr, t, a.div === k, () => { a.div = k; });
    sec('FÄLTETS FÄRG');
    colorRow(a.field, (c) => { a.field = c; });
    if (a.div !== 'none') { sec('ANDRA FÄLTET'); colorRow(a.field2, (c) => { a.field2 = c; }); }
    sec('VAPNETS BILD');
    const cr = row('dzrow dzsyms');
    btn(cr, '\u{2716}', !a.charge, () => { a.charge = null; });
    for (const [id, name] of Object.entries(SHAPES)) btn(cr, `<svg viewBox="0 0 100 100" width="20" height="20">${shapeSvg(id, '#e8f4ff', '#0b1620')}</svg>`, a.charge === id, () => { a.charge = id; }, name);
    for (const e of EMOJI.slice(0, 24)) btn(cr, e, a.charge === e, () => { a.charge = e; });
    if (a.charge && SHAPES[a.charge]) { sec('BILDENS FÄRG'); colorRow(a.chargeColor, (c) => { a.chargeColor = c; }); }
    const kr = row();
    btn(kr, '\u{1F451} KRONA', a.crown, () => { a.crown = !a.crown; });
    sec('RIKETS SYMBOLER');
    text('VALSPRÅK', d.motto, 48, (v) => { d.motto = v; });
    text('NATIONALSÅNGEN HETER', d.anthem, 40, (v) => { d.anthem = v; });
    text('HUVUDSTADENS NAMN (TOMT = SOM NU)', d.capital, 24, (v) => { d.capital = v; });
    sec('NATIONALDAG — FIRAS DEN FÖRSTA DAGEN I MÅNADEN, VARJE SPELÅR');
    const mr = row();
    btn(mr, 'INGEN', !d.natday, () => { d.natday = null; });
    MONTHS.forEach((m, i) => btn(mr, m.slice(0, 3), d.natday?.m === i, () => { d.natday = { m: i }; }, m));
    sec('NATIONALDJUR');
    const ar = row('dzrow dzsyms');
    for (const e of ANIMALS) btn(ar, e, d.animal === e, () => { d.animal = e; });
    sec('STATSCHEFENS TITEL');
    const tr2 = row();
    for (const t of TITLES) btn(tr2, t, d.title === t, () => { d.title = t; });
    sec('VALUTA');
    text('NAMN (T.EX. KRONA)', d.currency.name, 18, (v) => { d.currency.name = v; });
    text('KOD (3 BOKSTÄVER)', d.currency.code, 3, (v) => { d.currency.code = v.toUpperCase().replace(/[^A-ZÅÄÖ]/g, ''); });
    text('TECKEN', d.currency.sym, 3, (v) => { d.currency.sym = v; });
  }
  dzPreview();
}
function applyDesigner() {
  const s = state.solo;
  const d = dz.draft;
  if (dz.mode === 'logo') {
    const a = agencyById(dz.agency);
    if (a) {
      a.logo = cleanLogo(d);
      toast(`\u{1F3A8} ${agencyText(a).toUpperCase()} FÅR EN NY LOGGA`, 'amber', 5000);
      logEvent(`\u{1F3A8} ${agencyText(a).toUpperCase()} FICK EN NY LOGGA`, { mine: true });
    }
  } else if (dz.mode === 'flag') {
    // V5.22: dekret hissar direkt (hoistFlag), riksdagen och folket röstar först (tickIdentity)
    if (!proposeFlag(cleanSpec(d), dz.method || 'decree')) return;
  } else if (dz.mode === 'pass') {
    const P = symbolsOf();
    P.pass = { ...cleanPass(d), cover: /^#[0-9a-f]{3,8}$/i.test(d.cover) ? d.cover : null, word: String(d.word || 'PASSPORT').slice(0, 14),
      emblem: d.emblemKind === 'emoji' ? d.emblem : null, holder: String(d.holder || '').slice(0, 32) };
    toast('\u{1F6C2} DE NYA PASSEN TRYCKS — ALLA MEDBORGARE FÅR ETT', 'amber', 7000);
    logEvent('\u{1F6C2} NYA PASS TRYCKTES', { mine: true });
  } else {
    const sy = symbolsOf();
    const oldCap = sy.capital;
    // V5.22: en ny nationalsång — folket är fäst vid den gamla
    const oldAnthem = sy.anthem, anthemYrs = anthemYearsNow();
    const newAnthem = d.anthem.trim().slice(0, 40);
    if (oldAnthem && newAnthem !== oldAnthem && s.identity) {
      s.identity.anthemSince = s.clock.day;
      addGriev('identitet', attachment(anthemYrs) * 14 * clampN(0.6 + (axesOf(s.nation?.ideology).trad ?? 0) / 200, 0.3, 1.2));
      newsFor('anthem_rule', { val: newAnthem || 'ingen sång' });
    }
    Object.assign(sy, { arms: cleanArms(d.arms), motto: d.motto.trim().slice(0, 48), anthem: d.anthem.trim().slice(0, 40), natday: d.natday,
      animal: d.animal, currency: d.currency?.name ? { name: d.currency.name.trim().slice(0, 18), code: d.currency.code.slice(0, 3), sym: d.currency.sym.slice(0, 3) } : null,
      capital: d.capital.trim().slice(0, 24), title: d.title });
    if (sy.capital !== oldCap) applyCapitalName();
    toast('\u{1F6E1}\u{FE0F} RIKETS SYMBOLER ÄR FASTSTÄLLDA', 'amber', 6000);
    logEvent(`\u{1F6E1}\u{FE0F} RIKETS SYMBOLER FASTSTÄLLDES${sy.motto ? ` — "${sy.motto.toUpperCase()}"` : ''}`, { mine: true });
  }
  overlay('#designer', false);
  syncFlagVisuals();
  saveGame();
  applyState();
  refreshInfoPanel();
  if ($('#nation').classList.contains('show')) renderNationTab();
}
// huvudstadens nya namn på kartan (städerna laddas om från data — därför varje gång)
function applyCapitalName() {
  const s = state.solo;
  const cap = (state.cities[s?.home] || []).find((x) => x.c);
  if (!cap) return;
  cap.n0 ??= cap.n;
  const want = s.symbols?.capital || cap.n0;
  if (cap.n === want) return;
  cap.n = want;
  globe.setCities?.(state.cities);
}
// nationaldagen: första dagen i månaden varje spelår (12 månader à 10 dagar)
function tickNatDay() {
  const s = state.solo;
  const nd = s.symbols?.natday;
  if (!nd || (s.clock.day % YEAR_DAYS) !== nd.m * 10) return;
  s.extra.approval = (s.extra.approval || 0) + 4;
  s.extra.unrest = (s.extra.unrest || 0) - 3;
  // V5.22: är det en ledig dag firar hela landet — då blir folket stoltare
  if (s.identity) s.identity.pride = Math.min(98, s.identity.pride + (s.identity.hol?.named.includes('natday') ? 0.8 : 0.3));
  globe.addFireworks(capitalLL(s.home), 8000);
  toast(`\u{1F389} NATIONALDAGEN! ${realmName().toUpperCase()} FIRAR${s.symbols.anthem ? ` — ALLA SJUNGER \u{266B} ${s.symbols.anthem.toUpperCase()}` : ''}`, 'amber', 9000);
  logEvent('\u{1F389} NATIONALDAGEN FIRADES', { mine: true });
  const m = s.media;
  if (m) pushNews({ d: s.clock.day, ch: m.ps.budget ? m.ps.name : (activeChannels(m)[0]?.name || 'NYHETERNA'), hue: 205, tone: 'friendly', t: `NATIONALDAGEN FIRAS I HELA ${realmName().toUpperCase()}${s.symbols.motto ? ` — "${s.symbols.motto.toUpperCase()}"` : ''}`, topic: 'natday' });
  recomputeNation();
}
$('#dzGo').addEventListener('click', applyDesigner);
$('#dzNo').addEventListener('click', () => overlay('#designer', false));
$('#dzReal').addEventListener('click', () => {
  const s = state.solo;
  if (!s) return;
  if (dz.mode === 'logo') {   // V5.21: tillbaka till myndighetens riktiga logga
    const a = agencyById(dz.agency);
    if (a) { dz.draft = originalLogo(a); renderDesigner(); }
    return;
  }
  s.flag = null;
  if (s.identity) { s.identity.flagSince = null; addGriev('identitet', -3); }   // V5.22: den gamla flaggan är tillbaka
  toast('\u{1F6A9} LANDETS RIKTIGA FLAGGA HISSAS IGEN', 'amber', 6000);
  overlay('#designer', false);
  syncFlagVisuals();
  applyState();
  refreshInfoPanel();
  if ($('#nation').classList.contains('show')) renderNationTab();
});

// ---------- V5.22: STOLTHETEN — flaggan, passet och symbolerna gör något ----------
// Tillståndet ligger i state.solo.identity (idnState). Logiken och datan finns i identity.js, verkligheten i
// identity-data.js (nationalsång, valspråk, nationaldag, flaggans år, helgdagar, ambassader, passindex, stolthet).
// Allt nås från fliken LANDET, som fått underflikar.
let landSub = 'oversikt';
import('./identity-news.js').then((m) => import('./media-news.js').then((mn) => Object.assign(mn.HEADLINES, m.IDN_HEADLINES))).catch(() => {});
import('./minister-news.js').then((m) => import('./media-news.js').then((mn) => Object.assign(mn.HEADLINES, m.MINISTER_HEADLINES))).catch(() => {});   // V5.28
import('./social-news.js').then((m) => import('./media-news.js').then((mn) => Object.assign(mn.HEADLINES, m.SOCIAL_HEADLINES))).catch(() => {});   // SOCIALA MEDIER
import('./identity-data.js').then((m) => { setIdentityData(m.IDENTITY); }).catch((e) => console.warn('identitetsdatan saknas', e));

const usdToMoney = (usd) => usd / 1e8;   // real.js: 1 💰 = 100 miljoner dollar
// rikets statistik en gång per speldag — myIndicators räknar om hela riket varje gång
function idnInd() {
  const s = state.solo;
  const day = s?.clock?.day || 0;
  if (s?._idnInd && s._idnInd.day === day && s._idnInd.v) return s._idnInd.v;
  if (state._idnBusy) return s?._idnInd?.v || null;
  state._idnBusy = true;
  try { const v = myIndicators(); if (s) s._idnInd = { day, v }; return v; } finally { state._idnBusy = false; }
}
function realGdpUsd() {
  const ind = idnInd();
  if (Number.isFinite(ind?.gdp) && ind.gdp > 0) return ind.gdp;
  return bankY() * 1e8 / 2;
}
// en kostnad i procent av rikets BNP, i spelets pengar
function gdpCost(pct) { return Math.max(0.01, Math.round(usdToMoney(realGdpUsd() * pct / 100) * 100) / 100); }   // kassan har bråkdelar
function idnAuth() { return axesOf(state.solo?.nation?.ideology).auth ?? 40; }
function idnDemo() { return idnInd()?.demo ?? DEMO_SCORE(state.solo?.home); }
function idnLeft() { return /commun|social|marx|lenin|mao|syndic|anarch/.test(state.solo?.nation?.ideology || ''); }
function gameYears() { return (state.solo?.clock?.day || 0) / IDN_YEAR; }

function idnState() {
  const s = state.solo;
  if (!s?.nation || !s.home) return null;
  if (s.identity) return s.identity;
  const real = realOf(s.home);
  const tier = WEALTH_TIER[s.home] || 1;
  const pop = state.facts[s.home]?.p || 1e6;
  const sec0 = tier >= 2 || pop > 3e7 ? 2 : 1;
  const ind = idnInd() || {};
  const st = {
    v: 1, est: !hasIdentityData(),
    pride0: 0, pride: 0, recog0: 0, recog: 0,
    flagSince: null, flagHist: [], anthemSince: null,
    flagLaw: DEMO_SCORE(s.home) >= 7.5 ? 'free' : DEMO_SCORE(s.home) >= 2.5 ? 'protected' : 'sacred',
    anthemRule: idnAuth() >= 75 ? 'schools' : 'free', occFlag: 'both',
    ref: null, halfUntil: -1, lastHalf: -999, tragedy: -999,
    pass: { fee: 2, sec: sec0, secTo: null, secAt: 0, golden: 'off', goldenSold: 0, goldenAcc: 0, exitVisa: false, dissident: false, penaltyUntil: 0, penalty: 0 },
    sec0, waive: {}, recip: {}, bans: {}, theyBan: {},
    emb: {}, emb0: [],
    hol: null, hol0: 0, hol0Pride: 0, holCut: -999,
    mons: [], orders: [], prestige: 100, awards: [], sold: [], lastAward: {},
    notes: 'heroes', notesTo: null, notesAt: 0, stamps: [],
    wins: 0, losses: 0, base0: { approval: s.stats?.approval?.total || 0, unrest: s.stats?.unrest?.total || 0, stability: s.stats?.stability?.total || 0, state: ind.statemedia ?? 50 },
    fx: {}, mul: {}, pp0Raw: null,
  };
  s.identity = st;
  idnSeed(st);
  return st;
}
// det som hämtas ur verkligheten — körs igen om datan kom in efter att partiet startade
function idnSeed(st) {
  const s = state.solo;
  const real = realOf(s.home);
  const tier = WEALTH_TIER[s.home] || 1;
  const pop = state.facts[s.home]?.p || 1e6;
  const ind = idnInd() || {};
  st.pride0 = st.pride = Number.isFinite(real.pride) ? real.pride : (ind.pride ?? 50);
  st.estPride = !Number.isFinite(real.pride);
  const H = startHolidays(real, majorityFaith(realmFaith()), !!(real.natday || state.solo.symbols?.natday));
  st.hol = H;
  st.hol0 = holidayCount(H);
  st.hol0Named = [...H.named];
  st.hol0Pride = H.named.reduce((a, id) => a + (HOLIDAYS[id]?.pride || 0), 0);
  // ambassaderna: Lowy räknar alla beskickningar (ambassader + konsulat); ungefär fyra av fem är ambassader
  const posts = Number.isFinite(real.embassies) ? real.embassies : embassiesGuess(pop, tier);
  const n = Math.min(Math.round(posts * 0.8), globe.countries.length - 1);
  const nb = new Set(globe.neighbors?.[s.home] || []);
  const cand = globe.countries.filter((c) => c.id !== s.home).map((c) => ({
    cid: c.id, v: (isAlly(c.id) ? 100 : 0) + (nb.has(c.id) ? 60 : 0) + relOf(c.id) + Math.log10(Math.max(1e4, state.facts[c.id]?.p || 1e5)) * 9 + (WEALTH_TIER[c.id] || 1) * 8,
  })).sort((a, b) => b.v - a.v);
  st.emb = {};
  for (const { cid } of cand.slice(0, n)) st.emb[cid] = 0;
  st.emb0 = Object.keys(st.emb);
  st.posts0 = posts;
  st.recog0 = st.recog = recogPotential(st);
  fillRealSymbols();
  st.est = !hasIdentityData();
}
// landets riktiga sång, valspråk, nationaldag och djur — om spelaren inte redan valt egna
function fillRealSymbols() {
  const s = state.solo;
  const real = realOf(s.home);
  const sy = symbolsOf();
  if (sy.realFilled) return;
  if (!sy.anthem && real.anthem) sy.anthem = String(real.anthem).slice(0, 40);
  if (!sy.motto && real.motto) sy.motto = String(real.motto).slice(0, 48);
  if (!sy.natday && Array.isArray(real.natday)) sy.natday = { m: Math.max(0, Math.min(11, real.natday[0] - 1)), d: real.natday[1] };
  if (!sy.animal && real.animal) sy.animal = animalEmoji(real.animal) || null;
  if (real.animal) sy.animalName = real.animal;
  sy.realFilled = true;
}
function idnRefreshSeed() {
  const st = state.solo?.identity;
  if (st?.est && hasIdentityData() && (state.solo.clock?.day || 0) < 30) { state.solo.symbols && (state.solo.symbols.realFilled = false); idnSeed(st); }
}

// ----- flaggan -----
function flagCtx() {
  const s = state.solo;
  const sy = s.symbols || {};
  const others = Object.entries(FLAG_COLORS).filter(([a2]) => a2 !== state.facts[s.home]?.a2)
    .map(([a2, colors]) => ({ name: (globe.countries.find((c) => state.facts[c.id]?.a2 === a2)?.name || a2), colors }));
  return { natColors: colorsOf(s.home), faith: stateFaith() || majorityFaith(realmFaith()), ideo: s.nation?.ideology, title: sy.title, animal: sy.animal, others,
    home: String(state.facts[s.home]?.a2 || '').toUpperCase(), realm: flagRealm().map((x) => x.a2) };   // 5.38: unionsflaggan
}
function flagNow() {
  const s = state.solo;
  const custom = s.flag?.type === 'custom' ? s.flag.spec : null;
  if (!custom) return { custom: false, total: REAL_FLAG_SCORE, score: null, name: 'LANDETS FLAGGA' };
  const sc = flagScore(custom, flagCtx());
  return { custom: true, total: sc.total, score: sc, name: custom.name || 'DEN NYA FLAGGAN' };
}
function flagYearsNow() {
  const s = state.solo, st = s.identity;
  if (st?.flagSince != null) return Math.max(0, ((s.clock?.day || 0) - st.flagSince) / IDN_YEAR);
  const fy = realOf(s.home).flagYear;
  return (Number.isFinite(fy) ? IDN_START_YEAR - fy : 50) + gameYears();
}
function anthemYearsNow() {
  const s = state.solo, st = s.identity;
  if (st?.anthemSince != null) return Math.max(0, ((s.clock?.day || 0) - st.anthemSince) / IDN_YEAR);
  const ay = realOf(s.home).anthemYear;
  return (Number.isFinite(ay) ? IDN_START_YEAR - ay : 60) + gameYears();
}
function flagAttach() { return attachment(flagYearsNow()); }
function recogPotential(st) {
  const s = state.solo;
  const pop = state.facts[s.home]?.p || 1e6;
  for (const cid of Object.keys(s.claims || {})) { /* riket räknas efter hemlandet */ }
  const ind = idnInd() || {};
  const gdppc = ind.gdppc || 5000;
  const emb = Object.keys(st.emb || {}).length;
  let v = 8 + Math.log10(Math.max(1e5, pop)) * 5.5 - 30 + Math.log10(Math.max(500, gdppc)) * 9 - 25 + emb / 5;
  for (const m of st.mons || []) if (m.done != null) v += MONUMENTS[m.id]?.recog || 0;
  v += Math.min(4, (st.stamps || []).length * 0.25);
  const rank = state.ranking?.find?.((r) => r.cid === s.home)?.rank;
  if (rank && rank <= 10) v += 8;
  return clampN(v, 3, 97);
}
const clampN = (x, a, b) => Math.max(a, Math.min(b, x));

// ----- stoltheten -----
function prideTarget(st) {
  const s = state.solo;
  let t = st.pride0;
  const f = flagNow();
  if (f.custom) t += (f.total - 65) * 0.08 - (1 - flagAttach()) * 5;
  t += (FLAG_LAWS[st.flagLaw]?.pride || 0) + (ANTHEM_RULES[st.anthemRule]?.pride || 0);
  if (st.hol) t += st.hol.named.reduce((a, id) => a + (HOLIDAYS[id]?.pride || 0), 0) - st.hol0Pride;
  let mp = 0;
  for (const m of st.mons) if (m.done != null) mp += MONUMENTS[m.id]?.pride || 0;
  t += Math.min(12, mp * 0.8);
  t += (NOTES[st.notes]?.pride || 0) - NOTES.heroes.pride;
  t += clampN(st.wins * 2 - st.losses * 2.5, -10, 10);
  const S = s.stats || {};
  t += ((S.approval?.total || 0) - st.base0.approval) * 0.05 + (st.base0.unrest - (S.unrest?.total || 0)) * 0.04 + ((S.stability?.total || 0) - st.base0.stability) * 0.03;
  const ms = s.media ? mediaSum() : null;
  if (ms) t += (ms.stateShare - st.base0.state) / 12;
  t -= (s.griev?.identitet || 0) * 0.08;
  return clampN(t, 2, 98);
}
function idnSourceMods() {
  const st = idnState();
  if (!st) return {};
  const s = state.solo;
  const demo = idnDemo();
  const list = [prideMods(st.pride, st.pride0), FLAG_LAWS[st.flagLaw]?.mods, ANTHEM_RULES[st.anthemRule]?.mods];
  // helgdagarna: fler lediga dagar = mer livskvalitet men mindre produktion
  const d = holidayCount(st.hol) - st.hol0;
  if (d) list.push({ qol: clampN(d * 0.6, -6, 6), approval: d > 0 ? Math.min(3, d * 0.3) : Math.max(-5, d * 0.6), income: -d * 0.35, gdp: -d * 0.25, factory: -d * 0.3 });
  const named = new Set(st.hol?.named || []), was = new Set(st.hol0Named || []);
  for (const id of named) if (!was.has(id)) list.push(HOLIDAYS[id]?.mods);
  for (const id of was) if (!named.has(id)) list.push(Object.fromEntries(Object.entries(HOLIDAYS[id]?.mods || {}).map(([k, v]) => [k, -v])));
  // en högtid för en minoritets tro: integrationen går lättare, men en del av majoriteten muttrar
  const R = realmFaith(), maj = majorityFaith(R);
  for (const id of named) {
    const H = HOLIDAYS[id];
    if (H?.kind !== 'faith' || was.has(id) || H.faith.includes(maj)) continue;
    const share = Math.max(...H.faith.map((f) => R[f] || 0));
    list.push(share >= 5 ? { integration: 1.5, approval: -0.5 } : { approval: -1 });
  }
  for (const m of st.mons) {
    if (m.done == null) continue;
    const M = MONUMENTS[m.id];
    list.push(M?.mods);
    if (M?.demoMods && demo >= 6) list.push(M.demoMods);
  }
  const N = NOTES[st.notes];
  list.push(N?.mods);
  if (N?.demoMods && demo >= 6) list.push(N.demoMods);
  const P = st.pass;
  list.push({ freedom: PASS_SEC[P.sec]?.freedom || 0, approval: PASS_FEES[P.fee]?.approval || 0, corruption: GOLDEN[P.golden]?.corruption || 0 });
  if (P.exitVisa) list.push({ freedom: -10, unrest: 3, manpower: 2, research: -1 });
  if (P.dissident) list.push({ freedom: -6, unrest: -2, statepower: 3 });
  // din flagga på stadshusen i de ockuperade länderna
  const occ = Object.values(s.integ || {}).filter((it) => it.pct < 100).length;
  if (occ && OCC_FLAGS[st.occFlag]?.unrest) list.push({ unrest: OCC_FLAGS[st.occFlag].unrest * Math.min(1, occ / 3) });
  return sumMods(...list);
}
// omvärldens syn på symbolpolitiken: helig flagga, tvång att stå för sången, ledaren på sedlarna, gyllene pass
function idnShame() {
  const st = state.solo?.identity;
  if (!st) return 0;
  let v = (FLAG_LAWS[st.flagLaw]?.shame || 0) + (ANTHEM_RULES[st.anthemRule]?.shame || 0) + (NOTES[st.notes]?.shame || 0) + (GOLDEN[st.pass.golden]?.shame || 0);
  if (st.pass.exitVisa) v += 4;
  if (st.pass.dissident) v += 3;
  for (const m of st.mons) if (m.done != null && MONUMENTS[m.id]?.cult) v += 0.5;
  return v;
}
// relationen till ett enskilt land: ambassad, visumfrihet, inreseförbud
function idnRelTo(cid) {
  const st = state.solo?.identity;
  if (!st) return 0;
  let v = 0;
  if (st.emb[cid] != null) v += 3;
  else if (st.emb0.includes(cid)) v -= 8;   // du stängde ambassaden
  if (st.waive[cid] != null) v += 3;
  if (st.recip[cid] != null) v += 2;
  if (st.bans[cid] != null) v -= 12;
  return v;
}

// ----- dagstakten -----
function tickIdentity() {
  const s = state.solo;
  const st = idnState();
  if (!st) return;
  idnRefreshSeed();
  const day = s.clock.day;
  // stoltheten mäts mot läget när partiet började — nationsvärdena finns först efter första beräkningen
  if (!st.base0.ok && s.stats?.approval) Object.assign(st.base0, { ok: true, approval: s.stats.approval.total, unrest: s.stats.unrest.total, stability: s.stats.stability.total, state: s.media ? mediaSum().stateShare : st.base0.state });
  st.pride = prideStep(st.pride, prideTarget(st));
  // flaggans kännedom: den riktiga är känd, en ny måste bli det (halveringstid tre år)
  const pot = recogPotential(st);
  st.recog += (pot - st.recog) * (1 - Math.pow(0.5, 1 / (3 * IDN_YEAR)));
  // folkomröstningen eller riksdagens omröstning om en ny flagga
  if (st.ref && day >= st.ref.ends) idnResolveRef(st);
  // monumenten byggs
  for (const m of st.mons) {
    if (m.done == null && day >= m.start + (MONUMENTS[m.id]?.days || 90)) {
      m.done = day;
      toast(`${MONUMENTS[m.id].icon} ${m.name.toUpperCase()} INVIGS I ${capitalName().toUpperCase()}`, 'amber', 9000);
      logEvent(`${MONUMENTS[m.id].icon} ${m.name.toUpperCase()} INVIGDES`, { mine: true });
      globe.addFireworks(capitalLL(s.home), 6000);
      st.pride = Math.min(98, st.pride + 1);
      if (MONUMENTS[m.id].heal) for (const k of Object.keys(s.griev || {})) addGriev(k, -MONUMENTS[m.id].heal * (s.griev[k] / Math.max(1, grievTotal(s.griev))));
      if (MONUMENTS[m.id].rel) for (const cid of Object.keys(s.rel || {})) relChange(cid, MONUMENTS[m.id].rel);
      newsFor('monument_done', { val: m.name });
      recomputeNation();
    }
  }
  // passen byts ut
  const P = st.pass;
  if (P.secTo != null && day >= P.secAt) {
    P.sec = P.secTo; P.secTo = null;
    toast(`${PASS_SEC[P.sec].icon} ALLA HAR NU DET NYA PASSET: ${PASS_SEC[P.sec].name}`, 'amber', 7000);
    newsFor('pass_security', { val: PASS_SEC[P.sec].name.toLowerCase() });
    s._pp = null;
    recomputeNation();
  }
  if (st.notesTo && day >= st.notesAt) {
    st.notes = st.notesTo; st.notesTo = null;
    toast(`\u{1F4B5} DE NYA SEDLARNA ÄR UTE: ${NOTES[st.notes].name}`, 'amber', 7000);
    recomputeNation();
  }
  if (st.halfUntil >= 0 && day >= st.halfUntil) st.halfUntil = -1;
  st.prestige = Math.min(100, st.prestige + PRESTIGE_REGEN);
  // pengarna: ambassaderna, monumentens drift, passavgifterna och de gyllene passen
  const emb = Object.keys(st.emb).length;
  let cost = usdToMoney(emb * EMB_YEAR_USD) / IDN_YEAR;
  for (const m of st.mons) if (m.done != null) cost += (m.cost || 0) * (MONUMENTS[m.id]?.upkeep || 0) / 100 / IDN_YEAR;
  const pop = state.facts[s.home]?.p || 1e6;
  const tier = WEALTH_TIER[s.home] || 1;
  const issued = pop * (tier >= 3 ? 0.07 : tier >= 2 ? 0.04 : 0.015);
  const feeNet = usdToMoney(issued * ((PASS_FEES[P.fee]?.usd || 0) - 45)) / IDN_YEAR;   // ett pass kostar staten ~45 $ att ta fram
  let gold = 0;
  if (P.golden !== 'off') {
    const pw = passportPower();
    const per = goldenApplicants(P.golden, pw?.count || 0, s.stats?.stability?.total || 0) / IDN_YEAR;
    P.goldenAcc = (P.goldenAcc || 0) + per;
    const whole = Math.floor(P.goldenAcc);
    if (whole) { P.goldenAcc -= whole; P.goldenSold += whole; gold = usdToMoney(whole * GOLDEN[P.golden].usd); }
  }
  s.res.money += feeNet + gold - cost;
  if (day % 10 === 0) idnMonthly(st);
  // statistiken glider mot symbolernas läge (ungefär en månad)
  const tg = idnIndTargets(st);
  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  for (const k of new Set([...Object.keys(tg.mul), ...Object.keys(st.mul)])) {
    const v = st.mul[k] ?? 1, t = tg.mul[k] ?? 1;
    const nv = r4(v + (t - v) * 0.04);
    if (t === 1 && Math.abs(nv - 1) < 1e-3) delete st.mul[k]; else st.mul[k] = nv;
  }
  if (day % 5 === 0) recomputeNation();
}
// var tionde dag (en spelmånad): ömsesidighet, vedergällning, omvärldens varningar om gyllene pass
function idnMonthly(st) {
  const s = state.solo;
  const day = s.clock.day;
  for (const cid of Object.keys(st.waive)) {
    if (st.recip[cid] != null || st.theyBan[cid] != null) continue;
    const r = relOf(cid);
    if (r < -10) continue;
    if (Math.random() < clampN(0.12 + r / 300 + (st.emb[cid] != null ? 0.08 : 0), 0.03, 0.5)) {
      st.recip[cid] = day;
      s._pp = null;
      toast(`\u{1F6C2} ${cname(cid)} SVARAR: VISUMFRITT ÄVEN FÖR DINA MEDBORGARE`, 'amber', 7000);
      logEvent(`\u{1F6C2} ${cname(cid)} GAV DINA MEDBORGARE VISUMFRIHET`, { mine: true });
      newsFor('visa_reciprocity', { land: globe.getCountry(cid)?.name || '' });
    }
  }
  // gyllene medborgarskap i stor skala: EU och USA hotar att dra in visumfriheten (Vanuatu 2022–2024)
  const P = st.pass;
  if (P.golden === 'citizenship' && P.goldenSold > 600 && day > (P.penaltyUntil || 0) && Math.random() < 0.035) {
    P.penaltyUntil = day + 2 * IDN_YEAR;
    P.penalty = 25;
    s._pp = null;
    toast('\u{26A0}\u{FE0F} EU OCH USA DRAR IN VISUMFRIHETEN FÖR DITT PASS — DE GYLLENE PASSEN SÄLJS TILL FEL MÄNNISKOR', 'red', 10000);
    logEvent('\u{26A0}\u{FE0F} DITT PASS FÖRLORADE VISUMFRIHETEN I EU OCH USA (GYLLENE PASS)', { mine: true });
  }
  // utresevisum: hjärnflykten stoppas, men några flyr ändå — och berättar
  if (P.exitVisa && Math.random() < 0.08) { addGriev('frihet', 2); newsFor('exit_visa', {}); }
  // tragedin klingar av
}
// statistiken: turismen, utvandringen, bedrägerierna och BNP
function idnIndTargets(st) {
  const s = state.solo;
  const mul = {};
  const P = st.pass;
  let tour = 1 + 0.004 * (st.recog - st.recog0);
  for (const m of st.mons) if (m.done != null) tour *= 1 + (MONUMENTS[m.id]?.tour || 0);
  tour *= 1 + Math.min(0.3, Object.keys(st.waive).length * 0.006) - Math.min(0.3, Object.keys(st.bans).length * 0.01);
  tour *= 1 + (NOTES[st.notes]?.tour || 0);
  if (st.flagLaw === 'sacred') tour *= 0.98;
  mul.tourists = tour; mul.tourrcpt = tour;
  let emig = PASS_FEES[P.fee]?.emig || 1;
  if (P.exitVisa) emig *= 0.25;
  mul.emig = emig;
  const f = PASS_SEC[P.sec]?.fraud || 1;
  mul.idtheft = f; mul.fraud = 1 + (f - 1) * 0.3; mul.trafficking = 1 + (f - 1) * 0.5;
  const d = holidayCount(st.hol) - st.hol0;
  if (d) mul.gdppc = 1 - d * HOLIDAY_GDP;
  for (const k of Object.keys(mul)) if (Math.abs(mul[k] - 1) < 1e-4) delete mul[k];
  return { mul };
}
function applyIdnToIndicators(out) {
  const st = state.solo?.identity;
  if (!st || !out) return;
  for (const [k, f] of Object.entries(st.mul || {})) {
    if (!Number.isFinite(out[k]) || !f || f === 1) continue;
    const d = IND[k];
    out[k] = Math.max(d?.min ?? 0, Math.min(d?.max ?? 1e15, out[k] * f));
  }
}
function applyIdnSummary(out) {
  const st = state.solo?.identity;
  if (!st || !out) return;
  const pw = state.solo._pp?.v || null;   // bara det som redan räknats i dag — passportPower läser själv statistiken
  out._idn = true;
  Object.assign(out, {
    pride: st.pride, flagrecog: st.recog, flagscore: flagNow().total, flagage: flagYearsNow(), anthemage: anthemYearsNow(),
    holidays: holidayCount(st.hol), embassies: Math.round(Object.keys(st.emb).length / 0.8),
    monuments: st.mons.filter((m) => m.done != null).length,
    honours: st.awards.filter((a) => a.day > (state.solo.clock.day - IDN_YEAR)).length * Math.max(1, Math.round((state.facts[state.solo.home]?.p || 1e6) / 1e6)),
    goldenpass: st.pass.goldenSold,
  });
  if (pw) { out.visafree = pw.count; out.passrank = pw.rank; }
}

// ----- händelserna -----
function idnCtx() {
  const s = state.solo;
  const st = idnState();
  if (!st) return {};
  const day = s.clock?.day || 0;
  const pw = passportPower();
  const f = flagNow();
  const done = st.mons.filter((m) => m.done != null);
  const yr = (a) => a.filter((x) => x.day > day - IDN_YEAR).length;
  return {
    pride: st.pride, prideD: st.pride - st.pride0, flagCustom: f.custom, flagScore: f.total, flagYears: flagYearsNow(), attach: flagAttach(),
    recog: st.recog, flagLaw: st.flagLaw, anthemRule: st.anthemRule, occFlag: st.occFlag, referendum: !!st.ref,
    holidays: holidayCount(st.hol), holidaysD: holidayCount(st.hol) - st.hol0, holidayCut: day - st.holCut,
    monuments: done.length, hasMonument: (id) => done.some((m) => m.id === id), building: st.mons.length - done.length,
    cult: done.some((m) => MONUMENTS[m.id]?.cult) || st.notes === 'leader' || !!st.hol?.named.includes('ledare'),
    embassies: Object.keys(st.emb).length, embassiesD: Object.keys(st.emb).length - st.emb0.length,
    visaFree: pw?.count ?? 0, passRank: pw?.rank ?? 99, waivers: Object.keys(st.waive).length, bans: Object.keys(st.bans).length,
    golden: st.pass.golden, goldenSold: st.pass.goldenSold, exitVisa: st.pass.exitVisa, dissidentPass: st.pass.dissident,
    passSec: st.pass.sec, passFee: st.pass.fee, orders: st.orders.length, awards: yr(st.awards), soldHonours: yr(st.sold),
    prestige: st.prestige, notes: st.notes, stampDays: st.stamps.length ? day - st.stamps[0].day : 999,
    halfmast: st.halfUntil > day, tragedy: day - st.tragedy, wins: st.wins, losses: st.losses,
  };
}
function idnEventVars() {
  const s = state.solo;
  const st = idnState();
  if (!st) return {};
  const done = st.mons.filter((m) => m.done != null);
  const emb = Object.keys(st.emb);
  const sy = s.symbols || {};
  return {
    flagga: flagNow().custom ? (s.flag.spec.name || 'Den nya flaggan') : 'Flaggan',
    monument: done.length ? done[done.length - 1].name : 'monumentet',
    orden: st.orders[0]?.name || 'Rikets orden',
    ambassadland: emb.length ? (globe.getCountry(emb[Math.floor(Math.random() * emb.length)])?.name || 'utlandet') : 'utlandet',
    sang: sy.anthem || 'nationalsången',
    valuta: sy.currency?.name || 'valutan',
  };
}
function applyIdnChoice(ch) {
  const I = ch?.idn;
  if (!I) return;
  const s = state.solo, st = idnState();
  if (!st) return;
  if (I.pride) st.pride = clampN(st.pride + I.pride, 1, 99);
  if (I.recog) st.recog = clampN(st.recog + I.recog, 1, 99);
  if (I.attach) {   // folket fäster sig (eller tappar tron på) flaggan: flyttar flaggans «ålder»
    const yrs = flagYearsNow(), a = clampN(flagAttach() + I.attach, 0, 0.99);
    const newYrs = -18 * Math.log(1 - a);
    st.flagSince = (s.clock.day || 0) - Math.round(newYrs * IDN_YEAR);
    void yrs;
  }
  if (I.prestige) st.prestige = clampN(st.prestige + I.prestige, 0, 100);
  if (I.tragedy) st.tragedy = s.clock.day;
  if (I.topple) {
    const done = st.mons.filter((m) => m.done != null);
    const m = done[done.length - 1];   // samma monument som {monument} i texten
    if (m) {
      st.mons = st.mons.filter((x) => x !== m);
      toast(`${MONUMENTS[m.id]?.icon || ''} ${m.name.toUpperCase()} RIVS`, 'red', 8000);
      logEvent(`${MONUMENTS[m.id]?.icon || ''} ${m.name.toUpperCase()} REVS`, { mine: true });
      newsFor('monument_topple', { val: m.name });
    }
  }
  if (I.golden === 'off') st.pass.golden = 'off';
  if (I.flagLaw && FLAG_LAWS[I.flagLaw]) st.flagLaw = I.flagLaw;
  if (I.anthemRule && ANTHEM_RULES[I.anthemRule]) st.anthemRule = I.anthemRule;
  if (I.exitVisa === false) st.pass.exitVisa = false;
  if (I.dissidentPass === false) st.pass.dissident = false;
  s._pp = null;
}
// krigen: segrar gör folket stolt, förluster tvärtom (anropas när en strid avgörs)
function idnWar(victory) {
  const st = state.solo?.identity;
  if (!st) return;
  if (victory) { st.wins++; st.pride = Math.min(98, st.pride + 2); }
  else { st.losses++; st.pride = Math.max(2, st.pride - 2.5); st.tragedy = state.solo.clock.day; }
}

// ----- spelarens beslut -----
function idnPay(pp, moneyCost = 0) { return mediaPay(pp, moneyCost); }
function idnChanged(note) {
  state.solo._pp = null;
  recomputeNation();
  renderResbar();
  if (note) saveGame();
  if ($('#nation').classList.contains('show') && natTab === 'landet') {
    const sc = $('#natbody').scrollTop;
    renderNationTab();
    $('#natbody').scrollTop = sc;
  }
}
function capitalName() { return state.solo?.symbols?.capital || (state.cities[state.solo?.home] || []).find((x) => x.c)?.n || realmName(); }
// flaggbytet: anropas av designfönstret i stället för att hissa direkt
function proposeFlag(spec, method) {
  const s = state.solo, st = idnState();
  const M = FLAG_METHODS[method];
  if (!M || !st) return false;
  if (st.ref) { warn('EN OMRÖSTNING OM FLAGGAN PÅGÅR REDAN'); return false; }
  if (method === 'referendum' && idnDemo() < 3) { warn('FOLKOMRÖSTNINGAR HÅLLS INTE I ETT LAND UTAN FRIA VAL (DEMOKRATIINDEX 3+)'); return false; }
  const cost = M.costPct ? gdpCost(M.costPct) : 0;
  if (!idnPay(M.pp, cost)) return false;
  if (!M.days) { hoistFlag(spec, method); return true; }
  const f = flagNow();
  const sc = flagScore(spec, flagCtx()).total;
  st.ref = { spec, method, ends: s.clock.day + M.days, newScore: sc, oldScore: f.total, start: s.clock.day };
  toast(`${M.icon} ${method === 'referendum' ? 'FOLKOMRÖSTNING OM FLAGGAN OM' : 'RIKSDAGEN RÖSTAR OM FLAGGAN OM'} ${M.days} DAGAR`, 'amber', 8000);
  logEvent(`${M.icon} ${M.name}: ${(spec.name || 'DEN NYA FLAGGAN').toUpperCase()}`, { mine: true });
  return true;
}
function idnResolveRef(st) {
  const s = state.solo;
  const r = st.ref;
  st.ref = null;
  if (r.method === 'parliament') {
    // riksdagen: i en demokrati kan förslaget falla om regeringen är svag
    const p = idnDemo() >= 6 ? clampN(0.55 + (s.stats?.approval?.total || 0) / 120 + (r.newScore - r.oldScore) / 80, 0.15, 0.95) : 0.97;
    if (Math.random() < p) { hoistFlag(r.spec, 'parliament'); return; }
    toast('\u{1F3DB}\u{FE0F} RIKSDAGEN RÖSTADE NEJ — FLAGGAN STÅR KVAR', 'red', 9000);
    logEvent('\u{1F3DB}\u{FE0F} RIKSDAGEN SA NEJ TILL DEN NYA FLAGGAN', { mine: true });
    newsFor('flag_ref_no', { val: r.spec.name || 'den nya flaggan' });
    return;
  }
  const yes = referendumYes({ newScore: r.newScore, oldScore: r.oldScore, attach: flagAttach(), approval: s.stats?.approval?.total || 0, pride: st.pride });
  const share = Math.round(clampN(yes * 100 + (Math.random() - 0.5) * 12, 3, 97));
  if (share > 50) {
    hoistFlag(r.spec, 'referendum');
    toast(`\u{1F5F3}\u{FE0F} FOLKET SA JA MED ${share} % — DEN NYA FLAGGAN HISSAS`, 'amber', 10000);
    st.pride = Math.min(98, st.pride + 2);
    newsFor('flag_ref_yes', { val: r.spec.name || 'den nya flaggan', tal: share });
  } else {
    toast(`\u{1F5F3}\u{FE0F} FOLKET SA NEJ MED ${100 - share} % — DEN GAMLA FLAGGAN BLIR KVAR`, 'red', 10000);
    logEvent(`\u{1F5F3}\u{FE0F} FOLKOMRÖSTNINGEN: NEJ TILL DEN NYA FLAGGAN (${100 - share} %)`, { mine: true });
    s.extra.approval = (s.extra.approval || 0) - 2;
    st.pride = Math.min(98, st.pride + 1);   // folket röstade för sin flagga
    newsFor('flag_ref_no', { val: r.spec.name || 'den nya flaggan', tal: 100 - share });
  }
}
function hoistFlag(spec, method) {
  const s = state.solo, st = idnState();
  const attach = flagAttach();
  const M = FLAG_METHODS[method] || FLAG_METHODS.decree;
  // den som var fäst vid den gamla flaggan protesterar — mer ju äldre den var och ju mer konservativt folket är
  const cons = clampN(0.6 + (axesOf(s.nation?.ideology).trad ?? 0) / 200, 0.3, 1.2);
  if (M.griev) addGriev('identitet', attach * 22 * M.griev * cons);
  st.flagHist.push({ day: s.clock.day, name: spec.name || 'DEN NYA FLAGGAN', method });
  if (st.flagHist.length > 12) st.flagHist.shift();
  st.flagSince = s.clock.day;
  s.flag = { type: 'custom', spec };
  const name = (spec.name || 'DEN NYA FLAGGAN').toUpperCase();
  toast(`\u{1F6A9} ${name} HISSAS ÖVER ${realmName().toUpperCase()}`, 'amber', 8000);
  logEvent(`\u{1F6A9} DU HISSADE ${name} (${M.name})`, { mine: true });
  globe.addFireworks(capitalLL(s.home), 5000);
  newsFor('flag_new', { val: spec.name || 'den nya flaggan' }, 2);
  syncFlagVisuals();
  applyState();
  refreshInfoPanel();
  idnChanged(true);
}
function setIdnPolicy(key, val) {
  const st = idnState();
  const T = { flagLaw: FLAG_LAWS, anthemRule: ANTHEM_RULES, occFlag: OCC_FLAGS }[key];
  if (!st || !T?.[val] || st[key] === val) return;
  if (!idnPay(4)) return;
  const was = st[key];
  st[key] = val;
  if (key === 'flagLaw') { if (val === 'sacred' || (val === 'protected' && was === 'free')) addGriev('frihet', val === 'sacred' ? 6 : 2); newsFor('flag_law', { val: T[val].name.toLowerCase() }); }
  if (key === 'anthemRule') { if (val !== 'free' && was === 'free') addGriev('frihet', val === 'mandatory' ? 5 : 1.5); newsFor('anthem_rule', { val: T[val].name.toLowerCase() }); }
  toast(`${T[val].icon} ${T[val].name}`, 'amber', 5000);
  logEvent(`${T[val].icon} ${{ flagLaw: 'FLAGGLAGEN', anthemRule: 'NATIONALSÅNGEN', occFlag: 'FLAGGAN I DE OCKUPERADE LÄNDERNA' }[key]}: ${T[val].name}`, { mine: true });
  idnChanged(true);
}
function halfMast() {
  const s = state.solo, st = idnState();
  const day = s.clock.day;
  if (!st || day - st.lastHalf < 60) { warn('FLAGGAN VAR PÅ HALV STÅNG NYSS'); return; }
  st.lastHalf = day;
  st.halfUntil = day + 3;
  if (day - st.tragedy <= 30) {
    s.extra.approval = (s.extra.approval || 0) + 3;
    s.extra.unrest = (s.extra.unrest || 0) - 2;
    st.pride = Math.min(98, st.pride + 1);
    toast('\u{1F3F4} FLAGGAN PÅ HALV STÅNG — LANDET SÖRJER TILLSAMMANS', 'amber', 8000);
    newsFor('halfmast', {});
  } else {
    s.extra.approval = (s.extra.approval || 0) - 1;
    toast('\u{1F3F4} FLAGGAN PÅ HALV STÅNG — FOLKET UNDRAR VARFÖR', '', 6000);
  }
  idnChanged(false);
}
// ----- passet och visumen -----
function setPassFee(i) {
  const st = idnState();
  if (!st || !PASS_FEES[i] || st.pass.fee === i || !idnPay(2)) return;
  st.pass.fee = i;
  toast(`\u{1F6C2} PASSAVGIFTEN: ${PASS_FEES[i].name} (${PASS_FEES[i].usd} $)`, 'amber', 5000);
  idnChanged(true);
}
function upgradePassSec(i) {
  const s = state.solo, st = idnState();
  const P = st?.pass;
  if (!P || !PASS_SEC[i] || P.sec === i || P.secTo != null) return;
  const need = PASS_SEC[i].need;
  if ((s.nation?.research?.computing || 0) < need) { warn(`KRÄVER DATORFORSKNING NIVÅ ${need}`); return; }
  const cost = i > P.sec ? gdpCost(SEC_COST_PCT * 100) : 0;
  if (!idnPay(3, cost)) return;
  P.secTo = i; P.secAt = s.clock.day + SEC_DAYS;
  toast(`${PASS_SEC[i].icon} NYA PASS: ${PASS_SEC[i].name} — KLART OM ${SEC_DAYS} DAGAR`, 'amber', 7000);
  logEvent(`${PASS_SEC[i].icon} PASSEN BYTS TILL ${PASS_SEC[i].name}`, { mine: true });
  idnChanged(true);
}
function setGolden(k) {
  const st = idnState();
  if (!st || !GOLDEN[k] || st.pass.golden === k || !idnPay(k === 'off' ? 2 : 8)) return;
  st.pass.golden = k;
  toast(`${GOLDEN[k].icon} ${k === 'off' ? 'DE GYLLENE PASSEN AVSKAFFAS' : GOLDEN[k].name + ' — RIKA FRÅN HELA VÄRLDEN STÅR I KÖ'}`, k === 'off' ? '' : 'amber', 7000);
  logEvent(`${GOLDEN[k].icon} ${k === 'off' ? 'GYLLENE PASS AVSKAFFADES' : GOLDEN[k].name + ' INFÖRDES'}`, { mine: true });
  newsFor(k === 'off' ? 'golden_off' : 'golden_on', {});
  idnChanged(true);
}
function togglePassRule(key) {
  const st = idnState();
  if (!st || !idnPay(5)) return;
  st.pass[key] = !st.pass[key];
  const on = st.pass[key];
  if (on) addGriev('frihet', key === 'exitVisa' ? 10 : 6);
  const t = key === 'exitVisa' ? (on ? '\u{1F6A7} UTRESEVISUM INFÖRS — INGEN LÄMNAR LANDET UTAN TILLSTÅND' : '\u{1F6A7} UTRESEVISUMET AVSKAFFAS')
    : (on ? '\u{1F4D5} KRITIKERNAS PASS DRAS IN' : '\u{1F4D5} KRITIKERNA FÅR SINA PASS TILLBAKA');
  toast(t, on ? 'red' : 'amber', 7000);
  logEvent(t, { mine: true });
  if (key === 'exitVisa' && on) newsFor('exit_visa', {});
  idnChanged(true);
}
function waiveVisa(cid) {
  const s = state.solo, st = idnState();
  if (!st || st.waive[cid] != null) return;
  if (st.emb[cid] == null) { warn('DU BEHÖVER EN AMBASSAD I LANDET FÖR ATT FÖRHANDLA'); return; }
  if (!idnPay(2)) return;
  st.waive[cid] = s.clock.day;
  delete st.bans[cid];
  relChange(cid, 4);
  toast(`\u{1F6C2} MEDBORGARE I ${cname(cid)} FÅR RESA HIT UTAN VISUM`, 'amber', 6000);
  newsFor('visa_waive', { land: globe.getCountry(cid)?.name || '' });
  idnChanged(true);
}
function unwaiveVisa(cid) {
  const st = idnState();
  if (!st || st.waive[cid] == null || !idnPay(1)) return;
  delete st.waive[cid];
  if (st.recip[cid] != null) { delete st.recip[cid]; toast(`\u{1F6C2} ${cname(cid)} SVARAR MED SAMMA MYNT — VISUM IGEN`, 'red', 6000); }
  relChange(cid, -8);
  idnChanged(true);
}
function banEntry(cid) {
  const s = state.solo, st = idnState();
  if (!st || st.bans[cid] != null || !idnPay(3)) return;
  st.bans[cid] = s.clock.day;
  delete st.waive[cid];
  delete st.recip[cid];
  relChange(cid, -15);
  if (Math.random() < 0.7) st.theyBan[cid] = s.clock.day;   // de svarar oftast med samma sak
  toast(`\u{26D4} INRESEFÖRBUD FÖR MEDBORGARE I ${cname(cid)}`, 'red', 6000);
  newsFor('visa_ban', { land: globe.getCountry(cid)?.name || '' });
  idnChanged(true);
}
function liftBan(cid) {
  const st = idnState();
  if (!st || st.bans[cid] == null || !idnPay(2)) return;
  delete st.bans[cid];
  relChange(cid, 5);
  if (st.theyBan[cid] != null && Math.random() < 0.6) delete st.theyBan[cid];
  idnChanged(true);
}
// ----- ambassaderna -----
function openEmbassy(cid) {
  const s = state.solo, st = idnState();
  if (!st || st.emb[cid] != null || !globe.getCountry(cid) || s.claims?.[cid]) return;
  if (!idnPay(EMB_PP, usdToMoney(EMB_OPEN_USD))) return;
  st.emb[cid] = s.clock.day;
  relChange(cid, 6);
  toast(`\u{1F3DB}\u{FE0F} AMBASSADEN I ${cname(cid)} ÖPPNAR`, 'amber', 6000);
  logEvent(`\u{1F3DB}\u{FE0F} NY AMBASSAD I ${cname(cid)}`, { mine: true });
  newsFor('embassy_open', { land: globe.getCountry(cid)?.name || '' });
  idnChanged(true);
}
function closeEmbassy(cid) {
  const st = idnState();
  if (!st || st.emb[cid] == null || !idnPay(1)) return;
  delete st.emb[cid];
  relChange(cid, -10);
  toast(`\u{1F3DB}\u{FE0F} AMBASSADEN I ${cname(cid)} STÄNGS`, 'red', 6000);
  newsFor('embassy_close', { land: globe.getCountry(cid)?.name || '' });
  idnChanged(true);
}
function recallAmbassador(cid) {
  const s = state.solo, st = idnState();
  if (!st || st.emb[cid] == null) return;
  if ((st.recalled?.[cid] || -999) > s.clock.day - 60) { warn('AMBASSADÖREN ÄR REDAN HEMKALLAD'); return; }
  if (!idnPay(1)) return;
  (st.recalled ||= {})[cid] = s.clock.day;
  relChange(cid, -5);
  s.extra.approval = (s.extra.approval || 0) + 1;   // folket gillar att regeringen visar musklerna
  toast(`\u{1F4E3} AMBASSADÖREN KALLAS HEM FRÅN ${cname(cid)} I PROTEST`, 'amber', 6000);
  idnChanged(false);
}
// ----- helgdagarna -----
function holidayCtx() {
  const s = state.solo, st = idnState();
  return { natday: !!s.symbols?.natday, wins: st?.wins || 0, demo: idnDemo(), auth: idnAuth(), left: idnLeft() };
}
function toggleHoliday(id) {
  const s = state.solo, st = idnState();
  if (!st?.hol || !HOLIDAYS[id]) return;
  const on = st.hol.named.includes(id);
  if (!on) {
    const why = holidayAllowed(id, holidayCtx());
    if (why) { warn(why); return; }
    if (!idnPay(6)) return;
    st.hol.named.push(id);
    addGriev('identitet', -2);
    toast(`${HOLIDAYS[id].icon} ${HOLIDAYS[id].name} BLIR HELGDAG`, 'amber', 6000);
    newsFor('holiday_add', { val: HOLIDAYS[id].name.toLowerCase() });
  } else {
    if (!idnPay(8)) return;
    st.hol.named = st.hol.named.filter((x) => x !== id);
    const old = (st.hol0Named || []).includes(id);
    addGriev(HOLIDAYS[id].kind === 'faith' ? 'identitet' : 'valfard', old ? 9 : 3);
    st.holCut = s.clock.day;
    toast(`${HOLIDAYS[id].icon} ${HOLIDAYS[id].name} ÄR INTE LÄNGRE HELGDAG`, 'red', 6000);
    newsFor('holiday_cut', { val: HOLIDAYS[id].name.toLowerCase() });
  }
  idnChanged(true);
}
function cutTradHoliday(delta) {
  const s = state.solo, st = idnState();
  if (!st?.hol) return;
  if (delta < 0 && st.hol.trad <= 0) return;
  if (!idnPay(delta < 0 ? 8 : 6)) return;
  st.hol.trad += delta;
  if (delta < 0) { addGriev('valfard', 9); st.holCut = s.clock.day; newsFor('holiday_cut', { val: 'en traditionell helgdag' }); toast('\u{1F4C5} EN TRADITIONELL HELGDAG STRYKS — FACKEN RASAR', 'red', 7000); }
  else { addGriev('valfard', -3); newsFor('holiday_add', { val: 'en ny ledig dag' }); toast('\u{1F4C5} EN NY LEDIG DAG FÖR ALLA', 'amber', 6000); }
  idnChanged(true);
}
// ----- monumenten -----
function monumentCtx() {
  const s = state.solo, st = idnState();
  return { built: st.mons.map((m) => m.id), wars: Object.keys(s.wars || {}).length, wins: st.wins, losses: st.losses, auth: idnAuth(), demo: idnDemo(),
    left: idnLeft(), stateFaith: faithKind(faithLaw()) === 'state', space: s.nation?.research?.space || 0 };
}
function buildMonument(id) {
  const s = state.solo, st = idnState();
  const M = MONUMENTS[id];
  if (!st || !M) return;
  const why = monumentAllowed(id, monumentCtx());
  if (why) { warn(why); return; }
  const cost = gdpCost(M.cost);
  if (!idnPay(5, cost)) return;
  const name = id === 'staty' && s.leader?.n ? `${s.leader.n}s staty` : id === 'helgedom' ? `${relName(stateFaith() || 'KRISTEN')}S NATIONALHELGEDOM` : M.name;
  st.mons.push({ id, start: s.clock.day, done: null, name: name.charAt(0) + name.slice(1).toLowerCase(), cost });
  toast(`${M.icon} BYGGET AV ${M.name} BÖRJAR — KLART OM ${M.days} DAGAR`, 'amber', 7000);
  logEvent(`${M.icon} ${M.name} BÖRJADE BYGGAS (${money(cost)})`, { mine: true });
  newsFor('monument_start', { val: M.name.toLowerCase() });
  idnChanged(true);
}
function demolishMonument(i) {
  const s = state.solo, st = idnState();
  const m = st?.mons[i];
  if (!m || !idnPay(3)) return;
  st.mons.splice(i, 1);
  if (MONUMENTS[m.id]?.cult) { s.extra.approval = (s.extra.approval || 0) + (idnDemo() >= 6 ? 2 : -2); }
  else addGriev('identitet', 4);
  toast(`${MONUMENTS[m.id]?.icon || ''} ${m.name.toUpperCase()} RIVS`, 'red', 7000);
  newsFor('monument_topple', { val: m.name });
  idnChanged(true);
}
// ----- ordnarna -----
function foundOrder(name, c1, c2) {
  const s = state.solo, st = idnState();
  if (!st || st.orders.length >= 3) return;
  const n = String(name || '').replace(/[<>"&]/g, '').trim().slice(0, 32);
  if (n.length < 3) { warn('ORDEN BEHÖVER ETT NAMN'); return; }
  if (!idnPay(ORDER_COST_PP)) return;
  st.orders.push({ id: 'o' + (st.orders.length + 1) + '_' + s.clock.day, name: n, c1: /^#[0-9a-f]{6}$/i.test(c1) ? c1 : '#1f4f9c', c2: /^#[0-9a-f]{6}$/i.test(c2) ? c2 : '#ffcd00', made: s.clock.day });
  toast(`\u{1F396}\u{FE0F} ${n.toUpperCase()} INSTIFTAS`, 'amber', 7000);
  logEvent(`\u{1F396}\u{FE0F} ${n.toUpperCase()} INSTIFTADES`, { mine: true });
  idnChanged(true);
}
function award(kind, target = null) {
  const s = state.solo, st = idnState();
  const A = AWARDS[kind];
  if (!st || !A || !st.orders.length) return;
  const day = s.clock.day;
  if (A.days && day - (st.lastAward[kind] ?? -999) < A.days) { warn(`VÄNTA ${A.days - (day - st.lastAward[kind])} DAGAR TILL`); return; }
  if (kind === 'foreign') {
    if (!target) return;
    if ((st.lastForeign?.[target] ?? -999) > day - 2 * IDN_YEAR) { warn('LANDETS STATSCHEF HAR REDAN FÅTT EN ORDEN'); return; }
  }
  if (!idnPay(A.pp)) return;
  const f = st.prestige / 100;
  const o = st.orders[0];
  st.lastAward[kind] = day;
  st.prestige = Math.max(0, st.prestige - PRESTIGE_HIT);
  st.awards.unshift({ kind, day, to: target });
  if (st.awards.length > 60) st.awards.length = 60;
  if (A.temp) for (const [k, v] of Object.entries(A.temp)) s.extra[k] = (s.extra[k] || 0) + Math.round(v * f);
  if (A.pride) st.pride = Math.min(98, st.pride + A.pride * f);
  if (kind === 'minister') {
    const m = s.nation?.cabinet?.[target];
    if (m) m.xp = (m.xp || 0) + Math.round(30 * f);
  }
  if (kind === 'foreign') { relChange(target, Math.round(A.rel * f)); (st.lastForeign ||= {})[target] = day; }
  if (kind === 'sell') {
    const pop = state.facts[s.home]?.p || 1e6;
    const got = Math.max(1, Math.round(usdToMoney((2e6 + pop * 0.05) * f)));
    s.res.money += got;
    (s.permMods ||= {}).corruption = (s.permMods.corruption || 0) + A.corruption;
    st.sold.unshift({ day });
    if (st.sold.length > 30) st.sold.length = 30;
    newsFor('honours_sold', { val: o.name });
    toast(`\u{1F4B0} ${o.name.toUpperCase()} SÅLD TILL EN RIK DONATOR: +${money(got)}`, 'amber', 6000);
  } else {
    const who = kind === 'foreign' ? cname(target) : kind === 'minister' ? (s.nation?.cabinet?.[target]?.n || 'MINISTERN').toUpperCase() : A.name;
    toast(`\u{1F396}\u{FE0F} ${o.name.toUpperCase()} TILL ${who}${f < 0.5 ? ' — MEN ORDEN ÄR INTE VÄRD SÅ MYCKET LÄNGRE' : ''}`, 'amber', 6000);
    newsFor('order_award', { val: o.name });
  }
  logEvent(`\u{1F396}\u{FE0F} ${o.name.toUpperCase()}: ${A.name}`, { mine: true });
  idnChanged(true);
}
// ----- sedlarna och frimärkena -----
function setNotes(k) {
  const s = state.solo, st = idnState();
  const N = NOTES[k];
  if (!st || !N || st.notes === k || st.notesTo) return;
  if (N.needCrown && !/KUNG|DROTTNING|KEJSAR|FURSTE|STORHERTIG/.test(s.symbols?.title || '')) { warn('KRÄVER EN MONARK — VÄLJ TITEL I RIKETS SYMBOLER'); return; }
  if (!idnPay(4, gdpCost(NOTE_COST_PCT * 100))) return;
  st.notesTo = k; st.notesAt = s.clock.day + NOTE_DAYS;
  toast(`\u{1F4B5} NYA SEDLAR TRYCKS: ${N.name} — UTE OM ${NOTE_DAYS} DAGAR`, 'amber', 7000);
  newsFor('notes_new', { val: N.name.toLowerCase() });
  idnChanged(true);
}
function issueStamp(topic) {
  const s = state.solo, st = idnState();
  const T = STAMP_TOPICS[topic];
  if (!st || !T) return;
  const day = s.clock.day;
  if (st.stamps.length && day - st.stamps[0].day < STAMP_GAP) { warn(`NÄSTA FRIMÄRKE OM ${STAMP_GAP - (day - st.stamps[0].day)} DAGAR`); return; }
  if (!idnPay(1)) return;
  const pop = state.facts[s.home]?.p || 1e6;
  let got = usdToMoney(1e6 + pop * 0.08);
  const mis = Math.random() < MISPRINT_CHANCE;
  if (mis) got += usdToMoney(8e6 + pop * 0.3);
  s.res.money += got;
  st.stamps.unshift({ t: topic, day, mis });
  if (st.stamps.length > 40) st.stamps.length = 40;
  st.recog = Math.min(99, st.recog + 0.3);
  if (mis) {
    toast(`\u{1F4EE} FELTRYCK! ${T.name} TRYCKTES UPP OCH NED — SAMLARE BETALAR EN FÖRMÖGENHET (+${money(got)})`, 'amber', 9000);
    logEvent(`\u{1F4EE} FELTRYCKET AV FRIMÄRKET ${T.name} BLEV EN RARITET`, { mine: true });
    newsFor('stamp_misprint', { val: T.name.toLowerCase() });
  } else {
    toast(`\u{1F4EE} NYTT FRIMÄRKE: ${T.name}`, 'amber', 5000);
    newsFor('stamp', { val: T.name.toLowerCase() });
  }
  idnChanged(true);
}

// ----- fliken LANDET: underflikarna (V5.22) -----
const LAND_SUBS = [
  ['oversikt', '\u{1F3E0} ÖVERSIKT'], ['flaggan', '\u{1F6A9} FLAGGAN'], ['passet', '\u{1F6C2} PASSET & VISUMEN'], ['ambassader', '\u{1F3DB}\u{FE0F} AMBASSADER'],
  ['helgdagar', '\u{1F4C5} HELGDAGAR'], ['monument', '\u{1F5FF} MONUMENT'], ['ordnar', '\u{1F396}\u{FE0F} ORDNAR, SEDLAR & FRIMÄRKEN'],
];
function landSubBar(body) {
  const bar = document.createElement('div');
  bar.className = 'landsub';
  for (const [id, t] of LAND_SUBS) {
    const b = document.createElement('button');
    b.className = 'lawopt' + (landSub === id ? ' cur' : '');
    b.textContent = t;
    b.addEventListener('click', () => { landSub = id; renderNationTab(); $('#natbody').scrollTop = 0; });
    bar.appendChild(b);
  }
  body.appendChild(bar);
}
function idnGroup(body, title, html = '') {
  const g = document.createElement('div');
  g.className = 'natgroup';
  g.innerHTML = `<div class="gtitle">▸ ${title}</div>${html}`;
  body.appendChild(g);
  return g;
}
function idnBtn(parent, label, fn, { cur = false, dis = false, title = '', danger = false } = {}) {
  const b = document.createElement('button');
  b.className = 'lawopt' + (cur ? ' cur' : '') + (danger ? ' idnwarn' : '');
  b.innerHTML = label;
  if (title) b.title = title;
  if (dis) b.disabled = true;
  b.addEventListener('click', fn);
  parent.appendChild(b);
  return b;
}
function idnRow(parent) { const r = document.createElement('div'); r.className = 'idnrow'; parent.appendChild(r); return r; }
const pctTxt = (v) => `${Math.round(v)} %`;
// effekterna på nationsvärdena som en rad: +1,1 BASE STABILITY …
function modsLine(m) {
  const e = Object.entries(m || {}).filter(([k, v]) => STATS[k] && Math.abs(v) >= 0.05).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  return e.map(([k, v]) => `<span class="${statGoodness(k, v) > 0 ? 'dp' : 'dn'}">${v > 0 ? '+' : ''}${(Math.round(v * 10) / 10).toString().replace('.', ',')} ${STATS[k].name.toUpperCase()}</span>`).join(' &nbsp;');
}
function idnMeter(v, max = 100, col = 'var(--amber)') { return `<span class="idnm"><i style="width:${clampN(v / max * 100, 0, 100).toFixed(1)}%;background:${col}"></i></span>`; }
function countryPicker(parent, label, list, fn, btn) {
  const wrap = document.createElement('div');
  wrap.className = 'idnpick';
  const sel = document.createElement('select');
  sel.className = 'field';
  sel.innerHTML = `<option value="">${label}</option>` + list.map((c) => `<option value="${c.id}">${escHtml(c.name.toUpperCase())}</option>`).join('');
  wrap.appendChild(sel);
  const b = document.createElement('button');
  b.className = 'lawopt';
  b.innerHTML = btn;
  b.addEventListener('click', () => { if (sel.value) fn(sel.value); });
  wrap.appendChild(b);
  parent.appendChild(wrap);
  return sel;
}
const byName = (ids) => ids.map((id) => ({ id, name: globe.getCountry(id)?.name || id })).sort((a, b) => a.name.localeCompare(b.name, 'sv'));

function renderIdnOverview(body) {
  const s = state.solo, st = idnState();
  if (!st) return;
  const f = flagNow();
  const pw = passportPower();
  const d = st.pride - st.pride0;
  const tgt = prideTarget(st);
  const real = realOf(s.home);
  const arrow = tgt > st.pride + 0.5 ? ' ↑' : tgt < st.pride - 0.5 ? ' ↓' : '';
  idnGroup(body, 'STOLTHETEN', `<div class="ftext">
    \u{1F1F8} <b>NATIONELL STOLTHET: ${pctTxt(st.pride)}${arrow}</b> ${idnMeter(st.pride)} MYCKET STOLTA ÖVER ATT VARA FRÅN ${escHtml(realmName().toUpperCase())}
    — ${st.estPride ? 'SKATTAT (LANDET ÄR INTE MED I WORLD VALUES SURVEY)' : 'WORLD VALUES SURVEY: ' + Math.round(st.pride0) + ' % VID START'}${Math.abs(d) >= 0.5 ? ` • <span class="${d > 0 ? 'dp' : 'dn'}">${d > 0 ? '+' : ''}${d.toFixed(1)} SEDAN START</span>` : ''}<br>
    MÅLET ÄR ${pctTxt(tgt)}: FLAGGAN, SÅNGEN, HELGDAGARNA, MONUMENTEN, KRIGEN, KRISEN OCH PROPAGANDAN DRAR. STOLTHETEN GER STABILITET, BEREDSKAP OCH LUGN — MEN ÖVER STARTLÄGET GÖR DEN INTEGRATIONEN SVÅRARE.<br>
    GER LANDET NU: ${modsLine(prideMods(st.pride, st.pride0)) || 'SOM VANLIGT'}</div>
    <div class="ftext">\u{1F6A9} FLAGGAN: <b>${escHtml(f.name.toUpperCase())}</b> • KVALITET ${f.total}/100 (${gradeOf(f.total).id}) • ${Math.round(flagYearsNow())} ÅR GAMMAL • FOLKET FÄST VID DEN ${pctTxt(flagAttach() * 100)} • KÄND AV ${pctTxt(st.recog)} AV VÄRLDEN<br>
    \u{1F6C2} PASSET: <b>${pw ? pw.count + ' LÄNDER UTAN VISUM — PLATS ' + pw.rank : '–'}</b>${Number.isFinite(real.visaFree) ? ` (HENLEY ${real.visaFree} VID START)` : ''} • \u{1F3DB}\u{FE0F} ${Object.keys(st.emb).length} AMBASSADER • \u{1F4C5} ${holidayCount(st.hol)} HELGDAGAR • \u{1F5FF} ${st.mons.filter((m) => m.done != null).length} MONUMENT</div>
    <div class="ftext">SYMBOLERNA GER LANDET: ${modsLine(idnSourceMods()) || 'INGET SÄRSKILT ÄN'}</div>`);
}

function renderIdnFlag(body) {
  const s = state.solo, st = idnState();
  if (!st) return;
  const f = flagNow();
  const parts = f.score ? f.score.parts.map((p) => `<div class="idnpart"><span>${p.name}</span>${idnMeter(p.v, 100, p.v >= 70 ? '#4ae37a' : p.v >= 50 ? 'var(--amber)' : 'var(--red)')}<b>${Math.round(p.v)}</b>${p.v < 70 ? `<small>${escHtml(p.tip.toUpperCase())}</small>` : ''}</div>`).join('') : '';
  const g = idnGroup(body, 'FLAGGAN', `<div class="idnflag">${myFlagHtml(150, 100)}<div>
      <b>${escHtml(f.name.toUpperCase())}</b><br>KVALITET: <b style="color:var(--amber)">${f.total}/100 — ${gradeOf(f.total).id} ${gradeOf(f.total).name}</b><br>
      ÅLDER: ${flagYearsNow().toFixed(flagYearsNow() < 10 ? 1 : 0)} ÅR • FOLKET ÄR FÄST VID DEN: ${pctTxt(flagAttach() * 100)}<br>
      KÄND AV ${pctTxt(st.recog)} AV VÄRLDEN (KAN BLI ${pctTxt(recogPotential(st))})</div></div>
    ${f.custom ? `<div class="ftext">NAVA:S FEM REGLER FÖR EN BRA FLAGGA («GOOD FLAG, BAD FLAG»):</div>${parts}` : '<div class="ftext">LANDETS RIKTIGA FLAGGA. FOLKET BEDÖMER DEN INTE EFTER REGLERNA — DEN ÄR DERAS, OCH DEN RÄKNAS SOM 70.</div>'}
    ${st.ref ? `<div class="ftext" style="color:var(--amber)">${FLAG_METHODS[st.ref.method].icon} ${FLAG_METHODS[st.ref.method].name} OM ${escHtml((st.ref.spec.name || 'DEN NYA FLAGGAN').toUpperCase())} — KLART DAG ${st.ref.ends}</div>` : ''}`);
  const r = idnRow(g);
  idnBtn(r, '\u{1F3A8} RITA EN NY FLAGGA', () => openDesigner('flag'));
  if (s.flag) idnBtn(r, '\u{1F6A9} TILLBAKA TILL LANDETS RIKTIGA', () => { if (confirmTwice('real', 'TRYCK IGEN — DEN RIKTIGA FLAGGAN HISSAS')) { s.flag = null; st.flagSince = null; addGriev('identitet', -3); syncFlagVisuals(); applyState(); refreshInfoPanel(); idnChanged(true); } });
  if (st.flagHist.length) g.insertAdjacentHTML('beforeend', `<div class="ftext">TIDIGARE: ${st.flagHist.slice().reverse().map((h) => `DAG ${h.day} ${escHtml(h.name.toUpperCase())} (${FLAG_METHODS[h.method]?.name || ''})`).join(' • ')}</div>`);
  const g2 = idnGroup(body, 'FLAGGLAGEN — FÅR MAN BRÄNNA FLAGGAN?');
  const r2 = idnRow(g2);
  for (const [k, L] of Object.entries(FLAG_LAWS)) idnBtn(r2, `${L.icon} ${L.name}`, () => setIdnPolicy('flagLaw', k), { cur: st.flagLaw === k, title: L.desc });
  g2.insertAdjacentHTML('beforeend', `<div class="ftext">${escHtml(FLAG_LAWS[st.flagLaw].desc.toUpperCase())} BYTE: 4 \u{2696}\u{FE0F}</div>`);
  const g3 = idnGroup(body, 'FLAGGAN I DE OCKUPERADE LÄNDERNA');
  const r3 = idnRow(g3);
  for (const [k, L] of Object.entries(OCC_FLAGS)) idnBtn(r3, `${L.icon} ${L.name}`, () => setIdnPolicy('occFlag', k), { cur: st.occFlag === k, title: L.desc });
  g3.insertAdjacentHTML('beforeend', `<div class="ftext">${escHtml(OCC_FLAGS[st.occFlag].desc.toUpperCase())}</div>`);
  const g4 = idnGroup(body, 'NATIONALSÅNGEN', `<div class="ftext">\u{266B} <b>${escHtml((s.symbols?.anthem || 'INGEN NATIONALSÅNG').toUpperCase())}</b> — ${Math.round(anthemYearsNow())} ÅR GAMMAL${realOf(s.home).anthemLyrics === false && !st.anthemSince ? ' • SAKNAR OFFICIELL TEXT' : ''}. BYT NAMN I RIKETS SYMBOLER (FOLKET ÄR FÄST VID DEN GAMLA).</div>`);
  const r4 = idnRow(g4);
  for (const [k, L] of Object.entries(ANTHEM_RULES)) idnBtn(r4, `${L.icon} ${L.name}`, () => setIdnPolicy('anthemRule', k), { cur: st.anthemRule === k, title: L.desc });
  const g5 = idnGroup(body, 'HALV STÅNG', `<div class="ftext">EFTER EN OLYCKA, EN KATASTROF ELLER ETT FÖRLORAT KRIG SÖRJER LANDET TILLSAMMANS. UTAN ANLEDNING UNDRAR FOLKET VARFÖR.${s.clock.day - st.tragedy <= 30 ? ' <b style="color:var(--amber)">LANDET HAR NYSS DRABBATS AV EN TRAGEDI.</b>' : ''}</div>`);
  idnBtn(idnRow(g5), st.halfUntil > s.clock.day ? '\u{1F3F4} FLAGGAN ÄR PÅ HALV STÅNG' : '\u{1F3F4} FLAGGAN PÅ HALV STÅNG', halfMast, { dis: st.halfUntil > s.clock.day });
}
// två tryck för det som inte går att ångra billigt
let idnArmed = null;
function confirmTwice(key, msg) {
  if (idnArmed === key) { idnArmed = null; return true; }
  idnArmed = key;
  toast(msg, 'amber', 3000);
  setTimeout(() => { if (idnArmed === key) idnArmed = null; }, 4000);
  return false;
}

function renderIdnPass(body) {
  const s = state.solo, st = idnState();
  if (!st) return;
  const P = st.pass;
  const pw = passportPower();
  const real = realOf(s.home);
  const top = globe.countries.filter((c) => c.id !== s.home).map((c) => ({ c, v: realOf(c.id).visaFree })).filter((x) => Number.isFinite(x.v)).sort((a, b) => b.v - a.v).slice(0, 5);
  idnGroup(body, 'PASSETS STYRKA', `<div class="ftext">\u{1F6C2} <b style="color:var(--amber)">${pw?.count ?? '–'} LÄNDER UTAN VISUM — PLATS ${pw?.rank ?? '–'} I VÄRLDEN</b>${Number.isFinite(real.visaFree) ? ` • HENLEY PASSPORT INDEX VID START: ${real.visaFree}` : ''}<br>
    RELATIONER, ALLIANSER, BLOCK, DEMOKRATI, VÄLSTÅND, PASSETS SÄKERHET OCH ÖMSESIDIGA AVTAL GER FLER; SANKTIONER, BRUTALA LAGAR, INRESEFÖRBUD OCH GYLLENE PASS I STOR SKALA FÄRRE.
    ${P.penaltyUntil > s.clock.day ? `<br><b style="color:var(--red)">EU OCH USA HAR DRAGIT IN VISUMFRIHETEN TILL DAG ${P.penaltyUntil} (-${P.penalty})</b>` : ''}<br>
    VÄRLDENS STARKASTE: ${top.map(({ c, v }) => `${escHtml(c.name.toUpperCase())} ${v}`).join(' • ')}</div>`);
  const g1 = idnGroup(body, 'PASSETS SÄKERHET', `<div class="ftext">${PASS_SEC[P.sec].icon} NU: <b>${PASS_SEC[P.sec].name}</b>${P.secTo != null ? ` — BYTS TILL ${PASS_SEC[P.secTo].name} DAG ${P.secAt}` : ''}. ETT SÄKRARE PASS GER FLER VISUMFRIA LÄNDER OCH FÄRRE FÖRFALSKNINGAR; FINGERAVTRYCK I ETT REGISTER KOSTAR LITE FRIHET. BYTE: ${money(gdpCost(SEC_COST_PCT * 100))}, ${SEC_DAYS} DAGAR.</div>`);
  const r1 = idnRow(g1);
  PASS_SEC.forEach((L, i) => idnBtn(r1, `${L.icon} ${L.name}${L.need ? ` <small>(DATORER ${L.need})</small>` : ''}`, () => upgradePassSec(i), { cur: P.sec === i, dis: P.secTo != null }));
  const g2 = idnGroup(body, 'PASSAVGIFTEN', `<div class="ftext">ETT PASS KOSTAR STATEN ~45 $ ATT TA FRAM. EN HÖG AVGIFT GER LITE PENGAR MEN FÄRRE RESER OCH FLYTTAR UT.</div>`);
  const r2 = idnRow(g2);
  PASS_FEES.forEach((L, i) => idnBtn(r2, `${L.name} <small>${L.usd} $</small>`, () => setPassFee(i), { cur: P.fee === i }));
  const g3 = idnGroup(body, 'GYLLENE PASS', `<div class="ftext">MEDBORGARSKAP ELLER UPPEHÅLLSTILLSTÅND MOT EN INVESTERING (MALTA, CYPERN, VANUATU, ST KITTS). DE RIKA KOMMER FÖR ETT STARKT PASS — MEN KORRUPTIONEN VÄXER, OCH SÄLJS DET I STOR SKALA DRAR EU OCH USA IN VISUMFRIHETEN.${P.goldenSold ? ` <b>SÅLDA HITTILLS: ${P.goldenSold}</b>` : ''}</div>`);
  const r3 = idnRow(g3);
  for (const [k, L] of Object.entries(GOLDEN)) idnBtn(r3, `${L.icon} ${L.name}${L.usd ? ` <small>${money(usdToMoney(L.usd))} STYCK</small>` : ''}`, () => setGolden(k), { cur: P.golden === k });
  if (P.golden !== 'off' && pw) g3.insertAdjacentHTML('beforeend', `<div class="ftext">ÖVER ETT ÅR: ~${goldenApplicants(P.golden, pw.count, s.stats?.stability?.total || 0)} KÖPARE ≈ ${money(usdToMoney(goldenApplicants(P.golden, pw.count, s.stats?.stability?.total || 0) * GOLDEN[P.golden].usd))}</div>`);
  const g4 = idnGroup(body, 'RESTRIKTIONER');
  const r4 = idnRow(g4);
  idnBtn(r4, P.exitVisa ? '\u{1F6A7} AVSKAFFA UTRESEVISUMET' : '\u{1F6A7} INFÖR UTRESEVISUM', () => togglePassRule('exitVisa'), { cur: P.exitVisa, danger: !P.exitVisa, title: 'Som Sovjetunionen och Nordkorea: ingen lämnar landet utan tillstånd. Hjärnflykten stoppas — friheten försvinner.' });
  idnBtn(r4, P.dissident ? '\u{1F4D5} GE KRITIKERNA PASSEN TILLBAKA' : '\u{1F4D5} DRA IN KRITIKERNAS PASS', () => togglePassRule('dissident'), { cur: P.dissident, danger: !P.dissident, title: 'Journalister och oppositionella får inte resa. Omvärlden fördömer det.' });
  // visumdiplomatin
  const g5 = idnGroup(body, 'VISUMDIPLOMATI', `<div class="ftext">GE ETT LANDS MEDBORGARE VISUMFRIHET (KRÄVER AMBASSAD, 2 \u{2696}\u{FE0F}): RELATIONEN OCH TURISMEN STIGER, OCH OFTA SVARAR DE MED SAMMA SAK — DÅ BLIR DITT PASS STARKARE. INRESEFÖRBUD (3 \u{2696}\u{FE0F}) SÄNKER RELATIONEN, OCH DE SVARAR OFTA LIKADANT.</div>`);
  const embIds = Object.keys(st.emb).filter((c) => st.waive[c] == null && st.bans[c] == null);
  countryPicker(g5, 'VÄLJ LAND MED AMBASSAD…', byName(embIds), waiveVisa, '\u{1F6C2} GE VISUMFRIHET');
  const banIds = globe.countries.map((c) => c.id).filter((c) => c !== s.home && !s.claims?.[c] && st.bans[c] == null);
  countryPicker(g5, 'VÄLJ LAND…', byName(banIds), banEntry, '\u{26D4} INRESEFÖRBUD');
  const list = (ids, tag, fn, label) => ids.length ? `<div class="idnlist">${ids.map((c) => `<span>${escHtml(cname(c))}${tag(c)} <button class="lawopt idnx" data-c="${c}" data-a="${label}">${fn}</button></span>`).join('')}</div>` : '';
  const wl = Object.keys(st.waive);
  if (wl.length) g5.insertAdjacentHTML('beforeend', `<div class="ftext">VISUMFRIHET GIVEN TILL ${wl.length}:</div>` + list(wl, (c) => st.recip[c] != null ? ' ✓ ÖMSESIDIGT' : st.theyBan[c] != null ? ' ✗' : ' …', '✖', 'unwaive'));
  const bl = Object.keys(st.bans);
  if (bl.length) g5.insertAdjacentHTML('beforeend', `<div class="ftext">INRESEFÖRBUD FÖR ${bl.length}:</div>` + list(bl, (c) => st.theyBan[c] != null ? ' (SVARADE MED FÖRBUD)' : '', 'HÄV', 'lift'));
  g5.querySelectorAll('.idnx').forEach((b) => b.addEventListener('click', () => (b.dataset.a === 'unwaive' ? unwaiveVisa : liftBan)(b.dataset.c)));
}

function renderIdnEmb(body) {
  const s = state.solo, st = idnState();
  if (!st) return;
  const ids = Object.keys(st.emb);
  const cost = usdToMoney(ids.length * EMB_YEAR_USD);
  const g = idnGroup(body, 'AMBASSADERNA', `<div class="ftext">\u{1F3DB}\u{FE0F} <b>${ids.length} AMBASSADER</b> (VID START ${st.emb0.length}; LOWY GLOBAL DIPLOMACY INDEX RÄKNAR ${st.posts0} BESKICKNINGAR MED KONSULATEN) • DRIFT ${money(cost)} PER ÅR<br>
    EN AMBASSAD GER BÄTTRE RELATIONER OCH BEHÖVS FÖR ATT FÖRHANDLA VISUMFRIHET. ATT STÄNGA EN SÄNKER RELATIONEN. ÖPPNA: ${money(usdToMoney(EMB_OPEN_USD))} + ${EMB_PP} \u{2696}\u{FE0F}.</div>`);
  const missing = globe.countries.map((c) => c.id).filter((c) => c !== s.home && !s.claims?.[c] && st.emb[c] == null);
  countryPicker(g, `UTAN AMBASSAD (${missing.length})…`, byName(missing), openEmbassy, '\u{1F3DB}\u{FE0F} ÖPPNA AMBASSAD');
  const rows = byName(ids).map(({ id, name }) => {
    const r = Math.round(relOf(id));
    return `<div class="idnemb"><span>${escHtml(name.toUpperCase())}</span><span class="${r >= 0 ? 'dp' : 'dn'}">${r > 0 ? '+' : ''}${r}</span>${st.waive[id] != null ? '<small>\u{1F6C2}</small>' : '<small></small>'}`
      + `<button class="lawopt" data-c="${id}" data-a="recall" title="Protestera — kalla hem ambassadören">\u{1F4E3}</button><button class="lawopt" data-c="${id}" data-a="close" title="Stäng ambassaden">✖</button></div>`;
  }).join('');
  g.insertAdjacentHTML('beforeend', `<div class="idnembs">${rows}</div>`);
  g.querySelectorAll('.idnembs button').forEach((b) => b.addEventListener('click', () => (b.dataset.a === 'close' ? closeEmbassy : recallAmbassador)(b.dataset.c)));
}

function renderIdnHolidays(body) {
  const s = state.solo, st = idnState();
  if (!st?.hol) return;
  const n = holidayCount(st.hol), d = n - st.hol0;
  const med = worldMedianOf('holidays');
  const g = idnGroup(body, 'HELGDAGARNA', `<div class="ftext">\u{1F4C5} <b>${n} ALLMÄNNA HELGDAGAR PER ÅR</b> (VID START ${st.hol0}${med ? `, VÄRLDENS MEDIAN ${med}` : ''}). VARJE LEDIG DAG KOSTAR UNGEFÄR 0,1 % AV BNP MEN GER VILA OCH SAMMANHANG. ATT STRYKA EN HELGDAG FOLKET VANT SIG VID GER PROTESTER (DANMARK STRÖK STORE BEDEDAG 2023).${d ? ` • <span class="${d > 0 ? 'dp' : 'dn'}">${d > 0 ? '+' : ''}${d} DAGAR: BNP ${d > 0 ? '-' : '+'}${Math.abs(d * HOLIDAY_GDP * 100).toFixed(1)} %</span>` : ''}<br>NY HELGDAG 6 \u{2696}\u{FE0F}, STRYKA 8 \u{2696}\u{FE0F}.</div>`);
  const ctx = holidayCtx();
  const R = realmFaith();
  const r = idnRow(g);
  r.classList.add('idnhol');
  for (const [id, H] of Object.entries(HOLIDAYS)) {
    const on = st.hol.named.includes(id);
    const why = on ? null : holidayAllowed(id, ctx);
    const fs = H.faith ? Math.round(Math.max(...H.faith.map((f) => R[f] || 0))) : null;
    const b = idnBtn(r, `${H.icon} ${H.name}${fs != null ? ` <small>${fs} % TROR</small>` : ''}`, () => toggleHoliday(id), { cur: on, title: why || (on ? 'Tryck för att stryka den' : 'Tryck för att göra den till helgdag') });
    if (why) b.classList.add('idnoff');
  }
  const r2 = idnRow(g);
  g.insertAdjacentHTML('beforeend', '');
  r2.insertAdjacentHTML('beforeend', `<span class="ftext" style="margin:0">ÖVRIGA TRADITIONELLA HELGDAGAR: <b>${st.hol.trad}</b></span>`);
  idnBtn(r2, '- STRYK EN', () => cutTradHoliday(-1), { dis: st.hol.trad <= 0, danger: true });
  idnBtn(r2, '+ EN LEDIG DAG TILL', () => cutTradHoliday(1));
}

function renderIdnMonuments(body) {
  const s = state.solo, st = idnState();
  if (!st) return;
  const day = s.clock.day;
  const g = idnGroup(body, 'MONUMENTEN', `<div class="ftext">STATENS MONUMENT I ${escHtml(capitalName().toUpperCase())}. DE GER STOLTHET OCH TURISTER — LEDARENS STATY OCH MAUSOLEET ÄR PERSONKULT OCH RIVS GÄRNA EFTER EN REVOLUTION. KOSTNADEN FÖLJER BNP.</div>`);
  if (st.mons.length) {
    g.insertAdjacentHTML('beforeend', `<div class="idnmons">${st.mons.map((m, i) => {
      const M = MONUMENTS[m.id];
      const prog = m.done != null ? 'INVIGT DAG ' + m.done : `BYGGS: ${Math.round(clampN((day - m.start) / M.days * 100, 0, 99))} %`;
      return `<div><span>${M.icon} ${escHtml(m.name.toUpperCase())}</span><small>${prog}</small><button class="lawopt idnx" data-i="${i}" title="Riv">✖</button></div>`;
    }).join('')}</div>`);
    g.querySelectorAll('.idnmons .idnx').forEach((b) => b.addEventListener('click', () => { if (confirmTwice('riv' + b.dataset.i, 'TRYCK IGEN FÖR ATT RIVA')) demolishMonument(Number(b.dataset.i)); }));
  }
  const ctx = monumentCtx();
  const r = idnRow(g);
  r.classList.add('idnhol');
  for (const [id, M] of Object.entries(MONUMENTS)) {
    const why = monumentAllowed(id, ctx);
    if (why === 'FINNS REDAN') continue;
    const fx = modsLine(M.mods || {});
    const b = idnBtn(r, `${M.icon} ${M.name} <small>${money(gdpCost(M.cost))} • ${M.days} D</small>`, () => buildMonument(id), { title: why || `Stolthet +${M.pride}, turism +${Math.round((M.tour || 0) * 100)} %` });
    if (why) b.classList.add('idnoff');
    b.addEventListener('mouseenter', () => setPreview(`<span class="dc">${M.icon} ${M.name}</span> &nbsp; STOLTHET +${M.pride} &nbsp; TURISTER +${Math.round((M.tour || 0) * 100)} % &nbsp; ${fx}${why ? ` &nbsp; <span class="dn">${why}</span>` : ''}`));
    b.addEventListener('mouseleave', () => setPreview());
  }
}

function renderIdnOrders(body) {
  const s = state.solo, st = idnState();
  if (!st) return;
  const day = s.clock.day;
  const g = idnGroup(body, 'RIKETS ORDNAR', `<div class="ftext">EN ORDEN BELÖNAR TROHET OCH GÖR FOLK STOLTA — MEN DELAS DEN UT FÖR OFTA ÄR DEN INTE VÄRD NÅGOT. ORDENS VÄRDE NU: ${idnMeter(st.prestige)} <b>${Math.round(st.prestige)} %</b>. INSTIFTA: ${ORDER_COST_PP} \u{2696}\u{FE0F}.</div>`);
  if (st.orders.length) g.insertAdjacentHTML('beforeend', `<div class="idnlist">${st.orders.map((o) => `<span><i class="idnrib" style="background:linear-gradient(90deg,${o.c1} 0 33%,${o.c2} 33% 66%,${o.c1} 66%)"></i>${escHtml(o.name.toUpperCase())} <small>DAG ${o.made}</small></span>`).join('')}</div>`);
  if (st.orders.length < 3) {
    const w = document.createElement('div');
    w.className = 'idnpick';
    w.innerHTML = `<input class="field" maxlength="32" placeholder="${st.orders.length ? 'NAMN PÅ EN ORDEN TILL' : 'T.EX. NORDSTJÄRNEORDEN'}"><input type="color" value="#1f4f9c"><input type="color" value="#ffcd00">`;
    const b = document.createElement('button');
    b.className = 'lawopt'; b.textContent = '\u{1F396}\u{FE0F} INSTIFTA';
    const [n, c1, c2] = w.querySelectorAll('input');
    b.addEventListener('click', () => foundOrder(n.value, c1.value, c2.value));
    w.appendChild(b);
    g.appendChild(w);
  }
  if (st.orders.length) {
    const r = idnRow(g);
    for (const [k, A] of Object.entries(AWARDS)) {
      if (k === 'minister' || k === 'foreign') continue;
      const left = A.days ? A.days - (day - (st.lastAward[k] ?? -999)) : 0;
      idnBtn(r, `${A.icon} ${A.name}${A.pp ? ` <small>${A.pp} \u{2696}\u{FE0F}</small>` : ''}${left > 0 ? ` <small>OM ${left} D</small>` : ''}`, () => award(k), { dis: left > 0, title: A.desc, danger: k === 'sell' });
    }
    const cab = Object.entries(s.nation?.cabinet || {}).filter(([, m]) => m);
    if (cab.length) {
      const w = document.createElement('div');
      w.className = 'idnpick';
      const sel = document.createElement('select');
      sel.className = 'field';
      sel.innerHTML = cab.map(([pid, m]) => `<option value="${pid}">${escHtml((POSTS[pid]?.name || pid) + ': ' + (m.n || ''))}</option>`).join('');
      const b = document.createElement('button');
      b.className = 'lawopt'; b.innerHTML = `${AWARDS.minister.icon} TILL MINISTERN <small>${AWARDS.minister.pp} \u{2696}\u{FE0F}</small>`;
      b.addEventListener('click', () => award('minister', sel.value));
      w.append(sel, b);
      g.appendChild(w);
    }
    countryPicker(g, 'TILL STATSCHEFEN I…', byName(globe.countries.map((c) => c.id).filter((c) => c !== s.home && !s.claims?.[c])), (cid) => award('foreign', cid), `${AWARDS.foreign.icon} DELA UT <small>${AWARDS.foreign.pp} \u{2696}\u{FE0F}</small>`);
  }
  const g2 = idnGroup(body, 'SEDLARNA', `<div class="ftext">\u{1F4B5} ${escHtml((s.symbols?.currency?.name || 'VALUTAN').toUpperCase())}: <b>${NOTES[st.notes].icon} ${NOTES[st.notes].name}</b>${st.notesTo ? ` — NYA SEDLAR (${NOTES[st.notesTo].name}) DAG ${st.notesAt}` : ''}. EN NY SEDELSERIE KOSTAR ${money(gdpCost(NOTE_COST_PCT * 100))} OCH TAR ${NOTE_DAYS} DAGAR.</div>`);
  const r2 = idnRow(g2);
  for (const [k, N] of Object.entries(NOTES)) idnBtn(r2, `${N.icon} ${N.name}`, () => setNotes(k), { cur: st.notes === k, dis: !!st.notesTo, title: N.desc });
  const last = st.stamps[0];
  const g3 = idnGroup(body, 'FRIMÄRKENA', `<div class="ftext">\u{1F4EE} ETT FRIMÄRKE TILL MINNE AV NÅGOT: LITE PENGAR FRÅN SAMLARNA OCH LITE MER KÄNT I VÄRLDEN. ETT FELTRYCK KAN BLI EN RARITET (SOM INVERTED JENNY 1918). ${last ? `SENAST: ${STAMP_TOPICS[last.t]?.name} DAG ${last.day}${last.mis ? ' (FELTRYCK!)' : ''} • ${st.stamps.length} UTGIVNA` : 'INGA UTGIVNA ÄN'}.</div>`);
  const r3 = idnRow(g3);
  const left = last ? STAMP_GAP - (day - last.day) : 0;
  for (const [k, T] of Object.entries(STAMP_TOPICS)) idnBtn(r3, `${T.icon} ${T.name}`, () => issueStamp(k), { dis: left > 0, title: left > 0 ? `Om ${left} dagar` : '' });
}

// ---------- V5.21: MYNDIGHETERNA — budget, namn och logga ----------
// Tillståndet ligger i state.solo.agencies (agencies.js: initAgencies): hemlandets riktiga myndigheter
// (agencies-data.js) och de spelaren grundat. Budgeten blir en egen källa i nationsvärdena (agencyMods),
// kostar eller sparar pengar varje dag (agencyCostPct) och drar statistikmått — s.agencies.fx (plus)
// och s.agencies.mul (gånger) glider mot agencyIndTargets i tickAgencies.
function agencyState() {
  const s = state.solo;
  if (!s?.nation || !s.home) return null;
  if (!s.agencies) s.agencies = initAgencies(s.home, globe.getCountry(s.home)?.name || 'LANDET', s.home + ':' + (s.saveId || ''), s.clock?.day || 1);
  else if (!agCleaned.has(s.agencies)) {   // 5.36: gamla partier får de nya myndigheterna och fälten städas, en gång per laddning
    cleanAgencies(s.agencies, s.home, globe.getCountry(s.home)?.name || 'LANDET', s.clock?.day || 1);
  }
  agCleaned.add(s.agencies);
  return s.agencies;
}
const agCleaned = new WeakSet();
function agencySourceMods() {
  const st = agencyState();
  return st ? agencyMods(st) : {};
}
function agencyCostPerDay() {
  const st = state.solo?.agencies;
  if (!st) return 0;
  const c = agencyCostPct(st) / 100 * moneyPerDay();   // inte avrundat: en myndighet kostar ofta under 1 💰 om dagen
  return Math.abs(c) < 1e-3 ? 0 : c;
}
function agencyById(id) { return state.solo?.agencies?.list.find((a) => a.id === id) || null; }
// namnet i löptext, nyheter och notiser: det riktiga om det går att läsa med våra bokstäver, annars det svenska
function agencyText(a) {
  return a.n !== a.orig || !a.t ? a.n : (a.sv || a.n);
}
function agencyNewsVars(a) {
  return { myndighet: agencyText(a), slag: AG_KINDS[a.k]?.name.toLowerCase() || 'sitt uppdrag', 'nivå': agBudgetName(a.lvl).toLowerCase() };
}
// den riktiga loggan: ur agencies-data.js (id a3 = landets fjärde myndighet), egna får slagets
function originalLogo(a) {
  const s = state.solo;
  const K = AG_KINDS[a.k];
  if (!a.own && /^a\d+$/.test(a.id)) {
    const e = agencyListFor(s.home, globe.getCountry(s.home)?.name || 'LANDET')[Number(a.id.slice(1))];
    if (e && e.k === a.k) return defaultLogo(e);
  }
  return cleanLogo({ st: K.st, bg: K.col[0], fg: K.col[1], em: K.em, tx: a.a });
}
function agencyChanged() {
  recomputeNation();
  renderResbar();
  if ($('#nation').classList.contains('show') && natTab === 'myndigheter') {
    const sc = $('#natbody').scrollTop;
    renderNationTab();
    $('#natbody').scrollTop = sc;
  }
}

// ----- dagstakten -----
function tickAgencies() {
  const s = state.solo;
  const st = agencyState();
  if (!st) return;
  s.res.money -= agencyCostPerDay();
  tickAgencyDay(st);   // 5.36: omorganisationen efter en sammanslagning blir klar
  // statistiken glider mot myndigheternas läge (ungefär en månad)
  const tg = agencyIndTargets(st);
  st.fx ||= {}; st.mul ||= {};
  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  for (const k of new Set([...Object.keys(tg.add), ...Object.keys(st.fx)])) {
    const v = st.fx[k] || 0, t = tg.add[k] || 0;
    const nv = r4(v + (t - v) * 0.04);
    if (!t && Math.abs(nv) < 1e-3) delete st.fx[k]; else st.fx[k] = nv;
  }
  for (const k of new Set([...Object.keys(tg.mul), ...Object.keys(st.mul)])) {
    const v = st.mul[k] ?? 1, t = tg.mul[k] ?? 1;
    const nv = r4(v + (t - v) * 0.04);
    if (t === 1 && Math.abs(nv - 1) < 1e-3) delete st.mul[k]; else st.mul[k] = nv;
  }
}

// ----- spelarens beslut -----
function setAgencyBudget(id, lvl0) {
  // 5.36: budgeten är en glidare — lvl är ett tal 1–7 (0 = nedlagd), i tjugondelar
  const a = agencyById(id);
  const lvl = Number(lvl0) === 0 ? 0 : Math.round(Math.max(1, Math.min(AG_MAX, Number(lvl0) || 0)) * 20) / 20;
  if (!a || !Number.isFinite(lvl) || Math.abs(lvl - a.lvl) < 1e-9) return;
  const was = a.lvl;
  if (lvl === 0 && !mediaPay(AG_COSTS.close)) return;
  if (was === 0 && !mediaPay(AG_COSTS.reopen)) return;
  a.lvl = lvl;
  // nedskärningar i välfärd, trygghet och frihet märks — att lägga ner märks mest
  for (const gk of new Set(agKindsOf(a).map((k) => AG_KINDS[k]?.griev).filter(Boolean))) {
    if (lvl < was) addGriev(gk, (was - lvl) * (lvl === 0 ? 3 : 1.5));
    else if (lvl > was && was < AG_NORMAL) addGriev(gk, -(Math.min(lvl, AG_NORMAL) - was));
  }
  const v = agencyNewsVars(a);
  const bn = `${agBudgetName(lvl)} (${Math.round(agBudgetAt(lvl).f * 100)} %)`;
  if (lvl === 0) {
    toast(`\u{26D4} ${agencyText(a).toUpperCase()} LÄGGS NER`, 'red', 7000);
    logEvent(`\u{26D4} ${agencyText(a).toUpperCase()} LADES NER`, { mine: true });
    newsFor('agency_close', v, 2);
  } else if (was === 0) {
    toast(`\u{1F3DB}\u{FE0F} ${agencyText(a).toUpperCase()} ÖPPNAR IGEN — BUDGET ${bn}`, 'amber', 6000);
    logEvent(`\u{1F3DB}\u{FE0F} ${agencyText(a).toUpperCase()} ÖPPNADE IGEN`, { mine: true });
    newsFor('agency_reopen', v, 1);
  } else {
    toast(`\u{1F3DB}\u{FE0F} ${agencyText(a).toUpperCase()}: BUDGET ${bn}`, lvl > was ? 'amber' : '', 4000);
    if (lvl >= 5 && was < 5) newsFor('agency_boost', v, 2);
    else if (lvl <= 1.5 && was > 1.5) newsFor('agency_cut', v, 2);
    else if (Math.abs(lvl - was) >= 0.5 && Math.random() < 0.5) newsFor(lvl > was ? 'agency_boost' : 'agency_cut', v, 1);
  }
  agencyChanged();
}
function newBoss(id) {
  const a = agencyById(id);
  if (!a || !mediaPay(AG_COSTS.boss)) return;
  a.skill = rollSkill();
  toast(`\u{1F454} NY GENERALDIREKTÖR PÅ ${agencyText(a).toUpperCase()}: ${'\u{2605}'.repeat(a.skill)} ${AG_SKILLS[a.skill - 1]}`, a.skill >= 4 ? 'amber' : a.skill <= 2 ? 'red' : '', 6000);
  logEvent(`\u{1F454} NY GENERALDIREKTÖR PÅ ${agencyText(a).toUpperCase()}`, { mine: true });
  newsFor('agency_boss', agencyNewsVars(a), 1);
  agencyChanged();
}
function renameAgency(id) {
  const a = agencyById(id);
  if (!a) return;
  const n = window.prompt(`VAD SKA ${a.n} HETA?`, a.n);
  if (n == null) return;
  const clean = String(n).replace(/[<>"&]/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
  if (clean.length < 2 || clean === a.n) return;
  if (!mediaPay(AG_COSTS.rename)) return;
  logEvent(`\u{270F}\u{FE0F} ${agencyText(a).toUpperCase()} HETER NU ${clean.toUpperCase()}`, { mine: true });
  a.n = clean;
  toast(`\u{270F}\u{FE0F} MYNDIGHETEN HETER NU ${clean}`, 'amber', 5000);
  agencyChanged();
}
function foundCost(k) {
  return Math.round((AG_KINDS[k]?.drift || 0.5) * AG_COSTS.foundDays * moneyPerDay() / 10 * 100) / 100;
}
function foundAgency(k, name = null) {
  const s = state.solo, st = agencyState();
  const K = AG_KINDS[k];
  if (!st || !K) return;
  let n = name;
  if (n == null) {
    n = window.prompt(`VAD SKA DEN NYA MYNDIGHETEN FÖR ${K.name} HETA?`, st.list.some((a) => a.n === K.gen) ? `NYA ${K.gen}` : K.gen);
    if (n == null) return;
  }
  if (!mediaPay(AG_COSTS.foundPP, foundCost(k))) return;
  const a = newAgency(st, k, n, s.clock.day);
  toast(`\u{1F3DB}\u{FE0F} ${agencyText(a).toUpperCase()} ÄR GRUNDAD — RIT DESS LOGGA`, 'amber', 7000);
  logEvent(`\u{1F3DB}\u{FE0F} ${agencyText(a).toUpperCase()} GRUNDADES`, { mine: true });
  newsFor('agency_new', agencyNewsVars(a), 2);
  agencyChanged();
  return a;
}
function removeAgency(id) {
  const st = state.solo?.agencies, a = agencyById(id);
  if (!st || !a?.own) return;
  st.list = st.list.filter((x) => x !== a);
  toast(`\u{1F5D1}\u{FE0F} ${agencyText(a).toUpperCase()} AVVECKLAS`, 'red', 6000);
  logEvent(`\u{1F5D1}\u{FE0F} ${agencyText(a).toUpperCase()} AVVECKLADES`, { mine: true });
  newsFor('agency_close', agencyNewsVars(a), 1);
  agencyChanged();
}

// ----- händelserna: c.myn, {myndighet}/{slag} och mynBudget/mynChef/mynSkill/mynStang i valen -----
function agencyCtx() {
  const st = agencyState();
  const sum = st ? agencySummary(st) : null;
  if (!sum) return { count: 0, open: 0, closed: 0, big: 0, cut: 0, skill: 3, spend: 100, kinds: Object.fromEntries(AG_KIND_IDS.map((k) => [k, -1])) };
  return { count: sum.count, open: sum.open, closed: sum.closed, big: sum.big, cut: sum.cut, skill: sum.skill, spend: sum.spend, kinds: sum.kinds };
}
function agencyEventVars(kind) {
  const list = (agencyState()?.list || []).filter((a) => a.lvl > 0 && (kind === 'any' || agHasKind(a, kind)));   // 5.36: också sammanslagna
  const a = kind === 'any' ? list[Math.floor(Math.random() * list.length)] : list[0];
  return a ? { myndighet: agencyText(a), mynId: a.id, slag: AG_KINDS[kind !== 'any' && AG_KINDS[kind] ? kind : a.k].name.toLowerCase() } : { myndighet: 'myndigheten', mynId: null, slag: 'sitt uppdrag' };
}
function applyAgencyChoice(ch) {
  const a = ch.vars?.mynId ? agencyById(ch.vars.mynId) : null;
  if (!a || !(ch.mynBudget || ch.mynChef || ch.mynSkill || ch.mynStang)) return;
  if (ch.mynBudget) a.lvl = Math.max(1, Math.min(AG_BUDGETS.length - 1, a.lvl + ch.mynBudget));
  if (ch.mynChef) a.skill = rollSkill();
  if (ch.mynSkill) a.skill = Math.max(1, Math.min(5, a.skill + ch.mynSkill));
  if (ch.mynStang) a.lvl = 0;
  recomputeNation();
}
function agencyEffectBits(ch) {
  const bits = [];
  const nm = ch.vars?.myndighet ? ` (${escHtml(String(ch.vars.myndighet).toUpperCase())})` : '';
  if (ch.mynBudget) bits.push(`<span class="ec">\u{1F3DB}\u{FE0F} BUDGETEN ${ch.mynBudget > 0 ? 'HÖJS' : 'SÄNKS'} ${Math.abs(ch.mynBudget)} STEG${nm}</span>`);
  if (ch.mynChef) bits.push(`<span class="ec">\u{1F454} NY GENERALDIREKTÖR${nm}</span>`);
  if (ch.mynSkill) bits.push(`<span class="${ch.mynSkill > 0 ? 'ep' : 'en'}">GENERALDIREKTÖREN ${ch.mynSkill > 0 ? '+' : '\-'}${Math.abs(ch.mynSkill)} \u{2605}</span>`);
  if (ch.mynStang) bits.push(`<span class="en">\u{26D4} MYNDIGHETEN LÄGGS NER${nm}</span>`);
  return bits;
}

// ----- fliken MYNDIGHETER -----
// 5.36: budgeten dras med en glidare (som i BUDGET), och myndigheter kan slås ihop (agMerge = valet just nu)
const AG_TICKS = ['SVÄLT', 'SNÅL', 'NORMAL', 'GENERÖS', 'STOR', 'ENORM', 'MAX'];
const agStars = (n) => '\u{2605}'.repeat(n) + '\u{2606}'.repeat(5 - n);
let agMerge = null;   // { sel: Set(id), plan: bool, name, goals: {slag: 0–100}, use: 0–1 }
const agNum = (v) => { const x = Math.abs(v); return (x >= 10 ? Math.round(v) : x >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100).toString().replace('.', ','); };
// statistiken en budget drar: de största förändringarna, gröna om de är bra
function agIndBits(t, n = 4) {
  const bits = [];
  const good = (k, up) => (IND[k]?.better === 'low' ? !up : IND[k]?.better === 'high' ? up : null);
  const muls = Object.entries(t.mul || {}).filter(([, f]) => Math.abs(f - 1) > 0.005).sort((a, b) => Math.abs(b[1] - 1) - Math.abs(a[1] - 1));
  const adds = Object.entries(t.add || {}).filter(([, v]) => Math.abs(v) > 0.005).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const pick = [...muls.slice(0, Math.ceil(n / 2)).map((e) => ['m', ...e]), ...adds.slice(0, n).map((e) => ['a', ...e])].slice(0, n);
  for (const [m, k, v] of pick) {
    const up = m === 'm' ? v > 1 : v > 0;
    const gd = good(k, up);
    const txt = m === 'm' ? `${up ? '+' : '-'}${Math.round(Math.abs(v - 1) * 100)} %` : `${up ? '+' : '-'}${agNum(Math.abs(v))}`;
    bits.push(`<span class="${gd == null ? 'dc' : gd ? 'dp' : 'dn'}">${String(IND[k]?.name || k).toUpperCase()} ${txt}</span>`);
  }
  return bits;
}
// vad myndigheten gör på nivån lvl (mot det normala): nationsvärden, pengar och statistik — raden under glidaren
function agencyFxHtml(a, lvl, extra = null) {
  const b = extra ? { ...a, ...extra, lvl } : { ...a, lvl };
  const inc = moneyPerDay();
  const mods = agencyMods({ list: [b] });
  const cost = agencyCostPct({ list: [b] }) / 100 * inc;
  const rev = agencyRevPct({ list: [b] }) / 100 * inc;
  const bits = Object.entries(mods).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 5).map(([k, v]) => {
    const gd = statGoodness(k, v) > 0;
    return `<span class="${gd ? 'dp' : 'dn'}">${(STATS[k]?.name || k).toUpperCase()} ${v > 0 ? '+' : '-'}${Math.abs(v)}</span>`;
  });
  if (rev > 1e-3) bits.push(`<span class="dp">TAR IN ${money(rev)} / DAG</span>`);
  if (Math.abs(cost) > 1e-3) bits.push(cost > 0 ? `<span class="dn">KOSTAR ${money(cost)} / DAG UTÖVER STATSBUDGETEN</span>` : `<span class="dp">STATSKASSAN ${'+' + money(-cost)} / DAG</span>`);
  bits.push(...agIndBits(agencyIndTargets({ list: [b] }), 3));
  return bits.length ? bits.join(' \u{00B7} ') : '<span class="dc">SOM VANLIGT \u{2014} NORMAL BUDGET GÖR INGEN SKILLNAD MOT IDAG</span>';
}
function agencyPreview(a, lvl) {
  const K = AG_KINDS[a.k], inc = moneyPerDay();
  const d0 = (agencyCostPct({ list: [{ ...a, lvl }] }) - agencyCostPct({ list: [a] })) / 100 * inc;
  const d = Math.abs(d0) < 1e-3 ? 0 : d0;
  const pp = lvl === 0 && a.lvl > 0 ? AG_COSTS.close : a.lvl === 0 && lvl > 0 ? AG_COSTS.reopen : 0;
  const dm = diffMods(agencyModsAt(a, lvl), agencyModsAt(a, a.lvl));
  const mods = Object.values(dm).some((x) => x) ? deltaHtml(dm) : '';
  const pengar = d > 0 ? `<span class="dn">KOSTAR ${money(d)} MER / DAG</span>` : d < 0 ? `<span class="dp">STATSKASSAN VINNER ${money(-d)} / DAG</span>` : '';
  return `<span class="dc">${K.icon} ${escHtml(a.n)} \u{2014} ${agBudgetName(lvl)} (${Math.round(agBudgetAt(lvl).f * 100)} %)${pp ? ` \u{2014} ${pp} \u{2696}\u{FE0F}` : ''}</span> &nbsp; ${pengar}`
    + ` &nbsp; ${mods ? 'JÄMFÖRT MED NU: ' + mods : 'SOM NU'}<span class="lawdesc">${K.desc}</span>`;
}
// glidaren: dra = se vad det ger, släpp = beslutet
function agencySlider(a, onDraft = null) {
  const wrap = document.createElement('div');
  wrap.className = 'agslide';
  const closed = a.lvl === 0;
  wrap.innerHTML = `<div class="agsrow"><input type="range" class="bgrange agrange" min="1" max="${AG_MAX}" step="0.05" value="${closed ? AG_NORMAL : a.lvl}"${closed ? ' disabled' : ''} aria-label="BUDGET">
      <b class="agval"></b></div>
    <div class="agticks">${AG_TICKS.map((t) => `<span>${t}</span>`).join('')}</div>
    <div class="bgfx agfx"></div>`;
  const inp = wrap.querySelector('input'), val = wrap.querySelector('.agval'), fx = wrap.querySelector('.agfx');
  const show = (lvl) => {
    if (closed) { val.innerHTML = '<span style="color:var(--red)">\u{26D4} NEDLAGD</span>'; fx.innerHTML = agencyFxHtml(a, 0); return; }
    val.innerHTML = `${agBudgetName(lvl)}<small>${Math.round(agBudgetAt(lvl).f * 100)} %</small>`;
    val.className = 'agval' + (Math.abs(lvl - a.lvl) > 1e-9 ? ' pend' : '');
    fx.innerHTML = agencyFxHtml(a, lvl);
    onDraft?.(lvl);
  };
  inp.addEventListener('input', () => { const v = Number(inp.value); show(v); setPreview(agencyPreview(a, v)); });
  inp.addEventListener('change', () => setAgencyBudget(a.id, Number(inp.value)));
  inp.addEventListener('mouseenter', () => setPreview(agencyPreview(a, Number(inp.value))));
  inp.addEventListener('mouseleave', () => setPreview());
  show(closed ? 0 : a.lvl);
  return wrap;
}
// målen för en sammanslagen myndighet (och vid sammanslagningen): en glidare per slag + synergin
function agencyGoalEditor(kinds, goals, use, syn, onChange) {
  const box = document.createElement('div');
  box.className = 'aggoals';
  const rows = kinds.map((k) => {
    const K = AG_KINDS[k];
    const r = document.createElement('div');
    r.className = 'aggrow';
    r.innerHTML = `<span class="aglab">${K.icon} ${K.name}</span><input type="range" class="bgrange" min="0" max="100" step="5" value="${goals[k] ?? 50}" aria-label="MÅL ${K.name}"><b></b>`;
    const inp = r.querySelector('input');
    inp.addEventListener('input', () => { goals[k] = Number(inp.value); paint(); onChange(); });
    box.appendChild(r);
    return [k, r.querySelector('b')];
  });
  const ur = document.createElement('div');
  ur.className = 'aggrow';
  ur.innerHTML = `<span class="aglab">\u{1F517} SYNERGIN ${Math.round(syn * 100)} %<small>SPARA \u{2190} \u{2192} SATSA</small></span><input type="range" class="bgrange" min="0" max="100" step="5" value="${Math.round(use * 100)}" aria-label="SYNERGIN"><b></b>`;
  const uin = ur.querySelector('input'), ub = ur.querySelector('b');
  let u = use;
  uin.addEventListener('input', () => { u = Number(uin.value) / 100; paint(); onChange(); });
  box.appendChild(ur);
  const paint = () => {
    const f = goalFactors({ parts: kinds.map((k) => ({ k })), goal: goals });
    const sh = goalShares({ parts: kinds.map((k) => ({ k })), goal: goals });
    for (const [k, b] of rows) {
      b.innerHTML = `${Math.round(sh[k] * 100)} %<small>${kinds.length > 1 ? `VERKAN \u{00D7}${agNum(f[k])}` : 'HELA VERKAN'}${sh[k] >= 0.5 && kinds.length > 1 ? ' \u{2022} HUVUDMÅL' : ''}</small>`;
      b.className = f[k] > 1.05 ? 'up' : f[k] < 0.95 ? 'down' : '';
    }
    ub.innerHTML = `${Math.round((1 - u) * syn * 100)} % BILLIGARE<small>VERKAR SOM +${Math.round(u * syn * 100)} % BUDGET</small>`;
  };
  paint();
  box.getUse = () => u;
  return box;
}
function changeAgencyGoals(id, goals, use) {
  const a = agencyById(id);
  if (!a?.parts?.length || !mediaPay(AG_COSTS.goals)) return;
  setGoals(a, goals, use);
  const sh = goalShares(a);
  const top = Object.entries(sh).sort((x, y) => y[1] - x[1])[0];
  toast(`\u{1F3AF} ${agencyText(a).toUpperCase()}: NYA MÅL \u{2014} MEST ${AG_KINDS[top[0]].name} (${Math.round(top[1] * 100)} %)`, 'amber', 5000);
  logEvent(`\u{1F3AF} ${agencyText(a).toUpperCase()} FICK NYA MÅL`, { mine: true });
  agencyChanged();
}
// slå ihop de valda (agMerge)
function mergeSelectedAgencies() {
  const s = state.solo, st = agencyState(), m = agMerge;
  if (!st || !m) return null;
  const src = [...m.sel].map(agencyById).filter(Boolean);
  const why = mergeBlock(src);
  if (why) { warn(why); return null; }
  if (!mediaPay(mergeCostPP(src.length))) return null;
  const names = src.map((x) => agencyText(x).toUpperCase());
  const a = mergeAgencies(st, src.map((x) => x.id), { name: m.name, goals: m.goals, use: m.use }, s.clock?.day || 1);
  if (!a) return null;
  agMerge = null;
  toast(`\u{1F517} ${src.length} MYNDIGHETER BLIR EN: ${agencyText(a).toUpperCase()} \u{2014} OMORGANISATIONEN TAR ${dipDays(a)} DAGAR`, 'amber', 8000);
  logEvent(`\u{1F517} ${names.join(', ')} SLOGS IHOP TILL ${agencyText(a).toUpperCase()}`, { mine: true });
  newsFor('agency_new', agencyNewsVars(a), 2);
  agencyChanged();
  return a;
}
// panelen för sammanslagningen: valda, synergin, namn, mål och priset
function agencyMergeBar(st) {
  const m = agMerge;
  const bar = document.createElement('div');
  bar.className = 'agmerge';
  const src = [...m.sel].map(agencyById).filter(Boolean);
  const parts = src.flatMap((a) => (a.parts?.length ? a.parts : [{ k: a.k, own: a.own }]));
  const why = mergeBlock(src);
  const inc = moneyPerDay();
  const syn = parts.length > 1 ? Math.min(0.35, 0.08 * (parts.length - 1) + 0.05 * (parts.length - new Set(parts.map((p) => p.k)).size)) : 0;
  const drift = src.reduce((x, a) => x + agencyBudgetPct(a), 0) / 100 * inc;
  const head = `<b>\u{1F517} SLÅ IHOP MYNDIGHETER</b> \u{2014} VALDA: ${src.length ? src.map((a) => `<span class="agn">${escHtml(agencyText(a))}</span>`).join(', ') : 'INGA \u{2014} TRYCK VÄLJ PÅ MYNDIGHETERNA'}`;
  if (!m.plan) {
    bar.innerHTML = `<div>${head}</div><div class="ftext">${why ? why : `SYNERGI ${Math.round(syn * 100)} % \u{2014} UPP TILL ${money(drift * syn)} / DAG BILLIGARE \u{2014} PRIS ${mergeCostPP(src.length)} \u{2696}\u{FE0F}. EN SAMMANSLAGEN MYNDIGHET HAR KVAR VAD DELARNA GJORDE, DU BESTÄMMER DESS MÅL OCH NAMN. DE FÖRSTA ${90} DAGARNA OMORGANISERAS DEN OCH GÖR MINDRE.`}</div>`;
    const row = document.createElement('div');
    row.className = 'macts';
    const btn = (label, fn, dis = false) => { const b = document.createElement('button'); b.className = 'lawopt'; b.innerHTML = label; b.disabled = dis; b.addEventListener('click', fn); row.appendChild(b); return b; };
    btn(`\u{27A1}\u{FE0F} VIDARE: NAMN OCH MÅL`, () => {
      m.plan = true;
      m.name = mergeName(parts);
      m.goals = Object.fromEntries([...new Set(parts.map((p) => p.k))].map((k) => [k, 50]));
      m.use = 0.5;
      agencyChanged();
    }, !!why).dataset.ag = 'mergenext';
    btn('AVBRYT', () => { agMerge = null; agencyChanged(); });
    bar.appendChild(row);
    return bar;
  }
  const kinds = Object.keys(m.goals);
  bar.innerHTML = `<div>${head}</div>
    <div class="aggrow"><span class="aglab">\u{270F}\u{FE0F} NAMN</span><input type="text" class="agname" maxlength="48" value="${escHtml(m.name)}" aria-label="NAMN"></div>
    <div class="ftext">\u{1F3AF} MÅLEN: DRA FÖR ATT BESTÄMMA VAD DEN NYA MYNDIGHETEN SKA SATSA PÅ. LIKA MÅL = SOM FÖRUT. ALLT PÅ ETT SLAG GER DET UPP TILL ${agNum(2.5)} GÅNGER SÅ STARK VERKAN \u{2014} OCH DE ANDRA INGEN. SYNERGIN KAN SPARA PENGAR ELLER GE MER VERKAN FÖR SAMMA PENGAR.</div>`;
  const nameIn = bar.querySelector('.agname');
  nameIn.addEventListener('input', () => { m.name = nameIn.value; });
  const fx = document.createElement('div');
  fx.className = 'bgfx agfx';
  const ed = agencyGoalEditor(kinds, m.goals, m.use, syn, () => { m.use = ed.getUse(); paintFx(); });
  // vad den nya myndigheten gör på den sammanvägda budgeten (utan omorganisationen)
  const lvl = Math.round(src.reduce((x, a) => x + a.lvl * rawDrift(a), 0) / Math.max(1e-9, src.reduce((x, a) => x + rawDrift(a), 0)) * 20) / 20;
  const paintFx = () => {
    const fake = { id: 'mx', k: kinds[0], lvl, skill: Math.max(...src.map((a) => a.skill || 3)), own: parts.every((p) => p.own), parts, goal: m.goals, use: m.use, dip: 0 };
    fx.innerHTML = `EFTER OMORGANISATIONEN, PÅ ${agBudgetName(lvl)} (${Math.round(agBudgetAt(lvl).f * 100)} %): ` + agencyFxHtml(fake, lvl)
      + ` \u{00B7} <span class="dc">I DAG KOSTAR DE ${money(drift)} / DAG, SEDAN ${money(agencyBudgetPct(fake) / 100 * inc)}</span>`;
  };
  paintFx();
  bar.append(ed, fx);
  const row = document.createElement('div');
  row.className = 'macts';
  const btn = (label, fn) => { const b = document.createElement('button'); b.className = 'lawopt'; b.innerHTML = label; b.addEventListener('click', fn); row.appendChild(b); return b; };
  btn(`\u{1F517} SLÅ IHOP \u{2014} ${mergeCostPP(src.length)} \u{2696}\u{FE0F}`, () => {
    const a = mergeSelectedAgencies();
    if (a) openDesigner('logo', a.id);
  }).dataset.ag = 'mergego';
  btn('\u{2B05}\u{FE0F} TILLBAKA', () => { m.plan = false; agencyChanged(); });
  btn('AVBRYT', () => { agMerge = null; agencyChanged(); });
  bar.appendChild(row);
  return bar;
}
function renderAgencyTab(body) {
  const s = state.solo;
  const st = agencyState();
  body.innerHTML = '';
  if (!st) return;
  const sum = agencySummary(st);
  const inc = moneyPerDay();
  const delta = agencyCostPerDay();
  const swe = s.home === '752';
  const real = hasRealAgencies(s.home);
  const bar = (v, col) => `<span class="mbar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${col}"></i></span>`;
  // ▸ MYNDIGHETERNA
  const g0 = document.createElement('div');
  g0.className = 'natgroup';
  g0.innerHTML = `<div class="gtitle">▸ MYNDIGHETERNA</div>
    <div class="mgrid">
      <div>MYNDIGHETER<b>${sum.open}${sum.closed ? ` (${sum.closed} NEDLAGDA)` : ''}${sum.own ? ` \u{2022} ${sum.own} EGNA` : ''}${sum.merged ? ` \u{2022} ${sum.merged} SAMMANSLAGNA` : ''}</b></div>
      <div>BUDGET<b>${money(sum.budgetPct / 100 * inc)} / DAG</b></div>
      <div>MOT DET NORMALA<b>${sum.spend} %</b>${bar(sum.spend / 2, sum.spend > 130 ? 'var(--amber)' : sum.spend < 80 ? 'var(--red)' : 'var(--holo)')}</div>
      <div>STATSKASSAN<b style="color:${delta > 0 ? 'var(--red)' : delta < 0 ? '#4ae37a' : 'inherit'}">${delta > 0 ? '\-' + money(delta) : delta < 0 ? '+' + money(-delta) : '\u{00B1}0'} / DAG</b></div>
      <div>EXTRA INTÄKTER<b style="color:${sum.revPct > 0.01 ? '#4ae37a' : 'inherit'}">${sum.revPct > 0.01 ? '+' + money(sum.revPct / 100 * inc) : '\u{00B1}0'} / DAG</b></div>
      <div>GENERALDIREKTÖRERNA<b>${sum.skill.toFixed(1).replace('.', ',')} AV 5</b>${bar(sum.skill * 20, 'var(--holo)')}</div>
      <div>STÖRRE / MINDRE ÄN NORMALT<b>${sum.big} / ${sum.cut}</b></div>
    </div>
    <div class="ftext">MYNDIGHETERNA GER LANDET: ${Object.keys(agencySourceMods()).length ? deltaHtml(agencySourceMods()) : 'SOM VANLIGT \u{2014} ALLA HAR NORMAL BUDGET'}</div>
    <div class="ftext">${real ? (swe ? 'SVERIGES RIKTIGA MYNDIGHETER, STORA OCH SMÅ.' : 'LANDETS RIKTIGA MYNDIGHETER, STORA OCH SMÅ \u{2014} MED SITT EGET NAMN OCH PÅ SVENSKA.') : 'INGA RIKTIGA MYNDIGHETER ÄR KÄNDA HÄR \u{2014} DE HÄR ÄR PÅHITTADE.'}
      DRA I REGLAGET FÖR ATT ÄNDRA BUDGETEN. NORMAL (100 %) FINNS REDAN I STATSBUDGETEN: MER KOSTAR, MINDRE SPARAR. EN STOR SATSNING GER MYCKET \u{2014} SKATTEVERKET, TULLEN OCH EKOBROTTEN TAR IN MER ÄN DE KOSTAR.</div>`;
  body.appendChild(g0);

  // ▸ LANDETS MYNDIGHETER
  const g1 = document.createElement('div');
  g1.className = 'natgroup';
  g1.innerHTML = `<div class="gtitle">▸ LANDETS MYNDIGHETER \u{2014} ${st.list.length} ST</div>`;
  const tools = document.createElement('div');
  tools.className = 'macts';
  const mb = document.createElement('button');
  mb.className = 'lawopt' + (agMerge ? ' cur' : '');
  mb.dataset.ag = 'merge';
  mb.innerHTML = agMerge ? '\u{1F517} SLÅ IHOP: VÄLJ MYNDIGHETER NEDAN' : '\u{1F517} SLÅ IHOP MYNDIGHETER';
  mb.addEventListener('mouseenter', () => setPreview(`<span class="dc">\u{1F517} SLÅ IHOP 2\u{2013}${MERGE_MAX} MYNDIGHETER TILL EN \u{2014} ${AG_COSTS.mergeBase} + ${AG_COSTS.mergePer} \u{2696}\u{FE0F} PER MYNDIGHET.</span> &nbsp; DEN NYA GÖR ALLT DELARNA GJORDE, KOSTAR MINDRE (SYNERGI 8 % PER EXTRA DEL, MER OM DE GÖR SAMMA SAK) OCH FÅR DE MÅL DU BESTÄMMER. DE FÖRSTA 90 DAGARNA GÖR DEN MINDRE MEDAN DEN OMORGANISERAS.`));
  mb.addEventListener('mouseleave', () => setPreview());
  mb.addEventListener('click', () => { agMerge = agMerge ? null : { sel: new Set(), plan: false }; agencyChanged(); });
  tools.appendChild(mb);
  g1.appendChild(tools);
  if (agMerge) {
    agMerge.sel = new Set([...agMerge.sel].filter((id) => agencyById(id)));
    g1.appendChild(agencyMergeBar(st));
  }
  const list = document.createElement('div');
  list.className = 'aglist';
  for (const a of st.list) {
    const K = AG_KINDS[a.k];
    if (!K) continue;
    const card = document.createElement('div');
    card.className = 'agcard' + (a.lvl === 0 ? ' closed' : '') + (a.own ? ' own' : '') + (a.parts?.length ? ' merged' : '') + (agMerge?.sel.has(a.id) ? ' sel' : '');
    card.dataset.id = a.id;
    const renamed = a.n !== a.orig;
    const sub = [];
    if (renamed) sub.push(`TIDIGARE: <span class="agn">${escHtml(a.orig)}</span>${!swe && a.sv && a.sv !== a.orig ? ` \u{2014} ${escHtml(a.sv)}` : ''}`);
    else {
      if (a.t) sub.push(`<span class="agt">${escHtml(a.t)}</span>`);
      if (!swe && !a.own && !a.parts && a.sv && a.sv.toUpperCase() !== a.n.toUpperCase()) sub.push(`PÅ SVENSKA: <span class="agsv">${escHtml(a.sv)}</span>`);
    }
    const kinds = agKindsOf(a);
    if (a.parts?.length) sub.push(`\u{1F517} SAMMANSLAGEN AV ${a.parts.length}: <span class="agsv">${a.parts.map((p) => escHtml(p.t && !swe ? (p.sv || p.n) : p.n)).join(', ')}</span>`);
    if (a.dip > 0) sub.push(`<span style="color:var(--amber)">\u{1F6A7} OMORGANISERAS \u{2014} ${Math.round((1 - a.dip) * 100)} % VERKAN, KLAR OM ${dipDays(a)} DAGAR</span>`);
    const bud = agencyBudgetPct(a) / 100 * inc;
    const rev = agencyRevPct({ list: [a] }) / 100 * inc;
    card.innerHTML = `<span class="aglogo">${logoSvg(a.logo, 50)}</span>
      <div class="agi"><b class="agn">${escHtml(a.n)}</b>
        ${sub.map((x) => `<small>${x}</small>`).join('')}
        <small>${kinds.map((k) => `${AG_KINDS[k].icon} ${AG_KINDS[k].name}`).join(' + ')}${a.own ? ' \u{2022} \u{2728} DIN EGEN' : ''}${a.x && !a.own ? ' \u{2022} PÅHITTAD' : ''} \u{2022} GD <span class="agstar">${agStars(a.skill)}</span> ${AG_SKILLS[a.skill - 1]}</small>
        <small>${a.lvl === 0 ? '<span style="color:var(--red)">\u{26D4} NEDLAGD</span>' : `BUDGET <b>${agBudgetName(a.lvl)} \u{00B7} ${Math.round(agBudgetAt(a.lvl).f * 100)} %</b> \u{2014} ${money(bud)} / DAG${rev > 1e-3 ? ` \u{2014} <span style="color:#4ae37a">TAR IN ${money(rev)} / DAG</span>` : ''}`}</small></div>`;
    if (agMerge) {
      const pick = document.createElement('button');
      pick.className = 'lawopt agpick' + (agMerge.sel.has(a.id) ? ' cur' : '');
      pick.innerHTML = agMerge.sel.has(a.id) ? '\u{2611}\u{FE0F} VALD' : '\u{2610} VÄLJ';
      pick.disabled = a.lvl === 0 || agMerge.plan;
      pick.addEventListener('click', () => {
        if (agMerge.sel.has(a.id)) agMerge.sel.delete(a.id); else agMerge.sel.add(a.id);
        agencyChanged();
      });
      card.appendChild(pick);
    }
    card.appendChild(agencySlider(a));
    // målen för en sammanslagen myndighet
    if (a.parts?.length && kinds.length > 1 && a.lvl > 0) {
      const det = document.createElement('details');
      det.className = 'bgfold agfold';
      det.open = agGoalsOpen.has(a.id);
      det.addEventListener('toggle', () => { if (det.open) agGoalsOpen.add(a.id); else agGoalsOpen.delete(a.id); });
      const sh = goalShares(a);
      det.innerHTML = `<summary>\u{1F3AF} MÅL: ${kinds.map((k) => `${AG_KINDS[k].icon} ${Math.round(sh[k] * 100)} %`).join(' \u{00B7} ')} \u{00B7} SYNERGI ${Math.round(synergyOf(a) * 100)} %</summary>`;
      const goals = { ...a.goal };
      const ed = agencyGoalEditor(kinds, goals, a.use ?? 0.5, synergyOf(a), () => {
        const draft = { goal: goals, use: ed.getUse() };
        setPreview(`<span class="dc">\u{1F3AF} NYA MÅL FÖR ${escHtml(a.n)} \u{2014} ${AG_COSTS.goals} \u{2696}\u{FE0F}</span> &nbsp; ${agencyFxHtml(a, a.lvl, draft)}`);
        gfx.innerHTML = 'MED DE NYA MÅLEN: ' + agencyFxHtml(a, a.lvl, draft);
      });
      const gfx = document.createElement('div');
      gfx.className = 'bgfx agfx';
      const ok = document.createElement('button');
      ok.className = 'lawopt';
      ok.dataset.ag = 'goals';
      ok.innerHTML = `\u{1F3AF} SPARA MÅLEN \u{2014} ${AG_COSTS.goals} \u{2696}\u{FE0F}`;
      ok.addEventListener('click', () => changeAgencyGoals(a.id, goals, ed.getUse()));
      det.append(ed, gfx, ok);
      card.appendChild(det);
    }
    const acts = document.createElement('div');
    acts.className = 'macts';
    const act = (label, title, fn) => {
      const b = document.createElement('button');
      b.className = 'lawopt';
      b.innerHTML = label;
      b.title = title;
      b.addEventListener('mouseenter', () => setPreview(`<span class="dc">${title}</span>`));
      b.addEventListener('mouseleave', () => setPreview());
      b.addEventListener('click', fn);
      acts.appendChild(b);
    };
    act('\u{270F}\u{FE0F} NAMN', `BYT NAMN PÅ MYNDIGHETEN \u{2014} ${AG_COSTS.rename} \u{2696}\u{FE0F}`, () => renameAgency(a.id));
    act('\u{1F3A8} LOGGA', 'RITA OM LOGGAN \u{2014} STIL, FÄRGER, BILD OCH TEXT', () => openDesigner('logo', a.id));
    act('\u{1F454} NY CHEF', `NY GENERALDIREKTÖR \u{2014} ${AG_COSTS.boss} \u{2696}\u{FE0F}. EN SKICKLIG CHEF GÖR EN STÖRRE BUDGET UPP TILL 30 % MER VERKSAM, EN UDUGLIG 30 % MINDRE. DU VET INTE VEM DU FÅR`, () => newBoss(a.id));
    if (a.lvl === 0) act(`\u{1F3DB}\u{FE0F} ÖPPNA IGEN`, `ÖPPNA MYNDIGHETEN IGEN MED NORMAL BUDGET \u{2014} ${AG_COSTS.reopen} \u{2696}\u{FE0F}`, () => setAgencyBudget(a.id, AG_NORMAL));
    else act(`\u{26D4} ${a.own ? 'VILA' : 'LÄGG NER'}`, `LÄGG NER MYNDIGHETEN \u{2014} ${AG_COSTS.close} \u{2696}\u{FE0F}. DEN SPARAR HELA SIN BUDGET MEN ALLT DEN GJORDE FÖRSVINNER, OCH FOLK MÄRKER DET`, () => {
      if (card.dataset.armed !== '1') { card.dataset.armed = '1'; toast(`TRYCK IGEN FÖR ATT LÄGGA NER ${agencyText(a).toUpperCase()}`, 'red', 3000); return; }
      setAgencyBudget(a.id, 0);
    });
    if (a.own) act('\u{1F5D1}\u{FE0F} AVVECKLA', 'MYNDIGHETEN AVVECKLAS FÖR GOTT', () => {
      if (card.dataset.del !== '1') { card.dataset.del = '1'; toast(`TRYCK IGEN FÖR ATT AVVECKLA ${agencyText(a).toUpperCase()}`, 'red', 3000); return; }
      removeAgency(a.id);
    });
    card.appendChild(acts);
    list.appendChild(card);
  }
  g1.appendChild(list);
  body.appendChild(g1);

  // ▸ GRUNDA EN NY MYNDIGHET
  const g2 = document.createElement('div');
  g2.className = 'natgroup';
  g2.innerHTML = `<div class="gtitle">▸ GRUNDA EN NY MYNDIGHET</div>
    <div class="ftext">VÄLJ VAD DEN SKA SYSSLA MED. EN NY MYNDIGHET KOSTAR HELA SIN BUDGET VARJE DAG MEN GER BARA PLUS. HAR DU REDAN EN AV SAMMA SLAG GÖR DEN LITE MINDRE.</div>`;
  const kr = document.createElement('div');
  kr.className = 'agkinds';
  for (const k of AG_KIND_IDS) {
    const K = AG_KINDS[k];
    const b = document.createElement('button');
    b.className = 'lawopt';
    b.innerHTML = `${K.icon} ${K.name}`;
    b.addEventListener('mouseenter', () => setPreview(`<span class="dc">${K.icon} NY MYNDIGHET FÖR ${K.name} \u{2014} ${AG_COSTS.foundPP} \u{2696}\u{FE0F} + ${money(foundCost(k))}, SEDAN ${money(K.drift / 100 * inc)} / DAG</span> &nbsp; GER: ${deltaHtml(agencyModsAt({ k, own: true, skill: 3 }, AG_NORMAL))}<span class="lawdesc">${K.desc}</span>`));
    b.addEventListener('mouseleave', () => setPreview());
    b.addEventListener('click', () => {
      const a = foundAgency(k);
      if (a) openDesigner('logo', a.id);
    });
    kr.appendChild(b);
  }
  g2.appendChild(kr);
  body.appendChild(g2);
}
const agGoalsOpen = new Set();

// ---------- BUDGETEN (budget.js) — skatter, anslag per område och regleringar ----------
// state.solo.budget skapas ur hemlandets verkliga nivåer (statistiken utan politik) och allt räknas mot
// det startläget, så en orörd budget ändrar ingenting. Saldot mot start går genom statskassan varje dag
// (tickBudget), nationsvärdena blir källan `budget` i computeStats och statistiken dras i
// applyGameToIndicators. Underskott lever på bankens kredit som allt annat; överskott amorterar varje månad.
function budgetState() {
  const s = state.solo;
  if (!s?.nation || !s.home || !hasIndicatorData()) return null;
  if (s.budget?.start && s.budget.home === s.home && s.budget.v === BUDGET_V) {
    if (!s.budget.e0) s.budget.e0 = budgetEcon();   // bärkraften mäts mot ekonomin när budgeten skapades
    return s.budget;
  }
  const plain = realmIndicators(myRealmParts().filter((p) => p.cid === s.home), null, {}, baselineTotalsOf, null, true);
  if (!plain) return null;
  const fresh = initBudget(s.home, plain);
  s.budget = s.budget?.home === s.home ? cleanBudget(s.budget, fresh) : fresh;
  if (!s.budget.e0) s.budget.e0 = budgetEcon();
  return s.budget;
}
// EKONOMINS BÄRKRAFT (budget.js: carryOf): det spelet redan mäter om ekonomin — nationsvärdenas raw (BNP,
// inkomst, fabriker), ekonomiforskningen, statens dagsinkomst (inkomsten, länderna, byggnaderna) delat med
// rikets grundinkomst, rikets BNP (bankY), råvarorna och kreditbetyget. Jämförs med e0 (när budgeten skapades).
function budgetEcon() {
  const s = state.solo, st = s?.stats || {};
  const raw = (k) => st[k]?.raw ?? st[k]?.total ?? 0;
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const Y = bankY();
  let bld = 0;
  try { bld = buildingYield().money || 0; } catch { /* inga städer än */ }
  return {
    gdp: r3(raw('gdp')), income: r3(raw('income')), factory: r3(raw('factory')),
    tier: s?.nation?.research?.economy || 0,
    ratio: r3((moneyPerDay() + bld) * 4 * YEAR_DAYS / Math.max(1, Y)),
    Y: Math.round(Y), res: ownedResources().size, rating: bankRating().idx,
    crisis: (s?.bank?.crisis || 0) > 0 || (s?.bank?.defaultUntil || 0) > (s?.clock?.day || 0),
  };
}
// räknas om bara när något som bär den har ändrats (budgetCtx anropas ofta — statistiken, fliken)
let carryCache = null;
function budgetCarry() {
  const s = state.solo, b = s?.budget;
  if (!b?.e0 || !s?.nation) return carryOf(null, null);
  const st = s.stats || {};
  const key = [s.clock?.day, st.gdp?.raw, st.income?.raw, st.factory?.raw, s.nation.research?.economy, Object.keys(s.claims || {}).length, s.bank?.debt, s.res?.money < 0].join('|');
  if (carryCache && carryCache.key === key && carryCache.b === b && carryCache.e0 === b.e0) return carryCache.c;
  const c = carryOf(budgetEcon(), b.e0);
  carryCache = { key, b, e0: b.e0, c };
  return c;
}
// V5.38 (Carl 12-20: «om man har en stor befolkning ska andelen pengar du får in på skatter och hur kostsamt något är
// följa den»): rikets BNP i spelets pengar (bankY) växer bara med roten ur folkmängden. Budgeten räknar på
// bankY × befolkningsfaktorn, så att skatterna och utgifterna växer i takt med folket: 10 miljoner = 1, 100 miljoner ≈ 3,2,
// 1,4 miljarder ≈ 12 (högst 15, minst 0,5). Banken, skulden och kreditbetyget räknar som förut på bankY.
function budgetPopScale() {
  let p = 0;
  for (const { cid, share } of myRealmParts()) p += (state.facts[cid]?.p || 0) * share;
  return Math.max(0.5, Math.min(15, Math.sqrt(Math.max(1, p) / 1e7)));
}
function budgetCtx() {
  const k = budgetPopScale(), Yb = bankY();
  return { Y: Yb * k, Yb, popK: k, debt: (state.solo?.bank?.debt || 0) * k, carry: budgetCarry() };
}
function applyBudgetToIndicators(out) {
  const s = state.solo, b = s?.budget;
  if (!out || !b?.start || !s.nation || b.home !== s.home) return;
  budgetApplyInd(out, b, s.nation.laws, budgetCtx());
}
function tickBudget() {
  const s = state.solo;
  const b = budgetState();
  if (!b) return;
  // byggprojekten: en dag till — utan pengar och kredit står bygget still (och kostar inget i dag)
  for (const id of projectTick(b, s.clock.day, spendable() > 0)) {
    const P = BUDGET_PROJECTS[id];
    toast(`${P.icon} ${P.name} STÅR KLAR!`, 'amber', 8000);
    logEvent(`${P.icon} ${P.name} STÅR KLAR`, { mine: true });
    globe.addFireworks(capitalLL(s.home), 5000);
    budgetRerender();
  }
  const e = budgetEffects(b, s.nation.laws, budgetCtx());
  if (e.moneyDay) { s.res.money += e.moneyDay; b.acc = (b.acc || 0) + e.moneyDay; }   // inte avrundat, som myndigheterna
  if (budgetGlide(b, e)) recomputeNation();
  tickPolicy(b);   // STATISTIKEN V4: politikens dragkraft glider in
  if (s.clock.day % BANK_MONTH === 0) {
    const paid = budgetMonth(b, s.bank, s.res);
    if (paid > 0) toast(`\u{1F4B8} BUDGETENS ÖVERSKOTT AMORTERAR ${money(paid)} PÅ STATSSKULDEN`, '', 4000);
  }
}
function budgetRerender() {
  if (!$('#nation').classList.contains('show') || natTab !== 'budget') return;
  const sc = $('#natbody').scrollTop;
  renderNationTab();
  $('#natbody').scrollTop = sc;
}
// spelaren lägger fram ett budgetförslag: ⚖️, missnöje för nedskärningar och skattehöjningar
function applyBudget(next) {
  const s = state.solo, b = budgetState();
  if (!b || !next) return false;
  const ch = budgetChanged(b.cur, next);
  if (!ch.length) return false;
  const ctx = budgetCtx();
  const worse = budgetEffects(b, s.nation.laws, ctx, next).moneyDay < budgetEffects(b, s.nation.laws, ctx).moneyDay - 1e-6;
  if (worse && s.res.money < 0 && (!incomeOk() || s.res.money < -creditLine())) {
    warn('BANKEN LÅNAR INTE UT MER — DU KAN INTE ÖKA UNDERSKOTTET NU');
    return false;
  }
  if (!mediaPay(budgetCost(b.cur, next))) return false;
  for (const [k, x] of budgetGriev(b, b.cur, next, s.nation.laws, ctx)) addGriev(k, x);
  b.cur = budgetClone(next);
  (b.log ||= []).unshift({ day: s.clock.day, n: ch.length });
  b.log.length = Math.min(b.log.length, 12);
  toast(`\u{1F4B8} BUDGETEN ÄR ANTAGEN — ${ch.length} ${ch.length > 1 ? 'ÄNDRINGAR' : 'ÄNDRING'}`, 'amber', 5000);
  logEvent(`\u{1F4B8} NY STATSBUDGET: ${ch.length} ${ch.length > 1 ? 'ÄNDRINGAR' : 'ÄNDRING'}`, { mine: true });
  recomputeNation();
  renderResbar();
  budgetRerender();
  return true;
}
// STATLIGA BYGGPROJEKT: starta (⚖️, kräver forskning och att banken lånar ut) och avbryt (inget tillbaka)
function startBudgetProject(id) {
  const s = state.solo, b = budgetState();
  const P = BUDGET_PROJECTS[id];
  if (!b || !P) return false;
  const chk = projectCheck(b, id, s.nation.research, s.nation.laws);
  if (!chk.ok) { warn(chk.why); return false; }
  if (!(spendable() > 0)) { warn('BANKEN LÅNAR INTE UT MER — DU KAN INTE STARTA ETT BYGGE NU'); return false; }
  if (!mediaPay(projectPp(P))) return false;
  b.proj[id] = { day: s.clock.day, prog: 0, done: null, stall: false };
  toast(`\u{1F3D7}\u{FE0F} BYGGET AV ${P.name} HAR BÖRJAT \u{2014} KLART OM ${P.days} DAGAR`, 'amber', 6000);
  logEvent(`\u{1F3D7}\u{FE0F} STATLIGT BYGGPROJEKT: ${P.name}`, { mine: true });
  renderResbar();
  budgetRerender();
  return true;
}
function cancelBudgetProject(id) {
  const b = budgetState();
  const p = b?.proj?.[id];
  if (!p || p.done) return false;
  delete b.proj[id];
  toast(`\u{2716} BYGGET AV ${BUDGET_PROJECTS[id].name} ÄR AVBRUTET`, 'red', 5000);
  logEvent(`\u{2716} BYGGPROJEKTET ${BUDGET_PROJECTS[id].name} AVBRÖTS`, { mine: true });
  budgetRerender();
  return true;
}
function budgetApi() {
  const s = state.solo, b = budgetState();
  return {
    b, laws: s.nation?.laws, ctx: budgetCtx(), ind: myIndicators() || {},
    treasury: s.res?.money || 0, credit: creditLine(), debt: s.bank?.debt || 0, debtPolicy: s.debtPolicy || 0, pp: s.res?.pp || 0,
    research: s.nation?.research || {},
    deltaHtml, setPreview, toast, apply: applyBudget, rerender: budgetRerender,
    toggleAmort: () => { if (b) { b.amort = !b.amort; budgetRerender(); } },
    startProject: startBudgetProject, cancelProject: cancelBudgetProject,
    policy: polInfo(),   // STATISTIKEN V4: politikens verkan per område
  };
}

// ---------- STATISTIKEN V4: POLITIKENS MÅL (policy.js) ----------
// Varje område (bostäder, vård, skola, trygghet …) får en dragkraft ur budgetposterna, reglagen, byggprojekten,
// forskningen och lagarna. Den glider in (b.pol, sparas med budgeten) och drar statistiken mot områdets goda
// eller dåliga mål. Stabiliteten (polCalm) avgör hur långt det goda når ut och om de mjuka taken är öppna.
let polBirthD = 0;   // födda per 1 000 och år som familjepolitiken lagt till (tickPopulation)
function polCalm() {
  const s = state.solo, st = s?.stats || {};
  const tot = (k) => st[k]?.total ?? 0;
  return calmOf({
    stability: tot('stability'), unrest: tot('unrest'), approval: tot('approval'), griev: grievTotal(s?.griev),
    war: Object.values(s?.wars || {}).some((w) => w.status === 'ready') || !!state.battle,
    crisis: (s?.bank?.crisis || 0) > 0 || (s?.bank?.defaultUntil || 0) > (s?.clock?.day || 0),
    chaos: s?.faith?.chaos || 0, shift: !!s?.ideoShift,
  });
}
function polTargets() {
  const s = state.solo, b = s?.budget;
  if (!b?.start || !s?.nation || b.home !== s.home) return null;
  return policyTargets(b, s.nation.research || {}, s.nation.laws || {}, polCalm().c);
}
// de mjuka måttens värde innan spelet (banken, myndigheterna, budgeten, politiken) lagt sig i
function polSoftPre(out) {
  const pre = {};
  for (const id of SOFT_IDS) if (Number.isFinite(out[id])) pre[id] = out[id];
  return pre;
}
function applyPolicyToIndicators(out, target = false, pre = null) {
  const s = state.solo, b = s?.budget;
  const T = polTargets();
  if (T) {
    const W = {}, P = {};
    for (const [k, x] of Object.entries(T)) { W[k] = target ? x.w : b.pol?.w?.[k] ?? 0; P[k] = x.p; }
    const r = applyPolicy(out, W, P);
    // familjepolitikens barn (det som glidit in): befolkningen växer med dem (tickPopulation)
    if (!target) polBirthD = Number.isFinite(r.birthD) ? r.birthD : 0;
  } else if (!target) polBirthD = 0;
  // de mjuka taken: allt spelet lagt på över det gamla taket böjer av — mer ju lugnare landet är
  if (pre) { const c = polCalm().c; for (const id of SOFT_IDS) if (Number.isFinite(out[id])) out[id] = softAfter(id, pre[id], out[id], c); }
}
function tickPolicy(b) {
  const T = polTargets();
  if (!T) return;
  policyGlide(b, T);
}
function polEventCtx() {
  const s = state.solo, b = s?.budget;
  return policyEventCtx(b?.home === s?.home ? b : null, polTargets(), polCalm().c);
}
function polInfo() {
  const s = state.solo, b = s?.budget;
  const T = polTargets();
  if (!T || !b) return null;
  const calm = polCalm();
  return { calm, doms: Object.entries(POL_DOMAINS).map(([k, D]) => ({ id: k, name: D.name, icon: D.icon, p: T[k].p, w: b.pol?.w?.[k] ?? 0, goal: T[k].w, parts: T[k].parts })) };
}

// ---------- STRAFFEN (sentencing.js) — vilket straff varje brott ger, inom lagarnas ram ----------
// state.solo.sentencing skapas ur hemlandets verkliga straff (Sverige som mall, skalat efter fångarna) och
// klämt i startlagarna. Allt räknas mot det startläget: orörda straff ändrar ingenting. Effekterna glider in
// (tickSentencing), nationsvärdena blir källan `sentencing` i computeStats, statistiken dras i
// applyGameToIndicators och fängelsernas merkostnad går genom statskassan varje dag. En lagändring som
// gör ett straff olagligt klämmer in det (sentLawCheck, från noteLawChange).
let sentFxCache = null, sentVer = 0;
function sentState() {
  const s = state.solo;
  if (!s?.nation || !s.home || !hasIndicatorData()) return null;
  if (s.sentencing?.start && s.sentencing.home === s.home && s.sentencing.v === SENT_V) return s.sentencing;
  const plain = realmIndicators(myRealmParts().filter((p) => p.cid === s.home), null, {}, baselineTotalsOf, null, true);
  if (!plain) return null;
  const fresh = initSentencing(s.home, plain, defaultLaws());
  s.sentencing = s.sentencing?.home === s.home ? cleanSentencing(s.sentencing, fresh) : fresh;
  // ett äldre parti kan redan ha lagar som inte tillåter startstraffen
  sentLegalize(s.sentencing, s.nation.laws, sentCtxNow());
  sentVer++;
  return s.sentencing;
}
function sentCtxNow() {
  const s = state.solo;
  // V5.31: demokratiindexet (sparat i straffen, uppdateras var tionde dag i tickSentencing — myIndicators läser straffen)
  return { Y: bankY(), auth: axesOf(s?.nation).auth, migrants: s?.sentencing?.ctx0?.migrants ?? 8, demo: s?.sentencing?.demo ?? 5 };
}
// målet (sentEffects) räknas en gång per dag och när något ändrats — myIndicators frågar ofta
function sentFx(fresh = false) {
  const s = state.solo, st = s?.sentencing;
  if (!st?.start || !s.nation) return null;
  const k = `${s.clock?.day}:${sentVer}`;
  if (!fresh && sentFxCache?.k === k) return sentFxCache.e;
  const e = sentEffects(st, s.nation.laws, sentCtxNow());
  sentFxCache = { k, e };
  return e;
}
function applySentToIndicators(out, target = false) {
  const s = state.solo, st = s?.sentencing;
  if (!out || !st?.start || !s.nation || st.home !== s.home) return;
  sentApplyInd(out, st, target ? sentFx() : null, CRIME_IDX_KEYS, target);
}
function tickSentencing() {
  const s = state.solo;
  const st = sentState();
  if (!st) return;
  const e = sentFx(true);
  if (e.moneyDay) s.res.money += e.moneyDay;   // inte avrundat, som budgeten
  if (sentGlide(st, e, s.nation.laws)) recomputeNation();
  tickFear(st);   // V5.28
  // V5.31 STRAFFEN V3: demokratiindexet och ideologin avgör de hårdaste straffen — pröva straffen var tionde dag
  if (s.clock.day % 10 === 0) {
    const d = myIndicators()?.demo;
    if (Number.isFinite(d)) st.demo = Math.round(d * 100) / 100;
    sentLawCheck('regim');
  }
  if (s.clock.day % 9 === 4 && FEAR_NEWS?.VERDICT_NEWS && Math.random() < 0.5) {   // domarna i nyhetsbandet
    const t = pickVerdict(st, s.nation.laws, sentCtxNow(), FEAR_NEWS.VERDICT_NEWS);
    if (t) pushNews({ d: s.clock.day, ch: s.media?.ps?.name || 'TINGSRÄTTEN', hue: 200, tone: 'neutral', t: fillText(t, eventVars()), topic: 'verdict' });
  }
}
// omvärldens fördömande av avrättningar, spöstraff, straffarbete, förvisning och familjestraff (naturalRelTo)
function sentShame() {
  return state.solo?.sentencing?.start ? (sentFx()?.shame || 0) : 0;
}
// en lag har ändrats: straff som blivit olagliga kläms in i den nya ramen och spelaren får veta det
function sentLawCheck(why) {
  const s = state.solo, st = s?.sentencing;
  if (!st?.start || !s.nation) return;
  sentVer++;
  const ch = sentLegalize(st, s.nation.laws, sentCtxNow());
  if (!ch.length) return;
  const txt = ch.slice(0, 3).map((c) => `${SENT_CRIMES[c.cid].name}: ${fmtSent(c.from)} \u{2192} ${fmtSent(c.to)}`).join(' \u{00B7} ');
  toast(`\u{2696}\u{FE0F} ${why === 'regim' ? 'STYRET HAR ÄNDRATS \u{2014} DOMSTOLARNA ÄNDRAR' : 'DEN NYA LAGEN ÄNDRAR'} STRAFFEN FÖR ${ch.length} BROTT \u{2014} ${txt}${ch.length > 3 ? ' \u{2026}' : ''}`, 'amber', 9000);
  logEvent(`\u{2696}\u{FE0F} STRAFFEN ANPASSAS TILL LAGEN: ${ch.map((c) => `${SENT_CRIMES[c.cid].name} ${fmtSent(c.to)}`).join(', ')}`, { mine: true });
  (st.log ||= []).unshift({ day: s.clock?.day || 0, t: `LAGEN ÄNDRADE ${ch.length} STRAFF: ${txt}` });
  st.log.length = Math.min(st.log.length, 12);
  sentRerender();
}
function sentRerender() {
  if (!$('#nation').classList.contains('show') || natTab !== 'brott') return;
  const sc = $('#natbody').scrollTop;
  renderNationTab();
  $('#natbody').scrollTop = sc;
}
// spelaren lägger fram en straffreform: ⚖️, missnöje, och omvärlden reagerar på nya hårda straff
function applySentence(next) {
  const s = state.solo, st = sentState();
  if (!st || !next) return false;
  const laws = s.nation.laws, ctx = sentCtxNow();
  for (const cid of SENT_IDS) if (!next[cid]) next[cid] = { ...st.cur[cid] };
  const ch = sentChanged(st.cur, next);
  if (!ch.length) return false;
  const e0 = sentEffects(st, laws, ctx), e1 = sentEffects(st, laws, ctx, next);
  if (e1.moneyDay < e0.moneyDay - 1e-6 && s.res.money < 0 && (!incomeOk() || s.res.money < -creditLine())) {
    warn('BANKEN LÅNAR INTE UT MER — DU HAR INTE RÅD MED FLER FÅNGAR NU');
    return false;
  }
  if (!mediaPay(sentCost(st.cur, next))) return false;
  for (const [k, x] of sentGriev(st, st.cur, next, laws, ctx)) addGriev(k, x);
  const txt = ch.slice(0, 3).map((cid) => `${SENT_CRIMES[cid].name}: ${fmtSent(next[cid])}`).join(' \u{00B7} ') + (ch.length > 3 ? ' \u{2026}' : '');
  st.cur = cloneSent(next);
  st.last = s.clock.day;
  (st.log ||= []).unshift({ day: s.clock.day, t: txt });
  st.log.length = Math.min(st.log.length, 12);
  sentVer++;
  // nya avrättningar och kroppsstraff: omvärlden fördömer direkt (och sedan varje dag i naturalRelTo)
  const dSh = e1.shame - e0.shame;
  if (dSh > 0.5) {
    for (const cid of Object.keys(s.rel || {})) {
      if (s.claims?.[cid]) continue;
      relChange(cid, -Math.round(dSh * 0.8 * shameWeight(axesOf(ideoOf(cid)).auth)));
    }
    toast('\u{1F30D} OMVÄRLDEN FÖRDÖMER DINA NYA STRAFF \u{2014} RELATIONERNA SJUNKER', 'red', 7000);
  }
  toast(`\u{2696}\u{FE0F} STRAFFREFORMEN ÄR ANTAGEN \u{2014} ${ch.length} BROTT`, 'amber', 5000);
  logEvent(`\u{2696}\u{FE0F} STRAFFREFORM: ${txt}`, { mine: true });
  newsFor(dSh > 0.5 ? 'law_brutal' : 'law_good', { lag: 'straffen', val: txt.toLowerCase() });
  recomputeNation();
  renderResbar();
  sentRerender();
  return true;
}
function sentApi() {
  const s = state.solo, st = sentState();
  return {
    st, laws: s.nation?.laws, ctx: sentCtxNow(), ind: myIndicators() || {}, goal: myIndicators(true) || {}, pp: s.res?.pp || 0,
    deltaHtml, setPreview, toast, apply: applySentence, rerender: sentRerender,
  };
}
// händelsernas villkor c.sent (se events.js)
function sentEventCtx() {
  const s = state.solo, st = s?.sentencing;
  return sentCtx(st?.start ? st : null, s?.nation?.laws, sentCtxNow(), s?.clock?.day || 0);
}
// händelsernas val straff: [brott | 'mildast' | 'hardast' | 'dod', 'skarp' | 'mildra'] — utan ⚖️
function sentChoiceTarget(ch) {
  const st = state.solo?.sentencing;
  if (!ch?.straff || !st?.start) return null;
  const cid = pickCrime(st, state.solo.nation.laws, sentCtxNow(), ch.straff[0]);
  return cid ? { cid, dir: ch.straff[1] === 'skarp' ? 1 : -1 } : null;
}
function applySentChoice(ch) {
  const s = state.solo;
  applyFearChoice(ch);   // V5.28
  // V5.31: straffTyp: [mål, straffart] — ett brott får en ny straffart (om lagen och styret tillåter den)
  const tc = ch?.straffTyp && s.sentencing?.start ? sentTypeChoice(s.sentencing, s.nation.laws, sentCtxNow(), ch.straffTyp) : null;
  if (tc) {
    s.sentencing.cur[tc.cid] = tc.to;
    s.sentencing.last = s.clock.day;
    (s.sentencing.log ||= []).unshift({ day: s.clock.day, t: `${SENT_CRIMES[tc.cid].name}: ${fmtSent(tc.from)} \u{2192} ${fmtSent(tc.to)} (HÄNDELSE)` });
    s.sentencing.log.length = Math.min(s.sentencing.log.length, 12);
    sentVer++;
    recomputeNation();
  }
  const tg = sentChoiceTarget(ch);
  if (!tg) return;
  const st = s.sentencing, ctx = sentCtxNow();
  let nx = stepSentence(st.cur[tg.cid], tg.cid, tg.dir, s.nation.laws, ctx);
  // benådning: dödsstraffet blir livstid (eller det strängaste fängelse lagen tillåter)
  if ((ch.straff[0] === 'dod' || ch.straff[0] === 'death') && tg.dir < 0 && st.cur[tg.cid].t === 'death') {
    const fr = sentFrameOf(tg.cid, s.nation.laws, ctx);
    nx = fr.types.life.ok ? { t: 'life' } : fr.types.prison.ok ? { t: 'prison', y: fr.types.prison.hi } : nx;
  }
  const was = st.cur[tg.cid];
  st.cur[tg.cid] = nx;
  st.last = s.clock.day;
  (st.log ||= []).unshift({ day: s.clock.day, t: `${SENT_CRIMES[tg.cid].name}: ${fmtSent(was)} \u{2192} ${fmtSent(nx)} (HÄNDELSE)` });
  st.log.length = Math.min(st.log.length, 12);
  sentVer++;
  recomputeNation();
}
function sentEffectBits(ch) {
  const out = [];
  const st = state.solo?.sentencing;
  if (ch?.metod && st?.start) {
    const m = stepMethod(st, state.solo.nation.laws, sentCtxNow(), ch.metod);
    if (m) out.push(`<span class="${ch.metod === 'human' ? 'ep' : 'en'}">${SENT_METHODS[m.to].icon} ${SENT_CRIMES[m.cid].name}: ${SENT_METHODS[m.to].short}</span>`);
  }
  if (ch?.radsla) out.push(`<span class="${ch.radsla > 0 ? 'en' : 'ep'}">\u{1F628} RÄDSLAN ${ch.radsla > 0 ? '+' : ''}${ch.radsla}</span>`);
  const tg = sentChoiceTarget(ch);
  if (tg) out.push(`<span class="ec">\u{2696}\u{FE0F} STRAFFET FÖR ${SENT_CRIMES[tg.cid].name} ${tg.dir > 0 ? 'SKÄRPS' : 'MILDRAS'}</span>`);
  // V5.31: straffTyp
  const tc = ch?.straffTyp && st?.start ? sentTypeChoice(st, state.solo.nation.laws, sentCtxNow(), ch.straffTyp) : null;
  if (tc) out.push(`<span class="ec">${SENT_TYPES[tc.to.t].icon} ${SENT_CRIMES[tc.cid].name}: ${fmtSent(tc.to)}</span>`);
  else if (ch?.straffTyp && SENT_TYPES[ch.straffTyp[1]]) out.push(`<span class="ec">\u{1F512} ${SENT_TYPES[ch.straffTyp[1]].name}: GÅR INTE UNDER DINA LAGAR NU</span>`);
  return out;
}
// V5.28 RÄDSLAN: metod: 'human' | 'grym' flyttar en avrättningsmetod ett steg, radsla: ±N chockar rädslan
function applyFearChoice(ch) {
  const s = state.solo, st = s?.sentencing;
  if (!st?.start || (!ch?.metod && !ch?.radsla)) return;
  if (ch.radsla) st.fearX = Math.max(-60, Math.min(60, (st.fearX || 0) + ch.radsla));
  if (ch.metod) {
    const m = stepMethod(st, s.nation.laws, sentCtxNow(), ch.metod);
    if (m) {
      st.cur[m.cid] = { t: 'death', m: m.to };
      st.last = s.clock.day;
      (st.log ||= []).unshift({ day: s.clock.day, t: `${SENT_CRIMES[m.cid].name}: ${SENT_METHODS[m.from]?.short || ''} \u{2192} ${SENT_METHODS[m.to].short} (HÄNDELSE)` });
      st.log.length = Math.min(st.log.length, 12);
    }
  }
  sentVer++;
  recomputeNation();
}
// V5.28: rädslan i nyhetsbandet — «många vågar inte längre gå ut …»
let FEAR_NEWS = null;
import('./radsla-news.js').then((m) => { FEAR_NEWS = m; }).catch(() => {});
function tickFear(st) {
  const s = state.solo;
  if (!FEAR_NEWS || !st || !Number.isFinite(st.fear) || s.clock.day % 3 !== 0) return;
  const e = sentFx();
  const d = st.fear - (e?.fear0 ?? 0);
  const lv = fearLevel(d);
  st.fearPeak = Math.max((st.fearPeak || 0) * 0.995, d);
  let list = lv ? FEAR_NEWS.FEAR_NEWS?.[lv] : null;
  // tövädret: rädslan har varit hög och sjunker
  if ((st.fearPeak || 0) > 25 && d < st.fearPeak - 12 && e && e.fear < st.fear - 3) list = FEAR_NEWS.THAW_NEWS;
  if (!list?.length || Math.random() > 0.22 + (lv === 'extreme' ? 0.2 : lv === 'high' ? 0.1 : 0)) return;
  const t = fillText(list[Math.floor(Math.random() * list.length)], eventVars());
  const chs = activeChannels(s.media || { channels: [] });
  const c = chs.length ? chs[Math.floor(Math.random() * chs.length)] : null;
  pushNews({ d: s.clock.day, ch: c?.name || s.media?.ps?.name || 'RYKTEN', hue: c?.hue ?? 0, tone: 'neutral', t, topic: 'fear' });
  if (lv === 'extreme' || lv === 'high') logEvent(`\u{1F628} ${t.toUpperCase()}`, { mine: true });
}
// BROTT-fliken har två underflikar: översikten och straffen
let crimeSub = 'oversikt';
function crimeSubBar(body) {
  const bar = document.createElement('div');
  bar.className = 'landsub';
  for (const [id, t] of [['oversikt', '\u{1F6A8} BROTTSLIGHETEN'], ['straffen', '\u{2696}\u{FE0F} STRAFFEN']]) {
    const b = document.createElement('button');
    b.className = 'lawopt' + (crimeSub === id ? ' cur' : '');
    b.dataset.sub = id;
    b.textContent = t;
    b.addEventListener('click', () => { crimeSub = id; renderNationTab(); $('#natbody').scrollTop = 0; });
    bar.appendChild(b);
  }
  body.appendChild(bar);
}

// ---------- V5.12: LANDET-fliken — namnet, passet och tron ----------
function renderLandTab(body) {
  const s = state.solo;
  body.innerHTML = '';
  // V5.22: underflikarna
  landSubBar(body);
  const sub = { flaggan: renderIdnFlag, passet: renderIdnPass, ambassader: renderIdnEmb, helgdagar: renderIdnHolidays, monument: renderIdnMonuments, ordnar: renderIdnOrders }[landSub];
  if (sub) return sub(body);
  renderIdnOverview(body);
  const id = myIdent();
  const g1 = document.createElement('div');
  g1.className = 'natgroup';
  const sy = symbolsOf();
  const pd = passData(id);
  g1.innerHTML = `<div class="gtitle">▸ LANDET</div>
    <div class="landid"><b>${escHtml(id.off.toUpperCase())}</b><br>KORT NAMN: ${escHtml(id.short.toUpperCase())} • FÖRKORTNING: ${escHtml(id.code)}</div>
    ${passportHtml(pd, ['cover', 'data', 'visa'])}`;
  const rb = document.createElement('button');
  rb.className = 'lawopt';
  rb.style.cssText = 'display:block;margin:0 auto';
  if (s.ident?.renamed) {
    rb.disabled = true;
    rb.textContent = `\u{2714}\u{FE0F} NAMNET BYTTES DAG ${s.ident.day} — DET GÅR BARA EN GÅNG`;
  } else {
    rb.textContent = '\u{270F}\u{FE0F} BYT NAMN OCH DESIGNA NYA PASS (GÅR BARA EN GÅNG)';
    rb.addEventListener('click', openRename);
  }
  // V5.20: flaggan, passet och symbolerna går att designa när som helst
  const bar = document.createElement('div');
  bar.className = 'landbtns';
  bar.appendChild(rb);
  rb.style.cssText = '';
  for (const [label, mode] of [['\u{1F6A9} FLAGGSKAPAREN', 'flag'], ['\u{1F6C2} PASSKONTORET', 'pass'], ['\u{1F6E1}\u{FE0F} RIKETS SYMBOLER', 'symbols']]) {
    const x = document.createElement('button');
    x.className = 'lawopt';
    x.textContent = label;
    x.addEventListener('click', () => openDesigner(mode));
    bar.appendChild(x);
  }
  g1.appendChild(bar);
  body.appendChild(g1);
  // ▸ RIKETS SYMBOLER
  const gS = document.createElement('div');
  gS.className = 'natgroup';
  const fl = myFlag();
  const cur = sy.currency;
  gS.innerHTML = `<div class="gtitle">▸ RIKETS SYMBOLER</div>
    <div class="symgrid">
      <div class="symflag">${myFlagHtml(90, 60)}<small>${escHtml(fl?.name || 'LANDETS FLAGGA')}</small></div>
      <div class="symarms">${sy.arms ? armsSvg(sy.arms, 54) : '<small>INGET STATSVAPEN ÄN</small>'}</div>
      <div class="symlist">
        <div>VALSPRÅK<b>${sy.motto ? '\u{201C}' + escHtml(sy.motto.toUpperCase()) + '\u{201D}' : '–'}</b></div>
        <div>NATIONALSÅNG<b>${sy.anthem ? '\u{266B} ' + escHtml(sy.anthem.toUpperCase()) : '–'}</b></div>
        <div>NATIONALDAG<b>${sy.natday ? MONTHS[sy.natday.m] + ' (DAG ' + (sy.natday.m * 10) + ' VARJE SPELÅR)' : '–'}</b></div>
        <div>NATIONALDJUR<b>${sy.animal || '–'}</b></div>
        <div>VALUTA<b>${cur ? escHtml(cur.name.toUpperCase()) + (cur.code ? ' (' + escHtml(cur.code) + ')' : '') + ' ' + escHtml(cur.sym || '') : '–'}</b></div>
        <div>STATSCHEF<b>${sy.title ? escHtml(sy.title) + ' ' : ''}${escHtml((s.leader?.n || state.me?.name || '').toUpperCase())}</b></div>
      </div>
    </div>
    ${pd.strength ? `<div class="ftext">\u{1F6C2} PASSETS STYRKA: <b style="color:var(--amber)">${pd.strength.count} LÄNDER UTAN VISUM</b> — PLATS ${pd.strength.rank} AV ${pd.strength.of} I VÄRLDEN. GODA RELATIONER, ALLIANSER, BLOCK, DEMOKRATI, VÄLSTÅND OCH VISUMLAGEN GER FLER; SANKTIONER OCH BRUTALA LAGAR FÄRRE.</div>` : ''}`;
  body.appendChild(gS);

  // ▸ TRO & RELIGION
  const g2 = document.createElement('div');
  g2.className = 'natgroup';
  const opt = faithLaw(), kind = faithKind(opt);
  const lawName = (LAWS.religion?.options.find((o) => o.id === opt)?.name || opt).toUpperCase();
  const S = realmFaith();
  const maj = majorityFaith(S);
  const rel = kind === 'state' ? stateFaith() : null;
  const ch = s.faith?.chaos || 0;
  // fördelningen så som statistiken visar den (lagarnas sekularisering inräknad)
  const ind = myIndicators();
  const share = (k) => (ind && Number.isFinite(ind['r_' + k.toLowerCase()]) ? ind['r_' + k.toLowerCase()] : S[k] || 0);
  const rows = FAITH_KEYS.map((k) => ({ k, v: share(k) })).filter((r) => r.v >= 0.5).sort((a, b) => b.v - a.v);
  const bars = rows.map(({ k, v }) => `<div class="fbar${k === rel ? ' st' : ''}"><span>${k === 'SEKULAR' ? '\u{1F52C} INGEN RELIGION' : relName(k)}</span>`
    + `<span class="t"><i style="width:${Math.min(100, v).toFixed(1)}%"></i></span><span class="p">${v.toFixed(v < 10 ? 1 : 0)}%</span></div>`).join('');
  let txt;
  if (kind === 'state') {
    const fol = Math.round(100 * (1 - mismatch(S, rel)));
    const chCol = ch >= 0.45 ? 'var(--red)' : ch >= 0.08 ? 'var(--amber)' : '#4ae37a';
    const done = Math.min(...myRealmParts().map((p) => (s.faith?.by?.[p.cid] || []).filter((x) => x[0] === rel).reduce((a, x) => Math.max(a, x[1]), 0)));
    const years = convertRate(opt) > 0 ? Math.ceil((1 - done) / convertRate(opt) / DAYS_PER_YEAR) : 0;
    txt = `STATEN: <b>${relName(rel)} — ${FAITH_TITLE[opt] || lawName}</b><br>`
      + `${fol}% AV DE TROENDE DELAR STATENS TRO${years > 0 && fol < 100 ? ` • OMVÄNDELSEN TAR ~${years} ÅR TILL` : ''}<br>`
      + `RELIGIÖST LÄGE: <span class="chaosm"><i style="width:${Math.round(ch * 100)}%;background:${chCol}"></i></span><span style="color:${chCol}">${chaosLabel(ch)}</span>`;
  } else if (kind === 'none') {
    txt = `STATEN: <b>\u{1F6AB} ${opt === 'banned' ? 'RELIGION FÖRBJUDEN' : 'ATEISTISK STAT'}</b><br>FOLKET ÄR ÄNDÅ MEST ANKNUTET TILL <b>${relName(maj)}</b>.`;
  } else {
    txt = `STATEN: <b>${opt === 'pluralism' ? '\u{1F91D} ALLA TROR LIKA (PLURALISM)' : '\u{1F52C} SEKULÄR'}</b> — LANDET ÄR MEST ANKNUTET TILL <b>${relName(maj)}</b> (${Math.round(S[maj])}%).<br>`
      + `VÄLJ STATE RELIGION (ELLER STATSKYRKA, RELIGIÖS LAG, PRÄSTERNA STYR) I LAGAR SÅ BLIR ${relName(maj)} STATENS TRO. SEDAN KAN DU BYTA TRO HÄR — MEN BYTER DU FRÅN DEN TRO FOLKET HAR KAN DET BLI TOTALT KAOS.`;
  }
  g2.innerHTML = `<div class="gtitle">▸ TRO & RELIGION</div><div class="ftext">${txt}</div><div class="fbars">${bars}</div>`;
  if (kind === 'state') {
    const head = document.createElement('div');
    head.className = 'ftext';
    head.textContent = `BYT STATENS TRO — ${FAITH_PICK_COST} \u{2696}\u{FE0F}. FOLKET OMVÄNDS LÅNGSAMT; TILLS DESS BLIR DET ORO.`;
    g2.appendChild(head);
    const pick = document.createElement('div');
    pick.className = 'fpick';
    let armed = null;
    for (const k of FAITHS) {
      const b = document.createElement('button');
      b.className = 'lawopt' + (k === rel ? ' cur' : '');
      b.textContent = relName(k);
      const would = chaosOf(S, k, opt);
      b.addEventListener('mouseenter', () => setPreview(k === rel
        ? `<span class="dc">${relName(k)} — STATENS TRO NU</span>`
        : `<span class="dc">${relName(k)} SOM STATENS TRO — ${FAITH_PICK_COST} \u{2696}\u{FE0F}</span> &nbsp; <span class="${would >= 0.45 ? 'dn' : 'dp'}">DIREKT EFTER BYTET: ${chaosLabel(would)} (${Math.round(would * 100)}%)</span>`
          + ` &nbsp; ${Math.round(S[k] || 0)}% AV FOLKET HAR DEN TRON IDAG`));
      b.addEventListener('mouseleave', () => setPreview());
      b.addEventListener('click', () => {
        if (k === rel) return;
        if (armed !== k) {   // två tryck — totalt kaos ska inte komma av ett felklick
          armed = k;
          pick.querySelectorAll('button').forEach((x) => { x.style.outline = ''; });
          b.style.outline = '1px solid var(--red)';
          toast(`TRYCK IGEN FÖR ${relName(k)} — ${chaosLabel(would)}`, would >= 0.45 ? 'red' : 'amber', 4000);
          return;
        }
        pickFaith(k);
      });
      pick.appendChild(b);
    }
    g2.appendChild(pick);
  } else {
    const go = document.createElement('button');
    go.className = 'lawopt';
    go.textContent = '\u{1F4DC} TILL LAGARNA';
    go.addEventListener('click', () => { natTab = 'lagar'; renderNationTab(); });
    g2.appendChild(go);
  }
  body.appendChild(g2);
}

// ---------- V5.20: MEDIERNA — public service, nyhetskanalerna och nyhetsbandet ----------
// Tillståndet ligger i state.solo.media (media.js: initMedia) och rubrikerna i state.solo.news.
// Medieklimatet blir en egen källa i nationsvärdena (mediaMods) och drar några statistikmått
// (s.media.fx glider mot mediaIndTargets).
function pressLevelNow() {
  return pressLevelOf(state.solo?.nation?.laws?.press);
}
function mediaGov() {
  const s = state.solo;
  const rel = Object.values(s.rel || {}).filter(Number.isFinite);
  return {
    axes: axesOf(s.nation), approval: s.stats?.approval?.total || 0, pressLevel: pressLevelNow(),
    day: s.clock?.day || 0, worldRel: rel.length ? rel.reduce((a, b) => a + b, 0) / rel.length : 0,
  };
}
function mediaVars() {
  const v = eventVars();
  return { rike: v.rike, stad: v.stad, huvudstad: v.huvudstad };
}
function mediaState() {
  const s = state.solo;
  if (!s?.nation) return null;
  if (!s.media) {
    s.media = initMedia(s.home + ':' + (s.saveId || ''), pressLevelNow(), mediaVars(), WEALTH_TIER?.[s.home] || 1.5, s.clock?.day || 1);
    s.media.press = pressLevelNow();
  }
  return s.media;
}
function mediaSum() {
  const m = mediaState();
  return m ? mediaSummary(m, mediaGov()) : null;
}
function mediaSourceMods() {
  const m = mediaState();
  return m ? mediaMods(m, mediaSummary(m, mediaGov()), mediaGov()) : {};
}
function mediaCostPerDay() {
  const m = state.solo?.media;
  return m ? Math.round(mediaCostPct(m, state.solo.clock?.day || 0) / 100 * moneyPerDay()) : 0;
}

// ----- nyheterna -----
// Ett ämne (media-news.js) → 1–3 kanaler skriver varsin rubrik i sin ton. Störst räckvidd först,
// men slumpen får vara med så att samma kanal inte alltid hörs.
function newsFor(topic, vars = {}, n = 0) {
  const s = state.solo;
  const m = s?.media;
  if (!m) return;
  const gov = mediaGov();
  const voices = activeChannels(m).map((c) => ({ name: c.name, hue: c.hue, tone: channelTone(c, gov), w: c.reach * (0.6 + Math.random()) }));
  if (m.ps.budget) voices.push({ name: m.ps.name, hue: 205, tone: psTone(m.ps, gov), w: psReach(m.ps) * (0.6 + Math.random()), ps: true });
  if (!voices.length) return;
  voices.sort((a, b) => b.w - a.w);
  const count = n || (['war_start', 'war_lost', 'war_won', 'bankrupt', 'law_brutal', 'law_utopia', 'empire', 'utopia_crack', 'election_won', 'election_lost'].includes(topic) ? 3 : 1 + (Math.random() < 0.5 ? 1 : 0));
  const all = { ...mediaVars(), ledare: s.leader?.n || 'ledaren', ps: m.ps.name, ...vars };
  if (s.social) socialReact(socialStateMain(), topic, all, socialCtx());   // SOCIALA MEDIER: nätet reagerar på nyheten
  const used = new Set();
  for (const v of voices.slice(0, count)) {
    const other = voices.find((x) => x.name !== v.name);
    const t = headline(topic, v.tone, { ...all, kanal: all.kanal || other?.name || m.ps.name });
    if (!t || used.has(t)) continue;
    used.add(t);
    pushNews({ d: s.clock.day, ch: v.name, hue: v.hue, tone: v.tone, t, topic });
  }
}
function pushNews(item) {
  const s = state.solo;
  (s.news ||= []).unshift(item);
  if (s.news.length > 60) s.news.length = 60;
  renderTicker();
}
function newsFiller() {
  const s = state.solo, m = s?.media;
  if (!m) return;
  const list = activeChannels(m);
  const c = list.length ? list[Math.floor(Math.random() * list.length)] : null;
  const name = c ? c.name : m.ps.budget ? m.ps.name : null;
  if (!name) return;
  const t = filler(mediaVars());
  if (t) pushNews({ d: s.clock.day, ch: name, hue: c ? c.hue : 205, tone: 'neutral', t, topic: 'filler' });
}

// Nyhetsbandet längst ned — de senaste rubrikerna rullar förbi
function renderTicker() {
  const el = $('#newsticker');
  if (!el) return;
  const s = state.solo;
  const off = localStorage.getItem('imperium.ticker') === 'off';
  const items = (s?.news || []).slice(0, 8);
  const show = !!(s?.media && items.length && !off && state.mode !== 'tv');
  el.classList.toggle('show', show);
  $('#tickerbtn')?.classList.toggle('on', !off);
  if (!show) return;
  const sig = items.map((x) => x.t).join('|');
  if (el.dataset.sig === sig) return;
  el.dataset.sig = sig;
  const html = items.map((x) => `<span class="nk" style="--h:${x.hue}">${escHtml(x.ch)}</span><span class="nt ${x.tone}">${escHtml(x.t)}</span>`).join('<span class="nsep">\u{2726}</span>');
  const run = el.querySelector('.nrun');
  run.innerHTML = html;
  run.style.animationDuration = `${Math.max(25, items.reduce((a, x) => a + x.t.length + x.ch.length, 0) * 0.16)}s`;
  run.style.animation = 'none';
  void run.offsetWidth;
  run.style.animation = '';
}

// ----- dagstakten -----
function tickMedia() {
  const s = state.solo;
  const m = mediaState();
  if (!m) return;
  const day = s.clock.day;
  // pengarna: public service, stöd och egna statskanaler
  s.res.money -= mediaCostPerDay();
  m.trustShock = Math.abs(m.trustShock || 0) < 0.2 ? 0 : (m.trustShock || 0) * 0.99;
  // presslagen ändrad? medierna följer den
  const pl = pressLevelNow();
  if (m.press !== pl) {
    const was = m.press ?? pl;
    m.press = pl;
    const C = PS_CONTROL[m.ps.control];
    if (pl > C.maxPress || pl < C.minPress) {
      const ok = PS_CONTROL.findIndex((x, i) => pl <= x.maxPress && pl >= x.minPress && (pl < C.minPress ? i <= m.ps.control : i >= m.ps.control));
      m.ps.control = ok >= 0 ? ok : (pl <= 1 ? 2 : 1);
      toast(`\u{1F4FA} PRESSLAGEN ÄNDRADES — ${m.ps.name} ÄR NU ${PS_CONTROL[m.ps.control].name}`, 'amber', 7000);
    }
    if (pl === 0) {
      let n = 0;
      for (const c of m.channels) if (c.status === 'on' && c.owner !== 'state' && c.lean !== 'gov') { c.status = 'censored'; n++; }
      if (n) toast(`\u{2702}\u{FE0F} ${n} KANALER STÄLLS UNDER STATENS CENSUR — PRESSLAGEN TILLÅTER INGET ANNAT`, 'red', 8000);
    } else if (pl >= 4 && was < 4) {
      let n = 0;
      for (const c of m.channels) if (c.status === 'censored') { c.status = 'on'; n++; }
      if (n) toast(`\u{1F513} FRI PRESS: CENSUREN HÄVS PÅ ${n} KANALER`, 'amber', 7000);
    }
    renderTicker();
  }
  // statistiken glider mot mediernas läge (ungefär en månad)
  const tg = mediaIndTargets(mediaSummary(m, mediaGov()));
  for (const [k, v] of Object.entries(tg)) m.fx[k] = (m.fx[k] || 0) + (v - (m.fx[k] || 0)) * 0.04;
  // kanalerna lever: förtroende ger räckvidd, censur och konkurrens från public service tar den
  if (day % 30 === 0) {
    const big = psReach(m.ps) / 100;
    for (const c of activeChannels(m)) {
      const want = c.status === 'censored' ? -2 : (c.trust - 50) / 18 + (c.support > day ? 2 : 0) - big * 1.5;
      c.reach = Math.max(2, Math.min(60, Math.round(c.reach + want + (Math.random() - 0.5) * 3)));
      c.trust = Math.max(5, Math.min(95, Math.round(c.trust + (Math.random() - 0.5) * 4 + (c.status === 'censored' ? -2 : 0))));
    }
    // nya kanaler söker sändningstillstånd när pressen är någorlunda fri
    if (pl >= 2 && activeChannels(m).length + m.apps.length < 11 && Math.random() < (pl >= 3 ? 0.35 : 0.2)) {
      const a = applicant(m, mediaVars(), day);
      m.apps.push({ ...a, day });
      toast(`\u{2709}\u{FE0F} ${a.name} SÖKER SÄNDNINGSTILLSTÅND — SE FLIKEN MEDIA`, 'amber', 7000);
    }
    // med helt fri press behövs inget tillstånd — ansökningar som legat en månad går igenom
    if (pl >= 4) for (const a of [...m.apps]) if (day - a.day >= 30) grantChannel(a.id, true);
  }
  // nyhetsbandet: vardagsnyheter, och ibland hur det går för landet
  if (day % 4 === 0 && Math.random() < 0.7) newsFiller();
  if (day % 30 === 15) trendNews();
}
// hur det går för landet — opinionen, ekonomin och brotten — en gång i månaden
function trendNews() {
  const s = state.solo;
  const ind = myIndicators();
  const ap = s.stats?.approval?.total || 0;
  const last = s.media.lastAp ?? ap;
  s.media.lastAp = ap;
  const fmtP = (x) => `${fmtNum(Math.abs(x))} %`;
  if (Math.abs(ap - last) >= 4) newsFor(ap > last ? 'approval_up' : 'approval_down', { tal: fmtP(ap - last) });
  else if (Number.isFinite(ind?.gdpgrowth) && Math.random() < 0.5) newsFor(ind.gdpgrowth >= 1.5 ? 'economy_up' : ind.gdpgrowth < 0 ? 'economy_down' : 'event', { tal: `${fmtNum(ind.gdpgrowth)} %`, titel: 'EKONOMIN STÅR STILL' });
  else if (ind) {
    const cr = crimeRise(ind);
    if (Math.abs(cr - 1) >= 0.08) newsFor(cr > 1 ? 'crime_up' : 'crime_down', { tal: `${Math.round(Math.abs(cr - 1) * 100)} %` });
  }
}

// ----- spelarens beslut -----
function mediaPay(pp, moneyCost = 0) {
  const s = state.solo;
  if ((s.res.pp || 0) < pp) { toast(`DET KOSTAR ${pp} \u{2696}\u{FE0F} — DU HAR ${s.res.pp}`, 'red', 4000); return false; }
  if (moneyCost && !canAfford(moneyCost)) { toast(`DET KOSTAR ${money(moneyCost)} — DET HAR DU INTE`, 'red', 4000); return false; }
  s.res.pp -= pp;
  s.res.money -= moneyCost;
  return true;
}
function mediaChanged() {
  recomputeNation();
  renderResbar();
  renderTicker();
  if ($('#nation').classList.contains('show') && natTab === 'media') renderNationTab();
}
function channelById(id) { return state.solo?.media?.channels.find((c) => c.id === id); }

function closeChannel(id, free = false) {
  const s = state.solo, m = s.media, c = channelById(id);
  if (!c) return;
  const pl = pressLevelNow();
  const pp = free ? 0 : COSTS.close * (pl >= 3 ? 2 : 1);
  if (!free && !mediaPay(pp)) return;
  c.status = 'banned';
  m.channels = m.channels.filter((x) => x !== c);
  m.banned.unshift({ name: c.name, owner: c.owner, lean: c.lean, day: s.clock.day, hue: c.hue });
  addGriev('frihet', pl >= 3 ? 10 : pl === 2 ? 6 : 3);
  if (pl >= 2) for (const cid of Object.keys(s.rel || {})) if (!s.claims?.[cid]) relChange(cid, -Math.round(2 * shameWeight(axesOf(ideoOf(cid)).auth)));
  m.trustShock = (m.trustShock || 0) - 4;
  toast(`\u{26D4} ${c.name} STÄNGS AV REGERINGEN${pl >= 3 ? ' — FRI PRESS: FOLKET OCH OMVÄRLDEN REAGERAR' : ''}`, 'red', 8000);
  logEvent(`\u{26D4} ${c.name} STÄNGDES`, { mine: true });
  newsFor('media_ban', { kanal: c.name }, 2);
  mediaChanged();
}
function censorChannel(id, on) {
  const s = state.solo, c = channelById(id);
  if (!c) return;
  const pl = pressLevelNow();
  if (on) {
    if (pl >= 4) { toast('FRI PRESS — CENSUR ÄR INTE TILLÅTEN. ÄNDRA PRESSLAGEN FÖRST', 'red', 6000); return; }
    if (!mediaPay(COSTS.censor * (pl >= 3 ? 2 : 1))) return;
    c.status = 'censored';
    addGriev('frihet', pl >= 3 ? 6 : 3);
    toast(`\u{2702}\u{FE0F} ${c.name} CENSURERAS — STATEN GODKÄNNER ALLT INNAN DET SÄNDS`, 'red', 7000);
    newsFor('media_censor', { kanal: c.name }, 1);
  } else {
    if (pl === 0) { toast('PRESSLAGEN KRÄVER CENSUR — ÄNDRA PRESSLAGEN FÖRST', 'red', 6000); return; }
    c.status = 'on';
    addGriev('frihet', -3);
    toast(`\u{1F513} CENSUREN PÅ ${c.name} HÄVS`, 'amber', 6000);
  }
  logEvent(`${on ? '\u{2702}\u{FE0F} CENSUR PÅ' : '\u{1F513} CENSUREN HÄVDES PÅ'} ${c.name}`, { mine: true });
  mediaChanged();
}
function supportChannel(id) {
  const s = state.solo, c = channelById(id);
  if (!c) return;
  c.support = s.clock.day + 120;
  toast(`\u{1F4B0} ${c.name} FÅR STATLIGT STÖD ETT ÅR — DEN BLIR VÄNLIGARE`, 'amber', 6000);
  mediaChanged();
}
function buyChannel(id) {
  const s = state.solo, c = channelById(id);
  if (!c) return;
  const cost = Math.round(c.reach * COSTS.buyDays * moneyPerDay());
  if (!mediaPay(0, cost)) return;
  c.owner = 'state'; c.lean = 'gov'; c.trust = Math.max(10, c.trust - 15);
  addGriev('frihet', pressLevelNow() >= 3 ? 5 : 2);
  toast(`\u{1F3DB}\u{FE0F} STATEN KÖPER ${c.name} FÖR ${money(cost)}`, 'amber', 7000);
  logEvent(`\u{1F3DB}\u{FE0F} STATEN KÖPTE ${c.name}`, { mine: true });
  mediaChanged();
}
function sellChannel(id) {
  const s = state.solo, c = channelById(id);
  if (!c || c.owner !== 'state') return;
  const pay = Math.round(c.reach * COSTS.buyDays * 0.6 * moneyPerDay());
  c.owner = 'private'; c.lean = 'center';
  s.res.money += pay;
  toast(`\u{1F4B5} ${c.name} SÅLDES TILL PRIVATA ÄGARE FÖR ${money(pay)}`, 'amber', 6000);
  mediaChanged();
}
function startStateChannel(name) {
  const s = state.solo, m = mediaState();
  const cost = Math.round(COSTS.startDays * moneyPerDay());
  if (!mediaPay(COSTS.startPP, cost)) return;
  const c = stateChannel(m, name, mediaVars(), s.clock.day);
  m.channels.push(c);
  toast(`\u{1F4E1} ${c.name} BÖRJAR SÄNDA — REGERINGENS EGEN KANAL`, 'amber', 7000);
  logEvent(`\u{1F4E1} STATSKANALEN ${c.name} STARTADE`, { mine: true });
  newsFor('media_new', { kanal: c.name }, 1);
  mediaChanged();
}
function grantChannel(appId, auto = false) {
  const s = state.solo, m = s.media;
  const a = m?.apps.find((x) => x.id === appId);
  if (!a) return;
  m.apps = m.apps.filter((x) => x !== a);
  const { day, ...c } = a;
  c.founded = s.clock.day;
  if (pressLevelNow() === 0) c.status = 'censored';
  m.channels.push(c);
  toast(`\u{1F4E1} ${c.name} FÅR SÄNDA${auto ? ' — FRI PRESS KRÄVER INGET TILLSTÅND' : ''}`, 'amber', 6000);
  newsFor('media_new', { kanal: c.name }, 1);
  mediaChanged();
}
function denyChannel(appId) {
  const m = state.solo?.media;
  if (!m) return;
  const a = m.apps.find((x) => x.id === appId);
  m.apps = m.apps.filter((x) => x.id !== appId);
  if (a && pressLevelNow() >= 3) addGriev('frihet', 2);
  mediaChanged();
}
function reopenChannel(i) {
  const s = state.solo, m = s.media, b = m?.banned[i];
  if (!b) return;
  m.banned.splice(i, 1);
  const c = applicant(m, mediaVars(), s.clock.day);
  Object.assign(c, { name: b.name, owner: b.owner, lean: b.lean, hue: b.hue ?? c.hue, trust: 55, reach: 8 });
  m.channels.push(c);
  addGriev('frihet', -4);
  toast(`\u{1F513} ${c.name} FÅR SÄNDA IGEN`, 'amber', 6000);
  mediaChanged();
}
function setPs(key, val) {
  const s = state.solo, m = mediaState(), ps = m.ps;
  const pl = pressLevelNow();
  if (key === 'control') {
    const C = PS_CONTROL[val];
    if (pl > C.maxPress || pl < C.minPress) { toast(`PRESSLAGEN (${PRESS_NAMES[pl]}) TILLÅTER INTE ${C.name}`, 'red', 5000); return; }
    if (!mediaPay(COSTS.control * Math.abs(val - ps.control))) return;
    if (val > ps.control) addGriev('frihet', (val - ps.control) * (pl >= 3 ? 4 : 2));
  } else if (key === 'funding') {
    if (!mediaPay(COSTS.funding)) return;
    if (val === 'license') addGriev('skatt', 3);
  } else if (key === 'focus') {
    const f = new Set(ps.focus);
    if (f.has(val)) f.delete(val);
    else { if (f.size >= PS_FOCUS_MAX) { toast(`HÖGST ${PS_FOCUS_MAX} INRIKTNINGAR — TA BORT EN FÖRST`, 'red', 4000); return; } f.add(val); }
    if (!mediaPay(COSTS.focus)) return;
    ps.focus = [...f];
    mediaChanged();
    return;
  } else if (key === 'budget') {
    if (val < ps.budget) addGriev('valfard', (ps.budget - val) * 2);
    if (val === 0) addGriev('frihet', 4);
  }
  const was = ps[key];
  ps[key] = val;
  if (was !== val && key !== 'budget') newsFor('ps_change', {}, 2);
  if (key === 'budget' && was !== val) toast(`\u{1F4FA} ${ps.name}: BUDGET ${PS_BUDGETS[val].name}`, 'amber', 5000);
  mediaChanged();
}

// ----- händelserna: {kanal}, {ps} och kanal/nykanal/fortroende i valen -----
function mediaEventVars() {
  const m = state.solo?.media;
  if (!m) return { kanal: 'kanalen', ps: 'public service' };
  const gov = mediaGov();
  const list = activeChannels(m);
  const crit = list.filter((c) => mediaStance(c, gov) <= -20).sort((a, b) => b.reach - a.reach);
  const c = crit[0] || [...list].sort((a, b) => b.reach - a.reach)[0];
  return { kanal: c ? c.name : 'kanalen', kanalId: c?.id || null, ps: m.ps.name };
}
function mediaCtx() {
  const sum = mediaSum();
  const m = state.solo?.media;
  if (!sum || !m) return { ps: { budget: 0, control: 1, reach: 0, trust: 50 }, channels: 0, critical: 0, friendly: 0, stateShare: 0, censored: 0, banned: 0, trust: 50, climate: 0, pressLevel: pressLevelNow() };
  return {
    ps: { budget: m.ps.budget, control: m.ps.control, reach: sum.psReach, trust: sum.psTrust },
    channels: sum.channels, critical: sum.critical, friendly: sum.friendly, stateShare: sum.stateShare,
    censored: sum.censored, banned: sum.banned, trust: sum.trust, climate: sum.climate, pressLevel: sum.pressLevel,
  };
}
function applyMediaChoice(ch) {
  const m = state.solo?.media;
  if (!m) return;
  const id = ch.vars?.kanalId;
  if (ch.kanal && id && channelById(id)) {
    if (ch.kanal === 'stang') closeChannel(id, true);
    else if (ch.kanal === 'censur') { const c = channelById(id); if (c) { c.status = 'censored'; addGriev('frihet', 3); } }
    else if (ch.kanal === 'fri') {
      // häv censuren — på {kanal} om den är censurerad, annars på den största censurerade kanalen
      const c = channelById(id)?.status === 'censored' ? channelById(id) : [...m.channels].filter((x) => x.status === 'censored').sort((x, y) => y.reach - x.reach)[0];
      if (c && pressLevelNow() > 0) c.status = 'on';
    }
    else if (ch.kanal === 'stod') { const c = channelById(id); if (c) c.support = state.solo.clock.day + 120; }
    else if (ch.kanal === 'kop') { const c = channelById(id); if (c) { c.owner = 'state'; c.lean = 'gov'; c.trust = Math.max(10, c.trust - 15); } }
  }
  if (ch.nykanal) {
    const a = applicant(m, mediaVars(), state.solo.clock.day);
    if (pressLevelNow() === 0) a.status = 'censored';
    m.channels.push(a);
    toast(`\u{1F4E1} ${a.name} BÖRJAR SÄNDA`, 'amber', 6000);
  }
  if (ch.fortroende) m.trustShock = Math.max(-40, Math.min(40, (m.trustShock || 0) + ch.fortroende));
}
function mediaEffectBits(ch) {
  const bits = [];
  const K = { stang: '\u{26D4} KANALEN STÄNGS', censur: '\u{2702}\u{FE0F} KANALEN CENSURERAS', fri: '\u{1F513} CENSUREN HÄVS', stod: '\u{1F4B0} KANALEN FÅR STÖD', kop: '\u{1F3DB}\u{FE0F} STATEN KÖPER KANALEN' };
  if (ch.kanal) bits.push(`<span class="ec">${K[ch.kanal]}${ch.vars?.kanal ? ' (' + escHtml(String(ch.vars.kanal).toUpperCase()) + ')' : ''}</span>`);
  if (ch.nykanal) bits.push('<span class="ep">\u{1F4E1} EN NY KANAL FÅR SÄNDA</span>');
  if (ch.fortroende) bits.push(`<span class="${ch.fortroende > 0 ? 'ep' : 'en'}">${ch.fortroende > 0 ? '+' : ''}${ch.fortroende} FÖRTROENDE FÖR MEDIERNA</span>`);
  return bits;
}

// ---------- SOCIALA MEDIER (social.js, social-ui.js, fliken SOCIALA) ----------
// state.solo.social skapas ur landets statistik (internet, ålder, demokrati, pressfrihet) första gången den
// behövs. Allt räknas mot startläget. Källan `social` i computeStats, statistiken via S.fx (glider i
// tickSocial) och gruppen SOCIALA MEDIER (applySocialSummary). Flödet reagerar på varje nyhet (newsFor).
let socInd = null, socIndDay = -99;
function socialCtx(fresh = false) {
  const s = state.solo;
  const day = s?.clock?.day || 0;
  // statistiken läses högst var femte dag — myIndicators frågar själv efter det sociala läget
  if ((fresh || !socInd || day - socIndDay >= 5) && !socialCtx.busy && hasIndicatorData() && s?.stats) {
    socialCtx.busy = true;
    try { socInd = myIndicators() || socInd; socIndDay = day; } finally { socialCtx.busy = false; }
  }
  const ind = socInd || {};
  const owned = Object.keys(s?.claims || {});
  if (!owned.length && s?.home) owned.push(s.home);
  const cities = owned.flatMap((cid) => (state.cities[cid] || []).map((x) => x.n)).filter(Boolean).slice(0, 40);
  const cap = (state.cities[s?.home] || []).find((x) => x.c)?.n || cities[0] || realmName();
  const last = lastLawChange();
  const ax = s?.nation ? axesOf(s.nation) : { econ: 0, auth: 40 };
  return {
    day, seed: (s?.home || '') + ':' + (s?.saveId || ''), rike: realmName(), cities, huvudstad: cap, ledare: s?.leader?.n || 'ledaren',
    land: () => {
      const f = globe.countries.filter((c) => !s?.claims?.[c.id] && c.id !== s?.home);
      return f.length ? f[Math.floor(Math.random() * f.length)].name : 'grannlandet';
    },
    demo: ind.demo ?? 5, auth: ax.auth ?? 40, econ: ax.econ ?? 0, ideo: s?.nation?.ideology, approval: s?.stats?.approval?.total || 0,
    griev: grievTotal(s?.griev), atWar: Object.values(s?.wars || {}).some((w) => w.status === 'ready') || !!state.battle,
    internet: ind.internet ?? 60, medianAge: ind.medianage ?? 32, pop: ind.pop || (state.facts[s?.home]?.p || 1000) * 1000,
    gini: ind.gini ?? 34, pressfree: ind.pressfree ?? 50, moneyPerDay: s?.res ? moneyPerDay() : 10,
    cabinet: Object.entries(s?.nation?.cabinet || {}).filter(([, m]) => m?.n).map(([p, m]) => ({ n: m.n, first: m.first, post: p, sv: POSTS[p]?.sv || 'minister', age: m.age ?? 45, cha: m.cha ?? 50 })),
    lastLaw: last ? { lag: LAW_SV[last.cat] || last.cat, val: lawOption(last.cat, last.to)?.name || last.to } : null,
    feeds: s?.nation?.laws?.feeds || null,   // V5.31 ALGORITMLAGEN (FEED_SOCIAL i laws511/part25.js)
  };
}
function socialStateMain() {
  const s = state.solo;
  if (!s?.nation || !s.home) return null;
  if (!s.social) {
    if (!hasIndicatorData() || !s.stats) return null;
    s.social = initSocial(socialCtx(true));
  } else if (!s.social.m || !s.social.feed) s.social = cleanSocial(s.social, socialCtx(true));
  return bindSocial(s.social);
}
function socialSum() {
  const S = socialStateMain();
  return S ? socialSummary(S, socialCtx()) : null;
}
function socialSourceMods() {
  const S = state.solo?.social;
  if (!S?.m) return {};
  const ctx = socialCtx();
  return socialMods(S, socialSummary(S, ctx), ctx);
}
function applySocialFx(out) {
  const fx = state.solo?.social?.fx;
  if (!fx) return;
  for (const [k, v] of Object.entries(fx)) {
    if (!Number.isFinite(out[k]) || !v) continue;
    const d = IND[k];
    out[k] = Math.max(d?.min ?? (k === 'pressfree' ? 0 : -1e9), Math.min(d?.max ?? (k === 'pressfree' ? 100 : 1e9), out[k] + v));
  }
}
function applySocialSummary(out) {
  const S = state.solo?.social;
  if (!S?.m) return;
  const ctx = socialCtx(), sm = socialSummary(S, ctx);
  out._soc = true;
  Object.assign(out, { socusers: sm.users, screentime: sm.screen, polarization: sm.pol, disinfo: sm.desinfo, onlinemood: Math.round(sm.shown),
    govfollowers: sm.followers, vpnuse: sm.vpn, netfree: sm.netfree });
}
function socialEvCtx() {
  const S = state.solo?.social;
  return S?.m ? socialEventCtx(S, socialSummary(S, socialCtx())) : null;
}
function tickSocial() {
  const s = state.solo;
  const S = socialStateMain();
  if (!S) return;
  const ctx = socialCtx();
  const r = tickSocialDay(S, ctx);
  for (const m of r.msgs) toast(m.t, m.cls, 6000);
  for (const n of r.news) newsFor(n.topic, n.vars || {});
  s.res.money -= Math.round(socialCostPct(S) / 100 * moneyPerDay());
  // statistiken glider mot nätets läge (ungefär en månad)
  const tg = socialIndTargets(S, socialSummary(S, ctx), ctx);
  for (const [k, v] of Object.entries(tg)) S.fx[k] = (S.fx[k] || 0) + (v - (S.fx[k] || 0)) * 0.035;
  if ($('#nation').classList.contains('show') && natTab === 'sociala' && s.clock.day % 3 === 0) renderNationTab();
}
// ett beslut i fliken: betala, missnöje, relationer, notis och nyhet
function socialDo(res) {
  const s = state.solo;
  if (!res) return false;
  if (!res.ok) { if (res.err) toast(res.err, 'red', 4500); return false; }
  socialCommit(res);
  return true;
}
function socialCommit(res) {
  const s = state.solo;
  s.res.pp = Math.max(0, (s.res.pp || 0) - (res.pp || 0));
  s.res.money -= res.money || 0;
  for (const [k, n] of res.griev || []) if (n) addGriev(k, n);
  if (res.rel) worldRelChange(res.rel);
  if (res.ideoCost) s.extra.ideopower = (s.extra.ideopower || 0) - 2 * res.ideoCost;
  if (res.msg) { toast(res.msg, res.cls || 'amber', 7000); logEvent(res.msg, { mine: true }); }
  if (res.news?.topic) newsFor(res.news.topic, res.news.vars || {}, 1);
  recomputeNation();
  renderResbar();
  if ($('#nation').classList.contains('show') && natTab === 'sociala') renderNationTab();
}
// först kontrollera ⚖️ och pengar, sedan göra ändringen (social.js ändrar direkt när ok)
function socialAct(fn, needPP = 0, needMoney = 0) {
  const s = state.solo;
  if ((s.res.pp || 0) < needPP) { toast(`DET KOSTAR ${needPP} \u{2696}\u{FE0F} — DU HAR ${s.res.pp}`, 'red', 4000); return false; }
  if (needMoney && !canAfford(needMoney)) { toast(`DET KOSTAR ${money(needMoney)} — DET HAR DU INTE`, 'red', 4000); return false; }
  return socialDo(fn());
}
const socialActions = {
  tool: (id, lvl) => {
    const S = socialStateMain(), ctx = socialCtx();
    const T = SOCIAL_TOOLS[id];
    if (!S || !T) return false;
    const pp = toolPPMain(id, ctx) * Math.abs(lvl - (S.tools[id] || 0));
    const mon = id === 'riksapp' && lvl > (S.tools[id] || 0) ? Math.round((T.startDays || 40) * ctx.moneyPerDay) : 0;
    return socialAct(() => socialSetTool(S, id, lvl, ctx), pp, mon);
  },
  tone: (i) => { const S = socialStateMain(); return S && socialAct(() => socialSetTone(S, i, socialCtx()), 4); },
  block: (id, on) => { const S = socialStateMain(); return S && socialAct(() => blockPlatform(S, id, on, socialCtx()), on ? 20 : 6); },
  shutdown: () => { const S = socialStateMain(); return S && socialAct(() => shutdownInternet(S, socialCtx()), 30); },
  campaign: (id) => { const S = socialStateMain(), ctx = socialCtx(); return S && socialAct(() => startCampaign(S, id, ctx), 8, Math.round(6 * ctx.moneyPerDay)); },
  post: () => { const S = socialStateMain(); return S && socialAct(() => govPost(S, socialCtx()), 2); },
  reply: (style) => { const S = socialStateMain(); return S && socialAct(() => govReply(S, socialCtx(), style), 1); },
  deal: (id) => {
    const S = socialStateMain(), ctx = socialCtx();
    const i = S?.infl.find((x) => x.id === id);
    if (!i) return false;
    const cost = Math.round(ctx.moneyPerDay * (1.5 + (i.f || 0) / Math.max(1, ctx.pop) * 100 * 0.8));
    return socialAct(() => dealInfluencer(S, id, ctx), 0, cost);
  },
  ban: (id, on) => { const S = socialStateMain(); return S && socialAct(() => banInfluencer(S, id, on, socialCtx()), on ? 10 : 4); },
};
function toolPPMain(id, ctx) {
  const T = SOCIAL_TOOLS[id];
  const auth = ctx.auth ?? 40;
  const f = T.auth ? 0.5 + (100 - auth) / 100 : T.good ? 0.6 + auth / 100 : 1;
  return Math.max(1, Math.round(T.pp * f));
}
function socialUiApi() {
  const S = socialStateMain();
  const ctx = socialCtx(true);
  const sum = S ? socialSummary(S, ctx) : null;
  return {
    S, sum, ctx, mods: S ? socialMods(S, sum, ctx) : {}, costPerDay: S ? Math.round(socialCostPct(S) / 100 * moneyPerDay()) : 0,
    money, people: (n) => people((n || 0) / PEOPLE_PER_MAN), deltaHtml, setPreview, toast, esc: escHtml, act: socialActions,
  };
}

// ----- fliken MEDIA -----
function renderMediaTab(body) {
  const s = state.solo;
  const m = mediaState();
  body.innerHTML = '';
  if (!m) return;
  const gov = mediaGov();
  const sum = mediaSummary(m, gov);
  const pl = gov.pressLevel;
  const pressOpt = LAWS.press?.options.find((o) => o.id === s.nation.laws.press);
  const bar = (v, col) => `<span class="mbar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${col}"></i></span>`;
  const climCol = sum.climate >= 25 ? '#4ae37a' : sum.climate <= -15 ? 'var(--red)' : 'var(--amber)';
  // ▸ MEDIEKLIMATET
  const g0 = document.createElement('div');
  g0.className = 'natgroup';
  g0.innerHTML = `<div class="gtitle">▸ MEDIEKLIMATET</div>
    <div class="mgrid">
      <div>PRESSLAGEN<b>${escHtml((pressOpt?.name || '').toUpperCase())} — ${PRESS_NAMES[pl]}</b></div>
      <div>RÄCKVIDD<b>${sum.reach} % AV FOLKET</b>${bar(sum.reach, 'var(--holo)')}</div>
      <div>FÖRTROENDE FÖR MEDIERNA<b>${sum.trust} %</b>${bar(sum.trust, sum.trust >= 50 ? '#4ae37a' : 'var(--amber)')}</div>
      <div>MEDIERNA OM REGERINGEN<b style="color:${climCol}">${sum.climate > 0 ? '+' : ''}${sum.climate} ${sum.climate >= 25 ? 'VÄNLIGA' : sum.climate <= -15 ? 'KRITISKA' : 'BLANDADE'}</b>${bar(50 + sum.climate / 2, climCol)}</div>
      <div>GRANSKANDE / VÄNLIGA<b>${sum.critical} % / ${sum.friendly} %</b></div>
      <div>STATENS ANDEL<b>${sum.stateShare} %</b>${bar(sum.stateShare, 'var(--amber)')}</div>
      <div>KANALER<b>${sum.channels}${sum.censored ? ` (${sum.censored} CENSURERADE)` : ''}${sum.banned ? ` • ${sum.banned} STÄNGDA` : ''}</b></div>
      <div>KOSTNAD<b>${money(mediaCostPerDay())} / DAG</b></div>
    </div>
    <div class="ftext">MEDIERNA GER LANDET: ${deltaHtml(mediaSourceMods()) || 'INGENTING ÄN'}</div>`;
  body.appendChild(g0);

  // ▸ PUBLIC SERVICE
  const ps = m.ps;
  const g1 = document.createElement('div');
  g1.className = 'natgroup';
  g1.innerHTML = `<div class="gtitle">▸ PUBLIC SERVICE</div>
    <div class="psname"><span class="mlogo" style="--h:205">${escHtml(channelInitials(ps.name))}</span><b>${escHtml(ps.name)}</b>
      <small>${ps.budget ? `RÄCKVIDD ${sum.psReach} % • FÖRTROENDE ${sum.psTrust} % • ${TONES[psTone(ps, gov)].name}` : 'NEDLAGT'}</small></div>`;
  const nameBtn = document.createElement('button');
  nameBtn.className = 'lawopt';
  nameBtn.textContent = '\u{270F}\u{FE0F} BYT NAMN';
  nameBtn.addEventListener('click', () => {
    const n = window.prompt('PUBLIC SERVICE-BOLAGETS NYA NAMN', ps.name);
    const clean = String(n || '').replace(/[<>"&]/g, '').trim().toUpperCase().slice(0, 28);
    if (clean.length >= 2) { ps.name = clean; logEvent(`\u{1F4FA} PUBLIC SERVICE HETER NU ${clean}`, { mine: true }); mediaChanged(); }
  });
  g1.querySelector('.psname').appendChild(nameBtn);
  const row = (title, items) => {
    const r = document.createElement('div');
    r.className = 'mrow';
    r.innerHTML = `<span class="mlab">${title}</span>`;
    const box = document.createElement('div');
    box.className = 'mopts';
    for (const it of items) box.appendChild(it);
    r.appendChild(box);
    g1.appendChild(r);
  };
  const opt = (label, on, dis, hover, click) => {
    const b = document.createElement('button');
    b.className = 'lawopt' + (on ? ' cur' : '');
    b.innerHTML = label;
    if (dis) { b.disabled = true; b.title = dis; }
    b.addEventListener('mouseenter', () => setPreview(dis ? `<span class="dn">\u{1F512} ${dis}</span>` : hover));
    b.addEventListener('mouseleave', () => setPreview());
    b.addEventListener('click', click);
    return b;
  };
  const inc = moneyPerDay();
  row('BUDGET', PS_BUDGETS.map((B, i) => opt(B.name, ps.budget === i, null,
    `<span class="dc">${B.name} — ${money(Math.round(B.drift * (PS_FUNDING[ps.funding]?.drift ?? 1) / 100 * inc))} / DAG</span> &nbsp; RÄCKVIDD ~${B.reach} %${i === 0 ? ' — LANDSBYGDEN TAPPAR SINA NYHETER' : ''}`,
    () => setPs('budget', i))));
  row('FRIHET FRÅN REGERINGEN', PS_CONTROL.map((C, i) => opt(`${C.icon} ${C.name}`, ps.control === i,
    pl > C.maxPress || pl < C.minPress ? `PRESSLAGEN (${PRESS_NAMES[pl]}) TILLÅTER INTE ${C.name}` : null,
    `<span class="dc">${C.name} — ${COSTS.control * Math.abs(i - ps.control)} \u{2696}\u{FE0F}</span> &nbsp; ${deltaHtml(C.mods)}<span class="lawdesc">${C.desc}</span>`,
    () => i !== ps.control && setPs('control', i))));
  row('FINANSIERING', Object.entries(PS_FUNDING).map(([k, F]) => opt(`${F.icon} ${F.name}`, ps.funding === k, null,
    `<span class="dc">${F.name} — ${COSTS.funding} \u{2696}\u{FE0F}</span> &nbsp; ${deltaHtml(F.mods)}<span class="lawdesc">${F.desc}</span>`,
    () => k !== ps.funding && setPs('funding', k))));
  row(`INNEHÅLL (HÖGST ${PS_FOCUS_MAX})`, Object.entries(PS_FOCUS).map(([k, F]) => opt(`${F.icon} ${F.name}`, ps.focus.includes(k), null,
    `<span class="dc">${F.name} — ${COSTS.focus} \u{2696}\u{FE0F}</span> &nbsp; ${deltaHtml(ps.control >= 2 && F.govMods ? F.govMods : F.mods)}`,
    () => setPs('focus', k))));
  body.appendChild(g1);

  // ▸ NYHETSKANALERNA
  const g2 = document.createElement('div');
  g2.className = 'natgroup';
  g2.innerHTML = `<div class="gtitle">▸ NYHETSKANALERNA</div>`;
  const list = document.createElement('div');
  list.className = 'mchans';
  for (const c of [...activeChannels(m)].sort((a, b) => b.reach - a.reach)) {
    const st = mediaStance(c, gov), tone = channelTone(c, gov);
    const card = document.createElement('div');
    card.className = 'mchan' + (c.status === 'censored' ? ' cens' : '');
    card.innerHTML = `<span class="mlogo" style="--h:${c.hue}">${escHtml(channelInitials(c.name))}</span>
      <div class="mci"><b>${escHtml(c.name)}</b>
        <small>${OWNERS[c.owner]?.icon || ''} ${OWNERS[c.owner]?.name || ''} • <span style="color:${LEANS[c.lean]?.color}">${LEANS[c.lean]?.name || ''}</span>${c.status === 'censored' ? ' • <span style="color:var(--red)">\u{2702}\u{FE0F} CENSURERAD</span>' : ''}${c.support > s.clock.day ? ' • \u{1F4B0} STÖD' : ''}</small>
        <small>RÄCKVIDD ${c.reach} % • FÖRTROENDE ${Math.round(channelTrust(c))} % • <span style="color:${TONES[tone].color}">${TONES[tone].name} (${st > 0 ? '+' : ''}${st})</span></small></div>`;
    const acts = document.createElement('div');
    acts.className = 'macts';
    const act = (label, title, fn, dis) => {
      const b = document.createElement('button');
      b.className = 'lawopt';
      b.innerHTML = label;
      b.title = title;
      if (dis) b.disabled = true;
      b.addEventListener('mouseenter', () => setPreview(`<span class="dc">${title}</span>`));
      b.addEventListener('mouseleave', () => setPreview());
      b.addEventListener('click', fn);
      acts.appendChild(b);
    };
    if (c.owner !== 'state') {
      if (c.support <= s.clock.day) act('\u{1F4B0} STÖD', `STATLIGT STÖD ETT ÅR — ${money(Math.round(COSTS.support / 100 * inc))} / DAG. KANALEN BLIR VÄNLIGARE`, () => supportChannel(c.id));
      if (c.status === 'censored') act('\u{1F513} HÄV CENSUR', 'KANALEN FÅR SÄNDA FRITT IGEN', () => censorChannel(c.id, false), pl === 0);
      else act('\u{2702}\u{FE0F} CENSURERA', `${COSTS.censor * (pl >= 3 ? 2 : 1)} \u{2696}\u{FE0F} — STATEN GRANSKAR ALLT INNAN DET SÄNDS. FRIHET OCH FÖRTROENDE SJUNKER`, () => censorChannel(c.id, true), pl >= 4);
      act('\u{1F3DB}\u{FE0F} KÖP UPP', `STATEN KÖPER KANALEN FÖR ${money(Math.round(c.reach * COSTS.buyDays * inc))}`, () => buyChannel(c.id));
    } else {
      act('\u{1F4B5} SÄLJ', `SÄLJ KANALEN TILL PRIVATA ÄGARE FÖR ${money(Math.round(c.reach * COSTS.buyDays * 0.6 * inc))}`, () => sellChannel(c.id));
    }
    act('\u{26D4} STÄNG', `${COSTS.close * (pl >= 3 ? 2 : 1)} \u{2696}\u{FE0F} — KANALEN STÄNGS FÖR GOTT.${pl >= 2 ? ' FOLKET OCH OMVÄRLDEN REAGERAR' : ''}`, () => {
      if (card.dataset.armed !== '1') { card.dataset.armed = '1'; toast(`TRYCK IGEN FÖR ATT STÄNGA ${c.name}`, 'red', 3000); return; }
      closeChannel(c.id);
    });
    card.appendChild(acts);
    list.appendChild(card);
  }
  if (!list.children.length) list.innerHTML = '<div class="ftext">INGA NYHETSKANALER SÄNDER I LANDET.</div>';
  g2.appendChild(list);
  // ansökningar och nya statskanaler
  for (const a of m.apps) {
    const r = document.createElement('div');
    r.className = 'mapp';
    r.innerHTML = `\u{2709}\u{FE0F} <b>${escHtml(a.name)}</b> (${OWNERS[a.owner]?.name || ''}, ${LEANS[a.lean]?.name || ''}) SÖKER SÄNDNINGSTILLSTÅND `;
    const yes = document.createElement('button'); yes.className = 'lawopt'; yes.textContent = '\u{2705} BEVILJA';
    yes.addEventListener('click', () => grantChannel(a.id));
    const no = document.createElement('button'); no.className = 'lawopt'; no.textContent = '\u{274C} NEKA';
    no.addEventListener('click', () => denyChannel(a.id));
    r.append(yes, no);
    g2.appendChild(r);
  }
  const start = document.createElement('button');
  start.className = 'lawopt';
  start.innerHTML = `\u{1F4E1} STARTA EN STATSKANAL — ${COSTS.startPP} \u{2696}\u{FE0F} + ${money(Math.round(COSTS.startDays * inc))}`;
  start.addEventListener('click', () => {
    const n = window.prompt('VAD SKA STATSKANALEN HETA?', `${realmName().toUpperCase()} NYHETER`);
    if (n != null) startStateChannel(String(n).replace(/[<>"&]/g, '').trim() || null);
  });
  g2.appendChild(start);
  if (m.banned.length) {
    const b = document.createElement('div');
    b.className = 'ftext';
    b.innerHTML = `\u{26D4} STÄNGDA: `;
    m.banned.slice(0, 8).forEach((x, i) => {
      const btn = document.createElement('button');
      btn.className = 'lawopt';
      btn.textContent = `${x.name} (DAG ${x.day}) — \u{1F513} ÖPPNA`;
      btn.disabled = pl === 0;
      btn.addEventListener('click', () => reopenChannel(i));
      b.appendChild(btn);
    });
    g2.appendChild(b);
  }
  body.appendChild(g2);

  // ▸ NYHETSFLÖDET
  const g3 = document.createElement('div');
  g3.className = 'natgroup';
  const items = (s.news || []).slice(0, 30);
  g3.innerHTML = `<div class="gtitle">▸ NYHETSFLÖDET</div>`
    + (items.length ? items.map((x) => `<div class="mnews"><span class="d">DAG ${x.d}</span><span class="nk" style="--h:${x.hue}">${escHtml(x.ch)}</span><span class="nt ${x.tone}">${escHtml(x.t)}</span></div>`).join('')
      : '<div class="ftext">INGA NYHETER ÄN — DE KOMMER NÄR NÅGOT HÄNDER.</div>');
  const tg = document.createElement('button');
  tg.className = 'lawopt';
  tg.textContent = localStorage.getItem('imperium.ticker') === 'off' ? '\u{1F4FA} VISA NYHETSBANDET' : '\u{1F4FA} DÖLJ NYHETSBANDET';
  tg.addEventListener('click', () => { toggleTicker(); renderNationTab(); });
  g3.appendChild(tg);
  body.appendChild(g3);
}
function toggleTicker() {
  try {
    const off = localStorage.getItem('imperium.ticker') === 'off';
    localStorage.setItem('imperium.ticker', off ? 'on' : 'off');
  } catch { /* privat läge */ }
  const el = $('#newsticker');
  if (el) el.dataset.sig = '';
  renderTicker();
}

// ---------- V5.13: BANKEN — statsskulden betalas av varje månad ----------
// Skulden är pengar (state.solo.bank.debt i 💰) och visas i % av BNP. BNP i
// spelets pengar = fyra spelår av rikets grundinkomst (ungefär verklig skala för
// ett rikt land: Sverige ~690 MDR $). Banken sätter betyget (bank.js) och därmed
// ränta, längsta plan och hur mycket mer den lånar ut.
const fmtNum = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

function bankY() {
  let daily = 10;
  for (const { cid, share } of myRealmParts()) daily += countryIncomeOf(state.facts[cid]?.p, cid) * share;
  return 4 * 120 * daily;
}

function bankState() {
  const s = state.solo;
  if (s.bank) return s.bank;
  // startskulden = rikets verkliga statsskuld (Världsbanken/IMF) i procent av BNP
  const plain = hasIndicatorData() ? realmIndicators(myRealmParts(), null, {}, baselineTotalsOf, null, true) : null;
  const pct = Number.isFinite(plain?.debt) ? plain.debt : 50;
  s.bank = { debt: Math.round(pct / 100 * bankY()), plan: null, months: 0, missed: 0, defaultUntil: 0, crisis: 0, log: [], start: pct };
  const R = bankRating();
  s.bank.plan = Math.min(DEFAULT_PLAN, RATINGS[R.idx].term);
  s.bank.months = s.bank.plan * MONTHS_PER_YEAR;
  return s.bank;
}

const debtPct = () => 100 * (state.solo.bank?.debt || 0) / Math.max(1, bankY());

// skuldbromsen (lagen Debt brake): de två stramaste valen ger banken förtroende, det sista tar bort det
function brakeNotch() {
  const opts = LAWS.debt_brake?.options;
  const cur = state.solo?.nation?.laws?.debt_brake;
  if (!opts || !cur) return 0;
  const i = opts.findIndex((o) => o.id === cur);
  return i >= 0 && i <= 1 ? 1 : i === opts.length - 1 ? -1 : 0;
}

function bankRating() {
  const s = state.solo;
  const st = s.stats || {};
  return ratingOf({
    // V5.16: underskottet i statskassan är också skuld
    pct: 100 * ((s.bank?.debt || 0) + Math.max(0, -(s.res?.money || 0))) / Math.max(1, bankY()),
    tier: WEALTH_TIER[s.home] || 1,
    stability: st.stability?.total, unrest: st.unrest?.total, corruption: st.corruption?.total,
    missed: s.bank?.missed || 0,
    defaulted: (s.bank?.defaultUntil || 0) > (s.clock?.day || 0),
    atWar: Object.values(s.wars || {}).some((w) => w.status === 'ready') || !!state.battle,
    brake: brakeNotch(),
  });
}

// det banken kräver nästa månad: { pay, interest, rate }
function bankBill() {
  const b = state.solo.bank;
  const R = RATINGS[bankRating().idx];
  const months = Math.min(b.months > 0 ? b.months : b.plan * MONTHS_PER_YEAR, R.term * MONTHS_PER_YEAR);
  const pay = b.debt > 0 ? Math.max(1, Math.round(annuity(b.debt, R.rate, months))) : 0;
  return { pay, interest: b.debt * R.rate / 100 / MONTHS_PER_YEAR, rate: R.rate, months };
}

// statistiken: Statsskuld och Räntekostnader är bankens verkliga siffror
function applyBankToIndicators(out) {
  const s = state.solo;
  if (!out || !s?.bank) return out;
  out.debt = debtPct();
  const R = RATINGS[bankRating().idx];
  out.interestpay = Math.min(100, 100 * (s.bank.debt * R.rate / 100) / Math.max(1, bankY() / 4));
  return out;
}

// ---------- V5.24: SKULDEN KOMMER AV UNDERSKOTT ----------
// Budgetens saldo = hur mycket statskassan ändras på en dag av det löpande (inkomster, drift,
// myndigheter, medier, avtal, sanktioner, räntan på underskottet …), utan bankens avbetalning
// och utan det spelaren köper. s.fisc = { bal (💰 per dag, ett månadssnitt), n (dagar) }.
let bankPaidToday = 0;
function noteFiscalDay(money0) {
  const s = state.solo;
  const net = (s.res.money - money0) + bankPaidToday;
  bankPaidToday = 0;
  if (!Number.isFinite(net)) return;
  const f = (s.fisc ||= { bal: net, n: 0 });
  f.n = Math.min(30, (f.n || 0) + 1);
  f.bal = Math.round((f.bal + (net - f.bal) / f.n) * 100) / 100;
}
// budgetens saldo delat med statens dagsinkomst (+ = överskott), och i % av BNP per spelår (bank.js: balPctOf)
function fiscalShare() {
  const f = state.solo?.fisc;
  return f?.n ? f.bal / Math.max(10, moneyPerDay()) : 0;
}
function fiscalBalPct() {
  const f = state.solo?.fisc;
  return f?.n ? balPctOf(f.bal, moneyPerDay()) : 0;
}
// skuldens flöde just nu (bank.js: debtFlow) — % av BNP per spelår, + = skulden växer
function debtFlowNow() {
  const s = state.solo;
  return debtFlow({
    policy: (s.debtPolicy || 0) / 10, balPct: fiscalBalPct(), known: !!s.fisc?.n,
    overdraft: (s.res?.money || 0) < 0,
    econ: { tier: s.nation?.research?.economy || 0, gdp: s.stats?.gdp?.total || 0, income: s.stats?.income?.total || 0 },
  });
}
// testkrokar
state.debug.v524 = {
  calm: () => researchCalm(state.solo?.nation?.research), fx: () => researchIndFx(state.solo?.nation?.research),
  fisc: () => state.solo?.fisc, balPct: () => fiscalBalPct(), flow: () => debtFlowNow(), tickBank: () => tickBank(),
  relief: (b, t) => researchRelief(b, t),
  setResearch: (b, L) => { state.solo.nation.research[b] = L; recomputeNation(); },
};

function tickBank() {
  const s = state.solo;
  if (!s?.nation || !hasIndicatorData()) return;
  const b = bankState();
  if (b.crisis > 0) b.crisis--;
  if (s.clock.day % BANK_MONTH !== 0) return;
  const Y = bankY();
  // V5.16: underskottet i statskassan får inte växa förbi bankens kredit — gör det
  // det räknas månaden som en missad betalning (tre i rad = statsbankrutt). Har
  // staten en skuld att betala av räknas missen i stället vid avbetalningen nedan.
  if (s.res.money < 0 && s.res.money < -creditLine() && !(b.debt >= 1)) {
    b.missed = (b.missed || 0) + 1;
    toast(`\u{1F6A8} UNDERSKOTTET ÄR STÖRRE ÄN BANKENS KREDIT — ${b.missed}/${MISS_LIMIT} MISSADE BETALNINGAR`, 'red', 9000);
    logEvent(`\u{1F6A8} UNDERSKOTT ÖVER KREDITEN: ${money(-s.res.money)} (KREDIT ${money(creditLine())})`, { mine: true });
    if (b.missed >= MISS_LIMIT) { stateBankrupt(); return; }
  }
  // din politik: lagarnas skuldeffekt blir ett underskott (eller överskott) som
  // sprids ut över tio spelår — generösa pensioner måste lånas till varje månad.
  // V5.24: men bara i underskott — med överskott täcks lagarna och skulden betalas av (bank.js: debtFlow)
  const flow = debtFlowNow().pct / MONTHS_PER_YEAR / 100 * Y;
  const wasZero = !(b.debt > 0);
  b.debt = Math.max(0, b.debt + flow);
  if (b.debt < 1) { b.debt = 0; return; }
  if (wasZero) { b.plan = Math.min(DEFAULT_PLAN, RATINGS[bankRating().idx].term); b.months = b.plan * MONTHS_PER_YEAR; }
  const R = RATINGS[bankRating().idx];
  if (!(b.months > 0)) {   // planen är slut men skulden finns kvar — banken lägger en ny
    b.plan = Math.min(DEFAULT_PLAN, R.term);
    b.months = b.plan * MONTHS_PER_YEAR;
    toast(`\u{1F3E6} BANKEN LÄGGER EN NY AVBETALNINGSPLAN PÅ ${b.plan} ÅR`, 'amber', 6000);
  }
  if (b.months > R.term * MONTHS_PER_YEAR) {
    b.months = R.term * MONTHS_PER_YEAR;
    b.plan = R.term;
    toast(`\u{1F3E6} BANKEN KORTAR PLANEN TILL ${R.term} ÅR — BETYGET ÄR NU ${R.id}`, 'red', 7000);
  }
  const { pay, interest } = bankBill();
  const before = debtPct();
  if (canAfford(pay)) {   // V5.16: betalas på kredit om kassan inte räcker
    s.res.money -= pay;
    bankPaidToday += pay;   // V5.24: avbetalningen är inte en del av budgetens saldo
    b.debt = Math.max(0, b.debt + interest - pay);
    b.missed = 0;
    b.log.unshift({ day: s.clock.day, pay, paid: pay, pct: debtPct() });
    toast(`\u{1F3E6} AVBETALNING ${money(pay)} — STATSSKULDEN ${fmtInd('debt', debtPct())}`, '', 4000);
  } else {
    // pengarna räcker inte: allt som finns går till banken, resten läggs på skulden med straffavgift
    const paid = Math.max(0, Math.floor(spendable()));
    s.res.money -= paid;
    bankPaidToday += paid;
    b.debt = b.debt + interest - paid + (pay - paid) * 0.1;
    b.missed = (b.missed || 0) + 1;
    b.log.unshift({ day: s.clock.day, pay, paid, pct: debtPct() });
    toast(`\u{1F6A8} STATSKASSAN RÄCKTE INTE TILL BANKEN — ${b.missed}/${MISS_LIMIT} MISSADE BETALNINGAR`, 'red', 9000);
    logEvent(`\u{1F6A8} MISSAD AVBETALNING: BETALADE ${money(paid)} AV ${money(pay)}`, { mine: true });
    if (b.missed >= MISS_LIMIT) stateBankrupt();
  }
  b.log.length = Math.min(b.log.length, 8);
  b.months--;
  if (b.debt < 1) {
    b.debt = 0;
    toast(`\u{1F389} STATSSKULDEN ÄR AVBETALD! (VAR ${fmtInd('debt', before)})`, 'amber', 10000);
    logEvent('\u{1F389} STATSSKULDEN ÄR AVBETALD', { mine: true });
    globe.addFireworks(capitalLL(s.home), 7000);
  }
  renderResbar();
}

// tre missade månader i rad: staten går i konkurs
function stateBankrupt() {
  const s = state.solo;
  const b = s.bank;
  // V5.16: underskottet i statskassan räknas in — långivarna får nöja sig med hälften av allt
  if (s.res.money < 0) { b.debt += -s.res.money; s.res.money = 0; }
  b.debt = Math.round(b.debt * 0.5);
  b.missed = 0;
  b.defaultUntil = s.clock.day + DEFAULT_DAYS;
  b.crisis = CRISIS_DAYS;
  b.plan = RATINGS[RATINGS.length - 1].term;
  b.months = b.plan * MONTHS_PER_YEAR;
  toast('\u{1F4A5} STATSBANKRUTT! BANKEN STRYKER HALVA SKULDEN — MEN LANDET HAMNAR I KRIS OCH FÅR INGA NYA LÅN', 'red', 14000);
  newsFor('bankrupt');   // V5.20
  logEvent('\u{1F4A5} STATSBANKRUTT — HALVA SKULDEN STRUKEN, BETYGET D I ETT ÅR', { mine: true, war: true });
  recomputeNation();
}

function bankPayExtra(share) {
  const s = state.solo;
  const b = bankState();
  const amt = Math.min(Math.floor(s.res.money), Math.ceil(b.debt * share));
  if (!(amt > 0)) { warn('INGA PENGAR ATT BETALA MED'); return; }
  s.res.money -= amt;
  b.debt = Math.max(0, b.debt - amt);
  if (b.debt < 1) b.debt = 0;
  toast(b.debt ? `\u{1F3E6} EXTRA AVBETALNING ${money(amt)} — SKULDEN ${fmtInd('debt', debtPct())}` : '\u{1F389} STATSSKULDEN ÄR AVBETALD!', 'amber', 6000);
  if (!b.debt) { logEvent('\u{1F389} STATSSKULDEN ÄR AVBETALD', { mine: true }); globe.addFireworks(capitalLL(s.home), 7000); }
  renderResbar(); renderNationTab();
}

function bankBorrow() {
  const s = state.solo;
  const b = bankState();
  const R = bankRating();
  const amt = Math.round(LOAN_SHARE * bankY());
  if (R.idx >= RATINGS.length - 1 || creditRoom(b.debt, bankY(), WEALTH_TIER[s.home] || 1, R.idx) < amt) {
    warn(`BANKEN LÅNAR INTE UT MER MED BETYGET ${RATINGS[R.idx].id}`);
    return;
  }
  if (!(b.debt > 0)) { b.plan = Math.min(DEFAULT_PLAN, RATINGS[R.idx].term); b.months = b.plan * MONTHS_PER_YEAR; }
  b.debt += amt;
  s.res.money += amt;
  toast(`\u{1F3E6} DU LÅNADE ${money(amt)} — SKULDEN ÄR NU ${fmtInd('debt', debtPct())}`, 'amber', 6000);
  logEvent(`\u{1F3E6} LÅN PÅ ${money(amt)} — STATSSKULDEN ${fmtInd('debt', debtPct())}`, { mine: true });
  renderResbar(); renderNationTab();
}

function bankSetPlan(years) {
  const b = bankState();
  if (years > RATINGS[bankRating().idx].term) return;
  b.plan = years;
  b.months = years * MONTHS_PER_YEAR;
  toast(`\u{1F3E6} NY AVBETALNINGSPLAN: ${years} ÅR — ${money(bankBill().pay)} I MÅNADEN`, 'amber', 5000);
  renderNationTab();
}

function renderBankTab(body) {
  const s = state.solo;
  body.innerHTML = '';
  if (!hasIndicatorData()) { body.textContent = 'BANKEN ÖPPNAR NÄR STATISTIKEN HAR LADDATS'; return; }
  const b = bankState();
  const R = bankRating();
  const rt = RATINGS[R.idx];
  const bill = bankBill();
  const pct = debtPct();
  const day = s.clock?.day || 1;
  const nextIn = BANK_MONTH - (day % BANK_MONTH);
  const g = document.createElement('div');
  g.className = 'natgroup';
  const yearsLeft = b.debt > 0 ? Math.ceil(bill.months / MONTHS_PER_YEAR) : 0;
  // V5.24: skulden växer bara i underskott — raden säger varför den stiger eller sjunker
  const flowTxt = `<span class="debtwhy">${debtFlowText(debtFlowNow(), fiscalBalPct(), s.nation?.research?.economy || 0, fiscalShare())}</span>`;
  g.innerHTML = `<div class="gtitle">▸ \u{1F3E6} STATSSKULDEN</div>
    <div class="bankhead"><span class="brating" style="--rc:${rt.color}">${rt.id}</span>
      <div><b>${b.debt > 0 ? fmtInd('debt', pct) : 'INGEN SKULD'}</b>${b.debt > 0 ? ` &nbsp;(${money(b.debt)})` : ''}<br>
      RÄNTA ${fmtNum(rt.rate)} % PER ÅR • BANKEN TILLÅTER PLANER PÅ HÖGST ${rt.term} ÅR</div></div>
    <div class="ftext">${b.debt > 0
      ? `VARJE MÅNAD (30 DAGAR) BETALAR DU <b>${money(bill.pay)}</b> — VARAV RÄNTA ${money(bill.interest)}. NÄSTA BETALNING OM ${nextIn} DAGAR.<br>`
        + `MED DEN HÄR PLANEN ÄR SKULDEN AVBETALD OM ${yearsLeft} ÅR (RUNT DAG ${day + bill.months * BANK_MONTH}).`
      : 'STATEN ÄR SKULDFRI. BANKEN LÅNAR UT OM DU BEHÖVER — MEN DÅ BÖRJAR AVBETALNINGARNA IGEN.'}<br>${flowTxt}`
      + (b.missed ? `<br><span style="color:var(--red)">\u{1F6A8} ${b.missed}/${MISS_LIMIT} MISSADE BETALNINGAR I RAD — VID ${MISS_LIMIT} GÅR STATEN I KONKURS</span>` : '')
      + (b.crisis > 0 ? `<br><span style="color:var(--red)">\u{1F4A5} BANKRUTTKRIS: ${b.crisis} DAGAR KVAR</span>` : '')
      + '</div>';
  // V5.16: statskassans kredit — staten får gå med underskott tills problemet är löst
  const cl = creditLine();
  const od = Math.max(0, -s.res.money);
  g.innerHTML += `<div class="ftext">\u{1F4B3} STATSKASSANS KREDIT: ${money(cl)} (HÖGST ETT HALVÅRS INKOMSTER, INOM BANKENS LÅNETAK). `
    + (od > 0
      ? `<span style="color:var(--red)">UNDERSKOTT ${money(od)} — RÄNTA ${fmtNum(rt.rate + 2)} % PER ÅR, RÄKNAS IN I KREDITBETYGET.`
        + (od > cl ? ' KREDITEN ÄR SLUT: VARJE MÅNAD RÄKNAS SOM EN MISSAD BETALNING.' : '') + '</span>'
      : 'STATSKASSAN ÄR ÖVER NOLL.')
    + `<br>${incomeOk() ? `BANKEN LÅNAR UT SÅ LÄNGE INCOME ÄR ${DEFICIT_FLOOR} ELLER HÖGRE (NU ${s.stats.income.total}).`
      : `<span style="color:var(--red)">INCOME ÄR ${s.stats.income.total} — UNDER ${DEFICIT_FLOOR} LÅNAR BANKEN INTE UT NÅGOT MER.</span>`}</div>`;
  // betyget och vad som påverkar det
  const why = [`VÄGD SKULD ${fmtNum(R.eff ?? pct)} % (SKULD DELAT MED VÄLSTÅND) → ${RATINGS[R.base].id}`,
    ...R.notes.map(([t, d]) => `${t} ${d > 0 ? '+' : ''}${d} STEG`)];
  g.innerHTML += `<div class="ftext">KREDITBETYG: ${why.join(' • ')}</div>`;
  // avbetalningsplanen
  const plans = document.createElement('div');
  plans.className = 'fpick';
  const lab = document.createElement('div');
  lab.className = 'ftext';
  lab.textContent = 'AVBETALNINGSPLAN — DET BANKEN TILLÅTER:';
  for (const y of PLAN_YEARS) {
    const btn = document.createElement('button');
    const ok = y <= rt.term;
    const curPlan = b.debt > 0 && Math.ceil(bill.months / MONTHS_PER_YEAR) <= y && (b.plan === y);
    btn.className = 'lawopt' + (curPlan ? ' cur' : '') + (ok ? '' : ' locked');
    btn.textContent = `${ok ? '' : '\u{1F512} '}${y} ÅR`;
    const p = annuity(b.debt, rt.rate, y * MONTHS_PER_YEAR);
    btn.addEventListener('mouseenter', () => setPreview(ok
      ? `<span class="dc">PLAN PÅ ${y} ÅR</span> &nbsp; ${money(Math.round(p))} I MÅNADEN, ${money(Math.round(p * y * MONTHS_PER_YEAR))} TOTALT`
      : `<span class="dn">\u{1F512} BANKEN TILLÅTER HÖGST ${rt.term} ÅR MED BETYGET ${rt.id}</span>`));
    btn.addEventListener('mouseleave', () => setPreview());
    btn.addEventListener('click', () => (ok ? bankSetPlan(y) : warn(`BANKEN TILLÅTER HÖGST ${rt.term} ÅR MED BETYGET ${rt.id}`)));
    plans.appendChild(btn);
  }
  if (b.debt > 0) { g.appendChild(lab); g.appendChild(plans); }
  // extra avbetalning och lån
  const acts = document.createElement('div');
  acts.className = 'fpick';
  const mk = (txt, fn, dis, tip) => {
    const btn = document.createElement('button');
    btn.className = 'lawopt' + (dis ? ' locked' : '');
    btn.textContent = txt;
    if (tip) { btn.addEventListener('mouseenter', () => setPreview(tip)); btn.addEventListener('mouseleave', () => setPreview()); }
    btn.addEventListener('click', fn);
    acts.appendChild(btn);
  };
  if (b.debt > 0) {
    mk(`\u{1F4B8} BETALA 10 % EXTRA (${money(Math.min(Math.floor(s.res.money), Math.ceil(b.debt * 0.1)))})`, () => bankPayExtra(0.1), s.res.money < 1);
    mk(`\u{1F4B0} BETALA ALLT (${money(Math.ceil(b.debt))})`, () => bankPayExtra(1), s.res.money < b.debt,
      s.res.money < b.debt ? `<span class="dn">DU HAR ${money(s.res.money)} — SKULDEN ÄR ${money(Math.ceil(b.debt))}</span>` : '');
  }
  const loan = Math.round(LOAN_SHARE * bankY());
  const room = creditRoom(b.debt, bankY(), WEALTH_TIER[s.home] || 1, R.idx);
  const canLoan = R.idx < RATINGS.length - 1 && room >= loan;
  mk(`\u{1F3E6} LÅNA ${money(loan)}`, bankBorrow, !canLoan, canLoan
    ? `<span class="dc">LÅN PÅ 5 % AV BNP</span> &nbsp; BANKEN LÅNAR UT ${money(Math.floor(room))} TILL MED BETYGET ${rt.id} — SEDAN STIGER MÅNADSBETALNINGEN`
    : `<span class="dn">BANKEN LÅNAR INTE UT MER MED BETYGET ${rt.id}</span>`);
  g.appendChild(acts);
  // de senaste betalningarna
  if (b.log?.length) {
    const h = document.createElement('div');
    h.className = 'ftext';
    h.innerHTML = 'SENASTE MÅNADERNA: ' + b.log.slice(0, 6).map((e) => `DAG ${e.day}: ${e.paid >= e.pay
      ? `<span style="color:#4ae37a">${money(e.paid)}</span>` : `<span style="color:var(--red)">${money(e.paid)} AV ${money(e.pay)}</span>`}`).join(' • ');
    g.appendChild(h);
  }
  body.appendChild(g);
}

// ---------- LAGAR-fliken ----------
// V5.17: förhandsrutans rad för ✨ utopier och 💀 brutala val
function extremeNote(cat, o) {
  const s = state.solo;
  if (o.utopia) {
    const ex = extremeLaws();
    const cur = s.nation.laws[cat] === o.id ? ex.utopia.find((u) => u.cat === cat) : null;
    const st = o.stingStart ?? STING_START;
    // V5.20: sprickan är en risk — visa den som den ser ut just nu
    const n = ex.utopia.length + (cur ? 0 : 1);
    const risk = (age) => Math.round(crackChance(Math.max(age, st), o, statTotals(s.stats), n) * 100);
    const how = cur
      ? (cur.cracked ? `SPRICKER: ${Math.round(cur.f * 100)} % — RIV DEN ELLER HÅLL UT`
        : cur.age < st ? `HÅLLER — SÄKER I ${st - cur.age} DAGAR TILL, SEDAN ~${risk(st)} % RISK I MÅNADEN ATT DEN SPRICKER`
        : `HÅLLER — RISK ATT DEN SPRICKER: ~${risk(cur.age)} % I MÅNADEN (VÄXER MED TIDEN)`)
      : `DET BÄSTA AV DET BÄSTA — SÄKER I ${st} DAGAR, SEDAN ~${risk(st)} % RISK I MÅNADEN ATT DEN SPRICKER (VÄXER MED TIDEN; STABILITET SÄNKER, ORO OCH KORRUPTION HÖJER)`;
    return `<span class="lawx utopia">\u{2728} UTOPI: ${how}</span>`;
  }
  if (o.brutal) {
    return `<span class="lawx brutal">\u{1F480} BRUTALT: VÄRLDEN FÖRDÖMER DIG (RELATIONERNA SJUNKER MED UPP TILL ${Math.round((o.shame || 6) * 1.5)} HOS FRIA LÄNDER SÅ LÄNGE LAGEN GÄLLER) OCH FOLKET GLÖMMER INTE</span>`;
  }
  return '';
}

// 5.42: LAGAR har två flikar — de vanliga lagarna och YTTERLIGHETSLAGARNA (💀4 … ✨4), som i BUDGET
let lawViewMem = null;
function lawView() {
  if (!lawViewMem) { lawViewMem = 'vanliga'; try { lawViewMem = localStorage.getItem('imperium.lawView') === 'ytter' ? 'ytter' : 'vanliga'; } catch { /* ingen lagring */ } }
  return lawViewMem;
}
function setLawView(v) {
  lawViewMem = v === 'ytter' ? 'ytter' : 'vanliga';
  try { localStorage.setItem('imperium.lawView', lawViewMem); } catch { /* ingen lagring */ }
}
const xlTag = (o) => (o.brutal && o.level ? `\u{1F480}${o.level} ` : o.utopia && o.level ? `\u{2728}${o.level} ` : o.utopia ? '\u{2728} ' : o.brutal ? '\u{1F480} ' : '');

function renderLawsTab(body) {
  const s = state.solo;
  const ideoName = (IDEOLOGIES[s.nation.ideology]?.name || '').toUpperCase();
  // V5: harmonin mellan ideologi och lagar är ett eget värde som syns här
  const h = Math.round(ideologyHarmony(s.nation) * 100);
  const hCol = h >= 70 ? '#4ae37a' : h >= 45 ? 'var(--amber)' : 'var(--red)';
  const hTxt = h >= 85 ? 'PARTIET OCH LAGBOKEN ÄR ETT'
    : h >= 70 ? 'LINJEN HÅLLER'
    : h >= 45 ? 'DET SKAVER I RÖRELSEN'
    : h >= 25 ? 'DIN EGEN RÖRELSE KÄNNER INTE IGEN SIG'
    : 'IDEOLOGIN ÄR EN TOM FASAD';
  body.innerHTML = `<div style="font-size:7px;color:var(--holo-dim);margin-bottom:6px">BYTE KOSTAR UPP TILL 15 \u{2696}\u{FE0F} PER STEG (HELA LAGEN HÖGST 90) • DU HAR <span style="color:var(--amber)">${s.res.pp} \u{2696}\u{FE0F}</span> • L\u{00C5}STA ALTERNATIV BLOCKERAS AV DIN IDEOLOGI</div>
    <div style="font-size:7px;color:var(--holo-dim);line-height:1.9;margin-bottom:10px;border-left:2px solid ${hCol};padding-left:6px">
      \u{1F9ED} IDEOLOGISK HARMONI: <span style="color:${hCol}">${h}% — ${hTxt}</span><br>
      <span style="font-size:6px">${ideoName} HAR EN \u{00C5}SIKT OM VARJE LAG. \u{2605} = PARTIETS LINJE (HALVA PRISET). MOT LINJEN KOSTAR DUBBELT.</span>
    </div>
    <div style="font-size:6px;color:var(--holo-dim);line-height:1.9;margin-bottom:10px">\u{2728} = UTOPI: LÅTER UNDERBART, MEN VERKLIGHETEN KOMMER IKAPP. \u{1F480} = BRUTALT: FUNGERAR DIREKT, MEN VÄRLDEN FÖRDÖMER DIG OCH FOLKET MINNS. FÖR DEN SOM VILL SPELA PÅ EN HÅRDARE NIVÅ.<br>
      <span class="tbuff">\u{2191} BUFFAD</span>: STARKARE, SLÅR IGENOM FORTARE OCH KOSTAR MINDRE (\u{2191}\u{2191} = MYCKET). <span class="tdebuff">\u{2193} DEBUFFAD</span>: SVAGARE, LÅNGSAMMARE OCH DYRARE.</div>`;
  // 5.42: flikarna VANLIGA LAGAR och YTTERLIGHETSLAGAR
  const view = lawView();
  const nXL = Object.values(LAWS).filter((L) => L.extreme).length;
  const ltabs = document.createElement('div');
  ltabs.className = 'bgtabs lawtabs';
  ltabs.style.cssText = 'display:flex;gap:6px;margin:0 0 8px';
  for (const [id, label] of [['vanliga', `\u{2696}\u{FE0F} LAGARNA \u{2014} ${Object.keys(LAWS).length - nXL} LAGAR`], ['ytter', `\u{1F480}\u{2728} YTTERLIGHETSLAGARNA \u{2014} ${nXL} LAGAR`]]) {
    const t = document.createElement('button');
    t.className = 'lawopt' + (view === id ? ' cur' : '');
    t.dataset.lawview = id;
    t.style.cssText = `flex:1;padding:8px 6px;${view === id ? 'outline:2px solid currentColor;font-weight:bold' : 'opacity:.75'}`;
    t.textContent = label;
    t.addEventListener('click', () => { setLawView(id); renderNationTab(); });
    ltabs.appendChild(t);
  }
  body.prepend(ltabs);
  if (view === 'ytter') {
    const e = xlawEase();
    const info = document.createElement('div');
    info.className = 'xlinfo';
    info.style.cssText = 'font-size:7px;color:var(--holo-dim);line-height:1.9;margin-bottom:10px;border-left:2px solid var(--red);padding-left:6px';
    info.innerHTML = `\u{1F480}\u{2728} YTTERLIGHETSLAGARNA: TIO VAL I VARJE LAG — <span style="color:var(--red)">\u{1F480}4 \u{1F480}3 \u{1F480}2 \u{1F480}1</span> · TVÅ I MITTEN · <span style="color:var(--amber)">\u{2728}1 \u{2728}2 \u{2728}3 \u{2728}4</span>. 4 ÄR DET VÄRSTA OCH DET BÄSTA. DE ÄR MYCKET STARKARE ÄN VANLIGA LAGAR (NIVÅ 1 SEX GÅNGER, NIVÅ 4 FJORTON GÅNGER DET SOM STÅR) OCH KOSTAR DUBBELT SÅ MYCKET \u{2696}\u{FE0F}.<br>`
      + `<span style="font-size:6px">ETT STORT OCH STABILT RIKE BÄR DEM LÄTTARE. DITT RIKE: <b style="color:${e >= 0.35 ? '#4ae37a' : e > 0.1 ? 'var(--amber)' : 'var(--red)'}">${Math.round(e * 100)} % LÄTTARE</b> — MINDRE AV DET DÅLIGA I \u{1F480}, MINDRE SPRICKA I \u{2728}, MINDRE FÖRDÖMANDE OCH MISSNÖJE, ${Math.round(60 * e)} % BILLIGARE. (FOLKMÄNGD OCH STABILITET HÖJER, ORO SÄNKER, HÖGST ${Math.round(XL_EASE_MAX * 100)} %.)</span>`;
    ltabs.after(info);
  }
  // vald lag väntar på godkännande: grön bock / rött kryss högst upp
  const pend = state.pendingLaw;
  if (pend) {
    const pDef = LAWS[pend.cat];
    const pOpt = pDef.options.find((o) => o.id === pend.oid);
    const row = document.createElement('div');
    row.id = 'lawconfirm';
    row.innerHTML = `<span class="lctxt">${pDef.icon} ${pDef.name.toUpperCase()} \u{2192} <b>${pOpt.name.toUpperCase()}</b> — ${pend.cost} \u{2696}\u{FE0F}</span>`;
    const ok = document.createElement('button');
    ok.className = 'lcbtn ok';
    ok.textContent = '\u{2705} GODKÄNN LAGEN';
    ok.addEventListener('click', () => {
      if (s.res.pp < pend.cost) { warn(`KRÄVER ${pend.cost} \u{2696}\u{FE0F} — DU HAR ${s.res.pp}`); return; }
      // V5.16: lever staten på kredit får Income inte pressas under -70
      if (s.res.money < 0) {
        const test = { ...s.nation, laws: { ...s.nation.laws, [pend.cat]: pend.oid } };
        const inc = computeStats(test, { ...s.nationSources, laws: myLawMods(test.laws), ideology: ideologyMods(test) }).income.total;
        if (inc < DEFICIT_FLOOR && inc < (policyGoalStats().income?.total ?? 0)) {
          warn(`UNDERSKOTT I STATSKASSAN: INCOME FÅR INTE GÅ UNDER ${DEFICIT_FLOOR} (BLIR ${inc}) — FÅ UPP KASSAN ÖVER NOLL FÖRST`);
          return;
        }
      }
      const was = s.nation.laws[pend.cat];
      s.res.pp -= pend.cost;
      s.nation.laws[pend.cat] = pend.oid;
      state.pendingLaw = null;
      noteLawChange(pend.cat, was, pend.oid);   // V5.16: folket reagerar
      if (pend.cat === 'religion') {   // V5.12: statsreligionen blir den landet är mest anknutet till
        const f = faithState();
        if (faithKind(pend.oid) === 'state' && !f.rel) f.rel = majorityFaith(realmFaith());
        updateFaithChaos();
        refreshInfoPanel();
      }
      recomputeNation();
      renderResbar();
      renderNationTab();
      toast(`${pDef.name.toUpperCase()}: ${pOpt.name.toUpperCase()} (-${pend.cost} \u{2696}\u{FE0F}) — SLÅR IGENOM UNDER ~${phaseDays(pOpt.tune)} DAGAR, I STATISTIKEN UNDER ÅR`, 'amber', 6000);
    });
    const no = document.createElement('button');
    no.className = 'lcbtn no';
    no.textContent = '\u{274C} GE TILLBAKA';
    no.addEventListener('click', () => {
      state.pendingLaw = null;
      renderNationTab();
      toast('LAGFÖRSLAGET DROGS TILLBAKA', '', 3000);
    });
    row.appendChild(ok);
    row.appendChild(no);
    body.appendChild(row);
  }
  // V5.18: 133 lagar — sökrutan hittar en lag på namnet, det svenska namnet eller ett val
  const typing = document.activeElement?.id === 'lawq';
  const lbar = document.createElement('div');
  lbar.className = 'statbar';
  lbar.innerHTML = `<input id="lawq" type="search" autocomplete="off" placeholder="SÖK BLAND ${view === 'ytter' ? nXL : Object.keys(LAWS).length - nXL} LAGAR — ${view === 'ytter' ? 'T.EX. TRO, FÅNGAR, BARN' : 'T.EX. POLIS, SKATT, SPEL'}">`;
  body.appendChild(lbar);
  const lq = lbar.querySelector('#lawq');
  lq.value = lawQuery;
  const filterLaws = () => {
    const q = lawQuery.trim().toUpperCase();
    body.querySelectorAll('.lawcat').forEach((el) => { el.style.display = !q || el.dataset.k.includes(q) ? '' : 'none'; });
  };
  lq.addEventListener('input', () => { lawQuery = lq.value; filterLaws(); });
  setTimeout(() => {
    filterLaws();
    if (typing) { lq.focus(); lq.setSelectionRange(lq.value.length, lq.value.length); }
  });
  for (const [cat, def] of Object.entries(LAWS)) {
    if (!!def.extreme !== (view === 'ytter')) continue;   // 5.42
    const div = document.createElement('div');
    div.className = 'lawcat' + (def.extreme ? ' xlaw' : '');
    div.dataset.k = `${def.name} ${LAW_SV[cat] || ''} ${def.options.map((o) => o.name).join(' ')}`.toUpperCase();
    const cur = lawOption(cat, s.nation.laws[cat]);
    const wantIdx = preferredIndex(s.nation, cat);
    const wantOpt = wantIdx != null ? def.options[wantIdx] : null;
    const offIdeo = wantOpt && wantOpt.id !== s.nation.laws[cat];
    const ln = document.createElement('div');
    ln.className = 'lname';
    ln.innerHTML = `${def.icon} ${def.name.toUpperCase()} <small>— ${cur?.name.toUpperCase() || ''}</small>`
      + (offIdeo ? ` <small class="ideowant">\u{2605} ${ideoName} VILL HA ${wantOpt.name.toUpperCase()}</small>` : '');
    div.appendChild(ln);
    const opts = document.createElement('div');
    opts.className = 'lawopts';
    for (const o of def.options) {
      const btn = document.createElement('button');
      btn.className = 'lawopt';
      const isCur = s.nation.laws[cat] === o.id;
      const locked = !isCur && lawLockedBy(s.nation, cat, o.id);
      if (isCur) btn.classList.add('cur');
      if (locked) btn.classList.add('locked');
      if (pend && pend.cat === cat && pend.oid === o.id) btn.classList.add('pend');
      // V5: ideologin har en åsikt om VARJE lag. Att gå mot den kostar dubbelt,
      // att gå mot den halva priset — och partiets favorit är utmärkt med ★.
      // V5.19: ett buffat val är billigare att anta, ett debuffat dyrare (tuning.js)
      const cost = Math.round(lawChangeCost(cat, s.nation.laws[cat], o.id) * lawCostFactor(s.nation, cat, o.id) * (o.tune?.cost || 1) * xlCostMul(cat));   // 5.42
      const isFav = wantIdx != null && def.options[wantIdx]?.id === o.id;
      if (isFav) btn.classList.add('fav');
      // V5.17: ✨ utopier och 💀 brutala val syns redan på knappen
      if (o.utopia) btn.classList.add('utopia');
      if (o.brutal) btn.classList.add('brutal');
      // V5.19: buffade och debuffade val (tuning.js) bär sitt märke sist; ✨/💀 visar redan sitt
      const tTag = o.tune && !o.utopia && !o.brutal ? ' ' + o.tune.tag : '';
      if (tTag) btn.classList.add(o.tune.good >= 1 ? 'tbuff' : 'tdebuff');
      btn.textContent = (locked ? '\u{1F512} ' : isFav ? '\u{2605} ' : '')
        + xlTag(o) + o.name.toUpperCase() + tTag;   // 5.42: 💀4 … ✨4
      // beskrivningen förklarar vad lagen FAKTISKT innebär om den aktiveras
      const lawDesc = extremeNote(cat, o) + tuneNote(o.tune, o) + (o.desc ? `<span class="lawdesc">${o.desc}</span>` : '');
      btn.addEventListener('mouseenter', () => {
        if (locked) { setPreview(`<span class="dn">\u{1F512} ${locked.toUpperCase()}</span>` + lawDesc); return; }
        if (isCur) { setPreview(`<span class="dc">${o.name.toUpperCase()} — NUVARANDE LAG</span>` + lawDesc); return; }
        const dm = diffMods(xlMods(cat, o), xlMods(cat, cur));   // 5.42: med lättnaden för stora, stabila riken
        setPreview(`<span class="dc">${def.name.toUpperCase()} \u{2192} ${o.name.toUpperCase()} — KOSTAR ${cost} \u{2696}\u{FE0F}</span> &nbsp; `
          + deltaHtml(dm) + indicatorPreview(dm, { ...s.nation.laws, [cat]: o.id }, cat, o) + lawDesc);
      });
      btn.addEventListener('mouseleave', () => setPreview());
      btn.addEventListener('click', () => {
        if (isCur) { state.pendingLaw = null; renderNationTab(); return; }
        if (locked) { toast(locked.toUpperCase(), 'red', 4000); return; }
        if (s.res.pp < cost) { warn(`KRÄVER ${cost} \u{2696}\u{FE0F} POLITICAL POWER — DU HAR ${s.res.pp}`); return; }
        // lagen träder inte i kraft direkt — den väntar på godkännande högst upp
        state.pendingLaw = { cat, oid: o.id, cost };
        renderNationTab();
        $('#natbody').scrollTop = 0;
      });
      opts.appendChild(btn);
    }
    div.appendChild(opts);
    body.appendChild(div);
  }
}

// ---------- IDEOLOGI-fliken ----------
function renderIdeologyTab(body) {
  const s = state.solo;
  const cur = IDEOLOGIES[s.nation.ideology];
  body.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'natgroup';
  head.innerHTML = `<div class="gtitle">▸ NUVARANDE: ${cur.icon} ${cur.name.toUpperCase()}${s.nation.doctrine && cur.doctrines ? ' — ' + cur.doctrines[s.nation.doctrine]?.name.toUpperCase() : ''}</div>
    <div style="font-size:7px;color:var(--holo-dim);line-height:1.9">${modSummary(ideologyMods(s.nation), 10) || 'inga effekter'}</div>`;
  if (cur.doctrines) {
    const dr = document.createElement('div');
    dr.className = 'docrow';
    for (const [did, d] of Object.entries(cur.doctrines)) {
      const b = document.createElement('button');
      const dCost = doctrineCost(s.nation.ideology, did);   // V5.19: buffade doktriner är billigare
      b.className = 'lawopt' + (s.nation.doctrine === did ? ' cur' : '') + (d.tune ? (d.tune.good >= 1 ? ' tbuff' : ' tdebuff') : '');
      b.textContent = d.name.toUpperCase() + (d.tune ? ' ' + d.tune.tag : '');
      b.addEventListener('mouseenter', () => {
        const curDoc = s.nation.doctrine && cur.doctrines?.[s.nation.doctrine];
        setPreview(`<span class="dc">DOKTRIN ${d.name.toUpperCase()} — ${dCost} \u{2696}\u{FE0F}</span> &nbsp; ` + deltaHtml(diffMods(d.mods, curDoc?.mods)) + tuneNote(d.tune));
      });
      b.addEventListener('mouseleave', () => setPreview());
      b.addEventListener('click', () => {
        if (s.nation.doctrine === did) return;
        if (s.res.pp < dCost) { warn(`KRÄVER ${dCost} \u{2696}\u{FE0F} POLITICAL POWER`); return; }
        s.res.pp -= dCost;
        s.nation.doctrine = did;
        recomputeNation(); renderResbar(); renderNationTab();
        toast(`DOKTRIN: ${d.name.toUpperCase()}`, 'amber');
      });
      dr.appendChild(b);
    }
    head.appendChild(dr);
  }
  body.appendChild(head);

  const gt = document.createElement('div');
  gt.className = 'gtitle';
  // V5.19: priset beror på ideologin — buffade är billigare, debuffade dyrare
  // HISTORIENS ÄRR: priset, övergången och kupprisken beror på hur långt ifrån landets rötter
  // (startideologin, demokratiindexet, tron) den nya ideologin ligger
  const ic = Object.keys(IDEOLOGIES).filter((k) => k !== s.nation.ideology).map((k) => ideoPlanFor(k).cost);
  gt.textContent = `▸ BYT IDEOLOGI (${Math.min(...ic)}–${Math.max(...ic)} \u{2696}\u{FE0F} EFTER MOTSTÅNDET)`;
  body.appendChild(gt);
  const shNow = s.ideoShift;
  if (shNow) {
    const left = Math.max(0, shNow.day0 + shNow.days - s.clock.day);
    const pct = Math.round(100 * (1 - left / Math.max(1, shNow.days)));
    const sb = document.createElement('div');
    sb.style.cssText = 'font-size:7px;line-height:2;margin:4px 0 8px;color:var(--amber)';
    sb.innerHTML = `\u{231B} ÖVERGÅNG TILL ${(IDEOLOGIES[shNow.to]?.name || '').toUpperCase()} PÅGÅR: ${pct} % — ${left} DAGAR KVAR`
      + ` <span style="color:var(--holo-dim)">(MOTSTÅND ${resistanceLabel(shNow.res)}, KUPPRISK ${Math.round(shiftRisk(shNow.res, shNow.to, s.stats?.stability?.total ?? 0) * 100)} % I MÅNADEN)</span>`
      + `<div class="gbar"><div style="width:${pct}%;background:var(--amber)"></div></div>`;
    body.appendChild(sb);
  }
  // Ideologierna står i lodräta LED — man vandrar ett steg i taget, uppifrån
  // och ner, och byter led bara via ledens toppar.
  const grid = document.createElement('div');
  grid.className = 'ideotracks';
  for (const track of IDEOLOGY_TRACKS) {
    const col = document.createElement('div');
    col.className = 'ideotrack';
    const th = document.createElement('div');
    th.className = 'trackhead';
    th.textContent = `${track.icon} ${track.name}`;
    col.appendChild(th);
    // ett kort per ideologi; V5.6-grenarna ritas direkt under sin förälder
    const addCard = (iid, branch) => {
      const ideo = IDEOLOGIES[iid];
      if (!ideo) return;
      const blocked = switchBlockedBy(s.nation.ideology, iid);
      const isCur = s.nation.ideology === iid;
      const card = document.createElement('div');
      card.className = 'ideocard' + (isCur ? ' cur' : blocked ? ' far' : ' reach');
      if (branch) card.style.cssText = 'margin-left:12px;border-style:dashed';
      // V5.19: buffade och debuffade ideologier (tuning.js) bär sitt märke
      const tg = ideo.tune ? ` <span class="${ideo.tune.good >= 1 ? 'tbuff' : 'tdebuff'}">${ideo.tune.tag}</span>` : '';
      card.innerHTML = `<div class="iname">${ideo.icon} ${ideo.name.toUpperCase()}${tg}</div>`
        + `<div class="imods">${modSummary(ideo.mods, 3)}</div>`;
      card.addEventListener('mouseenter', () => {
        if (isCur) { setPreview('<span class="dc">NUVARANDE IDEOLOGI</span>' + tuneNote(ideo.tune)); return; }
        if (blocked) { setPreview(`<span class="dn">\u{1F512} ${blocked}</span>` + tuneNote(ideo.tune)); return; }
        const dm = diffMods(ideo.mods, ideologyMods(s.nation));
        const pl = ideoPlanFor(iid);   // HISTORIENS ÄRR
        setPreview(`<span class="dc">${ideo.name.toUpperCase()} — ${pl.cost} \u{2696}\u{FE0F}, MOTSTÅND ${resistanceLabel(pl.res)}, ÖVERGÅNG ~${pl.days} DAGAR</span> &nbsp; ` + deltaHtml(dm) + indicatorPreview(dm) + tuneNote(ideo.tune));
      });
      card.addEventListener('mouseleave', () => setPreview());
      card.addEventListener('click', () => {
        if (isCur) return;
        if (blocked) { warn(blocked); return; }
        natIdeoPick = natIdeoPick === iid ? null : iid;
        renderNationTab();
      });
      if (natIdeoPick === iid) card.style.borderColor = 'var(--amber)';
      col.appendChild(card);
    };
    track.ids.forEach((iid, step) => {
      if (!IDEOLOGIES[iid]) return;
      if (step > 0) {
        const link = document.createElement('div');
        link.className = 'tracklink';
        link.textContent = '\u{2193}';
        col.appendChild(link);
      }
      addCard(iid, false);
      for (const b of branchesOf(iid)) {
        const link = document.createElement('div');
        link.className = 'tracklink';
        link.style.cssText = 'text-align:left;margin-left:12px';
        link.textContent = '\u{21B3} SIDOGREN';
        col.appendChild(link);
        addCard(b, true);
      }
    });
    grid.appendChild(col);
  }
  body.appendChild(grid);
  const hint = document.createElement('div');
  hint.style.cssText = 'font-size:6px;color:var(--holo-dim);line-height:2;margin-top:6px';
  hint.textContent = 'DU VANDRAR ETT STEG I TAGET I DITT LED. FÖR ATT BYTA LED MÅSTE DU FÖRST TA DIG UPP TILL LEDETS TOPP. SIDOGRENARNA NÅS BARA FRÅN IDEOLOGIN DE HÄNGER PÅ. JU LÄNGRE FRÅN LANDETS RÖTTER (STARTIDEOLOGIN, DEMOKRATIN, TRON) DEN NYA IDEOLOGIN LIGGER, DESTO DYRARE, LÄNGRE OCH FARLIGARE BLIR ÖVERGÅNGEN — ETT STORT SKIFTE KAN SLUTA I EN KUPP.';
  body.appendChild(hint);

  // bekräftelserutan längst ner
  if (natIdeoPick && natIdeoPick !== s.nation.ideology) {
    const pick = IDEOLOGIES[natIdeoPick];
    const box = document.createElement('div');
    box.style.cssText = 'margin-top:12px;padding:12px;border:1px solid rgba(255,176,46,0.5);background:rgba(30,20,4,0.5);font-size:7px;line-height:2';
    const reqTxt = pick.requires
      ? '<br><span style="color:var(--red)">TVINGAR OM LAGAR: ' + Object.keys(pick.requires).map((c) => LAWS[c].name.toUpperCase()).join(', ') + '</span>'
      : '';
    // HISTORIENS ÄRR: priset, övergången, kupprisken och vilka länder som kommer att hata dig
    const plan = ideoPlanFor(natIdeoPick);
    const pCost = plan.cost;
    const pickN = { ideology: natIdeoPick, doctrine: pick.doctrines ? Object.keys(pick.doctrines)[0] : null };
    const hat = hatersOf(pickN, s.home, globe.countries.map((c) => c.id).filter((cid) => !s.claims[cid]), ideoOf);
    const hatTxt = hat.length
      ? `<div style="color:var(--red)">\u{1F525} ${hat.length} LÄNDER KOMMER ATT HATA DIN IDEOLOGI: `
        + hat.slice(0, 6).map((h) => `${cname(h.cid)} (${hateLabel(h.v)})`).join(', ') + (hat.length > 6 ? ' …' : '')
        + ` — ${hat[0].why}</div>` : '';
    const riskTxt = plan.risk > 0.004 ? ` • RISK FÖR KUPP ${Math.round(plan.risk * 100)} % I MÅNADEN UNDER ÖVERGÅNGEN` : '';
    const coolLeft = Math.max(0, (s.ideoCooldown || 0) - s.clock.day);
    box.innerHTML = `<div style="font-size:9px;color:var(--amber);margin-bottom:4px">${pick.icon} BYT TILL ${pick.name.toUpperCase()}?</div>
      <div>SÅ PÅVERKAS DINA VÄRDEN: ${deltaHtml(diffMods(pick.mods, ideologyMods(s.nation)))}</div>
      <div style="color:var(--holo-dim)">KOSTAR ${pCost} \u{2696}\u{FE0F} (DU HAR ${s.res.pp}) + 30 TILLFÄLLIG ORO • SLÅR IGENOM UNDER ~${phaseDays(pick.tune)} DAGAR${reqTxt}</div>`
      + `<div style="color:${plan.res >= 0.55 ? 'var(--red)' : 'var(--amber)'}">MOTSTÅND I FOLKET: ${resistanceLabel(plan.res)} (${Math.round(plan.res * 100)} %) • ÖVERGÅNG ~${plan.days} DAGAR MED LÄGRE STABILITET OCH MER ORO${riskTxt}</div>`
      + (plan.blocked ? `<div style="color:var(--red)">\u{1F512} ${plan.blocked}</div>` : '')
      + (coolLeft ? `<div style="color:var(--red)">\u{1F512} EFTER DEN MISSLYCKADE ÖVERGÅNGEN MÅSTE DU VÄNTA ${coolLeft} DAGAR</div>` : '')
      + hatTxt + tuneNote(pick.tune);
    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;gap:8px;margin-top:8px';
    const okBtn = document.createElement('button');
    okBtn.className = 'btn amber';
    okBtn.style.margin = '0';
    okBtn.textContent = 'BEKRÄFTA BYTET';
    okBtn.addEventListener('click', () => {
      if (coolLeft) { warn(`EFTER KUPPEN MÅSTE DU VÄNTA ${coolLeft} DAGAR`); return; }
      if (plan.blocked) { warn(plan.blocked); return; }
      if (s.res.pp < pCost) { warn(`KRÄVER ${pCost} \u{2696}\u{FE0F} POLITICAL POWER — DU HAR ${s.res.pp}`); return; }
      const id = natIdeoPick;
      natIdeoPick = null;
      adoptIdeology(id, plan);   // HISTORIENS ÄRR: övergången, omvärldens reaktion
    });
    const noBtn = document.createElement('button');
    noBtn.className = 'btn';
    noBtn.style.margin = '0';
    noBtn.textContent = 'ÅNGRA';
    noBtn.addEventListener('click', () => { natIdeoPick = null; renderNationTab(); });
    btnRow.append(okBtn, noBtn);
    box.appendChild(btnRow);
    body.appendChild(box);
    box.scrollIntoView({ block: 'nearest' });
  }
}

// ---------- HISTORIENS ÄRR: ideologibytet är ett skifte, inte en knapptryckning ----------
// Carl: «att implementera en ideologi i ett särskilt land ska också vara mycket mycket svårare».
// Priset, övergångens längd och kupprisken kommer ur grudges.js (shiftPlan): hur långt den nya
// ideologin ligger från landets rötter. Under övergången (s.ideoShift) skakar landet, missnöjet
// växer och ideologins fördelar slår igenom långsammare — och ett stort skifte kan sluta i en kupp.
function ideoPlanFor(id) {
  const s = state.solo;
  return shiftPlan(s.home, s.nation, id, {
    religion: religionFor(s.home), stability: s.stats?.stability?.total ?? 0,
    midShift: s.ideoShift || null, day: s.clock?.day || 0,
  });
}

function adoptIdeology(id, plan = ideoPlanFor(id)) {
  const s = state.solo;
  const pick = IDEOLOGIES[id];
  if (!s?.nation || !pick || id === s.nation.ideology) return;
  const day = s.clock?.day || 0;
  const from = { ideology: s.nation.ideology, doctrine: s.nation.doctrine };
  s.res.pp -= plan.cost;
  s.nation.ideology = id;
  s.nation.doctrine = pick.doctrines ? Object.keys(pick.doctrines)[0] : null;
  const lawsBefore = { ...s.nation.laws };
  const forced = enforceRequirements(s.nation);
  for (const c of forced) noteLawChange(c, lawsBefore[c], s.nation.laws[c]);   // V5.16: folket märker det
  s.extra.unrest = (s.extra.unrest || 0) + 30;
  s.ideoShift = { from: from.ideology, fromDoc: from.doctrine, to: id, day0: day, days: plan.days, res: plan.res,
    forced: Object.fromEntries(forced.map((c) => [c, lawsBefore[c]])) };
  // omvärlden: länder som nu avskyr dig får en chock direkt — resten driver dit i sin takt
  const cids = globe.countries.map((c) => c.id).filter((cid) => cid !== s.home && !s.claims[cid]);
  const was = new Map(hatersOf(from, s.home, cids, ideoOf, 1).map((h) => [h.cid, h.v]));
  const haters = hatersOf(s.nation, s.home, cids, ideoOf).filter((h) => h.v - (was.get(h.cid) || 0) >= 20);
  for (const h of haters) {
    if (s.rel?.[h.cid] != null) relChange(h.cid, -Math.round((h.v - (was.get(h.cid) || 0)) * 0.5));
  }
  recomputeNation(); renderResbar(); renderNationTab();
  toast(`NY IDEOLOGI: ${pick.icon} ${pick.name.toUpperCase()} — ÖVERGÅNGEN TAR ~${plan.days} DAGAR (MOTSTÅND ${resistanceLabel(plan.res)})`, 'amber', 7000);
  logEvent(`${pick.icon} DU INFÖR ${pick.name.toUpperCase()} — MOTSTÅND ${resistanceLabel(plan.res)}, ÖVERGÅNG ~${plan.days} DAGAR`, { mine: true });
  if (haters.length) {
    const top = haters.slice(0, 4).map((h) => cname(h.cid)).join(', ');
    const more = haters.length > 4 ? ` OCH ${haters.length - 4} LÄNDER TILL` : '';
    toast(`\u{1F525} ${top}${more} HATAR DIN NYA IDEOLOGI — ${haters[0].why}`, 'red', 10000);
    for (const h of haters.slice(0, 5)) logEvent(`\u{1F525} ${cname(h.cid)} HATAR ${pick.name.toUpperCase()} (${hateLabel(h.v)}) — ${h.why}`, { mine: true });
    // en stormakt som avskyr dig ser dig nu som sin huvudfiende
    const world = worldCtx().world;
    const big = haters.filter((h) => h.v >= 75 && !world.aiOwned?.[h.cid]).sort((a, b) => powerOf(world, b.cid) - powerOf(world, a.cid))[0];
    if (state.mode === 'solo' && big && powerOf(world, big.cid) >= 20 && Math.random() < 0.6) provokeColdWar(geoApi(worldCtx()), big.cid, s.home, 'HATAR DIN IDEOLOGI');
  }
  newsFor('ideology', { val: pick.name }, 2);   // V5.20
  offerFlag("ideology", s.nation.ideology);
  if (forced.length) toast('LAGAR TVINGADES OM: ' + forced.map((c) => LAWS[c].name.toUpperCase()).join(', '), 'red', 6000);
}

// Övergångens skakningar som en del av ideologins källa i nationsvärdena
function ideoShiftMods() {
  const s = state.solo;
  return s?.ideoShift ? shiftTurbulence(s.ideoShift, s.clock?.day || 0) : {};
}

function tickIdeoShift() {
  const s = state.solo;
  const sh = s?.ideoShift;
  if (!sh || !s.nation) return;
  const day = s.clock.day;
  const age = day - sh.day0;
  const name = (IDEOLOGIES[sh.to]?.name || sh.to).toUpperCase();
  if (age >= sh.days) {
    s.ideoShift = null;
    recomputeNation();
    toast(`\u{2705} ÖVERGÅNGEN TILL ${name} ÄR FULLBORDAD — LANDET HAR LUGNAT SIG`, 'amber', 8000);
    logEvent(`\u{2705} ÖVERGÅNGEN TILL ${name} ÄR FULLBORDAD`, { mine: true });
    return;
  }
  if (day % 6 === 0) recomputeNation();   // skakningarna klingar av dag för dag
  // missnöjet växer så länge folket står emot
  if (day % 10 === 0) {
    const A = axesOf({ ideology: sh.to }), B = axesOf({ ideology: sh.from });
    const kind = A.auth - B.auth > 15 ? 'frihet' : Math.abs(A.econ - B.econ) > 30 ? 'ekonomi' : 'identitet';
    addGriev(kind, (0.6 + 2.4 * sh.res) * (1 - age / sh.days));
  }
  // varje månad: håller det, eller tar motståndet makten?
  if (age > 0 && age % 30 === 0) {
    const p = shiftRisk(sh.res, sh.to, s.stats?.stability?.total ?? 0);
    if (p > 0 && Math.random() < p) { failIdeoShift(); return; }
    if (p >= 0.03 && !sh.warned) {
      sh.warned = true;
      toast(`\u{26A0}\u{FE0F} MOTSTÅNDET MOT ${name} VÄXER — RISK FÖR KUPP UNDER ÖVERGÅNGEN (${Math.round(p * 100)} % I MÅNADEN)`, 'red', 9000);
      logEvent(`\u{26A0}\u{FE0F} MOTSTÅNDET MOT ${name} VÄXER`, { mine: true });
    }
  }
}

// Skiftet misslyckas: militären och oppositionen tar makten och den förra ideologin återställs
function failIdeoShift() {
  const s = state.solo;
  const sh = s.ideoShift;
  if (!sh) return;
  const failed = (IDEOLOGIES[sh.to]?.name || sh.to).toUpperCase();
  const back = IDEOLOGIES[sh.from];
  s.nation.ideology = sh.from;
  s.nation.doctrine = sh.fromDoc ?? (back?.doctrines ? Object.keys(back.doctrines)[0] : null);
  for (const [cat, law] of Object.entries(sh.forced || {})) {
    const now = s.nation.laws[cat];
    if (law && now !== law) { s.nation.laws[cat] = law; noteLawChange(cat, now, law); }
  }
  const before = { ...s.nation.laws };
  for (const c of enforceRequirements(s.nation)) noteLawChange(c, before[c], s.nation.laws[c]);
  s.ideoShift = null;
  s.ideoCooldown = s.clock.day + 120;
  s.res.pp = Math.floor(s.res.pp * 0.5);
  s.extra.unrest = (s.extra.unrest || 0) + 25;
  s.extra.stability = (s.extra.stability || 0) - 20;
  addGriev('frihet', 10);
  recomputeNation(); renderResbar();
  if ($('#nation').classList.contains('show')) renderNationTab();
  toast(`\u{1F396}\u{FE0F} KUPP! ÖVERGÅNGEN TILL ${failed} MISSLYCKADES — ${(back?.name || sh.from).toUpperCase()} ÅTERSTÄLLS OCH HALVA DIN POLITISKA MAKT ÄR BORTA`, 'red', 12000);
  logEvent(`\u{1F396}\u{FE0F} KUPP — ÖVERGÅNGEN TILL ${failed} MISSLYCKADES`, { mine: true, war: true });
  newsFor('ideology', { val: back?.name || sh.from }, 2);
}

// ---------- FORSKNING-fliken ----------
// V5: BLOCK — grunda en faktion och bjud in länder
let blocPick = [];
// 5.39 HANDELN: fliken
let tradeQuery = '', tradeFilter = 'alla';
function renderTradeTab(body) {
  const s = state.solo;
  body.innerHTML = '';
  const t = tradeNow(true);
  if (!t) { body.textContent = 'HANDELN RÄKNAS FRAM …'; return; }
  const h = tradeState(s);
  const inc = tradeIncome(t.ratio, moneyPerDay());
  const pct = Math.round((t.ratio - 1) * 100);
  const nFta = Object.keys(h.fta).length;
  const bloc = s.bloc?.rules?.includes('trade') ? s.bloc : null;
  const nBloc = bloc ? bloc.members.filter((m) => m !== s.home).length : 0;
  const nBond = t.list.filter((f) => f.bond).length;
  const g = document.createElement('div');
  g.className = 'natgroup';
  g.innerHTML = `<div class="gtitle">\u{25B8} \u{1F6A2} HANDELN</div>
    <div style="font-size:7px;line-height:2;color:var(--holo-dim)">
    HANDELN MOT START: <b style="color:${pct >= 0 ? '#4ae37a' : 'var(--red)'}">${pct >= 0 ? '+' : ''}${pct} %</b>
    &nbsp;\u{00B7}&nbsp; PENGAR FRÅN HANDELN: <b style="color:${inc >= 0 ? '#4ae37a' : 'var(--red)'}">${inc >= 0 ? '+' : ''}${money(Math.round(inc))}/DAG</b><br>
    FRI HANDEL: <b>${Math.round(t.freeShare * 100)} %</b> AV FLÖDET (${nFta} AVTAL${bloc ? `, ${nBloc} I BLOCKET ${bloc.name.toUpperCase()}` : ''})
    &nbsp;\u{00B7}&nbsp; DIN TULL: <b>${s.budget?.cur?.reg?.tariff ?? 5} %</b> (BUDGET \u{2192} VARDAGEN)
    &nbsp;\u{00B7}&nbsp; EMBARGON: <b>${t.embargoes}</b>
    ${nBond ? `<br><span style="color:#ffb03a">\u{1F985} DIKTATURBANDET: ${nBond} LÄNDER HANDLAR MED DIG UTAN FRIKTION OCH NÄSTAN UTAN TULL</span>` : ''}
    ${s.sanction ? `<br><span style="color:var(--red)">${s.sanction.icon} ${s.sanction.name}: FRIHANDELN SKYDDAR ${Math.round(t.freeShare * 100)} % AV HANDELN</span>` : ''}
    </div>
    <div style="font-size:6px;line-height:1.9;color:var(--holo-dim);margin-top:4px">FRIHANDEL GÄLLER FULLT UT: ETT FRIHANDELSAVTAL ELLER ETT FRIHANDELSBLOCK TAR BORT ALLA TULLAR ÅT BÅDA HÅLL, SANKTIONERNA GÄLLER INTE MELLAN ER OCH RÅVARUAVTALEN BLIR BILLIGARE. MER HANDEL ÄN VID START GER PENGAR, BNP OCH INDUSTRI VARJE DAG.</div>`;
  if (h.hist.length > 1) {
    const max = Math.max(150, ...h.hist.map((x) => x[1]));
    const w = 260, hh = 46;
    const pts = h.hist.map((x, i) => `${Math.round(i * w / (h.hist.length - 1))},${Math.round(hh - x[1] / max * hh)}`).join(' ');
    g.insertAdjacentHTML('beforeend', `<svg width="${w}" height="${hh + 2}" style="display:block;margin-top:4px"><line x1="0" x2="${w}" y1="${Math.round(hh - 100 / max * hh)}" y2="${Math.round(hh - 100 / max * hh)}" stroke="#555" stroke-dasharray="3 3"/><polyline points="${pts}" fill="none" stroke="#4ae37a" stroke-width="2"/></svg>`);
  }
  body.appendChild(g);
  // partnerna
  const p = document.createElement('div');
  p.className = 'natgroup';
  p.innerHTML = `<div class="gtitle">\u{25B8} HANDELSPARTNERNA</div>`;
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px;align-items:center';
  const q = document.createElement('input');
  q.className = 'lawsearch';
  q.placeholder = 'SÖK LAND …';
  q.value = tradeQuery;
  q.style.cssText = 'font:inherit;font-size:7px;padding:3px 5px;min-width:120px';
  bar.appendChild(q);
  for (const [id, lbl] of [['alla', 'ALLA'], ['fri', 'FRIHANDEL'], ['granne', 'GRANNAR'], ['diktatur', 'DIKTATURBAND'], ['tull', 'TULLAR'], ['emb', 'EMBARGO']]) {
    const b = document.createElement('button');
    b.className = 'tbtn' + (tradeFilter === id ? ' on' : '');
    b.style.cssText = 'font-size:6px;padding:3px 5px';
    b.textContent = lbl;
    b.addEventListener('click', () => { tradeFilter = id; renderTradeTab(body); });
    bar.appendChild(b);
  }
  p.appendChild(bar);
  const list = document.createElement('div');
  p.appendChild(list);
  const draw = () => {
    const qq = tradeQuery.trim().toUpperCase();
    const rows = t.list.filter((f) => {
      if (qq && !cname(f.cid).includes(qq)) return false;
      if (tradeFilter === 'fri') return f.free;
      if (tradeFilter === 'granne') return f.near;
      if (tradeFilter === 'diktatur') return f.bond;
      if (tradeFilter === 'tull') return !f.free && (f.myT + f.thT) > 8;
      if (tradeFilter === 'emb') return f.emb;
      return true;
    }).slice(0, 40);
    const top = t.list[0]?.flow || 1;
    list.innerHTML = '';
    for (const f of rows) {
      const r = document.createElement('div');
      r.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:7px;padding:3px 0;border-bottom:1px solid rgba(120,160,200,.12)';
      const tags = f.tags.filter((x) => x !== 'tariff' || !f.free).map((x) => {
        const [ic, nm, col] = TAG_INFO[x] || ['', x, '#aaa'];
        return `<span style="color:${col};white-space:nowrap">${ic} ${x === 'tariff' ? `TULL ${f.myT}/${f.thT} %` : nm}</span>`;
      }).join(' ');
      r.innerHTML = `<span style="min-width:110px">${cname(f.cid)}</span>
        <span style="flex:0 0 70px;height:6px;background:rgba(120,160,200,.15);position:relative"><span style="position:absolute;inset:0;width:${Math.max(2, Math.round(f.flow / top * 100))}%;background:${f.free ? '#4ae37a' : f.emb ? 'var(--red)' : '#9fd3ff'}"></span></span>
        <span style="min-width:34px;text-align:right">${f.flow.toFixed(1)}</span>
        <span style="flex:1;font-size:6px;line-height:1.8">${tags}</span>`;
      const btns = tradePactButtons({ id: f.cid, name: globe.getCountry(f.cid)?.name || '?' });
      btns.style.cssText = 'display:flex;gap:3px;flex-wrap:nowrap';
      btns.querySelectorAll('button').forEach((b) => { b.style.fontSize = '6px'; b.style.padding = '3px 4px'; });
      r.appendChild(btns);
      list.appendChild(r);
    }
    if (!rows.length) list.innerHTML = '<div style="font-size:7px;color:var(--holo-dim)">INGA LÄNDER MATCHAR.</div>';
  };
  q.addEventListener('input', () => { tradeQuery = q.value; draw(); });
  draw();
  body.appendChild(p);
}

function renderBlocTab(body) {
  const s = state.solo;
  const b = myBloc();
  body.innerHTML = '';
  if (b) {
    const kinds = b.rules.map((r) => `${BLOC_RULES[r].icon} ${BLOC_RULES[r].name}`).join(' \u{2022} ');
    const head = document.createElement('div');
    head.className = 'natgroup';
    head.innerHTML = `<div class="gtitle">\u{1F91D} ${b.name}</div>`
      + `<div style="font-size:7px;color:var(--amber);line-height:2">${kinds}</div>`
      + (b.rules.includes('ideology')
        ? `<div style="font-size:6px;color:var(--holo-dim);line-height:2">BARA ${IDEOLOGIES[b.ideology]?.name.toUpperCase()} SLÄPPS IN</div>` : '')
      + `<div style="font-size:7px;color:var(--holo);line-height:2;margin-top:6px">MEDLEMMAR (${b.members.length}):</div>`
      + `<div style="font-size:7px;color:var(--text);line-height:2">${b.members.map((m) => cname(m)).join(' \u{2022} ')}</div>`;
    body.appendChild(head);
    const tip = document.createElement('div');
    tip.style.cssText = 'font-size:6px;color:var(--holo-dim);line-height:2;margin-top:8px';
    tip.textContent = `BJUD IN FLER GENOM ATT KLICKA PÅ ETT LAND PÅ GLOBEN (${BLOC_INVITE_COST} \u{2696}\u{FE0F} PER INBJUDAN).`;
    body.appendChild(tip);
    renderRivalBlocs(body);
    return;
  }
  body.innerHTML = `<div style="font-size:7px;color:var(--holo-dim);line-height:2;margin-bottom:10px">`
    + `GRUNDA ETT EGET BLOCK FÖR ${BLOC_FOUND_COST} \u{2696}\u{FE0F} (DU HAR ${s.res.pp}). `
    + `VÄLJ EN ELLER FLERA REGLER — DE KAN KOMBINERAS.</div>`;
  const list = document.createElement('div');
  for (const [rid, r] of Object.entries(BLOC_RULES)) {
    const row = document.createElement('button');
    row.className = 'lawopt' + (blocPick.includes(rid) ? ' cur' : '');
    row.style.cssText = 'display:block;width:100%;text-align:left;margin:5px 0;padding:8px 10px;line-height:1.9';
    row.innerHTML = `${r.icon} <b>${r.name}</b><br><span style="font-size:6px;color:var(--holo-dim)">${r.desc}</span>`;
    row.addEventListener('click', () => {
      blocPick = blocPick.includes(rid) ? blocPick.filter((x) => x !== rid) : [...blocPick, rid];
      renderNationTab();
    });
    list.appendChild(row);
  }
  body.appendChild(list);
  const go = document.createElement('button');
  go.className = 'btn amber';
  go.textContent = blocPick.length ? '\u{1F91D} GRUNDA BLOCKET' : 'VÄLJ MINST EN REGEL';
  go.disabled = !blocPick.length || s.res.pp < BLOC_FOUND_COST;
  go.addEventListener('click', () => {
    if (s.res.pp < BLOC_FOUND_COST) { warn(`KRÄVER ${BLOC_FOUND_COST} \u{2696}\u{FE0F}`); return; }
    foundBloc([...blocPick]);
    blocPick = [];
  });
  body.appendChild(go);
  renderRivalBlocs(body);
}

// V5: KABINETTET — ministrar med egna ideologier.
// V5.28 (Carl 12-08): välj bland kandidater ur alla ideologier och yrken, ålder och utbildning spelar roll,
// nivåerna har inget tak, och makten frestar — korrupta och uppköpta ministrar avslöjas i händelserna.
let cabPick = null;   // { post, list } — kandidaterna som visas för en post
const pct = (x) => `${Math.round(x * 100)} %`;
function minCard(m, post, opts = {}) {
  const s = state.solo;
  const lv = levelOf(m), clash = clashOf(s.nation, m);
  const eff = clashEff(clash);
  const col = clash === 0 ? '#4ae37a' : clash === 1 ? 'var(--amber)' : 'var(--red)';
  const I = IDEOLOGIES[m.ideo];
  const comp = competence(m, post);
  const press = pressLevelNow();
  const hon = integrity(m);
  // hedern syns bara ungefär, och bara med en fri press (eller när den redan är avslöjad)
  const honTxt = press >= 3 || m.exposed ? (hon >= 70 ? 'HÖG' : hon >= 40 ? 'MEDEL' : 'LÅG') : '?';
  const mult = ministerMult(s.nation, m, post);   // KABINETTET V2: + humör, lojalitet och ledighet
  const mods = {};
  for (const [k, v] of Object.entries(POSTS[post].mods)) { const x = Math.round(v * mult); if (x) mods[k] = x; }
  const traits = (m.traits || []).map((t) => TRAITS[t]).filter(Boolean)
    .map((T) => `<span class="mintr" title="${escHtml(T.desc)}">${T.icon} ${T.name}</span>`).join(' ');
  // KABINETTET V3: profilen — kön, ålder, lojalitet och ideologi
  const prof = profileOf(m, s.nation).map((P) => `<span class="mintr ${P.good ? 'pgood' : 'pbad'}" title="${escHtml(P.txt)}">${P.icon} ${P.name}</span>`).join(' ');
  const r = rumorOf(m, press);
  const rum = r === 'bought' ? `<br><span style="color:var(--red)">\u{1F575}\u{FE0F} AVSLÖJAD: UPPKÖPT AV ${escHtml(m.bought.by)} \u{2014} SABOTERAR</span>`
    : r === 'corrupt' ? `<br><span style="color:var(--red)">\u{1F4B0} AVSLÖJAD: KORRUPT \u{2014} GÖR ETT SÄMRE JOBB</span>`
    : r === 'rumor' ? `<br><span style="color:var(--amber)">\u{2753} RYKTEN I PRESSEN OM MUTOR</span>` : '';
  const next = xpToNext(m), rate = xpRate(m, post);
  // KABINETTET V2: generationen, humöret och lojaliteten
  const G = GENS[m.gen] || null, young = isGenz(m), mk = moodOf(m), M = MOODS[mk];
  const loy = Math.round(m.loy ?? 60);
  const moodCol = mk === 'glad' ? '#4ae37a' : mk === 'nojd' ? 'var(--text)' : 'var(--red)';
  const v2 = `<br>${young ? '<span class="minung">\u{1F9E2} UNG</span> ' : ''}${G ? `${G.icon} ${G.name} \u{2022} ` : ''}`
    + `<span style="color:${moodCol}">${M.icon} ${M.name}</span> \u{2022} \u{1F91D} LOJAL ${loy}`
    + ((m.off || 0) > 0 ? ` \u{2022} <span style="color:var(--amber)">\u{1F3D6}\u{FE0F} LEDIG ${m.off} D</span>` : '')
    + (young ? ` <span style="color:var(--holo-dim)">(XP \u{00D7}${rate.toFixed(1).replace('.', ',')})</span>` : '');
  return `${m.n.toUpperCase()} \u{2022} ${Math.floor(m.age ?? 50)} ÅR \u{2022} ${FIELDS[m.field]?.icon || ''} ${FIELDS[m.field]?.name || ''}${POSTS[post].fields.includes(m.field) ? ' \u{2714}' : ''} \u{2022} \u{1F393} ${EDU[m.edu ?? 2]?.name || ''}`
    + `<br>${I?.icon || ''} ${(I?.name || '?').toUpperCase()} <span style="color:${col}">\u{2022} LOJALITET ${pct(eff)}${clash >= 2 ? ' \u{2022} SKAPAR ORO' : ''}</span>`
    + v2
    + `<br><span style="color:var(--amber)">\u{1F396}\u{FE0F} NIVÅ ${lv} ${levelTitle(lv)} \u{2022} \u{00D7}${levelMultOf(m).toFixed(1)}</span>`
    + (opts.cand ? '' : ` <span style="color:var(--holo-dim)">(NÄSTA OM ${Math.ceil(next / rate)} DAGAR)</span>`)
    + `<br>KOMPETENS ${pct(comp)} \u{2022} HEDER ${honTxt} \u{2022} KARISMA ${m.cha ?? 50}${traits ? '<br>' + traits : ''}`
    + (prof ? `<br><span class="minprof">${young ? (konOf(m) === 'k' ? '\u{1F467} TJEJ' : '\u{1F466} KILLE') : konOf(m) === 'k' ? '\u{1F469} KVINNA' : '\u{1F468} MAN'} ${prof}</span>` : '')
    + (isDeep(m) && !opts.cand ? `<br><span style="color:var(--red)">\u{26A0}\u{FE0F} ${M.name} \u{2014} KAN SABOTERA MED FLIT. PEPPA, SAMTALA ELLER GE LEDIGT!</span>` : '')
    + `<br><span style="color:var(--holo-dim)">${modSummary(mods, 4) || 'INGEN EFFEKT'}</span>${opts.cand ? '' : rum}`;
}
function appointMinister(pid, m) {
  const s = state.solo;
  const cost = appointCost(m);
  if (s.res.pp < cost) { warn(`KRÄVER ${cost} \u{2696}\u{FE0F}`); return; }
  s.res.pp -= cost;
  const old = s.nation.cabinet[pid];
  m.since = s.clock.day;
  s.nation.cabinet[pid] = m;
  const re = appointReaction(s.nation, m, { demo: demoNow() });
  if (re.unrest) s.extra.unrest = (s.extra.unrest || 0) + Math.round(re.unrest);
  if (re.approval) s.extra.approval = (s.extra.approval || 0) + Math.round(re.approval);
  if (re.stability) s.extra.stability = (s.extra.stability || 0) + Math.round(re.stability);
  for (const [k, x] of re.griev) addGriev(k, x);
  cabPick = null;
  recomputeNation(); renderResbar(); renderNationTab();
  const post = POSTS[pid];
  toast(`${post.icon} ${m.n.toUpperCase()} TILLTRÄDER SOM ${post.name}${re.text ? ' \u{2014} ' + re.text : ''}`, re.unrest > 2 || re.approval < -2 ? 'red' : 'amber', 7000);
  logEvent(`${post.icon} ${m.n.toUpperCase()} NY ${post.name}${old ? ` (EFTER ${old.n.toUpperCase()})` : ''}${re.text ? ' \u{2014} ' + re.text : ''}`, { mine: true });
  newsFor('minister_new', { minister: m.n, post: post.sv });
}
function fireMinister(pid) {
  const s = state.solo, m = s.nation.cabinet[pid];
  if (!m) return;
  if (s.res.pp < FIRE_COST) { warn(`KRÄVER ${FIRE_COST} \u{2696}\u{FE0F}`); return; }
  s.res.pp -= FIRE_COST;
  const crook = m.exposed && (m.bought || m.corrupt > 0.1);
  const loved = !crook && ((m.cha ?? 50) >= 75 || m.traits?.includes('folkkar'));
  if (crook) s.extra.approval = (s.extra.approval || 0) + 3;
  if (loved) { s.extra.approval = (s.extra.approval || 0) - 3; s.extra.unrest = (s.extra.unrest || 0) + 2; }
  if (m.bought?.cid) relChange(m.bought.cid, -15);
  s.nation.cabinet[pid] = null;
  recomputeNation(); renderResbar(); renderNationTab();
  toast(`\u{1F6AA} ${m.n.toUpperCase()} ÄR AVSKEDAD${crook ? ' \u{2014} FOLKET APPLÅDERAR' : loved ? ' \u{2014} FOLKET SÖRJER SIN FAVORIT' : ''}`, crook ? 'amber' : '', 6000);
  logEvent(`\u{1F6AA} ${m.n.toUpperCase()} (${POSTS[pid].name}) AVSKEDAD`, { mine: true });
  newsFor('minister_fired', { minister: m.n, post: POSTS[pid].sv });
}
// KABINETTET V2: samtalen med ministern (PEPPA, TILLRÄTTAVISA, SAMTAL, GE LEDIGT)
function talkMinister(pid, kind) {
  const s = state.solo, m = s.nation.cabinet[pid], T = TALK[kind];
  if (!m || !T) return;
  const why = talkBlocked(m, kind, s.clock.day);
  if (why) { warn(why); return; }
  if (s.res.pp < T.pp) { warn(`KRÄVER ${T.pp} \u{2696}\u{FE0F}`); return; }
  s.res.pp -= T.pp;
  const o = talkTo(m, kind, { day: s.clock.day });
  if (o.approval) s.extra.approval = (s.extra.approval || 0) + o.approval;
  if (o.reveal) newsFor('minister_scandal', { minister: m.n, post: POSTS[pid].sv });
  else if (!o.good && kind !== 'ledig') newsFor('minister_genz', { minister: m.n, post: POSTS[pid].sv });
  toast(`${T.icon} ${o.text}`, o.good ? 'amber' : 'red', 6500);
  logEvent(`${T.icon} ${T.name}: ${o.text}`, { mine: true });
  recomputeNation(); renderResbar(); renderNationTab();
}
function renderCabinetTab(body) {
  const s = state.solo;
  s.nation.cabinet ||= {};
  const loyalty = loyaltyLevel(s.nation), demo = demoNow();
  const loyTxt = loyalty >= 4 ? 'HELT LINJETROGET — KANDIDATERNA DELAR DIN IDEOLOGI'
    : loyalty >= 2 ? 'DELVIS LINJETROGET — DE FLESTA FÖLJER PARTILINJEN'
    : 'FRITT — KANDIDATERNA KOMMER UR HELA DET POLITISKA SPANNET';
  const demoTxt = demo >= 6 ? `DEMOKRATIINDEX ${demo.toFixed(1).replace('.', ',')} \u{2014} ETT KONTROVERSIELLT VAL GER DEBATT, PROTESTER OCH SÄMRE OPINION. FRI PRESS AVSLÖJAR MUTOR.`
    : demo >= 4 ? `DEMOKRATIINDEX ${demo.toFixed(1).replace('.', ',')} \u{2014} GRÄL I PARTIET OCH PÅ GATORNA VID KONTROVERSIELLA VAL.`
    : `DEMOKRATIINDEX ${demo.toFixed(1).replace('.', ',')} \u{2014} INGEN DEBATT. MEN GENERALERNA MUTTRAR, OCH MAKTEN KORRUMPERAR FORTARE NÄR INGEN GRANSKAR.`;
  const filled = POST_IDS.filter((p) => s.nation.cabinet[p]);
  const avg = filled.length ? filled.reduce((a, p) => a + levelOf(s.nation.cabinet[p]), 0) / filled.length : 0;
  body.innerHTML = `<div style="font-size:7px;color:var(--holo-dim);margin-bottom:10px;line-height:2">`
    + `${filled.length}/${POST_IDS.length} POSTER BESATTA${filled.length ? ` \u{2022} SNITTNIVÅ ${avg.toFixed(1).replace('.', ',')}` : ''}. `
    + `VÄLJ MINISTER BLAND KANDIDATER (${MINISTER_COST} \u{2696}\u{FE0F} + 6 PER NIVÅ DE REDAN HAR). UTBILDNING, YRKE OCH ÅLDER AVGÖR HUR BRA OCH HUR FORT DE LÄR SIG. `
    + `NIVÅERNA HAR INGET TAK \u{2014} MEN MAKT KORRUMPERAR, OCH ANDRA LÄNDER, BOLAG OCH GÄNG FÖRSÖKER KÖPA DINA MINISTRAR.`
    + `<br><span style="color:var(--holo)">\u{1F9E2} UNGA MINISTRAR (18\u{2013}29): GER MYCKET MER ERFARENHET \u{2014} MEN STÄLLER TILL DET MER. UNGA KILLAR LÄR SIG ÄNNU FORTARE MEN ÄR IMPULSIVA OCH OFTA MINDRE LOJALA. UNGA TJEJER ÄR LOJALARE MEN PINSAMMARE OCH KÄNSLIGARE \u{2014} OCH GÖR DU DEM RASANDE, FÖRKROSSADE ELLER DJUPT KRÄNKTA KAN DE SABOTERA MED FLIT. KÖN, ÅLDER, LOJALITET OCH IDEOLOGI GER VARJE MINISTER EGNA FÖRDELAR OCH NACKDELAR.</span>`
    + `<br><span style="color:var(--amber)">${loyTxt}</span><br><span style="color:var(--holo-dim)">${demoTxt}</span>`
    + (ministerRule(s.nation).txt ? `<br><span style="color:var(--holo)" data-minrule="1">\u{1F454} MINISTERREGLERNA: ${ministerRule(s.nation).txt}</span>` : '')
    + '</div>';
  renderFamily(body);   // 5.35 FAMILJEN I REGERINGEN
  for (const [pid, post] of Object.entries(POSTS)) {
    const m = s.nation.cabinet[pid];
    const row = document.createElement('div');
    row.className = 'cabrow';
    row.dataset.post = pid;
    row.innerHTML = `<div class="cabname">${post.icon} ${post.name}<small style="display:block;color:var(--holo-dim)">${post.fields.map((f) => FIELDS[f].icon).join(' ')}</small></div>`
      + (m ? `<div class="cabinfo">${minCard(m, pid)}<div class="cabtalk"></div></div>`
        : `<div class="cabinfo" style="color:var(--holo-dim)">POSTEN ÄR VAKANT \u{2022} ${modSummary(post.mods, 3)}</div>`);
    const btns = document.createElement('div');
    btns.className = 'cabbtns';
    const pickB = document.createElement('button');
    pickB.className = 'armybtn';
    pickB.innerHTML = cabPick?.post === pid ? 'STÄNG' : m ? 'BYT UT' : 'VÄLJ<br>MINISTER';
    pickB.addEventListener('click', () => {
      cabPick = cabPick?.post === pid ? null : { post: pid, list: makeCandidates(s.nation, pid, 5, { demo, home: s.home, day: s.clock.day }) };
      renderNationTab();
    });
    btns.appendChild(pickB);
    if (m) {
      const fb = document.createElement('button');
      fb.className = 'armybtn';
      fb.innerHTML = `AVSKEDA<br>${FIRE_COST} \u{2696}\u{FE0F}`;
      fb.addEventListener('click', () => fireMinister(pid));
      btns.appendChild(fb);
      // KABINETTET V2: samtalen
      const tk = row.querySelector('.cabtalk');
      for (const k of TALK_IDS) {
        const T = TALK[k], why = talkBlocked(m, k, s.clock.day);
        const tb = document.createElement('button');
        tb.className = 'lawopt';
        tb.dataset.talk = k;
        tb.title = T.desc;
        tb.innerHTML = `${T.icon} ${T.name}${T.pp ? ` ${T.pp} \u{2696}\u{FE0F}` : ''}${why ? ` <small>${why}</small>` : ''}`;
        tb.disabled = !!why || s.res.pp < T.pp;
        tb.addEventListener('click', () => talkMinister(pid, k));
        tk.appendChild(tb);
      }
    }
    row.appendChild(btns);
    body.appendChild(row);
    if (cabPick?.post === pid) {
      const box = document.createElement('div');
      box.className = 'cabcands';
      box.innerHTML = `<div class="gtitle">▸ KANDIDATER TILL ${post.name}</div>`;
      cabPick.list.forEach((c, i) => {
        const cr = document.createElement('div');
        cr.className = 'cabrow cand';
        const re = appointReaction(s.nation, c, { demo });
        cr.innerHTML = `<div class="cabinfo">${minCard(c, pid, { cand: true })}`
          + (re.text ? `<br><span style="color:${re.unrest > 2 || re.approval < -2 ? 'var(--red)' : 'var(--amber)'}">\u{1F4E2} ${re.text}</span>` : '') + '</div>';
        const b = document.createElement('button');
        b.className = 'armybtn';
        b.dataset.cand = String(i);
        b.innerHTML = `TILLSÄTT<br>${appointCost(c)} \u{2696}\u{FE0F}`;
        b.disabled = s.res.pp < appointCost(c);
        b.addEventListener('click', () => appointMinister(pid, c));
        cr.appendChild(b);
        box.appendChild(cr);
      });
      const rr = document.createElement('button');
      rr.className = 'lawopt';
      rr.innerHTML = `\u{1F504} NYA KANDIDATER \u{2014} ${REROLL_COST} \u{2696}\u{FE0F}`;
      rr.addEventListener('click', () => {
        if (s.res.pp < REROLL_COST) { warn(`KRÄVER ${REROLL_COST} \u{2696}\u{FE0F}`); return; }
        s.res.pp -= REROLL_COST;
        cabPick.list = makeCandidates(s.nation, pid, 5, { demo, home: s.home, day: s.clock.day });
        renderResbar(); renderNationTab();
      });
      box.appendChild(rr);
      // KABINETTET V2: bara unga kandidater
      const yb = document.createElement('button');
      yb.className = 'lawopt';
      yb.dataset.young = '1';
      yb.innerHTML = `\u{1F9E2} BARA UNGA KANDIDATER (18\u{2013}29) \u{2014} ${REROLL_COST} \u{2696}\u{FE0F}`;
      // V5.31: ministerreglerna kan stänga ute de unga (lägsta ålder eller partiveteraner)
      if (!youngAllowed(s.nation)) { yb.disabled = true; yb.innerHTML += ' <small>\u{1F512} MINISTERREGLERNA TILLÅTER INGA UNGA</small>'; }
      yb.addEventListener('click', () => {
        if (s.res.pp < REROLL_COST) { warn(`KRÄVER ${REROLL_COST} \u{2696}\u{FE0F}`); return; }
        s.res.pp -= REROLL_COST;
        cabPick.list = makeCandidates(s.nation, pid, 5, { demo, home: s.home, day: s.clock.day, young: true });
        renderResbar(); renderNationTab();
      });
      box.appendChild(yb);
      body.appendChild(box);
    }
  }
}
// ----- händelserna: c.min, {minister}/{fornamn}/{post}/{kopare} och min…-valen -----
function minEventVars(filter) {
  const s = state.solo;
  const p = ministerPick(s.nation, filter, s.clock?.day || 0) || ministerPick(s.nation, 'any', s.clock?.day || 0);
  if (!p) return { minister: 'ministern', fornamn: 'ministern', post: 'ministern', kopare: 'en okänd köpare', ...pronVars('m') };
  return { minId: p.m.id, minPost: p.post, minister: p.m.n, fornamn: p.m.first || p.m.n.split(' ')[0], post: POSTS[p.post].sv, kopare: p.m.bought?.by?.toLowerCase?.() || 'en okänd köpare', ...pronVars(konOf(p.m)) };
}
function minOf(ch) {
  const v = ch?.vars, m = v?.minPost && state.solo?.nation?.cabinet?.[v.minPost];
  return m && m.id === v.minId ? m : null;
}
// KABINETTET V2: + minHumor ±N (med minKansla 'sur'|'krankt'|'ledsen'|'arg'), minLojal ±N, minKorr ±N (procentenheter), minLedig N dagar
const minChoiceAny = (ch) => ch && (ch.minXp || ch.minAvgang || ch.minRen || ch.minMuta || ch.minHeder || ch.minAvslojad
  || ch.minHumor || ch.minLojal || ch.minKorr || ch.minLedig);
function applyMinChoice(ch) {
  if (!minChoiceAny(ch)) return;
  const s = state.solo, m = minOf(ch);
  if (!m) return;
  const pid = ch.vars.minPost;
  if (ch.minXp) m.xp = Math.max(0, (m.xp || 0) + ch.minXp);
  if (ch.minHeder) m.int = Math.max(0, Math.min(100, (m.int ?? 50) + ch.minHeder));
  if (ch.minMuta) m.corrupt = Math.min(1, (m.corrupt || 0) + 0.3);
  if (ch.minHumor) { if (ch.minHumor < 0) moodShift(m, ch.minHumor, ch.minKansla); else { m.hum = Math.min(100, (m.hum ?? 62) + ch.minHumor); if (m.hum >= 45) m.kansla = null; } }
  if (ch.minLojal) loyShift(m, ch.minLojal);
  if (ch.minKorr && !m.bought) m.corrupt = Math.max(0, Math.min(1, (m.corrupt || 0) + ch.minKorr / 100));
  if (ch.minLedig) { m.off = Math.max(m.off || 0, ch.minLedig); m.leave = s.clock.day; }
  if (ch.minAvslojad) { m.exposed = true; m.scandals = (m.scandals || 0) + 1; newsFor('minister_scandal', { minister: m.n, post: POSTS[pid].sv }); }
  if (ch.minRen) {
    if (m.bought?.cid) relChange(m.bought.cid, -20);
    m.corrupt = 0; m.bought = null; m.exposed = false;
  }
  if (ch.minAvgang) {
    if (m.bought?.cid) relChange(m.bought.cid, -15);
    s.nation.cabinet[pid] = null;
    logEvent(`\u{1F6AA} ${m.n.toUpperCase()} (${POSTS[pid].name}) LÄMNAR REGERINGEN`, { mine: true });
  }
  recomputeNation();
}
function minEffectBits(ch) {
  if (!minChoiceAny(ch)) return [];
  const who = (ch.vars?.fornamn || 'MINISTERN').toUpperCase();
  const out = [];
  if (ch.minXp) out.push(`<span class="${ch.minXp > 0 ? 'ep' : 'en'}">\u{1F396}\u{FE0F} ${who} ${ch.minXp > 0 ? '+' : ''}${ch.minXp} DAGARS ERFARENHET</span>`);
  if (ch.minHeder) out.push(`<span class="${ch.minHeder > 0 ? 'ep' : 'en'}">\u{1F607} HEDER ${ch.minHeder > 0 ? '+' : ''}${ch.minHeder}</span>`);
  if (ch.minMuta) out.push(`<span class="en">\u{1F4B0} ${who} BLIR KORRUPT</span>`);
  if (ch.minAvslojad) out.push(`<span class="ec">\u{1F4F0} ALLA FÅR VETA</span>`);
  if (ch.minRen) out.push(`<span class="ep">\u{1F9FC} ${who} BÖRJAR OM MED RENT MJÖL</span>`);
  if (ch.minAvgang) out.push(`<span class="ec">\u{1F6AA} ${who} LÄMNAR POSTEN</span>`);
  if (ch.minHumor) out.push(`<span class="${ch.minHumor > 0 ? 'ep' : 'en'}">${ch.minHumor > 0 ? MOODS.glad.icon : MOODS[ch.minKansla]?.icon || MOODS.sur.icon} ${who} ${ch.minHumor > 0 ? 'GLADARE' : MOODS[ch.minKansla]?.name || 'SURARE'}</span>`);
  if (ch.minLojal) out.push(`<span class="${ch.minLojal > 0 ? 'ep' : 'en'}">\u{1F91D} LOJALITET ${ch.minLojal > 0 ? '+' : ''}${ch.minLojal}</span>`);
  if (ch.minKorr) out.push(`<span class="${ch.minKorr < 0 ? 'ep' : 'en'}">\u{1F4B0} KORRUPTION ${ch.minKorr > 0 ? '+' : ''}${ch.minKorr} %</span>`);
  if (ch.minLedig) out.push(`<span class="ec">\u{1F3D6}\u{FE0F} ${who} LEDIG ${ch.minLedig} DAGAR</span>`);
  return out;
}

// ---------- V5.15: FORSKNINGEN UTAN TAK ----------
// Forskningspoäng per dag: en grundpoäng + Research output (raw, utan tak) +
// rikets VERKLIGA FoU (Världsbankens "Forskning" i % av BNP gånger rikets
// dagsinkomst — fler och rikare länder forskar mer) + stadsbyggnader.
function researchIncome() {
  const s = state.solo;
  const raw = Math.max(0, s.stats?.research?.raw ?? s.stats?.research?.total ?? 0);
  const rdPct = s.rdNow ?? 1;
  const bld = buildingYield().rp;   // V5.17: efter stadens storlek
  const base = 1, stat = raw * 0.08, rd = (rdPct / 100) * moneyPerDay() * 3;
  return { base, stat, rd, rdPct, bld, total: base + stat + rd + bld };
}
// takten: hög Research output gör att varje projekt går fortare
function researchSpeed() {
  return 1 + Math.max(0, state.solo.stats?.research?.raw ?? 0) / 250;
}
// fler forskargrupper: ett projekt till per 80 i Research output
function researchSlots() {
  return 1 + Math.floor(Math.max(0, state.solo.stats?.research?.raw ?? 0) / 80);
}
const RESEARCH_QUEUE_MAX = 12;
// De projekt som forskas på just nu: de första i kön som får plats, men en
// gren tar en nivå i taget och en nivå väntar på sina förkunskaper.
function activeResearch() {
  const s = state.solo;
  const slots = researchSlots();
  const out = [];
  const busy = new Set();
  for (const rq of s.researchQueue || []) {
    if (out.length >= slots) break;
    const wait = busy.has(rq.branch) || missingNeeds(s.nation, rq.branch, rq.tier - 1).length > 0;
    busy.add(rq.branch);
    if (!wait) out.push(rq);
  }
  return out;
}

function unitUpText(u) {
  return UNIT_STATS.filter((x) => u[x.k]).map((x) => `${x.icon} ${x.name} ${x.fmt(u[x.k])}`).join(' \u{00B7} ');
}

function renderResearchTab(body) {
  const s = state.solo;
  const q = s.researchQueue || [];
  const inc = researchIncome();
  const speed = researchSpeed();
  const slots = researchSlots();
  const f1 = (v) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10);
  body.innerHTML = `<div class="reshead">DU HAR <b>${s.res.rp} \u{1F52C}</b> FORSKNINGSPOÄNG · <b>+${f1(inc.total)}</b> PER DAG`
    + `<small>${inc.base} GRUND + ${f1(inc.stat)} RESEARCH OUTPUT + ${f1(inc.rd)} FOU (${fmtNum(inc.rdPct)} % AV BNP) + ${inc.bld} BYGGNADER — INGET TAK</small>`
    + `<small>TAKT <b>\u{00D7}${speed.toFixed(2)}</b> \u{00B7} <b>${slots}</b> PROJEKT SAMTIDIGT (ETT TILL PER 80 RESEARCH OUTPUT) \u{00B7} GENOMBROTT OCH BAKSLAG KAN HÄNDA</small>`
    + `<small>FORSKNINGEN FLYTTAR STATISTIKEN DIREKT (HÅLL MUSEN ÖVER EN NIVÅ) OCH DÄMPAR MISSNÖJET: ${calmShort()}</small></div>`;
  // FORSKNINGSKÖN högst upp: vad som pågår och vad som står på tur
  const active = activeResearch();
  const qbox = document.createElement('div');
  qbox.id = 'resqueue';
  qbox.innerHTML = q.length
    ? `<div class="qhead">\u{1F52C} FORSKNINGSKÖ (${q.length}/${RESEARCH_QUEUE_MAX})</div>` + q.map((r, i) => {
      const on = active.includes(r);
      const pct = on ? Math.round(((r.total - Math.max(0, r.left)) / r.total) * 100) : 0;
      const miss = missingNeeds(s.nation, r.branch, r.tier - 1);
      const why = miss.length
        ? `\u{1F512} VÄNTAR PÅ ${miss.map((m) => `${RESEARCH[m.branch].name.toUpperCase()} T${m.tier}`).join(', ')}`
        : `I KÖ — CA ${Math.ceil(r.left / speed)} DAGAR`;
      return `<div class="qrow">
        <div class="qname">${on ? '\u{25B6} ' : `${i + 1}. `}${r.name.toUpperCase()}</div>
        <div class="pbar"><div class="pfill" style="width:${pct}%"></div></div>
        <div class="qsub">${on ? `CA ${Math.max(1, Math.ceil(r.left / speed))} DAGAR KVAR` : why}</div>
      </div>`;
    }).join('')
    : '<div class="qhead" style="color:var(--holo-dim)">INGEN FORSKNING PÅGÅR — VÄLJ NEDAN (FLERA KAN KÖAS)</div>';
  body.appendChild(qbox);

  // FÖRBANDEN — vad militärforskningen gjort med infanteri, pansar och flyg
  const up = unitUpgrades(s.nation);
  const ub = document.createElement('div');
  ub.className = 'unitup';
  ub.innerHTML = '<div class="gtitle">\u{25B8} FÖRBANDEN — VAD FORSKNINGEN GJORT MED DEM</div>'
    + `<div class="uugrid"><span></span>${UNIT_STATS.map((x) => `<span class="uuh">${x.icon} ${x.name}</span>`).join('')}`
    + UNIT_ORDER.map((T) => `<span class="uun">${UNIT_TYPES[T].name}</span>`
      + UNIT_STATS.map((x) => `<span class="${up[T][x.k] ? 'uuv' : 'uuz'}">${x.fmt(up[T][x.k])}</span>`).join('')).join('')
    + '</div>';
  body.appendChild(ub);

  for (const [gname, gid] of [['CIVIL FORSKNING', 'civil'], ['MILITÄR FORSKNING', 'militar']]) {
    const gt = document.createElement('div');
    gt.className = 'gtitle';
    gt.textContent = '▸ ' + gname;
    body.appendChild(gt);
    for (const [bid, branch] of Object.entries(RESEARCH)) {
      if (branch.group !== gid) continue;
      const row = document.createElement('div');
      row.className = 'resrow';
      const done = s.nation.research[bid] || 0;
      const named = branch.tiers.length;
      const nm = document.createElement('div');
      nm.className = 'rname';
      nm.innerHTML = `${branch.icon} ${branch.name.toUpperCase()}<small>NIVÅ ${done}${done >= named ? ' \u{221E}' : ''}</small>`;
      row.appendChild(nm);
      const inQueue = q.filter((r) => r.branch === bid).length; // köade nivåer i grenen
      // klara oändliga nivåer ryms i en enda ruta
      let doneBox = null;
      if (done > named) {
        doneBox = document.createElement('button');
        doneBox.className = 'tierbox done endless';
        doneBox.innerHTML = `\u{221E} T${named + 1}–T${done} \u{2713}<br>${done - named} OÄNDLIGA NIVÅER KLARA`;
        doneBox.addEventListener('mouseenter', () => setPreview(`<span class="dc">${ENDLESS_NAME[bid].toUpperCase()} I–${roman(done - named)} — KLARA</span>`));
        doneBox.addEventListener('mouseleave', () => setPreview());
      }
      const last = Math.max(named, done + inQueue + 1);   // visa alltid nästa nivå
      for (let i = 0; i < last; i++) {
        if (i === named && doneBox) row.appendChild(doneBox);
        if (i >= named && i < done) continue;              // klara oändliga: i rutan ovan
        const t = tierOf(bid, i);
        const qi = q.findIndex((r) => r.branch === bid && r.tier === i + 1);
        const isActive = qi >= 0 && active.includes(q[qi]);
        const queued = qi >= 0 && !isActive;
        const canQueue = i === done + inQueue;    // nästa nivå som går att köa
        const cost = tierCost(i);
        // förkunskaper räknas som uppfyllda om de är klara ELLER ligger i kön före
        const miss = missingNeeds(s.nation, bid, i).filter((m) => (s.nation.research[m.branch] || 0)
          + q.filter((r) => r.branch === m.branch).length < m.tier);
        const box = document.createElement('button');
        box.className = 'tierbox ' + (i < done ? 'done' : (isActive || queued || (canQueue && !miss.length)) ? 'avail' : 'locked')
          + (t.endless ? ' endless' : '');
        const tag = `${t.endless ? '\u{221E} ' : ''}T${i + 1}`;
        box.innerHTML = isActive
          ? `${tag} \u{25B6} PÅGÅR (${Math.max(1, Math.ceil(q[qi].left / speed))}d)<br>${t.name}`
          : queued
          ? `${tag} \u{23F3} I KÖ (${qi + 1}:A)<br>${t.name}`
          : `${tag} ${i < done ? '\u{2713}' : `(${cost} \u{1F52C})`}<br>${t.name}`;
        box.addEventListener('mouseenter', () => {
          const allUp = Object.entries(t.unit || {}).map(([T, u]) => ({ T, u: { ...u, atk: t.combat?.[T] || 0 } }));
          for (const [T, a] of Object.entries(t.combat || {})) if (!t.unit?.[T]) allUp.push({ T, u: { atk: a } });
          const units = allUp.map(({ T, u }) => `<span class="dp">${UNIT_TYPES[T].name}: ${unitUpText(u)}</span>`).join(' ');
          const need = missingNeeds(s.nation, bid, i);
          const extra = (t.unlock === 'nuke' ? ' <span class="dn">\u{2622}\u{FE0F} LÅSER UPP KÄRNVAPEN</span>' : '')
            + (units ? ' ' + units : '')
            + (need.length ? ` <span class="dn">\u{1F512} KRÄVER ${need.map((m) => `${RESEARCH[m.branch].name.toUpperCase()} T${m.tier}`).join(', ')}</span>` : '')
            + (t.desc ? ` <span class="desc">${t.desc}</span>` : '')
            + researchIndNote(bid);   // V5.24: vad nivån gör med statistiken
          setPreview(`<span class="dc">${tag} ${t.name.toUpperCase()} — ${cost} \u{1F52C} · CA ${Math.ceil(researchDays(bid, i, s.forskTakt) / speed)} DAGAR</span> &nbsp; ` + deltaHtml(t.mods || {}) + extra);
        });
        box.addEventListener('mouseleave', () => setPreview());
        box.addEventListener('click', () => {
          if (i < done || isActive || queued) return;
          if (!canQueue) { warn('KRÄVER FÖREGÅENDE NIVÅ'); return; }
          if (miss.length) { warn(`KRÄVER ${miss.map((m) => `${RESEARCH[m.branch].name.toUpperCase()} T${m.tier}`).join(' OCH ')} FÖRST`); return; }
          if (q.length >= RESEARCH_QUEUE_MAX) { warn(`MAX ${RESEARCH_QUEUE_MAX} PROJEKT I KÖN`); return; }
          if (s.res.rp < cost) { warn(`KRÄVER ${cost} \u{1F52C} — DU HAR ${s.res.rp}`); return; }
          s.res.rp -= cost;
          const days = researchDays(bid, i, s.forskTakt);
          (s.researchQueue ||= []).push({ branch: bid, tier: i + 1, name: t.name, left: days, total: days, unlock: t.unlock });
          renderBuildCorner(); renderResbar(); renderNationTab();
          toast(q.length
            ? `\u{1F52C} ${t.name.toUpperCase()} LAGD I FORSKNINGSKÖN (PLATS ${q.length + 1})`
            : `\u{1F52C} FORSKNING STARTAD: ${t.name.toUpperCase()} — KLAR OM CA ${Math.ceil(days / speed)} DAGAR`, 'amber', 5000);
        });
        row.appendChild(box);
      }
      body.appendChild(row);
    }
  }
}

$('#nationbtn').addEventListener('click', openNation);
$('#natclose').addEventListener('click', () => $('#nation').classList.remove('show'));
$('#cpclose').addEventListener('click', () => $('#citypanel').classList.remove('show'));
document.querySelectorAll('.nattab').forEach((el) => el.addEventListener('click', () => {
  if (natTab !== el.dataset.tab) $('#natbody').scrollTop = 0;   // V5.20: en ny flik börjar överst
  natTab = el.dataset.tab;
  renderNationTab();
}));

// ---------- V5: MODIFIERARE-fliken ----------
// Allt landet bär på just nu: tilldelade tillstånd, permanenta arv och
// tillfälliga effekter — med vad som krävs för att bli av med dem.
function renderModifiersTab(body) {
  const s = state.solo;
  s.mods ||= {};
  const all = modList(s.mods).sort((a, b) => (b.power || 1) - (a.power || 1));
  const KIND = { assigned: 'TILLDELAD — SITTER KVAR TILLS ORSAKEN ÄR BORTA', perm: 'PERMANENT', temp: 'TILLFÄLLIG' };
  body.innerHTML = `<div style="font-size:7px;color:var(--holo-dim);line-height:1.9;margin-bottom:10px">
    MODIFIERARE ÄR TILLSTÅND DITT LAND BEFINNER SIG I. DE KAN VARA POSITIVA ELLER NEGATIVA.<br>
    <span style="color:var(--red)">TILLDELADE</span> SITTER KVAR TILLS DU RÄTTAT TILL DET SOM UTLÖSTE DEM —
    IBLAND KRÄVS FLERA LAGÄNDRINGAR ELLER MYCKET FORSKNING.
  </div>`;
  if (!all.length) {
    const none = document.createElement('div');
    none.style.cssText = 'font-size:7px;color:var(--holo-dim);line-height:2';
    none.textContent = 'INGA AKTIVA MODIFIERARE — LANDET ÄR I ETT NORMALT LÄGE.';
    body.appendChild(none);
    return;
  }
  for (const m of all) {
    const row = document.createElement('div');
    row.className = `modrow ${m.tone || 'mixed'}`;
    const eff = Object.entries(m.mods || {})
      .map(([k, v]) => `<span style="color:${statGoodness(k, v) > 0 ? '#4ae37a' : 'var(--red)'}">${v > 0 ? '+' : ''}${v} ${STATS[k].name.toUpperCase()}</span>`)
      .join(' &nbsp;\u{00B7}&nbsp; ');
    const left = m.until != null ? ` \u{00B7} ${Math.max(0, m.until - s.clock.day)} DAGAR KVAR` : '';
    row.innerHTML = `<span style="font-size:12px">${m.icon}</span>
      <span class="mtxt">
        <span class="mname">${m.name}</span>
        <span class="mkind">— ${KIND[m.kind] || ''}${left}</span><br>
        <span class="mkind" style="text-transform:none">${m.desc || ''}</span><br>
        <span class="meff">${eff || 'INGEN DIREKT EFFEKT'}</span>
        ${m.fix ? `<br><span class="mkind" style="color:var(--holo);text-transform:none">\u{1F527} ${m.fix}</span>` : ''}
        ${m.actions?.length ? '<br><span class="mkind" style="color:var(--amber)">\u{25B6} KLICKA FÖR ÅTGÄRDER</span>' : ''}
      </span>`;
    if (m.actions?.length) row.addEventListener('click', () => openModActions(m.id));
    else row.style.cursor = 'default';
    body.appendChild(row);
  }
}

// ---------- V5.8: DITT LANDS FÄRG ----------
const COLOR_SWATCHES = [
  '#ffffff', '#d9d9d9', '#a6a6a6', '#737373', '#4a4a4a', '#262626', '#000000',
  '#ff4f4f', '#ff8c1a', '#ffd21a', '#9be22d', '#2ecc71', '#1abc9c', '#39d7ff',
  '#2f6bff', '#6c4bff', '#b44bff', '#ff4fd8', '#8b4513', '#7a1020',
];
function setSoloColor(c) {
  const s = state.solo;
  if (!s || !/^#[0-9a-f]{6}$/i.test(c)) return;
  s.color = c.toLowerCase();
  // i ett rum bestämmer värden: den får färgen, och alla ser den vid nästa uppdatering
  if (state.mode === 'player') {
    if (state.me) state.me.color = s.color;
    net.send('color', { color: s.color });
  }
  for (const cl of Object.values(s.claims || {})) cl.color = cl.puppet ? puppetColor() : s.color;
  applyState();
  updateArmyMarker();
  renderColorPick();
}
function renderColorPick() {
  const box = $('#colorpick');
  if (!box) return;
  const cur = soloColor();
  box.innerHTML = '<div class="cptitle">\u{1F3A8} DITT LANDS FÄRG — ALLT FRÅN VITT TILL SVART</div>'
    + '<div class="swatches">' + COLOR_SWATCHES.map((c) => `<button class="sw${c === cur ? ' on' : ''}" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('')
    + `<label class="sw swc" title="EGEN FÄRG">+<input type="color" value="${cur}"></label></div>`
    + glansHtml();
  box.querySelectorAll('.sw[data-c]').forEach((b) => b.addEventListener('click', () => setSoloColor(b.dataset.c)));
  const inp = box.querySelector('input[type=color]');
  inp.addEventListener('input', () => setSoloColor(inp.value));
  bindGlans(box, (why, g) => {
    if (why === 'shop') toast('\u{2728} NEONGRÄNSEN OCH PLASMAKANTEN FINNS I GLANSPAKETET I IPHONE-APPEN IMPERIUM', 'amber', 6000);
    else if (why === 'locked') toast(`\u{1F512} ${g.name}: ${g.how}`, 'amber', 6000);
    applyGlans();
    renderColorPick();
  });
}
// 1.6 RIKETS GLANS (glans.js): globen ritar en glödande kant runt ägarmeshen i din färg
function applyGlans() {
  const g = state.mode === 'solo' ? chosenGlans() : null;
  globe.realmGlow = g ? { glow: g.glow, edge: g.edge, blur: g.blur, color: soloColor() } : null;
  globe.sceneDirty = true;
}

// ---------- faktionsvalet (M9) ----------
function openFactionPick() {
  const list = $('#factionlist');
  list.innerHTML = '';
  renderColorPick();
  // V5.27: köpfaktionerna (premium). Webben låser inget; iPhone-appen sätter window.__imperiumFactionGate =
  // { locked(fid) → bool, open(fid, done) } och öppnar köpet när en låst faktion väljs.
  const gate = window.__imperiumFactionGate;
  for (const [fid, f] of Object.entries(FACTIONS)) {
    // V5.33: de främmande arterna tas över i rymden. V5.34.1 (Carl 12-11): den som en gång har besegrat en art kan
    // börja som den i alla nya spel (space-ui.js beatenAliens, sparat utanför sparfilerna).
    if (f.alien && !beatenAliens().includes(fid)) continue;
    const card = document.createElement('div');
    card.className = 'cbcard';
    card.dataset.fid = fid;
    const mods = Object.entries(f.mods).map(([k, v]) => `${STATS[k]?.name || k} ${v > 0 ? '+' : ''}${v}`).join(', ');
    // webben (ingen gate): köpfaktionerna finns bara i iPhone-appen – de visas låsta, så att de inte ges bort gratis här
    const locked = !!(f.premium && (gate ? gate.locked?.(fid) : true));
    card.innerHTML = `<div class="cbn">${f.icon} ${f.name}${f.premium ? ' <span class="cbnew">★</span>' : ''}${f.alien ? ' <span class="cbnew">\u{1F47D}</span>' : ''}${locked ? ' \u{1F512}' : ''}</div>
      <div>${f.desc}</div>
      <div class="cbu">ENHETER: ${Object.values(f.unitNames).join(' · ')}</div>
      <div class="cbu">BONUS: ${mods}</div>`;
    card.addEventListener('click', () => {
      if (f.premium && !gate) { toast(`${f.icon} ${f.name} FINNS I IPHONE-APPEN IMPERIUM — MED EGNA 3D-SOLDATER`, 'amber', 6000); return; }
      if (f.premium && gate?.locked?.(fid)) { gate.open?.(fid, () => openFactionPick()); return; }
      const s = state.solo;
      s.faction = fid;
      s.factionMods = { ...f.mods };
      applyFaction(f);
      recomputeNation();
      renderResbar();
      overlay('#factionpick', false);
      toast(`${f.icon} ${f.name} — DIN FAKTION`, 'amber', 5000);
      toast('BYGG DIN ARMÉ I \u{1F3DB}\u{FE0F} NATION-PANELEN — SEN KAN DU RÄTTFÄRDIGA KRIG', '', 6000);
    });
    list.appendChild(card);
  }
  overlay('#factionpick', true);
}

// flytta armén till eget territorium (reträtt/omgruppering); hemma slås
// garnisonen ihop med armén — "två arméer blir en"
$('#movebtn').addEventListener('click', () => {
  const s = state.solo;
  if (!selectedCountry || !s?.army?.units.length || state.battle) return;
  const dest = selectedCountry.id;
  show($('#movebtn'), false);
  armyFlyTo(capitalLL(dest), 0, () => {
    s.army.at = dest;
    const g = s.garrisons?.[dest];
    if (g?.length) {
      const n = g.length;
      s.army.units.push(...g);
      delete s.garrisons[dest];
      toast(`\u{1F91D} ARMÉERNA SAMMANSLAGNA — +${n} ENHETER FRÅN GARNISONEN I ${cname(dest)}`, 'amber', 6000);
    } else {
      toast(`ARMÉN HAR OMGRUPPERAT TILL ${cname(dest)}`, '', 4000);
    }
    updateArmyMarker();
    refreshInfoPanel();
  });
});

// hotade AI-imperier mobiliserar: bygger och skickar förstärkningar från sina länder
function empireDefense(targetId) {
  const world = worldCtx().world;
  const conq = world.aiOwned[targetId] || (world.aiEmpires[targetId]?.owned.length ? targetId : null);
  if (!conq) return;
  const emp = world.aiEmpires[conq];
  if (!emp || !emp.owned.length) return;
  world.defenses ||= [];
  if (world.defenses.some((d) => d.target === targetId)) return;
  world.defenses.push({ empire: conq, target: targetId, waves: Math.min(3, emp.owned.length + 1), ticks: 1 });
  toast(`\u{1F6A8} ${emp.name.toUpperCase()} MOBILISERAR SITT FÖRSVAR — FÖRSTÄRKNINGAR ÄR PÅ VÄG!`, 'red', 8000);
}

function tickDefenses(ctx) {
  const { world } = ctx;
  for (const d of [...(world.defenses || [])]) {
    if (--d.ticks > 0) continue;
    const emp = world.aiEmpires[d.empire];
    const stillHeld = world.aiOwned[d.target] === d.empire || d.target === d.empire;
    if (!emp || !stillHeld || d.waves <= 0) {
      world.defenses = world.defenses.filter((x) => x !== d);
      continue;
    }
    // bygg upp i imperiets länder + skicka en våg mot det hotade landet
    const sources = [d.empire, ...emp.owned].filter((cid) => cid !== d.target && (world.aiOwned[cid] === d.empire || cid === d.empire));
    const src = sources[Math.floor(Math.random() * sources.length)];
    if (src) {
      const ca = countryArmy(src);
      if (ca.units.length > 2) {
        const units = ca.units.splice(0, Math.min(4, ca.units.length - 1)).map((u) => ({ ...u, side: 1 }));
        const from = capitalLL(src), to = capitalLL(d.target);
        world.moving.push({
          id: Math.random().toString(36).slice(2, 8),
          att: d.empire, target: d.target, units, defensive: true,
          fromLL: from, toLL: to,
          start: performance.now(), dur: 8000 + d3.geoDistance(from, to) * 120000,
        });
        toast(`\u{1F6A9} ${emp.name.toUpperCase()} SKICKAR FÖRSTÄRKNINGAR (${units.length} ENHETER) MOT ${cname(d.target)}`, 'red', 6000);
        updateMovingMarkers();
      } else {
        ca.units.push(mkUnit('INF', 1), mkUnit('TANK', 1)); // bygger nytt inför nästa våg
      }
    }
    d.waves--;
    d.ticks = 2;
  }
}

// ---------- krigsrättfärdigande (M8) ----------
$('#justifybtn').addEventListener('click', () => {
  if (!selectedCountry || !state.solo?.nation) return;
  const s = state.solo;
  // V5: vapenvila och allianser hindrar krigsförklaring
  const tl = truceLeft(selectedCountry.id);
  if (tl) { warn(`VAPENVILA — ${Math.ceil(tl)} DAGAR KVAR INNAN DU FÅR GÅ TILL KRIG`); return; }
  if (isAlly(selectedCountry.id)) { warn('NI ÄR ALLIERADE — BRYT ALLIANSEN FÖRST'); return; }
  const days = justifyDays(s.stats.justtime.total);
  $('#cbTarget').textContent = `MOT ${selectedCountry.name.toUpperCase()} — TAR ${days} DAGAR`;
  const list = $('#cblist');
  list.innerHTML = '';
  for (const [key, cb] of Object.entries(CASUS_BELLI)) {
    const card = document.createElement('div');
    card.className = 'cbcard';
    card.innerHTML = `<div class="cbn">${cb.icon} ${cb.name.toUpperCase()} — ${cb.ppCost} \u{2696}\u{FE0F}</div>
      <div>${cb.desc}</div>
      <div class="cbu">LÅSER UPP: ${cb.unlocks}</div>
      <div class="cbx">KAN INTE: ${cb.cannot}</div>`;
    card.addEventListener('click', () => {
      if (s.res.pp < cb.ppCost) { toast(`KRÄVER ${cb.ppCost} \u{2696}\u{FE0F} POLITICAL POWER`, 'red'); return; }
      s.res.pp -= cb.ppCost;
      s.wars[selectedCountry.id] = { cb: key, status: 'justifying', days, total: days };
      renderBuildCorner();
      overlay('#cbchooser', false);
      renderResbar();
      refreshInfoPanel();
      toast(`RÄTTFÄRDIGAR ${cb.name.toUpperCase()} MOT ${selectedCountry.name.toUpperCase()} — ${days} DAGAR`, 'amber', 5000);
      if (state.mode === 'solo') {
        markKnown(selectedCountry.id);
        empireDefense(selectedCountry.id);
        updateCountryArmyMarkers();
      }
    });
    list.appendChild(card);
  }
  overlay('#cbchooser', true);
});
$('#cbCancel').addEventListener('click', () => overlay('#cbchooser', false));

$('#wpbtn').addEventListener('click', () => {
  if (!selectedCountry || !state.solo) return;
  delete state.solo.wars[selectedCountry.id];
  toast(`VIT FRED — KONFLIKTEN MED ${selectedCountry.name.toUpperCase()} AVSLUTAD`, '', 4500);
  refreshInfoPanel();
});

// terrängbrickan uppe i stridshörnet: ikon + försvarsbonus för rutan man tryckt på
const TERR_META = {
  0: { icon: '\u{1F33E}', name: 'SLÄTT', def: 0 },
  1: { icon: '\u{1F332}', name: 'SKOG', def: 1 },
  2: { icon: '\u{26F0}\u{FE0F}', name: 'BERG', def: 2 },
  3: { icon: '\u{1F6E3}\u{FE0F}', name: 'VÄG', def: 0 },
  4: { icon: '\u{1F30A}', name: 'VATTEN', def: 0, note: 'ENDAST FLYG' },
  5: { icon: '\u{1F309}', name: 'BRO', def: 0 },
  6: { icon: '\u{1F3D8}\u{FE0F}', name: 'STAD', def: 3 },
  // V5.30 SLAGFÄLTEN (battlemaps.js)
  7: { icon: '\u{26F0}\u{FE0F}', name: 'KULLE', def: 1, plus: 'HÖJDFÖRDEL +25 % SKADA', note: 'FORDON KOSTAR 2' },
  8: { icon: '\u{1FAB7}', name: 'TRÄSK', def: -1, note: 'STRIDSVAGNAR FASTNAR' },
  9: { icon: '\u{1F3DA}\u{FE0F}', name: 'RUIN', def: 2, note: 'FORDON KOSTAR 2' },
  10: { icon: '\u{1F9CA}', name: 'IS', def: 0, note: 'BÄR INTE STRIDSVAGNAR' },
  11: { icon: '\u{1F3D9}\u{FE0F}', name: 'HÖGHUS', def: 3, plus: 'INFANTERI +15 % SKADA', note: 'BARA INFANTERI' },
  12: { icon: '\u{26F2}', name: 'TORG / PARK', def: 0 },
};

const TERR_META_SPACE = {   // V5.33: samma regler, månens och Mars namn (1.6: och Venus)
  MANE: { 0: ['\u{1F311}', 'REGOLIT'], 1: ['\u{1F48E}', 'KRISTALLER'], 2: ['\u{26F0}\u{FE0F}', 'MASSIV'], 3: ['\u{1F6DE}', 'ROVERSPÅR'], 4: ['\u{1F573}\u{FE0F}', 'RIMA (KLYFTA)'], 5: ['\u{1F309}', 'BRYGGA'], 6: ['\u{1F3E0}', 'BAS'], 7: ['\u{1F30B}', 'KRATERRAND'], 8: ['\u{1F32B}\u{FE0F}', 'STOFTGROP'], 9: ['\u{1F6F0}\u{FE0F}', 'VRAKDELAR'], 10: ['\u{1F9CA}', 'IS'], 12: ['\u{1F6EC}', 'LANDNINGSPLATTA'] },
  VENUS: { 0: ['\u{1F7EB}', 'LAVASLÄTT'], 1: ['\u{1F48E}', 'SVAVELKRISTALLER'], 2: ['\u{26F0}\u{FE0F}', 'KLIPPOR'], 3: ['\u{1F6DE}', 'SPÅR'], 4: ['\u{1F525}', 'LAVAFLOD'], 5: ['\u{1F309}', 'BRYGGA'], 6: ['\u{1F3E0}', 'TRYCKKUPOL'], 7: ['\u{1F30B}', 'SLUTTNING'], 8: ['\u{1F32B}\u{FE0F}', 'ASKA'], 9: ['\u{1FAA8}', 'LAVABLOCK'], 10: ['\u{1F7E8}', 'SVAVELSJÖ'], 12: ['\u{1F6EC}', 'LANDNINGSPLATTA'] },
  MARS: { 0: ['\u{1F7E4}', 'STOFTSLÄTT'], 1: ['\u{1FAA8}', 'BASALTPELARE'], 2: ['\u{26F0}\u{FE0F}', 'KLIPPOR'], 3: ['\u{1F6DE}', 'ROVERSPÅR'], 4: ['\u{1F573}\u{FE0F}', 'RAVIN'], 5: ['\u{1F309}', 'BRYGGA'], 6: ['\u{1F3E0}', 'BAS'], 7: ['\u{1F30B}', 'SLUTTNING'], 8: ['\u{1F32B}\u{FE0F}', 'LÖST STOFT'], 9: ['\u{1FAA8}', 'LAVABLOCK'], 10: ['\u{1F9CA}', 'KOLDIOXIDIS'], 12: ['\u{1F6EC}', 'LANDNINGSPLATTA'] },
};
function renderTerrBadge(t, biome = null) {
  const sp = biome && TERR_META_SPACE[biome]?.[t];
  const m = sp && TERR_META[t] ? { ...TERR_META[t], icon: sp[0], name: sp[1], note: t === 4 ? 'ENDAST FLYG' : TERR_META[t].note } : TERR_META[t];
  const el = $('#terrbadge');
  if (!m) { el.style.display = 'none'; return; }
  el.innerHTML = `<div style="font-size:14px;text-align:center">${m.icon}</div>
    <div style="font-size:8px;text-align:center">${m.name}</div>
    ${m.def > 0 ? `<div style="font-size:7px;color:var(--green,#3ee6c8);text-align:center">FÖRSVAR +${m.def} ${'\u{2605}'.repeat(m.def)}</div>` : ''}
    ${m.def < 0 ? `<div style="font-size:7px;color:var(--red,#ff6b5e);text-align:center">FÖRSVAR ${m.def}</div>` : ''}
    ${m.plus ? `<div style="font-size:6px;color:var(--amber,#ffb02e);text-align:center">${m.plus}</div>` : ''}
    ${m.note ? `<div style="font-size:6px;color:var(--holo-dim);text-align:center">${m.note}</div>` : ''}`;
  el.style.display = 'block';
}

// ---------- kravskärmen efter seger ----------
let demandState = null; // {target, cbKey, result, choices}

// GRÄNSPENNAN: kravskärmen viks undan, du ritar slingan direkt på klotet och
// får tillbaka den som ett polygon. Bara städer INNANFÖR slingan följer med.
function startBorderPen(target, onDone) {
  const bar = $('#penbar');
  overlay('#demands', false);
  bar.style.display = 'flex';
  $('#penhint').textContent = `RITA EN SLINGA RUNT DEN DEL AV ${target.name.toUpperCase()} DU VILL HA`;
  const finish = (keep) => {
    globe.stopPen();
    bar.style.display = 'none';
    if (!keep) { demandState.poly = null; demandState.penCities = 0; globe.setPenPath(null); }
    overlay('#demands', true);
    onDone?.();
  };
  globe.startPen((path) => {
    if (path.length < 4) { warn('SLINGAN BLEV FÖR KORT — DRA RUNT OMRÅDET'); return; }
    const ring = [...path, path[0]];
    const poly = { type: 'Polygon', coordinates: [ring] };
    // en slinga ritad medurs ger d3 ett "inverterat" polygon som täcker resten
    // av jorden — testa mot en punkt utanför och vänd på ringen i så fall
    const outside = [ring[0][0] + 140, -ring[0][1] * 0.5];
    if (d3.geoContains(poly, outside)) poly.coordinates[0] = ring.slice().reverse();
    demandState.poly = poly;
    demandState.penCities = (state.cities[target.id] || [])
      .filter((c) => d3.geoContains(poly, c.ll)).length;
    globe.setPenPath(ring);
    $('#penhint').textContent = `${demandState.penCities} STÄDER INNANFÖR — GODKÄNN ELLER RITA OM`;
  });
  $('#penok').onclick = () => finish(true);
  $('#pencancel').onclick = () => finish(false);
}

// Hur stort område runt en stad räknas som taget? Skalas efter landets storlek
// så Luxemburgs städer inte sväljer grannländerna och Rysslands inte blir prickar.
function cityDiscDeg(cid) {
  const c = globe.getCountry(cid);
  if (!c?.bounds) return 2.5;
  const [[x0, y0], [x1, y1]] = c.bounds;
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0);
  return Math.max(1.1, Math.min(7, Math.sqrt(w * h) / 3.2));
}

function openDemands(target, cbKey, result) {
  const s = state.solo;
  const cb = CASUS_BELLI[cbKey];
  const pop = state.facts[target.id]?.p || 5e6;
  demandState = { target, cbKey, result, choices: { seize: 0.5 }, poly: null, penCities: 0 };
  globe.setPenPath(null);
  $('#demTarget').textContent = `${cb.icon} ${cb.name.toUpperCase()} AV ${target.name.toUpperCase()}`;
  const list = $('#demlist');
  list.innerHTML = '';
  const addCheck = (id, label, sub, checked) => {
    const row = document.createElement('label');
    row.className = 'demrow';
    row.innerHTML = `<input type="checkbox" id="dem_${id}" ${checked ? 'checked' : ''}><span>${label}<div class="dd">${sub}</div></span>`;
    list.appendChild(row);
  };
  if (cb.demands.annex) {
    addCheck('annex', 'ANNEKTERA LANDET', 'Territoriet blir ditt', true);
    // V5: du väljer VILKA STÄDER du tar — gränsen följer städerna, ingen frihandsritning
    const cities = state.cities[target.id] || [];
    const pick = cities.map((city, i) => ({ city, i }))
      .sort((a, b) => (b.city.c ? 1 : 0) - (a.city.c ? 1 : 0) || (b.city.p || 0) - (a.city.p || 0))
      .slice(0, 12);
    if (pick.length > 1) {
      demandState.cities = pick.map((x) => x.i);            // förvalt: hela landet
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin:4px 0 8px 18px;font-size:6px;color:var(--holo-dim);line-height:1.9';
      const head = document.createElement('div');
      const upd = () => { head.textContent = `VILKA STÄDER TAR DU? ${demandState.cities.length}/${pick.length} VALDA — GRÄNSEN FÖLJER STÄDERNA`; };
      wrap.appendChild(head);
      const grid = document.createElement('div');
      grid.className = 'seizeopt';
      for (const { city, i } of pick) {
        const b = document.createElement('button');
        b.className = 'seizebtn on';
        b.innerHTML = `${city.c ? '\u{2B50} ' : ''}${(city.n || '?').toUpperCase()}`;
        b.addEventListener('click', () => {
          const on = demandState.cities.includes(i);
          demandState.cities = on ? demandState.cities.filter((x) => x !== i) : [...demandState.cities, i];
          b.classList.toggle('on', !on);
          upd();
        });
        grid.appendChild(b);
      }
      upd();
      wrap.appendChild(grid);
      list.appendChild(wrap);
    }
    // V5.4: GRÄNSPENNAN — rita exakt den mark du vill ha. Vill du bara ha
    // USA:s östkust ritar du östkusten, och resten av landet förblir deras.
    const penWrap = document.createElement('div');
    penWrap.style.cssText = 'margin:4px 0 8px 18px;font-size:6px;color:var(--holo-dim);line-height:1.9';
    const penInfo = document.createElement('div');
    const updPen = () => {
      penInfo.innerHTML = demandState.poly
        ? `\u{270F}\u{FE0F} <span style="color:var(--amber)">EGEN GRÄNS RITAD</span> \u{2014} ${demandState.penCities} STÄDER INNANFÖR`
        : 'VILL DU HELLRE RITA GRÄNSEN SJÄLV? DÅ FÅR DU EXAKT DEN MARK DU RITAR.';
    };
    updPen();
    penWrap.appendChild(penInfo);
    const penRow = document.createElement('div');
    penRow.className = 'seizeopt';
    const penBtn = document.createElement('button');
    penBtn.className = 'seizebtn';
    penBtn.innerHTML = '\u{270F}\u{FE0F} RITA GRÄNSEN PÅ KARTAN';
    penBtn.addEventListener('click', () => startBorderPen(target, updPen));
    penRow.appendChild(penBtn);
    const penClear = document.createElement('button');
    penClear.className = 'seizebtn';
    penClear.textContent = 'RENSA';
    penClear.addEventListener('click', () => {
      demandState.poly = null;
      demandState.penCities = 0;
      globe.setPenPath(null);
      updPen();
    });
    penRow.appendChild(penClear);
    penWrap.appendChild(penRow);
    list.appendChild(penWrap);

    // V5: avträd landet till en allierad i stället — båda skriver under
    const allies = (s.allies || []).filter((a) => !s.claims[a] && a !== target.id);
    if (allies.length) {
      demandState.cede = null;
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin:4px 0 8px 18px;font-size:6px;color:var(--holo-dim);line-height:1.9';
      wrap.innerHTML = 'AVTRÄD LANDET TILL EN ALLIERAD? DE BETALAR OCH RELATIONEN STÄRKS';
      const grid = document.createElement('div');
      grid.className = 'seizeopt';
      const mk = (id, label) => {
        const b = document.createElement('button');
        b.className = 'seizebtn' + (id === null ? ' on' : '');
        b.innerHTML = label;
        b.addEventListener('click', () => {
          demandState.cede = id;
          [...grid.children].forEach((x) => x.classList.toggle('on', x === b));
        });
        grid.appendChild(b);
      };
      mk(null, 'BEHÅLL SJÄLV');
      for (const a of allies) mk(a, `\u{1F91D} ${cname(a)}`);
      wrap.appendChild(grid);
      list.appendChild(wrap);
    }
  }
  if (cb.demands.puppet) {
    addCheck('puppet', 'GÖR TILL LYDSTAT', 'Betalar ALLTID halva sin inkomst, forskning och politiska makt till dig varje månad', true);
    addCheck('disarm', 'TVINGA AVVÄPNING', 'Lydstaten får ingen armé så länge den lyder under dig', false);
  }
  if (cb.demands.ideology) addCheck('ideology', 'TVINGA DIN IDEOLOGI', 'Lydstaten tar din ideologi', false);
  if (cb.demands.laws) addCheck('laws', 'TVINGA DINA LAGAR', 'Lydstaten tar dina lagar', false);
  if (cb.demands.liberate) {
    const holdings = Object.entries(s.aiOwned).filter(([, conq]) => conq === target.id).length;
    addCheck('liberate', `BEFRIA ALLA LÄNDER UNDER DESS STYRE (${holdings} ST)`, 'Imperiet upplöses — länderna blir fria', true);
    // V5: kupp — störta regeringen och välj deras nya ideologi
    addCheck('coup', 'GENOMFÖR EN KUPP', 'Störta regeringen och välj landets nya ideologi', false);
    const cw = document.createElement('div');
    cw.style.cssText = 'margin:4px 0 8px 18px;font-size:6px;color:var(--holo-dim);line-height:1.9';
    cw.innerHTML = 'NY IDEOLOGI EFTER KUPPEN:';
    const sel = document.createElement('div');
    sel.className = 'seizeopt';
    demandState.coupIdeo = s.nation.ideology;
    for (const [iid, io] of Object.entries(IDEOLOGIES)) {
      const b = document.createElement('button');
      b.className = 'seizebtn' + (iid === demandState.coupIdeo ? ' on' : '');
      b.innerHTML = `${io.icon} ${io.name.toUpperCase()}`;
      b.addEventListener('click', () => {
        demandState.coupIdeo = iid;
        [...sel.children].forEach((x) => x.classList.toggle('on', x === b));
      });
      sel.appendChild(b);
    }
    cw.appendChild(sel);
    list.appendChild(cw);
  }
  if (cb.demands.seize) {
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div style="font-size:8px;margin-top:8px">BESLAGTA PENGAR & RESURSER:</div>`;
    const opts = document.createElement('div');
    opts.className = 'seizeopt demseg';   // apprapporten u6: segment i appen (app.css)
    for (const pct of [0.1, 0.5, 0.9]) {
      const b = document.createElement('button');
      b.className = 'lawopt' + (pct === 0.5 ? ' cur' : '');
      b.textContent = `${pct * 100}% (+${money(seizeAmount(pop, pct))})`;
      b.addEventListener('click', () => {
        demandState.choices.seize = pct;
        opts.querySelectorAll('.lawopt').forEach((x) => x.classList.remove('cur'));
        b.classList.add('cur');
      });
      opts.appendChild(b);
    }
    wrap.appendChild(opts);
    list.appendChild(wrap);
  }
  if (cb.demands.reparations) {
    demandState.choices.repPct = 0.15;
    demandState.choices.repYears = 5;
    addCheck('reparations', 'KRIGSSKADESTÅND', '', false);
    const wrap = document.createElement('div');
    const info = document.createElement('div');
    info.style.cssText = 'font-size:7px;color:var(--holo-dim);margin:4px 0';
    const repDaily = () => Math.max(1, Math.round((pop / 4e6) * (demandState.choices.repPct / 0.15)));
    const updInfo = () => {
      info.textContent = `${demandState.choices.repPct * 100}% I ${demandState.choices.repYears} ÅR → +${money(repDaily())}/DAG I ${demandState.choices.repYears * 30} DAGAR`;
    };
    const mkRow = (values, key, fmt) => {
      const row = document.createElement('div');
      row.className = 'seizeopt demseg';
      for (const v of values) {
        const b = document.createElement('button');
        b.className = 'lawopt' + (demandState.choices[key] === v ? ' cur' : '');
        b.textContent = fmt(v);
        b.addEventListener('click', () => {
          demandState.choices[key] = v;
          row.querySelectorAll('.lawopt').forEach((x) => x.classList.remove('cur'));
          b.classList.add('cur');
          updInfo();
          document.querySelector('#dem_reparations').checked = true;
        });
        row.appendChild(b);
      }
      return row;
    };
    wrap.appendChild(mkRow([0.05, 0.15, 0.25], 'repPct', (v) => `${v * 100}%`));
    wrap.appendChild(mkRow([2, 5, 10], 'repYears', (v) => `${v} ÅR`));
    wrap.appendChild(info);
    updInfo();
    list.appendChild(wrap);
  }
  overlay('#demands', true);
}

$('#demConfirm').addEventListener('click', () => {
  if (!demandState) return;
  const { target, cbKey, result, choices } = demandState;
  const s = state.solo;
  const cb = CASUS_BELLI[cbKey];
  const pop = state.facts[target.id]?.p || 5e6;
  const got = [];
  const checked = (id) => document.querySelector('#dem_' + id)?.checked;

  if (state.mode === 'player') {
    // i multiplayer verkställer TV:n världsförändringen
    net.send('conquer', {
      country: target.id,
      puppet: !!(cb.demands.puppet && checked('puppet')),
      liberate: !!(cb.demands.liberate && checked('liberate')),
    });
    if (cb.demands.annex && checked('annex')) got.push('ANNEKTERAT');
    if (cb.demands.puppet && checked('puppet')) got.push('LYDSTAT');
    if (cb.demands.liberate && checked('liberate')) got.push('IMPERIET UPPLÖST');
  } else {
    const wasHeldBy = s.aiOwned[target.id];
    delete s.aiOwned[target.id];
    delete s.aiPuppets?.[target.id];   // V5
    if (wasHeldBy) {
      const emp = s.aiEmpires[wasHeldBy];
      if (emp) emp.owned = emp.owned.filter((x) => x !== target.id);
    }

    if (cb.demands.annex && checked('annex')) {
      const cities = state.cities[target.id] || [];
      const taken = demandState.cities;
      const pickable = Math.min(12, cities.length);
      if (demandState.cede) {
        // V5: avträd till allierad — de betalar för landet och relationen stärks
        const ally = demandState.cede;
        const pay = Math.max(80, Math.round(countryIncomeOf(pop, target.id) * 90));
        s.res.money += pay;
        relChange(ally, 25, `DU AVTRÄDDE ${cname(target.id)}`);
        s.aiOwned[target.id] = ally;
        ensureAiEmpire(s, ally).owned.push(target.id);
        got.push(`AVTRÄTT TILL ${cname(ally)} MOT ${money(pay)}`);
        logEvent(`\u{1F91D} DU AVTRÄDDE ${cname(target.id)} TILL ${cname(ally)} MOT ${money(pay)}`, { mine: true });
      } else {
        // Delerövring har riktig geometri: kartan färgar bara den yta du tog,
        // och resten av landet förblir ett självständigt land som du kan gå i
        // krig mot igen. Varje nytt krig lägger till en bit; täcker bitarna
        // alla orter blir hela landet ditt.
        const prev = s.partial?.[target.id] || null;
        s.claims[target.id] = { color: soloColor(), playerName: 'DU' };
        startIntegration(target.id);   // gör inget om din bit redan integreras
        const poly = demandState.poly;
        const pickedSome = !poly && taken && pickable > 1 && taken.length < pickable;
        if (poly || pickedSome) {
          const deg = cityDiscDeg(target.id);
          const polys = [...partPolys(prev), ...(poly ? [poly] : [])];
          const discs = [...(prev?.discs || []),
            ...(pickedSome ? taken.map((i) => cities[i]).filter(Boolean).map((c) => ({ ll: c.ll, deg })) : [])];
          const cov = partialCover(target.id, polys, discs);
          const share = Math.max(0.1, Math.min(1, cov.taken / Math.max(1, cov.of)));
          if (cov.of && cov.taken >= cov.of) {
            delete s.partial[target.id];
            got.push('HELA LANDET ÄR NU DITT');
          } else {
            (s.partial ||= {})[target.id] = { share, polys, discs, taken: cov.taken, of: cov.of, drawn: !!poly || !!prev?.drawn };
            const it = s.integ?.[target.id];
            if (it && prev) it.pct = Math.max(0, it.pct * (prev.share / share));   // den nya biten är orolig
            else if (it) it.pct = Math.max(0, it.pct - Math.round((1 - share) * 25));
            got.push(`${prev ? 'MER AV LANDET TAGET' : poly ? 'EGEN GRÄNS RITAD' : 'STÄDER ANNEKTERADE'} — ${cov.taken} AV ${cov.of} ORTER (${Math.round(share * 100)}% AV LANDET)`);
            got.push(`RESTEN AV ${cname(target.id)} FÖRBLIR SJÄLVSTÄNDIG`);
          }
        } else {
          delete s.partial?.[target.id];
          got.push(prev ? 'RESTEN ANNEKTERAD — HELA LANDET ÄR NU DITT' : 'ANNEKTERAT');
        }
      }
    }
    if (cb.demands.puppet && checked('puppet')) {
      s.claims[target.id] = { color: puppetColor(), playerName: 'DIN LYDSTAT', puppet: true };
      got.push('LYDSTAT — BETALAR HALVA SIN INKOMST VARJE MÅNAD');
      if (checked('disarm')) {
        countryArmy(target.id).units = [];
        (s.disarmed ||= []).push(target.id);
        got.push('AVVÄPNAD');
      }
      if (checked('ideology')) {
        (state.world ||= {})[target.id] = { ...(state.world?.[target.id] || countryIdeology(target.id)), ideology: s.nation.ideology, doctrine: s.nation.doctrine };
        // lydstaten hissar en ny fana — i SINA färger, med din ideologis märke
        (s.stateFlags ||= {})[target.id] = { type: 'ideology', id: s.nation.ideology };
        got.push('IDEOLOGI TVINGAD — NY FANA I DERAS FÄRGER');
      }
      if (checked('laws')) got.push('LAGAR TVINGADE');
    }
    if (cb.demands.liberate && checked('liberate')) {
      let freed = 0;
      for (const [cid, conq] of Object.entries({ ...s.aiOwned })) {
        if (conq === target.id) { delete s.aiOwned[cid]; delete s.aiPuppets?.[cid]; freed++; }
      }
      const emp = s.aiEmpires[target.id];
      if (emp) emp.owned = [];
      s.claims[target.id] = { color: soloColor(), playerName: 'DU' };
      startIntegration(target.id);
      got.push(`${freed} LÄNDER BEFRIADE`);
    }
    // V5: KUPP — regeringen störtas och du väljer landets nya ideologi
    if (cb.demands.liberate && checked('coup')) {
      const ni = demandState.coupIdeo || s.nation.ideology;
      const wn = ((state.world ||= {})[target.id] ||= { laws: defaultLaws(), ...countryIdeology(target.id) });
      wn.ideology = ni;
      wn.doctrine = Object.keys(IDEOLOGIES[ni]?.doctrines || {})[0] || wn.doctrine;
      const world = worldCtx().world;
      world.leaders ||= {};
      world.leaders[target.id] = pickLeader(target.id);
      relChange(target.id, REL_EVENTS.coup, 'KUPP GENOMFÖRD');
      got.push(`KUPP — ${IDEOLOGIES[ni]?.name.toUpperCase()} INFÖRD, NY LEDARE TILLSATT`);
      logEvent(`\u{1F5E1}\u{FE0F} KUPP I ${cname(target.id)} — ${IDEOLOGIES[ni]?.name.toUpperCase()} INFÖRD`, { mine: true, war: true });
    }
  }
  if (cb.demands.seize && choices.seize) {
    const amt = seizeAmount(pop, choices.seize);
    s.res.money += amt;
    got.push(`+${money(amt)} BESLAGTAGET`);
  }
  if (cb.demands.reparations && checked('reparations')) {
    const daily = Math.max(1, Math.round((pop / 4e6) * (choices.repPct / 0.15)));
    const days = choices.repYears * 30;
    s.reparations.push({ from: target.name, daily, days });
    got.push(`SKADESTÅND ${choices.repPct * 100}% I ${choices.repYears} ÅR (+${money(daily)}/DAG)`);
  }

  delete s.wars[target.id];
  endWarTruce(target.id);
  s.army.units = expandUnits(result.survivors);
  s.army.units.push(mkUnit('INF', 0));
  s.army.at = target.id;
  s.army.ll = capitalLL(target.id);
  updateArmyMarker();
  applyState();
  renderResbar();
  overlay('#demands', false);
  demandState = null;

  const res = resourcesOf(target.id).map((r) => `${RESOURCES[r].icon} ${RESOURCES[r].name.toUpperCase()}`).join(' + ');
  state.lastVictory = { id: target.id, name: target.name, nuke: !!result.nuke, at: Date.now() };   // 5.38.1: appens segerögonblick (a3)
  $('#bresTitle').textContent = result.nuke ? '\u{2622}\u{FE0F} ATOMSLAG' : 'SEGER!';
  $('#bresTitle').style.color = result.nuke ? 'var(--red)' : 'var(--amber)';
  $('#bresText').innerHTML = `${target.name.toUpperCase()}: ${got.join(' · ')}<br>TILLGÅNGAR: ${res}<br>+1 INFANTERI I FÖRSTÄRKNING${result.nuke ? '<br><span style="color:var(--red)">VÄRLDEN FÖRDÖMER DIG: APPROVAL −25, ORO +25</span>' : ''}`;
  overlay('#bresult', true);
});

// ---------- anfall + stridsval ----------
$('#attackbtn').addEventListener('click', () => {
  if (!selectedCountry || !state.solo?.army || state.battle) return;
  if (state.mode !== 'solo' && state.mode !== 'player') return;
  const target = selectedCountry;
  // PvP: målet ägs av en annan spelare → värden avgör (och köar om upptagen)
  if (state.mode === 'player') {
    const ownerP = playerOwning(target.id);
    const mig = state.players.find((p) => p.id === net.myId) || state.me;
    if (ownerP && ownerP.id !== net.myId && (samKoal(mig, ownerP) || koalFred(mig, ownerP))) {
      toast(`\u{1F91D} ${ownerP.name.toUpperCase()} ÄR I DIN KOALITION — NI KAN INTE ANFALLA VARANDRA`, 'red', 5000);
      return;
    }
    if (ownerP && ownerP.id !== net.myId) {
      net.send('pvp', { target: target.id });
      toast(`ANFALLSORDER MOT ${target.name.toUpperCase()} SKICKAD — VÄRDEN AVGÖR (KÖAS OM ${ownerP.name.toUpperCase()} STRIDER)`, 'amber', 6000);
      show($('#attackbtn'), false);
      return;
    }
  }
  state.pendingTarget = target;
  state.solo.prevAt = state.solo.army.at;
  show($('#attackbtn'), false);
  const dest = capitalLL(target.id);
  toast(`ARMÉN RYCKER FRAM MOT ${target.name.toUpperCase()}…`, 'amber', 2500);
  globe.animateTo(dest, Math.max(2, globe.zoom), 1500);
  armyFlyTo(dest, 1500, () => {
    state.solo.army.at = target.id;
    // V5: marscherar du genom främmande land kan deras trupper genskjuta dig
    const blocker = transitInterception(target.id);
    if (blocker) {
      state.pendingTarget = globe.getCountry(blocker);
      state.solo.wars[blocker] = { status: 'ready', cb: 'annexation', days: 0, total: 0 };
      relChange(blocker, REL_EVENTS.war, 'DU KRÄNKTE DERAS TERRITORIUM');
      toast(`\u{26A0}\u{FE0F} ${cname(blocker)}S TRUPPER GENSKJUTER DIN ARMÉ — NI ÄR I KRIG!`, 'red', 10000);
      logEvent(`\u{26A0}\u{FE0F} ${cname(blocker)} GENSKÖT DIN ARMÉ PÅ VÄG MOT ${cname(target.id)}`, { mine: true, war: true });
    }
    startBattle('A'); // krig är alltid taktikstriden
  });
});

function closeChooser() { overlay('#chooser', false); }

$('#chCancel').addEventListener('click', () => {
  closeChooser();
  refreshInfoPanel();
});
$('#nukebtn').addEventListener('click', () => {
  const s = state.solo;
  if (!selectedCountry || !s?.nation) return;
  if (!canAfford(500)) { warn(`KRÄVER ${money(500)}`); return; }
  ljud.sfx('karnvapen_avfyrning', { gap: 1 }); ljud.sfx('karnvapen_detonation', { om: 2.4, gap: 1 });   // V5.34
  state.pendingTarget = selectedCountry;
  s.prevAt = s.army?.at;
  s.res.money -= 500;
  s.extra.approval = (s.extra.approval || 0) - 25;
  s.extra.unrest = (s.extra.unrest || 0) + 25;
  recomputeNation();
  renderResbar();
  finishBattle({
    winner: 0,
    survivors: s.army.units.map(({ type, hp }) => ({ type, hp })),
    nuke: true,
  });
});
$('#chA').addEventListener('click', () => { closeChooser(); startBattle('A'); });
$('#chB').addEventListener('click', () => { closeChooser(); startBattle('B'); });
$('#chAuto').addEventListener('click', () => {
  closeChooser();
  const target = state.pendingTarget;
  const def = defenderArmy(target, state.facts[target.id]);
  const r = autoResolve(state.solo.army.units, def, battleBoost());   // V5.15: forskningen räknas
  finishBattle({
    winner: r.winner,
    survivors: r.survivorsA.map(({ type, hp }) => ({ type, hp })),
    auto: true, rounds: r.rounds, defLeft: r.survivorsD.length,
  });
});

function seedFrom(id) {
  let h = 3;
  for (const ch of String(id)) h = (h * 33 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

// V5.30 SLAGFÄLTEN: står striden i en storstad? Carl 12-09: «man ska kunna fighta i stora städer om man fightas i staden».
// Bara data som alla har likadan (landet, städerna, fröet), så att båda spelarna i PvP får samma svar:
//   • stadsstater och mycket små länder (under ~1,2 kvadratgrader) — alltid
//   • annars en del av striderna efter fröet: 22 %, 34 % om landet har en storstad på över 5 miljoner, 30 % om
//     storstäderna (över en miljon) rymmer en femtedel av folket
// `last` (bara solo): striden om resten av ett land du redan tagit en del av står alltid om huvudstaden.
const CITY_STATES = new Set(['702', '492', '336', '674', '344', '446', '048', '470', '442', '414', '634', '438', '020']);
function battleUrban(target, seed, last = false) {
  if (!target) return false;
  const id = String(target.id);
  if (last || CITY_STATES.has(id)) return true;
  const b = target.bounds;
  if (b) {
    const w = b[1][0] >= b[0][0] ? b[1][0] - b[0][0] : b[1][0] - b[0][0] + 360, h = b[1][1] - b[0][1];
    if (w * h < 1.2) return true;
  }
  const cities = (state.cities?.[id] || []).filter((c) => !c.tier);   // de riktiga städerna, inte de påhittade orterna
  const big = Math.max(0, ...cities.map((c) => c.p || 0));
  const pop = state.facts?.[id]?.p || 0;
  const share = pop ? cities.filter((c) => (c.p || 0) >= 1e6).reduce((a, c) => a + c.p, 0) / pop : 0;
  const pct = big >= 5e6 ? 34 : share >= 0.2 ? 30 : 22;
  let h = (seed ^ 0x5bd1e995) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return (h % 100) < pct;
}
// solo: samma land får olika slagfält från strid till strid (dagen blandas in); PvP rör inte fröet
const soloSeed = (id) => (seedFrom(id) + (state.solo?.clock?.day || 0) * 7919) % 2147483647;

function startBattle(kind) {
  const target = state.pendingTarget;
  // hela arméerna skickas in — BattleA slår själv ihop dem så att de får plats
  const def = (state.mode === 'solo' ? countryArmy(target.id).units : defenderArmy(target, state.facts[target.id])).map((u) => ({ ...u }));
  if (!def.length) def.push(mkUnit('INF', 1)); // sista garnisonen
  // appens guide (app/www-app/guide.js, apprapporten m2): den första striden är liten. state.guideBattle = { cid, maxDef }
  // låter bara de svagaste maxDef förbanden försvara landet; resten står kvar hemma (state.battleRest, finishBattle)
  state.battleRest = null;
  const gb = state.mode === 'solo' && state.guideBattle && String(state.guideBattle.cid) === String(target.id) ? state.guideBattle : null;
  if (gb?.maxDef > 0 && def.length > gb.maxDef) {
    def.sort((a, b) => (UNIT_W[a.type] || 1) * (a.hp ?? 10) - (UNIT_W[b.type] || 1) * (b.hp ?? 10));
    state.battleRest = def.splice(gb.maxDef);
  }
  const atk = state.solo.army.units.map((u) => ({ ...u }));
  state.battleCount = { mine: atk.length, foe: def.length, w: forceValue(atk), fw: forceValue(def) };   // 5.38.1 (m14): NEDERLAG säger varför
  const biome = biomeFor(target);
  // V5.30: fröet byts från strid till strid, och striden om resten av ett delvis taget land står i huvudstaden
  const seed = soloSeed(target.id);
  const urban = battleUrban(target, seed, (state.solo?.partial?.[target.id]?.share || 0) >= 0.5);
  $('#battle').classList.add('show');
  $('#btitle').textContent = `PROTOTYP ${kind} — ${kind === 'A' ? 'TAKTIK' : 'REALTID'} • ${target.name.toUpperCase()}`;
  show($('#bEndTurn'), kind === 'A');
  show($('#bSelAll'), kind === 'B');
  const opts = {
    canvas: $('#bcanvas'),
    klinchCanvas: $('#kcanvas'),
    klinchEl: $('#klinch'),
    biome,
    atk,
    def,
    seed,
    urban,
    atkBoost: battleBoost(),
    faction: state.solo.faction,
    setStatus: (s) => { $('#bstatus').textContent = s; },
    setTerrain: renderTerrBadge,
    onEnd: (result) => finishBattle(result),
    fiendeFart: gb?.fart || 1,   // guidens strid: fiendens tur går fortare (BattleA._fart)
  };
  state.battle = kind === 'A' ? new BattleA(opts) : new BattleB(opts);
  if (state.battle.mapName) $('#btitle').textContent += ` • ${state.battle.mapName}`;   // V5.30
  if (state.mode === 'player') net.send('battle', { busy: true, target: target.name });
}

function finishBattle(result) {
  const target = state.pendingTarget;
  const s = state.solo;
  state.battle?.destroy?.();
  state.battle = null;
  $('#battle').classList.remove('show');
  $('#klinch').style.display = 'none';

  if (state.mode === 'player') net.send('battle', { busy: false });

  // försvararens förluster består — den stående armén tar stryk
  if (state.mode === 'solo' && result.defSurvivors) {
    // guidens strid: förbanden som stod utanför kommer tillbaka om landet håller (vid en seger är försvaret slaget)
    const rest = result.winner === 0 ? [] : state.battleRest || [];
    countryArmy(target.id).units = [...expandUnits(result.defSurvivors), ...rest].map((u) => ({ ...u, side: 1 }));
  }
  state.battleRest = null;

  const victory = result.winner === 0;
  if (!result.retreat) newsFor(victory ? 'war_won' : 'war_lost', { land: target?.name || '' });   // V5.20
  if (!result.retreat) idnWar(victory);   // V5.22: segrar gör folket stolt
  if (victory) {
    // segern ger KRAVSKÄRMEN — vad du får styrs av ditt casus belli
    const war = s.wars[target.id];
    openDemands(target, war?.cb || 'annexation', result);
    return;
  } else if (result.retreat) {
    s.army.units = expandUnits(result.survivors);
    s.army.at = s.prevAt;
    s.army.ll = capitalLL(s.prevAt);
    $('#bresTitle').textContent = 'RETRÄTT';
    $('#bresTitle').style.color = 'var(--holo)';
    $('#bresText').textContent = 'ARMÉN DRAR SIG TILLBAKA MED ÖVERLEVANDE ENHETER.';
  } else {
    spawnArmy(s.home);
    // förloraren betalar: motståndaren "vänder på steken"
    const penalty = Math.round(s.res.money * 0.15);
    s.res.money -= penalty;
    delete s.wars[target.id];
    endWarTruce(target.id);
    // 5.38.1 (apprapporten m14): det första nederlaget ger en kortare vapenvila (60 dagar i stället för 3 år), och
    // rutan säger varför det gick illa och vad man gör nu
    s.defeats = (s.defeats || 0) + 1;
    const forsta = s.defeats === 1;
    if (forsta && s.truces?.[target.id]) s.truces[target.id] = s.clock.day + FIRST_DEFEAT_TRUCE;
    const n = state.battleCount || {};
    const svagare = n.fw && n.w && n.fw > n.w * 1.15;
    const varfor = n.foe == null ? '' : !n.mine ? `DU HADE INGA FÖRBAND MOT FIENDENS ${n.foe}.` : `DU HADE ${n.mine} FÖRBAND MOT ${n.foe}${svagare ? ` – FIENDEN VAR ${Math.max(2, Math.round(n.fw / n.w * 10) / 10).toString().replace('.', ',')} GÅNGER STARKARE` : ''}.`;
    const vila = Math.max(0, Math.ceil((s.truces?.[target.id] || 0) - s.clock.day));
    $('#bresTitle').textContent = 'NEDERLAG';
    $('#bresTitle').style.color = 'var(--red)';
    $('#bresText').innerHTML = `ARMÉN KROSSADES${result.auto ? ` (AUTO, ${result.defLeft} FIENDER KVAR)` : ''} — EN NY ARMÉ MOBILISERAS I HEMLANDET.<br>${target.name.toUpperCase()} KRÄVER SKADESTÅND: -${money(penalty)}`
      + (varfor ? `<div class="bresvarfor">${varfor}</div>` : '')
      + `<div class="bresnu">NU: BYGG FLER FÖRBAND I ⚔️ ARMÉN, FORSKA FRAM BÄTTRE VAPEN OCH ANFALL IGEN OM ${vila} DAGAR${forsta ? ' (FÖRSTA NEDERLAGET GER KORTARE VAPENVILA)' : ''}.</div>`;
    state.lastDefeat = { mine: n.mine || 0, foe: n.foe || 0, first: forsta, vila, at: Date.now() };   // appen erbjuder MOBILISERING (p4)
  }
  updateArmyMarker();
  applyState();
  overlay('#bresult', true);
}

$('#bresBtn').addEventListener('click', () => {
  overlay('#bresult', false);
  state.pendingTarget = null;
  refreshInfoPanel();
});
$('#bEndTurn').addEventListener('click', () => state.battle?.endTurn?.());
$('#bSelAll').addEventListener('click', () => state.battle?.selectAll?.());
$('#bRetreat').addEventListener('click', () => state.battle?.retreat?.());

// ---------- togglar + legend ----------
// terrängläge: globen färgas som en riktig jordglob — öken gul, djungel grön, polerna vita
let resourceMarkerList = null;
function buildResourceMarkers() {
  const list = [];
  for (const c of globe.countries) {
    const rs = resourcesOf(c.id);
    if (!rs.length) continue;
    list.push({ ll: c.centroid, icons: rs.map((r) => RESOURCES[r].icon).join('') });
  }
  return list;
}

let terrainColorMap = null;
function buildTerrainColors() {
  const BIOME_COLORS = {
    GRAS: ['#6b9e57', '#749c54', '#5f9351', '#7ba35e'],
    SNO: ['#e6ecf2', '#dde6ee', '#d3dfe8'],
    OKEN: ['#d9c078', '#d4b96c', '#cdb670', '#e0c983'],
    DJUNGEL: ['#3f8a4f', '#37814a', '#468f52'],
    // V5.30
    SAVANN: ['#c7ab5a', '#bfa352', '#ceb262'],
    TAIGA: ['#4f7458', '#476c50', '#577c5e'],
    HOGLAND: ['#8c8f74', '#83876b', '#94977c'],
    STEPP: ['#b3aa66', '#aaa25d', '#bbb26f'],
  };
  const map = {};
  for (const c of globe.countries) {
    const shades = BIOME_COLORS[biomeFor(c)] || BIOME_COLORS.GRAS;
    map[c.id] = shades[(parseInt(c.id, 10) || 0) % shades.length];
  }
  return map;
}

function wireToggles() {
  const tgC = $('#tgCities'), tgT = $('#tgTrade'), tgL = $('#tgLegend');
  tgC.addEventListener('click', () => {
    const on = !globe.showCities;
    globe.setShowCities(on);
    tgC.classList.toggle('on', on);
  });
  const tgTe = $('#tgTerrain');
  const tgIn = $('#tgInfra');
  tgTe.addEventListener('click', () => {
    const on = !globe.showTerrain || state.infraLayer;
    // terräng och infrastruktur delar samma färglager — bara ett i taget.
    // OBS: bara klassen får styra synligheten. show() sätter inline display:none
    // som annars slår ut .show för gott och legenden aldrig kommer tillbaka.
    state.infraLayer = false;
    $('#infralegend').classList.remove('show');
    tgIn.classList.remove('on');
    clearPolLayer();   // 5.39
    if (on) globe.setTerrainColors(terrainColorMap ||= buildTerrainColors());
    globe.setShowTerrain(on);
    tgTe.classList.toggle('on', on);
  });
  // V5: hur avancerat varje land är — mörkrött (ingenting) → mörkblått (världsledande)
  tgIn.addEventListener('click', () => {
    const on = !state.infraLayer;
    state.infraLayer = on;
    tgIn.classList.toggle('on', on);
    tgTe.classList.remove('on');
    clearPolLayer();   // 5.39
    $('#infralegend').classList.toggle('show', on);
    if (on) { state.infraKind ||= 'infra'; refreshInfraLayer(); }
    else globe.setShowTerrain(false);
    toast(on ? '\u{1F6A7} INFRASTRUKTURLAGRET PÅ' : '\u{1F6A7} INFRASTRUKTURLAGRET AV', '', 3000);
  });
  $('#tgIdeo')?.addEventListener('click', () => setPolLayer('ideo'));   // 5.39
  $('#tgDemo')?.addEventListener('click', () => setPolLayer('demo'));
  $('#ilswap').addEventListener('click', () => {
    state.infraKind = state.infraKind === 'tier' ? 'infra' : 'tier';
    refreshInfraLayer();
  });
  // 3D-planeten: samma värld och samma spel — klotet renderas i WebGL med
  // riktig sol, atmosfärsrand och bergskedjor som reser sig ur ytan.
  // Pixelkonsten (arméer, etiketter, effekter) ligger kvar ovanpå.
  const tg3 = $('#tg3d');
  tg3.addEventListener('click', () => {
    const want = !globe.mode3d;
    const got = globe.setMode3D(want);
    if (want && got !== true) { warn('DIN WEBBLÄSARE SAKNAR WEBGL — PIXELLÄGET ÄR KVAR'); return; }
    tg3.classList.toggle('on', !!got);
    try { localStorage.setItem('imperium.mode3d', got ? '1' : '0'); } catch (e) { /* privat läge */ }
    toast(got ? '\u{1F30D} 3D-PLANET PÅ' : '\u{1F53B} PIXELLÄGE PÅ', '', 3000);
  });
  try {
    if (!SERVER && localStorage.getItem('imperium.mode3d') === '1' && globe.setMode3D(true) === true) tg3.classList.add('on');
  } catch (e) { /* privat läge */ }
  // jorden kan snurra av sig själv — eller stå helt stilla
  // V5.34: MUSIK och LJUD (sparas i localStorage, ljud.js)
  for (const [id, nyckel, set, pa, av] of [['#tgMusik', 'musik', 'setMusik', '\u{1F3B5} MUSIKEN PÅ', '\u{1F3B5} MUSIKEN AV'],
    ['#tgLjud', 'ljud', 'setLjud', '\u{1F50A} LJUDEN PÅ', '\u{1F507} LJUDEN AV']]) {
    const b = $(id);
    if (!b) continue;
    b.classList.toggle('on', ljud[nyckel]);
    b.addEventListener('click', () => { ljud[set](!ljud[nyckel]); visaLjud(); toast(ljud[nyckel] ? pa : av, '', 2500); });
  }
  // i striden (där knapparna ovan ligger bakom): en knapp för båda
  function visaLjud() {
    $('#tgMusik')?.classList.toggle('on', ljud.musik);
    $('#tgLjud')?.classList.toggle('on', ljud.ljud);
    const bl = $('#bLjud');
    if (bl) { bl.classList.toggle('on', ljud.musik || ljud.ljud); bl.innerHTML = ljud.musik || ljud.ljud ? '&#128266;' : '&#128263;'; }
  }
  $('#bLjud')?.addEventListener('click', () => { const pa = !(ljud.musik || ljud.ljud); ljud.setMusik(pa); ljud.setLjud(pa); visaLjud(); });
  visaLjud();
  ljud.start(() => {
    if ($('#menu').classList.contains('show')) return { scen: 'meny' };
    const b = state.battle;
    if (b && !b.done) return { scen: 'strid', klinch: !!(b.klinch || b.tracers?.length) };
    return { scen: 'glob' };
  });
  const tgS = $('#tgSpin');
  tgS.classList.toggle('on', !!globe.autoRotate);
  tgS.addEventListener('click', () => {
    globe.autoRotate = !globe.autoRotate;
    tgS.classList.toggle('on', globe.autoRotate);
    toast(globe.autoRotate ? '\u{1F504} JORDEN SNURRAR' : '\u{23F8} JORDEN STÅR STILL', '', 2500);
  });
  // varje fönster går att stänga med krysset
  for (const btn of document.querySelectorAll('.pclose[data-close]')) {
    btn.addEventListener('click', () => {
      const el = $(btn.dataset.close);
      el.dataset.closed = '1'; // stängd tills spelaren själv öppnar igen
      show(el, false);
    });
  }
  $('#infoclose').addEventListener('click', () => {
    selectedCountry = null;
    state.pendingIntercept = null;
    globe.select(null);
    show($('#infopanel'), false);
  });
  $('#legendclose').addEventListener('click', () => {
    show($('#legendpanel'), false);
    tgL.classList.remove('on');
    globe.setResourceMarkers(null);
  });
  tgT.addEventListener('click', () => {
    const on = !globe.showTrade;
    globe.setShowTrade(on);
    tgT.classList.toggle('on', on);
  });
  tgL.addEventListener('click', () => {
    const open = $('#legendpanel').style.display !== 'block';
    show($('#legendpanel'), open);
    tgL.classList.toggle('on', open);
    // tillgångarna ritas på respektive land — inte bara i hörnpanelen
    globe.setResourceMarkers(open ? (resourceMarkerList ||= buildResourceMarkers()) : null);
  });
}

function renderLegend() {
  const el = $('#legendlist');
  el.innerHTML = '';
  for (const [, r] of Object.entries(RESOURCES)) {
    const row = document.createElement('div');
    row.className = 'lrow';
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = r.color;
    const txt = document.createElement('span');
    txt.textContent = `${r.icon} ${r.name.toUpperCase()}`;
    row.append(dot, txt);
    el.appendChild(row);
  }
  const sub = document.createElement('div');
  sub.className = 'sub';
  sub.textContent = '▶ KRÄVS FÖR ATT BYGGA';
  el.appendChild(sub);
  for (const rec of RECIPES) {
    const row = document.createElement('div');
    row.className = 'lrow';
    const txt = document.createElement('span');
    txt.innerHTML = `${rec.icon} ${rec.name} <span class="needs">= ${rec.needs.map((n) => RESOURCES[n].icon + ' ' + RESOURCES[n].name).join(' + ')}</span>`;
    row.appendChild(txt);
    el.appendChild(row);
  }
}

// ---------- transportnätet: vägar, järnvägar, sjörutter, flygrutter ----------
function buildRoutes(citiesByCountry) {
  const routes = [];
  const capitals = [];
  for (const [cid, list] of Object.entries(citiesByCountry)) {
    if (!list.length) continue;
    const cap = list.find((c) => c.c) || list[0];
    capitals.push({ cid, ll: cap.ll, pop: state.facts[cid]?.p || 0 });
    const res = resourcesOf(cid);
    const col = (i) => RESOURCES[res[i % res.length]].color;

    // VÄGNÄT: varje stad kopplas till sin närmaste grannstad i landet
    const seenPair = new Set();
    list.forEach((city, i) => {
      let best = null, bj = -1, bd = 1e9;
      list.forEach((o, j) => {
        if (o === city) return;
        const d = d3.geoDistance(city.ll, o.ll);
        if (d < bd) { bd = d; best = o; bj = j; }
      });
      if (!best) return;
      const key = Math.min(i, bj) + '-' + Math.max(i, bj);
      if (seenPair.has(key)) return;
      seenPair.add(key);
      routes.push({
        a: city.ll, b: best.ll, kind: 'road',
        color: col(i),
        dur: 5000 + bd * 40000 + Math.random() * 2000,
        phase: Math.random() * 9000,
        intl: false,
      });
    });

    // JÄRNVÄG: huvudstaden ↔ de två största övriga städerna
    list.filter((c) => c !== cap).slice(0, 2).forEach((city, i) => {
      routes.push({
        a: cap.ll, b: city.ll, kind: 'rail',
        color: col(i + 1),
        dur: 3500 + d3.geoDistance(cap.ll, city.ll) * 25000,
        phase: Math.random() * 7000,
        intl: false,
      });
    });
  }

  // INTERNATIONELLT: huvudstad ↔ 2 närmaste utländska huvudstäder
  // (kind 'land' tills sjöklassningen konstaterat att rutten går över hav)
  const seen = new Set();
  for (const c of capitals) {
    const near = capitals
      .filter((o) => o.cid !== c.cid)
      .map((o) => ({ o, d: d3.geoDistance(c.ll, o.ll) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    for (const { o, d } of near) {
      const key = [c.cid, o.cid].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      const res = resourcesOf(c.cid);
      routes.push({
        a: c.ll, b: o.ll, kind: 'land',
        color: RESOURCES[res[0]].color,
        dur: 7000 + d * 5000 + Math.random() * 3000,
        phase: Math.random() * 12000,
        intl: true,
      });
    }
  }

  // FLYGRUTTER: stora länder (>30M) ↔ 2 närmaste stora länder längre bort än ~20°
  const bigs = capitals.filter((c) => c.pop > 30e6);
  const seenAir = new Set();
  for (const c of bigs) {
    const partners = bigs
      .filter((o) => o.cid !== c.cid)
      .map((o) => ({ o, d: d3.geoDistance(c.ll, o.ll) }))
      .filter((x) => x.d > 0.35)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    for (const { o, d } of partners) {
      const key = [c.cid, o.cid].sort().join('|');
      if (seenAir.has(key)) continue;
      seenAir.add(key);
      routes.push({
        a: c.ll, b: o.ll, kind: 'air',
        color: '#f2fbff',
        dur: 2500 + d * 2500,
        phase: Math.random() * 6000,
        intl: true,
      });
    }
  }
  return routes;
}

// Klassar internationella rutter som sjörutter genom att sampla storcirkeln:
// går merparten av rutten utanför alla länder är det hav → skepp istället för väg.
// Körs i småbitar för att inte hacka till renderingen.
function classifySeaRoutes() {
  if (state.seaClassified || !globe.countries.length || !globe.routes.length) return;
  state.seaClassified = true;
  const landRoutes = globe.routes.filter((r) => r.kind === 'land');
  let i = 0;
  const chunk = () => {
    const t0 = performance.now();
    while (i < landRoutes.length && performance.now() - t0 < 8) {
      const r = landRoutes[i++];
      let onLand = 0;
      const samples = 8;
      for (let s = 1; s <= samples; s++) {
        if (globe.countryAtLL(r.interp(s / (samples + 1)))) onLand++;
      }
      if (onLand / samples <= 0.4) r.kind = 'sea';
    }
    if (i < landRoutes.length) setTimeout(chunk, 30);
    else globe.refreshRouteLines();
  };
  setTimeout(chunk, 200);
}

// ---------- kartdata ----------
// ---------- SMÅSTÄDERNA (5.35): riktiga orter som växer fram ----------
// data/towns.json (GeoNames, CC BY 4.0, tools/build-towns.mjs) har landets orter i
// storleksordning. De n första är startlistan — samma n som de påhittade orterna förut,
// så byggnader i gamla partier ('cid:index' i s.cityB) pekar på samma plats. Resten är
// en reserv som är dold tills den växer fram: en ny ort per TOWN_STEP (+2 %) som landets
// befolkning vuxit över startvärdet (facts.p0). Grundade orter läggs sist i
// state.cities[cid], så indexen står still. Antalet grundade per land sparas som `towns`.
// Småstädernas folk följer landets, lite fortare (TOWN_URBAN: urbaniseringen).
const TOWN_STEP = 0.02;
const TOWN_URBAN = 1.5;
let townData = null;          // { cid: [{n, ll, p}] } ur towns.json
let townReserve = {};         // cid -> orter som inte vuxit fram än, i ordning
let townFounded = {};         // cid -> antal grundade ur reserven
const townStart = (cid) => {
  const f = state.facts[cid];
  return Math.max(2, Math.min(90, Math.round((f?.p0 ?? f?.p ?? 3e6) / 2.2e6)));
};
const townOf = (t) => ({ n: t.n, ll: t.ll, p: t.p, p0: t.p, tier: 3 });

let townsDone = false;
function generateTowns() {
  if (townsDone) return;
  if (!townData || !state.cities || !Object.keys(state.facts || {}).length) {
    setTimeout(generateTowns, 600);
    return;
  }
  townsDone = true;
  townReserve = {};
  townFounded = {};
  let total = 0;
  for (const [cid, list] of Object.entries(townData)) {
    if (!Array.isArray(list) || !list.length) continue;
    const n = Math.min(townStart(cid), list.length);   // färre riktiga orter = färre städer
    (state.cities[cid] ||= []).push(...list.slice(0, n).map(townOf));
    townReserve[cid] = list.slice(n);
    total += n;
  }
  applyPendingTowns(true);
  scaleTowns();
  globe.setCities(state.cities);
  if (selectedCountry) refreshInfoPanel();
  console.log(`IMPERIUM: ${total} småstäder (riktiga orter), ${Object.values(townReserve).reduce((a, l) => a + l.length, 0)} i reserv`);
}

// en ort ur reserven växer fram (läggs sist, så indexen står still)
function foundTown(cid) {
  const t = townReserve[cid]?.shift();
  if (!t) return null;
  const town = townOf(t);
  (state.cities[cid] ||= []).push(town);
  townFounded[cid] = (townFounded[cid] || 0) + 1;
  return town;
}

// ett sparat partis grundade orter, och alla orter som har byggnader i partiet
function applyPendingTowns(quiet = false) {
  if (!townsDone) return;
  let added = 0;
  for (const [cid, k] of Object.entries(state.pendingTowns || {})) {
    while ((townFounded[cid] || 0) < k && foundTown(cid)) added++;
  }
  state.pendingTowns = null;
  const keys = [...Object.keys(state.solo?.cityB || {}), ...(state.solo?.buildQueue || []).map((q) => q.cityKey).filter(Boolean)];
  for (const key of keys) {
    const i = key.lastIndexOf(':'), cid = key.slice(0, i), idx = +key.slice(i + 1);
    while (state.cities[cid] && idx >= state.cities[cid].length && foundTown(cid)) added++;
  }
  if (quiet) return;
  scaleTowns();   // ett laddat partis befolkning
  if (added) globe.setCities(state.cities);
}
function savedTowns() {
  const out = {};
  for (const [cid, k] of Object.entries(townFounded)) if (k > 0) out[cid] = k;
  return out;
}

// småstädernas folk följer landets (lite fortare åt båda hållen)
function scaleTowns() {
  for (const [cid, list] of Object.entries(state.cities || {})) {
    const f = state.facts?.[cid];
    const r = f?.p && f.p0 ? f.p / f.p0 : 1;
    const k = r ** TOWN_URBAN;
    for (const t of list) if (t.p0) t.p = Math.max(500, Math.round(t.p0 * k));
  }
  for (const key of Object.keys(cityPopCache)) delete cityPopCache[key];
}

// var 10:e dag (tickPopulation): orterna växer, och nya växer fram när landet växer
function tickTowns() {
  if (!townsDone) return;
  scaleTowns();
  const s = state.solo;
  const news = [];
  let born = 0;
  for (const cid of Object.keys(townReserve)) {
    const f = state.facts[cid];
    if (!f?.p || !f.p0 || !townReserve[cid].length) continue;
    const want = Math.floor(Math.max(0, f.p / f.p0 - 1) / TOWN_STEP + 1e-9);
    while ((townFounded[cid] || 0) < want) {
      const town = foundTown(cid);
      if (!town) break;
      born++;
      town.p = Math.max(500, Math.round(town.p0 * (f.p / f.p0) ** TOWN_URBAN));
      if (s?.home === cid || s?.claims?.[cid]) news.push([town, cid]);
    }
  }
  if (!born) return;
  globe.setCities(state.cities);
  news.slice(0, 3).forEach(([t, cid]) =>
    toast(`\u{1F3D8}\u{FE0F} NY STAD: ${t.n.toUpperCase()} HAR VUXIT FRAM I ${(globe.getCountry(cid)?.name || '').toUpperCase()}`, 'amber', 7000));
  if (news.length > 3) toast(`\u{1F3D8}\u{FE0F} ${news.length - 3} STÄDER TILL HAR VUXIT FRAM I DITT RIKE`, 'amber', 7000);
  if (news.length && $('#citypanel')?.classList.contains('show')) renderCityPanel(state.cityPanelCid);
}

function startWorldLoad() {
  overlay('#loading', true);
  Promise.all([loadCities(), loadFacts(), loadIndicators(), loadTowns()]).then(([cities, facts, ind, towns]) => {
    state.cities = cities;
    state.facts = facts;
    setIndicatorData(ind, facts);   // V5.6: verkliga mått för statistiken
    applyPendingPops();             // V5.7: ett sparat partis befolkning
    globe.setCities(cities);
    globe.setRoutes(buildRoutes(cities));
    classifySeaRoutes();
    if (selectedCountry) refreshInfoPanel();
    // 5.35: småstäderna läggs på de nya städerna (grundade orter följer med)
    if (townsDone) state.pendingTowns = { ...savedTowns(), ...(state.pendingTowns || {}) };
    townsDone = false;
    townData = towns || {};
    generateTowns();
  }).catch((e) => console.warn('städer kunde inte laddas', e));

  loadWorld((countries, level, topo) => {
    state.mapLevel = level;
    globe.setCountries(countries);
    applyEraNames();   // HISTORISKA STARTÅR: de nya landsobjekten får tidens namn igen
    globe.setTopology(topo);
    globe.setClaims(claimsMap());
  globe.setPartials(partialsMap());
    if (level === '110m') {
      overlay('#loading', false);
      show($('#topbar'));
      show($('#hint'));
      $('#toggles').style.display = 'flex';
      classifySeaRoutes();
      generateTowns();
    } else {
      toast('KARTDETALJ: HÖG UPPLÖSNING', '', 2500);
      if (selectedCountry) selectedCountry = globe.getCountry(selectedCountry.id);
    }
  }).catch((e) => {
    console.error(e);
    $('#loadingtxt').textContent = 'KUNDE INTE HÄMTA KARTAN — KOLLA INTERNET';
  });
}

// ---------- TV-läge (värd) ----------
// Rummets kod, QR och länk. TV:n visar den hela tiden; i spelarläget kan den
// stängas och öppnas igen genom att trycka på RUM-koden uppe till höger.
function showRoomCode(code, player = false) {
  const url = location.protocol === 'file:'
    ? null
    : location.origin + location.pathname + '?room=' + code;
  $('#qrcodeTxt').textContent = code;
  $('#qrtitle').innerHTML = player ? `&#9654; RUM ${code} — BJUD IN KOMPISAR` : '&#9654; ANSLUT MED MOBIL';
  $('#qrhow').innerHTML = player
    ? `KOMPISARNA TRYCKER <b>SPELA MED KOMPISAR</b> OCH SKRIVER <b>${code}</b> — ELLER SKANNAR RUTAN`
      + (state.hosting ? '<br>DU ÄR VÄRD — STÄNGER DU FLIKEN STÄNGS RUMMET' : '')
    : '';
  $('#qrclose').style.display = player ? '' : 'none';
  if (url) {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const img = new Image();
    img.src = qr.createDataURL(5, 2);
    img.width = player ? 120 : 150; img.height = img.width;
    $('#qrimg').replaceChildren(img);
    $('#qrurl').textContent = url.replace(/^https?:\/\//, '');
    $('#qrcopy').style.display = 'block';
    $('#qrcopy').onclick = () => {
      navigator.clipboard?.writeText(url)
        .then(() => toast('\u{1F4CB} LÄNKEN KOPIERAD', 'amber', 3000))
        .catch(() => {
          const r = document.createRange();
          r.selectNodeContents($('#qrurl'));
          const sel = window.getSelection();
          sel.removeAllRanges(); sel.addRange(r);
          toast('MARKERAD — TRYCK KOPIERA', '', 4000);
        });
    };
  } else {
    $('#qrimg').textContent = 'Deploya spelet för att kunna skanna QR';
  }
  show($('#qrpanel'));
}
$('#qrclose').addEventListener('click', () => show($('#qrpanel'), false));
$('#topright').addEventListener('click', () => {
  if (state.mode !== 'player' || !net.code) return;
  const open = $('#qrpanel').style.display !== 'none' && $('#qrpanel').style.display !== '';
  if (open) show($('#qrpanel'), false); else showRoomCode(net.code, true);
});

// Skapa ett rum: värden startas i en dold ram, och när den har en kod går man
// själv med i rummet precis som kompisarna gör. resume = återuppta värdens sparade rum.
function createRoom(name, resume = false) {
  $('#joinerr').textContent = resume ? 'ÖPPNAR RUMMET IGEN…' : 'SKAPAR RUMMET…';
  $('#btnCreate').disabled = true;
  document.querySelector('#roomserver')?.remove();
  const fr = document.createElement('iframe');
  fr.id = 'roomserver';
  fr.title = 'rummets värd';
  // 5.36 (u4): appens lobby lägger rummets inställningar i window.__imperiumRoomOpts { max, fart, ai }
  const ro = window.__imperiumRoomOpts || {};
  const extra = ['max', 'fart', 'ai'].filter((k) => ro[k] != null).map((k) => `&${k}=${encodeURIComponent(ro[k])}`).join('');
  fr.src = `${location.pathname}?server=1&name=${encodeURIComponent(name)}${resume ? '&resume=1' : ''}${extra}`;
  fr.style.cssText = 'position:fixed;left:-10px;top:-10px;width:2px;height:2px;border:0;opacity:0;pointer-events:none';
  const failT = setTimeout(() => {
    window.removeEventListener('message', onMsg);
    fr.remove();
    $('#btnCreate').disabled = false;
    $('#joinerr').textContent = 'RUMMET GICK INTE ATT SKAPA — KOLLA INTERNET OCH FÖRSÖK IGEN';
  }, 45000);
  const onMsg = (e) => {
    if (e.source !== fr.contentWindow || e.origin !== location.origin) return;
    if (e.data?.imperium === 'room' && /^[A-Z0-9]{4}$/.test(e.data.code || '')) {
      clearTimeout(failT);
      window.removeEventListener('message', onMsg);
      state.hosting = true;
      startPlayer(name, e.data.code);
    } else if (e.data?.imperium === 'error') {
      $('#joinerr').textContent = 'NÄTVERKSFEL NÄR RUMMET SKAPADES: ' + String(e.data.type || '').toUpperCase();
    }
  };
  window.addEventListener('message', onMsg);
  document.body.appendChild(fr);
}

// Värden varnar innan fliken stängs medan kompisar är kvar i rummet
window.addEventListener('beforeunload', (e) => {
  if (state.hosting && state.mode === 'player' && state.players.filter((p) => !p.offline).length > 1) {
    e.preventDefault();
    e.returnValue = '';
  }
});

function startTV(wantCode) {
  state.mode = 'tv';
  state.hostWorld = { aiOwned: {}, aiEmpires: {}, countryArmies: {}, aiWars: [], moving: [], aiGoals: {}, votes: [] };
  state.battles = { active: [], queued: [] };
  overlay('#menu', false);
  startWorldLoad();
  announceVersion();
  globe.autoRotate = true;
  $('#tgSpin').classList.add('on'); // TV:n snurrar från start — knappen ska visa det
  // AI-världen lever på TV:n i multiplayer. 5.36 (u4): farten och om AI:n erövrar eller står still väljs i lobbyn.
  setInterval(() => { if (state.mode === 'tv' && globe.countries.length && ROOM_AI !== 'still') aiWorldTick(); }, { lugn: 14000, normal: 9000, snabb: 5000 }[ROOM_FART]);
  if (SERVER) {
    // 5.36 (u5): värden (spelarsidan i samma app) kastar ut en spelare: { imperium: 'kick', name }
    window.addEventListener('message', (e) => {
      if (e.source !== parent || e.origin !== location.origin || e.data?.imperium !== 'kick') return;
      const name = String(e.data.name || '').trim().toUpperCase();
      if (!name || name === ROOM_HOST.toUpperCase()) return;
      ROOM_KICKED.add(name);
      for (const p of state.players.filter((x) => x.name.toUpperCase() === name)) {
        net.sendTo(p.id, 'kicked', {});
        setTimeout(() => net.conns.get(p.id)?.close(), 400);
        state.players = state.players.filter((x) => x !== p);   // länderna blir fria
      }
      broadcastState();
      applyState();
    });
    // 5.36 (m6): telefonen låstes och PeerJS tappade signalservern – återanslut med samma kod när appen syns igen
    const ater = () => { if (net.peer && net.peer.disconnected && !net.peer.destroyed) { try { net.peer.reconnect(); } catch { /* nästa varv */ } } };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ater(); });
    setInterval(ater, 5000);
  }
  setInterval(() => { if (state.mode === 'tv') checkArrivals(); }, 1000);
  // 5.37 (s3): livstecken till spelarna var tionde sekund (spelarna räknar 35 s tystnad som att värden är borta)
  setInterval(() => { if (state.mode === 'tv' && net.conns?.size) net.broadcast('ping', {}); }, 10000);
  // TV:n har ingen spelklocka — dag/natt + årstider drivs av väggklockan (2 s = 1 dag)
  const tvEpoch = performance.now();
  setInterval(() => { if (state.mode === 'tv') globe.setDayFloat((performance.now() - tvEpoch) / 2000); }, 250);

  net.host((code) => {
    renderTopbar();
    saveGame();
    if (SERVER) {
      // berätta för spelarsidan att rummet finns — men först när världen är
      // laddad och ett återupptaget partis spelare är tillbaka på sina platser,
      // annars hinner värden ansluta innan den känns igen som sig själv
      const tell = () => {
        if (!globe.countries.length || state.resumePending) { setTimeout(tell, 300); return; }
        parent.postMessage({ imperium: 'room', code }, location.origin);
      };
      tell();
      return;
    }
    showRoomCode(code);
    toast('RUM SKAPAT — SKANNA QR MED MOBILEN', 'amber', 6000);
  }, wantCode);

  net.on({
    peerOpen: () => {},
    peerLeave: (peerId) => {
      const p = state.players.find((x) => x.id === peerId);
      // ordningen spelar roll: rensa kön och markera spelaren FÖRST, avgör
      // den pågående striden SIST (finalizePvp kör kön i sitt sista steg)
      state.battles.queued = state.battles.queued.filter((e) => e.att !== peerId && e.def !== peerId);
      if (p && (p.claims || []).length) {
        // platsen sparas så länderna inte blir fria — spelaren kan återuppta sin session
        p.offline = true; p.busy = false; p.busyAt = '';
        toast(`${p.name.toUpperCase()} TAPPADE ANSLUTNINGEN — PLATSEN SPARAS`, 'red', 7000);
      } else {
        state.players = state.players.filter((x) => x.id !== peerId);
        if (p) toast(`${p.name.toUpperCase()} LÄMNADE`, 'red');
      }
      // avgör en pågående PvP-strid automatiskt om någon av parterna försvann
      if (state.pvpPending && (state.pvpPending.att === peerId || state.pvpPending.def === peerId)) {
        finalizePvp(state.pvpPending.id, null);
      }
      broadcastState();
      applyState();
    },
    msg: (peerId, t, d) => {
      if (t === 'app') {
        // 5.36 (lobbyrapporten s4): snabbmeddelanden – bara färdiga fraser (id + ikon), ingen fri text. Värden skickar vidare.
        const player = state.players.find((p) => p.id === peerId);
        const k = String(d?.k || ''), v = String(d?.v || '').slice(0, 24);
        if (!player || k !== 'snabb' || !/^[a-z0-9_]{1,24}$/.test(v)) return;
        const nu = Date.now();
        if (nu - (player.appT || 0) < 2500) return;   // (högst ett meddelande per 2,5 s och spelare)
        player.appT = nu;
        net.broadcast('app', { k, v, name: player.name, color: player.color, id: peerId });
        return;
      }
      if (t === 'koal') {
        // s8: KOALITIONER – bjud in (a: 'bjud', med: namn), svara (a: 'ja' | 'nej') och lämna (a: 'lamna')
        const p = state.players.find((x) => x.id === peerId);
        const a = String(d?.a || ''), med = String(d?.med || '').trim().slice(0, 12).toUpperCase();
        if (!p || p.spec) return;
        const nu = Date.now();
        const svara = (h, extra = {}) => net.sendTo(peerId, 'app', { k: 'koal', h, ...extra });
        if (a === 'bjud') {
          const b = state.players.find((x) => !x.spec && x.name.toUpperCase() === med);
          if (!b || b === p) return;
          if (samKoal(p, b)) { svara('redan', { name: b.name }); return; }
          if (p.koal && koalMedlemmar(p.koal).length >= KOAL_MAX) { svara('full', { max: KOAL_MAX }); return; }
          if (nu - (p.koalT || 0) < 3000) return;   // (högst en inbjudan per 3 s)
          p.koalT = nu;
          b.koalInv = { fran: p.name, t: nu, farg: p.color };
          svara('bjuden', { name: b.name });
        } else if (a === 'ja') {
          const inv = p.koalInv;
          delete p.koalInv;
          const v = inv && state.players.find((x) => !x.spec && x.name === inv.fran);
          if (!v || nu - inv.t > KOAL_INV_MS) { svara('gammal'); broadcastState(); return; }
          if (v.koal && koalMedlemmar(v.koal).filter((x) => x !== p).length >= KOAL_MAX) { svara('full', { max: KOAL_MAX }); broadcastState(); return; }
          if (p.koal && p.koal !== v.koal) lamnaKoal(p);
          v.koal ||= 'k' + Math.random().toString(36).slice(2, 8);
          p.koal = v.koal;
          if (p.koalFred) delete p.koalFred[v.name];
          if (v.koalFred) delete v.koalFred[p.name];
          // anfall som låg i kön mellan medlemmarna stryks
          const vem = (id) => state.players.find((x) => x.id === id);
          state.battles.queued = state.battles.queued.filter((e) => !samKoal(vem(e.att), vem(e.def)));
          net.sendTo(v.id, 'app', { k: 'koal', h: 'ja', name: p.name });
          toast(`\u{1F91D} ${p.name.toUpperCase()} OCH ${v.name.toUpperCase()} ÄR I SAMMA KOALITION`, 'amber', 6000);
        } else if (a === 'nej') {
          const inv = p.koalInv;
          delete p.koalInv;
          const v = inv && state.players.find((x) => x.name === inv.fran);
          if (v) net.sendTo(v.id, 'app', { k: 'koal', h: 'nej', name: p.name });
        } else if (a === 'lamna') {
          if (!p.koal) return;
          lamnaKoal(p);
          toast(`\u{1F91D} ${p.name.toUpperCase()} LÄMNADE KOALITIONEN`, '', 5000);
        } else return;
        broadcastState();
        applyState();
        return;
      }
      if (t === 'hello') {
        const name = String(d?.name || '').trim().slice(0, 12) || 'SPELARE';
        // 5.36 (u5): värden har kastat ut namnet – det kommer inte in igen i den här världen
        if (ROOM_KICKED.has(name.toUpperCase())) { net.sendTo(peerId, 'kicked', {}); setTimeout(() => net.conns.get(peerId)?.close(), 400); return; }
        // 5.36 (s5): åskådare – syns inte i spelarlistan på servern, tar ingen plats och kan inte välja land
        if (d?.spec) {
          const player = { id: peerId, name, color: '#8a8a8a', home: null, claims: [], puppets: [], busy: false, busyAt: '', units: [], ideoIcon: '', factionIcon: '', spec: true };
          state.players.push(player);
          net.sendTo(peerId, 'welcome', { you: player, players: state.players, host: ROOM_HOST });
          broadcastState();
          return;
        }
        // samma namn som en frånkopplad spelare → återuppta den platsen
        const prev = state.players.find((p) => p.offline && p.name === name);
        // 5.36 (u4): världen är full (åskådare räknas inte, frånkopplade med länder har kvar sin plats)
        if (!prev && state.players.filter((p) => !p.spec).length >= ROOM_MAX) { net.sendTo(peerId, 'full', { max: ROOM_MAX }); setTimeout(() => net.conns.get(peerId)?.close(), 400); return; }
        const fana = fanaOk(d?.fana);
        if (prev) {
          const oldId = prev.id;
          prev.id = peerId;
          prev.offline = false;
          prev.fana = fana || undefined;
          for (const e of state.battles.queued) {
            if (e.att === oldId) e.att = peerId;
            if (e.def === oldId) e.def = peerId;
          }
          net.sendTo(peerId, 'welcome', { you: prev, players: state.players, resume: true, host: ROOM_HOST });
          broadcastState();
          applyState();
          toast(`\u{21BB} ${name.toUpperCase()} ÄR TILLBAKA — SESSIONEN ÅTERUPPTAS`, 'amber', 6000);
          return;
        }
        const used = new Set(state.players.map((p) => p.color));
        const color = PLAYER_COLORS.find((c) => !used.has(c)) || PLAYER_COLORS[state.players.length % PLAYER_COLORS.length];
        const player = { id: peerId, name, color, home: null, claims: [], puppets: [], busy: false, busyAt: '', units: [], ideoIcon: '', factionIcon: '', fana: fana || undefined };
        state.players.push(player);
        net.sendTo(peerId, 'welcome', { you: player, players: state.players, host: ROOM_HOST });
        broadcastState();
        applyState();
        toast(`${name.toUpperCase()} ANSLÖT TILL KRIGSRUMMET`, 'amber');
      } else if (t === 'color') {
        // V5.9: spelaren valde sitt lands färg i faktionsvalet
        const player = state.players.find((p) => p.id === peerId);
        const c = String(d?.color || '').toLowerCase();
        if (!player || !/^#[0-9a-f]{6}$/.test(c)) return;
        player.color = c;
        broadcastState();
        applyState();
      } else if (t === 'rename') {
        // V5.12: spelaren bytte namn på sitt land — alla ska se det direkt
        const player = state.players.find((p) => p.id === peerId);
        if (!player) return;
        player.realm = String(d?.realm || '').replace(/[<>"&]/g, '').slice(0, 32);
        broadcastState();
        applyState();
        if (player.realm) toast(`✏️ ${player.name.toUpperCase()}S LAND HETER NU ${player.realm.toUpperCase()}`, 'amber', 6000);
      } else if (t === 'claim') {
        const player = state.players.find((p) => p.id === peerId);
        const id = String(d?.country || '');
        const c = globe.getCountry(id);
        if (!player || !c) return;
        if (player.spec) { net.sendTo(peerId, 'deny', { reason: 'spec' }); return; }
        if (playerOwning(id) || state.hostWorld.aiOwned[id]) {
          net.sendTo(peerId, 'deny', { reason: 'taken' });
          return;
        }
        player.home = id;
        player.claims = [id];
        broadcastState();
        applyState();
        tvHighlight(c, player);
      } else if (t === 'nation') {
        // periodisk nationssummering från spelarens mobil
        const player = state.players.find((p) => p.id === peerId);
        if (!player) return;
        player.ideoIcon = d?.ideo || '';
        player.rich = Number.isFinite(+d?.rich) ? Math.max(0, Math.min(1e9, +d.rich)) : 0;   // 5.36 (s6)
        player.fred = Number.isFinite(+d?.fred) ? Math.max(0, Math.min(1e6, Math.round(+d.fred))) : 0;
        player.ideoKey = d?.ideoKey || '';
        player.docKey = d?.docKey || '';
        player.leader = String(d?.leader || '').slice(0, 40);
        player.leaderDesc = String(d?.leaderDesc || '').slice(0, 60);
        // utropat rike ska synas för ALLA — på TV:n, i rostern och i landsfakta
        player.formation = d?.formation && d.formation.name
          ? { name: String(d.formation.name).slice(0, 40), icon: String(d.formation.icon || '').slice(0, 4) }
          : null;
        player.factionIcon = d?.faction || '';
        player.realm = String(d?.realm || '').replace(/[<>"&]/g, '').slice(0, 32);   // V5.12: nytt landsnamn
        player.flagSpec = d?.flagSpec ? cleanSpec(d.flagSpec) : null;   // V5.20
        player.boost = d?.boost && typeof d.boost === 'object' ? d.boost : {};
        player.fraktion = FACTIONS[d?.fraktion] ? d.fraktion : null;   // 5.43: vilka förband striden ritar
        player.units = Array.isArray(d?.units) ? d.units.slice(0, 40) : [];
        renderRoster();
        broadcastState(); // så alla ser uppdaterad ideologi/ledare i landkortet
        if (selectedCountry) refreshInfoPanel();
      } else if (t === 'conquer') {
        // spelaren vann mot ett AI-land — verkställ kraven i världen
        const player = state.players.find((p) => p.id === peerId);
        const id = String(d?.country || '');
        const c = globe.getCountry(id);
        if (!player || !c || playerOwning(id)) return;
        const conq = state.hostWorld.aiOwned[id];
        delete state.hostWorld.aiOwned[id];
        if (conq) {
          const emp = state.hostWorld.aiEmpires[conq];
          if (emp) emp.owned = emp.owned.filter((x) => x !== id);
        }
        if (d?.liberate) {
          for (const [cid, cq] of Object.entries({ ...state.hostWorld.aiOwned })) {
            if (cq === id) delete state.hostWorld.aiOwned[cid];
          }
          const emp = state.hostWorld.aiEmpires[id];
          if (emp) emp.owned = [];
        }
        if (!player.claims.includes(id)) player.claims.push(id);
        if (d?.puppet) player.puppets.push(id);
        broadcastState();
        applyState();
        toast(`${player.name.toUpperCase()} HAR ${d?.puppet ? 'UNDERKUVAT' : 'ERÖVRAT'} ${c.name.toUpperCase()}!`, 'amber', 6000);
        tvHighlight(c, player);
      } else if (t === 'release') {
        // SLÄPP FRITT: spelaren ger ett land självständigheten tillbaka — värden friger det i världen
        const player = state.players.find((p) => p.id === peerId);
        const id = String(d?.country || '');
        const c = globe.getCountry(id);
        if (!player || !c || id === player.home || !(player.claims || []).includes(id)) return;
        player.claims = player.claims.filter((x) => x !== id);
        player.puppets = (player.puppets || []).filter((x) => x !== id);
        const w = state.hostWorld;
        delete w.aiOwned?.[id];
        delete w.aiPuppets?.[id];
        if (!d?.puppet) (w.leaders ||= {})[id] = pickLeader(id);   // ny egen regering
        broadcastState();
        applyState();
        toast(`\u{1F54A}\u{FE0F} ${player.name.toUpperCase()} HAR SLÄPPT ${c.name.toUpperCase()} FRITT`, 'amber', 6000);
      } else if (t === 'battle') {
        // spelaren gick in i/ur strid → kör kön
        const player = state.players.find((p) => p.id === peerId);
        if (!player) return;
        // en pågående PvP-strid styrs av värden — klientens busy-flagga får inte nolla den
        if (state.pvpPending && (state.pvpPending.att === peerId || state.pvpPending.def === peerId)) return;
        player.busy = !!d?.busy;
        player.busyAt = d?.target || '';
        rebuildActiveBattles();
        if (!player.busy) processBattleQueue();
        broadcastState();
      } else if (t === 'pvpact') {
        // spegla ett drag till motståndaren i den pågående striden
        const P = state.pvpPending;
        if (!P || P.id !== d?.battleId) return;
        const other = P.att === peerId ? P.def : (P.def === peerId ? P.att : null);
        if (!other) return;
        net.sendTo(other, 'pvpact', { battleId: P.id, act: d.act });
        (P.acts ||= []).push(d.act);
        if (state.spectate) state.battle?.applyRemote?.(d.act); // TV:n tittar på
      } else if (t === 'pvpdone') {
        // striden är spelad — bara ANFALLAREN rapporterar utfallet
        if (state.pvpPending?.att !== peerId || state.pvpPending?.id !== d?.battleId) return;
        finalizePvp(d.battleId, d);
      } else if (t === 'pvp') {
        // anfall mot en annan spelares land — köa om försvararen strider
        const att = state.players.find((p) => p.id === peerId);
        const id = String(d?.target || '');
        const def = playerOwning(id);
        if (!att || !def || def.id === att.id) return;
        // s8: medlemmar i samma koalition anfaller inte varandra (och inte under vapenvilan efter att någon lämnat)
        if (samKoal(att, def) || koalFred(att, def)) { net.sendTo(att.id, 'deny', { reason: samKoal(att, def) ? 'koal' : 'fred', name: def.name }); return; }
        const entry = { att: att.id, def: def.id, target: id };
        // en PvP-strid i taget — annars kapar nästa par den pågående striden
        if (state.pvpPending || def.busy || att.busy) {
          state.battles.queued.push(entry);
          toast(`\u{23F3} ${att.name.toUpperCase()} \u{2694} ${def.name.toUpperCase()} — KÖAD (${(globe.getCountry(id)?.name || '').toUpperCase()})`, '', 6000);
          broadcastState();
        } else {
          resolvePvp(entry);
        }
      }
    },
    netError: (type) => {
      toast('NÄTVERKSFEL: ' + type, 'red');
      if (SERVER) parent.postMessage({ imperium: 'error', type }, location.origin);
    },
  });
}

function rebuildActiveBattles() {
  state.battles.active = state.players
    .filter((p) => p.busy)
    .map((p) => ({ name: p.name, target: p.busyAt }));
}

function processBattleQueue() {
  if (state.pvpPending) return; // en PvP-strid i taget
  const ready = state.battles.queued.findIndex((e) => {
    const a = state.players.find((p) => p.id === e.att);
    const d = state.players.find((p) => p.id === e.def);
    return a && d && !a.busy && !d.busy;
  });
  if (ready < 0) return;
  const [entry] = state.battles.queued.splice(ready, 1);
  resolvePvp(entry);
}

// PvP spelas som en RIKTIG taktikstrid hos anfallaren — värden håller i domen,
// markerar båda spelarna upptagna och verkställer resultatet när striden är över.
function resolvePvp(entry) {
  const A = state.players.find((p) => p.id === entry.att);
  const D = state.players.find((p) => p.id === entry.def);
  const c = globe.getCountry(entry.target);
  if (!A || !D || !c) { processBattleQueue(); return; }
  // s8: ordern låg i kön när de bildade koalition
  if (samKoal(A, D) || koalFred(A, D)) {
    net.sendTo(A.id, 'deny', { reason: samKoal(A, D) ? 'koal' : 'fred', name: D.name });
    processBattleQueue();
    return;
  }
  // landet kan ha bytt ägare medan ordern låg i kön — då är striden inte längre giltig
  if (playerOwning(entry.target)?.id !== D.id) {
    net.sendTo(A.id, 'pvpresult', { target: entry.target, win: false, survivors: A.units || [], foe: D.name, stale: true });
    processBattleQueue();
    return;
  }
  const battleId = Math.random().toString(36).slice(2, 9);
  A.busy = true; A.busyAt = c.name;
  D.busy = true; D.busyAt = c.name;
  // BÅDA spelarna får samma strid på sin skärm och styr sin EGEN sida.
  // Samma enhetslistor + samma seed ger identiska kartor och identisk utgång.
  const atkUnits = (A.units || []).map(({ type, hp }) => ({ type, hp }));
  const defUnits = (D.units || []).map(({ type, hp }) => ({ type, hp }));
  const common = {
    battleId, target: entry.target,
    atkUnits, defUnits,
    attName: A.name, defName: D.name,
    atkBoost: A.boost || {}, defBoost: D.boost || {},
    atkFraktion: A.fraktion || null, defFraktion: D.fraktion || null,
  };
  // TV:n sparar hela striden så den kan visas upp och spelas om från början
  state.pvpPending = { id: battleId, att: A.id, def: D.id, target: entry.target, ...common, acts: [] };
  net.sendTo(A.id, 'pvpbattle', { ...common, role: 'att' });
  net.sendTo(D.id, 'pvpbattle', { ...common, role: 'def' });
  toast(`\u{2694}\u{FE0F} ${A.name.toUpperCase()} ANFALLER ${D.name.toUpperCase()} I ${c.name.toUpperCase()} — STRIDEN PÅGÅR`, 'red', 7000);
  broadcastState();
  // säkerhetsnät: tappar anfallaren kontakten avgörs striden automatiskt
  clearTimeout(state.pvpTimer);
  state.pvpTimer = setTimeout(() => finalizePvp(battleId, null), 300000);
}

// tillåt bara rimliga enhetslistor från klienten
function sanitizeUnits(list, side) {
  return (Array.isArray(list) ? list : []).slice(0, 40)
    .filter((u) => UNIT_TYPES[u?.type])
    .map((u) => ({ type: u.type, hp: Math.max(1, Math.min(400, Math.floor(Number(u.hp) || 1))), side }));
}

function finalizePvp(battleId, result) {
  const P = state.pvpPending;
  if (!P || P.id !== battleId) return;
  state.pvpPending = null;
  if (state.spectate) closeSpectate();
  clearTimeout(state.pvpTimer);
  const A = state.players.find((p) => p.id === P.att);
  const D = state.players.find((p) => p.id === P.def);
  const c = globe.getCountry(P.target);
  if (A) { A.busy = false; A.busyAt = ''; }
  if (D) { D.busy = false; D.busyAt = ''; }
  if (!A || !D || !c) { broadcastState(); processBattleQueue(); return; }

  let attWon, aUnits, dUnits;
  if (result) {
    attWon = result.winner === 0 && !result.retreat;
    aUnits = sanitizeUnits(expandUnits(result.survivors || []), 0);
    dUnits = sanitizeUnits(expandUnits(result.defSurvivors || []), 1);
  } else {
    // anfallaren svarar inte — avgör med tärningsmodellen
    const r = autoResolve(
      (A.units || []).map((u) => ({ ...u, side: 0 })),
      (D.units || []).map((u) => ({ ...u, side: 1 })), A.boost, D.boost);
    attWon = r.winner === 0;
    aUnits = sanitizeUnits(r.survivorsA, 0);
    dUnits = sanitizeUnits(r.survivorsD, 1);
  }
  A.units = aUnits.map(({ type, hp }) => ({ type, hp }));
  D.units = dUnits.map(({ type, hp }) => ({ type, hp }));
  if (attWon) {
    D.claims = D.claims.filter((x) => x !== P.target);
    D.puppets = (D.puppets || []).filter((x) => x !== P.target);
    if (!A.claims.includes(P.target)) A.claims.push(P.target);
    if (D.home === P.target) D.home = D.claims[0] || null;
  }
  net.sendTo(A.id, 'pvpresult', { target: P.target, win: attWon, survivors: A.units, foe: D.name });
  net.sendTo(D.id, 'pvpresult', { target: P.target, win: !attWon, survivors: D.units, foe: A.name, defended: true });
  // förlorar man ALLA sina länder åker man tillbaka till lobbyn
  if (!D.claims.length) {
    D.home = null;
    D.units = [];
    // en utslagen spelare har inga strider kvar att utkämpa
    state.battles.queued = state.battles.queued.filter((e) => e.att !== D.id && e.def !== D.id);
    net.sendTo(D.id, 'eliminated', { by: A.name });
    toast(`\u{1F480} ${D.name.toUpperCase()} ÄR UTSLAGEN — TILLBAKA TILL LOBBYN`, 'red', 8000);
  }
  broadcastState();
  applyState();
  toast(attWon
    ? `\u{2694}\u{FE0F} ${A.name.toUpperCase()} HAR ERÖVRAT ${c.name.toUpperCase()} FRÅN ${D.name.toUpperCase()}!`
    : `\u{1F6E1}\u{FE0F} ${D.name.toUpperCase()} FÖRSVARADE ${c.name.toUpperCase()} MOT ${A.name.toUpperCase()}!`, 'amber', 7000);
  tvHighlight(c, attWon ? A : D);
  processBattleQueue();
}

// (gamla direktavgörandet finns kvar som referens i finalizePvp:s autoResolve-gren)
function resolvePvpAuto(entry) {
  const A = state.players.find((p) => p.id === entry.att);
  const D = state.players.find((p) => p.id === entry.def);
  const c = globe.getCountry(entry.target);
  if (!A || !D || !c) return;
  const r = autoResolve(
    (A.units || []).map((u) => ({ ...u, side: 0 })),
    (D.units || []).map((u) => ({ ...u, side: 1 })), A.boost, D.boost,
  );
  const attWon = r.winner === 0;
  if (attWon) {
    D.claims = D.claims.filter((x) => x !== entry.target);
    D.puppets = D.puppets.filter((x) => x !== entry.target);
    if (!A.claims.includes(entry.target)) A.claims.push(entry.target);
  }
  A.units = r.survivorsA.map(({ type, hp }) => ({ type, hp }));
  D.units = r.survivorsD.map(({ type, hp }) => ({ type, hp }));
  net.sendTo(A.id, 'pvpresult', { target: entry.target, win: attWon, survivors: A.units, foe: D.name });
  net.sendTo(D.id, 'pvpresult', { target: entry.target, win: !attWon, survivors: D.units, foe: A.name, defended: true });
  broadcastState();
  applyState();
  toast(attWon
    ? `\u{2694}\u{FE0F} ${A.name.toUpperCase()} HAR ERÖVRAT ${c.name.toUpperCase()} FRÅN ${D.name.toUpperCase()}!`
    : `\u{1F6E1}\u{FE0F} ${D.name.toUpperCase()} FÖRSVARADE ${c.name.toUpperCase()} MOT ${A.name.toUpperCase()}!`, 'amber', 7000);
  tvHighlight(c, attWon ? A : D);
}

function aiWorldSummary() {
  return {
    aiOwned: state.hostWorld.aiOwned,
    aiEmpires: Object.fromEntries(Object.entries(state.hostWorld.aiEmpires)
      .map(([k, e]) => [k, { name: e.name, color: e.color, owned: e.owned, empireId: e.empireId }])),
    // V5.8: världsläget visas även i mobilernas LÄGET-flik
    coldWars: state.hostWorld.coldWars || [],
    revolutions: (state.hostWorld.revolutions || []).slice(0, 12),
    aiWars: (state.hostWorld.aiWars || []).map(({ att, target, goal }) => ({ att, target, goal: goal ? { name: goal.name, icon: goal.icon } : null })),
    // HISTORIENS ÄRR: AI-länder vars ideologi ändrats (revolution, val, ytterlighet) — spelarna behöver dem för ärren
    ideo: Object.fromEntries(Object.entries(state.world || {})
      .filter(([cid, n]) => n?.ideology && n.ideology !== countryIdeology(cid).ideology)
      .map(([cid, n]) => [cid, [n.ideology, n.doctrine || null]])),
  };
}

function broadcastState() {
  if (state.mode !== 'tv') return;
  rebuildActiveBattles();
  stadaKoal();   // s8: koalitionerna och världens segervillkor
  kollaSeger();
  net.broadcast('state', {
    players: state.players.map(({ units, appT, koalT, ...p }) => p), // arméernas detaljer stannar hos värden
    host: ROOM_HOST,   // 5.36 (m6): «CARL ÄR BORTA – VÄRLDEN VÄNTAR»
    seger: state.hostWorld?.seger || null, segerMal: segerMal(),
    aiWorld: aiWorldSummary(),
    battles: state.battles,
  });
  renderBattleFeed(state.battles);
}

function tvHighlight(country, player) {
  clearTimeout(state.tvTimer);
  globe.autoRotate = false;
  const [[x0, y0], [x1, y1]] = country.bounds;
  const span = Math.max(x1 < x0 ? x1 + 360 - x0 : x1 - x0, y1 - y0, 4);
  const z = Math.min(6, Math.max(1.8, 60 / span));
  globe.select(country.id);
  globe.animateTo(country.centroid, z, 1800, () => {
    const res = resourcesOf(country.id).map((r) => RESOURCES[r].icon + ' ' + RESOURCES[r].name.toUpperCase()).join(' + ');
    toast(`${player.name.toUpperCase()} HAR VALT ${country.name.toUpperCase()}!`, 'amber', 4500);
    toast(`TILLGÅNGAR: ${res}`, '', 4500);
    state.tvTimer = setTimeout(() => {
      globe.select(null);
      globe.animateTo([country.centroid[0], 20], 1, 1400, () => { globe.autoRotate = true; });
    }, 3200);
  });
}

// ---------- spelarläge ----------
function startPlayer(name, code) {
  $('#joinerr').textContent = '';
  // 5.36 (s5): appens lobby sätter window.__imperiumJoinSpec = true för att titta på en full värld
  const spec = !!window.__imperiumJoinSpec;
  window.__imperiumJoinSpec = false;
  net.join(code, () => {
    net.send('hello', { name, spec, fana: fanaOk(window.__imperiumFana) || undefined });
    net.code = code.toUpperCase();
  }, (why) => {
    const msgs = {
      'timeout': 'HITTADE INGET RUM — KOLLA KODEN',
      'peer-unavailable': 'HITTADE INGET RUM MED DEN KODEN',
      'connect': 'KUNDE INTE ANSLUTA',
      'network': 'NÄTVERKSFEL — KOLLA INTERNET',
      'server-error': 'SERVERFEL — FÖRSÖK IGEN',
    };
    $('#joinerr').textContent = msgs[why] || 'ANSLUTNING MISSLYCKADES';
  });

  net.on({
    msg: (_from, t, d) => {
      state.hostSeen = Date.now();
      // 5.37 (s3): värdens livstecken – en telefon som bara försvinner stänger aldrig förbindelsen, så tystnad = borta
      if (t === 'ping') { state.pingSeen = true; return; }
      if (t === 'welcome' && state.rejoin && state.mode === 'player') {
        // 5.36 (m6): tillbaka i samma värld efter att värden varit borta – nationen och kartan finns kvar
        state.rejoin = null;
        state.me = d.you;
        state.players = d.players;
        state.hostName = d.host || state.hostName || '';
        applyState();
        if (window.dispatchEvent(new CustomEvent('imperium-room', { detail: { hand: 'tillbaka' }, cancelable: true }))) toast('\u{25B6} VÄRLDEN ÄR TILLBAKA', 'amber', 5000);
        return;
      }
      if (t === 'welcome') {
        state.mode = 'player';
        state.hostName = d.host || '';
        state.me = d.you;
        state.players = d.players;
        state.resuming = !!d.resume;
        overlay('#join', false);
        overlay('#menu', false);
        startWorldLoad();
        announceVersion();
        applyState();
        toast(d.you?.spec ? '\u{1F441} DU TITTAR PÅ VÄRLDEN'
          : d.resume
          ? '\u{21BB} DU ÄR TILLBAKA — DIN SESSION ÅTERUPPTAS'
          : 'ANSLUTEN! VÄLJ DITT HEMLAND PÅ GLOBEN', 'amber', 5000);
        window.dispatchEvent(new CustomEvent('imperium-room', { detail: { hand: 'inne', spec: !!d.you?.spec, resume: !!d.resume } }));
        // V5.9: rummets kod syns direkt så man kan bjuda in fler
        showRoomCode(net.code, true);
        $('#btnCreate').disabled = false;
      } else if (t === 'state') {
        state.players = d.players;
        if (d.host) state.hostName = d.host;
        // s8: världens segervillkor och segern (appen visar segerrutan, webben en rad)
        state.roomSegerMal = d.segerMal || 0;
        if (d.seger && !state.roomSeger) {
          const namn = (d.seger.m || []).map((m) => String(m.namn || '').toUpperCase()).join(' + ');
          if (window.dispatchEvent(new CustomEvent('imperium-room', { detail: { hand: 'seger', seger: d.seger }, cancelable: true }))) toast(`\u{1F3C6} ${namn} HAR VUNNIT VÄRLDEN — ${d.seger.lander} LÄNDER`, 'amber', 10000);
        }
        state.roomSeger = d.seger || null;
        state.aiWorldRemote = d.aiWorld || null;
        // HISTORIENS ÄRR: AI-ländernas ideologier lever på värden — relationerna och ärren läser dem här
        for (const [cid, [ideology, doctrine]] of Object.entries(d.aiWorld?.ideo || {})) {
          const wn = ((state.world ||= {})[cid] ||= { laws: defaultLaws(), ...countryIdeology(cid) });
          wn.ideology = ideology; wn.doctrine = doctrine;
        }
        const me = state.players.find((p) => p.id === net.myId);
        if (me) state.me = me;
        // första gången mitt hemland bekräftas: starta nationssystemet på mobilen
        if (me?.home && !state.solo) {
          state.solo = {
            claims: {}, home: me.home, army: null, prevAt: null,
            wars: {}, reparations: [], aiOwned: {}, aiEmpires: {}, permMods: {},
            garrisons: {}, cityB: {}, trade: [], buildQueue: [], researchQueue: [],
          };
          // återupptagen session? bygg upp nationen igen i stället för att börja om
          const snap = state.resuming ? loadSession() : null;
          if (snap && restoreSession(snap, me.home)) {
            toast('\u{21BB} NATIONEN ÅTERSTÄLLD — DU FORTSÄTTER DÄR DU SLUTADE', 'amber', 7000);
          } else {
            initNation(me.home);
            spawnArmy(me.home);
            openFactionPick();
          }
          state.resuming = false;
          startNationSync();
        }
        // spegla mina länder från värden så solo-vägarna funkar (bygge, riken, fakta)
        if (state.solo && me) {
          state.solo.claims = {};
          // SLÄPP FRITT: ett land jag just släppt står kvar hos värden tills den hunnit — hoppa över det
          for (const cid of Object.keys(state.releasing || {})) if (!(me.claims || []).includes(cid)) delete state.releasing[cid];
          for (const cid of (me.claims || [])) {
            if (state.releasing?.[cid]) continue;
            const isPuppet = me.puppets?.includes(cid);
            state.solo.claims[cid] = { color: me.color, playerName: 'DU', puppet: isPuppet };
            // nyvunnet land (även via PvP) ska integreras — lydstater styr sig själva
            if (cid !== state.solo.home && !isPuppet && !state.solo.integ?.[cid]) startIntegration(cid);
          }
        }
        if (d.battles) renderBattleFeed(d.battles);
        applyState();
      } else if (t === 'pvpresult') {
        const s = state.solo;
        const c = globe.getCountry(d.target);
        if (s?.army) {
          s.army.units = (d.survivors || []).map((u) => ({ ...u }));
          updateArmyMarker();
        }
        if (s) delete s.wars[d.target];
        if (d.defended) {
          toast(d.win
            ? `\u{1F6E1}\u{FE0F} DU FÖRSVARADE ${c?.name.toUpperCase()} MOT ${d.foe.toUpperCase()}!`
            : `\u{1F4A5} ${d.foe.toUpperCase()} TOG ${c?.name.toUpperCase()} FRÅN DIG!`, d.win ? 'amber' : 'red', 7000);
        } else {
          toast(d.win
            ? `\u{2694}\u{FE0F} SEGER! ${c?.name.toUpperCase()} ÄR DITT`
            : `NEDERLAG MOT ${d.foe.toUpperCase()}...`, d.win ? 'amber' : 'red', 7000);
        }
        refreshInfoPanel();
      } else if (t === 'pvpbattle') {
        startPvpBattle(d);
      } else if (t === 'pvpact') {
        // motståndarens drag i den pågående striden
        if (state.pvpBattleId === d.battleId) state.battle?.applyRemote?.(d.act);
      } else if (t === 'eliminated') {
        backToLobby(d?.by);
      } else if (t === 'deny') {
        const vem = String(d?.name || '').toUpperCase();
        toast(d?.reason === 'spec' ? '\u{1F441} DU TITTAR – GÅ MED I EN ANNAN VÄRLD FÖR ATT SPELA'
          : d?.reason === 'koal' ? `\u{1F91D} ${vem} ÄR I DIN KOALITION — NI KAN INTE ANFALLA VARANDRA`
            : d?.reason === 'fred' ? `\u{1F54A}\u{FE0F} VAPENVILA MED ${vem} EFTER KOALITIONEN — VÄNTA EN STUND`
              : 'LANDET ÄR REDAN TAGET!', 'red');
      } else if (t === 'app') {
        // 5.36 (s4): snabbmeddelanden – appen ritar dem (webben visar en rad)
        const ev = new CustomEvent('imperium-app', { detail: d, cancelable: true });
        if (window.dispatchEvent(ev) && d?.k === 'snabb') toast(`${String(d.name || '').toUpperCase()}: ${d.v}`, '', 3500);
      } else if (t === 'kicked') {
        // 5.36 (u5): värden kastade ut mig – tillbaka till menyn
        state.kicked = true;
        net.destroy();
        toast('VÄRDEN TOG BORT DIG FRÅN VÄRLDEN', 'red', 8000);
        setTimeout(() => { location.href = location.pathname; }, 2500);
      } else if (t === 'full') {
        // 5.36 (u4): världen är full – appens lobby erbjuder att titta i stället
        net.destroy();
        $('#joinerr').textContent = `VÄRLDEN ÄR FULL (${d?.max || 8} SPELARE)`;
        $('#btnCreate').disabled = false;
        window.dispatchEvent(new CustomEvent('imperium-room', { detail: { hand: 'full', kod: code.toUpperCase(), max: d?.max || 8 } }));
      }
    },
    // 5.36 (m6): värden låste telefonen eller tappade nätet – världen väntar i 5 minuter och vi ansluter igen av oss själva
    hostLost: () => {
      if (state.kicked || state.mode !== 'player') { toast('TAPPADE KONTAKTEN MED RUMMET — VÄRDEN KAN HA STÄNGT', 'red', 8000); return; }
      if (state.rejoin) return;
      const t0 = Date.now(), vard = String(state.hostName || '').toUpperCase() || 'VÄRDEN';
      state.rejoin = { t0 };
      if (window.dispatchEvent(new CustomEvent('imperium-room', { detail: { hand: 'borta', vard, t0, ms: 5 * 60000 }, cancelable: true }))) toast(`\u{23F8} ${vard} ÄR BORTA — VÄRLDEN VÄNTAR I 5 MINUTER`, 'red', 8000);
      const forsok = () => {
        if (!state.rejoin) return;
        if (Date.now() - t0 > 5 * 60000) {
          state.rejoin = null;
          state.pingSeen = false;   // (vakten ska inte börja om)
          if (window.dispatchEvent(new CustomEvent('imperium-room', { detail: { hand: 'slut' }, cancelable: true }))) toast('VÄRLDEN KOM INTE TILLBAKA — VÄRDEN HAR STÄNGT', 'red', 10000);
          return;
        }
        try { net.destroy(); } catch { /* */ }
        // 5.37 (s3): har världen fått en ny värd med en annan kod (Egen server) pekar appen hit
        const kod = /^[A-Z0-9]{4}$/.test(window.__imperiumRejoinCode || '') ? window.__imperiumRejoinCode : code;
        net.join(kod, () => { net.send('hello', { name: state.me?.name || name, spec: !!state.me?.spec, fana: fanaOk(window.__imperiumFana) || undefined }); net.code = kod.toUpperCase(); }, () => setTimeout(forsok, 8000));
      };
      setTimeout(forsok, 4000);
    },
  });
}

// 5.37 (s3): har värden skickat livstecken och sedan tystnat i 35 s räknas den som borta (som när förbindelsen stängs)
setInterval(() => {
  if (state.mode !== 'player' || !state.pingSeen || state.rejoin || state.kicked) return;
  if (Date.now() - (state.hostSeen || Date.now()) > 35000) net._emit('hostLost');
}, 5000);

// PvP: värden startar striden hos anfallaren — samma taktikkarta som mot AI
function startPvpBattle(d) {
  const s = state.solo;
  const target = globe.getCountry(d.target);
  const iAmAtt = d.role !== 'def';
  // kan vi inte strida (utslagen, kartan inte klar) MÅSTE värden få veta det —
  // annars står hela stridskön still tills timeouten löser ut
  if (!s || !target) {
    if (iAmAtt) {
      net.send('pvpdone', {
        battleId: d.battleId, winner: 1, retreat: true,
        survivors: [], defSurvivors: d.defUnits || [],
      });
    }
    return;
  }
  if (state.battle) { state.battle.destroy?.(); state.battle = null; }
  // BÅDA sidorna byggs från värdens listor → identiska kartor och enhetsordning
  const atk = sanitizeUnits(d.atkUnits, 0);
  const def = sanitizeUnits(d.defUnits, 1);
  if (!atk.length) atk.push(mkUnit('INF', 0));
  if (!def.length) def.push(mkUnit('INF', 1));
  state.pvpBattleId = d.battleId;
  state.pvpRole = d.role || 'att';
  state.pendingTarget = target;
  const foe = String((iAmAtt ? d.defName : d.attName) || '').toUpperCase();
  $('#battle').classList.add('show');
  $('#btitle').textContent = `\u{2694} ${foe} — ${target.name.toUpperCase()}`;
  show($('#bEndTurn'), true);
  show($('#bSelAll'), false);
  toast(iAmAtt
    ? `\u{2694}\u{FE0F} DU ANFALLER ${foe} OM ${target.name.toUpperCase()}!`
    : `\u{1F6E1}\u{FE0F} ${foe} ANFALLER — FÖRSVARA ${target.name.toUpperCase()}!`, 'red', 7000);
  state.battle = new BattleA({
    canvas: $('#bcanvas'),
    klinchCanvas: $('#kcanvas'),
    klinchEl: $('#klinch'),
    biome: biomeFor(target),
    atk,
    def,
    seed: seedFrom(target.id),
    urban: battleUrban(target, seedFrom(target.id)),   // V5.30: samma svar hos båda spelarna och TV:n
    atkBoost: d.atkBoost || {},
    defBoost: d.defBoost || {},
    faction: d.atkFraktion || 'vintergardet',
    pvp: {
      role: iAmAtt ? 'att' : 'def',
      send: (act) => net.send('pvpact', { battleId: d.battleId, act }),
    },
    setStatus: (t) => { $('#bstatus').textContent = t; },
    setTerrain: renderTerrBadge,
    onEnd: (result) => finishPvpBattle(result),
  });
}

function finishPvpBattle(result) {
  const iAmAtt = state.pvpRole !== 'def';
  state.battle?.destroy?.();
  state.battle = null;
  $('#battle').classList.remove('show');
  $('#klinch').style.display = 'none';
  const s = state.solo;
  // mina överlevare är min sidas lista
  if (s?.army) {
    s.army.units = expandUnits((iAmAtt ? result.survivors : result.defSurvivors) || []);
    updateArmyMarker();
  }
  // bara anfallaren rapporterar utfallet till värden (annars dubbla domar)
  if (iAmAtt) {
    net.send('pvpdone', {
      battleId: state.pvpBattleId,
      winner: result.winner,
      retreat: !!result.retreat,
      survivors: (result.survivors || []).map(({ type, hp }) => ({ type, hp })),
      defSurvivors: (result.defSurvivors || []).map(({ type, hp }) => ({ type, hp })),
    });
  } else {
    toast('STRIDEN ÄR ÖVER — VÄRDEN RÄKNAR SAMMAN', '', 4000);
  }
  state.pvpBattleId = null;
  state.pvpRole = null;
  applyState();
}

// utslagen ur spelet — tillbaka till lobbyn för att välja nytt hemland
function backToLobby(by) {
  state.solo = null;
  state.battle?.destroy?.();
  state.battle = null;
  selectedCountry = null;
  globe.select(null);
  globe.setArmy(null);
  globe.setGarrisons([]);
  globe.setPlayerLaunch(null);
  globe.setSatCoverage(null);
  globe.setWarZones([]);
  globe.setCountryArmies([]);
  $('#battle').classList.remove('show');
  $('#nation').classList.remove('show');
  $('#citypanel').classList.remove('show');
  $('#resbar').style.display = 'none';
  $('#buildcorner').style.display = 'none';
  show($('#infopanel'), false);
  overlay('#bresult', false);
  toast(`\u{1F480} DU ÄR UTSLAGEN${by ? ' AV ' + String(by).toUpperCase() : ''} — VÄLJ ETT NYTT HEMLAND PÅ GLOBEN`, 'red', 10000);
  applyState();
}

// ---------- SPARADE SPEL (V5.18): varje parti har en egen sparplats (saves.js) ----------
// Partiet sparas var 8:e sekund, när fliken göms och när spelaren sparar själv. Inget
// försvinner av sig självt, bara om spelaren tar bort det. Det gamla enda sparet
// (imperium.game, glömdes efter ett dygn) flyttas in bland partierna första gången.
const GAME_KEY = 'imperium.game';
// V5.9: ett rum man skapat sparas för sig (den dolda värdramen) — annars skulle värden skriva över ens soloparti
const ROOM_KEY = 'imperium.room';
const LOAD_KEY = 'imperium.load';   // sessionStorage: partiet som ska öppnas efter omladdningen ('new' = nytt parti)

// det menyn visar om ett parti
function saveMeta(g) {
  if (g.mode === 'tv') {
    return { id: state.tvSaveId, mode: 'tv', name: state.tvSaveName || `TV-RUM ${g.code || '?'}`, custom: !!state.tvSaveName,
      code: g.code || '', players: (g.players || []).length, day: state.hostDay || 0, version: VERSION, at: g.at,
      created: state.tvSaveCreated };
  }
  const s = state.solo;
  const I = IDEOLOGIES[s.nation?.ideology];
  const c = globe.getCountry(s.home);
  return {
    id: s.saveId, mode: 'solo', name: s.saveName || realmName() || 'MITT RIKE', custom: !!s.saveName,
    home: s.home, a2: state.facts?.[s.home]?.a2 || alpha2(s.home) || '', country: c?.name0 || c?.name || '',
    color: s.color || '', day: s.clock?.day || 1, countries: Object.keys(s.claims || {}).length,
    ideo: I ? `${I.icon || ''} ${I.name}` : '', leader: s.leader?.n || '', money: Math.round(s.res?.money || 0),
    version: VERSION, at: g.at, created: s.saveCreated, copy: s.saveCopy || undefined,
    era: s.era ? eraYear(s.era, s.clock?.day, YEAR_DAYS) : undefined,   // HISTORISKA STARTÅR: året i spelet
  };
}

let saveFailWarned = false;
function saveGame() {
  try {
    const g = gamePayload();
    if (!g) return Promise.resolve(false);
    const json = JSON.stringify(g);
    // V5.9: den dolda värdramen i ett rum sparar sitt rum för sig
    if (SERVER) { localStorage.setItem(ROOM_KEY, json); return Promise.resolve(true); }
    return writeSave(saveMeta(g), json).then((ok) => {
      if (!ok && !saveFailWarned) { saveFailWarned = true; warn('PARTIET KUNDE INTE SPARAS — LAGRINGEN ÄR FULL. LADDA NER EN SPARFIL UNDER \u{1F4BE}'); }
      return ok;
    });
  } catch (e) { return Promise.resolve(false); }
}

// hela partiet som ett objekt (null om inget parti pågår)
function gamePayload() {
  if (state.mode === 'solo' && state.solo?.nation) {
    const s = state.solo;
    s.saveId ||= newSaveId();
    s.saveCreated ||= Date.now();
    return ({
      mode: 'solo', at: Date.now(), day: s.clock?.day || 1, version: VERSION,
      solo: {
        claims: s.claims, home: s.home, army: s.army, wars: s.wars, reparations: s.reparations,
        aiOwned: s.aiOwned, aiEmpires: s.aiEmpires, permMods: s.permMods, nation: s.nation,
        res: s.res, extra: s.extra, faction: s.faction, factionMods: s.factionMods,
        leader: s.leader, leaderMods: s.leaderMods, buildQueue: s.buildQueue,
        researchQueue: s.researchQueue, garrisons: s.garrisons, cityB: s.cityB, trade: s.trade,
        integ: s.integ, countryArmies: s.countryArmies, aiWars: s.aiWars, aiGoals: s.aiGoals,
        rel: s.rel, allies: s.allies, truces: s.truces, disarmed: s.disarmed, stance: s.stance, defeats: s.defeats || 0, allySince: s.allySince || {}, joinTried: s.joinTried || {},
        partial: s.partial, bloc: s.bloc, aiBlocs: s.aiBlocs, flag: s.flag, stateFlags: s.stateFlags,
        dev: s.dev, dream: s.dream, spaceNations: s.spaceNations, aiInteg: s.aiInteg,
        // V5: modifierare, händelsehistorik, utvecklingsnivåer och lydstater
        mods: s.mods, seenEvents: s.seenEvents, evFree: s.evFree || {}, valFree: s.valFree || {}, playMs: s.playMs || 0, trend: s.trend, nextEvent: s.nextEvent,
        devQueue: s.devQueue, devLevels: s.devLevels, aiPuppets: s.aiPuppets, plan: s.plan,   // RIKSPLANEN
        indLag: s.indLag,   // V5.6: hur långt politiken hunnit slå igenom i statistiken
        known: [...(s.known || [])],
        popMark: s.popMark, popStep: s.popStep,
        coldWars: s.coldWars, revolutions: s.revolutions, rest: s.rest, color: s.color,   // V5.8
        faith: s.faith, ident: s.ident, bank: s.bank,   // V5.12–5.13
        eventQueue: s.eventQueue || [],   // V5.15: följdhändelser som väntar
        // V5.16: lagar som slår igenom, missnöjet, lagändringarna och statistikens historik
        lawFx: s.lawFx, ideoFx: s.ideoFx, griev: s.griev || {}, lawLog: s.lawLog || [], indHist: s.indHist || [],
        lawFxBy: s.lawFxBy || null,   // V5.19
        lawSince: s.lawSince || {}, utopiaWarned: s.utopiaWarned || {}, crackAt: s.crackAt || {}, expelled: s.expelled || 0, media: s.media || null, news: (s.news || []).slice(0, 40), social: s.social || null, family: s.family || null, handel: s.handel || null, symbols: s.symbols || null, agencies: s.agencies || null, identity: s.identity || null, poll: s.poll || null, leaders: s.leaders || null, fails: s.fails || null, defenses: s.defenses || null, supplyBad: s.supplyBad || 0,   // V5.17 … V5.22
        crimeHist: s.crimeHist || [], crimeNews: s.crimeNews || [], crimeStart: s.crimeStart || 0,   // V5.18
        fisc: s.fisc || null,   // V5.24: budgetens saldo (skulden växer bara i underskott)
        budget: s.budget || null,   // BUDGETEN
        sentencing: s.sentencing || null,   // STRAFFEN
        ideoShift: s.ideoShift || null, ideoCooldown: s.ideoCooldown || 0,   // HISTORIENS ÄRR
        space: s.space || null,   // V5.33 RYMDEN
        era: s.era || null,   // HISTORISKA STARTÅR
        forskTakt: s.forskTakt, planTakt: s.planTakt,   // BALANSRUNDAN, RIKSPLANEN
      },
      world: state.world || {},
      history: (state.history || []).slice(0, 120),
      pops: savedPops(),   // V5.7: länder vars befolkning ändrats
      towns: savedTowns(),   // 5.35: småstäder som vuxit fram, antal per land
    });
  } else if (state.mode === 'tv' && state.hostWorld) {
    const w = state.hostWorld;
    if (!SERVER) { state.tvSaveId ||= newSaveId(); state.tvSaveCreated ||= Date.now(); }
    return ({
      mode: 'tv', at: Date.now(), code: net.code, version: VERSION,
      // V5.9: ett rum som skapats via SPELA MED KOMPISAR — värden spelar själv
      hostPlays: SERVER || undefined, hostName: SERVER ? PARAMS.get('name') || '' : undefined,
      players: state.players.map(({ ...p }) => ({ ...p, offline: true })),
      hostWorld: {
        aiOwned: w.aiOwned, aiEmpires: w.aiEmpires, countryArmies: w.countryArmies,
        aiWars: w.aiWars, aiGoals: w.aiGoals, dev: w.dev, dream: w.dream, leaders: w.leaders,
        spaceNations: w.spaceNations, aiInteg: w.aiInteg, fails: w.fails,
        devLevels: w.devLevels, aiPuppets: w.aiPuppets,   // V5
        coldWars: w.coldWars, revolutions: w.revolutions, rest: w.rest,   // V5.8
        seger: w.seger,   // s8: världen är vunnen (en gång)
        known: [...(w.known || [])],
      },
      world: state.world || {},
      history: (state.history || []).slice(0, 120),
    });
  }
  return null;
}

// V5.18: rummet i den dolda värdramen (ROOM_KEY). Inget bäst-före-datum längre.
function loadGame(key = ROOM_KEY) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

// V5.18: det gamla enda sparet flyttas in bland partierna (en gång, sedan tas det bort)
async function migrateLegacySave() {
  let raw = null;
  try { raw = localStorage.getItem(GAME_KEY); } catch (e) { return; }
  if (!raw) return;
  let g;
  try { g = JSON.parse(raw); } catch (e) { return; }
  if (!g || (g.mode !== 'solo' && g.mode !== 'tv') || (g.mode === 'solo' && !g.solo?.nation)) return;
  const home = g.solo?.home;
  const ideo = IDEOLOGIES[g.solo?.nation?.ideology];
  const meta = g.mode === 'tv'
    ? { id: newSaveId(), mode: 'tv', name: `TV-RUM ${g.code || '?'}`, code: g.code || '', players: (g.players || []).length, day: 0, version: g.version, at: g.at || Date.now() }
    : { id: newSaveId(), mode: 'solo', name: (ownName(g.solo) && g.solo.ident.short) || svName(home, '') || 'MITT RIKE',
      home, a2: alpha2(home) || '', country: svName(home, ''), color: g.solo.color || '', day: g.day || 1,
      countries: Object.keys(g.solo.claims || {}).length, ideo: ideo ? `${ideo.icon || ''} ${ideo.name}` : '',
      leader: g.solo.leader?.n || '', money: Math.round(g.solo.res?.money || 0), version: g.version, at: g.at || Date.now(),
      created: g.at || Date.now() };
  if (await writeSave(meta, raw) && await readSave(meta.id)) {
    try { localStorage.removeItem(GAME_KEY); } catch (e) { /* strunt samma */ }
  }
}

// ---------- sessionsminne: tappar man kontakten kan man återuppta sitt spel ----------
const SESS_KEY = 'imperium.session';
function saveSession() {
  const s = state.solo;
  if (state.mode !== 'player' || !s?.nation || !net.code) return;
  try {
    localStorage.setItem(SESS_KEY, JSON.stringify({
      room: net.code, name: state.me?.name || '', at: Date.now(),
      home: s.home, nation: s.nation, res: s.res, extra: s.extra, permMods: s.permMods,
      faction: s.faction, factionMods: s.factionMods, leader: s.leader, leaderMods: s.leaderMods,
      cityB: s.cityB, trade: s.trade, buildQueue: s.buildQueue, researchQueue: s.researchQueue, plan: s.plan,
      garrisons: s.garrisons, army: s.army, integ: s.integ, wars: s.wars, day: s.clock?.day || 1,
      rel: s.rel, allies: s.allies, truces: s.truces, disarmed: s.disarmed, cabinet: s.nation?.cabinet, defeats: s.defeats || 0, allySince: s.allySince || {}, joinTried: s.joinTried || {},
      partial: s.partial, bloc: s.bloc, aiBlocs: s.aiBlocs, flag: s.flag, indLag: s.indLag,
      faith: s.faith, ident: s.ident, bank: s.bank,   // V5.12–5.13
      eventQueue: s.eventQueue || [],   // V5.15
      evFree: s.evFree || {}, valFree: s.valFree || {}, playMs: s.playMs || 0,   // 5.40 spärren 30–40 min
      lawFx: s.lawFx, ideoFx: s.ideoFx, griev: s.griev || {}, lawLog: s.lawLog || [], indHist: s.indHist || [],   // V5.16
      lawFxBy: s.lawFxBy || null,   // V5.19
      lawSince: s.lawSince || {}, utopiaWarned: s.utopiaWarned || {}, crackAt: s.crackAt || {}, expelled: s.expelled || 0, media: s.media || null, news: (s.news || []).slice(0, 40), social: s.social || null, family: s.family || null, handel: s.handel || null, symbols: s.symbols || null, agencies: s.agencies || null, identity: s.identity || null, poll: s.poll || null, leaders: s.leaders || null, fails: s.fails || null, defenses: s.defenses || null, supplyBad: s.supplyBad || 0,   // V5.17 … V5.22
      crimeHist: s.crimeHist || [], crimeNews: s.crimeNews || [], crimeStart: s.crimeStart || 0,   // V5.18
      fisc: s.fisc || null,   // V5.24
      budget: s.budget || null,   // BUDGETEN
      sentencing: s.sentencing || null,   // STRAFFEN
      ideoShift: s.ideoShift || null, ideoCooldown: s.ideoCooldown || 0,   // HISTORIENS ÄRR
      space: s.space || null,   // V5.33 RYMDEN
      era: s.era || null,   // HISTORISKA STARTÅR
      towns: savedTowns(),   // 5.35 SMÅSTÄDERNA
    }));
  } catch (e) { /* privat läge / fullt lager — strunt samma */ }
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESS_KEY);
    if (!raw) return null;
    // V5.18: ingen tidsgräns — rummet kan öppnas igen långt senare (FORTSÄTT RUMMET)
    return JSON.parse(raw) || null;
  } catch (e) { return null; }
}

// bygg upp nationen igen från ögonblicksbilden i stället för att börja om
// V5.20: sprickan är en risk (s.crackAt). Ett parti från före 5.20 saknar fältet —
// utopier som redan var äldre än 50 dagar fortsätter spricka där de var.
function migrateCrack(s) {
  if (s.crackAt) return;
  s.crackAt = {};
  for (const [cat, id] of Object.entries(s.nation?.laws || {})) {
    const o = lawOption(cat, id), since = s.lawSince?.[cat];
    if (o?.utopia && since != null && (s.clock?.day || 0) - since > 50) s.crackAt[cat] = since + 50;
  }
}

function restoreSession(snap, home) {
  migrateUnits(snap);   // V5.29: gamla FLYG-förband blir stridsflygplan
  const s = state.solo;
  if (!s || !snap || snap.home !== home) return false;
  s.nation = snap.nation;
  // lagkategorier som tillkommit sedan partiet sparades börjar i startläget
  if (s.nation) s.nation.laws = { ...defaultLaws(), ...(s.nation.laws || {}) };
  s.res = snap.res || { money: 500, man: 20, rp: 0, pp: 100 };
  s.extra = snap.extra || {};
  s.permMods = snap.permMods || {};
  s.faction = snap.faction;
  s.factionMods = snap.factionMods || {};
  s.leader = snap.leader || null;
  s.leaderMods = snap.leaderMods || {};
  s.cityB = snap.cityB || {};
  s.plan = snap.plan;   // RIKSPLANEN (saknas i äldre sessioner)
  s.trade = snap.trade || [];
  s.buildQueue = snap.buildQueue || [];
  s.researchQueue = snap.researchQueue || [];
  s.garrisons = snap.garrisons || {};
  s.integ = snap.integ || {};
  s.rel = snap.rel || {};
  s.allies = snap.allies || [];
  s.truces = snap.truces || {};
  s.defeats = snap.defeats || 0;   // 5.38.1
  s.allySince = snap.allySince || {}; s.joinTried = snap.joinTried || {};   // 5.38.1 VINNA UTAN KRIG
  s.disarmed = snap.disarmed || [];
  s.partial = snap.partial || {};
  s.indLag = snap.indLag || null;   // V5.6
  s.faith = snap.faith || null;   // V5.12
  s.eventQueue = snap.eventQueue || [];   // V5.15
  s.lawFx = snap.lawFx || null; s.ideoFx = snap.ideoFx || null;   // V5.16
  s.lawFxBy = snap.lawFxBy || null;   // V5.19
  s.ideoShift = snap.ideoShift || null; s.ideoCooldown = snap.ideoCooldown || 0;   // HISTORIENS ÄRR
  s.space = snap.space || null;   // V5.33 RYMDEN
  s.era = snap.era || null;   // HISTORISKA STARTÅR
  state.pendingTowns = snap.towns || null; applyPendingTowns();   // 5.35 SMÅSTÄDERNA
  s.griev = snap.griev || {}; s.lawLog = snap.lawLog || []; s.indHist = snap.indHist || [];
  s.lawSince = snap.lawSince || {}; s.utopiaWarned = snap.utopiaWarned || {};   // V5.17
  // V5.20: sprickan är en risk — ett äldre parti fortsätter spricka där det var
  s.crackAt = snap.crackAt || null; s.expelled = snap.expelled || 0;
  s.media = snap.media || null; s.news = snap.news || [];   // V5.20
  s.social = snap.social || null;   // SOCIALA MEDIER (gamla partier: skapas med standardvärden i socialStateMain)
  s.family = snap.family || null;   // 5.35 FAMILJEN
  s.handel = snap.handel || null;   // 5.39 HANDELN
  s.evFree = snap.evFree || {}; s.valFree = snap.valFree || {}; s.playMs = snap.playMs || 0;   // 5.40
  s.agencies = snap.agencies || null;   // V5.21
  s.budget = snap.budget || null;   // BUDGETEN (saknas i äldre partier — budgetState skapar startläget)
  s.sentencing = snap.sentencing || null;   // STRAFFEN (saknas i äldre partier — sentState skapar startläget)
  s.identity = snap.identity || null;   // V5.22
  s.poll = snap.poll || null;   // V5.22: opinionen och valen
  if (snap.leaders) s.leaders = snap.leaders;   // V5.22: AI-världens ledare, minnet av misslyckade anfall och försvarsvågorna
  if (snap.fails) s.fails = snap.fails;
  if (snap.defenses) s.defenses = snap.defenses;
  if (snap.supplyBad) s.supplyBad = snap.supplyBad;
  s.symbols = snap.symbols || null;
  migrateCrack(s);
  s.crimeHist = snap.crimeHist || []; s.crimeNews = snap.crimeNews || []; s.crimeStart = snap.crimeStart || 0;   // V5.18
  s.ident = snap.ident || null;   // V5.12
  s.bank = snap.bank || null;   // V5.13
  s.fisc = snap.fisc || null;   // V5.24: ett äldre parti räknar saldot från i dag
  s.stateFlags = snap.stateFlags || {};
  s.bloc = snap.bloc || null;
  s.aiBlocs = snap.aiBlocs || [];
  if (snap.flag) s.flag = snap.flag;
  if (snap.cabinet && s.nation) s.nation.cabinet = snap.cabinet;
  s.wars = snap.wars || {};
  s.army = snap.army || { units: [], ll: capitalLL(home), at: home };
  s.clock = { day: snap.day || 1, paused: false, acc: 0, msPerDay: 2000 };
  if (s.faction) applyFaction(FACTIONS[s.faction]);
  recomputeNation();
  $('#resbar').style.display = 'flex';
  renderResbar();
  renderBuildCorner();
  updateArmyMarker();
  applyState();
  return true;
}

// skicka nationssummering till TV:n (ideologi, faktion, armé) med jämna mellanrum
function startNationSync() {
  const send = () => {
    const s = state.solo;
    if (state.mode !== 'player' || !s?.nation) return;
    saveSession();
    net.send('nation', {
      ideo: IDEOLOGIES[s.nation.ideology]?.icon || '',
      ideoKey: s.nation.ideology,
      docKey: s.nation.doctrine || '',
      leader: s.leader?.n || '',
      leaderDesc: s.leader ? leaderDesc(s.leader) : '',
      formation: s.nation.formation ? { name: s.nation.formation.name, icon: s.nation.formation.icon } : null,
      realm: ownName(s) ? s.ident.short : '',   // V5.12 · 5.42: också rikets namn
      flagSpec: s.flag?.type === 'custom' ? s.flag.spec : null,   // V5.20: egen flagga syns för de andra
      faction: FACTIONS[s.faction]?.icon || '',
      boost: battleBoost(),                       // stridsbonus, så PvP blir rättvist
      fraktion: s.faction || null,
      units: (s.army?.units || []).map(({ type, hp }) => ({ type, hp })),
      // 5.36 (lobbyrapporten s6): världens topplista – dagsinkomsten och dagar i fred
      rich: Math.round((moneyPerDay() || 0) * 10) / 10,
      fred: (() => { const d = s.clock?.day || 0; if (Object.keys(s.wars || {}).length) s.lastWarDay = d; return Math.max(0, d - (s.lastWarDay || 0)); })(),
    });
  };
  send();
  setInterval(send, 5000);
}

function renderBattleFeed(battles) {
  const feed = $('#battlefeed');
  const list = $('#battlefeedlist');
  list.innerHTML = '';
  let n = 0;
  const P = state.pvpPending;
  // pågående spelarstrid — på TV:n går den att klicka fram och titta på
  if (state.mode === 'tv' && P) {
    const an = state.players.find((p) => p.id === P.att)?.name || '?';
    const dn = state.players.find((p) => p.id === P.def)?.name || '?';
    const row = document.createElement('button');
    row.className = 'feedrow live' + (state.spectate ? ' on' : '');
    row.innerHTML = `\u{2694} ${an.toUpperCase()} vs ${dn.toUpperCase()}<br><small>${(globe.getCountry(P.target)?.name || '').toUpperCase()} — ${state.spectate ? 'DÖLJ STRIDEN' : 'VISA STRIDEN'}</small>`;
    row.addEventListener('click', () => toggleSpectate());
    list.appendChild(row);
    n++;
  }
  for (const a of battles?.active || []) {
    if (P && state.mode === 'tv') break; // redan visad som klickbar rad
    const d = document.createElement('div');
    d.className = 'feedrow';
    d.style.color = 'var(--amber)';
    d.textContent = `\u{2694} ${a.name.toUpperCase()}${a.target ? ': ' + a.target.toUpperCase() : ''} — PÅGÅR`;
    list.appendChild(d);
    n++;
  }
  for (const q of battles?.queued || []) {
    const an = state.players.find((p) => p.id === q.att)?.name || '?';
    const dn = state.players.find((p) => p.id === q.def)?.name || '?';
    const d = document.createElement('div');
    d.className = 'feedrow';
    d.style.color = 'var(--holo-dim)';
    d.textContent = `\u{23F3} ${an.toUpperCase()} \u{2694} ${dn.toUpperCase()} — KÖAD`;
    list.appendChild(d);
    n++;
  }
  show(feed, n > 0 && feed.dataset.closed !== '1');
}

// ---------- TV:n tittar på en pågående spelarstrid ----------
function toggleSpectate() {
  if (state.spectate) { closeSpectate(); return; }
  const P = state.pvpPending;
  const target = P && globe.getCountry(P.target);
  if (!P || !target) return;
  state.spectate = true;
  $('#battle').classList.add('show');
  const an = state.players.find((p) => p.id === P.att)?.name || '?';
  const dn = state.players.find((p) => p.id === P.def)?.name || '?';
  $('#btitle').textContent = `\u{1F4FA} ${an.toUpperCase()} vs ${dn.toUpperCase()} — ${target.name.toUpperCase()}`;
  show($('#bEndTurn'), false);
  show($('#bSelAll'), false);
  show($('#bRetreat'), false);
  show($('#bClose'), true); // TV:n stänger stridsvyn med krysset
  state.battle = new BattleA({
    canvas: $('#bcanvas'),
    klinchCanvas: $('#kcanvas'),
    klinchEl: $('#klinch'),
    biome: biomeFor(target),
    atk: sanitizeUnits(P.atkUnits, 0),
    def: sanitizeUnits(P.defUnits, 1),
    seed: seedFrom(P.target),
    urban: battleUrban(target, seedFrom(P.target)),   // V5.30: som hos spelarna
    atkBoost: P.atkBoost || {},
    defBoost: P.defBoost || {},
    faction: P.atkFraktion || 'vintergardet',
    pvp: { role: 'spec', send: () => {} }, // åskådare: styr ingenting
    setStatus: (t) => { $('#bstatus').textContent = t; },
    setTerrain: renderTerrBadge,
    onEnd: () => closeSpectate(),
  });
  // spela upp de drag som redan hunnit ske
  for (const act of P.acts || []) state.battle.applyRemote(act);
  renderBattleFeed(state.battles);
}

function closeSpectate() {
  state.spectate = false;
  state.battle?.destroy?.();
  state.battle = null;
  $('#battle').classList.remove('show');
  $('#klinch').style.display = 'none';
  show($('#bRetreat'), true);
  show($('#bClose'), false);
  renderBattleFeed(state.battles);
}

$('#bClose').addEventListener('click', () => closeSpectate());

// Återuppta ett pågående parti efter omladdning (nya versionen behåller spelet)
function resumeGame(g, id = null, meta = null) {
  if (!g) return false;
  migrateUnits(g);   // V5.29: gamla FLYG-förband (och byggköns poster) blir stridsflygplan
  if (g.mode === 'solo') {
    startSolo(true);
    // V5.18: partiet fortsätter på sin egen sparplats
    Object.assign(state.solo, { saveId: id || newSaveId(), saveName: meta?.custom ? meta.name : null,
      saveCreated: meta?.created || Date.now(), saveCopy: meta?.copy || undefined });
    const pending = () => {
      if (!globe.countries.length) { setTimeout(pending, 400); return; }
      const s = state.solo;
      Object.assign(s, g.solo, {
        known: new Set(g.solo.known || []),
        clock: { day: g.day || 1, paused: false, acc: 0, msPerDay: 2000 },
        forskTakt: g.solo.forskTakt,     // saknas i äldre partier: de behåller sin forskningstid
        planTakt: g.solo.planTakt,       // likaså: de behåller byggpriserna och förbandens byggtid
        moving: [], votes: [],           // marscher går på wall-clock och kan inte sparas
        // V5: äldre sparfiler saknar dessa fält — utan defaults kraschar tickDay
        mods: g.solo.mods || {}, seenEvents: g.solo.seenEvents || {},
        trend: g.solo.trend || null, nextEvent: g.solo.nextEvent || 30,
        devQueue: g.solo.devQueue || [], devLevels: g.solo.devLevels || {},
        aiPuppets: g.solo.aiPuppets || {},
      });
      state.world = g.world || {};
      state.history = g.history || [];
      state.pendingPops = g.pops || null;   // V5.7: läggs in så fort landsfakta laddats
      applyPendingPops();
      state.pendingTowns = g.towns || null;   // 5.35: läggs in när småstäderna finns
      applyPendingTowns();
      // V5.6: lagkategorier som tillkommit sedan partiet sparades börjar i startläget
      if (s.nation) s.nation.laws = { ...defaultLaws(), ...(s.nation.laws || {}) };
      s.crackAt = g.solo.crackAt || null; migrateCrack(s);   // V5.20
      if (s.faction) applyFaction(FACTIONS[s.faction]);
      setAlienSkin(s.faction);   // V5.33
      recomputeNation();
      $('#resbar').style.display = 'flex';
      renderResbar();
      renderBuildCorner();
      updateArmyMarker();
      applyState();
      const nOwned = Object.keys(s.claims).length;
      toast(`\u{21BB} SPELET ÅTERUPPTAGET — DAG ${s.clock.day}, ${nOwned} ${nOwned === 1 ? 'LAND' : 'LÄNDER'}`, 'amber', 8000);
    };
    pending();
    return true;
  }
  if (g.mode === 'tv') {
    state.resumePending = true;   // V5.9: rummets dolda värd väntar med koden tills spelarna är tillbaka
    if (!SERVER) Object.assign(state, { tvSaveId: id || newSaveId(), tvSaveName: meta?.custom ? meta.name : null, tvSaveCreated: meta?.created || Date.now() });
    startTV(g.code);
    const pending = () => {
      if (!globe.countries.length) { setTimeout(pending, 400); return; }
      Object.assign(state.hostWorld, g.hostWorld, {
        known: new Set(g.hostWorld?.known || []), moving: [], votes: [], defenses: [],
        devLevels: g.hostWorld?.devLevels || {}, aiPuppets: g.hostWorld?.aiPuppets || {},   // V5
      });
      state.players = g.players || [];
      state.world = g.world || {};
      state.history = g.history || [];
      state.resumePending = false;
      applyState();
      broadcastState();
      toast(`\u{21BB} SPELET ÅTERUPPTAGET — SPELARNA KAN ANSLUTA MED SAMMA NAMN`, 'amber', 10000);
    };
    pending();
    return true;
  }
  return false;
}

// ---------- HISTORISKA STARTÅR (eras.js, apprapporten imperium-guide s9) ----------
// Menyn → 📜 HISTORISKT STARTÅR → 1914, 1939, 1962 eller 1989. Ett solospel som vanligt, men världen börjar med tidens
// riken (aiOwned/aiEmpires), statsskick (state.world), ledare, block och kalla krig. state.solo.era = '1939' (sparas).
// Väljer spelaren ett land i ett rike styr hen hela riket — eller gör landet självständigt (#erafree).
function eraYearText() {
  const s = state.solo;
  const y = s?.era ? eraYear(s.era, s.clock?.day, YEAR_DAYS) : null;
  return y ? ` \u{2022} ${y}` : '';
}

// tidens namn på kartan (TYSKA KEJSARDÖMET, SOVJETUNIONEN …). Ett eget namn på hemlandet (s.ident) går före.
function applyEraNames() {
  const s = state.solo;
  if (state.mode !== 'solo' || !s?.era) return;
  for (const [cid, n] of Object.entries(eraOf(s.era)?.names || {})) {
    if (cid === s.home && ownName(s)) continue;
    setCountryName(cid, n);
  }
}

function openEras() {
  overlay('#menu', false);
  const list = $('#eralist');
  list.innerHTML = ERA_IDS.map((id) => {
    const e = ERAS[id];
    return `<button class="erarow" data-era="${id}"><span class="erayear">${e.icon}<small>${e.year}</small></span>`
      + `<span class="erainfo"><span class="eraname">${escHtml(e.name)}</span><span class="erawhen">${escHtml(e.when)}</span>`
      + `<span class="eradesc">${escHtml(e.desc)}</span></span></button>`;
  }).join('');
  list.querySelectorAll('[data-era]').forEach((b) => b.addEventListener('click', () => startEra(b.dataset.era)));
  overlay('#eras', true);
}
$('#eraclose').addEventListener('click', () => { overlay('#eras', false); overlay('#menu', true); refreshMenuSaves(); });

function startEra(id) {
  if (!eraOf(id)) return;
  overlay('#eras', false);
  persistSaves();
  startSolo(false, id);
}

function eraWorldWhenReady() {
  if (state.mode !== 'solo' || !state.solo?.era || state.solo.home) return;
  if (!globe.countries.length) { setTimeout(eraWorldWhenReady, 300); return; }
  applyEraWorld();
}

// startårets värld läggs in innan hemlandet väljs, så kartan visar rikena direkt
function applyEraWorld() {
  const s = state.solo;
  const E = eraOf(s?.era);
  if (!E || s.home) return;
  const W = eraWorld(s.era, (cid) => !!globe.getCountry(cid));
  applyEraNames();
  const wstate = (state.world ||= {});
  for (const cid of Object.keys(W.ideo)) {
    const n = { laws: defaultLaws(), ...eraIdeology(s.era, cid, IDEOLOGIES) };
    geoReformLaws(n, 2);   // lagarna följer statsskicket en bit
    wstate[cid] = n;
  }
  s.aiOwned = { ...W.aiOwned };
  s.aiInteg = { ...W.aiInteg };
  s.aiEmpires = {};
  for (const e of W.empires) {
    const emp = ensureAiEmpire(s, e.core, { color: e.color });
    emp.owned = [...e.lands];
    if (e.name) emp.name = e.name;
    // länderna i riket styrs som kärnlandet (Ukraina 1962 visar kommunism, inte dagens demokrati)
    const core = wstate[e.core];
    if (core) for (const cid of e.lands) if (!W.ideo[cid]) wstate[cid] = { laws: { ...core.laws }, ideology: core.ideology, doctrine: core.doctrine || null };
  }
  s.leaders = { ...W.leaders };
  s.aiBlocs = W.aiBlocs.map((b) => ({ ...b, ideology: b.ideology || ideoOf(b.founder).ideology }));
  s.coldWars = W.coldWars;
  applyState();
  logEvent(`${E.icon} ${E.when}: ${E.name}`);
  toast(`${E.icon} ${E.when} — ${E.name}. VÄLJ DITT HEMLAND`, 'amber', 9000);
}

// vilket rike hör landet till? (kärnlandet, eller null)
function eraCoreOf(cid) {
  const s = state.solo;
  if (!s?.era || !cid) return null;
  if (s.aiOwned?.[cid]) return s.aiOwned[cid];
  return s.aiEmpires?.[cid]?.owned?.length ? cid : null;
}
const eraEmpName = (core) => String(state.solo?.aiEmpires?.[core]?.name || cname(core)).toUpperCase();

// landkortet innan hemlandet är valt: ett land i ett rike visar riket och två val
function renderEraChoice(c, claimBtn) {
  const s = state.solo;
  const core = eraCoreOf(c.id);
  if (!core) return;
  const name = eraEmpName(core);
  const n = s.aiEmpires[core].owned.length + 1;
  $('#istatus').innerHTML = core === c.id ? `\u{1F451} ${escHtml(name)} — ETT RIKE MED ${n} LÄNDER` : `\u{1F3DB}\u{FE0F} DEL AV ${escHtml(name)}`;
  $('#istatus').style.color = s.aiEmpires[core].color;
  claimBtn.textContent = `\u{1F451} STYR ${name} (${n} LÄNDER)`;
  if (core === c.id) return;
  let b = $('#erafree');
  if (!b) {
    b = document.createElement('button');
    b.id = 'erafree';
    b.className = 'btn';
    b.addEventListener('click', () => { if (selectedCountry && !state.solo?.home) eraClaimHome(selectedCountry.id, true); });
  }
  claimBtn.after(b);
  b.textContent = `\u{1F54A}\u{FE0F} GÖR ${c.name.toUpperCase()} SJÄLVSTÄNDIGT`;
  show(b, true);
}

// hemlandet i ett startår: riket följer med (free = landet bryter sig loss ur sitt rike)
function eraClaimHome(cid, free = false) {
  const s = state.solo;
  if (!s || s.home || !globe.getCountry(cid)) return;
  const E = eraOf(s.era);
  const core = eraCoreOf(cid);
  let home = cid;
  const lands = [], pct = {};
  if (core && !free) {
    home = core;
    for (const l of s.aiEmpires[core]?.owned || []) {
      lands.push(l);
      pct[l] = s.aiInteg?.[l]?.pct ?? 100;
      delete s.aiOwned[l]; delete s.aiInteg?.[l]; delete s.countryArmies?.[l];
    }
    delete s.aiEmpires[core];
  } else if (core) {
    const emp = s.aiEmpires[core];
    emp.owned = emp.owned.filter((x) => x !== cid);
    delete s.aiOwned[cid]; delete s.aiInteg?.[cid];
    if (!emp.owned.length) delete s.aiEmpires[core];
  }
  const blocs = s.aiBlocs || [];
  s.home = home;
  s.claims[home] = { color: soloColor(), playerName: 'DU' };
  for (const l of lands) s.claims[l] = { color: soloColor(), playerName: 'DU' };
  initNation(home);   // startideologin ur eras.js (eraIdeology)
  s.aiBlocs = blocs;  // initNation tömmer blocken — tidens block står kvar
  s.integ = {};
  for (const l of lands) s.integ[l] = { pct: pct[l], unrestDays: 0 };
  const L = s.leaders?.[home];
  if (L) { s.leader = { n: L.n, m: { ...L.m } }; s.leaderMods = { ...L.m }; delete s.leaders[home]; }
  // blocken: de andra medlemmarna blir allierade, och leder du blocket blir det ditt
  s.allySince ||= {};
  for (const b of [...s.aiBlocs]) {
    if (!b.members.includes(home)) continue;
    for (const m of b.members) {
      if (m === home || s.claims[m] || s.allies.includes(m)) continue;
      s.allies.push(m);
      s.allySince[m] = 1;
      s.rel[m] = Math.max(relOf(m), 60);
    }
    if (b.founder === home) {
      s.bloc = { name: b.name, rules: [...b.rules], ideology: s.nation.ideology, founder: home, members: [...b.members] };
      s.aiBlocs = s.aiBlocs.filter((x) => x !== b);
    }
  }
  // de kalla krigen: motståndaren ser dig som fiende — och riket du lämnade glömmer inte
  s.coldWars ||= [];
  if (core && free && s.aiEmpires[core] && !findColdWar(s.coldWars, core, home)) s.coldWars.push({ a: core, b: home, since: 1, tension: 60, last: '', hold: 240 });
  for (const cw of s.coldWars) {
    if (cw.a !== home && cw.b !== home) continue;
    const o = otherSide(cw, home);
    s.rel[o] = Math.min(relOf(o), -40);
  }
  recomputeNation();
  spawnArmy(home);
  applyState();
  renderResbar();
  const nm = realmName().toUpperCase();
  toast(lands.length ? `\u{1F451} DU STYR ${nm} — ${lands.length + 1} LÄNDER` : `${nm} ÄR DITT HEMLAND`, 'amber', 7000);
  if (core && free) toast(`\u{1F54A}\u{FE0F} ${nm} HAR BRUTIT SIG LOSS UR ${eraEmpName(core)}`, 'amber', 8000);
  if (s.leader) toast(`\u{1F3A9} ${s.leader.n.toUpperCase()} LEDER LANDET — ${leaderDesc(s.leader)}`, '', 7000);
  logEvent(`${E?.icon || ''} ${nm}: DITT RIKE ${E?.when || ''}`, { mine: true });
  openFactionPick();
}

// ---------- erövringsläge (solo-prototyp) ----------
function startSolo(resuming, era = null) {
  state.mode = 'solo';
  state.solo = {
    era: eraOf(era) ? String(era) : null,   // HISTORISKA STARTÅR: '1914' | '1939' | '1962' | '1989'
    claims: {}, home: null, army: null, prevAt: null,
    wars: {},          // targetId -> {cb, status: 'justifying'|'ready', days}
    reparations: [],   // {from, daily, days}
    aiOwned: {},       // countryId -> erövrar-landets id
    aiEmpires: {},     // conquerorId -> {name, color, owned: [], empireId}
    permMods: {},      // permanenta effekter (riken/förbund)
    buildQueue: [],    // {type, name, left, total}
    researchQueue: [], // {branch, tier, name, left, total}
    garrisons: {},     // countryId -> byggda enheter som väntar där
    cityB: {},         // "cid:cityIdx" -> [byggnadsId] — byggnader per stad
    trade: [],         // {res, cid, upkeep} — aktiva handelsavtal
    countryArmies: {}, // stående arméer per land
    aiWars: [], moving: [], aiGoals: {}, votes: [],
  };
  overlay('#menu', false);
  startWorldLoad();
  renderTopbar();
  announceVersion();
  if (!resuming) toast('VÄLJ DITT HEMLAND — KLICKA PÅ ETT LAND', 'amber', 6000);
  if (!resuming && state.solo.era) eraWorldWhenReady();
}

// ---------- meny + start ----------
$('#menuversion').innerHTML = `VERSION ${VERSION} \u{2022} ${VERSION_DATE}<br><span class="vname">${VERSION_NAME}</span>`;
// versionen syns också när partiet startar, så alla kan jämföra på TV och mobil
function announceVersion() {
  toast(`\u{1F4E6} IMPERIUM V${VERSION} — ${VERSION_NAME}`, 'amber', 6000);
}

wireToggles();
renderLegend();

$('#btnTV').addEventListener('click', () => { persistSaves(); startTV(); });
$('#btnSolo').addEventListener('click', () => { persistSaves(); startSolo(); });
$('#btnSaves').addEventListener('click', () => openSavesPanel());
$('#btnEra').addEventListener('click', () => openEras());   // HISTORISKA STARTÅR

// ---------- V5.18 SPARADE SPEL: menyn, panelen och att byta parti ----------
// pågående partier? erbjud att fortsätta det senaste, och visa alla
async function refreshMenuSaves() {
  await migrateLegacySave();
  const list = await listSaves();
  const last = list[0];
  const b = $('#btnContinue');
  if (last) {
    b.innerHTML = last.mode === 'tv'
      ? `&#8635; FORTSÄTT TV-SPELET (${escHtml(last.name)})`
      : `&#8635; FORTSÄTT: ${escHtml(String(last.name).toUpperCase())} — DAG ${last.day || 1}`;
    b.style.display = 'block';
    b.onclick = () => openSave(last.id);
  } else b.style.display = 'none';
  $('#btnSaves').innerHTML = `&#128190; SPARADE SPEL${list.length ? ` (${list.length})` : ''}`;
}

const gameRunning = () => (state.mode === 'solo' && !!state.solo?.nation) || (state.mode === 'tv' && !SERVER && !!state.hostWorld);
const currentSaveId = () => (state.mode === 'solo' ? state.solo?.saveId : state.mode === 'tv' ? state.tvSaveId : null);

// öppna ett sparat parti. Pågår ett annat sparas det först, och sidan laddas om
// (ett nytt parti mitt i ett annat skulle blanda ihop världarna).
async function openSave(id) {
  persistSaves();
  if (gameRunning()) {
    if (id === currentSaveId()) { overlay('#saves', false); return; }
    await saveGame();
    reloadInto(id);
    return;
  }
  const r = await readSave(id);
  if (!r?.data) { warn('PARTIET GÅR INTE ATT LÄSA'); refreshMenuSaves(); return; }
  overlay('#saves', false);
  overlay('#menu', false);
  if (!resumeGame(r.data, id, r.meta)) { overlay('#menu', true); warn('PARTIET GÅR INTE ATT ÖPPNA'); }
}
function reloadInto(what) {
  try { sessionStorage.setItem(LOAD_KEY, what); } catch (e) { /* utan sessionStorage: menyn visas */ }
  location.reload();
}

// tid som "7 NOV 14:32" (i dag: "I DAG 14:32")
function saveWhen(t) {
  if (!t) return '';
  const d = new Date(t), now = new Date();
  const hm = d.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return 'I DAG ' + hm;
  return d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' }).toUpperCase().replace('.', '') + ' ' + hm;
}
const kb = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

let savesWasPaused = null;
function openSavesPanel() {
  // i ett rum äger värden världen — ditt land sparas där och i sessionen på mobilen
  if (state.mode === 'player') { toast('I ETT RUM SPARAS DITT LAND HOS VÄRDEN — TAPPAR DU KONTAKTEN, GÅ MED IGEN MED SAMMA NAMN', 'amber', 7000); return; }
  persistSaves();
  const s = state.solo;
  if (state.mode === 'solo' && s?.clock && savesWasPaused == null) { savesWasPaused = !!s.clock.paused; s.clock.paused = true; }
  overlay('#saves', true);
  renderSavesPanel();
}
function closeSavesPanel() {
  overlay('#saves', false);
  const s = state.solo;
  if (state.mode === 'solo' && s?.clock && savesWasPaused != null) { s.clock.paused = savesWasPaused; renderResbar(); }
  savesWasPaused = null;
  if (!gameRunning()) refreshMenuSaves();
}

let saveConfirm = null;   // id som väntar på andra klicket på TA BORT
async function renderSavesPanel(note = '') {
  const box = $('#savelist');
  const list = await listSaves();
  const cur = gameRunning() ? currentSaveId() : null;
  // partiet som spelas står överst
  if (cur) list.sort((x, y) => (y.id === cur) - (x.id === cur));
  const head = $('#savecur');
  head.innerHTML = '';
  if (gameRunning()) {
    const nm = state.mode === 'solo' ? (state.solo.saveName || realmName()) : (state.tvSaveName || 'TV-SPELET');
    head.innerHTML = `<div class="svnow">DU SPELAR: <b>${escHtml(String(nm).toUpperCase())}</b></div>`
      + `<div class="svtools"><button class="btn amber" data-a="savenow">&#128190; SPARA NU</button>`
      + `<button class="btn" data-a="saveas">&#128209; SPARA SOM NYTT PARTI</button>`
      + `<button class="btn" data-a="newgame">&#9876; NYTT PARTI</button>`
      + `<button class="btn" data-a="newera">&#128220; NYTT PARTI MED STARTÅR</button></div>`
      + `<div class="svask" id="svasbox" style="display:none"><input id="svasname" class="field" maxlength="32" autocomplete="off" spellcheck="false">`
      + `<button class="btn amber" data-a="saveasgo">SPARA KOPIAN</button></div>`;
  }
  box.innerHTML = list.length ? '' : '<div class="svempty">INGA SPARADE PARTIER ÄNNU — STARTA ETT, SÅ SPARAS DET AV SIG SJÄLVT</div>';
  for (const m of list) {
    const row = document.createElement('div');
    row.className = 'svrow' + (m.id === cur ? ' cur' : '');
    const flag = m.a2 ? `<img src="https://flagcdn.com/w40/${escHtml(m.a2.toLowerCase())}.png" alt="">` : '<span class="svtv">&#128250;</span>';
    const sub = m.mode === 'tv'
      ? [`${m.players || 0} SPELARE`, m.code ? `RUM ${escHtml(m.code)}` : '']
      : [m.country && String(m.country).toUpperCase() !== String(m.name).toUpperCase() ? escHtml(String(m.country).toUpperCase()) : '',
        m.era ? `DAG ${m.day || 1} (\u{1F4DC} ${m.era})` : `DAG ${m.day || 1} (ÅR ${Math.floor((m.day || 1) / YEAR_DAYS) + 1})`,
        `${m.countries || 1} ${(m.countries || 1) === 1 ? 'LAND' : 'LÄNDER'}`, escHtml(String(m.ideo || '').toUpperCase())];
    const tags = [m.copy ? 'KOPIA' : '', m.imported ? 'UPPLADDAT' : '', m.id === cur ? 'SPELAS NU' : ''].filter(Boolean);
    row.innerHTML = `<div class="svflag" style="border-color:${escHtml(m.color || 'var(--holo-dim)')}">${flag}</div>`
      + `<div class="svinfo"><div class="svname">${escHtml(String(m.name || 'PARTI').toUpperCase())}${tags.map((t) => ` <span class="svtag">${t}</span>`).join('')}</div>`
      + `<div class="svsub">${sub.filter(Boolean).join(' &nbsp;\u{00B7}&nbsp; ')}</div>`
      + `<div class="svsub dim">SENAST SPELAT ${saveWhen(m.at)} &nbsp;\u{00B7}&nbsp; V${escHtml(m.version || '?')} &nbsp;\u{00B7}&nbsp; ${kb(m.size || 0)}${m.leader ? ` &nbsp;\u{00B7}&nbsp; \u{1F3A9} ${escHtml(String(m.leader).toUpperCase())}` : ''}</div>`
      + `<div class="svren" style="display:none"><input class="field" maxlength="32" value="${escHtml(m.name || '')}" autocomplete="off" spellcheck="false"><button class="lawopt" data-a="rengo">SPARA NAMNET</button></div></div>`
      + `<div class="svbtns">${m.id === cur ? '' : '<button class="lawopt go" data-a="play">&#9654; SPELA</button>'}`
      + '<button class="lawopt" data-a="ren">BYT NAMN</button>'
      + '<button class="lawopt" data-a="copy" title="EN KOPIA SOM STÅR KVAR SOM DEN ÄR">KOPIERA</button>'
      + '<button class="lawopt" data-a="down" title="SPARA PARTIET SOM EN FIL PÅ DATORN">LADDA NER</button>'
      + (m.id === cur ? '' : `<button class="lawopt del" data-a="del">${saveConfirm === m.id ? 'SÄKERT? KLICKA IGEN' : 'TA BORT'}</button>`)
      + '</div>';
    row.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a) saveRowAction(a, m, row);
    });
    box.appendChild(row);
  }
  const info = await storageInfo();
  $('#savefoot').innerHTML = (note ? `<div class="svnote">${note}</div>` : '')
    + `<div class="svsub dim">${list.length} ${list.length === 1 ? 'PARTI' : 'PARTIER'}${info.used != null ? ` &nbsp;\u{00B7}&nbsp; ${kb(info.used)} ANVÄNT` : ''}`
    + ` &nbsp;\u{00B7}&nbsp; ${info.kept ? '\u{1F512} WEBBLÄSAREN RENSAR ALDRIG PARTIERNA' : 'PARTIERNA SPARAS TILLS DU TAR BORT DEM (RENSAR DU WEBBLÄSAREN FÖRSVINNER DE — LADDA NER EN FIL SOM RESERV)'}</div>`;
}

async function saveRowAction(a, m, row) {
  if (a === 'play') { openSave(m.id); return; }
  if (a === 'ren') { const r = row.querySelector('.svren'); r.style.display = r.style.display === 'none' ? 'flex' : 'none'; r.querySelector('input').focus(); return; }
  if (a === 'rengo') {
    const name = row.querySelector('.svren input').value.trim().slice(0, 32);
    if (!name) return;
    if (m.id === currentSaveId() && gameRunning()) {
      if (state.mode === 'solo') state.solo.saveName = name; else state.tvSaveName = name;
      await saveGame();
    } else await renameSave(m.id, name);
    renderSavesPanel(`\u{270F}\u{FE0F} NYTT NAMN: ${escHtml(name.toUpperCase())}`);
    return;
  }
  if (a === 'copy') {
    if (m.id === currentSaveId() && gameRunning()) await saveGame();
    const c = await copySave(m.id, `${m.name || 'PARTI'} — DAG ${m.day || 1}`);
    renderSavesPanel(c ? '\u{29C9} KOPIAN ÄR SPARAD — ORIGINALET STÅR KVAR SOM DET VAR' : 'KOPIAN GICK INTE ATT SPARA');
    return;
  }
  if (a === 'down') {
    if (m.id === currentSaveId() && gameRunning()) await saveGame();
    const blob = await exportSave(m.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safe = String(m.name || 'parti').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    link.href = url;
    link.download = `imperium-${safe || 'parti'}-dag${m.day || 1}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return;
  }
  if (a === 'del') {
    if (saveConfirm !== m.id) { saveConfirm = m.id; renderSavesPanel(); return; }
    saveConfirm = null;
    await deleteSave(m.id);
    renderSavesPanel(`\u{1F5D1} ${escHtml(String(m.name || 'PARTIET').toUpperCase())} ÄR BORTTAGET`);
  }
}

$('#savecur').addEventListener('click', async (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (!a) return;
  if (a === 'savenow') {
    const ok = await saveGame();
    renderSavesPanel(ok ? `\u{1F4BE} SPARAT ${saveWhen(Date.now())}` : 'GICK INTE ATT SPARA');
  } else if (a === 'saveas') {
    const box = $('#svasbox');
    box.style.display = box.style.display === 'none' ? 'flex' : 'none';
    const nm = state.mode === 'solo' ? (state.solo.saveName || realmName()) : (state.tvSaveName || 'TV-SPELET');
    $('#svasname').value = `${nm} — DAG ${state.solo?.clock?.day || state.hostDay || 1}`;
    $('#svasname').focus();
  } else if (a === 'saveasgo') {
    await saveGame();
    const c = await copySave(currentSaveId(), $('#svasname').value.trim().slice(0, 32) || null);
    renderSavesPanel(c ? `\u{1F4D1} ${escHtml(String(c.name).toUpperCase())} ÄR SPARAT — DU SPELAR VIDARE HÄR, KOPIAN STÅR KVAR` : 'KOPIAN GICK INTE ATT SPARA');
  } else if (a === 'newgame') {
    await saveGame();
    reloadInto('new');
  } else if (a === 'newera') {   // HISTORISKA STARTÅR: välj året efter omladdningen
    await saveGame();
    reloadInto('eras');
  }
});
$('#saveclose').addEventListener('click', () => closeSavesPanel());
$('#saveup').addEventListener('click', () => $('#savefile').click());
$('#savefile').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  const r = await importSave(await f.text());
  renderSavesPanel(r.err ? `<span style="color:var(--red)">${r.err}</span>` : `\u{2B06} ${escHtml(String(r.meta.name).toUpperCase())} ÄR UPPLADDAT — TRYCK SPELA`);
});
$('#savebtn').addEventListener('click', () => openSavesPanel());
$('#tickerbtn').addEventListener('click', () => toggleTicker());   // V5.20

// ett parti som valdes medan ett annat pågick öppnas direkt efter omladdningen
const pendingLoad = (() => {
  try { const v = sessionStorage.getItem(LOAD_KEY); sessionStorage.removeItem(LOAD_KEY); return v; } catch (e) { return null; }
})();
if (!SERVER && pendingLoad === 'new') startSolo();
else if (!SERVER && pendingLoad === 'eras') openEras();   // HISTORISKA STARTÅR
else if (!SERVER && pendingLoad) {
  overlay('#menu', false);
  readSave(pendingLoad).then((r) => {
    if (r?.data && resumeGame(r.data, pendingLoad, r.meta)) return;
    overlay('#menu', true);
    refreshMenuSaves();
  });
}
if (!SERVER) refreshMenuSaves();
// sparas också när fliken göms eller stängs
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
addEventListener('pagehide', () => { saveGame(); });
// V5.9: ett rum man själv skapat kan öppnas igen — kompisarna går med på samma kod
const savedRoom = SERVER ? null : loadGame(ROOM_KEY);
if (savedRoom?.hostPlays && savedRoom.hostName) {
  const b = document.createElement('button');
  b.id = 'btnContinueRoom';
  b.className = 'btn amber';
  b.innerHTML = `&#8635; FORTSÄTT RUMMET ${savedRoom.code || '?'} (SOM ${savedRoom.hostName.toUpperCase()})`;
  $('#btnContinue').after(b);
  b.addEventListener('click', () => {
    overlay('#menu', false);
    overlay('#join', true);
    $('#joinname').value = savedRoom.hostName;
    createRoom(savedRoom.hostName, true);
  });
}
// spara partiet regelbundet så en omladdning aldrig kostar spelet
setInterval(saveGame, 8000);
// har man en sparad session erbjuds den direkt i anslutningsrutan
function refreshResumeBtn() {
  const snap = loadSession();
  const rb = $('#btnResume');
  if (snap?.room && snap?.name) {
    rb.innerHTML = `&#8635; FORTSÄTT SOM ${snap.name.toUpperCase()} I RUM ${snap.room}`;
    rb.style.display = 'block';
    rb.onclick = () => {
      $('#joinname').value = snap.name;
      $('#joincode').value = snap.room;
      $('#btnJoinGo').click();
    };
  } else {
    rb.style.display = 'none';
  }
}

$('#btnJoin').addEventListener('click', () => {
  overlay('#menu', false);
  overlay('#join', true);
  refreshResumeBtn();
  $('#joinname').focus();
});
$('#btnJoinBack').addEventListener('click', () => {
  overlay('#join', false);
  overlay('#menu', true);
});
$('#btnCreate').addEventListener('click', () => {
  const name = $('#joinname').value.trim();
  if (!name) { $('#joinerr').textContent = 'SKRIV DITT NAMN'; $('#joinname').focus(); return; }
  createRoom(name);
});
$('#btnJoinGo').addEventListener('click', () => {
  const name = $('#joinname').value.trim();
  const code = $('#joincode').value.trim().toUpperCase();
  if (!name) { $('#joinerr').textContent = 'SKRIV DITT NAMN'; return; }
  if (code.length !== 4) { $('#joinerr').textContent = 'KODEN ÄR 4 TECKEN'; return; }
  $('#joinerr').textContent = 'ANSLUTER…';
  startPlayer(name, code);
});
[$('#joinname'), $('#joincode')].forEach((el) => el.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('#btnJoinGo').click();
}));

// V5.9: den dolda ramen är rummets värd — starta den direkt (eller återuppta rummet)
if (SERVER) {
  overlay('#menu', false);
  const g = PARAMS.has('resume') ? loadGame(ROOM_KEY) : null;
  if (!(g?.mode === 'tv' && resumeGame(g))) startTV();
}

const roomParam = new URLSearchParams(location.search).get('room');
if (roomParam && roomParam.length === 4) {
  overlay('#menu', false);
  overlay('#join', true);
  $('#joincode').value = roomParam.toUpperCase();
  refreshResumeBtn();
  setTimeout(() => $('#joinname').focus(), 50);
}

// ---------- felsökningshandtag ----------
// Playwright-testerna (och konsolen) behöver komma åt spelets inre för att kunna
// tvinga fram lägen som annars tar timmar att nå. Rör inget i spellogiken.
window.__imperium = {
  get state() { return state; },
  get globe() { return globe; },
  // 5.36 (lobbyrapporten s4/u5): appens lobby – skicka till värden, och värden (spelarsidan) kastar ut ett namn
  roomSend: (t, d) => { if (state.mode === 'player' && (t === 'app' || t === 'koal')) net.send(t, d); },
  koal: { nr: koalNr, grupper: () => (state.mode === 'tv' ? koalGrupper() : null), mal: segerMal, KOAL_MAX, SEGER_ANDEL,   // s8 (appen och proven)
    pvp: (cid) => { if (state.mode === 'player') net.send('pvp', { target: String(cid) }); } },   // (provet: ett anfall förbi knappen – värden ska neka)
  kick: (name) => { if (state.hosting) document.querySelector('#roomserver')?.contentWindow?.postMessage({ imperium: 'kick', name }, location.origin); },
  // 5.37 (p3, s3): appens Egen server – öppna rummet ur imperium.room (som FORTSÄTT RUMMET) med valfritt namn
  openRoom: (name, resume = true) => { overlay('#menu', false); overlay('#join', true); $('#joinname').value = name; createRoom(name, !!resume); },
  stopRejoin: () => { state.rejoin = null; try { net.destroy(); } catch { /* */ } },
  recomputeNation, tickModifiersNow, maybeFireEvent, refreshInfoPanel,
  renderNationTab, refreshInfraLayer, queueDev, aiWorldTick, tickDay,
  MODIFIERS, EVENTS, RESEARCH, LAWS, IDEOLOGIES, devOf, raiseDev,
  openEventDialog, eventInstance, battleBoost, researchIncome, activeResearch,   // V5.15
  myIndicators, noteLawChange, applyShock, creditLine, spendable, policyGoalStats, eventCtx, applyChoice,   // V5.16
  extremeLaws, utopiaMods, buildingMods, buildingYield, openCityPanel, renderCityPanel, undoExtreme, BUILDINGS, moneyPerDay,   // V5.17
  renderCrimeTab, tickCrime, crimeRise, openSavesPanel, listSaves,   // V5.18
  renderTicker, newsFor, mediaState, mediaSum, tickMedia, tickExtremes, closeChannel, censorChannel, setPs, grantChannel,   // V5.20
  agencyState, setAgencyBudget, newBoss, foundAgency, tickAgencies, agencyCtx, renderAgencyTab, openDesigner,   // V5.21
  mergeSelectedAgencies, changeAgencyGoals, agencyMergeSel: (ids) => { agMerge = { sel: new Set(ids), plan: false }; },   // 5.36
};
// V5.33 RYMDEN: testkrokar
window.__imperium.space = { ctx: () => spaceCtx(), state: () => spaceState(state.solo), open: openSpace, refresh: refreshSpace, ui: spaceDebug, gamePayload: () => gamePayload(),
  // 1.6 (tools/check-venus.mjs)
  ownerOf: (key, tid) => spaceOwnerOf(state.solo, key, tid), day: () => spaceDay(), relicTid: (id) => spaceRelicTid(RELICS.find((r) => r.id === id)) };
window.__imperium.renderColorPick = renderColorPick;
// 5.35 SMÅSTÄDERNA: testkrokar
window.__imperium.towns = { tick: () => tickTowns(), pop: () => tickPopulation(), founded: () => savedTowns(), reserve: (c) => townReserve[c] || [], step: TOWN_STEP };
// SOCIALA MEDIER: testkrokar
window.__imperium.social = { state: () => socialStateMain(), ctx: () => socialCtx(true), sum: () => socialSum(), mods: () => socialSourceMods(), tick: () => tickSocial(),
  ev: () => socialEvCtx(), api: () => socialUiApi(), act: socialActions, push: socialPush, post: socialPost, trend: socialTrend, viral: socialViral };
// BUDGETEN: testkrokar
window.__imperium.budget = { budgetState, budgetCtx, applyBudget, tickBudget, budgetEffects, budgetDraft, setBudgetDraft, budgetApi,
  budgetEcon, carry: () => budgetCarry(), startProject: startBudgetProject, cancelProject: cancelBudgetProject, projects: BUDGET_PROJECTS,
  effects: (cur) => { const b = budgetState(); return b ? budgetEffects(b, state.solo.nation.laws, budgetCtx(), cur || null) : null; } };
// STATISTIKEN V4: testkrokar — stabiliteten, målen, dragkraften och händelsernas c.bud
window.__imperium.policy = { calm: polCalm, targets: polTargets, info: polInfo, eventCtx: polEventCtx, birthD: () => polBirthD };
// STRAFFEN: testkrokar — tillståndet, verkan, reformen, lagkollen och fliken
window.__imperium.sentencing = { sentState, sentCtxNow, sentFx, applySentence, tickSentencing, sentLawCheck, sentShame, sentApi, sentEventCtx,
  sentEffects, frameOf: sentFrameOf, sentDraft, setSentDraft, TYPES: SENT_TYPES, CRIMES: SENT_CRIMES,
  setSub: (x) => { crimeSub = x; } };
