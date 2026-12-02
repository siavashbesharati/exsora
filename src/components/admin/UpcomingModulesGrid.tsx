import Link from "next/link";
import {
  ADMIN_UPCOMING_MODULES,
  moduleHref,
} from "@/lib/admin/modules";

export function UpcomingModulesGrid() {
  if (ADMIN_UPCOMING_MODULES.length === 0) return null;

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-semibold text-zinc-900">ماژول‌های به‌زودی</h3>
          <p className="mt-1 text-sm text-zinc-500">
            روی هر کارت کلیک کنید تا جزئیات و پیش‌نمایش همان بخش را ببینید.
          </p>
        </div>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600">
          {ADMIN_UPCOMING_MODULES.length} ماژول
        </span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_UPCOMING_MODULES.map((mod) => (
          <li key={mod.slug}>
            <Link
              href={moduleHref(mod.slug)}
              className="group flex h-full flex-col rounded-xl border border-zinc-200 p-4 transition-colors hover:border-rose-200 hover:bg-rose-50/40"
            >
              <span className="text-xs font-medium text-rose-600">
                {mod.tagline}
              </span>
              <span className="mt-1 font-medium text-zinc-900 group-hover:text-rose-800">
                {mod.label}
              </span>
              <span className="mt-2 line-clamp-2 flex-1 text-xs leading-5 text-zinc-500">
                {mod.description}
              </span>
              <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                به‌زودی
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}