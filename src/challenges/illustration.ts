import { randomInt } from "node:crypto";
import { CHARACTER_IDS, type CharacterId } from "../illustrations/roster";

const shipped = new Set<string>(CHARACTER_IDS);

export function isShippedCharacterId(value: string): value is CharacterId {
  return shipped.has(value);
}

/** Resolve Auto once, before passing the course to storage. */
export function pickAutoCharacter(): CharacterId {
  const index = randomInt(CHARACTER_IDS.length);
  return CHARACTER_IDS[index];
}
