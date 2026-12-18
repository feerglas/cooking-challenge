import { expect, it } from "vitest";
import { parseChallengePayload } from "@/challenges/payload";

const chosen = { kind: "catalogue", slug: "apple" };
const custom = { kind: "custom", name: "  dulce de leche " };
const course = {
  name: "  Dessert ",
  illustration: "auto",
  ingredients: [chosen, custom],
};
const decode = (input: unknown) => parseChallengePayload(JSON.stringify(input));

it("keeps submitted order and text but discards unrelated properties at each level", () => {
  const extra = {
    ...course,
    position: 8,
    ingredients: [
      { ...chosen, name: "wrong label" },
      { ...custom, slug: "apple" },
    ],
  };
  expect(
    decode({ courses: [extra, course], shareToken: "ignored" }),
  ).toStrictEqual({
    ok: true,
    value: { courses: [course, course] },
  });
});

it("leaves count, blank name and illustration checks to localized validation", () => {
  const empty = { name: "", illustration: "unknown", ingredients: [] };
  const blank = { ...course, ingredients: [{ kind: "custom", name: " " }] };
  for (const value of [{ courses: [] }, { courses: [empty, blank] }]) {
    expect(decode(value)).toStrictEqual({ ok: true, value });
  }
});

it("requires JSON text containing a courses list", () => {
  for (const raw of [
    null,
    new File([], "payload"),
    "{",
    "null",
    "[]",
    "{}",
    '{"courses":true}',
  ]) {
    expect(parseChallengePayload(raw)).toStrictEqual({ ok: false });
  }
});

it("rejects the whole document if any later course or ingredient is malformed", () => {
  const badItems = [
    null,
    [],
    {},
    { kind: "custom", name: 5 },
    { kind: "custom", slug: "apple" },
    { kind: "catalogue", slug: "" },
    { kind: "catalogue", slug: "\t" },
    { kind: "catalogue", slug: 42 },
    { kind: "anything", name: "custard" },
  ];
  for (const bad of [
    null,
    [],
    { ...course, name: 5 },
    { ...course, illustration: null },
    { ...course, ingredients: undefined },
    { ...course, ingredients: {} },
    ...badItems.map((item) => ({ ...course, ingredients: [chosen, item] })),
  ]) {
    expect(decode({ courses: [course, bad] })).toStrictEqual({ ok: false });
  }
});
