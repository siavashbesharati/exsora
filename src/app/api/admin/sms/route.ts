import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { smsLog, tenantSmsSettings } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  defaultOrderPaidTemplateId,
  orderSmsParamNames,
  smsApiKey,
  smsDevMockEnabled,
} from "@/lib/sms/smsir";
import { getOrCreateTenantSmsSettings } from "@/lib/sms/tenant-settings";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const row = await getOrCreateTenantSmsSettings(auth.tenantId);
  const logs = await db
    .select()
    .from(smsLog)
    .where(eq(smsLog.tenantId, auth.tenantId))
    .orderBy(desc(smsLog.createdAt))
    .limit(30);

  return NextResponse.json({
    settings: {
      smsEnabled: row.smsEnabled,
      orderPaidNotify: row.orderPaidNotify,
      orderPaidTemplateId: row.orderPaidTemplateId ?? "",
      orderShippedNotify: row.orderShippedNotify,
      orderShippedTemplateId: row.orderShippedTemplateId ?? "",
    },
    platform: {
      hasApiKey: Boolean(smsApiKey()),
      devMock: smsDevMockEnabled(),
      defaultPaidTemplateId: defaultOrderPaidTemplateId() || null,
      paramNames: orderSmsParamNames(),
    },
    logs: logs.map((l) => ({
      id: l.id,
      phone: l.phone,
      event: l.event,
      status: l.status,
      detail: l.detail,
      createdAt: l.createdAt.toISOString(),
    })),
  });
}

const patchSchema = z.object({
  smsEnabled: z.boolean().optional(),
  orderPaidNotify: z.boolean().optional(),
  orderPaidTemplateId: z.union([z.number().int().positive(), z.literal("")]).optional(),
  orderShippedNotify: z.boolean().optional(),
  orderShippedTemplateId: z
    .union([z.number().int().positive(), z.literal("")])
    .optional(),
});

export async function PATCH(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  await getOrCreateTenantSmsSettings(auth.tenantId);
  const data = parsed.data;

  const paidTpl =
    data.orderPaidTemplateId === ""
      ? null
      : data.orderPaidTemplateId ?? undefined;
  const shipTpl =
    data.orderShippedTemplateId === ""
      ? null
      : data.orderShippedTemplateId ?? undefined;

  const [row] = await db
    .update(tenantSmsSettings)
    .set({
      ...(data.smsEnabled != null ? { smsEnabled: data.smsEnabled } : {}),
      ...(data.orderPaidNotify != null
        ? { orderPaidNotify: data.orderPaidNotify }
        : {}),
      ...(paidTpl !== undefined ? { orderPaidTemplateId: paidTpl } : {}),
      ...(data.orderShippedNotify != null
        ? { orderShippedNotify: data.orderShippedNotify }
        : {}),
      ...(shipTpl !== undefined ? { orderShippedTemplateId: shipTpl } : {}),
      updatedAt: new Date(),
    })
    .where(eq(tenantSmsSettings.tenantId, auth.tenantId))
    .returning();

  return NextResponse.json({
    settings: {
      smsEnabled: row.smsEnabled,
      orderPaidNotify: row.orderPaidNotify,
      orderPaidTemplateId: row.orderPaidTemplateId ?? "",
      orderShippedNotify: row.orderShippedNotify,
      orderShippedTemplateId: row.orderShippedTemplateId ?? "",
    },
  });
}