import { beforeEach, expect, it, vi } from "vitest";
import { readCourses, readPrefill } from "@/challenges/read";
import {
  getCatalogue,
  getChallengeByShareToken,
  type StoredCourse,
} from "@/db";

vi.mock("@/db", () => ({
  getChallengeByShareToken: vi.fn(),
  getCatalogue: vi.fn(),
}));

const token = "abc234".repeat(5);
const apple = { position: 1, catalogueSlug: "apple", name: null };
const custom = { position: 2, catalogueSlug: null, name: "Apfel" };
const courses: StoredCourse[] = [
  {
    position: 1,
    name: "Salad",
    illustrationId: "basil",
    ingredients: [apple, custom],
  },
  { position: 2, name: "Pie", illustrationId: "pear", ingredients: [apple] },
];
const stored = { courses, createdAt: new Date(0), shareToken: token };
const lookup = vi.mocked(getChallengeByShareToken);

beforeEach(() => {
  vi.resetAllMocks();
  lookup.mockResolvedValue(stored);
  vi.mocked(getCatalogue).mockResolvedValue({
    categories: [],
    ingredients: [
      {
        slug: "apple",
        categorySlug: "fruits",
        names: { en: "Apple", de: "Apfel", it: "Mela", fr: "Pomme" },
      },
    ],
  });
});

it("checks the link before any query and skips the catalogue when no courses exist", async () => {
  for (const read of [readCourses, readPrefill]) {
    lookup.mockClear();
    expect(await read("short", "en")).toBeNull();
    expect(lookup).not.toHaveBeenCalled();
    lookup
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...stored, courses: [] });
    expect(await read(token, "en")).toBeNull();
    expect(await read(token, "en")).toBeNull();
    expect(lookup).toHaveBeenCalledWith(token);
    expect(getCatalogue).not.toHaveBeenCalled();
  }
});

it.each([
  ["en", "Apple"],
  ["de", "Apfel"],
  ["fr", "Pomme"],
  ["it", "Mela"],
] as const)(
  "localizes only referenced ingredients in %s even when custom text coincides",
  async (locale, name) => {
    const first = { name: "Salad", illustration: "basil" };
    const second = { name: "Pie", illustration: "pear" };
    const ref = { kind: "catalogue", slug: "apple", name };
    expect(await readPrefill(token, locale)).toStrictEqual([
      { ...first, ingredients: [ref, { kind: "custom", name: "Apfel" }] },
      { ...second, ingredients: [ref] },
    ]);
    expect(await readCourses(token, locale)).toStrictEqual([
      { ...first, index: 1, ingredients: [name, "Apfel"] },
      { ...second, index: 2, ingredients: [name] },
    ]);
  },
);

it("cannot partially copy a challenge with broken references and reports display errors", async () => {
  const cases: [Partial<StoredCourse>, string][] = [
    [{ illustrationId: "auto" }, "Unavailable illustration"],
    [
      { ingredients: [{ ...apple, catalogueSlug: "missing" }] },
      "Unavailable ingredient",
    ],
    [{ ingredients: [{ ...custom, name: null }] }, "Unavailable ingredient"],
  ];
  for (const [change, reason] of cases) {
    lookup.mockResolvedValue({
      ...stored,
      courses: [courses[0], { ...courses[1], ...change }],
    });
    await expect(readPrefill(token, "fr")).resolves.toBeNull();
    await expect(readCourses(token, "fr")).rejects.toThrow(reason);
  }
});

it("displays but never copies an empty course", async () => {
  lookup.mockResolvedValue({
    ...stored,
    courses: [{ ...courses[0], ingredients: [] }],
  });
  expect(await readPrefill(token, "de")).toBeNull();
  expect(await readCourses(token, "de")).toEqual([
    { index: 1, name: "Salad", illustration: "basil", ingredients: [] },
  ]);
});

it("does not turn a database outage into a missing challenge", async () => {
  vi.mocked(getCatalogue).mockRejectedValue(new Error("offline"));
  await expect(readCourses(token, "en")).rejects.toThrow("offline");
  await expect(readPrefill(token, "en")).rejects.toThrow("offline");
});
