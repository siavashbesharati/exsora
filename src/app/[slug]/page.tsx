import { notFound } from "next/navigation";
import { BRAND_NAME_FA } from "@/lib/brand";

export const instant = false;
import { ProductGrid } from "@/components/store/ProductGrid";
import { StoreCategoryFilter } from "@/components/store/StoreCategoryFilter";
import { StoreProfile } from "@/components/store/StoreProfile";
import { serializeProduct } from "@/lib/format/money";
import {
  getStoreCategories,
  getStoreProducts,
  getTenantBySlug,
  isReservedSlug,
} from "@/lib/tenants/queries";

export default async function StorefrontPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cat?: string }>;
}) {
  const { slug } = await params;
  const { cat: categoryId } = await searchParams;
  if (isReservedSlug(slug)) notFound();

  const tenant = await getTenantBySlug(slug);
  if (!tenant || tenant.status !== "active") notFound();

  const categories = await getStoreCategories(tenant.id);
  const activeCategory =
    categoryId && categories.some((c) => c.id === categoryId)
      ? categoryId
      : null;

  const rows = await getStoreProducts(tenant.id, "public", {
    categoryId: activeCategory,
  });
  const cards = rows.map((p) => {
    const s = serializeProduct(p);
    return {
      id: p.id,
      title: p.title,
      coverUrl: p.coverUrl,
      status: p.status,
      priceTomanLabel: s.priceTomanLabel,
      slug: tenant.slug,
    };
  });

  return (
    <div className="min-h-dvh bg-white">
      <StoreProfile
        displayName={tenant.displayName}
        username={tenant.instagramUsername}
        biography={tenant.biography}
        profileImageUrl={tenant.profileImageUrl}
        productCount={cards.length}
        externalUrl={tenant.externalUrl}
      />
      <StoreCategoryFilter
        basePath={`/${tenant.slug}`}
        categories={categories}
        activeCategoryId={activeCategory}
      />
      <ProductGrid
        products={cards.map((c) => ({ ...c, showIncomplete: true }))}
        linkPrefix={`/${tenant.slug}`}
      />
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug);
  if (!tenant) return { title: "فروشگاه" };
  return {
    title: `${tenant.displayName} | ${BRAND_NAME_FA}`,
    description: tenant.biography.slice(0, 160) || tenant.displayName,
  };
}