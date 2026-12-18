import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql, TransactionRollbackError } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import {
  validateCatalogue,
  type IngredientCatalogue,
} from "../catalogue/ingredients";
import { seedCatalogue, seedCatalogueFromFile } from "../catalogue/seed";
import { groupCatalogueForLocale } from "../catalogue/display";
import { createChallenge } from "../challenges/create";
import {
  hashClientIp,
  RATE_LIMIT_MAX_CREATIONS,
} from "../challenges/rate-limit";
import { CHARACTER_IDS, type CharacterId } from "../illustrations/roster";
import deMessages from "../../messages/de.json";
import enMessages from "../../messages/en.json";
import frMessages from "../../messages/fr.json";
import itMessages from "../../messages/it.json";

import {
  createChallengeWithCourses,
  getCatalogue,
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
 * web module deliberately exposes no delete path. TASK-37's operator
 * command has separate permissions and an isolated fixture. The suite
 * connection resets the tables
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

// `npm test` is pointed at a throwaway database, not the development
// one. Snapshot anyway: if a run is ever pointed at a database that
// already has rows, put those rows back afterwards, in foreign-key
// order, instead of leaving it empty.
const devTables = [
  schema.categories,
  schema.catalogueIngredients,
  schema.challenges,
  schema.courses,
  schema.courseIngredients,
  schema.rateLimitWindows,
] as const;
let savedDevRows: unknown[][] = [];

const readDevRows = async () => {
  const rows = [];
  for (const table of devTables) {
    rows.push(await cleanupDb.select().from(table));
  }
  return rows;
};

const restoreDevRows = async (saved: unknown[][]) => {
  for (const [index, table] of devTables.entries()) {
    const rows = saved[index];
    if (rows && rows.length > 0) {
      await cleanupDb.insert(table).values(rows);
    }
  }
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
  savedDevRows = await readDevRows();
  await deleteAllRows();
  await insertCategory(CATEGORY);
  await insertCatalogueIngredient(INGREDIENT);
});

afterAll(async () => {
  await deleteAllRows();
  await restoreDevRows(savedDevRows);
});

