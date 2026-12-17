#!/usr/bin/env bash
# Vakt: skickar in Imperium 1.6.2 (bygge 30 = vänkoden + ljudet på iPhone + guiden, AFTER_APPROVAL; `bygge` tar senaste VALID och vakten
# kräver att det är bygge 30 – aldrig 29) så fort 1.6.1 är godkänd. Ett koll-anrop var 30:e minut.
# Slutar när 1.6.2 är inskickad, när 1.6.1 avvisas eller efter 5 dygn. Loggar i tools/out/vakt162.log (git-ignorerad).
cd /d/GamesProjects/imperium || exit 1
mkdir -p "$(dirname "$0")/out"; LOGG="$(dirname "$0")/out/vakt162.log"
logg() { echo "$(date '+%m-%d %H:%M') $*" | tee -a "$LOGG"; }
forra=''
for varv in $(seq 1 240); do
  lage=$(timeout 300 node app/tools/asc-app.mjs koll 2>&1 | grep -m1 -E '^\s*version 1\.6\.1 ' | awk '{print $3}')
  [ "$lage" != "$forra" ] && logg "1.6.1: ${lage:-okänt}"
  forra=$lage
  case "$lage" in
    READY_FOR_SALE|PENDING_DEVELOPER_RELEASE|PROCESSING_FOR_APP_STORE|PENDING_APPLE_RELEASE)
      if timeout 300 node app/tools/asc-app.mjs ny-version --direkt >>"$LOGG" 2>&1; then
        timeout 300 node app/tools/asc-app.mjs version >>"$LOGG" 2>&1 && \
        timeout 300 node app/tools/asc-app.mjs bygge 2>&1 | tee -a "$LOGG" | grep -q '✓ bygge 30 ' && \
        { timeout 300 node app/tools/asc-gamecenter.mjs koppla 1.6.2 >>"$LOGG" 2>&1; true; } && \
        timeout 400 node app/tools/asc-app.mjs skicka >>"$LOGG" 2>&1 && { logg "KLART: 1.6.2 inskickad"; tail -4 "$LOGG"; exit 0; }
        logg "FEL: 1.6.2 skapad men inskicket misslyckades – se loggen"; tail -15 "$LOGG"; exit 2
      fi
      logg "1.6.2 kunde inte skapas än (försöker igen)" ;;
    *REJECTED*) logg "STOPP: 1.6.1 $lage – 1.6.2 skickas inte"; exit 3 ;;
  esac
  sleep 1800
done
logg "STOPP: 5 dygn utan godkännande"; exit 4
