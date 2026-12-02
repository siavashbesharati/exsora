import type { Edge, Node } from "@xyflow/react";
import type { BranchCondition, FlowProgram } from "./flow";
import { WF_EDGE_TYPE } from "./connection";
import { ACTION_LABELS, TRIGGER_LABELS, type TriggerType } from "./types";
import type { WorkflowAction, WorkflowBody } from "./types";

export const BRANCH_CONDITION_TYPES = [
  "has_matched_products",
  "text_contains",
  "text_not_contains",
  "payload_prefix",
  "payload_exact",
  "is_following",
  "not_following",
  "is_postback",
  "is_dm",
  "is_comment",
] as const;

export type BranchConditionType = (typeof BRANCH_CONDITION_TYPES)[number];

export const BRANCH_LABELS: Record<BranchConditionType, string> = {
  has_matched_products: "محصول منطبق دارد",
  text_contains: "متن شامل کلمه",
  text_not_contains: "متن بدون کلمه",
  payload_prefix: "payload با پیشوند",
  payload_exact: "payload دقیق",
  is_following: "فالوور است (نتیجه follow_status)",
  not_following: "فالوور نیست",
  is_postback: "رویداد postback",
  is_dm: "رویداد دایرکت",
  is_comment: "رویداد کامنت",
};

export type WfBranchData = {
  conditionType: BranchConditionType;
  keyword: string;
  prefix: string;
  payload: string;
};

export function defaultBranchData(): WfBranchData {
  return {
    conditionType: "text_contains",
    keyword: "",
    prefix: "BUY_",
    payload: "VIEW_STORE",
  };
}

function branchDataToCondition(d: WfBranchData): BranchCondition {
  switch (d.conditionType) {
    case "text_contains":
      return { type: "text_contains", keyword: d.keyword };
    case "text_not_contains":
      return { type: "text_not_contains", keyword: d.keyword };
    case "payload_prefix":
      return { type: "payload_prefix", prefix: d.prefix || "BUY_" };
    case "payload_exact":
      return { type: "payload_exact", payload: d.payload || "VIEW_STORE" };
    default:
      return { type: d.conditionType };
  }
}

export type WfTriggerData = {
  triggerType: TriggerType;
  keyword: string;
  payload: string;
  payloadPrefix: string;
};

export type WfActionData = {
  actionType: WorkflowAction["type"];
  message: string;
  storeButtons: boolean;
  postbackPayload: string;
  productId: string;
  featuredLimit: number;
  buyPostback: boolean;
};

export type WfMeta = {
  name: string;
  enabled: boolean;
  priority: number;
};

export const TRIGGER_NODE_ID = "wf-trigger";

export function actionNodeId(index: number) {
  return `wf-action-${index}`;
}

function actionFromData(d: WfActionData): WorkflowAction {
  switch (d.actionType) {
    case "private_reply":
      return {
        type: "private_reply",
        message: d.message,
        storeButtons: d.storeButtons,
        postbackPayload: d.postbackPayload || "VIEW_STORE",
      };
    case "send_generic_template":
      return d.productId
        ? {
            type: "send_generic_template",
            productId: d.productId,
            buyPostback: d.buyPostback,
          }
        : {
            type: "send_generic_template",
            featuredLimit: d.featuredLimit,
            buyPostback: d.buyPostback,
          };
    case "send_matched_products":
      return {
        type: "send_matched_products",
        maxProducts: d.featuredLimit,
        buyPostback: d.buyPostback,
      };
    case "send_checkout_link":
      return {
        type: "send_checkout_link",
        message:
          d.message ||
          "«{{product_name}}»\n{{product_price}}\n{{product_checkout_url}}",
      };
    case "follow_status":
      return { type: "follow_status" };
    default:
      return { type: "send_message", message: d.message };
  }
}

