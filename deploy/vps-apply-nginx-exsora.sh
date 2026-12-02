#!/usr/bin/env bash
# Install deploy/nginx-exsora.ir.conf and reload nginx (sitemap, blog, platform on exsora.ir).
set -eu

APP_ROOT="${APP_ROOT:-/var/www/iranexpedia-commerce/repo/AI-Powered-Commerce-Platform}"
SRC="${NGINX_EXSORA_SRC:-$APP_ROOT/deploy/nginx-exsora.ir.conf}"
DST="${NGINX_EXSORA_DST:-/etc/nginx/sites-available/exsora.ir.ssl.conf}"

if [[ ! -f "$SRC" ]]; then
  echo "[nginx-exsora] skip — missing $SRC" >&2
  exit 0
fi

if ! command -v nginx >/dev/null 2>&1; then
  echo "[nginx-exsora] skip — nginx not installed" >&2
  exit 0
fi

# Write via temp file (avoid partial writes on nginx -t failure).
tmp="${DST}.tmp.$$"
sed 's/\r$//' "$SRC" >"$tmp"
mv -f "$tmp" "$DST"
echo "[nginx-exsora] installed $DST"

if nginx -t 2>&1; then
  systemctl reload nginx
  echo "[nginx-exsora] reloaded OK — test https://exsora.ir/sitemap.xml"
else
  echo "[nginx-exsora] nginx -t failed — config not reloaded" >&2
  exit 1
fi