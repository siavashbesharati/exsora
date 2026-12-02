import Image from "next/image";
import Link from "next/link";
import { BRAND_LOGO_PATH, BRAND_NAME_FA } from "@/lib/brand";

type BrandLogoProps = {
  href?: string;
  className?: string;
  height?: number;
  priority?: boolean;
};

export function BrandLogo({
  href = "/",
  className = "",
  height = 40,
  priority = false,
}: BrandLogoProps) {
  const img = (
    <Image
      src={BRAND_LOGO_PATH}
      alt={BRAND_NAME_FA}
      width={Math.round(height * 3.2)}
      height={height}
      className={`h-9 w-auto max-w-[min(180px,42vw)] object-contain object-right ${className}`}
      priority={priority}
    />
  );

  if (!href) {
    return img;
  }

  return (
    <Link href={href} className="inline-block shrink-0" aria-label={BRAND_NAME_FA}>
      {img}
    </Link>
  );
}