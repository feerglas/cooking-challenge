import { readFileSync } from "node:fs";

import { upsertCatalogue } from "../db/index";

import {
  validateCatalogue,
  type CatalogueIngredient,
  type IngredientCatalogue,
} from "./ingredients";

export const DEFAULT_CATALOGUE_URL = new URL(
  "../../data/ingredients.json",
  import.meta.url,
);

export type GroupedCatalogueIngredients = {
  categorySlug: string;
  ingredients: CatalogueIngredient[];
};

/**
 * Groups ingredients under their category slug, in the category order
 * the file declares (TASK-20 AC #1). The validator has already proved
 * every category slug resolves; this preserves an explicit failure for
 * any caller that skipped validation.
 */
export function groupIngredientsByCategory(
  catalogue: IngredientCatalogue,
): GroupedCatalogueIngredients[] {
  const grouped = new Map<string, CatalogueIngredient[]>();
  for (const category of catalogue.categories) {
    grouped.set(category.slug, []);
  }
  for (const ingredient of catalogue.ingredients) {
    const list = grouped.get(ingredient.categorySlug);
    if (!list) {
      throw new Error(
        `Ingredient "${ingredient.slug}" references unknown category "${ingredient.categorySlug}"`,
      );
    }
    list.push(ingredient);
  }
  return [...grouped.entries()].map(([categorySlug, ingredients]) => ({
    categorySlug,
    ingredients,
  }));
}

/**
 * Validates catalogue content and upserts it by slug (TASK-20). The
 * existing content validator owns the four-language contract: a
 * missing or blank locale fails before any write and names the slug and
 * locale, so the seed never falls back to another language.
 */
export async function seedCatalogue(input: unknown): Promise<{
  categories: number;
  ingredients: number;
}> {
  const catalogue = validateCatalogue(input);
  const ingredientsByCategory = groupIngredientsByCategory(catalogue);
  await upsertCatalogue({
    categories: catalogue.categories,
    ingredientsByCategory,
  });
  return {
    categories: catalogue.categories.length,
    ingredients: catalogue.ingredients.length,
  };
}

/** Reads a catalogue JSON file and seeds it. Defaults to the committed
 * `data/ingredients.json`; an explicit path lets tests use fixtures. */
export async function seedCatalogueFromFile(
  file: string | URL = DEFAULT_CATALOGUE_URL,
): Promise<{ categories: number; ingredients: number }> {
  const raw: unknown = JSON.parse(readFileSync(file, "utf8"));
  return seedCatalogue(raw);
}
