import { logCurl } from "@/lib/debug/http-log";

const DATA_BASE = "https://boxapi.ir/api/instagram";

type Envelope<T> = {
  status?: string;
  response?: {
    status_code?: number;
    body?: T;
  };
};

type ProfileBody = {
  status?: string;
  user?: {
    username?: string;
    full_name?: string;
    biography?: string;
    profile_pic_url?: string;
    hd_profile_pic_url_info?: { url?: string };
    external_url?: string;
    is_private?: boolean;
    media_count?: number;
  };
};

type MediaBody = {
  status?: string;
  items?: Array<{
    pk?: string | number;
    id?: string;
    caption?: { text?: string } | null;
    image_versions2?: { candidates?: Array<{ url?: string }> };
    media_type?: number;
  }>;
};

function token(): string {
  const t = process.env.BOXAPI_DATA_TOKEN;
  if (!t) throw new Error("BOXAPI_DATA_TOKEN is not configured");
  return t;
}

async function post<T>(
  path: string,
  body: Record<string, unknown>,
  kind: "profile" | "media",
): Promise<T> {
  const url = `${DATA_BASE}${path}`;
  const bearer = token();

  logCurl(`BoxAPI Data API ${kind}`, {
    method: "POST",
    url,
    headers: {
      Authorization: `Bearer ${bearer}`,
      "Content-Type": "application/json",
    },
    body,
  });

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${bearer}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });

  const rawText = await res.text();
  if (!res.ok) {
    console.error(`BoxAPI HTTP ${res.status}`, rawText.slice(0, 2000));
    throw new Error(`BoxAPI HTTP ${res.status}`);
  }

  let data: Envelope<T>;
  try {
    data = JSON.parse(rawText) as Envelope<T>;
  } catch {
    throw new Error("BoxAPI invalid JSON");
  }

  if (data.status !== "done" || data.response?.status_code !== 200) {
    console.error("BoxAPI envelope error", JSON.stringify(data).slice(0, 2000));
    throw new Error("Instagram data unavailable");
  }

  if (kind === "profile") {
    if ((data.response?.body as ProfileBody)?.status !== "ok") {
      throw new Error("Instagram profile unavailable or private");
    }
  }

  return data.response!.body as T;
}

export async function fetchInstagramProfile(username: string) {
  const body = await post<ProfileBody>(
    "/user/get_info_by_username",
    { username },
    "profile",
  );
  const u = body.user;
  if (!u) throw new Error("Profile not found");
  if (u.is_private) {
    throw new Error("این پیج خصوصی است — امکان استخراج خودکار وجود ندارد");
  }
  // Smaller profile_pic embeds in third-party <img> more reliably than HD (-19) URLs.
  const avatar =
    u.profile_pic_url || u.hd_profile_pic_url_info?.url || undefined;
  return {
    username: u.username ?? username,
    displayName: u.full_name ?? username,
    biography: u.biography ?? "",
    profileImageUrl: avatar,
    externalUrl: u.external_url ?? undefined,
  };
}

export async function fetchInstagramMedia(username: string, count = 12) {
  const body = await post<MediaBody>(
    "/user/get_media_by_username",
    { username, count: Math.min(count, 12) },
    "media",
  );
  const items = body.items ?? [];
  return items
    .filter((m) => m.media_type === 1 || m.media_type === 2)
    .map((m, index) => {
      const caption = m.caption?.text?.trim() ?? "";
      const lines = caption.split("\n").map((l) => l.trim()).filter(Boolean);
      const title = lines[0]?.slice(0, 120) || `محصول ${index + 1}`;
      const imageUrl =
        m.image_versions2?.candidates?.[0]?.url ?? undefined;
      return {
        instagramMediaId: String(m.id ?? m.pk ?? index),
        title,
        description: caption,
        coverUrl: imageUrl,
        sortOrder: index,
      };
    })
    .filter((p) => p.coverUrl);
}