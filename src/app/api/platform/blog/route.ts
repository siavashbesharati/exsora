import { NextResponse } from "next/server";
import { listAllBlogPosts } from "@/lib/blog/queries";
import { assertPlatformAdminApi } from "@/lib/platform/require-admin";

export async function GET() {
  const admin = await assertPlatformAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  const posts = await listAllBlogPosts();
  return NextResponse.json({
    posts: posts.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      status: p.status,
      updatedAt: p.updatedAt.toISOString(),
    })),
  });
}