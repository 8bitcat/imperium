// IMPERIUM – vänservern (imperium.8bitcat.io). Carl 12-10: «sätt upp en server» för «kompis väntar».
// Spelet har ingen egen spelserver: rummen går över PeerJS. Den här lilla servern håller bara reda på vilka som är
// vänner och telefonernas pushkoder, och skickar en notis när en vän öppnar ett rum: «⚔️ CARL VÄNTAR PÅ DIG – RUM ABCD».
// Ett tryck på notisen öppnar appen och går in i rummet (app/www-app/vanner.js).
//
// Varje telefon har ett vän-id (vid, 16 hex) och en hemlig nyckel (32 hex) som aldrig lämnar telefonen utom hit.
// Servern sparar bara nyckelns sha256. Vänner blir man genom inbjudningslänken (rum/?k=KOD&v=VID): den som öppnar den
// blir vän med den som bjöd in, åt båda hållen.
//
//   GET  /                                       { ok, spelare, vanskap }
//   POST /registrera  {vid, hemlig, namn, token?, lang}   skapar spelaren första gången, sedan namn/pushkod/språk
//   POST /avregistrera {vid, hemlig}                      tar bort pushkoden (notiserna av)
//   POST /bli-vanner  {vid, hemlig, med}                  vän med spelaren `med` åt båda hållen → { ok, namn }
//                     {vid, hemlig, kod}                  (12-15, app 1.6.2) samma sak med kompisens VÄNKOD i stället
//   POST /vankod      {vid, hemlig, namn?, lang?}         (12-15) min vänkod (6 tecken, skapas första gången, och
//                                                         spelaren skapas om den inte finns) → { ok, kod }
//     Vänkoden finns för att inbjudan sedan app 1.6.1 är App Store-länken (inte rum/?k=…&v=<vid>): koden står i
//     delningstexten och skrivs in under 🤝 VÄNNER. Gamla appar och länkar (med) fungerar precis som förut.
//   POST /vanner      {vid, hemlig}                       → { ok, vanner: [{ vid, namn, push }] }
//   POST /ta-bort     {vid, hemlig, med}                  vänskapen tas bort åt båda hållen
//   POST /vantar      {vid, hemlig, namn, kod}            rummet är öppet → notis till alla vänner med pushkod
//                                                         (högst en gång per 10 min per rum och en var
//                                                         5:e min per spelare) → { ok, skickade }
//   POST /admin/nyhet {id, texter: {sv: [titel, text], en, …}, torr?}  (x-admin) en nyhet som push till alla med
//                     pushkod, på deras språk (torr = bara räkna). Skickas med server/nyhet.mjs <nyhets-id> [--skicka]
//   POST /admin/radera {vid}  (huvudet x-admin = hemligheten ADMIN) raderar spelaren och vänskaperna direkt – för den
//                     som mejlar och ber om det (integritet.html). Nyckeln: C:\Users\palss\.secrets\imperium-admin.txt
//
// LOBBYN (12-19, lobbyrapporten p2 – app 1.6.3): världarnas lista och räknaren i startmenyn. Rummen går fortfarande
// över PeerJS; servern vet bara att ett rum finns, hur många som är inne och om det är publikt.
//   POST /varld/oppna {vid, hemlig, kod, namn, varld?, publik, max?, ver, lang}  värden öppnar en värld → { ok }
//   POST /varld/puls  {vid, hemlig, kod, spelare, ar?, max?}   värden en gång i minuten (världen syns 3 min efter sista pulsen)
//   POST /varld/stang {vid, hemlig, kod}
//   POST /varldar     {vid?, hemlig?}   publika världar (vänners först, märkta) + räknaren:
//                     → { ok, online, spelar, idag, varldar: [{ kod, varld, vard, spelare, max, ar, ver, lang, van }],
//                         vanner: [{ namn, kod }] }  (vänner som är värd för en egen, icke-publik värld – bara med nyckel)
//   POST /online      {vid, var: 'meny'|'lobby'|'spel'}   räknaren: «● 14 ONLINE». Sparar sha256(vid) i 24 timmar, inget mer.
// 12-19 kväll (lobbyrapporten u4–u6, m3, s1):
//   /varld/oppna  + fart ('lugn'|'normal'|'snabb'), ai ('erovrar'|'still'), kvall + tz (Kvällens krig: en per kväll och
//                 tidszon – finns den svarar servern 409 med dess kod)
//   /varld/puls   + lista [[namn, land-id]]   spelarna och deras hemland (världens kort)
//                 (imperium-guide s8) [namn, land-id, fana|'', koalition 1–9] och seger 'ANNA + BO' när världen är vunnen
//   /varldar      + tz → kvall { dag, pagar, kvar, kommer, paminn, kod, spelare, max }; med nyckel vanlage
//                 [{ vid, namn, push, on, var, sedd, kod, varld, land, privat }] (en privat värld syns utan namn och kod)
//   /online       + hemlig, kod, land → vännerna ser var man är (sparas på spelaren: sedd, var, kod, land)
//   POST /fraga   {vid, hemlig, med}        notis «CARL VILL SPELA» till en vän (en per 10 min och vän)
//   POST /bjud    {vid, hemlig, med, kod}   notis «CARL VÄNTAR PÅ DIG – RUM ABCD» till en vän
//   POST /kvall/paminn {vid, hemlig, tz, pa}  PÅMINN MIG – push kl 19:55 lokal tid (DO-väckarklockan alarm() var 4:e min)
//
// KOMPISKRIG I TURORDNING (12-20, apprapporten s8): en taktikstrid (webbspelets BattleA) mot en vän, där var och en gör
// sitt drag när den vill – över dagar. Servern kan inte reglerna: den håller LÄGET (förbanden efter varje tur), vems
// tur det är och turnumret, och skickar «⚔️ CARL: DIN TUR». Båda börjar med samma armé (KRIG_ARME). Utmanaren är sida 0
// och börjar; läget före första draget är null (BattleA ställer upp förbanden ur fröet och biomet, lika hos båda).
//   POST /krig/utmana {vid, hemlig, med, namn?}   en vän utmanas → { ok, krig } (finns ett pågående mot samma vän:
//                                                 409 { fel: 'pågår redan', id }). Notis till vännen.
//   POST /krig/mina   {vid, hemlig}               → { ok, krig: [{ id, mot, motVid, sida, tur, nr, status, vinnare, hur, t, t0 }] }
//   POST /krig/hamta  {vid, hemlig, id}           → { ok, krig: { …, lage, fore, drag, fro, biom, urban, namn: [a, b] } }
//   POST /krig/tur    {vid, hemlig, id, nr, lage, drag}  mitt drag: bara när det är min tur och nr stämmer (annars 409).
//                     lage = { u: [[typ, sida, x, y, hp, max], …] }, drag = de drag jag gjorde (för uppspelningen hos
//                     den andra). Tar en sida slut på förband – eller har 60 turer gått (som BattleA:s 30 rundor) –
//                     är kriget slut. Notis «DIN TUR» (eller slutet) till den andra.
//   POST /krig/ge-upp {vid, hemlig, id}           den andra vinner, notis till den.
// MOLNSPARNINGEN (imperium-guide s7, 12-21): solopartiet i molnet, knutet till vän-id:t, så att riket följer med till en
// ny telefon. Samma Durable Object och SQLite som Egen server (delar om högst 1,9 MB, gzip + base64 från appen) – ingen
// ny tjänst. Högst MAX_MOLN partier per spelare (det äldsta byts ut). En ny telefon har ett nytt vän-id, så partierna
// hittas på två sätt: samma Apple-köp (ÅTERSTÄLL KÖP skickar kvittona hit, /moln/kop) eller MOLNKODEN från den gamla
// telefonen (/moln/koppla). Båda ger en bestående länk: telefonen ser sedan den andras partier i /moln/lista.
//   POST /moln/spara  {id, del, delar, data, meta}   en del av partiet (sista delen byter ut det gamla i ett svep)
//   POST /moln/lista  {}                             → { ok, partier: [{ agare, id, meta, storlek, t, egen }], max }
//   POST /moln/hamta  {agare?, id, del}              → { ok, delar, del, data, meta, t }  (egna eller länkade)
//   POST /moln/ta-bort {id}                          bara egna
//   POST /moln/kod    {}                             → { ok, kod }  min molnkod (8 tecken, skapas första gången)
//   POST /moln/koppla {kod}                          länka till telefonen med den koden (högst MAX_FORSOK fel i timmen)
//   POST /moln/kop    {jws: [..]}                    Apples kvitton (alla köp som inte förbrukas): köp-id → vän-id
//   POST /admin/kop   {vid, otid}  (x-admin)        samma sak för hand (support och provet)
// VECKOLIGAN (imperium-guide s5): en tävling per vecka (måndag 00:00 UTC, samma som Game Centers återkommande topplista).
// Appen skickar rikets länder och dagsinkomst; poängen = länder × 100 + dagsinkomsten (veckans bästa räknas). Servern
// delar alla veckans spelare i ligor om ~30 med liknande poäng (sorterade, lika stora grupper). De tio bästa i varje
// liga får en belöning i spelet när de öppnar appen efter måndag (/liga/pris, en gång per vecka).
//   POST /liga/poang  {lander, rik, namn?, a2?}      → { ok, vecka, poang }
//   POST /liga        {}                             → { ok, vecka, kvar, liga: { nr, av }, plats, lista: [..], forra }
//   POST /liga/pris   {vecka}                        → { ok, plats, nivå }  hämtar förra veckans belöning (en gång)
// Sparar: vid, sha256(hemlig), namnet man skrev i rummet (högst 16 tecken), pushkoden, språket, vänskaperna.
// Spelare som inte hörts av på 180 dagar raderas.
// Hemlighet: APNS_KEY (Apples .p8, teamnyckeln LSUKCX663J). Variabler: TEAM_ID, APNS_KEY_ID, TOPIC, APNS_HOST (test).

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' };
const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });
const ren = (v, n = 16) => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const VID = /^[0-9a-f]{16}$/, HEMLIG = /^[0-9a-f]{32}$/, KOD = /^[A-Z0-9]{4}$/, TOKEN = /^[0-9a-f]{64,200}$/i;
// vänkoden: 6 tecken utan de som förväxlas (0/O, 1/I/L) – 31^6 ≈ 900 miljoner koder
const VK_ALFA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', VANKOD = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;
const nyVankod = () => [...crypto.getRandomValues(new Uint8Array(6))].map((x) => VK_ALFA[x % VK_ALFA.length]).join('');
const tvatta = (k) => String(k || '').toUpperCase().replace(/[\s-]/g, '');   // (mellanslag och bindestreck får skrivas)
const MAX_FORSOK = 30;   // felaktiga vänkoder per spelare och timme
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const MAX_VANNER = 100, VANTA_MS = 10 * 60 * 1000, PAUS_MS = 5 * 60 * 1000, GLOM_MS = 180 * 864e5;
const LEVER_MS = 3 * 60 * 1000, ONLINE_MS = 2 * 60 * 1000;   // lobbyn: en värld syns 3 min efter sista pulsen
import { kontrollera } from './kvitto.js';
// EGEN SERVER och LOBBYFANAN (lobbyrapporten p3–p5): köpen och vad de ger. Krigsherre = båda (+ Glanspaketet i appen).
const BUNDLE = 'io.eightbitcat.imperium';
const RATT = { [BUNDLE + '.server']: ['server'], [BUNDLE + '.fana']: ['fana'], [BUNDLE + '.paket.krigsherre']: ['server', 'fana'] };
const MAX_SVARLD = 3, MAX_MEDLEM = 24, DEL_MAX = 1900000, SPARA_MAX = 2200000;
const FANOR = /^[a-z]{2,10}:[0-9a-f]{6}$/;   // lobbyfanan: emblem:färg
// KOMPISKRIG (s8): läget är litet (högst 24 förband), så taket är lågt. KRIG_TAK = hela anropet /krig/tur.
const KRIG_MAX = 4000, DRAG_MAX = 6000, KRIG_TAK = 16384, MAX_KRIG = 10, KRIG_TURER = 60;
const KRIG_ARME = ['INF', 'INF', 'INF', 'MEK', 'TANK', 'HELI'];   // båda sidor, 10 hp var
const KRIG_TYPER = new Set(['INF', 'MEK', 'TANK', 'HELI', 'JAKT']);
const KRIG_W = { INF: 1, MEK: 1.4, TANK: 1.9, HELI: 2.1, JAKT: 2.6 };   // = UNIT_W i v4/js/unittypes.js (avgörandet efter 60 turer)
const KRIG_BIOM = ['GRAS', 'SNO', 'OKEN', 'DJUNGEL', 'SAVANN', 'TAIGA', 'HOGLAND', 'STEPP'];
const KRIG_ID = /^[0-9a-f]{12}$/;
const KRIG_TEXT = {
  sv: { utmana: (n) => [`⚔️ ${n} UTMANAR DIG`, `KOMPISKRIG I TURORDNING – ${n} BÖRJAR. DU FÅR EN NOTIS NÄR DET ÄR DIN TUR`],
    tur: (n, t) => [`⚔️ ${n}: DIN TUR`, `KOMPISKRIGET – TUR ${t}. TRYCK FÖR ATT GÖRA DITT DRAG`],
    vann: (n) => ['🏆 DU VANN KOMPISKRIGET', `MOT ${n} – TRYCK FÖR ATT SE SLAGFÄLTET`],
    forlorade: (n) => [`💀 ${n} VANN KOMPISKRIGET`, 'TRYCK FÖR ATT SE SLAGFÄLTET'],
    gav: (n) => [`🏳️ ${n} GAV UPP`, 'DU VANN KOMPISKRIGET'] },
  en: { utmana: (n) => [`⚔️ ${n} CHALLENGES YOU`, `A FRIENDLY WAR IN TURNS – ${n} GOES FIRST. YOU WILL BE NOTIFIED WHEN IT IS YOUR TURN`],
    tur: (n, t) => [`⚔️ ${n}: YOUR TURN`, `FRIENDLY WAR – TURN ${t}. TAP TO MAKE YOUR MOVE`],
    vann: (n) => ['🏆 YOU WON THE FRIENDLY WAR', `AGAINST ${n} – TAP TO SEE THE BATTLEFIELD`],
    forlorade: (n) => [`💀 ${n} WON THE FRIENDLY WAR`, 'TAP TO SEE THE BATTLEFIELD'],
    gav: (n) => [`🏳️ ${n} SURRENDERED`, 'YOU WON THE FRIENDLY WAR'] },
};
// läget ur appen: förbanden som [typ, sida, x, y, hp, max] på rutnätet 13 × 8 (BattleA), annars null
function krigLage(l) {
  const u = l && typeof l === 'object' && Array.isArray(l.u) ? l.u : null;
  if (!u || !u.length || u.length > 24) return null;
  const ut = [];
  for (const x of u) {
    if (!Array.isArray(x) || x.length < 5) return null;
    const [typ, sida, tx, ty, hp] = x, max = x[5] ?? 10;
    if (!KRIG_TYPER.has(typ) || (sida !== 0 && sida !== 1)) return null;
    if (![tx, ty, hp, max].every(Number.isInteger) || tx < 0 || tx > 12 || ty < 0 || ty > 7 || hp < 1 || hp > 10 || max < hp || max > 10) return null;
    ut.push([typ, sida, tx, ty, hp, max]);
  }
  if (new Set(ut.map((x) => x[2] + ',' + x[3])).size !== ut.length) return null;   // två förband på samma ruta
  return { u: ut };
}
// dragen till uppspelningen: [{ t: 'mv'|'atk', u, v?, x, y }]
function krigDrag(d) {
  if (!Array.isArray(d) || d.length > 80) return [];
  const ok = [];
  for (const a of d) {
    if (!a || (a.t !== 'mv' && a.t !== 'atk')) continue;
    const n = (v, hi) => Number.isInteger(v) && v >= 0 && v <= hi;
    if (!n(a.u, 23) || !n(a.x, 12) || !n(a.y, 7) || (a.t === 'atk' && !n(a.v, 23))) return [];
    ok.push(a.t === 'atk' ? { t: 'atk', u: a.u, v: a.v, x: a.x, y: a.y } : { t: 'mv', u: a.u, x: a.x, y: a.y });
  }
  return ok;
}
// förbanden kan bara försvinna och förlora hälsa, aldrig komma till eller byta slag: det nya läget måste vara en
// delföljd av det gamla (BattleA tar bort döda förband ur listan men behåller ordningen)
const krigStart = () => ({ u: [0, 1].flatMap((s) => KRIG_ARME.map((t) => [t, s, 0, 0, 10, 10])) });
function krigFoljer(fore, nytt) {
  let i = 0;
  for (const x of nytt.u) {
    while (i < fore.u.length && !(fore.u[i][0] === x[0] && fore.u[i][1] === x[1] && fore.u[i][4] >= x[4] && fore.u[i][5] === x[5])) i++;
    if (i >= fore.u.length) return false;
    i++;
  }
  return true;
}
const krigSidor = (lage) => {
  const s = [{ n: 0, hp: 0, w: 0 }, { n: 0, hp: 0, w: 0 }];
  for (const [typ, sida, , , hp] of (lage || krigStart()).u) {
    s[sida].n++; s[sida].hp += hp; s[sida].w += (KRIG_W[typ] || 1) * hp / 10;
  }
  return s;
};
// molnsparningen (s7): partiets id som saves.js newSaveId ('s' + base36), högst fyra delar à 1,9 MB (~7 MB packat)
const MAX_MOLN = 3, MOLN_DELAR = 4, SPARID = /^s[0-9a-z]{4,24}$/, MOLNKOD = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/;
// veckoligan (s5): veckan börjar måndag 00:00 UTC (1970-01-05 var en måndag), ~30 per liga, tio bästa får belöning
const VECKA_MS = 7 * 864e5, LIGA_STORLEK = 30, LIGA_PRIS = 10;
const veckaAv = (t) => Math.floor((t - 4 * 864e5) / VECKA_MS);
const veckaSlut = (v) => (v + 1) * VECKA_MS + 4 * 864e5;
const ligaPoang = (lander, rik) => lander * 100 + rik;

