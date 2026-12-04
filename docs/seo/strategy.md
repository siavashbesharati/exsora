# Exsora SEO & AEO Strategy

> **Merged from:** `seoroadmap.md` (article structure, AEO rules) + `funnelflow.md` (landing copy, SEO spec, measurement)  
> **Status:** Active — implement landing changes first, then article pipeline

---

## Part 1: Core Strategy (from funnelflow.md)

### 1.1 What Exsora Leads With

| Layer | Message | Why |
|-------|---------|-----|
| **Hook (free)** | «آدرس پیج را بده، رایگان می‌گوییم کجا مشتری از دست می‌دهی» | Zero effort, personal result, exposes the pain the paid product fixes |
| **Habit (free account)** | Weekly sales-readiness score + 3 suggestions, each tied to one Exsora feature | Turns a one-time visit into a return visit |
| **Aha (3-day trial)** | Store draft built from posts, first payment link, first «قیمت» auto-reply | Shows the value before money changes hands |
| **Paid** | «بدون شماره کارت، بدون عکس رسید، بدون سفارش جامانده در دایرکت» | The outcome sellers actually pay for |

> **Note:** Weekly score is a product feature. Ship the block only when weekly email/dashboard exists. Until then, use one-time analysis copy.

### 1.2 Pricing (Canonical)

| Offer | Price | Notes |
|-------|-------|-------|
| Page analysis + improvement list | رایگان | No signup needed for first report |
| Full package trial | ۳ روز رایگان | All features, no card |
| Monthly, full package | ۸۷۰,۰۰۰ تومان | Cancel any time, 14-day refund |
| Annual, full package | ۸,۷۰۰,۰۰۰ تومان | Equivalent to ۷۲۵,۰۰۰/month (vs ۱۰,۴۴۰,۰۰۰) |
| Independent migration + custom domain | ۱,۵۰۰,۰۰۰ تومان one-time | Optional, on request |
| Transaction fee | Zibal tariff | Separate from subscription, stated plainly |

**Fixed Rules:**
1. One tier only. No Basic/Pro/Enterprise. Limit features in trial (stated cap), not lower plans.
2. Lost-sales estimate and subscription price = two separate numbers, never in one sentence. Estimate labeled "not a revenue promise."
3. Price shown after problem + fix, never in first-screen headline. (Top bar "۳ روز رایگان، بعد ۸۷۰ هزار تومان" = transparency, not pitch.)

### 1.3 Trial Activation Path (Product Must Push)

| Day | Action | Feature Proven |
|-----|--------|----------------|
| ۱ | Analysis done, posts imported as products | واردسازی از اینستاگرام |
| ۲ | Store activated, one test payment | پرداخت آنلاین |
| ۳ | One «قیمت» automation live, one AI reply seen | اتوماسیون + پاسخ هوشمند |

---

## Part 2: AEO Article Structure (from seoroadmap.md)

### 2.1 Page Shell (HTML/Meta)

| Element | Rule |
|---------|------|
| `<title>` | Primary question or keyword + brand · ~50–60 chars |
| `<meta name="description">` | **Direct answer** in 1–2 sentences (~150–160 chars) |
| `canonical` | One URL only |
| `lang="fa"` `dir="rtl"` | For Persian articles |
| Visible **«آخرین به‌روزرسانی: YYYY-MM-DD»** | Freshness signal |
| `Article` + `FAQPage` JSON-LD | Match visible FAQ; `author` = Organization (اکسورا) |

### 2.2 Body Outline (Fixed Order)

