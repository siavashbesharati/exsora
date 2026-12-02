const VERIFY_URL = "https://api.sms.ir/v1/send/verify";

export type SmsParameter = { name: string; value: string };

/** Mock SMS in dev — never return real OTP to the client in production. */
export function smsDevMockEnabled(): boolean {
  return (
    process.env.SMS_IR_DEV_FALLBACK === "true" &&
    process.env.NODE_ENV !== "production"
  );
}

export function smsApiKey(): string | null {
  const key = process.env.SMS_IR_API_KEY?.trim();
  return key || null;
}

export function normalizeIrMobile(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("98") && d.length >= 12) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  if (!/^9\d{9}$/.test(d)) {
    throw new Error("شماره موبایل نامعتبر است");
  }
  return d;
}

export async function sendVerifyTemplate(
  mobile: string,
  templateId: number,
  parameters: SmsParameter[],
): Promise<void> {
  const apiKey = smsApiKey();

  if (!apiKey || templateId <= 0) {
    if (smsDevMockEnabled()) {
      console.info(
        `[sms.ir dev mock] template ${templateId} → ${mobile}:`,
        parameters,
      );
      return;
    }
    throw new Error("تنظیمات sms.ir کامل نیست (API_KEY یا templateId)");
  }

  const body = {
    mobile,
    templateId,
    parameters,
  };

  const res = await fetch(VERIFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`sms.ir failed: ${res.status} ${text}`);
  }
}

export async function sendOtpSms(mobile: string, code: string): Promise<void> {
  const templateId = Number(process.env.SMS_IR_TEMPLATE_ID ?? 0);
  const param = (process.env.SMS_IR_OTP_PARAM ?? "OTP").trim() || "OTP";
  await sendVerifyTemplate(mobile, templateId, [{ name: param, value: code }]);
}

/** Default parameter names — match your sms.ir panel template placeholders. */
export function orderSmsParamNames() {
  return {
    orderId: (process.env.SMS_IR_ORDER_PARAM_ID ?? "ORDER").trim() || "ORDER",
    amount:
      (process.env.SMS_IR_ORDER_PARAM_AMOUNT ?? "AMOUNT").trim() || "AMOUNT",
    store: (process.env.SMS_IR_ORDER_PARAM_STORE ?? "STORE").trim() || "STORE",
  };
}

export function defaultOrderPaidTemplateId(): number {
  return Number(process.env.SMS_IR_ORDER_PAID_TEMPLATE_ID ?? 0);
}

export function defaultOrderShippedTemplateId(): number {
  return Number(process.env.SMS_IR_ORDER_SHIPPED_TEMPLATE_ID ?? 0);
}