function first(headers: Headers, key: string) {
  return headers.get(key)?.split(",", 1)[0].trim();
}

function serializedOrigin(text: string): string | null {
  const url = URL.parse(text);
  if (!url || url.origin !== text) return null;
  return url.protocol === "https:" || url.protocol === "http:" ? text : null;
}

/** Compare against the host being visited, including per-deployment domains. */
export function requestOrigin(headers: Headers): string | null {
  const host = first(headers, "x-forwarded-host") || first(headers, "host");
  if (!host) return null;

  const target = URL.parse(`http://${host}`);
  if (
    !target ||
    target.pathname !== "/" ||
    target.search ||
    target.hash ||
    target.username ||
    target.password
  )
    return null;

  const forwarded = first(headers, "x-forwarded-proto")?.toLowerCase();
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
  const scheme =
    forwarded === "http" || forwarded === "https"
      ? forwarded
      : local
        ? "http"
        : "https";
  return serializedOrigin(`${scheme}://${target.host}`);
}

export function isAllowedOrigin(headers: Headers): boolean {
  const source = serializedOrigin(headers.get("origin")?.trim() ?? "");
  return source !== null && source === requestOrigin(headers);
}
