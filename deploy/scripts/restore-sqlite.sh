#!/usr/bin/env bash
# Restauration SQLite AlloKodrone depuis un fichier de backup.
# Usage :
#   sudo ./restore-sqlite.sh /var/backups/allokodrone/allokodrone-YYYYMMDDTHHMMSSZ.db
set -euo pipefail

CONTAINER="${ALLOKO_CONTAINER:-allokodrone-web}"
BACKUP_FILE="${1:-}"

if [[ -z "${BACKUP_FILE}" || ! -f "${BACKUP_FILE}" ]]; then
  echo "Usage: $0 /chemin/vers/allokodrone-XXXX.db" >&2
  exit 1
fi

if ! docker inspect "${CONTAINER}" >/dev/null 2>&1; then
  echo "Conteneur ${CONTAINER} introuvable." >&2
  exit 1
fi

echo "Arrêt du service applicatif…"
docker stop "${CONTAINER}"

echo "Copie du backup dans le volume…"
# Conteneur arrêté : on démarre un helper éphémère sur le même volume
VOLUME="$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/data"}}{{.Name}}{{end}}{{end}}' "${CONTAINER}")"
if [[ -z "${VOLUME}" ]]; then
  echo "Volume /data introuvable sur ${CONTAINER}." >&2
  exit 1
fi

docker run --rm \
  -v "${VOLUME}:/data" \
  -v "${BACKUP_FILE}:/backup.db:ro" \
  python:3.12.8-slim-bookworm \
  bash -lc 'cp /backup.db /data/allokodrone.db && chown 10001:10001 /data/allokodrone.db && chmod 600 /data/allokodrone.db'

echo "Redémarrage…"
docker start "${CONTAINER}"
echo "Restauration OK."
