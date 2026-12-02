"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type TenantPayload = {
  slug: string;
  displayName: string;
  biography: string;
  instagramUsername: string;
  externalUrl: string | null;
  status: string;
  phoneVerified: boolean;
  activationPaidAt: string | null;
};

export function StoreSettingsForm() {
  const [data, setData] = useState<TenantPayload | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [biography, setBiography] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/tenant");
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
    const t = json.tenant as TenantPayload;
    setData(t);
    setDisplayName(t.displayName);
    setBiography(t.biography);
    setExternalUrl(t.externalUrl ?? "");
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/tenant", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: displayName.trim(),
        biography: biography.trim(),
        externalUrl: externalUrl.trim(),
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "ذخیره نشد");
    } else {
      setMessage("تغییرات ذخیره شد.");
      await load();
    }
    setSaving(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری تنظیمات…" minHeight="12rem" />;
  }
  if (!data) {
    return <p className="text-sm text-red-600">{error ?? "خطا"}</p>;
  }

  return (
    <form
      onSubmit={submit}
      className="relative space-y-5 rounded-2xl border border-zinc-200 bg-white p-5"
    >
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-zinc-500">نام کاربری فروشگاه</dt>
          <dd dir="ltr" className="font-medium">
            /{data.slug}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">اینستاگرام</dt>
          <dd dir="ltr" className="font-medium">
            @{data.instagramUsername}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">وضعیت</dt>
          <dd className="font-medium text-emerald-700">فعال</dd>
        </div>
        <div>
          <dt className="text-zinc-500">فعال‌سازی</dt>
          <dd className="font-medium">
            {data.activationPaidAt ? "پرداخت شده" : "—"}
          </dd>
        </div>
      </dl>

      <FormField
        label="نام نمایشی فروشگاه"
        value={displayName}
        onChange={setDisplayName}
      />
      <div>
        <label className="block text-sm font-medium text-zinc-700">درباره</label>
        <textarea
          className="mt-1 min-h-[100px] w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          value={biography}
          onChange={(e) => setBiography(e.target.value)}
        />
      </div>
      <FormField
        label="لینک خارجی (اختیاری)"
        value={externalUrl}
        onChange={setExternalUrl}
        dir="ltr"
        placeholder="https://"
      />

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <LoadingButton
        type="submit"
        loading={saving}
        className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white"
      >
        ذخیره تنظیمات
      </LoadingButton>
    </form>
  );
}

function FormField({
  label,
  value,
  onChange,
  dir,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  dir?: "ltr" | "rtl";
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700">{label}</label>
      <input
        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        dir={dir}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}