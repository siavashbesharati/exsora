"use client";

export function WorkflowConnectHint({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      className="pointer-events-auto absolute inset-x-3 top-3 z-[50] mx-auto max-w-lg rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-lg"
    >
      <p className="leading-relaxed">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="mt-2 text-xs font-semibold text-amber-800 underline"
      >
        متوجه شدم
      </button>
    </div>
  );
}