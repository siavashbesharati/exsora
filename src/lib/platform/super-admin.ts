import { toE164Iran } from "@/lib/phone";
import { normalizeIrMobile } from "@/lib/sms/smsir";

const DEFAULT_SUPER_ADMIN = "+989120674032";

export function parseSuperAdminPhones(): Set<string> {
  const raw =
    process.env.PLATFORM_SUPER_ADMIN_PHONES?.trim() || DEFAULT_SUPER_ADMIN;
  const set = new Set<string>();
  for (const part of raw.split(/[,;\s]+/)) {
    const p = part.trim();
    if (!p) continue;
    try {
      const mobile = normalizeIrMobile(p);
      set.add(toE164Iran(mobile));
    } catch {
      if (p.startsWith("+")) set.add(p);
    }
  }
  if (set.size === 0) set.add(DEFAULT_SUPER_ADMIN);
  return set;
}

export function isSuperAdminPhone(phoneE164: string): boolean {
  return parseSuperAdminPhones().has(phoneE164);
}