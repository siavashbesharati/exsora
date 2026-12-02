"use client";

import { useState } from "react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Spinner } from "@/components/ui/Loading";

export function StoreCheckout({
  slug,
  productId,
  canBuy,
  priceLabel,
}: {
  slug: string;
  productId: string;
  canBuy: boolean;
  priceLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [discountCode, setDiscountCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/store/${slug}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          phone,
          customerName: name,
          quantity: Number(qty) || 1,
          ...(discountCode.trim()
            ? { discountCode: discountCode.trim() }
            : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "خطا");
      setPaying(true);
      window.location.href = data.startUrl as string;
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
      setLoading(false);
    }
  }

  if (!canBuy) {
    return (
      <button
        type="button"
        disabled
        className="mt-8 w-full rounded-xl bg-zinc-300 py-3 text-sm text-zinc-600"
      >
        ابتدا قیمت در داشبورد ثبت شود
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-8 w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
      >
        خرید — {priceLabel}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            {paying ? (
              <div className="flex flex-col items-center gap-3 py-8">
                <Spinner size="lg" />
                <p className="text-sm text-zinc-600">انتقال به زیبال…</p>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold">تکمیل خرید</h2>
                <p className="mt-2 text-sm text-zinc-600">
                  شماره موبایل برای پیگیری سفارش لازم است.
                </p>
                <input
                  className="mt-4 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
                  dir="ltr"
                  placeholder="09xxxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <input
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
                  placeholder="نام (اختیاری)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
                  dir="ltr"
                  inputMode="numeric"
                  placeholder="تعداد"
                  value={qty}
                  onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))}
                />
                <input
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm uppercase"
                  dir="ltr"
                  placeholder="کد تخفیف (اختیاری)"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                />
                {error ? (
                  <p className="mt-2 text-sm text-red-600">{error}</p>
                ) : null}
                <div className="mt-4 flex gap-2">
                  <LoadingButton
                    loading={loading}
                    onClick={() => void submit()}
                    className="flex-1 rounded-xl bg-primary py-3 text-sm text-white"
                  >
                    پرداخت با زیبال
                  </LoadingButton>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-zinc-300 px-4 py-3 text-sm"
                  >
                    بستن
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}