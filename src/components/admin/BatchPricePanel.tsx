"use client";

import { useMemo, useState } from "react";
import { LoadingButton } from "@/components/ui/LoadingButton";

type Props = {
  productIds: string[];
  selectedCount: number;
  totalVisible: number;
  onApplied: () => void;
  onSelectAllVisible: () => void;
  onClearSelection: () => void;
};

export function BatchPricePanel({
  productIds,
  selectedCount,
  totalVisible,
  onApplied,
  onSelectAllVisible,
  onClearSelection,
}: Props) {
  const [mode, setMode] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("");
  const [scope, setScope] = useState<"selected" | "all_visible">("selected");
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const numValue = useMemo(() => {
    const n = Number(value.replace(/,/g, ""));
    return Number.isFinite(n) ? n : NaN;
  }, [value]);

  const previewLabel = useMemo(() => {
    if (!Number.isFinite(numValue)) return null;
    if (mode === "percent") {
      const sign = numValue >= 0 ? "+" : "";
      return `${sign}${numValue}٪ روی قیمت فعلی هر محصول`;
    }
    const sign = numValue >= 0 ? "+" : "";
    return `${sign}${new Intl.NumberFormat("fa-IR").format(numValue)} تومان به هر قیمت`;
  }, [mode, numValue]);

  async function apply() {
    setError(null);
    setSuccess(null);
    if (!Number.isFinite(numValue)) {
      setError("مقدار را وارد کنید");
      return;
    }
    if (scope === "selected" && productIds.length === 0) {
      setError("حداقل یک محصول را تیک بزنید");
      return;
    }

    setApplying(true);
    const body: Record<string, unknown> = {
      mode,
      value: numValue,
      scope,
    };
    if (scope === "selected") {
      body.productIds = productIds;
    }

    const res = await fetch("/api/admin/products/batch-prices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "اعمال نشد");
    } else {
      setSuccess(
        `قیمت ${json.updated as number} محصول به‌روزرسانی شد (گرد به ۱٬۰۰۰ تومان).`,
      );
      onApplied();
    }
    setApplying(false);
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">
            به‌روزرسانی گروهی قیمت
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            درصدی (مثلاً ۱۰ یا -۱۵) یا مبلغ ثابت به تومان (مثلاً ۵۰٬۰۰۰ یا
            -۲۰٬۰۰۰)
          </p>
        </div>
        <SelectionControls
          selectedCount={selectedCount}
          totalVisible={totalVisible}
          onSelectAllVisible={onSelectAllVisible}
          onClearSelection={onClearSelection}
        />
      </div>

      <ModeToggle mode={mode} setMode={setMode} />

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-[140px] flex-1">
          <label className="block text-xs font-medium text-zinc-600">
            {mode === "percent" ? "درصد تغییر" : "مبلغ (تومان)"}
          </label>
          <input
            type="text"
            inputMode="decimal"
            dir="ltr"
            placeholder={mode === "percent" ? "10" : "50000"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="min-w-[160px]">
          <label className="block text-xs font-medium text-zinc-600">
            اعمال روی
          </label>
          <select
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            value={scope}
            onChange={(e) =>
              setScope(e.target.value as "selected" | "all_visible")
            }
          >
            <option value="selected">محصولات انتخاب‌شده</option>
            <option value="all_visible">همهٔ غیرمخفی در فروشگاه</option>
          </select>
        </div>

        <LoadingButton
          loading={applying}
          onClick={() => void apply()}
          className="rounded-xl bg-zinc-900 px-5 py-2 text-sm font-medium text-white"
        >
          اعمال قیمت
        </LoadingButton>
      </div>

      {previewLabel ? (
        <p className="mt-2 text-xs text-zinc-500">نمونه: {previewLabel}</p>
      ) : null}
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
      {success ? <p className="mt-2 text-sm text-emerald-700">{success}</p> : null}
    </section>
  );
}

function SelectionControls({
  selectedCount,
  totalVisible,
  onSelectAllVisible,
  onClearSelection,
}: {
  selectedCount: number;
  totalVisible: number;
  onSelectAllVisible: () => void;
  onClearSelection: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="rounded-lg bg-zinc-100 px-2 py-1 text-zinc-700">
        {selectedCount} از {totalVisible} انتخاب
      </span>
      <button
        type="button"
        onClick={onSelectAllVisible}
        className="text-rose-600 underline"
      >
        انتخاب همه
      </button>
      <button
        type="button"
        onClick={onClearSelection}
        className="text-zinc-500 underline"
      >
        پاک کردن
      </button>
    </div>
  );
}

function ModeToggle({
  mode,
  setMode,
}: {
  mode: "percent" | "fixed";
  setMode: (m: "percent" | "fixed") => void;
}) {
  return (
    <div className="mt-3 flex gap-2">
      {(
        [
          ["percent", "درصدی"],
          ["fixed", "مبلغ ثابت"],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setMode(id)}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
            mode === id
              ? "bg-primary text-white"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}