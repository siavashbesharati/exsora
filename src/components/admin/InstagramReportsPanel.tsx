"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LoadingBlock } from "@/components/ui/Loading";

type Funnel = {
  comments: number;
  directMessages: number;
  postbacks: number;
  privateRepliesSucceeded: number;
  messagesSentSucceeded: number;
  workflowExecuted: number;
  workflowFailed: number;
  commerceHandoffs: number;
  buyLinkHandoffs: number;
  storeOrdersPaid: number;
  ordersSoftAttributed48h: number;
};

type DailyRow = {
  date: string;
  comments: number;
  directMessages: number;
  postbacks: number;
  workflowRuns: number;
  handoffs: number;
  ordersPaid: number;
};

export function InstagramReportsPanel() {
  const [days, setDays] = useState<7 | 30>(7);
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [daily, setDaily] = useState<DailyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/admin/instagram/reports?days=${days}`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "خطا");
      setLoading(false);
      return;
    }
    setFunnel(json.funnel as Funnel);
    setDaily(json.daily as DailyRow[]);
    setLoading(false);
  }, [days]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !funnel) {
    return <LoadingBlock label="گزارش اینستاگرام…" />;
  }

  const maxBar = Math.max(
    1,
    ...daily.map(
      (d) => d.comments + d.directMessages + d.postbacks + d.handoffs,
    ),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex gap-2">
          <Link href="/admin/instagram" className="text-zinc-600 hover:underline">
            ← تنظیمات
          </Link>
          <Link
            href="/admin/instagram/inbox"
            className="text-violet-700 hover:underline"
          >
            صندوق ورودی
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDays(7)}
            className={
              days === 7
                ? "rounded-full bg-zinc-900 px-3 py-1 text-xs text-white"
                : "rounded-full border border-zinc-300 px-3 py-1 text-xs"
            }
          >
            ۷ روز
          </button>
          <button
            type="button"
            onClick={() => setDays(30)}
            className={
              days === 30
                ? "rounded-full bg-zinc-900 px-3 py-1 text-xs text-white"
                : "rounded-full border border-zinc-300 px-3 py-1 text-xs"
            }
          >
            ۳۰ روز
          </button>
          <a
            href={`/api/admin/instagram/reports/export?days=${days}`}
            className="rounded-lg border border-zinc-300 px-3 py-1 text-xs"
          >
            CSV
          </a>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      {funnel && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="کامنت" value={funnel.comments} />
            <Kpi label="دایرکت دریافتی" value={funnel.directMessages} />
            <Kpi label="پست‌بک" value={funnel.postbacks} />
            <Kpi label="پاسخ خصوصی موفق" value={funnel.privateRepliesSucceeded} />
            <Kpi label="پیام ارسالی موفق" value={funnel.messagesSentSucceeded} />
            <Kpi label="اجرای گردش‌کار" value={funnel.workflowExecuted} />
            <Kpi label="خطای گردش‌کار" value={funnel.workflowFailed} accent="rose" />
            <Kpi label="هدایت فروش" value={funnel.commerceHandoffs} />
            <Kpi label="کلیک خرید (BUY)" value={funnel.buyLinkHandoffs} />
            <Kpi label="سفارش پرداخت‌شده" value={funnel.storeOrdersPaid} accent="emerald" />
            <Kpi
              label="سفارش نرم (۴۸h)"
              value={funnel.ordersSoftAttributed48h}
              hint="فقط هم‌زمانی زمانی با handoff"
            />
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <h3 className="font-semibold text-zinc-900">قیف</h3>
            <FunnelBar
              steps={[
                { label: "کامنت", value: funnel.comments },
                { label: "پاسخ خصوصی", value: funnel.privateRepliesSucceeded },
                { label: "پست‌بک", value: funnel.postbacks },
                { label: "هدایت فروش", value: funnel.commerceHandoffs },
                { label: "سفارش", value: funnel.storeOrdersPaid },
              ]}
            />
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <h3 className="font-semibold text-zinc-900">روند روزانه</h3>
            <div className="mt-4 space-y-2">
              {daily.map((d) => {
                const total =
                  d.comments + d.directMessages + d.postbacks + d.handoffs;
                const w = Math.round((total / maxBar) * 100);
                return (
                  <div key={d.date} className="flex items-center gap-3 text-xs">
                    <span className="w-24 shrink-0 text-zinc-500">
                      {new Date(d.date).toLocaleDateString("fa-IR", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <div className="h-6 flex-1 rounded bg-zinc-100">
                      <div
                        className="h-full rounded bg-violet-500/80"
                        style={{ width: `${w}%` }}
                      />
                    </div>
                    <span className="w-16 text-left text-zinc-600">{total}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Kpi({
  label,
  value,
  accent,
  hint,
}: {
  label: string;
  value: number;
  accent?: "emerald" | "rose";
  hint?: string;
}) {
  const color =
    accent === "emerald"
      ? "text-emerald-700"
      : accent === "rose"
        ? "text-rose-700"
        : "text-zinc-900";
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>
        {new Intl.NumberFormat("fa-IR").format(value)}
      </p>
      {hint && <p className="mt-1 text-[10px] text-zinc-400">{hint}</p>}
    </div>
  );
}

function FunnelBar({
  steps,
}: {
  steps: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...steps.map((s) => s.value));
  return (
    <ul className="mt-4 space-y-2">
      {steps.map((s) => (
        <li key={s.label} className="flex items-center gap-2 text-sm">
          <span className="w-28 shrink-0 text-zinc-600">{s.label}</span>
          <div className="h-7 flex-1 rounded bg-zinc-100">
            <div
              className="h-full rounded bg-emerald-600/90"
              style={{ width: `${Math.round((s.value / max) * 100)}%` }}
            />
          </div>
          <span className="w-10 text-left font-medium">{s.value}</span>
        </li>
      ))}
    </ul>
  );
}