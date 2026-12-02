import { WizardShell } from "@/components/wizard/WizardShell";
import { loadOnboardingState } from "@/lib/onboarding/load";
import type { WizardStepKey } from "@/lib/constants";

export const instant = false;

export default async function StartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const state = await loadOnboardingState();
  const step = (state?.session.currentStep ?? "instagram") as WizardStepKey;

  return (
    <WizardShell
      currentStep={step}
      showProgress
      resumeUntil={state?.session.expiresAt ?? null}
    >
      {children}
    </WizardShell>
  );
}