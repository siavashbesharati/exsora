import { after, NextResponse } from "next/server";
import { db } from "@/db";
import { boxapiWebhookEvents } from "@/db/schema";
import { processBoxApiWebhookRow } from "@/lib/boxapi/process";
import { verifyBoxApiSignature } from "@/lib/boxapi/webhook";

const MAX_WEBHOOK_BYTES = 1_048_576;

export async function POST(req: Request) {
  const raw = Buffer.from(await req.arrayBuffer());
  if (raw.length > MAX_WEBHOOK_BYTES) {
    return NextResponse.json({ error: "payload too large" }, { status: 413 });
  }
  const secret = process.env.BOXAPI_WEBHOOK_SECRET?.trim() ?? "";

  if (secret) {
    if (!verifyBoxApiSignature(raw, req.headers, secret)) {
      return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "webhook secret not configured" },
      { status: 503 },
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw.toString("utf8")) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const eventId = String(payload.event_id ?? "");
  const eventType = String(payload.event_type ?? "unknown");
  if (!eventId) {
    return NextResponse.json({ error: "missing event_id" }, { status: 400 });
  }

  const boxapiAccountId =
    (payload.account_id as string | null | undefined)?.trim() || null;
  const { resolveTenantByAccountId } = await import("@/lib/boxapi/process");
  const link = boxapiAccountId
    ? await resolveTenantByAccountId(boxapiAccountId)
    : null;

  const inserted = await db
    .insert(boxapiWebhookEvents)
    .values({
      eventId,
      eventType,
      boxapiAccountId,
      tenantId: link?.tenantId ?? null,
      payload,
    })
    .onConflictDoNothing()
    .returning({ id: boxapiWebhookEvents.id });

  const rowId = inserted[0]?.id;
  if (rowId) {
    after(() => processBoxApiWebhookRow(rowId));
  }

  return NextResponse.json({ ok: true });
}