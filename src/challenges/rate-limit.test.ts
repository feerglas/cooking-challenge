import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import {
  clientIpForCreation,
  clientIpFromHeaders,
  hashClientIp,
  purgeBeforeFor,
  RATE_LIMIT_MAX_CREATIONS,
  windowStartFor,
} from "./rate-limit";

describe("the creation rate limiter helpers (TASK-28)", () => {
  it("reads the limit from the single exported constant", () => {
    expect(RATE_LIMIT_MAX_CREATIONS).toBe(10);
  });

  it("hashes sha256(RATE_LIMIT_SALT || ip) and never stores the address", () => {
    const digest = hashClientIp("203.0.113.9", "a-local-salt");
    expect(digest).toBe(
      createHash("sha256").update("a-local-salt203.0.113.9").digest("hex"),
    );
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(digest).not.toContain("203.0.113.9");
  });

  it("takes the first x-forwarded-for entry and falls back to x-real-ip", () => {
    expect(
      clientIpFromHeaders(
        new Headers({
          "x-forwarded-for": " 203.0.113.7 , 10.0.0.1",
          "x-real-ip": "198.51.100.1",
        }),
      ),
    ).toBe("203.0.113.7");
    expect(
      clientIpFromHeaders(new Headers({ "x-real-ip": "198.51.100.1" })),
    ).toBe("198.51.100.1");
    expect(clientIpFromHeaders(new Headers())).toBeNull();
  });

  it("uses loopback only for a direct local dev request, never deployed", () => {
    const empty = new Headers();
    expect(clientIpForCreation(empty, { NODE_ENV: "development" })).toBe(
      "127.0.0.1",
    );
    expect(
      clientIpForCreation(empty, {
        NODE_ENV: "development",
        VERCEL: "1",
        VERCEL_ENV: "preview",
      }),
    ).toBeNull();
    expect(clientIpForCreation(empty, { NODE_ENV: "production" })).toBeNull();
    expect(clientIpForCreation(empty, { NODE_ENV: "test" })).toBeNull();
  });

  it("uses one-hour windows and purges windows that ended over an hour earlier", () => {
    const now = new Date("2026-12-15T12:30:15.000Z");
    expect(windowStartFor(now).toISOString()).toBe("2026-12-15T12:00:00.000Z");
    expect(purgeBeforeFor(now).toISOString()).toBe("2026-12-15T10:30:15.000Z");
  });
});
