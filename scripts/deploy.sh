#!/usr/bin/env bash
set -euo pipefail
ROOT=/srv/library
REL="$ROOT/releases/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$REL"
git clone --depth 1 "${REPO_URL:?set REPO_URL}" "$REL"
ln -sfn "$ROOT/shared/.env" "$REL/backend/.env"
(cd "$REL/backend" && npm ci && npx prisma generate && npx prisma migrate deploy && npm run build)
(cd "$REL/frontend" && npm ci && npm run build)
ln -sfn "$REL" "$ROOT/current"   # the swap
pm2 startOrReload "$ROOT/current/ecosystem.config.js" --update-env
echo "deployed $REL"