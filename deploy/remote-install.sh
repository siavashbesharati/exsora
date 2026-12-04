#!/usr/bin/env bash
# VPS: npm ci, db:sync-password, db:push, build, pm2 restart
# Called by deploy-local.ps1 (after tarball extract) and deploy-remote.ps1 (via vps-deploy-git.sh)
set -euo pipefail

APP_ROOT="${APP_ROOT:-/var/www/iranexpedia-commerce/site}"
APP_PORT="${APP_PORT:-3015}"
PM2_NAME="${PM2_NAME:-iranexpedia-commerce}"

cd "$APP_ROOT"

echo "[remote-install] npm ci (dev deps for build)..."
npm ci --include=dev

echo "[remote-install] db:sync-password..."
if [[ -f package.json ]] && grep -q '"db:sync-password"' package.json; then
  npm run db:sync-password
else
  echo "[remote-install] no db:sync-password script, skipping"
fi

echo "[remote-install] db:push..."
npm run db:push

echo "[remote-install] build..."
npm run build

echo "[remote-install] pm2 reload-or-start..."
if pm2 list | grep -q "$PM2_NAME"; then
  pm2 reload "$PM2_NAME" --update-env
else
  pm2 start "npm run start" --name "$PM2_NAME" -- --port "$APP_PORT"
fi
pm2 save

echo "[remote-install] done. App: http://127.0.0.1:$APP_PORT"