```
H1 — همان سوال/کلمه‌ای که کاربر می‌پرسد (مثلاً «دایرکت خودکار اینستاگرام چیست?»)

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

### 2.3 Writing Rules (Quotable Chunks)

1. **One idea per paragraph** — max ~80 words.
2. **Question-shaped H2/H3** — same as ChatGPT queries: «چطور…», «آیا…», «تفاوت X و Y».
3. **Lead with the answer**, then context (inverted pyramid).
4. **Tables & lists** over long prose — AI extracts these reliably.
5. **Define entities once**: «دایرکت خودکار», «API رسمی متا», «اکسورا».
6. **Avoid**: unsourced claims, promo in quick-answer block, paragraph walls.
7. **Optional «منبع»**: link to Meta docs / official article for E-E-A-T.

### 2.4 FAQ Block Pattern

- **5–8 FAQs per article**. Same text in `FAQPage` schema.
- Each Q = H3 with exact question wording. Answer = 1–3 sentences immediately below.

```markdown
### آیا دایرکت خودکار با حساب شخصی کار می‌کند؟
خیر. اینستاگرام فقط برای حساب حرفه‌ای (Business یا Creator) و از طریق API رسمی اجازهٔ اتوماسیون می‌دهد.

### تفاوت پاسخ آماده و دایرکت خودکار چیست؟
پاسخ آماده متنی است که خودتان دستی می‌فرستید؛ دایرکت خودکار با رسیدن پیام یا کلمهٔ کلیدی، بدون دخالت دست، پاسخ را ارسال می‌کند.
```

### 2.5 Length Guidelines

| Type | Words (Persian) |
|------|-----------------|
| Pillar / hub | 1,200–2,000 |
| Feature page | 800–1,200 |
| FAQ-only support | 400–600 |

**Quality > length:** every H2 must answer **one** intent.

### 2.6 Internal Linking

- Hub → spokes: «پاسخ خودکار اینستاگرام» → «دایرکت خودکار», «کامنت خودکار»
- Every article → `app.exsora.ir/start` with Persian anchor (not "click here")
- Breadcrumb: خانه > راهنما > عنوان مقاله

### 2.7 What NOT to Optimize as AEO

- «جذب فالوور با ربات» — intent & brand risk misaligned with Exsora; separate article with disclaimer or don't write.

### 2.8 Pre-Publish Checklist

- [ ] Quick-answer block readable in first 10 seconds
- [ ] Every H2 standalone-copyable as an answer
- [ ] FAQ in schema matches HTML exactly
- [ ] Update date + organization in schema
- [ ] CTA link once mid-article + once at end
- [x] `https://exsora.ir/sitemap.xml` (home + `/blog` + published articles; `/sitemap.ir` → redirect)

---

## Part 3: Landing Page SEO & AEO Spec (from funnelflow.md Part 3)

### 3.1 Target Queries

| Priority | Query | Intent | Page Section |
|----------|-------|--------|--------------|
| Primary | فروشگاه ساز اینستاگرام | Commercial | H1, «اکسورا چیست؟» |
| Primary | تبدیل پیج اینستاگرام به فروشگاه | Commercial | Hero, how-it-works |
| Secondary | دایرکت خودکار اینستاگرام | Informational → commercial | Automation section + blog link |
| Secondary | درگاه پرداخت برای پیج اینستاگرام | Commercial | Payment section + blog link |
| Secondary | پاسخ خودکار قیمت اینستاگرام | Informational | Workflow section |
| Long tail | تحلیل رایگان پیج اینستاگرام | Navigational to Exsora | Hero CTA |
| Long tail | فروش در دایرکت یا فروشگاه | Comparison | 7-row comparison table |

### 3.2 Meta Tags

**Title (54 chars):**
```
فروشگاه‌ساز اینستاگرام اکسورا | پرداخت آنلاین و دایرکت خودکار
```

**Meta Description (158 chars):**
```
پیج اینستاگرام را به فروشگاه با درگاه پرداخت و دایرکت خودکار تبدیل کنید. تحلیل رایگان پیج، ۳ روز رایگان، ۸۷۰ هزار تومان ماهانه، ۱۴ روز ضمانت بازگشت وجه.
```

**Open Graph Title:**
```
آدرس پیجت را بده؛ رایگان می‌گوییم کجا مشتری از دست می‌دهی
```

**URL:** `https://exsora.ir/` canonical. Free analysis at `app.exsora.ir/start` — no separate marketing page (splits authority).

### 3.3 Heading Map (Landing)

