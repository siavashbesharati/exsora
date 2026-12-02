import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <BrandLogo href="https://exsora.ir" />
          <Link href="/blog" className="text-sm text-zinc-600 hover:text-zinc-900">
            وبلاگ
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}