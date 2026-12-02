import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tenants } from "@/db/schema";
import { getUserSession } from "@/lib/auth/session";

export async function getAdminFromRequest(): Promise<
  { tenantId: string; userId: string } | NextResponse
> {
  const auth = await getUserSession();
  const tenantId = auth?.tenantId;
  if (!auth || !tenantId) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  const [tenant] = await db
    .select({ id: tenants.id, status: tenants.status })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);

  if (!tenant) {
    return NextResponse.json({ error: "فروشگاه یافت نشد" }, { status: 404 });
  }
  if (tenant.status !== "active") {
    return NextResponse.json({ error: "فروشگاه فعال نیست" }, { status: 403 });
  }

  return { tenantId, userId: auth.userId };
}

export function isAdminError(
  value: { tenantId: string; userId: string } | NextResponse,
): value is NextResponse {
  return value instanceof NextResponse;
}