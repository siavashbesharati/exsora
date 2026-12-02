import { NextResponse } from "next/server";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { listStoreOrdersForTenant } from "@/lib/store/orders";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const orders = await listStoreOrdersForTenant(auth.tenantId);
  return NextResponse.json({ orders });
}