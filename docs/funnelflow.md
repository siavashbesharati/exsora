# Exsora Focus, Pricing and Landing Page Rebuild (SEO + AEO)

## Summary

- **Focus:** free page analysis («تحلیل رایگان پیج من») is the only top-of-funnel hook. The paid promise is «هیچ سفارشی در دایرکت جا نمی‌ماند» (online payment + DM automation + AI replies). The generic "store builder" message is demoted; Sazito, Portal, Shopfa and Digify all own that.
- **Pricing:** one full package, ۸۷۰٬۰۰۰ تومان/month, 3-day trial, 14-day money-back. New: annual ۸٬۷۰۰٬۰۰۰ تومان (10 months paid, 2 free). Migration + domain stays a ۱٬۵۰۰٬۰۰۰ تومان one-time add-on under the plan, not beside it.
- **Landing page:** the current exsora.ir already follows most of this. The rebuild fixes five things: one CTA in the hero, annual plan, named testimonials slot, internal links to the blog, and answer-first blocks + JSON-LD for search and AI answer engines.
- **Measure:** analyses completed → free accounts → trials → paid. Review after 14 days.

---

## Part 1. Final strategy (reviewed)

### 1.1 What Exsora leads with

| Layer | Message | Why |
|---|---|---|
| Hook (free) | «آدرس پیج را بده، رایگان می‌گوییم کجا مشتری از دست می‌دهی» | Zero effort, personal result, exposes the pain the paid product fixes |
| Habit (free account) | Weekly sales-readiness score + 3 suggestions, each tied to one Exsora feature | Turns a one-time visit into a return visit |
| Aha (3-day trial) | Store draft built from posts, first payment link, first «قیمت» auto-reply | Shows the value before money changes hands |
| Paid | «بدون شماره کارت، بدون عکس رسید، بدون سفارش جامانده در دایرکت» | The outcome sellers actually pay for |

Requirement: the weekly score is a product feature. The page copy below has a block for it; ship the block only when the weekly email or dashboard exists. Until then, use the one-time analysis copy.

### 1.2 Pricing (final)

| Offer | Price | Notes |
|---|---:|---|
| Page analysis + improvement list | رایگان | No signup needed for the first report |
| Full package trial | ۳ روز رایگان | All features, no card |
| Monthly, full package | ۸۷۰٬۰۰۰ تومان | Cancel any time, 14-day refund |
| Annual, full package | ۸٬۷۰۰٬۰۰۰ تومان | Equivalent to ۷۲۵٬۰۰۰ تومان/month; instead of ۱۰٬۴۴۰٬۰۰۰ |
| Independent migration + custom domain | ۱٬۵۰۰٬۰۰۰ تومان one-time | Optional, on request |
| Transaction fee | Zibal tariff | Separate from subscription, stated plainly |

Rules that stay fixed:
1. One tier. No Basic/Pro/Enterprise. If a feature must be limited, limit it in the trial (stated cap), not in a lower plan.
2. Lost-sales estimate and subscription price are shown as two separate numbers, never in one sentence, and the estimate is labelled as not a revenue promise. The current calculator block already does this; keep it word for word.
3. Price is shown after the problem and the fix, never in the first screen's headline. (The small line «۳ روز رایگان، بعد ۸۷۰ هزار تومان» in the top bar is fine; it is transparency, not a pitch.)

### 1.3 Trial activation path (what the product must push)

| Day | Action the trial should force | Feature it proves |
|---|---|---|
| ۱ | Analysis done, posts imported as products | واردسازی از اینستاگرام |
| ۲ | Store activated, one test payment | پرداخت آنلاین |
| ۳ | One «قیمت» automation live, one AI reply seen | اتوماسیون + پاسخ هوشمند |

---

## Part 2. Audit of the current exsora.ir homepage

Read on 03 Dec 2026 [1].

