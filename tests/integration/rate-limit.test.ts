import { expect, test } from "vitest";
import { consumeRateLimit, recordRateLimitHit } from "@/db";
import { setupDatabase } from "./database";

const sql = setupDatabase();
const key = {
  ipHash: "ab".repeat(32),
  windowStart: new Date("2030-06-03T12:00:00Z"),
};
const request = {
  ...key,
  limit: 3,
  purgeBefore: new Date("2030-06-03T10:00:00Z"),
};

test("hits belong to exactly one client and UTC hour", async () => {
  expect(await recordRateLimitHit(key)).toEqual({ hits: 1 });
  expect(await recordRateLimitHit(key)).toEqual({ hits: 2 });
  expect(await recordRateLimitHit({ ...key, ipHash: "b".repeat(64) })).toEqual({
    hits: 1,
  });
  expect(
    await recordRateLimitHit({
      ...key,
      windowStart: new Date("2030-06-03T13:00:00Z"),
    }),
  ).toEqual({ hits: 1 });
});

test.each(["192.0.2.5", "2001:db8::1", "A".repeat(64), "a".repeat(32)])(
  "neither database entry point nor the table accepts %s",
  async (ipHash) => {
    await expect(recordRateLimitHit({ ...key, ipHash })).rejects.toThrow(
      /64-character lowercase hex sha256/,
    );
    await expect(consumeRateLimit({ ...request, ipHash })).rejects.toThrow(
      /64-character lowercase hex sha256/,
    );
    await expect(
      sql`insert into rate_limit_windows (ip_hash, window_start) values (${ipHash}, now())`,
    ).rejects.toMatchObject({
      constraint_name: "rate_limit_windows_ip_hash_sha256_hex",
    });
  },
);

test.each([0, -1, 1.1])("invalid ceiling %s spends no slot", async (limit) => {
  await expect(consumeRateLimit({ ...request, limit })).rejects.toThrow(
    /positive integer/,
  );
  expect(await sql`select * from rate_limit_windows`).toHaveLength(0);
});

test("only three parallel reservations succeed and refusals cannot trigger cleanup", async () => {
  const results = await Promise.all(
    Array.from({ length: 12 }, () => consumeRateLimit(request)),
  );
  expect(
    results
      .filter((x) => x.allowed)
      .map((x) => x.hits)
      .sort(),
  ).toEqual([1, 2, 3]);
  expect(results.filter((x) => !x.allowed)).toEqual(
    Array(9).fill({ allowed: false, hits: 3 }),
  );
  await recordRateLimitHit({ ...key, windowStart: new Date(0) });
  expect(await consumeRateLimit(request)).toEqual({ allowed: false, hits: 3 });
  const rows =
    await sql`select hits from rate_limit_windows order by window_start`;
  expect(rows.map((row) => row.hits)).toEqual([1, 3]);
});

test("lazy cleanup is strict at the cutoff and part of the reservation transaction", async () => {
  const cutoff = request.purgeBefore;
  await recordRateLimitHit({ ...key, windowStart: cutoff });
  await recordRateLimitHit({
    ...key,
    windowStart: new Date(cutoff.getTime() - 1),
  });
  await expect(
    consumeRateLimit({ ...request, purgeBefore: new Date(NaN) }),
  ).rejects.toThrow();
  expect(await consumeRateLimit(request)).toEqual({ allowed: true, hits: 1 });
  const rows =
    await sql`select window_start from rate_limit_windows order by window_start`;
  expect(rows.map((row) => row.window_start)).toEqual([
    cutoff,
    key.windowStart,
  ]);
});