function dataFromAction(act: WorkflowAction): WfActionData {
  const base: WfActionData = {
    actionType: act.type,
    message: "",
    storeButtons: true,
    postbackPayload: "VIEW_STORE",
    productId: "",
    featuredLimit: 3,
    buyPostback: true,
  };
  if (act.type === "private_reply") {
    return {
      ...base,
      message: act.message,
      storeButtons: act.storeButtons ?? true,
      postbackPayload: act.postbackPayload ?? "VIEW_STORE",
    };
  }
  if (act.type === "send_message") {
    return { ...base, message: act.message };
  }
  if (act.type === "send_generic_template") {
    return {
      ...base,
      actionType: "send_generic_template",
      productId: act.productId ?? "",
      featuredLimit: act.featuredLimit ?? 3,
      buyPostback: act.buyPostback ?? true,
    };
  }
  if (act.type === "send_matched_products") {
    return {
      ...base,
      actionType: "send_matched_products",
      featuredLimit: act.maxProducts ?? 3,
      buyPostback: act.buyPostback ?? true,
    };
  }
  if (act.type === "send_checkout_link") {
    return {
      ...base,
      actionType: "send_checkout_link",
      message: act.message ?? "",
    };
  }
  return base;
}

function triggerConfigFromData(
  d: WfTriggerData,
): NonNullable<WorkflowBody["triggerConfig"]> {
  const triggerConfig: NonNullable<WorkflowBody["triggerConfig"]> = {
    match: "contains",
  };
  if (d.triggerType.includes("keyword")) {
    triggerConfig.keyword = d.keyword.trim();
  }
  if (
    d.triggerType === "comment.product_match" ||
    d.triggerType === "dm.product_match"
  ) {
    delete triggerConfig.keyword;
  }
  if (d.triggerType === "postback.payload") {
    triggerConfig.payload = d.payload.trim();
    triggerConfig.match = "exact";
  }
  if (d.triggerType === "postback.payload_prefix") {
    triggerConfig.payloadPrefix = d.payloadPrefix.trim() || "BUY_";
    triggerConfig.match = "prefix";
  }
  return triggerConfig;
}

function triggerDataFromWorkflow(
  triggerType: string,
  cfg: Record<string, unknown>,
): WfTriggerData {
  return {
    triggerType: triggerType as TriggerType,
    keyword: String(cfg.keyword ?? ""),
    payload: String(cfg.payload ?? "VIEW_STORE"),
    payloadPrefix: String(cfg.payloadPrefix ?? "BUY_"),
  };
}

export function defaultActionData(
  actionType: WorkflowAction["type"],
): WfActionData {
  const d = dataFromAction(
    actionType === "send_checkout_link"
      ? {
          type: "send_checkout_link",
          message:
            "«{{product_name}}»\n{{product_price}}\n{{product_checkout_url}}",
        }
      : actionType === "private_reply"
        ? {
            type: "private_reply",
            message: "سلام! به {{store_name}} خوش آمدید.",
            storeButtons: true,
          }
        : actionType === "send_message"
          ? { type: "send_message", message: "سلام از {{store_name}} 👋" }
          : actionType === "follow_status"
            ? { type: "follow_status" }
            : actionType === "send_matched_products"
              ? { type: "send_matched_products", maxProducts: 3 }
              : { type: "send_generic_template", featuredLimit: 3 },
  );
  return d;
}

type CanvasSnapshot = {
  nodes: Array<{
    id: string;
    position: { x: number; y: number };
    type?: string;
    data?: Record<string, unknown>;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    sourceHandle?: string | null;
  }>;
};

function edgeOut(
  edges: Edge[],
  source: string,
  handle?: string,
): string | null {
  const list = edges.filter((e) => e.source === source);
  if (!list.length) return null;
  if (handle) {
    const hit = list.find((e) => (e.sourceHandle ?? "next") === handle);
    return hit?.target ?? null;
  }
  if (list.length === 1) return list[0]!.target;
  const next = list.find((e) => !e.sourceHandle || e.sourceHandle === "next");
  return next?.target ?? null;
}

