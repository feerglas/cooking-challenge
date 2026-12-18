import { expect, type APIRequestContext } from "@playwright/test";
import postgres from "postgres";
import { generateShareToken } from "@/challenges/token";
import { databaseURL } from "./environment";
import { protectedGet } from "./shared-challenge";

// Prove that the link really worked before exercising the removal routine.
// The operator role exists only within this disposable database transaction.
export async function removeSample(request: APIRequestContext) {
  const url = databaseURL();
  const { createChallengeWithCourses } = await import("@/db");
  const { id, shareToken } = await createChallengeWithCourses({
    shareToken: generateShareToken(),
    courses: [
      {
        name: "Retired recipe",
        illustrationId: "lemon",
        ingredients: [{ kind: "custom", name: "Lemon zest" }],
      },
    ],
  });
  const path = `/en/c/${shareToken}`;
  await protectedGet(request, path, 200);
  const sql = postgres(url, { max: 1, prepare: false });
  try {
    await sql.begin(async (tx) => {
      await tx`create role challenge_remover nologin`;
      await tx`grant execute on function public.remove_one_challenge(uuid, uuid, text, timestamptz) to challenge_remover`;
      await tx`set local session authorization challenge_remover`;
      const [result] = await tx`select public.remove_one_challenge(
        ${id}::uuid, gen_random_uuid(), 'privacy', now() + interval '1 day'
      ) as removed`;
      expect(result.removed).toBe(true);
      await tx`reset session authorization`;
      await tx`revoke execute on function public.remove_one_challenge(uuid, uuid, text, timestamptz) from challenge_remover`;
      await tx`drop role challenge_remover`;
    });
  } finally {
    await sql.end();
  }
  await protectedGet(request, path, 404);
  return shareToken;
}
