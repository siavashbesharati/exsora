"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { LoadingButton } from "@/components/ui/LoadingButton";

export function PaymentPanel({
  amountToman,
  displayName,
  slug,
}: {
  amountToman: number;
  displayName: string;
  slug: string;
}) {
  const params = useSearchParams();
  const result = params.get("result");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding/payment", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "خطا در پرداخت");
      window.location.href = data.startUrl as string;
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
      setLoading(false);
    }
  }

  const formatted = new Intl.NumberFormat("fa-IR").format(amountToman);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">فعال‌سازی فروشگاه</h1>
      <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm">
        <p>
          فروشگاه: <strong>{displayName}</strong> (@{slug})
        </p>
        <p className="mt-2 text-lg font-bold text-rose-600">
          {formatted} تومان
        </p>
      </div>
      {result === "failed" ? (
        <p className="text-sm text-red-600">پرداخت ناموفق بود. دوباره تلاش کنید.</p>
      ) : null}
      {result === "pending" ? (
        <p className="text-sm text-amber-600">
          وضعیت پرداخت در حال بررسی است. اگر پرداخت کرده‌اید چند دقیقه صبر کنید.
        </p>
      ) : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <LoadingButton
        loading={loading}
        onClick={pay}
        className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
      >
        {loading ? "در حال اتصال به درگاه…" : "پرداخت با زیبال"}
      </LoadingButton>
    </div>
  );
}