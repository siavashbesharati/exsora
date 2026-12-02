import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PreviewProductBuy } from "@/components/wizard/PreviewProductBuy";
import { RemoteImage } from "@/components/store/RemoteImage";
import { formatToman } from "@/lib/format/money";
import { requireOnboardingAtStep } from "@/lib/onboarding/guard";

export default async function PreviewProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const state = await requireOnboardingAtStep("preview");
  const product = state.products.find((p) => p.id === id);
  if (!product) notFound();

  return (
    <article className="space-y-4">
      <Link href="/start/preview" className="text-sm text-rose-600">
        ← بازگشت
      </Link>
      {product.coverUrl ? (
        <RemoteImage
          src={product.coverUrl}
          alt={product.title}
          className="w-full rounded-xl object-cover"
        />
      ) : null}
      <h1 className="text-xl font-bold">{product.title}</h1>
      <p className="text-sm text-zinc-600 whitespace-pre-wrap">
        {product.description || "بدون توضیحات"}
      </p>
      <p className="text-lg font-semibold text-rose-600">
        {product.priceToman != null
          ? formatToman(product.priceToman)
          : "قیمت آزمایشی"}
      </p>
      <Suspense fallback={null}>
        <PreviewProductBuy
          product={{
            id: product.id,
            title: product.title,
            priceToman: product.priceToman,
          }}
          activationToman={state.activation.amountToman}
        />
      </Suspense>
    </article>
  );
}