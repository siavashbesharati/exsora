"use client";

import { memo, useEffect, useRef } from "react";
import type { Node } from "@xyflow/react";
import { nodeTitle } from "@/lib/boxapi/workflows/graph";
import { visualForNode } from "./node-visuals";
import { WorkflowNodeInspector } from "./WorkflowNodeInspector";
import { WorkflowNodeTypeField } from "./WorkflowNodeTypeField";

export const WorkflowNodeSettingsPopup = memo(function WorkflowNodeSettingsPopup({
  node,
  onPatch,
  onRemove,
  onClose,
}: {
  node: Node;
  onPatch: (patch: Record<string, unknown>) => void;
  onRemove?: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const visual = visualForNode(node);
  const title = nodeTitle(node);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleRemove = onRemove
    ? () => {
        onRemove();
        onClose();
      }
    : undefined;

  return (
    <div
      className="fixed inset-0 z-[2147483050] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="تنظیمات کارت"
    >
      <button
        type="button"
        className="absolute inset-0 bg-zinc-900/40 backdrop-blur-[1px]"
        aria-label="بستن"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className={`relative z-[1] flex max-h-[min(85vh,640px)] w-full max-w-md flex-col overflow-hidden rounded-2xl border-2 shadow-2xl ${visual.surface} ${visual.border}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className={`h-1.5 shrink-0 ${visual.stripe}`} aria-hidden />
        <header className="flex shrink-0 items-start gap-3 border-b border-black/5 px-4 py-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg shadow-sm ${visual.badge} ${visual.badgeText}`}
          >
            {visual.icon}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-wide text-zinc-600">
              {visual.category}
            </p>
            <h2 className="mt-0.5 truncate text-base font-bold text-zinc-900">
              {title}
            </h2>
            <div className="mt-2">
              <WorkflowNodeTypeField node={node} onPatch={onPatch} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white/80 text-lg text-zinc-600 hover:bg-white"
            aria-label="بستن"
          >
            ×
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto bg-white/55 p-4">
          <WorkflowNodeInspector
            node={node}
            onPatch={onPatch}
            onRemove={handleRemove}
            embedInModal
          />
        </div>
        <footer className="shrink-0 border-t border-black/5 bg-white/70 px-4 py-2.5">
          <button
            type="button"
            onClick={onClose}
            className={`w-full rounded-lg px-3 py-2 text-sm font-medium text-white shadow-sm ${visual.badge} hover:brightness-95`}
          >
            بستن
          </button>
        </footer>
      </div>
    </div>
  );
});