import { and, eq, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { boxapiWebhookEvents, tenantIgAccounts } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { timelineEntriesFromWebhookRow } from "@/lib/boxapi/timeline";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;

  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, auth.tenantId))
    .limit(1);

  const scope = account
    ? or(
        eq(boxapiWebhookEvents.tenantId, auth.tenantId),
        eq(boxapiWebhookEvents.boxapiAccountId, account.boxapiAccountId),
      )
    : eq(boxapiWebhookEvents.tenantId, auth.tenantId);

  const [row] = await db
    .select()
    .from(boxapiWebhookEvents)
    .where(and(eq(boxapiWebhookEvents.id, id), scope))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "رویداد یافت نشد" }, { status: 404 });
  }

  const ownIgId = account?.instagramUserId ?? null;
  const entries = timelineEntriesFromWebhookRow(row, ownIgId);

  return NextResponse.json({
    event: {
      id: row.id,
      eventId: row.eventId,
      eventType: row.eventType,
      processStatus: row.processStatus,
      processError: row.processError,
      createdAt: row.createdAt.toISOString(),
      payload: row.payload,
    },
    entries,
  });
}