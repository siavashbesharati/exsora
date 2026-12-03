# Exsora (اکسورا) commerce — VPS deploy

**Product:** Exsora / اکسورا — `app.exsora.ir`  
**On disk / PM2** names may still say `iranexpedia-commerce` (legacy paths; safe to keep).

Deploy separately from the legacy **iranexpedia BLOG**. Suggested layout on VPS:

| Service | Port | Path |
|---------|------|------|
| BLOG (existing) | 3000 | `/var/www/iranexpedia-platform/site` or similar |
| Commerce (this app) | **3015** | `site` → `repo/AI-Powered-Commerce-Platform` (git monorepo) |

## Build on server

```bash
cd /var/www/iranexpedia-commerce/repo   # git root
# app: repo/AI-Powered-Commerce-Platform  (symlink: ../site)
git pull
cp .env.example .env   # once, then edit
npm ci
npm run db:push   # loads .env via drizzle.config.ts; if auth fails: node scripts/sync-pg-password.mjs
npm run db:check  # optional: test DATABASE_URL
npm run build
```

**Tarball deploy (no git on server):** `.\deploy\tarball-deploy.ps1`

**`db:push` stops at “Pulling schema”:** usually `DATABASE_URL` wrong — run `node scripts/sync-pg-password.mjs` then `npm run db:check`.

## PM2

```bash
pm2 start npm --name iranexpedia-commerce -- start -- -p 3010
pm2 save
```

Set in `.env` on the server (`/var/www/iranexpedia-commerce/site/.env`):

```env
APP_URL=https://app.exsora.ir
DATABASE_URL=postgresql://iranexpedia_commerce:...@127.0.0.1:5432/iranexpedia_commerce
NODE_ENV=production
DEBUG_HTTP=false
BOXAPI_API_KEY=...
BOXAPI_WEBHOOK_SECRET=...
```

### Deploy (git pull on server) — preferred after `git push`

**One-time** (VPS had `git init` with no remote, or tarball only):

```powershell
# from your PC (push latest code first)
git push origin main
.\deploy\deploy.ps1 -InitGit
```

This sets `origin` → `https://github.com/siavashbesharati/iranexpedia.ir.git`, `git reset --hard origin/main`. **`.env` on the server is not in git and is kept.**

Or **on the VPS** (after you already ran `git init`):

```bash
cd /var/www/iranexpedia-commerce/repo   # git root
# app: repo/AI-Powered-Commerce-Platform  (symlink: ../site)
bash deploy/vps-link-git.sh
```

Routine deploy:

```powershell
git push origin main
.\deploy\deploy.ps1
```

**GitHub does not accept account passwords for `git fetch`.** Use SSH:

On VPS (once):

```bash
cd /var/www/iranexpedia-commerce/repo   # git root
# app: repo/AI-Powered-Commerce-Platform  (symlink: ../site)
# upload script or copy from repo, then:
bash deploy/vps-setup-github-ssh.sh
```

Copy the printed **public key** → GitHub repo → **Settings → Deploy keys → Add** (read-only, no write).

Then fix remote (if you used HTTPS before):

```bash
git remote set-url origin git@github.com:siavashbesharati/iranexpedia.ir.git
git fetch origin main
git branch -M main
git reset --hard origin/main
```

On VPS, use a **dedicated SSH Host** (this server also has keys for other repos on `github.com`):

```
Host github-commerce
  HostName ssh.github.com
  Port 443
  User git
  IdentityFile /root/.ssh/id_ed25519_github_deploy
  IdentitiesOnly yes
```

```bash
git remote set-url origin git@github-commerce:siavashbesharati/iranexpedia.ir.git
git pull origin main
```

Test: `ssh -T git@github-commerce` → `Hi siavashbesharati/iranexpedia.ir! ...`

If `git pull` says **Repository not found** but the repo exists, you are using the wrong SSH key (e.g. `iranroom.ir` deploy key on `Host github.com`).

### Deploy (tarball from workstation — no git on VPS)

```powershell
cd path\to\AI-Powered-Commerce-Platform
.\deploy\sync-vps.ps1
# optional: push BoxAPI/SMS keys from local .env (keeps server DATABASE_URL)
.\deploy\sync-vps.ps1 -UploadEnv
# first VPS install only (creates DB + new passwords)
.\deploy\sync-vps.ps1 -Bootstrap
```

**Do not** run `-Bootstrap` on routine deploys — it rotates `DATABASE_URL`.

**Live:** `app.exsora.ir` → nginx → PM2 `iranexpedia-commerce` on port **3015**.  
`exsora.ir` → marketing landing (`/var/www/exsora-soon`, publish with `.\deploy\publish-exsora-landing.ps1`). The landing publisher uses a separate checkout at `/var/www/exsora-landing-source` so it does not depend on or modify the `iranexpedia.ir` commerce monorepo checkout. The first publish clones `https://github.com/siavashbesharati/exsora.git`; for a private repository, configure a read-only GitHub deploy key and pass the SSH clone URL with `-RepositoryUrl`. The commerce app deploy does not publish the landing.

### Interactive demo account

After deploying the app, seed isolated sample data once with `npm run db:seed-demo` and set `DEMO_MODE_ENABLED=true` in the app environment before building/restarting. The root page then shows **ورود به عنوان دمو**, which signs visitors into the shared sample shop at `/demo`. Visitors can edit its sample data; payment checkout and Instagram connection are disabled for the demo tenant.

After `git pull`, `.\deploy\deploy.ps1` runs **`vps-apply-nginx-exsora.sh`** on **exsora.ir** only. **`iranexpedia.ir`** is restored via **`../BLOG/deploy.ps1`** — see `deploy/DOMAINS.md`.

## Nginx (example)

```nginx
server {
    listen 443 ssl;
    server_name shop.iranexpedia.ir;

    location / {
        proxy_pass http://127.0.0.1:3010;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Register **`app.exsora.ir`** in Zibal (callback: `https://app.exsora.ir/api/zibal/callback`).  
Copy-paste URLs: [`deploy/PRODUCTION-URLS.md`](PRODUCTION-URLS.md).

## Postgres

Use a dedicated database (e.g. `iranexpedia_commerce`), not the blog DB.

```bash
docker compose -f docker-compose.yml up -d   # or managed Postgres
```