"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function SuccessPostPayment() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    void fetch("/api/auth/resume", { method: "POST" }).catch(() => {});
    const t = setTimeout(() => setShow(true), 400);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-xl">
        <h2 className="text-xl font-bold text-emerald-700">سفارش پرداخت شد</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-600">
          از این لحظه هم مدیر فروشگاه هستید. می‌توانید جزئیات همین سفارش فعال‌سازی
          را ببینید و وضعیت آن را مثل یک فروشگاه واقعی به‌روز کنید.
        </p>
        <Link
          href="/api/auth/resume?next=/admin/orders/activation"
          className="mt-5 block w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
        >
          مشاهده و به‌روزرسانی سفارش
        </Link>
        <Link
          href="/api/auth/resume?next=/admin"
          className="mt-2 block text-sm text-zinc-500 underline"
        >
          پنل مدیریت
        </Link>
      </div>
    </div>
  );
}