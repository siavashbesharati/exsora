import { db } from "@/db";
import { payments } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";

export const ZIBAL_BASE = "https://gateway.zibal.ir";

export type ZibalResponse = {
  result: number;
  message?: string;
  trackId?: number;
  status?: number | null;
  amount?: number;
  refNumber?: number | null;
  paidAt?: string | null;
};

export function platformMerchant(): string {
  const value = process.env.ZIBAL_MERCHANT;
  if (!value) throw new Error("ZIBAL_MERCHANT is required");
  return value;
}

export async function zibalPost(
  merchant: string,
  path: string,
  body: Record<string, unknown>,
): Promise<ZibalResponse> {
  const response = await fetch(`${ZIBAL_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ merchant, ...body }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Zibal HTTP ${response.status}`);
  return (await response.json()) as ZibalResponse;
}

export function parseTrackId(raw: string | null): string | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = BigInt(raw);
  if (n > BigInt("9223372036854775807")) return null;
  return raw;
}

export type SettleOutcome = "paid" | "pending" | "failed" | "needs_review";

export async function verifyAndMarkPaymentPaid(
  paymentId: string,
  merchant: string,
  trackId: string,
  expectedRials: bigint,
  onPaid: () => Promise<void>,
): Promise<SettleOutcome> {
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, paymentId))
    .limit(1);
  if (!payment) return "needs_review";
  if (payment.status === "paid") return "paid";

  let verify = await zibalPost(merchant, "/v1/verify", {
    trackId: Number(trackId),
  });

  if (verify.result === 201) {
    verify = await zibalPost(merchant, "/v1/inquiry", {
      trackId: Number(trackId),
    });
  }

  if (verify.result === 202) {
    await db
      .update(payments)
      .set({ status: "failed" })
      .where(and(eq(payments.id, paymentId), eq(payments.status, "pending")));
    return "failed";
  }

  if (verify.result !== 100) return "pending";

  const paidAmount = BigInt(verify.amount ?? 0);
  if (verify.status !== 1 || paidAmount !== expectedRials) {
    await db
      .update(payments)
      .set({ status: "needs_review" })
      .where(eq(payments.id, paymentId));
    return "needs_review";
  }

  const updated = await db
    .update(payments)
    .set({
      status: "paid",
      fulfillmentStatus: "processing",
      refNumber: verify.refNumber != null ? String(verify.refNumber) : null,
      paidAt: verify.paidAt ?? null,
    })
    .where(and(eq(payments.id, paymentId), ne(payments.status, "paid")))
    .returning({ id: payments.id });

  if (updated.length) {
    await onPaid();
    return "paid";
  }
  return "paid";
}

export async function createZibalPaymentRequest(
  merchant: string,
  amountRials: bigint,
  callbackUrl: string,
  orderId: string,
  description: string,
) {
  const res = await zibalPost(merchant, "/v1/request", {
    amount: Number(amountRials),
    callbackUrl,
    orderId,
    description,
  });
  if (res.result !== 100 || !res.trackId) {
    throw new Error(`Zibal request failed: ${res.result} ${res.message ?? ""}`);
  }
  return {
    trackId: res.trackId,
    startUrl: `${ZIBAL_BASE}/start/${res.trackId}`,
  };
}