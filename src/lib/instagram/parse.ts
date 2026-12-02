const IG_URL =
  /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([a-zA-Z0-9._]+)\/?(?:\?.*)?$/i;

export function parseInstagramUsername(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("@")) {
    const u = trimmed.slice(1).trim();
    return /^[a-zA-Z0-9._]{1,30}$/.test(u) ? u.toLowerCase() : null;
  }
  const match = trimmed.match(IG_URL);
  if (match?.[1] && !["p", "reel", "tv", "stories"].includes(match[1].toLowerCase())) {
    return match[1].toLowerCase();
  }
  if (/^[a-zA-Z0-9._]{1,30}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  return null;
}