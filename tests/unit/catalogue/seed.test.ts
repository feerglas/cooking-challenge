import { beforeEach, expect, it, vi } from "vitest";
import {
  groupIngredientsByCategory,
  seedCatalogue,
  seedCatalogueFromFile,
} from "@/catalogue/seed";
import { upsertCatalogue } from "@/db/index";
import shipped from "../../../data/ingredients.json";

vi.mock("@/db/index", () => ({ upsertCatalogue: vi.fn() }));

beforeEach(() => {
  vi.resetAllMocks();
});

it("sends one complete, ordered batch from the default file", async () => {
  const { categories, ingredients } = shipped;
  expect(await seedCatalogueFromFile()).toEqual({
    categories: categories.length,
    ingredients: ingredients.length,
  });
  expect(upsertCatalogue).toHaveBeenCalledExactlyOnceWith({
    categories,
    ingredientsByCategory: categories.map(({ slug }) => ({
      categorySlug: slug,
      ingredients: ingredients.filter((item) => item.categorySlug === slug),
    })),
  });
});

it("rejects incomplete data before writing and surfaces failures from storage", async () => {
  const copy = structuredClone(shipped);
  copy.ingredients[0].names.it = " ";
  await expect(seedCatalogue(copy)).rejects.toThrow(
    /missing a name for locale "it"/,
  );
  expect(upsertCatalogue).not.toHaveBeenCalled();
  vi.mocked(upsertCatalogue).mockRejectedValueOnce(new Error("write failed"));
  await expect(seedCatalogue(shipped)).rejects.toThrow("write failed");
});

it("groups by declared category order even with empty groups and catches unvalidated references", () => {
  const [first, second] = shipped.categories;
  const item = { ...shipped.ingredients[0], categorySlug: first.slug };
  const ingredients = [item];
  expect(
    groupIngredientsByCategory({ categories: [second, first], ingredients }),
  ).toEqual([
    { categorySlug: second.slug, ingredients: [] },
    { categorySlug: first.slug, ingredients },
  ]);
  expect(() =>
    groupIngredientsByCategory({ categories: [second], ingredients }),
  ).toThrow(
    `Ingredient "${item.slug}" references unknown category "${first.slug}"`,
  );
});
