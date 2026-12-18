type Environment = Record<string, string | undefined>;

/** Public links come from deployment configuration, never request headers. */
export function shareOrigin(env: Environment = process.env): string | null {
  const { VERCEL_ENV, VERCEL_URL, SITE_URL } = env;
  let configured = SITE_URL;
  if (VERCEL_ENV === "preview") {
    if (!VERCEL_URL) return null;
    configured = `https://${VERCEL_URL}`;
  }
  if (!configured) return null;

  const url = URL.parse(configured);
  if (!url || ![url.origin, `${url.origin}/`].includes(configured)) return null;
  if (url.protocol === "https:") return url.origin;
  if (
    VERCEL_ENV === "production" ||
    VERCEL_ENV === "preview" ||
    url.protocol !== "http:"
  )
    return null;
  const loopback = ["127.0.0.1", "[::1]", "localhost"];
  return loopback.includes(url.hostname) ? url.origin : null;
}
