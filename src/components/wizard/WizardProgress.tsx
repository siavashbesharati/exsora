import type { WizardStepKey } from "@/lib/constants";
import {
  WIZARD_DISPLAY_STEPS,
  displayStepIndex,
} from "@/lib/onboarding/wizard-display";

export function WizardProgress({ currentStep }: { currentStep: WizardStepKey }) {
  const idx = displayStepIndex(currentStep);

  return (
    <nav aria-label="پیشرفت راه‌اندازی" className="mb-8 w-full">
      <ol className="flex flex-wrap justify-between gap-2 text-xs sm:text-sm">
        {WIZARD_DISPLAY_STEPS.map((step, i) => {
          const done = i < idx;
          const current = i === idx;
          return (
            <li
              key={step.label}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 ${
                current
                  ? "font-semibold text-rose-600"
                  : done
                    ? "text-emerald-700"
                    : "text-zinc-400"
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-center leading-none ${
                  current
                    ? "border-rose-600 bg-rose-50"
                    : done
                      ? "border-emerald-600 bg-emerald-50"
                      : "border-zinc-200"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className="hidden text-center sm:block">{step.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}