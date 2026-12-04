# Exsora Roadmap (Current)

> **Single source of truth for active sprints.**  
> Merged from `roadmap-v2.md` + `instagramroadmap.md` — outdated "Done" claims removed, aligned with v2 sprint timeline.

---

## Sprint Status Overview

| Sprint | Theme | Status | Target |
|--------|-------|--------|--------|
| **S1** | Store Commerce Core | ✅ Done | Orders, checkout, Zibal, admin |
| **S2** | SMS + Customers + KPI | ✅ Done | sms.ir, customer list, dashboard |
| **S3** | Categories + **IG-0, IG-1** | ✅ Categories done · IG **planned** | Categories, IG webhook + OAuth connect |
| **S4** | Discounts + **IG-2, IG-3** | 🟢 Next | Discounts, IG inbox + workflows |
| **S5** | Inventory + **IG-4** | 📅 Planned | Inventory, commerce-aware automation |
| **S6** | Advanced KPI + **IG-5, IG-6** | 📅 Planned | 7-day trends, IG analytics + hardening |

---

## Completed Sprints

### Sprint 1 — Store Commerce Core ✅
- [x] Schema: `store_orders`, `store_order_items`, `tenant_payment_settings`, `payments.kind=order`
- [x] Store checkout API `POST /api/store/[slug]/checkout`
- [x] Zibal callback branches: activation vs store order
- [x] Admin: درگاه پرداخت، سفارش مشتری، تراکنش «خرید مشتری»
- [x] Storefront buy on product page
- **After pull:** run `npm run db:push`

### Sprint 2 — SMS + Customers + KPI ✅
- [x] sms.ir order paid + shipped (admin `/admin/sms`, `sms_log`)
- [x] Customers list from `store_orders` (`/admin/customers`)
- [x] Dashboard KPI: orders today, revenue (Tehran day, paid revenue)

### Sprint 3 — Categories ✅ | IG Foundation 🟢
- [x] **Categories** — `product_categories`, admin `/admin/categories`, `?cat=` on storefront, product edit
- [ ] **IG-0** — Webhook foundation (see IG phases below)
- [ ] **IG-1** — OAuth connect in admin

---

## Active / Next Sprint

### Sprint 4 — Discounts + IG Inbox/Workflows 🟢
**Commerce:**
- [ ] **Discounts** — codes, percent/fixed, min cart
- [ ] Inventory tracking, users, custom domain
- [ ] Richer admin KPI dashboard (7-day store trends)

**Instagram Automation (IG-2, IG-3):**
- [ ] **IG-2** — Inbox & event viewer (timeline, manual reply, BoxAPI log links)
- [ ] **IG-3** — Workflows v1 (triggers: comment/dm keyword, postback; actions: private_reply, send_message, generic template)

---

## Future Sprints

### Sprint 5 — Inventory + Commerce-Aware IG (IG-4) 📅
- [ ] Inventory management
- [ ] **IG-4** — Product resolution from keywords, generic template cards, BUY_* postbacks → checkout, optional follow gate, SMS nudge

### Sprint 6 — Advanced KPI + IG Analytics/Hardening (IG-5, IG-6) 📅
- [ ] 7-day store trend charts
- [ ] **IG-5** — Metrics (comments, DMs, postbacks, runs, failures), funnels (comment→reply→postback→click→order), admin reports + CSV, dashboard KPI widgets
- [ ] **IG-6** — Webhook retries, dead-letter queue, rate limit backoff, secret rotation, audit logs, production deploy docs, full acceptance suite

---

## Instagram Automation Phases (Detail)

> **Source:** `instagramroadmap.md` (BoxAPI skill: `boxapi-instagram`)  
> **Current state:** Only Data API (`BOXAPI_DATA_TOKEN`) used for onboarding import. Automation API (`BOXAPI_API_KEY`) not yet implemented.

### IG-0 — Foundation (0–15%) → Sprint 3
| Work | Deliverables |
|------|--------------|
| Schema | `tenant_ig_accounts`, `boxapi_webhook_events`, `boxapi_action_outbox` |
| Config | `BOXAPI_API_KEY`, `BOXAPI_WEBHOOK_SECRET`, `APP_URL` for OAuth redirect |
| Route | `POST /api/webhooks/boxapi` — raw body, HMAC verify, dedup, persist, 200 fast |
| Worker | Async queue (DB polling or in-process MVP) |
| Tests | Signature test vector + fixture events from skill `assets/events/` |
| Admin | None yet (env + logs only) |