// notisens text på telefonens språk (engelska för övriga)
const TEXT = {
  sv: (n, k) => [`⚔️ ${n} VÄNTAR PÅ DIG`, `RUM ${k} ÄR ÖPPET – TRYCK FÖR ATT GÅ IN`],
  en: (n, k) => [`⚔️ ${n} IS WAITING FOR YOU`, `ROOM ${k} IS OPEN – TAP TO JOIN`],
  da: (n, k) => [`⚔️ ${n} VENTER PÅ DIG`, `RUM ${k} ER ÅBENT – TRYK FOR AT GÅ IND`],
  nb: (n, k) => [`⚔️ ${n} VENTER PÅ DEG`, `ROM ${k} ER ÅPENT – TRYKK FOR Å BLI MED`],
  de: (n, k) => [`⚔️ ${n} WARTET AUF DICH`, `RAUM ${k} IST OFFEN – TIPPEN ZUM BEITRETEN`],
  fr: (n, k) => [`⚔️ ${n} T'ATTEND`, `LA SALLE ${k} EST OUVERTE – TOUCHE POUR REJOINDRE`],
  es: (n, k) => [`⚔️ ${n} TE ESPERA`, `LA SALA ${k} ESTÁ ABIERTA – TOCA PARA ENTRAR`],
  it: (n, k) => [`⚔️ ${n} TI ASPETTA`, `LA STANZA ${k} È APERTA – TOCCA PER ENTRARE`],
  pt: (n, k) => [`⚔️ ${n} ESTÁ ESPERANDO VOCÊ`, `A SALA ${k} ESTÁ ABERTA – TOQUE PARA ENTRAR`],
  nl: (n, k) => [`⚔️ ${n} WACHT OP JE`, `KAMER ${k} IS OPEN – TIK OM MEE TE DOEN`],
  pl: (n, k) => [`⚔️ ${n} CZEKA NA CIEBIE`, `POKÓJ ${k} JEST OTWARTY – DOTKNIJ, ABY DOŁĄCZYĆ`],
  tr: (n, k) => [`⚔️ ${n} SENİ BEKLİYOR`, `${k} ODASI AÇIK – KATILMAK İÇİN DOKUN`],
  id: (n, k) => [`⚔️ ${n} MENUNGGUMU`, `RUANG ${k} TERBUKA – KETUK UNTUK BERGABUNG`],
  vi: (n, k) => [`⚔️ ${n} ĐANG CHỜ BẠN`, `PHÒNG ${k} ĐANG MỞ – CHẠM ĐỂ VÀO`],
  ar: (n, k) => [`⚔️ ${n} ينتظرك`, `الغرفة ${k} مفتوحة – اضغط للانضمام`],
};
const text = (lang, namn, kod) => (TEXT[String(lang || '').slice(0, 2).toLowerCase()] || TEXT.en)(namn, kod);

// FRÅGA (u6): «Carl vill spela» till en vän som inte är inne
const FRAGA = {
  sv: (n) => [`🤝 ${n} VILL SPELA`, 'ÖPPNA IMPERIUM – EN VÄRLD VÄNTAR'], en: (n) => [`🤝 ${n} WANTS TO PLAY`, 'OPEN IMPERIUM – A WORLD IS WAITING'],
  da: (n) => [`🤝 ${n} VIL SPILLE`, 'ÅBN IMPERIUM – EN VERDEN VENTER'], nb: (n) => [`🤝 ${n} VIL SPILLE`, 'ÅPNE IMPERIUM – EN VERDEN VENTER'],
  de: (n) => [`🤝 ${n} WILL SPIELEN`, 'ÖFFNE IMPERIUM – EINE WELT WARTET'], fr: (n) => [`🤝 ${n} VEUT JOUER`, 'OUVRE IMPERIUM – UN MONDE T\'ATTEND'],
  es: (n) => [`🤝 ${n} QUIERE JUGAR`, 'ABRE IMPERIUM – UN MUNDO TE ESPERA'], it: (n) => [`🤝 ${n} VUOLE GIOCARE`, 'APRI IMPERIUM – UN MONDO TI ASPETTA'],
  pt: (n) => [`🤝 ${n} QUER JOGAR`, 'ABRA O IMPERIUM – UM MUNDO ESPERA'], nl: (n) => [`🤝 ${n} WIL SPELEN`, 'OPEN IMPERIUM – EEN WERELD WACHT'],
  pl: (n) => [`🤝 ${n} CHCE GRAĆ`, 'OTWÓRZ IMPERIUM – ŚWIAT CZEKA'], tr: (n) => [`🤝 ${n} OYNAMAK İSTİYOR`, 'IMPERIUM\'U AÇ – BİR DÜNYA BEKLİYOR'],
  id: (n) => [`🤝 ${n} INGIN BERMAIN`, 'BUKA IMPERIUM – SEBUAH DUNIA MENUNGGU'], vi: (n) => [`🤝 ${n} MUỐN CHƠI`, 'MỞ IMPERIUM – MỘT THẾ GIỚI ĐANG CHỜ'],
  ar: (n) => [`🤝 ${n} يريد اللعب`, 'افتح إمبريوم – عالم في انتظارك'],
};
// Kvällens krig (s1): påminnelsen fem minuter före kl 20 (spelarens egen tid)
const KVALL = {
  sv: ['⚔️ KVÄLLENS KRIG OM 5 MINUTER', 'VÄRLDEN ÖPPNAR KL 20 – {n} HAR SAGT ATT DE KOMMER'], en: ['⚔️ TONIGHT\'S WAR IN 5 MINUTES', 'THE WORLD OPENS AT 8 PM – {n} SAID THEY ARE COMING'],
  da: ['⚔️ AFTENENS KRIG OM 5 MINUTTER', 'VERDENEN ÅBNER KL. 20 – {n} HAR SAGT, AT DE KOMMER'], nb: ['⚔️ KVELDENS KRIG OM 5 MINUTTER', 'VERDENEN ÅPNER KL. 20 – {n} HAR SAGT AT DE KOMMER'],
  de: ['⚔️ DER KRIEG DES ABENDS IN 5 MINUTEN', 'DIE WELT ÖFFNET UM 20 UHR – {n} HABEN ZUGESAGT'], fr: ['⚔️ LA GUERRE DU SOIR DANS 5 MINUTES', 'LE MONDE OUVRE À 20 H – {n} ONT DIT QU\'ILS VIENNENT'],
  es: ['⚔️ LA GUERRA DE ESTA NOCHE EN 5 MINUTOS', 'EL MUNDO ABRE A LAS 20:00 – {n} DIJERON QUE VIENEN'], it: ['⚔️ LA GUERRA DI STASERA TRA 5 MINUTI', 'IL MONDO APRE ALLE 20 – {n} HANNO DETTO CHE VENGONO'],
  pt: ['⚔️ A GUERRA DA NOITE EM 5 MINUTOS', 'O MUNDO ABRE ÀS 20H – {n} DISSERAM QUE VÊM'], nl: ['⚔️ DE OORLOG VAN VANAVOND OVER 5 MINUTEN', 'DE WERELD OPENT OM 20:00 – {n} KOMEN'],
  pl: ['⚔️ WIECZORNA WOJNA ZA 5 MINUT', 'ŚWIAT OTWIERA SIĘ O 20:00 – {n} POTWIERDZIŁO'], tr: ['⚔️ AKŞAMIN SAVAŞI 5 DAKİKA SONRA', 'DÜNYA 20:00\'DE AÇILIYOR – {n} KİŞİ GELECEK'],
  id: ['⚔️ PERANG MALAM INI 5 MENIT LAGI', 'DUNIA DIBUKA PUKUL 20.00 – {n} AKAN DATANG'], vi: ['⚔️ CUỘC CHIẾN TỐI NAY SAU 5 PHÚT', 'THẾ GIỚI MỞ LÚC 20:00 – {n} NGƯỜI SẼ ĐẾN'],
  ar: ['⚔️ حرب الليلة بعد 5 دقائق', 'يفتح العالم الساعة 8 مساءً – {n} قالوا إنهم قادمون'],
};
const pa = (tab, lang) => tab[String(lang || '').slice(0, 2).toLowerCase()] || tab.en;
// spelarens lokala tid: tz = minuter före UTC (Date: -getTimezoneOffset()). Kvällens krig = kl 20–23 lokal tid.
const KV_START = 20 * 60, KV_SLUT = 23 * 60;
function kvallTid(nu, tz) {
  const l = new Date(nu + tz * 60000), min = l.getUTCHours() * 60 + l.getUTCMinutes();
  const idag = l.toISOString().slice(0, 10);
  const imorgon = new Date(nu + tz * 60000 + 864e5).toISOString().slice(0, 10);
  const pagar = min >= KV_START - 5 && min < KV_SLUT;
  const dag = min < KV_SLUT ? idag : imorgon;   // kvällen som kommer (eller pågår)
  const kvar = min < KV_START ? (KV_START - min) * 60000 : min < KV_SLUT ? 0 : (24 * 60 - min + KV_START) * 60000;
  return { dag, pagar, kvar, min };
}
const tzOk = (x) => (Number.isFinite(+x) ? Math.max(-720, Math.min(840, Math.round(+x / 15) * 15)) : 0);

