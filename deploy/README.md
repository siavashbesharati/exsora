# Exsora Commerce — VPS Deploy

> **Two deploy methods, both deploy app + landing**  
> **Server:** `root@iranexpedia.ir` (87.107.110.202)  
> **Last updated:** 2026-12-04

---

## Architecture on VPS

| Service | Domain | Port | Path | PM2 Name |
|---------|--------|------|------|----------|
| **Commerce App** | `app.exsora.ir` | **3015** | `/var/www/iranexpedia-commerce/site` (symlink to `repo/AI-Powered-Commerce-Platform`) | `iranexpedia-commerce` |
| **Marketing Landing** | `exsora.ir` / `www.exsora.ir` | — (static) | `/var/www/exsora-soon` | — |
| **Blog/Sitemap/Platform** | `exsora.ir/blog`, `/sitemap.xml`, `/platform` | proxied to 3015 | — | — |

> **Separate project (NOT in this repo):** `iranexpedia.ir` → BLOG repo at `../BLOG` (port 3000). Deployed via `BLOG/deploy.ps1`.

---

## Two Deploy Methods

### 1. `deploy-local.ps1` — Build Locally, Tarball to VPS
**Use when:** you want fast deploys, no git on VPS, or need to build with local Node version.

```powershell
# Routine deploy (keeps server .env)
.\deploy\deploy-local.ps1

# Sync keys from local .env (not DATABASE_URL)
.\deploy\deploy-local.ps1 -UploadEnv

# FIRST INSTALL ONLY — creates DB, new passwords
.\deploy\deploy-local.ps1 -Bootstrap
```

**What it does:**
1. `npm ci` + `npm run build` locally (commerce app)
2. Generates `landing.html` with asset version hash locally
3. Creates two tarballs: app source + landing build
4. Uploads tarballs via `scp`
5. On VPS: extracts, runs `remote-install.sh` (npm ci, db:push, build, pm2), applies nginx

### 2. `deploy-remote.ps1` — Git Push + Remote Pull/Build
**Use when:** you prefer git-based deploys, want VPS to build (ensures same environment), or have slow upload.

```powershell
# Routine deploy
.\deploy\deploy-remote.ps1

# First time: link VPS git to GitHub
.\deploy\deploy-remote.ps1 -InitGit

# Also upload deploy scripts from PC (if VPS missing them)
.\deploy\deploy-remote.ps1 -SyncScripts
```

**What it does:**
1. Verifies local git clean, pushes to GitHub
2. SSH to VPS: `git pull` in monorepo
3. On VPS: `npm ci`, `db:sync-password`, `db:push`, `npm run build`, `pm2 restart`
4. Updates landing git checkout (`exsora` repo), runs `vps-deploy-landing.sh`
5. Applies nginx configs via `vps-apply-nginx.sh`

---

## Both Methods Deploy

| Target | deploy-local.ps1 | deploy-remote.ps1 |
|--------|------------------|-------------------|
| **Commerce app** (`app.exsora.ir`) | ✅ Local build → tarball | ✅ Remote git pull + build |
| **Marketing landing** (`exsora.ir`) | ✅ Local build → tarball | ✅ Remote git pull (exsora repo) + publish |
| **Nginx (both domains)** | ✅ Via `vps-apply-nginx.sh` | ✅ Via `vps-apply-nginx.sh` |
| **PM2 restart** | ✅ | ✅ |
| **DB schema (db:push)** | ✅ | ✅ |

---

## Quick Commands

| Task | Command |
|------|---------|
| Routine (local build) | `.\deploy\deploy-local.ps1` |
| Routine (git push) | `.\deploy\deploy-remote.ps1` |
| First VPS setup (local) | `.\deploy\deploy-local.ps1 -Bootstrap` |
| First VPS setup (git) | `.\deploy\deploy-remote.ps1 -InitGit` |
| Sync keys only | `.\deploy\deploy-local.ps1 -UploadEnv` |
| Deploy landing only | (both scripts do it automatically) |

---

## Environment (Server `.env` at `/var/www/iranexpedia-commerce/site/.env`)

```env
APP_URL=https://app.exsora.ir
MARKETING_SITE_URL=https://exsora.ir
DATABASE_URL=postgresql://iranexpedia_commerce:...@127.0.0.1:5432/iranexpedia_commerce
NODE_ENV=production
DEBUG_HTTP=false
AUTH_SECRET=<64-char-hex>
BOXAPI_API_KEY=<from BoxAPI panel>
BOXAPI_WEBHOOK_SECRET=<from BoxAPI panel>
BOXAPI_DATA_TOKEN=<for onboarding import>
SMS_IR_API_KEY=<or use SMS_IR_DEV_FALLBACK=false>
ZIBAL_MERCHANT=zibal
```

---

## Production URLs (Copy to Dashboards)

