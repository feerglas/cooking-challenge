import { eq } from "drizzle-orm";
import { db } from "@/db/connection";
import { challenges, courseIngredients, courses } from "@/db/schema";
import { CHARACTER_IDS, type CharacterId } from "@/illustrations/roster";

export type NewCourseIngredient = {
  courseId: string;
  position: number;
} & ({ catalogueSlug: string } | { name: string });

export type NewChallengeIngredient =
  { kind: "catalogue"; slug: string } | { kind: "custom"; name: string };

export type NewChallengeCourse = {
  name: string;
  illustrationId: CharacterId;
  ingredients: NewChallengeIngredient[];
};

export type StoredCourseIngredient = Pick<
  typeof courseIngredients.$inferSelect,
  "position" | "catalogueSlug" | "name"
>;

export type StoredCourse = Pick<
  typeof courses.$inferSelect,
  "position" | "name" | "illustrationId"
> & { ingredients: StoredCourseIngredient[] };

export type StoredChallenge = {
  shareToken: string;
  createdAt: Date;
  courses: StoredCourse[];
};

function checkIllustration(id: CharacterId) {
  if (!CHARACTER_IDS.includes(id)) {
    throw new Error(
      `illustrationId "${id}" is not in the shipped character roster`,
    );
  }
}

async function writeChallenge(
  writer: Pick<typeof db, "insert">,
  shareToken: string,
) {
  const [challenge] = await writer
    .insert(challenges)
    .values({ shareToken })
    .returning({ id: challenges.id, shareToken: challenges.shareToken });
  return challenge;
}

export function insertChallenge({ shareToken }: { shareToken: string }) {
  return writeChallenge(db, shareToken);
}

export async function insertCourse(input: {
  challengeId: string;
  position: number;
  name: string;
  illustrationId: CharacterId;
}) {
  checkIllustration(input.illustrationId);
  const [course] = await db
    .insert(courses)
    .values(input)
    .returning({ id: courses.id });
  return course;
}

export async function insertCourseIngredient(input: NewCourseIngredient) {
  const [ingredient] = await db
    .insert(courseIngredients)
    .values({
      courseId: input.courseId,
      position: input.position,
      catalogueSlug: "catalogueSlug" in input ? input.catalogueSlug : null,
      name: "name" in input ? input.name : null,
    })
    .returning({ id: courseIngredients.id });
  return ingredient;
}

export async function createChallengeWithCourses(input: {
  shareToken: string;
  courses: NewChallengeCourse[];
}) {
  const menu = input.courses;
  if (!menu.length || menu.length > 10) {
    throw new Error("a challenge must have between 1 and 10 courses");
  }
  for (const { illustrationId, ingredients } of menu) {
    checkIllustration(illustrationId);
    if (!ingredients.length || ingredients.length > 5) {
      throw new Error("a course must have between 1 and 5 ingredients");
    }
  }

  return db.transaction(async (tx) => {
    const challenge = await writeChallenge(tx, input.shareToken);
    const saved = await tx
      .insert(courses)
      .values(
        menu.map(({ name, illustrationId }, index) => ({
          challengeId: challenge.id,
          position: index + 1,
          name,
          illustrationId,
        })),
      )
      .returning({ id: courses.id, position: courses.position });

    // RETURNING order is unspecified. The position identifies the input course.
    const rows = saved.flatMap(({ id, position }) =>
      menu[position - 1].ingredients.map((ingredient, index) => ({
        courseId: id,
        position: index + 1,
        catalogueSlug: ingredient.kind === "catalogue" ? ingredient.slug : null,
        name: ingredient.kind === "custom" ? ingredient.name : null,
      })),
    );
    await tx.insert(courseIngredients).values(rows);
    return challenge;
  });
}

// One snapshot, including courses without ingredients, with no internal IDs.
export async function getChallengeByShareToken(
  shareToken: string,
): Promise<StoredChallenge | null> {
  const rows = await db
    .select({
      createdAt: challenges.createdAt,
      course: {
        position: courses.position,
        name: courses.name,
        illustrationId: courses.illustrationId,
      },
      ingredient: {
        position: courseIngredients.position,
        catalogueSlug: courseIngredients.catalogueSlug,
        name: courseIngredients.name,
      },
    })
    .from(challenges)
    .leftJoin(courses, eq(courses.challengeId, challenges.id))
    .leftJoin(courseIngredients, eq(courseIngredients.courseId, courses.id))
    .where(eq(challenges.shareToken, shareToken))
    .orderBy(courses.position, courseIngredients.position);

  if (!rows.length) return null;
  const menu: StoredCourse[] = [];
  let current: StoredCourse | undefined;
  for (const { course, ingredient } of rows) {
    if (!course) continue;
    if (!current || course.position !== current.position) {
      current = { ...course, ingredients: [] };
      menu.push(current);
    }
    if (ingredient) current.ingredients.push(ingredient);
  }
  return { shareToken, createdAt: rows[0].createdAt, courses: menu };
}
