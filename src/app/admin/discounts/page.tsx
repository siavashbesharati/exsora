import { DiscountsManager } from "@/components/admin/DiscountsManager";

export const instant = false;

export default function AdminDiscountsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">تخفیف‌ها</h2>
        <p className="mt-1 text-sm text-zinc-600">
          کدهای درصدی یا مبلغ ثابت — مشتری در فرم خرید ویترین می‌تواند کد را
          وارد کند.
        </p>
      </div>
      <DiscountsManager />
    </div>
  );
}