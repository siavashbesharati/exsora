import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { onboardingSessions } from "@/db/schema";
import { ONBOARDING_COOKIE, ONBOARDING_TTL_SEC } from "@/lib/constants";

export function onboardingExpiresAt(): Date {
  return new Date(Date.now() + ONBOARDING_TTL_SEC * 1000);
}

/** Route Handlers / Server Actions only — not Server Components. */
export async function setOnboardingCookie(token: string) {
  const jar = await cookies();
  jar.set(ONBOARDING_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONBOARDING_TTL_SEC,
  });
}

export async function touchOnboardingSession(sessionId: string) {
  await db
    .update(onboardingSessions)
    .set({ expiresAt: onboardingExpiresAt() })
    .where(eq(onboardingSessions.id, sessionId));
}

/** Call from Route Handlers after onboarding API work (extends DB + cookie). */
export async function refreshOnboardingSessionInRoute(
  sessionId: string,
  token: string,
) {
  await touchOnboardingSession(sessionId);
  await setOnboardingCookie(token);
}

/**
 * Read onboarding session. Safe in Server Components.
 * `touchDb` only updates Postgres expiry (no cookie write).
 */
export async function getOnboardingSession(options?: { touchDb?: boolean }) {
  const jar = await cookies();
  const token = jar.get(ONBOARDING_COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select()
    .from(onboardingSessions)
    .where(eq(onboardingSessions.token, token))
    .limit(1);
  if (!row) return null;
  if (row.expiresAt < new Date()) return null;

  if (options?.touchDb) {
    await touchOnboardingSession(row.id);
    return { ...row, expiresAt: onboardingExpiresAt() };
  }

  return row;
}

/** Route Handlers: slide 30-day window on cookie + DB after successful step. */
export async function refreshOnboardingFromRequest() {
  const jar = await cookies();
  const token = jar.get(ONBOARDING_COOKIE)?.value;
  if (!token) return;
  const session = await getOnboardingSession();
  if (!session) return;
  await refreshOnboardingSessionInRoute(session.id, token);
}