"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { advanceStep } from "@/lib/onboarding/client";

export function OwnerForm({
  initialFirst,
  initialLast,
}: {
  initialFirst?: string | null;
  initialLast?: string | null;
}) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(initialFirst ?? "");
  const [lastName, setLastName] = useState(initialLast ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "خطا");
      await advanceStep("payment");
      router.push("/start/payment");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h1 className="text-xl font-bold">اطلاعات مالک فروشگاه</h1>
      <input
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        placeholder="نام"
        required
        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
      />
      <input
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        placeholder="نام خانوادگی"
        required
        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <LoadingButton
        type="submit"
        loading={loading}
        className="w-full rounded-xl bg-primary py-3 text-sm text-white"
      >
        ادامه به پرداخت
      </LoadingButton>
    </form>
  );
}