| Element | Status | Finding | Fix |
|---|---|---|---|
| Title tag | Needs work | «فروشگاه‌ساز اینستاگرام اکسورا \| تبدیل پیج به فروشگاه با پرداخت و اتوماسیون دایرکت» runs long; the back half gets cut in results | Shorter title in Part 3 |
| H1 | Pass | Contains «فروشگاه‌ساز اینستاگرام» and the promise | Keep, minor tightening |
| Hero CTA | Needs work | Two competing actions: free analysis and «شروع رایگان ۳ روزه» | One button: «تحلیل رایگان پیج من». Trial becomes step 2 inside the app |
| Answer block («اکسورا چیست؟») | Pass | Good 60-word definition right after the heading | Trim to ~45 words for snippet length |
| Story scroll (DM → analysis → checkout → workflow → stats) | Pass | Strongest section on the page; matches the funnel exactly | Keep |
| Lost-sales calculator | Pass | Two numbers kept separate, disclaimer present | Keep |
| Testimonials | Needs work | Two quotes, no name, page name or niche | Add first name + niche + follower band once permission is collected |
| Pricing block | Needs work | Monthly only; add-on correctly placed below | Add annual toggle; add-on stays below |
| FAQ | Pass | Six real questions, direct answers | Add 3 questions (annual, cancellation, what the free analysis checks); add FAQPage JSON-LD |
| Internal links | Fail | No links from homepage to the 7 blog guides | Add a «راهنماها» strip with 4 links |
| Image alt text | Unknown | Could not verify | Alt text list in Part 3 |
| Schema | Unknown | Not detectable from text | Full JSON-LD in Part 3 |

---

## Part 3. SEO and AEO specification

### 3.1 Target queries

No reliable Persian search-volume data was retrievable for this report, so the ranking below is by intent fit, not volume. Treat it as an assumption to verify in Search Console after 4 weeks.

| Priority | Query | Intent | Page section that answers it |
|---|---|---|---|
| Primary | فروشگاه ساز اینستاگرام | Commercial | H1, «اکسورا چیست؟» |
| Primary | تبدیل پیج اینستاگرام به فروشگاه | Commercial | Hero, how-it-works |
| Secondary | دایرکت خودکار اینستاگرام | Informational → commercial | Automation section + blog link [7] |
| Secondary | درگاه پرداخت برای پیج اینستاگرام | Commercial | Payment section + blog link [3] |
| Secondary | پاسخ خودکار قیمت اینستاگرام | Informational | Workflow section |
| Long tail | تحلیل رایگان پیج اینستاگرام | Navigational to Exsora | Hero CTA |
| Long tail | فروش در دایرکت یا فروشگاه | Comparison | 7-row comparison table |

### 3.2 Meta tags

Title (54 characters):

```headline
فروشگاه‌ساز اینستاگرام اکسورا | پرداخت آنلاین و دایرکت خودکار
```

Meta description (158 characters):

```headline
پیج اینستاگرام را به فروشگاه با درگاه پرداخت و دایرکت خودکار تبدیل کنید. تحلیل رایگان پیج، ۳ روز رایگان، ۸۷۰ هزار تومان ماهانه، ۱۴ روز ضمانت بازگشت وجه.
```

Open Graph title:

```headline
آدرس پیجت را بده؛ رایگان می‌گوییم کجا مشتری از دست می‌دهی
```

URL: keep `https://exsora.ir/` as canonical. Free analysis lives at `app.exsora.ir/start`; do not create a second marketing page for it yet (it would split authority).

### 3.3 Heading map

| Level | Heading | AEO answer under it |
|---|---|---|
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

### 3.4 Internal links (new strip, before the FAQ)

| Anchor text | Target |
|---|---|
| راهنمای تبدیل پیج به فروشگاه با درگاه زیبال | /blog/instagram-page-online-store [3] |
| دایرکت خودکار با API رسمی متا | /blog/instagram-auto-dm-official-api [7] |
| ارسال دایرکت خودکار به کامنت‌گذاران | /blog/instagram-comment-to-dm [6] |
| پاسخ خودکار استوری | /blog/instagram-story-reply-automation [5] |

Each blog post already links back to app.exsora.ir/start; add one contextual link from each post to the homepage with anchor «فروشگاه‌ساز اینستاگرام اکسورا».

### 3.5 Image alt text

| Image | Alt |
|---|---|
| Hero phone mock (DM → paid) | نمونه دایرکت اینستاگرام که با اکسورا به سفارش پرداخت‌شده تبدیل شده |
| Analysis card | گزارش تحلیل رایگان پیج اینستاگرام با امتیاز آمادگی فروش ۶۲ از ۱۰۰ |
| Checkout card | صفحه پرداخت فروشگاه اکسورا با درگاه زیبال |
| Workflow card | پاسخ هوشمند اکسورا به سوال موجودی و ارسال در دایرکت |
| Stats card | داشبورد آمار فروش هفتگی اکسورا |
| Logo | لوگوی اکسورا، فروشگاه‌ساز اینستاگرام |

