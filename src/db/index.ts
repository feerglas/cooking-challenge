import { asc, eq, inArray, lt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

import { CHARACTER_IDS, type CharacterId } from "../illustrations/roster";

import * as schema from "./schema";

/**
 * The data-access module (TASK-19 AC #5): every table is reached
 * through this file and nothing else queries the database. It connects
 * with `DATABASE_URL` — the pooled connection in the hosted
 * environments — and disables prepared statements, as Neon's pooler
 * requires (decision-1). Migrations connect differently: `npm run
 * db:migrate` runs drizzle-kit against the unpooled `DIRECT_URL`.
 *
 * Callers import the exported functions, never a client or a table:
 * the drizzle instance stays private, so a query cannot appear outside
 * this module, and ESLint forbids importing the driver or the ORM
 * anywhere else in `src/`.
 *
 * Errors propagate raw. Database rejections — the share-token
 * constraint, the course and ingredient limits, the one-source rule —
 * surface as postgres errors; the creator-flow ticket owns which
 * message a creator sees. The errors this module adds are its own
 * guards at the boundary: the missing-connection variable, an
 * illustration id that is not in the shipped roster (the roster is
 * application artwork, and no table can hold it), and an ip hash that
 * is not the salted sha256 digest the rate-limit table is keyed by.
 */

// Narrowed once, for every scope that follows: the module refuses to
// load without the variable, and the functions below can treat the
// URL as a string.
function requireDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set — copy .env.example to .env.local (README, Database).",
    );
  }
  return url;
}

const databaseUrl = requireDatabaseUrl();

const client = postgres(databaseUrl, { prepare: false });
const db = drizzle(client, { schema });

/** A name in each of the four interface languages (doc-3). */
export type LocalizedNames = {
  en: string;
  de: string;
  fr: string;
  it: string;
};

/** One ingredient of one course: a catalogue row, or the creator's own
 * name for it — exactly one of the two, stored as written. */
export type NewCourseIngredient =
  | { courseId: string; position: number; catalogueSlug: string }
  | { courseId: string; position: number; name: string };

/** One course as the challenge view renders it: its ingredients in the
 * creator's order. No internal ids — the share token addresses the
 * challenge, and a course needs no identity of its own to display. */
export type StoredCourseIngredient = {
  position: number;
  catalogueSlug: string | null;
  name: string | null;
};

export type StoredCourse = {
  position: number;
  name: string;
  /** One shipped character id, fixed when the challenge was written. */
  illustrationId: string;
  ingredients: StoredCourseIngredient[];
};

/** One challenge with its courses and their ingredients, in order —
 * display fields only, so nothing internal can leak into a public
 * response. */
export type StoredChallenge = {
  shareToken: string;
  createdAt: Date;
  courses: StoredCourse[];
};

/** One ingredient to write as part of a new challenge: a catalogue
 * reference by stable slug or the creator's own trimmed name. */
export type NewChallengeIngredient =
  { kind: "catalogue"; slug: string } | { kind: "custom"; name: string };

/** One course to write as part of a new challenge. */
export type NewChallengeCourse = {
  name: string;
  illustrationId: CharacterId;
  ingredients: NewChallengeIngredient[];
};

/** The seeded catalogue as the data-access module returns it: rows in
 * stable slug order, with all four localized names. */
export type StoredCatalogue = {
  categories: Array<{ slug: string; names: LocalizedNames }>;
  ingredients: Array<{
    slug: string;
    categorySlug: string;
    names: LocalizedNames;
  }>;
};

/**
 * Applies the committed migrations in `drizzle/` to the database
 * `DATABASE_URL` points at. The test suite runs this so a clean clone
 * with only `docker compose up -d db` has a schema to test against;
 * the deliberate pre-release step remains `npm run db:migrate`, which
 * applies the same files through drizzle-kit against `DIRECT_URL`.
 *
 * A dedicated, notice-silent connection: the migrator re-runs its
 * bookkeeping CREATEs as IF NOT EXISTS, so an already-migrated
 * database answers with two harmless NOTICEs on every run, and the
 * app's own client keeps logging whatever the server sends it.
 */
export async function migrateDatabase(): Promise<void> {
  const migrationClient = postgres(databaseUrl, {
    prepare: false,
    onnotice: false,
  });
  try {
    await migrate(drizzle(migrationClient, { schema }), {
      migrationsFolder: "drizzle",
    });
  } finally {
    await migrationClient.end();
  }
}