function compileFlowProgram(
  nodes: Node[],
  edges: Edge[],
): FlowProgram | { error: string } {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const entry = edgeOut(edges, TRIGGER_NODE_ID);
  if (!entry) {
    return { error: "از کارت شرط یک مسیر به اقدام یا شاخه وصل کنید" };
  }

  const program: FlowProgram = { v: 1, entry, nodes: {} };

  for (const n of nodes) {
    if (n.type === "wfAction") {
      const d = n.data as WfActionData;
      if (
        (d.actionType === "send_message" || d.actionType === "private_reply") &&
        !d.message.trim()
      ) {
        return { error: "متن پیام در همهٔ کارت‌های پیام لازم است" };
      }
      program.nodes[n.id] = {
        kind: "action",
        action: actionFromData(d),
        next: edgeOut(edges, n.id, "next"),
      };
    }
    if (n.type === "wfBranch") {
      const d = n.data as WfBranchData;
      if (
        (d.conditionType === "text_contains" ||
          d.conditionType === "text_not_contains") &&
        !d.keyword.trim()
      ) {
        return { error: "کلمهٔ شرط «اگر/وگرنه» را پر کنید" };
      }
      const yes = edgeOut(edges, n.id, "yes");
      const no = edgeOut(edges, n.id, "no");
      if (!yes && !no) {
        return { error: "حداقل یک خروجی «درست» یا «نادرست» برای کارت شرطی وصل کنید" };
      }
      program.nodes[n.id] = {
        kind: "branch",
        condition: branchDataToCondition(d),
        yes,
        no,
      };
    }
  }

  const actionCount = nodes.filter((n) => n.type === "wfAction").length;
  if (!actionCount) {
    return { error: "حداقل یک کارت اقدام لازم است" };
  }

  const reachable = new Set<string>();
  const stack = [entry];
  while (stack.length) {
    const id = stack.pop()!;
    if (reachable.has(id)) continue;
    reachable.add(id);
    const node = program.nodes[id];
    if (!node) {
      if (byId.get(id)?.type === "wfTrigger") continue;
      return { error: "مسیر به کارت ناشناخته می‌رود" };
    }
    if (node.kind === "action") {
      if (node.next) stack.push(node.next);
    } else {
      if (node.yes) stack.push(node.yes);
      if (node.no) stack.push(node.no);
    }
  }

  for (const n of nodes) {
    if (n.type === "wfAction" && !reachable.has(n.id)) {
      return { error: "همهٔ کارت‌های اقدام باید از شرط قابل دسترسی باشند" };
    }
  }

  return program;
}

function collectAllActions(nodes: Node[]): WorkflowAction[] {
  return nodes
    .filter((n) => n.type === "wfAction")
    .map((n) => actionFromData(n.data as WfActionData));
}

function hasBranching(nodes: Node[], edges: Edge[]) {
  if (nodes.some((n) => n.type === "wfBranch")) return true;
  return edges.some(
    (e) => e.sourceHandle === "yes" || e.sourceHandle === "no",
  );
}

/** فاصلهٔ افقی پیش‌فرض بین کارت‌ها (پیکسل روی بوم) */
const LAYOUT_CARD_STEP_X = 340;
const LAYOUT_FIRST_AFTER_TRIGGER_X = 420;
const LAYOUT_NODE_MIN_GAP = 96;
const LAYOUT_CARD_WIDTH_APPROX = 260;

function layoutPositions(count: number): Map<string, { x: number; y: number }> {
  const map = new Map<string, { x: number; y: number }>();
  map.set(TRIGGER_NODE_ID, { x: 48, y: 100 });
  for (let i = 0; i < count; i++) {
    map.set(actionNodeId(i), {
      x: LAYOUT_FIRST_AFTER_TRIGGER_X + i * LAYOUT_CARD_STEP_X,
      y: 100,
    });
  }
  return map;
}

/** اگر کارت‌ها خیلی به هم چسبیده‌اند (مثلاً دادهٔ قدیمی)، کمی بازشان می‌کند. */
function relaxCrowdedNodes(nodes: Node[]): Node[] {
  const trigger = nodes.find((n) => n.id === TRIGGER_NODE_ID);
  if (!trigger) return nodes;
  const others = [...nodes]
    .filter((n) => n.id !== TRIGGER_NODE_ID)
    .sort((a, b) => a.position.x - b.position.x);
  if (others.length === 0) return nodes;

  const minFirstX =
    trigger.position.x + LAYOUT_CARD_WIDTH_APPROX + LAYOUT_NODE_MIN_GAP;
  const updates = new Map<string, { x: number; y: number }>();
  let cursor = minFirstX;

  for (const n of others) {
    const x = Math.max(n.position.x, cursor);
    if (x !== n.position.x) updates.set(n.id, { x, y: n.position.y });
    cursor = x + LAYOUT_CARD_WIDTH_APPROX + LAYOUT_NODE_MIN_GAP;
  }

  if (updates.size === 0) return nodes;
  return nodes.map((n) =>
    updates.has(n.id)
      ? { ...n, position: updates.get(n.id)! }
      : n,
  );
}

