import Link from "next/link";
import type { AdminModule } from "@/lib/admin/modules";

export function ComingSoonModule({ module: mod }: { module: AdminModule }) {
  return (
    <div className="space-y-6">
      <ModuleHero mod={mod} />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-zinc-900">در نسخهٔ بعد</h3>
            <ul className="mt-3 space-y-2">
              {mod.features.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2 text-sm text-zinc-600"
                >
                  <span className="mt-0.5 text-emerald-600" aria-hidden>
                    ○
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            این بخش هنوز فعال نیست. تا آن زمان از{" "}
            <Link href="/admin/products" className="font-medium text-rose-700">
              محصولات
            </Link>{" "}
            و{" "}
            <Link href="/admin/settings" className="font-medium text-rose-700">
              تنظیمات
            </Link>{" "}
            استفاده کنید.
          </p>
        </div>

        <ModulePreviewMock title={mod.label} />
      </div>
    </div>
  );
}

function ModuleHero({ mod }: { mod: AdminModule }) {
  return (
    <header className="rounded-2xl border border-zinc-200 bg-gradient-to-l from-rose-50 to-white p-6">
      <SoonBadge />
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-rose-700">
        {mod.tagline}
      </p>
      <h2 className="mt-1 text-2xl font-bold text-zinc-900">{mod.label}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
        {mod.description}
      </p>
    </header>
  );
}

function SoonBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
      به‌زودی
    </span>
  );
}

function ModulePreviewMock({ title }: { title: string }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-4 lg:col-span-3"
      aria-hidden
    >
      <p className="mb-3 text-xs font-medium text-zinc-500">
        پیش‌نمایش رابط — {title}
      </p>
      <div className="pointer-events-none select-none space-y-3 opacity-70">
        <div className="flex gap-2">
          <div className="h-9 flex-1 rounded-lg bg-zinc-200" />
          <div className="h-9 w-24 rounded-lg bg-zinc-200" />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex gap-3 rounded-xl border border-zinc-200 bg-white p-3"
            >
              <div className="h-12 w-12 rounded-lg bg-zinc-100" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 w-4/5 rounded bg-zinc-100" />
                <div className="h-2 w-1/2 rounded bg-zinc-50" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-32 rounded-xl bg-zinc-100" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
        <span className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm">
          در حال توسعه
        </span>
      </div>
    </div>
  );
}