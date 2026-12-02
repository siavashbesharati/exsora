import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { storeOrders } from "@/db/schema";
import { formatToman } from "@/lib/format/money";

const PAID_STATUSES = new Set([
  "paid",
  "processing",
  "shipped",
  "completed",
]);

export type StoreCustomerRow = {
  key: string;
  customerPhone: string;
  customerName: string;
  orderCount: number;
  paidOrderCount: number;
  totalSpentToman: number;
  totalSpentLabel: string;
  lastOrderAt: string;
};

export async function listCustomersForTenant(
  tenantId: string,
): Promise<StoreCustomerRow[]> {
  const rows = await db
    .select()
    .from(storeOrders)
    .where(eq(storeOrders.tenantId, tenantId))
    .orderBy(desc(storeOrders.createdAt))
    .limit(2000);

  type Agg = {
    customerPhone: string;
    customerName: string;
    orderCount: number;
    paidOrderCount: number;
    totalSpentRials: bigint;
    lastOrderAt: Date;
  };

  const map = new Map<string, Agg>();

  for (const o of rows) {
    const phone = o.customerPhone.trim();
    const key = phone || `anon:${o.id}`;

    let agg = map.get(key);
    if (!agg) {
      agg = {
        customerPhone: phone,
        customerName: o.customerName.trim(),
        orderCount: 0,
        paidOrderCount: 0,
        totalSpentRials: BigInt(0),
        lastOrderAt: o.createdAt,
      };
      map.set(key, agg);
    }

    agg.orderCount += 1;
    if (o.createdAt > agg.lastOrderAt) {
      agg.lastOrderAt = o.createdAt;
      const name = o.customerName.trim();
      if (name) agg.customerName = name;
    }

    if (PAID_STATUSES.has(o.status)) {
      agg.paidOrderCount += 1;
      agg.totalSpentRials += o.totalRials;
    }
  }

  const list = [...map.values()]
    .sort((a, b) => b.lastOrderAt.getTime() - a.lastOrderAt.getTime())
    .map((a) => {
      const totalSpentToman = Number(a.totalSpentRials / BigInt(10));
      return {
        key: a.customerPhone || `anon-${a.lastOrderAt.getTime()}`,
        customerPhone: a.customerPhone,
        customerName: a.customerName,
        orderCount: a.orderCount,
        paidOrderCount: a.paidOrderCount,
        totalSpentToman,
        totalSpentLabel: formatToman(totalSpentToman),
        lastOrderAt: a.lastOrderAt.toISOString(),
      };
    });

  return list;
}