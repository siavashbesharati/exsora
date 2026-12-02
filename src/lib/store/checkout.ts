import { and, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "@/db";
import {
  payments,
  products,
  storeOrderItems,
  storeOrders,
  tenants,
} from "@/db/schema";
import {
  applyDiscountCode,
  incrementDiscountUse,
} from "@/lib/discounts/apply";
import { logInventorySale } from "@/lib/inventory/queries";
import { notifyOrderPaid } from "@/lib/sms/notify";
import { resolveStoreZibalMerchant } from "@/lib/payments/tenant-gateway";
import { createZibalPaymentRequest, verifyAndMarkPaymentPaid } from "@/lib/zibal-core";
import type { SettleOutcome } from "@/lib/zibal-core";

export async function createStoreCheckout(params: {
  tenantId: string;
  tenantSlug: string;
  productId: string;
  quantity: number;
  customerPhone: string;
  customerName: string;
  callbackUrl: string;
  discountCode?: string;
}) {
  const qty = Math.max(1, Math.min(99, Math.floor(params.quantity)));

  const [product] = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.id, params.productId),
        eq(products.tenantId, params.tenantId),
      ),
    )
    .limit(1);

  if (!product || product.status === "archived") {
    throw new Error("محصول یافت نشد");
  }
  if (product.status !== "ready" || !product.priceRials) {
    throw new Error("این محصول هنوز برای فروش آماده نیست");
  }
  if (product.stock > 0 && product.stock < qty) {
    throw new Error("موجودی کافی نیست");
  }

  const unit = product.priceRials;
  const lineTotal = unit * BigInt(qty);

  let discountRials = BigInt(0);
  let discountCodeId: string | null = null;
  let totalRials = lineTotal;

  if (params.discountCode?.trim()) {
    const applied = await applyDiscountCode(
      params.tenantId,
      params.discountCode,
      lineTotal,
    );
    discountRials = applied.discountRials;
    discountCodeId = applied.discountCodeId;
    totalRials = applied.totalRials;
  }

  const publicId = nanoid(10);
  const gatewayOrderId = `sto-${params.tenantSlug}-${publicId}`;

  const merchant = await resolveStoreZibalMerchant(params.tenantId);

  const [order] = await db
    .insert(storeOrders)
    .values({
      tenantId: params.tenantId,
      publicId,
      customerPhone: params.customerPhone,
      customerName: params.customerName,
      status: "pending_payment",
      subtotalRials: lineTotal,
      discountRials,
      discountCodeId,
      totalRials,
    })
    .returning();

  await db.insert(storeOrderItems).values({
    orderId: order.id,
    productId: product.id,
    title: product.title,
    quantity: qty,
    unitPriceRials: unit,
    lineTotalRials: lineTotal,
  });

  const { trackId, startUrl } = await createZibalPaymentRequest(
    merchant,
    totalRials,
    params.callbackUrl,
    gatewayOrderId,
    `خرید از فروشگاه ${params.tenantSlug}`,
  );

  await db.insert(payments).values({
    tenantId: params.tenantId,
    storeOrderId: order.id,
    orderId: gatewayOrderId,
    trackId: String(trackId),
    zibalMerchant: merchant,
    amountRials: totalRials,
    kind: "order",
    status: "pending",
  });

  return { orderId: order.id, publicId, startUrl };
}

export type StoreSettleResult = {
  status: SettleOutcome;
  slug?: string;
  publicId?: string;
};

export async function settleStoreOrderFromCallback(
  trackId: string,
): Promise<StoreSettleResult> {
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.trackId, trackId))
    .limit(1);
  if (!payment || payment.kind !== "order" || !payment.storeOrderId) {
    return { status: "needs_review" };
  }

  const merchant =
    payment.zibalMerchant ?? (process.env.ZIBAL_MERCHANT ?? "zibal");

  const outcome = await verifyAndMarkPaymentPaid(
    payment.id,
    merchant,
    trackId,
    payment.amountRials,
    async () => {
      await db
        .update(storeOrders)
        .set({ status: "paid", updatedAt: new Date() })
        .where(eq(storeOrders.id, payment.storeOrderId!));

      const items = await db
        .select()
        .from(storeOrderItems)
        .where(eq(storeOrderItems.orderId, payment.storeOrderId!));

      for (const item of items) {
        const [updated] = await db
          .update(products)
          .set({
            stock: sql`GREATEST(0, ${products.stock} - ${item.quantity})`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, item.productId))
          .returning({ stock: products.stock, tenantId: products.tenantId });

        if (updated) {
          await logInventorySale(
            updated.tenantId,
            item.productId,
            item.quantity,
            updated.stock,
          );
        }
      }

      const [orderMeta] = await db
        .select({ discountCodeId: storeOrders.discountCodeId })
        .from(storeOrders)
        .where(eq(storeOrders.id, payment.storeOrderId!))
        .limit(1);
      if (orderMeta?.discountCodeId) {
        await incrementDiscountUse(orderMeta.discountCodeId);
      }

      void notifyOrderPaid(payment.storeOrderId!);
    },
  );

  if (outcome === "failed") {
    await db
      .update(storeOrders)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(storeOrders.id, payment.storeOrderId));
  }

  const [orderRow] = await db
    .select({ publicId: storeOrders.publicId, tenantId: storeOrders.tenantId })
    .from(storeOrders)
    .where(eq(storeOrders.id, payment.storeOrderId))
    .limit(1);

  const [tenant] = orderRow
    ? await db
        .select({ slug: tenants.slug })
        .from(tenants)
        .where(eq(tenants.id, orderRow.tenantId))
        .limit(1)
    : [];

  return {
    status: outcome,
    slug: tenant?.slug,
    publicId: orderRow?.publicId,
  };
}