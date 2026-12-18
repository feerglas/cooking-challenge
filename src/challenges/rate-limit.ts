import { createHash } from "node:crypto";

export const RATE_LIMIT_MAX_CREATIONS = 10;

export function hashClientIp(ip: string, salt: string): string {
  return createHash("sha256")
    .update(salt + ip, "utf8")
    .digest("hex");
}

export function clientIpFromHeaders(headers: Headers): string | null {
  const first = headers.get("x-forwarded-for")?.split(",", 1)[0].trim();
  return first || headers.get("x-real-ip")?.trim() || null;
}

export function clientIpForCreation(
  headers: Headers,
  env: Record<string, string | undefined> = process.env,
): string | null {
  // A direct dev server is the only configuration without a trusted proxy.
  const direct =
    env.NODE_ENV === "development" && env.VERCEL !== "1" && !env.VERCEL_ENV;
  return clientIpFromHeaders(headers) ?? (direct ? "127.0.0.1" : null);
}

export function windowStartFor(now: Date): Date {
  const hour = new Date(now);
  hour.setUTCMinutes(0, 0, 0);
  return hour;
}

export function purgeBeforeFor(now: Date): Date {
  // Keep each window for another hour after it closes.
  const cutoff = new Date(now);
  cutoff.setUTCHours(now.getUTCHours() - 2);
  return cutoff;
}
