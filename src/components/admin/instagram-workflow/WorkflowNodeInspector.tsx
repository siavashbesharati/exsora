"use client";

import type { Node } from "@xyflow/react";
import {
  ACTION_LABELS,
  TRIGGER_LABELS,
  TRIGGER_TYPES,
} from "@/lib/boxapi/workflows/types";
import {
  BRANCH_CONDITION_TYPES,
  BRANCH_LABELS,
  type WfActionData,
  type WfBranchData,
  type WfTriggerData,
} from "@/lib/boxapi/workflows/graph";
import {
  BRANCH_OUT_FALSE,
  BRANCH_OUT_TRUE,
} from "./branch-path-labels";

const ACTION_TYPES = Object.keys(ACTION_LABELS) as Array<
  keyof typeof ACTION_LABELS
>;

export function WorkflowNodeInspector({
  node,
  onPatch,
  onRemove,
  embedInModal,
}: {
  node: Node | null;
  onPatch: (data: Record<string, unknown>) => void;
  onRemove?: () => void;
  /** نوع کارت در هدر مودال است؛ فیلدهای تکراری حذف می‌شوند. */
  embedInModal?: boolean;
}) {
  if (!node) {
    return (
      <p className="text-sm text-zinc-500">
        روی کارت کلیک کنید تا تنظیمات باز شود؛ روی بوم کلیک کنید تا کارت جدید
        اضافه کنید.
      </p>
    );
  }

  if (node.type === "wfTrigger") {
    const d = node.data as WfTriggerData;
    return (
      <div className="space-y-3 text-sm">
        {d.triggerType.includes("keyword") && (
          <label className="block text-zinc-700">
            کلمه
            <input
              className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
              value={d.keyword}
              onChange={(e) => onPatch({ keyword: e.target.value })}
              placeholder="مثلاً قیمت"
            />
          </label>
        )}
        {d.triggerType === "postback.payload" && (
          <label className="block text-zinc-700">
            payload
            <input
              className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
              dir="ltr"
              value={d.payload}
              onChange={(e) => onPatch({ payload: e.target.value })}
            />
          </label>
        )}
        {d.triggerType === "postback.payload_prefix" && (
          <label className="block text-zinc-700">
            پیشوند
            <input
              className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
              dir="ltr"
              value={d.payloadPrefix}
              onChange={(e) => onPatch({ payloadPrefix: e.target.value })}
            />
          </label>
        )}
      </div>
    );
  }

  if (node.type === "wfAction") {
    const d = node.data as WfActionData;
    return (
      <div className="space-y-3 text-sm">
        {embedInModal && onRemove ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onRemove}
              className="text-xs font-medium text-red-600"
            >
              حذف کارت
            </button>
          </div>
        ) : null}
        {!embedInModal ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-zinc-900">اقدام</p>
              {onRemove ? (
                <button
                  type="button"
                  onClick={onRemove}
                  className="text-xs text-red-600"
                >
                  حذف کارت
                </button>
              ) : null}
            </div>
            <label className="block text-zinc-700">
              نوع
              <select
                className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
                value={d.actionType}
                onChange={(e) => onPatch({ actionType: e.target.value })}
              >
                {ACTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {ACTION_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : null}
        {(d.actionType === "send_message" ||
          d.actionType === "private_reply" ||
          d.actionType === "send_checkout_link") && (
          <label className="block text-zinc-700">
            متن
            <textarea
              className="mt-1 w-full rounded-lg border border-zinc-300 p-2 text-sm"
              rows={4}
              value={d.message}
              onChange={(e) => onPatch({ message: e.target.value })}
            />
          </label>
        )}
        {d.actionType === "private_reply" && (
          <>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={d.storeButtons}
                onChange={(e) => onPatch({ storeButtons: e.target.checked })}
              />
              دکمه‌های فروشگاه
            </label>
            <label className="block text-zinc-700">
              postback
              <input
                className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
                dir="ltr"
                value={d.postbackPayload}
                onChange={(e) => onPatch({ postbackPayload: e.target.value })}
              />
            </label>
          </>
        )}
        {(d.actionType === "send_generic_template" ||
          d.actionType === "send_matched_products") && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={d.buyPostback}
              onChange={(e) => onPatch({ buyPostback: e.target.checked })}
            />
            دکمه خرید (BUY_)
          </label>
        )}
        {(d.actionType === "send_generic_template" ||
          d.actionType === "send_matched_products") && (
          <>
            {d.actionType === "send_generic_template" && (
              <label className="block text-zinc-700">
                شناسه محصول (اختیاری)
                <input
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
                  dir="ltr"
                  value={d.productId}
                  onChange={(e) => onPatch({ productId: e.target.value })}
                />
              </label>
            )}
            <label className="block text-zinc-700">
              تعداد کارت
              <input
                type="number"
                min={1}
                max={10}
                className="mt-1 w-20 rounded-lg border border-zinc-300 px-2 py-1.5"
                value={d.featuredLimit}
                onChange={(e) =>
                  onPatch({ featuredLimit: Number(e.target.value) })
                }
              />
            </label>
          </>
        )}
      </div>
    );
  }

  if (node.type === "wfBranch") {
    const d = node.data as WfBranchData;
    return (
      <div className="space-y-3 text-sm">
        {embedInModal && onRemove ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onRemove}
              className="text-xs font-medium text-red-600"
            >
              حذف کارت
            </button>
          </div>
        ) : null}
        {!embedInModal ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-zinc-900">شرطی</p>
              {onRemove ? (
                <button
                  type="button"
                  onClick={onRemove}
                  className="text-xs text-red-600"
                >
                  حذف کارت
                </button>
              ) : null}
            </div>
            <label className="block text-zinc-700">
              نوع شرط (مطابق API)
              <select
                className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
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
          </>
        ) : null}
        {(d.conditionType === "text_contains" ||
          d.conditionType === "text_not_contains") && (
          <label className="block text-zinc-700">
            کلمه
            <input
              className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
              value={d.keyword}
              onChange={(e) => onPatch({ keyword: e.target.value })}
            />
          </label>
        )}
        {d.conditionType === "payload_prefix" && (
          <label className="block text-zinc-700">
            پیشوند
            <input
              className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
              dir="ltr"
              value={d.prefix}
              onChange={(e) => onPatch({ prefix: e.target.value })}
            />
          </label>
        )}
        {d.conditionType === "payload_exact" && (
          <label className="block text-zinc-700">
            payload
            <input
              className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5"
              dir="ltr"
              value={d.payload}
              onChange={(e) => onPatch({ payload: e.target.value })}
            />
          </label>
        )}
        <p className="text-[10px] leading-4 text-zinc-500">
          ورودی چپ · <strong>{BRANCH_OUT_TRUE}</strong> بالا ·{" "}
          <strong>{BRANCH_OUT_FALSE}</strong> پایین. خروجی راست وجود ندارد.
        </p>
      </div>
    );
  }

  return null;
}