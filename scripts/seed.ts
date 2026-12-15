import { seedCatalogueFromFile } from "../src/catalogue/seed";
import { closeDatabase } from "../src/db/index";

try {
  const args = process.argv.slice(2);
  if (args.length > 1) {
    throw new Error(
      "usage: npm run db:seed [-- <catalogue.json>] — at most one catalogue path may be given",
    );
  }
  const { categories, ingredients } = await seedCatalogueFromFile(args[0]);
  console.log(
    `Seeded ${categories} categories and ${ingredients} catalogue ingredients from ${args[0] ?? "data/ingredients.json"}`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