describe("scheduled privacy cleanup", () => {
  it("uses the strict two-hour boundary and leaves active counters untouched without traffic", async () => {
    // PostgreSQL now() is constant throughout this transaction. Roll back
    // the entire exercise so the fixture never records a real heartbeat.
    await expect(
      cleanupDb.transaction(async (tx) => {
        const windows = schema.rateLimitWindows;
        await tx.insert(windows).values(
          [7201, 7200, 7199, 0].map((age, i) => ({
            ipHash: ipHashOf(`fixture-${i}`),
            windowStart: sql`now() - ${age} * interval '1 second'`,
            hits: i + 1,
          })),
        );
        for (const count of [1, 0]) {
          const [result] = await tx.execute(
            sql`select public.run_privacy_cleanup() as removed`,
          );
          expect(Number(result.removed)).toBe(count);
          const remaining = await tx
            .select({ hits: windows.hits })
            .from(windows)
            .orderBy(windows.windowStart);
          expect(remaining.map((row) => row.hits)).toEqual([2, 3, 4]);
        }
        const [status] = await tx.execute(
          sql`select * from public.privacy_cleanup_status()`,
        );
        expect(status.last_run_seconds).toBe(0);
        expect(status.oldest_window_seconds).toBe(7200);
        tx.rollback();
      }),
    ).rejects.toBeInstanceOf(TransactionRollbackError);
  });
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

describe("the creator flow (TASK-25)", () => {
  const messages = {
    en: enMessages,
    de: deMessages,
    fr: frMessages,
    it: itMessages,
  } as const;

  beforeAll(async () => {
    await seedCatalogueFromFile();
  });

  beforeEach(async () => {
    await cleanupDb.delete(schema.rateLimitWindows);
  });

  const formDataFor = (payload: unknown, locale = "en"): FormData => {
    const formData = new FormData();
    formData.set("locale", locale);
    formData.set(
      "payload",
      typeof payload === "string" ? payload : JSON.stringify(payload),
    );
    return formData;
  };

  const headersFor = (
    ip: string,
    values: Record<string, string> = {},
  ): Headers =>
    new Headers({
      origin: "http://localhost:3000",
      host: "localhost:3000",
      "x-forwarded-for": ip,
      ...values,
    });

  const runCreate = (
    payload: unknown,
    locale = "en",
    options: { headers?: Headers; ip?: string; now?: Date } = {},
  ) =>
    createChallenge(
      { status: "idle" },
      formDataFor(payload, locale),
      options.headers ?? headersFor(options.ip ?? "198.51.100.1"),
      options.now ?? new Date("2026-12-15T12:30:00.000Z"),
    );

  const tokensNow = async () => {
    const rows = await cleanupDb
      .select({ shareToken: schema.challenges.shareToken })
      .from(schema.challenges);
    return rows.map((row) => row.shareToken);
  };

  const newTokenSince = async (before: string[]) => {
    const after = await tokensNow();
    const added = after.filter((token) => !before.includes(token));
    expect(added).toHaveLength(1);
    return added[0]!;
  };

  const course = (overrides: Record<string, unknown> = {}) => ({
    name: "Garden starter",
    illustration: "auto",
    ingredients: [{ kind: "catalogue", slug: "tomato" }],
    ...overrides,
  });

  const payloadOf = (courses: unknown[]) => ({ courses });

  it("reads the seeded catalogue and groups it in the active locale", async () => {
    const rows = await getCatalogue();
    expect(rows.categories).toHaveLength(11);
    expect(rows.ingredients).toHaveLength(103);
    for (const entry of [...rows.categories, ...rows.ingredients]) {
      for (const locale of ["en", "de", "fr", "it"] as const) {
        expect(entry.names[locale].trim()).not.toBe("");
      }
    }

    const display = groupCatalogueForLocale(rows, "de");
    expect(display.groups).toHaveLength(11);
    expect(display.groups[0]?.category).toBe("Gemüse");
    expect(display.slugByName.Tomate).toBe("tomato");
    expect(display.groups.every((group) => group.ingredients.length > 0)).toBe(
      true,
    );
  });

  it("creates a challenge with catalogue and custom ingredients in one transaction", async () => {
    const before = await tokensNow();
    const result = await runCreate(
      payloadOf([
        course({
          name: "Garden starter",
          illustration: "toast",
          ingredients: [
            { kind: "catalogue", slug: "tomato" },
            { kind: "custom", name: "  smoked salt  " },
          ],
        }),
        course({
          name: "Main dish",
          illustration: "auto",
          ingredients: [
            { kind: "catalogue", slug: "tomato" },
            { kind: "custom", name: "barley" },
          ],
        }),
      ]),
    );

    const token = await newTokenSince(before);
    expect(result).toEqual({
      status: "success",
      locale: "en",
      shareToken: token,
    });
    expect(token).toHaveLength(26);
    expect(token).toMatch(/^[A-Z2-7]{26}$/);

    const stored = await getChallengeByShareToken(token);
    expect(stored?.courses).toHaveLength(2);
    expect(stored?.courses[0]?.name).toBe("Garden starter");
    expect(stored?.courses[0]?.illustrationId).toBe("toast");
    expect(stored?.courses[0]?.ingredients).toEqual([
      { position: 1, catalogueSlug: "tomato", name: null },
      { position: 2, catalogueSlug: null, name: "smoked salt" },
    ]);
    // The same catalogue ingredient in two courses (AC #4).
    expect(stored?.courses[1]?.ingredients[0]).toEqual({
      position: 1,
      catalogueSlug: "tomato",
      name: null,
    });
    // Auto resolved once to a concrete shipped character and is frozen.
    const autoIllustration = stored?.courses[1]?.illustrationId;
    expect(autoIllustration).toBeDefined();
    expect(CHARACTER_IDS).toContain(autoIllustration);
    expect(autoIllustration).not.toBe("auto");
    expect(
      (await getChallengeByShareToken(token))?.courses[1]?.illustrationId,
    ).toBe(autoIllustration);
  });

  it("gives each challenge a unique token and resolves Auto per course", async () => {
    const firstBefore = await tokensNow();
    expect((await runCreate(payloadOf([course()]))).status).toBe("success");
    const firstToken = await newTokenSince(firstBefore);

    const secondBefore = await tokensNow();
    expect((await runCreate(payloadOf([course()]))).status).toBe("success");
    const secondToken = await newTokenSince(secondBefore);

    expect(firstToken).not.toBe(secondToken);
    const first = await getChallengeByShareToken(firstToken);
    const second = await getChallengeByShareToken(secondToken);
    expect(CHARACTER_IDS).toContain(first?.courses[0]?.illustrationId);
    expect(CHARACTER_IDS).toContain(second?.courses[0]?.illustrationId);
  });

  it("rolls the whole write back when a row fails inside the transaction", async () => {
    const before = await tokensNow();
    await expectRejectedWith(
      () =>
        createChallengeWithCourses({
          shareToken: uniqueToken(),
          courses: [
            {
              name: "Broken course",
              illustrationId: "tomato",
              ingredients: [{ kind: "catalogue", slug: "no-such-ingredient" }],
            },
          ],
        }),
      /foreign key/i,
    );
    expect(await tokensNow()).toHaveLength(before.length);
  });

  it("refuses zero or eleven courses with a localized message and writes no row", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const before = await tokensNow();
      const zero = await runCreate(payloadOf([]), locale);
      expect(zero).toEqual({
        status: "error",
        formError: messages[locale].ui.addAtLeastOneCourse,
      });
      expect(await tokensNow()).toHaveLength(before.length);

      const eleven = await runCreate(
        payloadOf(Array.from({ length: 11 }, () => course())),
        locale,
      );
      expect(eleven).toEqual({
        status: "error",
        formError: messages[locale].ui.courseLimitNote,
      });
      expect(await tokensNow()).toHaveLength(before.length);
    }
  });

  it("refuses a course with zero or six ingredients and writes no row", async () => {
    let before = await tokensNow();
    const zero = await runCreate(payloadOf([course({ ingredients: [] })]));
    expect(zero).toEqual({
      status: "error",
      courseErrors: [{ ingredientError: enMessages.ui.courseIngredientError }],
    });
    expect(await tokensNow()).toHaveLength(before.length);

    before = await tokensNow();
    const six = await runCreate(
      payloadOf([
        course({
          ingredients: Array.from({ length: 6 }, (_, index) => ({
            kind: "custom",
            name: `ingredient ${index + 1}`,
          })),
        }),
      ]),
    );
    expect(six).toEqual({
      status: "error",
      courseErrors: [{ ingredientError: enMessages.ui.ingredientLimitNote }],
    });
    expect(await tokensNow()).toHaveLength(before.length);
  });

  it("refuses empty or whitespace-only course names in every locale and writes no row", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      for (const name of ["", "   ", "\t\n "]) {
        const before = await tokensNow();
        const result = await runCreate(payloadOf([course({ name })]), locale);
        expect(result).toEqual({
          status: "error",
          courseErrors: [{ nameError: messages[locale].ui.courseNameError }],
        });
        expect(await tokensNow()).toHaveLength(before.length);
      }
    }
  });

  it("refuses an illustration id outside the shipped roster with a localized message and writes no row", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      for (const illustration of ["banana", "", "TOMATO"]) {
        const before = await tokensNow();
        const result = await runCreate(
          payloadOf([course({ illustration })]),
          locale,
        );
        expect(result).toEqual({
          status: "error",
          formError: messages[locale].ui.illustrationError,
        });
        expect(await tokensNow()).toHaveLength(before.length);
      }
    }
  });

  it("refuses duplicates within one course, unknown catalogue slugs and malformed payloads without writing", async () => {
    const before = await tokensNow();

    const duplicate = await runCreate(
      payloadOf([
        course({
          ingredients: [
            { kind: "catalogue", slug: "tomato" },
            { kind: "custom", name: "Tomato" },
          ],
        }),
      ]),
    );
    expect(duplicate).toEqual({
      status: "error",
      courseErrors: [{ ingredientError: enMessages.ui.duplicateIngredient }],
    });

    const unknownSlug = await runCreate(
      payloadOf([
        course({
          ingredients: [{ kind: "catalogue", slug: "no-such-ingredient" }],
        }),
      ]),
    );
    expect(unknownSlug).toEqual({
      status: "error",
      formError: enMessages.ui.createFailed,
    });

    expect(await runCreate("not json")).toEqual({
      status: "error",
      formError: enMessages.ui.createFailed,
    });

    expect(await tokensNow()).toHaveLength(before.length);
  });

  it("refuses a foreign, missing, null or malformed Origin before writing any row", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const missing = headersFor("203.0.113.50");
      missing.delete("origin");
      const foreign = headersFor("203.0.113.50", {
        origin: "https://evil.example",
      });
      const nullOrigin = headersFor("203.0.113.50", { origin: "null" });
      const malformed = headersFor("203.0.113.50", {
        origin: "http://localhost:3000/path",
      });

      for (const headers of [missing, foreign, nullOrigin, malformed]) {
        const challengesBefore = await tokensNow();
        const rateRowsBefore = await cleanupDb
          .select()
          .from(schema.rateLimitWindows);
        const result = await runCreate(payloadOf([course()]), locale, {
          headers,
        });
        expect(result).toEqual({
          status: "error",
          formError: messages[locale].ui.createFailed,
        });
        expect(await tokensNow()).toHaveLength(challengesBefore.length);
        expect(await cleanupDb.select().from(schema.rateLimitWindows)).toEqual(
          rateRowsBefore,
        );
      }
    }
  });

  it("refuses more than the exported hourly limit from one client, and the 11th writes no row", async () => {
    expect(RATE_LIMIT_MAX_CREATIONS).toBe(10);
    const headers = headersFor("203.0.113.20");
    const now = new Date("2026-12-15T10:05:00.000Z");

    for (let hit = 1; hit <= RATE_LIMIT_MAX_CREATIONS; hit += 1) {
      const before = await tokensNow();
      const result = await runCreate(payloadOf([course()]), "en", {
        headers,
        now,
      });
      expect(result.status).toBe("success");
      expect(await tokensNow()).toHaveLength(before.length + 1);
    }

    const beforeEleventh = await tokensNow();
    const rateRowsBefore = await cleanupDb
      .select()
      .from(schema.rateLimitWindows);
    const eleventh = await runCreate(payloadOf([course()]), "en", {
      headers,
      now,
    });
    expect(eleventh).toEqual({
      status: "error",
      formError: enMessages.ui.rateLimitError,
    });
    expect(await tokensNow()).toHaveLength(beforeEleventh.length);
    expect(await cleanupDb.select().from(schema.rateLimitWindows)).toEqual(
      rateRowsBefore,
    );

    // The next hourly window starts fresh for the same client.
    const nextHour = await runCreate(payloadOf([course()]), "en", {
      headers,
      now: new Date("2026-12-15T11:05:00.000Z"),
    });
    expect(nextHour.status).toBe("success");
  });

  it("shows the rate-limit refusal in each active locale", async () => {
    let client = 30;
    for (const locale of ["en", "de", "fr", "it"] as const) {
      client += 1;
      const headers = headersFor(`203.0.113.${client}`);
      const now = new Date("2026-12-15T10:05:00.000Z");
      for (let hit = 1; hit <= RATE_LIMIT_MAX_CREATIONS; hit += 1) {
        expect(
          (
            await runCreate(payloadOf([course()]), locale, {
              headers,
              now,
            })
          ).status,
        ).toBe("success");
      }
      expect(
        await runCreate(payloadOf([course()]), locale, { headers, now }),
      ).toEqual({
        status: "error",
        formError: messages[locale].ui.rateLimitError,
      });
    }
  });

  it("stores no readable IP address, only sha256(salt || ip)", async () => {
    const env = process.env as Record<string, string | undefined>;
    const previousSalt = env.RATE_LIMIT_SALT;
    try {
      env.RATE_LIMIT_SALT = "task-28-test-salt";
      const ip = "203.0.113.77";
      const result = await runCreate(payloadOf([course()]), "en", {
        headers: headersFor(ip),
      });
      expect(result.status).toBe("success");

      const rows = await cleanupDb.select().from(schema.rateLimitWindows);
      const expected = createHash("sha256")
        .update(`${env.RATE_LIMIT_SALT}${ip}`)
        .digest("hex");
      expect(rows).toHaveLength(1);
      expect(rows[0]?.ipHash).toBe(expected);
      expect(rows[0]?.ipHash).toMatch(/^[0-9a-f]{64}$/);
      expect(JSON.stringify(rows)).not.toContain(ip);
    } finally {
      if (previousSalt === undefined) {
        delete env.RATE_LIMIT_SALT;
      } else {
        env.RATE_LIMIT_SALT = previousSalt;
      }
    }
  });

  it("deletes rate-limit windows that ended more than one hour earlier", async () => {
    const oldWindow = new Date("2026-12-15T09:00:00.000Z");
    const recentWindow = new Date("2026-12-15T11:00:00.000Z");
    const now = new Date("2026-12-15T12:30:00.000Z");
    await recordRateLimitHit({
      ipHash: ipHashOf("old client"),
      windowStart: oldWindow,
    });
    await recordRateLimitHit({
      ipHash: ipHashOf("recent client"),
      windowStart: recentWindow,
    });

    const result = await runCreate(payloadOf([course()]), "en", {
      ip: "203.0.113.88",
      now,
    });
    expect(result.status).toBe("success");

    const rows = await cleanupDb.select().from(schema.rateLimitWindows);
    const starts = rows.map((row) => row.windowStart.getTime());
    expect(starts).not.toContain(oldWindow.getTime());
    expect(starts).toContain(recentWindow.getTime());
    expect(rows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ipHash: hashClientIp("203.0.113.88", process.env.RATE_LIMIT_SALT!),
          windowStart: new Date("2026-12-15T12:00:00.000Z"),
        }),
        expect.objectContaining({
          ipHash: ipHashOf("recent client"),
          windowStart: recentWindow,
        }),
      ]),
    );
  });

  it("allows a valid creation on a production-shaped or Vercel runtime once controls pass", async () => {
    const env = process.env as Record<string, string | undefined>;
    const previous = {
      VERCEL: env.VERCEL,
      VERCEL_ENV: env.VERCEL_ENV,
      VERCEL_URL: env.VERCEL_URL,
      NODE_ENV: env.NODE_ENV,
    };
    const restore = (key: keyof typeof previous) => {
      if (previous[key] === undefined) {
        delete env[key];
      } else {
        env[key] = previous[key];
      }
    };
    try {
      env.VERCEL = "1";
      env.VERCEL_ENV = "preview";
      env.NODE_ENV = "production";
      const headers = headersFor("203.0.113.90", {
        origin: "https://cooking-challenge-preview.vercel.app",
        host: "cooking-challenge-preview.vercel.app",
        "x-forwarded-host": "cooking-challenge-preview.vercel.app",
        "x-forwarded-proto": "https",
      });
      const before = await tokensNow();
      delete env.VERCEL_URL;
      const unconfigured = await runCreate(payloadOf([course()]), "en", {
        headers,
      });
      expect(unconfigured.status).toBe("error");
      expect(await tokensNow()).toEqual(before);
      env.VERCEL_URL = "cooking-challenge-preview.vercel.app";
      const preview = await runCreate(payloadOf([course()]), "en", { headers });
      expect(preview.status).toBe("success");
      expect(await tokensNow()).toHaveLength(before.length + 1);

      // A production-shaped runtime without Vercel's optional system
      // variables is no longer refused by the removed TASK-25 guard.
      delete env.VERCEL;
      delete env.VERCEL_ENV;
      delete env.VERCEL_URL;
      const productionHeaders = headersFor("203.0.113.91", {
        origin: "https://cooking-challenge.example",
        host: "cooking-challenge.example",
        "x-forwarded-proto": "https",
      });
      const production = await runCreate(payloadOf([course()]), "en", {
        headers: productionHeaders,
      });
      expect(production.status).toBe("success");
    } finally {
      restore("VERCEL");
      restore("VERCEL_ENV");
      restore("VERCEL_URL");
      restore("NODE_ENV");
    }
  });

  it("allows a direct local dev request without proxy IP headers under the loopback fallback", async () => {
    const env = process.env as Record<string, string | undefined>;
    const previous = {
      NODE_ENV: env.NODE_ENV,
      VERCEL: env.VERCEL,
      VERCEL_ENV: env.VERCEL_ENV,
    };
    const restore = (key: "NODE_ENV" | "VERCEL" | "VERCEL_ENV") => {
      if (previous[key] === undefined) {
        delete env[key];
      } else {
        env[key] = previous[key];
      }
    };
    try {
      env.NODE_ENV = "development";
      delete env.VERCEL;
      delete env.VERCEL_ENV;
      const headers = new Headers({
        origin: "http://localhost:3000",
        host: "localhost:3000",
      });
      const before = await tokensNow();
      const result = await runCreate(payloadOf([course()]), "en", { headers });
      expect(result).toEqual({
        status: "success",
        locale: "en",
        shareToken: await newTokenSince(before),
      });
      expect(await tokensNow()).toHaveLength(before.length + 1);
      const rows = await cleanupDb.select().from(schema.rateLimitWindows);
      expect(rows).toHaveLength(1);
      expect(rows[0]?.ipHash).toBe(
        hashClientIp("127.0.0.1", process.env.RATE_LIMIT_SALT!),
      );
    } finally {
      restore("NODE_ENV");
      restore("VERCEL");
      restore("VERCEL_ENV");
    }
  });

  it("fails closed without a client IP on a deployed runtime, or without the salt", async () => {
    const env = process.env as Record<string, string | undefined>;
    const previous = {
      NODE_ENV: env.NODE_ENV,
      VERCEL: env.VERCEL,
      VERCEL_ENV: env.VERCEL_ENV,
      RATE_LIMIT_SALT: env.RATE_LIMIT_SALT,
    };
    const restore = (key: keyof typeof previous) => {
      if (previous[key] === undefined) {
        delete env[key];
      } else {
        env[key] = previous[key];
      }
    };
    try {
      env.NODE_ENV = "production";
      delete env.VERCEL;
      delete env.VERCEL_ENV;
      const noIp = headersFor("203.0.113.95");
      noIp.delete("x-forwarded-for");
      const before = await tokensNow();
      expect(
        await runCreate(payloadOf([course()]), "en", { headers: noIp }),
      ).toEqual({
        status: "error",
        formError: enMessages.ui.createFailed,
      });
      expect(await tokensNow()).toHaveLength(before.length);

      delete env.RATE_LIMIT_SALT;
      expect(
        await runCreate(payloadOf([course()]), "en", { ip: "203.0.113.96" }),
      ).toEqual({
        status: "error",
        formError: enMessages.ui.createFailed,
      });
      expect(await tokensNow()).toHaveLength(before.length);
      expect(await cleanupDb.select().from(schema.rateLimitWindows)).toEqual(
        [],
      );
    } finally {
      restore("NODE_ENV");
      restore("VERCEL");
      restore("VERCEL_ENV");
      restore("RATE_LIMIT_SALT");
    }
  });
});