| Level | Heading | AEO Answer Under It |
|-------|---------|---------------------|
| H1 | پیج اینستاگرام خود را به فروشگاه اینترنتی تبدیل کنید | no (hero) |
| H2 | اکسورا چیست؟ | 45-word definition |
| H2 | فروشگاه اینستاگرام و اتوماسیون دایرکت چطور کار می‌کند؟ | 5 numbered steps |
| H2 | تحلیل رایگان پیج اینستاگرام چه چیزی را بررسی می‌کند؟ | 5-item list (new) |
| H2 | فروشگاه‌ساز اینستاگرام اکسورا چه امکاناتی دارد؟ | feature list |
| H2 | تأخیر در پاسخ دایرکت چقدر فروش کم می‌کند؟ | calculator + formula |
| H2 | فروشندگان درباره اکسورا چه می‌گویند؟ | testimonials |
| H2 | فروش در دایرکت با فروشگاه اکسورا چه فرقی دارد؟ | 7-row table |
| H2 | راه‌اندازی فروشگاه اینستاگرام چقدر طول می‌کشد؟ | 3 steps, «حدود ۳۰ دقیقه» |
| H2 | اکسورا چقدر هزینه دارد؟ | price sentence + table (new heading) |
| H2 | راهنماهای اکسورا | 4 internal links (new) |
| H2 | سوالات پرتکرار | 9 Q&A |

### 3.4 Internal Links Strip (Before FAQ)

| Anchor Text | Target |
|-------------|--------|
| راهنمای تبدیل پیج به فروشگاه با درگاه زیبال | `/blog/instagram-page-online-store` |
| دایرکت خودکار با API رسمی متا | `/blog/instagram-auto-dm-official-api` |
| ارسال دایرکت خودکار به کامنت‌گذاران | `/blog/instagram-comment-to-dm` |
| پاسخ خودکار استوری | `/blog/instagram-story-reply-automation` |

> Each blog post links back to `app.exsora.ir/start`; add contextual link from each post to homepage with anchor «فروشگاه‌ساز اینستاگرام اکسورا».

### 3.5 Image Alt Text

| Image | Alt |
|-------|-----|
| Hero phone mock (DM → paid) | نمونه دایرکت اینستاگرام که با اکسورا به سفارش پرداخت‌شده تبدیل شده |
| Analysis card | گزارش تحلیل رایگان پیج اینستاگرام با امتیاز آمادگی فروش ۶۲ از ۱۰۰ |
| Checkout card | صفحه پرداخت فروشگاه اکسورا با درگاه زیبال |
| Workflow card | پاسخ هوشمند اکسورا به سوال موجودی و ارسال در دایرکت |
| Stats card | داشبورد آمار فروش هفتگی اکسورا |
| Logo | لوگوی اکسورا، فروشگاه‌ساز اینستاگرام |

