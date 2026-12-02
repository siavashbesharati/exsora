import { redirect } from "next/navigation";
import { loadOnboardingState, stepIndex } from "@/lib/onboarding/load";
import { pathForStep, STEP_PATH } from "@/lib/onboarding/paths";
import type { WizardStepKey } from "@/lib/constants";

export async function requireOnboardingAtStep(pageStep: WizardStepKey) {
  const state = await loadOnboardingState();
  if (!state) {
    redirect(STEP_PATH.instagram);
  }
  const currentIdx = stepIndex(state.session.currentStep);
  const pageIdx = stepIndex(pageStep);
  if (pageIdx > currentIdx) {
    redirect(pathForStep(state.session.currentStep));
  }
  return state;
}

export async function redirectIfOnboardingInProgress() {
  const state = await loadOnboardingState();
  if (state) {
    redirect(pathForStep(state.session.currentStep));
  }
  return state;
}