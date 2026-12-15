import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { CATALOGUE_LIMITS, validateCatalogue } from "./ingredients";

const CATALOGUE_URL = new URL("../../data/ingredients.json", import.meta.url);

type MutableCategory = {
  slug: string;
  names: Record<string, string>;
};

type MutableIngredient = {
  slug: string;
  categorySlug: string;
  names: Record<string, string>;
};

type MutableCatalogue = {
  categories: MutableCategory[];
  ingredients: MutableIngredient[];
};

const loadCatalogue = (): unknown =>
  JSON.parse(readFileSync(CATALOGUE_URL, "utf8"));

const mutableCatalogue = (): MutableCatalogue =>
  loadCatalogue() as MutableCatalogue;

const categoryBySlug = (
  catalogue: MutableCatalogue,
  slug: string,
): MutableCategory => {
  const category = catalogue.categories.find((entry) => entry.slug === slug);
  if (!category) {
    throw new Error(`catalogue fixture has no category "${slug}"`);
  }
  return category;
};

const ingredientBySlug = (
  catalogue: MutableCatalogue,
  slug: string,
): MutableIngredient => {
  const ingredient = catalogue.ingredients.find((entry) => entry.slug === slug);
  if (!ingredient) {
    throw new Error(`catalogue fixture has no ingredient "${slug}"`);
  }
  return ingredient;
};

const expectRejected = (
  mutate: (catalogue: MutableCatalogue) => void,
  pattern: RegExp,
) => {
  const catalogue = mutableCatalogue();
  mutate(catalogue);
  expect(() => validateCatalogue(catalogue)).toThrow(pattern);
};

describe("committed ingredient catalogue", () => {
  it("passes content validation and meets the coverage limits", () => {
    const catalogue = validateCatalogue(loadCatalogue());
    const categorySlugs = catalogue.categories.map((category) => category.slug);
    const ingredientSlugs = catalogue.ingredients.map(
      (ingredient) => ingredient.slug,
    );

    expect(catalogue.categories.length).toBeGreaterThanOrEqual(
      CATALOGUE_LIMITS.categories.min,
    );
    expect(catalogue.categories.length).toBeLessThanOrEqual(
      CATALOGUE_LIMITS.categories.max,
    );
    expect(catalogue.ingredients.length).toBeGreaterThanOrEqual(
      CATALOGUE_LIMITS.ingredients.min,
    );
    expect(catalogue.ingredients.length).toBeLessThanOrEqual(
      CATALOGUE_LIMITS.ingredients.max,
    );

    expect(new Set(categorySlugs).size).toBe(categorySlugs.length);
    expect(new Set(ingredientSlugs).size).toBe(ingredientSlugs.length);
    expect(categorySlugs).toEqual(
      expect.arrayContaining(["vegetables", "fruits"]),
    );

    for (const category of catalogue.categories) {
      const count = catalogue.ingredients.filter(
        (ingredient) => ingredient.categorySlug === category.slug,
      ).length;
      expect(count).toBeGreaterThanOrEqual(
        CATALOGUE_LIMITS.ingredientsPerCategory.min,
      );
      for (const locale of ["en", "de", "fr", "it"] as const) {
        expect(category.names[locale].trim()).not.toBe("");
      }
    }

    for (const ingredient of catalogue.ingredients) {
      expect(categorySlugs).toContain(ingredient.categorySlug);
      for (const locale of ["en", "de", "fr", "it"] as const) {
        expect(ingredient.names[locale].trim()).not.toBe("");
      }
    }
  });
});

