import { and, desc, eq, or } from "drizzle-orm";
import { after, NextResponse } from "next/server";
import { db } from "@/db";
import { boxapiWebhookEvents, igAdminAuditLog, tenantIgAccounts } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { logIgAdminAction } from "@/lib/boxapi/audit";
import {
  listOpsForTenant,
  resetAndReprocessWebhook,
} from "@/lib/boxapi/ops/queue-health";
import { processBoxApiWebhookRow } from "@/lib/boxapi/process";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const ops = await listOpsForTenant(auth.tenantId);

  const audit = await db
    .select({
      id: igAdminAuditLog.id,
      action: igAdminAuditLog.action,
      detail: igAdminAuditLog.detail,
      createdAt: igAdminAuditLog.createdAt,
    })
    .from(igAdminAuditLog)
    .where(eq(igAdminAuditLog.tenantId, auth.tenantId))
    .orderBy(desc(igAdminAuditLog.createdAt))
    .limit(25);

  return NextResponse.json({
    ...ops,
    audit: audit.map((a) => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const body = (await req.json().catch(() => null)) as {
    action?: string;
    webhookRowId?: string;
  } | null;

  if (body?.action !== "reprocess" || !body.webhookRowId?.trim()) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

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

  const [webhook] = await db
    .select({ id: boxapiWebhookEvents.id })
    .from(boxapiWebhookEvents)
    .where(and(eq(boxapiWebhookEvents.id, body.webhookRowId), scope))
    .limit(1);

  if (!webhook) {
    return NextResponse.json({ error: "رویداد یافت نشد" }, { status: 404 });
  }

  await resetAndReprocessWebhook(body.webhookRowId);
  await logIgAdminAction(
    auth.tenantId,
    auth.userId,
    "webhook_reprocess",
    body.webhookRowId,
  );

  after(() =>
    processBoxApiWebhookRow(body.webhookRowId!, { allowRetry: true }),
  );

  return NextResponse.json({ ok: true });
}