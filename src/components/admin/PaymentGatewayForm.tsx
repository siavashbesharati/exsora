"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type Settings = {
  useSandbox: boolean;
  checkoutEnabled: boolean;
  zibalMerchant: string;
};

export function PaymentGatewayForm() {
  const [data, setData] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/payment-gateway");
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
    setData(json.settings as Settings);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!data) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/payment-gateway", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "ذخیره نشد");
    } else {
      setMessage("تنظیمات درگاه ذخیره شد.");
      setData(json.settings as Settings);
    }
    setSaving(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری درگاه…" minHeight="10rem" />;
  }
  if (!data) {
    return <p className="text-sm text-red-600">{error ?? "خطا"}</p>;
  }

  return (
    <div className="relative space-y-4 rounded-2xl border border-zinc-200 bg-white p-5">
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}

      <p className="text-sm text-zinc-600">
        در حالت <strong>آزمایشی</strong> از مرچنت پلتفرم (زیبال تست) استفاده
        می‌شود. برای فروش واقعی حالت زنده و مرچنت خود را وارد کنید.
      </p>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={data.checkoutEnabled}
          onChange={(e) =>
            setData({ ...data, checkoutEnabled: e.target.checked })
          }
        />
        خرید آنلاین در ویترین فعال باشد
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={data.useSandbox}
          onChange={(e) => setData({ ...data, useSandbox: e.target.checked })}
        />
        درگاه آزمایشی (sandbox)
      </label>

      <div>
        <label className="block text-sm font-medium text-zinc-700">
          مرچنت زیبال (حالت زنده)
        </label>
        <input
          className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          dir="ltr"
          placeholder="xxxxxx"
          disabled={data.useSandbox}
          value={data.zibalMerchant}
          onChange={(e) =>
            setData({ ...data, zibalMerchant: e.target.value })
          }
        />
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <LoadingButton
        loading={saving}
        onClick={() => void save()}
        className="rounded-xl bg-primary px-5 py-2.5 text-sm text-white"
      >
        ذخیره
      </LoadingButton>
    </div>
  );
}