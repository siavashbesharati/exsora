import { InstagramSettingsPanel } from "@/components/admin/InstagramSettingsPanel";

export const instant = false;

export default function AdminInstagramPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">اینستاگرام / اتوماسیون</h2>
        <p className="mt-1 text-sm text-zinc-600">
          اتصال صفحه با BoxAPI، دریافت وب‌هوک و پاسخ خودکار کامنت با دایرکت خصوصی.
        </p>
      </div>
      <InstagramSettingsPanel />
    </div>
  );
}