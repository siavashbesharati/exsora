import { NextResponse } from "next/server";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { boxApiActionLogs } from "@/lib/boxapi/automation";

export async function GET(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  if (!process.env.BOXAPI_API_KEY?.trim()) {
    return NextResponse.json(
      { error: "BOXAPI_API_KEY تنظیم نشده" },
      { status: 503 },
    );
  }

  const eventId = new URL(req.url).searchParams.get("event_id")?.trim();
  if (!eventId) {
    return NextResponse.json({ error: "event_id لازم است" }, { status: 400 });
  }

  try {
    const logs = await boxApiActionLogs({ eventId });
    return NextResponse.json({ eventId, logs });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "BoxAPI error";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}