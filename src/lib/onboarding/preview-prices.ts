import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";

const MIN_TOMAN = 100_000;
const MAX_TOMAN = 5_000_000;
const ROUND_TO = 50_000;

export function randomPreviewPriceToman(): number {
  const raw = MIN_TOMAN + Math.random() * (MAX_TOMAN - MIN_TOMAN);
  return Math.round(raw / ROUND_TO) * ROUND_TO;
}

/** Demo prices for onboarding — rounded random Tomans until owner edits in admin. */
export async function ensurePreviewPrices(tenantId: string) {
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.tenantId, tenantId));

  for (const p of rows) {
    if (p.priceRials != null && p.priceRials > BigInt(0) && p.status === "ready") {
      continue;
    }
    const toman = randomPreviewPriceToman();
    await db
      .update(products)
      .set({
        priceRials: BigInt(toman) * BigInt(10),
        status: "ready",
        updatedAt: new Date(),
      })
      .where(eq(products.id, p.id));
  }
}