import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const configured = process.env.DATABASE_URL;
if (!configured) throw new Error("DATABASE_URL is not set");
const url = configured;

// Transaction pooling does not guarantee the next query uses the same session.
const pool = postgres(url, { prepare: false });
export const db = drizzle(pool);

export async function closeDatabase(): Promise<void> {
  await pool.end();
}

export async function migrateDatabase(): Promise<void> {
  const session = postgres(url, { max: 1, prepare: false, onnotice: false });
  try {
    await migrate(drizzle(session), { migrationsFolder: "drizzle" });
  } finally {
    await session.end();
  }
}
