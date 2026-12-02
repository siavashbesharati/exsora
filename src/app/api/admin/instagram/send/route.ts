import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/db";
import { boxapiActionOutbox, tenantIgAccounts } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { sendMessage } from "@/lib/boxapi/automation";

const sendSchema = z.object({
  recipientId: z.string().min(1).max(80),
  message: z.string().min(1).max(900),
});

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const rows = await db
    .select({
      id: boxapiActionOutbox.id,
      actionEventId: boxapiActionOutbox.actionEventId,
      status: boxapiActionOutbox.status,
      request: boxapiActionOutbox.request,
      error: boxapiActionOutbox.error,
      createdAt: boxapiActionOutbox.createdAt,
    })
    .from(boxapiActionOutbox)
    .where(eq(boxapiActionOutbox.tenantId, auth.tenantId))
    .orderBy(desc(boxapiActionOutbox.createdAt))
    .limit(50);

  const manual = rows.filter((r) => {
    const req = r.request as { source?: string };
    return req?.source === "admin";
  }).slice(0, 15);

  return NextResponse.json({
    sends: manual.map((r) => {
      const req = r.request as {
        recipient_id?: string;
        message?: string;
      };
      return {
        id: r.id,
        actionEventId: r.actionEventId,
        status: r.status,
        recipientId: req.recipient_id ?? "",
        messagePreview: (req.message ?? "").slice(0, 80),
        error: r.error,
        createdAt: r.createdAt.toISOString(),
      };
    }),
  });
}

export async function POST(req: Request) {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  const parsed = sendSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  const [account] = await db
    .select()
    .from(tenantIgAccounts)
    .where(eq(tenantIgAccounts.tenantId, auth.tenantId))
    .limit(1);

  if (!account) {
    return NextResponse.json({ error: "صفحه اینستاگرام متصل نیست" }, { status: 400 });
  }

  if (!account.isActive) {
    return NextResponse.json(
      { error: "اتوماسیون متوقف است — ابتدا صفحه را فعال کنید" },
      { status: 400 },
    );
  }

  const { recipientId, message } = parsed.data;
  const sourceEventId = `admin:${nanoid(16)}`;

  let actionEventId: string | null = null;
  try {
    actionEventId = await sendMessage(
      account.boxapiAccountId,
      recipientId,
      message,
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ارسال ناموفق";
    return NextResponse.json({ error: msg }, { status: 502 });
  }

  await db.insert(boxapiActionOutbox).values({
    tenantId: auth.tenantId,
    sourceEventId,
    actionEventId,
    actionName: "send_message",
    status: "queued",
    request: {
      source: "admin",
      recipient_id: recipientId,
      message,
      sent_by: auth.userId,
    },
  });

  const { logIgAdminAction } = await import("@/lib/boxapi/audit");
  await logIgAdminAction(auth.tenantId, auth.userId, "manual_dm", recipientId);

  return NextResponse.json({
    ok: true,
    actionEventId,
    sourceEventId,
  });
}