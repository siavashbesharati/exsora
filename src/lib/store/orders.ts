import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { storeOrderItems, storeOrders, tenants } from "@/db/schema";
import { formatToman } from "@/lib/format/money";

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "در انتظار پرداخت",
  paid: "پرداخت شده",
  processing: "در حال پردازش",
  shipped: "ارسال شده",
  completed: "تکمیل",
  cancelled: "لغو",
  failed: "ناموفق",
};

export function storeOrderStatusLabel(status: string) {
  return STATUS_LABELS[status] ?? status;
}

export async function listStoreOrdersForTenant(tenantId: string) {
  const rows = await db
    .select()
    .from(storeOrders)
    .where(eq(storeOrders.tenantId, tenantId))
    .orderBy(desc(storeOrders.createdAt))
    .limit(100);

  const enriched = [];
  for (const o of rows) {
    const items = await db
      .select()
      .from(storeOrderItems)
      .where(eq(storeOrderItems.orderId, o.id));
    enriched.push({
      id: o.id,
      publicId: o.publicId,
      status: o.status,
      statusLabel: storeOrderStatusLabel(o.status),
      customerPhone: o.customerPhone,
      customerName: o.customerName,
      totalToman: Number(o.totalRials / BigInt(10)),
      totalLabel: formatToman(Number(o.totalRials / BigInt(10))),
      createdAt: o.createdAt.toISOString(),
      items: items.map((i) => ({
        title: i.title,
        quantity: i.quantity,
        lineToman: Number(i.lineTotalRials / BigInt(10)),
      })),
    });
  }
  return enriched;
}

export async function getStoreOrderForPublic(
  tenantSlug: string,
  publicId: string,
) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.slug, tenantSlug.toLowerCase()))
    .limit(1);
  if (!tenant) return null;

  const [match] = await db
    .select()
    .from(storeOrders)
    .where(
      and(
        eq(storeOrders.tenantId, tenant.id),
        eq(storeOrders.publicId, publicId),
      ),
    )
    .limit(1);

  if (!match) return null;

  const items = await db
    .select()
    .from(storeOrderItems)
    .where(eq(storeOrderItems.orderId, match.id));

  return {
    publicId: match.publicId,
    status: match.status,
    statusLabel: storeOrderStatusLabel(match.status),
    totalLabel: formatToman(Number(match.totalRials / BigInt(10))),
    items: items.map((i) => ({ title: i.title, quantity: i.quantity })),
  };
}