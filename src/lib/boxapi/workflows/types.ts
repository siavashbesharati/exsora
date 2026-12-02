import { z } from "zod";

export const TRIGGER_TYPES = [
  "comment.any",
  "comment.keyword",
  "comment.product_match",
  "dm.keyword",
  "dm.product_match",
  "postback.payload",
  "postback.payload_prefix",
] as const;

export type TriggerType = (typeof TRIGGER_TYPES)[number];

const buttonSchema = z.object({
  type: z.enum(["postback", "web_url"]),
  title: z.string().min(1).max(80),
  payload: z.string().max(200).optional(),
  url: z.string().url().optional(),
});

const actionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("private_reply"),
    message: z.string().min(1).max(900),
    storeButtons: z.boolean().optional(),
    postbackPayload: z.string().max(120).optional(),
  }),
  z.object({
    type: z.literal("send_message"),
    message: z.string().min(1).max(900),
  }),
  z.object({
    type: z.literal("send_generic_template"),
    productId: z.string().uuid().optional(),
    featuredLimit: z.number().int().min(1).max(10).optional(),
    buyPostback: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("send_matched_products"),
    maxProducts: z.number().int().min(1).max(10).optional(),
    buyPostback: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("send_checkout_link"),
    message: z.string().min(1).max(900).optional(),
  }),
  z.object({
    type: z.literal("follow_status"),
  }),
]);

export const workflowBodySchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().max(80).optional(),
  enabled: z.boolean().optional(),
  priority: z.number().int().min(-100).max(100).optional(),
  triggerType: z.enum(TRIGGER_TYPES),
  triggerConfig: z
    .object({
      keyword: z.string().max(200).optional(),
      payload: z.string().max(200).optional(),
      payloadPrefix: z.string().max(80).optional(),
      match: z.enum(["contains", "exact", "prefix"]).optional(),
      __canvas: z
        .object({
          nodes: z.array(z.record(z.unknown())),
          edges: z.array(z.record(z.unknown())),
        })
        .optional(),
      __flow: z.record(z.unknown()).optional(),
    })
    .passthrough()
    .optional(),
  actions: z.array(actionSchema).min(1).max(12),
});

export type WorkflowAction = z.infer<typeof actionSchema>;
export type WorkflowBody = z.infer<typeof workflowBodySchema>;

export const workflowPatchSchema = workflowBodySchema
  .omit({ actions: true })
  .partial()
  .extend({
    actions: z.array(actionSchema).min(1).max(12).optional(),
  });

export const TRIGGER_LABELS: Record<TriggerType, string> = {
  "comment.any": "هر کامنت جدید",
  "comment.keyword": "کامنت شامل کلمه",
  "comment.product_match": "کامنت شامل نام محصول",
  "dm.keyword": "دایرکت شامل کلمه",
  "dm.product_match": "دایرکت شامل نام محصول",
  "postback.payload": "کلیک دکمه (payload)",
  "postback.payload_prefix": "پست‌بک با پیشوند (مثلاً BUY_)",
};

export const ACTION_LABELS: Record<WorkflowAction["type"], string> = {
  private_reply: "دایرکت خصوصی روی کامنت",
  send_message: "ارسال پیام",
  send_generic_template: "کارت محصول",
  send_matched_products: "کارت محصولات منطبق با متن",
  send_checkout_link: "لینک خرید محصول (BUY_)",
  follow_status: "بررسی فالو (follow_status)",
};