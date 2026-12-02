import { NextResponse } from "next/server";
import {
  isAllowedExternalImageUrl,
  normalizeImageUrl,
} from "@/lib/images/proxy";

export async function GET(req: Request) {
  const rawParam = new URL(req.url).searchParams.get("url");
  const raw = rawParam ? normalizeImageUrl(rawParam) : "";
  if (!raw || !isAllowedExternalImageUrl(raw)) {
    return NextResponse.json({ error: "URL نامعتبر" }, { status: 400 });
  }

  try {
    const upstream = await fetch(raw, {
      headers: {
        Accept: "image/*,*/*;q=0.8",
        Referer: "https://www.instagram.com/",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(20_000),
    });

    if (!upstream.ok) {
      console.error("[api/img]", upstream.status, raw.slice(0, 120));
      return NextResponse.json(
        { error: `upstream ${upstream.status}` },
        { status: 502 },
      );
    }

    const contentType = upstream.headers.get("content-type") ?? "image/jpeg";
    const bytes = await upstream.arrayBuffer();

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  } catch (e) {
    console.error("[api/img] fetch failed", e);
    return NextResponse.json({ error: "fetch failed" }, { status: 502 });
  }
}