import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminTenant } from "@/lib/admin/require-tenant";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { tenant } = await requireAdminTenant();

  return (
    <AdminShell displayName={tenant.displayName} slug={tenant.slug}>
      {children}
    </AdminShell>
  );
}