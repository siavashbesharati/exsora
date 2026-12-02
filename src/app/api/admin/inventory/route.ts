import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  adjustProductStock,
  getInventorySettings,
  listInventoryForTenant,
  listRecentMovements,
  setLowStockThreshold,
} from "@/lib/inventory/queries";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const [items, movements, settings] = await Promise.all([
    listInventoryForTenant(auth.tenantId),
    listRecentMovements(auth.tenantId),
    getInventorySettings(auth.tenantId),
  ]);

  return NextResponse.json({
    items,
    movements: movements.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
    lowStockThreshold: settings.lowStockThreshold,
  });
}

const patchSchema = z.object({
  lowStockThreshold: z.number().int().min(0).max(999).optional(),
  adjust: z
    .object({
      productId: z.string().uuid(),
      delta: z.number().int().min(-99999).max(99999),
      reason: z.string().max(120).optional(),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  try {
    if (parsed.data.lowStockThreshold != null) {
      await setLowStockThreshold(auth.tenantId, parsed.data.lowStockThreshold);
    }
    if (parsed.data.adjust) {
      const { productId, delta, reason } = parsed.data.adjust;
      await adjustProductStock(
        auth.tenantId,
        productId,
        delta,
        reason ?? "manual",
      );
    }
    const [items, movements, settings] = await Promise.all([
      listInventoryForTenant(auth.tenantId),
      listRecentMovements(auth.tenantId),
      getInventorySettings(auth.tenantId),
    ]);
    return NextResponse.json({
      items,
      movements: movements.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      })),
      lowStockThreshold: settings.lowStockThreshold,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطا";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}