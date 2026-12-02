"use client";

import { useCallback, useEffect, useState } from "react";
import { Spinner } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { formatToman } from "@/lib/format/money";

type ProductPick = {
  id: string;
  title: string;
  priceToman: number | null;
};

type Step = "phone" | "otp" | "owner" | "welcome" | "paying";

export function CheckoutModal({
  open,
  product,
  activationToman,
  onClose,
  startAtWelcome = false,
  ownerFirstName,
}: {
  open: boolean;
  product: ProductPick | null;
  activationToman: number;
  onClose: () => void;
  startAtWelcome?: boolean;
  ownerFirstName?: string;
}) {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStep("phone");
    setPhone("");
    setCode("");
    setDevOtp(null);
    setFirstName("");
    setLastName("");
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (startAtWelcome) {
      setStep("welcome");
      setFirstName(ownerFirstName?.trim() ?? "");
      setError(null);
      setLoading(false);
      return;
    }
    reset();
  }, [open, reset, startAtWelcome, ownerFirstName]);

  if (!open || !product) return null;

  async function sendOtp() {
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
      setDevOtp(data.mockSms && data.devOtp ? String(data.devOtp) : null);
      setStep("otp");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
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
      setStep("owner");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  async function submitOwner() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "خطا");
      await fetch("/api/onboarding/step", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "payment" }),
      });
      setStep("welcome");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  async function payActivation() {
    setError(null);
    setStep("paying");
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding/payment", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "خطا در پرداخت");
      window.location.href = data.startUrl as string;
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
      setStep("welcome");
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="mb-4 text-sm text-zinc-500"
        >
          بستن
        </button>

        {step === "phone" && (
          <>
            <h2 className="text-lg font-bold">تقریباً مثل مشتری واقعی</h2>
            <p className="mt-2 text-sm text-zinc-600">
              برای تکمیل خرید «{product.title}» ({formatToman(product.priceToman)})
              شماره موبایل خود را وارد کنید.
            </p>
            <input
              className="mt-4 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
              dir="ltr"
              placeholder="09xxxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
            <LoadingButton
              loading={loading}
              onClick={sendOtp}
              className="mt-4 w-full rounded-xl bg-primary py-3 text-sm text-white"
            >
              ارسال کد تأیید
            </LoadingButton>
          </>
        )}

        {step === "otp" && (
          <>
            <h2 className="text-lg font-bold">کد پیامک</h2>
            {devOtp ? (
              <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-sm">
                حالت توسعه: <span dir="ltr" className="font-bold">{devOtp}</span>
              </p>
            ) : null}
            <input
              className="mt-4 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm tracking-widest"
              dir="ltr"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
            <LoadingButton
              loading={loading}
              onClick={verifyOtp}
              className="mt-4 w-full rounded-xl bg-primary py-3 text-sm text-white"
            >
              تأیید
            </LoadingButton>
          </>
        )}

        {step === "owner" && (
          <>
            <h2 className="text-lg font-bold">خوش آمدید!</h2>
            <p className="mt-2 text-sm text-zinc-600">
              نام شما روی فاکتور و پنل مدیریت فروشگاه نمایش داده می‌شود.
            </p>
            <input
              className="mt-4 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
              placeholder="نام"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <input
              className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
              placeholder="نام خانوادگی"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
            <LoadingButton
              loading={loading}
              onClick={submitOwner}
              className="mt-4 w-full rounded-xl bg-primary py-3 text-sm text-white"
            >
              ادامه
            </LoadingButton>
          </>
        )}

        {step === "welcome" && (
          <>
            <h2 className="text-lg font-bold">
              سلام {firstName || "مدیر عزیز"}!
            </h2>
            <p className="mt-3 text-sm leading-7 text-zinc-700">
              همین الان هم مشتری فروشگاه خودتان بودید. یک سفارش پرداخت‌نشده
              برای <strong>فعال‌سازی فروشگاه</strong> دارید — مبلغ{" "}
              {formatToman(activationToman)}.
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              پس از پرداخت، هم‌زمان مدیر فروشگاه می‌شوید و می‌توانید وضعیت
              همین سفارش را از پنل تغییر دهید.
            </p>
            {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
            <LoadingButton
              loading={loading}
              onClick={payActivation}
              className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
            >
              پرداخت و فعال‌سازی (زیبال آزمایشی)
            </LoadingButton>
          </>
        )}

        {step === "paying" && (
          <div className="flex flex-col items-center gap-3 py-6">
            <Spinner size="lg" />
            <p className="text-center text-sm text-zinc-600">
              در حال انتقال به درگاه زیبال…
            </p>
          </div>
        )}
      </div>
    </div>
  );
}