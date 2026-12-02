import { ActivationOrderPanel } from "@/components/admin/ActivationOrderPanel";

export const instant = false;

export default function ActivationOrderPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">سفارش فعال‌سازی</h2>
        <p className="mt-1 text-sm text-zinc-600">
          همان سفارشی که در مسیر راه‌اندازی به‌عنوان مشتری پرداخت کردید.
        </p>
      </div>
      <ActivationOrderPanel />
    </div>
  );
}