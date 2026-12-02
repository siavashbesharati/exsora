#!/usr/bin/env bash
set -eu

APP_ROOT="${APP_ROOT:-/var/www/iranexpedia-commerce/site}"
APP_PORT="${APP_PORT:-3015}"
REPO_URL="${REPO_URL:-git@github-commerce:siavashbesharati/iranexpedia.ir.git}"
PM2_NAME="${PM2_NAME:-iranexpedia-commerce}"

mkdir -p "$(dirname "$APP_ROOT")"
if [[ ! -f "$APP_ROOT/package.json" ]]; then
  if [[ ! -d "$APP_ROOT/.git" ]]; then
    git clone "$REPO_URL" "$APP_ROOT"
  fi
fi

cd "$APP_ROOT"
if [[ "${SKIP_GIT:-}" != "1" ]] && [[ -d .git ]]; then
  git fetch origin main
  git reset --hard origin/main
fi

if [[ ! -f .env ]]; then
  echo "Missing $APP_ROOT/.env — upload from workstation first." >&2
  exit 1
fi

echo "[install] npm ci..."
npm ci --include=dev
echo "[install] db:sync-password (Postgres role ← .env)..."
npm run db:sync-password
echo "[install] db:push..."
npm run db:push || echo "[install] db:push warning (continuing)"
echo "[install] next build..."
NODE_ENV=production npm run build

if pm2 describe "$PM2_NAME" >/dev/null 2>&1; then
  pm2 restart "$PM2_NAME" --update-env
else
  export PORT="$APP_PORT"
  pm2 start npm --name "$PM2_NAME" -- start -- -p "$APP_PORT"
fi
pm2 save

echo "OK: Commerce on 127.0.0.1:$APP_PORT (APP_URL must match nginx + BoxAPI)"