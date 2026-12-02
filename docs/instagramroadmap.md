# Instagram automation roadmap (BoxAPI) — zero to 100

This document is the **implementation plan** for **Exsora (اکسورا)** Instagram **Automation API** (`api.sendbox.chat`): connect the merchant’s page, ingest webhooks, run workflows (comment → DM, auto-replies), and surface **analytics & reports** in admin.

**Parent plan:** [roadmap-v2.md](./roadmap-v2.md) — **Phase IG (Instagram automation)** runs after the store commerce spine (S1) and can overlap Sprint 2–3.

---

## Skill documentation review (`boxapi-instagram`)

**Verdict: well documented for building production bots**, with explicit confidence labels and guardrails.

| Area | Quality | Notes |
|------|---------|--------|
| **Two APIs split** | Excellent | Data (`boxapi.ir` + Bearer) vs Automation (`sendbox.chat` + X-Api-Key). This repo today uses **Data only** (`BOXAPI_DATA_TOKEN`, onboarding import). |
| **Automation reference** | Strong | Endpoints, 202 + `event_id`, comment→DM flow marked **tested**. |
| **Webhooks** | Strong | Signature algorithm, dedup, own-comment loops, dual JSON shapes. |
| **Porting checklist** | Strong | Raw body, no retry on sends, acceptance tests + fixtures in `assets/events/`. |
| **Reference bots** | Good | `scripts/boxapi.py` / `bot.mjs` for patterns, not drop-in for Next.js. |
| **Gaps (honest)** | Documented | Some fields **unverified** (follow_status shape, quick_reply, menu clicks). Skill says: log once, adapt. Signature vector is formula-based, not a captured live delivery. |

