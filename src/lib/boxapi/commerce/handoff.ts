import { db } from "@/db";
import { igCommerceHandoffs } from "@/db/schema";

export async function recordIgCommerceHandoff(
  tenantId: string,
  instagramUserId: string,
  kind: string,
  productId?: string | null,
) {
  try {
    await db.insert(igCommerceHandoffs).values({
      tenantId,
      instagramUserId,
      kind,
      productId: productId ?? null,
    });
  } catch {
    /* optional telemetry */
  }
}