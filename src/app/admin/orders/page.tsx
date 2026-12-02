import Link from "next/link";
import { ActivationOrderPanel } from "@/components/admin/ActivationOrderPanel";
import { StoreOrdersPanel } from "@/components/admin/StoreOrdersPanel";

export const instant = false;

export default function AdminOrdersPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">سفارش‌ها</h2>
        <p className="mt-1 text-sm text-zinc-600">
          سفارش‌های مشتریان ویترین و سفارش فعال‌سازی اشتراک.
        </p>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-zinc-800">
          سفارش‌های مشتریان
        </h3>
        <StoreOrdersPanel />
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-zinc-800">
          سفارش فعال‌سازی (اشتراک شما)
        </h3>
        <ActivationOrderPanel />
        <Link
          href="/admin/orders/activation"
          className="mt-3 inline-block text-xs text-zinc-500 underline"
        >
          نمای در صفحه جدا
        </Link>
      </section>
    </div>
  );
}