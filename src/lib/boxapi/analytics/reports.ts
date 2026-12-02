import { and, eq, gte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  boxapiActionOutbox,
  boxapiWebhookEvents,
  igCommerceHandoffs,
  igWorkflowRuns,
  storeOrders,
  tenantIgAccounts,
} from "@/db/schema";

export type InstagramReportRange = 7 | 30;

export type InstagramFunnel = {
  comments: number;
  directMessages: number;
  postbacks: number;
  privateRepliesQueued: number;
  privateRepliesSucceeded: number;
  privateRepliesFailed: number;
  messagesSentQueued: number;
  messagesSentSucceeded: number;
  workflowExecuted: number;
  workflowFailed: number;
  commerceHandoffs: number;
  buyLinkHandoffs: number;
  storeOrdersPaid: number;
  ordersSoftAttributed48h: number;
};

export type InstagramDailyRow = {
  date: string;
  comments: number;
  directMessages: number;
  postbacks: number;
  workflowRuns: number;
  handoffs: number;
  ordersPaid: number;
};

export type InstagramReport = {
  days: InstagramReportRange;
  from: string;
  to: string;
  funnel: InstagramFunnel;
  daily: InstagramDailyRow[];
  eventTypes: { eventType: string; count: number }[];
};

async function tenantWebhookScope(tenantId: string) {
  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, tenantId))
    .limit(1);

  return account
    ? or(
        eq(boxapiWebhookEvents.tenantId, tenantId),
        eq(boxapiWebhookEvents.boxapiAccountId, account.boxapiAccountId),
      )
    : eq(boxapiWebhookEvents.tenantId, tenantId);
}

function sinceDate(days: InstagramReportRange) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (days - 1));
  return d;
}

function normDay(v: unknown) {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v).slice(0, 10);
}

async function countAction(
  tenantId: string,
  from: Date,
  actionName: string,
  status?: string,
) {
  const parts = [
    eq(boxapiActionOutbox.tenantId, tenantId),
    eq(boxapiActionOutbox.actionName, actionName),
    gte(boxapiActionOutbox.createdAt, from),
  ];
  if (status) parts.push(eq(boxapiActionOutbox.status, status));

  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(boxapiActionOutbox)
    .where(and(...parts));
  return row?.count ?? 0;
}

async function softAttributedOrders(tenantId: string, from: Date) {
  const handoffs = await db
    .select({ createdAt: igCommerceHandoffs.createdAt })
    .from(igCommerceHandoffs)
    .where(
      and(
        eq(igCommerceHandoffs.tenantId, tenantId),
        gte(igCommerceHandoffs.createdAt, new Date(from.getTime() - 48 * 3600_000)),
      ),
    );

  if (!handoffs.length) return 0;

  const paid = await db
    .select({ updatedAt: storeOrders.updatedAt })
    .from(storeOrders)
    .where(
      and(
        eq(storeOrders.tenantId, tenantId),
        eq(storeOrders.status, "paid"),
        gte(storeOrders.updatedAt, from),
      ),
    );

  const windowMs = 48 * 3600_000;
  let n = 0;
  for (const o of paid) {
    const t = o.updatedAt.getTime();
    const ok = handoffs.some((h) => {
      const ht = h.createdAt.getTime();
      return ht <= t && t - ht <= windowMs;
    });
    if (ok) n++;
  }
  return n;
}

