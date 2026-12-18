import { seedCatalogueFromFile } from "../src/catalogue/seed";
import { closeDatabase } from "../src/db/index";

async function run([file, ...extra]: string[]) {
  if (extra.length) {
    throw new Error(
      "usage: npm run db:seed [-- <catalogue.json>] — at most one catalogue path may be given",
    );
  }
  const source = file ?? "data/ingredients.json";
  const counts = await seedCatalogueFromFile(file);
  console.log(
    `Seeded ${counts.categories} categories and ${counts.ingredients} catalogue ingredients from ${source}`,
  );
}

await run(process.argv.slice(2))
  .catch((error: unknown) => {
    process.exitCode = 1;
    console.error(error instanceof Error ? error.message : String(error));
  })
  .finally(closeDatabase);
