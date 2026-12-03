import { NextResponse } from "next/server";
import { z } from "zod";
import { getTenantBySlug, isReservedSlug } from "@/lib/tenants/queries";
import { createStoreCheckout } from "@/lib/store/checkout";
import { normalizeIrMobile } from "@/lib/sms/smsir";
import { isDemoTenant } from "@/lib/demo";

const schema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99).optional().default(1),
  phone: z.string().min(10),
  customerName: z.string().max(120).optional().default(""),
  discountCode: z.string().max(40).optional(),
});

export async function POST(
  req: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  if (isReservedSlug(slug)) {
    return NextResponse.json({ error: "فروشگاه یافت نشد" }, { status: 404 });
  }

  const tenant = await getTenantBySlug(slug);
  if (!tenant || tenant.status !== "active") {
    return NextResponse.json({ error: "فروشگاه فعال نیست" }, { status: 404 });
  }
  if (isDemoTenant(tenant.id)) {
    return NextResponse.json(
      { error: "ثبت سفارش در فروشگاه دمو غیرفعال است" },
      { status: 403 },
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  let phone: string;
  try {
    phone = normalizeIrMobile(parsed.data.phone);
  } catch {
    return NextResponse.json({ error: "شماره موبایل نامعتبر" }, { status: 400 });
  }

  const base = process.env.APP_URL ?? "http://localhost:3100";
  const callbackUrl = `${base}/api/zibal/callback`;

  try {
    const result = await createStoreCheckout({
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      productId: parsed.data.productId,
      quantity: parsed.data.quantity,
      customerPhone: phone,
      customerName: parsed.data.customerName?.trim() ?? "",
      callbackUrl,
      discountCode: parsed.data.discountCode,
    });

    return NextResponse.json({
      startUrl: result.startUrl,
      publicId: result.publicId,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "خطا در ایجاد سفارش";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}