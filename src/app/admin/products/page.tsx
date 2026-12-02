import { ProductsManager } from "@/components/admin/ProductsManager";

export const instant = false;

export default function AdminProductsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">محصولات</h2>
        <p className="mt-1 text-sm text-zinc-600">
          قیمت تکی یا گروهی (درصد / مبلغ ثابت)، موجودی، و مخفی‌سازی در ویترین.
        </p>
      </div>
      <ProductsManager />
    </div>
  );
}