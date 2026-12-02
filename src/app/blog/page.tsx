import Link from "next/link";
import type { Metadata } from "next";
import { listPublishedBlogPosts } from "@/lib/blog/queries";
import { BRAND_NAME_FA } from "@/lib/brand";
import { blogIndexUrl } from "@/lib/blog/marketing-url";
import { buildOpenGraph, buildTwitter } from "@/lib/site-metadata";

export const instant = false;

const blogDescription =
  "آموزش اتوماسیون اینستاگرام، دایرکت خودکار، فروشگاه اینستاگرام و تجارت اجتماعی با اکسورا.";

export const metadata: Metadata = {
  title: `راهنما و وبلاگ | ${BRAND_NAME_FA}`,
  description: blogDescription,
  alternates: { canonical: blogIndexUrl() },
  openGraph: buildOpenGraph({
    title: `راهنما و وبلاگ | ${BRAND_NAME_FA}`,
    description: blogDescription,
    url: blogIndexUrl(),
    type: "website",
  }),
  twitter: buildTwitter({
    title: `راهنما و وبلاگ | ${BRAND_NAME_FA}`,
    description: blogDescription,
  }),
};

export default async function BlogIndexPage() {
  const posts = await listPublishedBlogPosts();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-extrabold text-zinc-900">وبلاگ {BRAND_NAME_FA}</h1>
      <p className="mt-2 text-sm text-zinc-600">
        مقالات بهینه برای جست‌وجو و پاسخ‌دهی هوش مصنوعی (SEO / AEO).
      </p>
      <ul className="mt-8 space-y-4">
        {posts.length === 0 ? (
          <li className="text-sm text-zinc-500">به‌زودی مقاله منتشر می‌شود.</li>
        ) : (
          posts.map((p) => (
            <li key={p.slug} className="rounded-xl border border-zinc-200 bg-white p-4">
              <Link
                href={`/blog/${p.slug}`}
                className="text-lg font-semibold text-zinc-900 hover:text-rose-600"
              >
                {p.title}
              </Link>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{p.metaDescription}</p>
            </li>
          ))
        )}
      </ul>
    </main>
  );
}