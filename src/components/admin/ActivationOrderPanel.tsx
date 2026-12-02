"use client";

import { useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";

type OrderPayload = {
  tenant: { slug: string; displayName: string; status: string };
  order: {
    id?: string;
    orderId?: string;
    status: string;
    fulfillmentStatus: string;
    amountToman: number;
    paidAt?: string | null;
  };
  amountLabel: string;
};

const STATUS_LABELS: Record<string, string> = {
  new: "جدید",
  processing: "در حال پردازش",
  completed: "تکمیل شده",
  cancelled: "لغو شده",
};

export function ActivationOrderPanel() {
  const [data, setData] = useState<OrderPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(retryAfterResume = true) {
    setLoading(true);
    const res = await fetch("/api/admin/activation-order");
    const json = await res.json().catch(() => ({}));
    if (res.status === 401 && retryAfterResume) {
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
    setData(json as OrderPayload);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(fulfillmentStatus: string) {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/activation-order", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fulfillmentStatus }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error ?? "ذخیره نشد");
    } else {
      await load();
    }
    setSaving(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری سفارش…" minHeight="8rem" />;
  }
  if (error && !data) return <p className="text-sm text-red-600">{error}</p>;
  if (!data) return null;

  const f = data.order.fulfillmentStatus;

  return (
    <div className="relative space-y-4 rounded-2xl border border-zinc-200 bg-white p-5">
      {saving ? <LoadingOverlay label="به‌روزرسانی وضعیت…" /> : null}
      <p className="text-sm text-zinc-600">
        شما هم‌زمان <strong>مشتری</strong> و <strong>مدیر</strong> این فروشگاه
        هستید — همین سفارش، فعال‌سازی فروشگاه «{data.tenant.displayName}»
        است.
      </p>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-zinc-500">مبلغ</dt>
          <dd className="font-semibold">{data.amountLabel}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-500">پرداخت درگاه</dt>
          <dd>{data.order.status === "paid" ? "موفق" : data.order.status}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-500">وضعیت پردازش</dt>
          <dd>{STATUS_LABELS[f] ?? f}</dd>
        </div>
      </dl>
      <label className="block text-sm font-medium">به‌روزرسانی وضعیت</label>
      <select
        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        value={f}
        disabled={saving || data.order.status !== "paid"}
        onChange={(e) => updateStatus(e.target.value)}
      >
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <a
        href={`/${data.tenant.slug}`}
        className="block text-center text-sm text-rose-600 underline"
      >
        مشاهده فروشگاه عمومی
      </a>
    </div>
  );
}