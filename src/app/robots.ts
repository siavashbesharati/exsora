import type { MetadataRoute } from "next";
import { marketingSiteBase } from "@/lib/blog/marketing-url";

const publicAllow = ["/", "/blog", "/blog/"] as const;
const privateDisallow = [
  "/platform/",
  "/admin/",
  "/start/",
  "/api/",
  "/payment/",
] as const;

export default function robots(): MetadataRoute.Robots {
  const base = marketingSiteBase();
  return {
    rules: [
      {
        userAgent: "OAI-SearchBot",
        allow: [...publicAllow],
        disallow: [...privateDisallow],
      },
      {
        userAgent: "GPTBot",
        disallow: ["/"],
      },
      {
        userAgent: "*",
        allow: [...publicAllow],
        disallow: [...privateDisallow],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base.replace(/^https?:\/\//, ""),
  };
}