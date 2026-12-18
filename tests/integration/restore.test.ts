import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { expect, test } from "vitest";
import { databaseUrl } from "./database";
import { remove, setupOperators } from "./operators";

const { sql, connection } = setupOperators();

// Keep the fixture on a single owner session so PostgreSQL can use this
// database as a template. The snapshot must remain closed to all connections.
test("reconcile a live branch and a frozen pre-removal restore before reopening access", async () => {
  const id = randomUUID();
  const ref = randomUUID();
  await sql`insert into categories values ('veg','Veg','Veg','Veg','Veg')`;
  await sql`insert into catalogue_ingredients values ('pea','veg','Pea','Pea','Pea','Pea')`;
  await sql`insert into challenges (id,share_token) values (${id},repeat('P',26))`;
  await sql`insert into courses (challenge_id,position,name,illustration_id)
    values (${id},1,'Soup','peas'), (${id},2,'Salad','tomato')`;
  await sql`insert into course_ingredients (course_id,position,catalogue_slug) select id,1,'pea' from courses`;
  await sql`insert into course_ingredients (course_id,position,name) select id,2,'Salt' from courses`;

  const clones: string[] = [];
  async function clone(name: string, template: string, frozen = false) {
    await sql`create database ${sql(name)} template ${sql(template)} allow_connections false`;
    clones.push(name);
    await sql`revoke connect on database ${sql(name)} from public`;
    if (frozen) return;
    await sql`grant connect on database ${sql(name)} to challenge_remover`;
    await sql`alter database ${sql(name)} allow_connections true`;
    const [grants] = await sql`select
      has_database_privilege('retention_worker', ${name}, 'CONNECT') as worker,
      has_database_privilege('challenge_runtime', ${name}, 'CONNECT') as app`;
    expect(grants).toEqual({ worker: false, app: false });
  }

  async function reconcile(name: string) {
    const owner = postgres(new URL(`/${name}`, databaseUrl).href, { max: 1 });
    const operator = new URL(`/${name}`, connection("challenge_remover"));
    try {
      expect(
        await owner`select id from challenges where id = ${id}`,
      ).toHaveLength(1);
      expect(await remove(operator.href, ref, id)).toBe("Removed");
      const [counts] = await owner`select
        (select count(*)::int from challenges) as challenges,
        (select count(*)::int from courses) as courses,
        (select count(*)::int from course_ingredients) as items,
        (select count(*)::int from catalogue_ingredients) as catalogue,
        (select count(*)::int from removal_receipts where case_id = ${ref}) as receipts`;
      expect(counts).toEqual({
        challenges: 0,
        courses: 0,
        items: 0,
        catalogue: 1,
        receipts: 1,
      });
    } finally {
      await owner.end();
    }
  }

  try {
    await clone("fixture_branch", "cooking_challenge");
    await clone("fixture_snapshot", "cooking_challenge", true);
    await reconcile("cooking_challenge");
    await reconcile("fixture_branch");
    await clone("fixture_restore", "fixture_snapshot");
    await reconcile("fixture_restore");
  } finally {
    for (const name of clones.reverse()) await sql`drop database ${sql(name)}`;
  }
}, 60_000);
