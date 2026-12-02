import { Suspense } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { PlatformLoginForm } from "@/components/platform/PlatformLoginForm";

export default function PlatformLoginPage() {
  return (
    <div className="min-h-dvh bg-zinc-50 px-4 py-16">
      <div className="mx-auto mb-10 flex max-w-sm justify-center">
        <BrandLogo href="https://exsora.ir" />
      </div>
      <Suspense>
        <PlatformLoginForm />
      </Suspense>
    </div>
  );
}