### 3.6 JSON-LD (place in head, one script)

Only facts visible on the page are marked up. No aggregate rating (no verified review count yet).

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
        {"@type": "Question", "name": "اگر راضی نبودم پولم برمی‌گردد؟", "acceptedAnswer": {"@type": "Answer", "text": "بله. تا ۱۴ روز پس از پرداخت، مبلغ همان ماه کامل برگردانده می‌شود. درخواست از داخل پنل ثبت می‌شود."}},
        {"@type": "Question", "name": "پاسخ هوشمند از کجا جواب می‌دهد؟", "acceptedAnswer": {"@type": "Answer", "text": "از اطلاعات فروشگاه شما: محصولات، قیمت، موجودی، رنگ و سایز و شرایط ارسال. سوال‌های خارج از این اطلاعات به پشتیبان انسانی منتقل می‌شود."}},
        {"@type": "Question", "name": "برای درگاه پرداخت چه مدارکی لازم است؟", "acceptedAnswer": {"@type": "Answer", "text": "اینماد و کد رهگیری مالیاتی. راهنمای مرحله‌به‌مرحله در پنل و وبلاگ اکسورا هست. کارمزد تراکنش طبق تعرفه زیبال جداگانه کسر می‌شود."}}
      ]
    }
  ]
}
```

Validate in Google's Rich Results Test before deploy. Update the FAQ node whenever the on-page FAQ changes; schema must match visible text.

---

## Part 4. Landing page copy (Persian, section by section)

Design constants: RTL, Vazirmatn, background #FAFAFA, primary #E11D48 for every CTA button, white text on red, one CTA label everywhere.

### 4.1 Top bar

```post
۳ روز رایگان · بعد ۸۷۰ هزار تومان ماهانه یا ۸٬۷۰۰٬۰۰۰ تومان سالانه · ۱۴ روز ضمانت بازگشت وجه
```

### 4.2 Hero

Eyebrow:

```headline
فروشگاه‌ساز اینستاگرام برای فروشندگان ایرانی
```

H1:

```headline
پیج اینستاگرام خود را به فروشگاه اینترنتی تبدیل کنید
```

Subheadline:

```post
بدون شماره کارت، بدون عکس رسید، بدون سفارش جامانده در دایرکت.
آدرس پیج را وارد کنید؛ رایگان می‌گوییم کجا مشتری از دست می‌دهید و همان‌جا پیش‌نویس فروشگاه‌تان را از پست‌هایتان می‌سازیم.
```

Single CTA button (used in hero, mid-page and footer):

```cta
تحلیل رایگان پیج من
```

Trust line under the button:

```post
بدون ثبت کارت · اتصال از مسیر رسمی متا · پرداخت با درگاه زیبال
```

Proof line (keep as observed on the current site):

```post
@amirhesam (۳۰۶ هزار فالوور) از اکسورا استفاده می‌کند
```

Hero visual: keep the current phone mock (DM «قیمت این چنده؟» → «پاسخ هوشمند ارسال شد» → «سفارش پرداخت شد» → «فروش این هفته +۳۸٪») plus the brand.exsora.ir store card.

### 4.3 Answer block (AEO), H2 «اکسورا چیست؟»

44 words, placed directly under the heading:

```post
اکسورا یک فروشگاه‌ساز اینستاگرام است که پست‌های پیج شما را به محصول تبدیل می‌کند، فروشگاهی با آدرس اختصاصی و درگاه زیبال می‌سازد و با اتوماسیون دایرکت و پاسخ هوشمند، سوال «قیمت؟» را در چند ثانیه به سفارش تبدیل می‌کند. بدون دانش فنی، با تحلیل رایگان پیج شروع می‌شود.
```

Four stat chips below it:

```post
۰ تومان تحلیل پیج + ۳ روز اول
۸۷۰ هزار تومان ماهانه، فول پکیج
۳۰ دقیقه راه‌اندازی اولیه
۱۴ روز ضمانت بازگشت وجه
```

### 4.4 Story scroll, H2 «فروشگاه اینستاگرام و اتوماسیون دایرکت چطور کار می‌کند؟»

Keep the five existing cards and the five numbered steps from the current page [1]. Only change step 2's closing line so the CTA matches the new single button:

```post
۲. تحلیل رایگان پیج و پیشنهاد بهبود
آدرس پیج را می‌دهید؛ اکسورا بیو، پست‌ها، سرعت پاسخ و مسیر خرید را بررسی می‌کند و دقیقاً می‌گوید کجا مشتری از دست می‌رود. پیش‌نویس فروشگاه همان‌جا از پست‌هایتان ساخته می‌شود. اگر خواستید ادامه بدهید، ۳ روز همه امکانات رایگان است.
کاملاً رایگان، بدون ثبت کارت · فروشگاه شما قبل از پرداخت ساخته می‌شود
```

### 4.5 New section, H2 «تحلیل رایگان پیج اینستاگرام چه چیزی را بررسی می‌کند؟»

List answer (snippet format), then the CTA again:

```post
۱. بیو: آیا مسیر خرید و لینک فروشگاه دارد؟
۲. پست‌ها: چند پست بدون قیمت یا بدون دعوت به خرید است؟
۳. دایرکت: میانگین زمان پاسخ به سوال «قیمت» چقدر است؟
۴. مسیر خرید: مشتری از پست تا پرداخت چند مرحله را دستی طی می‌کند؟
۵. اعتماد: هایلایت نظرات، شرایط ارسال و مرجوعی دیده می‌شود؟

