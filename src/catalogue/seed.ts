import { readFileSync } from "node:fs";
import { upsertCatalogue } from "@/db";
import {
  validateCatalogue,
  type IngredientCatalogue,
  type CatalogueIngredient,
} from "./ingredients";

export const DEFAULT_CATALOGUE_URL = new URL(
  "../../data/ingredients.json",
  import.meta.url,
);

export type GroupedCatalogueIngredients = {
  categorySlug: string;
  ingredients: CatalogueIngredient[];
};

export function groupIngredientsByCategory({
  categories,
  ingredients,
}: IngredientCatalogue): GroupedCatalogueIngredients[] {
  const slugs = new Set(categories.map(({ slug }) => slug));
  const groups = Map.groupBy(ingredients, ({ slug, categorySlug }) => {
    if (!slugs.has(categorySlug)) {
      throw new Error(
        `Ingredient "${slug}" references unknown category "${categorySlug}"`,
      );
    }
    return categorySlug;
  });
  return Array.from(slugs, (categorySlug) => ({
    categorySlug,
    ingredients: groups.get(categorySlug) ?? [],
  }));
}

type SeedCounts = { categories: number; ingredients: number };

export async function seedCatalogue(input: unknown): Promise<SeedCounts> {
  const data = validateCatalogue(input);
  await upsertCatalogue({
    categories: data.categories,
    ingredientsByCategory: groupIngredientsByCategory(data),
  });
  return {
    categories: data.categories.length,
    ingredients: data.ingredients.length,
  };
}

export async function seedCatalogueFromFile(
  file: string | URL = DEFAULT_CATALOGUE_URL,
): Promise<SeedCounts> {
  const content = readFileSync(file, "utf8");
  return seedCatalogue(JSON.parse(content));
}
