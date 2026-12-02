import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { serializeProduct } from "@/lib/format/money";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const rows = await db
    .select()
    .from(products)
    .where(eq(products.tenantId, auth.tenantId))
    .orderBy(asc(products.sortOrder));

  return NextResponse.json({
    products: rows.map((p) => serializeProduct(p)),
  });
}