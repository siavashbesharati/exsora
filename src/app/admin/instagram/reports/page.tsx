import { InstagramReportsPanel } from "@/components/admin/InstagramReportsPanel";

export const instant = false;

export default function AdminInstagramReportsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">گزارش اینستاگرام</h2>
        <p className="mt-1 text-sm text-zinc-600">
          شاخص‌های ۷ و ۳۰ روز اخیر، قیف تعامل و خروجی CSV.
        </p>
      </div>
      <InstagramReportsPanel />
    </div>
  );
}