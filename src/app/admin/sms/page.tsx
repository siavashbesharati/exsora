import { SmsSettingsPanel } from "@/components/admin/SmsSettingsPanel";

export const instant = false;

export default function AdminSmsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">پیامک (sms.ir)</h2>
        <p className="mt-1 text-sm text-zinc-600">
          اطلاع‌رسانی خودکار به مشتری پس از پرداخت و هنگام ارسال سفارش.
        </p>
      </div>
      <SmsSettingsPanel />
    </div>
  );
}