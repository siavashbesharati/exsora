#!/usr/bin/env bash
# Pull Exsora checkout and publish landing.html + assets to /var/www/exsora-soon
# Also fetches sitemap.xml and robots.txt from the running Next.js app
set -euo pipefail

GIT_ROOT="${GIT_ROOT:-/var/www/exsora-landing-source}"
APP_SUBDIR="${APP_SUBDIR:-.}"
BRANCH="${BRANCH:-main}"
LANDING_SRC="${LANDING_SRC:-$GIT_ROOT/$APP_SUBDIR/deploy/exsora-soon}"
LANDING_HTML_SRC="${LANDING_HTML_SRC:-$GIT_ROOT/$APP_SUBDIR/landing.html}"
LANDING_DST="${LANDING_DST:-/var/www/exsora-soon}"

if [[ -n "${GIT_SSH_COMMAND:-}" ]]; then
  export GIT_SSH_COMMAND
else
  unset GIT_SSH_COMMAND
fi

if [[ "${SKIP_GIT_PULL:-}" != "1" ]]; then
  if [[ ! -d "$GIT_ROOT/.git" ]]; then
    echo "[landing] No git checkout at $GIT_ROOT" >&2
    exit 1
  fi
  cd "$GIT_ROOT"
  echo "[landing] git fetch + pull origin/$BRANCH ..."
  git fetch origin "$BRANCH"
  git checkout "$BRANCH" 2>/dev/null || git checkout -B "$BRANCH" "origin/$BRANCH"
  git pull --ff-only origin "$BRANCH"
fi

if [[ ! -f "$LANDING_HTML_SRC" ]]; then
  echo "[landing] Missing $LANDING_HTML_SRC — check path or push to GitHub" >&2
  exit 1
fi

if [[ ! -f "$LANDING_SRC/assets/favicon/site.webmanifest" ]]; then
  echo "[landing] Missing $LANDING_SRC/assets/favicon/site.webmanifest — cannot generate versioned asset URLs" >&2
  exit 1
fi

mkdir -p "$LANDING_DST"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --exclude 'README.md' --exclude 'index.html' "$LANDING_SRC/" "$LANDING_DST/"
else
  shopt -s nullglob
  for f in "$LANDING_SRC"/*; do
    base="$(basename "$f")"
    [[ "$base" == README.md ]] && continue
    [[ "$base" == index.html ]] && continue
    [[ -f "$f" ]] && cp -f "$f" "$LANDING_DST/"
  done
fi

if [[ -d "$LANDING_SRC/assets" ]]; then
  mkdir -p "$LANDING_DST/assets"
  if command -v rsync >/dev/null 2>&1; then
    rsync -a "$LANDING_SRC/assets/" "$LANDING_DST/assets/"
  else
    cp -a "$LANDING_SRC/assets/." "$LANDING_DST/assets/"
  fi
  echo "[landing] synced assets/ (logos + favicon)"
fi

# Validate PNG signatures
while IFS= read -r -d '' asset; do
  signature="$(od -An -tx1 -N8 "$asset" | tr -d ' \n')"
  if [[ "$signature" != "89504e470d0a1a0a" ]]; then
    echo "[landing] invalid PNG signature: $asset" >&2
    exit 1
  fi
done < <(find "$LANDING_DST/assets" -type f -iname '*.png' -print0)

# Generate asset version hash from source assets
ASSET_VERSION="$(
  find "$LANDING_SRC/assets" -type f -print0 |
    sort -z |
    xargs -0 sha256sum |
    sha256sum |
    cut -c1-16
)"
sed "s/__ASSET_VERSION__/$ASSET_VERSION/g" "$LANDING_HTML_SRC" > "$LANDING_DST/index.html.tmp"
mv -f "$LANDING_DST/index.html.tmp" "$LANDING_DST/index.html"
sed "s/__ASSET_VERSION__/$ASSET_VERSION/g" "$LANDING_SRC/assets/favicon/site.webmanifest" > "$LANDING_DST/assets/favicon/site.webmanifest.tmp"
mv -f "$LANDING_DST/assets/favicon/site.webmanifest.tmp" "$LANDING_DST/assets/favicon/site.webmanifest"
echo "[landing] published assets with content version $ASSET_VERSION"

echo "[landing] synced $LANDING_SRC → $LANDING_DST"

# Fetch sitemap.xml and robots.txt from the running Next.js app
APP_PORT="${APP_PORT:-3015}"
NEXT_LOCAL="http://127.0.0.1:${APP_PORT}"
for path in sitemap.xml robots.txt; do
  if curl -sfS "${NEXT_LOCAL}/${path}" -o "${LANDING_DST}/${path}.tmp"; then
    mv -f "${LANDING_DST}/${path}.tmp" "${LANDING_DST}/${path}"
    echo "[landing] wrote ${path} from Next (${NEXT_LOCAL})"
  else
    rm -f "${LANDING_DST}/${path}.tmp"
    echo "[landing] warn: could not fetch /${path} — run pm2 app or apply nginx proxy" >&2
  fi
done

echo "[landing] https://exsora.ir (CTA → https://app.exsora.ir/start)"