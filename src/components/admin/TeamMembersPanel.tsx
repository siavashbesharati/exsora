"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadingBlock, LoadingOverlay } from "@/components/ui/Loading";
import { LoadingButton } from "@/components/ui/LoadingButton";

type Member = {
  id: string;
  phone: string;
  role: string;
  roleLabel: string;
  firstName: string | null;
  lastName: string | null;
};

export function TeamMembersPanel() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"manager" | "staff">("staff");

  const load = useCallback(async (retry = true) => {
    setLoading(true);
    const res = await fetch("/api/admin/members");
    const json = await res.json().catch(() => ({}));
    if (res.status === 401 && retry) {
      const resumed = await fetch("/api/auth/resume", { method: "POST" });
      if (resumed.ok) {
        await load(false);
        return;
      }
    }
    if (!res.ok) {
      setError(json.error ?? "خطا");
      setLoading(false);
      return;
    }
    setMembers(json.members as Member[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function invite() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, role }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "خطا");
    else {
      setPhone("");
      setMembers(json.members as Member[]);
    }
    setSaving(false);
  }

  async function remove(memberId: string) {
    if (!confirm("این عضو حذف شود؟")) return;
    setSaving(true);
    const res = await fetch("/api/admin/members", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setError(json.error ?? "حذف نشد");
    else setMembers(json.members as Member[]);
    setSaving(false);
  }

  if (loading) {
    return <LoadingBlock label="بارگذاری تیم…" minHeight="6rem" />;
  }

  return (
    <div className="relative space-y-6">
      {saving ? <LoadingOverlay label="در حال ذخیره…" /> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h3 className="text-sm font-semibold">دعوت همکار</h3>
        <p className="mt-1 text-xs text-zinc-500">
          با همان شماره، ورود به پنل از طریق OTP فعال‌سازی انجام شده است.
        </p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <input
            className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            dir="ltr"
            placeholder="09…"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <select
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            value={role}
            onChange={(e) => setRole(e.target.value as "manager" | "staff")}
          >
            <option value="manager">مدیر</option>
            <option value="staff">پشتیبانی / انبار</option>
          </select>
          <LoadingButton loading={saving} onClick={() => void invite()}>
            افزودن
          </LoadingButton>
        </div>
      </section>

      <ul className="space-y-2">
        {members.map((m) => (
          <li
            key={m.id}
            className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4"
          >
            <div>
              <p className="font-medium" dir="ltr">
                {m.phone}
              </p>
              <p className="text-xs text-zinc-500">{m.roleLabel}</p>
            </div>
            {m.role !== "owner" ? (
              <button
                type="button"
                className="text-xs text-red-600"
                onClick={() => void remove(m.id)}
              >
                حذف
              </button>
            ) : (
              <span className="text-xs text-zinc-400">مالک</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}