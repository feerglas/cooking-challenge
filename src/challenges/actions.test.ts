import { afterEach, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { createChallengeAction } from "./actions";
import { createChallenge } from "./create";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("redirect");
  }),
}));
vi.mock("./create", () => ({ createChallenge: vi.fn() }));

const committed = {
  status: "success",
  locale: "de",
  shareToken: "D".repeat(26),
} as const;
const submit = () => createChallengeAction({ status: "idle" }, new FormData());

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it.each(["production", "preview", "development"])(
  "redirects only successful creation in %s",
  async (environment) => {
    vi.stubEnv("VERCEL_ENV", environment);
    vi.stubEnv("VERCEL_URL", "deployment.example");
    vi.stubEnv("SITE_URL", "https://production.example");
    const refusal = { status: "error", formError: "Not saved" } as const;
    vi.mocked(createChallenge)
      .mockResolvedValueOnce(refusal)
      .mockResolvedValueOnce(committed);
    expect(await submit()).toEqual(refusal);
    expect(redirect).not.toHaveBeenCalled();
    await expect(submit()).rejects.toThrow("redirect");
    expect(redirect).toHaveBeenCalledWith(
      `/de/c/${committed.shareToken}?created=1`,
    );
  },
);
