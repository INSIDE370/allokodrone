#!/usr/bin/env bash
# Sauvegarde SQLite AlloKodrone (volume Docker) — cron recommandé sur Ubuntu.
# Exemple cron (tous les jours à 03:15) :
#   15 3 * * * root /opt/allokodrone/deploy/scripts/backup-sqlite.sh >> /var/log/allokodrone-backup.log 2>&1
set -euo pipefail

CONTAINER="${ALLOKO_CONTAINER:-allokodrone-web}"
BACKUP_DIR="${ALLOKO_BACKUP_DIR:-/var/backups/allokodrone}"
KEEP_DAYS="${ALLOKO_BACKUP_KEEP_DAYS:-14}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="${BACKUP_DIR}/allokodrone-${STAMP}.db"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

if ! docker inspect "${CONTAINER}" >/dev/null 2>&1; then
  echo "Conteneur ${CONTAINER} introuvable." >&2
  exit 1
fi

docker exec "${CONTAINER}" python - <<'PY'
import sqlite3
from pathlib import Path

src = "/data/allokodrone.db"
dst = "/tmp/allokodrone-backup.db"
Path(dst).unlink(missing_ok=True)
with sqlite3.connect(src) as conn:
    conn.execute("PRAGMA busy_timeout=5000")
    with sqlite3.connect(dst) as backup:
        conn.backup(backup)
print("snapshot-ok")
PY

docker cp "${CONTAINER}:/tmp/allokodrone-backup.db" "${OUT}"
docker exec "${CONTAINER}" rm -f /tmp/allokodrone-backup.db
chmod 600 "${OUT}"

find "${BACKUP_DIR}" -type f -name 'allokodrone-*.db' -mtime "+${KEEP_DAYS}" -delete
echo "Backup OK → ${OUT}"
