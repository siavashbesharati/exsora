"use client";

import type { ReactNode } from "react";
import type { CardVisual } from "../node-visuals";

/** Shared n8n-style chrome: color stripe + icon badge + shape variant. */
export function WorkflowNodeChrome({
  visual,
  selected,
  shape,
  children,
  footer,
}: {
  visual: CardVisual;
  selected?: boolean;
  shape: "trigger" | "branch" | "action";
  children: ReactNode;
  footer?: ReactNode;
}) {
  const shapeClass =
    shape === "trigger"
      ? "rounded-2xl"
      : shape === "branch"
        ? "rounded-xl border-dashed"
        : "rounded-xl";

  return (
    <div
      className={`relative min-w-[210px] max-w-[268px] border-2 pt-2 ps-2 pe-3 pb-2.5 shadow-sm ${shapeClass} ${visual.surface} ${
        selected
          ? `${visual.borderSelected} ring-2 ${visual.ring}`
          : visual.border
      }`}
    >
      <div
        className={`absolute inset-y-2 start-0 w-1 rounded-full ${visual.stripe}`}
        aria-hidden
      />
      <div className="flex items-start gap-2.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base shadow-sm ${visual.badge} ${visual.badgeText}`}
          title={visual.category}
          aria-hidden
        >
          {visual.icon}
        </div>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {footer ? <div className="mt-2 pe-0.5">{footer}</div> : null}
    </div>
  );
}