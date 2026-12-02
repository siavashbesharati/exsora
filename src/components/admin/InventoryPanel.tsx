"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type Item = {
  id: string;
  title: string;
  stock: number;
  status: string;
  lowStock: boolean;
};

type Movement = {
  id: string;
  title: string;
  delta: number;
  stockAfter: number;
  reason: string;
  createdAt: string;
};

export function InventoryPanel() {
  const [items, setItems] = useState<Item[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [threshold, setThreshold] = useState(3);
  const [thresholdInput, setThresholdInput] = useState("3");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adjustId, setAdjustId] = useState<string | null>(null);
  const [delta, setDelta] = useState("1");

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/inventory");
    const json = await res.json().catch(() => ({}));
    if (res.status === 401 && retry) {
      const resumed = await fetch("/api/auth/resume", { method: "POST" });
      if (resumed.ok) {
        await load(false);
        return;
      }
    }
    if (!res.ok) {
      setError(json.error ?? "خطا");
      setLoading(false);
      return;
    }
    setItems(json.items as Item[]);
    setMovements(json.movements as Movement[]);
    const t = Number(json.lowStockThreshold ?? 3);
    setThreshold(t);
    setThresholdInput(String(t));
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveThreshold() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lowStockThreshold: Number(thresholdInput) || 0,
      }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error ?? "ذخیره نشد");
    } else {
      await load();
    }
    setSaving(false);
  }

  async function adjust(productId: string) {
    const d = Number(delta);
    if (!Number.isInteger(d) || d === 0) {
      setError("مقدار تغییر را وارد کنید");
      return;
    }
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        adjust: { productId, delta: d, reason: "manual" },
      }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error ?? "خطا");
    } else {
      setAdjustId(null);
      setDelta("1");
      await load();
    }
    setSaving(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری موجودی…" minHeight="8rem" />;
  }

  const lowCount = items.filter((i) => i.lowStock).length;

  return (
    <div className="relative space-y-6">
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="flex flex-wrap items-end gap-3 rounded-2xl border border-zinc-200 bg-white p-4">
        <div>
          <label className="text-xs text-zinc-500">آستانه موجودی کم</label>
          <input
            className="mt-1 w-24 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            dir="ltr"
            value={thresholdInput}
            onChange={(e) => setThresholdInput(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        <LoadingButton loading={saving} onClick={() => void saveThreshold()}>
          ذخیره آستانه
        </LoadingButton>
        <p className="text-sm text-zinc-600">
          {lowCount > 0 ? (
            <span className="font-medium text-amber-700">
              {lowCount} محصول زیر {threshold}
            </span>
          ) : (
            "همه موجودی‌ها بالای آستانه"
          )}
        </p>
        <Link href="/admin/products" className="text-sm text-rose-600">
          ویرایش در محصولات →
        </Link>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-zinc-50 text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-3 text-right">محصول</th>
              <th className="px-4 py-3 text-right">موجودی</th>
              <th className="px-4 py-3 text-right">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {items.map((i) => (
              <tr key={i.id} className={i.lowStock ? "bg-amber-50/50" : ""}>
                <td className="px-4 py-3 font-medium">{i.title}</td>
                <td className="px-4 py-3">
                  {new Intl.NumberFormat("fa-IR").format(i.stock)}
                </td>
                <td className="px-4 py-3">
                  {adjustId === i.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        className="w-16 rounded border px-2 py-1 text-xs"
                        dir="ltr"
                        value={delta}
                        onChange={(e) =>
                          setDelta(e.target.value.replace(/[^\d-]/g, ""))
                        }
                      />
                      <LoadingButton
                        loading={saving}
                        className="text-xs"
                        onClick={() => void adjust(i.id)}
                      >
                        اعمال
                      </LoadingButton>
                      <button
                        type="button"
                        className="text-xs text-zinc-500"
                        onClick={() => setAdjustId(null)}
                      >
                        انصراف
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="text-xs text-rose-600"
                      onClick={() => setAdjustId(i.id)}
                    >
                      تغییر موجودی
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-zinc-900">آخرین تغییرات</h3>
        <ul className="mt-3 max-h-48 space-y-2 overflow-y-auto text-xs text-zinc-600">
          {movements.map((m) => (
            <li key={m.id} className="flex justify-between gap-2">
              <span>
                {m.title} ({m.reason})
              </span>
              <span dir="ltr">
                {m.delta > 0 ? "+" : ""}
                {m.delta} → {m.stockAfter}
              </span>
            </li>
          ))}
          {movements.length === 0 ? (
            <li className="text-zinc-400">هنوز لاگی نیست</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}