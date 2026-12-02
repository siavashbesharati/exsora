"use client";

import { useEffect, useRef } from "react";

export function WorkflowNodeContextMenu({
  screenX,
  screenY,
  title,
  canRemove,
  onEdit,
  onRemove,
  onClose,
}: {
  screenX: number;
  screenY: number;
  title: string;
  canRemove: boolean;
  onEdit: () => void;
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

  const left = Math.min(screenX, window.innerWidth - 220);
  const top = Math.min(screenY, window.innerHeight - 160);

  return (
    <div
      ref={ref}
      role="menu"
      className="fixed z-[2147483100] w-52 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-xl"
      style={{ left, top }}
    >
      <p className="border-b border-zinc-100 px-3 py-2 text-[10px] font-semibold text-zinc-500">
        {title}
      </p>
      <button
        type="button"
        role="menuitem"
        className="w-full px-3 py-2 text-start text-sm text-zinc-800 hover:bg-zinc-50"
        onClick={() => {
          onEdit();
          onClose();
        }}
      >
        ویرایش / تنظیمات
      </button>
      <p className="px-3 py-1 text-[10px] text-zinc-400">
        مقادیر در ستون راست یا همین‌جا بعد از ویرایش
      </p>
      {canRemove ? (
        <button
          type="button"
          role="menuitem"
          className="w-full border-t border-zinc-100 px-3 py-2 text-start text-sm text-red-700 hover:bg-red-50"
          onClick={() => {
            onRemove();
            onClose();
          }}
        >
          حذف کارت
        </button>
      ) : null}
    </div>
  );
}