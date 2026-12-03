export const DEMO_ENABLED = process.env.DEMO_MODE_ENABLED === "true";
export const DEMO_TENANT_ID = "00000000-0000-4000-8000-000000000002";
export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_TENANT_SLUG = "demo";

export function isDemoTenant(tenantId: string): boolean {
  return tenantId === DEMO_TENANT_ID;
}