export async function buildInstagramReport(
  tenantId: string,
  days: InstagramReportRange,
): Promise<InstagramReport> {
  const from = sinceDate(days);
  const scope = await tenantWebhookScope(tenantId);
  const dateFilter = and(scope, gte(boxapiWebhookEvents.createdAt, from));

  const eventTypes = await db
    .select({
      eventType: boxapiWebhookEvents.eventType,
      count: sql<number>`count(*)::int`,
    })
    .from(boxapiWebhookEvents)
    .where(dateFilter)
    .groupBy(boxapiWebhookEvents.eventType);

  const typeCount = (t: string) =>
    eventTypes.find((e) => e.eventType === t)?.count ?? 0;

  const funnel: InstagramFunnel = {
    comments: typeCount("comments"),
    directMessages: typeCount("messaging"),
    postbacks: typeCount("messaging_postbacks"),
    privateRepliesQueued: await countAction(tenantId, from, "private_reply"),
    privateRepliesSucceeded: await countAction(
      tenantId,
      from,
      "private_reply",
      "succeeded",
    ),
    privateRepliesFailed: await countAction(
      tenantId,
      from,
      "private_reply",
      "failed",
    ),
    messagesSentQueued: await countAction(tenantId, from, "send_message"),
    messagesSentSucceeded: await countAction(
      tenantId,
      from,
      "send_message",
      "succeeded",
    ),
    workflowExecuted: 0,
    workflowFailed: 0,
    commerceHandoffs: 0,
    buyLinkHandoffs: 0,
    storeOrdersPaid: 0,
    ordersSoftAttributed48h: 0,
  };
  const [wfExec] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(igWorkflowRuns)
    .where(
      and(
        eq(igWorkflowRuns.tenantId, tenantId),
        eq(igWorkflowRuns.status, "executed"),
        gte(igWorkflowRuns.createdAt, from),
      ),
    );
  const [wfFail] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(igWorkflowRuns)
    .where(
      and(
        eq(igWorkflowRuns.tenantId, tenantId),
        eq(igWorkflowRuns.status, "failed"),
        gte(igWorkflowRuns.createdAt, from),
      ),
    );
  funnel.workflowExecuted = wfExec?.count ?? 0;
  funnel.workflowFailed = wfFail?.count ?? 0;

  const [handoffs] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(igCommerceHandoffs)
    .where(
      and(
        eq(igCommerceHandoffs.tenantId, tenantId),
        gte(igCommerceHandoffs.createdAt, from),
      ),
    );
  funnel.commerceHandoffs = handoffs?.count ?? 0;

  const [buyHo] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(igCommerceHandoffs)
    .where(
      and(
        eq(igCommerceHandoffs.tenantId, tenantId),
        eq(igCommerceHandoffs.kind, "buy_link"),
        gte(igCommerceHandoffs.createdAt, from),
      ),
    );
  funnel.buyLinkHandoffs = buyHo?.count ?? 0;

  const [ordersPaid] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(storeOrders)
    .where(
      and(
        eq(storeOrders.tenantId, tenantId),
        eq(storeOrders.status, "paid"),
        gte(storeOrders.updatedAt, from),
      ),
    );
  funnel.storeOrdersPaid = ordersPaid?.count ?? 0;
  funnel.ordersSoftAttributed48h = await softAttributedOrders(tenantId, from);

  const dailyWebhooks = await db
    .select({
      day: sql<string>`(date_trunc('day', ${boxapiWebhookEvents.createdAt} at time zone 'UTC'))::date`,
      eventType: boxapiWebhookEvents.eventType,
      count: sql<number>`count(*)::int`,
    })
    .from(boxapiWebhookEvents)
    .where(dateFilter)
    .groupBy(sql`1`, boxapiWebhookEvents.eventType);

  const dailyWorkflows = await db
    .select({
      day: sql<string>`(date_trunc('day', ${igWorkflowRuns.createdAt} at time zone 'UTC'))::date`,
      count: sql<number>`count(*)::int`,
    })
    .from(igWorkflowRuns)
    .where(
      and(
        eq(igWorkflowRuns.tenantId, tenantId),
        gte(igWorkflowRuns.createdAt, from),
      ),
    )
    .groupBy(sql`1`);

  const dailyHandoffs = await db
    .select({
      day: sql<string>`(date_trunc('day', ${igCommerceHandoffs.createdAt} at time zone 'UTC'))::date`,
      count: sql<number>`count(*)::int`,
    })
    .from(igCommerceHandoffs)
    .where(
      and(
        eq(igCommerceHandoffs.tenantId, tenantId),
        gte(igCommerceHandoffs.createdAt, from),
      ),
    )
    .groupBy(sql`1`);

  const dailyOrders = await db
    .select({
      day: sql<string>`(date_trunc('day', ${storeOrders.updatedAt} at time zone 'UTC'))::date`,
      count: sql<number>`count(*)::int`,
    })
    .from(storeOrders)
    .where(
      and(
        eq(storeOrders.tenantId, tenantId),
        eq(storeOrders.status, "paid"),
        gte(storeOrders.updatedAt, from),
      ),
    )
    .groupBy(sql`1`);

  const dayKeys: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    dayKeys.push(d.toISOString().slice(0, 10));
  }

  const daily: InstagramDailyRow[] = dayKeys.map((date) => {
    const rows = dailyWebhooks.filter((r) => normDay(r.day) === date);
    return {
      date,
      comments: rows
        .filter((r) => r.eventType === "comments")
        .reduce((s, r) => s + r.count, 0),
      directMessages: rows
        .filter((r) => r.eventType === "messaging")
        .reduce((s, r) => s + r.count, 0),
      postbacks: rows
        .filter((r) => r.eventType === "messaging_postbacks")
        .reduce((s, r) => s + r.count, 0),
      workflowRuns:
        dailyWorkflows.find((r) => normDay(r.day) === date)?.count ?? 0,
      handoffs: dailyHandoffs.find((r) => normDay(r.day) === date)?.count ?? 0,
      ordersPaid: dailyOrders.find((r) => normDay(r.day) === date)?.count ?? 0,
    };
  });

  return {
    days,
    from: from.toISOString(),
    to: new Date().toISOString(),
    funnel,
    daily,
    eventTypes: eventTypes.map((e) => ({
      eventType: e.eventType,
      count: e.count,
    })),
  };
}

export function reportToCsv(report: InstagramReport): string {
  const header =
    "date,comments,direct_messages,postbacks,workflow_runs,handoffs,orders_paid";
  const lines = report.daily.map(
    (r) =>
      `${r.date},${r.comments},${r.directMessages},${r.postbacks},${r.workflowRuns},${r.handoffs},${r.ordersPaid}`,
  );
  const summary = [
    "",
    "# funnel",
    `comments,${report.funnel.comments}`,
    `direct_messages,${report.funnel.directMessages}`,
    `postbacks,${report.funnel.postbacks}`,
    `private_reply_succeeded,${report.funnel.privateRepliesSucceeded}`,
    `commerce_handoffs,${report.funnel.commerceHandoffs}`,
    `orders_paid,${report.funnel.storeOrdersPaid}`,
    `orders_soft_48h,${report.funnel.ordersSoftAttributed48h}`,
  ];
  return [header, ...lines, ...summary].join("\n");
}