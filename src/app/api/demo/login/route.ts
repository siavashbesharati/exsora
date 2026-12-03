import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tenants, users } from "@/db/schema";
import { setUserSession } from "@/lib/auth/session";
import {
  DEMO_ENABLED,
  DEMO_TENANT_ID,
  DEMO_USER_ID,
} from "@/lib/demo";

export async function GET(req: Request) {
  if (!DEMO_ENABLED) {
    return new NextResponse("Demo is not enabled", { status: 404 });
  }

  const [tenant] = await db
    .select({ id: tenants.id, status: tenants.status })
    .from(tenants)
    .where(eq(tenants.id, DEMO_TENANT_ID))
    .limit(1);
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, DEMO_USER_ID))
    .limit(1);

  if (!tenant || tenant.status !== "active" || !user) {
    return new NextResponse("Demo account is not seeded", { status: 503 });
  }

  await setUserSession({ userId: user.id, tenantId: tenant.id });

  return NextResponse.redirect(
    new URL("/admin", process.env.APP_URL ?? req.url),
  );
}
