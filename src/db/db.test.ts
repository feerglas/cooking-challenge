import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { CharacterId } from "../illustrations/roster";

import {
  deleteAllRowsForTests,
  getChallengeByShareToken,
  insertCatalogueIngredient,
  insertCategory,
  insertChallenge,
  insertCourse,
  insertCourseIngredient,
  migrateDatabase,
  recordRateLimitHit,
  type NewCourseIngredient,
} from "./index";

/**
 * The database contract (TASK-19): every write and read goes through
 * the data-access module — this file uses no drizzle or postgres import
 * of its own — and the committed migrations carry the constraints the
 * brief demands. The suite applies those migrations itself, so a clean
 * clone needs only `docker compose up -d db` and `npm test`.
 *
 * One file on purpose: the suite resets shared fixtures in beforeAll,
 * and parallel files would race on that reset. Database-using tests
 * stay here until a ticket splits them with their own isolation.
 *
 * The messages a creator sees for these rejections belong to the
 * creator-flow ticket; these tests assert the rejections themselves,
 * matching the database's own words.
 */

// The creator flow owns the real token generator (CSPRNG, base32);
// tests only need tokens that are unique per run and satisfy the
// committed constraint, so one random alphabet character per position.
const ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
const uniqueToken = () => {
  let token = "";
  for (const byte of randomBytes(26)) {
    token += ALPHABET[byte % 32];
  }
  return token;
};

// Shared catalogue fixtures: two tables the seed (TASK-20) will fill
// for real. beforeAll resets them, so fixed slugs stay readable.
const CATEGORY = {
  slug: "vegetables",
  names: { en: "Vegetables", de: "Gemüse", fr: "Légumes", it: "Verdure" },
};
const INGREDIENT = {
  slug: "tomato",
  categorySlug: "vegetables",
  names: { en: "Tomato", de: "Tomate", fr: "Tomate", it: "Pomodoro" },
};

// drizzle wraps the postgres error as its cause, so the server's own
// words — the constraint's name, the trigger's message — are not in
// the top-level message. Rejection assertions match the whole chain.
const serverMessage = (error: unknown): string => {
  const parts: string[] = [];
  for (
    let current = error;
    current;
    current = (current as { cause?: unknown }).cause
  ) {
    parts.push(String((current as Error).message ?? current));
  }
  return parts.join("\n");
};

const expectRejectedWith = async (
  run: () => Promise<unknown>,
  pattern: RegExp,
) => {
  let thrown: unknown;
  try {
    await run();
  } catch (error) {
    thrown = error;
  }
  expect(thrown, "expected the database to reject this write").toBeDefined();
  expect(serverMessage(thrown)).toMatch(pattern);
};

const makeCourse = (
  challengeId: string,
  position: number,
  illustrationId: CharacterId = "tomato",
) =>
  insertCourse({
    challengeId,
    position,
    name: `course ${position}`,
    illustrationId,
  });

beforeAll(async () => {
  await migrateDatabase();
  await deleteAllRowsForTests();
  await insertCategory(CATEGORY);
  await insertCatalogueIngredient(INGREDIENT);
});

afterAll(async () => {
  await deleteAllRowsForTests();
});

describe("the share token constraint (AC #1)", () => {
  it("accepts a 26-character base32 token", async () => {
    const { shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    expect(shareToken).toHaveLength(26);
  });

  it("rejects a token shorter than 26 characters", async () => {
    await expectRejectedWith(
      () => insertChallenge({ shareToken: "ab2def3" }),
      /challenges_share_token_base32/,
    );
  });

  it("rejects characters outside the base32 alphabet", async () => {
    // 26 characters long, but 0, 1, 8 and 9 are not base32.
    await expectRejectedWith(
      () =>
        insertChallenge({
          shareToken: "a0b1c8d9" + uniqueToken().slice(0, 18),
        }),
      /challenges_share_token_base32/,
    );
  });

  it("rejects a token another challenge already uses", async () => {
    const shareToken = uniqueToken();
    await insertChallenge({ shareToken });
    await expectRejectedWith(
      () => insertChallenge({ shareToken }),
      /challenges_share_token_key|duplicate/i,
    );
  });
});

describe("the course limit (AC #3)", () => {
  it("accepts the 10th course and rejects the 11th, keeping the challenge at 10", async () => {
    const { id: challengeId, shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });

    for (let position = 1; position <= 10; position += 1) {
      await makeCourse(challengeId, position);
    }

    await expectRejectedWith(
      () => makeCourse(challengeId, 11),
      /at most 10 courses/,
    );

    // The rejection leaves the ten accepted courses untouched.
    const stored = await getChallengeByShareToken(shareToken);
    expect(stored?.courses).toHaveLength(10);
  });
});

