import bcrypt from "bcryptjs";
import { and, desc, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import {
  onboardingSessions,
  otpChallenges,
  tenantMembers,
  tenants,
  users,
} from "@/db/schema";
import { setUserSession } from "@/lib/auth/session";
import { isSuperAdminPhone } from "@/lib/platform/super-admin";
import {
  getOnboardingSession,
  refreshOnboardingFromRequest,
} from "@/lib/onboarding/session";
import { normalizeIrMobile } from "@/lib/sms/smsir";
import { toE164Iran } from "@/lib/phone";

const schema = z.object({
  phone: z.string(),
  code: z.string().length(6),
});

export async function POST(req: Request) {
  const session = await getOnboardingSession();
  if (!session) {
    return NextResponse.json({ error: "نشست منقضی شده" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  let mobile: string;
  try {
    mobile = normalizeIrMobile(parsed.data.phone);
  } catch {
    return NextResponse.json({ error: "شماره نامعتبر" }, { status: 400 });
  }

  const [challenge] = await db
    .select()
    .from(otpChallenges)
    .where(
      and(
        eq(otpChallenges.phone, mobile),
        eq(otpChallenges.sessionId, session.id),
        isNull(otpChallenges.verifiedAt),
      ),
    )
    .orderBy(desc(otpChallenges.createdAt))
    .limit(1);

  if (!challenge || challenge.expiresAt < new Date()) {
    return NextResponse.json({ error: "کد منقضی شده" }, { status: 400 });
  }

  const ok = await bcrypt.compare(parsed.data.code, challenge.codeHash);
  if (!ok) {
    return NextResponse.json({ error: "کد نادرست" }, { status: 400 });
  }

  await db
    .update(otpChallenges)
    .set({ verifiedAt: new Date() })
    .where(eq(otpChallenges.id, challenge.id));

  const phoneE164 = toE164Iran(mobile);
  const found = await db
    .select()
    .from(users)
    .where(eq(users.phone, phoneE164))
    .limit(1);
  const user =
    found[0] ??
    (await db.insert(users).values({ phone: phoneE164 }).returning())[0];

  await db
    .insert(tenantMembers)
    .values({
      tenantId: session.tenantId,
      userId: user.id,
      role: "owner",
    })
    .onConflictDoNothing({
      target: [tenantMembers.tenantId, tenantMembers.userId],
    });

  await db
    .update(tenants)
    .set({
      ownerUserId: user.id,
      phoneVerified: true,
      updatedAt: new Date(),
    })
    .where(eq(tenants.id, session.tenantId));

  await db
    .update(onboardingSessions)
    .set({ currentStep: "owner" })
    .where(eq(onboardingSessions.id, session.id));

  // Skip dedicated /start/phone — flow continues in preview modal

  if (isSuperAdminPhone(phoneE164)) {
    await setUserSession({
      userId: user.id,
      tenantId: session.tenantId,
      scope: "tenant",
    });
    await refreshOnboardingFromRequest();
    return NextResponse.json({ ok: true, redirect: "/platform/blog" });
  }

  await setUserSession({ userId: user.id, tenantId: session.tenantId });
  await refreshOnboardingFromRequest();

  return NextResponse.json({ ok: true });
}