// ---------- APNs (som Earn Your Time) ----------
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let jwt = null, jwtT = 0;
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
async function skickaPush(env, token, title, body, data) {
  if (!env.APNS_KEY || !token) return { status: 0 };
  const host = env.APNS_HOST || 'https://api.push.apple.com';
  const r = await fetch(`${host}/3/device/${token}`, {
    method: 'POST',
    headers: {
      authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '10',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 3600), 'apns-collapse-id': data.kod ? `rum-${data.kod}` : data.krig ? `krig-${data.krig}` : `nyhet-${data.nyhet || 'x'}`, 'content-type': 'application/json',
    },
    body: JSON.stringify({ aps: { alert: { title, body }, sound: 'default' }, ...data }),
  });
  if (r.status === 200) return { status: 200 };
  const f = await r.json().catch(() => ({}));
  return { status: r.status, reason: f.reason || '' };
}

// ---------- Vännerna: en enda SQLite-Durable Object ----------
export class Vanner {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelare (vid TEXT PRIMARY KEY, h TEXT NOT NULL, namn TEXT, token TEXT, lang TEXT, t INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS van (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER, PRIMARY KEY (a, b))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS vantat (vid TEXT NOT NULL, kod TEXT NOT NULL, t INTEGER, PRIMARY KEY (vid, kod))`);
    // 12-15: vänkoden (kolumnen läggs till i den befintliga tabellen; gamla spelare får sin kod första gången de frågar)
    if (!this.rader('PRAGMA table_info(spelare)').some((c) => c.name === 'vk')) this.sql.exec('ALTER TABLE spelare ADD COLUMN vk TEXT');
    this.sql.exec('CREATE UNIQUE INDEX IF NOT EXISTS spelare_vk ON spelare (vk)');
    this.sql.exec(`CREATE TABLE IF NOT EXISTS forsok (vid TEXT NOT NULL, t INTEGER NOT NULL)`);
    // 12-19: lobbyn
    this.sql.exec(`CREATE TABLE IF NOT EXISTS varld (kod TEXT PRIMARY KEY, vid TEXT NOT NULL, vard TEXT, varld TEXT, publik INTEGER,
      spelare INTEGER, max INTEGER, ar INTEGER, ver TEXT, lang TEXT, t0 INTEGER, t INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS online (h TEXT PRIMARY KEY, var TEXT, t INTEGER)`);
    // 12-19 kväll: världens spelare och inställningar (u4, u5), vännernas läge (u6), Kvällens krig (s1)
    const kol = (tab, namn, typ) => { if (!this.rader(`PRAGMA table_info(${tab})`).some((c) => c.name === namn)) this.sql.exec(`ALTER TABLE ${tab} ADD COLUMN ${namn} ${typ}`); };
    kol('varld', 'lista', 'TEXT'); kol('varld', 'fart', 'TEXT'); kol('varld', 'ai', 'TEXT'); kol('varld', 'kvall', 'TEXT');
    kol('spelare', 'sedd', 'INTEGER'); kol('spelare', 'var', 'TEXT'); kol('spelare', 'kod', 'TEXT'); kol('spelare', 'land', 'TEXT');
    this.sql.exec(`CREATE TABLE IF NOT EXISTS kvall (vid TEXT NOT NULL, dag TEXT NOT NULL, tz INTEGER, t INTEGER, skickad INTEGER, PRIMARY KEY (vid, dag))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS fragat (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER, PRIMARY KEY (a, b))`);
    // 12-19 kväll: köpen (Apples kvitto), Egen server (världarna i molnet, medlemmarna, sparfilen i delar) och lobbyfanan
    this.sql.exec(`CREATE TABLE IF NOT EXISTS kop (otid TEXT NOT NULL, ratt TEXT NOT NULL, vid TEXT NOT NULL, env TEXT, t INTEGER, PRIMARY KEY (otid, ratt))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS svarld (id TEXT PRIMARY KEY, agare TEXT NOT NULL, namn TEXT, kod TEXT UNIQUE, oppna TEXT, regler TEXT,
      live TEXT, livet INTEGER, sparad INTEGER, storlek INTEGER, delar INTEGER, ar INTEGER, spelare INTEGER, t0 INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS smedlem (id TEXT NOT NULL, vid TEXT NOT NULL, t INTEGER, PRIMARY KEY (id, vid))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sdata (id TEXT NOT NULL, del INTEGER NOT NULL, data TEXT, PRIMARY KEY (id, del))`);
    kol('spelare', 'fana', 'TEXT');
    kol('svarld', 'vard', 'TEXT'); kol('svarld', 'tagen', 'INTEGER');   // (s3: vem som är värd nu, och när någon tog över senast)
    // 12-20 (s8): kompiskrigen. a = utmanaren (sida 0, börjar), b = den utmanade (sida 1). tur = sidan som ska dra,
    // nr = antal gjorda turer, lage/fore = läget efter/före senaste turen (JSON), drag = senaste turens drag (JSON),
    // status 'pagar' | 'slut', vinnare = sidan som vann, hur 'vann' | 'gav' | 'tid'
    this.sql.exec(`CREATE TABLE IF NOT EXISTS krig (id TEXT PRIMARY KEY, a TEXT NOT NULL, b TEXT NOT NULL, tur INTEGER, nr INTEGER,
      lage TEXT, fore TEXT, drag TEXT, fro INTEGER, biom TEXT, urban INTEGER, status TEXT, vinnare INTEGER, hur TEXT, t0 INTEGER, t INTEGER)`);
    this.sql.exec('CREATE INDEX IF NOT EXISTS krig_a ON krig (a)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS krig_b ON krig (b)');
    // 12-21 (imperium-guide s7): molnsparningen – partierna, delarna, molnkoden och länkarna mellan telefoner
    this.sql.exec(`CREATE TABLE IF NOT EXISTS moln (vid TEXT NOT NULL, id TEXT NOT NULL, meta TEXT, delar INTEGER, storlek INTEGER, t INTEGER, PRIMARY KEY (vid, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS mdata (nyckel TEXT NOT NULL, del INTEGER NOT NULL, data TEXT, PRIMARY KEY (nyckel, del))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS molnlank (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER, PRIMARY KEY (a, b))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS kopvid (otid TEXT NOT NULL, vid TEXT NOT NULL, t INTEGER, PRIMARY KEY (otid, vid))`);
    kol('spelare', 'mk', 'TEXT');
    this.sql.exec('CREATE UNIQUE INDEX IF NOT EXISTS spelare_mk ON spelare (mk)');
    // 12-21 (s5): veckoligan – veckans bästa poäng per spelare och hämtade belöningar
    this.sql.exec(`CREATE TABLE IF NOT EXISTS liga (vecka INTEGER NOT NULL, vid TEXT NOT NULL, poang INTEGER, lander INTEGER, rik INTEGER, namn TEXT, a2 TEXT, t INTEGER, PRIMARY KEY (vecka, vid))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS ligapris (vecka INTEGER NOT NULL, vid TEXT NOT NULL, plats INTEGER, t INTEGER, PRIMARY KEY (vecka, vid))`);
    kol('varld', 'seger', 'TEXT');   // (imperium-guide s8: vem som vann världen – en spelare eller en koalition)
  }
  rad(q, ...a) { return this.sql.exec(q, ...a).toArray()[0] || null; }
  rader(q, ...a) { return this.sql.exec(q, ...a).toArray(); }

  // vem är det? (första gången skapas spelaren, sedan måste nyckeln stämma)
  async jag(d, skapa = false) {
    const vid = String(d.vid || ''), hemlig = String(d.hemlig || '');
    if (!VID.test(vid) || !HEMLIG.test(hemlig)) return null;
    const h = await sha(hemlig), p = this.rad('SELECT * FROM spelare WHERE vid = ?', vid);
    if (p) return p.h === h ? p : null;
    if (!skapa) return null;
    this.sql.exec('INSERT INTO spelare (vid, h, namn, token, lang, t) VALUES (?, ?, ?, NULL, ?, ?)', vid, h, ren(d.namn) || null, ren(d.lang, 8) || null, Date.now());
    return this.rad('SELECT * FROM spelare WHERE vid = ?', vid);
  }

  async fetch(req) {
    const url = new URL(req.url), nu = Date.now();
    if (req.method === 'GET') {
      if (Math.random() < 0.05) this.stada(nu);
      return svar({ ok: true, spelare: this.rad('SELECT COUNT(*) AS n FROM spelare').n, vanskap: this.rad('SELECT COUNT(*) AS n FROM van').n / 2 });
    }
    const d = await req.json().catch(() => ({}));
    if (url.pathname === '/intern/kvall') return svar({ ok: true, skickade: await this.kvallPush(Number(d.nu) || nu) });   // (bara från schemat)
    if (url.pathname === '/admin/radera') {
      // (nyckeln kontrolleras av Workern nedan innan anropet når hit)
      const v = String(d.vid || '').toLowerCase();
      const fanns = !!this.rad('SELECT 1 AS j FROM spelare WHERE vid = ?', v);
      this.sql.exec('DELETE FROM van WHERE a = ? OR b = ?', v, v); this.sql.exec('DELETE FROM vantat WHERE vid = ?', v); this.sql.exec('DELETE FROM forsok WHERE vid = ?', v); this.sql.exec('DELETE FROM varld WHERE vid = ?', v); this.sql.exec('DELETE FROM kvall WHERE vid = ?', v); this.sql.exec('DELETE FROM fragat WHERE a = ? OR b = ?', v, v);
      for (const x of this.rader('SELECT id FROM svarld WHERE agare = ?', v)) { this.sql.exec('DELETE FROM sdata WHERE id = ? OR id = ?', x.id, x.id + ':ny'); this.sql.exec('DELETE FROM smedlem WHERE id = ?', x.id); }
      this.sql.exec('DELETE FROM svarld WHERE agare = ?', v); this.sql.exec('DELETE FROM smedlem WHERE vid = ?', v); this.sql.exec('DELETE FROM kop WHERE vid = ?', v);
      this.sql.exec('DELETE FROM krig WHERE a = ? OR b = ?', v, v);
      this.glomMoln(v);
      this.sql.exec('DELETE FROM spelare WHERE vid = ?', v);
      return svar({ ok: true, fanns });
    }
    if (url.pathname === '/admin/kop') {
      // (x-admin) ett köp-id på ett vän-id, som /moln/kop gör med Apples kvitto – för provet och för support
      // (en spelare som mejlar med köpets id från Apples kvitto och vill ha sitt parti på en ny telefon): {vid, otid}
      const v = String(d.vid || '').toLowerCase(), otid = ren(d.otid, 40);
      if (!VID.test(v) || !otid) return svar({ ok: false, fel: 'vid och otid' }, 400);
      this.sql.exec('INSERT OR IGNORE INTO kopvid (otid, vid, t) VALUES (?, ?, ?)', otid, v, nu);
      return svar({ ok: true, lankade: this.lankade(v).size });
    }
    if (url.pathname === '/admin/liga') {
      // (x-admin) en poäng för en given vecka – för provet (förra veckans belöning) och support: {vid, vecka, lander, rik, namn?}
      const v = String(d.vid || '').toLowerCase(), vecka = Math.floor(+d.vecka);
      if (!VID.test(v) || !Number.isFinite(vecka)) return svar({ ok: false, fel: 'vid och vecka' }, 400);
      const l = Math.max(0, Math.min(300, Math.floor(+d.lander || 0))), r = Math.max(0, Math.min(1e7, Math.floor(+d.rik || 0)));
      this.sql.exec('INSERT OR REPLACE INTO liga (vecka, vid, poang, lander, rik, namn, a2, t) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', vecka, v, ligaPoang(l, r), l, r, ren(d.namn) || null, null, nu);
      return svar({ ok: true });
    }
    if (url.pathname === '/admin/ratt') {
      // (x-admin) ge eller ta en rättighet utan köp – för provet och för support: {vid, ratt: 'server'|'fana', bort?}
      const v = String(d.vid || '').toLowerCase(), r = ['server', 'fana'].includes(d.ratt) ? d.ratt : null;
      if (!VID.test(v) || !r) return svar({ ok: false, fel: 'vid och ratt' }, 400);
      if (d.bort) this.sql.exec('DELETE FROM kop WHERE vid = ? AND ratt = ? AND otid LIKE ?', v, r, 'admin:%');
      else this.sql.exec('INSERT OR REPLACE INTO kop (otid, ratt, vid, env, t) VALUES (?, ?, ?, ?, ?)', 'admin:' + v, r, v, 'admin', nu);
      return svar({ ok: true, ratt: this.ratter(v) });
    }
    if (url.pathname === '/admin/nyhet') {
      // en nyhet till alla med pushkod, på var och ens språk: {id, texter: {sv: [titel, text], en: […], …}, torr?}
      // (de har sagt ja till «när det kommit nytt i Imperium»; den som stängt av notiserna har ingen pushkod)
      const id = ren(d.id, 32), T = d.texter && typeof d.texter === 'object' ? d.texter : {};
      const till = this.rader('SELECT vid, token, lang FROM spelare WHERE token IS NOT NULL');
      const per = {};
      for (const t of till) per[t.lang || '?'] = (per[t.lang || '?'] || 0) + 1;
      if (!id || !T.en) return svar({ ok: false, fel: 'id och texter.en krävs' }, 400);
      if (d.torr) return svar({ ok: true, torr: true, mottagare: till.length, per });
      const res = await Promise.allSettled(till.map((t) => {
        const [ti, bo] = (T[t.lang] || T.en).map((x) => String(x).slice(0, 400));
        return skickaPush(this.env, t.token, ti, bo, { nyhet: id });
      }));
      let ok = 0;
      res.forEach((r, i) => {
        if (r.status === 'fulfilled' && r.value.status === 200) ok++;
        else if (r.status === 'fulfilled' && (r.value.status === 410 || /BadDeviceToken|Unregistered|DeviceTokenNotForTopic/.test(r.value.reason || ''))) this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', till[i].vid);
      });
      return svar({ ok: true, mottagare: till.length, skickade: ok, per, fel: res.filter((r) => r.status !== 'fulfilled' || r.value.status !== 200).map((r) => r.value?.reason || r.value?.status || 'fel').slice(0, 10) });
    }
    // ---------- lobbyn: räknaren och listan (utan nyckel går det också, då utan vänner) ----------
    if (url.pathname === '/online') {
      const v = String(d.vid || '');
      if (!VID.test(v)) return svar({ ok: false, fel: 'fel vän-id' }, 400);
      const var_ = ['meny', 'lobby', 'spel'].includes(d.var) ? d.var : 'meny';
      this.sql.exec('INSERT OR REPLACE INTO online (h, var, t) VALUES (?, ?, ?)', await sha('o:' + v), var_, nu);
      // med nyckeln (app 1.6.3+): vännerna får se var man är – menyn, lobbyn eller vilken värld och vilket land (u6)
      if (d.hemlig) {
        const ja = await this.jag(d);
        const kod = KOD.test(String(d.kod || '').toUpperCase()) ? String(d.kod).toUpperCase() : null;
        if (ja) this.sql.exec('UPDATE spelare SET sedd = ?, var = ?, kod = ?, land = ? WHERE vid = ?', nu, var_, var_ === 'spel' ? kod : null, var_ === 'spel' ? ren(d.land, 4) || null : null, ja.vid);
      }
      if (Math.random() < 0.02) this.stada(nu);
      return svar({ ok: true, ...this.raknare(nu) });
    }
    if (url.pathname === '/varldar') {
      const ja = d.vid ? await this.jag(d) : null;
      const vanSet = new Set(ja ? this.rader('SELECT b FROM van WHERE a = ?', ja.vid).map((x) => x.b) : []);
      const levande = this.rader('SELECT * FROM varld WHERE t > ? ORDER BY t0 DESC LIMIT 200', nu - LEVER_MS);
      const lista = (w) => { try { return JSON.parse(w.lista || '[]'); } catch { return []; } };
      // lobbyfanan (p4): värdens fana syns på världens rad – bara med köpet
      const fanaAv = new Map();
      const fana = (v) => { if (!fanaAv.has(v)) { const r = this.rad('SELECT fana FROM spelare WHERE vid = ?', v)?.fana; fanaAv.set(v, r && this.ratter(v).includes('fana') ? r : ''); } return fanaAv.get(v); };
      const varldar = levande.filter((w) => w.publik).map((w) => ({
        kod: w.kod, varld: w.varld || '', vard: w.vard || '', spelare: w.spelare || 1, max: w.max || 8, ar: w.ar || 0,
        ver: w.ver || '', lang: w.lang || '', van: vanSet.has(w.vid), min: ja && w.vid === ja.vid,
        lista: lista(w), fart: w.fart || '', ai: w.ai || '', kvall: w.kvall || '', t0: w.t0, fana: fana(w.vid), seger: w.seger || '',
      })).sort((a, b) => (!!b.kvall - !!a.kvall) || (b.van - a.van) || ((b.spelare < b.max) - (a.spelare < a.max)) || (b.spelare - a.spelare)).slice(0, 60);
      // vänner som har en egen (inte publik) värld: bara namnet och koden, och bara till deras vänner
      const vanner = levande.filter((w) => !w.publik && vanSet.has(w.vid)).map((w) => ({ namn: w.vard || '', kod: w.kod }));
      // vännernas läge (u6): online nu (meny/lobby/spel), i vilken värld och vilket land – en privat värld syns utan namn och kod
      let vanlage = [];
      if (ja && vanSet.size) {
        const perKod = new Map(levande.map((w) => [w.kod, w]));
        vanlage = this.rader('SELECT s.vid, s.namn, s.token IS NOT NULL AS push, s.sedd, s.var, s.kod, s.land FROM van v JOIN spelare s ON s.vid = v.b WHERE v.a = ?', ja.vid).map((x) => {
          const on = x.sedd && nu - x.sedd < ONLINE_MS, w = on && x.kod ? perKod.get(x.kod) : null;
          const synlig = w && (w.publik || w.vid === x.vid || w.vid === ja.vid);
          return { vid: x.vid, namn: x.namn || '', push: !!x.push, on: !!on, var: on ? x.var || 'meny' : '', sedd: x.sedd || 0, fana: fana(x.vid),
            kod: synlig ? w.kod : '', varld: synlig ? w.varld || '' : '', land: w ? x.land || '' : '', privat: !!(w && !synlig) };
        }).sort((a, b) => (b.on - a.on) || (b.sedd - a.sedd)).slice(0, MAX_VANNER);
      }
      return svar({ ok: true, ...this.raknare(nu), varldar, vanner, vanlage, kvall: d.tz != null ? await this.kvallLage(nu, tzOk(d.tz), ja) : undefined });
    }

    const jag = await this.jag(d, url.pathname === '/registrera' || url.pathname === '/bli-vanner' || url.pathname === '/vankod' || url.pathname === '/varld/oppna');
    if (!jag) return svar({ ok: false, fel: 'okänd spelare' }, 403);
    const vid = jag.vid;
    this.sql.exec('UPDATE spelare SET t = ? WHERE vid = ?', nu, vid);

    if (url.pathname === '/registrera') {
      const namn = ren(d.namn) || jag.namn, lang = ren(d.lang, 8) || jag.lang;
      const token = d.token === undefined ? jag.token : (TOKEN.test(String(d.token)) ? String(d.token) : null);
      if (token) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ? AND vid != ?', token, vid);   // (en telefon = en spelare)
      this.sql.exec('UPDATE spelare SET namn = ?, token = ?, lang = ? WHERE vid = ?', namn, token, lang, vid);
      return svar({ ok: true, push: !!token });
    }
    if (url.pathname === '/avregistrera') { this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', vid); return svar({ ok: true }); }
    if (url.pathname === '/vankod') {
      if (ren(d.namn) && !jag.namn) this.sql.exec('UPDATE spelare SET namn = ? WHERE vid = ?', ren(d.namn), vid);
      if (ren(d.lang, 8) && !jag.lang) this.sql.exec('UPDATE spelare SET lang = ? WHERE vid = ?', ren(d.lang, 8), vid);
      if (jag.vk) return svar({ ok: true, kod: jag.vk });
      for (let i = 0; i < 20; i++) {
        const k = nyVankod();
        if (this.rad('SELECT 1 AS j FROM spelare WHERE vk = ?', k)) continue;
        this.sql.exec('UPDATE spelare SET vk = ? WHERE vid = ?', k, vid);
        return svar({ ok: true, kod: k });
      }
      return svar({ ok: false, fel: 'ingen ledig kod' }, 503);
    }
    if (url.pathname === '/bli-vanner') {
      let med = String(d.med || '');
      if (d.kod != null && !d.med) {
        // vänkoden (12-15): högst MAX_FORSOK fel per timme, så att ingen kan gissa sig fram till andras koder
        const kod = tvatta(d.kod);
        if ((this.rad('SELECT COUNT(*) AS n FROM forsok WHERE vid = ? AND t > ?', vid, nu - 3600e3)?.n || 0) >= MAX_FORSOK) return svar({ ok: false, fel: 'för många försök' }, 429);
        const hit = VANKOD.test(kod) ? this.rad('SELECT vid FROM spelare WHERE vk = ?', kod) : null;
        if (!hit) { this.sql.exec('INSERT INTO forsok (vid, t) VALUES (?, ?)', vid, nu); return svar({ ok: false, fel: 'okänd kod' }, 404); }
        med = hit.vid;
        if (med === vid) return svar({ ok: false, fel: 'din egen kod' }, 400);
      }
      if (!VID.test(med) || med === vid) return svar({ ok: false, fel: 'fel vän-id' }, 400);
      const v = this.rad('SELECT vid, namn FROM spelare WHERE vid = ?', med);
      if (!v) return svar({ ok: false, fel: 'okänd vän' }, 404);
      const antal = (x) => this.rad('SELECT COUNT(*) AS n FROM van WHERE a = ?', x).n;
      if (!this.rad('SELECT 1 AS j FROM van WHERE a = ? AND b = ?', vid, med) && (antal(vid) >= MAX_VANNER || antal(med) >= MAX_VANNER)) return svar({ ok: false, fel: 'för många vänner' }, 409);
      this.sql.exec('INSERT OR IGNORE INTO van (a, b, t) VALUES (?, ?, ?)', vid, med, nu);
      this.sql.exec('INSERT OR IGNORE INTO van (a, b, t) VALUES (?, ?, ?)', med, vid, nu);
      return svar({ ok: true, namn: v.namn || '' });
    }
    if (url.pathname === '/vanner') {
      const l = this.rader('SELECT s.vid, s.namn, s.token IS NOT NULL AS push FROM van v JOIN spelare s ON s.vid = v.b WHERE v.a = ? ORDER BY v.t', vid);
      return svar({ ok: true, vanner: l.map((x) => ({ vid: x.vid, namn: x.namn || '', push: !!x.push })) });
    }
    if (url.pathname === '/ta-bort') {
      const med = String(d.med || '');
      this.sql.exec('DELETE FROM van WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', vid, med, med, vid);
      return svar({ ok: true });
    }
    if (url.pathname === '/vantar') {
      const kod = String(d.kod || '').toUpperCase(), namn = ren(d.namn) || jag.namn || '?';
      if (!KOD.test(kod)) return svar({ ok: false, fel: 'fel rumskod' }, 400);
      if (ren(d.namn) && ren(d.namn) !== jag.namn) this.sql.exec('UPDATE spelare SET namn = ? WHERE vid = ?', ren(d.namn), vid);
      const sist = this.rad('SELECT t FROM vantat WHERE vid = ? AND kod = ?', vid, kod);
      if (sist && nu - sist.t < VANTA_MS) return svar({ ok: true, skickade: 0, redan: true });
      const senast = this.rad('SELECT MAX(t) AS t FROM vantat WHERE vid = ?', vid);
      if (senast?.t && nu - senast.t < PAUS_MS) return svar({ ok: true, skickade: 0, redan: true });   // (nytt rum direkt efter)
      const till = this.rader('SELECT s.vid, s.token, s.lang FROM van v JOIN spelare s ON s.vid = v.b WHERE v.a = ? AND s.token IS NOT NULL', vid);
      if (!till.length) return svar({ ok: true, skickade: 0 });   // (inga vänner med notiser – spärren rörs inte)
      this.sql.exec('INSERT OR REPLACE INTO vantat (vid, kod, t) VALUES (?, ?, ?)', vid, kod, nu);
      const jobb = Promise.allSettled(till.map((t) => { const [ti, bo] = text(t.lang, namn.toUpperCase(), kod); return skickaPush(this.env, t.token, ti, bo, { kod, fran: namn }); }))
        .then((res) => {
          res.forEach((r, i) => { if (r.status === 'fulfilled' && (r.value.status === 410 || /BadDeviceToken|Unregistered|DeviceTokenNotForTopic/.test(r.value.reason || ''))) this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', till[i].vid); });
          return res.map((r) => (r.status === 'fulfilled' ? r.value : { status: -1 }));
        });
      if (d.vanta) return svar({ ok: true, skickade: till.length, svar: await jobb });   // (testet väntar in svaren)
      this.ctx.waitUntil(jobb);
      return svar({ ok: true, skickade: till.length });
    }
    // FRÅGA (u6): en notis till EN vän – «Carl vill spela». BJUD IN: samma sak med rumskoden («Carl väntar på dig»).
    // Högst en gång per 10 min och vän.
    if (url.pathname === '/fraga' || url.pathname === '/bjud') {
      const med = String(d.med || '');
      if (!this.rad('SELECT 1 AS j FROM van WHERE a = ? AND b = ?', vid, med)) return svar({ ok: false, fel: 'inte vänner' }, 404);
      const sist = this.rad('SELECT t FROM fragat WHERE a = ? AND b = ?', vid, med);
      if (sist && nu - sist.t < VANTA_MS) return svar({ ok: true, skickad: false, redan: true });
      const v = this.rad('SELECT token, lang FROM spelare WHERE vid = ?', med);
      if (!v?.token) return svar({ ok: true, skickad: false, push: false });
      const namn = (ren(d.namn) || jag.namn || '?').toUpperCase(), kod = String(d.kod || '').toUpperCase();
      if (url.pathname === '/bjud' && !KOD.test(kod)) return svar({ ok: false, fel: 'fel rumskod' }, 400);
      const [ti, bo] = url.pathname === '/bjud' ? text(v.lang, namn, kod) : pa(FRAGA, v.lang)(namn);
      this.sql.exec('INSERT OR REPLACE INTO fragat (a, b, t) VALUES (?, ?, ?)', vid, med, nu);
      const r = skickaPush(this.env, v.token, ti, bo, url.pathname === '/bjud' ? { kod, fran: namn } : { fragar: namn });
      if (d.vanta) return svar({ ok: true, skickad: true, svar: await r });
      this.ctx.waitUntil(r);
      return svar({ ok: true, skickad: true });
    }
    // ---------- köpen (p3–p5): Apples kvitto ger rättigheter, som följer köpet (Apple-ID:t) till en ny telefon ----------
    if (url.pathname === '/kop/aktivera') {
      const r = await kontrollera(d.jws);
      if (!r.ok) return svar({ ok: false, fel: r.fel }, 400);
      const k = r.kop || {};
      if (k.bundleId !== BUNDLE || !RATT[k.productId]) return svar({ ok: false, fel: 'fel produkt' }, 400);
      if (k.revocationDate) return svar({ ok: false, fel: 'köpet är återkallat' }, 410);
      const otid = String(k.originalTransactionId || k.transactionId || '');
      if (!otid) return svar({ ok: false, fel: 'inget köp-id' }, 400);
      for (const ratt of RATT[k.productId]) this.sql.exec('INSERT OR REPLACE INTO kop (otid, ratt, vid, env, t) VALUES (?, ?, ?, ?, ?)', otid, ratt, vid, ren(k.environment, 12), nu);
      return svar({ ok: true, ratt: this.ratter(vid) });
    }
    if (url.pathname === '/kop/ratt') return svar({ ok: true, ratt: this.ratter(vid) });
    // lobbyfanan: emblem och färg (sparas bara med rätten – syns i listorna för andra)
    if (url.pathname === '/fana') {
      const f = String(d.fana || '');
      if (f && !this.ratter(vid).includes('fana')) return svar({ ok: false, fel: 'kräver lobbyfanan' }, 402);
      this.sql.exec('UPDATE spelare SET fana = ? WHERE vid = ?', FANOR.test(f) ? f : null, vid);
      return svar({ ok: true, fana: FANOR.test(f) ? f : '' });
    }
    // ---------- Egen server (p3, u8, m7, s3): världarna i molnet ----------
    if (url.pathname.startsWith('/server/')) return this.server(url.pathname, d, jag, nu);
    // ---------- kompiskrig i turordning (s8) ----------
    if (url.pathname.startsWith('/krig/')) return this.krig(url.pathname, d, jag, nu);
    // ---------- molnsparningen (s7) och veckoligan (s5) ----------
    if (url.pathname.startsWith('/moln/')) return this.moln(url.pathname, d, jag, nu);
    if (url.pathname === '/liga' || url.pathname.startsWith('/liga/')) return this.liga(url.pathname, d, jag, nu);
    // Kvällens krig (s1): PÅMINN MIG (av och på) för kvällen som kommer
    if (url.pathname === '/kvall/paminn') {
      const tz = tzOk(d.tz), { dag } = kvallTid(nu, tz);
      if (d.pa === false) this.sql.exec('DELETE FROM kvall WHERE vid = ? AND dag = ?', vid, dag);
      else {
        this.sql.exec('INSERT OR REPLACE INTO kvall (vid, dag, tz, t, skickad) VALUES (?, ?, ?, ?, 0)', vid, dag, tz, nu);
        if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(nu + 60000);
      }
      return svar({ ok: true, kvall: await this.kvallLage(nu, tz, jag) });
    }
    if (url.pathname.startsWith('/varld/')) {
      const kod = String(d.kod || '').toUpperCase();
      if (!KOD.test(kod)) return svar({ ok: false, fel: 'fel rumskod' }, 400);
      const w = this.rad('SELECT * FROM varld WHERE kod = ?', kod);
      const tal = (x, lo, hi, def) => (Number.isFinite(+x) ? Math.max(lo, Math.min(hi, Math.round(+x))) : def);
      if (url.pathname === '/varld/oppna') {
        if (w && w.vid !== vid && nu - w.t < LEVER_MS) return svar({ ok: false, fel: 'koden används' }, 409);
        if (this.rad('SELECT COUNT(*) AS n FROM varld WHERE vid = ? AND t > ? AND kod != ?', vid, nu - LEVER_MS, kod).n >= 3) return svar({ ok: false, fel: 'för många världar' }, 429);
        // Kvällens krig: en per kväll och tidszon – finns den redan får man dess kod i stället
        let kvall = null;
        if (d.kvall) {
          const tz = tzOk(d.tz), k = kvallTid(nu, tz);
          if (!k.pagar) return svar({ ok: false, fel: 'kvällens krig har inte börjat' }, 409);
          kvall = `${k.dag}:${tz}`;
          const finns = this.rad('SELECT kod FROM varld WHERE kvall = ? AND t > ? AND kod != ?', kvall, nu - LEVER_MS, kod);
          if (finns) return svar({ ok: false, fel: 'finns redan', kod: finns.kod }, 409);
        }
        const vard = ren(d.namn) || jag.namn || '';
        if (vard && vard !== jag.namn) this.sql.exec('UPDATE spelare SET namn = ? WHERE vid = ?', vard, vid);
        this.sql.exec('INSERT OR REPLACE INTO varld (kod, vid, vard, varld, publik, spelare, max, ar, ver, lang, t0, t, lista, fart, ai, kvall) VALUES (?, ?, ?, ?, ?, 1, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?)',
          kod, vid, vard, ren(d.varld, 24) || null, d.publik || kvall ? 1 : 0, tal(d.max, 2, 12, 8), ren(d.ver, 16), ren(d.lang, 8) || jag.lang, nu, nu,
          JSON.stringify([[vard, '']]), ['lugn', 'normal', 'snabb'].includes(d.fart) ? d.fart : 'normal', ['erovrar', 'still'].includes(d.ai) ? d.ai : 'erovrar', kvall);
        return svar({ ok: true });
      }
      if (!w || w.vid !== vid) return svar({ ok: false, fel: 'okänd värld' }, 404);
      if (url.pathname === '/varld/puls') {
        // lista: [[namn, land-id], …] – spelarna och deras hemland (världens kort, u5)
        // s8 (imperium-guide): [namn, land-id, fana|'', koalition 1–9] – koalitionens nummer i världen; seger = vinnarnas namn
        const lista = Array.isArray(d.lista) ? d.lista.slice(0, 12).map((x) => {
          const a = Array.isArray(x) ? x : [], r = [ren(a[0], 16), /^\d{1,3}$/.test(String(a[1] ?? '')) ? String(a[1]) : ''];
          const f = FANOR.test(String(a[2] || '')) ? String(a[2]) : '', k = /^[1-9]$/.test(String(a[3] ?? '')) ? +a[3] : 0;
          if (f || k) r.push(f);
          if (k) r.push(k);
          return r;
        }) : null;
        this.sql.exec('UPDATE varld SET spelare = ?, ar = ?, max = ?, t = ?, lista = COALESCE(?, lista), seger = COALESCE(?, seger) WHERE kod = ?', tal(d.spelare, 1, 12, w.spelare), tal(d.ar, 0, 9999, w.ar), tal(d.max, 2, 12, w.max), nu, lista ? JSON.stringify(lista) : null, ren(d.seger, 40) || null, kod);
        return svar({ ok: true });
      }
      if (url.pathname === '/varld/stang') { this.sql.exec('DELETE FROM varld WHERE kod = ?', kod); return svar({ ok: true }); }
    }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  }

  // räknaren: online = hörts av senaste 2 min (meny, lobby eller i en värld), spelar = i en värld, idag = senaste 24 h
  raknare(nu) {
    const n = (q, ...a) => this.rad(q, ...a)?.n || 0;
    const ivarld = n('SELECT COALESCE(SUM(spelare), 0) AS n FROM varld WHERE t > ?', nu - LEVER_MS);
    return {
      online: Math.max(n('SELECT COUNT(*) AS n FROM online WHERE t > ?', nu - ONLINE_MS), ivarld),
      spelar: ivarld,
      antal: n('SELECT COUNT(*) AS n FROM varld WHERE t > ? AND publik = 1', nu - LEVER_MS),
      idag: n('SELECT COUNT(*) AS n FROM online WHERE t > ?', nu - 864e5),
    };
  }

  ratter(vid) { return [...new Set(this.rader('SELECT ratt FROM kop WHERE vid = ?', vid).map((x) => x.ratt))]; }

  // Egen server: en ägare har högst tre världar; medlemmar går med på världens kod (6 tecken) och spelar gratis.
  // Den som får öppna (ägaren, eller alla medlemmar om oppna = 'alla') hämtar sparfilen och blir värd – «servern sover
  // tills någon går in». Värden sparar sparfilen i delar (högst 1,9 MB var, gzip + base64 från appen).
  async server(vag, d, jag, nu) {
    const vid = jag.vid, ager = () => this.ratter(vid).includes('server');
    const w = d.id ? this.rad('SELECT * FROM svarld WHERE id = ?', String(d.id)) : null;
    const medlem = (x) => !!x && (x.agare === vid || !!this.rad('SELECT 1 AS j FROM smedlem WHERE id = ? AND vid = ?', x.id, vid));
    const farOppna = (x) => !!x && (x.agare === vid || (x.oppna !== 'jag' && medlem(x)));
    const regler = (r) => { const o = typeof r === 'object' && r ? r : {}; return JSON.stringify({ max: Math.max(2, Math.min(12, +o.max || 12)), fart: ['lugn', 'normal', 'snabb'].includes(o.fart) ? o.fart : 'normal', ai: o.ai === 'still' ? 'still' : 'erovrar' }); };
    const ut = (x, full) => {
      const live = x.live && nu - (x.livet || 0) < LEVER_MS ? x.live : '';
      const o = { id: x.id, namn: x.namn || '', agare: x.agare === vid, agarNamn: this.rad('SELECT namn FROM spelare WHERE vid = ?', x.agare)?.namn || '', oppna: x.oppna || 'alla',
        regler: JSON.parse(x.regler || '{}'), live, sparad: x.sparad || 0, storlek: x.storlek || 0, ar: x.ar || 0, spelare: x.spelare || 0, farOppna: farOppna(x) };
      if (full) {
        o.kod = x.kod;
        o.medlemmar = this.rader('SELECT m.vid, s.namn, s.sedd FROM smedlem m LEFT JOIN spelare s ON s.vid = m.vid WHERE m.id = ? ORDER BY m.t', x.id).map((m) => ({ vid: m.vid, namn: m.namn || '', on: !!(m.sedd && nu - m.sedd < ONLINE_MS) }));
      }
      return o;
    };
    if (vag === '/server/mina') {
      const egna = this.rader('SELECT * FROM svarld WHERE agare = ? ORDER BY t0', vid).map((x) => ut(x, true));
      const med = this.rader('SELECT w.* FROM smedlem m JOIN svarld w ON w.id = m.id WHERE m.vid = ? ORDER BY m.t DESC LIMIT 20', vid).map((x) => ut(x, false));
      return svar({ ok: true, ager: ager(), ratt: this.ratter(vid), egna, med, max: MAX_SVARLD });
    }
    if (vag === '/server/ga-med') {
      const kod = tvatta(d.kod);
      if ((this.rad('SELECT COUNT(*) AS n FROM forsok WHERE vid = ? AND t > ?', vid, nu - 3600e3)?.n || 0) >= MAX_FORSOK) return svar({ ok: false, fel: 'för många försök' }, 429);
      const x = VANKOD.test(kod) ? this.rad('SELECT * FROM svarld WHERE kod = ?', kod) : null;
      if (!x) { this.sql.exec('INSERT INTO forsok (vid, t) VALUES (?, ?)', vid, nu); return svar({ ok: false, fel: 'okänd kod' }, 404); }
      if (x.agare !== vid && !medlem(x)) {
        if (this.rad('SELECT COUNT(*) AS n FROM smedlem WHERE id = ?', x.id).n >= MAX_MEDLEM) return svar({ ok: false, fel: 'servern är full' }, 409);
        this.sql.exec('INSERT OR IGNORE INTO smedlem (id, vid, t) VALUES (?, ?, ?)', x.id, vid, nu);
      }
      return svar({ ok: true, varld: ut(x, false) });
    }
    if (vag === '/server/ny') {
      if (!ager()) return svar({ ok: false, fel: 'kräver egen server' }, 402);
      if (this.rad('SELECT COUNT(*) AS n FROM svarld WHERE agare = ?', vid).n >= MAX_SVARLD) return svar({ ok: false, fel: 'tre världar redan' }, 409);
      const id = hex(crypto.getRandomValues(new Uint8Array(6)));
      let kod = null;
      for (let i = 0; i < 20 && !kod; i++) { const k = nyVankod(); if (!this.rad('SELECT 1 AS j FROM svarld WHERE kod = ?', k) && !this.rad('SELECT 1 AS j FROM spelare WHERE vk = ?', k)) kod = k; }
      if (!kod) return svar({ ok: false, fel: 'ingen ledig kod' }, 503);
      this.sql.exec('INSERT INTO svarld (id, agare, namn, kod, oppna, regler, t0) VALUES (?, ?, ?, ?, ?, ?, ?)', id, vid, ren(d.namn, 24) || 'MIN SERVER', kod, d.oppna === 'jag' ? 'jag' : 'alla', regler(d.regler), nu);
      return svar({ ok: true, varld: ut(this.rad('SELECT * FROM svarld WHERE id = ?', id), true) });
    }
    if (!w) return svar({ ok: false, fel: 'okänd värld' }, 404);
    if (vag === '/server/hamta') {
      if (!farOppna(w)) return svar({ ok: false, fel: 'får inte öppna' }, 403);
      const del = Math.max(0, Math.floor(+d.del || 0));
      const r = this.rad('SELECT data FROM sdata WHERE id = ? AND del = ?', w.id, del);
      return svar({ ok: true, delar: w.delar || 0, del, data: r?.data || '', sparad: w.sparad || 0, regler: JSON.parse(w.regler || '{}'), namn: w.namn || '' });
    }
    if (vag === '/server/spara') {
      if (!farOppna(w)) return svar({ ok: false, fel: 'får inte spara' }, 403);
      const del = Math.floor(+d.del), delar = Math.floor(+d.delar), data = String(d.data || '');
      if (!(del >= 0 && delar >= 1 && delar <= 8 && del < delar) || data.length > DEL_MAX || !/^[A-Za-z0-9+/=]*$/.test(data)) return svar({ ok: false, fel: 'fel del' }, 400);
      this.sql.exec('INSERT OR REPLACE INTO sdata (id, del, data) VALUES (?, ?, ?)', w.id + ':ny', del, data);
      if (del === delar - 1) {
        // sista delen: den nya sparfilen ersätter den gamla i ett svep
        const n = this.rad('SELECT COUNT(*) AS n FROM sdata WHERE id = ?', w.id + ':ny').n;
        if (n !== delar) { this.sql.exec('DELETE FROM sdata WHERE id = ?', w.id + ':ny'); return svar({ ok: false, fel: 'delar saknas' }, 409); }
        this.sql.exec('DELETE FROM sdata WHERE id = ?', w.id);
        this.sql.exec('UPDATE sdata SET id = ? WHERE id = ?', w.id, w.id + ':ny');
        const storlek = this.rad('SELECT COALESCE(SUM(LENGTH(data)), 0) AS n FROM sdata WHERE id = ?', w.id).n;
        this.sql.exec('UPDATE svarld SET sparad = ?, storlek = ?, delar = ?, ar = ?, spelare = ? WHERE id = ?', nu, storlek, delar, Math.max(0, Math.round(+d.ar || 0)), Math.max(0, Math.min(12, Math.round(+d.spelare || 0))), w.id);
      }
      return svar({ ok: true, klar: del === delar - 1 });
    }
    if (vag === '/server/live') {
      if (!farOppna(w)) return svar({ ok: false, fel: 'får inte öppna' }, 403);
      const kod = String(d.kod || '').toUpperCase(), fri = !(w.live && nu - (w.livet || 0) < LEVER_MS);
      // en annan levande värd? Två som väcker samtidigt: den första vinner. Värdbyte (s3): värden har varit borta
      // och en medlem tar över (ta: true) – högst en gång på två minuter, så att två medlemmar inte tar över samtidigt.
      if (!KOD.test(kod)) {
        // servern somnar – bara om det är jag som är värd (en gammal värd som vaknar får inte släcka den nya)
        if (fri || w.vard === vid) this.sql.exec('UPDATE svarld SET live = NULL, livet = 0, vard = NULL WHERE id = ?', w.id);
        return svar({ ok: true });
      }
      let tog = false;
      if (!fri && w.vard && w.vard !== vid) {
        if (!(d.ta === true && nu - (w.tagen || 0) > 120000)) return svar({ ok: false, fel: 'redan öppen', kod: w.live }, 409);
        tog = true;
      }
      this.sql.exec('UPDATE svarld SET live = ?, livet = ?, vard = ?, tagen = CASE WHEN ? THEN ? ELSE tagen END WHERE id = ?', kod, nu, vid, tog ? 1 : 0, nu, w.id);
      return svar({ ok: true, tog });
    }
    if (w.agare !== vid) return svar({ ok: false, fel: 'bara ägaren' }, 403);
    if (vag === '/server/andra') {
      this.sql.exec('UPDATE svarld SET namn = COALESCE(?, namn), oppna = COALESCE(?, oppna), regler = COALESCE(?, regler) WHERE id = ?',
        ren(d.namn, 24) || null, d.oppna === 'jag' || d.oppna === 'alla' ? d.oppna : null, d.regler ? regler(d.regler) : null, w.id);
      return svar({ ok: true, varld: ut(this.rad('SELECT * FROM svarld WHERE id = ?', w.id), true) });
    }
    if (vag === '/server/nykod') {
      for (let i = 0; i < 20; i++) {
        const k = nyVankod();
        if (this.rad('SELECT 1 AS j FROM svarld WHERE kod = ?', k) || this.rad('SELECT 1 AS j FROM spelare WHERE vk = ?', k)) continue;
        this.sql.exec('UPDATE svarld SET kod = ? WHERE id = ?', k, w.id);
        return svar({ ok: true, kod: k });
      }
      return svar({ ok: false, fel: 'ingen ledig kod' }, 503);
    }
    if (vag === '/server/ut') { this.sql.exec('DELETE FROM smedlem WHERE id = ? AND vid = ?', w.id, String(d.med || '')); return svar({ ok: true }); }
    if (vag === '/server/ta-bort') {
      for (const x of [w.id, w.id + ':ny']) this.sql.exec('DELETE FROM sdata WHERE id = ?', x);
      this.sql.exec('DELETE FROM smedlem WHERE id = ?', w.id); this.sql.exec('DELETE FROM svarld WHERE id = ?', w.id);
      return svar({ ok: true });
    }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  }

  // KOMPISKRIG (s8): se rubriken överst. Allt efter jag() är synkront, så två anrop kan inte skriva samma tur.
  async krig(vag, d, jag, nu) {
    const vid = jag.vid;
    const namnPa = (v) => this.rad('SELECT namn FROM spelare WHERE vid = ?', v)?.namn || '';
    const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
    // notisen till den andra – på dess språk (svenska eller engelska; övriga språk får engelska)
    const pusha = (till, krigId, vad, ...a) => {
      const v = this.rad('SELECT token, lang FROM spelare WHERE vid = ?', till);
      if (!v?.token) return { status: 0 };
      const T = String(v.lang || '').slice(0, 2).toLowerCase() === 'sv' ? KRIG_TEXT.sv : KRIG_TEXT.en;
      const [ti, bo] = T[vad](...a);
      const r = skickaPush(this.env, v.token, ti, bo, { krig: krigId, fran: (jag.namn || '').slice(0, 16) }).then((x) => {
        if (x.status === 410 || /BadDeviceToken|Unregistered|DeviceTokenNotForTopic/.test(x.reason || '')) this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', till);
        return x;
      }).catch(() => ({ status: -1 }));
      if (d.vanta) return r;   // (testet väntar in svaret)
      this.ctx.waitUntil(r);
      return { status: 'skickad' };
    };
    const ut = (k, full) => {
      const sida = k.a === vid ? 0 : 1, mot = sida === 0 ? k.b : k.a;
      const o = { id: k.id, mot: namnPa(mot), motVid: mot, sida, tur: k.tur, min: k.status === 'pagar' && k.tur === sida, nr: k.nr,
        status: k.status, vinnare: k.vinnare ?? null, vann: k.status === 'slut' ? k.vinnare === sida : null, hur: k.hur || '', t: k.t, t0: k.t0 };
      if (full) Object.assign(o, { lage: json(k.lage), fore: json(k.fore), drag: json(k.drag) || [], fro: k.fro, biom: k.biom, urban: !!k.urban, namn: [namnPa(k.a), namnPa(k.b)], arme: KRIG_ARME });
      return o;
    };
    if (ren(d.namn) && ren(d.namn) !== jag.namn) { this.sql.exec('UPDATE spelare SET namn = ? WHERE vid = ?', ren(d.namn), vid); jag.namn = ren(d.namn); }
    if (vag === '/krig/utmana') {
      const med = String(d.med || '');
      if (!this.rad('SELECT 1 AS j FROM van WHERE a = ? AND b = ?', vid, med)) return svar({ ok: false, fel: 'inte vänner' }, 404);
      const finns = this.rad("SELECT id FROM krig WHERE status = 'pagar' AND ((a = ? AND b = ?) OR (a = ? AND b = ?))", vid, med, med, vid);
      if (finns) return svar({ ok: false, fel: 'pågår redan', id: finns.id }, 409);
      const antal = (x) => this.rad("SELECT COUNT(*) AS n FROM krig WHERE status = 'pagar' AND (a = ? OR b = ?)", x, x).n;
      if (antal(vid) >= MAX_KRIG) return svar({ ok: false, fel: 'för många krig' }, 429);
      if (antal(med) >= MAX_KRIG) return svar({ ok: false, fel: 'vännen har för många krig' }, 429);
      const id = hex(crypto.getRandomValues(new Uint8Array(6))), slump = crypto.getRandomValues(new Uint32Array(3));
      // slagfältet: frö, biom och ibland en storstad (som battleUrban i main.js, ungefär var fjärde strid)
      this.sql.exec("INSERT INTO krig (id, a, b, tur, nr, lage, fore, drag, fro, biom, urban, status, vinnare, hur, t0, t) VALUES (?, ?, ?, 0, 0, NULL, NULL, NULL, ?, ?, ?, 'pagar', NULL, NULL, ?, ?)",
        id, vid, med, 1 + (slump[0] % 2147483646), KRIG_BIOM[slump[1] % KRIG_BIOM.length], slump[2] % 4 === 0 ? 1 : 0, nu, nu);
      const p = await pusha(med, id, 'utmana', (jag.namn || '?').toUpperCase());
      return svar({ ok: true, krig: ut(this.rad('SELECT * FROM krig WHERE id = ?', id), true), push: p });
    }
    if (vag === '/krig/mina') {
      const l = this.rader("SELECT * FROM krig WHERE a = ? OR b = ? ORDER BY (status = 'pagar') DESC, t DESC LIMIT 30", vid, vid).map((k) => ut(k, false));
      l.sort((x, y) => (y.status === 'pagar') - (x.status === 'pagar') || y.min - x.min || y.t - x.t);
      return svar({ ok: true, krig: l, max: MAX_KRIG });
    }
    const id = String(d.id || '');
    const k = KRIG_ID.test(id) ? this.rad('SELECT * FROM krig WHERE id = ?', id) : null;
    if (!k || (k.a !== vid && k.b !== vid)) return svar({ ok: false, fel: 'okänt krig' }, 404);
    const sida = k.a === vid ? 0 : 1, mot = sida === 0 ? k.b : k.a, jagN = (jag.namn || '?').toUpperCase();
    if (vag === '/krig/hamta') return svar({ ok: true, krig: ut(k, true) });
    if (k.status !== 'pagar') return svar({ ok: false, fel: 'kriget är slut', krig: ut(k, false) }, 409);
    if (vag === '/krig/ge-upp') {
      this.sql.exec("UPDATE krig SET status = 'slut', vinnare = ?, hur = 'gav', t = ? WHERE id = ?", 1 - sida, nu, id);
      const p = await pusha(mot, id, 'gav', jagN);
      return svar({ ok: true, krig: ut(this.rad('SELECT * FROM krig WHERE id = ?', id), false), push: p });
    }
    if (vag === '/krig/tur') {
      if (k.tur !== sida) return svar({ ok: false, fel: 'inte din tur', krig: ut(k, false) }, 409);
      if (+d.nr !== k.nr) return svar({ ok: false, fel: 'fel tur', krig: ut(k, false) }, 409);
      const lage = krigLage(d.lage), fore = json(k.lage) || krigStart();
      if (!lage) return svar({ ok: false, fel: 'fel läge' }, 400);
      if (!krigFoljer(fore, lage)) return svar({ ok: false, fel: 'läget följer inte' }, 400);
      const lageS = JSON.stringify(lage), dragS = JSON.stringify(krigDrag(d.drag));
      if (lageS.length > KRIG_MAX || dragS.length > DRAG_MAX) return svar({ ok: false, fel: 'för stort' }, 413);
      const nr = k.nr + 1, s = krigSidor(lage);
      // slut: en sida har inga förband kvar, eller 60 turer (BattleA: 30 rundor) – då vinner den starkaste (anfallaren vid lika)
      let vinnare = null, hur = null;
      if (!s[0].n || !s[1].n) { vinnare = s[0].n ? 0 : 1; hur = 'vann'; }
      else if (nr >= KRIG_TURER) { vinnare = s[0].w >= s[1].w ? 0 : 1; hur = 'tid'; }
      this.sql.exec('UPDATE krig SET tur = ?, nr = ?, fore = lage, lage = ?, drag = ?, status = ?, vinnare = ?, hur = ?, t = ? WHERE id = ?',
        1 - sida, nr, lageS, dragS, hur ? 'slut' : 'pagar', vinnare, hur, nu, id);
      const p = hur ? await pusha(mot, id, vinnare === sida ? 'forlorade' : 'vann', jagN) : await pusha(mot, id, 'tur', jagN, nr + 1);
      return svar({ ok: true, krig: ut(this.rad('SELECT * FROM krig WHERE id = ?', id), false), push: p });
    }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  }

  // ---------- MOLNSPARNINGEN (s7) ----------
  // telefonerna som hör ihop med vid: länkade med molnkoden, eller med samma Apple-köp (kopvid och Egen servers kop)
  lankade(vid) {
    const ut = new Set(this.rader('SELECT b FROM molnlank WHERE a = ?', vid).map((x) => x.b));
    const otid = `SELECT otid FROM kopvid WHERE vid = ?1 UNION SELECT otid FROM kop WHERE vid = ?1 AND otid NOT LIKE 'admin:%'`;
    for (const x of this.rader(`SELECT vid FROM kopvid WHERE otid IN (${otid}) UNION SELECT vid FROM kop WHERE otid IN (${otid})`, vid)) ut.add(x.vid);
    ut.delete(vid);
    return ut;
  }
  glomMoln(v) {
    this.sql.exec('DELETE FROM mdata WHERE nyckel >= ? AND nyckel < ?', v + ':', v + ';');   // (alla nycklar "vid:…")
    this.sql.exec('DELETE FROM moln WHERE vid = ?', v); this.sql.exec('DELETE FROM molnlank WHERE a = ? OR b = ?', v, v);
    this.sql.exec('DELETE FROM kopvid WHERE vid = ?', v); this.sql.exec('DELETE FROM liga WHERE vid = ?', v); this.sql.exec('DELETE FROM ligapris WHERE vid = ?', v);
  }
  async moln(vag, d, jag, nu) {
    const vid = jag.vid;
    // det menyn visar om partiet (saves.js saveMeta) – städat, inga fria fält
    const metaRen = (m) => {
      const o = m && typeof m === 'object' ? m : {}, tal = (x, hi) => (Number.isFinite(+x) ? Math.max(0, Math.min(hi, Math.round(+x))) : 0);
      return { name: ren(o.name, 32), country: ren(o.country, 32), a2: /^[a-z]{2}$/i.test(o.a2 || '') ? String(o.a2).toLowerCase() : '',
        color: /^#[0-9a-f]{3,8}$/i.test(o.color || '') ? o.color : '', home: /^\d{1,3}$/.test(String(o.home ?? '')) ? String(o.home) : '',
        day: tal(o.day, 1e7), countries: tal(o.countries, 1000), ideo: ren(o.ideo, 40), leader: ren(o.leader, 32),
        version: ren(o.version, 16), at: tal(o.at, 1e14), created: tal(o.created, 1e14), money: tal(o.money, 1e12), size: tal(o.size, 1e9) };
    };
    if (vag === '/moln/spara') {
      const id = String(d.id || ''), del = Math.floor(+d.del), delar = Math.floor(+d.delar), data = String(d.data || '');
      if (!SPARID.test(id)) return svar({ ok: false, fel: 'fel id' }, 400);
      if (!(del >= 0 && delar >= 1 && delar <= MOLN_DELAR && del < delar) || data.length > DEL_MAX || !/^[A-Za-z0-9+/=]*$/.test(data)) return svar({ ok: false, fel: 'fel del' }, 400);
      const ny = `${vid}:${id}:ny`;
      if (del === 0) this.sql.exec('DELETE FROM mdata WHERE nyckel = ?', ny);   // (en avbruten uppladdning glöms)
      this.sql.exec('INSERT OR REPLACE INTO mdata (nyckel, del, data) VALUES (?, ?, ?)', ny, del, data);
      if (del < delar - 1) return svar({ ok: true, klar: false });
      const n = this.rad('SELECT COUNT(*) AS n FROM mdata WHERE nyckel = ?', ny).n;
      if (n !== delar) { this.sql.exec('DELETE FROM mdata WHERE nyckel = ?', ny); return svar({ ok: false, fel: 'delar saknas' }, 409); }
      // högst MAX_MOLN partier: ett nytt parti tar platsen från det som sparades längst sedan
      if (!this.rad('SELECT 1 AS j FROM moln WHERE vid = ? AND id = ?', vid, id)) {
        for (const x of this.rader('SELECT id FROM moln WHERE vid = ? ORDER BY t DESC LIMIT -1 OFFSET ?', vid, MAX_MOLN - 1)) {
          this.sql.exec('DELETE FROM mdata WHERE nyckel = ?', `${vid}:${x.id}`); this.sql.exec('DELETE FROM moln WHERE vid = ? AND id = ?', vid, x.id);
        }
      }
      const k = `${vid}:${id}`;
      this.sql.exec('DELETE FROM mdata WHERE nyckel = ?', k);
      this.sql.exec('UPDATE mdata SET nyckel = ? WHERE nyckel = ?', k, ny);
      const storlek = this.rad('SELECT COALESCE(SUM(LENGTH(data)), 0) AS n FROM mdata WHERE nyckel = ?', k).n;
      this.sql.exec('INSERT OR REPLACE INTO moln (vid, id, meta, delar, storlek, t) VALUES (?, ?, ?, ?, ?, ?)', vid, id, JSON.stringify(metaRen(d.meta)), delar, storlek, nu);
      return svar({ ok: true, klar: true, t: nu });
    }
    if (vag === '/moln/lista') {
      const alla = [vid, ...this.lankade(vid)];
      const partier = [];
      for (const v of alla) {
        for (const x of this.rader('SELECT id, meta, storlek, t FROM moln WHERE vid = ? ORDER BY t DESC', v)) {
          partier.push({ agare: v, id: x.id, meta: JSON.parse(x.meta || '{}'), storlek: x.storlek || 0, t: x.t || 0, egen: v === vid });
        }
      }
      partier.sort((a, b) => b.t - a.t);
      return svar({ ok: true, partier: partier.slice(0, 30), max: MAX_MOLN, lankade: alla.length - 1 });
    }
    if (vag === '/moln/hamta') {
      const agare = d.agare ? String(d.agare).toLowerCase() : vid, id = String(d.id || '');
      if (agare !== vid && !this.lankade(vid).has(agare)) return svar({ ok: false, fel: 'inte din' }, 403);
      const p = this.rad('SELECT * FROM moln WHERE vid = ? AND id = ?', agare, id);
      if (!p) return svar({ ok: false, fel: 'finns inte' }, 404);
      const del = Math.max(0, Math.floor(+d.del || 0));
      const r = this.rad('SELECT data FROM mdata WHERE nyckel = ? AND del = ?', `${agare}:${id}`, del);
      return svar({ ok: true, delar: p.delar || 0, del, data: r?.data || '', meta: JSON.parse(p.meta || '{}'), t: p.t || 0 });
    }
    if (vag === '/moln/ta-bort') {
      const id = String(d.id || '');
      for (const k of [`${vid}:${id}`, `${vid}:${id}:ny`]) this.sql.exec('DELETE FROM mdata WHERE nyckel = ?', k);
      this.sql.exec('DELETE FROM moln WHERE vid = ? AND id = ?', vid, id);
      return svar({ ok: true });
    }
    if (vag === '/moln/kod') {
      if (jag.mk) return svar({ ok: true, kod: jag.mk });
      for (let i = 0; i < 20; i++) {
        const k = nyVankod() + nyVankod().slice(0, 2);
        if (this.rad('SELECT 1 AS j FROM spelare WHERE mk = ?', k)) continue;
        this.sql.exec('UPDATE spelare SET mk = ? WHERE vid = ?', k, vid);
        return svar({ ok: true, kod: k });
      }
      return svar({ ok: false, fel: 'ingen ledig kod' }, 503);
    }
    if (vag === '/moln/koppla') {
      // molnkoden från den andra telefonen: högst MAX_FORSOK fel per timme (samma spärr som vänkoden)
      const kod = tvatta(d.kod);
      if ((this.rad('SELECT COUNT(*) AS n FROM forsok WHERE vid = ? AND t > ?', vid, nu - 3600e3)?.n || 0) >= MAX_FORSOK) return svar({ ok: false, fel: 'för många försök' }, 429);
      const hit = MOLNKOD.test(kod) ? this.rad('SELECT vid FROM spelare WHERE mk = ?', kod) : null;
      if (!hit) { this.sql.exec('INSERT INTO forsok (vid, t) VALUES (?, ?)', vid, nu); return svar({ ok: false, fel: 'okänd kod' }, 404); }
      if (hit.vid === vid) return svar({ ok: false, fel: 'din egen kod' }, 400);
      this.sql.exec('INSERT OR IGNORE INTO molnlank (a, b, t) VALUES (?, ?, ?)', vid, hit.vid, nu);
      this.sql.exec('INSERT OR IGNORE INTO molnlank (a, b, t) VALUES (?, ?, ?)', hit.vid, vid, nu);
      return svar({ ok: true, partier: this.rad('SELECT COUNT(*) AS n FROM moln WHERE vid = ?', hit.vid).n });
    }
    if (vag === '/moln/kop') {
      // Apples kvitton (ÅTERSTÄLL KÖP och den tysta kollen vid start): samma köp på två telefoner = samma spelare
      const lista = (Array.isArray(d.jws) ? d.jws : [d.jws]).filter((x) => typeof x === 'string').slice(0, 20);
      let n = 0;
      for (const jws of lista) {
        const r = await kontrollera(jws);
        const k = r.ok ? r.kop || {} : null;
        if (!k || k.bundleId !== BUNDLE || !String(k.productId || '').startsWith(BUNDLE + '.') || k.revocationDate) continue;
        const otid = String(k.originalTransactionId || k.transactionId || '');
        if (!otid) continue;
        this.sql.exec('INSERT OR IGNORE INTO kopvid (otid, vid, t) VALUES (?, ?, ?)', otid, vid, nu);
        n++;
      }
      return svar({ ok: true, kopplade: n, lankade: this.lankade(vid).size });
    }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  }

  // ---------- VECKOLIGAN (s5) ----------
  // ligan för en spelare en vecka: alla veckans spelare sorterade (poäng, sedan den som kom dit först) och delade i
  // lika stora grupper om ~LIGA_STORLEK. Liga 1 är den bästa.
  ligaAv(vecka, vid) {
    const rader = this.rader('SELECT vid, poang, lander, rik, namn, a2 FROM liga WHERE vecka = ? ORDER BY poang DESC, t ASC', vecka);
    const N = rader.length, i = rader.findIndex((x) => x.vid === vid);
    if (i < 0) return null;
    const G = Math.max(1, Math.round(N / LIGA_STORLEK)), grupp = (j) => Math.floor((j * G) / N), g = grupp(i);
    const lista = rader.filter((_, j) => grupp(j) === g).map((x, k) => ({ plats: k + 1, namn: x.namn || '', a2: x.a2 || '', lander: x.lander || 0, rik: x.rik || 0, poang: x.poang || 0, jag: x.vid === vid }));
    return { nr: g + 1, av: G, plats: lista.findIndex((x) => x.jag) + 1, lista, deltagare: N };
  }
  async liga(vag, d, jag, nu) {
    const vid = jag.vid, v = veckaAv(nu);
    if (vag === '/liga/poang') {
      const l = Math.max(0, Math.min(300, Math.floor(+d.lander || 0))), r = Math.max(0, Math.min(1e6, Math.floor(+d.rik || 0)));
      const p = ligaPoang(l, r), namn = ren(d.namn) || jag.namn || null, a2 = /^[a-z]{2}$/i.test(d.a2 || '') ? String(d.a2).toLowerCase() : null;
      const gammal = this.rad('SELECT poang FROM liga WHERE vecka = ? AND vid = ?', v, vid);
      if (!gammal) this.sql.exec('INSERT INTO liga (vecka, vid, poang, lander, rik, namn, a2, t) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', v, vid, p, l, r, namn, a2, nu);
      else if (p > gammal.poang) this.sql.exec('UPDATE liga SET poang = ?, lander = ?, rik = ?, namn = COALESCE(?, namn), a2 = COALESCE(?, a2), t = ? WHERE vecka = ? AND vid = ?', p, l, r, namn, a2, nu, v, vid);
      else this.sql.exec('UPDATE liga SET namn = COALESCE(?, namn), a2 = COALESCE(?, a2) WHERE vecka = ? AND vid = ?', namn, a2, v, vid);
      if (Math.random() < 0.02) { this.sql.exec('DELETE FROM liga WHERE vecka < ?', v - 5); this.sql.exec('DELETE FROM ligapris WHERE vecka < ?', v - 5); }
      return svar({ ok: true, vecka: v, poang: Math.max(p, gammal?.poang || 0) });
    }
    if (vag === '/liga') {
      const nuL = this.ligaAv(v, vid), f = this.ligaAv(v - 1, vid);
      const forra = f ? { vecka: v - 1, nr: f.nr, av: f.av, plats: f.plats, poang: f.lista[f.plats - 1]?.poang || 0, pris: f.plats <= LIGA_PRIS,
        hamtad: !!this.rad('SELECT 1 AS j FROM ligapris WHERE vecka = ? AND vid = ?', v - 1, vid) } : null;
      return svar({ ok: true, vecka: v, kvar: veckaSlut(v) - nu, liga: nuL ? { nr: nuL.nr, av: nuL.av } : null, plats: nuL?.plats || 0,
        lista: nuL?.lista || [], deltagare: nuL?.deltagare || this.rad('SELECT COUNT(*) AS n FROM liga WHERE vecka = ?', v).n, storlek: LIGA_STORLEK, pris: LIGA_PRIS, forra });
    }
    if (vag === '/liga/pris') {
      const vk = Math.floor(+d.vecka);
      if (!(vk < v && vk >= v - 4)) return svar({ ok: false, fel: 'fel vecka' }, 400);
      const f = this.ligaAv(vk, vid);
      if (!f || f.plats > LIGA_PRIS) return svar({ ok: false, fel: 'ingen belöning' }, 404);
      if (this.rad('SELECT 1 AS j FROM ligapris WHERE vecka = ? AND vid = ?', vk, vid)) return svar({ ok: false, fel: 'redan hämtad', plats: f.plats }, 409);
      this.sql.exec('INSERT INTO ligapris (vecka, vid, plats, t) VALUES (?, ?, ?, ?)', vk, vid, f.plats, nu);
      return svar({ ok: true, vecka: vk, plats: f.plats, nr: f.nr, av: f.av });
    }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  }

  // Kvällens krig för en tidszon: när den börjar, hur många som sagt att de kommer, om jag har sagt det, och världen om den är öppen
  async kvallLage(nu, tz, ja) {
    const k = kvallTid(nu, tz);
    const kommer = this.rad('SELECT COUNT(*) AS n FROM kvall WHERE dag = ? AND tz = ?', k.dag, tz)?.n || 0;
    const w = this.rad('SELECT kod, spelare, max FROM varld WHERE kvall = ? AND t > ?', `${k.dag}:${tz}`, nu - LEVER_MS);
    return { dag: k.dag, pagar: k.pagar, kvar: k.kvar, kommer, paminn: !!(ja && this.rad('SELECT 1 AS j FROM kvall WHERE vid = ? AND dag = ?', ja.vid, k.dag)),
      kod: w?.kod || '', spelare: w?.spelare || 0, max: w?.max || 0 };
  }
  // väckarklockan: var 4:e minut så länge någon väntar på en påminnelse (sätts av /kvall/paminn)
  async alarm() {
    const nu = Date.now();
    await this.kvallPush(nu);
    if (this.rad('SELECT COUNT(*) AS n FROM kvall WHERE skickad = 0')?.n) await this.ctx.storage.setAlarm(nu + 4 * 60000);
  }
  // påminnelsen till dem vars klocka är 19:54–20:30
  async kvallPush(nu) {
    const lista = this.rader('SELECT k.vid, k.dag, k.tz, s.token, s.lang FROM kvall k JOIN spelare s ON s.vid = k.vid WHERE k.skickad = 0 AND s.token IS NOT NULL');
    let n = 0;
    for (const x of lista) {
      const k = kvallTid(nu, x.tz);
      if (k.dag !== x.dag || k.min < KV_START - 6 || k.min >= KV_START + 30) continue;
      const kommer = this.rad('SELECT COUNT(*) AS n FROM kvall WHERE dag = ? AND tz = ?', x.dag, x.tz)?.n || 1;
      const [ti, bo] = pa(KVALL, x.lang);
      this.sql.exec('UPDATE kvall SET skickad = 1 WHERE vid = ? AND dag = ?', x.vid, x.dag);
      const r = await skickaPush(this.env, x.token, ti, bo.replace('{n}', kommer), { kvall: x.dag }).catch(() => ({ status: -1 }));
      if (r.status === 410 || /BadDeviceToken|Unregistered|DeviceTokenNotForTopic/.test(r.reason || '')) this.sql.exec('UPDATE spelare SET token = NULL WHERE vid = ?', x.vid);
      n++;
    }
    this.sql.exec('DELETE FROM kvall WHERE t < ?', nu - 3 * 864e5);
    return n;
  }

  stada(nu) {
    this.sql.exec('DELETE FROM varld WHERE t < ?', nu - 3600e3);
    this.sql.exec('DELETE FROM online WHERE t < ?', nu - 864e5);
    const gamla = this.rader('SELECT vid FROM spelare WHERE t < ?', nu - GLOM_MS).map((x) => x.vid);
    for (const v of gamla) { this.sql.exec('DELETE FROM van WHERE a = ? OR b = ?', v, v); this.sql.exec('DELETE FROM krig WHERE a = ? OR b = ?', v, v); this.glomMoln(v); this.sql.exec('DELETE FROM spelare WHERE vid = ?', v); }
    // kompiskrigen: avgjorda krig syns i 30 dagar, krig där ingen dragit på 90 dagar glöms
    this.sql.exec("DELETE FROM krig WHERE (status = 'slut' AND t < ?) OR t < ?", nu - 30 * 864e5, nu - 90 * 864e5);
    this.sql.exec('DELETE FROM vantat WHERE t < ?', nu - 864e5);
    this.sql.exec('DELETE FROM forsok WHERE t < ?', nu - 3600e3);
  }
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (req.method !== 'GET' && req.method !== 'POST') return svar({ ok: false }, 405);
    const url = new URL(req.url);
    if (req.method === 'GET' && url.pathname !== '/') return svar({ ok: false, fel: 'okänd adress' }, 404);
    const admin = url.pathname.startsWith('/admin/');
    // (sparfilen till Egen server och molnsparningen kommer i delar om högst 1,9 MB; Apples kvitto är ~5 kB, /moln/kop tar 20)
    const tak = admin ? 32768 : url.pathname === '/server/spara' || url.pathname === '/moln/spara' ? SPARA_MAX : url.pathname === '/kop/aktivera' ? 32768 : url.pathname === '/moln/kop' ? 200000 : url.pathname === '/krig/tur' ? KRIG_TAK : 4096;
    if (req.method === 'POST' && Number(req.headers.get('content-length') || 0) > tak) return svar({ ok: false, fel: 'för stort' }, 413);
    if (admin && (!env.ADMIN || req.headers.get('x-admin') !== env.ADMIN)) return svar({ ok: false }, 403);
    if (url.pathname.startsWith('/intern/')) return svar({ ok: false, fel: 'okänd adress' }, 404);
    return env.VANNER.get(env.VANNER.idFromName('alla')).fetch(req);
  },
};