function graphFromRichCanvas(
  input: {
    name: string;
    enabled: boolean;
    priority: number;
    triggerType: string;
    triggerConfig: Record<string, unknown>;
    actions: unknown[];
  },
  canvas: CanvasSnapshot,
): { meta: WfMeta; nodes: Node[]; edges: Edge[] } {
  const actions = (input.actions ?? []) as WorkflowAction[];
  const triggerData = triggerDataFromWorkflow(
    input.triggerType,
    input.triggerConfig,
  );

  const nodes: Node[] = [];
  let actionIdx = 0;
  for (const cn of canvas.nodes) {
    const type =
      cn.type ?? (cn.id === TRIGGER_NODE_ID ? "wfTrigger" : "wfAction");
    if (type === "wfTrigger") {
      nodes.push({
        id: TRIGGER_NODE_ID,
        type: "wfTrigger",
        position: cn.position,
        data: triggerData,
        draggable: true,
        deletable: false,
      });
    } else if (type === "wfBranch") {
      nodes.push({
        id: cn.id,
        type: "wfBranch",
        position: cn.position,
        data: (cn.data as WfBranchData) ?? defaultBranchData(),
        draggable: true,
      });
    } else {
      const act = actions[actionIdx];
      nodes.push({
        id: cn.id,
        type: "wfAction",
        position: cn.position,
        data:
          (cn.data as WfActionData) ??
          (act ? dataFromAction(act) : defaultActionData("send_message")),
        draggable: true,
      });
      actionIdx += 1;
    }
  }

  const edges: Edge[] = (canvas.edges ?? []).map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle ?? "next",
    targetHandle: "in",
    type: WF_EDGE_TYPE,
    animated: false,
  }));

  return {
    meta: {
      name: input.name,
      enabled: input.enabled,
      priority: input.priority,
    },
    nodes: relaxCrowdedNodes(nodes),
    edges,
  };
}

export function workflowToGraph(input: {
  name: string;
  enabled: boolean;
  priority: number;
  triggerType: string;
  triggerConfig: Record<string, unknown>;
  actions: unknown[];
}): { meta: WfMeta; nodes: Node[]; edges: Edge[] } {
  const cfg = input.triggerConfig ?? {};
  const canvas = cfg.__canvas as CanvasSnapshot | undefined;
  if (canvas?.nodes?.some((n) => n.type)) {
    return graphFromRichCanvas(input, canvas);
  }

  const actions = (input.actions ?? []) as WorkflowAction[];
  const positions = layoutPositions(actions.length);

  if (canvas?.nodes?.length) {
    for (const n of canvas.nodes) {
      if (n.id && n.position) positions.set(n.id, n.position);
    }
  }

  const triggerData = triggerDataFromWorkflow(input.triggerType, cfg);
  const nodes: Node[] = [
    {
      id: TRIGGER_NODE_ID,
      type: "wfTrigger",
      position: positions.get(TRIGGER_NODE_ID) ?? { x: 48, y: 100 },
      data: triggerData,
      draggable: true,
      deletable: false,
    },
  ];

  const edges: Edge[] = [];
  let prevId = TRIGGER_NODE_ID;

  actions.forEach((act, i) => {
    const id = actionNodeId(i);
    nodes.push({
      id,
      type: "wfAction",
      position:
        positions.get(id) ?? {
          x: LAYOUT_FIRST_AFTER_TRIGGER_X + i * LAYOUT_CARD_STEP_X,
          y: 100,
        },
      data: dataFromAction(act),
      draggable: true,
    });
    edges.push({
      id: `e-${prevId}-next-${id}`,
      source: prevId,
      target: id,
      sourceHandle: "next",
      targetHandle: "in",
      type: WF_EDGE_TYPE,
      animated: false,
    });
    prevId = id;
  });

  if (canvas?.edges?.length && actions.length === 0) {
    for (const e of canvas.edges) {
      if (e.source && e.target) {
        edges.push({
          id: e.id ?? `e-${e.source}-${e.target}`,
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle ?? "next",
          targetHandle: "in",
          type: WF_EDGE_TYPE,
          animated: false,
        });
      }
    }
  }

  return {
    meta: {
      name: input.name,
      enabled: input.enabled,
      priority: input.priority,
    },
    nodes: relaxCrowdedNodes(nodes),
    edges,
  };
}

