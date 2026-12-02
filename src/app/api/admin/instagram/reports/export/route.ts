import { NextResponse } from "next/server";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import {
  buildInstagramReport,
  reportToCsv,
  type InstagramReportRange,
} from "@/lib/boxapi/analytics/reports";

function parseDays(v: string | null): InstagramReportRange {
  return Number(v) === 30 ? 30 : 7;
}

export async function GET(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const days = parseDays(new URL(req.url).searchParams.get("days"));
  const report = await buildInstagramReport(auth.tenantId, days);
  const csv = "\uFEFF" + reportToCsv(report);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="instagram-report-${days}d.csv"`,
    },
  });
}