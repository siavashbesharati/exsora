"use client";

import { useState } from "react";
import { CheckoutModal } from "@/components/wizard/CheckoutModal";

export function PreviewProductBuy({
  product,
  activationToman,
}: {
  product: { id: string; title: string; priceToman: number | null };
  activationToman: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl bg-primary py-3 text-sm font-medium text-white"
      >
        خرید (تجربه مشتری)
      </button>
      <CheckoutModal
        open={open}
        product={product}
        activationToman={activationToman}
        onClose={() => setOpen(false)}
      />
    </>
  );
}