### IG-1 — Login / Connect Instagram (15–30%) → Sprint 3
| Work | Deliverables |
|------|--------------|
| API | `GET /api/admin/instagram/connect` → OAuth URL with session `id` |
| Callback | `GET /api/instagram/oauth/callback` — validate via `GET /service/accounts` |
| DB | One active `account_id` per tenant; `is_active`, `expires_at`, `instagram_user_id` |
| UI | `/admin/instagram` — Connect, status, disconnect (confirm), pause (`is_active: false`) |
| Sync | Optional `GET /service/info` for plan limits |
| **Nav change** | «ربات هوشمند» → **اینستاگرام / اتوماسیون** (remove from به‌زودی) |

### IG-2 — Inbox & Event Viewer (30–45%) → Sprint 4
| Work | Deliverables |
|------|--------------|
| Normalize | Event normalizer per `porting.md` (comments, messaging, postbacks, `action.*`) |
| Admin UI | Timeline: comments, DMs, postbacks; date filter |
| Manual reply | `send_message` from admin (single recipient, audit log) |
| Logs | Link to BoxAPI `GET /service/actions/logs?event_id=` |

### IG-3 — Workflows v1 (45–65%) → Sprint 4
| Work | Deliverables |
|------|--------------|
| Schema | `ig_workflows` (trigger, conditions, actions JSON), `ig_workflow_runs` |
| Triggers | `comment.keyword`, `comment.any`, `dm.keyword`, `postback.payload` |
| Actions | `private_reply`, `send_message`, `send_generic_template` (product link to `/{slug}/p/{id}`) |
| Safety | Skip own comments; one `private_reply` per `comment_id`; store `event_id` lifecycle |
| Default template | Comment → DM with postback «مشاهده فروشگاه» → DM with store URL |
| Admin | `/admin/instagram/workflows` — list, enable/disable, edit JSON form |

### IG-4 — Commerce-Aware Automation (65–80%) → Sprint 5
| Work | Deliverables |
|------|--------------|
| Context | Resolve tenant products by keyword / caption match |
| Templates | Generic template cards from `products` (title, image proxy, link) |
| Orders | On postback `BUY_*`, deep link to product checkout |
| Follow gate | Optional `follow_status` (log shape once, then branch) |
| SMS | Optional: after DM handoff, sms.ir nudge (reuse Sprint 2 SMS) |

### IG-5 — Analytics & Reports (80–92%) → Sprint 6
| Work | Deliverables |
|------|--------------|
| Metrics | Comments received, DMs sent, postbacks, workflow runs, failures |
| Funnels | Comment → private_reply → postback → click (store) → order (soft phone match to `store_orders`) |
| Admin | `/admin/instagram/reports` — charts (7/30 days), export CSV |
| Dashboard | KPI widgets on main `/admin` |

### IG-6 — Hardening & Scale (92–100%) → Sprint 6
| Work | Deliverables |
|------|--------------|
| Ops | Webhook retries, dead-letter view, alert on `dead_lettered_at` |
| Rate limits | Respect BoxAPI/Meta limits; backoff UI |
| Security | Rotate webhook secret, audit admin actions |
| Docs | Deploy: HTTPS, `login_redirect_url` domain, ngrok dev guide |
| QA | Full acceptance suite + staged comment-to-DM run on test page |

---

## Environment Variables (Automation)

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

## Database Tables (IG Phases)

| Table | Phase | Purpose |
|-------|-------|---------|
| `tenant_ig_accounts` | IG-0 | `tenant_id`, `boxapi_account_id`, `instagram_user_id`, `username`, `is_active`, `expires_at` |
| `boxapi_webhook_events` | IG-0 | `event_id` unique, `event_type`, `account_id`, `payload` jsonb, `processed_at` |
| `boxapi_action_outbox` | IG-0 | `event_id`, action, status, request/result jsonb |
| `ig_workflows` | IG-3 | Tenant workflow rules |
| `ig_workflow_runs` | IG-3+ | Execution audit |

---

## Definition of Done (IG-6)

1. Merchant connects IG in admin; token refresh/expiry visible.
2. Comment on post → workflow → private_reply → user taps postback → DM with store link.
3. Webhook forgeries rejected; duplicate `event_id` ignored.
4. Reports show weekly activity; failed actions visible with BoxAPI log link.
5. No API keys in client bundles or git.
6. Acceptance tests from skill `porting.md` pass in CI.

---

## Test Checklist (S1 Baseline)

1. Admin → درگاه پرداخت — sandbox on
2. Product `ready` with price and stock
3. Public product → buy → Zibal test
4. Admin → سفارش‌ها → update status
5. Admin → پیامک — template ID + test (or dev mock)

---

## References

- In-repo skill: `boxapi-instagram` (Cursor / Claude skills)
- Automation API: `references/automation-api.md`
- Webhooks: `references/webhooks.md`
- Porting checklist: `references/porting.md`
- Deploy: `docs/deploy/instagram-production.md`