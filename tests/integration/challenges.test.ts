import { beforeAll, describe, expect, test } from "vitest";
import {
  createChallengeWithCourses,
  getChallengeByShareToken,
  insertChallenge,
  insertCourse,
  insertCourseIngredient,
  migrateDatabase,
  type NewChallengeCourse,
  type NewCourseIngredient,
} from "@/db";
import type { CharacterId } from "@/illustrations/roster";
import { addCatalogueFixture, setupDatabase } from "./database";

const sql = setupDatabase();
beforeAll(addCatalogueFixture);
const shareToken = "Ab".repeat(12) + "27";
const read = () => getChallengeByShareToken(shareToken);

function course(
  challengeId: string,
  position: number,
  illustrationId: CharacterId = "croissant",
) {
  return insertCourse({
    challengeId,
    position,
    name: `Dish ${position}`,
    illustrationId,
  });
}

async function firstCourse() {
  const challenge = await insertChallenge({ shareToken });
  return course(challenge.id, 1);
}

describe("share addresses", () => {
  test("an exact base32 token still resolves after reapplying migrations", async () => {
    expect(await read()).toBeNull();
    const created = await insertChallenge({ shareToken });
    expect(created.shareToken).toHaveLength(26);
    await migrateDatabase();
    expect(await read()).toEqual({
      shareToken,
      createdAt: expect.any(Date),
      courses: [],
    });
    expect(await getChallengeByShareToken(shareToken.toLowerCase())).toBeNull();
    await expect(insertChallenge({ shareToken })).rejects.toMatchObject({
      cause: { code: "23505", constraint_name: "challenges_share_token_key" },
    });
  });

  test.each([shareToken.slice(1), "0189" + shareToken.slice(4)])(
    "rejects invalid token %s",
    async (token) => {
      await expect(
        insertChallenge({ shareToken: token }),
      ).rejects.toMatchObject({
        cause: {
          code: "23514",
          constraint_name: "challenges_share_token_base32",
        },
      });
    },
  );
});

describe("bounded positions", () => {
  test("the triggers reject further rows after both last slots are filled", async () => {
    const { id } = await insertChallenge({ shareToken });
    for (let i = 1; i <= 10; i++) {
      const saved = await course(id, i);
      if (i === 10) {
        const add = (position: number) =>
          insertCourseIngredient({
            courseId: saved.id,
            position,
            name: "Salt",
          });
        for (let j = 1; j <= 5; j++) await add(j);
        await expect(add(6)).rejects.toMatchObject({
          cause: {
            code: "23514",
            message: expect.stringContaining("at most 5 ingredients"),
          },
        });
      }
    }
    await expect(course(id, 11)).rejects.toMatchObject({
      cause: {
        code: "23514",
        message: expect.stringContaining("at most 10 courses"),
      },
    });
    const menu = await read();
    expect(menu?.courses).toHaveLength(10);
    expect(menu?.courses[9].ingredients).toHaveLength(5);
  });

  test("racing writers can fill only the ten course and five ingredient positions", async () => {
    const { id } = await insertChallenge({ shareToken });
    const attempts = await Promise.allSettled(
      Array.from({ length: 11 }, (_, i) => course(id, i + 1)),
    );
    expect(
      attempts.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(10);
    const first = attempts[0];
    if (first.status === "rejected") throw first.reason;
    const items = await Promise.allSettled(
      Array.from({ length: 8 }, (_, i) =>
        insertCourseIngredient({
          courseId: first.value.id,
          name: `Item ${i}`,
          position: i + 1,
        }),
      ),
    );
    expect(
      items.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(5);
    const stored = await read();
    expect(stored?.courses.map((row) => row.position)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(stored?.courses[0].ingredients.map((row) => row.position)).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  test("an occupied or zero position cannot be used even below capacity", async () => {
    const { id } = await insertChallenge({ shareToken });
    const { id: courseId } = await course(id, 1);
    const add = (position: number) =>
      insertCourseIngredient({ courseId, position, name: "Salt" });
    await add(1);
    for (const [position, code] of [
      [0, "23514"],
      [1, "23505"],
    ] as const) {
      await expect(course(id, position)).rejects.toMatchObject({
        cause: { code },
      });
      await expect(add(position)).rejects.toMatchObject({ cause: { code } });
    }
  });
});

test("only one ingredient source is legal and a catalogue source must exist", async () => {
  const { id: courseId } = await firstCourse();
  for (const source of [{}, { name: "Red", catalogueSlug: "tomato" }]) {
    const malformed = {
      courseId,
      position: 1,
      ...source,
    } as NewCourseIngredient;
    await expect(insertCourseIngredient(malformed)).rejects.toMatchObject({
      cause: { constraint_name: "course_ingredients_one_source" },
    });
  }
  await expect(
    insertCourseIngredient({ courseId, position: 1, catalogueSlug: "absent" }),
  ).rejects.toMatchObject({ cause: { code: "23503" } });
});

test("ordered public projection allows repeated references and excludes row identifiers", async () => {
  const { id } = await insertChallenge({ shareToken });
  await expect(course(id, 1, "unknown" as CharacterId)).rejects.toThrow(
    /not in the shipped character roster/,
  );
  const second = await course(id, 2, "mushroom");
  const first = await course(id, 1);
  await insertCourseIngredient({
    courseId: first.id,
    position: 2,
    name: "Herbs",
  });
  for (const { id: courseId } of [second, first]) {
    await insertCourseIngredient({
      courseId,
      position: 1,
      catalogueSlug: "tomato",
    });
  }
  const tomato = { position: 1, catalogueSlug: "tomato", name: null };
  expect(await read()).toEqual({
    shareToken,
    createdAt: expect.any(Date),
    courses: [
      {
        position: 1,
        illustrationId: "croissant",
        name: "Dish 1",
        ingredients: [
          tomato,
          { position: 2, catalogueSlug: null, name: "Herbs" },
        ],
      },
      {
        position: 2,
        illustrationId: "mushroom",
        name: "Dish 2",
        ingredients: [tomato],
      },
    ],
  });
});

describe("whole-menu writes", () => {
  const valid: NewChallengeCourse = {
    illustrationId: "tomato",
    name: "Starter",
    ingredients: [{ kind: "custom", name: "Salt" }],
  };
  const write = (courses: NewChallengeCourse[]) =>
    createChallengeWithCourses({ shareToken, courses });

  test("checks both bounds and the character roster at the data boundary", async () => {
    for (const count of [0, 11]) {
      await expect(write(Array(count).fill(valid))).rejects.toThrow(
        /1 and 10 courses/,
      );
    }
    for (const count of [0, 6]) {
      await expect(
        write([
          { ...valid, ingredients: Array(count).fill(valid.ingredients[0]) },
        ]),
      ).rejects.toThrow(/1 and 5 ingredients/);
    }
    await expect(
      write([{ ...valid, illustrationId: "auto" as CharacterId }]),
    ).rejects.toThrow(/roster/);
    expect(await read()).toBeNull();
  });

  test("one late foreign key failure rolls back the entire menu", async () => {
    await expect(
      write([
        valid,
        { ...valid, ingredients: [{ kind: "catalogue", slug: "missing" }] },
      ]),
    ).rejects.toMatchObject({ cause: { code: "23503" } });
    expect(await read()).toBeNull();
    expect(await sql`select * from courses`).toHaveLength(0);
    expect(await sql`select * from course_ingredients`).toHaveLength(0);
  });
});
