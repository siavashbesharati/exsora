import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { restoreSessionsForTenant } from "@/lib/auth/resume";
import { parseTrackId, settleActivationFromCallback } from "@/lib/zibal";
import { settleStoreOrderFromCallback } from "@/lib/store/checkout";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const trackId = parseTrackId(url.searchParams.get("trackId"));
  const base = process.env.APP_URL ?? "http://localhost:3100";

  if (!trackId) {
    return NextResponse.redirect(`${base}/start/payment?result=invalid`);
  }

  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.trackId, trackId))
    .limit(1);

  if (!payment) {
    return NextResponse.redirect(`${base}/start/payment?result=invalid`);
  }

  if (payment.kind === "order") {
    const outcome = await settleStoreOrderFromCallback(trackId);
    const slug = outcome.slug ?? "store";
    const publicId = outcome.publicId ?? "";

    if (outcome.status === "paid") {
      return NextResponse.redirect(
        `${base}/${slug}/order/${publicId}?result=paid`,
      );
    }
    if (outcome.status === "failed") {
      return NextResponse.redirect(
        `${base}/${slug}/order/${publicId}?result=failed`,
      );
    }
    return NextResponse.redirect(
      `${base}/${slug}/order/${publicId}?result=pending`,
    );
  }

  const outcome = await settleActivationFromCallback(trackId);

  if (outcome === "paid") {
    if (payment.tenantId) {
      await restoreSessionsForTenant(payment.tenantId);
    }
    return NextResponse.redirect(`${base}/start/success`);
  }

  if (outcome === "failed") {
    return NextResponse.redirect(`${base}/start/payment?result=failed`);
  }

  return NextResponse.redirect(`${base}/start/payment?result=pending`);
}