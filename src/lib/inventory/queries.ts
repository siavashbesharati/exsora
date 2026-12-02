import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  inventoryMovements,
  products,
  tenantInventorySettings,
} from "@/db/schema";

export async function getInventorySettings(tenantId: string) {
  const [row] = await db
    .select()
    .from(tenantInventorySettings)
    .where(eq(tenantInventorySettings.tenantId, tenantId))
    .limit(1);
  return row ?? { lowStockThreshold: 3 };
}

export async function setLowStockThreshold(tenantId: string, threshold: number) {
  await db
    .insert(tenantInventorySettings)
    .values({ tenantId, lowStockThreshold: threshold })
    .onConflictDoUpdate({
      target: tenantInventorySettings.tenantId,
      set: { lowStockThreshold: threshold, updatedAt: new Date() },
    });
}

export async function listInventoryForTenant(tenantId: string) {
  const threshold = (await getInventorySettings(tenantId)).lowStockThreshold;

  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      stock: products.stock,
      status: products.status,
      coverUrl: products.coverUrl,
    })
    .from(products)
    .where(
      and(
        eq(products.tenantId, tenantId),
        sql`${products.status} != 'archived'`,
      ),
    )
    .orderBy(products.stock, products.title);

  return rows.map((r) => ({
    ...r,
    lowStock: r.stock < threshold,
    threshold,
  }));
}

export async function adjustProductStock(
  tenantId: string,
  productId: string,
  delta: number,
  reason: string,
) {
  if (!Number.isInteger(delta) || delta === 0) {
    throw new Error("تغییر موجودی نامعتبر است");
  }

  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.tenantId, tenantId)))
    .limit(1);
  if (!product) throw new Error("محصول یافت نشد");

  const nextStock = Math.max(0, product.stock + delta);
  await db
    .update(products)
    .set({ stock: nextStock, updatedAt: new Date() })
    .where(eq(products.id, productId));

  await db.insert(inventoryMovements).values({
    tenantId,
    productId,
    delta,
    stockAfter: nextStock,
    reason: reason.slice(0, 120) || "manual",
  });

  return nextStock;
}

export async function listRecentMovements(tenantId: string, limit = 50) {
  return db
    .select({
      id: inventoryMovements.id,
      productId: inventoryMovements.productId,
      delta: inventoryMovements.delta,
      stockAfter: inventoryMovements.stockAfter,
      reason: inventoryMovements.reason,
      createdAt: inventoryMovements.createdAt,
      title: products.title,
    })
    .from(inventoryMovements)
    .innerJoin(products, eq(products.id, inventoryMovements.productId))
    .where(eq(inventoryMovements.tenantId, tenantId))
    .orderBy(desc(inventoryMovements.createdAt))
    .limit(limit);
}

export async function logInventorySale(
  tenantId: string,
  productId: string,
  quantity: number,
  stockAfter: number,
) {
  await db.insert(inventoryMovements).values({
    tenantId,
    productId,
    delta: -quantity,
    stockAfter,
    reason: "sale",
  });
}