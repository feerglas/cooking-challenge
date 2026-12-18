import type { ChallengeInput, IngredientInput } from "@/challenges/payload";
import type { PrefillIngredient } from "@/challenges/read";
import type { IllustrationChoice } from "@/components/CourseIllustrationChooser/CourseIllustrationChooser";

export interface InitialCourse {
  name: string;
  ingredients: readonly PrefillIngredient[];
  illustration: IllustrationChoice;
}

export interface DraftCourse extends InitialCourse {
  id: number;
  justAdded?: boolean;
}

export const courseLimit = 10;
const ingredientLimit = 5;

type Draft = {
  courses: DraftCourse[];
  picker: number | null;
  nextId: number;
};

function blank(id: number): DraftCourse {
  return { id, illustration: "auto", ingredients: [], name: "" };
}

export function startDraft(source?: readonly InitialCourse[]): Draft {
  const courses = source?.length
    ? source.map((course, id) => ({ ...course, id }))
    : [blank(0)];
  return { courses, picker: null, nextId: courses.length };
}

export function appendCourse(draft: Draft): Draft {
  const { courses, nextId } = draft;
  if (courses.length >= courseLimit) return draft;
  return {
    ...draft,
    nextId: nextId + 1,
    courses: [...courses, { ...blank(nextId), justAdded: true }],
  };
}

export function removeCourse(draft: Draft, id: number): Draft {
  return {
    ...draft,
    courses: draft.courses.filter((course) => course.id !== id),
    picker: draft.picker === id ? null : draft.picker,
  };
}

export function ingredientLabels(slugByName: Record<string, string>) {
  const labels = new Map<string, string>();
  for (const [name, slug] of Object.entries(slugByName)) labels.set(slug, name);

  function label(item: PrefillIngredient) {
    return item.kind === "custom"
      ? item.name
      : (labels.get(item.slug) ?? item.name);
  }

  function toggle(items: InitialCourse["ingredients"], name: string) {
    const slug = slugByName[name];
    // A translated catalogue label can coincide with a custom entry. The
    // tile always removes the matching catalogue selection first.
    const selected =
      items.find((item) => item.kind === "catalogue" && item.slug === slug) ??
      items.find((item) => label(item) === name);
    if (selected) return items.filter((item) => item !== selected);
    if (items.length >= ingredientLimit || !slug) return items;
    return [...items, { kind: "catalogue" as const, slug, name }];
  }

  function addCustom(items: InitialCourse["ingredients"], input: string) {
    const name = input.trim();
    if (!name || items.length >= ingredientLimit) return items;
    const key = name.toLowerCase();
    if (items.some((item) => label(item).toLowerCase() === key)) return items;
    return [...items, { kind: "custom" as const, name }];
  }

  return { label, toggle, addCustom };
}

function toInput(item: PrefillIngredient): IngredientInput {
  const { kind } = item;
  return kind === "custom"
    ? { kind, name: item.name }
    : { kind, slug: item.slug };
}

// Whitelist the wire fields: no translated labels, UI state or source token.
export function submission(courses: DraftCourse[]): ChallengeInput {
  return {
    courses: courses.map(({ name, illustration, ingredients }) => ({
      name,
      illustration,
      ingredients: ingredients.map(toInput),
    })),
  };
}
