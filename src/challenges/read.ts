import { getCatalogue, getChallengeByShareToken } from "../db";
import { CHARACTER_IDS, type CharacterId } from "../illustrations/roster";
import type { Locale } from "../i18n/routing";
import { isShareToken } from "./token-format";

export type PrefillIngredient =
  | { kind: "catalogue"; slug: string; name: string }
  | { kind: "custom"; name: string };

/** One stored course, ready for the create form. */
export type PrefillCourse = {
  name: string;
  illustration: CharacterId;
  ingredients: PrefillIngredient[];
};

const isCharacter = (value: string): value is CharacterId =>
  (CHARACTER_IDS as readonly string[]).includes(value);

/** Return display data only. Removed and unknown records use the same path. */
export async function readCourses(token: string, locale: Locale) {
  if (!isShareToken(token)) {
    return null;
  }
  const challenge = await getChallengeByShareToken(token);
  if (!challenge || !challenge.courses.length) return null;

  const catalogue = await getCatalogue();
  const names = new Map(
    catalogue.ingredients.map(({ slug, names }) => [slug, names[locale]]),
  );
  return challenge.courses.map((course) => {
    if (!isCharacter(course.illustrationId)) {
      throw new Error("Unavailable illustration");
    }
    const ingredients = course.ingredients.map(({ catalogueSlug, name }) => {
      const label = catalogueSlug === null ? name : names.get(catalogueSlug);
      if (!label) throw new Error("Unavailable ingredient");
      return label;
    });
    return {
      index: course.position,
      name: course.name,
      illustration: course.illustrationId,
      ingredients,
    };
  });
}

/**
 * The create-screen prefill for `?from=<token>`. A token that does not
 * resolve, or a course the current catalogue cannot label, returns null
 * so the page shows the ordinary empty form. Nothing is written.
 */
export async function readPrefill(
  token: string,
  locale: Locale,
): Promise<PrefillCourse[] | null> {
  if (!isShareToken(token)) return null;
  const challenge = await getChallengeByShareToken(token);
  if (!challenge || !challenge.courses.length) return null;

  const catalogue = await getCatalogue();
  const names = new Map(
    catalogue.ingredients.map(({ slug, names: localized }) => [
      slug,
      localized[locale],
    ]),
  );
  const courses: PrefillCourse[] = [];
  for (const course of challenge.courses) {
    if (!isCharacter(course.illustrationId)) return null;
    const ingredients: PrefillIngredient[] = [];
    for (const ingredient of course.ingredients) {
      if (ingredient.catalogueSlug === null) {
        if (!ingredient.name) return null;
        ingredients.push({ kind: "custom", name: ingredient.name });
        continue;
      }
      const name = names.get(ingredient.catalogueSlug);
      if (!name) return null;
      ingredients.push({
        kind: "catalogue",
        slug: ingredient.catalogueSlug,
        name,
      });
    }
    if (!ingredients.length) return null;
    courses.push({
      name: course.name,
      illustration: course.illustrationId,
      ingredients,
    });
  }
  return courses;
}
