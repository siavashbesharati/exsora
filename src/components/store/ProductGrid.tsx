import Link from "next/link";
import { RemoteImage } from "@/components/store/RemoteImage";

export type ProductCard = {
  id: string;
  title: string;
  coverUrl: string | null;
  status: string;
  priceTomanLabel: string;
  priceToman?: number | null;
  slug: string;
  showIncomplete?: boolean;
};

export function ProductGrid({
  products,
  linkPrefix,
}: {
  products: ProductCard[];
  linkPrefix: string;
}) {
  if (!products.length) {
    return (
      <p className="py-12 text-center text-sm text-zinc-500">
        هنوز محصولی ثبت نشده است.
      </p>
    );
  }

  return (
    <ul className="mx-auto grid max-w-2xl grid-cols-3 gap-0.5 bg-zinc-100 sm:gap-1">
      {products.map((p) => (
        <li key={p.id} className="relative aspect-square bg-zinc-200">
          <Link
            href={`${linkPrefix}/p/${p.id}`}
            className="relative block h-full w-full"
          >
            {p.coverUrl ? (
              <RemoteImage src={p.coverUrl} alt={p.title} fill />
            ) : (
              <span className="flex h-full items-center justify-center text-xs text-zinc-500">
                بدون تصویر
              </span>
            )}
            {p.showIncomplete && p.status === "incomplete" ? (
              <span className="absolute bottom-1 right-1 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] text-white">
                ناقص
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}