خروجی: امتیاز آمادگی فروش از ۱۰۰، سه نقطه ریزش مشتری به ترتیب اولویت، و برای هر کدام یک اصلاح مشخص.
```

Optional block, enable only when the weekly score ships:

```post
هر هفته یک بار
با حساب رایگان، هر هفته امتیاز جدید پیج و ۳ پیشنهاد تازه را می‌گیرید تا ببینید چه چیزی بهتر شده و قدم بعدی چیست.
```

### 4.6 Features, H2 «فروشگاه‌ساز اینستاگرام اکسورا چه امکاناتی دارد؟»

Intro line and six cards; the two free ones carry the «همیشه رایگان» badge:

```post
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

### 4.7 Lost-sales calculator, H2 «تأخیر در پاسخ دایرکت چقدر فروش کم می‌کند؟»

Keep the current block unchanged [1]: inputs, formula, the two separated numbers, and both disclaimers («این عدد هزینه اکسورا نیست» and «تضمین درآمد نیست»). Replace the closing CTA with the single button label.

### 4.8 Testimonials, H2 «فروشندگان درباره اکسورا چه می‌گویند؟»

Keep the two existing quotes. Add an attribution line to each once the seller agrees (first name, niche, follower band). Do not publish attributions that have not been confirmed; until then keep the quotes as they are on the site.

### 4.9 Comparison, H2 «فروش در دایرکت با فروشگاه اکسورا چه فرقی دارد؟»

Keep the current 7-row table unchanged [1]. It is already in table-snippet format.

### 4.10 Setup, H2 «راه‌اندازی فروشگاه اینستاگرام چقدر طول می‌کشد؟»

Answer line, then the current three steps:

```post
حدود ۳۰ دقیقه برای راه‌اندازی اولیه، همه از داخل اپ؛ نیازی به نصب جداگانه نیست.
```

### 4.11 Pricing, H2 «اکسورا چقدر هزینه دارد؟»

Answer sentence for AEO, then the card with a monthly/annual toggle:

```post
فول پکیج اکسورا ۸۷۰ هزار تومان در ماه یا ۸٬۷۰۰٬۰۰۰ تومان در سال است. ۳ روز اول رایگان، ۱۴ روز ضمانت بازگشت وجه، بدون هزینه راه‌اندازی.
```

Monthly card:

```product-description
فول پکیج، همه امکانات
۳ روز رایگان، بعد
۸۷۰٬۰۰۰ تومان در ماه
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

Annual card:

```product-description
فول پکیج سالانه
۲ ماه مهمان اکسورا باشید
۸٬۷۰۰٬۰۰۰ تومان در سال
معادل ماهانه ۷۲۵٬۰۰۰ تومان به‌جای ۱۰٬۴۴۰٬۰۰۰ تومان
همه امکانات پکیج ماهانه + ۱۴ روز ضمانت بازگشت وجه
```

Guarantee and add-on lines under the cards:

```post
ضمانت ۱۴ روزه بازگشت وجه: اگر در ۱۴ روز اول بعد از پرداخت راضی نبودید، مبلغ همان ماه کامل برمی‌گردد. بدون سوال.

انتقال مستقل + ثبت دامنه اختصاصی: ۱٬۵۰۰٬۰۰۰ تومان، یک بار، فقط در صورت درخواست. ثبت دامنه به نام شما، انتقال فروشگاه روی هاست مستقل و تنظیمات فنی مربوط به آن.

