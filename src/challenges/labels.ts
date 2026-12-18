import { getCatalogue } from "../db";
import type { Locale } from "../i18n/routing";

/** Use the same labels for duplicate checks, shared pages and form prefill. */
export async function ingredientLabels(locale: Locale) {
  const { ingredients } = await getCatalogue();
  return new Map(ingredients.map(({ slug, names }) => [slug, names[locale]]));
}
