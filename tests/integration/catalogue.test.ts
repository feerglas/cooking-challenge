import { beforeAll, expect, test } from "vitest";
import { groupCatalogueForLocale } from "@/catalogue/display";
import { validateCatalogue } from "@/catalogue/ingredients";
import { seedCatalogue, seedCatalogueFromFile } from "@/catalogue/seed";
import {
  createChallengeWithCourses,
  getCatalogue,
  getChallengeByShareToken,
  upsertCatalogue,
} from "@/db";
import data from "../../data/ingredients.json";
import { setupDatabase } from "./database";

const sql = setupDatabase();
const expected = validateCatalogue(data);
const counts = { categories: 11, ingredients: 103 };

beforeAll(async () => {
  expect(await seedCatalogue(data)).toEqual(counts);
});

test("all localized labels and category associations survive seeding and display", async () => {
  const stored = await getCatalogue();
  for (const group of ["categories", "ingredients"] as const) {
    expect(stored[group]).toHaveLength(counts[group]);
    expect(stored[group]).toEqual(expect.arrayContaining(expected[group]));
    for (const { names } of stored[group]) {
      for (const locale of ["en", "de", "it", "fr"] as const) {
        expect(names[locale].trim()).not.toBe("");
      }
    }
  }
  const display = groupCatalogueForLocale(stored, "de");
  expect(display.groups).toHaveLength(11);
  expect(display.groups[0].category).toBe("Gemüse");
  expect(display.slugByName.Tomate).toBe("tomato");
  expect(display.groups.every((group) => group.ingredients.length)).toBe(true);
});

test("repeated file imports repair stale labels and categories without adding or dropping rows", async () => {
  const original = await getCatalogue();
  expect(await seedCatalogueFromFile()).toEqual(counts);
  expect(await getCatalogue()).toEqual(original);
  await sql`update categories set name_en = 'Old' where slug = 'vegetables'`;
  await sql`update catalogue_ingredients set name_en = 'Old', category_slug = 'fruits' where slug = 'tomato'`;
  expect(await getCatalogue()).not.toEqual(original);
  expect(await seedCatalogueFromFile()).toEqual(counts);
  expect(await getCatalogue()).toEqual(original);
});

test("missing translations identify the slug and locale before writing", async () => {
  const original = await getCatalogue();
  for (const [kind, slug, locale] of [
    ["category", "vegetables", "fr"],
    ["ingredient", "tomato", "de"],
  ] as const) {
    const invalid = structuredClone(data);
    invalid.categories[0].names.en = "Must not be written";
    const list = kind === "category" ? invalid.categories : invalid.ingredients;
    const row = list.find((item) => item.slug === slug);
    if (!row) throw new Error(`Missing fixture ${slug}`);
    Reflect.deleteProperty(row.names, locale);
    await expect(seedCatalogue(invalid)).rejects.toThrow(
      `${kind} "${slug}" is missing a name for locale "${locale}"`,
    );
    expect(await getCatalogue()).toEqual(original);
  }
});

test("a broken ingredient group rolls back earlier category upserts", async () => {
  const original = await getCatalogue();
  const row = { slug: "new", names: expected.categories[0].names };
  await expect(
    upsertCatalogue({
      categories: [row],
      ingredientsByCategory: [{ categorySlug: "absent", ingredients: [row] }],
    }),
  ).rejects.toMatchObject({ cause: { code: "23503" } });
  expect(await getCatalogue()).toEqual(original);
});

test("reseeding preserves links and custom names, even when the name equals a slug", async () => {
  const { shareToken } = await createChallengeWithCourses({
    shareToken: "T".repeat(26),
    courses: [
      {
        name: "Red",
        illustrationId: "tomato",
        ingredients: [
          { kind: "custom", name: "tomato" },
          { kind: "catalogue", slug: "tomato" },
        ],
      },
    ],
  });
  await expect(
    sql`delete from catalogue_ingredients where slug = 'tomato'`,
  ).rejects.toMatchObject({ code: "23503" });
  await expect(
    sql`delete from categories where slug = 'vegetables'`,
  ).rejects.toMatchObject({ code: "23503" });
  await seedCatalogueFromFile();
  expect(
    (await getChallengeByShareToken(shareToken))?.courses[0].ingredients,
  ).toEqual([
    { position: 1, catalogueSlug: null, name: "tomato" },
    { position: 2, catalogueSlug: "tomato", name: null },
  ]);
  expect(
    await sql`select slug from catalogue_ingredients where slug = 'tomato'`,
  ).toHaveLength(1);
});
