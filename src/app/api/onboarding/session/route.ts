import { NextResponse } from "next/server";
import { loadOnboardingState } from "@/lib/onboarding/load";

export async function GET() {
  const state = await loadOnboardingState();
  if (!state) {
    return NextResponse.json({ error: "نشست یافت نشد" }, { status: 401 });
  }
  return NextResponse.json(state);
}