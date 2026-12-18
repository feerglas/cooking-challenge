import { lt, sql } from "drizzle-orm";
import { db } from "@/db/connection";
import { rateLimitWindows as windows } from "@/db/schema";

type WindowKey = { ipHash: string; windowStart: Date };

function checkKey({ ipHash }: WindowKey) {
  if (!/^[0-9a-f]{64}$/.test(ipHash)) {
    throw new Error(
      "ipHash must be the 64-character lowercase hex sha256 digest of the salted client IP",
    );
  }
}

function increment(
  writer: Pick<typeof db, "insert">,
  { ipHash, windowStart }: WindowKey,
  limit?: number,
) {
  return writer
    .insert(windows)
    .values({ ipHash, windowStart })
    .onConflictDoUpdate({
      target: [windows.ipHash, windows.windowStart],
      set: { hits: sql`${windows.hits} + 1` },
      setWhere: limit === undefined ? undefined : lt(windows.hits, limit),
    })
    .returning({ hits: windows.hits });
}

export async function recordRateLimitHit(key: WindowKey) {
  checkKey(key);
  const [counter] = await increment(db, key);
  return counter;
}

export async function consumeRateLimit(
  input: WindowKey & { limit: number; purgeBefore: Date },
) {
  checkKey(input);
  const { limit, purgeBefore } = input;
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error("rate-limit limit must be a positive integer");
  }

  return db.transaction(async (tx) => {
    // A failed conflict predicate returns no row. Refused requests must not
    // advance the counter or sweep expired windows.
    const [counter] = await increment(tx, input, limit);
    if (!counter) return { allowed: false, hits: limit };
    await tx.delete(windows).where(lt(windows.windowStart, purgeBefore));
    return { allowed: true, hits: counter.hits };
  });
}
