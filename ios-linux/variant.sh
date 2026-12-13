# Imperium i WSL-bygget (kopia av mobilfabriken/ios-linux, 2026-12-13). Bara en variant: imperium.
#   . ios-linux/variant.sh [imperium]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
VARIANT=${1:-imperium}
case "$VARIANT" in
  imperium) APPNAMN=Imperium; BUNDLE=io.eightbitcat.imperium; APPID=6840295031; NAMN="Imperium"; SCHEMA=imperium ;;
  *) echo "okänd variant «$VARIANT» (imperium)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
