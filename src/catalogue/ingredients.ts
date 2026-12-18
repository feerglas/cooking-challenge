import type { Locale } from "../i18n/routing";

export type CatalogueNames = Record<Locale, string>;
export type CatalogueCategory = { slug: string; names: CatalogueNames };
export type CatalogueIngredient = CatalogueCategory & { categorySlug: string };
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

type Fields = Record<string, unknown>;
const isObject = (input: unknown): input is Fields =>
  input !== null && typeof input === "object" && !Array.isArray(input);

function unexpectedFields(
  row: Fields,
  allowed: readonly string[],
  owner: string,
  errors: string[],
) {
  for (const key of Object.keys(row)) {
    if (!allowed.includes(key))
      errors.push(`${owner} has unexpected field "${key}"`);
  }
}

function readNames(
  value: unknown,
  owner: string,
  errors: string[],
): CatalogueNames | null {
  if (!isObject(value)) {
    errors.push(`${owner} must have a names object with en, de, fr and it`);
    return null;
  }

  const names = { en: "", de: "", fr: "", it: "" };
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(names, key))
      errors.push(`${owner} has unexpected locale "${key}"`);
  }
  for (const locale of CATALOGUE_LOCALES) {
    const text = value[locale];
    if (typeof text === "string" && text.trim()) {
      names[locale] = text.trim();
    } else {
      errors.push(`${owner} is missing a name for locale "${locale}"`);
    }
  }
  return names;
}

/** Field and slug rules are the same for both lists. Each has its own namespace. */
function* entries(
  rows: unknown[],
  kind: "category" | "ingredient",
  errors: string[],
) {
  const fields =
    kind === "category" ? ["slug", "names"] : ["slug", "names", "categorySlug"];
  const seen = new Set<string>();
  for (const [index, row] of rows.entries()) {
    if (!(index in rows)) continue;
    const location = `${kind} at index ${index}`;
    if (!isObject(row)) {
      errors.push(`${location} must be an object`);
      continue;
    }
    unexpectedFields(row, fields, location, errors);
    const { slug } = row;
    if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      errors.push(
        `${location} must have a stable slug of lowercase letters, digits and single hyphens`,
      );
      yield { row, slug: null, owner: location };
      continue;
    }
    if (seen.has(slug)) errors.push(`duplicate ${kind} slug "${slug}"`);
    seen.add(slug);
    yield { row, slug, owner: `${kind} "${slug}"` };
  }
}

function invalid(errors: string[]) {
  return new Error(`Invalid ingredient catalogue:\n- ${errors.join("\n- ")}`);
}

/** Report all content problems in file order before a seed can write any rows. */
export function validateCatalogue(input: unknown): IngredientCatalogue {
  if (!isObject(input)) {
    throw new Error(
      "Invalid ingredient catalogue: expected an object with categories and ingredients arrays",
    );
  }
  const errors: string[] = [];
  unexpectedFields(input, ["categories", "ingredients"], "catalogue", errors);
  const { categories: groups, ingredients: items } = input;
  if (!Array.isArray(groups))
    errors.push("catalogue must have a categories array");
  if (!Array.isArray(items))
    errors.push("catalogue must have an ingredients array");
  if (!Array.isArray(groups) || !Array.isArray(items)) throw invalid(errors);

  for (const [key, count] of [
    ["categories", groups.length],
    ["ingredients", items.length],
  ] as const) {
    const { min, max } = CATALOGUE_LIMITS[key];
    if (count < min || count > max) {
      errors.push(`catalogue has ${count} ${key}; expected ${min} to ${max}`);
    }
  }

  const categories: CatalogueCategory[] = [];
  const counts = new Map<string, number>();
  for (const { row, slug, owner } of entries(groups, "category", errors)) {
    if (slug === null) continue;
    counts.set(slug, 0);
    const names = readNames(row.names, owner, errors);
    if (names) categories.push({ slug, names });
  }
  for (const slug of CATALOGUE_LIMITS.requiredCategories) {
    if (!counts.has(slug))
      errors.push(`catalogue must include category "${slug}"`);
  }

  const ingredients: CatalogueIngredient[] = [];
  for (const { row, slug, owner } of entries(items, "ingredient", errors)) {
    const { categorySlug } = row;
    if (typeof categorySlug !== "string" || !categorySlug.trim()) {
      errors.push(`${owner} must reference a category by its slug`);
    } else {
      const count = counts.get(categorySlug);
      if (count === undefined)
        errors.push(`${owner} references unknown category "${categorySlug}"`);
      else counts.set(categorySlug, count + 1);
    }
    const names = readNames(row.names, owner, errors);
    if (
      slug &&
      typeof categorySlug === "string" &&
      counts.has(categorySlug) &&
      names
    ) {
      ingredients.push({ slug, categorySlug, names });
    }
  }
  const { min } = CATALOGUE_LIMITS.ingredientsPerCategory;
  for (const [slug, count] of counts) {
    if (count < min)
      errors.push(
        `category "${slug}" has ${count} ingredients; at least ${min} are required`,
      );
  }
  if (errors.length) throw invalid(errors);
  return { categories, ingredients };
}
