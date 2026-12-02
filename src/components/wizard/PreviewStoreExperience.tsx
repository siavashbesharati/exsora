"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductGrid, type ProductCard } from "@/components/store/ProductGrid";
import { StoreProfile } from "@/components/store/StoreProfile";
import { CheckoutModal } from "@/components/wizard/CheckoutModal";

type Props = {
  displayName: string;
  username: string;
  biography: string;
  profileImageUrl: string | null;
  productCount: number;
  products: ProductCard[];
  activationToman: number;
};

export function PreviewStoreExperience({
  displayName,
  username,
  biography,
  profileImageUrl,
  productCount,
  products,
  activationToman,
}: Props) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [picked, setPicked] = useState<{
    id: string;
    title: string;
    priceToman: number | null;
  } | null>(null);

  function openCheckout(p: ProductCard) {
    setPicked({
      id: p.id,
      title: p.title,
      priceToman: p.priceToman ?? null,
    });
    setCheckoutOpen(true);
  }

  return (
    <div className="-mx-4">
      <StoreProfile
        displayName={displayName}
        username={username}
        biography={biography}
        profileImageUrl={profileImageUrl}
        productCount={productCount}
      />
      <p className="mx-4 mb-2 text-center text-xs text-zinc-500">
        قیمت‌ها برای نمایش آزمایشی‌اند. یک محصول را انتخاب کنید و مثل مشتری
        «خرید» را امتحان کنید.
      </p>
      <ProductGrid products={products} linkPrefix="/start/preview" />
      <section className="mx-auto mt-4 max-w-2xl space-y-2 px-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{p.title}</p>
              <p className="text-xs text-rose-600">{p.priceTomanLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => openCheckout(p)}
              className="shrink-0 rounded-lg bg-primary px-4 py-2 text-xs text-white"
            >
              خرید
            </button>
            <Link
              href={`/start/preview/p/${p.id}`}
              className="shrink-0 text-xs text-zinc-500 underline"
            >
              جزئیات
            </Link>
          </div>
        ))}
      </section>

      <CheckoutModal
        open={checkoutOpen}
        product={picked}
        activationToman={activationToman}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}