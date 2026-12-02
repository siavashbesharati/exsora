import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenantDomainSettings, tenants } from "@/db/schema";

function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}

export function platformStoreUrl(slug: string) {
  const base = process.env.APP_URL ?? "http://localhost:3100";
  return `${base.replace(/\/$/, "")}/${slug}`;
}

export async function getDomainSettings(tenantId: string) {
  const [tenant] = await db
    .select({ slug: tenants.slug })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);

  const [row] = await db
    .select()
    .from(tenantDomainSettings)
    .where(eq(tenantDomainSettings.tenantId, tenantId))
    .limit(1);

  const appHost = (() => {
    try {
      return new URL(process.env.APP_URL ?? "http://localhost:3100").host;
    } catch {
      return "app.exsora.ir";
    }
  })();

  return {
    slug: tenant?.slug ?? "",
    defaultUrl: tenant ? platformStoreUrl(tenant.slug) : "",
    customHost: row?.customHost ?? null,
    status: row?.status ?? null,
    verifiedAt: row?.verifiedAt?.toISOString() ?? null,
    cnameTarget: appHost,
  };
}

export async function saveCustomDomain(tenantId: string, host: string) {
  const customHost = normalizeHost(host);
  if (!customHost || customHost.includes(" ")) {
    throw new Error("دامنه نامعتبر است");
  }

  await db
    .insert(tenantDomainSettings)
    .values({
      tenantId,
      customHost,
      status: "pending",
      verifiedAt: null,
    })
    .onConflictDoUpdate({
      target: tenantDomainSettings.tenantId,
      set: {
        customHost,
        status: "pending",
        verifiedAt: null,
        updatedAt: new Date(),
      },
    });

  return customHost;
}

export async function markDomainVerified(tenantId: string) {
  const [row] = await db
    .select()
    .from(tenantDomainSettings)
    .where(eq(tenantDomainSettings.tenantId, tenantId))
    .limit(1);
  if (!row?.customHost) throw new Error("ابتدا دامنه را ثبت کنید");

  await db
    .update(tenantDomainSettings)
    .set({
      status: "verified",
      verifiedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(tenantDomainSettings.tenantId, tenantId));
}

export async function clearCustomDomain(tenantId: string) {
  await db
    .delete(tenantDomainSettings)
    .where(eq(tenantDomainSettings.tenantId, tenantId));
}