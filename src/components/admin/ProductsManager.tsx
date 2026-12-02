"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BatchPricePanel } from "@/components/admin/BatchPricePanel";
import { RemoteImage } from "@/components/store/RemoteImage";
import {
  LoadingOverlay,
  LoadingSkeleton,
  Spinner,
} from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { formatToman } from "@/lib/format/money";

type ProductRow = {
  id: string;
  title: string;
  description: string;
  priceToman: number | null;
  priceTomanLabel: string;
  stock: number;
  status: "incomplete" | "ready" | "archived";
  coverUrl: string | null;
  categoryId: string | null;
};

type CategoryOption = { id: string; name: string };

const STATUS_LABEL: Record<ProductRow["status"], string> = {
  incomplete: "ناقص",
  ready: "آماده فروش",
  archived: "بایگانی",
};

export function ProductsManager() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.status !== "archived"),
    [products],
  );

  const selectedIds = useMemo(
    () => products.filter((p) => selected.has(p.id)).map((p) => p.id),
    [products, selected],
  );

  function toggleSelected(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllVisible() {
    setSelected(new Set(visibleProducts.map((p) => p.id)));
  }

  function clearSelection() {
    setSelected(new Set());
  }

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const [productsRes, categoriesRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/categories"),
    ]);
    const json = await productsRes.json().catch(() => ({}));
    if (productsRes.status === 401 && retry) {
      const resumed = await fetch("/api/auth/resume", { method: "POST" });
      if (resumed.ok) {
        await load(false);
        return;
      }
    }
    if (!productsRes.ok) {
      setError(json.error ?? "خطا در بارگذاری");
      setLoading(false);
      return;
    }
    setProducts(json.products as ProductRow[]);
    if (categoriesRes.ok) {
      const catJson = await categoriesRes.json().catch(() => ({}));
      const rows = (catJson.categories ?? []) as {
        id: string;
        name: string;
      }[];
      setCategories(rows.map((c) => ({ id: c.id, name: c.name })));
    }
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveProduct(
    id: string,
    patch: {
      title?: string;
      priceToman?: number | null;
      stock?: number;
      status?: ProductRow["status"];
      categoryId?: string | null;
    },
  ) {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "ذخیره نشد");
    } else {
      setEditingId(null);
      await load();
    }
    setSaving(false);
  }

  function isVisibleInShop(p: ProductRow) {
    return p.status !== "archived";
  }

  async function toggleShopVisibility(p: ProductRow) {
    const hide = isVisibleInShop(p);
    const nextStatus: ProductRow["status"] = hide
      ? "archived"
      : p.priceToman != null && p.priceToman > 0
        ? "ready"
        : "incomplete";

    setTogglingId(p.id);
    setError(null);
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "تغییر نمایش انجام نشد");
    } else {
      await load();
    }
    setTogglingId(null);
  }

  if (loading) {
    return <LoadingSkeleton rows={5} />;
  }

  return (
    <div className="relative space-y-4">
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-600">
          {products.length} آیتم از اینستاگرام — با آیکن چشم موارد غیرمحصول را از
          فروشگاه مخفی کنید.
        </p>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {products.length > 0 ? (
        <BatchPricePanel
          productIds={selectedIds}
          selectedCount={selected.size}
          totalVisible={visibleProducts.length}
          onApplied={() => void load()}
          onSelectAllVisible={selectAllVisible}
          onClearSelection={clearSelection}
        />
      ) : null}

      <ul className="space-y-3">
        {products.map((p) =>
          editingId === p.id ? (
            <ProductEditCard
              key={p.id}
              product={p}
              categories={categories}
              saving={saving}
              onCancel={() => setEditingId(null)}
              onSave={(patch) => void saveProduct(p.id, patch)}
            />
          ) : (
            <li
              key={p.id}
              className={`flex gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:gap-4 ${
                !isVisibleInShop(p) ? "opacity-60" : ""
              } ${selected.has(p.id) ? "ring-2 ring-rose-200" : ""}`}
            >
              <label className="flex shrink-0 cursor-pointer items-center pt-1">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-zinc-300 text-rose-600"
                  checked={selected.has(p.id)}
                  onChange={() => toggleSelected(p.id)}
                  aria-label={`انتخاب ${p.title}`}
                />
              </label>
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                <RemoteImage
                  src={p.coverUrl}
                  alt={p.title}
                  fill
                  className=""
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-zinc-900">{p.title}</h3>
                <p className="mt-1 text-sm text-zinc-600">
                  {p.priceTomanLabel} · موجودی {p.stock}
                  {p.categoryId ? (
                    <>
                      {" "}
                      ·{" "}
                      {categories.find((c) => c.id === p.categoryId)?.name ??
                        "دسته"}
                    </>
                  ) : null}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {!isVisibleInShop(p)
                    ? "مخفی در فروشگاه"
                    : STATUS_LABEL[p.status]}
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={togglingId === p.id || saving}
                  onClick={() => void toggleShopVisibility(p)}
                  title={
                    isVisibleInShop(p)
                      ? "مخفی کردن از فروشگاه"
                      : "نمایش در فروشگاه"
                  }
                  aria-label={
                    isVisibleInShop(p)
                      ? "مخفی کردن از فروشگاه"
                      : "نمایش در فروشگاه"
                  }
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                    isVisibleInShop(p)
                      ? "border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                      : "border-amber-300 bg-amber-50 text-amber-800"
                  }`}
                >
                  {togglingId === p.id ? (
                    <Spinner size="sm" />
                  ) : isVisibleInShop(p) ? (
                    <EyeIcon className="h-5 w-5" />
                  ) : (
                    <EyeOffIcon className="h-5 w-5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(p.id)}
                  className="h-fit rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                >
                  ویرایش
                </button>
              </div>
            </li>
          ),
        )}
      </ul>

      {products.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
          هنوز محصولی نیست. محصولات از اینستاگرام در مرحله راه‌اندازی وارد می‌شوند.
        </p>
      ) : null}
    </div>
  );
}

function ProductEditCard({
  product,
  categories,
  saving,
  onCancel,
  onSave,
}: {
  product: ProductRow;
  categories: CategoryOption[];
  saving: boolean;
  onCancel: () => void;
  onSave: (patch: {
    title: string;
    priceToman: number | null;
    stock: number;
    status: ProductRow["status"];
    categoryId: string | null;
  }) => void;
}) {
  const [title, setTitle] = useState(product.title);
  const [priceToman, setPriceToman] = useState(
    product.priceToman != null ? String(product.priceToman) : "",
  );
  const [stock, setStock] = useState(String(product.stock));
  const [status, setStatus] = useState(product.status);
  const [categoryId, setCategoryId] = useState(product.categoryId ?? "");

  return (
    <li className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm">
      <label className="block text-xs font-medium text-zinc-500">عنوان</label>
      <input
        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-zinc-500">
            قیمت (تومان)
          </label>
          <input
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            dir="ltr"
            inputMode="numeric"
            value={priceToman}
            onChange={(e) => setPriceToman(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-500">
            موجودی
          </label>
          <input
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            dir="ltr"
            inputMode="numeric"
            value={stock}
            onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-500">وضعیت</label>
          <select
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductRow["status"])}
          >
            {(
              Object.entries(STATUS_LABEL) as [ProductRow["status"], string][]
            ).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-3">
        <label className="block text-xs font-medium text-zinc-500">دسته</label>
        <select
          className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">بدون دسته</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        پیش‌نمایش: {formatToman(priceToman ? Number(priceToman) : null)}
      </p>
      <div className="mt-4 flex gap-2">
        <LoadingButton
          loading={saving}
          onClick={() =>
            onSave({
              title: title.trim() || product.title,
              priceToman: priceToman ? Number(priceToman) : null,
              stock: Number(stock) || 0,
              status,
              categoryId: categoryId || null,
            })
          }
          className="rounded-xl bg-primary px-4 py-2 text-sm text-white"
        >
          ذخیره
        </LoadingButton>
        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
          className="rounded-xl border border-zinc-300 px-4 py-2 text-sm"
        >
          انصراف
        </button>
      </div>
    </li>
  );
}

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M10.733 5.073A10.74 10.74 0 0 1 12 5c6.5 0 10 7 10 7a18.62 18.62 0 0 1-3.422 4.735M6.87 6.87A18.58 18.58 0 0 0 2 12s3.5 7 10 7a10.78 10.78 0 0 0 5.07-1.27" />
      <path d="M2 2l20 20" />
      <path d="M9.88 9.88A3 3 0 0 0 12 15a3 3 0 0 0 2.12-.88" />
    </svg>
  );
}