کارمزد تراکنش طبق تعرفه زیبال از هر پرداخت کسر می‌شود و جدا از اشتراک اکسورا است.
```

### 4.12 Guides strip, H2 «راهنماهای اکسورا»

```post
راهنمای تبدیل پیج به فروشگاه با درگاه زیبال
دایرکت خودکار با API رسمی متا
ارسال دایرکت خودکار به کامنت‌گذاران
پاسخ خودکار استوری
```

### 4.13 FAQ, H2 «سوالات پرتکرار»

Keep the six current questions [1]. Add these three:

```post
اشتراک سالانه چه فرقی با ماهانه دارد؟
همان فول پکیج است؛ ۱۰ ماه پرداخت می‌کنید و ۱۲ ماه استفاده می‌کنید. ضمانت ۱۴ روزه برای پرداخت سالانه هم برقرار است.

چطور لغو کنم؟
از داخل پنل مدیریت، با یک کلیک. تا پایان دوره پرداخت‌شده دسترسی دارید و تمدید خودکار انجام نمی‌شود.

تحلیل رایگان پیج دقیقاً چه چیزی را بررسی می‌کند؟
بیو، پست‌های بدون قیمت، سرعت پاسخ دایرکت، مسیر خرید و نشانه‌های اعتماد. خروجی یک امتیاز از ۱۰۰ و سه اصلاح اولویت‌دار است.
```

### 4.14 Final CTA

```headline
همین امروز بفهمید پیج شما کجا مشتری از دست می‌دهد
```

```post
تحلیل رایگان در چند دقیقه آماده می‌شود. اگر خواستید ادامه بدهید، ۳ روز همه امکانات رایگان است و ۱۴ روز ضمانت بازگشت وجه دارید.
```

```cta
تحلیل رایگان پیج من
```

---

## Part 5. Headline variants for testing

Run one at a time for 7 days each, same CTA, same traffic source.

| Variant | Angle | Headline |
|---|---|---|
| A (control) | Transformation | پیج اینستاگرام خود را به فروشگاه اینترنتی تبدیل کنید |
| B | Pain | دیگر هیچ سفارشی در دایرکت جا نمی‌ماند |
| C | Free hook | پیجت کجا مشتری از دست می‌دهد؟ رایگان بفهم |
| D | Outcome + time | از «قیمت؟» تا پرداخت در ۳ ثانیه |

---

## Part 6. Implementation notes

| Item | Spec |
|---|---|
| CTA button | #E11D48 background, white text, 16px Vazirmatn Medium, full-width on mobile |
| CTA count | Hero, after section 4.5, after calculator, pricing, footer: 5 placements, one label |
| Trial CTA | Removed from the public page; appears inside the app after the analysis result |
| Pricing toggle | Default view: monthly. Annual shown on toggle with «۲ ماه رایگان» badge |
| Annual toggle in app | Checkout must support annual before the toggle goes live |
| Weekly score block | Hidden until the weekly email/dashboard ships |
| Testimonial attribution | Hidden until written permission is on file |
| Mobile | Story cards stack vertically; comparison table scrolls horizontally (already handled) |

---

## Part 7. Measurement

Track four steps weekly from launch day:

| Step | Metric | Where |
|---|---|---|
| 1 | Analyses completed | app.exsora.ir/start event |
| 2 | Free accounts created | signup event |
| 3 | Trials started (store activated) | activation event |
| 4 | Paid (monthly vs annual split) | payment event |

Reading the funnel:
- Many analyses, few accounts: the report is not showing enough pain. Make the three leak points more specific.
- Many accounts, few trials: suggestions are not tied clearly enough to a feature. Each suggestion must end with the feature name and a button.
- Many trials, few paid: activation path (Part 1.3) is not being completed. Check which of the three days drops.

---

## Next steps

1. Ship the hero change (single CTA «تحلیل رایگان پیج من») and the new title/meta tags: 1 day.
2. Add annual plan to checkout, then the pricing toggle and the two new FAQ answers: 2 to 3 days.
3. Add the guides strip and the JSON-LD block; validate in Rich Results Test: half a day.
4. Collect written permission from the two quoted sellers and add attributions: this week.
5. Register target queries in Search Console and record baseline impressions before changes go live.
6. Decide on the weekly score feature; if yes, scope the email and enable section 4.5's optional block.
7. Review the four-step funnel after 14 days and pick the next headline variant.