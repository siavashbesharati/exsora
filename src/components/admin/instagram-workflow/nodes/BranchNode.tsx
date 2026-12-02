"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { BRANCH_LABELS } from "@/lib/boxapi/workflows/graph";
import type { WfBranchData } from "@/lib/boxapi/workflows/graph";
import {
  BRANCH_IN_LABEL,
  BRANCH_OUT_FALSE,
  BRANCH_OUT_FALSE_HINT,
  BRANCH_OUT_TRUE,
  BRANCH_OUT_TRUE_HINT,
} from "../branch-path-labels";
import { BRANCH_VISUAL } from "../node-visuals";
import { WfHandleLabel } from "./WfHandleLabel";
import { WorkflowNodeChrome } from "./WorkflowNodeChrome";

const HANDLE =
  "!h-3.5 !w-3.5 !border-2 !bg-white transition-transform hover:scale-110";

export const BranchNode = memo(function BranchNode({
  data,
  selected,
}: NodeProps) {
  const d = data as WfBranchData;
  const label = BRANCH_LABELS[d.conditionType] ?? d.conditionType;
  let sub = "";
  if (d.conditionType === "text_contains" || d.conditionType === "text_not_contains") {
    sub = d.keyword ? `«${d.keyword}»` : "کلمه تنظیم نشده";
  } else if (d.conditionType === "payload_prefix") {
    sub = d.prefix || "BUY_";
  } else if (d.conditionType === "payload_exact") {
    sub = d.payload || "—";
  }

  return (
    <div className="relative">
      {/* ورودی — چپ */}
      <Handle
        type="target"
        position={Position.Left}
        id="in"
        isConnectable
        title={BRANCH_IN_LABEL}
        style={{ top: "50%" }}
        className={`${HANDLE} !border-zinc-400`}
      />
      <WfHandleLabel
        text={BRANCH_IN_LABEL}
        tone="in"
        title="ورودی زنجیره"
        style={{ top: "50%", right: "100%", marginRight: 6, transform: "translateY(-50%)" }}
      />

      <WorkflowNodeChrome visual={BRANCH_VISUAL} selected={selected} shape="branch">
        <p className="text-[10px] font-bold tracking-wide text-amber-900/80">
          {BRANCH_VISUAL.category}
        </p>
        <p className="mt-0.5 text-sm font-semibold leading-snug text-zinc-900">{label}</p>
        {sub ? (
          <p className="mt-1 truncate text-xs text-zinc-600" dir="ltr">
            {sub}
          </p>
        ) : null}
      </WorkflowNodeChrome>

      {/* درست — بالا (تک خروجی true) */}
      <Handle
        type="source"
        position={Position.Top}
        id="yes"
        isConnectable
        title={BRANCH_OUT_TRUE_HINT}
        style={{ left: "50%" }}
        className={`${HANDLE} !border-emerald-600 !bg-emerald-50`}
      />
      <WfHandleLabel
        text={BRANCH_OUT_TRUE}
        tone="true"
        title={BRANCH_OUT_TRUE_HINT}
        style={{
          left: "50%",
          top: 0,
          transform: "translate(-50%, calc(-100% - 5px))",
        }}
      />

      {/* نادرست — پایین */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        isConnectable
        title={BRANCH_OUT_FALSE_HINT}
        style={{ left: "50%" }}
        className={`${HANDLE} !border-red-500 !bg-red-50`}
      />
      <WfHandleLabel
        text={BRANCH_OUT_FALSE}
        tone="false"
        title={BRANCH_OUT_FALSE_HINT}
        style={{
          left: "50%",
          bottom: 0,
          transform: "translate(-50%, calc(100% + 5px))",
        }}
      />
    </div>
  );
});