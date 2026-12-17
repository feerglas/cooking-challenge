import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * The database schema (TASK-19, decision-1): the brief's rules live
 * here, where the application cannot silently break them. Drizzle owns
 * this file; `drizzle-kit generate` turns it into the committed SQL in
 * `drizzle/`, and `npm run db:migrate` applies that SQL — never a
 * Vercel build, which does not migrate.
 *
 * Two limits cannot be expressed as plain column constraints alone,
 * because they depend on other rows: at most 10 courses per challenge
 * and at most 5 ingredients per course. Each is carried twice: a
 * trigger in `drizzle/0000_initial_schema.sql` rejects the excess with
 * a named message, and the unique position index plus the position
 * range check are what hold the limit under concurrent writes — racing
 * inserts cannot share a position, and no position outside the range
 * exists. So this file alone does not carry the whole contract — read
 * both.
 *
 * The course illustration is one character id from the roster the
 * application ships (`src/illustrations/roster.ts`). The roster is
 * artwork, not database content: no table holds it, and the data-access
 * module validates the id against the shipped list before writing.
 * Stored challenges then render their stored id for as long as links
 * live, and nothing re-picks later — a challenge is frozen once sent,
 * so no update path to these rows exists anywhere (doc-3).
 */

/**
 * One challenge. The share token is the only secret: a 128-bit
 * CSPRNG value in base32, at least 26 characters, unique. Numeral ids
 * never appear in a URL, so a challenge cannot be found by walking ids
 * in order. The generation itself belongs to the creator flow; this
 * table only guarantees what it stores.
 */
export const challenges = pgTable(
  "challenges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shareToken: text("share_token").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("challenges_share_token_key").on(t.shareToken),
    // RFC 4648 base32: A–Z and 2–7, at least 26 characters of it. The
    // alphabet is pinned by the ticket; the case is deliberately not,
    // so the creator flow may render the token lowercase for URLs.
    check(
      "challenges_share_token_base32",
      sql`${t.shareToken} ~ '^[A-Za-z2-7]{26,}$'`,
    ),
  ],
);

/**
 * One course of a challenge, in the creator's order: 1 to 10 per
 * challenge, each named by the creator ("apero", "main dish",
 * "dessert"). The 10-course ceiling is the migration's trigger; the
 * position range keeps orders dense within it.
 */
export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    challengeId: uuid("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    // One shipped character id, written once by the creation write and
    // never updated (TASK-19 AC #7). No CHECK against the roster here:
    // the roster is artwork, and the write validates the id.
    illustrationId: text("illustration_id").notNull(),
  },
  (t) => [
    uniqueIndex("courses_challenge_position_key").on(t.challengeId, t.position),
    check("courses_position_range", sql`${t.position} between 1 and 10`),
  ],
);

/**
 * One category of the shipped catalogue ("vegetables", "fruits", …),
 * keyed by the stable slug that `data/ingredients.json` carries. Every
 * label exists in all four interface languages (doc-3); the columns are
 * NOT NULL, so a row cannot exist half-translated.
 */
export const categories = pgTable("categories", {
  slug: text("slug").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameDe: text("name_de").notNull(),
  nameFr: text("name_fr").notNull(),
  nameIt: text("name_it").notNull(),
});

/**
 * One catalogue ingredient, keyed by the same stable slug the seed
 * upserts by, so a reseed never deletes a creator's data (TASK-20).
 * Only catalogue rows live here; an ingredient a creator types is
 * stored as a name on the course row that uses it.
 */
export const catalogueIngredients = pgTable("catalogue_ingredients", {
  slug: text("slug").primaryKey(),
  categorySlug: text("category_slug")
    .notNull()
    .references(() => categories.slug, { onDelete: "restrict" }),
  nameEn: text("name_en").notNull(),
  nameDe: text("name_de").notNull(),
  nameFr: text("name_fr").notNull(),
  nameIt: text("name_it").notNull(),
});

/**
 * One ingredient of one course: 1 to 5 per course, and the same
 * catalogue ingredient may appear in several courses of a challenge —
 * there is no uniqueness on the catalogue reference, by design (doc-3).
 * Exactly one of the two sources is stored: the catalogue row this
 * references, or the name the creator typed. The 5-ingredient ceiling
 * is the migration's trigger; under concurrent writes it is the unique
 * position index plus the position range check that holds it, the same
 * pair courses has: two racing inserts cannot both land on one
 * position, and no position outside 1 to 5 exists.
 */
export const courseIngredients = pgTable(
  "course_ingredients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    catalogueSlug: text("catalogue_slug").references(
      () => catalogueIngredients.slug,
      // A catalogue row in use cannot be deleted (TASK-20 AC #4); the
      // seed upserts and never deletes, and this is its safety net.
      { onDelete: "restrict" },
    ),
    name: text("name"),
  },
  (t) => [
    uniqueIndex("course_ingredients_course_position_key").on(
      t.courseId,
      t.position,
    ),
    check(
      "course_ingredients_one_source",
      sql`num_nonnulls(${t.catalogueSlug}, ${t.name}) = 1`,
    ),
    check(
      "course_ingredients_position_range",
      sql`${t.position} between 1 and 5`,
    ),
  ],
);

/**
 * The abuse control (decision-1): creations counted per salted IP hash
 * in a window, because Vercel Functions share no memory. The table
 * holds no readable addresses — the hash is `sha256(RATE_LIMIT_SALT ||
 * ip)` in its 64-character lowercase hex form, which the check pins,
 * so a plain address can never be persisted by mistake or mischief.
 * One row per (hash, window start), upserted by the data-access
 * module. The limit constant and the lazy purge belong to the creator
 * flow, not to the schema.
 */
export const rateLimitWindows = pgTable(
  "rate_limit_windows",
  {
    ipHash: text("ip_hash").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    hits: integer("hits").notNull().default(1),
  },
  (t) => [
    primaryKey({ columns: [t.ipHash, t.windowStart] }),
    check(
      "rate_limit_windows_ip_hash_sha256_hex",
      sql`${t.ipHash} ~ '^[0-9a-f]{64}$'`,
    ),
  ],
);

// Private case receipts intentionally have no reference back to the deleted
// challenge. The operator's case register owns any restore reconciliation.
export const removalReceipts = pgTable(
  "removal_receipts",
  {
    caseId: uuid("case_id").primaryKey(),
    reason: text("reason").notNull(),
    removedAt: timestamp("removed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    check(
      "removal_reason",
      sql`${t.reason} in ('privacy','abuse','safety','retention')`,
    ),
    check(
      "removal_expiry",
      sql`isfinite(${t.expiresAt}) and ${t.expiresAt} > ${t.removedAt}`,
    ),
  ],
);

// A single success timestamp lets an independent observer detect a stopped
// scheduler even if there is no traffic. Never store hashes in this record.
export const cleanupHeartbeat = pgTable(
  "cleanup_heartbeat",
  {
    singleton: integer("singleton").primaryKey().default(1),
    succeededAt: timestamp("succeeded_at", { withTimezone: true }).notNull(),
  },
  (t) => [check("one_heartbeat", sql`${t.singleton} = 1`)],
);