| Service | URL |
|---------|-----|
| Commerce App | `https://app.exsora.ir` |
| Marketing Landing | `https://exsora.ir` |
| Admin | `https://app.exsora.ir/admin` |
| Instagram Workflows | `https://app.exsora.ir/admin/instagram/workflows` |
| Webhook Ops | `https://app.exsora.ir/admin/instagram/ops` |

### External Callbacks (Register in Provider Panels)

| Provider | Callback URL |
|----------|--------------|
| BoxAPI Webhook | `https://app.exsora.ir/api/webhooks/boxapi` |
| Instagram OAuth | `https://app.exsora.ir/api/instagram/oauth/callback` |
| Zibal (store + activation) | `https://app.exsora.ir/api/zibal/callback` |

---

## File Map

```
deploy/
├── README.md                      # This file
├── deploy-local.ps1               # Build locally → tarball → VPS install
├── deploy-remote.ps1              # Git push → SSH → VPS pull/build
├── nginx-app.exsora.ir.conf       # Commerce app nginx (port 3015)
├── nginx-exsora.ir.conf           # Marketing landing nginx (proxies /blog, /sitemap to app)
├── vps-deploy-git.sh              # VPS: git pull + remote-install + nginx
├── vps-deploy-landing.sh          # VPS: publish landing.html + assets + fetch sitemap/robots
├── vps-apply-nginx.sh             # VPS: install BOTH nginx configs + reload
├── vps-link-git.sh                # VPS: one-time git remote setup
├── vps-setup-github-ssh.sh        # VPS: generate GitHub deploy key
├── vps-bootstrap-remote.sh        # VPS: create DB + role (used by -Bootstrap)
├── remote-install.sh              # VPS: npm ci, db:sync-password, db:push, build, pm2
└── exsora-soon/                   # Landing source (landing.html, assets/)
```

---

## Nginx Config Summary

### `nginx-app.exsora.ir.conf` → `/etc/nginx/sites-available/app.exsora.ir.ssl.conf`
- Proxies `app.exsora.ir` → `127.0.0.1:3015`
- WebSocket support for Next.js
- SSL via Let's Encrypt

### `nginx-exsora.ir.conf` → `/etc/nginx/sites-available/exsora.ir.ssl.conf`
- Serves static landing from `/var/www/exsora-soon`
- Proxies `/blog`, `/sitemap.xml`, `/robots.txt`, `/platform`, `/_next`, `/api/platform` → `http://127.0.0.1:3015` with `Host: app.exsora.ir`
- SSL via Let's Encrypt

---

## PM2

```bash
pm2 start npm --name iranexpedia-commerce -- start -- -p 3015
pm2 save
```

Restart with env update:
```bash
pm2 restart iranexpedia-commerce --update-env
```

---

## Postgres

Dedicated database: `iranexpedia_commerce` (role: `iranexpedia_commerce`)

```bash
# Manual DB create (if needed)
sudo -u postgres psql -c "CREATE ROLE iranexpedia_commerce LOGIN PASSWORD '...';"
sudo -u postgres psql -c "CREATE DATABASE iranexpedia_commerce OWNER iranexpedia_commerce;"
```

Schema managed by Drizzle:
```bash
npm run db:push
npm run db:sync-password  # syncs Postgres role password from .env
```

---

## GitHub SSH (VPS)

```bash
# On VPS (once):
bash deploy/vps-setup-github-ssh.sh
# Copy printed public key → GitHub repo → Settings → Deploy keys (read-only)

# SSH config (~/.ssh/config):
Host github-commerce
  HostName ssh.github.com
  Port 443
  User git
  IdentityFile /root/.ssh/id_ed25519_github_deploy
  IdentitiesOnly yes

# Remote URL:
git remote set-url origin git@github-commerce:siavashbesharati/iranexpedia.ir.git
```

---

## Demo Mode

```bash
# On VPS after deploy:
npm run db:seed-demo
# Set in .env: DEMO_MODE_ENABLED=true
# Rebuild & restart
```

Access: `https://app.exsora.ir` → **ورود به عنوان دمو** → `/demo` (shared sample shop, payments/IG disabled)

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `db:push` hangs at "Pulling schema" | `DATABASE_URL` wrong → run `node scripts/sync-pg-password.mjs` then `npm run db:check` |
| `git pull` fails: "Repository not found" | Wrong SSH key → check `Host github-commerce` config |
| Nginx 502 | PM2 not running → `pm2 list`, check logs `pm2 logs iranexpedia-commerce` |
| BoxAPI webhook 401 | `BOXAPI_WEBHOOK_SECRET` mismatch → check BoxAPI panel |
| Zibal callback fails | Domain not allowed in Zibal panel → add `app.exsora.ir` |
| Landing 404 on /sitemap.xml | App not running or nginx not reloaded → check `pm2 logs`, run `vps-apply-nginx.sh` |

---

## Do NOT Deploy From This Repo

| Domain | Project | Deploy Script |
|--------|---------|---------------|
| `iranexpedia.ir` | `../BLOG` (separate repo) | `BLOG/deploy.ps1` |

This repo handles **only** `app.exsora.ir` + `exsora.ir`.