import { describe, expect, it } from "vitest";

import { groupCatalogueForLocale } from "./display";

describe("localized catalogue display (TASK-25)", () => {
  it("restores the shipped category and ingredient order and looks up slugs", () => {
    const display = groupCatalogueForLocale(
      {
        // Deliberately reversed rows: the database returns slug order,
        // the shipped file's order is restored for display.
        categories: [
          {
            slug: "fruits",
            names: { en: "Fruits", de: "Obst", fr: "Fruits", it: "Frutta" },
          },
          {
            slug: "vegetables",
            names: {
              en: "Vegetables",
              de: "Gemüse",
              fr: "Légumes",
              it: "Verdure",
            },
          },
        ],
        ingredients: [
          {
            slug: "tomato",
            categorySlug: "vegetables",
            names: {
              en: "Tomato",
              de: "Tomate",
              fr: "Tomate",
              it: "Pomodoro",
            },
          },
          {
            slug: "carrot",
            categorySlug: "vegetables",
            names: {
              en: "Carrot",
              de: "Karotte",
              fr: "Carotte",
              it: "Carota",
            },
          },
        ],
      },
      "de",
    );

    expect(display.groups.map((group) => group.category)).toEqual([
      "Gemüse",
      "Obst",
    ]);
    expect(display.groups[0]?.ingredients).toEqual(["Tomate", "Karotte"]);
    expect(display.slugByName.Tomate).toBe("tomato");
    expect(display.slugByName.Karotte).toBe("carrot");
  });
});
