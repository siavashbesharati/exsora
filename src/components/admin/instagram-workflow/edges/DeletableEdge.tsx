"use client";

import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";

export const DeletableEdge = memo(function DeletableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  selected,
  markerEnd,
  style,
}: EdgeProps) {
  const { setEdges } = useReactFlow();
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const removeEdge = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEdges((eds) => eds.filter((e) => e.id !== id));
  };

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        interactionWidth={28}
        style={{
          ...style,
          strokeWidth: selected ? 2.5 : 2,
          stroke: selected ? "#e11d48" : "#a1a1aa",
        }}
      />
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan"
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: "all",
          }}
        >
          <button
            type="button"
            title="حذف اتصال"
            aria-label="حذف اتصال"
            onClick={removeEdge}
            onPointerDown={(e) => e.stopPropagation()}
            className={`flex h-7 w-7 items-center justify-center rounded-full border border-zinc-300 bg-white text-sm font-bold text-zinc-600 shadow-md transition hover:border-red-400 hover:bg-red-50 hover:text-red-700 ${
              selected ? "opacity-100 ring-2 ring-rose-200" : "opacity-70"
            }`}
          >
            ×
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
});