#!/usr/bin/env bash
set -euo pipefail

BACKUP_FILE="${1:?Usage: restore-test.sh <path-to-backup.sql.gz>}"
CONTAINER_NAME="${POSTGRES_CONTAINER:-kseb_postgres}"
DB_USER="${POSTGRES_USER:-kseb_cms}"
TEST_DB="kseb_portal_restore_test"

echo "Creating temporary verification database $TEST_DB..."
docker exec "$CONTAINER_NAME" psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS $TEST_DB;"
docker exec "$CONTAINER_NAME" psql -U "$DB_USER" -d postgres -c "CREATE DATABASE $TEST_DB;"

echo "Restoring backup into $TEST_DB..."
gunzip -c "$BACKUP_FILE" | docker exec -i "$CONTAINER_NAME" psql -U "$DB_USER" -d "$TEST_DB" >/dev/null

echo "Verifying core tables..."
docker exec "$CONTAINER_NAME" psql -U "$DB_USER" -d "$TEST_DB" -c "SELECT count(*) AS announcements FROM announcements; SELECT count(*) AS employees FROM employees;"

echo "Cleaning up temporary database..."
docker exec "$CONTAINER_NAME" psql -U "$DB_USER" -d postgres -c "DROP DATABASE $TEST_DB;"
echo "Restore verification passed."
