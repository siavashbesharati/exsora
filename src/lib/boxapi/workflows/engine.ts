import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  boxapiActionOutbox,
  boxapiWebhookEvents,
  igAutomationSettings,
  igCommentClaims,
  igWorkflowRuns,
  igWorkflows,
  products,
  type TenantIgAccount,
} from "@/db/schema";
import {
  followStatus,
  privateReply,
  sendGenericTemplate,
  sendMessage,
} from "@/lib/boxapi/automation";
import { recordIgCommerceHandoff } from "@/lib/boxapi/commerce/handoff";
import {
  buildGenericElements,
  loadProduct,
  matchProductsFromText,
  parseBuyProductId,
  productPageUrl,
  formatPriceToman,
  type ProductCard,
} from "@/lib/boxapi/commerce/products";
import { logFollowStatusRequest } from "@/lib/boxapi/commerce/follow-gate";
import type { ParsedBoxEvent } from "@/lib/boxapi/webhook";
import { type FlowProgram, runFlowProgram } from "@/lib/boxapi/workflows/flow";
import { workflowTriggerMatches } from "@/lib/boxapi/workflows/match";
import type { TriggerType, WorkflowAction } from "@/lib/boxapi/workflows/types";

type TenantCtx = {
  slug: string;
  displayName: string;
};

type RunCtx = {
  link: TenantIgAccount;
  tenant: TenantCtx | null;
  baseUrl: string;
  storeUrl: string;
  ev: ParsedBoxEvent;
  row: typeof boxapiWebhookEvents.$inferSelect;
  matchedProducts?: ProductCard[];
  resolvedProduct?: ProductCard | null;
};

function renderMessage(template: string, ctx: RunCtx) {
  let out = template
    .replaceAll("{{store_url}}", ctx.storeUrl)
    .replaceAll("{{store_name}}", ctx.tenant?.displayName ?? "فروشگاه");

  const p = ctx.resolvedProduct;
  if (p && ctx.tenant) {
    const url = productPageUrl(ctx.baseUrl, ctx.tenant.slug, p.id);
    out = out
      .replaceAll("{{product_name}}", p.title)
      .replaceAll("{{product_url}}", url)
      .replaceAll("{{product_checkout_url}}", url)
      .replaceAll("{{product_price}}", formatPriceToman(p.priceRials));
  }

  return out;
}

function storeButtons(ctx: RunCtx, postbackPayload: string) {
  const buttons: Record<string, string>[] = [
    {
      type: "postback",
      title: "مشاهده فروشگاه",
      payload: postbackPayload,
    },
    {
      type: "web_url",
      title: "باز کردن لینک",
      url: ctx.storeUrl,
    },
  ];
  return buttons;
}

async function resolveBuyProduct(ctx: RunCtx): Promise<ProductCard | null> {
  const id = parseBuyProductId(ctx.ev.payload);
  if (!id) return null;
  return loadProduct(ctx.link.tenantId, id);
}

