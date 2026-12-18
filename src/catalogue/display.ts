import shipped from "../../data/ingredients.json";
import type { IngredientCatalogue } from "./ingredients";
import type { IngredientCatalogueGroup } from "../components/IngredientPicker/IngredientPicker";
import type { Locale } from "../i18n/routing";

export type CatalogueRows = IngredientCatalogue;
export type DisplayCatalogue = {
  groups: IngredientCatalogueGroup[];
  slugByName: Record<string, string>;
};

type Entry = { slug: string };

// The file supplies only the order. Place additions from the database last.
function fileOrder(entries: Entry[]) {
  const rank = new Map(entries.map(({ slug }, index) => [slug, index]));
  return (a: Entry, b: Entry) => {
    const left = rank.get(a.slug) ?? entries.length;
    const right = rank.get(b.slug) ?? entries.length;
    return left - right || a.slug.localeCompare(b.slug);
  };
}

const byCategory = fileOrder(shipped.categories);
const byIngredient = fileOrder(shipped.ingredients);

export function groupCatalogueForLocale(
  { categories, ingredients }: CatalogueRows,
  locale: Locale,
): DisplayCatalogue {
  const grouped = Map.groupBy(ingredients, (item) => item.categorySlug);
  const slugByName: Record<string, string> = {};
  const groups = categories.toSorted(byCategory).map(({ slug, names }) => {
    const items = grouped.get(slug) ?? [];
    const labels = items.sort(byIngredient).map((item) => {
      const label = item.names[locale];
      slugByName[label] = item.slug;
      return label;
    });
    return { category: names[locale], ingredients: labels };
  });
  return { groups, slugByName };
}
