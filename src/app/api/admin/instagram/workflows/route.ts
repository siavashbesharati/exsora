import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/db";
import { igWorkflowRuns, igWorkflows } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { ensureCommerceIgWorkflows } from "@/lib/boxapi/workflows/defaults";
import {
  TRIGGER_LABELS,
  workflowBodySchema,
} from "@/lib/boxapi/workflows/types";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  await ensureCommerceIgWorkflows(auth.tenantId);

  const workflows = await db
    .select()
    .from(igWorkflows)
    .where(eq(igWorkflows.tenantId, auth.tenantId))
    .orderBy(desc(igWorkflows.priority), desc(igWorkflows.createdAt));

  const runs = await db
    .select({
      id: igWorkflowRuns.id,
      workflowId: igWorkflowRuns.workflowId,
      status: igWorkflowRuns.status,
      parsedKind: igWorkflowRuns.parsedKind,
      detail: igWorkflowRuns.detail,
      createdAt: igWorkflowRuns.createdAt,
    })
    .from(igWorkflowRuns)
    .where(eq(igWorkflowRuns.tenantId, auth.tenantId))
    .orderBy(desc(igWorkflowRuns.createdAt))
    .limit(20);

  return NextResponse.json({
    workflows: workflows.map((w) => ({
      id: w.id,
      name: w.name,
      slug: w.slug,
      enabled: w.enabled,
      priority: w.priority,
      triggerType: w.triggerType,
      triggerLabel:
        TRIGGER_LABELS[w.triggerType as keyof typeof TRIGGER_LABELS] ??
        w.triggerType,
      triggerConfig: w.triggerConfig,
      actions: w.actions,
      updatedAt: w.updatedAt.toISOString(),
    })),
    runs: runs.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const body = workflowBodySchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!body.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const data = body.data;
  const slug = data.slug?.trim() || `wf-${nanoid(8)}`;

  const [inserted] = await db
    .insert(igWorkflows)
    .values({
      tenantId: auth.tenantId,
      name: data.name,
      slug,
      enabled: data.enabled ?? true,
      priority: data.priority ?? 0,
      triggerType: data.triggerType,
      triggerConfig: data.triggerConfig ?? {},
      actions: data.actions,
    })
    .returning();

  return NextResponse.json({ workflow: inserted }, { status: 201 });
}