import { relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export const tenantStatusEnum = pgEnum("tenant_status", [
  "draft",
  "preview",
  "pending_payment",
  "active",
  "suspended",
]);

export const productStatusEnum = pgEnum("product_status", [
  "incomplete",
  "ready",
  "archived",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "needs_review",
]);

export const paymentKindEnum = pgEnum("payment_kind", ["activation", "order"]);

export const discountKindEnum = pgEnum("discount_kind", ["percent", "fixed"]);

export const customDomainStatusEnum = pgEnum("custom_domain_status", [
  "pending",
  "verified",
]);

export const blogPostStatusEnum = pgEnum("blog_post_status", [
  "draft",
  "published",
]);

export const storeOrderStatusEnum = pgEnum("store_order_status", [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "completed",
  "cancelled",
  "failed",
]);

export const onboardingStepEnum = pgEnum("onboarding_step", [
  "instagram",
  "preview",
  "products",
  "phone",
  "owner",
  "payment",
  "success",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  phone: text("phone").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const tenants = pgTable(
  "tenants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    status: tenantStatusEnum("status").notNull().default("draft"),
    instagramUsername: text("instagram_username").notNull(),
    displayName: text("display_name").notNull().default(""),
    biography: text("biography").notNull().default(""),
    profileImageUrl: text("profile_image_url"),
    externalUrl: text("external_url"),
    ownerUserId: uuid("owner_user_id").references(() => users.id),
    phoneVerified: boolean("phone_verified").notNull().default(false),
    activationPaidAt: timestamp("activation_paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("tenants_slug_idx").on(t.slug)],
);

export const tenantMembers = pgTable(
  "tenant_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("owner"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("tenant_member_unique").on(t.tenantId, t.userId)],
);

export const productCategories = pgTable(
  "product_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references((): AnyPgColumn => productCategories.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("product_categories_slug_idx").on(t.tenantId, t.slug)],
);

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").references(() => productCategories.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull().default(""),
  description: text("description").notNull().default(""),
  priceRials: bigint("price_rials", { mode: "bigint" }),
  stock: integer("stock").notNull().default(0),
  status: productStatusEnum("status").notNull().default("incomplete"),
  coverUrl: text("cover_url"),
  instagramMediaId: text("instagram_media_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const onboardingSessions = pgTable("onboarding_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  token: text("token").notNull().unique(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  currentStep: onboardingStepEnum("current_step").notNull().default("instagram"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const platformOtpChallenges = pgTable("platform_otp_challenges", {
  id: uuid("id").defaultRandom().primaryKey(),
  phone: text("phone").notNull(),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    status: blogPostStatusEnum("status").notNull().default("draft"),
    title: text("title").notNull(),
    h1: text("h1"),
    metaTitle: text("meta_title").notNull(),
    metaDescription: text("meta_description").notNull(),
    canonicalUrl: text("canonical_url"),
    quickAnswer: text("quick_answer").notNull().default(""),
    summaryBullets: jsonb("summary_bullets").$type<string[]>().notNull().default([]),
    sections: jsonb("sections").$type<unknown[]>().notNull().default([]),
    faq: jsonb("faq")
      .$type<{ question: string; answer: string }[]>()
      .notNull()
      .default([]),
    ctaLabel: text("cta_label"),
    ctaHref: text("cta_href"),
    authorName: text("author_name").notNull().default("اکسورا"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("blog_posts_slug_idx").on(t.slug)],
);

export const otpChallenges = pgTable("otp_challenges", {
  id: uuid("id").defaultRandom().primaryKey(),
  phone: text("phone").notNull(),
  codeHash: text("code_hash").notNull(),
  sessionId: uuid("session_id").references(() => onboardingSessions.id, {
    onDelete: "cascade",
  }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const tenantSmsSettings = pgTable("tenant_sms_settings", {
  tenantId: uuid("tenant_id")
    .primaryKey()
    .references(() => tenants.id, { onDelete: "cascade" }),
  smsEnabled: boolean("sms_enabled").notNull().default(true),
  orderPaidNotify: boolean("order_paid_notify").notNull().default(true),
  orderPaidTemplateId: integer("order_paid_template_id"),
  orderShippedNotify: boolean("order_shipped_notify").notNull().default(false),
  orderShippedTemplateId: integer("order_shipped_template_id"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const smsLog = pgTable("sms_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  phone: text("phone").notNull(),
  event: text("event").notNull(),
  status: text("status").notNull().default("sent"),
  detail: text("detail"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const tenantPaymentSettings = pgTable("tenant_payment_settings", {
  tenantId: uuid("tenant_id")
    .primaryKey()
    .references(() => tenants.id, { onDelete: "cascade" }),
  zibalMerchant: text("zibal_merchant"),
  useSandbox: boolean("use_sandbox").notNull().default(true),
  checkoutEnabled: boolean("checkout_enabled").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const tenantInventorySettings = pgTable("tenant_inventory_settings", {
  tenantId: uuid("tenant_id")
    .primaryKey()
    .references(() => tenants.id, { onDelete: "cascade" }),
  lowStockThreshold: integer("low_stock_threshold").notNull().default(3),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const inventoryMovements = pgTable("inventory_movements", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  delta: integer("delta").notNull(),
  stockAfter: integer("stock_after").notNull(),
  reason: text("reason").notNull().default("manual"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const discountCodes = pgTable(
  "discount_codes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    kind: discountKindEnum("kind").notNull(),
    valuePercent: integer("value_percent"),
    valueRials: bigint("value_rials", { mode: "bigint" }),
    minOrderRials: bigint("min_order_rials", { mode: "bigint" }),
    maxUses: integer("max_uses"),
    usedCount: integer("used_count").notNull().default(0),
    enabled: boolean("enabled").notNull().default(true),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("discount_codes_code_idx").on(t.tenantId, t.code)],
);

export const tenantDomainSettings = pgTable("tenant_domain_settings", {
  tenantId: uuid("tenant_id")
    .primaryKey()
    .references(() => tenants.id, { onDelete: "cascade" }),
  customHost: text("custom_host"),
  status: customDomainStatusEnum("status").notNull().default("pending"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const storeOrders = pgTable(
  "store_orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    publicId: text("public_id").notNull(),
    customerPhone: text("customer_phone").notNull().default(""),
    customerName: text("customer_name").notNull().default(""),
    status: storeOrderStatusEnum("status")
      .notNull()
      .default("pending_payment"),
    subtotalRials: bigint("subtotal_rials", { mode: "bigint" }).notNull(),
    discountRials: bigint("discount_rials", { mode: "bigint" })
      .notNull()
      .default(sql`0`),
    discountCodeId: uuid("discount_code_id").references(() => discountCodes.id, {
      onDelete: "set null",
    }),
    totalRials: bigint("total_rials", { mode: "bigint" }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("store_orders_public_idx").on(t.tenantId, t.publicId)],
);

export const storeOrderItems = pgTable("store_order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => storeOrders.id, { onDelete: "cascade" }),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "restrict" }),
  title: text("title").notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPriceRials: bigint("unit_price_rials", { mode: "bigint" }).notNull(),
  lineTotalRials: bigint("line_total_rials", { mode: "bigint" }).notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  storeOrderId: uuid("store_order_id").references(() => storeOrders.id, {
    onDelete: "set null",
  }),
  orderId: text("order_id").notNull().unique(),
  trackId: text("track_id").unique(),
  zibalMerchant: text("zibal_merchant"),
  amountRials: bigint("amount_rials", { mode: "bigint" }).notNull(),
  kind: paymentKindEnum("kind").notNull().default("activation"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  refNumber: text("ref_number"),
  paidAt: text("paid_at"),
  fulfillmentStatus: text("fulfillment_status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type StoreOrder = typeof storeOrders.$inferSelect;
export type StoreOrderItem = typeof storeOrderItems.$inferSelect;

export const tenantIgAccounts = pgTable(
  "tenant_ig_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    boxapiAccountId: text("boxapi_account_id").notNull(),
    instagramUserId: text("instagram_user_id"),
    username: text("username").notNull().default(""),
    isActive: boolean("is_active").notNull().default(true),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    connectedAt: timestamp("connected_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("tenant_ig_accounts_tenant_idx").on(t.tenantId)],
);

export const igOauthStates = pgTable("ig_oauth_states", {
  id: text("id").primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const igAutomationSettings = pgTable("ig_automation_settings", {
  tenantId: uuid("tenant_id")
    .primaryKey()
    .references(() => tenants.id, { onDelete: "cascade" }),
  autoCommentDmEnabled: boolean("auto_comment_dm_enabled")
    .notNull()
    .default(false),
  welcomeDmText: text("welcome_dm_text")
    .notNull()
    .default("سلام! برای دیدن فروشگاه روی دکمه زیر بزنید."),
  storeUrlInDm: boolean("store_url_in_dm").notNull().default(true),
  productMatchEnabled: boolean("product_match_enabled").notNull().default(false),
  commerceBuyButtons: boolean("commerce_buy_buttons").notNull().default(true),
  followGateEnabled: boolean("follow_gate_enabled").notNull().default(false),
  followGatePromptMessage: text("follow_gate_prompt_message")
    .notNull()
    .default("لطفاً صفحه ما را فالو کنید و دوباره روی دکمه بزنید."),
  followGateRewardMessage: text("follow_gate_reward_message")
    .notNull()
    .default("ممنون از فالوی شما! لینک فروشگاه:\n{{store_url}}"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const igCommerceHandoffs = pgTable("ig_commerce_handoffs", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  instagramUserId: text("instagram_user_id").notNull(),
  productId: uuid("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  kind: text("kind").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const igFollowStatusLogs = pgTable("ig_follow_status_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  instagramUserId: text("instagram_user_id").notNull(),
  actionEventId: text("action_event_id"),
  phase: text("phase").notNull(),
  raw: jsonb("raw"),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const igAdminAuditLog = pgTable("ig_admin_audit_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  detail: text("detail"),
  meta: jsonb("meta"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const igCommentClaims = pgTable(
  "ig_comment_claims",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    commentId: text("comment_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("ig_comment_claims_unique").on(t.tenantId, t.commentId)],
);

export const boxapiWebhookEvents = pgTable(
  "boxapi_webhook_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: text("event_id").notNull(),
    eventType: text("event_type").notNull(),
    boxapiAccountId: text("boxapi_account_id"),
    tenantId: uuid("tenant_id").references(() => tenants.id, {
      onDelete: "set null",
    }),
    payload: jsonb("payload").notNull(),
    processStatus: text("process_status").notNull().default("pending"),
    processError: text("process_error"),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("boxapi_webhook_event_id_idx").on(t.eventId)],
);

export const igWorkflows = pgTable(
  "ig_workflows",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().default(""),
    enabled: boolean("enabled").notNull().default(true),
    priority: integer("priority").notNull().default(0),
    triggerType: text("trigger_type").notNull(),
    triggerConfig: jsonb("trigger_config").notNull().default({}),
    actions: jsonb("actions").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("ig_workflows_tenant_slug").on(t.tenantId, t.slug)],
);

export const igWorkflowRuns = pgTable("ig_workflow_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  workflowId: uuid("workflow_id").references(() => igWorkflows.id, {
    onDelete: "set null",
  }),
  webhookRowId: uuid("webhook_row_id").references(
    () => boxapiWebhookEvents.id,
    { onDelete: "set null" },
  ),
  parsedKind: text("parsed_kind").notNull().default(""),
  status: text("status").notNull(),
  detail: text("detail"),
  actionEventIds: jsonb("action_event_ids").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const boxapiActionOutbox = pgTable(
  "boxapi_action_outbox",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    sourceEventId: text("source_event_id").notNull(),
    actionEventId: text("action_event_id"),
    actionName: text("action_name").notNull(),
    status: text("status").notNull().default("queued"),
    request: jsonb("request").notNull(),
    result: jsonb("result"),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("boxapi_action_source_idx").on(t.tenantId, t.sourceEventId, t.actionName),
  ],
);

export type TenantIgAccount = typeof tenantIgAccounts.$inferSelect;

export const tenantsRelations = relations(tenants, ({ many, one }) => ({
  products: many(products),
  members: many(tenantMembers),
  owner: one(users, {
    fields: [tenants.ownerUserId],
    references: [users.id],
  }),
}));

export const productCategoriesRelations = relations(
  productCategories,
  ({ one, many }) => ({
    tenant: one(tenants, {
      fields: [productCategories.tenantId],
      references: [tenants.id],
    }),
    parent: one(productCategories, {
      fields: [productCategories.parentId],
      references: [productCategories.id],
      relationName: "category_parent",
    }),
    children: many(productCategories, { relationName: "category_parent" }),
    products: many(products),
  }),
);

export const productsRelations = relations(products, ({ one }) => ({
  tenant: one(tenants, {
    fields: [products.tenantId],
    references: [tenants.id],
  }),
  category: one(productCategories, {
    fields: [products.categoryId],
    references: [productCategories.id],
  }),
}));

export type Tenant = typeof tenants.$inferSelect;
export type Product = typeof products.$inferSelect;
export type ProductCategory = typeof productCategories.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;

export const activationAmountRials = (): bigint => {
  const raw = process.env.ACTIVATION_AMOUNT_RIALS ?? "65000000";
  return BigInt(raw);
};