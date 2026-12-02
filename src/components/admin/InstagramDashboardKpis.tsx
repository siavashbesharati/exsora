import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenantIgAccounts } from "@/db/schema";
import { buildInstagramReport } from "@/lib/boxapi/analytics/reports";

export async function InstagramDashboardKpis({ tenantId }: { tenantId: string }) {
  const [ig] = await db
    .select({ username: tenantIgAccounts.username })
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, tenantId))
    .limit(1);

  if (!ig) return null;

  const report = await buildInstagramReport(tenantId, 7);
  const f = report.funnel;

  return (
    <section className="rounded-2xl border border-violet-200 bg-violet-50/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-zinc-900">
          اینستاگرام @{ig.username}{" "}
          <span className="text-xs font-normal text-zinc-500">(۷ روز)</span>
        </h3>
        <Link
          href="/admin/instagram/reports"
          className="text-sm font-medium text-violet-800 hover:underline"
        >
          گزارش کامل →
        </Link>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <MiniKpi label="کامنت" value={f.comments} />
        <MiniKpi label="دایرکت" value={f.directMessages} />
        <MiniKpi label="گردش‌کار" value={f.workflowExecuted} />
        <MiniKpi label="هدایت فروش" value={f.commerceHandoffs} />
        <MiniKpi label="سفارش پرداخت‌شده" value={f.storeOrdersPaid} />
      </div>
    </section>
  );
}

function MiniKpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/80 bg-white/90 p-3">
      <p className="text-[11px] text-zinc-500">{label}</p>
      <p className="text-lg font-bold text-zinc-900">
        {new Intl.NumberFormat("fa-IR").format(value)}
      </p>
    </div>
  );
}