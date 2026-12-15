import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import {
  validateCatalogue,
  type IngredientCatalogue,
} from "../catalogue/ingredients";
import { seedCatalogue, seedCatalogueFromFile } from "../catalogue/seed";
import type { CharacterId } from "../illustrations/roster";

import {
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
import * as schema from "./schema";

/**
 * The database contract (TASK-19): every write and read goes through
 * the data-access module — apart from the throwaway cleanup connection
 * below, this file uses no drizzle or postgres import of its own — and
 * the committed migrations carry the constraints the brief demands.
 * The suite applies those migrations itself, so a clean clone needs
 * only `docker compose up -d db` and `npm test`.
 *
 * Cleanup is test-only plumbing, kept here because the production
 * module deliberately exposes no delete path: a challenge is frozen
 * once sent (doc-3, decision-1), so nothing application code can
 * import may delete one. The suite's own connection resets the tables
 * around a run and leaves the local development database as it was.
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

// The rate-limit key as the creator flow will produce it: the hex
// sha256 digest decision-1 specifies. The suite hashes fixed strings,
// never a readable address, and the rejection tests prove the module
// refuses anything that is not such a digest.
const ipHashOf = (value: string) =>
  createHash("sha256").update(value).digest("hex");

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

// The throwaway cleanup connection. It exists only in this test file,
// which application code never imports, and its deletes run in an
// order the foreign keys allow.
const cleanupDb = drizzle(
  postgres(process.env.DATABASE_URL ?? "", { prepare: false, onnotice: false }),
  { schema },
);
const deleteAllRows = async () => {
  await cleanupDb.delete(schema.rateLimitWindows);
  await cleanupDb.delete(schema.courseIngredients);
  await cleanupDb.delete(schema.courses);
  await cleanupDb.delete(schema.challenges);
  await cleanupDb.delete(schema.catalogueIngredients);
  await cleanupDb.delete(schema.categories);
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

beforeAll(async () => {
  await migrateDatabase();
  await deleteAllRows();
  await insertCategory(CATEGORY);
  await insertCatalogueIngredient(INGREDIENT);
});

afterAll(async () => {
  await deleteAllRows();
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
      /at most 10 courses|courses_position_range/,
    );

    // The rejection leaves the ten accepted courses untouched.
    const stored = await getChallengeByShareToken(shareToken);
    expect(stored?.courses).toHaveLength(10);
  });

  it("holds the limit when eleven courses race: ten land, one rejects", async () => {
    const { id: challengeId, shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });

    // Eleven concurrent writes, one per position. Positions 1 to 10
    // are distinct, so the unique position index lets exactly those
    // ten through; position 11 is outside the range, and no count or
    // lock can let a racing writer around either fact.
    const results = await Promise.allSettled(
      Array.from({ length: 11 }, (_, index) =>
        makeCourse(challengeId, index + 1),
      ),
    );

    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(10);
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
        insertCourseIngredient({
          courseId,
          position: 6,
          name: "one too many",
        }),
      /at most 5 ingredients|course_ingredients_position_range/,
    );

    const stored = await getChallengeByShareToken(shareToken);
    expect(stored?.courses[0]?.ingredients).toHaveLength(5);
  });

  it("holds the limit when eight ingredients race: five land, three reject", async () => {
    const { id: challengeId, shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    const { id: courseId } = await makeCourse(challengeId, 1);

    // Eight concurrent writes, one per position. Positions 1 to 5 are
    // distinct, so the unique position index lets exactly those five
    // through; positions 6 to 8 are outside the range. A trigger alone
    // could be raced — every writer could count fewer than five — but
    // unique positions within a checked range cannot be.
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, (_, index) =>
        insertCourseIngredient({
          courseId,
          position: index + 1,
          name: `concurrent ${index + 1}`,
        }),
      ),
    );

    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(5);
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
    const ipHash = ipHashOf("salted client ip");

    const first = await recordRateLimitHit({ ipHash, windowStart });
    const second = await recordRateLimitHit({ ipHash, windowStart });
    const fresh = await recordRateLimitHit({
      ipHash,
      windowStart: otherWindow,
    });

    expect(first.hits).toBe(1);
    expect(second.hits).toBe(2);
    expect(fresh.hits).toBe(1);
  });

  it("rejects a readable IPv4 address instead of a hash", async () => {
    await expect(
      recordRateLimitHit({
        ipHash: "192.168.1.10",
        windowStart: new Date(),
      }),
    ).rejects.toThrow(/64-character lowercase hex sha256/);
  });

  it("rejects a readable IPv6 address instead of a hash", async () => {
    await expect(
      recordRateLimitHit({
        ipHash: "2001:db8::1",
        windowStart: new Date(),
      }),
    ).rejects.toThrow(/64-character lowercase hex sha256/);
  });

  it("rejects a digest in the wrong shape: uppercase and short", async () => {
    await expect(
      recordRateLimitHit({
        ipHash: ipHashOf("salted client ip").toUpperCase(),
        windowStart: new Date(),
      }),
    ).rejects.toThrow(/64-character lowercase hex sha256/);
    await expect(
      recordRateLimitHit({
        ipHash: ipHashOf("salted client ip").slice(0, 32),
        windowStart: new Date(),
      }),
    ).rejects.toThrow(/64-character lowercase hex sha256/);
  });
});

describe("seeding the ingredient catalogue (TASK-20)", () => {
  const CATALOGUE_URL = new URL("../../data/ingredients.json", import.meta.url);
  const rawCatalogue = (): unknown =>
    JSON.parse(readFileSync(CATALOGUE_URL, "utf8"));
  let catalogue: IngredientCatalogue;

  beforeAll(async () => {
    const raw = rawCatalogue();
    catalogue = validateCatalogue(raw);
    await seedCatalogue(raw);
  });

  it("loads data/ingredients.json, grouping ingredients by category slug and upserting both by slug", async () => {
    const categoryRows = await cleanupDb.select().from(schema.categories);
    const ingredientRows = await cleanupDb
      .select()
      .from(schema.catalogueIngredients);

    expect(categoryRows).toHaveLength(catalogue.categories.length);
    for (const category of catalogue.categories) {
      const row = categoryRows.find((entry) => entry.slug === category.slug);
      expect(row).toMatchObject({
        slug: category.slug,
        nameEn: category.names.en,
        nameDe: category.names.de,
        nameFr: category.names.fr,
        nameIt: category.names.it,
      });
    }

    expect(ingredientRows).toHaveLength(catalogue.ingredients.length);
    for (const ingredient of catalogue.ingredients) {
      const row = ingredientRows.find(
        (entry) => entry.slug === ingredient.slug,
      );
      expect(row).toMatchObject({
        slug: ingredient.slug,
        categorySlug: ingredient.categorySlug,
        nameEn: ingredient.names.en,
        nameDe: ingredient.names.de,
        nameFr: ingredient.names.fr,
        nameIt: ingredient.names.it,
      });
    }
  });

  it("a second run neither duplicates nor deletes a catalogue ingredient", async () => {
    const categoryBefore = await cleanupDb
      .select({ slug: schema.categories.slug })
      .from(schema.categories);
    const ingredientBefore = await cleanupDb
      .select({ slug: schema.catalogueIngredients.slug })
      .from(schema.catalogueIngredients);

    const result = await seedCatalogueFromFile();
    expect(result).toEqual({
      categories: catalogue.categories.length,
      ingredients: catalogue.ingredients.length,
    });

    const categoryAfter = await cleanupDb
      .select({ slug: schema.categories.slug })
      .from(schema.categories);
    const ingredientAfter = await cleanupDb
      .select({ slug: schema.catalogueIngredients.slug })
      .from(schema.catalogueIngredients);
    expect(categoryAfter.map((row) => row.slug).sort()).toEqual(
      categoryBefore.map((row) => row.slug).sort(),
    );
    expect(ingredientAfter.map((row) => row.slug).sort()).toEqual(
      ingredientBefore.map((row) => row.slug).sort(),
    );
    expect(new Set(ingredientAfter.map((row) => row.slug)).size).toBe(
      ingredientAfter.length,
    );
  });

  it("upserts existing slugs instead of duplicating them and refreshes their names", async () => {
    const originalCategory = catalogue.categories[0];
    const originalIngredient = catalogue.ingredients.find(
      (ingredient) => ingredient.slug === "tomato",
    );
    expect(originalIngredient).toBeDefined();
    await cleanupDb
      .update(schema.categories)
      .set({ nameEn: "Stale category name" })
      .where(
        // The category slug is the stable upsert key.
        eq(schema.categories.slug, originalCategory.slug),
      );
    await cleanupDb
      .update(schema.catalogueIngredients)
      .set({ nameEn: "Stale ingredient name" })
      .where(
        // The ingredient slug is the stable upsert key.
        eq(schema.catalogueIngredients.slug, originalIngredient!.slug),
      );

    await seedCatalogueFromFile();

    const categoryRows = await cleanupDb.select().from(schema.categories);
    expect(categoryRows).toHaveLength(catalogue.categories.length);
    expect(
      categoryRows.find((row) => row.slug === originalCategory.slug)?.nameEn,
    ).toBe(originalCategory.names.en);

    const ingredientRows = await cleanupDb
      .select()
      .from(schema.catalogueIngredients);
    expect(ingredientRows).toHaveLength(catalogue.ingredients.length);
    expect(
      ingredientRows.find((row) => row.slug === originalIngredient!.slug)
        ?.nameEn,
    ).toBe(originalIngredient!.names.en);
  });

  it("fails and names the slug and the missing locale instead of falling back", async () => {
    const malformedCategory = rawCatalogue() as {
      categories: Array<{ slug: string; names: Record<string, string> }>;
      ingredients: unknown[];
    };
    const category = malformedCategory.categories.find(
      (entry) => entry.slug === "vegetables",
    );
    expect(category).toBeDefined();
    delete category!.names.fr;

    await expect(seedCatalogue(malformedCategory)).rejects.toThrow(
      /category "vegetables" is missing a name for locale "fr"/,
    );

    const malformedIngredient = rawCatalogue() as {
      categories: unknown[];
      ingredients: Array<{ slug: string; names: Record<string, string> }>;
    };
    const ingredient = malformedIngredient.ingredients.find(
      (entry) => entry.slug === "tomato",
    );
    expect(ingredient).toBeDefined();
    delete ingredient!.names.de;

    await expect(seedCatalogue(malformedIngredient)).rejects.toThrow(
      /ingredient "tomato" is missing a name for locale "de"/,
    );

    // Validation runs before any write, so the existing catalogue is
    // unchanged and no fallback name was stored.
    const categoryRows = await cleanupDb.select().from(schema.categories);
    const ingredientRows = await cleanupDb
      .select()
      .from(schema.catalogueIngredients);
    expect(categoryRows).toHaveLength(catalogue.categories.length);
    expect(ingredientRows).toHaveLength(catalogue.ingredients.length);
  });

  it("preserves creator-added ingredients and catalogue rows in use on a reseed", async () => {
    const { id: challengeId, shareToken } = await insertChallenge({
      shareToken: uniqueToken(),
    });
    const { id: courseId } = await makeCourse(challengeId, 1);
    await insertCourseIngredient({
      courseId,
      position: 1,
      // Same text as a catalogue slug: still the creator's own name.
      name: "tomato",
    });
    await insertCourseIngredient({
      courseId,
      position: 2,
      catalogueSlug: "tomato",
    });

    await seedCatalogueFromFile();

    const stored = await getChallengeByShareToken(shareToken);
    expect(stored?.courses[0]?.ingredients).toEqual([
      { position: 1, catalogueSlug: null, name: "tomato" },
      { position: 2, catalogueSlug: "tomato", name: null },
    ]);
    const tomatoRow = await cleanupDb
      .select()
      .from(schema.catalogueIngredients)
      .where(eq(schema.catalogueIngredients.slug, "tomato"));
    expect(tomatoRow).toHaveLength(1);
  });
});
