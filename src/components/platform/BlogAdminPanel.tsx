"use client";

import { useCallback, useEffect, useState } from "react";
import { BLOG_JSON_EXAMPLE } from "@/lib/blog/article-json";
import { blogPublicUrl } from "@/lib/blog/marketing-url";

type Row = {
  id: string;
  slug: string;
  title: string;
  status: string;
  updatedAt: string;
};

export function BlogAdminPanel() {
  const [rows, setRows] = useState<Row[]>([]);
  const [json, setJson] = useState(BLOG_JSON_EXAMPLE);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/platform/blog");
    if (!res.ok) return;
    const data = await res.json();
    setRows(data.posts ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function publish() {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      let parsed: unknown;
      try {
        parsed = JSON.parse(json);
      } catch {
        throw new Error("JSON نامعتبر است");
      }
      const res = await fetch("/api/platform/blog/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article: parsed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "ذخیره ناموفق");
      setMessage(`ذخیره شد: ${data.slug} (${data.status})`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h1 className="text-lg font-bold text-zinc-900">انتشار مقاله (JSON → AEO/SEO)</h1>
        <p className="mt-2 text-sm leading-7 text-zinc-600">
          JSON را با فیلدهای <code className="text-xs">title</code>،{" "}
          <code className="text-xs">slug</code>، <code className="text-xs">aeo</code>،{" "}
          <code className="text-xs">faq</code> و <code className="text-xs">sections</code>{" "}
          بچسبانید. با همان <code className="text-xs">slug</code> به‌روزرسانی می‌شود.
        </p>
        <textarea
          value={json}
          onChange={(e) => setJson(e.target.value)}
          dir="ltr"
          className="mt-4 h-80 w-full rounded-xl border border-zinc-300 bg-zinc-50 p-3 font-mono text-xs leading-relaxed"
          spellCheck={false}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void publish()}
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? "در حال ذخیره…" : "اعتبارسنجی و انتشار"}
          </button>
          <button
            type="button"
            onClick={() => setJson(BLOG_JSON_EXAMPLE)}
            className="rounded-xl border border-zinc-300 px-4 py-2 text-sm"
          >
            بارگذاری نمونه
          </button>
        </div>
        {message ? (
          <p className="mt-3 text-sm text-emerald-700">{message}</p>
        ) : null}
        {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold">مقالات</h2>
        <ul className="mt-4 divide-y divide-zinc-100">
          {rows.length === 0 ? (
            <li className="py-4 text-sm text-zinc-500">هنوز مقاله‌ای نیست.</li>
          ) : (
            rows.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-zinc-800">{r.title}</span>
                  <span
                    className="mr-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600"
                  >
                    {r.status === "published" ? "منتشر" : "پیش‌نویس"}
                  </span>
                  <p className="mt-1 font-mono text-xs text-zinc-500" dir="ltr">
                    {r.slug}
                  </p>
                </div>
                {r.status === "published" ? (
                  <a
                    href={blogPublicUrl(r.slug)}
                    className="text-rose-600 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    مشاهده
                  </a>
                ) : null}
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}