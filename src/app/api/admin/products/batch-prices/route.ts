import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { applyBatchPriceChange } from "@/lib/admin/batch-price";
import { rialToToman } from "@/lib/format/money";

const schema = z.object({
  mode: z.enum(["percent", "fixed"]),
  value: z.number(),
  productIds: z.array(z.string().uuid()).min(1).optional(),
  scope: z
    .enum(["selected", "all_visible", "all"])
    .optional()
    .default("selected"),
});

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const { mode, value, productIds, scope } = parsed.data;

  if (mode === "percent" && (value < -99 || value > 1000)) {
    return NextResponse.json(
      { error: "درصد باید بین ۹۹- تا ۱۰۰۰ باشد" },
      { status: 400 },
    );
  }

  if (mode === "fixed" && Math.abs(value) > 500_000_000) {
    return NextResponse.json({ error: "مبلغ نامعتبر" }, { status: 400 });
  }

  let rows = await db
    .select()
    .from(products)
    .where(eq(products.tenantId, auth.tenantId));

  if (scope === "all_visible") {
    rows = rows.filter((r) => r.status !== "archived");
  } else {
    const ids = productIds ?? [];
    if (ids.length === 0) {
      return NextResponse.json(
        { error: "حداقل یک محصول انتخاب کنید" },
        { status: 400 },
      );
    }
    rows = rows.filter((r) => ids.includes(r.id));
  }

  if (rows.length === 0) {
    return NextResponse.json({ error: "محصولی یافت نشد" }, { status: 404 });
  }

  const now = new Date();
  let updated = 0;

  for (const row of rows) {
    const currentToman = rialToToman(row.priceRials);
    const newToman = applyBatchPriceChange(currentToman, mode, value);
    const priceRials = BigInt(newToman) * BigInt(10);
    const status =
      row.status === "archived"
        ? row.status
        : newToman > 0
          ? "ready"
          : "incomplete";

    await db
      .update(products)
      .set({
        priceRials,
        status,
        updatedAt: now,
      })
      .where(
        and(eq(products.id, row.id), eq(products.tenantId, auth.tenantId)),
      );
    updated += 1;
  }

  return NextResponse.json({
    ok: true,
    updated,
    mode,
    value,
  });
}