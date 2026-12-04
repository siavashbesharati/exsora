# Instagram automation — deploy (IG-6)

HTTPS `APP_URL` must match the domain in BoxAPI.

- Webhook: `{APP_URL}/api/webhooks/boxapi`
- OAuth: `{APP_URL}/api/instagram/oauth/callback`
- Env: `BOXAPI_API_KEY`, `BOXAPI_WEBHOOK_SECRET` (required in production)

Local: use ngrok/cloudflared; set `APP_URL` to the tunnel URL.

Production (VPS):

- `APP_URL=https://app.exsora.ir` (must match BoxAPI registered domain)
- Webhook: `https://app.exsora.ir/api/webhooks/boxapi`
- OAuth: `https://app.exsora.ir/api/instagram/oauth/callback`
- Marketing: `https://exsora.ir` → start flow: `https://app.exsora.ir/start`
- Full list: [`deploy/PRODUCTION-URLS.md`](../deploy/PRODUCTION-URLS.md)
- Deploy: `deploy/deploy.ps1` or `deploy/sync-vps.ps1` (port **3015**)

Rotate secret: new secret in BoxAPI → update env → restart → test webhook → remove old secret.

Ops: `/admin/instagram/ops` · Reports: `/admin/instagram/reports` · Tests: `npm run test:boxapi-webhook`

Manual E2E: comment → private_reply → postback VIEW_STORE → store DM.