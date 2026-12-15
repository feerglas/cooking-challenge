import { randomInt } from "node:crypto";

import { CHARACTER_IDS, type CharacterId } from "../illustrations/roster";

/** True when an untrusted string names one of the shipped characters. */
export function isShippedCharacterId(value: string): value is CharacterId {
  return (CHARACTER_IDS as readonly string[]).includes(value);
}

/**
 * Picks one concrete character for a course left on Auto (TASK-25
 * AC #10). The choice is made once inside the creation write and then
 * stored; no later code path re-picks or updates it.
 */
export function pickAutoCharacter(): CharacterId {
  return CHARACTER_IDS[randomInt(CHARACTER_IDS.length)];
}
