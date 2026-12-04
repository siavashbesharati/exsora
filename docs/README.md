# Exsora Documentation Index

> **Last updated:** 2026-12-04  
> **Purpose:** Single entry point for all project documentation

---

## Quick Navigation

| Category | File | Description |
|----------|------|-------------|
| **Setup** | [`setup/local-windows.md`](setup/local-windows.md) | Windows/PostgreSQL 18 local development guide |
| **Deploy** | [`deploy/instagram-production.md`](deploy/instagram-production.md) | Instagram automation production deployment (VPS, HTTPS, webhook/OAuth URLs) |
| **Roadmap** | [`roadmap/current.md`](roadmap/current.md) | **Active sprint tracker** — merged commerce + IG automation phases |
| **Brand** | [`brand/guide.md`](brand/guide.md) | Complete brand bible: identity, voice, pricing, visual, SEO keywords, templates |
| **Brand** | [`brand/voice-examples.md`](brand/voice-examples.md) | Extracted voice/terminology tables for quick reference |
| **SEO** | [`seo/strategy.md`](seo/strategy.md) | **Unified SEO/AEO strategy** — landing copy, article structure, measurement funnel |
| **SEO** | [`seo/keywords.md`](seo/keywords.md) | Keyword map (primary/secondary/long-tail), 14-article plan, schema checklist |
| **Content** | [`content/blog-agent-prompt.md`](content/blog-agent-prompt.md) | Agent prompt for generating blog JSON articles (AEO-optimized) |
| **Archive** | [`archive/mcp-hub-vision.md`](archive/mcp-hub-vision.md) | **Deprecated** — IranExpedia MCP Hub architecture vision (deferred, not started) |

---

## Document Status Legend

| Status | Meaning |
|--------|---------|
| ✅ **Active** | Current source of truth, actively maintained |
| 🟢 **In Progress** | Being implemented / updated |
| 📅 **Planned** | Future work, not started |
| 🗃️ **Archive** | Historical/deferred — do not use for current decisions |

---

## Current Sprint Focus (from `roadmap/current.md`)

| Sprint | Theme | Status |
|--------|-------|--------|
| S1 | Store Commerce Core | ✅ Done |
| S2 | SMS + Customers + KPI | ✅ Done |
| S3 | Categories + IG-0/IG-1 | ✅ Categories · IG planned |
| **S4** | **Discounts + IG-2/IG-3** | **🟢 Next** |
| S5 | Inventory + IG-4 | 📅 Planned |
| S6 | Advanced KPI + IG-5/IG-6 | 📅 Planned |

---

## Key Canonical Numbers (from `brand/guide.md`)

| Metric | Value |
|--------|-------|
| Monthly price | ۸۷۰,۰۰۰ تومان |
| Annual price | ۸,۷۰۰,۰۰۰ تومان (10 months paid) |
| Trial | 3 days free, all features |
| Guarantee | 14-day full refund, no questions |
| Migration + domain | ۱,۵۰۰,۰۰۰ تومان one-time, on request |
| Setup time | ~30 minutes |
| Transaction fee | Zibal tariff, separate |

---

## Primary SEO Keywords (from `seo/keywords.md`)

| Priority | Keyword |
|----------|---------|
| **Primary** | فروشگاه‌ساز اینستاگرام |
| **Secondary** | تبدیل پیج اینستاگرام به فروشگاه, اتوماسیون دایرکت اینستاگرام, درگاه پرداخت اینستاگرام |
| **Long-tail** | تحلیل رایگان پیج اینستاگرام, ضمانت بازگشت وجه, ورک‌فلو دایرکت |

---

## Related External References

- **BoxAPI Instagram Skill:** `boxapi-instagram` (Cursor/Claude) — automation API, webhooks, porting checklist
- **Deploy Scripts:** `deploy/deploy.ps1`, `deploy/sync-vps.ps1` (port 3015)
- **Production URLs:** `deploy/PRODUCTION-URLS.md`
- **Marketing Landing:** `deploy/exsora-soon/` → `.\deploy\publish-exsora-landing.ps1`

---

## Maintenance Notes

- **Update `roadmap/current.md`** at sprint boundaries (single source of truth for sprint status)
- **Update `seo/keywords.md`** after 4 weeks of Search Console data (real query volumes)
- **Keep `brand/guide.md`** as canonical for all copy, pricing, voice — do not duplicate in other docs
- **Archive old versions** instead of deleting — move to `archive/` with date suffix if needed