### 3.6 JSON-LD (Single Script in `<head>`)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://exsora.ir/#org",
      "name": "اکسورا",
      "alternateName": "Exsora",
      "url": "https://exsora.ir/",
      "logo": "https://exsora.ir/assets/exsora-logo.png",
      "sameAs": ["https://www.instagram.com/exsora.shop"]
    },
    {
      "@type": "WebSite",
      "@id": "https://exsora.ir/#website",
      "url": "https://exsora.ir/",
      "name": "اکسورا | فروشگاه‌ساز اینستاگرام",
      "inLanguage": "fa-IR",
      "publisher": {"@id": "https://exsora.ir/#org"}
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://exsora.ir/#app",
      "name": "اکسورا",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "inLanguage": "fa-IR",
      "description": "فروشگاه‌ساز اینستاگرام برای فروشندگان ایرانی: واردسازی محصولات از پیج، فروشگاه اختصاصی، درگاه پرداخت زیبال، اتوماسیون دایرکت و پاسخ هوشمند.",
      "url": "https://exsora.ir/",
      "offers": [
        {
          "@type": "Offer",
          "name": "فول پکیج ماهانه",
          "price": "870000",
          "priceCurrency": "IRR",
          "priceSpecification": {"@type": "UnitPriceSpecification", "price": "870000", "priceCurrency": "IRR", "unitText": "ماه", "billingDuration": "P1M"},
          "url": "https://app.exsora.ir/start"
        },
        {
          "@type": "Offer",
          "name": "فول پکیج سالانه",
          "price": "8700000",
          "priceCurrency": "IRR",
          "priceSpecification": {"@type": "UnitPriceSpecification", "price": "8700000", "priceCurrency": "IRR", "unitText": "سال", "billingDuration": "P1Y"},
          "url": "https://app.exsora.ir/start"
        }
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://exsora.ir/#faq",
      "mainEntity": [
        {"@type": "Question", "name": "تحلیل رایگان پیج اینستاگرام واقعاً رایگان است؟", "acceptedAnswer": {"@type": "Answer", "text": "بله. آدرس پیج عمومی را وارد می‌کنید و بدون ثبت کارت، امتیاز آمادگی فروش و فهرست نقاط ریزش مشتری را می‌گیرید. ۳ روز اول فول پکیج هم رایگان است."}},
        {"@type": "Question", "name": "اکسورا چقدر هزینه دارد؟", "acceptedAnswer": {"@type": "Answer", "text": "فول پکیج ۸۷۰ هزار تومان در ماه یا ۸ میلیون و ۷۰۰ هزار تومان در سال است و ۳ روز اول رایگان. انتقال مستقل و دامنه اختصاصی فقط در صورت درخواست، یک بار ۱٬۵۰۰٬۰۰۰ تومان هزینه دارد."}},
        {"@type": "Question", "name": "اتصال اینستاگرام به اکسورا برای پیج خطر دارد؟", "acceptedAnswer": {"@type": "Answer", "text": "خیر. اتصال فقط از مسیر رسمی متا انجام می‌شود، رمز عبور به اکسورا داده نمی‌شود و حساب باید Business یا Creator باشد. دسترسی را هر زمان می‌توانید از تنظیمات اینستاگرام قطع کنید."}},
        {"@type": "Question", "name": "اگر راضی نبودم پولم برمی‌گرد؟", "acceptedAnswer": {"@type": "Answer", "text": "بله. تا ۱۴ روز پس از پرداخت، مبلغ همان ماه کامل برگردانده می‌شود. درخواست از داخل پنل ثبت می‌شود."}},
        {"@type": "Question", "name": "پاسخ هوشمند از کجا جواب می‌دهد؟", "acceptedAnswer": {"@type": "Answer", "text": "از اطلاعات فروشگاه شما: محصولات، قیمت، موجودی، رنگ و سایز و شرایط ارسال. سوال‌های خارج از این اطلاعات به پشتیبان انسانی منتقل می‌شود."}},
        {"@type": "Question", "name": "برای درگاه پرداخت چه مدارکی لازم است؟", "acceptedAnswer": {"@type": "Answer", "text": "اینماد و کد رهگیری مالیاتی. راهنمای مرحله‌به‌مرحله در پنل و وبلاگ اکسورا هست. کارمزد تراکنش طبق تعرفه زیبال جداگانه کسر می‌شود."}}
      ]
    }
  ]
}
```

> Validate in Google Rich Results Test before deploy. Update FAQ node when on-page FAQ changes; schema must match visible text.

---

## Part 4: Landing Page Copy (Persian, Section by Section)

> **Design Constants:** RTL, Vazirmatn, bg `#FAFAFA`, primary `#E11D48` for every CTA, white text on red, **one CTA label everywhere**.

### 4.1 Top Bar
```
۳ روز رایگان · بعد ۸۷۰ هزار تومان ماهانه یا ۸,۷۰۰,۰۰۰ تومان سالانه · ۱۴ روز ضمانت بازگشت وجه
```

### 4.2 Hero

**Eyebrow:**
```
فروشگاه‌ساز اینستاگرام برای فروشندگان ایرانی
```

**H1:**
```
پیج اینستاگرام خود را به فروشگاه اینترنتی تبدیل کنید
```

**Subheadline:**
```
بدون شماره کارت، بدون عکس رسید، بدون سفارش جامانده در دایرکت.
آدرس پیج را وارد کنید؛ رایگان می‌گوییم کجا مشتری از دست می‌دهید و همان‌جا پیش‌نویس فروشگاه‌تان را از پست‌هایتان می‌سازید.
```

