"use client";

import { useEffect, useRef } from "react";

export function WorkflowEdgeContextMenu({
  screenX,
  screenY,
  onRemove,
  onClose,
}: {
  screenX: number;
  screenY: number;
  onRemove: () => void;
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

  const left = Math.min(screenX, window.innerWidth - 200);
  const top = Math.min(screenY, window.innerHeight - 120);

  return (
    <div
      ref={ref}
      role="menu"
      className="fixed z-[2147483100] w-48 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-xl"
      style={{ left, top }}
    >
      <p className="border-b border-zinc-100 px-3 py-2 text-[10px] font-semibold text-zinc-500">
        اتصال
      </p>
      <button
        type="button"
        role="menuitem"
        className="w-full px-3 py-2 text-start text-sm text-red-700 hover:bg-red-50"
        onClick={() => {
          onRemove();
          onClose();
        }}
      >
        قطع و حذف اتصال
      </button>
    </div>
  );
}