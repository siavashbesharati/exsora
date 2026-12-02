"use client";

import type { Node } from "@xyflow/react";
import {
  ACTION_LABELS,
  TRIGGER_LABELS,
  TRIGGER_TYPES,
  type WorkflowAction,
} from "@/lib/boxapi/workflows/types";
import {
  BRANCH_CONDITION_TYPES,
  BRANCH_LABELS,
  defaultActionData,
  type WfActionData,
  type WfBranchData,
  type WfTriggerData,
} from "@/lib/boxapi/workflows/graph";

const ACTION_TYPES = Object.keys(ACTION_LABELS) as WorkflowAction["type"][];

export function WorkflowNodeTypeField({
  node,
  onPatch,
  className = "",
}: {
  node: Node;
  onPatch: (patch: Record<string, unknown>) => void;
  className?: string;
}) {
  if (node.type === "wfTrigger") {
    const d = node.data as WfTriggerData;
    return (
      <label className={`block text-sm ${className}`}>
        <span className="text-xs font-semibold text-zinc-600">نوع تریگر</span>
        <select
          className="mt-1 w-full rounded-lg border border-zinc-300/80 bg-white/90 px-2 py-2 text-sm font-medium"
          value={d.triggerType}
          onChange={(e) => onPatch({ triggerType: e.target.value })}
        >
          {TRIGGER_TYPES.map((t) => (
            <option key={t} value={t}>
              {TRIGGER_LABELS[t]}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (node.type === "wfAction") {
    const d = node.data as WfActionData;
    return (
      <label className={`block text-sm ${className}`}>
        <span className="text-xs font-semibold text-zinc-600">نوع اقدام</span>
        <select
          className="mt-1 w-full rounded-lg border border-zinc-300/80 bg-white/90 px-2 py-2 text-sm font-medium"
          value={d.actionType}
          onChange={(e) => {
            const next = e.target.value as WorkflowAction["type"];
            onPatch({ ...defaultActionData(next), actionType: next });
          }}
        >
          {ACTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {ACTION_LABELS[t]}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (node.type === "wfBranch") {
    const d = node.data as WfBranchData;
    return (
      <label className={`block text-sm ${className}`}>
        <span className="text-xs font-semibold text-zinc-600">نوع شرط</span>
        <select
          className="mt-1 w-full rounded-lg border border-zinc-300/80 bg-white/90 px-2 py-2 text-sm font-medium"
          value={d.conditionType}
          onChange={(e) => onPatch({ conditionType: e.target.value })}
        >
          {BRANCH_CONDITION_TYPES.map((t) => (
            <option key={t} value={t}>
              {BRANCH_LABELS[t]}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return null;
}