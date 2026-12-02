import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, products } from "@/db/schema";
import { requireAdminTenant } from "@/lib/admin/require-tenant";
import { formatToman, serializeProduct } from "@/lib/format/money";
import { InstagramDashboardKpis } from "@/components/admin/InstagramDashboardKpis";
import { StoreDashboardKpis } from "@/components/admin/StoreDashboardKpis";
import { UpcomingModulesGrid } from "@/components/admin/UpcomingModulesGrid";
import { RemoteImage } from "@/components/store/RemoteImage";

export const instant = false;

export default async function AdminDashboardPage() {
  const { tenant } = await requireAdminTenant();

  const productRows = await db
    .select()
    .from(products)
    .where(eq(products.tenantId, tenant.id))
    .orderBy(asc(products.sortOrder));

  const ready = productRows.filter((p) => p.status === "ready").length;
  const incomplete = productRows.filter((p) => p.status === "incomplete").length;
  const archived = productRows.filter((p) => p.status === "archived").length;
  const lowStock = productRows.filter(
    (p) => p.status !== "archived" && p.stock < 3,
  ).length;

  const [latestPay] = await db
    .select()
    .from(payments)
    .where(eq(payments.tenantId, tenant.id))
    .orderBy(desc(payments.createdAt))
    .limit(1);

  const preview = productRows.slice(0, 4).map((p) => serializeProduct(p));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">خلاصه وضعیت</h2>
        <p className="mt-1 text-sm text-zinc-600">
          خوش آمدید — فروشگاه @{tenant.instagramUsername} فعال است.
        </p>
      </div>

      <StoreDashboardKpis tenantId={tenant.id} />
      <InstagramDashboardKpis tenantId={tenant.id} />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="همه محصولات" value={productRows.length} />
        <StatCard label="آماده فروش" value={ready} accent="emerald" />
        <StatCard label="نیاز به تکمیل" value={incomplete} accent="amber" />
        <StatCard
          label="موجودی کم (&lt;۳)"
          value={lowStock}
          accent={lowStock > 0 ? "rose" : undefined}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <h3 className="font-semibold text-zinc-900">فعال‌سازی و اشتراک</h3>
          {latestPay ? (
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-500">مبلغ</dt>
                <dd className="font-medium">
                  {formatToman(Number(latestPay.amountRials / BigInt(10)))}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">وضعیت پرداخت</dt>
                <dd>
                  {latestPay.status === "paid" ? "موفق" : latestPay.status}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">پردازش سفارش</dt>
                <dd>{latestPay.fulfillmentStatus}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">سفارش فعال‌سازی یافت نشد.</p>
          )}
          <Link
            href="/admin/orders/activation"
            className="mt-4 inline-block text-sm font-medium text-rose-600"
          >
            مدیریت سفارش فعال‌سازی ←
          </Link>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <h3 className="font-semibold text-zinc-900">میانبرها</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/admin/products" className="text-rose-600">
                ویرایش قیمت و موجودی محصولات
              </Link>
            </li>
            <li>
              <Link href="/admin/settings" className="text-rose-600">
                تنظیمات نام و معرفی فروشگاه
              </Link>
            </li>
            <li>
              <Link href="/admin/transactions" className="text-rose-600">
                تاریخچه تراکنش‌ها
              </Link>
            </li>
            <li>
              <a href={`/${tenant.slug}`} className="text-rose-600">
                مشاهده ویترین عمومی
              </a>
            </li>
          </ul>
          {archived > 0 ? (
            <p className="mt-4 text-xs text-zinc-500">
              {archived} محصول بایگانی شده است.
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-zinc-900">محصولات اخیر</h3>
          <Link href="/admin/products" className="text-sm text-rose-600">
            همه
          </Link>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {preview.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-3 rounded-xl border border-zinc-100 p-3"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                <RemoteImage src={p.coverUrl} alt={p.title} fill />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{p.title}</p>
                <p className="text-xs text-zinc-500">{p.priceTomanLabel}</p>
              </div>
            </li>
          ))}
        </ul>
        {preview.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">محصولی برای نمایش نیست.</p>
        ) : null}
      </section>

      <UpcomingModulesGrid />
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "emerald" | "amber" | "rose";
}) {
  const color =
    accent === "emerald"
      ? "text-emerald-700"
      : accent === "amber"
        ? "text-amber-700"
        : accent === "rose"
          ? "text-rose-700"
          : "text-zinc-900";

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>
        {new Intl.NumberFormat("fa-IR").format(value)}
      </p>
    </div>
  );
}