import { NextResponse } from "next/server";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { listTimelineForTenant } from "@/lib/boxapi/admin-events";

function parseDateParam(v: string | null): Date | null {
  if (!v?.trim()) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? "0") || 0);
  const kind = url.searchParams.get("kind");
  const from = parseDateParam(url.searchParams.get("from"));
  const to = parseDateParam(url.searchParams.get("to"));
  const hideOwn = url.searchParams.get("hideOwn") === "1";

  const { entries, hasMore, ownIgId } = await listTimelineForTenant(
    auth.tenantId,
    { page, kind, from, to, hideOwn },
  );

  return NextResponse.json({
    entries,
    page,
    hasMore,
    ownIgId,
  });
}