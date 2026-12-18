import type { CSSProperties } from "react";
import "./IngredientArt.css";

// Physical order in challenge-crew.webp. Display order, locale and DB additions
// must never move a character to another ingredient.
const artwork = {
  vegetables:
    "tomato potato carrot onion garlic bell-pepper zucchini eggplant broccoli spinach cucumber mushroom",
  fruits:
    "apple banana orange lemon strawberry pear peach cherry grape avocado",
  "meat-poultry": "chicken beef pork lamb turkey duck bacon sausage",
  "fish-seafood": "salmon tuna cod shrimp mussel squid trout anchovy",
  "dairy-eggs":
    "egg milk butter cream yogurt cheese parmesan mozzarella goat-cheese buttermilk",
  "grains-starches":
    "rice wheat-flour bread rolled-oats couscous barley spelt cornmeal breadcrumbs",
  "pasta-noodles":
    "spaghetti penne fusilli tagliatelle lasagna-sheets macaroni rice-noodles egg-noodles",
  legumes:
    "lentil chickpea white-bean kidney-bean black-bean green-pea green-bean broad-bean",
  "nuts-seeds":
    "almond hazelnut walnut peanut cashew pistachio sunflower-seed sesame-seed",
  "herbs-spices":
    "basil parsley thyme rosemary oregano mint dill cinnamon nutmeg black-pepper paprika cumin",
  "pantry-condiments":
    "olive-oil sunflower-oil vinegar tomato-paste mustard mayonnaise honey sugar soy-sauce vegetable-stock",
  custom: "smoked-salt custom",
};
const cells = new Map<string, { cell: number; family: string }>();
for (const [family, slugs] of Object.entries(artwork)) {
  for (const slug of slugs.split(" "))
    cells.set(slug, { cell: cells.size, family });
}

export function IngredientArt({ slug, name }: { slug?: string; name: string }) {
  const fallback =
    name.trim().toLowerCase() === "smoked salt" ? "smoked-salt" : "custom";
  const key = slug && cells.has(slug) ? slug : fallback;
  const { cell, family } = cells.get(key)!;
  return (
    <span
      className="cc-ingredient-art"
      aria-hidden="true"
      data-ingredient={key}
      style={
        {
          backgroundPosition: `${((cell % 7) * 100) / 6}% ${(Math.floor(cell / 7) * 100) / 14}%`,
          "--swatch": `var(--${family})`,
        } as CSSProperties
      }
    />
  );
}
