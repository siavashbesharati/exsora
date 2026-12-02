import { InstagramOpsPanel } from "@/components/admin/InstagramOpsPanel";

export const instant = false;

export default function AdminInstagramOpsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">عملیات اینستاگرام</h2>
        <p className="mt-1 text-sm text-zinc-600">
          صف وب‌هوک، dead letter، پردازش مجدد و ممیزی.
        </p>
      </div>
      <InstagramOpsPanel />
    </div>
  );
}