**Single CTA Button** (hero, mid-page, footer):
```
تحلیل رایگان پیج من
```

**Trust Line:**
```
بدون ثبت کارت · اتصال از مسیر رسمی متا · پرداخت با درگاه زیبال
```

**Proof Line:**
```
@amirhesam (۳۰۶ هزار فالوور) از اکسورا استفاده می‌کند
```

**Hero Visual:** Current phone mock (DM «قیمت این چنده؟» → «پاسخ هوشمند ارسال شد» → «سفارش پرداخت شد» → «فروش این هفته +۳۸٪») + brand.exsora.ir store card.

### 4.3 Answer Block (AEO), H2 «اکسورا چیست؟»
44 words, directly under heading:
```
اکسورا یک فروشگاه‌ساز اینستاگرام است که پست‌های پیج شما را به محصول تبدیل می‌کند، فروشگاهی با آدرس اختصاصی و درگاه زیبال می‌سازد و با اتوماسیون دایرکت و پاسخ هوشمند، سوال «قیمت؟» را در چند ثانیه به سفارش تبدیل می‌کند. بدون دانش فنی، با تحلیل رایگان پیج شروع می‌شود.
```

**Four Stat Chips:**
```
۰ تومان تحلیل پیج + ۳ روز اول
۸۷۰ هزار تومان ماهانه، فول پکیج
۳۰ دقیقه راه‌اندازی اولیه
۱۴ روز ضمانت بازگشت وجه
```

### 4.4 Story Scroll, H2 «فروشگاه اینستاگرام و اتوماسیون دایرکت چطور کار می‌کند؟»
Keep 5 existing cards + 5 numbered steps. Update step 2 closing to match new CTA:

```
۲. تحلیل رایگان پیج و پیشنهاد بهبود
آدرس پیج را می‌دهید؛ اکسورا بیو، پست‌ها، سرعت پاسخ و مسیر خرید را بررسی می‌کند و دقیقاً می‌گوید کجا مشتری از دست می‌رود. پیش‌نویس فروشگاه همان‌جا از پست‌هایتان ساخته می‌شود. اگر خواستید ادامه بدهید، ۳ روز همه امکانات رایگان است.
کاملاً رایگان، بدون ثبت کارت · فروشگاه شما قبل از پرداخت ساخته می‌شود
```

### 4.5 New Section, H2 «تحلیل رایگان پیج اینستاگرام چه چیزی را بررسی می‌کند؟»
```
۱. بیو: آیا مسیر خرید و لینک فروشگاه دارد؟
۲. پست‌ها: چند پست بدون قیمت یا بدون دعوت به خرید است؟
۳. دایرکت: میانگین زمان پاسخ به سوال «قیمت» چقدر است؟
۴. مسیر خرید: مشتری از پست تا پرداخت چند مرحله را دستی طی می‌کند؟
۵. اعتماد: هایلایت نظرات، شرایط ارسال و مرجوعی دیده می‌شود؟

خروجی: امتیاز آمادگی فروش از ۱۰۰، سه نقطه ریزش مشتری به ترتیب اولویت، و برای هر کدام یک اصلاح مشخص.
```

**Optional (enable when weekly score ships):**
```
هر هفته یک بار
با حساب رایگان، هر هفته امتیاز جدید پیج و ۳ پیشنهاد تازه را می‌گیرید تا ببینید چه چیزی بهتر شده و قدم بعدی چیست.
```

