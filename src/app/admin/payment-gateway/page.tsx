import { PaymentGatewayForm } from "@/components/admin/PaymentGatewayForm";

export const instant = false;

export default function PaymentGatewayPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">درگاه پرداخت فروشگاه</h2>
        <p className="mt-1 text-sm text-zinc-600">
          پرداخت سفارش‌های مشتریان ویترین از این تنظیمات استفاده می‌کند.
        </p>
      </div>
      <PaymentGatewayForm />
    </div>
  );
}