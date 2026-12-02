import { InventoryPanel } from "@/components/admin/InventoryPanel";

export const instant = false;

export default function AdminInventoryPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">موجودی انبار</h2>
        <p className="mt-1 text-sm text-zinc-600">
          موجودی هر محصول، آستانهٔ کمبود و لاگ ورود و خروج (فروش و تنظیم دستی).
        </p>
      </div>
      <InventoryPanel />
    </div>
  );
}