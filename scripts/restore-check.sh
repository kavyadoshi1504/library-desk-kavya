#!/usr/bin/env bash
set -euo pipefail

log() { echo "[restore-check] $*"; }

CONTAINER="${PG_CONTAINER:-library-pg}"
DUMP="${1:?usage: restore-check.sh <dump.sql>}"
SRC=library
COPY=library_restore
TABLES="books members loans loan_events settings users roles permissions role_permissions"

[ -f "$DUMP" ] || { log "no such file: $DUMP"; exit 1; }
sql() { docker exec -i "$CONTAINER" psql -U postgres -v ON_ERROR_STOP=1 -tA "$@"; }

log "recreating $COPY"
docker exec "$CONTAINER" dropdb -U postgres --if-exists "$COPY"
docker exec "$CONTAINER" createdb -U postgres "$COPY"
log "restoring $DUMP"
sql -d "$COPY" < "$DUMP" > /dev/null

fail=0
for t in $TABLES; do
  a=$(sql -d "$SRC" -c "select count(*) from $t")
  b=$(sql -d "$COPY" -c "select count(*) from $t")
  if [ "$a" = "$b" ]; then log "OK    $t: $a rows"; else log "DIFF  $t: $a vs $b"; fail=1; fi
done

docker exec "$CONTAINER" dropdb -U postgres "$COPY"
[ "$fail" -eq 0 ] && log "restore matches the original" || { log "MISMATCH"; exit 1; }
