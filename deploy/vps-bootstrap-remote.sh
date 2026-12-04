#!/usr/bin/env bash
# First-time VPS bootstrap: install Node, PM2, Postgres, Nginx, Certbot, create DB role
# Run ONCE on fresh VPS as root. Idempotent-ish.
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive

echo "[bootstrap] apt update + base packages..."
apt-get update
apt-get install -y curl git nginx postgresql postgresql-contrib certbot python3-certbot-nginx

echo "[bootstrap] Node.js 20 (NodeSource)..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

echo "[bootstrap] PM2 globally..."
npm install -g pm2@latest
pm2 startup systemd -u root --hp /root 2>/dev/null || true

echo "[bootstrap] Postgres: create role + DB (handled by deploy-local.ps1 -Bootstrap)..."
# DB creation is done remotely via deploy-local.ps1 -Bootstrap

echo "[bootstrap] Nginx dirs..."
mkdir -p /var/www/certbot /var/www/exsora-soon /var/www/iranexpedia-commerce

echo "[bootstrap] Done. Next steps:"
echo "  1. Run deploy-local.ps1 -Bootstrap from PC (creates DB, .env, deploys app)"
echo "  2. Or run deploy-remote.ps1 -InitGit from PC (links VPS to GitHub)"
echo "  3. Issue certs: certbot --nginx -d app.exsora.ir -d exsora.ir -d www.exsora.ir"