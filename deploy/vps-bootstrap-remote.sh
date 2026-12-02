#!/usr/bin/env bash
set -euo pipefail
APP_ROOT="/var/www/iranexpedia-commerce/site"
APP_PORT="${APP_PORT:-3015}"

mkdir -p "$APP_ROOT"
cd "$APP_ROOT"
tar -xf /tmp/iranexpedia-commerce-src.tgz
cp /tmp/iranexpedia-commerce.env .env
chmod 600 .env

PASS=$(grep -a 'DATABASE_URL=' .env | head -1 | sed 's/^\xEF\xBB\xBF//' | sed -n 's#.*://[^:]*:\([^@]*\)@.*#\1#p')
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='iranexpedia_commerce'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE ROLE iranexpedia_commerce LOGIN PASSWORD '${PASS}';"
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='iranexpedia_commerce'" | grep -q 1 && \
  sudo -u postgres psql -c "ALTER ROLE iranexpedia_commerce WITH PASSWORD '${PASS}';"
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='iranexpedia_commerce'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE DATABASE iranexpedia_commerce OWNER iranexpedia_commerce;"

chmod +x deploy/remote-install.sh
APP_ROOT="$APP_ROOT" APP_PORT="$APP_PORT" bash deploy/remote-install.sh