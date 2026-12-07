#!/usr/bin/env bash
set -euo pipefail
ROOT=/srv/library
CUR=$(readlink -f "$ROOT/current")
PREV=$(ls -1d "$ROOT"/releases/* | grep -B1 -x "$CUR" | head -1)
[ "$PREV" != "$CUR" ] || { echo "no older release to roll back to"; exit 1; }
ln -sfn "$PREV" "$ROOT/current"
pm2 startOrReload "$ROOT/current/ecosystem.config.js" --update-env
echo "rolled back to $PREV"