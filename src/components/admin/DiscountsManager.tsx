"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type DiscountRow = {
  id: string;
  code: string;
  kind: "percent" | "fixed";
  valuePercent: number | null;
  valueToman: string | null;
  usedCount: number;
  maxUses: number | null;
  enabled: boolean;
  expiresAt: string | null;
};

export function DiscountsManager() {
  const [rows, setRows] = useState<DiscountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("10");

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/discounts");
    const json = await res.json().catch(() => ({}));
    if (res.status === 401 && retry) {
      const resumed = await fetch("/api/auth/resume", { method: "POST" });
      if (resumed.ok) {
        await load(false);
        return;
      }
    }
    if (!res.ok) {
      setError(json.error ?? "خطا");
      setLoading(false);
      return;
    }
    setRows(json.discounts as DiscountRow[]);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create() {
    if (!code.trim()) {
      setError("کد را وارد کنید");
      return;
    }
    setSaving(true);
    setError(null);
    const body =
      kind === "percent"
        ? {
            code,
            kind,
            valuePercent: Number(value) || 0,
          }
        : { code, kind, valueToman: Number(value) || 0 };

    const res = await fetch("/api/admin/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "ذخیره نشد");
    else {
      setCode("");
      await load();
    }
    setSaving(false);
  }

  async function toggle(row: DiscountRow) {
    setSaving(true);
    await fetch(`/api/admin/discounts/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !row.enabled }),
    });
    await load();
    setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm("این کد حذف شود؟")) return;
    setSaving(true);
    await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" });
    await load();
    setSaving(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری تخفیف‌ها…" minHeight="6rem" />;
  }

  return (
    <div className="relative space-y-6">
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h3 className="text-sm font-semibold">کد جدید</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <input
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm uppercase"
            placeholder="کد"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <select
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            value={kind}
            onChange={(e) => setKind(e.target.value as "percent" | "fixed")}
          >
            <option value="percent">درصدی</option>
            <option value="fixed">مبلغ ثابت (تومان)</option>
          </select>
          <input
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            dir="ltr"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
            placeholder={kind === "percent" ? "۱۰" : "۵۰۰۰۰"}
          />
          <LoadingButton loading={saving} onClick={() => void create()}>
            افزودن
          </LoadingButton>
        </div>
      </section>

      <ul className="space-y-2">
        {rows.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-4"
          >
            <div>
              <p className="font-mono text-sm font-bold" dir="ltr">
                {r.code}
              </p>
              <p className="text-xs text-zinc-500">
                {r.kind === "percent"
                  ? `${r.valuePercent}٪`
                  : r.valueToman}{" "}
                · استفاده {r.usedCount}
                {r.maxUses ? ` / ${r.maxUses}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-lg border px-3 py-1 text-xs"
                onClick={() => void toggle(r)}
              >
                {r.enabled ? "غیرفعال" : "فعال"}
              </button>
              <button
                type="button"
                className="rounded-lg border border-red-200 px-3 py-1 text-xs text-red-700"
                onClick={() => void remove(r.id)}
              >
                حذف
              </button>
            </div>
          </li>
        ))}
        {rows.length === 0 ? (
          <p className="text-sm text-zinc-500">هنوز کد تخفیفی نیست.</p>
        ) : null}
      </ul>
    </div>
  );
}