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

// Column builders belong to a single table. Create fresh ones on each call.
const rowId = () => uuid("id").defaultRandom().primaryKey();
const instant = <Name extends string>(name: Name) =>
  timestamp(name, { withTimezone: true }).notNull();
const translations = () => ({
  nameEn: text("name_en").notNull(),
  nameDe: text("name_de").notNull(),
  nameFr: text("name_fr").notNull(),
  nameIt: text("name_it").notNull(),
});

export const categories = pgTable("categories", {
  slug: text("slug").primaryKey(),
  ...translations(),
});

export const catalogueIngredients = pgTable("catalogue_ingredients", {
  slug: text("slug").primaryKey(),
  categorySlug: text("category_slug")
    .notNull()
    .references(() => categories.slug, { onDelete: "restrict" }),
  ...translations(),
});

export const challenges = pgTable(
  "challenges",
  {
    id: rowId(),
    shareToken: text("share_token").notNull(),
    createdAt: instant("created_at").defaultNow(),
  },
  ({ shareToken }) => [
    uniqueIndex("challenges_share_token_key").on(shareToken),
    check(
      "challenges_share_token_base32",
      sql`${shareToken} ~ '^[A-Za-z2-7]{26,}$'`,
    ),
  ],
);

// The migration also installs count triggers. Unique, bounded slots enforce
// the same limits when concurrent inserts cannot yet see one another.
export const courses = pgTable(
  "courses",
  {
    id: rowId(),
    challengeId: uuid("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    illustrationId: text("illustration_id").notNull(),
  },
  ({ challengeId, position }) => [
    uniqueIndex("courses_challenge_position_key").on(challengeId, position),
    check("courses_position_range", sql`${position} between 1 and 10`),
  ],
);

export const courseIngredients = pgTable(
  "course_ingredients",
  {
    id: rowId(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    catalogueSlug: text("catalogue_slug").references(
      () => catalogueIngredients.slug,
      {
        onDelete: "restrict",
      },
    ),
    name: text("name"),
  },
  ({ courseId, position, catalogueSlug, name }) => [
    uniqueIndex("course_ingredients_course_position_key").on(
      courseId,
      position,
    ),
    check(
      "course_ingredients_one_source",
      sql`num_nonnulls(${catalogueSlug}, ${name}) = 1`,
    ),
    check(
      "course_ingredients_position_range",
      sql`${position} between 1 and 5`,
    ),
  ],
);

export const rateLimitWindows = pgTable(
  "rate_limit_windows",
  {
    ipHash: text("ip_hash").notNull(),
    windowStart: instant("window_start"),
    hits: integer("hits").default(1).notNull(),
  },
  ({ ipHash, windowStart }) => [
    primaryKey({ columns: [ipHash, windowStart] }),
    check(
      "rate_limit_windows_ip_hash_sha256_hex",
      sql`${ipHash} ~ '^[0-9a-f]{64}$'`,
    ),
  ],
);

// A receipt identifies the case, never the removed challenge or its token.
export const removalReceipts = pgTable(
  "removal_receipts",
  {
    caseId: uuid("case_id").primaryKey(),
    reason: text("reason").notNull(),
    removedAt: instant("removed_at").defaultNow(),
    expiresAt: instant("expires_at"),
  },
  ({ reason, removedAt, expiresAt }) => [
    check(
      "removal_reason",
      sql`${reason} in ('privacy','abuse','safety','retention')`,
    ),
    check(
      "removal_expiry",
      sql`isfinite(${expiresAt}) and ${expiresAt} > ${removedAt}`,
    ),
  ],
);

export const cleanupHeartbeat = pgTable(
  "cleanup_heartbeat",
  {
    singleton: integer("singleton").default(1).primaryKey(),
    succeededAt: instant("succeeded_at"),
  },
  ({ singleton }) => [check("one_heartbeat", sql`${singleton} = 1`)],
);