**Before coding automation in this monorepo:** keep the skill’s `references/` as the contract; implement [porting.md](file:///c:/Users/H%20P/.claude/skills/boxapi-instagram/references/porting.md) acceptance tests against `POST /api/webhooks/boxapi`.

---

## Current state in this repository

| Capability | Status |
|------------|--------|
| Public profile + posts import | **Done** — `BOXAPI_DATA_TOKEN`, onboarding import |
| IG-0 … IG-6 automation | **Done** — webhooks, connect, inbox, workflows, commerce, reports, ops |
| Admin hub | `/admin/instagram` (+ inbox, workflows, reports, ops) |
| Deploy & QA | `docs/instagram-deploy.md`, `npm run test:boxapi-webhook` |

---

## Architecture (multi-tenant)

```text
Merchant browser          Exsora (Next.js)                   BoxAPI Automation
     |                              |                                  |
     |-- Admin: Connect IG -------->|-- redirect instagram_oauth_url -->|
     |<-- callback account_id ------|<-- store tenant_ig_accounts ------|
     |                              |                                  |
Instagram -- webhook ------------->| POST /api/webhooks/boxapi          |
     |                              | verify HMAC, dedup, enqueue       |
     |                              | worker -> workflows -> actions -->|
     |                              |                                  |
     |<-- DM to customer -----------|<-- send_message / private_reply -|
```

**Principles**

1. **Server-only:** `BOXAPI_API_KEY`, webhook secret, `internal_token` never in the client.
2. **Per-tenant `account_id`** from BoxAPI, linked to `tenants.id`.
3. **Idempotency:** unique `event_id` (webhooks) and `comment_id` claims before `private_reply`.
4. **No cold DM** — only comment/DM-triggered flows (skill rule + Meta policy).
5. **Separate env** from Data API: `BOXAPI_API_KEY` ≠ `BOXAPI_DATA_TOKEN`.

---

## Phase map (0 → 100)

### IG-0 — Foundation (0–15%)

**Goal:** Safe webhook + account storage.

| Work | Deliverables |
|------|----------------|
| Schema | `tenant_ig_accounts`, `boxapi_webhook_events`, `boxapi_action_outbox` |
| Config | `BOXAPI_API_KEY`, `BOXAPI_WEBHOOK_SECRET`, `APP_URL` for OAuth redirect |
| Route | `POST /api/webhooks/boxapi` — raw body, signature, dedup, persist, 200 fast |
| Worker | Queue/job: process events async (DB polling or in-process MVP) |
| Tests | Signature test vector + fixture events from skill `assets/events/` |

**Admin:** none yet (env + logs only).

---

### IG-1 — Login / connect Instagram (15–30%)

**Goal:** Merchant connects **their** page in admin.

| Work | Deliverables |
|------|----------------|
| API | `GET /api/admin/instagram/connect` → OAuth URL with session `id` |
| Callback | `GET /api/instagram/oauth/callback` — validate against `GET /service/accounts` |
| DB | One active `account_id` per tenant; `is_active`, `expires_at`, `instagram_user_id` |
| UI | `/admin/instagram` — Connect, status, disconnect (confirm), pause (`is_active: false`) |
| Sync | Optional `GET /service/info` health for plan limits |

**Moves «ربات هوشمند» nav** from به‌زودی → **اینستاگرام / اتوماسیون**.

---

### IG-2 — Inbox & event viewer (30–45%)

**Goal:** See what Instagram sends before automating.

| Work | Deliverables |
|------|----------------|
| Normalize | porting.md event normaliser (comments, messaging, postbacks, `action.*`) |
| Admin UI | Timeline: comments, DMs, postbacks; filter by date |
| Manual reply | `send_message` from admin (single recipient, audit log) |
| Logs | Link to BoxAPI `GET /service/actions/logs?event_id=` for debugging |

---

### IG-3 — Workflows v1 (45–65%)

**Goal:** Configurable triggers without a full visual builder.

| Work | Deliverables |
|------|----------------|
| Schema | `ig_workflows` (trigger, conditions, actions JSON), `ig_workflow_runs` |
| Triggers | `comment.keyword`, `comment.any`, `dm.keyword`, `postback.payload` |
| Actions | `private_reply`, `send_message`, `send_generic_template` (product link to `/{slug}/p/{id}`) |
| Safety | Skip own comments; one private_reply per `comment_id`; store `event_id` lifecycle |
| Default template | Comment → DM with postback «مشاهده فروشگاه» → DM with store URL |

**Admin:** `/admin/instagram/workflows` — list, enable/disable, edit JSON form.

---

### IG-4 — Commerce-aware automation (65–80%)

**Goal:** Tie automation to the store you already built.

| Work | Deliverables |
|------|----------------|
| Context | Resolve tenant products by keyword / simple match on caption |
| Templates | Generic template cards from `products` (title, image proxy, link) |
| Orders | On postback `BUY_*`, deep link to product checkout |
| Follow gate | Optional `follow_status` (log shape once, then branch) |
| SMS | Optional: after DM handoff, sms.ir nudge (reuse Sprint 2 SMS) |

---

### IG-5 — Analytics & reports (80–92%)

**Goal:** Merchant sees ROI.

| Work | Deliverables |
|------|----------------|
| Metrics | Counts: comments received, DMs sent, postbacks, workflow runs, failures |
| Funnels | Comment → private_reply → postback → click (store) → order (join `store_orders` if phone matches — soft match only) |
| Admin | `/admin/instagram/reports` — charts (7/30 days), export CSV |
| Dashboard | KPI widgets on main `/admin` |

---

### IG-6 — Hardening & scale (92–100%)

**Goal:** Production VPS + compliance.

| Work | Deliverables |
|------|----------------|
| Ops | Webhook retries, dead-letter view, alert on `dead_lettered_at` |
| Rate limits | Respect BoxAPI/Meta limits; backoff UI |
| Security | Rotate webhook secret, audit admin actions |
| Docs | Deploy: HTTPS, `login_redirect_url` domain, ngrok dev guide |
| QA | Full acceptance suite + one staged comment-to-DM run on test page |

---

## Suggested timeline (calendar)

| Block | Phases | Depends on |
|-------|--------|------------|
| **S3 (v2)** | IG-0, IG-1 | S1 store live |
| **S4** | IG-2, IG-3 | IG-1 |
| **S5** | IG-4 | Products + checkout |
| **S6** | IG-5, IG-6 | Workflows stable |

---

## Environment variables (automation)

```env
# Already used — public data import (onboarding)
BOXAPI_DATA_TOKEN=

# New — Automation API (backend only)
BOXAPI_API_KEY=
BOXAPI_WEBHOOK_SECRET=
# Optional: override if panel uses custom domain
BOXAPI_AUTOMATION_BASE=https://api.sendbox.chat/api/v1
```

---

## Database sketch (to add in IG-0)

| Table | Purpose |
|-------|---------|
| `tenant_ig_accounts` | `tenant_id`, `boxapi_account_id`, `instagram_user_id`, `username`, `is_active`, `expires_at` |
| `boxapi_webhook_events` | `event_id` unique, `event_type`, `account_id`, `payload` jsonb, `processed_at` |
| `boxapi_action_outbox` | `event_id`, action, status, request/result jsonb |
| `ig_workflows` | tenant rules (IG-3) |
| `ig_workflow_runs` | execution audit (IG-3+) |

---

## Definition of done (IG-6)

1. Merchant connects IG in admin; token refresh/expiry visible.  
2. Comment on a post → workflow → private_reply → user taps postback → DM with store link.  
3. Webhook forgeries rejected; duplicate `event_id` ignored.  
4. Reports show weekly activity; failed actions visible with BoxAPI log link.  
5. No API keys in client bundles or git.  
6. Acceptance tests from skill `porting.md` pass in CI.

---

## References

- In-repo skill: `boxapi-instagram` (Cursor / Claude skills)  
- Automation: `references/automation-api.md`  
- Webhooks: `references/webhooks.md`  
- Porting: `references/porting.md`  
- Commerce parent: [roadmap-v2.md](./roadmap-v2.md#phase-ig--instagram-automation-boxapi)