/**
 * One category of the shipped catalogue, keyed by the stable slug the
 * seed upserts by (TASK-20).
 */
export async function insertCategory(input: {
  slug: string;
  names: LocalizedNames;
}): Promise<void> {
  await db.insert(schema.categories).values({
    slug: input.slug,
    nameEn: input.names.en,
    nameDe: input.names.de,
    nameFr: input.names.fr,
    nameIt: input.names.it,
  });
}

/** One catalogue ingredient, under its category, by stable slug. */
export async function insertCatalogueIngredient(input: {
  slug: string;
  categorySlug: string;
  names: LocalizedNames;
}): Promise<void> {
  await db.insert(schema.catalogueIngredients).values({
    slug: input.slug,
    categorySlug: input.categorySlug,
    nameEn: input.names.en,
    nameDe: input.names.de,
    nameFr: input.names.fr,
    nameIt: input.names.it,
  });
}

/**
 * Upserts the shipped catalogue by slug in one transaction (TASK-20):
 * categories first, then every ingredient under the category it belongs
 * to. Categories and ingredients are identified only by their stable
 * slug, so a second run updates the same rows instead of duplicating
 * them, and nothing is deleted — a creator's ingredient lives on the
 * course row as a name, not in these tables, so it is never overwritten
 * (TASK-19 schema; doc-3). The foreign key keeps an ingredient in use
 * from being deleted before this function ever runs.
 */
export async function upsertCatalogue(input: {
  categories: Array<{ slug: string; names: LocalizedNames }>;
  ingredientsByCategory: Array<{
    categorySlug: string;
    ingredients: Array<{ slug: string; names: LocalizedNames }>;
  }>;
}): Promise<void> {
  await db.transaction(async (tx) => {
    for (const category of input.categories) {
      await tx
        .insert(schema.categories)
        .values({
          slug: category.slug,
          nameEn: category.names.en,
          nameDe: category.names.de,
          nameFr: category.names.fr,
          nameIt: category.names.it,
        })
        .onConflictDoUpdate({
          target: schema.categories.slug,
          set: {
            nameEn: category.names.en,
            nameDe: category.names.de,
            nameFr: category.names.fr,
            nameIt: category.names.it,
          },
        });
    }

    for (const group of input.ingredientsByCategory) {
      for (const ingredient of group.ingredients) {
        await tx
          .insert(schema.catalogueIngredients)
          .values({
            slug: ingredient.slug,
            categorySlug: group.categorySlug,
            nameEn: ingredient.names.en,
            nameDe: ingredient.names.de,
            nameFr: ingredient.names.fr,
            nameIt: ingredient.names.it,
          })
          .onConflictDoUpdate({
            target: schema.catalogueIngredients.slug,
            set: {
              categorySlug: group.categorySlug,
              nameEn: ingredient.names.en,
              nameDe: ingredient.names.de,
              nameFr: ingredient.names.fr,
              nameIt: ingredient.names.it,
            },
          });
      }
    }
  });
}

/** Closes the module's connection pool; the seed CLI calls this so the
 * process exits as soon as its work is done. */
export async function closeDatabase(): Promise<void> {
  await client.end();
}

/**
 * One challenge, identified only by its share token: the 128-bit
 * CSPRNG value in base32 that the creator flow generates. The database
 * rejects a token that is shorter than 26 base32 characters or already
 * used; this module does not pre-check either, so the constraint is
 * the guard that is tested.
 */
export async function insertChallenge(input: {
  shareToken: string;
}): Promise<{ id: string; shareToken: string }> {
  const [row] = await db
    .insert(schema.challenges)
    .values({ shareToken: input.shareToken })
    .returning({
      id: schema.challenges.id,
      shareToken: schema.challenges.shareToken,
    });
  return row;
}

/**
 * One course of a challenge. The illustration id must be one the
 * application ships: the creation write resolves the creator's Auto
 * choice before it gets here, and this check is the last line between
 * arbitrary text and a column the challenge view renders forever
 * (TASK-19 AC #7).
 */
export async function insertCourse(input: {
  challengeId: string;
  position: number;
  name: string;
  illustrationId: CharacterId;
}): Promise<{ id: string }> {
  if (!(CHARACTER_IDS as readonly string[]).includes(input.illustrationId)) {
    throw new Error(
      `illustrationId "${input.illustrationId}" is not in the shipped character roster`,
    );
  }
  const [row] = await db
    .insert(schema.courses)
    .values(input)
    .returning({ id: schema.courses.id });
  return row;
}

