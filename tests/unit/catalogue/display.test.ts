import { expect, it } from "vitest";
import { groupCatalogueForLocale } from "@/catalogue/display";
import shipped from "../../../data/ingredients.json";

it.each(["en", "de", "fr", "it"] as const)(
  "restores the full file order in %s without sorting the source arrays",
  (locale) => {
    const rows = {
      categories: shipped.categories.toReversed(),
      ingredients: shipped.ingredients.toReversed(),
    };
    const before = structuredClone(rows);
    const display = groupCatalogueForLocale(rows, locale);
    expect(display.groups).toEqual(
      shipped.categories.map(({ slug, names }) => ({
        category: names[locale],
        ingredients: shipped.ingredients
          .filter((row) => row.categorySlug === slug)
          .map((row) => row.names[locale]),
      })),
    );
    expect(display.slugByName).toEqual(
      Object.fromEntries(
        shipped.ingredients.map(({ slug, names }) => [names[locale], slug]),
      ),
    );
    expect(rows).toEqual(before);
  },
);

it("uses live labels, keeps empty groups and sorts new keys after shipped ones", () => {
  const row = (slug: string, de: string) => ({
    slug,
    names: { en: "", it: "", fr: "", de },
  });
  const item = (slug: string, de: string) => ({
    ...row(slug, de),
    categorySlug: "vegetables",
  });
  expect(
    groupCatalogueForLocale(
      {
        categories: [
          row("z-new", "Z"),
          row("a-new", "A"),
          row("fruits", "Obst"),
          row("vegetables", "Gemüse"),
        ],
        ingredients: [
          item("z-item", "Zutat"),
          item("carrot", "Karotte"),
          item("a-item", "Anis"),
          item("tomato", "Paradeiser"),
          { ...item("unused", "Unused"), categorySlug: "absent" },
        ],
      },
      "de",
    ),
  ).toEqual({
    groups: [
      {
        category: "Gemüse",
        ingredients: ["Paradeiser", "Karotte", "Anis", "Zutat"],
      },
      { category: "Obst", ingredients: [] },
      { category: "A", ingredients: [] },
      { category: "Z", ingredients: [] },
    ],
    slugByName: {
      Paradeiser: "tomato",
      Karotte: "carrot",
      Anis: "a-item",
      Zutat: "z-item",
    },
  });
});
