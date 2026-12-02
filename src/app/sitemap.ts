import type { MetadataRoute } from "next";
import { blogPublicUrl, marketingSiteBase } from "@/lib/blog/marketing-url";
import { listPublishedBlogPosts } from "@/lib/blog/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = marketingSiteBase();
  const posts = await listPublishedBlogPosts();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/blog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  for (const post of posts) {
    const lastMod = post.updatedAt ?? post.publishedAt ?? new Date();
    entries.push({
      url: blogPublicUrl(post.slug),
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}