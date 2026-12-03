import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  getOrCreateTenantPaymentSettings,
} from "@/lib/payments/tenant-gateway";
import { db } from "@/db";
import { tenantPaymentSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isDemoTenant } from "@/lib/demo";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const row = await getOrCreateTenantPaymentSettings(auth.tenantId);
  return NextResponse.json({
    settings: {
      useSandbox: row.useSandbox,
      checkoutEnabled: row.checkoutEnabled,
      zibalMerchant: row.zibalMerchant ?? "",
      hasLiveMerchant: Boolean(row.zibalMerchant?.trim() && !row.useSandbox),
    },
  });
}

const patchSchema = z.object({
  useSandbox: z.boolean().optional(),
  checkoutEnabled: z.boolean().optional(),
  zibalMerchant: z.string().max(64).optional(),
});

export async function PATCH(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;
  if (isDemoTenant(auth.tenantId)) {
    return NextResponse.json(
      { error: "تنظیم درگاه پرداخت در حساب دمو غیرفعال است" },
      { status: 403 },
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  await getOrCreateTenantPaymentSettings(auth.tenantId);

  const data = parsed.data;
  const [row] = await db
    .update(tenantPaymentSettings)
    .set({
      ...(data.useSandbox != null ? { useSandbox: data.useSandbox } : {}),
      ...(data.checkoutEnabled != null
        ? { checkoutEnabled: data.checkoutEnabled }
        : {}),
      ...(data.zibalMerchant != null
        ? { zibalMerchant: data.zibalMerchant.trim() || null }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(tenantPaymentSettings.tenantId, auth.tenantId))
    .returning();

  return NextResponse.json({
    settings: {
      useSandbox: row.useSandbox,
      checkoutEnabled: row.checkoutEnabled,
      zibalMerchant: row.zibalMerchant ?? "",
    },
  });
}