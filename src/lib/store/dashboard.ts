import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { storeOrders } from "@/db/schema";
import { rialToToman } from "@/lib/format/money";

function asBigInt(value: unknown): bigint {
  if (value === null || value === undefined) return BigInt(0);
  if (typeof value === "bigint") return value;
  return BigInt(String(value));
}

const PAID_STATUSES = ["paid", "processing", "shipped", "completed"] as const;

const tehranToday = sql`(now() at time zone 'Asia/Tehran')::date`;

function orderCreatedTehranToday() {
  return sql`(${storeOrders.createdAt} at time zone 'Asia/Tehran')::date = ${tehranToday}`;
}

export async function getStoreDashboardStats(tenantId: string) {
  const base = and(eq(storeOrders.tenantId, tenantId), orderCreatedTehranToday());

  const [ordersRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(storeOrders)
    .where(base);

  const [revenueRow] = await db
    .select({
      sum: sql<bigint>`coalesce(sum(${storeOrders.totalRials}), 0::bigint)`,
    })
    .from(storeOrders)
    .where(and(base, inArray(storeOrders.status, [...PAID_STATUSES])));

  const revenueRials = asBigInt(revenueRow?.sum);

  return {
    ordersToday: ordersRow?.count ?? 0,
    revenueRials,
    revenueToman: rialToToman(revenueRials) ?? 0,
  };
}