export type SceneWash = "a" | "b" | "c";

// IDs are persisted in challenges. Keep them in chooser order with their
// washes, independent of React and the drawings.
const sheet = [
  ["tomato", "a"],
  ["mushroom", "b"],
  ["pear", "c"],
  ["basil", "a"],
  ["pot", "b"],
  ["lemon", "c"],
  ["toast", "b"],
  ["carrot", "c"],
  ["peas", "a"],
  ["egg", "b"],
  ["berry", "c"],
  ["dumpling", "a"],
  ["cherries", "c"],
  ["pancakes", "a"],
  ["avocado", "b"],
  ["kettle", "c"],
  ["croissant", "a"],
  ["broccoli", "b"],
  ["melon", "a"],
  ["bowl", "b"],
  ["garlic", "c"],
  ["taco", "a"],
  ["apple", "b"],
  ["cupcake", "c"],
] as const;

// Array.map preserves positions at runtime but loses the literal tuple type.
function column<
  Rows extends readonly (readonly [string, SceneWash])[],
  Key extends 0 | 1,
>(rows: Rows, key: Key) {
  return rows.map((row) => row[key]) as { [I in keyof Rows]: Rows[I][Key] };
}

export const CHARACTER_IDS = column(sheet, 0);
export const CHARACTER_WASHES = column(sheet, 1);
export type CharacterId = (typeof sheet)[number][0];

const palette = Object.fromEntries(sheet);

export function washFor(id: CharacterId): SceneWash {
  return palette[id];
}
