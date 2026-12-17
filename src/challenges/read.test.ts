import { expect, it, vi } from "vitest";
import { getCatalogue, getChallengeByShareToken } from "../db";
import { readCourses } from "./read";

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
