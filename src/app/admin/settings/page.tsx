import { StoreSettingsForm } from "@/components/admin/StoreSettingsForm";

export const instant = false;

export default function AdminSettingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">تنظیمات فروشگاه</h2>
        <p className="mt-1 text-sm text-zinc-600">
          نام و متن معرفی روی صفحه عمومی فروشگاه نمایش داده می‌شود.
        </p>
      </div>
      <StoreSettingsForm />
    </div>
  );
}