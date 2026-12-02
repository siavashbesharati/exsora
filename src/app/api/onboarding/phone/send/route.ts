import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { onboardingSessions, otpChallenges } from "@/db/schema";
import {
  getOnboardingSession,
  refreshOnboardingFromRequest,
} from "@/lib/onboarding/session";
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
  const session = await getOnboardingSession();
  if (!session) {
    return NextResponse.json({ error: "نشست منقضی شده" }, { status: 401 });
  }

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

  const code = randomCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await db.insert(otpChallenges).values({
    phone: mobile,
    codeHash,
    sessionId: session.id,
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

  await refreshOnboardingFromRequest();

  const mock = smsDevMockEnabled();
  return NextResponse.json({
    ok: true,
    phone: mobile,
    mockSms: mock,
    ...(mock ? { devOtp: code } : {}),
  });
}