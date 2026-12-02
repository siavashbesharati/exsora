"use client";

import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type FinalConnectionState,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { nanoid } from "nanoid";
import { LoadingButton } from "@/components/ui/LoadingButton";
import type { WorkflowBody } from "@/lib/boxapi/workflows/types";
import {
  TRIGGER_NODE_ID,
  defaultActionData,
  defaultBranchData,
  graphToWorkflowBody,
  nodeTitle,
  workflowToGraph,
  type WfMeta,
} from "@/lib/boxapi/workflows/graph";
import {
  connectionAllowed,
  connectionRejectReason,
  wfEdgeFromConnection,
} from "@/lib/boxapi/workflows/connection";
import { WorkflowConnectHint } from "./WorkflowConnectHint";
import { ActionNode } from "./nodes/ActionNode";
import { BranchNode } from "./nodes/BranchNode";
import { TriggerNode } from "./nodes/TriggerNode";
import { DeletableEdge } from "./edges/DeletableEdge";
import { WorkflowEdgeContextMenu } from "./WorkflowEdgeContextMenu";
import { WorkflowNodeContextMenu } from "./WorkflowNodeContextMenu";
import {
  WorkflowCanvasAddMenu,
  type CanvasAddMenuPick,
} from "./WorkflowCanvasAddMenu";
import { WorkflowNodeSettingsPopup } from "./WorkflowNodeSettingsPopup";
import { DeployVersionBar } from "@/components/DeployVersionBar";
import { minimapColorForNode } from "./node-visuals";

const nodeTypes = { wfTrigger: TriggerNode, wfAction: ActionNode, wfBranch: BranchNode };
const edgeTypes = { wfDeletable: DeletableEdge };

const VIEWPORT_ZOOM = 0.72;

type AddMenuState = {
  screenX: number;
  screenY: number;
  flowX: number;
  flowY: number;
  connectFrom?: { source: string; sourceHandle: string | null };
};

type WorkflowInput = {
  name: string;
  enabled: boolean;
  priority: number;
  triggerType: string;
  triggerConfig: Record<string, unknown>;
  actions: unknown[];
};

