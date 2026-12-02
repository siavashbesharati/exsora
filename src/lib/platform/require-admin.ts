import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getUserSession } from "@/lib/auth/session";
import { isSuperAdminPhone } from "@/lib/platform/super-admin";

export async function requirePlatformAdmin(): Promise<{ userId: string }> {
  const auth = await getUserSession();
  if (!auth) {
    redirect("/platform/login?next=/platform/blog");
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.userId))
    .limit(1);

  if (!user || !isSuperAdminPhone(user.phone)) {
    redirect("/start");
  }

  if (auth.scope === "platform" || auth.tenantId) {
    return { userId: user.id };
  }

  redirect("/platform/login?next=/platform/blog");
}

export async function assertPlatformAdminApi(): Promise<
  { userId: string } | null
> {
  const auth = await getUserSession();
  if (!auth) return null;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.userId))
    .limit(1);

  if (!user || !isSuperAdminPhone(user.phone)) return null;
  return { userId: user.id };
}