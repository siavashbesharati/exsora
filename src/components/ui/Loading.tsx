type SpinnerProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SPINNER_SIZE = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-2",
  lg: "h-11 w-11 border-[3px]",
} as const;

export function Spinner({ size = "md", className = "" }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="در حال بارگذاری"
      className={`inline-block animate-spin rounded-full border-zinc-200 border-t-rose-600 ${SPINNER_SIZE[size]} ${className}`}
    />
  );
}

export function LoadingBlock({
  label = "در حال بارگذاری…",
  minHeight = "12rem",
}: {
  label?: string;
  minHeight?: string;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white px-6 py-10"
      style={{ minHeight }}
    >
      <Spinner size="lg" />
      <p className="text-sm text-zinc-600">{label}</p>
    </div>
  );
}

export function LoadingOverlay({
  label = "لطفاً صبر کنید…",
}: {
  label?: string;
}) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/75 backdrop-blur-[1px]">
      <div className="flex flex-col items-center gap-2">
        <Spinner size="md" />
        <p className="text-xs text-zinc-600">{label}</p>
      </div>
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="animate-pulse space-y-3" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <li
          key={i}
          className="flex gap-4 rounded-2xl border border-zinc-200 bg-white p-4"
        >
          <div className="h-20 w-20 shrink-0 rounded-xl bg-zinc-200" />
          <div className="min-w-0 flex-1 space-y-2 py-1">
            <div className="h-4 w-3/4 rounded bg-zinc-200" />
            <div className="h-3 w-1/2 rounded bg-zinc-100" />
            <div className="h-3 w-1/4 rounded bg-zinc-100" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DashboardStatsSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-2xl border border-zinc-200 bg-white"
          />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-48 rounded-2xl border border-zinc-200 bg-white" />
        <div className="h-48 rounded-2xl border border-zinc-200 bg-white" />
      </div>
    </div>
  );
}

export function ButtonSpinner() {
  return <Spinner size="sm" className="border-zinc-300 border-t-white" />;
}