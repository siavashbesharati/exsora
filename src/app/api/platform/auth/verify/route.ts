import bcrypt from "bcryptjs";
import { and, desc, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { platformOtpChallenges, users } from "@/db/schema";
import { setUserSession } from "@/lib/auth/session";
import { isSuperAdminPhone } from "@/lib/platform/super-admin";
import { toE164Iran } from "@/lib/phone";
import { normalizeIrMobile } from "@/lib/sms/smsir";

const schema = z.object({
  phone: z.string(),
  code: z.string().length(6),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });
  }

  let mobile: string;
  try {
    mobile = normalizeIrMobile(parsed.data.phone);
  } catch {
    return NextResponse.json({ error: "شماره نامعتبر" }, { status: 400 });
  }

  const phoneE164 = toE164Iran(mobile);
  if (!isSuperAdminPhone(phoneE164)) {
    return NextResponse.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
  }

  const [challenge] = await db
    .select()
    .from(platformOtpChallenges)
    .where(
      and(
        eq(platformOtpChallenges.phone, mobile),
        isNull(platformOtpChallenges.verifiedAt),
      ),
    )
    .orderBy(desc(platformOtpChallenges.createdAt))
    .limit(1);

  if (!challenge || challenge.expiresAt < new Date()) {
    return NextResponse.json({ error: "کد منقضی شده" }, { status: 400 });
  }

  const ok = await bcrypt.compare(parsed.data.code, challenge.codeHash);
  if (!ok) {
    return NextResponse.json({ error: "کد نادرست" }, { status: 400 });
  }

  await db
    .update(platformOtpChallenges)
    .set({ verifiedAt: new Date() })
    .where(eq(platformOtpChallenges.id, challenge.id));

  const found = await db
    .select()
    .from(users)
    .where(eq(users.phone, phoneE164))
    .limit(1);
  const user =
    found[0] ??
    (await db.insert(users).values({ phone: phoneE164 }).returning())[0];

  await setUserSession({ userId: user.id, scope: "platform" });

  return NextResponse.json({
    ok: true,
    redirect: "/platform/blog",
  });
}