function WorkflowBuilderInner({
  initial,
  saving,
  saveError,
  onCancel,
  onSave,
}: {
  initial: WorkflowInput;
  saving: boolean;
  saveError?: string | null;
  onCancel: () => void;
  onSave: (body: WorkflowBody) => void;
}) {
  const graphSeedRef = useRef(workflowToGraph(initial));
  const [meta, setMeta] = useState<WfMeta>(() => graphSeedRef.current.meta);
  const [nodes, setNodes, onNodesChange] = useNodesState(graphSeedRef.current.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphSeedRef.current.edges);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addMenu, setAddMenu] = useState<AddMenuState | null>(null);
  const [nodeMenu, setNodeMenu] = useState<{
    nodeId: string;
    screenX: number;
    screenY: number;
  } | null>(null);
  const [edgeMenu, setEdgeMenu] = useState<{
    edgeId: string;
    screenX: number;
    screenY: number;
  } | null>(null);
  const [settingsNodeId, setSettingsNodeId] = useState<string | null>(null);
  const paneClickMuteUntil = useRef(0);
  const connectHintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [connectHint, setConnectHint] = useState<string | null>(null);
  const {
    screenToFlowPosition,
    getNodes,
    getEdges,
    fitView,
  } = useReactFlow();

  const miniMapColor = useCallback(
    (n: Node) =>
      minimapColorForNode(n.type, n.data as Record<string, unknown> | undefined),
    [],
  );

  const showConnectHint = useCallback((message: string) => {
    setConnectHint(message);
    if (connectHintTimer.current) clearTimeout(connectHintTimer.current);
    connectHintTimer.current = setTimeout(() => setConnectHint(null), 7000);
  }, []);

  useEffect(() => {
    return () => {
      if (connectHintTimer.current) clearTimeout(connectHintTimer.current);
    };
  }, []);

  const didFitRef = useRef(false);
  useEffect(() => {
    if (didFitRef.current) return;
    didFitRef.current = true;
    const t = window.requestAnimationFrame(() => {
      void fitView({ padding: 0.38, maxZoom: 0.85, minZoom: 0.4, duration: 0 });
    });
    return () => cancelAnimationFrame(t);
  }, [fitView]);

  const patchNodeData = useCallback(
    (id: string, patch: Record<string, unknown>) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id ? { ...n, data: { ...n.data, ...patch } } : n,
        ),
      );
    },
    [setNodes],
  );

  const closeFloatingMenus = useCallback(() => {
    setAddMenu(null);
    setNodeMenu(null);
    setEdgeMenu(null);
  }, []);

  const openSettingsForNode = useCallback(
    (nodeId: string) => {
      closeFloatingMenus();
      startTransition(() => {
        setSettingsNodeId(nodeId);
        setSelectedId(nodeId);
      });
    },
    [closeFloatingMenus],
  );

  const closeSettings = useCallback(() => setSettingsNodeId(null), []);

  const settingsNode = useMemo(
    () =>
      settingsNodeId
        ? (nodes.find((n) => n.id === settingsNodeId) ?? null)
        : null,
    [nodes, settingsNodeId],
  );

  useEffect(() => {
    if (!edgeMenu) return;
    if (!edges.some((e) => e.id === edgeMenu.edgeId)) setEdgeMenu(null);
  }, [edges, edgeMenu]);

  const isValidConnection = useCallback(
    (c: Connection | Edge) => connectionAllowed(c as Connection, nodes, edges),
    [edges, nodes],
  );

  const onConnect = useCallback(
    (c: Connection) => {
      const nds = getNodes();
      const eds = getEdges();
      if (!connectionAllowed(c, nds, eds)) {
        const reason = connectionRejectReason(c, nds, eds);
        if (reason) showConnectHint(reason);
        return;
      }
      const next = wfEdgeFromConnection(c);
      setEdges((current) => {
        const drop = current.filter(
          (e) =>
            !(
              e.source === next.source &&
              (e.sourceHandle ?? "next") === (next.sourceHandle ?? "next")
            ),
        );
        return [...drop, next];
      });
    },
    [getEdges, getNodes, setEdges, showConnectHint],
  );

  const openAddMenuAt = useCallback(
    (
      clientX: number,
      clientY: number,
      connectFrom?: { source: string; sourceHandle: string | null },
    ) => {
      setNodeMenu(null);
      setEdgeMenu(null);
      const flow = screenToFlowPosition({ x: clientX, y: clientY });
      startTransition(() => {
        setAddMenu({
          screenX: clientX,
          screenY: clientY,
          flowX: flow.x,
          flowY: flow.y,
          connectFrom,
        });
      });
    },
    [screenToFlowPosition],
  );

  const openNodeMenuAt = useCallback(
    (nodeId: string, clientX: number, clientY: number) => {
      setAddMenu(null);
      setEdgeMenu(null);
      setNodeMenu({ nodeId, screenX: clientX, screenY: clientY });
      setSelectedId(nodeId);
    },
    [],
  );

  const openEdgeMenuAt = useCallback(
    (edgeId: string, clientX: number, clientY: number) => {
      setAddMenu(null);
      setNodeMenu(null);
      setEdgeMenu({ edgeId, screenX: clientX, screenY: clientY });
    },
    [],
  );

  const removeEdgeById = useCallback(
    (edgeId: string) => {
      setEdges((eds) => eds.filter((e) => e.id !== edgeId));
      setEdgeMenu((m) => (m?.edgeId === edgeId ? null : m));
    },
    [setEdges],
  );

  const insertFromMenu = useCallback(
    (pick: CanvasAddMenuPick, menu: AddMenuState) => {
      const position = { x: menu.flowX, y: menu.flowY };
      const connectFrom = menu.connectFrom;

      if (pick.kind === "branch") {
        const id = `wf-branch-${nanoid(6)}`;
        setNodes((nds) => [
          ...nds,
          {
            id,
            type: "wfBranch",
            position,
            data: defaultBranchData(),
            draggable: true,
          },
        ]);
        if (connectFrom) {
          const linkConn: Connection = {
            source: connectFrom.source,
            target: id,
            sourceHandle: connectFrom.sourceHandle ?? "next",
            targetHandle: "in",
          };
          const nds = [...getNodes(), { id, type: "wfBranch" } as Node];
          const reason = connectionRejectReason(linkConn, nds, getEdges());
          if (reason) {
            showConnectHint(reason);
          } else {
            const link = wfEdgeFromConnection(linkConn);
            setEdges((current) => {
              const drop = current.filter(
                (e) =>
                  !(
                    e.source === link.source &&
                    (e.sourceHandle ?? "next") === (link.sourceHandle ?? "next")
                  ),
              );
              return [...drop, link];
            });
          }
        }
        setSettingsNodeId(id);
        setSelectedId(id);
      } else {
        const id = `wf-action-${nanoid(6)}`;
        setNodes((nds) => [
          ...nds,
          {
            id,
            type: "wfAction",
            position,
            data: defaultActionData(pick.actionType),
            draggable: true,
          },
        ]);
        if (connectFrom) {
          const linkConn: Connection = {
            source: connectFrom.source,
            target: id,
            sourceHandle: connectFrom.sourceHandle ?? "next",
            targetHandle: "in",
          };
          const nds = [...getNodes(), { id, type: "wfAction" } as Node];
          const reason = connectionRejectReason(linkConn, nds, getEdges());
          if (reason) {
            showConnectHint(reason);
          } else {
            const link = wfEdgeFromConnection(linkConn);
            setEdges((current) => {
              const drop = current.filter(
                (e) =>
                  !(
                    e.source === link.source &&
                    (e.sourceHandle ?? "next") === (link.sourceHandle ?? "next")
                  ),
              );
              return [...drop, link];
            });
          }
        }
        setSettingsNodeId(id);
        setSelectedId(id);
      }
      setAddMenu(null);
    },
    [getEdges, getNodes, setEdges, setNodes, showConnectHint],
  );

  const onConnectEnd = useCallback(
    (event: MouseEvent | TouchEvent, state: FinalConnectionState) => {
      const from = state.fromNode?.id;
      const to = state.toNode?.id;
      const rawHandle = (
        state as FinalConnectionState & { fromHandle?: string | null }
      ).fromHandle;
      const rawTargetHandle = (
        state as FinalConnectionState & { toHandle?: string | null }
      ).toHandle;

      if (state.isValid) return;

      if (from && to) {
        const nds = getNodes();
        const eds = getEdges();
        const attempt: Connection = {
          source: from,
          target: to,
          sourceHandle: typeof rawHandle === "string" ? rawHandle : "next",
          targetHandle:
            typeof rawTargetHandle === "string" ? rawTargetHandle : "in",
        };
        const reason = connectionRejectReason(attempt, nds, eds);
        if (reason) showConnectHint(reason);
        return;
      }

      if (!from) return;

      const clientX =
        "clientX" in event ? event.clientX : event.changedTouches[0]!.clientX;
      const clientY =
        "clientY" in event ? event.clientY : event.changedTouches[0]!.clientY;
      paneClickMuteUntil.current = Date.now() + 400;
      openAddMenuAt(clientX, clientY, {
        source: from,
        sourceHandle:
          typeof rawHandle === "string" ? rawHandle : "next",
      });
    },
    [getEdges, getNodes, openAddMenuAt, showConnectHint],
  );

  const onPaneClick = useCallback(
    (event: React.MouseEvent) => {
      if (Date.now() < paneClickMuteUntil.current) return;
      closeSettings();
      openAddMenuAt(event.clientX, event.clientY);
    },
    [closeSettings, openAddMenuAt],
  );

  const onPaneContextMenu = useCallback(
    (event: MouseEvent | React.MouseEvent) => {
      event.preventDefault();
      openAddMenuAt(event.clientX, event.clientY);
    },
    [openAddMenuAt],
  );

  const removeNodeById = useCallback(
    (id: string) => {
      const node = getNodes().find((n) => n.id === id);
      if (!node || node.type === "wfTrigger") return;
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
      setSelectedId((cur) => (cur === id ? null : cur));
      setSettingsNodeId((cur) => (cur === id ? null : cur));
    },
    [getNodes, setEdges, setNodes],
  );

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      openNodeMenuAt(node.id, event.clientX, event.clientY);
    },
    [openNodeMenuAt],
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      openSettingsForNode(node.id);
    },
    [openSettingsForNode],
  );

  const onEdgeClick = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      event.stopPropagation();
      openEdgeMenuAt(edge.id, event.clientX, event.clientY);
    },
    [openEdgeMenuAt],
  );

  const onEdgeContextMenu = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      event.preventDefault();
      openEdgeMenuAt(edge.id, event.clientX, event.clientY);
    },
    [openEdgeMenuAt],
  );

  const handleSave = () => {
    const result = graphToWorkflowBody(meta, getNodes(), getEdges());
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(null);
    onSave(result);
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-zinc-50">
      <header className="flex flex-wrap items-center gap-3 border-b border-zinc-200 bg-white px-4 py-2.5 shadow-sm">
        <input
          className="min-w-[160px] flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-semibold"
          value={meta.name}
          onChange={(e) => setMeta({ ...meta, name: e.target.value })}
          placeholder="نام گردش‌کار"
        />
        <label className="flex items-center gap-1.5 text-xs text-zinc-700">
          <input
            type="checkbox"
            checked={meta.enabled}
            onChange={(e) => setMeta({ ...meta, enabled: e.target.checked })}
          />
          فعال
        </label>
        <label className="flex items-center gap-1 text-xs text-zinc-700">
          اولویت
          <input
            type="number"
            className="w-14 rounded border border-zinc-300 px-1 py-0.5"
            value={meta.priority}
            onChange={(e) =>
              setMeta({ ...meta, priority: Number(e.target.value) })
            }
          />
        </label>
        <div className="ms-auto flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
          >
            انصراف
          </button>
          <LoadingButton
            loading={saving}
            onClick={handleSave}
            className="rounded-lg bg-emerald-700 px-4 py-1.5 text-sm text-white"
          >
            ذخیره زنجیره
          </LoadingButton>
        </div>
      </header>
      <p className="border-b border-zinc-100 bg-white px-4 py-1.5 text-center text-[10px] text-zinc-500">
        کلیک روی بوم: افزودن کارت · کلیک روی کارت: تنظیمات · روی سیم: حذف اتصال
      </p>

      {error || saveError ? (
        <p className="border-b border-red-100 bg-red-50 px-4 py-2 text-sm text-red-800">
          {error ?? saveError}
        </p>
      ) : null}

      <div className="relative min-h-0 flex-1">
        <div className="relative h-full min-w-0">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onConnectEnd={onConnectEnd}
            onPaneClick={onPaneClick}
            onPaneContextMenu={onPaneContextMenu}
            onNodeClick={onNodeClick}
            onNodeContextMenu={onNodeContextMenu}
            onEdgeClick={onEdgeClick}
            onEdgeContextMenu={onEdgeContextMenu}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultEdgeOptions={{ type: "wfDeletable", animated: false }}
            isValidConnection={isValidConnection}
            connectionRadius={36}
            onlyRenderVisibleElements
            elevateNodesOnSelect={false}
            edgesReconnectable
            elementsSelectable
            defaultViewport={{ x: 24, y: 24, zoom: VIEWPORT_ZOOM }}
            minZoom={0.35}
            maxZoom={1.35}
            snapToGrid
            snapGrid={[16, 16]}
            onSelectionChange={({ nodes: sel }) => {
              const id = sel[0]?.id ?? null;
              setSelectedId((cur) => (cur === id ? cur : id));
            }}
            deleteKeyCode={["Backspace", "Delete"]}
            proOptions={{ hideAttribution: true }}
            className="h-full bg-[radial-gradient(circle_at_1px_1px,#e4e4e7_1px,transparent_0)] bg-size-[16px_16px]"
          >
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
            <Controls showInteractive={false} />
            <MiniMap
              className="!bg-white/90"
              pannable={false}
              zoomable={false}
              nodeColor={miniMapColor}
            />
          </ReactFlow>
          {connectHint ? (
            <WorkflowConnectHint
              message={connectHint}
              onDismiss={() => setConnectHint(null)}
            />
          ) : null}
          {addMenu
            ? createPortal(
                <WorkflowCanvasAddMenu
                  key={`add-${addMenu.screenX}-${addMenu.screenY}`}
                  screenX={addMenu.screenX}
                  screenY={addMenu.screenY}
                  onClose={() => setAddMenu(null)}
                  onPick={(pick) => insertFromMenu(pick, addMenu)}
                />,
                document.body,
              )
            : null}
          {nodeMenu
            ? createPortal(
                <WorkflowNodeContextMenu
                  key={`node-${nodeMenu.nodeId}-${nodeMenu.screenX}`}
                  screenX={nodeMenu.screenX}
                  screenY={nodeMenu.screenY}
                  title={nodeTitle(
                    getNodes().find((n) => n.id === nodeMenu.nodeId) ?? ({
                      id: nodeMenu.nodeId,
                    } as Node),
                  )}
                  canRemove={
                    getNodes().find((n) => n.id === nodeMenu.nodeId)?.type !==
                    "wfTrigger"
                  }
                  onEdit={() => {
                    openSettingsForNode(nodeMenu.nodeId);
                    setNodeMenu(null);
                  }}
                  onRemove={() => removeNodeById(nodeMenu.nodeId)}
                  onClose={() => setNodeMenu(null)}
                />,
                document.body,
              )
            : null}
          {edgeMenu
            ? createPortal(
                <WorkflowEdgeContextMenu
                  key={`edge-${edgeMenu.edgeId}-${edgeMenu.screenX}`}
                  screenX={edgeMenu.screenX}
                  screenY={edgeMenu.screenY}
                  onRemove={() => removeEdgeById(edgeMenu.edgeId)}
                  onClose={() => setEdgeMenu(null)}
                />,
                document.body,
              )
            : null}
        </div>
        {settingsNode
          ? createPortal(
              <WorkflowNodeSettingsPopup
                key={settingsNode.id}
                node={settingsNode}
                onPatch={(patch) => patchNodeData(settingsNode.id, patch)}
                onRemove={
                  settingsNode.type === "wfAction" ||
                  settingsNode.type === "wfBranch"
                    ? () => removeNodeById(settingsNode.id)
                    : undefined
                }
                onClose={closeSettings}
              />,
              document.body,
            )
          : null}
      </div>
    </div>
  );
}

export function WorkflowBuilder(
  props: {
    initial: WorkflowInput;
    saving: boolean;
    saveError?: string | null;
    onCancel: () => void;
    onSave: (body: WorkflowBody) => void;
  },
) {
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    setMounted(true);
    const html = document.documentElement;
    html.classList.add("workflow-builder-open");
    return () => {
      html.classList.remove("workflow-builder-open");
    };
  }, []);

  const ui = (
    <div
      className="fixed inset-0 z-[2147483000] flex h-dvh w-screen max-w-none flex-col bg-zinc-100"
      role="dialog"
      aria-modal="true"
      aria-label="سازنده گردش‌کار"
    >
      <ReactFlowProvider>
        <WorkflowBuilderInner {...props} />
      </ReactFlowProvider>
      <DeployVersionBar
        className="fixed bottom-0 left-0 right-0"
        zClassName="z-[2147483200]"
      />
    </div>
  );

  if (!mounted) return null;
  return createPortal(ui, document.body);
}