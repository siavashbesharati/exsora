import Link from "next/link";
import { BrandHeroLogo } from "@/components/brand/BrandHeroLogo";
import { BrandLogo } from "@/components/brand/BrandLogo";

export default function Home() {
  return (
  <>
    <header className="border-b border-zinc-200 bg-white px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <BrandLogo href="/" priority />
        <Link href="/start" className="text-sm font-medium text-rose-600">
          شروع
        </Link>
      </div>
    </header>
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <BrandHeroLogo priority className="mb-8" height={96} />
      <h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">
        پیج اینستاگرام خود را به فروشگاه اینترنتی تبدیل کنید
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-7 text-zinc-600">
        لینک پیج را وارد کنید، محصولات را تکمیل کنید، موبایل را تأیید کنید و با
        یک پرداخت فروشگاه اختصاصی خود را فعال کنید.
      </p>
      <Link
        href="/start"
        className="mt-10 inline-flex rounded-full bg-primary px-8 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-primary/90"
      >
        شروع ساخت فروشگاه
      </Link>
      {process.env.DEMO_MODE_ENABLED === "true" ? (
        <Link
          href="/api/demo/login"
          className="mt-4 inline-flex rounded-full border border-zinc-300 bg-white px-8 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        >
          ورود به عنوان دمو
        </Link>
      ) : null}
      <p className="mt-8 text-xs text-zinc-400">
        هزینه فعال‌سازی: ۶٬۵۰۰٬۰۰۰ تومان
      </p>
    </main>
  </>
  );
}