import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { DeployVersionBar } from "@/components/DeployVersionBar";

export function PlatformShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-100">
      <header className="border-b border-zinc-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <BrandLogo href="https://exsora.ir" />
            <p className="text-xs text-zinc-500">پنل وبلاگ</p>
          </div>
          <nav className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            <Link href="/platform/blog" className="text-zinc-700 hover:text-zinc-900">
              مدیریت مقالات
            </Link>
            <Link href="/blog" className="text-zinc-700 hover:text-zinc-900">
              مشاهده وبلاگ
            </Link>
            <Link
              href="https://exsora.ir"
              className="text-zinc-500 hover:text-zinc-800"
            >
              exsora.ir
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      <DeployVersionBar />
    </div>
  );
}