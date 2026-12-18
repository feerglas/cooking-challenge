import { expect, it } from "vitest";
import {
  appendCourse,
  courseLimit,
  ingredientLabels,
  removeCourse,
  startDraft,
  submission,
} from "@/app/[locale]/course-draft";

it("selects a neighbour after removal and never reuses a deleted tab's identity", () => {
  const draft = appendCourse(appendCourse(startDraft()));
  expect(draft.active).toBe(2);
  const middle = removeCourse({ ...draft, active: 1 });
  expect(middle.courses[middle.active].id).toBe(2);
  const last = removeCourse(middle);
  expect(last.courses[last.active].id).toBe(0);
  const fresh = removeCourse(last);
  expect(fresh.courses).toEqual([
    { id: 3, name: "", ingredients: [], illustration: "auto" },
  ]);
  expect(fresh.active).toBe(0);
});

it("caps the editor at the server's ten courses", () => {
  let draft = startDraft();
  for (let i = 1; i < courseLimit; i++) draft = appendCourse(draft);
  expect(draft.courses).toHaveLength(10);
  expect(appendCourse(draft)).toBe(draft);
});

it("preserves slug, artwork identity and user text when labels coincide after switching languages", () => {
  const { courses } = startDraft([
    {
      name: "Garden",
      illustration: "toast",
      ingredients: [
        { kind: "catalogue", slug: "tomato", name: "Tomato" },
        { kind: "custom", name: "Tomate" },
      ],
    },
  ]);
  expect(
    courses[0].ingredients.map(ingredientLabels({ Tomate: "tomato" })),
  ).toEqual([
    { name: "Tomate", slug: "tomato" },
    { name: "Tomate", slug: undefined },
  ]);
  expect(submission(courses)).toEqual({
    courses: [
      {
        name: "Garden",
        illustration: "toast",
        ingredients: [
          { kind: "catalogue", slug: "tomato" },
          { kind: "custom", name: "Tomate" },
        ],
      },
    ],
  });
});
