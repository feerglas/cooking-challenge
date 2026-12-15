import type { Locale } from "../i18n/routing";

/** A category label or ingredient name in every interface language. */
export type CatalogueNames = Record<Locale, string>;

export type CatalogueCategory = {
  slug: string;
  names: CatalogueNames;
};

export type CatalogueIngredient = {
  slug: string;
  categorySlug: string;
  names: CatalogueNames;
};

/** The contract of `data/ingredients.json` (decision-1, TASK-21). */
export type IngredientCatalogue = {
  categories: CatalogueCategory[];
  ingredients: CatalogueIngredient[];
};

export const CATALOGUE_LOCALES = [
  "en",
  "de",
  "fr",
  "it",
] as const satisfies readonly Locale[];

export const CATALOGUE_LIMITS = {
  categories: { min: 8, max: 12 },
  ingredients: { min: 80, max: 120 },
  ingredientsPerCategory: { min: 5 },
  requiredCategories: ["vegetables", "fruits"],
} as const;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isLocaleKey = (key: string): key is Locale =>
  (CATALOGUE_LOCALES as readonly string[]).includes(key);

const formatErrors = (errors: string[]): string =>
  `Invalid ingredient catalogue:\n- ${errors.join("\n- ")}`;

function checkSlug(
  entry: Record<string, unknown>,
  kind: string,
  index: number,
  errors: string[],
): string | null {
  const slug = entry.slug;
  if (typeof slug !== "string" || !SLUG_PATTERN.test(slug)) {
    errors.push(
      `${kind} at index ${index} must have a stable slug of lowercase letters, digits and single hyphens`,
    );
    return null;
  }
  return slug;
}

function checkNames(
  value: unknown,
  owner: string,
  errors: string[],
): CatalogueNames | null {
  if (!isRecord(value)) {
    errors.push(`${owner} must have a names object with en, de, fr and it`);
    return null;
  }

  let complete = true;
  for (const key of Object.keys(value)) {
    if (!isLocaleKey(key)) {
      errors.push(`${owner} has unexpected locale "${key}"`);
      complete = false;
    }
  }

  const names = {} as CatalogueNames;
  for (const locale of CATALOGUE_LOCALES) {
    const name = value[locale];
    if (typeof name !== "string" || name.trim() === "") {
      errors.push(`${owner} is missing a name for locale "${locale}"`);
      complete = false;
      continue;
    }
    names[locale] = name.trim();
  }

  return complete ? names : null;
}

/**
 * Validates the committed catalogue content without touching the
 * database or the seed (TASK-21 AC #5). Every problem is collected and
 * reported together, naming the offending slug and locale where known,
 * so a broken file can be repaired in one pass.
 */
export function validateCatalogue(input: unknown): IngredientCatalogue {
  if (!isRecord(input)) {
    throw new Error(
      "Invalid ingredient catalogue: expected an object with categories and ingredients arrays",
    );
  }

  const errors: string[] = [];
  for (const key of Object.keys(input)) {
    if (key !== "categories" && key !== "ingredients") {
      errors.push(`catalogue has unexpected field "${key}"`);
    }
  }

  const rawCategories = input.categories;
  const rawIngredients = input.ingredients;
  if (!Array.isArray(rawCategories)) {
    errors.push("catalogue must have a categories array");
  }
  if (!Array.isArray(rawIngredients)) {
    errors.push("catalogue must have an ingredients array");
  }
  if (!Array.isArray(rawCategories) || !Array.isArray(rawIngredients)) {
    throw new Error(formatErrors(errors));
  }

  if (
    rawCategories.length < CATALOGUE_LIMITS.categories.min ||
    rawCategories.length > CATALOGUE_LIMITS.categories.max
  ) {
    errors.push(
      `catalogue has ${rawCategories.length} categories; expected ${CATALOGUE_LIMITS.categories.min} to ${CATALOGUE_LIMITS.categories.max}`,
    );
  }
  if (
    rawIngredients.length < CATALOGUE_LIMITS.ingredients.min ||
    rawIngredients.length > CATALOGUE_LIMITS.ingredients.max
  ) {
    errors.push(
      `catalogue has ${rawIngredients.length} ingredients; expected ${CATALOGUE_LIMITS.ingredients.min} to ${CATALOGUE_LIMITS.ingredients.max}`,
    );
  }

  const categories: CatalogueCategory[] = [];
  const categorySlugs = new Set<string>();
  rawCategories.forEach((entry, index) => {
    if (!isRecord(entry)) {
      errors.push(`category at index ${index} must be an object`);
      return;
    }
    for (const key of Object.keys(entry)) {
      if (key !== "slug" && key !== "names") {
        errors.push(`category at index ${index} has unexpected field "${key}"`);
      }
    }

    const slug = checkSlug(entry, "category", index, errors);
    if (slug === null) {
      return;
    }
    if (categorySlugs.has(slug)) {
      errors.push(`duplicate category slug "${slug}"`);
    } else {
      categorySlugs.add(slug);
    }

    const names = checkNames(entry.names, `category "${slug}"`, errors);
    if (names !== null) {
      categories.push({ slug, names });
    }
  });

  for (const slug of CATALOGUE_LIMITS.requiredCategories) {
    if (!categorySlugs.has(slug)) {
      errors.push(`catalogue must include category "${slug}"`);
    }
  }

  const ingredients: CatalogueIngredient[] = [];
  const ingredientSlugs = new Set<string>();
  const ingredientsPerCategory = new Map<string, number>();
  rawIngredients.forEach((entry, index) => {
    if (!isRecord(entry)) {
      errors.push(`ingredient at index ${index} must be an object`);
      return;
    }
    for (const key of Object.keys(entry)) {
      if (key !== "slug" && key !== "categorySlug" && key !== "names") {
        errors.push(
          `ingredient at index ${index} has unexpected field "${key}"`,
        );
      }
    }

    const slug = checkSlug(entry, "ingredient", index, errors);
    const owner =
      slug === null ? `ingredient at index ${index}` : `ingredient "${slug}"`;
    if (slug !== null) {
      if (ingredientSlugs.has(slug)) {
        errors.push(`duplicate ingredient slug "${slug}"`);
      } else {
        ingredientSlugs.add(slug);
      }
    }

    const categoryRaw = entry.categorySlug;
    let categorySlug: string | null = null;
    if (typeof categoryRaw !== "string" || categoryRaw.trim() === "") {
      errors.push(`${owner} must reference a category by its slug`);
    } else if (!categorySlugs.has(categoryRaw)) {
      errors.push(`${owner} references unknown category "${categoryRaw}"`);
    } else {
      categorySlug = categoryRaw;
      ingredientsPerCategory.set(
        categoryRaw,
        (ingredientsPerCategory.get(categoryRaw) ?? 0) + 1,
      );
    }

    const names = checkNames(entry.names, owner, errors);
    if (slug !== null && categorySlug !== null && names !== null) {
      ingredients.push({ slug, categorySlug, names });
    }
  });

  for (const slug of categorySlugs) {
    const count = ingredientsPerCategory.get(slug) ?? 0;
    if (count < CATALOGUE_LIMITS.ingredientsPerCategory.min) {
      errors.push(
        `category "${slug}" has ${count} ingredients; at least ${CATALOGUE_LIMITS.ingredientsPerCategory.min} are required`,
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(formatErrors(errors));
  }

  return { categories, ingredients };
}
