/** Instagram / Meta CDNs (subdomains allowed). */
const ALLOWED_HOST =
  /(?:^|\.)(?:cdninstagram\.com|fbcdn\.net|instagram\.com|fbsbx\.com)$/i;

const PROFILE_PIC_PATH = /\/v\/t51\.\d+-19\//i;

export function normalizeImageUrl(url: string): string {
  return url.trim().replace(/&amp;/g, "&");
}

export function isAllowedExternalImageUrl(url: string): boolean {
  try {
    const parsed = new URL(normalizeImageUrl(url));
    return parsed.protocol === "https:" && ALLOWED_HOST.test(parsed.hostname);
  } catch {
    return false;
  }
}

export function isInstagramProfilePicUrl(url: string): boolean {
  const n = normalizeImageUrl(url);
  return PROFILE_PIC_PATH.test(n) || /profile_pic/i.test(n);
}

function isLocalDevHost(): boolean {
  if (typeof window !== "undefined") {
    const h = window.location.hostname;
    return h === "localhost" || h === "127.0.0.1";
  }
  if (process.env.FORCE_IMAGE_PROXY === "true") return true;
  if (process.env.DISABLE_IMAGE_PROXY === "true") return false;
  const app = (process.env.APP_URL ?? "").toLowerCase();
  return (
    app.includes("localhost") ||
    app.includes("127.0.0.1") ||
    app.startsWith("http://")
  );
}

export function imageProxyUrl(url: string): string {
  return `/api/img?url=${encodeURIComponent(normalizeImageUrl(url))}`;
}

export type ImageDisplayKind = "media" | "avatar";

/**
 * Avatars: try CDN in the browser first (small profile_pic URLs embed more reliably than HD).
 * On error, RemoteImage falls back to /api/img. Local dev uses proxy first (Meta blocks localhost).
 */
export function proxiedImageUrl(
  url: string | null | undefined,
  kind: ImageDisplayKind = "media",
): string | null {
  const normalized = url ? normalizeImageUrl(url) : "";
  if (!normalized) return null;
  if (!isAllowedExternalImageUrl(normalized)) return normalized;

  if (isLocalDevHost()) {
    return imageProxyUrl(normalized);
  }

  if (kind === "avatar") {
    return normalized;
  }

  return normalized;
}

export function avatarProxyFallback(url: string | null | undefined): string | null {
  const normalized = url ? normalizeImageUrl(url) : "";
  if (!normalized || !isAllowedExternalImageUrl(normalized)) return null;
  return imageProxyUrl(normalized);
}

export function directImageUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  return normalizeImageUrl(url);
}