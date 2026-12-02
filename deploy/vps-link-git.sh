#!/usr/bin/env bash
# Link / clone monorepo and sync branch main; app lives in APP_SUBDIR.
set -eu

GIT_ROOT="${GIT_ROOT:-/var/www/iranexpedia-commerce/repo}"
APP_SUBDIR="${APP_SUBDIR:-AI-Powered-Commerce-Platform}"
BRANCH="${BRANCH:-main}"
REPO_URL="${REPO_URL:-git@github-commerce:siavashbesharati/iranexpedia.ir.git}"
LEGACY_SITE="${LEGACY_SITE:-/var/www/iranexpedia-commerce/site}"
APP_ROOT="$GIT_ROOT/$APP_SUBDIR"

# Optional override; prefer Host alias github-commerce in ~/.ssh/config
if [[ -n "${GIT_SSH_COMMAND:-}" ]]; then
  export GIT_SSH_COMMAND
else
  unset GIT_SSH_COMMAND
fi

mkdir -p "$(dirname "$GIT_ROOT")"

if [[ ! -d "$GIT_ROOT/.git" ]]; then
  if [[ -d "$LEGACY_SITE/.git" ]] && [[ ! -d "$GIT_ROOT" ]] || [[ -z "$(ls -A "$GIT_ROOT" 2>/dev/null || true)" ]]; then
    rm -rf "$GIT_ROOT"
  fi
  echo "Cloning into $GIT_ROOT ..."
  git clone --branch "$BRANCH" "$REPO_URL" "$GIT_ROOT"
else
  cd "$GIT_ROOT"
  if git remote get-url origin >/dev/null 2>&1; then
    git remote set-url origin "$REPO_URL"
  else
    git remote add origin "$REPO_URL"
  fi
  git fetch origin "$BRANCH"
  if ! git rev-parse HEAD >/dev/null 2>&1; then
    git checkout -B "$BRANCH" "origin/$BRANCH"
  else
    git reset --hard "origin/$BRANCH"
  fi
  git branch -u "origin/$BRANCH" "$BRANCH" 2>/dev/null || true
fi

cd "$GIT_ROOT"
echo "Remote: $(git remote get-url origin)"
echo "HEAD: $(git rev-parse --short HEAD) ($BRANCH)"

if [[ ! -f "$APP_ROOT/package.json" ]]; then
  echo "Missing $APP_ROOT — check APP_SUBDIR=$APP_SUBDIR" >&2
  exit 1
fi

if [[ -f "$LEGACY_SITE/.env" ]] && [[ ! -f "$APP_ROOT/.env" ]]; then
  cp "$LEGACY_SITE/.env" "$APP_ROOT/.env"
  chmod 600 "$APP_ROOT/.env"
  echo "Copied .env from legacy site"
fi

if [[ "$LEGACY_SITE" != "$APP_ROOT" ]] && [[ ! -L "$LEGACY_SITE" ]]; then
  if [[ -d "$LEGACY_SITE" ]]; then
    mv "$LEGACY_SITE" "${LEGACY_SITE}.bak.$(date +%Y%m%d%H%M%S)" 2>/dev/null || true
  fi
  ln -sfn "$APP_ROOT" "$LEGACY_SITE"
  echo "Symlink: $LEGACY_SITE -> $APP_ROOT"
fi

echo "App: $APP_ROOT"
git -C "$GIT_ROOT" status -sb