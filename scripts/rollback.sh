#!/usr/bin/env bash
set -euo pipefail
ROOT=/srv/library
PREV=$(ls -1d "$ROOT"/releases/* | tail -2 | head -1)
ln -sfn "$PREV" "$ROOT/current"
pm2 startOrReload "$ROOT/current/ecosystem.config.js" --update-env
echo "rolled back to $PREV"