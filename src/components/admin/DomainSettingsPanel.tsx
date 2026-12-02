"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type Settings = {
  slug: string;
  defaultUrl: string;
  customHost: string | null;
  status: string | null;
  verifiedAt: string | null;
  cnameTarget: string;
};

export function DomainSettingsPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [host, setHost] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/domain");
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
    const s = json.settings as Settings;
    setSettings(s);
    setHost(s.customHost ?? "");
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function action(
    body: { action: "save"; customHost: string } | { action: "verify" } | { action: "clear" },
  ) {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/domain", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "خطا");
    else {
      setSettings(json.settings as Settings);
      setHost((json.settings as Settings).customHost ?? "");
    }
    setSaving(false);
  }

  if (loading || !settings) {
    return <LoadingBlock label="بارگذاری دامنه…" minHeight="6rem" />;
  }

  return (
    <div className="relative space-y-6">
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h3 className="text-sm font-semibold">آدرس فعلی</h3>
        <p className="mt-2 break-all text-sm text-rose-700" dir="ltr">
          {settings.defaultUrl}
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          slug: @{settings.slug}
        </p>
      </section>

      <section className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
        <h3 className="text-sm font-semibold">دامنه اختصاصی</h3>
        <ol className="mt-2 list-decimal space-y-1 pr-5 text-xs text-zinc-600">
          <li>
            در DNS دامنهٔ خود رکورد <strong>CNAME</strong> بسازید:{" "}
            <code dir="ltr">shop → {settings.cnameTarget}</code>
          </li>
          <li>نام دامنه را پایین ثبت کنید</li>
          <li>بعد از فعال شدن SSL روی سرور، «تأیید دستی» بزنید</li>
        </ol>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <input
            className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            dir="ltr"
            placeholder="shop.example.ir"
            value={host}
            onChange={(e) => setHost(e.target.value)}
          />
          <LoadingButton
            loading={saving}
            onClick={() => void action({ action: "save", customHost: host })}
          >
            ثبت دامنه
          </LoadingButton>
        </div>
        {settings.customHost ? (
          <p className="mt-3 text-xs text-zinc-600">
            وضعیت:{" "}
            <strong>
              {settings.status === "verified"
                ? "تأیید شده"
                : "در انتظار DNS / SSL"}
            </strong>
            {settings.verifiedAt ? (
              <span className="mr-2" dir="ltr">
                ({new Date(settings.verifiedAt).toLocaleDateString("fa-IR")})
              </span>
            ) : null}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          {settings.customHost && settings.status !== "verified" ? (
            <LoadingButton
              loading={saving}
              onClick={() => void action({ action: "verify" })}
            >
              تأیید دستی (پس از SSL)
            </LoadingButton>
          ) : null}
          {settings.customHost ? (
            <button
              type="button"
              className="rounded-lg border px-3 py-2 text-xs text-zinc-600"
              onClick={() => void action({ action: "clear" })}
            >
              حذف دامنه سفارشی
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );
}