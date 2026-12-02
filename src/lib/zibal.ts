import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, tenants } from "@/db/schema";
import {
  createZibalPaymentRequest,
  parseTrackId,
  platformMerchant,
  verifyAndMarkPaymentPaid,
  type SettleOutcome,
} from "@/lib/zibal-core";

export {
  parseTrackId,
  ZIBAL_BASE,
} from "@/lib/zibal-core";

export async function createActivationPayment(
  tenantId: string,
  orderId: string,
  amountRials: bigint,
  callbackUrl: string,
) {
  const merchant = platformMerchant();
  const { trackId, startUrl } = await createZibalPaymentRequest(
    merchant,
    amountRials,
    callbackUrl,
    orderId,
    "فعال‌سازی فروشگاه اکسورا",
  );
  await db.insert(payments).values({
    tenantId,
    orderId,
    trackId: String(trackId),
    zibalMerchant: merchant,
    amountRials,
    kind: "activation",
    status: "pending",
  });
  return { trackId, startUrl };
}

async function fulfilActivation(tenantId: string) {
  await db
    .update(tenants)
    .set({
      status: "active",
      activationPaidAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(tenants.id, tenantId));
}

export async function settleActivationFromCallback(
  trackId: string,
): Promise<SettleOutcome> {
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.trackId, trackId))
    .limit(1);
  if (!payment || payment.kind !== "activation") return "needs_review";

  const merchant = payment.zibalMerchant ?? platformMerchant();

  return verifyAndMarkPaymentPaid(
    payment.id,
    merchant,
    trackId,
    payment.amountRials,
    () => fulfilActivation(payment.tenantId),
  );
}