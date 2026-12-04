# Exsora Voice & Terminology Quick Reference

> **Extracted from** [`brand/guide.md`](guide.md) §4–§5  
> **Purpose:** Copy-paste reference for writers, support, UI text

---

## Tone in One Sentence

> Like an experienced peer who has run an Instagram page: direct, confident, no fluff. Formal "شما", not "تو". Short sentences with real numbers/examples.

---

## Do / Don't Quick Check

| ✅ Do | ❌ Don't |
|-------|----------|
| Start with pain, then product | Promise guaranteed revenue/sales |
| Use numbers: 3 sec, 30 min, 870K, 14 days | "Unlimited" for AI |
| Use customer words: "قیمت؟", "موجوده؟", "شماره کارت بدید" | Fake purchases, stats, reviews, customers |
| Separate loss from cost | Fake urgency/timers |
| Qualify AI: "Based on your store data" | Unexplained jargon (API, webhook, SaaS) |
| | Slogans: "انقلابی", "بی‌نظیر", "آینده فروش" |
| | "Transform your business" |

---

## Fixed Vocabulary (Mandatory)

| Say (Correct) | Don't Say (Wrong) |
|---------------|-------------------|
| فروشگاه‌ساز اینستاگرام | پلتفرم تجارت اجتماعی |
| دایرکت | پیام خصوصی، DM |
| پاسخ هوشمند | چت‌بات، ربات |
| ورک‌فلو | فلو، سناریو |
| فول پکیج | پلن طلایی، پریمیوم |
| تحلیل رایگان پیج | آنالیز، اودیت |
| درگاه زیبال | درگاه بانکی عمومی |
| مسیر رسمی متا | API (در متن مشتری) |
| سفارش جامانده | lead از دست رفته |
| تومان | ریال |

---

## Key Messages (Copy-Paste Ready)

| Use Case | Copy |
|----------|------|
| **Main H1** | پیج اینستاگرام خود را به فروشگاه اینترنتی تبدیل کنید |
| **Enemy Line** | بدون شماره کارت، بدون عکس رسید، بدون سفارش جامانده در دایرکت |
| **Entry CTA** | تحلیل رایگان پیج من |
| **Purchase CTA** | شروع رایگان ۳ روزه |
| **Trust Line** | ۳ روز رایگان · اتصال از مسیر رسمی متا · پرداخت با درگاه زیبال |
| **Guarantee Line** | اگر در ۱۴ روز اول راضی نبودید، مبلغ همان ماه کامل برمی‌گردد |
| **Price Line** | ۸۷۰ هزار تومان در ماه، یعنی کمتر از ۳۰ هزار تومان در روز |
| **Comparison Line** | یک ادمین پاره‌وقت ماهانه چند میلیون تومان هزینه دارد و شب‌ها جواب نمی‌دهد |
| **AI Line** | سوال موجودی + سایز + ارسال را در ۳ ثانیه با اطلاعات واقعی فروشگاه جواب می‌دهد |
| **Security Line** | رمز عبور شما به اکسورا داده نمی‌شود؛ فقط از صفحه ورود رسمی متا |

---

## Support Replies (Verbatim)

### "Will my page get banned?"
> خیر. اکسورا فقط از مسیر رسمی متا به پیج وصل می‌شود، رمز عبور شما را نمی‌گیرد و هر زمان می‌توانید دسترسی را از تنظیمات اینستاگرام قطع کنید. ربات‌های غیررسمی که با رمز عبور کار می‌کنند خطر بن دارند؛ اکسورا این‌طور نیست.

### "How much does it cost?"
> فول پکیج ۸۷۰ هزار تومان در ماه است و ۳ روز اول رایگان. همه امکانات (فروشگاه، درگاه، اتوماسیون، ورک‌فلو، پاسخ هوشمند، آمار) در همین پکیج است. اگر در ۱۴ روز اول راضی نبودید، مبلغ همان ماه کامل برمی‌گردد. کارمزد تراکنش طبق تعرفه زیبال جداست.

---

## Ready-to-Use Templates

### Instagram Bio (148 chars)
```
فروشگاه‌ساز اینستاگرام 🛍
پیج‌تان را به فروشگاه با درگاه پرداخت و دایرکت هوشمند تبدیل کنید
۳ روز رایگان · ضمانت ۱۴ روزه
👇 تحلیل رایگان پیج
```

### Meta Description (158 chars)
```
اکسورا پیج اینستاگرام شما را به فروشگاه اینترنتی با درگاه پرداخت، اتوماسیون دایرکت و پاسخ هوشمند تبدیل می‌کند. ۳ روز رایگان، سپس ۸۷۰ هزار تومان ماهانه. ضمانت ۱۴ روزه.
```

---

## Visual Constants (For Designers/Devs)

| Element | Value |
|---------|-------|
| **Font** | Vazirmatn (400, 500, 700, 900) — self-hosted |
| **Primary Red** | `#E11D48` |
| **Dark Red** | `#BE123C` |
| **Background** | `#FAFAFA` |
| **Text** | `#18181B` · Gray `#71717A` · Border `#E4E4E7` |
| **IG Gradient** | `#F58529 → #DD2A7B → #8134AF → #515BD4` |
| **Success Green** | `#22C55E` / bg `#DCFCE7` |
| **AI Purple** | `#6D28D9` / bg `#EDE9FE` |
| **Loss Red (Muted)** | `#B97A84` on `#FBF6F6` |
| **Border Radius** | 18px cards, 999px buttons |
| **CTA Button** | `#E11D48` bg, white text, 16px Vazirmatn Medium, full-width mobile |

---

## Measurement Events (For Analytics)

| Event | Meaning |
|-------|---------|
| `hero_form_submit` | Handle entered in hero form |
| `calculator_used` | Interacted with loss calculator |
| `price_view` | Viewed pricing card |
| `faq_open` | Opened FAQ question (with title) |
| `toast_shown (demo/live)` | Toast displayed |
| `*_cta` | CTA click by location |

---

## Quick SEO Reminders

- **Primary keyword:** فروشگاه‌ساز اینستاگرام (title first, meta, H2 features, H2 FAQ, JSON-LD, AEO def, footer)
- **All H2s = questions/search phrases** (not slogans)
- **First sentence under H2 = standalone answer** (snippet candidate)
- **Numbers + year in titles** (۱۴۰۵, ۱۲ دلیل, ۵ روش)
- **"Free" only where truly free**
- **Consistent name/claims** across site, bio, blog
- **Active schemas:** Organization, SoftwareApplication+offers, FAQPage, HowTo