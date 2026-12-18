import type { ChallengeInput, IngredientInput } from "@/challenges/payload";
import type { PrefillIngredient } from "@/challenges/read";
import type { CharacterId } from "@/illustrations/roster";

export interface InitialCourse {
  name: string;
  ingredients: readonly PrefillIngredient[];
  illustration: CharacterId | "auto";
}

export interface DraftCourse extends InitialCourse {
  id: number;
}

export const courseLimit = 10;
export const ingredientLimit = 5;

type Draft = {
  courses: DraftCourse[];
  active: number;
  nextId: number;
};

function blank(id: number): DraftCourse {
  return { id, illustration: "auto", ingredients: [], name: "" };
}

export function startDraft(source?: readonly InitialCourse[]): Draft {
  const courses = source?.length
    ? source.map((course, id) => ({ ...course, id }))
    : [blank(0)];
  return { courses, active: 0, nextId: courses.length };
}

export function appendCourse(draft: Draft): Draft {
  const { courses, nextId } = draft;
  if (courses.length >= courseLimit) return draft;
  return {
    ...draft,
    nextId: nextId + 1,
    courses: [...courses, blank(nextId)],
    active: courses.length,
  };
}

export function removeCourse(draft: Draft): Draft {
  const courses = draft.courses.filter((_, i) => i !== draft.active);
  if (!courses.length) return appendCourse({ ...draft, courses });
  return {
    ...draft,
    courses,
    active: Math.min(draft.active, courses.length - 1),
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

  function display(item: PrefillIngredient) {
    return {
      name: label(item),
      slug: item.kind === "catalogue" ? item.slug : undefined,
    };
  }

  return display;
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
