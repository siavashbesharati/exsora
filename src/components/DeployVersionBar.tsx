"use client";

import { APP_DEPLOY_VERSION } from "@/lib/app-deploy-version";

export function DeployVersionBar({
  className = "",
  zClassName = "z-[60]",
}: {
  className?: string;
  /** Higher z when rendered over fullscreen workflow. */
  zClassName?: string;
}) {
  return (
    <footer
      className={`flex h-5 shrink-0 items-center justify-center border-t border-zinc-200 bg-zinc-50/95 px-2 backdrop-blur-[2px] ${zClassName} ${className}`}
      aria-label="نسخهٔ استقرار"
    >
      <span
        className="font-mono text-[10px] leading-none tracking-tight text-zinc-500"
        dir="ltr"
      >
        version={APP_DEPLOY_VERSION}
      </span>
    </footer>
  );
}