describe("catalogue content validation", () => {
  it("rejects malformed entries", () => {
    expect(() => validateCatalogue(null)).toThrow(/expected an object/);
    expect(() => validateCatalogue({ categories: [] })).toThrow(
      /ingredients array/,
    );
    expectRejected((catalogue) => {
      (catalogue.categories as unknown[]).push(null);
    }, /category at index \d+ must be an object/);
    expectRejected((catalogue) => {
      (ingredientBySlug(catalogue, "tomato") as Record<string, unknown>).slug =
        42;
    }, /ingredient at index \d+ must have a stable slug/);
    expectRejected((catalogue) => {
      (
        ingredientBySlug(catalogue, "tomato") as Record<string, unknown>
      ).category = "vegetables";
    }, /ingredient at index \d+ has unexpected field "category"/);
    expectRejected((catalogue) => {
      ingredientBySlug(catalogue, "tomato").names = {
        en: "Tomato",
        de: "Tomate",
        fr: "Tomate",
        it: "Pomodoro",
        es: "Tomate",
      };
    }, /ingredient "tomato" has unexpected locale "es"/);
  });

  it("rejects duplicate category and ingredient slugs", () => {
    expectRejected((catalogue) => {
      catalogue.categories.push({ ...categoryBySlug(catalogue, "vegetables") });
    }, /duplicate category slug "vegetables"/);
    expectRejected((catalogue) => {
      catalogue.ingredients.push({ ...ingredientBySlug(catalogue, "tomato") });
    }, /duplicate ingredient slug "tomato"/);
  });

  it("rejects ingredients that reference an unknown category", () => {
    expectRejected((catalogue) => {
      ingredientBySlug(catalogue, "tomato").categorySlug = "missing-category";
    }, /ingredient "tomato" references unknown category "missing-category"/);
  });

  it("rejects missing or blank locale names, naming the slug and locale", () => {
    expectRejected((catalogue) => {
      delete categoryBySlug(catalogue, "vegetables").names.fr;
    }, /category "vegetables" is missing a name for locale "fr"/);
    expectRejected((catalogue) => {
      delete ingredientBySlug(catalogue, "tomato").names.de;
    }, /ingredient "tomato" is missing a name for locale "de"/);
    expectRejected((catalogue) => {
      ingredientBySlug(catalogue, "tomato").names.it = "  ";
    }, /ingredient "tomato" is missing a name for locale "it"/);
  });

  it("rejects catalogue and category size violations", () => {
    expectRejected((catalogue) => {
      catalogue.ingredients = catalogue.ingredients.slice(
        0,
        CATALOGUE_LIMITS.ingredients.min - 1,
      );
    }, /catalogue has 79 ingredients; expected 80 to 120/);

    expectRejected((catalogue) => {
      let next = 0;
      while (catalogue.ingredients.length <= CATALOGUE_LIMITS.ingredients.max) {
        const source = catalogue.ingredients[0];
        catalogue.ingredients.push({
          ...source,
          slug: `${source.slug}-extra-${next}`,
        });
        next += 1;
      }
    }, /catalogue has 121 ingredients; expected 80 to 120/);

    expectRejected((catalogue) => {
      catalogue.categories = catalogue.categories.slice(
        0,
        CATALOGUE_LIMITS.categories.min - 1,
      );
    }, /catalogue has 7 categories; expected 8 to 12/);

    expectRejected((catalogue) => {
      while (catalogue.categories.length <= CATALOGUE_LIMITS.categories.max) {
        const source = catalogue.categories[0];
        catalogue.categories.push({
          ...source,
          slug: `${source.slug}-extra-${catalogue.categories.length}`,
        });
      }
    }, /catalogue has 13 categories; expected 8 to 12/);

    expectRejected((catalogue) => {
      const target = catalogue.categories[0].slug;
      const inCategory = catalogue.ingredients.filter(
        (ingredient) => ingredient.categorySlug === target,
      );
      const rest = catalogue.ingredients.filter(
        (ingredient) => ingredient.categorySlug !== target,
      );
      catalogue.ingredients = [...rest, ...inCategory.slice(0, 4)];
    }, /category "[a-z0-9-]+" has 4 ingredients; at least 5 are required/);
  });

  it("requires the vegetables and fruits categories", () => {
    expectRejected((catalogue) => {
      categoryBySlug(catalogue, "fruits").slug = "fruit";
      for (const ingredient of catalogue.ingredients) {
        if (ingredient.categorySlug === "fruits") {
          ingredient.categorySlug = "fruit";
        }
      }
    }, /catalogue must include category "fruits"/);
  });
});
