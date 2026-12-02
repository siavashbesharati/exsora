import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { tenants } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, auth.tenantId))
    .limit(1);

  if (!tenant) {
    return NextResponse.json({ error: "فروشگاه یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({
    tenant: {
      slug: tenant.slug,
      displayName: tenant.displayName,
      biography: tenant.biography,
      instagramUsername: tenant.instagramUsername,
      externalUrl: tenant.externalUrl,
      status: tenant.status,
      phoneVerified: tenant.phoneVerified,
      activationPaidAt: tenant.activationPaidAt?.toISOString() ?? null,
    },
  });
}

const patchSchema = z.object({
  displayName: z.string().min(1).max(120).optional(),
  biography: z.string().max(2000).optional(),
  externalUrl: z.string().url().max(500).optional().or(z.literal("")),
});

export async function PATCH(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const data = parsed.data;
  const externalUrl =
    data.externalUrl === "" ? null : (data.externalUrl ?? undefined);

  const [row] = await db
    .update(tenants)
    .set({
      ...(data.displayName != null ? { displayName: data.displayName } : {}),
      ...(data.biography != null ? { biography: data.biography } : {}),
      ...(externalUrl !== undefined ? { externalUrl } : {}),
      updatedAt: new Date(),
    })
    .where(eq(tenants.id, auth.tenantId))
    .returning();

  if (!row) {
    return NextResponse.json({ error: "فروشگاه یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({
    tenant: {
      slug: row.slug,
      displayName: row.displayName,
      biography: row.biography,
      externalUrl: row.externalUrl,
    },
  });
}