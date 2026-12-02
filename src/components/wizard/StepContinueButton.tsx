"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { advanceStep } from "@/lib/onboarding/client";
import type { WizardStepKey } from "@/lib/constants";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { STEP_PATH } from "@/lib/onboarding/paths";

export function StepContinueButton({
  nextStep,
  label,
}: {
  nextStep: WizardStepKey;
  label: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setError(null);
    try {
      await advanceStep(nextStep);
      router.push(STEP_PATH[nextStep]);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      {error ? <p className="mb-2 text-sm text-red-600">{error}</p> : null}
      <LoadingButton
        loading={loading}
        onClick={onClick}
        className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
      >
        {label}
      </LoadingButton>
    </div>
  );
}