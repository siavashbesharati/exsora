import type { ParsedBoxEvent } from "@/lib/boxapi/webhook";
import type { TriggerType } from "@/lib/boxapi/workflows/types";

type TriggerConfig = {
  keyword?: string;
  payload?: string;
  payloadPrefix?: string;
  match?: "contains" | "exact" | "prefix";
};

function norm(s: string) {
  return s.trim().toLowerCase();
}

export function workflowTriggerMatches(
  triggerType: TriggerType,
  config: TriggerConfig,
  ev: ParsedBoxEvent,
): boolean {
  const matchMode = config.match ?? "contains";

  if (triggerType === "comment.any") {
    return ev.kind === "comment" && !ev.parentId && !ev.isOwn;
  }

  if (triggerType === "comment.keyword") {
    if (ev.kind !== "comment" || ev.parentId || ev.isOwn) return false;
    const kw = config.keyword?.trim();
    if (!kw) return false;
    const text = norm(ev.text ?? "");
    const needle = norm(kw);
    return matchMode === "exact"
      ? text === needle
      : text.includes(needle);
  }

  if (triggerType === "dm.keyword") {
    if (ev.kind !== "message" || ev.isOwn) return false;
    const kw = config.keyword?.trim();
    if (!kw) return false;
    const text = norm(ev.text ?? "");
    const needle = norm(kw);
    return matchMode === "exact"
      ? text === needle
      : text.includes(needle);
  }

  if (triggerType === "postback.payload") {
    if (ev.kind !== "postback" && ev.kind !== "quickReply") return false;
    const want = config.payload?.trim();
    if (!want) return false;
    const got = (ev.payload ?? "").trim();
    return matchMode === "exact" ? got === want : got.includes(want);
  }

  if (triggerType === "postback.payload_prefix") {
    if (ev.kind !== "postback" && ev.kind !== "quickReply") return false;
    const prefix = config.payloadPrefix?.trim() || "BUY_";
    return (ev.payload ?? "").trim().startsWith(prefix);
  }

  return false;
}