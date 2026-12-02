import type { WizardStepKey } from "@/lib/constants";

/** Shorter progress bar for the blended customer + admin journey. */
export const WIZARD_DISPLAY_STEPS = [
  { label: "ساخت فروشگاه", keys: ["instagram"] as WizardStepKey[] },
  {
    label: "تجربه خرید",
    keys: ["preview", "products"] as WizardStepKey[],
  },
  { label: "ثبت‌نام شما", keys: ["phone", "owner"] as WizardStepKey[] },
  { label: "پرداخت", keys: ["payment"] as WizardStepKey[] },
  { label: "فعال‌سازی", keys: ["success"] as WizardStepKey[] },
] as const;

export function displayStepIndex(current: WizardStepKey): number {
  const idx = WIZARD_DISPLAY_STEPS.findIndex((g) => g.keys.includes(current));
  return idx >= 0 ? idx : 0;
}