import { expect, it } from "vitest";
import {
  CATALOGUE_LIMITS,
  CATALOGUE_LOCALES,
  validateCatalogue,
} from "@/catalogue/ingredients";
import shipped from "../../../data/ingredients.json";

const names = { en: "Apple", de: "Apfel", fr: "Pomme", it: "Mela" };

function catalogue(categoryCount = 8, ingredientCount = 80) {
  const categories = Array.from({ length: categoryCount }, (_, i) => ({
    slug: ["vegetables", "fruits"][i] ?? `group-${i}`,
    names: { ...names },
  }));
  const ingredients = Array.from({ length: ingredientCount }, (_, i) => ({
    slug: `item-${i}`,
    categorySlug: categories[i % categoryCount].slug,
    names: { ...names },
  }));
  return { categories, ingredients };
}

it("ships a complete translated catalogue without duplicate or dangling keys", () => {
  expect(CATALOGUE_LOCALES).toEqual(["en", "de", "fr", "it"]);
  expect(CATALOGUE_LIMITS).toEqual({
    categories: { min: 8, max: 12 },
    ingredients: { min: 80, max: 120 },
    ingredientsPerCategory: { min: 5 },
    requiredCategories: ["vegetables", "fruits"],
  });
  const checked = validateCatalogue(shipped);
  expect(checked).toStrictEqual(shipped);
  const { categories, ingredients } = checked;
  const categoryIds = new Set(categories.map(({ slug }) => slug));
  expect(categoryIds.size).toBe(categories.length);
  expect(categoryIds.has("fruits") && categoryIds.has("vegetables")).toBe(true);
  expect(categories.length).toBeGreaterThanOrEqual(8);
  expect(categories.length).toBeLessThanOrEqual(12);
  expect(new Set(ingredients.map(({ slug }) => slug)).size).toBe(
    ingredients.length,
  );
  expect(ingredients.length).toBeGreaterThanOrEqual(80);
  expect(ingredients.length).toBeLessThanOrEqual(120);
  for (const { categorySlug } of ingredients)
    expect(categoryIds.has(categorySlug)).toBe(true);
  for (const slug of categoryIds) {
    expect(
      ingredients.filter((item) => item.categorySlug === slug).length,
    ).toBeGreaterThanOrEqual(5);
  }
  for (const row of [...categories, ...ingredients]) {
    expect(Object.keys(row.names).sort()).toEqual(["de", "en", "fr", "it"]);
    for (const label of Object.values(row.names))
      expect(label.trim()).not.toBe("");
  }
});

it.each([
  [8, 80],
  [12, 120],
])(
  "accepts %i categories and %i ingredients and trims names on a copy",
  (groups, rows) => {
    const data = catalogue(groups, rows);
    data.categories[0].names.en = "  Greens ";
    data.ingredients[2].names.fr = "  Ail ";
    const clean = validateCatalogue(data);
    expect(clean.categories[0].names.en).toBe("Greens");
    expect(clean.ingredients[2].names.fr).toBe("Ail");
    expect(data.categories[0].names.en).toBe("  Greens ");
    expect(data.ingredients[2].names.fr).toBe("  Ail ");
  },
);

it.each([
  [7, 80, "7 categories; expected 8 to 12"],
  [13, 80, "13 categories; expected 8 to 12"],
  [8, 79, "79 ingredients; expected 80 to 120"],
  [8, 121, "121 ingredients; expected 80 to 120"],
] as const)(
  "refuses %i categories with %i ingredients",
  (groups, rows, error) => {
    expect(() => validateCatalogue(catalogue(groups, rows))).toThrow(
      `catalogue has ${error}`,
    );
  },
);

it("identifies structural errors before examining the lists", () => {
  for (const value of [null, [], "text"])
    expect(() => validateCatalogue(value)).toThrow(/expected an object/);
  expect(() => validateCatalogue({ extra: 0, categories: {} })).toThrow(
    new Error(
      [
        "Invalid ingredient catalogue:",
        '- catalogue has unexpected field "extra"',
        "- catalogue must have a categories array",
        "- catalogue must have an ingredients array",
      ].join("\n"),
    ),
  );
});

it("reports multiple row defects together using slugs when available and indexes otherwise", () => {
  const data = catalogue();
  const errors = () =>
    validateCatalogue({
      categories: [
        ...data.categories,
        null,
        { slug: "bad--key", unexpected: true },
      ],
      ingredients: [
        ...data.ingredients,
        false,
        { slug: 9, category: "fruits", names: null },
        {
          slug: "berry",
          categorySlug: "missing",
          names: { ...names, es: "Fruta", it: " " },
        },
      ],
    });
  expect(errors).toThrow(
    new Error(
      [
        "Invalid ingredient catalogue:",
        "- category at index 8 must be an object",
        '- category at index 9 has unexpected field "unexpected"',
        "- category at index 9 must have a stable slug of lowercase letters, digits and single hyphens",
        "- ingredient at index 80 must be an object",
        '- ingredient at index 81 has unexpected field "category"',
        "- ingredient at index 81 must have a stable slug of lowercase letters, digits and single hyphens",
        "- ingredient at index 81 must reference a category by its slug",
        "- ingredient at index 81 must have a names object with en, de, fr and it",
        '- ingredient "berry" references unknown category "missing"',
        '- ingredient "berry" has unexpected locale "es"',
        '- ingredient "berry" is missing a name for locale "it"',
      ].join("\n"),
    ),
  );
});

it("requires unique keys per list and rejects missing translations in either list", () => {
  const data = catalogue();
  data.categories.push(data.categories[0]);
  data.ingredients.push(data.ingredients[0]);
  Reflect.deleteProperty(data.categories[1].names, "fr");
  Reflect.deleteProperty(data.ingredients[2].names, "de");
  for (const message of [
    'duplicate category slug "vegetables"',
    'duplicate ingredient slug "item-0"',
    'category "fruits" is missing a name for locale "fr"',
    'ingredient "item-2" is missing a name for locale "de"',
  ])
    expect(() => validateCatalogue(data)).toThrow(message);
});

it.each(["fruits", "vegetables"])(
  "requires %s and at least five ingredients per category",
  (slug) => {
    const data = catalogue();
    const members = data.ingredients.filter((row) => row.categorySlug === slug);
    for (const row of members.slice(5)) row.categorySlug = "group-2";
    expect(validateCatalogue(data)).toStrictEqual(data);
    members[4].categorySlug = "group-2";
    expect(() => validateCatalogue(data)).toThrow(
      `category "${slug}" has 4 ingredients; at least 5 are required`,
    );
    data.categories = data.categories.filter((row) => row.slug !== slug);
    expect(() => validateCatalogue(data)).toThrow(
      `catalogue must include category "${slug}"`,
    );
  },
);
