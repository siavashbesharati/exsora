import Link from "next/link";

export const instant = false;
import { notFound } from "next/navigation";
import { RemoteImage } from "@/components/store/RemoteImage";
import { StoreCheckout } from "@/components/store/StoreCheckout";
import { formatToman } from "@/lib/format/money";
import {
  getProductForTenant,
  getTenantBySlug,
  isReservedSlug,
} from "@/lib/tenants/queries";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  if (isReservedSlug(slug)) notFound();

  const tenant = await getTenantBySlug(slug);
  if (!tenant || tenant.status !== "active") notFound();

  const product = await getProductForTenant(tenant.id, id, "public");
  if (!product) notFound();

  const price =
    product.priceRials != null
      ? formatToman(Number(product.priceRials / BigInt(10)))
      : null;

  return (
    <article className="mx-auto max-w-lg px-4 py-6">
      <Link href={`/${slug}`} className="text-sm text-rose-600">
        ← بازگشت به فروشگاه
      </Link>
      {product.coverUrl ? (
        <RemoteImage
          src={product.coverUrl}
          alt={product.title}
          className="mt-4 w-full rounded-xl object-cover"
        />
      ) : null}
      <h1 className="mt-4 text-xl font-bold">{product.title}</h1>
      <p className="mt-2 text-lg font-semibold text-rose-600">
        {price ?? "قیمت تعیین نشده"}
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        موجودی: {new Intl.NumberFormat("fa-IR").format(product.stock)}
      </p>
      <p className="mt-4 text-sm leading-7 text-zinc-700 whitespace-pre-wrap">
        {product.description || "بدون توضیحات"}
      </p>
      <StoreCheckout
        slug={slug}
        productId={product.id}
        canBuy={product.status === "ready" && product.priceRials != null}
        priceLabel={price ?? "—"}
      />
    </article>
  );
}