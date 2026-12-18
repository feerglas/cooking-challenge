import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { IngredientArt } from "@/components/IngredientArt/IngredientArt";
import catalogue from "../../../data/ingredients.json";

it("maps every shipped slug to its own character and family independent of language", () => {
  const positions = new Set<string>();
  for (const { slug, categorySlug, names } of catalogue.ingredients) {
    const draw = (name: string) =>
      renderToStaticMarkup(<IngredientArt slug={slug} name={name} />);
    const markup = draw(names.en);
    expect(markup).toContain(`data-ingredient="${slug}"`);
    expect(markup).toContain(`var(--${categorySlug})`);
    expect(draw(names.fr)).toEqual(markup);
    positions.add(markup.match(/background-position:([^;"]+)/)![1]);
  }
  expect(positions.size).toBe(catalogue.ingredients.length);
});

it("uses a bag for custom names, even when they are translated catalogue labels", () => {
  for (const slug of [undefined, "unillustrated"]) {
    expect(
      renderToStaticMarkup(<IngredientArt slug={slug} name="Tomate" />),
    ).toContain('data-ingredient="custom"');
  }
});
