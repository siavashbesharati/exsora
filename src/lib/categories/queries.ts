import { and, asc, count, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { productCategories, products } from "@/db/schema";
import { slugifyCategoryName } from "@/lib/categories/slug";

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  productCount: number;
};

export async function listCategoriesForTenant(
  tenantId: string,
): Promise<CategoryRow[]> {
  const rows = await db
    .select()
    .from(productCategories)
    .where(eq(productCategories.tenantId, tenantId))
    .orderBy(asc(productCategories.sortOrder), asc(productCategories.name));

  const counts = await db
    .select({
      categoryId: products.categoryId,
      total: count(),
    })
    .from(products)
    .where(eq(products.tenantId, tenantId))
    .groupBy(products.categoryId);

  const countByCat = new Map<string, number>();
  for (const c of counts) {
    if (c.categoryId) countByCat.set(c.categoryId, Number(c.total));
  }

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    parentId: r.parentId,
    sortOrder: r.sortOrder,
    productCount: countByCat.get(r.id) ?? 0,
  }));
}

async function uniqueSlug(tenantId: string, base: string, excludeId?: string) {
  let slug = base;
  let n = 0;
  while (true) {
    const where = excludeId
      ? and(
          eq(productCategories.tenantId, tenantId),
          eq(productCategories.slug, slug),
          ne(productCategories.id, excludeId),
        )
      : and(
          eq(productCategories.tenantId, tenantId),
          eq(productCategories.slug, slug),
        );

    const [existing] = await db
      .select({ id: productCategories.id })
      .from(productCategories)
      .where(where)
      .limit(1);
    if (!existing) return slug;
    n += 1;
    slug = `${base}-${n}`;
  }
}

export async function createCategoryForTenant(
  tenantId: string,
  input: { name: string; parentId?: string | null; sortOrder?: number },
) {
  const name = input.name.trim();
  if (!name) throw new Error("نام دسته خالی است");

  if (input.parentId) {
    const [parent] = await db
      .select({ id: productCategories.id })
      .from(productCategories)
      .where(
        and(
          eq(productCategories.id, input.parentId),
          eq(productCategories.tenantId, tenantId),
        ),
      )
      .limit(1);
    if (!parent) throw new Error("دستهٔ والد یافت نشد");
  }

  const base = slugifyCategoryName(name);
  const slug = await uniqueSlug(tenantId, base);

  const [row] = await db
    .insert(productCategories)
    .values({
      tenantId,
      name,
      slug,
      parentId: input.parentId ?? null,
      sortOrder: input.sortOrder ?? 0,
    })
    .returning();

  return row;
}

export async function updateCategoryForTenant(
  tenantId: string,
  categoryId: string,
  input: {
    name?: string;
    parentId?: string | null;
    sortOrder?: number;
  },
) {
  const [current] = await db
    .select()
    .from(productCategories)
    .where(
      and(
        eq(productCategories.id, categoryId),
        eq(productCategories.tenantId, tenantId),
      ),
    )
    .limit(1);
  if (!current) return null;

  let slug = current.slug;
  let name = current.name;
  if (input.name != null) {
    name = input.name.trim();
    if (!name) throw new Error("نام دسته خالی است");
    const base = slugifyCategoryName(name);
    slug = await uniqueSlug(tenantId, base, categoryId);
  }

  if (input.parentId) {
    if (input.parentId === categoryId) throw new Error("والد نامعتبر است");
    const [parent] = await db
      .select({ id: productCategories.id })
      .from(productCategories)
      .where(
        and(
          eq(productCategories.id, input.parentId),
          eq(productCategories.tenantId, tenantId),
        ),
      )
      .limit(1);
    if (!parent) throw new Error("دستهٔ والد یافت نشد");
  }

  const [row] = await db
    .update(productCategories)
    .set({
      ...(input.name != null ? { name, slug } : {}),
      ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
      ...(input.sortOrder != null ? { sortOrder: input.sortOrder } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(productCategories.id, categoryId),
        eq(productCategories.tenantId, tenantId),
      ),
    )
    .returning();

  return row ?? null;
}

export async function deleteCategoryForTenant(
  tenantId: string,
  categoryId: string,
) {
  const [child] = await db
    .select({ id: productCategories.id })
    .from(productCategories)
    .where(
      and(
        eq(productCategories.parentId, categoryId),
        eq(productCategories.tenantId, tenantId),
      ),
    )
    .limit(1);
  if (child) throw new Error("ابتدا زیردسته‌ها را حذف کنید");

  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(
      and(eq(products.categoryId, categoryId), eq(products.tenantId, tenantId)),
    )
    .limit(1);
  if (product) throw new Error("این دسته محصول دارد — ابتدا محصولات را جابه‌جا کنید");

  const deleted = await db
    .delete(productCategories)
    .where(
      and(
        eq(productCategories.id, categoryId),
        eq(productCategories.tenantId, tenantId),
      ),
    )
    .returning({ id: productCategories.id });

  return deleted.length > 0;
}