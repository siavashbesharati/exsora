import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import {
  brandMetadataTitle,
  brandMetadataTitleTemplate,
} from "@/lib/brand";
import {
  appMetadataBase,
  buildOpenGraph,
  buildTwitter,
  SITE_DESCRIPTION,
  siteIcons,
  FAVICON_DIR,
} from "@/lib/site-metadata";
import "./globals.css";

const vazir = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazir",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: appMetadataBase(),
  title: {
    default: brandMetadataTitle,
    template: brandMetadataTitleTemplate,
  },
  description: SITE_DESCRIPTION,
  icons: siteIcons,
  manifest: `${FAVICON_DIR}/site.webmanifest`,
  openGraph: buildOpenGraph(),
  twitter: buildTwitter(),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${vazir.variable} h-full`}>
      <head>
        <meta name="enamad" content="24028517" />
      </head>
      <body className="min-h-full flex flex-col font-sans antialiased bg-white text-zinc-900">
        {children}
      </body>
    </html>
  );
}