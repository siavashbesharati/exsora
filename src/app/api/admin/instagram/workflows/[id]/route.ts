import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { igWorkflows } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { workflowPatchSchema } from "@/lib/boxapi/workflows/types";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;
  const body = workflowPatchSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!body.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const data = body.data;
  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (data.name !== undefined) set.name = data.name;
  if (data.enabled !== undefined) set.enabled = data.enabled;
  if (data.priority !== undefined) set.priority = data.priority;
  if (data.triggerType !== undefined) set.triggerType = data.triggerType;
  if (data.triggerConfig !== undefined) set.triggerConfig = data.triggerConfig;
  if (data.actions !== undefined) set.actions = data.actions;

  const [updated] = await db
    .update(igWorkflows)
    .set(set)
    .where(and(eq(igWorkflows.id, id), eq(igWorkflows.tenantId, auth.tenantId)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
  }

  return NextResponse.json({ workflow: updated });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const { id } = await ctx.params;

  const [row] = await db
    .select({ slug: igWorkflows.slug })
    .from(igWorkflows)
    .where(and(eq(igWorkflows.id, id), eq(igWorkflows.tenantId, auth.tenantId)))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
  }

  if (row.slug.startsWith("default-")) {
    return NextResponse.json(
      { error: "گردش‌کار پیش‌فرض قابل حذف نیست — فقط غیرفعال کنید" },
      { status: 400 },
    );
  }

  await db
    .delete(igWorkflows)
    .where(and(eq(igWorkflows.id, id), eq(igWorkflows.tenantId, auth.tenantId)));

  return NextResponse.json({ ok: true });
}