import { TeamMembersPanel } from "@/components/admin/TeamMembersPanel";

export const instant = false;

export default function AdminUsersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">کاربران و تیم</h2>
        <p className="mt-1 text-sm text-zinc-600">
          دعوت همکار با نقش مدیر یا پشتیبانی؛ ورود با OTP همان شماره موبایل.
        </p>
      </div>
      <TeamMembersPanel />
    </div>
  );
}