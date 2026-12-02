import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  createCategoryForTenant,
  listCategoriesForTenant,
} from "@/lib/categories/queries";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const categories = await listCategoriesForTenant(auth.tenantId);
  return NextResponse.json({ categories });
}

const postSchema = z.object({
  name: z.string().min(1).max(120),
  parentId: z.string().uuid().nullable().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  try {
    const row = await createCategoryForTenant(auth.tenantId, parsed.data);
    const categories = await listCategoriesForTenant(auth.tenantId);
    return NextResponse.json({ category: row, categories });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ذخیره نشد";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}