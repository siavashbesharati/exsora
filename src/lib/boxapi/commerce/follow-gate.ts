import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  igAutomationSettings,
  igFollowStatusLogs,
  tenants,
  type TenantIgAccount,
} from "@/db/schema";
import { sendMessage } from "@/lib/boxapi/automation";
import type { ParsedBoxEvent } from "@/lib/boxapi/webhook";

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
}

export async function logFollowStatusRequest(
  tenantId: string,
  instagramUserId: string,
  actionEventId: string | null,
) {
  await db.insert(igFollowStatusLogs).values({
    tenantId,
    instagramUserId,
    actionEventId,
    phase: "requested",
    raw: null,
  });
}

export async function handleFollowStatusResult(
  link: TenantIgAccount,
  ev: ParsedBoxEvent,
  envelope: Record<string, unknown>,
) {
  const data = asRecord(envelope.data);
  const result = data.result ?? data;
  const raw = asRecord(result);

  const customerId =
    (raw.customer_id as string | undefined) ??
    (asRecord(data.request).customer_id as string | undefined) ??
    "";

  await db.insert(igFollowStatusLogs).values({
    tenantId: link.tenantId,
    instagramUserId: customerId || "unknown",
    actionEventId: ev.eventId ?? null,
    phase: ev.success ? "result_ok" : "result_fail",
    raw: data,
    error: ev.error ?? null,
  });

  if (!customerId) return;

  const [settings] = await db
    .select()
    .from(igAutomationSettings)
    .where(eq(igAutomationSettings.tenantId, link.tenantId))
    .limit(1);

  if (!settings?.followGateEnabled) return;

  const following =
    raw.is_user_follow_business === true ||
    raw.followed_by === true ||
    raw.is_following === true;

  const [tenant] = await db
    .select({ slug: tenants.slug, displayName: tenants.displayName })
    .from(tenants)
    .where(eq(tenants.id, link.tenantId))
    .limit(1);

  const baseUrl = process.env.APP_URL ?? "http://localhost:3100";
  const storeUrl = tenant ? `${baseUrl}/${tenant.slug}` : baseUrl;

  const template = following
    ? settings.followGateRewardMessage
    : settings.followGatePromptMessage;

  const msg = template
    .replaceAll("{{store_url}}", storeUrl)
    .replaceAll("{{store_name}}", tenant?.displayName ?? "فروشگاه");

  if (!msg?.trim()) return;

  try {
    await sendMessage(link.boxapiAccountId, customerId, msg.trim());
  } catch {
    /* best effort */
  }
}