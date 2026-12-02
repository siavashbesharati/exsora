"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { WorkflowBuilder } from "@/components/admin/instagram-workflow/WorkflowBuilder";
import type { WorkflowBody } from "@/lib/boxapi/workflows/types";

type WorkflowRow = {
  id: string;
  name: string;
  slug: string;
  enabled: boolean;
  priority: number;
  triggerType: string;
  triggerLabel: string;
  triggerConfig: Record<string, unknown>;
  actions: unknown[];
};

type RunRow = {
  id: string;
  workflowId: string | null;
  status: string;
  parsedKind: string;
  detail: string | null;
  createdAt: string;
};

const newWorkflowTemplate = (): WorkflowRow => ({
  id: "",
  name: "گردش‌کار جدید",
  slug: "",
  enabled: true,
  priority: 0,
  triggerType: "dm.keyword",
  triggerLabel: "",
  triggerConfig: { keyword: "سلام", match: "contains" },
  actions: [
    {
      type: "send_message",
      message: "سلام از {{store_name}} 👋",
    },
  ],
});

export function InstagramWorkflowsPanel({
  onBuilderOpenChange,
}: {
  onBuilderOpenChange?: (open: boolean) => void;
}) {
  const [workflows, setWorkflows] = useState<WorkflowRow[]>([]);
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [editor, setEditor] = useState<WorkflowRow | null>(null);
  const [editorId, setEditorId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/instagram/workflows");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "خطا");
    } else {
      setWorkflows(json.workflows as WorkflowRow[]);
      setRuns(json.runs as RunRow[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    onBuilderOpenChange?.(editor !== null);
  }, [editor, onBuilderOpenChange]);

  async function persistWorkflow(id: string | null, body: WorkflowBody) {
    setSaving(true);
    setError(null);
    setMessage(null);

    const res = await fetch(
      id
        ? `/api/admin/instagram/workflows/${id}`
        : "/api/admin/instagram/workflows",
      {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "ذخیره نشد");
    } else {
      setMessage("ذخیره شد.");
      setEditor(null);
      setEditorId(null);
      await load();
    }
    setSaving(false);
  }

  async function toggleEnabled(w: WorkflowRow) {
    await fetch(`/api/admin/instagram/workflows/${w.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !w.enabled }),
    });
    await load();
  }

  async function removeWorkflow(id: string) {
    if (!confirm("این گردش‌کار حذف شود؟")) return;
    const res = await fetch(`/api/admin/instagram/workflows/${id}`, {
      method: "DELETE",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "حذف نشد");
    else await load();
  }

  const builderInitial = useMemo(() => {
    if (!editor) return null;
    return {
      name: editor.name,
      enabled: editor.enabled,
      priority: editor.priority,
      triggerType: editor.triggerType,
      triggerConfig: editor.triggerConfig,
      actions: editor.actions,
    };
  }, [editor]);

  if (loading) return <LoadingBlock label="گردش‌کارها…" />;

  return (
    <div className="relative space-y-4">
      {saving && !editor ? <LoadingOverlay /> : null}

      {editor ? null : (
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href="/admin/instagram" className="text-zinc-600 hover:underline">
          ← اتصال اینستاگرام
        </Link>
        <Link
          href="/admin/instagram/inbox"
          className="text-violet-700 hover:underline"
        >
          صندوق ورودی
        </Link>
      </div>
      )}

      {error && !editor ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </p>
      ) : null}

      {editor && builderInitial ? (
        <WorkflowBuilder
          key={editorId ?? "new"}
          initial={builderInitial}
          saving={saving}
          saveError={error}
          onCancel={() => {
            setEditor(null);
            setEditorId(null);
            setError(null);
          }}
          onSave={(body) => void persistWorkflow(editorId, body)}
        />
      ) : null}

      {!editor && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-zinc-900">گردش‌کارها</h3>
              <p className="mt-1 text-xs text-zinc-500">
                سازندهٔ کارت‌محور — بکشید، وصل کنید، ترتیب اجرا از چپ به راست
              </p>
            </div>
            <LoadingButton
              type="button"
              loading={false}
              onClick={() => {
                setEditor(newWorkflowTemplate());
                setEditorId(null);
                setError(null);
              }}
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm text-white"
            >
              + سازنده
            </LoadingButton>
          </div>

          <ul className="mt-4 space-y-3">
            {workflows.map((w) => (
              <li
                key={w.id}
                className="rounded-lg border border-zinc-100 p-3 text-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-zinc-900">
                      {w.name}{" "}
                      <span className="text-xs text-zinc-500">
                        ({w.triggerLabel})
                      </span>
                    </p>
                    <p className="text-xs text-zinc-500">
                      {(w.actions as unknown[]).length} گام · اولویت{" "}
                      {w.priority} · slug: {w.slug}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleEnabled(w)}
                      className={
                        w.enabled
                          ? "text-xs text-emerald-700"
                          : "text-xs text-zinc-500"
                      }
                    >
                      {w.enabled ? "فعال" : "غیرفعال"}
                    </button>
                    <button
                      type="button"
                      className="text-xs text-violet-700"
                      onClick={() => {
                        setEditor(w);
                        setEditorId(w.id);
                        setError(null);
                      }}
                    >
                      ویرایش در سازنده
                    </button>
                    {!w.slug.startsWith("default-") && (
                      <button
                        type="button"
                        className="text-xs text-red-600"
                        onClick={() => void removeWorkflow(w.id)}
                      >
                        حذف
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!editor && runs.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-zinc-900">اجراهای اخیر</h3>
          <ul className="mt-2 space-y-1 text-xs text-zinc-600">
            {runs.map((r) => (
              <li key={r.id} className="flex justify-between gap-2 border-b py-1">
                <span>
                  {r.status} · {r.parsedKind}
                  {r.detail ? ` — ${r.detail}` : ""}
                </span>
                <span>{new Date(r.createdAt).toLocaleString("fa-IR")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}