import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { igAutomationSettings, igOauthStates, tenantIgAccounts } from "@/db/schema";
import { boxApiAccounts } from "@/lib/boxapi/automation";

function adminRedirect(path: string) {
  const base = process.env.APP_URL ?? "http://localhost:3100";
  return NextResponse.redirect(new URL(path, base));
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const stateId = url.searchParams.get("id")?.trim();
  const accountId = url.searchParams.get("account_id")?.trim();
  const status = url.searchParams.get("status")?.trim()?.toLowerCase();

  if (!stateId) {
    return adminRedirect("/admin/instagram?error=missing_state");
  }

  const [state] = await db
    .select()
    .from(igOauthStates)
    .where(eq(igOauthStates.id, stateId))
    .limit(1);

  if (!state || state.expiresAt.getTime() < Date.now()) {
    return adminRedirect("/admin/instagram?error=state_expired");
  }

  if (status && !["success", "ok", "true", "1"].includes(status)) {
    const message = url.searchParams.get("message") ?? "login_failed";
    return adminRedirect(
      `/admin/instagram?error=${encodeURIComponent(message)}`,
    );
  }

  if (!accountId) {
    return adminRedirect("/admin/instagram?error=missing_account");
  }

  let accounts: Awaited<ReturnType<typeof boxApiAccounts>>;
  try {
    accounts = await boxApiAccounts(1);
  } catch {
    return adminRedirect("/admin/instagram?error=boxapi_accounts");
  }

  const match = accounts.find((a) => a.id === accountId);
  if (!match) {
    return adminRedirect("/admin/instagram?error=account_not_found");
  }

  const username =
    match.username?.trim() ||
    url.searchParams.get("username")?.trim() ||
    "";

  await db
    .insert(tenantIgAccounts)
    .values({
      tenantId: state.tenantId,
      boxapiAccountId: match.id,
      instagramUserId: match.instagram_user_id ?? null,
      username,
      isActive: match.is_active ?? true,
      expiresAt: match.expires_at ? new Date(match.expires_at) : null,
    })
    .onConflictDoUpdate({
      target: tenantIgAccounts.tenantId,
      set: {
        boxapiAccountId: match.id,
        instagramUserId: match.instagram_user_id ?? null,
        username,
        isActive: match.is_active ?? true,
        expiresAt: match.expires_at ? new Date(match.expires_at) : null,
        updatedAt: new Date(),
      },
    });

  await db
    .insert(igAutomationSettings)
    .values({ tenantId: state.tenantId })
    .onConflictDoNothing();

  const { ensureCommerceIgWorkflows } = await import(
    "@/lib/boxapi/workflows/defaults"
  );
  await ensureCommerceIgWorkflows(state.tenantId);

  await db.delete(igOauthStates).where(eq(igOauthStates.id, stateId));

  return adminRedirect("/admin/instagram?connected=1");
}