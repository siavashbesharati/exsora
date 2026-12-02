import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  clearCustomDomain,
  getDomainSettings,
  markDomainVerified,
  saveCustomDomain,
} from "@/lib/domain/settings";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const settings = await getDomainSettings(auth.tenantId);
  return NextResponse.json({ settings });
}

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save"),
    customHost: z.string().min(3).max(253),
  }),
  z.object({ action: z.literal("verify") }),
  z.object({ action: z.literal("clear") }),
]);

export async function PATCH(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  try {
    if (parsed.data.action === "save") {
      await saveCustomDomain(auth.tenantId, parsed.data.customHost);
    } else if (parsed.data.action === "verify") {
      await markDomainVerified(auth.tenantId);
    } else {
      await clearCustomDomain(auth.tenantId);
    }
    const settings = await getDomainSettings(auth.tenantId);
    return NextResponse.json({ settings });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطا";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}