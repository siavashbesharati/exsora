import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { productCategories, products, tenants, users } from "@/db/schema";

const RESERVED_SLUGS = new Set([
  "start",
  "admin",
  "api",
  "studio",
  "blog",
  "platform",
  "favicon.ico",
]);

export function isReservedSlug(slug: string) {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}

export async function getTenantBySlug(slug: string) {
  if (isReservedSlug(slug)) return null;
  const [row] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.slug, slug.toLowerCase()))
    .limit(1);
  return row ?? null;
}

export async function getStoreProducts(
  tenantId: string,
  mode: "public" | "onboarding",
  opts?: { categoryId?: string | null },
) {
  const filters = [eq(products.tenantId, tenantId)];
  if (opts?.categoryId) {
    filters.push(eq(products.categoryId, opts.categoryId));
  }

  const rows = await db
    .select()
    .from(products)
    .where(and(...filters))
    .orderBy(asc(products.sortOrder));

  if (mode === "public") {
    return rows.filter((p) => p.status !== "archived");
  }
  return rows;
}

export async function getStoreCategories(tenantId: string) {
  return db
    .select({
      id: productCategories.id,
      name: productCategories.name,
      sortOrder: productCategories.sortOrder,
    })
    .from(productCategories)
    .where(eq(productCategories.tenantId, tenantId))
    .orderBy(asc(productCategories.sortOrder), asc(productCategories.name));
}

export async function getProductForTenant(
  tenantId: string,
  productId: string,
  mode: "public" | "onboarding",
) {
  const [row] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.tenantId, tenantId)))
    .limit(1);
  if (!row) return null;
  if (mode === "public" && row.status === "archived") return null;
  return row;
}

export async function getTenantOwnerUser(tenantId: string) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);
  if (!tenant?.ownerUserId) return null;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, tenant.ownerUserId))
    .limit(1);
  return user ?? null;
}
