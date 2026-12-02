import Image from "next/image";
import { BRAND_HERO_LOGO_PATH, BRAND_NAME_FA, BRAND_TAGLINE_FA } from "@/lib/brand";

type BrandHeroLogoProps = {
  className?: string;
  /** Display height in px (width scales automatically). */
  height?: number;
  priority?: boolean;
};

export function BrandHeroLogo({
  className = "",
  height = 88,
  priority = false,
}: BrandHeroLogoProps) {
  return (
    <Image
      src={BRAND_HERO_LOGO_PATH}
      alt={`${BRAND_NAME_FA} — ${BRAND_TAGLINE_FA}`}
      width={Math.round(height * 2.8)}
      height={height}
      className={`mx-auto h-auto w-auto max-w-[min(320px,88vw)] object-contain ${className}`}
      priority={priority}
    />
  );
}