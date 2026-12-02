import Link from "next/link";
import { getStoreDashboardStats } from "@/lib/store/dashboard";
import { formatToman } from "@/lib/format/money";

export async function StoreDashboardKpis({ tenantId }: { tenantId: string }) {
  const stats = await getStoreDashboardStats(tenantId);

  return (
    <section className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-zinc-900">
          فروش ویترین{" "}
          <span className="text-xs font-normal text-zinc-500">(امروز — تهران)</span>
        </h3>
        <Link
          href="/admin/orders"
          className="text-sm font-medium text-rose-700 hover:underline"
        >
          سفارش‌ها →
        </Link>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <MiniKpi
          label="تعداد سفارش امروز"
          value={new Intl.NumberFormat("fa-IR").format(stats.ordersToday)}
        />
        <MiniKpi
          label="درآمد پرداخت‌شده امروز"
          value={formatToman(stats.revenueToman)}
        />
      </div>
    </section>
  );
}

function MiniKpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/80 bg-white/90 p-3">
      <p className="text-[11px] text-zinc-500">{label}</p>
      <p className="text-lg font-bold text-zinc-900">{value}</p>
    </div>
  );
}