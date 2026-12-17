type Environment = Record<string, string | undefined>;

/** Never derive a link from request headers or use the Preview SITE_URL. */
export function shareOrigin(env: Environment = process.env): string | null {
  const preview = env.VERCEL_ENV === "preview";
  const raw = preview
    ? env.VERCEL_URL && `https://${env.VERCEL_URL}`
    : env.SITE_URL;
  if (!raw) return null;
  const url = URL.parse(raw);
  if (!url || (raw !== url.origin && raw !== `${url.origin}/`)) return null;
  if (url.protocol === "https:") return url.origin;
  return !preview &&
    env.VERCEL_ENV !== "production" &&
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    ? url.origin
    : null;
}
