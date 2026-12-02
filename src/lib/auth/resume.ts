import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { onboardingSessions, tenants } from "@/db/schema";
import { setUserSession } from "@/lib/auth/session";
import { refreshOnboardingSessionInRoute } from "@/lib/onboarding/session";

/** Re-issue login + onboarding cookies (e.g. after external payment redirect). */
export async function restoreSessionsForTenant(tenantId: string): Promise<boolean> {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);
  if (!tenant?.ownerUserId) return false;

  await setUserSession({
    userId: tenant.ownerUserId,
    tenantId: tenant.id,
  });

  const [ob] = await db
    .select()
    .from(onboardingSessions)
    .where(eq(onboardingSessions.tenantId, tenantId))
    .orderBy(desc(onboardingSessions.createdAt))
    .limit(1);

  if (ob) {
    await db
      .update(onboardingSessions)
      .set({ currentStep: "success" })
      .where(eq(onboardingSessions.id, ob.id));
    await refreshOnboardingSessionInRoute(ob.id, ob.token);
  }

  return true;
}