"use client";

import { useEffect, useState } from "react";
import {
  avatarProxyFallback,
  directImageUrl,
  type ImageDisplayKind,
  proxiedImageUrl,
} from "@/lib/images/proxy";

type Props = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  /** When set, image is absolutely positioned to fill a relative parent. */
  fill?: boolean;
  kind?: ImageDisplayKind;
  priority?: boolean;
};

export function RemoteImage({
  src,
  alt,
  className,
  fill,
  kind = "media",
  priority,
}: Props) {
  const primary = proxiedImageUrl(src, kind);
  const proxyFallback = kind === "avatar" ? avatarProxyFallback(src) : null;
  const direct = directImageUrl(src);
  const [imgSrc, setImgSrc] = useState(primary);

  useEffect(() => {
    setImgSrc(proxiedImageUrl(src, kind));
  }, [src, kind]);

  if (!primary) return null;

  const layoutClass = fill
    ? "absolute inset-0 h-full w-full object-cover"
    : "";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={primary}
      src={imgSrc ?? primary}
      alt={alt}
      className={`${layoutClass} ${className ?? ""}`.trim()}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (proxyFallback && imgSrc !== proxyFallback) {
          setImgSrc(proxyFallback);
          return;
        }
        if (direct && imgSrc !== direct && primary !== direct) {
          setImgSrc(direct);
        }
      }}
    />
  );
}