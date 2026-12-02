/** Public Exsora blog URLs on exsora.ir (not iranexpedia.ir — that is the separate BLOG repo). */
export function marketingSiteBase(): string {
  const fromEnv = process.env.MARKETING_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return "https://exsora.ir";
}

export function blogPublicUrl(slug: string): string {
  return `${marketingSiteBase()}/blog/${slug}`;
}

export function blogIndexUrl(): string {
  return `${marketingSiteBase()}/blog`;
}

export function blogCanonicalUrl(slug: string, _stored?: string | null): string {
  return blogPublicUrl(slug);
}