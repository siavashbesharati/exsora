import type { Node } from "@xyflow/react";
import type { WorkflowAction } from "@/lib/boxapi/workflows/types";
import type { WfActionData } from "@/lib/boxapi/workflows/graph";

export type CardVisual = {
  icon: string;
  category: string;
  stripe: string;
  surface: string;
  border: string;
  borderSelected: string;
  ring: string;
  badge: string;
  badgeText: string;
  handleOut: string;
  minimap: string;
};

export const TRIGGER_VISUAL: CardVisual = {
  icon: "⚡",
  category: "شروع",
  stripe: "bg-violet-600",
  surface: "bg-gradient-to-br from-violet-50 via-white to-fuchsia-50/40",
  border: "border-violet-300",
  borderSelected: "border-violet-600",
  ring: "ring-violet-200",
  badge: "bg-violet-600",
  badgeText: "text-white",
  handleOut: "!border-violet-600",
  minimap: "#7c3aed",
};

export const BRANCH_VISUAL: CardVisual = {
  icon: "⑂",
  category: "شرطی",
  stripe: "bg-amber-500",
  surface: "bg-gradient-to-b from-amber-50 to-orange-50/60",
  border: "border-amber-400",
  borderSelected: "border-amber-700",
  ring: "ring-amber-200",
  badge: "bg-amber-600",
  badgeText: "text-white",
  handleOut: "!border-amber-600",
  minimap: "#d97706",
};

export const ACTION_VISUALS: Record<WorkflowAction["type"], CardVisual> = {
  send_message: {
    icon: "✉",
    category: "پیام",
    stripe: "bg-sky-600",
    surface: "bg-gradient-to-br from-sky-50 to-white",
    border: "border-sky-200",
    borderSelected: "border-sky-600",
    ring: "ring-sky-100",
    badge: "bg-sky-600",
    badgeText: "text-white",
    handleOut: "!border-sky-600",
    minimap: "#0284c7",
  },
  private_reply: {
    icon: "💬",
    category: "کامنت",
    stripe: "bg-rose-500",
    surface: "bg-gradient-to-br from-rose-50 to-white",
    border: "border-rose-200",
    borderSelected: "border-rose-600",
    ring: "ring-rose-100",
    badge: "bg-rose-500",
    badgeText: "text-white",
    handleOut: "!border-rose-500",
    minimap: "#e11d48",
  },
  send_generic_template: {
    icon: "🛍",
    category: "محصول",
    stripe: "bg-emerald-600",
    surface: "bg-gradient-to-br from-emerald-50 to-white",
    border: "border-emerald-200",
    borderSelected: "border-emerald-700",
    ring: "ring-emerald-100",
    badge: "bg-emerald-600",
    badgeText: "text-white",
    handleOut: "!border-emerald-600",
    minimap: "#059669",
  },
  send_matched_products: {
    icon: "🔎",
    category: "تطبیق",
    stripe: "bg-teal-600",
    surface: "bg-gradient-to-br from-teal-50 to-white",
    border: "border-teal-200",
    borderSelected: "border-teal-700",
    ring: "ring-teal-100",
    badge: "bg-teal-600",
    badgeText: "text-white",
    handleOut: "!border-teal-600",
    minimap: "#0d9488",
  },
  send_checkout_link: {
    icon: "🔗",
    category: "خرید",
    stripe: "bg-orange-500",
    surface: "bg-gradient-to-br from-orange-50 to-white",
    border: "border-orange-200",
    borderSelected: "border-orange-600",
    ring: "ring-orange-100",
    badge: "bg-orange-500",
    badgeText: "text-white",
    handleOut: "!border-orange-500",
    minimap: "#ea580c",
  },
  follow_status: {
    icon: "👤",
    category: "فالو",
    stripe: "bg-indigo-600",
    surface: "bg-gradient-to-br from-indigo-50 to-white",
    border: "border-indigo-200",
    borderSelected: "border-indigo-700",
    ring: "ring-indigo-100",
    badge: "bg-indigo-600",
    badgeText: "text-white",
    handleOut: "!border-indigo-600",
    minimap: "#4f46e5",
  },
};

export function actionVisual(type: WorkflowAction["type"]): CardVisual {
  return ACTION_VISUALS[type] ?? ACTION_VISUALS.send_message;
}

export function visualForNode(node: Node): CardVisual {
  if (node.type === "wfTrigger") return TRIGGER_VISUAL;
  if (node.type === "wfBranch") return BRANCH_VISUAL;
  if (node.type === "wfAction") {
    return actionVisual((node.data as WfActionData).actionType);
  }
  return ACTION_VISUALS.send_message;
}

export function minimapColorForNode(
  type: string | undefined,
  data: Record<string, unknown> | undefined,
): string {
  if (type === "wfTrigger") return TRIGGER_VISUAL.minimap;
  if (type === "wfBranch") return BRANCH_VISUAL.minimap;
  if (type === "wfAction") {
    const t = data?.actionType as WorkflowAction["type"] | undefined;
    return t ? actionVisual(t).minimap : "#e11d48";
  }
  return "#a1a1aa";
}