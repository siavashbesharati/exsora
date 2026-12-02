import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { activationAmountRials, onboardingSessions, tenants } from "@/db/schema";
import {
  getOnboardingSession,
  refreshOnboardingFromRequest,
} from "@/lib/onboarding/session";
import { getUserSession } from "@/lib/auth/session";
import { createActivationPayment } from "@/lib/zibal";

export async function POST() {
  const session = await getOnboardingSession();
  const auth = await getUserSession();
  if (!session || !auth || auth.tenantId !== session.tenantId) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, session.tenantId))
    .limit(1);
  if (!tenant?.phoneVerified) {
    return NextResponse.json({ error: "ابتدا موبایل را تأیید کنید" }, { status: 400 });
  }

  const base = process.env.APP_URL ?? "http://localhost:3100";
  const orderId = `act-${tenant.slug}-${nanoid(8)}`;
  const amount = activationAmountRials();

  try {
    const { startUrl } = await createActivationPayment(
      tenant.id,
      orderId,
      amount,
      `${base}/api/zibal/callback`,
    );

    await db
      .update(tenants)
      .set({ status: "pending_payment", updatedAt: new Date() })
      .where(eq(tenants.id, tenant.id));

    await refreshOnboardingFromRequest();
    return NextResponse.json({
      startUrl,
      amountToman: Number(amount / BigInt(10)),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "خطا در ایجاد پرداخت" },
      { status: 502 },
    );
  }
}