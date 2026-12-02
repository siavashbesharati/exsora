"use client";

import type { WizardStepKey } from "@/lib/constants";

export async function advanceStep(step: WizardStepKey) {
  const res = await fetch("/api/onboarding/step", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ step }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "خطا");
  return data;
}