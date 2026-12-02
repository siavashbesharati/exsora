import { notFound, redirect } from "next/navigation";
import { ComingSoonModule } from "@/components/admin/ComingSoonModule";
import { getModuleBySlug } from "@/lib/admin/modules";

export const instant = false;

export default async function UpcomingModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "customers") redirect("/admin/customers");
  if (slug === "categories") redirect("/admin/categories");
  if (slug === "inventory") redirect("/admin/inventory");
  if (slug === "discounts") redirect("/admin/discounts");
  if (slug === "users") redirect("/admin/users");
  if (slug === "domain") redirect("/admin/domain");
  const mod = getModuleBySlug(slug);
  if (!mod) notFound();
  return <ComingSoonModule module={mod} />;
}