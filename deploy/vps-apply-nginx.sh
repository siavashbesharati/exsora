#!/usr/bin/env bash
# Install both nginx configs atomically: app.exsora.ir + exsora.ir
# Requires: certbot certs already issued, PM2 app running on APP_PORT
set -euo pipefail

APP_ROOT="${APP_ROOT:-/var/www/iranexpedia-commerce/site}"
APP_PORT="${APP_PORT:-3015}"
NGINX_AVAILABLE="/etc/nginx/sites-available"
NGINX_ENABLED="/etc/nginx/sites-enabled"

mkdir -p "$NGINX_AVAILABLE" "$NGINX_ENABLED"

# app.exsora.ir
cat > "$NGINX_AVAILABLE/app.exsora.ir.conf" <<'NGINX_APP'
# Commerce platform (Next.js) — PM2 iranexpedia-commerce @127.0.0.1:3015
# Set APP_URL=https://app.exsora.ir on the server.

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name app.exsora.ir;

    ssl_certificate     /etc/letsencrypt/live/app.exsora.ir/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.exsora.ir/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    client_max_body_size 4M;

    location / {
        proxy_pass http://127.0.0.1:3015;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

server {
    listen 80;
    listen [::]:80;
    server_name app.exsora.ir;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
        allow all;
    }

    return 301 https://$host$request_uri;
}
NGINX_APP

# exsora.ir
cat > "$NGINX_AVAILABLE/exsora.ir.conf" <<'NGINX_LANDING'
# exsora.ir — Exsora marketing + commerce blog (Next @ 3015). Do NOT use iranexpedia.ir here.
# Root: /var/www/exsora-soon — publish-exsora-landing.ps1

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name exsora.ir www.exsora.ir;

    ssl_certificate     /etc/letsencrypt/live/exsora.ir/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/exsora.ir/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    root /var/www/exsora-soon;
    index index.html;

    location ^~ /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location = /sitemap.ir {
        return 301 https://$host/sitemap.xml;
    }

    location = /sitemap.xml {
        proxy_pass http://127.0.0.1:3015;
        proxy_http_version 1.1;
        proxy_set_header Host app.exsora.ir;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location = /robots.txt {
        proxy_pass http://127.0.0.1:3015;
        proxy_http_version 1.1;
        proxy_set_header Host app.exsora.ir;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /blog {
        proxy_pass http://127.0.0.1:3015;
        proxy_http_version 1.1;
        proxy_set_header Host app.exsora.ir;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /platform {
        proxy_pass http://127.0.0.1:3015;
        proxy_http_version 1.1;
        proxy_set_header Host app.exsora.ir;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /_next {
        proxy_pass http://127.0.0.1:3015;
        proxy_http_version 1.1;
        proxy_set_header Host app.exsora.ir;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/platform {
        proxy_pass http://127.0.0.1:3015;
        proxy_http_version 1.1;
        proxy_set_header Host app.exsora.ir;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}

server {
    listen 80;
    listen [::]:80;
    server_name exsora.ir www.exsora.ir;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
        allow all;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}
NGINX_LANDING

# Symlink both
ln -sf "$NGINX_AVAILABLE/app.exsora.ir.conf" "$NGINX_ENABLED/app.exsora.ir.conf"
ln -sf "$NGINX_AVAILABLE/exsora.ir.conf" "$NGINX_ENABLED/exsora.ir.conf"

# Remove any iranexpedia.ir configs (legacy)
rm -f "$NGINX_ENABLED/iranexpedia.ir.conf" "$NGINX_AVAILABLE/iranexpedia.ir.conf" 2>/dev/null || true

nginx -t && systemctl reload nginx
echo "[nginx] applied app.exsora.ir + exsora.ir"