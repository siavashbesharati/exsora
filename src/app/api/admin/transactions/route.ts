import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { formatToman } from "@/lib/format/money";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const rows = await db
    .select()
    .from(payments)
    .where(eq(payments.tenantId, auth.tenantId))
    .orderBy(desc(payments.createdAt));

  return NextResponse.json({
    transactions: rows.map((p) => ({
      id: p.id,
      orderId: p.orderId,
      kind: p.kind,
      status: p.status,
      fulfillmentStatus: p.fulfillmentStatus,
      amountToman: Number(p.amountRials / BigInt(10)),
      amountLabel: formatToman(Number(p.amountRials / BigInt(10))),
      refNumber: p.refNumber,
      paidAt: p.paidAt,
      createdAt: p.createdAt.toISOString(),
    })),
  });
}