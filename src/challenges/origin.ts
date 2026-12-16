/**
 * The origin check on the anonymous creation write (TASK-28, decision-1).
 *
 * Browsers attach the Origin header to a same-origin form submission;
 * pages on another site cannot forge it. A request without an Origin,
 * with `Origin: null`, or with a foreign Origin is therefore refused
 * before the action touches the database. The target origin is the one
 * the client actually requested: Vercel sets `host` to the domain the
 * client visited (custom domain or per-preview deployment URL) and
 * `x-forwarded-host` to the same value, while `x-forwarded-proto`
 * carries the scheme. Comparing against that per-request origin rather
 * than a fixed SITE_URL keeps Preview deployments working with their
 * per-PR URLs.
 *
 * See Vercel request headers:
 * https://vercel.com/docs/headers/request-headers
 * and OWASP's standard-header origin verification:
 * https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#using-standard-headers-to-verify-origin
 */

const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

function firstHeaderValue(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const first = value.split(",")[0]?.trim();
  return first ? first : null;
}

function parseOrigin(raw: string): string | null {
  const trimmed = raw.trim();
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }
  // Only a serialized origin is accepted: no path, query, fragment,
  // trailing slash, credentials or non-default port spelling.
  if (trimmed !== url.origin) {
    return null;
  }
  return url.origin;
}

/** The origin the request was addressed to, from trusted Vercel proxy
 * headers (or the plain Host header outside a proxy). */
export function requestOrigin(headers: Headers): string | null {
  const host =
    firstHeaderValue(headers.get("x-forwarded-host")) ??
    firstHeaderValue(headers.get("host"));
  if (!host) {
    return null;
  }

  let hostUrl: URL;
  try {
    hostUrl = new URL(`http://${host}`);
  } catch {
    return null;
  }
  if (
    hostUrl.pathname !== "/" ||
    hostUrl.search ||
    hostUrl.hash ||
    hostUrl.username ||
    hostUrl.password
  ) {
    return null;
  }

  const forwardedProto = firstHeaderValue(
    headers.get("x-forwarded-proto"),
  )?.toLowerCase();
  let protocol: "http" | "https";
  if (forwardedProto === "http" || forwardedProto === "https") {
    protocol = forwardedProto;
  } else if (LOOPBACK_HOSTNAMES.has(hostUrl.hostname.toLowerCase())) {
    protocol = "http";
  } else {
    protocol = "https";
  }

  return parseOrigin(`${protocol}://${hostUrl.host}`);
}

/** True only when the request carries a valid Origin equal to the
 * origin it was addressed to. Missing, `null`, malformed and foreign
 * Origins all fail closed. */
export function isAllowedOrigin(headers: Headers): boolean {
  const originHeader = headers.get("origin");
  if (!originHeader) {
    return false;
  }
  const source = parseOrigin(originHeader);
  if (!source) {
    return false;
  }
  const target = requestOrigin(headers);
  return target !== null && source === target;
}
