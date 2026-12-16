import { createHash } from "node:crypto";

/**
 * The abuse-control arithmetic of the creation write (TASK-28,
 * decision-1). The one tunable limit lives in the single exported
 * constant below; the window is one UTC hour and the data-access module
 * owns the atomic count and lazy purge.
 */
export const RATE_LIMIT_MAX_CREATIONS = 10;

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const PURGE_GRACE_MS = 60 * 60 * 1000;

/** `sha256(RATE_LIMIT_SALT || ip)` in lowercase hex (decision-1). The
 * readable address never reaches the table. */
export function hashClientIp(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}${ip}`).digest("hex");
}

/**
 * The client address: the first entry of `x-forwarded-for`, which
 * Vercel overwrites, with `x-real-ip` as the local fallback
 * (decision-1). Missing headers yield null.
 */
export function clientIpFromHeaders(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = headers.get("x-real-ip")?.trim();
  return realIp ? realIp : null;
}

/**
 * The client address used by the creation rate limiter (TASK-28).
 * Deployed runtimes must carry the Vercel proxy headers and fail closed
 * when they are absent. A direct local `next dev` connection has no
 * proxy and sends neither header, so the explicitly local development
 * runtime (NODE_ENV=development with no Vercel marker) falls back to
 * the loopback address; the local bucket is still salted and limited
 * like any other. Any production-shaped or Vercel runtime keeps the
 * fail-closed refusal.
 */
export function clientIpForCreation(
  headers: Headers,
  env: Record<string, string | undefined> = process.env,
): string | null {
  const ip = clientIpFromHeaders(headers);
  if (ip) {
    return ip;
  }
  const deployed = env.VERCEL === "1" || Boolean(env.VERCEL_ENV);
  if (!deployed && env.NODE_ENV === "development") {
    return "127.0.0.1";
  }
  return null;
}

/** The start of the one-hour window containing `now`. */
export function windowStartFor(now: Date): Date {
  return new Date(
    Math.floor(now.getTime() / RATE_LIMIT_WINDOW_MS) * RATE_LIMIT_WINDOW_MS,
  );
}

/**
 * Rows whose one-hour window ended more than one hour before `now`:
 * `windowStart + 1h < now - 1h`, i.e. `windowStart < now - 2h`
 * (TASK-28 AC #4). A creation purges exactly these rows.
 */
export function purgeBeforeFor(now: Date): Date {
  return new Date(now.getTime() - RATE_LIMIT_WINDOW_MS - PURGE_GRACE_MS);
}
