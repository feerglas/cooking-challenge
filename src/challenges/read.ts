import { getCatalogue, getChallengeByShareToken } from "../db";
import type { Locale } from "../i18n/routing";
import { isShippedCharacterId } from "./illustration";
import { SHARE_TOKEN_LENGTH } from "./token";

/** Return display data only. Removed and unknown records use the same path. */
export async function readCourses(token: string, locale: Locale) {
  if (token.length < SHARE_TOKEN_LENGTH || !/^[A-Za-z2-7]+$/.test(token)) {
    return null;
  }
  const challenge = await getChallengeByShareToken(token);
  if (!challenge || !challenge.courses.length) return null;

  const catalogue = await getCatalogue();
  const names = new Map(
    catalogue.ingredients.map(({ slug, names }) => [slug, names[locale]]),
  );
  return challenge.courses.map((course) => {
    if (!isShippedCharacterId(course.illustrationId)) {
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
