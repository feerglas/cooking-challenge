import { db } from "@/db/connection";
import { catalogueIngredients, categories } from "@/db/schema";

export type LocalizedNames = Record<"en" | "de" | "fr" | "it", string>;
type Category = { slug: string; names: LocalizedNames };
type Ingredient = Category & { categorySlug: string };

export type StoredCatalogue = {
  categories: Category[];
  ingredients: Ingredient[];
};

function labels({ en, de, fr, it }: LocalizedNames) {
  return { nameEn: en, nameDe: de, nameFr: fr, nameIt: it };
}

function entry({
  slug,
  nameEn,
  nameDe,
  nameFr,
  nameIt,
}: typeof categories.$inferSelect): Category {
  return { slug, names: { en: nameEn, de: nameDe, fr: nameFr, it: nameIt } };
}

export async function getCatalogue(): Promise<StoredCatalogue> {
  const groups = await db.select().from(categories).orderBy(categories.slug);
  const items = await db
    .select()
    .from(catalogueIngredients)
    .orderBy(catalogueIngredients.slug);
  return {
    categories: groups.map(entry),
    ingredients: items.map((item) => ({
      ...entry(item),
      categorySlug: item.categorySlug,
    })),
  };
}

export async function insertCategory({ slug, names }: Category): Promise<void> {
  await db.insert(categories).values({ slug, ...labels(names) });
}

export async function insertCatalogueIngredient({
  slug,
  categorySlug,
  names,
}: Ingredient): Promise<void> {
  await db
    .insert(catalogueIngredients)
    .values({ slug, categorySlug, ...labels(names) });
}

// Stable slugs may already be in use. Refresh the supplied entries in place,
// without removing omitted rows or changing any creator-written names.
export async function upsertCatalogue(input: {
  categories: Category[];
  ingredientsByCategory: { categorySlug: string; ingredients: Category[] }[];
}): Promise<void> {
  await db.transaction(async (tx) => {
    for (const { slug, names } of input.categories) {
      const set = labels(names);
      await tx
        .insert(categories)
        .values({ slug, ...set })
        .onConflictDoUpdate({ target: categories.slug, set });
    }
    for (const { categorySlug, ingredients } of input.ingredientsByCategory) {
      for (const { slug, names } of ingredients) {
        const set = { categorySlug, ...labels(names) };
        await tx
          .insert(catalogueIngredients)
          .values({ slug, ...set })
          .onConflictDoUpdate({ target: catalogueIngredients.slug, set });
      }
    }
  });
}
