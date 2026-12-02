import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenantPaymentSettings } from "@/db/schema";

const PLATFORM_MERCHANT = () => process.env.ZIBAL_MERCHANT ?? "zibal";

export async function getOrCreateTenantPaymentSettings(tenantId: string) {
  const [row] = await db
    .select()
    .from(tenantPaymentSettings)
    .where(eq(tenantPaymentSettings.tenantId, tenantId))
    .limit(1);

  if (row) return row;

  const [created] = await db
    .insert(tenantPaymentSettings)
    .values({
      tenantId,
      useSandbox: true,
      checkoutEnabled: true,
      zibalMerchant: PLATFORM_MERCHANT(),
    })
    .returning();

  return created;
}

/** Merchant id used for Zibal request/verify for this tenant's store checkout. */
export async function resolveStoreZibalMerchant(tenantId: string): Promise<string> {
  const settings = await getOrCreateTenantPaymentSettings(tenantId);
  if (!settings.checkoutEnabled) {
    throw new Error("درگاه فروشگاه غیرفعال است");
  }
  if (settings.useSandbox) {
    return PLATFORM_MERCHANT();
  }
  const m = settings.zibalMerchant?.trim();
  if (!m) {
    throw new Error("مرچنت زیبال تنظیم نشده است");
  }
  return m;
}