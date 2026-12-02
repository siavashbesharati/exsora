import type { Connection, Edge, Node } from "@xyflow/react";

const TRIGGER_NODE_ID = "wf-trigger";

export const WF_EDGE_TYPE = "wfDeletable";

export function normalizeConnection(c: Connection): Connection {
  return {
    ...c,
    sourceHandle: c.sourceHandle ?? "next",
    targetHandle: c.targetHandle ?? "in",
  };
}

/** توضیح فارسی برای زمانی که اتصال مجاز نیست (برای راهنمای UI). */
export function connectionRejectReason(
  c: Connection,
  nodes: Node[],
  edges: Edge[],
): string | null {
  if (connectionAllowed(c, nodes, edges)) return null;

  const norm = normalizeConnection(c);
  if (!norm.source || !norm.target) {
    return "مبدا یا مقصد اتصال مشخص نیست.";
  }
  if (norm.source === norm.target) {
    return "نمی‌توانید یک کارت را به خودش وصل کنید.";
  }
  if (norm.target === TRIGGER_NODE_ID) {
    return "به کارت «شروع» نمی‌توان سیم ورودی داد؛ فقط از نقطه خروجی آن به جلو بکشید.";
  }

  const targetType = nodes.find((n) => n.id === norm.target)?.type;
  const sourceType = nodes.find((n) => n.id === norm.source)?.type;
  const sourceTitle = sourceType === "wfTrigger" ? "شروع" : sourceType === "wfBranch" ? "شاخه" : "اقدام";
  const targetTitle = targetType === "wfBranch" ? "شاخه" : targetType === "wfTrigger" ? "شروع" : "اقدام";

  const ins = edges.filter(
    (e) =>
      e.target === norm.target &&
      (e.targetHandle ?? "in") === norm.targetHandle,
  );
  if (ins.length >= 1) {
    return `کارت مقصد (${targetTitle}) قبلاً یک ورودی دارد؛ هر کارت فقط یک سیم به نقطه ورودی (چپ) می‌گیرد. اول اتصال قبلی را حذف کنید.`;
  }

  const handle = norm.sourceHandle ?? "next";

  if (sourceType === "wfBranch") {
    if (handle !== "yes" && handle !== "no") {
      return "از کارت شرطی فقط از «درست» (بالا) یا «نادرست» (پایین) بکشید؛ ورودی از چپ است.";
    }
    const same = edges.filter(
      (e) =>
        e.source === norm.source &&
        (e.sourceHandle ?? "") === handle,
    );
    if (same.length >= 1 && same.some((e) => e.target === norm.target)) {
      const label = handle === "yes" ? "درست" : "نادرست";
      return `خروجی «${label}» از قبل به همین کارت وصل است.`;
    }
  }

  if (sourceType === "wfTrigger" || sourceType === "wfAction") {
    if (handle !== "next") {
      return `از کارت ${sourceTitle} فقط از نقطه خروجی (سمت راست) بکشید.`;
    }
    const outs = edges.filter(
      (e) =>
        e.source === norm.source &&
        (e.sourceHandle ?? "next") === "next",
    );
    if (outs.length >= 1 && outs.some((e) => e.target === norm.target)) {
      return "این دو کارت از قبل به هم وصل هستند.";
    }
    if (targetType === "wfTrigger") {
      return "چیزی را نمی‌توان به کارت شروع وصل کرد.";
    }
  }

  return "این نوع اتصال پشتیبانی نمی‌شود؛ ورودی چپ، درست بالا، نادرست پایین.";
}

export function connectionAllowed(
  c: Connection,
  nodes: Node[],
  edges: Edge[],
): boolean {
  const norm = normalizeConnection(c);
  if (!norm.source || !norm.target || norm.source === norm.target) return false;
  if (norm.target === TRIGGER_NODE_ID) return false;

  const targetType = nodes.find((n) => n.id === norm.target)?.type;
  const sourceType = nodes.find((n) => n.id === norm.source)?.type;

  const ins = edges.filter(
    (e) =>
      e.target === norm.target &&
      (e.targetHandle ?? "in") === norm.targetHandle,
  );
  if (ins.length >= 1) return false;

  const handle = norm.sourceHandle ?? "next";
  if (sourceType === "wfBranch") {
    if (handle !== "yes" && handle !== "no") return false;
    const same = edges.filter(
      (e) =>
        e.source === norm.source &&
        (e.sourceHandle ?? "") === handle,
    );
    if (same.length === 0) return true;
    return !same.some((e) => e.target === norm.target);
  }

  if (sourceType === "wfTrigger" || sourceType === "wfAction") {
    if (handle !== "next") return false;
    const outs = edges.filter(
      (e) =>
        e.source === norm.source &&
        (e.sourceHandle ?? "next") === "next",
    );
    if (outs.length >= 1 && outs.some((e) => e.target === norm.target)) {
      return false;
    }
    if (targetType === "wfTrigger") return false;
    return true;
  }

  return false;
}

export function wfEdgeFromConnection(c: Connection): Edge {
  const norm = normalizeConnection(c);
  return {
    id: `e-${norm.source}-${norm.sourceHandle}-${norm.target}`,
    source: norm.source,
    target: norm.target,
    sourceHandle: norm.sourceHandle,
    targetHandle: norm.targetHandle,
    type: WF_EDGE_TYPE,
    animated: false,
  };
}