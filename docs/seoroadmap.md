# SEO / AEO content — Exsora (اکسورا)

## AEO article structure (AI + Google)

**AEO** = Answer Engine Optimization: write so humans *and* AI overviews (Google AI Overviews, ChatGPT, Perplexity, etc.) can **quote one clear answer** per question.

### 1. Page shell (HTML / meta)

| Element | Rule |
|--------|------|
| `<title>` | Primary question or keyword + brand · ~50–60 chars |
| `<meta name="description">` | **Direct answer** in 1–2 sentences (~150–160 chars) |
| `canonical` | One URL only |
| `lang="fa"` `dir="rtl"` | For Persian articles |
| Visible **«آخرین به‌روزرسانی: YYYY-MM-DD»** | Freshness signal |
| `Article` + `FAQPage` JSON-LD | Match visible FAQ; `author` = Organization (اکسورا) |

### 2. Body outline (fixed order)

```
H1 — همان سوال/کلمه‌ای که کاربر می‌پرسد (مثلاً «دایرکت خودکار اینستاگرام چیست؟»)

【بلوک پاسخ فوری — ۲–۴ جمله، بدون مقدمه طولانی】
تعریف + آیا ممکن است + پیش‌نیاز اصلی (مثلاً Business/Creator + API رسمی)

【خلاصه در ۳ bullet】
- چه کاری می‌کند
- برای چه کسی است
- یک محدودیت مهم (مثلاً پنجره ۲۴ ساعته)

H2 — دایرکت خودکار اینستاگرام چیست؟
پاراگراف کوتاه + جدول «تفاوت با پاسخ آماده» (۲ ستون)

H2 — چطور کار می‌کند؟ (HowTo)
numbered steps (۳–۶ قدم) — هر قدم یک جمله + یک زیرbullet

H2 — چه زمانی استفاده کنیم / چه زمانی نه؟
دو لیست: «مناسب» | «نامناسب»

H2 — پیش‌نیازها و محدودیت‌های اینستاگرام
لیست fact-based (۲۴ ساعت، یک DM per comment، فقط Business…)

H2 — سوالات متداول (FAQ)
هر سوال = H3 با عنوان سوال **کلمه‌به‌کلمه**
بلافاصله زیرش پاسخ **۱–۳ جمله** (نه پاراگراف بلند)

H2 — جمع‌بندی
۲ جمله + CTA به https://app.exsora.ir/start

---
در پانویس: درباره اکسورا (یک پاراگراف) + لینک تماس
```

### 3. Writing rules (quotable chunks)

1. **One idea per paragraph** — max ~80 words.
2. **Question-shaped H2/H3** — همان‌طور که در ChatGPT می‌پرسند: «چطور…»، «آیا…»، «تفاوت X و Y».
3. **Lead with the answer**, then context (inverted pyramid).
4. **Tables & lists** over long prose — AI extracts these reliably.
5. **Define entities once**: «دایرکت خودکار»، «API رسمی متا»، «اکسورا».
6. **Avoid**: ادعای بدون منبع، تبلیغ در بلوک پاسخ فوری، paragraph walls.
7. **Optional «منبع»**: لینک به مستندات متا / مقالهٔ رسمی برای E-E-A-T.

### 4. FAQ block (copy-paste pattern)

Use **5–8** FAQs per article. Same text in `FAQPage` schema.

```markdown
### آیا دایرکت خودکار با حساب شخصی کار می‌کند؟
خیر. اینستاگرام فقط برای حساب حرفه‌ای (Business یا Creator) و از طریق API رسمی اجازهٔ اتوماسیون می‌دهد.

### تفاوت پاسخ آماده و دایرکت خودکار چیست؟
پاسخ آماده متنی است که خودتان دستی می‌فرستید؛ دایرکت خودکار با رسیدن پیام یا کلمهٔ کلیدی، بدون دخالت دست، پاسخ را ارسال می‌کند.
```

### 5. Length

| Type | Words (Persian) |
|------|-----------------|
| Pillar / hub | 1,200–2,000 |
| Feature page | 800–1,200 |
| FAQ-only support | 400–600 |

Quality > length: every H2 must answer **one** intent.

### 6. Internal linking

- Hub → spokes: «پاسخ خودکار اینستاگرام» → «دایرکت خودکار»، «کامنت خودکار»
- Every article → `app.exsora.ir/start` with anchor فارسی (نه فقط «اینجا کلیک کنید»)
- Breadcrumb: خانه > راهنما > عنوان مقاله

### 7. What *not* to optimize as AEO

- «جذب فالوور با ربات» — intent و ریسک برند با اکسورا هم‌خوان نیست؛ مقالهٔ جدا با disclaimer یا اصلاً ننویسید.

### 8. Checklist before publish

- [ ] بلوک پاسخ فوری در ۱۰ ثانیه اول قابل خواندن است
- [ ] هر H2 را می‌توان به‌تنهایی به عنوان پاسخ کپی کرد
- [ ] FAQ در schema و HTML یکسان است
- [ ] تاریخ به‌روزرسانی و سازمان در schema
- [ ] لینک CTA یکبار در میانه + یکبار در پایان
- [x] `https://exsora.ir/sitemap.xml` (خانه + `/blog` + مقالات منتشرشده؛ `/sitemap.ir` → redirect)

### Agent prompt (copy-paste JSON generator)

Full prompt for ChatGPT/Claude/Cursor: [`blog-json-agent-prompt.md`](./blog-json-agent-prompt.md)

### 10. JSON publish (platform admin)

Paste at **`/platform/blog`** (super-admin OTP). Schema: `src/lib/blog/article-json.ts` (`BLOG_JSON_EXAMPLE`).

Public URL: **`https://exsora.ir/blog/{slug}`** (nginx proxies `/blog` → Next app).

**Section `type` aliases:** `paragraph` → `p`, `list` → `ul`. Also: `h2`, `h3`, `howto`, `ol`, `pros_cons`, `table`.

### 9. Related skills (optional install)

- `coreyhaines31/marketingskills@ai-seo` — AEO/GEO depth
- `coreyhaines31/marketingskills@schema` — structured data
- `coreyhaines31/marketingskills@seo-audit` — technical + on-page