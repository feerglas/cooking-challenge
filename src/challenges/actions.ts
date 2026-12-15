"use server";

import { headers } from "next/headers";

import { createChallenge, type CreateChallengeState } from "./create";

/**
 * The creation server action (TASK-25, with TASK-28's origin check and
 * rate limiter in ./create). It reads the request headers itself and
 * passes them to the internal implementation; only the two serialized
 * action arguments are client-controlled.
 */
export async function createChallengeAction(
  _previousState: CreateChallengeState,
  formData: FormData,
): Promise<CreateChallengeState> {
  return createChallenge(_previousState, formData, await headers());
}
