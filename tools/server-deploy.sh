#!/usr/bin/env bash
# Driftsätter vänservern (server/) på Cloudflare: Worker + Durable Object + egen domän imperium.8bitcat.io.
#   bash tools/server-deploy.sh            # ny kod
#   bash tools/server-deploy.sh --secrets  # första gången: APNS_KEY från Apples .p8 (teamnyckeln)
# Se D:\GamesProjects\SERVER-OCH-NOTISER.md
set -euo pipefail
cd "$(dirname "$0")/../server"
export CLOUDFLARE_API_TOKEN="$(tr -d '\r\n ' < /c/Users/palss/.secrets/cloudflare-workers.txt)"
[ -d node_modules ] || npm install --no-audit --no-fund > /dev/null 2>&1
export CLOUDFLARE_ACCOUNT_ID="$(npx wrangler whoami 2>/dev/null | grep -oE '[0-9a-f]{32}' | head -1)"
npx wrangler deploy 2>&1 | grep -vE "^\s*$" | tail -5
if [ "${1:-}" = "--secrets" ]; then
  tr -d '\r' < /c/Users/palss/Downloads/AuthKey_LSUKCX663J.p8 | npx wrangler secret put APNS_KEY > /dev/null && echo "APNS_KEY satt"
fi
# ADMIN: nyckeln till /admin/radera (skapas första gången, ligger i .secrets)
ADM=/c/Users/palss/.secrets/imperium-admin.txt
if [ "${1:-}" = "--secrets" ] || [ "${1:-}" = "--admin" ]; then
  [ -f "$ADM" ] || node -e "process.stdout.write(require('crypto').randomBytes(24).toString('hex'))" > "$ADM"
  tr -d '\r\n ' < "$ADM" | npx wrangler secret put ADMIN > /dev/null && echo "ADMIN satt"
fi
echo "---"; curl -s https://imperium.8bitcat.io/ || true; echo
