import Link from "next/link";
import type { BlogPost } from "@/db/schema";
import { blogPublicUrl } from "@/lib/blog/marketing-url";
import { BRAND_NAME_FA } from "@/lib/brand";

type Section = {
  type: string;
  title?: string;
  body?: string;
  items?: string[];
  steps?: { title?: string; body: string }[];
  good?: string[];
  bad?: string[];
  headers?: string[];
  rows?: string[][];
};

function renderSection(section: Section, index: number) {
  switch (section.type) {
    case "h2":
      return (
        <section key={index} className="mt-10">
          <h2 className="text-xl font-bold text-zinc-900">{section.title}</h2>
          {section.body ? (
            <p className="mt-3 text-base leading-8 text-zinc-700">{section.body}</p>
          ) : null}
        </section>
      );
    case "h3":
      return (
        <div key={index} className="mt-8">
          <h3 className="text-lg font-semibold text-zinc-900">{section.title}</h3>
          {section.body ? (
            <p className="mt-2 text-base leading-8 text-zinc-700">{section.body}</p>
          ) : null}
        </div>
      );
    case "p":
      return (
        <p key={index} className="mt-4 text-base leading-8 text-zinc-700">
          {section.body}
        </p>
      );
    case "ul":
      return (
        <ul key={index} className="mt-4 list-disc space-y-2 pr-5 text-zinc-700">
          {section.items?.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={index} className="mt-4 list-decimal space-y-2 pr-5 text-zinc-700">
          {section.items?.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case "howto":
      return (
        <ol key={index} className="mt-4 space-y-4">
          {section.steps?.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-50 text-sm font-bold text-rose-600">
                {i + 1}
              </span>
              <div>
                {step.title ? (
                  <p className="font-semibold text-zinc-800">{step.title}</p>
                ) : null}
                <p className="text-sm leading-7 text-zinc-600">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "pros_cons":
      return (
        <div
          key={index}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <p className="mb-2 text-sm font-semibold text-emerald-800">مناسب</p>
            <ul className="list-disc space-y-1 pr-4 text-sm text-zinc-700">
              {section.good?.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <p className="mb-2 text-sm font-semibold text-amber-900">نامناسب</p>
            <ul className="list-disc space-y-1 pr-4 text-sm text-zinc-700">
              {section.bad?.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      );
    case "table":
      return (
        <div key={index} className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[280px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50">
                {section.headers?.map((h) => (
                  <th key={h} className="px-3 py-2 text-right font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows?.map((row, ri) => (
                <tr key={ri} className="border-b border-zinc-100">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-zinc-700">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return null;
  }
}

export function BlogArticleView({ post }: { post: BlogPost }) {
  const sections = (post.sections ?? []) as Section[];
  const faq = post.faq ?? [];
  const bullets = post.summaryBullets ?? [];

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <header className="mb-8">
        <Link
          href="/blog"
          className="text-sm font-medium text-rose-600 hover:underline"
        >
          ← وبلاگ {BRAND_NAME_FA}
        </Link>
        <p className="mt-4 text-xs text-zinc-500">
          آخرین به‌روزرسانی:{" "}
          {post.updatedAt.toLocaleDateString("fa-IR")}
        </p>
        <h1 className="mt-3 text-2xl font-extrabold leading-snug text-zinc-900 sm:text-3xl">
          {post.h1 ?? post.title}
        </h1>
      </header>

      <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5 text-base leading-8 text-zinc-800">
        {post.quickAnswer}
      </div>

      {bullets.length > 0 ? (
        <ul className="mt-6 space-y-2 text-sm text-zinc-700">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2">
              <span className="text-rose-500">•</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-8">
        {sections.map((s, i) => renderSection(s, i))}
      </div>

      {faq.length > 0 ? (
        <section className="mt-12" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-xl font-bold">
            سوالات متداول
          </h2>
          <dl className="mt-4 space-y-6">
            {faq.map((item) => (
              <div key={item.question}>
                <dt className="font-semibold text-zinc-900">{item.question}</dt>
                <dd className="mt-1 text-sm leading-7 text-zinc-600">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section className="mt-12 rounded-2xl bg-zinc-900 px-6 py-8 text-center text-white">
        <p className="text-sm text-zinc-300">قدم بعدی</p>
        <Link
          href={post.ctaHref ?? "https://app.exsora.ir/start"}
          className="mt-4 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary/90"
        >
          {post.ctaLabel ?? "شروع ساخت فروشگاه"}
        </Link>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Article",
                headline: post.title,
                description: post.metaDescription,
                author: { "@type": "Organization", name: post.authorName },
                datePublished: post.publishedAt?.toISOString(),
                dateModified: post.updatedAt.toISOString(),
                mainEntityOfPage: blogPublicUrl(post.slug),
              },
              faq.length
                ? {
                    "@type": "FAQPage",
                    mainEntity: faq.map((f) => ({
                      "@type": "Question",
                      name: f.question,
                      acceptedAnswer: {
                        "@type": "Answer",
                        text: f.answer,
                      },
                    })),
                  }
                : null,
            ].filter(Boolean),
          }),
        }}
      />
    </article>
  );
}