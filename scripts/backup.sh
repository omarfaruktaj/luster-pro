#!/bin/bash
# Database backup script — run via cron or CI.
# Backs up the SQLite database with timestamp, retains last 30 days.
set -e

DB_PATH="${DATABASE_URL:-file:/home/z/my-project/db/custom.db}"
DB_FILE="${DB_PATH#file:}"
BACKUP_DIR="${BACKUP_DIR:-/home/z/my-project/db/backups}"
RETENTION_DAYS=30

mkdir -p "$BACKUP_DIR"

TS=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/lustre_backup_$TS.db"

# SQLite online backup (safe while DB is in use)
sqlite3 "$DB_FILE" ".backup '$BACKUP_FILE'" 2>/dev/null || cp "$DB_FILE" "$BACKUP_FILE"

# Compress
gzip "$BACKUP_FILE"

echo "Backup created: $BACKUP_FILE.gz"

# Prune old backups
find "$BACKUP_DIR" -name "lustre_backup_*.db.gz" -mtime +$RETENTION_DAYS -delete
echo "Pruned backups older than $RETENTION_DAYS days"

# Optional: upload to cloud storage
if [ -n "$S3_BUCKET" ]; then
  aws s3 cp "$BACKUP_FILE.gz" "s3://$S3_BUCKET/backups/" && echo "Uploaded to S3"
fi
