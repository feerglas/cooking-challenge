import { expect, it, vi } from "vitest";
import { getCatalogue, getChallengeByShareToken } from "../db";
import { readCourses, readPrefill } from "./read";

vi.mock("../db", () => ({
  getCatalogue: vi.fn(),
  getChallengeByShareToken: vi.fn(),
}));

const token = "B".repeat(26);

it("returns no display data for malformed and unavailable links", async () => {
  expect(await readCourses("123", "en")).toBeNull();
  expect(getChallengeByShareToken).not.toHaveBeenCalled();
  vi.mocked(getChallengeByShareToken).mockResolvedValueOnce(null);
  expect(await readCourses(token, "en")).toBeNull();
  expect(getCatalogue).not.toHaveBeenCalled();
});

it("keeps stored order, character and custom text when labels coincide", async () => {
  vi.mocked(getChallengeByShareToken).mockResolvedValue({
    shareToken: token,
    createdAt: new Date(),
    courses: [
      {
        name: "Garden starter",
        position: 1,
        illustrationId: "pear",
        ingredients: [
          { position: 1, catalogueSlug: "tomato", name: null },
          { position: 2, catalogueSlug: null, name: "Tomate" },
        ],
      },
    ],
  });
  vi.mocked(getCatalogue).mockResolvedValue({
    categories: [],
    ingredients: [
      {
        slug: "tomato",
        categorySlug: "vegetables",
        names: { en: "Tomato", fr: "Tomate", it: "Pomodoro", de: "Tomate" },
      },
    ],
  });
  const course = { name: "Garden starter", index: 1, illustration: "pear" };
  expect(await readCourses(token, "de")).toEqual([
    { ...course, ingredients: ["Tomate", "Tomate"] },
  ]);
  expect(await readCourses(token, "en")).toEqual([
    { ...course, ingredients: ["Tomato", "Tomate"] },
  ]);
});

const stored = {
  shareToken: token,
  createdAt: new Date(),
  courses: [
    {
      name: "Garden starter",
      position: 1,
      illustrationId: "pear",
      ingredients: [
        { position: 1, catalogueSlug: "tomato", name: null },
        { position: 2, catalogueSlug: null, name: "smoked salt" },
      ],
    },
    {
      name: "Second",
      position: 2,
      illustrationId: "toast",
      ingredients: [{ position: 1, catalogueSlug: "tomato", name: null }],
    },
  ],
};

it("returns no prefill for a malformed or unknown token", async () => {
  vi.mocked(getChallengeByShareToken).mockClear();
  expect(await readPrefill("123", "en")).toBeNull();
  expect(getChallengeByShareToken).not.toHaveBeenCalled();
  vi.mocked(getChallengeByShareToken).mockResolvedValueOnce(null);
  expect(await readPrefill(token, "en")).toBeNull();
});

it("prefills names, order, catalogue and custom ingredients, and the stored illustration", async () => {
  vi.mocked(getChallengeByShareToken).mockResolvedValue(stored);
  vi.mocked(getCatalogue).mockResolvedValue({
    categories: [],
    ingredients: [
      {
        slug: "tomato",
        categorySlug: "vegetables",
        names: { en: "Tomato", fr: "Tomate", it: "Pomodoro", de: "Tomate" },
      },
    ],
  });
  expect(await readPrefill(token, "en")).toEqual([
    {
      name: "Garden starter",
      illustration: "pear",
      ingredients: [
        { kind: "catalogue", slug: "tomato", name: "Tomato" },
        { kind: "custom", name: "smoked salt" },
      ],
    },
    {
      name: "Second",
      illustration: "toast",
      ingredients: [{ kind: "catalogue", slug: "tomato", name: "Tomato" }],
    },
  ]);
  expect(await readPrefill(token, "de")).toEqual([
    {
      name: "Garden starter",
      illustration: "pear",
      ingredients: [
        { kind: "catalogue", slug: "tomato", name: "Tomate" },
        { kind: "custom", name: "smoked salt" },
      ],
    },
    {
      name: "Second",
      illustration: "toast",
      ingredients: [{ kind: "catalogue", slug: "tomato", name: "Tomate" }],
    },
  ]);
});

it("returns no prefill when an illustration or catalogue label is unavailable", async () => {
  vi.mocked(getCatalogue).mockResolvedValue({
    categories: [],
    ingredients: [],
  });
  vi.mocked(getChallengeByShareToken).mockResolvedValue({
    ...stored,
    courses: [
      {
        ...stored.courses[0],
        illustrationId: "not-a-character",
      },
    ],
  });
  expect(await readPrefill(token, "en")).toBeNull();
  vi.mocked(getChallengeByShareToken).mockResolvedValue({
    ...stored,
    courses: [stored.courses[0]],
  });
  expect(await readPrefill(token, "en")).toBeNull();
});
