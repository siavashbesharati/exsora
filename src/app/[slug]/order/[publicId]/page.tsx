import Link from "next/link";
import { notFound } from "next/navigation";
import { getStoreOrderForPublic } from "@/lib/store/orders";
import { isReservedSlug } from "@/lib/tenants/queries";

export const instant = false;

export default async function StoreOrderResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; publicId: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { slug, publicId } = await params;
  const { result } = await searchParams;
  if (isReservedSlug(slug)) notFound();

  const order = await getStoreOrderForPublic(slug, publicId);
  if (!order) notFound();

  const headline =
    result === "paid" || order.status === "paid"
      ? "پرداخت موفق بود"
      : result === "failed" || order.status === "failed"
        ? "پرداخت ناموفق"
        : "وضعیت سفارش";

  const tone =
    result === "paid" || order.status === "paid"
      ? "text-emerald-700"
      : result === "failed"
        ? "text-red-600"
        : "text-amber-700";

  return (
    <div className="mx-auto max-w-lg px-4 py-10 text-center">
      <h1 className={`text-2xl font-bold ${tone}`}>{headline}</h1>
      <p className="mt-2 text-sm text-zinc-600">
        شماره پیگیری:{" "}
        <span dir="ltr" className="font-mono">
          {order.publicId}
        </span>
      </p>
      <p className="mt-1 text-sm text-zinc-600">{order.totalLabel}</p>
      <p className="mt-1 text-xs text-zinc-500">{order.statusLabel}</p>
      <ul className="mt-6 rounded-xl border border-zinc-200 bg-white p-4 text-right text-sm">
        {order.items.map((i, idx) => (
          <li key={idx} className="py-1">
            {i.title} × {i.quantity}
          </li>
        ))}
      </ul>
      <Link
        href={`/${slug}`}
        className="mt-8 inline-block rounded-xl bg-primary px-6 py-3 text-sm text-white"
      >
        بازگشت به فروشگاه
      </Link>
    </div>
  );
}