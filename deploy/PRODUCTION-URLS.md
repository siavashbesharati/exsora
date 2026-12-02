# Production URLs — copy into dashboards

**Commerce app (public):** `https://app.exsora.ir` (product: Exsora / اکسورا)  
**Exsora marketing + commerce blog + sitemap:** `https://exsora.ir`  
**IranExpedia corporate site:** `https://iranexpedia.ir` — separate **`BLOG`** repo (not this project). See `deploy/DOMAINS.md`.

Set on VPS in `/var/www/iranexpedia-commerce/site/.env`:

```env
APP_URL=https://app.exsora.ir
MARKETING_SITE_URL=https://exsora.ir
```

After changing: `pm2 restart iranexpedia-commerce --update-env`

## BoxAPI (SendBox / Instagram)

| Setting | URL |
|--------|-----|
| Webhook callback | `https://app.exsora.ir/api/webhooks/boxapi` |
| Instagram OAuth redirect | `https://app.exsora.ir/api/instagram/oauth/callback` |

Registered domain in BoxAPI must be **`app.exsora.ir`**.

## Zibal

| Setting | URL |
|--------|-----|
| Server callback (store checkout) | `https://app.exsora.ir/api/zibal/callback` |
| Activation / onboarding payment | same host — callback query distinguishes flow |

In Zibal panel, allow callbacks for domain **`app.exsora.ir`**.

## Admin & ops (browser)

- Store admin: `https://app.exsora.ir/admin`
- Instagram workflows: `https://app.exsora.ir/admin/instagram/workflows`
- Webhook ops: `https://app.exsora.ir/admin/instagram/ops`

## DNS (already on this VPS `87.107.110.202`)

- `app.exsora.ir` → A → app (commerce)
- `exsora.ir` / `www.exsora.ir` → marketing landing (`deploy/publish-exsora-landing.ps1`)

## Quick verify

```bash
curl -sI https://app.exsora.ir | head -3
curl -sI https://exsora.ir | head -3
grep '^APP_URL=' /var/www/iranexpedia-commerce/site/.env
```