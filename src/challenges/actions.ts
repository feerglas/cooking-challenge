"use server";

import { createTranslator, hasLocale } from "next-intl";

import deMessages from "../../messages/de.json";
import enMessages from "../../messages/en.json";
import frMessages from "../../messages/fr.json";
import itMessages from "../../messages/it.json";
import {
  createChallengeWithCourses,
  getCatalogue,
  type NewChallengeIngredient,
} from "../db";
import { routing, type Locale } from "../i18n/routing";
import type { CharacterId } from "../illustrations/roster";
import { isCreationEnabled } from "./deployment";
import { isShippedCharacterId, pickAutoCharacter } from "./illustration";
import { parseChallengePayload } from "./payload";
import { generateShareToken } from "./token";

const catalogues = {
  en: enMessages,
  de: deMessages,
  fr: frMessages,
  it: itMessages,
} as const satisfies Record<Locale, unknown>;

export type CourseErrorMessages = {
  nameError?: string;
  ingredientError?: string;
};

export type CreateChallengeState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | {
      status: "error";
      formError?: string;
      courseErrors?: CourseErrorMessages[];
    };

/**
 * The creation write of TASK-25 (the abuse controls are TASK-28). It
 * validates the whole payload before opening a transaction, refusing:
 * zero or more than ten courses, a course with zero or more than five
 * ingredients, a course with an empty or whitespace-only name, a
 * duplicate ingredient within one course, a catalogue slug the seeded
 * catalogue does not contain, and an illustration id outside the
 * shipped roster. Every refusal is a message in the active locale and
 * writes no row. On success it resolves each Auto illustration once,
 * generates the 26-character base32 CSPRNG share token and writes the
 * challenge, courses and ingredients in one transaction.
 */
export async function createChallengeAction(
  _previousState: CreateChallengeState,
  formData: FormData,
): Promise<CreateChallengeState> {
  const rawLocale = formData.get("locale");
  const requestedLocale =
    typeof rawLocale === "string" ? rawLocale : routing.defaultLocale;
  const locale: Locale = hasLocale(routing.locales, requestedLocale)
    ? requestedLocale
    : routing.defaultLocale;
  const t = createTranslator({
    locale,
    messages: catalogues[locale],
    namespace: "ui",
  });

  // TASK-25 AC #6: no Vercel deployment serves an unthrottled write
  // path until TASK-28 integrates the origin check and rate limiter.
  if (!isCreationEnabled()) {
    return { status: "error", formError: t("createFailed") };
  }

  const parsed = parseChallengePayload(formData.get("payload"));
  if (!parsed.ok) {
    return { status: "error", formError: t("createFailed") };
  }

  const { courses } = parsed.value;
  if (courses.length === 0) {
    return { status: "error", formError: t("addAtLeastOneCourse") };
  }
  if (courses.length > 10) {
    return { status: "error", formError: t("courseLimitNote") };
  }

  let catalogue: Awaited<ReturnType<typeof getCatalogue>>;
  try {
    catalogue = await getCatalogue();
  } catch {
    return { status: "error", formError: t("createFailed") };
  }
  const catalogueNamesBySlug = new Map(
    catalogue.ingredients.map((ingredient) => [
      ingredient.slug,
      ingredient.names[locale],
    ]),
  );

  const courseErrors: CourseErrorMessages[] = [];
  let formError: string | undefined;
  const preparedCourses: Array<{
    name: string;
    illustrationId: CharacterId | undefined;
    ingredients: NewChallengeIngredient[];
  }> = [];

  for (const course of courses) {
    const errors: CourseErrorMessages = {};

    if (course.name.trim() === "") {
      errors.nameError = t("courseNameError");
    }

    if (course.ingredients.length === 0) {
      errors.ingredientError = t("courseIngredientError");
    } else if (course.ingredients.length > 5) {
      errors.ingredientError = t("ingredientLimitNote");
    }

    let illustrationId: CharacterId | undefined;
    if (course.illustration === "auto") {
      illustrationId = pickAutoCharacter();
    } else if (isShippedCharacterId(course.illustration)) {
      illustrationId = course.illustration;
    } else {
      formError ??= t("illustrationError");
    }

    const preparedIngredients: NewChallengeIngredient[] = [];
    const seenNames = new Set<string>();
    let duplicateName = false;

    for (const ingredient of course.ingredients) {
      if (ingredient.kind === "catalogue") {
        const localizedName = catalogueNamesBySlug.get(ingredient.slug);
        if (!localizedName) {
          formError ??= t("createFailed");
          continue;
        }
        const key = localizedName.toLowerCase();
        if (seenNames.has(key)) {
          duplicateName = true;
        }
        seenNames.add(key);
        preparedIngredients.push({ kind: "catalogue", slug: ingredient.slug });
        continue;
      }

      const name = ingredient.name.trim();
      if (name === "") {
        formError ??= t("createFailed");
        continue;
      }
      const key = name.toLowerCase();
      if (seenNames.has(key)) {
        duplicateName = true;
      }
      seenNames.add(key);
      preparedIngredients.push({ kind: "custom", name });
    }

    if (duplicateName && !errors.ingredientError) {
      errors.ingredientError = t("duplicateIngredient");
    }

    courseErrors.push(errors);
    preparedCourses.push({
      name: course.name,
      illustrationId,
      ingredients: preparedIngredients,
    });
  }

  const hasCourseErrors = courseErrors.some(
    (errors) => errors.nameError || errors.ingredientError,
  );
  const hasMissingIllustration = preparedCourses.some(
    (course) => !course.illustrationId,
  );
  if (formError || hasCourseErrors || hasMissingIllustration) {
    return {
      status: "error",
      formError,
      courseErrors: hasCourseErrors ? courseErrors : undefined,
    };
  }

  try {
    await createChallengeWithCourses({
      shareToken: generateShareToken(),
      courses: preparedCourses.map((course) => ({
        name: course.name,
        illustrationId: course.illustrationId as CharacterId,
        ingredients: course.ingredients,
      })),
    });
  } catch {
    return { status: "error", formError: t("createFailed") };
  }

  return { status: "success", message: t("challengeCreated") };
}
