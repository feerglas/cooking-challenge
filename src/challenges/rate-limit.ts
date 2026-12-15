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
 * (decision-1). Missing headers yield null so the action fails closed.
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
