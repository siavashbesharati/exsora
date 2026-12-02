#!/usr/bin/env bash
set -euo pipefail
cd "${APP_ROOT:-/var/www/iranexpedia-commerce/site}"
ENV_FILE="${1:-.env}"
LINE=$(grep -a '^DATABASE_URL=' "$ENV_FILE" | head -1 | sed 's/^\xEF\xBB\xBF//')
PASS=$(printf '%s\n' "$LINE" | sed -n 's#.*://[^:]*:\([^@]*\)@.*#\1#p')
if [[ -z "$PASS" ]]; then
  echo "Could not parse password from DATABASE_URL in $ENV_FILE" >&2
  exit 1
fi
export PGPASSWORD='postgres-bootstrap-unused'
sudo -u postgres psql -d postgres -v "pass=$PASS" <<'EOSQL'
ALTER ROLE iranexpedia_commerce WITH PASSWORD :'pass';
EOSQL
echo "OK: iranexpedia_commerce password synced from .env"