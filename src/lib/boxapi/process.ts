import { eq } from "drizzle-orm";
import { db } from "@/db";
import { boxapiWebhookEvents, tenantIgAccounts, tenants } from "@/db/schema";
import { parseBoxApiEvents } from "@/lib/boxapi/webhook";
import { handleFollowStatusResult } from "@/lib/boxapi/commerce/follow-gate";
import {
  recordActionWebhook,
  runWorkflowsForEvent,
} from "@/lib/boxapi/workflows/engine";

export async function resolveTenantByAccountId(accountId: string | null) {
  if (!accountId) return null;
  const [row] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.boxapiAccountId, accountId))
    .limit(1);
  return row ?? null;
}

export async function processBoxApiWebhookRow(
  webhookRowId: string,
  options?: { allowRetry?: boolean },
) {
  const [row] = await db
    .select()
    .from(boxapiWebhookEvents)
    .where(eq(boxapiWebhookEvents.id, webhookRowId))
    .limit(1);
  if (!row) return;
  if (row.processStatus === "done" && !options?.allowRetry) return;

  const payload = row.payload as Record<string, unknown>;
  const accountId = String(row.boxapiAccountId ?? payload.account_id ?? "");

  const link = await resolveTenantByAccountId(accountId || null);
  const ownIgId = link?.instagramUserId ?? null;

  if (link && !row.tenantId) {
    await db
      .update(boxapiWebhookEvents)
      .set({ tenantId: link.tenantId })
      .where(eq(boxapiWebhookEvents.id, row.id));
  }

  const parsed = parseBoxApiEvents(payload, ownIgId);

  try {
    if (link && link.isActive) {
      const [tenant] = await db
        .select({ slug: tenants.slug, displayName: tenants.displayName })
        .from(tenants)
        .where(eq(tenants.id, link.tenantId))
        .limit(1);

      const baseUrl = process.env.APP_URL ?? "http://localhost:3100";
      const storeUrl = tenant ? `${baseUrl}/${tenant.slug}` : baseUrl;

      for (const ev of parsed) {
        if (ev.kind === "action") {
          if (ev.action === "follow_status") {
            await handleFollowStatusResult(link, ev, payload);
          }
          if (ev.eventId) {
            await recordActionWebhook(
              link.tenantId,
              ev.eventId,
              Boolean(ev.success),
              ev.error,
            );
          }
          continue;
        }

        if (ev.kind === "comment" && ev.isOwn) continue;
        if (ev.kind === "message" && ev.isOwn) continue;

        await runWorkflowsForEvent({
          link,
          tenant: tenant
            ? { slug: tenant.slug, displayName: tenant.displayName }
            : null,
          baseUrl,
          storeUrl,
          ev,
          row,
        });
      }
    }

    await db
      .update(boxapiWebhookEvents)
      .set({
        processStatus: "done",
        processedAt: new Date(),
        processError: null,
      })
      .where(eq(boxapiWebhookEvents.id, row.id));
  } catch (e) {
    const msg = e instanceof Error ? e.message : "process failed";
    await db
      .update(boxapiWebhookEvents)
      .set({
        processStatus: "failed",
        processError: msg.slice(0, 500),
        processedAt: new Date(),
      })
      .where(eq(boxapiWebhookEvents.id, row.id));
  }
}