import { DomainSettingsPanel } from "@/components/admin/DomainSettingsPanel";

export const instant = false;

export default function AdminDomainPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">دامنه</h2>
        <p className="mt-1 text-sm text-zinc-600">
          اتصال دامنهٔ اختصاصی به ویترین با رکورد CNAME و تأیید پس از SSL.
        </p>
      </div>
      <DomainSettingsPanel />
    </div>
  );
}