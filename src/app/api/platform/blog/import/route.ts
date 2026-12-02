import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import {
  blogArticleJsonSchema,
  formatZodArticleError,
  mapArticleJsonToRow,
} from "@/lib/blog/article-json";
import { blogPublicUrl } from "@/lib/blog/marketing-url";
import { assertPlatformAdminApi } from "@/lib/platform/require-admin";

const bodySchema = z.object({
  article: z.unknown(),
});

export async function POST(req: Request) {
  const admin = await assertPlatformAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "بدنه نامعتبر" }, { status: 400 });
  }

  const article = blogArticleJsonSchema.safeParse(parsed.data.article);
  if (!article.success) {
    return NextResponse.json(
      { error: formatZodArticleError(article.error) },
      { status: 400 },
    );
  }

  const mapped = mapArticleJsonToRow(article.data);
  const canonicalUrl = mapped.canonicalUrl ?? blogPublicUrl(mapped.slug);

  const [existing] = await db
    .select({ id: blogPosts.id, publishedAt: blogPosts.publishedAt })
    .from(blogPosts)
    .where(eq(blogPosts.slug, mapped.slug))
    .limit(1);

  if (existing) {
    const publishedAt =
      mapped.status === "published"
        ? (existing.publishedAt ?? mapped.publishedAt ?? new Date())
        : null;
    await db
      .update(blogPosts)
      .set({ ...mapped, canonicalUrl, publishedAt })
      .where(eq(blogPosts.id, existing.id));
  } else {
    await db.insert(blogPosts).values({
      ...mapped,
      canonicalUrl,
      publishedAt:
        mapped.status === "published" ? (mapped.publishedAt ?? new Date()) : null,
    });
  }

  return NextResponse.json({
    ok: true,
    slug: mapped.slug,
    status: mapped.status,
    url: mapped.status === "published" ? blogPublicUrl(mapped.slug) : null,
  });
}