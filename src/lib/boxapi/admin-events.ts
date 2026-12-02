import { and, desc, eq, gte, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { boxapiWebhookEvents, tenantIgAccounts } from "@/db/schema";
import {
  filterTimelineEntries,
  timelineEntriesFromWebhookRow,
  type TimelineEntry,
} from "@/lib/boxapi/timeline";

export async function loadTenantWebhookRows(
  tenantId: string,
  options: {
    page: number;
    pageSize: number;
    from?: Date | null;
    to?: Date | null;
  },
) {
  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, tenantId))
    .limit(1);

  const dateParts = [];
  if (options.from) {
    dateParts.push(gte(boxapiWebhookEvents.createdAt, options.from));
  }
  if (options.to) {
    dateParts.push(lte(boxapiWebhookEvents.createdAt, options.to));
  }

  const scope = account
    ? or(
        eq(boxapiWebhookEvents.tenantId, tenantId),
        eq(boxapiWebhookEvents.boxapiAccountId, account.boxapiAccountId),
      )
    : eq(boxapiWebhookEvents.tenantId, tenantId);

  const where =
    dateParts.length > 0 ? and(scope, ...dateParts) : scope;

  return db
    .select()
    .from(boxapiWebhookEvents)
    .where(where)
    .orderBy(desc(boxapiWebhookEvents.createdAt))
    .limit(options.pageSize)
    .offset(options.page * options.pageSize);
}

export async function listTimelineForTenant(
  tenantId: string,
  options: {
    page: number;
    pageSize?: number;
    kind?: string | null;
    from?: Date | null;
    to?: Date | null;
    hideOwn?: boolean;
  },
): Promise<{ entries: TimelineEntry[]; hasMore: boolean; ownIgId: string | null }> {
  const pageSize = options.pageSize ?? 40;
  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, tenantId))
    .limit(1);

  const ownIgId = account?.instagramUserId ?? null;

  const rows = await loadTenantWebhookRows(tenantId, {
    page: options.page,
    pageSize,
    from: options.from,
    to: options.to,
  });

  const flat = rows.flatMap((row) =>
    timelineEntriesFromWebhookRow(row, ownIgId),
  );

  const entries = filterTimelineEntries(flat, {
    kind: options.kind,
    from: options.from,
    to: options.to,
    hideOwn: options.hideOwn ?? false,
  });

  return {
    entries,
    hasMore: rows.length === pageSize,
    ownIgId,
  };
}