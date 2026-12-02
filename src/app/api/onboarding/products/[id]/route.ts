import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { onboardingSessions, products } from "@/db/schema";
import {
  getOnboardingSession,
  refreshOnboardingFromRequest,
} from "@/lib/onboarding/session";
import { serializeProduct } from "@/lib/format/money";

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  priceToman: z.number().int().positive().optional(),
  stock: z.number().int().min(0).optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await getOnboardingSession();
  if (!session) {
    return NextResponse.json({ error: "نشست منقضی شده" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const data = parsed.data;
  const priceRials =
    data.priceToman != null ? BigInt(data.priceToman) * BigInt(10) : undefined;
  const status =
    priceRials != null && priceRials > BigInt(0)
      ? ("ready" as const)
      : undefined;

  const [row] = await db
    .update(products)
    .set({
      ...(data.title != null ? { title: data.title } : {}),
      ...(data.description != null ? { description: data.description } : {}),
      ...(priceRials != null ? { priceRials } : {}),
      ...(data.stock != null ? { stock: data.stock } : {}),
      ...(status ? { status } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(eq(products.id, id), eq(products.tenantId, session.tenantId)),
    )
    .returning();

  if (!row) {
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
  }

  await db
    .update(onboardingSessions)
    .set({ currentStep: "products" })
    .where(eq(onboardingSessions.id, session.id));

  await refreshOnboardingFromRequest();
  return NextResponse.json({ product: serializeProduct(row) });
}