### 4.6 Features, H2 «فروشگاه‌ساز اینستاگرام اکسورا چه امکاناتی دارد؟»
```
بدون افزونه، بدون پلن‌های تودرتو. همه این‌ها در فول پکیج است.

همیشه رایگان · تحلیل پیج
امتیاز آمادگی فروش و نقاط ریزش مشتری در بیو، پست‌ها، دایرکت و مسیر خرید.

همیشه رایگان · پیشنهاد بهبود
فهرست اولویت‌بندی‌شده اصلاحات: چه چیزی را اول درست کنید تا سریع‌تر به فروش برسید.

فروشگاه اختصاصی + پرداخت آنلاین
محصولات از پست‌ها وارد می‌شوند، فروشگاه روی آدرس برند شما بالا می‌آید و مشتری از درگاه زیبال پرداخت می‌کند؛ حتی ساعت ۲ شب.

اتوماسیون اینستاگرام
کامنت «قیمت» و ریپلای استوری به‌صورت خودکار به دایرکتی با لینک خرید تبدیل می‌شود.

ورک‌فلو و پاسخ هوشمند
سوال‌های چندبخشی مثل موجودی + سایز + زمان ارسال با اطلاعات واقعی فروشگاه جواب داده می‌شود؛ سوال‌های حساس به پشتیبان انسانی می‌رود.

آمار و تحلیل فروش
سفارش‌ها، مبلغ فروش، نرخ تبدیل دایرکت به سفارش و پست‌های پرفروش، هفته به هفته.
```

### 4.7 Lost-Sales Calculator, H2 «تأخیر در پاسخ دایرکت چقدر فروش کم می‌کند؟»
Keep current block unchanged: inputs, formula, two separated numbers, both disclaimers («این عدد هزینه اکسورا نیست» and «تضمین درآمد نیست»). Replace closing CTA with single button label.

### 4.8 Testimonials, H2 «فروشندگان درباره اکسورا چه می‌گویند؟»
Keep two existing quotes. Add attribution line (first name, niche, follower band) once seller agrees. Do not publish unconfirmed attributions.

### 4.9 Comparison, H2 «فروش در دایرکت با فروشگاه اکسورا چه فرقی دارد؟»
Keep current 7-row table unchanged (table-snippet format).

### 4.10 Setup, H2 «راه‌اندازی فروشگاه اینستاگرام چقدر طول می‌کشد؟»
```
حدود ۳۰ دقیقه برای راه‌اندازی اولیه، همه از داخل اپ؛ نیازی به نصب جداگانه نیست.
```
Then current three steps.

### 4.11 Pricing, H2 «اکسورا چقدر هزینه دارد؟»
**Answer sentence:**
```
فول پکیج اکسورا ۸۷۰ هزار تومان در ماه یا ۸,۷۰۰,۰۰۰ تومان در سال است. ۳ روز اول رایگان، ۱۴ روز ضمانت بازگشت وجه، بدون هزینه راه‌اندازی.
```

**Monthly Card:**
```
فول پکیج، همه امکانات
۳ روز رایگان، بعد
۸۷۰,۰۰۰ تومان در ماه
کمتر از ۳۰ هزار تومان در روز؛ هر وقت خواستید لغو کنید.

✓ تحلیل پیج و پیشنهاد بهبود رایگان
✓ فروشگاه اختصاصی با نام برند شما
✓ واردسازی محصولات از اینستاگرام
✓ درگاه پرداخت زیبال
✓ اتوماسیون اینستاگرام (کامنت و استوری)
✓ ورک‌فلو دایرکت‌های پیچیده
✓ پاسخ هوشمند با هوش مصنوعی
✓ آمار و تحلیل فروش + پشتیبانی فارسی
```

**Annual Card:**
```
فول پکیج سالانه
۲ ماه مهمان اکسورا باشید
۸,۷۰۰,۰۰۰ تومان در سال
معادل ماهانه ۷۲۵,۰۰۰ تومان به‌جای ۱۰,۴۴۰,۰۰۰ تومان
همه امکانات پکیج ماهانه + ۱۴ روز ضمانت بازگشت وجه
```

**Guarantee + Add-on:**
```
ضمانت ۱۴ روزه بازگشت وجه: اگر در ۱۴ روز اول بعد از پرداخت راضی نبودید، مبلغ همان ماه کامل برمی‌گردد. بدون سوال.

انتقال مستقل + ثبت دامنه اختصاصی: ۱,۵۰۰,۰۰۰ تومان، یک بار، فقط در صورت درخواست. ثبت دامنه به نام شما، انتقال فروشگاه روی هاست مستقل و تنظیمات فنی مربوط به آن.

کارمزد تراکنش طبق تعرفه زیبال از هر پرداخت کسر می‌شود و جدا از اشتراک اکسورا است.
```

