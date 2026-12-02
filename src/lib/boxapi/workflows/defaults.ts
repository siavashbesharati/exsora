import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { igAutomationSettings, igWorkflows } from "@/db/schema";
import type { WorkflowAction } from "@/lib/boxapi/workflows/types";

type PrivateReplyAction = Extract<WorkflowAction, { type: "private_reply" }>;

const DEFAULT_COMMENT_ACTIONS: PrivateReplyAction[] = [
  {
    type: "private_reply",
    message: "سلام! برای دیدن فروشگاه روی دکمه زیر بزنید.",
    storeButtons: true,
    postbackPayload: "VIEW_STORE",
  },
];

const DEFAULT_POSTBACK_ACTIONS: WorkflowAction[] = [
  {
    type: "send_message",
    message: "فروشگاه {{store_name}}:\n{{store_url}}",
  },
];

export async function ensureDefaultIgWorkflows(tenantId: string) {
  const rows = await db
    .select({ id: igWorkflows.id })
    .from(igWorkflows)
    .where(eq(igWorkflows.tenantId, tenantId))
    .limit(1);

  if (rows.length > 0) return;

  const [settings] = await db
    .select()
    .from(igAutomationSettings)
    .where(eq(igAutomationSettings.tenantId, tenantId))
    .limit(1);

  const commentActions: WorkflowAction[] = [
    {
      type: "private_reply",
      message:
        settings?.welcomeDmText ??
        "سلام! برای دیدن فروشگاه روی دکمه زیر بزنید.",
      storeButtons: settings?.storeUrlInDm ?? true,
      postbackPayload: "VIEW_STORE",
    },
  ];

  await db.insert(igWorkflows).values([
    {
      tenantId,
      name: "کامنت → دایرکت خوش‌آمد",
      slug: "default-comment-dm",
      enabled: settings?.autoCommentDmEnabled ?? false,
      priority: 10,
      triggerType: "comment.any",
      triggerConfig: {},
      actions: commentActions,
    },
    {
      tenantId,
      name: "دکمه مشاهده فروشگاه",
      slug: "default-postback-store",
      enabled: true,
      priority: 5,
      triggerType: "postback.payload",
      triggerConfig: { payload: "VIEW_STORE", match: "exact" },
      actions: DEFAULT_POSTBACK_ACTIONS,
    },
  ]);
}

export async function ensureCommerceIgWorkflows(tenantId: string) {
  await ensureDefaultIgWorkflows(tenantId);

  const [settings] = await db
    .select()
    .from(igAutomationSettings)
    .where(eq(igAutomationSettings.tenantId, tenantId))
    .limit(1);

  const existing = await db
    .select({ slug: igWorkflows.slug })
    .from(igWorkflows)
    .where(eq(igWorkflows.tenantId, tenantId));

  const have = new Set(existing.map((r) => r.slug));

  const toInsert: (typeof igWorkflows.$inferInsert)[] = [];

  if (!have.has("default-buy-product")) {
    toInsert.push({
      tenantId,
      name: "پست‌بک خرید (BUY_)",
      slug: "default-buy-product",
      enabled: true,
      priority: 8,
      triggerType: "postback.payload_prefix",
      triggerConfig: { payloadPrefix: "BUY_", match: "prefix" },
      actions: [
        {
          type: "send_checkout_link",
          message:
            "«{{product_name}}»\n{{product_price}}\nبرای خرید:\n{{product_checkout_url}}",
        },
      ],
    });
  }

  if (!have.has("default-comment-product-match")) {
    toInsert.push({
      tenantId,
      name: "تطبیق نام محصول در کامنت",
      slug: "default-comment-product-match",
      enabled: settings?.productMatchEnabled ?? false,
      priority: 7,
      triggerType: "comment.product_match",
      triggerConfig: {},
      actions: [
        { type: "send_matched_products", maxProducts: 3, buyPostback: true },
      ],
    });
  }

  if (!have.has("default-follow-gate")) {
    toInsert.push({
      tenantId,
      name: "بررسی فالو (دکمه VERIFY_FOLLOW)",
      slug: "default-follow-gate",
      enabled: settings?.followGateEnabled ?? false,
      priority: 6,
      triggerType: "postback.payload",
      triggerConfig: { payload: "VERIFY_FOLLOW", match: "exact" },
      actions: [{ type: "follow_status" }],
    });
  }

  if (toInsert.length) {
    await db.insert(igWorkflows).values(toInsert);
  }
}

export async function syncLegacySettingsToWorkflow(
  tenantId: string,
  patch: {
    autoCommentDmEnabled?: boolean;
    welcomeDmText?: string;
    storeUrlInDm?: boolean;
    productMatchEnabled?: boolean;
    followGateEnabled?: boolean;
  },
) {
  const [row] = await db
    .select()
    .from(igWorkflows)
    .where(eq(igWorkflows.tenantId, tenantId))
    .limit(1);

  if (!row) {
    await ensureDefaultIgWorkflows(tenantId);
  }

  const updates: Partial<{
    enabled: boolean;
    actions: WorkflowAction[];
  }> = {};

  if (patch.autoCommentDmEnabled !== undefined) {
    updates.enabled = patch.autoCommentDmEnabled;
  }

  if (patch.welcomeDmText !== undefined || patch.storeUrlInDm !== undefined) {
    const [wf] = await db
      .select()
      .from(igWorkflows)
      .where(
        and(
          eq(igWorkflows.tenantId, tenantId),
          eq(igWorkflows.slug, "default-comment-dm"),
        ),
      )
      .limit(1);
    const raw = (wf?.actions as WorkflowAction[] | undefined)?.[0];
    const prev: PrivateReplyAction =
      raw?.type === "private_reply" ? raw : DEFAULT_COMMENT_ACTIONS[0];
    const next: WorkflowAction = {
      type: "private_reply",
      message: patch.welcomeDmText ?? prev.message,
      storeButtons: patch.storeUrlInDm ?? prev.storeButtons ?? true,
      postbackPayload: prev.postbackPayload ?? "VIEW_STORE",
    };
    updates.actions = [next];
  }

  if (Object.keys(updates).length === 0) return;

  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (updates.enabled !== undefined) set.enabled = updates.enabled;
  if (updates.actions) set.actions = updates.actions;

  await db
    .update(igWorkflows)
    .set(set)
    .where(
      and(
        eq(igWorkflows.tenantId, tenantId),
        eq(igWorkflows.slug, "default-comment-dm"),
      ),
    );

  if (patch.productMatchEnabled !== undefined) {
    await db
      .update(igWorkflows)
      .set({
        enabled: patch.productMatchEnabled,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(igWorkflows.tenantId, tenantId),
          eq(igWorkflows.slug, "default-comment-product-match"),
        ),
      );
  }

  if (patch.followGateEnabled !== undefined) {
    await db
      .update(igWorkflows)
      .set({
        enabled: patch.followGateEnabled,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(igWorkflows.tenantId, tenantId),
          eq(igWorkflows.slug, "default-follow-gate"),
        ),
      );
  }
}