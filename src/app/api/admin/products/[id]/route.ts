import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { productCategories, products } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { serializeProduct } from "@/lib/format/money";

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  priceToman: z.number().int().min(0).nullable().optional(),
  stock: z.number().int().min(0).optional(),
  status: z.enum(["incomplete", "ready", "archived"]).optional(),
  categoryId: z.string().uuid().nullable().optional(),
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

  const data = parsed.data;
  let priceRials: bigint | null | undefined;
  if (data.priceToman !== undefined) {
    priceRials =
      data.priceToman === null ? null : BigInt(data.priceToman) * BigInt(10);
  }

  let status = data.status;
  if (status == null && priceRials != null) {
    status = priceRials > BigInt(0) ? "ready" : "incomplete";
  }

  if (data.categoryId !== undefined && data.categoryId !== null) {
    const [cat] = await db
      .select({ id: productCategories.id })
      .from(productCategories)
      .where(
        and(
          eq(productCategories.id, data.categoryId),
          eq(productCategories.tenantId, auth.tenantId),
        ),
      )
      .limit(1);
    if (!cat) {
      return NextResponse.json({ error: "دسته نامعتبر" }, { status: 400 });
    }
  }

  const [row] = await db
    .update(products)
    .set({
      ...(data.title != null ? { title: data.title } : {}),
      ...(data.description != null ? { description: data.description } : {}),
      ...(priceRials !== undefined ? { priceRials } : {}),
      ...(data.stock != null ? { stock: data.stock } : {}),
      ...(status != null ? { status } : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(products.id, id), eq(products.tenantId, auth.tenantId)))
    .returning();

  if (!row) {
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({ product: serializeProduct(row) });
}