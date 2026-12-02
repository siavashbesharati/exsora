import { NextResponse } from "next/server";
import { z } from "zod";
import { WIZARD_STEPS } from "@/lib/constants";
import { advanceOnboardingStep } from "@/lib/onboarding/load";
import { refreshOnboardingFromRequest } from "@/lib/onboarding/session";

const schema = z.object({
  step: z.enum(WIZARD_STEPS.map((s) => s.key) as [string, ...string[]]),
});

export async function PATCH(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "مرحله نامعتبر" }, { status: 400 });
  }

  const result = await advanceOnboardingStep(
    parsed.data.step as (typeof WIZARD_STEPS)[number]["key"],
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  await refreshOnboardingFromRequest();
  return NextResponse.json({ ok: true });
}