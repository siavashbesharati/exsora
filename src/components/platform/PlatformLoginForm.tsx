"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function PlatformLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/platform/blog";

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  async function sendCode() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/platform/auth/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "ارسال ناموفق");
      setSent(true);
      setDevOtp(data.mockSms && data.devOtp ? String(data.devOtp) : null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  async function verify() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/platform/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "کد نادرست");
      router.push(data.redirect ?? next);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-bold">ورود مدیر اکسورا</h1>
      <p className="text-sm text-zinc-600">
        فقط شماره‌های مجاز. پس از ورود به پنل وبلاگ هدایت می‌شوید.
      </p>
      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="09xxxxxxxxx"
        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
        dir="ltr"
      />
      {!sent ? (
        <button
          type="button"
          disabled={loading}
          onClick={() => void sendCode()}
          className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          ارسال کد
        </button>
      ) : (
        <>
          {devOtp ? (
            <p className="text-xs text-amber-700" dir="ltr">
              dev OTP: {devOtp}
            </p>
          ) : null}
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="کد ۶ رقمی"
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm tracking-widest"
            dir="ltr"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void verify()}
            className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            تأیید و ورود
          </button>
        </>
      )}
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}