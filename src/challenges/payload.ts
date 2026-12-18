export type IngredientInput =
  { kind: "catalogue"; slug: string } | { kind: "custom"; name: string };

export type IllustrationInput = string;

export type CourseInput = {
  name: string;
  illustration: IllustrationInput;
  ingredients: IngredientInput[];
};

export type ChallengeInput = { courses: CourseInput[] };
export type ParsedChallengePayload =
  { ok: true; value: ChallengeInput } | { ok: false };

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Reject the entire list on the first malformed item. Dropping individual
// entries would change the indexes the form uses to display field errors.
function list<T>(
  value: unknown,
  decode: (item: unknown) => T | null,
): T[] | null {
  if (!Array.isArray(value)) return null;
  const items: T[] = [];
  for (const raw of value) {
    const item = decode(raw);
    if (item === null) return null;
    items.push(item);
  }
  return items;
}

function ingredient(value: unknown): IngredientInput | null {
  if (!record(value)) return null;
  const { kind, slug, name } = value;
  if (kind === "custom" && typeof name === "string") return { kind, name };
  if (kind === "catalogue" && typeof slug === "string" && slug.trim()) {
    return { kind, slug };
  }
  return null;
}

function course(value: unknown): CourseInput | null {
  if (!record(value)) return null;
  const { name, illustration } = value;
  if (typeof name !== "string" || typeof illustration !== "string") return null;
  const ingredients = list(value.ingredients, ingredient);
  return ingredients && { name, illustration, ingredients };
}

/** Decode only the form fields. The creation step checks their meaning. */
export function parseChallengePayload(
  raw: FormDataEntryValue | null,
): ParsedChallengePayload {
  if (typeof raw === "string") {
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      return { ok: false };
    }
    const courses = record(data) && list(data.courses, course);
    if (courses) return { ok: true, value: { courses } };
  }
  return { ok: false };
}
