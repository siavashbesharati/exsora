import Link from "next/link";
import { requireAdminTenant } from "@/lib/admin/require-tenant";
import { listCustomersForTenant } from "@/lib/store/customers";

export const instant = false;

export default async function AdminCustomersPage() {
  const { tenant } = await requireAdminTenant();
  const customers = await listCustomersForTenant(tenant.id);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">مشتریان</h2>
        <p className="mt-1 text-sm text-zinc-600">
          خریداران ویترین از روی سفارش‌های ثبت‌شده — بر اساس شماره موبایل
          یک‌شده است.
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
          هنوز سفارشی از ویترین ثبت نشده است.
          <Link href={`/${tenant.slug}`} className="mt-2 block text-rose-600">
            مشاهده ویترین
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="border-b border-zinc-100 bg-zinc-50 text-xs text-zinc-500">
              <tr>
                <th className="px-4 py-3 text-right font-medium">نام</th>
                <th className="px-4 py-3 text-right font-medium">موبایل</th>
                <th className="px-4 py-3 text-right font-medium">سفارش</th>
                <th className="px-4 py-3 text-right font-medium">پرداخت‌شده</th>
                <th className="px-4 py-3 text-right font-medium">مجموع خرید</th>
                <th className="px-4 py-3 text-right font-medium">آخرین سفارش</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {customers.map((c) => (
                <tr key={c.key} className="hover:bg-zinc-50/80">
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {c.customerName || "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-700" dir="ltr">
                    {c.customerPhone ? (
                      c.customerPhone
                    ) : (
                      <span className="text-zinc-400">بدون شماره</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {new Intl.NumberFormat("fa-IR").format(c.orderCount)}
                  </td>
                  <td className="px-4 py-3">
                    {new Intl.NumberFormat("fa-IR").format(c.paidOrderCount)}
                  </td>
                  <td className="px-4 py-3 font-medium">{c.totalSpentLabel}</td>
                  <td className="px-4 py-3 text-xs text-zinc-500" dir="ltr">
                    {new Intl.DateTimeFormat("fa-IR", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Tehran",
                    }).format(new Date(c.lastOrderAt))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-zinc-500">
        برچسب، یادداشت داخلی و پروفایل کامل در نسخه‌های بعدی اضافه می‌شود.{" "}
        <Link href="/admin/orders" className="text-rose-600">
          جزئیات هر سفارش
        </Link>
      </p>
    </div>
  );
}