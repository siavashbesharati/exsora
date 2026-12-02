import { BrandLogo } from "@/components/brand/BrandLogo";
import { WizardProgress } from "@/components/wizard/WizardProgress";
import type { WizardStepKey } from "@/lib/constants";

export function WizardShell({
  currentStep,
  children,
  showProgress = true,
  resumeUntil,
}: {
  currentStep: WizardStepKey;
  children: React.ReactNode;
  showProgress?: boolean;
  resumeUntil?: string | null;
}) {
  return (
    <div className="min-h-dvh bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <BrandLogo href="/" priority />
          <span className="text-xs text-zinc-500">راه‌اندازی فروشگاه</span>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8">
        {resumeUntil ? (
          <p className="mb-4 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600">
            پیش‌نویس فروشگاه تا{" "}
            {new Date(resumeUntil).toLocaleDateString("fa-IR")} ذخیره می‌ماند —
            با همین مرورگر از آخرین مرحله ادامه دهید.
          </p>
        ) : null}
        {showProgress ? <WizardProgress currentStep={currentStep} /> : null}
        {children}
      </main>
    </div>
  );
}