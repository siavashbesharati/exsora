import { PlatformShell } from "@/components/platform/PlatformShell";
import { requirePlatformAdmin } from "@/lib/platform/require-admin";

export const instant = false;

export default async function PlatformBlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePlatformAdmin();
  return <PlatformShell>{children}</PlatformShell>;
}