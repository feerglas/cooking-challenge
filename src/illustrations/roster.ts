/**
 * The shipped character roster (TASK-16): the single source of ids.
 * This module imports no artwork, so the creation write's validation
 * and the Auto pick (DRAFT-9) pull no components; every list - the
 * chooser options, the stories, the registry test - derives from here
 * (decision-3). Ids are permanent: exchanging a character means new
 * artwork under the same id, and an id is never removed, because stored
 * challenges render their stored id for as long as links live.
 *
 * The order is the accepted character sheet's order
 * (docs/design/course-illustrations.html), the six characters doc-6
 * approved first, then the eighteen the Product Owner accepted with the
 * chooser design on 14 December 2026.
 */
export const CHARACTER_IDS = [
  "tomato",
  "mushroom",
  "pear",
  "basil",
  "pot",
  "lemon",
  "toast",
  "carrot",
  "peas",
  "egg",
  "berry",
  "dumpling",
  "cherries",
  "pancakes",
  "avocado",
  "kettle",
  "croissant",
  "broccoli",
  "melon",
  "bowl",
  "garlic",
  "taco",
  "apple",
  "cupcake",
] as const;

export type CharacterId = (typeof CHARACTER_IDS)[number];

/** The scene washes of the accepted design, one per roster position. */
export const CHARACTER_WASHES = [
  "a",
  "b",
  "c",
  "a",
  "b",
  "c",
  "b",
  "c",
  "a",
  "b",
  "c",
  "a",
  "c",
  "a",
  "b",
  "c",
  "a",
  "b",
  "a",
  "b",
  "c",
  "a",
  "b",
  "c",
] as const;

export type SceneWash = "a" | "b" | "c";

/**
 * The wash the accepted design gives a character's position on the
 * sheet and in the chooser. The challenge view assigns washes by the
 * course's position instead (its own accepted rule), so consumers
 * choose which rule applies.
 */
export function washFor(id: CharacterId): SceneWash {
  return CHARACTER_WASHES[CHARACTER_IDS.indexOf(id)];
}