describe("the ingredient limit (AC #3)", () => {
  it("accepts the 5th ingredient of a course and rejects the 6th, keeping the course at 5", async () => {
    const { id: challengeId, shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    const { id: courseId } = await makeCourse(challengeId, 1);

    for (let position = 1; position <= 5; position += 1) {
      await insertCourseIngredient({
        courseId,
        position,
        name: `own ingredient ${position}`,
      });
    }

    await expectRejectedWith(
      () =>
        insertCourseIngredient({ courseId, position: 6, name: "one too many" }),
      /at most 5 ingredients/,
    );

    const stored = await getChallengeByShareToken(shareToken);
    expect(stored?.courses[0]?.ingredients).toHaveLength(5);
  });
});

describe("the same ingredient in several courses (AC #4)", () => {
  it("links one catalogue ingredient to two courses of one challenge, and the read shows both", async () => {
    const { id: challengeId, shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    const first = await makeCourse(challengeId, 1);
    const second = await makeCourse(challengeId, 2, "mushroom");

    await insertCourseIngredient({
      courseId: first.id,
      position: 1,
      catalogueSlug: INGREDIENT.slug,
    });
    await insertCourseIngredient({
      courseId: second.id,
      position: 1,
      catalogueSlug: INGREDIENT.slug,
    });

    const stored = await getChallengeByShareToken(shareToken);
    expect(stored?.courses).toHaveLength(2);
    // The same catalogue reference, reachable under both courses —
    // no uniqueness on it anywhere, by design (doc-3).
    expect(stored?.courses[0]?.ingredients[0]?.catalogueSlug).toBe(
      INGREDIENT.slug,
    );
    expect(stored?.courses[1]?.ingredients[0]?.catalogueSlug).toBe(
      INGREDIENT.slug,
    );
    expect(stored?.courses[1]?.illustrationId).toBe("mushroom");
  });
});

describe("the per-course ingredient source (AC #1)", () => {
  it("rejects a row carrying both a catalogue reference and its own name", async () => {
    const { id: challengeId } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    const { id: courseId } = await makeCourse(challengeId, 1);

    // Deliberately cast around the module's union type: the types are
    // the first line of defence, the committed constraint the second,
    // and this proves the second holds for a caller that ignores the
    // first. The slug exists, so only the one-source check can fire.
    const both = {
      courseId,
      position: 1,
      catalogueSlug: INGREDIENT.slug,
      name: "both at once",
    } as unknown as NewCourseIngredient;
    await expectRejectedWith(() => insertCourseIngredient(both), /one_source/);
  });

  it("rejects a row carrying neither source", async () => {
    const { id: challengeId } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    const { id: courseId } = await makeCourse(challengeId, 1);

    const neither = {
      courseId,
      position: 1,
    } as unknown as NewCourseIngredient;
    await expectRejectedWith(
      () => insertCourseIngredient(neither),
      /one_source/,
    );
  });

  it("rejects a catalogue reference to a row that does not exist", async () => {
    const { id: challengeId } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    const { id: courseId } = await makeCourse(challengeId, 1);

    await expectRejectedWith(
      () =>
        insertCourseIngredient({
          courseId,
          position: 1,
          catalogueSlug: "no-such-ingredient",
        }),
      /foreign key/,
    );
  });
});

describe("the course illustration (AC #7)", () => {
  it("stores the shipped character id and returns it with the challenge", async () => {
    const { id: challengeId, shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    await makeCourse(challengeId, 1, "croissant");

    const stored = await getChallengeByShareToken(shareToken);
    expect(stored?.courses[0]?.illustrationId).toBe("croissant");
  });

  it("rejects an illustration id outside the shipped roster", async () => {
    const { id: challengeId } = await insertChallenge({
      shareToken: uniqueToken(),
    });

    // The roster is artwork, not database content: no constraint could
    // check this, so the write does — with a message naming the id.
    await expect(
      makeCourse(challengeId, 1, "banana" as CharacterId),
    ).rejects.toThrow(/not in the shipped character roster/);
  });
});

describe("the rate-limit table (AC #1)", () => {
  it("counts repeat hits in one window and starts a new window at one", async () => {
    const windowStart = new Date("2026-12-15T10:00:00Z");
    const otherWindow = new Date("2026-12-15T11:00:00Z");

    const first = await recordRateLimitHit({
      ipHash: "test-hash",
      windowStart,
    });
    const second = await recordRateLimitHit({
      ipHash: "test-hash",
      windowStart,
    });
    const fresh = await recordRateLimitHit({
      ipHash: "test-hash",
      windowStart: otherWindow,
    });

    expect(first.hits).toBe(1);
    expect(second.hits).toBe(2);
    expect(fresh.hits).toBe(1);
  });
});