/**
 * One ingredient of one course: a catalogue reference or the creator's
 * own name, at most five per course. The database rejects a row with
 * both sources or neither, and the 6th ingredient of a course.
 */
export async function insertCourseIngredient(
  input: NewCourseIngredient,
): Promise<{ id: string }> {
  const [row] = await db
    .insert(schema.courseIngredients)
    .values({
      courseId: input.courseId,
      position: input.position,
      catalogueSlug: "catalogueSlug" in input ? input.catalogueSlug : null,
      name: "name" in input ? input.name : null,
    })
    .returning({ id: schema.courseIngredients.id });
  return row;
}

/**
 * The seeded catalogue for the create screen (TASK-25), read through
 * the one data-access module. Categories and ingredients are ordered
 * by slug here; the display layer restores the shipped file's order.
 */
export async function getCatalogue(): Promise<StoredCatalogue> {
  const categoryRows = await db
    .select()
    .from(schema.categories)
    .orderBy(asc(schema.categories.slug));
  const ingredientRows = await db
    .select()
    .from(schema.catalogueIngredients)
    .orderBy(asc(schema.catalogueIngredients.slug));

  return {
    categories: categoryRows.map((row) => ({
      slug: row.slug,
      names: {
        en: row.nameEn,
        de: row.nameDe,
        fr: row.nameFr,
        it: row.nameIt,
      },
    })),
    ingredients: ingredientRows.map((row) => ({
      slug: row.slug,
      categorySlug: row.categorySlug,
      names: {
        en: row.nameEn,
        de: row.nameDe,
        fr: row.nameFr,
        it: row.nameIt,
      },
    })),
  };
}

/**
 * Writes one whole challenge - its challenge row, every course and
 * every ingredient - in one transaction (TASK-25). A failure anywhere
 * rolls the challenge back, so no half-built challenge or rowless
 * course can ever exist. The application-level minimums (at least one
 * course, at least one ingredient per course) are checked here too,
 * beside the database's maximum triggers and unique position indexes.
 */
export async function createChallengeWithCourses(input: {
  shareToken: string;
  courses: NewChallengeCourse[];
}): Promise<{ id: string; shareToken: string }> {
  if (input.courses.length < 1 || input.courses.length > 10) {
    throw new Error("a challenge must have between 1 and 10 courses");
  }
  for (const course of input.courses) {
    if (!(CHARACTER_IDS as readonly string[]).includes(course.illustrationId)) {
      throw new Error(
        `illustrationId "${course.illustrationId}" is not in the shipped character roster`,
      );
    }
    if (course.ingredients.length < 1 || course.ingredients.length > 5) {
      throw new Error("a course must have between 1 and 5 ingredients");
    }
  }

  return db.transaction(async (tx) => {
    const [challenge] = await tx
      .insert(schema.challenges)
      .values({ shareToken: input.shareToken })
      .returning({
        id: schema.challenges.id,
        shareToken: schema.challenges.shareToken,
      });

    for (const [courseIndex, course] of input.courses.entries()) {
      const [courseRow] = await tx
        .insert(schema.courses)
        .values({
          challengeId: challenge.id,
          position: courseIndex + 1,
          name: course.name,
          illustrationId: course.illustrationId,
        })
        .returning({ id: schema.courses.id });

      for (const [
        ingredientIndex,
        ingredient,
      ] of course.ingredients.entries()) {
        await tx.insert(schema.courseIngredients).values({
          courseId: courseRow.id,
          position: ingredientIndex + 1,
          catalogueSlug:
            ingredient.kind === "catalogue" ? ingredient.slug : null,
          name: ingredient.kind === "custom" ? ingredient.name : null,
        });
      }
    }

    return challenge;
  });
}

/** The sha256 hex form the rate-limit key must take: 64 lowercase
 * hexadecimal characters, as `sha256(RATE_LIMIT_SALT || ip)` digests
 * produce. Anything else — a readable address above all — is rejected
 * before it can reach the table. */
const IP_HASH_SHA256_HEX = /^[0-9a-f]{64}$/;

/**
 * Counts one creation against a rate-limit window: the salted IP hash
 * and the window's start identify the row, and a repeat hit within the
 * same window increments it. The caller hashes the address
 * (decision-1: `sha256(RATE_LIMIT_SALT || ip)`); this boundary checks
 * the shape, so no readable address is ever persisted, and the
 * committed check constraint is the backstop behind it. The limit
 * itself, and the lazy purge of old windows, belong to the creator
 * flow.
 */
