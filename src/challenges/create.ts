import { createTranslator, hasLocale } from "next-intl";

import deMessages from "../../messages/de.json";
import enMessages from "../../messages/en.json";
import frMessages from "../../messages/fr.json";
import itMessages from "../../messages/it.json";
import {
  consumeRateLimit,
  createChallengeWithCourses,
  getCatalogue,
  type NewChallengeIngredient,
} from "../db";
import { routing, type Locale } from "../i18n/routing";
import type { CharacterId } from "../illustrations/roster";
import { isShippedCharacterId, pickAutoCharacter } from "./illustration";
import { isAllowedOrigin } from "./origin";
import { parseChallengePayload } from "./payload";
import {
  clientIpForCreation,
  hashClientIp,
  purgeBeforeFor,
  RATE_LIMIT_MAX_CREATIONS,
  windowStartFor,
} from "./rate-limit";
import { shareOrigin } from "./sharing";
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
  | {
      status: "error";
      formError?: string;
      courseErrors?: CourseErrorMessages[];
    };

// A successful write redirects; the token never becomes client form state.
type CreationResult =
  | Extract<CreateChallengeState, { status: "error" }>
  | { status: "success"; locale: Locale; shareToken: string };

/**
 * The creation write (TASK-25, with the TASK-28 abuse controls). It
 * validates the whole payload before opening the challenge transaction,
 * refusing: zero or more than ten courses, a course with zero or more
 * than five ingredients, a course with an empty or whitespace-only
 * name, a duplicate ingredient within one course, a catalogue slug the
 * seeded catalogue does not contain, and an illustration id outside the
 * shipped roster. Every refusal is a message in the active locale and
 * writes no row.
 *
 * Before any validation or write, the request must carry the same
 * Origin it was addressed to (TASK-28 AC #1); missing, `null` or
 * foreign Origins are refused with no database access at all. The
 * client then consumes one of the ten hourly creations from the
 * Postgres rate limiter keyed by sha256(RATE_LIMIT_SALT || ip)
 * (decision-1); the eleventh is refused with the localized rate-limit
 * message and writes no row. On success it resolves each Auto
 * illustration once, generates the 26-character base32 CSPRNG share
 * token and writes the challenge, courses and ingredients in one
 * transaction.
 *
 * Request headers and `now` are passed in so the server action wrapper
 * and the tests exercise the same code without trusting client input.
 */
export async function createChallenge(
  _previousState: CreateChallengeState,
  formData: FormData,
  requestHeaders: Headers,
  now: Date = new Date(),
): Promise<CreationResult> {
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

  // TASK-28 AC #1: foreign, missing, `null` or malformed Origins are
  // refused before any row is written (or any query is made).
  if (!isAllowedOrigin(requestHeaders)) {
    return { status: "error", formError: t("createFailed") };
  }

  const clientIp = clientIpForCreation(requestHeaders);
  const salt = process.env.RATE_LIMIT_SALT;
  // Don't commit a challenge if the configured link cannot be constructed.
  if (!clientIp || !salt || !shareOrigin()) {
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
    const rateLimit = await consumeRateLimit({
      ipHash: hashClientIp(clientIp, salt),
      windowStart: windowStartFor(now),
      purgeBefore: purgeBeforeFor(now),
      limit: RATE_LIMIT_MAX_CREATIONS,
    });
    if (!rateLimit.allowed) {
      return { status: "error", formError: t("rateLimitError") };
    }

    const { shareToken } = await createChallengeWithCourses({
      shareToken: generateShareToken(),
      courses: preparedCourses.map((course) => ({
        name: course.name,
        illustrationId: course.illustrationId as CharacterId,
        ingredients: course.ingredients,
      })),
    });
    return {
      status: "success",
      locale,
      shareToken,
    };
  } catch {
    return { status: "error", formError: t("createFailed") };
  }
}
