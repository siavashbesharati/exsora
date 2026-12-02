import type { Metadata } from "next";
import {
  brandMetadataTitle,
  BRAND_NAME_EN,
  BRAND_NAME_FA,
  BRAND_TAGLINE_FA,
} from "@/lib/brand";

export const FAVICON_DIR = "/assets/favicon";

export const SITE_DESCRIPTION =
  "ساخت فروشگاه اینترنتی از پیج اینستاگرام — بدون نیاز به دانش فنی.";

/** Absolute base for relative `metadata` URLs (OG images, etc.). */
export function appMetadataBase(): URL {
  const raw = process.env.APP_URL?.trim() || "https://app.exsora.ir";
  try {
    return new URL(raw.endsWith("/") ? raw : `${raw}/`);
  } catch {
    return new URL("https://app.exsora.ir/");
  }
}

export const defaultOgImage = {
  url: `${FAVICON_DIR}/web-app-manifest-512x512.png`,
  width: 512,
  height: 512,
  alt: `${BRAND_NAME_FA} (${BRAND_NAME_EN}) — ${BRAND_TAGLINE_FA}`,
} as const;

export const siteIcons: NonNullable<Metadata["icons"]> = {
  icon: [
    { url: `${FAVICON_DIR}/favicon.ico`, sizes: "any" },
    { url: `${FAVICON_DIR}/favicon.svg`, type: "image/svg+xml" },
    {
      url: `${FAVICON_DIR}/favicon-96x96.png`,
      sizes: "96x96",
      type: "image/png",
    },
  ],
  apple: `${FAVICON_DIR}/apple-touch-icon.png`,
};

export function buildOpenGraph(
  partial?: Partial<NonNullable<Metadata["openGraph"]>>,
): NonNullable<Metadata["openGraph"]> {
  const { images, ...rest } = partial ?? {};
  return {
    type: "website",
    locale: "fa_IR",
    siteName: BRAND_NAME_FA,
    title: brandMetadataTitle,
    description: SITE_DESCRIPTION,
    url: "/",
    ...rest,
    images: images ?? [defaultOgImage],
  };
}

export function buildTwitter(
  partial?: Partial<NonNullable<Metadata["twitter"]>>,
): NonNullable<Metadata["twitter"]> {
  return {
    card: "summary",
    title: partial?.title ?? brandMetadataTitle,
    description: partial?.description ?? SITE_DESCRIPTION,
    images: [defaultOgImage.url],
    ...partial,
  };
}