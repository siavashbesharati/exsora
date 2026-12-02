"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RemoteImage } from "@/components/store/RemoteImage";
import { advanceStep } from "@/lib/onboarding/client";
import type { OnboardingState } from "@/lib/onboarding/load";

type Product = OnboardingState["products"][number];

export function ProductEditorList({
  products: initial,
}: {
  products: Product[];
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function saveProduct(id: string, payload: Record<string, unknown>) {
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/onboarding/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "خطا");
      const updated = data.product;
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updated,
                priceRials: updated.priceRials?.toString() ?? null,
                priceToman:
                  updated.priceRials != null
                    ? Number(BigInt(updated.priceRials) / BigInt(10))
                    : null,
                priceTomanLabel:
                  updated.priceRials != null
                    ? new Intl.NumberFormat("fa-IR").format(
                        Number(BigInt(updated.priceRials) / BigInt(10)),
                      ) + " تومان"
                    : "—",
              }
            : p,
        ),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setSavingId(null);
    }
  }

  async function continueNext() {
    setError(null);
    try {
      await advanceStep("phone");
      router.push("/start/phone");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">تکمیل محصولات</h1>
        <p className="mt-2 text-sm text-zinc-600">
          برای هر محصول قیمت را وارد کنید. محصولات بدون قیمت در فروشگاه عمومی
          نمایش داده نمی‌شوند.
        </p>
      </div>
      <ul className="space-y-4">
        {products.map((p) => (
          <ProductRow
            key={p.id}
            product={p}
            saving={savingId === p.id}
            onSave={(payload) => saveProduct(p.id, payload)}
          />
        ))}
      </ul>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button
        type="button"
        onClick={continueNext}
        className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
      >
        ادامه — تأیید موبایل
      </button>
    </div>
  );
}

function ProductRow({
  product,
  saving,
  onSave,
}: {
  product: Product;
  saving: boolean;
  onSave: (p: {
    title: string;
    priceToman: number;
    stock: number;
    description: string;
  }) => void;
}) {
  const [title, setTitle] = useState(product.title);
  const [price, setPrice] = useState(
    product.priceToman != null ? String(product.priceToman) : "",
  );
  const [stock, setStock] = useState(String(product.stock ?? 0));
  const [description, setDescription] = useState(product.description);

  return (
    <li className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-3">
        {product.coverUrl ? (
          <RemoteImage
            src={product.coverUrl}
            alt=""
            className="h-14 w-14 rounded-lg object-cover"
          />
        ) : null}
        <span
          className={`text-xs ${
            product.status === "ready" ? "text-emerald-600" : "text-amber-600"
          }`}
        >
          {product.status === "ready" ? "آماده" : "نیازمند قیمت"}
        </span>
      </div>
      <div className="space-y-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
          placeholder="عنوان"
        />
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          inputMode="numeric"
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
          placeholder="قیمت (تومان)"
          dir="ltr"
        />
        <input
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          inputMode="numeric"
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
          placeholder="موجودی"
          dir="ltr"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
          placeholder="توضیحات"
        />
        <button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave({
              title,
              priceToman: Number(price.replace(/\D/g, "") || 0),
              stock: Number(stock.replace(/\D/g, "") || 0),
              description,
            })
          }
          className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium"
        >
          {saving ? "ذخیره…" : "ذخیره"}
        </button>
      </div>
    </li>
  );
}