import Link from "next/link";
import { SuccessPostPayment } from "@/components/wizard/SuccessPostPayment";
import { requireOnboardingAtStep } from "@/lib/onboarding/guard";

export default async function SuccessStepPage() {
  const state = await requireOnboardingAtStep("success");
  if (state.tenant.status !== "active") {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-amber-700">
          پرداخت در حال بررسی است. پس از تأیید، فروشگاه فعال می‌شود.
        </p>
        <Link href="/start/payment" className="text-rose-600 underline">
          بازگشت به پرداخت
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-center">
      <SuccessPostPayment />
      <h1 className="text-2xl font-bold text-emerald-700">
        ممنون از پرداخت شما
      </h1>
      <p className="text-sm text-zinc-600">
        فروشگاه شما فعال شد — همان تجربه‌ای که به‌عنوان مشتری شروع کردید، اکنون
        در پنل مدیریت ادامه دارد.
      </p>
      <p className="text-sm text-zinc-600">
        @{state.tenant.slug} آماده دریافت سفارش است.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/${state.tenant.slug}`}
          className="flex-1 rounded-xl bg-primary py-3 text-sm font-medium text-white"
        >
          مشاهده سایت
        </Link>
        <Link
          href="/api/auth/resume?next=/admin"
          className="flex-1 rounded-xl border border-zinc-300 py-3 text-sm font-medium"
        >
          ورود به داشبورد
        </Link>
      </div>
    </div>
  );
}