import { createTranslator, hasLocale } from "next-intl";
import de from "../../messages/de.json";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import it from "../../messages/it.json";
import {
  consumeRateLimit,
  createChallengeWithCourses,
  type NewChallengeCourse,
  type NewChallengeIngredient,
} from "../db";
import { routing, type Locale } from "../i18n/routing";
import { isShippedCharacterId, pickAutoCharacter } from "./illustration";
import { ingredientLabels } from "./labels";
import { isAllowedOrigin } from "./origin";
import { parseChallengePayload, type CourseInput } from "./payload";
import {
  clientIpForCreation,
  hashClientIp,
  purgeBeforeFor,
  RATE_LIMIT_MAX_CREATIONS,
  windowStartFor,
} from "./rate-limit";
import { shareOrigin } from "./sharing";
import { generateShareToken } from "./token";

export type CourseErrorMessages = {
  nameError?: string;
  ingredientError?: string;
};

type Failure = {
  status: "error";
  formError?: string;
  courseErrors?: CourseErrorMessages[];
};

export type CreateChallengeState = { status: "idle" } | Failure;
type CreationResult =
  Failure | { status: "success"; locale: Locale; shareToken: string };

function translator(locale: Locale) {
  return createTranslator({
    locale,
    namespace: "ui",
    messages: { de, en, fr, it }[locale],
  });
}

function prepareCourses(
  courses: CourseInput[],
  labels: ReadonlyMap<string, string>,
  t: ReturnType<typeof translator>,
): Failure | { status: "ready"; courses: NewChallengeCourse[] } {
  let formError: string | undefined;
  const ready: NewChallengeCourse[] = [];

  // Keep one error slot per submitted course, even when only one is invalid.
  const courseErrors = courses.map(({ name, illustration, ingredients }) => {
    const errors: CourseErrorMessages = {};
    if (!name.trim()) errors.nameError = t("courseNameError");
    if (!ingredients.length)
      errors.ingredientError = t("courseIngredientError");
    if (ingredients.length > 5)
      errors.ingredientError = t("ingredientLimitNote");

    const illustrationId =
      illustration === "auto" ? pickAutoCharacter() : illustration;
    const known = isShippedCharacterId(illustrationId);
    if (!known) formError ??= t("illustrationError");

    const seen = new Set<string>();
    const selected: NewChallengeIngredient[] = [];
    for (const item of ingredients) {
      const label =
        item.kind === "catalogue" ? labels.get(item.slug) : item.name.trim();
      if (!label) {
        formError ??= t("createFailed");
        continue;
      }
      const key = label.toLowerCase();
      if (seen.has(key)) errors.ingredientError ??= t("duplicateIngredient");
      seen.add(key);
      selected.push(
        item.kind === "catalogue" ? item : { kind: "custom", name: label },
      );
    }
    if (known) ready.push({ name, illustrationId, ingredients: selected });
    return errors;
  });

  const invalid = courseErrors.some(
    ({ nameError, ingredientError }) => nameError || ingredientError,
  );
  if (invalid || formError || ready.length !== courses.length) {
    return {
      status: "error",
      formError,
      courseErrors: invalid ? courseErrors : undefined,
    };
  }
  return { status: "ready", courses: ready };
}

export async function createChallenge(
  _previousState: CreateChallengeState,
  formData: FormData,
  requestHeaders: Headers,
  now: Date = new Date(),
): Promise<CreationResult> {
  const requested = formData.get("locale");
  const locale =
    typeof requested === "string" && hasLocale(routing.locales, requested)
      ? requested
      : routing.defaultLocale;
  const t = translator(locale);
  const failure = (formError = t("createFailed")): Failure => ({
    status: "error",
    formError,
  });

  if (!isAllowedOrigin(requestHeaders)) return failure();
  const ip = clientIpForCreation(requestHeaders);
  const salt = process.env.RATE_LIMIT_SALT;
  if (!ip || !salt || !shareOrigin()) return failure();

  const payload = parseChallengePayload(formData.get("payload"));
  if (!payload.ok) return failure();
  const { courses } = payload.value;
  if (!courses.length) return failure(t("addAtLeastOneCourse"));
  if (courses.length > 10) return failure(t("courseLimitNote"));

  const labels = await ingredientLabels(locale).catch(() => null);
  if (!labels) return failure();
  const prepared = prepareCourses(courses, labels, t);
  if (prepared.status === "error") return prepared;

  // Only a valid submission can spend a slot. Reserve it before the write.
  try {
    const { allowed } = await consumeRateLimit({
      ipHash: hashClientIp(ip, salt),
      limit: RATE_LIMIT_MAX_CREATIONS,
      windowStart: windowStartFor(now),
      purgeBefore: purgeBeforeFor(now),
    });
    if (!allowed) return failure(t("rateLimitError"));
    const { shareToken } = await createChallengeWithCourses({
      shareToken: generateShareToken(),
      courses: prepared.courses,
    });
    return { status: "success", locale, shareToken };
  } catch {
    return failure();
  }
}
