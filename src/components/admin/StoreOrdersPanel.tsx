"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";

type OrderRow = {
  id: string;
  publicId: string;
  status: string;
  statusLabel: string;
  customerPhone: string;
  customerName: string;
  totalLabel: string;
  createdAt: string;
  items: { title: string; quantity: number; lineToman: number }[];
};

const NEXT_STATUS: Record<string, { value: string; label: string }[]> = {
  paid: [
    { value: "processing", label: "در حال پردازش" },
    { value: "cancelled", label: "لغو" },
  ],
  processing: [
    { value: "shipped", label: "ارسال شده" },
    { value: "cancelled", label: "لغو" },
  ],
  shipped: [{ value: "completed", label: "تکمیل" }],
};

export function StoreOrdersPanel() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/store-orders");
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
    setOrders(json.orders as OrderRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatus(id: string, status: string) {
    setSavingId(id);
    setError(null);
    const res = await fetch(`/api/admin/store-orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error ?? "ذخیره نشد");
    } else {
      await load();
    }
    setSavingId(null);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری سفارش‌های مشتری…" minHeight="8rem" />;
  }

  if (orders.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
        هنوز سفارش مشتری ثبت نشده. پس از اولین خرید از ویترین، اینجا نمایش داده
        می‌شود.
      </p>
    );
  }

  return (
    <div className="relative space-y-3">
      {savingId ? <LoadingOverlay label="به‌روزرسانی…" /> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <ul className="space-y-3">
        {orders.map((o) => (
          <li
            key={o.id}
            className="rounded-2xl border border-zinc-200 bg-white p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-zinc-500" dir="ltr">
                  #{o.publicId}
                </p>
                <p className="mt-1 font-semibold text-zinc-900">{o.totalLabel}</p>
                <p className="text-sm text-zinc-600">
                  {o.customerName || "مشتری"} ·{" "}
                  <span dir="ltr">{o.customerPhone}</span>
                </p>
              </div>
              <span className="rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium">
                {o.statusLabel}
              </span>
            </div>
            <ul className="mt-3 text-sm text-zinc-600">
              {o.items.map((i, idx) => (
                <li key={idx}>
                  {i.title} × {i.quantity}
                </li>
              ))}
            </ul>
            {NEXT_STATUS[o.status]?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {NEXT_STATUS[o.status].map((a) => (
                  <button
                    key={a.value}
                    type="button"
                    disabled={savingId === o.id}
                    onClick={() => void setStatus(o.id, a.value)}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
                  >
                    → {a.label}
                  </button>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}