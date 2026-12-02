#!/usr/bin/env bash
# Pull monorepo (optional) and sync deploy/iranexpedia-soon → /var/www/iranexpedia-soon
set -eu

GIT_ROOT="${GIT_ROOT:-/var/www/iranexpedia-commerce/repo}"
APP_SUBDIR="${APP_SUBDIR:-AI-Powered-Commerce-Platform}"
BRANCH="${BRANCH:-main}"
LANDING_SRC="${LANDING_SRC:-$GIT_ROOT/$APP_SUBDIR/deploy/iranexpedia-soon}"
LANDING_DST="${LANDING_DST:-/var/www/iranexpedia-soon}"

if [[ -n "${GIT_SSH_COMMAND:-}" ]]; then
  export GIT_SSH_COMMAND
else
  unset GIT_SSH_COMMAND
fi

if [[ "${SKIP_GIT_PULL:-}" != "1" ]]; then
  if [[ ! -d "$GIT_ROOT/.git" ]]; then
    echo "[landing] No git at $GIT_ROOT — run .\\deploy\\deploy.ps1 -InitGit" >&2
    exit 1
  fi
  cd "$GIT_ROOT"
  echo "[landing] git fetch + pull origin/$BRANCH ..."
  git fetch origin "$BRANCH"
  git checkout "$BRANCH" 2>/dev/null || git checkout -B "$BRANCH" "origin/$BRANCH"
  git pull --ff-only origin "$BRANCH"
fi

if [[ ! -f "$LANDING_SRC/index.html" ]]; then
  echo "[landing] Missing $LANDING_SRC/index.html — check path or push to GitHub" >&2
  exit 1
fi

mkdir -p "$LANDING_DST"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --exclude 'README.md' "$LANDING_SRC/" "$LANDING_DST/"
else
  shopt -s nullglob
  for f in "$LANDING_SRC"/*; do
    base="$(basename "$f")"
    [[ "$base" == README.md ]] && continue
    [[ -f "$f" ]] && cp -f "$f" "$LANDING_DST/"
  done
fi

echo "[landing] synced $LANDING_SRC → $LANDING_DST"

APP_PORT="${APP_PORT:-3015}"
NEXT_LOCAL="http://127.0.0.1:${APP_PORT}"
for path in sitemap.xml robots.txt; do
  if curl -sfS "${NEXT_LOCAL}/${path}" -o "${LANDING_DST}/${path}.tmp"; then
    mv -f "${LANDING_DST}/${path}.tmp" "${LANDING_DST}/${path}"
    echo "[landing] wrote ${path} from Next (${NEXT_LOCAL})"
  else
    rm -f "${LANDING_DST}/${path}.tmp"
    echo "[landing] warn: could not fetch /${path}" >&2
  fi
done

echo "[landing] https://iranexpedia.ir (CTA → https://app.exsora.ir/start)"