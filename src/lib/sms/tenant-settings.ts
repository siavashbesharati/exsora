import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenantSmsSettings } from "@/db/schema";

export async function getOrCreateTenantSmsSettings(tenantId: string) {
  const [row] = await db
    .select()
    .from(tenantSmsSettings)
    .where(eq(tenantSmsSettings.tenantId, tenantId))
    .limit(1);
  if (row) return row;

  const [created] = await db
    .insert(tenantSmsSettings)
    .values({ tenantId })
    .returning();
  return created;
}