import type { WizardStepKey } from "@/lib/constants";

export const STEP_PATH: Record<WizardStepKey, string> = {
  instagram: "/start",
  preview: "/start/preview",
  products: "/start/products",
  phone: "/start/phone",
  owner: "/start/owner",
  payment: "/start/payment",
  success: "/start/success",
};

export function pathForStep(step: WizardStepKey) {
  return STEP_PATH[step];
}