/** Walk the chain trigger → … → last action in execution order. */
export function orderedActionNodes(
  nodes: Node[],
  edges: Edge[],
): Node<WfActionData>[] | { error: string } {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const actionIds = new Set(
    nodes.filter((n) => n.type === "wfAction").map((n) => n.id),
  );
  if (!actionIds.size) {
    return { error: "حداقل یک کارت «اقدام» به زنجیره وصل کنید" };
  }

  const out = new Map<string, string[]>();
  for (const e of edges) {
    const list = out.get(e.source) ?? [];
    list.push(e.target);
    out.set(e.source, list);
  }

  const branchIds = new Set(
    nodes.filter((n) => n.type === "wfBranch").map((n) => n.id),
  );

  const order: Node<WfActionData>[] = [];
  let cursor = TRIGGER_NODE_ID;
  const onPath = new Set<string>();

  for (;;) {
    const nexts = out.get(cursor) ?? [];
    if (!nexts.length) break;
    if (nexts.length > 1) {
      return {
        error:
          "برای چند مسیر از کارت «اگر/وگرنه» استفاده کنید، نه چند سیم از یک کارت",
      };
    }
    const next = nexts[0]!;
    if (onPath.has(next)) {
      return { error: "حلقه در زنجیره مجاز نیست" };
    }
    onPath.add(next);

    if (branchIds.has(next)) {
      return {
        error:
          "شاخه if/else پیدا شد — همهٔ کارت‌ها را در بوم وصل کرده و ذخیره کنید",
      };
    }

    if (actionIds.has(next)) {
      const node = byId.get(next);
      if (node?.type === "wfAction") {
        order.push(node as Node<WfActionData>);
      }
    }
    cursor = next;
  }

  if (order.length !== actionIds.size) {
    return {
      error:
        "همهٔ کارت‌های اقدام باید از شرط تا آخر پشت‌سرهم وصل باشند",
    };
  }

  return order;
}

export function graphToWorkflowBody(
  meta: WfMeta,
  nodes: Node[],
  edges: Edge[],
): WorkflowBody | { error: string } {
  const triggerNode = nodes.find((n) => n.id === TRIGGER_NODE_ID);
  if (!triggerNode || triggerNode.type !== "wfTrigger") {
    return { error: "کارت شرط (تریگر) یافت نشد" };
  }

  const triggerData = triggerNode.data as WfTriggerData;

  if (!meta.name.trim()) return { error: "نام گردش‌کار لازم است" };

  if (triggerData.triggerType.includes("keyword") && !triggerData.keyword.trim()) {
    return { error: "کلمهٔ کلیدی تریگر را پر کنید" };
  }

  let actions: WorkflowAction[];
  let flow: FlowProgram | undefined;

  if (hasBranching(nodes, edges)) {
    const compiled = compileFlowProgram(nodes, edges);
    if ("error" in compiled) return { error: compiled.error };
    flow = compiled;
    actions = collectAllActions(nodes);
  } else {
    const ordered = orderedActionNodes(nodes, edges);
    if ("error" in ordered) return { error: ordered.error };
    actions = [];
    for (const n of ordered) {
      const d = n.data as WfActionData;
      if (
        (d.actionType === "send_message" || d.actionType === "private_reply") &&
        !d.message.trim()
      ) {
        return { error: "متن پیام در همهٔ کارت‌های پیام لازم است" };
      }
      actions.push(actionFromData(d));
    }
  }

  const triggerConfig = triggerConfigFromData(triggerData);
  const canvas: CanvasSnapshot = {
    nodes: nodes.map((n) => ({
      id: n.id,
      position: n.position,
      type: n.type ?? undefined,
      data: n.data as Record<string, unknown>,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? null,
    })),
  };

  return {
    name: meta.name.trim(),
    enabled: meta.enabled,
    priority: meta.priority,
    triggerType: triggerData.triggerType,
    triggerConfig: {
      ...triggerConfig,
      __canvas: canvas,
      ...(flow ? { __flow: flow } : {}),
    },
    actions,
  };
}

export function nodeTitle(node: Node): string {
  if (node.type === "wfTrigger") {
    const d = node.data as WfTriggerData;
    return TRIGGER_LABELS[d.triggerType] ?? d.triggerType;
  }
  if (node.type === "wfAction") {
    const d = node.data as WfActionData;
    return ACTION_LABELS[d.actionType] ?? d.actionType;
  }
  if (node.type === "wfBranch") {
    const d = node.data as WfBranchData;
    return BRANCH_LABELS[d.conditionType] ?? "شاخه";
  }
  return "";
}