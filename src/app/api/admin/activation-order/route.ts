import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { payments, tenants } from "@/db/schema";
import { activationAmountRials } from "@/db/schema";
import { getUserSession } from "@/lib/auth/session";
import { formatToman } from "@/lib/format/money";

export async function GET() {
  const auth = await getUserSession();
  const tenantId = auth?.tenantId;
  if (!auth || !tenantId) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);
  if (!tenant) {
    return NextResponse.json({ error: "فروشگاه یافت نشد" }, { status: 404 });
  }

  const [pay] = await db
    .select()
    .from(payments)
    .where(eq(payments.tenantId, tenantId))
    .orderBy(desc(payments.createdAt))
    .limit(1);

  const amount = activationAmountRials();

  return NextResponse.json({
    tenant: {
      slug: tenant.slug,
      displayName: tenant.displayName,
      status: tenant.status,
    },
    order: pay
      ? {
          id: pay.id,
          orderId: pay.orderId,
          status: pay.status,
          fulfillmentStatus: pay.fulfillmentStatus,
          amountToman: Number(pay.amountRials / BigInt(10)),
          paidAt: pay.paidAt,
        }
      : {
          amountToman: Number(amount / BigInt(10)),
          status: "pending",
          fulfillmentStatus: "new",
        },
    amountLabel: formatToman(Number(amount / BigInt(10))),
  });
}

const patchSchema = z.object({
  fulfillmentStatus: z.enum([
    "new",
    "processing",
    "completed",
    "cancelled",
  ]),
});

export async function PATCH(req: Request) {
  const auth = await getUserSession();
  const tenantId = auth?.tenantId;
  if (!auth || !tenantId) {
    return NextResponse.json({ error: "ورود لازم است" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "وضعیت نامعتبر" }, { status: 400 });
  }

  const [pay] = await db
    .select()
    .from(payments)
    .where(eq(payments.tenantId, tenantId))
    .orderBy(desc(payments.createdAt))
    .limit(1);

  if (!pay) {
    return NextResponse.json({ error: "سفارشی یافت نشد" }, { status: 404 });
  }

  await db
    .update(payments)
    .set({ fulfillmentStatus: parsed.data.fulfillmentStatus })
    .where(eq(payments.id, pay.id));

  return NextResponse.json({ ok: true });
}