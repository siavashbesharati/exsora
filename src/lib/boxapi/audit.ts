import { db } from "@/db";
import { igAdminAuditLog } from "@/db/schema";

export async function logIgAdminAction(
  tenantId: string,
  userId: string | undefined,
  action: string,
  detail?: string,
  meta?: Record<string, unknown>,
) {
  try {
    await db.insert(igAdminAuditLog).values({
      tenantId,
      userId: userId ?? null,
      action,
      detail: detail?.slice(0, 500) ?? null,
      meta: meta ?? null,
    });
  } catch {
    /* audit must not break admin flows */
  }
}