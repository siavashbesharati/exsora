"use client";

import { useEffect, useRef } from "react";
import { ACTION_LABELS, type WorkflowAction } from "@/lib/boxapi/workflows/types";
import { BRANCH_OUT_FALSE, BRANCH_OUT_TRUE } from "./branch-path-labels";
import { ACTION_VISUALS, BRANCH_VISUAL } from "./node-visuals";

export type CanvasAddMenuPick =
  | { kind: "branch" }
  | { kind: "action"; actionType: WorkflowAction["type"] };

export function WorkflowCanvasAddMenu({
  screenX,
  screenY,
  onPick,
  onClose,
}: {
  screenX: number;
  screenY: number;
  onPick: (pick: CanvasAddMenuPick) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      if (ref.current && !ref.current.contains(e.target as HTMLElement)) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown, true);
    };
  }, [onClose]);

  const actions = Object.keys(ACTION_LABELS) as WorkflowAction["type"][];
  const maxH = Math.min(420, window.innerHeight - screenY - 24);
  const left = Math.min(screenX, window.innerWidth - 288);
  const top = Math.min(screenY, window.innerHeight - maxH - 16);

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label="افزودن کارت"
      className="fixed z-[2147483100] w-72 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl"
      style={{ left, top, maxHeight: maxH }}
    >
      <p className="border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
        نوع کارت را انتخاب کنید
      </p>
      <ul className="max-h-[min(380px,60vh)] overflow-y-auto p-2">
        <li>
          <button
            type="button"
            className="flex w-full items-start gap-2.5 rounded-lg border border-amber-300 border-dashed bg-amber-50 px-3 py-2.5 text-start text-xs text-amber-950 hover:bg-amber-100"
            onClick={() => onPick({ kind: "branch" })}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm ${BRANCH_VISUAL.badge} ${BRANCH_VISUAL.badgeText}`}
            >
              {BRANCH_VISUAL.icon}
            </span>
            <span className="min-w-0">
              شرطی
              <span className="mt-0.5 block text-[10px] font-normal text-amber-800/80">
                ورودی چپ · {BRANCH_OUT_TRUE} بالا · {BRANCH_OUT_FALSE} پایین
              </span>
            </span>
          </button>
        </li>
        <li className="my-2 border-t border-zinc-100 pt-2">
          <p className="mb-1 px-1 text-[10px] font-semibold text-zinc-400">
            اقدام‌ها
          </p>
        </li>
        {actions.map((t) => {
          const v = ACTION_VISUALS[t];
          return (
            <li key={t} className="mb-1">
              <button
                type="button"
                className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-start text-xs text-zinc-900 hover:brightness-[0.98] ${v.border} ${v.surface}`}
                onClick={() => onPick({ kind: "action", actionType: t })}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm ${v.badge} ${v.badgeText}`}
                >
                  {v.icon}
                </span>
                <span className="min-w-0 leading-snug">{ACTION_LABELS[t]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}