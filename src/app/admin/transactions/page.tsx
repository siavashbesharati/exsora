import { TransactionsTable } from "@/components/admin/TransactionsTable";

export const instant = false;

export default function AdminTransactionsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">تراکنش‌ها</h2>
        <p className="mt-1 text-sm text-zinc-600">
          پرداخت‌های زیبال و فعال‌سازی فروشگاه.
        </p>
      </div>
      <TransactionsTable />
    </div>
  );
}