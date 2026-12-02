import { InstagramInboxPanel } from "@/components/admin/InstagramInboxPanel";

export const instant = false;

export default function AdminInstagramInboxPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">صندوق ورودی اینستاگرام</h2>
        <p className="mt-1 text-sm text-zinc-600">
          کامنت‌ها، دایرکت‌ها و پست‌بک‌ها — قبل از اتوماسیون پیشرفته، اینجا ببینید و
          دستی پاسخ دهید.
        </p>
      </div>
      <InstagramInboxPanel />
    </div>
  );
}