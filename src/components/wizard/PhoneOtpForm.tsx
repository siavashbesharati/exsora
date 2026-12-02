"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { advanceStep } from "@/lib/onboarding/client";

export function PhoneOtpForm() {
  const router = useRouter();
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
      const res = await fetch("/api/onboarding/phone/send", {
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
      const res = await fetch("/api/onboarding/phone/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "کد نادرست");
      if (typeof data.redirect === "string" && data.redirect.startsWith("/")) {
        router.push(data.redirect);
        router.refresh();
        return;
      }
      await advanceStep("owner");
      router.push("/start/owner");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">تأیید موبایل</h1>
      <p className="text-sm text-zinc-600">
        کد تأیید به شماره شما پیامک می‌شود.
      </p>
      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="09xxxxxxxxx"
        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
        dir="ltr"
      />
      {!sent ? (
        <LoadingButton
          loading={loading}
          onClick={sendCode}
          className="w-full rounded-xl bg-primary py-3 text-sm text-white"
        >
          ارسال کد
        </LoadingButton>
      ) : (
        <>
          {devOtp ? (
            <div
              className="rounded-xl border border-dashed border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              role="status"
            >
              <p className="font-medium">حالت توسعه — پیامک شبیه‌سازی شده</p>
              <p className="mt-1">
                کد تأیید:{" "}
                <span dir="ltr" className="text-lg font-bold tracking-widest">
                  {devOtp}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setCode(devOtp)}
                className="mt-2 text-xs font-medium text-rose-700 underline"
              >
                پر کردن خودکار در فیلد زیر
              </button>
            </div>
          ) : null}
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="کد ۶ رقمی"
            maxLength={6}
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm tracking-widest"
            dir="ltr"
          />
          <LoadingButton
            loading={loading}
            onClick={verify}
            className="w-full rounded-xl bg-primary py-3 text-sm text-white"
          >
            تأیید و ادامه
          </LoadingButton>
        </>
      )}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}