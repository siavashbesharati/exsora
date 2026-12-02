import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tenantIgAccounts } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { setAccountActive } from "@/lib/boxapi/automation";

export async function POST() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, auth.tenantId))
    .limit(1);

  if (!account) {
    return NextResponse.json({ ok: true });
  }

  try {
    await setAccountActive(account.boxapiAccountId, false);
  } catch {
    /* local unlink even if API fails */
  }

  await db
    .delete(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, auth.tenantId));

  const { logIgAdminAction } = await import("@/lib/boxapi/audit");
  await logIgAdminAction(auth.tenantId, auth.userId, "ig_disconnect", account.username);

  return NextResponse.json({ ok: true });
}