import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleView } from "@/components/blog/BlogArticleView";
import { blogCanonicalUrl } from "@/lib/blog/marketing-url";
import { getPublishedBlogPostBySlug } from "@/lib/blog/queries";
import { buildOpenGraph, buildTwitter } from "@/lib/site-metadata";
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "مقاله یافت نشد" };
  const canonical = blogCanonicalUrl(slug, post.canonicalUrl);
  return {
    title: post.metaTitle,
    description: post.metaDescription,
    alternates: { canonical },
    openGraph: buildOpenGraph({
      title: post.metaTitle,
      description: post.metaDescription,
      type: "article",
      url: canonical,
    }),
    twitter: buildTwitter({
      title: post.metaTitle,
      description: post.metaDescription,
    }),
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();
  return <BlogArticleView post={post} />;
}