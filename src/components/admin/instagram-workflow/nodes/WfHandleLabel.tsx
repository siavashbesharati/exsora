"use client";

import type { CSSProperties } from "react";

/** برچسب کوچک کنار هندل کارت شرطی */
export function WfHandleLabel({
  text,
  tone,
  style,
  title,
}: {
  text: string;
  tone: "in" | "true" | "false";
  style?: CSSProperties;
  title?: string;
}) {
  const color =
    tone === "true"
      ? "text-emerald-800"
      : tone === "false"
        ? "text-red-800"
        : "text-zinc-600";
  return (
    <span
      title={title}
      className={`pointer-events-none nodrag nopan absolute z-10 whitespace-nowrap text-[8px] font-bold leading-none ${color}`}
      style={style}
    >
      {text}
    </span>
  );
}