import { z } from "zod";

const faqItem = z
  .object({
    question: z.string().optional(),
    answer: z.string().optional(),
    q: z.string().optional(),
    a: z.string().optional(),
  })
  .refine((f) => (f.question || f.q) && (f.answer || f.a), {
    message: "هر FAQ باید question و answer (یا q و a) داشته باشد",
  });

const sectionStep = z.object({
  title: z.string().optional(),
  body: z.string().min(1),
});

const section = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("h2"),
    title: z.string().min(1),
    body: z.string().optional(),
  }),
  z.object({
    type: z.literal("h3"),
    title: z.string().min(1),
    body: z.string().optional(),
  }),
  z.object({ type: z.literal("p"), body: z.string().min(1) }),
  z.object({
    type: z.literal("ul"),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal("ol"),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal("howto"),
    steps: z.array(sectionStep).min(1),
  }),
  z.object({
    type: z.literal("pros_cons"),
    good: z.array(z.string()).default([]),
    bad: z.array(z.string()).default([]),
  }),
  z.object({
    type: z.literal("table"),
    headers: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())).min(1),
  }),
]);

const articleObjectSchema = z.object({
  title: z.string().min(1),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug: lowercase latin, hyphens only"),
  status: z.enum(["draft", "published"]).default("draft"),
  h1: z.string().min(1).optional(),
  seo: z
    .object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      canonical: z.string().url().optional(),
    })
    .optional(),
  aeo: z.object({
    quickAnswer: z.string().min(1),
    summaryBullets: z.array(z.string().min(1)).default([]),
    metaDescription: z.string().optional(),
  }),
  faq: z.array(faqItem).default([]),
  sections: z.array(section).default([]),
  cta: z
    .object({
      label: z.string().optional(),
      href: z.string().optional(),
    })
    .optional(),
  author: z.string().optional(),
});

/** Aliases: paragraph → p, list → ul, h3 supported */
export function normalizeSectionRaw(section: unknown): unknown {
  if (!section || typeof section !== "object") return section;
  const s = section as Record<string, unknown>;
  const type = String(s.type ?? "").toLowerCase();

  if (type === "paragraph") {
    if (typeof s.body !== "string" || !s.body.trim()) {
      return { type: "p", body: " " };
    }
    return { type: "p", body: s.body };
  }
  if (type === "list") {
    const items = Array.isArray(s.items)
      ? s.items.filter((i) => typeof i === "string" && i.trim())
      : [];
    return { type: "ul", items };
  }
  if (type === "h3") {
    return {
      type: "h3",
      title: typeof s.title === "string" ? s.title : "",
      body: typeof s.body === "string" ? s.body : undefined,
    };
  }
  return section;
}

export function normalizeArticleJson(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const o = { ...(raw as Record<string, unknown>) };
  if (Array.isArray(o.sections)) {
    o.sections = o.sections.map(normalizeSectionRaw);
  }
  return o;
}

export const blogArticleJsonSchema = z.preprocess(
  normalizeArticleJson,
  articleObjectSchema,
);

export type BlogArticleJson = z.infer<typeof articleObjectSchema>;

export function formatZodArticleError(err: z.ZodError): string {
  return err.issues
    .map((i) => {
      const path = i.path.length ? i.path.join(".") : "root";
      return `${path}: ${i.message}`;
    })
    .join("؛ ");
}

export function mapArticleJsonToRow(input: BlogArticleJson) {
  const faq = input.faq.map((f) => ({
    question: (f.question || f.q || "").trim(),
    answer: (f.answer || f.a || "").trim(),
  }));

  const metaTitle = input.seo?.metaTitle ?? input.title;
  const metaDescription =
    input.seo?.metaDescription ??
    input.aeo.metaDescription ??
    input.aeo.quickAnswer.slice(0, 160);

  return {
    slug: input.slug,
    status: input.status,
    title: input.title,
    h1: input.h1 ?? input.title,
    metaTitle,
    metaDescription,
    canonicalUrl: input.seo?.canonical ?? null,
    quickAnswer: input.aeo.quickAnswer,
    summaryBullets: input.aeo.summaryBullets,
    sections: input.sections,
    faq,
    ctaLabel: input.cta?.label ?? "شروع ساخت فروشگاه",
    ctaHref: input.cta?.href ?? "https://app.exsora.ir/start",
    authorName: input.author ?? "اکسورا",
    publishedAt: input.status === "published" ? new Date() : null,
    updatedAt: new Date(),
  };
}

export const BLOG_JSON_EXAMPLE = `{
  "title": "دایرکت خودکار اینستاگرام چیست؟",
  "slug": "instagram-auto-dm",
  "status": "published",
  "aeo": {
    "quickAnswer": "دایرکت خودکار یعنی وقتی کاربر کلمه‌ای مثل «قیمت» می‌فرستد، پاسخ از پیش نوشته‌شده بدون دخالت دست ارسال می‌شود — فقط با حساب Business/Creator و API رسمی متا.",
    "summaryBullets": [
      "پاسخ به کلمات کلیدی در دایرکت و ریپلای استوری",
      "مناسب فروشگاه‌های اینستاگرام",
      "پنجره پاسخ ۲۴ ساعته اینستاگرام"
    ]
  },
  "faq": [
    { "question": "آیا با حساب شخصی کار می‌کند؟", "answer": "خیر؛ باید Business یا Creator باشید." }
  ],
  "sections": [
    { "type": "h2", "title": "چطور کار می‌کند؟" },
    { "type": "paragraph", "body": "متن پاراگراف با نام paragraph هم پذیرفته می‌شود." },
    {
      "type": "howto",
      "steps": [
        { "title": "اتصال پیج", "body": "از ورود رسمی اینستاگرام وصل کنید." },
        { "title": "تعریف کلمه", "body": "مثلاً قیمت یا سایز." }
      ]
    }
  ],
  "cta": { "label": "شروع در اکسورا", "href": "https://app.exsora.ir/start" }
}`;