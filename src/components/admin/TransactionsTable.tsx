"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock } from "@/components/ui/Loading";

type Tx = {
  id: string;
  orderId: string;
  kind: string;
  status: string;
  fulfillmentStatus: string;
  amountLabel: string;
  refNumber: string | null;
  paidAt: string | null;
  createdAt: string;
};

const PAY_STATUS: Record<string, string> = {
  pending: "در انتظار",
  paid: "موفق",
  failed: "ناموفق",
  needs_review: "نیاز به بررسی",
};

const FULFILLMENT: Record<string, string> = {
  new: "جدید",
  processing: "در حال پردازش",
  completed: "تکمیل",
  cancelled: "لغو",
};

export function TransactionsTable() {
  const [rows, setRows] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/transactions");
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
    setRows(json.transactions as Tx[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <LoadingBlock label="بارگذاری تراکنش‌ها…" minHeight="10rem" />;
  }
  if (error) return <p className="text-sm text-red-600">{error}</p>;

  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
        هنوز تراکنشی ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
      <table className="w-full min-w-[640px] text-right text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500">
          <tr>
            <th className="px-4 py-3 font-medium">شناسه</th>
            <th className="px-4 py-3 font-medium">نوع</th>
            <th className="px-4 py-3 font-medium">مبلغ</th>
            <th className="px-4 py-3 font-medium">پرداخت</th>
            <th className="px-4 py-3 font-medium">پردازش</th>
            <th className="px-4 py-3 font-medium">تاریخ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id} className="border-b border-zinc-100 last:border-0">
              <td className="px-4 py-3 font-mono text-xs" dir="ltr">
                {t.orderId}
              </td>
              <td className="px-4 py-3">
                {t.kind === "activation"
                  ? "فعال‌سازی"
                  : t.kind === "order"
                    ? "خرید مشتری"
                    : t.kind}
              </td>
              <td className="px-4 py-3 font-medium">{t.amountLabel}</td>
              <td className="px-4 py-3">
                {PAY_STATUS[t.status] ?? t.status}
              </td>
              <td className="px-4 py-3">
                {FULFILLMENT[t.fulfillmentStatus] ?? t.fulfillmentStatus}
              </td>
              <td className="px-4 py-3 text-xs text-zinc-500" dir="ltr">
                {new Date(t.createdAt).toLocaleDateString("fa-IR")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}