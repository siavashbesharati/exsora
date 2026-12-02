import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/db";
import { igOauthStates } from "@/db/schema";
import { getAdminFromRequest, isAdminError } from "@/lib/admin/api";
import { boxApiInfo } from "@/lib/boxapi/automation";

export async function GET() {
  const auth = await getAdminFromRequest();
  if (isAdminError(auth)) return auth;

  if (!process.env.BOXAPI_API_KEY?.trim()) {
    return NextResponse.json(
      { error: "کلید BoxAPI (Automation) در سرور تنظیم نشده است" },
      { status: 503 },
    );
  }

  const id = nanoid(21);
  const expiresAt = new Date(Date.now() + 20 * 60 * 1000);

  await db.insert(igOauthStates).values({
    id,
    tenantId: auth.tenantId,
    expiresAt,
  });

  let oauthBase: string | undefined;
  try {
    const info = await boxApiInfo();
    oauthBase = info.instagram_oauth_url;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "BoxAPI error";
    return NextResponse.json({ error: msg }, { status: 502 });
  }

  if (!oauthBase) {
    return NextResponse.json(
      { error: "لینک اتصال اینستاگرام از BoxAPI دریافت نشد" },
      { status: 502 },
    );
  }

  const sep = oauthBase.includes("?") ? "&" : "?";
  const connectUrl = `${oauthBase}${sep}id=${encodeURIComponent(id)}`;

  return NextResponse.json({ connectUrl, stateId: id, expiresAt: expiresAt.toISOString() });
}