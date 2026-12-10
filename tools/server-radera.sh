#!/usr/bin/env bash
# Raderar en spelare ur vänservern direkt (någon har mejlat sitt vän-id, se integritet.html).
#   bash tools/server-radera.sh <vän-id, 16 hex>
set -euo pipefail
VID="$(echo "${1:-}" | tr 'A-F' 'a-f')"
[[ "$VID" =~ ^[0-9a-f]{16}$ ]] || { echo "ge vän-id:t (16 tecken 0-9a-f)"; exit 1; }
curl -s -X POST https://imperium.8bitcat.io/admin/radera -H "content-type: application/json" \
  -H "x-admin: $(tr -d '\r\n ' < /c/Users/palss/.secrets/imperium-admin.txt)" -d "{\"vid\":\"$VID\"}"; echo
