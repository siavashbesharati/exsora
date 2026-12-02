"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckoutModal } from "@/components/wizard/CheckoutModal";

export function PreviewFinalizeHandler({
  activationToman,
}: {
  activationToman: number;
}) {
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [atWelcome, setAtWelcome] = useState(false);
  const [ownerFirstName, setOwnerFirstName] = useState<string | undefined>();

  useEffect(() => {
    if (params.get("finalize") !== "1") return;
    fetch("/api/onboarding/session")
      .then((r) => r.json())
      .then((data) => {
        if (data?.session?.currentStep === "success") {
          setOpen(false);
          return;
        }
        setOpen(true);
        if (data?.session?.currentStep === "payment" && data?.authenticated) {
          setAtWelcome(true);
          const name = data?.owner?.firstName;
          if (typeof name === "string" && name.trim()) {
            setOwnerFirstName(name.trim());
          }
        }
      })
      .catch(() => {
        setOpen(true);
      });
  }, [params]);

  return (
    <CheckoutModal
      open={open}
      startAtWelcome={atWelcome}
      ownerFirstName={ownerFirstName}
      product={{
        id: "activation",
        title: "فعال‌سازی فروشگاه",
        priceToman: activationToman,
      }}
      activationToman={activationToman}
      onClose={() => setOpen(false)}
    />
  );
}