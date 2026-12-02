"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type TimelineEntry = {
  webhookRowId: string;
  eventId: string;
  eventType: string;
  kind: string;
  kindLabel: string;
  summary: string;
  username?: string;
  userId?: string;
  text?: string;
  payload?: string;
  commentId?: string;
  isOwn?: boolean;
  actionSuccess?: boolean;
  actionError?: string;
  processStatus: string;
  createdAt: string;
};

type ManualSend = {
  id: string;
  actionEventId: string | null;
  status: string;
  recipientId: string;
  messagePreview: string;
  error: string | null;
  createdAt: string;
};

type ActionLogItem = {
  event_id?: string;
  status?: string;
  error_message?: string | null;
  processed_at?: string | null;
  failed_at?: string | null;
  dead_lettered_at?: string | null;
};

const KIND_OPTIONS = [
  { id: "all", label: "همه" },
  { id: "comment", label: "کامنت" },
  { id: "message", label: "دایرکت" },
  { id: "postback", label: "پست‌بک" },
  { id: "action", label: "اقدامات" },
] as const;

export function InstagramInboxPanel() {
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [kind, setKind] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [hideOwn, setHideOwn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<TimelineEntry | null>(null);
  const [detailPayload, setDetailPayload] = useState<unknown>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLog, setActionLog] = useState<ActionLogItem[] | null>(null);
  const [actionLogLoading, setActionLogLoading] = useState(false);

  const [recipientId, setRecipientId] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendNotice, setSendNotice] = useState<string | null>(null);
  const [manualSends, setManualSends] = useState<ManualSend[]>([]);

  const buildQuery = useCallback(
    (pageNum: number) => {
      const q = new URLSearchParams();
      q.set("page", String(pageNum));
      if (kind !== "all") q.set("kind", kind);
      if (from) q.set("from", new Date(from).toISOString());
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        q.set("to", end.toISOString());
      }
      if (hideOwn) q.set("hideOwn", "1");
      return q.toString();
    },
    [kind, from, to, hideOwn],
  );

  const loadTimeline = useCallback(
    async (reset: boolean) => {
      const pageNum = reset ? 0 : page;
      if (reset) setLoading(true);
      else setLoadingMore(true);
      setError(null);

      const res = await fetch(`/api/admin/instagram/events?${buildQuery(pageNum)}`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "بارگذاری ناموفق");
        setLoading(false);
        setLoadingMore(false);
        return;
      }

      const next = json.entries as TimelineEntry[];
      setEntries((prev) => (reset ? next : [...prev, ...next]));
      setHasMore(Boolean(json.hasMore));
      if (reset) setPage(0);
      setLoading(false);
      setLoadingMore(false);
    },
    [buildQuery, page],
  );

  const loadManualSends = useCallback(async () => {
    const res = await fetch("/api/admin/instagram/send");
    const json = await res.json().catch(() => ({}));
    if (res.ok) setManualSends(json.sends as ManualSend[]);
  }, []);

  useEffect(() => {
    void loadTimeline(true);
    void loadManualSends();
  }, [kind, from, to, hideOwn]); // eslint-disable-line react-hooks/exhaustive-deps -- reload on filter change

  async function loadMore() {
    const nextPage = page + 1;
    setPage(nextPage);
    setLoadingMore(true);
    const res = await fetch(
      `/api/admin/instagram/events?${buildQuery(nextPage)}`,
    );
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setEntries((prev) => [...prev, ...(json.entries as TimelineEntry[])]);
      setHasMore(Boolean(json.hasMore));
    }
    setLoadingMore(false);
  }

  async function openDetail(entry: TimelineEntry) {
    setSelected(entry);
    setDetailPayload(null);
    setActionLog(null);
    setDetailLoading(true);
    const res = await fetch(
      `/api/admin/instagram/events/${entry.webhookRowId}`,
    );
    const json = await res.json().catch(() => ({}));
    if (res.ok) setDetailPayload(json.event?.payload);
    setDetailLoading(false);

    if (entry.kind === "action" || entry.eventType.startsWith("action.")) {
      setActionLogLoading(true);
      const logRes = await fetch(
        `/api/admin/instagram/action-log?event_id=${encodeURIComponent(entry.eventId)}`,
      );
      const logJson = await logRes.json().catch(() => ({}));
      if (logRes.ok) setActionLog(logJson.logs as ActionLogItem[]);
      setActionLogLoading(false);
    }
  }

  function replyTo(entry: TimelineEntry) {
    if (entry.userId && !entry.isOwn) setRecipientId(entry.userId);
    setSendNotice(null);
  }

  async function sendDm() {
    if (!recipientId.trim() || !message.trim()) return;
    setSending(true);
    setSendNotice(null);
    setError(null);
    const res = await fetch("/api/admin/instagram/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipientId: recipientId.trim(),
        message: message.trim(),
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "ارسال ناموفق");
    } else {
      setSendNotice(
        json.actionEventId
          ? `در صف BoxAPI — event_id: ${json.actionEventId}`
          : "ارسال شد.",
      );
      setMessage("");
      await loadManualSends();
    }
    setSending(false);
  }

  if (loading && entries.length === 0) {
    return <LoadingBlock label="بارگذاری صندوق ورودی…" />;
  }

  return (
    <div className="relative space-y-4">
      {sending && <LoadingOverlay />}

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link
          href="/admin/instagram"
          className="text-zinc-600 underline-offset-2 hover:underline"
        >
          ← تنظیمات اتصال
        </Link>
        <button
          type="button"
          className="text-zinc-600 underline-offset-2 hover:underline"
          onClick={() => void loadTimeline(true)}
        >
          بروزرسانی
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h3 className="font-semibold text-zinc-900">فیلتر رویدادها</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {KIND_OPTIONS.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => setKind(k.id)}
              className={
                kind === k.id
                  ? "rounded-full bg-zinc-900 px-3 py-1 text-xs text-white"
                  : "rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-700"
              }
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3 text-sm">
          <label className="flex flex-col gap-1 text-zinc-700">
            از تاریخ
            <input
              type="date"
              className="rounded border border-zinc-300 px-2 py-1"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-zinc-700">
            تا تاریخ
            <input
              type="date"
              className="rounded border border-zinc-300 px-2 py-1"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2 text-zinc-800">
            <input
              type="checkbox"
              checked={hideOwn}
              onChange={(e) => setHideOwn(e.target.checked)}
            />
            مخفی کردن پیام‌های خود صفحه
          </label>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="lg:col-span-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-zinc-900">خط زمانی</h3>
          {entries.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">
              هنوز رویدادی ثبت نشده. وب‌هوک را در BoxAPI تنظیم کنید و یک کامنت یا
              دایرکت تست بزنید.
            </p>
          ) : (
            <ul className="mt-3 max-h-[32rem] space-y-2 overflow-y-auto text-sm">
              {entries.map((e) => (
                <li key={`${e.webhookRowId}-${e.kind}-${e.userId ?? ""}-${e.createdAt}`}>
                  <button
                    type="button"
                    onClick={() => void openDetail(e)}
                    className="w-full rounded-lg border border-zinc-100 px-3 py-2 text-right hover:bg-zinc-50"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                      <span>{e.kindLabel}</span>
                      <span>
                        {new Date(e.createdAt).toLocaleString("fa-IR")}
                      </span>
                    </div>
                    <p className="mt-1 text-zinc-800">{e.summary}</p>
                    {e.userId && (
                      <p className="mt-0.5 text-xs text-zinc-400">
                        id: {e.userId}
                      </p>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {hasMore && (
            <LoadingButton
              type="button"
              loading={loadingMore}
              onClick={() => void loadMore()}
              className="mt-3 w-full rounded-lg border border-zinc-300 py-2 text-sm"
            >
              بیشتر
            </LoadingButton>
          )}
        </section>

        <section className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <h3 className="font-semibold text-zinc-900">ارسال دستی دایرکت</h3>
            <p className="mt-1 text-xs text-zinc-500">
              فقط به کسی که قبلاً دایرکت یا کامنت داده — نه پیام انبوه.
            </p>
            <label className="mt-3 block text-xs text-zinc-700">
              شناسه گیرنده (recipient_id)
              <input
                className="mt-1 w-full rounded border border-zinc-300 px-2 py-1.5 text-sm"
                value={recipientId}
                onChange={(ev) => setRecipientId(ev.target.value)}
                placeholder="از رویداد کپی کنید"
              />
            </label>
            <label className="mt-2 block text-xs text-zinc-700">
              متن پیام
              <textarea
                className="mt-1 w-full rounded border border-zinc-300 p-2 text-sm"
                rows={3}
                value={message}
                onChange={(ev) => setMessage(ev.target.value)}
              />
            </label>
            {sendNotice && (
              <p className="mt-2 text-xs text-emerald-700">{sendNotice}</p>
            )}
            <LoadingButton
              type="button"
              loading={sending}
              onClick={() => void sendDm()}
              className="mt-3 w-full rounded-lg bg-zinc-900 py-2 text-sm text-white"
            >
              ارسال
            </LoadingButton>
          </div>

          {manualSends.length > 0 && (
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <h3 className="font-semibold text-zinc-900">ارسال‌های دستی اخیر</h3>
              <ul className="mt-2 space-y-2 text-xs text-zinc-600">
                {manualSends.map((s) => (
                  <li key={s.id} className="border-b border-zinc-100 pb-2">
                    <span className="text-zinc-800">{s.messagePreview}</span>
                    <div className="mt-1 flex justify-between">
                      <span>{s.status}</span>
                      <span>{new Date(s.createdAt).toLocaleString("fa-IR")}</span>
                    </div>
                    {s.actionEventId && (
                      <button
                        type="button"
                        className="mt-1 text-violet-700 underline"
                        onClick={async () => {
                          setActionLogLoading(true);
                          const res = await fetch(
                            `/api/admin/instagram/action-log?event_id=${encodeURIComponent(s.actionEventId!)}`,
                          );
                          const json = await res.json().catch(() => ({}));
                          if (res.ok) {
                            setSelected(null);
                            setActionLog(json.logs as ActionLogItem[]);
                          }
                          setActionLogLoading(false);
                        }}
                      >
                        لاگ BoxAPI
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {selected && (
        <section className="rounded-xl border border-violet-200 bg-violet-50/40 p-4 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-semibold text-zinc-900">جزئیات رویداد</h4>
              <p className="text-xs text-zinc-500">
                event_id: {selected.eventId} · {selected.eventType}
              </p>
            </div>
            <div className="flex gap-2">
              {selected.userId && !selected.isOwn && (
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 text-xs"
                  onClick={() => replyTo(selected)}
                >
                  پاسخ به این کاربر
                </button>
              )}
              <button
                type="button"
                className="rounded border border-zinc-300 px-2 py-1 text-xs"
                onClick={() => {
                  setSelected(null);
                  setDetailPayload(null);
                  setActionLog(null);
                }}
              >
                بستن
              </button>
            </div>
          </div>

          {detailLoading ? (
            <p className="mt-2 text-xs text-zinc-500">بارگذاری payload…</p>
          ) : (
            <pre className="mt-3 max-h-48 overflow-auto rounded bg-white p-2 text-xs text-zinc-800">
              {JSON.stringify(detailPayload, null, 2)}
            </pre>
          )}

          {(selected.kind === "action" ||
            selected.eventType.startsWith("action.")) && (
            <div className="mt-3">
              <h5 className="text-xs font-semibold text-zinc-800">
                لاگ BoxAPI (GET /service/actions/logs)
              </h5>
              {actionLogLoading ? (
                <p className="text-xs text-zinc-500">…</p>
              ) : actionLog && actionLog.length > 0 ? (
                <pre className="mt-1 max-h-40 overflow-auto rounded bg-white p-2 text-xs">
                  {JSON.stringify(actionLog, null, 2)}
                </pre>
              ) : (
                <p className="mt-1 text-xs text-zinc-500">لاگی برنگشت.</p>
              )}
            </div>
          )}
        </section>
      )}

      {!selected && actionLog && actionLog.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4">
          <h4 className="text-sm font-semibold">لاگ BoxAPI</h4>
          <pre className="mt-2 max-h-48 overflow-auto text-xs">
            {JSON.stringify(actionLog, null, 2)}
          </pre>
        </section>
      )}
    </div>
  );
}