export async function recordRateLimitHit(input: {
  ipHash: string;
  windowStart: Date;
}): Promise<{ hits: number }> {
  if (!IP_HASH_SHA256_HEX.test(input.ipHash)) {
    throw new Error(
      "ipHash must be the 64-character lowercase hex sha256 digest of the salted client IP",
    );
  }
  const [row] = await db
    .insert(schema.rateLimitWindows)
    .values({
      ipHash: input.ipHash,
      windowStart: input.windowStart,
    })
    .onConflictDoUpdate({
      target: [
        schema.rateLimitWindows.ipHash,
        schema.rateLimitWindows.windowStart,
      ],
      set: { hits: sql`${schema.rateLimitWindows.hits} + 1` },
    })
    .returning({ hits: schema.rateLimitWindows.hits });
  return row;
}

/**
 * Atomically consumes one creation from a rate-limit window (TASK-28
 * AC #2 and #4, decision-1). The conditional upsert inserts a new
 * window at one hit or increments an existing window only while it is
 * below `limit`; when the window is already at the limit PostgreSQL
 * returns no row, so the refusal writes nothing. A creation that gets
 * a hit then lazily deletes rows whose one-hour window ended more than
 * one hour before `purgeBefore`'s reference time — the caller computes
 * that boundary from `now`. Both statements share one transaction.
 */
export async function consumeRateLimit(input: {
  ipHash: string;
  windowStart: Date;
  purgeBefore: Date;
  limit: number;
}): Promise<{ allowed: boolean; hits: number }> {
  if (!IP_HASH_SHA256_HEX.test(input.ipHash)) {
    throw new Error(
      "ipHash must be the 64-character lowercase hex sha256 digest of the salted client IP",
    );
  }
  if (!Number.isInteger(input.limit) || input.limit < 1) {
    throw new Error("rate-limit limit must be a positive integer");
  }

  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(schema.rateLimitWindows)
      .values({
        ipHash: input.ipHash,
        windowStart: input.windowStart,
        hits: 1,
      })
      .onConflictDoUpdate({
        target: [
          schema.rateLimitWindows.ipHash,
          schema.rateLimitWindows.windowStart,
        ],
        set: { hits: sql`${schema.rateLimitWindows.hits} + 1` },
        setWhere: lt(schema.rateLimitWindows.hits, input.limit),
      })
      .returning({ hits: schema.rateLimitWindows.hits });

    if (!row) {
      return { allowed: false, hits: input.limit };
    }

    await tx
      .delete(schema.rateLimitWindows)
      .where(lt(schema.rateLimitWindows.windowStart, input.purgeBefore));

    return { allowed: true, hits: row.hits };
  });
}

/** The challenge a share token addresses, with all its courses and
 * ingredients in the creator's order — the read the challenge view
 * needs — or null when the token matches no challenge. */
export async function getChallengeByShareToken(
  shareToken: string,
): Promise<StoredChallenge | null> {
  const [challenge] = await db
    .select()
    .from(schema.challenges)
    .where(eq(schema.challenges.shareToken, shareToken))
    .limit(1);
  if (!challenge) {
    return null;
  }

  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.challengeId, challenge.id))
    .orderBy(asc(schema.courses.position));

  const ingredientRows = courseRows.length
    ? await db
        .select()
        .from(schema.courseIngredients)
        .where(
          inArray(
            schema.courseIngredients.courseId,
            courseRows.map((course) => course.id),
          ),
        )
        .orderBy(asc(schema.courseIngredients.position))
    : [];

  const ingredientsByCourse = new Map<string, StoredCourseIngredient[]>();
  for (const row of ingredientRows) {
    const list = ingredientsByCourse.get(row.courseId) ?? [];
    list.push({
      position: row.position,
      catalogueSlug: row.catalogueSlug,
      name: row.name,
    });
    ingredientsByCourse.set(row.courseId, list);
  }

  return {
    shareToken: challenge.shareToken,
    createdAt: challenge.createdAt,
    courses: courseRows.map((course) => ({
      position: course.position,
      name: course.name,
      illustrationId: course.illustrationId,
      ingredients: ingredientsByCourse.get(course.id) ?? [],
    })),
  };
}
