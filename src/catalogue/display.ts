import shippedCatalogue from "../../data/ingredients.json";
import type { Locale } from "../i18n/routing";
import type { IngredientCatalogueGroup } from "../components/IngredientPicker/IngredientPicker";

/** The shape the data-access module returns for the seeded catalogue. */
export type CatalogueRows = {
  categories: Array<{
    slug: string;
    names: Record<Locale, string>;
  }>;
  ingredients: Array<{
    slug: string;
    categorySlug: string;
    names: Record<Locale, string>;
  }>;
};

export type DisplayCatalogue = {
  /** The picker's prop shape: localized category and ingredient names. */
  groups: IngredientCatalogueGroup[];
  /** The active locale's ingredient name to its stable catalogue slug. */
  slugByName: Record<string, string>;
};

const categoryOrder = shippedCatalogue.categories.map(
  (category) => category.slug,
);
const ingredientOrder = new Map(
  shippedCatalogue.ingredients.map((ingredient, index) => [
    ingredient.slug,
    index,
  ]),
);

const orderIndex = (order: readonly string[], slug: string): number => {
  const index = order.indexOf(slug);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
};

/**
 * Turns the seeded database rows into the localized groups the
 * IngredientPicker consumes, in the shipped catalogue file's order
 * (TASK-25). The catalogue tables have no position column, so the
 * committed file supplies the display order while the database owns
 * the content and the four translations. The slug lookup lets the
 * create form return the stable catalogue identity when a chip is
 * toggled, while custom ingredients remain plain names.
 */
export function groupCatalogueForLocale(
  rows: CatalogueRows,
  locale: Locale,
): DisplayCatalogue {
  const categories = [...rows.categories].sort((a, b) => {
    const difference =
      orderIndex(categoryOrder, a.slug) - orderIndex(categoryOrder, b.slug);
    return difference !== 0 ? difference : a.slug.localeCompare(b.slug);
  });

  const ingredientsByCategory = new Map<string, CatalogueRows["ingredients"]>();
  for (const ingredient of rows.ingredients) {
    const list = ingredientsByCategory.get(ingredient.categorySlug) ?? [];
    list.push(ingredient);
    ingredientsByCategory.set(ingredient.categorySlug, list);
  }

  const slugByName: Record<string, string> = {};
  const groups: IngredientCatalogueGroup[] = categories.map((category) => {
    const list = [...(ingredientsByCategory.get(category.slug) ?? [])].sort(
      (a, b) => {
        const aIndex = ingredientOrder.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
        const bIndex = ingredientOrder.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
        return aIndex !== bIndex
          ? aIndex - bIndex
          : a.slug.localeCompare(b.slug);
      },
    );
    return {
      category: category.names[locale],
      ingredients: list.map((ingredient) => {
        const name = ingredient.names[locale];
        slugByName[name] = ingredient.slug;
        return name;
      }),
    };
  });

  return { groups, slugByName };
}
