#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/kseb-portal}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
CONTAINER_NAME="${POSTGRES_CONTAINER:-kseb_postgres}"
DB_USER="${POSTGRES_USER:-kseb_cms}"
DB_NAME="${POSTGRES_DB:-kseb_portal}"

mkdir -p "$BACKUP_DIR"
STAMP=$(date +%Y%m%d_%H%M%S)
OUT_FILE="$BACKUP_DIR/kseb_portal_${STAMP}.sql.gz"

echo "Starting PostgreSQL backup to $OUT_FILE..."
docker exec "$CONTAINER_NAME" pg_dump -U "$DB_USER" -d "$DB_NAME" --no-owner --clean --if-exists | gzip > "$OUT_FILE"

echo "Verifying archive integrity..."
gzip -t "$OUT_FILE"

echo "Pruning backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "kseb_portal_*.sql.gz" -mtime +"$RETENTION_DAYS" -delete

echo "Backup completed successfully: $OUT_FILE"
