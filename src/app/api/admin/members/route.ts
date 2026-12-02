import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  inviteTenantMember,
  listTenantMembers,
  MEMBER_ROLES,
  removeTenantMember,
} from "@/lib/admin/members";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const members = await listTenantMembers(auth.tenantId);
  return NextResponse.json({ members });
}

const postSchema = z.object({
  phone: z.string().min(10),
  role: z.enum(["manager", "staff"]),
});

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  try {
    await inviteTenantMember(
      auth.tenantId,
      parsed.data.phone,
      parsed.data.role as "manager" | "staff",
    );
    const members = await listTenantMembers(auth.tenantId);
    return NextResponse.json({ members });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطا";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

const deleteSchema = z.object({ memberId: z.string().uuid() });

export async function DELETE(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => ({}));
  const parsed = deleteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  try {
    await removeTenantMember(auth.tenantId, parsed.data.memberId);
    const members = await listTenantMembers(auth.tenantId);
    return NextResponse.json({ members });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطا";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}