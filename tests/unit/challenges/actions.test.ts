import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createChallengeAction } from "@/challenges/actions";
import { createChallenge } from "@/challenges/create";
import { hashClientIp } from "@/challenges/rate-limit";
import {
  consumeRateLimit,
  createChallengeWithCourses,
  getCatalogue,
} from "@/db";
import { CHARACTER_IDS } from "@/illustrations/roster";
import { ui } from "../../../messages/fr.json";

vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("navigation");
  }),
}));
vi.mock("@/db", () => ({
  getCatalogue: vi.fn(),
  consumeRateLimit: vi.fn(),
  createChallengeWithCourses: vi.fn(),
}));

const idle = { status: "idle" } as const;
const token = "C".repeat(26);
const chosen = { kind: "catalogue", slug: "apple" };
const course = { name: " Pie ", illustration: "auto", ingredients: [chosen] };
const ip = "192.0.2.4";
const request = new Headers({
  host: "bake.example",
  origin: "https://bake.example",
  "x-real-ip": ip,
});
const failure = { status: "error", formError: ui.createFailed };

function form(...courses: unknown[]) {
  const data = new FormData();
  data.set("locale", "fr");
  data.set("payload", JSON.stringify({ courses }));
  return data;
}

beforeEach(() => {
  vi.stubEnv("RATE_LIMIT_SALT", "fixture");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("SITE_URL", "https://bake.example");
  vi.stubEnv("VERCEL_URL", "test.vercel.app");
  vi.mocked(headers).mockResolvedValue(request);
  vi.mocked(getCatalogue).mockResolvedValue({
    categories: [],
    ingredients: [
      {
        slug: "apple",
        categorySlug: "fruits",
        names: { en: "Apple", it: "Mela", fr: "Pomme", de: "Apfel" },
      },
    ],
  });
  vi.mocked(consumeRateLimit).mockResolvedValue({ allowed: true, hits: 1 });
  vi.mocked(createChallengeWithCourses).mockResolvedValue({
    id: "private",
    shareToken: token,
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it.each(["preview", "production", "development"])(
  "redirects only a committed request in %s",
  async (environment) => {
    vi.stubEnv("VERCEL_ENV", environment);
    vi.mocked(headers).mockResolvedValueOnce(new Headers());
    const data = form(course);
    data.set("origin", "https://bake.example");
    expect(await createChallengeAction(idle, data)).toStrictEqual(failure);
    expect(getCatalogue).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
    await expect(createChallengeAction(idle, data)).rejects.toThrow(
      "navigation",
    );
    expect(createChallengeWithCourses).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledWith(`/fr/c/${token}?created=1`);
  },
);

it("checks request, link, salt, payload and course count before database access", async () => {
  const bad = form(course);
  bad.set("payload", "{");
  expect(await createChallenge(idle, bad, request)).toStrictEqual(failure);
  expect(await createChallenge(idle, form(), request)).toStrictEqual({
    status: "error",
    formError: ui.addAtLeastOneCourse,
  });
  expect(
    await createChallenge(idle, form(...Array(11).fill(course)), request),
  ).toStrictEqual({
    status: "error",
    formError: ui.courseLimitNote,
  });
  const missingIp = new Headers(request);
  missingIp.delete("x-real-ip");
  expect(await createChallenge(idle, form(course), missingIp)).toStrictEqual(
    failure,
  );
  vi.stubEnv("SITE_URL", "");
  expect(await createChallenge(idle, form(course), request)).toStrictEqual(
    failure,
  );
  vi.stubEnv("SITE_URL", "https://bake.example");
  vi.stubEnv("RATE_LIMIT_SALT", "");
  expect(await createChallenge(idle, form(course), request)).toStrictEqual(
    failure,
  );
  expect(getCatalogue).not.toHaveBeenCalled();
  expect(consumeRateLimit).not.toHaveBeenCalled();
  expect(createChallengeWithCourses).not.toHaveBeenCalled();
});

it("aligns all field errors and keeps the first form error without spending a slot", async () => {
  const data = form(
    course,
    { name: " ", illustration: "unknown", ingredients: [] },
    { ...course, ingredients: [chosen, { kind: "custom", name: " POMME " }] },
    { ...course, ingredients: Array(6).fill(chosen) },
    { ...course, ingredients: [{ ...chosen, slug: "missing" }] },
  );
  expect(await createChallenge(idle, data, request)).toStrictEqual({
    status: "error",
    formError: ui.illustrationError,
    courseErrors: [
      {},
      {
        nameError: ui.courseNameError,
        ingredientError: ui.courseIngredientError,
      },
      { ingredientError: ui.duplicateIngredient },
      { ingredientError: ui.ingredientLimitNote },
      {},
    ],
  });
  for (const item of [
    { ...chosen, slug: "missing" },
    { kind: "custom", name: " " },
  ]) {
    const invalid = form({ ...course, ingredients: [item] });
    expect(await createChallenge(idle, invalid, request)).toStrictEqual({
      ...failure,
      courseErrors: undefined,
    });
  }
  expect(consumeRateLimit).not.toHaveBeenCalled();
  expect(createChallengeWithCourses).not.toHaveBeenCalled();
});

it("reserves a salted hourly slot and persists a resolved roster, trimmed custom text and stable slugs", async () => {
  const data = form(course, {
    ...course,
    illustration: "bowl",
    ingredients: [{ kind: "custom", name: "  foam " }, chosen],
  });
  data.set("locale", "unsupported");
  const now = new Date("2026-05-15T12:17:01Z");
  expect(await createChallenge(idle, data, request, now)).toStrictEqual({
    status: "success",
    locale: "en",
    shareToken: token,
  });
  expect(consumeRateLimit).toHaveBeenCalledWith({
    ipHash: hashClientIp(ip, "fixture"),
    limit: 10,
    windowStart: new Date("2026-05-15T12:00:00Z"),
    purgeBefore: new Date("2026-05-15T10:17:01Z"),
  });
  expect(consumeRateLimit).toHaveBeenCalledBefore(
    vi.mocked(createChallengeWithCourses),
  );
  const [[write]] = vi.mocked(createChallengeWithCourses).mock.calls;
  expect(write.shareToken).toMatch(/^[A-Z2-7]{26}$/);
  expect(CHARACTER_IDS).toContain(write.courses[0].illustrationId);
  expect(write.courses).toStrictEqual([
    {
      name: " Pie ",
      illustrationId: expect.any(String),
      ingredients: [chosen],
    },
    {
      name: " Pie ",
      illustrationId: "bowl",
      ingredients: [{ kind: "custom", name: "foam" }, chosen],
    },
  ]);
});

it("distinguishes a full window from a failed operation and never leaks storage errors", async () => {
  const submit = () => createChallengeAction(idle, form(course));
  const offline = new Error("database details");
  vi.mocked(getCatalogue).mockRejectedValueOnce(offline);
  expect(await submit()).toStrictEqual(failure);
  vi.mocked(consumeRateLimit)
    .mockRejectedValueOnce(offline)
    .mockResolvedValueOnce({ allowed: false, hits: 10 });
  expect(await submit()).toStrictEqual(failure);
  expect(await submit()).toStrictEqual({
    status: "error",
    formError: ui.rateLimitError,
  });
  expect(createChallengeWithCourses).not.toHaveBeenCalled();
  vi.mocked(createChallengeWithCourses).mockRejectedValueOnce(offline);
  expect(await submit()).toStrictEqual(failure);
  expect(redirect).not.toHaveBeenCalled();
});
