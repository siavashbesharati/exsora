#!/usr/bin/env bash
set -eu

GIT_ROOT="${GIT_ROOT:-/var/www/iranexpedia-commerce/repo}"
APP_SUBDIR="${APP_SUBDIR:-AI-Powered-Commerce-Platform}"
APP_ROOT="${APP_ROOT:-$GIT_ROOT/$APP_SUBDIR}"
BRANCH="${BRANCH:-main}"
APP_PORT="${APP_PORT:-3015}"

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

echo "[deploy] remote-install (npm ci, db:push, build, pm2)..."
SKIP_GIT=1 APP_ROOT="$APP_ROOT" APP_PORT="$APP_PORT" bash "$APP_ROOT/deploy/remote-install.sh"

landing_sh="$APP_ROOT/deploy/vps-deploy-exsora-landing.sh"
if [[ -f "$landing_sh" ]]; then
  echo "[deploy] exsora.ir landing sync..."
  GIT_ROOT="$GIT_ROOT" APP_SUBDIR="$APP_SUBDIR" BRANCH="$BRANCH" APP_PORT="$APP_PORT" SKIP_GIT_PULL=1 \
    bash "$landing_sh"
fi

nginx_sh="$APP_ROOT/deploy/vps-apply-nginx-exsora.sh"
if [[ -f "$nginx_sh" ]]; then
  echo "[deploy] exsora.ir nginx (blog, sitemap, platform)..."
  APP_ROOT="$APP_ROOT" bash "$nginx_sh"
fi