### 4.12 Guides Strip, H2 «راهنماهای اکسورا»
```
راهنمای تبدیل پیج به فروشگاه با درگاه زیبال
دایرکت خودکار با API رسمی متا
ارسال دایرکت خودکار به کامنت‌گذاران
پاسخ خودکار استوری
```

### 4.13 FAQ, H2 «سوالات پرتکرار»
Keep 6 current. Add:
```
اشتراک سالانه چه فرقی با ماهانه دارد؟
همان فول پکیج است؛ ۱۰ ماه پرداخت می‌کنید و ۱۲ ماه استفاده می‌کنید. ضمانت ۱۴ روزه برای پرداخت سالانه هم برقرار است.

چطور لغو کنم؟
از داخل پنل مدیریت، با یک کلیک. تا پایان دوره پرداخت‌شده دسترسی دارید و تمدید خودکار انجام نمی‌شود.

تحلیل رایگان پیج دقیقاً چه چیزی را بررسی می‌کند؟
بیو، پست‌های بدون قیمت، سرعت پاسخ دایرکت، مسیر خرید و نشانه‌های اعتماد. خروجی یک امتیاز از ۱۰۰ و سه اصلاح اولویت‌دار است.
```

### 4.14 Final CTA
```
همین امروز بفهمید پیج شما کجا مشتری از دست می‌دهد

تحلیل رایگان در چند دقیقه آماده می‌شود. اگر خواستید ادامه بدهید، ۳ روز همه امکانات رایگان است و ۱۴ روز ضمانت بازگشت وجه دارید.

تحلیل رایگان پیج من
```

---

## Part 5: Headline Variants for Testing (7 days each, same CTA/traffic)

| Variant | Angle | Headline |
|---------|-------|----------|
| A (control) | Transformation | پیج اینستاگرام خود را به فروشگاه اینترنتی تبدیل کنید |
| B | Pain | دیگر هیچ سفارشی در دایرکت جا نمی‌ماند |
| C | Free hook | پیجت کجا مشتری از دست می‌دهد؟ رایگان بفهم |
| D | Outcome + time | از «قیمت؟» تا پرداخت در ۳ ثانیه |

---

## Part 6: Implementation Notes

| Item | Spec |
|------|------|
| CTA button | `#E11D48` bg, white text, 16px Vazirmatn Medium, full-width mobile |
| CTA count | Hero, after 4.5, after calculator, pricing, footer = 5 placements, one label |
| Trial CTA | Removed from public page; appears in app after analysis result |
| Pricing toggle | Default: monthly. Annual on toggle with «۲ ماه رایگان» badge |
| Annual toggle in app | Checkout must support annual before toggle goes live |
| Weekly score block | Hidden until weekly email/dashboard ships |
| Testimonial attribution | Hidden until written permission on file |
| Mobile | Story cards stack vertically; comparison table scrolls horizontally |

---

## Part 7: Measurement Funnel (Track Weekly from Launch)

| Step | Metric | Where |
|------|--------|-------|
| 1 | Analyses completed | `app.exsora.ir/start` event |
| 2 | Free accounts created | signup event |
| 3 | Trials started (store activated) | activation event |
| 4 | Paid (monthly vs annual split) | payment event |

**Reading the Funnel:**
- Many analyses, few accounts → report not showing enough pain; make 3 leak points more specific
- Many accounts, few trials → suggestions not tied to features; each suggestion ends with feature name + button
- Many trials, few paid → activation path (Part 1.3) not completing; check which day drops

---

## Part 8: Article Production Pipeline

### Agent Prompt
Full prompt for ChatGPT/Claude/Cursor: [`content/blog-agent-prompt.md`](../content/blog-agent-prompt.md)

### JSON Publish
Paste raw JSON at **`/platform/blog`** (super-admin OTP). Schema: `src/lib/blog/article-json.ts` (`BLOG_JSON_EXAMPLE`).

Public URL: **`https://exsora.ir/blog/{slug}`** (nginx proxies `/blog` → Next app).

**Section `type` aliases:** `paragraph` → `p`, `list` → `ul`. Also: `h2`, `h3`, `howto`, `ol`, `pros_cons`, `table`.

