import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { discountCodes } from "@/db/schema";

export type DiscountApplyResult = {
  discountCodeId: string;
  code: string;
  discountRials: bigint;
  totalRials: bigint;
};

export async function applyDiscountCode(
  tenantId: string,
  codeRaw: string,
  subtotalRials: bigint,
): Promise<DiscountApplyResult> {
  const code = codeRaw.trim().toUpperCase();
  if (!code) throw new Error("کد تخفیف خالی است");

  const [row] = await db
    .select()
    .from(discountCodes)
    .where(
      and(
        eq(discountCodes.tenantId, tenantId),
        eq(discountCodes.code, code),
        eq(discountCodes.enabled, true),
      ),
    )
    .limit(1);

  if (!row) throw new Error("کد تخفیف معتبر نیست");
  if (row.expiresAt && row.expiresAt.getTime() < Date.now()) {
    throw new Error("کد تخفیف منقضی شده است");
  }
  if (row.maxUses != null && row.usedCount >= row.maxUses) {
    throw new Error("سقف استفاده از این کد پر شده است");
  }
  if (row.minOrderRials != null && subtotalRials < row.minOrderRials) {
    throw new Error("مبلغ سفارش برای این کد کافی نیست");
  }

  let discountRials = BigInt(0);
  if (row.kind === "percent") {
    const pct = row.valuePercent ?? 0;
    if (pct <= 0 || pct > 100) throw new Error("تخفیف نامعتبر");
    discountRials = (subtotalRials * BigInt(pct)) / BigInt(100);
  } else {
    discountRials = row.valueRials ?? BigInt(0);
  }

  if (discountRials <= BigInt(0)) throw new Error("تخفیف نامعتبر");
  if (discountRials >= subtotalRials) {
    discountRials = subtotalRials - BigInt(1);
  }

  const totalRials = subtotalRials - discountRials;

  return {
    discountCodeId: row.id,
    code: row.code,
    discountRials,
    totalRials,
  };
}

export async function incrementDiscountUse(discountCodeId: string) {
  await db
    .update(discountCodes)
    .set({
      usedCount: sql`${discountCodes.usedCount} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(discountCodes.id, discountCodeId));
}