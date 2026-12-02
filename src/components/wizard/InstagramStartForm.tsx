"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingButton } from "@/components/ui/LoadingButton";

export function InstagramStartForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const body = JSON.stringify({ instagramUrl: url });
      if (process.env.NODE_ENV !== "production") {
        const origin =
          typeof window !== "undefined" ? window.location.origin : "";
        console.log(
          [
            "\n# Browser → POST /api/onboarding/instagram",
            `curl -X POST '${origin}/api/onboarding/instagram' \\`,
            `  -H 'Content-Type: application/json' \\`,
            `  -d '${body.replace(/'/g, "'\\''")}'`,
          ].join("\n"),
        );
      }
      const res = await fetch("/api/onboarding/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "خطا در دریافت اطلاعات");
      const next =
        data.resumed && data.redirect ? String(data.redirect) : "/start/preview";
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h1 className="text-xl font-bold text-zinc-900">لینک پیج اینستاگرام</h1>
      <p className="text-sm leading-7 text-zinc-600">
        نام کاربری یا لینک پیج عمومی خود را وارد کنید تا فروشگاه اولیه ساخته
        شود. اگر قبلاً شروع کرده‌اید، با همان مرورگر معمولاً مستقیماً به آخرین
        مرحله می‌روید.
      </p>
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="مثال: @myshop یا instagram.com/myshop"
        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none focus:border-rose-500"
        dir="ltr"
        required
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <LoadingButton
        type="submit"
        loading={loading}
        className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
      >
        {loading ? "در حال دریافت اطلاعات…" : "ساخت پیش‌نمایش فروشگاه"}
      </LoadingButton>
    </form>
  );
}