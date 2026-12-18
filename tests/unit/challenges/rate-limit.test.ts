import { expect, it } from "vitest";
import {
  clientIpForCreation,
  clientIpFromHeaders,
  hashClientIp,
  purgeBeforeFor,
  RATE_LIMIT_MAX_CREATIONS,
  windowStartFor,
} from "@/challenges/rate-limit";

it("keys a window by the SHA-256 of the salt followed by the address", async () => {
  const address = "2001:db8::7";
  const bytes = new TextEncoder().encode(`test-salt${address}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const key = hashClientIp(address, "test-salt");
  expect(key).toBe(Buffer.from(digest).toString("hex"));
  expect(key).toMatch(/^[0-9a-f]{64}$/);
  expect(key).not.toContain(address);
  expect(hashClientIp(address, "other")).not.toBe(key);
});

it("takes the leftmost forwarded address before a real-IP fallback", () => {
  const headers = new Headers({ "x-real-ip": " 192.0.2.10 " });
  expect(clientIpFromHeaders(headers)).toBe("192.0.2.10");
  headers.set("x-forwarded-for", ", 192.0.2.5");
  expect(clientIpFromHeaders(headers)).toBe("192.0.2.10");
  headers.set("x-forwarded-for", " 192.0.2.3 , 192.0.2.5");
  expect(clientIpFromHeaders(headers)).toBe("192.0.2.3");
  expect(clientIpForCreation(headers, { NODE_ENV: "development" })).toBe(
    "192.0.2.3",
  );
});

it("shares a local bucket only when running directly in development", () => {
  const headers = new Headers();
  const dev = { NODE_ENV: "development" };
  expect(clientIpFromHeaders(headers)).toBeNull();
  expect(clientIpForCreation(headers, dev)).toBe("127.0.0.1");
  for (const env of [
    {},
    { NODE_ENV: "production" },
    { NODE_ENV: "test" },
    { ...dev, VERCEL: "1" },
    { ...dev, VERCEL_ENV: "preview" },
  ]) {
    expect(clientIpForCreation(headers, env)).toBeNull();
  }
});

it("allows ten per UTC hour and expires only windows closed for more than an hour", () => {
  expect(RATE_LIMIT_MAX_CREATIONS).toBe(10);
  const last = new Date("2027-01-01T00:59:59.999Z");
  const next = new Date(last.getTime() + 1);
  expect(windowStartFor(last).toISOString()).toBe("2027-01-01T00:00:00.000Z");
  expect(purgeBeforeFor(last).toISOString()).toBe("2026-12-31T22:59:59.999Z");
  expect(windowStartFor(next)).toEqual(next);
  expect(purgeBeforeFor(next).toISOString()).toBe("2026-12-31T23:00:00.000Z");
  expect(last.toISOString()).toBe("2027-01-01T00:59:59.999Z");
});
