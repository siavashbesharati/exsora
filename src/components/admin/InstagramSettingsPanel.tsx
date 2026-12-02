"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type Account = {
  username: string;
  isActive: boolean;
  connectedAt: string;
  expiresAt: string | null;
};

type Settings = {
  autoCommentDmEnabled: boolean;
  welcomeDmText: string;
  storeUrlInDm: boolean;
  productMatchEnabled: boolean;
  commerceBuyButtons: boolean;
  followGateEnabled: boolean;
  followGatePromptMessage: string;
  followGateRewardMessage: string;
};

type Platform = {
  hasApiKey: boolean;
  webhookUrl: string;
};

export function InstagramSettingsPanel() {
  const [account, setAccount] = useState<Account | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/instagram");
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
    setAccount(json.account as Account | null);
    setSettings(json.settings as Settings);
    setPlatform(json.platform as Platform);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    const params = new URLSearchParams(window.location.search);
    if (params.get("connected") === "1") {
      setMessage("صفحه اینستاگرام با موفقیت متصل شد.");
    }
    const err = params.get("error");
    if (err) setError(decodeURIComponent(err));
  }, [load]);

  async function connect() {
    setConnecting(true);
    setError(null);
    const res = await fetch("/api/admin/instagram/connect");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "اتصال ناموفق");
      setConnecting(false);
      return;
    }
    const url = String(json.connectUrl ?? "");
    if (url) window.location.href = url;
    setConnecting(false);
  }

  async function disconnect() {
    if (!confirm("اتصال اینستاگرام از پنل قطع شود؟ (اکانت در BoxAPI غیرفعال می‌شود)")) {
      return;
    }
    setDisconnecting(true);
    setError(null);
    const res = await fetch("/api/admin/instagram/disconnect", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "قطع اتصال ناموفق");
    } else {
      setMessage("اتصال قطع شد.");
      setAccount(null);
      await load();
    }
    setDisconnecting(false);
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/instagram", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "ذخیره نشد");
    } else {
      setMessage("تنظیمات ذخیره شد.");
      setSettings(json.settings as Settings);
      setAccount(json.account as Account | null);
    }
    setSaving(false);
  }

  async function togglePause() {
    if (!account) return;
    const res = await fetch("/api/admin/instagram", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !account.isActive }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "خطا");
      return;
    }
    setAccount(json.account as Account | null);
    setMessage(account.isActive ? "اتوماسیون متوقف شد." : "اتوماسیون فعال شد.");
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری اینستاگرام…" />;
  }

  return (
    <div className="relative space-y-6">
      {(saving || connecting || disconnecting) && <LoadingOverlay />}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </p>
      )}

      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-zinc-900">اتصال صفحه</h3>
          <Link
            href="/admin/instagram/inbox"
            className="text-sm text-violet-700 underline-offset-2 hover:underline"
          >
            صندوق ورودی و رویدادها →
          </Link>
        </div>
        {!platform?.hasApiKey && (
          <p className="mt-2 text-sm text-amber-800">
            متغیر <code className="text-xs">BOXAPI_API_KEY</code> روی سرور تنظیم نشده است.
          </p>
        )}
        {account ? (
          <div className="mt-3 space-y-2 text-sm text-zinc-700">
            <p>
              @{account.username}{" "}
              <span
                className={
                  account.isActive ? "text-emerald-700" : "text-zinc-500"
                }
              >
                ({account.isActive ? "فعال" : "متوقف"})
              </span>
            </p>
            <p className="text-xs text-zinc-500">
              متصل از {new Date(account.connectedAt).toLocaleString("fa-IR")}
              {account.expiresAt
                ? ` · انقضا ${new Date(account.expiresAt).toLocaleString("fa-IR")}`
                : ""}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <LoadingButton
                type="button"
                loading={false}
                onClick={() => void togglePause()}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
              >
                {account.isActive ? "توقف اتوماسیون" : "فعال‌سازی مجدد"}
              </LoadingButton>
              <LoadingButton
                type="button"
                loading={disconnecting}
                onClick={() => void disconnect()}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-700"
              >
                قطع اتصال
              </LoadingButton>
            </div>
          </div>
        ) : (
          <LoadingButton
            type="button"
            loading={connecting}
            onClick={() => void connect()}
            disabled={!platform?.hasApiKey}
            className="mt-3 rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            اتصال اینستاگرام (BoxAPI)
          </LoadingButton>
        )}
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h3 className="font-semibold text-zinc-900">وب‌هوک BoxAPI</h3>
        <p className="mt-1 text-sm text-zinc-600">
          این آدرس را در پنل BoxAPI ثبت کنید و Secret را در{" "}
          <code className="text-xs">BOXAPI_WEBHOOK_SECRET</code> بگذارید.
        </p>
        <code className="mt-2 block break-all rounded-lg bg-zinc-50 p-2 text-xs text-zinc-800">
          {platform?.webhookUrl}
        </code>
        <p className="mt-2 text-xs text-zinc-500">
          مسیر OAuth بازگشت:{" "}
          <code className="text-xs">/api/instagram/oauth/callback</code> (در
          دامنه ثبت‌شده در BoxAPI)
        </p>
      </section>

      <section className="rounded-xl border border-violet-100 bg-violet-50/50 p-4 shadow-sm">
        <h3 className="font-semibold text-zinc-900">گردش‌کارها (IG-3)</h3>
        <p className="mt-1 text-sm text-zinc-600">
          اتوماسیون اصلی از اینجا تنظیم می‌شود: کامنت، کلمه کلیدی، پست‌بک و کارت
          محصول.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/admin/instagram/workflows"
            className="inline-block rounded-lg bg-violet-800 px-4 py-2 text-sm text-white"
          >
            مدیریت گردش‌کارها
          </Link>
          <Link
            href="/admin/instagram/reports"
            className="inline-block rounded-lg border border-violet-300 px-4 py-2 text-sm text-violet-900"
          >
            گزارش و قیف
          </Link>
          <Link
            href="/admin/instagram/ops"
            className="inline-block rounded-lg border border-zinc-300 px-4 py-2 text-sm text-zinc-800"
          >
            عملیات / امنیت
          </Link>
        </div>
      </section>

      {settings && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm space-y-3">
          <h3 className="font-semibold text-zinc-900">میان‌بر: کامنت → دایرکت</h3>
          <p className="text-xs text-zinc-500">
            هم‌زمان با گردش‌کار پیش‌فرض «کامنت → دایرکت خوش‌آمد» همگام می‌شود.
          </p>
          <label className="flex items-center gap-2 text-sm text-zinc-800">
            <input
              type="checkbox"
              checked={settings.autoCommentDmEnabled}
              onChange={(e) =>
                setSettings({ ...settings, autoCommentDmEnabled: e.target.checked })
              }
            />
            پاسخ خودکار با دایرکت خصوصی روی کامنت جدید
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-800">
            <input
              type="checkbox"
              checked={settings.storeUrlInDm}
              onChange={(e) =>
                setSettings({ ...settings, storeUrlInDm: e.target.checked })
              }
            />
            دکمه باز کردن لینک فروشگاه در پیام
          </label>
          <label className="block text-sm text-zinc-800">
            متن پیام خوش‌آمد
            <textarea
              className="mt-1 w-full rounded-lg border border-zinc-300 p-2 text-sm"
              rows={3}
              value={settings.welcomeDmText}
              onChange={(e) =>
                setSettings({ ...settings, welcomeDmText: e.target.value })
              }
            />
          </label>
          <LoadingButton
            type="button"
            loading={saving}
            onClick={() => void save()}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm text-white"
          >
            ذخیره تنظیمات
          </LoadingButton>
        </section>
      )}

      {settings && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm space-y-3">
          <h3 className="font-semibold text-zinc-900">فروشگاه و ویترین (IG-4)</h3>
          <label className="flex items-center gap-2 text-sm text-zinc-800">
            <input
              type="checkbox"
              checked={settings.productMatchEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  productMatchEnabled: e.target.checked,
                })
              }
            />
            اگر در کامنت نام محصول بود، کارت محصول بفرست
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-800">
            <input
              type="checkbox"
              checked={settings.commerceBuyButtons}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  commerceBuyButtons: e.target.checked,
                })
              }
            />
            دکمه پست‌بک «خرید» (BUY_) روی کارت محصول
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-800">
            <input
              type="checkbox"
              checked={settings.followGateEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  followGateEnabled: e.target.checked,
                })
              }
            />
            دروازه فالو (payload: VERIFY_FOLLOW)
          </label>
          {settings.followGateEnabled && (
            <>
              <label className="block text-sm text-zinc-800">
                پیام اگر فالو نکرده
                <textarea
                  className="mt-1 w-full rounded-lg border border-zinc-300 p-2 text-sm"
                  rows={2}
                  value={settings.followGatePromptMessage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      followGatePromptMessage: e.target.value,
                    })
                  }
                />
              </label>
              <label className="block text-sm text-zinc-800">
                پیام پس از فالو
                <textarea
                  className="mt-1 w-full rounded-lg border border-zinc-300 p-2 text-sm"
                  rows={2}
                  value={settings.followGateRewardMessage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      followGateRewardMessage: e.target.value,
                    })
                  }
                />
              </label>
            </>
          )}
          <p className="text-xs text-zinc-500">
            پست‌بک <code>BUY_&#123;productId&#125;</code> به صفحه محصول در ویترین
            لینک می‌دهد.
          </p>
          <LoadingButton
            type="button"
            loading={saving}
            onClick={() => void save()}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm text-white"
          >
            ذخیره تنظیمات فروشگاه
          </LoadingButton>
        </section>
      )}

    </div>
  );
}