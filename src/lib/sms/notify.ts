import { eq } from "drizzle-orm";
import { db } from "@/db";
import { smsLog, storeOrders, tenants } from "@/db/schema";
import { formatToman } from "@/lib/format/money";
import {
  defaultOrderPaidTemplateId,
  defaultOrderShippedTemplateId,
  normalizeIrMobile,
  orderSmsParamNames,
  sendVerifyTemplate,
  smsDevMockEnabled,
} from "@/lib/sms/smsir";
import { getOrCreateTenantSmsSettings } from "@/lib/sms/tenant-settings";

async function writeLog(
  tenantId: string,
  phone: string,
  event: string,
  status: "sent" | "failed" | "skipped",
  detail?: string,
) {
  try {
    await db.insert(smsLog).values({
      tenantId,
      phone,
      event,
      status,
      detail: detail?.slice(0, 500) ?? null,
    });
  } catch {
    /* logging must not throw */
  }
}

type OrderContext = {
  tenantId: string;
  publicId: string;
  phone: string;
  totalToman: number;
  storeName: string;
};

async function loadOrderContext(orderId: string): Promise<OrderContext | null> {
  const [order] = await db
    .select()
    .from(storeOrders)
    .where(eq(storeOrders.id, orderId))
    .limit(1);
  if (!order) return null;

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, order.tenantId))
    .limit(1);

  return {
    tenantId: order.tenantId,
    publicId: order.publicId,
    phone: order.customerPhone,
    totalToman: Number(order.totalRials / BigInt(10)),
    storeName: tenant?.displayName ?? tenant?.slug ?? "فروشگاه",
  };
}

export async function notifyOrderPaid(orderId: string): Promise<void> {
  const ctx = await loadOrderContext(orderId);
  if (!ctx) return;

  const settings = await getOrCreateTenantSmsSettings(ctx.tenantId);
  if (!settings.smsEnabled || !settings.orderPaidNotify) {
    await writeLog(ctx.tenantId, ctx.phone, "order_paid", "skipped", "disabled");
    return;
  }

  const templateId =
    settings.orderPaidTemplateId ?? defaultOrderPaidTemplateId();
  if (templateId <= 0) {
    await writeLog(
      ctx.tenantId,
      ctx.phone,
      "order_paid",
      "skipped",
      "no template",
    );
    return;
  }

  let mobile: string;
  try {
    mobile = normalizeIrMobile(ctx.phone);
  } catch {
    await writeLog(ctx.tenantId, ctx.phone, "order_paid", "failed", "bad phone");
    return;
  }

  const names = orderSmsParamNames();
  const parameters = [
    { name: names.orderId, value: ctx.publicId },
    { name: names.amount, value: formatToman(ctx.totalToman).replace(" تومان", "") },
    { name: names.store, value: ctx.storeName.slice(0, 40) },
  ];

  try {
    await sendVerifyTemplate(mobile, templateId, parameters);
    await writeLog(ctx.tenantId, mobile, "order_paid", "sent");
  } catch (e) {
    const msg = e instanceof Error ? e.message : "send failed";
    await writeLog(ctx.tenantId, mobile, "order_paid", "failed", msg);
    if (!smsDevMockEnabled()) console.error("[sms order_paid]", msg);
  }
}

export async function notifyOrderShipped(orderId: string): Promise<void> {
  const ctx = await loadOrderContext(orderId);
  if (!ctx) return;

  const settings = await getOrCreateTenantSmsSettings(ctx.tenantId);
  if (!settings.smsEnabled || !settings.orderShippedNotify) {
    await writeLog(
      ctx.tenantId,
      ctx.phone,
      "order_shipped",
      "skipped",
      "disabled",
    );
    return;
  }

  const templateId =
    settings.orderShippedTemplateId ?? defaultOrderShippedTemplateId();
  if (templateId <= 0) {
    await writeLog(
      ctx.tenantId,
      ctx.phone,
      "order_shipped",
      "skipped",
      "no template",
    );
    return;
  }

  let mobile: string;
  try {
    mobile = normalizeIrMobile(ctx.phone);
  } catch {
    await writeLog(
      ctx.tenantId,
      ctx.phone,
      "order_shipped",
      "failed",
      "bad phone",
    );
    return;
  }

  const names = orderSmsParamNames();
  try {
    await sendVerifyTemplate(mobile, templateId, [
      { name: names.orderId, value: ctx.publicId },
      { name: names.store, value: ctx.storeName.slice(0, 40) },
    ]);
    await writeLog(ctx.tenantId, mobile, "order_shipped", "sent");
  } catch (e) {
    const msg = e instanceof Error ? e.message : "send failed";
    await writeLog(ctx.tenantId, mobile, "order_shipped", "failed", msg);
  }
}