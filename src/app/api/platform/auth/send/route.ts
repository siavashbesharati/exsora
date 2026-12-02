import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { platformOtpChallenges } from "@/db/schema";
import { isSuperAdminPhone } from "@/lib/platform/super-admin";
import { toE164Iran } from "@/lib/phone";
import {
  normalizeIrMobile,
  sendOtpSms,
  smsDevMockEnabled,
} from "@/lib/sms/smsir";

const schema = z.object({ phone: z.string().min(10).max(20) });

function randomCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "شماره نامعتبر" }, { status: 400 });
  }

  let mobile: string;
  try {
    mobile = normalizeIrMobile(parsed.data.phone);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "شماره نامعتبر" },
      { status: 400 },
    );
  }

  const e164 = toE164Iran(mobile);
  if (!isSuperAdminPhone(e164)) {
    return NextResponse.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
  }

  const code = randomCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await db.insert(platformOtpChallenges).values({
    phone: mobile,
    codeHash,
    expiresAt,
  });

  try {
    await sendOtpSms(mobile, code);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "ارسال پیامک ناموفق" },
      { status: 502 },
    );
  }

  const mock = smsDevMockEnabled();
  return NextResponse.json({
    ok: true,
    phone: mobile,
    mockSms: mock,
    ...(mock ? { devOtp: code } : {}),
  });
}