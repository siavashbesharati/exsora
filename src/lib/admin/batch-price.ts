/** Round Tomans to nearest step (e.g. 1_000 or 50_000). */
export function roundToman(amount: number, step = 1000): number {
  if (step <= 0) return Math.max(0, Math.round(amount));
  return Math.max(0, Math.round(amount / step) * step);
}

export function applyBatchPriceChange(
  currentToman: number | null,
  mode: "percent" | "fixed",
  value: number,
): number {
  const base = currentToman ?? 0;
  const next =
    mode === "percent" ? base * (1 + value / 100) : base + value;
  return roundToman(next, 1000);
}