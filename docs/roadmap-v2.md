# Roadmap — نسخه بعد (v2)

## Sprint 1 — done in repo

- [x] Schema: `store_orders`, `store_order_items`, `tenant_payment_settings`, `payments.kind=order`
- [x] Store checkout API `POST /api/store/[slug]/checkout`
- [x] Zibal callback branches: activation vs store order
- [x] Admin: درگاه پرداخت، سفارش مشتری، تراکنش «خرید مشتری»
- [x] Storefront buy on product page

**After pull:** run `npm run db:push`

## Sprint 2 — done in repo

- [x] sms.ir order paid + shipped (admin `/admin/sms`, `sms_log`)
- [x] Customers list derived from `store_orders` (`/admin/customers`)
- [x] Dashboard KPI: orders today, revenue (Tehran day, paid revenue)

## Sprint 3 — done in repo

- [x] **Categories** — `product_categories`, admin `/admin/categories`, `?cat=` on storefront, product edit

## Sprint 4 (next)

- [ ] **Discounts** — codes, percent/fixed, min cart
- [ ] Inventory, users, domain
- [ ] Richer admin KPI dashboard (7-day store trends)

---

## Phase IG — Instagram automation (BoxAPI)

**Full plan:** [instagramroadmap.md](./instagramroadmap.md) (skill: `boxapi-instagram`)

| Sprint (v2) | IG phase | Scope |
|-------------|----------|--------|
| **S3** | IG-0, IG-1 | Webhook endpoint + OAuth connect page in admin |
| **S4** | IG-2, IG-3 | Inbox, workflows (comment → DM, keywords) |
| **S5** | IG-4 | Store-linked templates, product postbacks |
| **S6** | IG-5, IG-6 | Analytics, reports, production hardening |

**Today:** onboarding uses **Data API** only (`BOXAPI_DATA_TOKEN`). Automation needs **`BOXAPI_API_KEY`** + webhook secret — see instagramroadmap.md.

**Admin module «ربات هوشمند»** becomes **اینستاگرام / اتوماسیون** when IG-1 ships (remove from به‌زودی).

---

## Test S1

1. Admin → درگاه پرداخت — sandbox on
2. Product `ready` with price and stock
3. Public product → buy → Zibal test
4. Admin → سفارش‌ها → update status
5. Admin → پیامک — template ID + test (or dev mock)