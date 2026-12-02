export function rialToToman(rials: bigint | null | undefined): number | null {
  if (rials == null) return null;
  return Number(rials / BigInt(10));
}

export function formatToman(amount: number | null | undefined): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("fa-IR").format(amount) + " تومان";
}

export type SerializedProduct<T extends { priceRials: bigint | null }> = Omit<
  T,
  "priceRials"
> & {
  priceRials: string | null;
  priceToman: number | null;
  priceTomanLabel: string;
};

export function serializeProduct<T extends { priceRials: bigint | null }>(
  product: T,
): SerializedProduct<T> {
  const toman = rialToToman(product.priceRials);
  return {
    ...product,
    priceRials: product.priceRials?.toString() ?? null,
    priceToman: toman,
    priceTomanLabel: formatToman(toman),
  } as SerializedProduct<T>;
}