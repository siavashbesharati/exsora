import { ButtonSpinner } from "@/components/ui/Loading";

export function LoadingButton({
  loading,
  children,
  className = "",
  disabled,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
}) {
  const busy = Boolean(loading) || disabled;
  return (
    <button
      type={type}
      disabled={busy}
      className={`inline-flex items-center justify-center gap-2 disabled:opacity-60 ${className}`}
      {...props}
    >
      {loading ? <ButtonSpinner /> : null}
      <span>{children}</span>
    </button>
  );
}