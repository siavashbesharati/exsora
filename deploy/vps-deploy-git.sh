#!/usr/bin/env bash
# VPS: git pull + build + pm2 restart + nginx (called by deploy-remote.ps1)
set -eu

GIT_ROOT="${GIT_ROOT:-/var/www/iranexpedia-commerce/repo}"
APP_SUBDIR="${APP_SUBDIR:-AI-Powered-Commerce-Platform}"
APP_ROOT="${APP_ROOT:-$GIT_ROOT/$APP_SUBDIR}"
BRANCH="${BRANCH:-main}"
APP_PORT="${APP_PORT:-3015}"
PM2_NAME="${PM2_NAME:-iranexpedia-commerce}"

# Empty GIT_SSH_COMMAND breaks git ("cannot run :" / unable to fork).
if [[ -n "${GIT_SSH_COMMAND:-}" ]]; then
  export GIT_SSH_COMMAND
else
  unset GIT_SSH_COMMAND
fi

if [[ ! -d "$GIT_ROOT/.git" ]]; then
  echo "No git at $GIT_ROOT — run: .\\deploy\\deploy.ps1 -InitGit"
  exit 1
fi

cd "$GIT_ROOT"
echo "[deploy] Remote: $(git remote get-url origin)"
echo "[deploy] git pull..."
git fetch origin "$BRANCH"
git checkout "$BRANCH" 2>/dev/null || git checkout -B "$BRANCH" "origin/$BRANCH"
git pull --ff-only origin "$BRANCH"

echo "[deploy] remote-install (npm ci, db:sync-password, db:push, build, pm2)..."
SKIP_GIT=1 APP_ROOT="$APP_ROOT" APP_PORT="$APP_PORT" bash "$APP_ROOT/deploy/remote-install.sh"

echo "[deploy] nginx (app.exsora.ir + exsora.ir)..."
nginx_sh="$APP_ROOT/deploy/vps-apply-nginx.sh"
if [[ -f "$nginx_sh" ]]; then
  APP_ROOT="$APP_ROOT" APP_PORT="$APP_PORT" bash "$nginx_sh"
fi