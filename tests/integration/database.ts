import postgres from "postgres";
import { afterAll, beforeAll, beforeEach } from "vitest";
import {
  closeDatabase,
  insertCatalogueIngredient,
  insertCategory,
  migrateDatabase,
} from "@/db";

// Validate the unparsed connection string too: postgres supports multiple
// hosts and query parameters that can override the target and login.
const target = process.env.DATABASE_URL;
if (
  !target ||
  !/^postgres(?:ql)?:\/\/postgres(?::[^@/?#\s]*)?@test-db:5432\/cooking_challenge$/.test(
    target,
  )
) {
  throw new Error(
    "Integration tests require postgres on test-db:5432/cooking_challenge",
  );
}
export const databaseUrl = new URL(target);

// Files run serially. Each owns its pool, migrations and catalogue; each test
// starts with no challenges, counters, case records or cleanup history.
export function setupDatabase() {
  const sql = postgres(databaseUrl.href, {
    max: 1,
    prepare: false,
    onnotice: false,
  });
  beforeAll(async () => {
    const [session] =
      await sql`select current_database() as db, session_user as login, current_user as role`;
    if (
      session.db !== "cooking_challenge" ||
      session.login !== "postgres" ||
      session.role !== "postgres"
    ) {
      throw new Error("Unexpected PostgreSQL test session");
    }
    await migrateDatabase();
    await sql`truncate categories, catalogue_ingredients, challenges, courses, course_ingredients,
      rate_limit_windows, removal_receipts, cleanup_heartbeat`;
  });
  beforeEach(async () => {
    await sql`truncate challenges, courses, course_ingredients, rate_limit_windows,
      removal_receipts, cleanup_heartbeat`;
  });
  afterAll(async () => {
    await Promise.all([sql.end(), closeDatabase()]);
  });
  return sql;
}

export async function addCatalogueFixture() {
  await insertCategory({
    slug: "vegetables",
    names: { en: "Vegetables", de: "Gemüse", fr: "Légumes", it: "Verdure" },
  });
  await insertCatalogueIngredient({
    slug: "tomato",
    categorySlug: "vegetables",
    names: { en: "Tomato", de: "Tomate", fr: "Tomate", it: "Pomodoro" },
  });
}
