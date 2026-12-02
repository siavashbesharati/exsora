import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  deleteCategoryForTenant,
  listCategoriesForTenant,
  updateCategoryForTenant,
} from "@/lib/categories/queries";

const patchSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  parentId: z.string().uuid().nullable().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  try {
    const row = await updateCategoryForTenant(auth.tenantId, id, parsed.data);
    if (!row) {
      return NextResponse.json({ error: "دسته یافت نشد" }, { status: 404 });
    }
    const categories = await listCategoriesForTenant(auth.tenantId);
    return NextResponse.json({ category: row, categories });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ذخیره نشد";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;

  try {
    const ok = await deleteCategoryForTenant(auth.tenantId, id);
    if (!ok) {
      return NextResponse.json({ error: "دسته یافت نشد" }, { status: 404 });
    }
    const categories = await listCategoriesForTenant(auth.tenantId);
    return NextResponse.json({ ok: true, categories });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "حذف نشد";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}