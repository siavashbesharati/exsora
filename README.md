# Exsora (اکسورا) — Commerce Platform

Multi-tenant Next.js app (Exsora / اکسورا): Instagram → store, onboarding, sms.ir OTP, Zibal.

| Public surface | URL |
|----------------|-----|
| Marketing + commerce blog | https://exsora.ir |
| App (onboarding, admin) | https://app.exsora.ir |

**iranexpedia.ir** is the separate [BLOG](../BLOG) project (port 3000), not this repo — see `deploy/DOMAINS.md`.

## Prerequisites

- Node.js 20+
- **PostgreSQL** installed locally (e.g. PostgreSQL 18 on Windows), **or** optional Docker via `docker-compose.yml`
- API keys: `BOXAPI_DATA_TOKEN` (store import), optional future `BOXAPI_API_KEY` (Instagram automation — see [docs/instagramroadmap.md](./docs/instagramroadmap.md)), sms.ir (or dev fallback), `ZIBAL_MERCHANT=zibal` for sandbox

## Local setup (no Docker)

Full Windows guide: [`docs/local-setup-windows.md`](docs/local-setup-windows.md)

```powershell
cd AI-Powered-Commerce-Platform
copy .env.example .env
# edit .env — DATABASE_URL (port 5432), AUTH_SECRET, BOXAPI_DATA_TOKEN

npm install
npm run db:push
npm run dev
```

Create the database first if needed (pgAdmin or `psql`):

`CREATE DATABASE iranexpedia_commerce;`

App runs at [http://localhost:3100](http://localhost:3100) (`APP_URL` in `.env` should match).

### Optional: Postgres via Docker

```powershell
docker compose up -d
# then use DATABASE_URL with port 5433 from docker-compose.yml
```

## Main routes

| Path | Purpose |
|------|---------|
| `/` | Landing |
| `/start` | Onboarding wizard (7 steps) |
| `/{slug}` | Public storefront (active tenants) |
| `/admin` | Owner dashboard stub |

## Environment

See [`.env.example`](.env.example). Important:

- `DATABASE_URL` — Postgres (**5432** local install, **5433** if using Docker Compose)
- `APP_URL` — public base URL for Zibal callback
- `SMS_IR_DEV_FALLBACK=true` — logs OTP to console when sms.ir is not configured

## Zibal sandbox

1. Set `ZIBAL_MERCHANT=zibal`.
2. Complete onboarding until payment, then pay in the sandbox gateway.
3. Callback is `GET /api/zibal/callback` — payment is confirmed only after server-side verify (see `src/lib/zibal.ts`).

Run a quick local check:

```powershell
npm run test:zibal
```

Manual security checks (from zibal-ipg skill): forged `success=1` without verify must not activate tenant; double callback must fulfil once.

## Deploy

See [`deploy/DEPLOY.md`](deploy/DEPLOY.md) for VPS/nginx/pm2 notes (separate from the BLOG site).  
Production URLs: [`deploy/PRODUCTION-URLS.md`](deploy/PRODUCTION-URLS.md).  
Marketing: [`deploy/exsora-soon/`](deploy/exsora-soon/) — `.\deploy\publish-exsora-landing.ps1` or `.\deploy\deploy.ps1`.


##deploy
```powershell
cd D:\projects\mine\VPS\iranexpedia\AI-Powered-Commerce-Platform
git add .
git commit -m "a"
git push origin main
.\deploy\deploy.ps1

```powershell

