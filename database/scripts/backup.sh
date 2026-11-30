#!/usr/bin/env bash
# Sao lưu MongoDB -> database/backups/<timestamp>.gz   (cần mongodump)
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${MONGO_URI:-}" ] && [ -f ../api/.env ]; then export $(grep -E '^MONGO_URI=' ../api/.env | xargs); fi
MONGO_URI="${MONGO_URI:-mongodb://localhost:27017/khutinhdien}"
mkdir -p backups
OUT="backups/$(date +%Y%m%d-%H%M%S).gz"
mongodump --uri="$MONGO_URI" --archive="$OUT" --gzip
echo "Backup: $OUT"
