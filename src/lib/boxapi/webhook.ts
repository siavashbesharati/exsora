import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyBoxApiSignature(
  rawBody: Uint8Array | Buffer,
  headers: Headers,
  secret: string,
  options?: { nowSec?: number; toleranceSec?: number },
): boolean {
  const signature = headers.get("x-boxapi-signature") ?? "";
  const timestamp = headers.get("x-boxapi-timestamp") ?? "";
  const tol = options?.toleranceSec ?? 300;
  const now = options?.nowSec ?? Date.now() / 1000;

  if (!secret || !signature || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(now - Number(timestamp)) > tol) return false;

  const bodyBuf = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody);
  const expected = Buffer.from(
    `sha256=${createHmac("sha256", secret)
      .update(`${timestamp}.`)
      .update(bodyBuf)
      .digest("hex")}`,
  );
  const given = Buffer.from(signature);
  if (expected.length !== given.length) return false;
  try {
    return timingSafeEqual(expected, given);
  } catch {
    return false;
  }
}

type JsonObject = Record<string, unknown>;

function obj(v: unknown): JsonObject {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as JsonObject)
    : {};
}

export type ParsedBoxEvent = {
  eventId?: string;
  eventType: string;
  accountId?: string | null;
  kind: string;
  userId?: string;
  username?: string;
  commentId?: string;
  parentId?: string;
  text?: string;
  payload?: string;
  mid?: string;
  isOwn?: boolean;
  action?: string;
  success?: boolean;
  error?: string;
  raw: unknown;
};

export function parseBoxApiEvents(
  payload: JsonObject,
  ownIgId?: string | null,
): ParsedBoxEvent[] {
  const p = obj(payload);
  const type = String(p.event_type ?? "");
  const data = obj(p.data);
  const base = {
    eventId: p.event_id as string | undefined,
    eventType: type,
    accountId: (p.account_id as string | null) ?? null,
    raw: data,
  };

  if (type.startsWith("action.")) {
    return [
      {
        ...base,
        kind: "action",
        action: type.slice(7),
        success: data.success === true,
        error: data.error as string | undefined,
        raw: data,
      },
    ];
  }

  if (type === "comments") {
    const from = obj(data.from);
    return [
      {
        ...base,
        kind: "comment",
        userId: from.id as string | undefined,
        username: from.username as string | undefined,
        commentId: data.id as string | undefined,
        parentId: data.parent_id as string | undefined,
        text: (data.text as string) || "",
        isOwn:
          "self_ig_scoped_id" in from ||
          Boolean(ownIgId && from.id === ownIgId),
        raw: data,
      },
    ];
  }

  if (type !== "messaging" && type !== "messaging_postbacks") {
    return [{ ...base, kind: "other", raw: data }];
  }

  const items = Array.isArray(data.messaging) ? data.messaging : [data];
  return items.map((item) => {
    const it = obj(item);
    const sender = obj(it.sender).id as string | undefined;
    const recipient = obj(it.recipient).id as string | undefined;
    const msg = obj(it.message);
    const postback = it.postback ? obj(it.postback) : null;
    const quick = obj(msg.quick_reply).payload as string | undefined;
    const kind = postback
      ? "postback"
      : quick
        ? "quickReply"
        : it.message
          ? "message"
          : "other";

    return {
      ...base,
      kind,
      userId: sender,
      text: (msg.text as string) || "",
      payload: (postback?.payload as string) || quick,
      mid: (postback?.mid as string) || (msg.mid as string | undefined),
      isOwn: Boolean(
        msg.is_echo ||
          (sender && (sender === recipient || sender === ownIgId)),
      ),
      raw: it,
    };
  });
}