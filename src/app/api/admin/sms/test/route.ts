import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  defaultOrderPaidTemplateId,
  normalizeIrMobile,
  orderSmsParamNames,
  sendVerifyTemplate,
  smsDevMockEnabled,
} from "@/lib/sms/smsir";
import { getOrCreateTenantSmsSettings } from "@/lib/sms/tenant-settings";

const schema = z.object({
  phone: z.string().min(10),
  templateId: z.number().int().positive().optional(),
});

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const settings = await getOrCreateTenantSmsSettings(auth.tenantId);
  const templateId =
    parsed.data.templateId ??
    settings.orderPaidTemplateId ??
    defaultOrderPaidTemplateId();

  if (templateId <= 0) {
    return NextResponse.json(
      { error: "شناسه قالب پیامک تنظیم نشده" },
      { status: 400 },
    );
  }

  let mobile: string;
  try {
    mobile = normalizeIrMobile(parsed.data.phone);
  } catch {
    return NextResponse.json({ error: "شماره نامعتبر" }, { status: 400 });
  }

  const names = orderSmsParamNames();
  try {
    await sendVerifyTemplate(mobile, templateId, [
      { name: names.orderId, value: "TEST123" },
      { name: names.amount, value: "۱۲۳٬۰۰۰" },
      { name: names.store, value: "تست فروشگاه" },
    ]);
    return NextResponse.json({
      ok: true,
      mock: smsDevMockEnabled(),
      message: smsDevMockEnabled()
        ? "در حالت توسعه — پیامک در ترمینال سرور چاپ شد"
        : "پیامک ارسال شد",
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "ارسال ناموفق" },
      { status: 502 },
    );
  }
}