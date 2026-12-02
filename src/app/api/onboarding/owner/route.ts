import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { onboardingSessions, tenants, users } from "@/db/schema";
import {
  getOnboardingSession,
  refreshOnboardingFromRequest,
} from "@/lib/onboarding/session";
import { getUserSession } from "@/lib/auth/session";

const schema = z.object({
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
});

export async function POST(req: Request) {
  const session = await getOnboardingSession();
  const auth = await getUserSession();
  if (!session || !auth || auth.tenantId !== session.tenantId) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "نام و نام خانوادگی الزامی است" }, { status: 400 });
  }

  await db
    .update(users)
    .set({
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
    })
    .where(eq(users.id, auth.userId));

  await db
    .update(onboardingSessions)
    .set({ currentStep: "payment" })
    .where(eq(onboardingSessions.id, session.id));

  await db
    .update(tenants)
    .set({ updatedAt: new Date() })
    .where(eq(tenants.id, session.tenantId));

  await refreshOnboardingFromRequest();
  return NextResponse.json({ ok: true });
}