async function executeAction(
  action: WorkflowAction,
  ctx: RunCtx,
  workflowId: string,
  sourceEventId: string,
): Promise<string | null> {
  const accountId = ctx.link.boxapiAccountId;
  const [commerce] = await db
    .select()
    .from(igAutomationSettings)
    .where(eq(igAutomationSettings.tenantId, ctx.link.tenantId))
    .limit(1);

  if (action.type === "private_reply") {
    if (!ctx.ev.commentId) return null;
    const claimed = await db
      .insert(igCommentClaims)
      .values({
        tenantId: ctx.link.tenantId,
        commentId: ctx.ev.commentId,
      })
      .onConflictDoNothing()
      .returning({ id: igCommentClaims.id });
    if (!claimed.length) return null;

    const message = renderMessage(action.message, ctx);
    const payload = action.postbackPayload ?? "VIEW_STORE";
    const buttons = action.storeButtons
      ? storeButtons(ctx, payload)
      : [{ type: "postback", title: "ادامه", payload }];

    const actionEventId = await privateReply(
      accountId,
      ctx.ev.commentId,
      message,
      buttons,
    );

    await db.insert(boxapiActionOutbox).values({
      tenantId: ctx.link.tenantId,
      sourceEventId,
      actionEventId,
      actionName: "private_reply",
      status: "queued",
      request: { workflow_id: workflowId, comment_id: ctx.ev.commentId, message },
    });

    return actionEventId;
  }

  if (action.type === "send_message") {
    if (!ctx.ev.userId) return null;
    const message = renderMessage(action.message, ctx);
    const src =
      ctx.ev.kind === "postback" || ctx.ev.kind === "quickReply"
        ? `${sourceEventId}:pb:${ctx.ev.mid ?? ctx.ev.userId}`
        : `${sourceEventId}:dm:${ctx.ev.userId}`;

    const actionEventId = await sendMessage(accountId, ctx.ev.userId, message);

    await db.insert(boxapiActionOutbox).values({
      tenantId: ctx.link.tenantId,
      sourceEventId: src,
      actionEventId,
      actionName: "send_message",
      status: "queued",
      request: {
        workflow_id: workflowId,
        recipient_id: ctx.ev.userId,
        message,
      },
    });

    return actionEventId;
  }

  if (action.type === "send_checkout_link") {
    if (!ctx.ev.userId) return null;
    const product = ctx.resolvedProduct ?? (await resolveBuyProduct(ctx));
    if (!product || !ctx.tenant) return null;

    const execCtx = { ...ctx, resolvedProduct: product };
    const message = renderMessage(
      action.message ??
        "{{product_name}}\nقیمت: {{product_price}}\nخرید آنلاین:\n{{product_checkout_url}}",
      execCtx,
    );

    const actionEventId = await sendMessage(accountId, ctx.ev.userId, message);

    await recordIgCommerceHandoff(
      ctx.link.tenantId,
      ctx.ev.userId,
      "buy_link",
      product.id,
    );

    await db.insert(boxapiActionOutbox).values({
      tenantId: ctx.link.tenantId,
      sourceEventId: `${sourceEventId}:buy:${product.id}`,
      actionEventId,
      actionName: "send_message",
      status: "queued",
      request: {
        workflow_id: workflowId,
        recipient_id: ctx.ev.userId,
        product_id: product.id,
      },
    });

    return actionEventId;
  }

  if (action.type === "follow_status") {
    if (!ctx.ev.userId) return null;
    const actionEventId = await followStatus(accountId, ctx.ev.userId);
    await logFollowStatusRequest(
      ctx.link.tenantId,
      ctx.ev.userId,
      actionEventId,
    );
    await db.insert(boxapiActionOutbox).values({
      tenantId: ctx.link.tenantId,
      sourceEventId: `${sourceEventId}:follow:${ctx.ev.userId}`,
      actionEventId,
      actionName: "follow_status",
      status: "queued",
      request: { workflow_id: workflowId, customer_id: ctx.ev.userId },
    });
    return actionEventId;
  }

  if (
    action.type === "send_generic_template" ||
    action.type === "send_matched_products"
  ) {
    if (!ctx.ev.userId || !ctx.tenant) return null;

    let items: ProductCard[] = [];
    if (action.type === "send_matched_products") {
      items =
        ctx.matchedProducts ??
        (await matchProductsFromText(
          ctx.link.tenantId,
          ctx.ev.text ?? "",
          action.maxProducts ?? 3,
        ));
    } else if (action.productId) {
      const p = await loadProduct(ctx.link.tenantId, action.productId);
      if (p) items = [p];
    } else {
      const limit = action.featuredLimit ?? 3;
      items = await db
        .select({
          id: products.id,
          title: products.title,
          coverUrl: products.coverUrl,
          priceRials: products.priceRials,
        })
        .from(products)
        .where(
          and(
            eq(products.tenantId, ctx.link.tenantId),
            eq(products.status, "ready"),
          ),
        )
        .limit(limit);
    }

    if (!items.length) return null;

    const buyPostback =
      action.type === "send_generic_template"
        ? action.buyPostback ?? commerce?.commerceBuyButtons ?? true
        : action.buyPostback ?? commerce?.commerceBuyButtons ?? true;

    const elements = buildGenericElements(items, {
      baseUrl: ctx.baseUrl,
      slug: ctx.tenant.slug,
      buyPostback,
    });

    const actionEventId = await sendGenericTemplate(
      accountId,
      ctx.ev.userId,
      elements,
    );

    await recordIgCommerceHandoff(
      ctx.link.tenantId,
      ctx.ev.userId,
      action.type === "send_matched_products" ? "product_match" : "product_cards",
      items[0]?.id,
    );

    await db.insert(boxapiActionOutbox).values({
      tenantId: ctx.link.tenantId,
      sourceEventId: `${sourceEventId}:tpl:${ctx.ev.userId}`,
      actionEventId,
      actionName: "send_generic_template",
      status: "queued",
      request: {
        workflow_id: workflowId,
        recipient_id: ctx.ev.userId,
        product_ids: items.map((i) => i.id),
      },
    });

    return actionEventId;
  }

  return null;
}

