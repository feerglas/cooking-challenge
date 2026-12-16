/**
 * The untrusted payload the create form posts in its hidden field. The
 * client sends a compact description of the courses it built; the
 * server action parses this strictly and never trusts the shapes.
 */
export type IngredientInput =
  { kind: "catalogue"; slug: string } | { kind: "custom"; name: string };

export type IllustrationInput = string;

export type CourseInput = {
  name: string;
  illustration: IllustrationInput;
  ingredients: IngredientInput[];
};

export type ChallengeInput = {
  courses: CourseInput[];
};

export type ParsedChallengePayload =
  { ok: true; value: ChallengeInput } | { ok: false };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parseIngredient(value: unknown): IngredientInput | null {
  if (!isRecord(value)) {
    return null;
  }
  if (value.kind === "catalogue") {
    if (typeof value.slug !== "string" || value.slug.trim() === "") {
      return null;
    }
    return { kind: "catalogue", slug: value.slug };
  }
  if (value.kind === "custom") {
    if (typeof value.name !== "string") {
      return null;
    }
    return { kind: "custom", name: value.name };
  }
  return null;
}

function parseCourse(value: unknown): CourseInput | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.name !== "string" ||
    typeof value.illustration !== "string"
  ) {
    return null;
  }
  if (!Array.isArray(value.ingredients)) {
    return null;
  }
  const ingredients: IngredientInput[] = [];
  for (const rawIngredient of value.ingredients) {
    const ingredient = parseIngredient(rawIngredient);
    if (!ingredient) {
      return null;
    }
    ingredients.push(ingredient);
  }
  return {
    name: value.name,
    illustration: value.illustration,
    ingredients,
  };
}

/**
 * Parses the hidden `payload` field. A malformed document yields
 * `{ok: false}`; the action turns that into the localized generic
 * refusal and writes nothing. Shape checks here are structural only -
 * the action owns the product rules and their messages.
 */
export function parseChallengePayload(
  raw: FormDataEntryValue | null,
): ParsedChallengePayload {
  if (typeof raw !== "string") {
    return { ok: false };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false };
  }
  if (!isRecord(parsed) || !Array.isArray(parsed.courses)) {
    return { ok: false };
  }
  const courses: CourseInput[] = [];
  for (const rawCourse of parsed.courses) {
    const course = parseCourse(rawCourse);
    if (!course) {
      return { ok: false };
    }
    courses.push(course);
  }
  return { ok: true, value: { courses } };
}
