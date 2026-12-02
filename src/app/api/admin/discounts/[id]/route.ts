import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { discountCodes } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";

const patchSchema = z.object({
  enabled: z.boolean().optional(),
  maxUses: z.number().int().min(1).nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const [row] = await db
    .update(discountCodes)
    .set({
      ...(parsed.data.enabled != null ? { enabled: parsed.data.enabled } : {}),
      ...(parsed.data.maxUses !== undefined
        ? { maxUses: parsed.data.maxUses }
        : {}),
      ...(parsed.data.expiresAt !== undefined
        ? {
            expiresAt: parsed.data.expiresAt
              ? new Date(parsed.data.expiresAt)
              : null,
          }
        : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(discountCodes.id, id), eq(discountCodes.tenantId, auth.tenantId)))
    .returning();

  if (!row) {
    return NextResponse.json({ error: "کد یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;
  const deleted = await db
    .delete(discountCodes)
    .where(and(eq(discountCodes.id, id), eq(discountCodes.tenantId, auth.tenantId)))
    .returning({ id: discountCodes.id });

  if (!deleted.length) {
    return NextResponse.json({ error: "کد یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}