async function workflowMatches(
  wf: typeof igWorkflows.$inferSelect,
  ctx: RunCtx,
): Promise<{ ok: boolean; matchedProducts?: ProductCard[] }> {
  const config = (wf.triggerConfig ?? {}) as {
    keyword?: string;
    payload?: string;
    payloadPrefix?: string;
    match?: "contains" | "exact" | "prefix";
  };

  const type = wf.triggerType as TriggerType;

  if (type === "comment.product_match") {
    if (ctx.ev.kind !== "comment" || ctx.ev.parentId || ctx.ev.isOwn) {
      return { ok: false };
    }
    const items = await matchProductsFromText(
      ctx.link.tenantId,
      ctx.ev.text ?? "",
      3,
    );
    return { ok: items.length > 0, matchedProducts: items };
  }

  if (type === "dm.product_match") {
    if (ctx.ev.kind !== "message" || ctx.ev.isOwn) return { ok: false };
    const items = await matchProductsFromText(
      ctx.link.tenantId,
      ctx.ev.text ?? "",
      3,
    );
    return { ok: items.length > 0, matchedProducts: items };
  }

  const ok = workflowTriggerMatches(type, config, ctx.ev);
  return { ok };
}

export async function runWorkflowsForEvent(ctx: RunCtx) {
  if (ctx.ev.kind === "action") return;

  if (ctx.ev.payload?.startsWith("BUY_")) {
    const product = await resolveBuyProduct(ctx);
    if (product) ctx = { ...ctx, resolvedProduct: product };
  }

  const workflows = await db
    .select()
    .from(igWorkflows)
    .where(
      and(
        eq(igWorkflows.tenantId, ctx.link.tenantId),
        eq(igWorkflows.enabled, true),
      ),
    )
    .orderBy(desc(igWorkflows.priority));

  for (const wf of workflows) {
    const actionIds: string[] = [];
    const { ok, matchedProducts } = await workflowMatches(wf, ctx);
    if (!ok) continue;

    const runCtx =
      matchedProducts?.length
        ? { ...ctx, matchedProducts }
        : ctx;

    const actions = wf.actions as WorkflowAction[];
    let executed = false;
    let lastError: string | null = null;

    const flow = (wf.triggerConfig as { __flow?: FlowProgram } | null)?.__flow;

    if (flow?.v === 1 && flow.nodes && flow.entry) {
      const result = await runFlowProgram(flow, {
        tenantId: ctx.link.tenantId,
        ev: ctx.ev,
        matchedProducts: runCtx.matchedProducts,
        runAction: (action) =>
          executeAction(action, runCtx, wf.id, ctx.row.eventId),
      });
      actionIds.push(...result.actionIds);
      executed = result.executed;
      lastError = result.lastError;
    } else {
      for (const action of actions) {
        try {
          const id = await executeAction(
            action,
            runCtx,
            wf.id,
            ctx.row.eventId,
          );
          if (id) {
            actionIds.push(id);
            executed = true;
          }
        } catch (e) {
          lastError = e instanceof Error ? e.message : "action failed";
        }
      }
    }

    await db.insert(igWorkflowRuns).values({
      tenantId: ctx.link.tenantId,
      workflowId: wf.id,
      webhookRowId: ctx.row.id,
      parsedKind: ctx.ev.kind,
      status: executed ? "executed" : lastError ? "failed" : "skipped",
      detail: lastError,
      actionEventIds: actionIds,
    });

    if (
      wf.triggerType === "comment.any" ||
      wf.triggerType === "comment.keyword" ||
      wf.triggerType === "comment.product_match"
    ) {
      if (executed) break;
    }
  }
}

export async function recordActionWebhook(
  tenantId: string,
  actionEventId: string,
  success: boolean,
  error?: string,
) {
  await db
    .update(boxapiActionOutbox)
    .set({
      status: success ? "succeeded" : "failed",
      error: error ?? null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(boxapiActionOutbox.tenantId, tenantId),
        eq(boxapiActionOutbox.actionEventId, actionEventId),
      ),
    );
}