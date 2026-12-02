"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type Settings = {
  smsEnabled: boolean;
  orderPaidNotify: boolean;
  orderPaidTemplateId: number | "";
  orderShippedNotify: boolean;
  orderShippedTemplateId: number | "";
};

type Platform = {
  hasApiKey: boolean;
  devMock: boolean;
  defaultPaidTemplateId: number | null;
  paramNames: { orderId: string; amount: string; store: string };
};

type LogRow = {
  id: string;
  phone: string;
  event: string;
  status: string;
  detail: string | null;
  createdAt: string;
};

const EVENT_LABEL: Record<string, string> = {
  order_paid: "پرداخت سفارش",
  order_shipped: "ارسال سفارش",
};

export function SmsSettingsPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testPhone, setTestPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/sms");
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
    setSettings(json.settings as Settings);
    setPlatform(json.platform as Platform);
    setLogs(json.logs as LogRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!settings) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/sms", {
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
      await load();
    }
    setSaving(false);
  }

  async function testSend() {
    setTesting(true);
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/sms/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: testPhone }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "تست ناموفق");
    } else {
      setMessage(json.message as string);
      await load();
    }
    setTesting(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری پیامک…" minHeight="10rem" />;
  }
  if (!settings || !platform) {
    return <p className="text-sm text-red-600">{error ?? "خطا"}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="relative space-y-4 rounded-2xl border border-zinc-200 bg-white p-5">
        {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}

        <p className="text-sm text-zinc-600">
          ارسال با{" "}
          <a
            href="https://sms.ir"
            className="text-rose-600"
            target="_blank"
            rel="noreferrer"
          >
            sms.ir
          </a>{" "}
          (قالب VERIFY). کلید API از{" "}
          <code dir="ltr" className="text-xs">
            SMS_IR_API_KEY
          </code>{" "}
          خوانده می‌شود.
          {!platform.hasApiKey ? (
            <span className="mt-1 block text-amber-700">
              کلید API تنظیم نشده
              {platform.devMock ? " — فقط حالت mock فعال است" : ""}.
            </span>
          ) : null}
        </p>

        <p className="rounded-lg bg-zinc-50 p-3 text-xs text-zinc-600">
          نام پارامترهای قالب در پنل sms.ir باید با این‌ها یکی باشد:{" "}
          <strong dir="ltr">{platform.paramNames.orderId}</strong>,{" "}
          <strong dir="ltr">{platform.paramNames.amount}</strong>,{" "}
          <strong dir="ltr">{platform.paramNames.store}</strong>
        </p>

        <ToggleRow
          label="پیامک فروشگاه فعال"
          checked={settings.smsEnabled}
          onChange={(v) => setSettings({ ...settings, smsEnabled: v })}
        />
        <ToggleRow
          label="بعد از پرداخت موفق سفارش"
          checked={settings.orderPaidNotify}
          onChange={(v) => setSettings({ ...settings, orderPaidNotify: v })}
        />
        <TemplateField
          label="شناسه قالب — پرداخت موفق"
          value={settings.orderPaidTemplateId}
          placeholder={
            platform.defaultPaidTemplateId
              ? String(platform.defaultPaidTemplateId)
              : "مثلاً 100000"
          }
          onChange={(v) =>
            setSettings({ ...settings, orderPaidTemplateId: v })
          }
        />
        <ToggleRow
          label="هنگام وضعیت «ارسال شده» در پنل"
          checked={settings.orderShippedNotify}
          onChange={(v) => setSettings({ ...settings, orderShippedNotify: v })}
        />
        <TemplateField
          label="شناسه قالب — ارسال"
          value={settings.orderShippedTemplateId}
          placeholder="اختیاری"
          onChange={(v) =>
            setSettings({ ...settings, orderShippedTemplateId: v })
          }
        />

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

        <LoadingButton
          loading={saving}
          onClick={() => void save()}
          className="rounded-xl bg-primary px-5 py-2 text-sm text-white"
        >
          ذخیره
        </LoadingButton>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h3 className="text-sm font-semibold">ارسال آزمایشی</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            className="min-w-[160px] flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            dir="ltr"
            placeholder="09xxxxxxxxx"
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
          />
          <LoadingButton
            loading={testing}
            onClick={() => void testSend()}
            className="rounded-xl border border-zinc-300 px-4 py-2 text-sm"
          >
            تست قالب پرداخت
          </LoadingButton>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h3 className="text-sm font-semibold">گزارش ارسال</h3>
        {logs.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">هنوز لاگی نیست.</p>
        ) : (
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto text-xs">
            {logs.map((l) => (
              <li
                key={l.id}
                className="flex flex-wrap justify-between gap-2 border-b border-zinc-100 pb-2"
              >
                <span>
                  {EVENT_LABEL[l.event] ?? l.event} ·{" "}
                  <span dir="ltr">{l.phone}</span>
                </span>
                <span
                  className={
                    l.status === "sent"
                      ? "text-emerald-700"
                      : l.status === "failed"
                        ? "text-red-600"
                        : "text-zinc-500"
                  }
                >
                  {l.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

function TemplateField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: number | "";
  placeholder: string;
  onChange: (v: number | "") => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-600">{label}</label>
      <input
        className="mt-1 w-full max-w-xs rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        dir="ltr"
        inputMode="numeric"
        placeholder={placeholder}
        value={value === "" ? "" : String(value)}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, "");
          onChange(raw ? Number(raw) : "");
        }}
      />
    </div>
  );
}