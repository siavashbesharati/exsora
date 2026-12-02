import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { discountCodes } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { formatToman } from "@/lib/format/money";

function serialize(row: typeof discountCodes.$inferSelect) {
  return {
    id: row.id,
    code: row.code,
    kind: row.kind,
    valuePercent: row.valuePercent,
    valueRials: row.valueRials?.toString() ?? null,
    valueToman: row.valueRials
      ? formatToman(Number(row.valueRials / BigInt(10)))
      : null,
    minOrderRials: row.minOrderRials?.toString() ?? null,
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    enabled: row.enabled,
    expiresAt: row.expiresAt?.toISOString() ?? null,
  };
}

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const rows = await db
    .select()
    .from(discountCodes)
    .where(eq(discountCodes.tenantId, auth.tenantId))
    .orderBy(desc(discountCodes.createdAt));

  return NextResponse.json({ discounts: rows.map(serialize) });
}

const postSchema = z.object({
  code: z.string().min(2).max(32),
  kind: z.enum(["percent", "fixed"]),
  valuePercent: z.number().int().min(1).max(100).optional(),
  valueToman: z.number().int().min(1).optional(),
  minOrderToman: z.number().int().min(0).optional(),
  maxUses: z.number().int().min(1).nullable().optional(),
  enabled: z.boolean().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const code = parsed.data.code.trim().toUpperCase();
  if (parsed.data.kind === "percent" && parsed.data.valuePercent == null) {
    return NextResponse.json({ error: "درصد را وارد کنید" }, { status: 400 });
  }
  if (parsed.data.kind === "fixed" && parsed.data.valueToman == null) {
    return NextResponse.json({ error: "مبلغ تخفیف را وارد کنید" }, { status: 400 });
  }

  try {
    const [row] = await db
      .insert(discountCodes)
      .values({
        tenantId: auth.tenantId,
        code,
        kind: parsed.data.kind,
        valuePercent:
          parsed.data.kind === "percent" ? parsed.data.valuePercent : null,
        valueRials:
          parsed.data.kind === "fixed"
            ? BigInt(parsed.data.valueToman!) * BigInt(10)
            : null,
        minOrderRials:
          parsed.data.minOrderToman != null
            ? BigInt(parsed.data.minOrderToman) * BigInt(10)
            : null,
        maxUses: parsed.data.maxUses ?? null,
        enabled: parsed.data.enabled ?? true,
        expiresAt: parsed.data.expiresAt
          ? new Date(parsed.data.expiresAt)
          : null,
      })
      .returning();

    return NextResponse.json({ discount: serialize(row) });
  } catch {
    return NextResponse.json({ error: "کد تکراری یا نامعتبر" }, { status: 400 });
  }
}