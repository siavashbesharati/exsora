import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const instant = false;

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">دسته‌بندی‌ها</h2>
        <p className="mt-1 text-sm text-zinc-600">
          دستهٔ اصلی و زیردسته — از صفحه محصولات به هر آیتم دسته اختصاص دهید؛
          در ویترین با نوار فیلتر دیده می‌شود.
        </p>
      </div>
      <CategoriesManager />
    </div>
  );
}