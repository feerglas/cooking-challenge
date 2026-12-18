import { getChallengeByShareToken } from "../db";
import type { Locale } from "../i18n/routing";
import { CHARACTER_IDS, type CharacterId } from "../illustrations/roster";
import { ingredientLabels } from "./labels";
import { isShareToken } from "./token-format";

export type PrefillIngredient =
  | { kind: "catalogue"; slug: string; name: string }
  | { kind: "custom"; name: string };

export type PrefillCourse = {
  name: string;
  illustration: CharacterId;
  ingredients: PrefillIngredient[];
};

// A broken reference is an error on a shared page. For a copy, discard
// the entire prefill so the creator can still start with an empty form.
async function load(
  token: string,
  locale: Locale,
  purpose: "display" | "prefill",
) {
  if (!isShareToken(token)) return null;
  const challenge = await getChallengeByShareToken(token);
  if (!challenge?.courses.length) return null;

  const labels = await ingredientLabels(locale);
  const result: { index: number; course: PrefillCourse }[] = [];
  for (const {
    position,
    name,
    illustrationId,
    ingredients,
  } of challenge.courses) {
    const illustration = CHARACTER_IDS.find((id) => id === illustrationId);
    if (!illustration) {
      if (purpose === "prefill") return null;
      throw new Error("Unavailable illustration");
    }
    if (purpose === "prefill" && !ingredients.length) return null;

    const resolved: PrefillIngredient[] = [];
    for (const { catalogueSlug: slug, name: custom } of ingredients) {
      const label = slug === null ? custom : labels.get(slug);
      if (!label) {
        if (purpose === "prefill") return null;
        throw new Error("Unavailable ingredient");
      }
      resolved.push(
        slug === null
          ? { kind: "custom", name: label }
          : { kind: "catalogue", slug, name: label },
      );
    }
    result.push({
      index: position,
      course: { name, illustration, ingredients: resolved },
    });
  }
  return result;
}

export async function readCourses(token: string, locale: Locale) {
  const rows = await load(token, locale, "display");
  return (
    rows?.map(({ index, course }) => ({
      index,
      name: course.name,
      illustration: course.illustration,
      ingredients: course.ingredients.map(({ name }) => name),
    })) ?? null
  );
}

export async function readPrefill(
  token: string,
  locale: Locale,
): Promise<PrefillCourse[] | null> {
  const rows = await load(token, locale, "prefill");
  return rows?.map(({ course }) => course) ?? null;
}
