#!/usr/bin/env bash
set -euo pipefail

log() { echo "[backup] $*"; }

CONTAINER="${PG_CONTAINER:-library-pg}"
DB="${1:-library}"
OUT="backups/${DB}-$(date +%Y%m%d-%H%M%S).sql"

docker inspect "$CONTAINER" > /dev/null 2>&1 || { log "container $CONTAINER not found"; exit 1; }
mkdir -p backups
log "dumping $DB to $OUT"
docker exec "$CONTAINER" pg_dump -U postgres "$DB" > "$OUT"
[ -s "$OUT" ] || { log "dump is empty"; exit 1; }
log "done ($(wc -c < "$OUT") bytes)"
