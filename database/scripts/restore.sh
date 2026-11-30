#!/usr/bin/env bash
# Khôi phục: ./scripts/restore.sh backups/xxx.gz   (cần mongorestore; ghi đè dữ liệu hiện có)
set -euo pipefail
cd "$(dirname "$0")/.."
FILE="${1:?Usage: restore.sh <file.gz>}"
if [ -z "${MONGO_URI:-}" ] && [ -f ../api/.env ]; then export $(grep -E '^MONGO_URI=' ../api/.env | xargs); fi
MONGO_URI="${MONGO_URI:-mongodb://localhost:27017/khutinhdien}"
mongorestore --uri="$MONGO_URI" --archive="$FILE" --gzip --drop
echo "Restored from $FILE"
