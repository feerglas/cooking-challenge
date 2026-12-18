"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createChallenge, type CreateChallengeState } from "./create";

export async function createChallengeAction(
  previous: CreateChallengeState,
  submission: FormData,
): Promise<CreateChallengeState> {
  const request = await headers();
  const result = await createChallenge(previous, submission, request);
  if (result.status === "success") {
    const { locale, shareToken } = result;
    redirect(`/${locale}/c/${shareToken}?created=1`);
  }
  return result;
}
