"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { ACTION_LABELS } from "@/lib/boxapi/workflows/types";
import type { WfActionData } from "@/lib/boxapi/workflows/graph";
import { actionVisual } from "../node-visuals";
import { WorkflowNodeChrome } from "./WorkflowNodeChrome";

export const ActionNode = memo(function ActionNode({
  data,
  selected,
}: NodeProps) {
  const d = data as WfActionData;
  const label = ACTION_LABELS[d.actionType] ?? d.actionType;
  const visual = actionVisual(d.actionType);

  let preview = "";
  if (d.actionType === "send_message" || d.actionType === "private_reply") {
    preview = d.message.slice(0, 48) + (d.message.length > 48 ? "…" : "");
  } else if (d.actionType === "send_generic_template" && d.productId) {
    preview = "محصول ثابت";
  } else if (d.actionType === "follow_status") {
    preview = "بررسی فالو";
  }

  return (
    <>
      <Handle
        type="target"
        position={Position.Left}
        id="in"
        isConnectable
        className="!h-3.5 !w-3.5 !border-2 !border-zinc-400 !bg-white"
      />
      <WorkflowNodeChrome visual={visual} selected={selected} shape="action">
        <p className="text-[10px] font-bold tracking-wide text-zinc-500">
          {visual.category}
        </p>
        <p className="mt-0.5 text-sm font-semibold leading-snug text-zinc-900">
          {label}
        </p>
        {preview ? (
          <p className="mt-1 line-clamp-2 text-xs text-zinc-600">{preview}</p>
        ) : null}
      </WorkflowNodeChrome>
      <Handle
        type="source"
        position={Position.Right}
        id="next"
        isConnectable
        className={`!h-3.5 !w-3.5 !border-2 !bg-white ${visual.handleOut}`}
      />
    </>
  );
});