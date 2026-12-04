#!/usr/bin/env bash
# One-time VPS git setup: clone repo, add deploy key, configure SSH
# Called by deploy-remote.ps1 -InitGit
set -euo pipefail

GIT_ROOT="${GIT_ROOT:-/var/www/iranexpedia-commerce/repo}"
APP_SUBDIR="${APP_SUBDIR:-AI-Powered-Commerce-Platform}"
REPO_URL="${REPO_URL:-git@github-commerce:siavashbesharati/iranexpedia.ir.git}"
BRANCH="${BRANCH:-main}"

echo "[link-git] Setting up git at $GIT_ROOT..."

mkdir -p "$GIT_ROOT"
cd "$GIT_ROOT"

if [[ ! -d .git ]]; then
  git clone --branch "$BRANCH" --single-branch "$REPO_URL" .
else
  git remote set-url origin "$REPO_URL"
  git fetch origin "$BRANCH"
  git checkout "$BRANCH" 2>/dev/null || git checkout -B "$BRANCH" "origin/$BRANCH"
  git pull --ff-only origin "$BRANCH"
fi

# Ensure deploy scripts are executable
chmod +x "$GIT_ROOT/$APP_SUBDIR/deploy"/*.sh 2>/dev/null || true

echo "[link-git] Git repo ready at $GIT_ROOT"
echo "[link-git] Next: run deploy-remote.ps1 (no -InitGit) from PC"