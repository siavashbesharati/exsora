import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { igFollowStatusLogs } from "@/db/schema";
import type { ParsedBoxEvent } from "@/lib/boxapi/webhook";
import type { WorkflowAction } from "@/lib/boxapi/workflows/types";

export type BranchCondition =
  | { type: "has_matched_products" }
  | { type: "text_contains"; keyword: string }
  | { type: "text_not_contains"; keyword: string }
  | { type: "payload_prefix"; prefix: string }
  | { type: "payload_exact"; payload: string }
  | { type: "is_following" }
  | { type: "not_following" }
  | { type: "is_postback" }
  | { type: "is_dm" }
  | { type: "is_comment" };

export type FlowActionNode = {
  kind: "action";
  action: WorkflowAction;
  next: string | null;
};

export type FlowBranchNode = {
  kind: "branch";
  condition: BranchCondition;
  yes: string | null;
  no: string | null;
};

export type FlowProgram = {
  v: 1;
  entry: string | null;
  nodes: Record<string, FlowActionNode | FlowBranchNode>;
};

function norm(s: string) {
  return s.trim().toLowerCase();
}

function parseFollowing(raw: unknown): boolean | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const data = r.result ?? r;
  const inner =
    data && typeof data === "object" ? (data as Record<string, unknown>) : r;
  if (inner.is_user_follow_business === true) return true;
  if (inner.followed_by === true) return true;
  if (inner.is_following === true) return true;
  if (inner.is_user_follow_business === false) return false;
  if (inner.followed_by === false) return false;
  return null;
}

async function followingFromLogs(
  tenantId: string,
  userId: string,
): Promise<boolean | null> {
  if (!userId) return null;
  const [row] = await db
    .select({ raw: igFollowStatusLogs.raw })
    .from(igFollowStatusLogs)
    .where(
      and(
        eq(igFollowStatusLogs.tenantId, tenantId),
        eq(igFollowStatusLogs.instagramUserId, userId),
        eq(igFollowStatusLogs.phase, "result_ok"),
      ),
    )
    .orderBy(desc(igFollowStatusLogs.createdAt))
    .limit(1);
  if (!row?.raw) return null;
  return parseFollowing(row.raw);
}

type EvalCtx = {
  tenantId: string;
  ev: ParsedBoxEvent;
  matchedProducts?: unknown[];
};

export async function evaluateBranchCondition(
  condition: BranchCondition,
  ctx: EvalCtx,
): Promise<boolean> {
  const text = norm(ctx.ev.text ?? "");
  const payload = (ctx.ev.payload ?? "").trim();

  switch (condition.type) {
    case "has_matched_products":
      return (ctx.matchedProducts?.length ?? 0) > 0;
    case "text_contains": {
      const kw = norm(condition.keyword);
      return kw.length > 0 && text.includes(kw);
    }
    case "text_not_contains": {
      const kw = norm(condition.keyword);
      return kw.length === 0 || !text.includes(kw);
    }
    case "payload_prefix": {
      const p = condition.prefix.trim();
      return p.length > 0 && payload.startsWith(p);
    }
    case "payload_exact":
      return payload === condition.payload.trim();
    case "is_postback":
      return ctx.ev.kind === "postback" || ctx.ev.kind === "quickReply";
    case "is_dm":
      return ctx.ev.kind === "message" && !ctx.ev.isOwn;
    case "is_comment":
      return ctx.ev.kind === "comment" && !ctx.ev.parentId && !ctx.ev.isOwn;
    case "is_following": {
      const v = await followingFromLogs(ctx.tenantId, ctx.ev.userId ?? "");
      return v === true;
    }
    case "not_following": {
      const v = await followingFromLogs(ctx.tenantId, ctx.ev.userId ?? "");
      return v === false || v === null;
    }
    default:
      return false;
  }
}

export type FlowRunCtx = EvalCtx & {
  runAction: (action: WorkflowAction) => Promise<string | null>;
};

export async function runFlowProgram(
  program: FlowProgram,
  ctx: FlowRunCtx,
): Promise<{ actionIds: string[]; executed: boolean; lastError: string | null }> {
  const actionIds: string[] = [];
  let executed = false;
  let lastError: string | null = null;
  let cursor: string | null = program.entry;
  const visited = new Set<string>();

  while (cursor) {
    if (visited.has(cursor)) {
      lastError = "flow_loop";
      break;
    }
    visited.add(cursor);

    const node = program.nodes[cursor];
    if (!node) break;

    if (node.kind === "branch") {
      try {
        const ok = await evaluateBranchCondition(node.condition, ctx);
        cursor = ok ? node.yes : node.no;
      } catch (e) {
        lastError = e instanceof Error ? e.message : "branch failed";
        break;
      }
      continue;
    }

    try {
      const id = await ctx.runAction(node.action);
      if (id) {
        actionIds.push(id);
        executed = true;
      }
      cursor = node.next;
    } catch (e) {
      lastError = e instanceof Error ? e.message : "action failed";
      break;
    }
  }

  return { actionIds, executed, lastError };
}