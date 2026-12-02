import { NextResponse } from "next/server";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  buildInstagramReport,
  type InstagramReportRange,
} from "@/lib/boxapi/analytics/reports";

function parseDays(v: string | null): InstagramReportRange {
  const n = Number(v ?? "7");
  return n === 30 ? 30 : 7;
}

export async function GET(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const days = parseDays(new URL(req.url).searchParams.get("days"));
  const report = await buildInstagramReport(auth.tenantId, days);

  return NextResponse.json(report);
}