"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ADMIN_MAIN_NAV,
  ADMIN_UPCOMING_MODULES,
  moduleHref,
} from "@/lib/admin/modules";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { DeployVersionBar } from "@/components/DeployVersionBar";

export function AdminShell({
  displayName,
  slug,
  isDemo = false,
  children,
}: {
  displayName: string;
  slug: string;
  isDemo?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div data-admin-shell className="min-h-dvh bg-zinc-100 pb-5">
      <header className="border-b border-zinc-200 bg-white">
        {isDemo ? (
          <div className="bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-950">
            حساب نمایشی است؛ تغییرات شما روی داده‌های نمونه اعمال می‌شود.
          </div>
        ) : null}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex min-w-0 items-center gap-4">
            <BrandLogo href="/admin" height={36} />
          <div className="min-w-0">
            <p className="text-xs text-zinc-500">پنل مدیریت</p>
            <h1 className="truncate text-lg font-bold text-zinc-900">
              {displayName}
            </h1>
          </div>
          </div>
          <Link
            href={`/${slug}`}
            className="shrink-0 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700"
          >
            مشاهده فروشگاه
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-4">
          <nav className="rounded-2xl border border-zinc-200 bg-white p-2">
            <ul className="space-y-0.5">
              {ADMIN_MAIN_NAV.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-primary text-white"
                          : "text-zinc-700 hover:bg-zinc-50"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="rounded-2xl border border-zinc-200 bg-white p-2">
            <div className="flex items-center justify-between px-2 pb-1 pt-0.5">
              <p className="text-xs font-semibold text-zinc-500">به‌زودی</p>
              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">
                نسخه بعد
              </span>
            </div>
            <ul className="max-h-[min(50vh,420px)] space-y-0.5 overflow-y-auto">
              {ADMIN_UPCOMING_MODULES.map((mod) => {
                const href = moduleHref(mod.slug);
                const active = pathname === href;
                return (
                  <li key={mod.slug}>
                    <Link
                      href={href}
                      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                        active
                          ? "bg-zinc-900 text-white"
                          : "text-zinc-600 hover:bg-zinc-50"
                      }`}
                    >
                      <span className="truncate font-medium">{mod.label}</span>
                      {!active ? (
                        <span className="shrink-0 text-[10px] text-zinc-400">
                          ···
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <main className="min-w-0 pb-1">{children}</main>
      </div>
      <DeployVersionBar className="fixed bottom-0 left-0 right-0" />
    </div>
  );
}