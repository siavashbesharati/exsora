import { and, desc, eq, lt, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  boxapiActionOutbox,
  boxapiWebhookEvents,
  tenantIgAccounts,
} from "@/db/schema";
import { boxApiActionLogs } from "@/lib/boxapi/automation";

const STUCK_PENDING_MS = 15 * 60 * 1000;

export async function listOpsForTenant(tenantId: string) {
  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, tenantId))
    .limit(1);

  const scope = account
    ? or(
        eq(boxapiWebhookEvents.tenantId, tenantId),
        eq(boxapiWebhookEvents.boxapiAccountId, account.boxapiAccountId),
      )
    : eq(boxapiWebhookEvents.tenantId, tenantId);

  const failedWebhooks = await db
    .select({
      id: boxapiWebhookEvents.id,
      eventId: boxapiWebhookEvents.eventId,
      eventType: boxapiWebhookEvents.eventType,
      processError: boxapiWebhookEvents.processError,
      createdAt: boxapiWebhookEvents.createdAt,
    })
    .from(boxapiWebhookEvents)
    .where(and(scope, eq(boxapiWebhookEvents.processStatus, "failed")))
    .orderBy(desc(boxapiWebhookEvents.createdAt))
    .limit(30);

  const stuckSince = new Date(Date.now() - STUCK_PENDING_MS);
  const stuckWebhooks = await db
    .select({
      id: boxapiWebhookEvents.id,
      eventId: boxapiWebhookEvents.eventId,
      eventType: boxapiWebhookEvents.eventType,
      createdAt: boxapiWebhookEvents.createdAt,
    })
    .from(boxapiWebhookEvents)
    .where(
      and(
        scope,
        eq(boxapiWebhookEvents.processStatus, "pending"),
        lt(boxapiWebhookEvents.createdAt, stuckSince),
      ),
    )
    .orderBy(desc(boxapiWebhookEvents.createdAt))
    .limit(20);

  const failedActions = await db
    .select({
      id: boxapiActionOutbox.id,
      actionName: boxapiActionOutbox.actionName,
      actionEventId: boxapiActionOutbox.actionEventId,
      error: boxapiActionOutbox.error,
      status: boxapiActionOutbox.status,
      createdAt: boxapiActionOutbox.createdAt,
    })
    .from(boxapiActionOutbox)
    .where(
      and(
        eq(boxapiActionOutbox.tenantId, tenantId),
        eq(boxapiActionOutbox.status, "failed"),
      ),
    )
    .orderBy(desc(boxapiActionOutbox.createdAt))
    .limit(30);

  const [queuedCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(boxapiActionOutbox)
    .where(
      and(
        eq(boxapiActionOutbox.tenantId, tenantId),
        eq(boxapiActionOutbox.status, "queued"),
      ),
    );

  let deadLetters: {
    event_id?: string;
    event_type?: string;
    error_message?: string | null;
    dead_lettered_at?: string | null;
    status?: string;
  }[] = [];

  if (process.env.BOXAPI_API_KEY?.trim()) {
    try {
      const logs = await boxApiActionLogs({ page: 1 });
      deadLetters = logs
        .filter((l) => l.dead_lettered_at || l.status === "dead_lettered")
        .slice(0, 15);
    } catch {
      deadLetters = [];
    }
  }

  return {
    failedWebhooks: failedWebhooks.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
    stuckWebhooks: stuckWebhooks.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
    failedActions: failedActions.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
    queuedActions: queuedCount?.count ?? 0,
    deadLetters,
    rateLimits: {
      commentRepliesPerHour: 750,
      dmTextPerSecond: 100,
      note: "ازدحام درخواست‌ها در صف BoxAPI قرار می‌گیرد؛ از ارسال انبوه خودداری کنید.",
    },
    security: {
      hasWebhookSecret: Boolean(process.env.BOXAPI_WEBHOOK_SECRET?.trim()),
      hasApiKey: Boolean(process.env.BOXAPI_API_KEY?.trim()),
    },
  };
}

export async function resetAndReprocessWebhook(webhookRowId: string) {
  await db
    .update(boxapiWebhookEvents)
    .set({
      processStatus: "pending",
      processError: null,
      processedAt: null,
    })
    .where(eq(boxapiWebhookEvents.id, webhookRowId));
}