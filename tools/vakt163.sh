#!/usr/bin/env bash
# Vakt: skickar in Imperium 1.6.3 (lobbyn + köpmätningen, AFTER_APPROVAL) så fort 1.6.2 är godkänd. Apple svarar 409 på
# en ny version medan 1.6.2 väntar på granskning. `bygge` tar senaste VALID, och vakten kräver att det är bygget som anges
# (aldrig ett äldre). Ett koll-anrop var 30:e minut. Slutar när 1.6.3 är inskickad, när 1.6.2 avvisas eller efter 5 dygn.
#   bash tools/vakt163.sh <byggnummer>        loggar i tools/out/vakt163.log (git-ignorerad)
BYGGE="${1:?byggnumret för 1.6.3}"
cd /c/GamesProjects/imperium || exit 1
mkdir -p tools/out; LOGG="tools/out/vakt163.log"
logg() { echo "$(date '+%m-%d %H:%M') $*" | tee -a "$LOGG"; }
forra=''
for varv in $(seq 1 240); do
  lage=$(timeout 300 node app/tools/asc-app.mjs koll 2>&1 | grep -m1 -E '^\s*version 1\.6\.2 ' | awk '{print $3}')
  [ "$lage" != "$forra" ] && logg "1.6.2: ${lage:-okänt}"
  forra=$lage
  case "$lage" in
    READY_FOR_SALE|PENDING_DEVELOPER_RELEASE|PROCESSING_FOR_APP_STORE|PENDING_APPLE_RELEASE)
      if timeout 300 node app/tools/asc-app.mjs ny-version --direkt >>"$LOGG" 2>&1; then
        timeout 300 node app/tools/asc-app.mjs version >>"$LOGG" 2>&1 && \
        timeout 300 node app/tools/asc-app.mjs bygge 2>&1 | tee -a "$LOGG" | grep -q "✓ bygge ${BYGGE} " && \
        { timeout 300 node app/tools/asc-gamecenter.mjs koppla 1.6.3 >>"$LOGG" 2>&1; true; } && \
        timeout 400 node app/tools/asc-app.mjs skicka >>"$LOGG" 2>&1 && {
          logg "KLART: 1.6.3 bygge ${BYGGE} inskickad"; tail -4 "$LOGG"
          node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app Imperium --typ inskick --text "1.6.3 (lobbyn) inskickad till Apple – bygge ${BYGGE}, släpps när den är godkänd" >/dev/null 2>&1
          exit 0; }
        logg "FEL: 1.6.3 skapad men inskicket misslyckades – se loggen"; tail -15 "$LOGG"; exit 2
      fi
      logg "1.6.3 kunde inte skapas än (försöker igen)" ;;
    *REJECTED*) logg "STOPP: 1.6.2 $lage – 1.6.3 skickas inte"; exit 3 ;;
  esac
  sleep 1800
done
logg "STOPP: 5 dygn utan godkännande"; exit 4
