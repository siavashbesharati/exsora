"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { TRIGGER_LABELS, type TriggerType } from "@/lib/boxapi/workflows/types";
import type { WfTriggerData } from "@/lib/boxapi/workflows/graph";
import { TRIGGER_VISUAL } from "../node-visuals";
import { WorkflowNodeChrome } from "./WorkflowNodeChrome";

export const TriggerNode = memo(function TriggerNode({
  data,
  selected,
}: NodeProps) {
  const d = data as WfTriggerData;
  const label = TRIGGER_LABELS[d.triggerType as TriggerType] ?? d.triggerType;

  let sub = "";
  if (d.triggerType.includes("keyword") && d.keyword) {
    sub = `«${d.keyword}»`;
  } else if (d.triggerType === "postback.payload" && d.payload) {
    sub = d.payload;
  } else if (d.triggerType === "postback.payload_prefix") {
    sub = d.payloadPrefix || "BUY_";
  }

  return (
    <>
      <WorkflowNodeChrome visual={TRIGGER_VISUAL} selected={selected} shape="trigger">
        <p className="text-[10px] font-bold tracking-wide text-violet-700/90">
          {TRIGGER_VISUAL.category}
        </p>
        <p className="mt-0.5 text-sm font-semibold leading-snug text-zinc-900">
          {label}
        </p>
        {sub ? (
          <p className="mt-1 truncate text-xs text-zinc-600" dir="ltr">
            {sub}
          </p>
        ) : (
          <p className="mt-1 text-[10px] text-zinc-500">
            نقطهٔ شروع زنجیره — فقط خروجی راست
          </p>
        )}
      </WorkflowNodeChrome>
      <Handle
        type="source"
        position={Position.Right}
        id="next"
        isConnectable
        className={`!h-3.5 !w-3.5 !border-2 !bg-white ${TRIGGER_VISUAL.handleOut}`}
      />
    </>
  );
});