### 14-Article Plan (from Brand Guide)

| # | Cluster | Title | Target Keyword |
|---|---------|-------|----------------|
| 1 | AI in DM | وصل کردن هوش مصنوعی به دایرکت اینستاگرام: راهنمای کامل ۱۴۰۵ | وصل کردن هوش مصنوعی به اینستاگرام |
| 2 | AI in DM | آیا می‌شود ChatGPT را مستقیم به پیج اینستاگرام وصل کرد؟ | وصل کردن چت جی پی تی به اینستاگرام |
| 3 | AI in DM | دایرکت هوشمند اینستاگرام چیست و چه فرقی با پاسخ خودکار معمولی دارد؟ | دایرکت هوشمند اینستاگرام |
| 4 | AI in DM | پاسخ خودکار به کامنت «قیمت» در اینستاگرام: آموزش گام‌به‌گام | پاسخ خودکار کامنت قیمت |
| 5 | Security | ربات دایرکت اینستاگرام بدون بن شدن: فرق API رسمی متا با ربات‌های غیررسمی | ربات اینستاگرام بن |
| 6 | Security | اتصال پیج اینستاگرام به API رسمی متا: چه دسترسی‌هایی می‌دهد و چه چیزی نمی‌دهد | اتصال پیج به API متا |
| 7 | Analysis | چرا پیج اینستاگرام من رشد نمی‌کند؟ ۱۲ دلیل و راه‌حل | چرا پیج اینستاگرام رشد نمی‌کند |
| 8 | Analysis | آنالیز رایگان پیج اینستاگرام: ۸ چیزی که باید قبل از تبلیغات بررسی کنید | آنالیز پیج اینستاگرام رایگان |
| 9 | Analysis | چرا فالوور دارم ولی فروش ندارم؟ نقاط ریزش مشتری | فالوور دارم فروش ندارم |
| 10 | Payments | چطور برای پیج اینستاگرام اینماد بگیریم؟ راهنمای گام‌به‌گام ۱۴۰۵ | اینماد برای پیج اینستاگرام |
| 11 | Payments | کارت‌به‌کارت یا درگاه پرداخت؟ مقایسه واقعی | درگاه پرداخت برای اینستاگرام |
| 12 | Payments | کد رهگیری مالیاتی برای فروشنده اینستاگرام | کد رهگیری مالیاتی اینستاگرام |
| 13 | Store/Pricing | فروشگاه‌ساز اینستاگرام چیست؟ مقایسه ۵ روش | فروشگاه‌ساز اینستاگرام |
| 14 | Store/Pricing | قیمت‌گذاری محصول در اینستاگرام: ۷ اشتباه رایج و فرمول ساده | قیمت‌گذاری محصول اینستاگرام |

**Weekly Order:** 5, 1, 7, 13, 4, 10, 9, 3, 11, 2, 8, 6, 14, 12

---

## Part 9: Known Gaps & Actions

| # | Gap | Action |
|---|-----|--------|
| 1 | Search volume unverified | Connect Search Console; after 4 weeks rewrite H2s based on real queries |
| 2 | Landing needs supporting articles | Publish 5 priority articles (Enamad, Meta API, Auto-comment, Card vs Gateway, Pricing) — all link to landing |
| 3 | Images are Unsplash stock | Replace with real app/store screenshots; add keyword-rich alt text |
| 4 | Font from Google Fonts | Self-host Vazirmatn on `exsora.ir` (affects LCP/ranking) |
| 5 | Weekly score feature undecided | Scope email/dashboard; enable Part 4.5 optional block if yes |

---

## Part 10: Next Steps (Priority Order)

1. **Hero change** — single CTA «تحلیل رایگان پیج من» + new title/meta tags: 1 day
2. **Annual plan in checkout** → pricing toggle + 2 new FAQ answers: 2–3 days
3. **Guides strip + JSON-LD** → validate in Rich Results Test: ½ day
4. **Collect testimonial permissions** → add attributions: this week
5. **Search Console baseline** → register target queries before changes: now
6. **Decide weekly score** → scope email if yes: this week
7. **Review funnel after 14 days** → pick next headline variant