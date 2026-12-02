import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenants } from "@/db/schema";
import { fetchInstagramProfile } from "@/lib/instagram/boxapi";
import { isInstagramProfilePicUrl, normalizeImageUrl } from "@/lib/images/proxy";

/** HD profile (-19) URLs often fail in <img>; refresh to smaller profile_pic when needed. */
export async function refreshTenantProfileImageIfNeeded(tenantId: string) {
  const [t] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);
  if (!t?.instagramUsername) return t?.profileImageUrl ?? null;

  const current = t.profileImageUrl ? normalizeImageUrl(t.profileImageUrl) : "";
  if (current && !isInstagramProfilePicUrl(current)) {
    return current;
  }

  try {
    const profile = await fetchInstagramProfile(t.instagramUsername);
    const next = profile.profileImageUrl
      ? normalizeImageUrl(profile.profileImageUrl)
      : current;
    if (next && next !== current) {
      await db
        .update(tenants)
        .set({ profileImageUrl: next, updatedAt: new Date() })
        .where(eq(tenants.id, tenantId));
    }
    return next || null;
  } catch {
    return current || null;
  }
}