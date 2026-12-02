import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getUserSession } from "@/lib/auth/session";
import { restoreSessionsForTenant } from "@/lib/auth/resume";
import { getOnboardingSession } from "@/lib/onboarding/session";
import { isSuperAdminPhone } from "@/lib/platform/super-admin";

function appBase(): string {
  return process.env.APP_URL ?? "http://localhost:3100";
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const nextPath = url.searchParams.get("next") ?? "/admin";
  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/admin";

  const existing = await getUserSession();
  if (existing) {
    const [user] = await db
      .select({ phone: users.phone })
      .from(users)
      .where(eq(users.id, existing.userId))
      .limit(1);
    if (user && isSuperAdminPhone(user.phone) && safeNext.startsWith("/admin")) {
      return NextResponse.redirect(`${appBase()}/platform/blog`);
    }
    return NextResponse.redirect(`${appBase()}${safeNext}`);
  }

  const onboarding = await getOnboardingSession();
  if (!onboarding) {
    return NextResponse.redirect(`${appBase()}/start`);
  }

  const restored = await restoreSessionsForTenant(onboarding.tenantId);
  if (!restored || !(await getUserSession())) {
    return NextResponse.redirect(`${appBase()}/start/preview?finalize=1`);
  }

  return NextResponse.redirect(`${appBase()}${safeNext}`);
}

/** Silent cookie refresh for client panels after payment (no redirect). */
export async function POST() {
  const existing = await getUserSession();
  if (existing) {
    return NextResponse.json({ ok: true });
  }

  const onboarding = await getOnboardingSession();
  if (!onboarding) {
    return NextResponse.json({ error: "نشست یافت نشد" }, { status: 401 });
  }

  const restored = await restoreSessionsForTenant(onboarding.tenantId);
  if (!restored || !(await getUserSession())) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}