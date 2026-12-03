"use client";

import { useEffect } from "react";

type WebOtpCredential = Credential & { code: string };
type WebOtpRequestOptions = CredentialRequestOptions & {
  otp: { transport: ["sms"] };
};
type WebOtpCredentialsContainer = CredentialsContainer & {
  get(options: WebOtpRequestOptions): Promise<WebOtpCredential | null>;
};

function normalizeOtp(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/\D/g, "")
    .slice(0, 6);
}

export function SmsOtpInput({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  className: string;
}) {
  useEffect(() => {
    if (!("OTPCredential" in window) || !navigator.credentials) return;

    const controller = new AbortController();
    const credentials =
      navigator.credentials as WebOtpCredentialsContainer;

    void credentials
      .get({
        otp: { transport: ["sms"] },
        signal: controller.signal,
      })
      .then((credential) => {
        if (credential?.code) onChange(normalizeOtp(credential.code));
      })
      .catch((error: unknown) => {
        if (
          error instanceof DOMException &&
          ["AbortError", "NotAllowedError", "SecurityError"].includes(error.name)
        ) {
          return;
        }
        console.warn("WebOTP autofill unavailable", error);
      });

    return () => controller.abort();
  }, [onChange]);

  return (
    <input
      type="text"
      name="otp"
      autoComplete="one-time-code"
      inputMode="numeric"
      pattern="[0-9]{6}"
      aria-label="کد یک‌بارمصرف ۶ رقمی"
      value={value}
      onChange={(event) => onChange(normalizeOtp(event.target.value))}
      placeholder="کد ۶ رقمی"
      maxLength={6}
      className={className}
      dir="ltr"
    />
  );
}
