"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LoadingBlock } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type OpsData = {
  failedWebhooks: {
    id: string;
    eventId: string;
    eventType: string;
    processError: string | null;
    createdAt: string;
  }[];
  stuckWebhooks: {
    id: string;
    eventId: string;
    eventType: string;
    createdAt: string;
  }[];
  failedActions: {
    id: string;
    actionName: string;
    actionEventId: string | null;
    error: string | null;
    createdAt: string;
  }[];
  queuedActions: number;
  deadLetters: {
    event_id?: string;
    event_type?: string;
    error_message?: string | null;
    dead_lettered_at?: string | null;
  }[];
  rateLimits: { commentRepliesPerHour: number; dmTextPerSecond: number; note: string };
  security: { hasWebhookSecret: boolean; hasApiKey: boolean };
  audit: { id: string; action: string; detail: string | null; createdAt: string }[];
};

export function InstagramOpsPanel() {
  const [data, setData] = useState<OpsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reprocessing, setReprocessing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/instagram/ops");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "خطا");
    else setData(json as OpsData);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function reprocess(id: string) {
    setReprocessing(id);
    const res = await fetch("/api/admin/instagram/ops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reprocess", webhookRowId: id }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error ?? "پردازش مجدد ناموفق");
    }
    await load();
    setReprocessing(null);
  }

  if (loading && !data) {
    return <LoadingBlock label="عملیات و سلامت صف…" />;
  }

  return (
    <div className="space-y-6 text-sm">
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/instagram" className="text-zinc-600 hover:underline">
          ← تنظیمات
        </Link>
        <Link
          href="/admin/instagram/reports"
          className="text-violet-700 hover:underline"
        >
          گزارش‌ها
        </Link>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-800">
          {error}
        </p>
      )}

      {data && (
        <>
          <section className="rounded-xl border border-zinc-200 bg-white p-4">
            <h3 className="font-semibold text-zinc-900">امنیت و محیط</h3>
            <ul className="mt-2 space-y-1 text-zinc-700">
              <li>
                Webhook secret:{" "}
                {data.security.hasWebhookSecret ? (
                  <span className="text-emerald-700">تنظیم شده</span>
                ) : (
                  <span className="text-rose-700">خالی — در production خطر جعل</span>
                )}
              </li>
              <li>
                BOXAPI_API_KEY:{" "}
                {data.security.hasApiKey ? "فعال" : "غیرفعال"}
              </li>
              <li className="text-xs text-zinc-500 pt-2">
                چرخش secret: در پنل BoxAPI secret جدید بسازید، مقدار{" "}
                <code>BOXAPI_WEBHOOK_SECRET</code> را روی سرور عوض کنید و یک
                رویداد تست بفرستید. جزئیات در{" "}
                <code>docs/instagram-deploy.md</code>.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
            <h3 className="font-semibold text-zinc-900">محدودیت‌ها (Meta / BoxAPI)</h3>
            <p className="mt-1 text-zinc-700">
              دایرکت متنی: تا {data.rateLimits.dmTextPerSecond}/ثانیه · پاسخ
              خصوصی کامنت: تا {data.rateLimits.commentRepliesPerHour}/ساعت
            </p>
            <p className="mt-1 text-xs text-zinc-600">{data.rateLimits.note}</p>
            <p className="mt-2 text-xs text-zinc-500">
              اقدام‌های در صف: {data.queuedActions}
            </p>
          </section>

          <ListSection
            title="وب‌هوک ناموفق"
            empty="همه پردازش شدند."
            items={data.failedWebhooks.map((w) => (
              <li
                key={w.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 py-2"
              >
                <div>
                  <span className="font-medium">{w.eventType}</span>
                  <span className="text-xs text-zinc-500"> · {w.eventId}</span>
                  {w.processError && (
                    <p className="text-xs text-rose-700">{w.processError}</p>
                  )}
                </div>
                <LoadingButton
                  type="button"
                  loading={reprocessing === w.id}
                  onClick={() => void reprocess(w.id)}
                  className="rounded border border-zinc-300 px-2 py-1 text-xs"
                >
                  پردازش مجدد
                </LoadingButton>
              </li>
            ))}
          />

          <ListSection
            title="وب‌هوک معلق (&gt;۱۵ دقیقه)"
            empty="صف خالی است."
            items={data.stuckWebhooks.map((w) => (
              <li
                key={w.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b py-2"
              >
                <span>
                  {w.eventType} · {w.eventId}
                </span>
                <LoadingButton
                  type="button"
                  loading={reprocessing === w.id}
                  onClick={() => void reprocess(w.id)}
                  className="rounded border border-zinc-300 px-2 py-1 text-xs"
                >
                  پردازش مجدد
                </LoadingButton>
              </li>
            ))}
          />

          <ListSection
            title="اقدامات ناموفق (outbox)"
            empty="بدون خطا."
            items={data.failedActions.map((a) => (
              <li key={a.id} className="border-b py-2 text-xs">
                {a.actionName} · {a.actionEventId ?? "—"}
                {a.error && (
                  <p className="text-rose-700">{a.error}</p>
                )}
                {a.actionEventId && (
                  <a
                    className="text-violet-700 underline"
                    href={`/api/admin/instagram/action-log?event_id=${encodeURIComponent(a.actionEventId)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    لاگ BoxAPI
                  </a>
                )}
              </li>
            ))}
          />

          {data.deadLetters.length > 0 && (
            <ListSection
              title="Dead letter (BoxAPI)"
              empty=""
              items={data.deadLetters.map((d, i) => (
                <li key={d.event_id ?? i} className="border-b py-2 text-xs">
                  {d.event_type} · {d.event_id}
                  <p className="text-rose-700">
                    {d.error_message ?? d.dead_lettered_at}
                  </p>
                </li>
              ))}
            />
          )}

          <section className="rounded-xl border border-zinc-200 bg-white p-4">
            <h3 className="font-semibold text-zinc-900">ممیزی اقدامات پنل</h3>
            <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs text-zinc-600">
              {data.audit.map((a) => (
                <li key={a.id}>
                  {a.action}
                  {a.detail ? ` — ${a.detail}` : ""} ·{" "}
                  {new Date(a.createdAt).toLocaleString("fa-IR")}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

function ListSection({
  title,
  empty,
  items,
}: {
  title: string;
  empty: string;
  items: React.ReactNode[];
}) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-4">
      <h3 className="font-semibold text-zinc-900">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-zinc-500">{empty}</p>
      ) : (
        <ul className="mt-2">{items}</ul>
      )}
    </section>
  );
}