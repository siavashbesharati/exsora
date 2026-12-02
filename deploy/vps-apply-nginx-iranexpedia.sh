#!/usr/bin/env bash
# Install deploy/nginx-iranexpedia.ir.conf and reload nginx.
set -eu

APP_ROOT="${APP_ROOT:-/var/www/iranexpedia-commerce/repo/AI-Powered-Commerce-Platform}"
SRC="${NGINX_IRAN_SRC:-$APP_ROOT/deploy/nginx-iranexpedia.ir.conf}"
DST="${NGINX_IRAN_DST:-/etc/nginx/sites-available/iranexpedia-landing.conf}"

if [[ ! -f "$SRC" ]]; then
  echo "[nginx-iran] skip — missing $SRC" >&2
  exit 0
fi

if ! command -v nginx >/dev/null 2>&1; then
  echo "[nginx-iran] skip — nginx not installed" >&2
  exit 0
fi

tmp="${DST}.tmp.$$"
sed 's/\r$//' "$SRC" >"$tmp"
mv -f "$tmp" "$DST"

if nginx -t 2>&1; then
  systemctl reload nginx
  echo "[nginx-iran] reloaded OK — https://iranexpedia.ir/sitemap.xml"
else
  echo "[nginx-iran] nginx -t failed" >&2
  exit 1
fi