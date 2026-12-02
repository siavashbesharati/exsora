import type { boxapiWebhookEvents } from "@/db/schema";
import { parseBoxApiEvents, type ParsedBoxEvent } from "@/lib/boxapi/webhook";

export type TimelineEntry = {
  webhookRowId: string;
  eventId: string;
  eventType: string;
  kind: string;
  kindLabel: string;
  summary: string;
  username?: string;
  userId?: string;
  text?: string;
  payload?: string;
  commentId?: string;
  isOwn?: boolean;
  actionSuccess?: boolean;
  actionError?: string;
  processStatus: string;
  createdAt: string;
};

const KIND_LABEL: Record<string, string> = {
  comment: "کامنت",
  message: "دایرکت",
  postback: "دکمه (پست‌بک)",
  quickReply: "پاسخ سریع",
  action: "نتیجه اقدام",
  other: "سایر",
};

function summaryFor(p: ParsedBoxEvent): string {
  if (p.kind === "comment") {
    const who = p.username ? `@${p.username}` : p.userId ?? "کاربر";
    const snippet = (p.text ?? "").slice(0, 120);
    return `${who}: ${snippet}`;
  }
  if (p.kind === "message") {
    const snippet = (p.text ?? "").slice(0, 120);
    return p.isOwn ? `شما: ${snippet}` : `مشتری: ${snippet}`;
  }
  if (p.kind === "postback" || p.kind === "quickReply") {
    return `payload=${p.payload ?? "—"}`;
  }
  if (p.kind === "action") {
    const ok = p.success ? "موفق" : "ناموفق";
    return `${p.action ?? "action"} · ${ok}${p.error ? ` — ${p.error}` : ""}`;
  }
  return p.eventType;
}

type WebhookRow = Pick<
  typeof boxapiWebhookEvents.$inferSelect,
  | "id"
  | "eventId"
  | "eventType"
  | "payload"
  | "processStatus"
  | "createdAt"
>;

export function timelineEntriesFromWebhookRow(
  row: WebhookRow,
  ownIgId?: string | null,
): TimelineEntry[] {
  const payload = row.payload as Record<string, unknown>;
  const parsed = parseBoxApiEvents(payload, ownIgId);
  const createdAt = row.createdAt.toISOString();

  return parsed.map((p) => ({
    webhookRowId: row.id,
    eventId: row.eventId,
    eventType: row.eventType,
    kind: p.kind,
    kindLabel: KIND_LABEL[p.kind] ?? p.kind,
    summary: summaryFor(p),
    username: p.username,
    userId: p.userId,
    text: p.text,
    payload: p.payload,
    commentId: p.commentId,
    isOwn: p.isOwn,
    actionSuccess: p.kind === "action" ? p.success : undefined,
    actionError: p.error,
    processStatus: row.processStatus,
    createdAt,
  }));
}

export function filterTimelineEntries(
  entries: TimelineEntry[],
  options: {
    kind?: string | null;
    from?: Date | null;
    to?: Date | null;
    hideOwn?: boolean;
  },
): TimelineEntry[] {
  return entries.filter((e) => {
    if (options.kind && options.kind !== "all") {
      if (options.kind === "postback") {
        if (e.kind !== "postback" && e.kind !== "quickReply") return false;
      } else if (e.kind !== options.kind) {
        return false;
      }
    }
    const t = new Date(e.createdAt).getTime();
    if (options.from && t < options.from.getTime()) return false;
    if (options.to && t > options.to.getTime()) return false;
    if (options.hideOwn && e.isOwn) return false;
    return true;
  });
}