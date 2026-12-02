import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { storeOrders } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { notifyOrderShipped } from "@/lib/sms/notify";
import { storeOrderStatusLabel } from "@/lib/store/orders";

const patchSchema = z.object({
  status: z.enum([
    "paid",
    "processing",
    "shipped",
    "completed",
    "cancelled",
  ]),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "وضعیت نامعتبر" }, { status: 400 });
  }

  const [row] = await db
    .update(storeOrders)
    .set({
      status: parsed.data.status,
      updatedAt: new Date(),
    })
    .where(
      and(eq(storeOrders.id, id), eq(storeOrders.tenantId, auth.tenantId)),
    )
    .returning();

  if (!row) {
    return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
  }

  if (parsed.data.status === "shipped") {
    void notifyOrderShipped(row.id);
  }

  return NextResponse.json({
    ok: true,
    status: row.status,
    statusLabel: storeOrderStatusLabel(row.status),
  });
}