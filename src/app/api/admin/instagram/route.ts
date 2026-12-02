import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { igAutomationSettings, tenantIgAccounts } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, auth.tenantId))
    .limit(1);

  const [settings] = await db
    .select()
    .from(igAutomationSettings)
    .where(eq(igAutomationSettings.tenantId, auth.tenantId))
    .limit(1);

  const hasApiKey = Boolean(process.env.BOXAPI_API_KEY?.trim());
  const webhookUrl = `${process.env.APP_URL ?? "http://localhost:3100"}/api/webhooks/boxapi`;

  return NextResponse.json({
    platform: { hasApiKey, webhookUrl },
    account: account
      ? {
          username: account.username,
          isActive: account.isActive,
          connectedAt: account.connectedAt.toISOString(),
          expiresAt: account.expiresAt?.toISOString() ?? null,
        }
      : null,
    settings: {
      autoCommentDmEnabled: settings?.autoCommentDmEnabled ?? false,
      welcomeDmText:
        settings?.welcomeDmText ??
        "سلام! برای دیدن فروشگاه روی دکمه زیر بزنید.",
      storeUrlInDm: settings?.storeUrlInDm ?? true,
      productMatchEnabled: settings?.productMatchEnabled ?? false,
      commerceBuyButtons: settings?.commerceBuyButtons ?? true,
      followGateEnabled: settings?.followGateEnabled ?? false,
      followGatePromptMessage:
        settings?.followGatePromptMessage ??
        "لطفاً صفحه ما را فالو کنید و دوباره روی دکمه بزنید.",
      followGateRewardMessage:
        settings?.followGateRewardMessage ??
        "ممنون از فالوی شما! لینک فروشگاه:\n{{store_url}}",
    },
    inboxUrl: "/admin/instagram/inbox",
  });
}

const patchSchema = z.object({
  autoCommentDmEnabled: z.boolean().optional(),
  welcomeDmText: z.string().max(900).optional(),
  storeUrlInDm: z.boolean().optional(),
  productMatchEnabled: z.boolean().optional(),
  commerceBuyButtons: z.boolean().optional(),
  followGateEnabled: z.boolean().optional(),
  followGatePromptMessage: z.string().max(500).optional(),
  followGateRewardMessage: z.string().max(900).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const body = patchSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const data = body.data;

  const settingsPatch =
    data.autoCommentDmEnabled !== undefined ||
    data.welcomeDmText !== undefined ||
    data.storeUrlInDm !== undefined ||
    data.productMatchEnabled !== undefined ||
    data.commerceBuyButtons !== undefined ||
    data.followGateEnabled !== undefined ||
    data.followGatePromptMessage !== undefined ||
    data.followGateRewardMessage !== undefined;

  if (settingsPatch) {
    await db
      .insert(igAutomationSettings)
      .values({
        tenantId: auth.tenantId,
        autoCommentDmEnabled: data.autoCommentDmEnabled ?? false,
        welcomeDmText:
          data.welcomeDmText ??
          "سلام! برای دیدن فروشگاه روی دکمه زیر بزنید.",
        storeUrlInDm: data.storeUrlInDm ?? true,
        productMatchEnabled: data.productMatchEnabled ?? false,
        commerceBuyButtons: data.commerceBuyButtons ?? true,
        followGateEnabled: data.followGateEnabled ?? false,
        followGatePromptMessage:
          data.followGatePromptMessage ??
          "لطفاً صفحه ما را فالو کنید و دوباره روی دکمه بزنید.",
        followGateRewardMessage:
          data.followGateRewardMessage ??
          "ممنون از فالوی شما! لینک فروشگاه:\n{{store_url}}",
      })
      .onConflictDoUpdate({
        target: igAutomationSettings.tenantId,
        set: {
          ...(data.autoCommentDmEnabled !== undefined
            ? { autoCommentDmEnabled: data.autoCommentDmEnabled }
            : {}),
          ...(data.welcomeDmText !== undefined
            ? { welcomeDmText: data.welcomeDmText }
            : {}),
          ...(data.storeUrlInDm !== undefined
            ? { storeUrlInDm: data.storeUrlInDm }
            : {}),
          ...(data.productMatchEnabled !== undefined
            ? { productMatchEnabled: data.productMatchEnabled }
            : {}),
          ...(data.commerceBuyButtons !== undefined
            ? { commerceBuyButtons: data.commerceBuyButtons }
            : {}),
          ...(data.followGateEnabled !== undefined
            ? { followGateEnabled: data.followGateEnabled }
            : {}),
          ...(data.followGatePromptMessage !== undefined
            ? { followGatePromptMessage: data.followGatePromptMessage }
            : {}),
          ...(data.followGateRewardMessage !== undefined
            ? { followGateRewardMessage: data.followGateRewardMessage }
            : {}),
          updatedAt: new Date(),
        },
      });

    const { ensureCommerceIgWorkflows, syncLegacySettingsToWorkflow } =
      await import("@/lib/boxapi/workflows/defaults");
    await ensureCommerceIgWorkflows(auth.tenantId);
    await syncLegacySettingsToWorkflow(auth.tenantId, {
      autoCommentDmEnabled: data.autoCommentDmEnabled,
      welcomeDmText: data.welcomeDmText,
      storeUrlInDm: data.storeUrlInDm,
      productMatchEnabled: data.productMatchEnabled,
      followGateEnabled: data.followGateEnabled,
    });
  }

  if (data.isActive !== undefined) {
    const [account] = await db
      .select()
      .from(tenantIgAccounts)
      .where(eq(tenantIgAccounts.tenantId, auth.tenantId))
      .limit(1);
    if (!account) {
      return NextResponse.json({ error: "اکانت متصل نیست" }, { status: 400 });
    }

    const { setAccountActive } = await import("@/lib/boxapi/automation");
    try {
      await setAccountActive(account.boxapiAccountId, data.isActive);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "BoxAPI error";
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    await db
      .update(tenantIgAccounts)
      .set({ isActive: data.isActive, updatedAt: new Date() })
      .where(eq(tenantIgAccounts.id, account.id));
  }

  return GET();
}