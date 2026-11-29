#!/usr/bin/env bash
# One backup run: pg_dump (custom format) -> S3-compatible storage, then prune by retention.
# Env: PGHOST PGUSER PGPASSWORD PGDATABASE, BACKUP_S3_BUCKET, BACKUP_S3_ENDPOINT (optional),
#      BACKUP_PREFIX (default bibi/db), BACKUP_RETENTION_DAYS (default 30),
#      BACKUP_LOCAL_DIR (if set, write there instead of uploading; used by the restore test).
# Optional second database, Umami's own (docs/specs/analytics.md): when UMAMI_PGHOST is set, the same
#      steps also run for it with UMAMI_PGUSER, UMAMI_PGPASSWORD and UMAMI_PGDATABASE, into
#      BACKUP_UMAMI_PREFIX (default bibi/umami) as umami-<stamp>.dump.
set -euo pipefail

retention="${BACKUP_RETENTION_DAYS:-30}"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"

s3() { aws ${BACKUP_S3_ENDPOINT:+--endpoint-url "$BACKUP_S3_ENDPOINT"} s3 "$@"; }

# Dumps the database the PG* variables name. $1 = file label, $2 = bucket prefix.
run_backup() {
  local label="$1" prefix="$2"
  local file="${label}-${stamp}.dump"
  local tmp
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' RETURN

  pg_dump --format=custom --no-owner --file="$tmp/$file"
  pg_restore --list "$tmp/$file" >/dev/null # fail early on a corrupt dump

  if [ -n "${BACKUP_LOCAL_DIR:-}" ]; then
    mkdir -p "$BACKUP_LOCAL_DIR"
    cp "$tmp/$file" "$BACKUP_LOCAL_DIR/$file"
    echo "backup.done file=$file target=local"
    return 0
  fi

  s3 cp "$tmp/$file" "s3://${BACKUP_S3_BUCKET:?set BACKUP_S3_BUCKET}/$prefix/$file" --only-show-errors
  echo "backup.done file=$file target=s3"

  local cutoff
  cutoff="$(date -u -d "-${retention} days" +%Y%m%d 2>/dev/null || true)"
  [ -n "$cutoff" ] || return 0
  s3 ls "s3://$BACKUP_S3_BUCKET/$prefix/" | awk '{print $4}' | while read -r name; do
    local day="${name#"${label}"-}"
    day="${day%%T*}"
    if [[ "$day" =~ ^[0-9]{8}$ ]] && [ "$day" -lt "$cutoff" ]; then
      s3 rm "s3://$BACKUP_S3_BUCKET/$prefix/$name" --only-show-errors
      echo "backup.pruned file=$name"
    fi
  done
}

run_backup bibi "${BACKUP_PREFIX:-bibi/db}"

if [ -n "${UMAMI_PGHOST:-}" ]; then
  PGHOST="$UMAMI_PGHOST" PGUSER="${UMAMI_PGUSER:?set UMAMI_PGUSER}" \
    PGPASSWORD="${UMAMI_PGPASSWORD:?set UMAMI_PGPASSWORD}" \
    PGDATABASE="${UMAMI_PGDATABASE:?set UMAMI_PGDATABASE}" \
    run_backup umami "${BACKUP_UMAMI_PREFIX:-bibi/umami}"
fi
