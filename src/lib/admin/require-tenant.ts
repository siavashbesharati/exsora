import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { tenants, type Tenant } from "@/db/schema";
import { getUserSession } from "@/lib/auth/session";

export type AdminContext = {
  tenantId: string;
  userId: string;
  tenant: Tenant;
};

export async function requireAdminTenant(): Promise<AdminContext> {
  const auth = await getUserSession();
  if (!auth) {
    redirect("/api/auth/resume?next=/admin");
  }
  if (!auth.tenantId) {
    redirect("/platform/blog");
  }

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, auth.tenantId))
    .limit(1);

  if (!tenant) redirect("/start");
  if (tenant.status !== "active") {
    redirect("/start/preview?finalize=1");
  }

  return {
    tenantId: auth.tenantId,
    userId: auth.userId,
    tenant,
  };
}