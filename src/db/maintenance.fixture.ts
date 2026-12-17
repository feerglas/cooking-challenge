// Only run through scripts/check-privacy.sh, never against a developer or
// hosted database. No role provisioning is part of application startup.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import postgres from "postgres";
import { fingerprint } from "../../scripts/report-fingerprint.mjs";
import { schedule } from "../maintenance/schedule";
import {
  closeDatabase,
  createChallengeWithCourses,
  getCatalogue,
  getChallengeByShareToken,
  insertCatalogueIngredient,
  insertCategory,
  migrateDatabase,
} from "./index";
import { runMaintenance } from "./maintenance";

const base = new URL(process.env.DATABASE_URL!);
assert.equal(base.host, "privacy-test-db:5432");
const db = postgres(base.href, { prepare: false, onnotice: false });

async function login(name: string) {
  const url = new URL(base);
  url.username = name;
  url.password = randomBytes(24).toString("hex");
  // PostgreSQL DDL requires literals. The server quotes the identifier and
  // the ephemeral fixture password; neither comes from command line input.
  const [role] =
    await db`select format('alter role %I login password %L', ${name}::text, ${url.password}::text) as ddl`;
  await db.unsafe(role.ddl);
  return url.href;
}

function cli(
  command: string,
  connection: string,
  expectedHost = base.hostname,
) {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/privacy.ts", command],
    {
      env: {
        NODE_ENV: "test",
        PATH: process.env.PATH,
        PRIVACY_DATABASE_URL: connection,
        PRIVACY_EXPECTED_HOST: expectedHost,
      },
      encoding: "utf8",
      timeout: 10_000,
    },
  );
}

async function verifyRoles() {
  await db.unsafe(await readFile("scripts/privacy-roles.sql", "utf8"));
  const functions = [
    "public.remove_one_challenge(uuid,uuid,text,timestamptz)",
    "public.resolve_privacy_report(text)",
    "public.run_privacy_cleanup()",
  ];
  const roles = [
    "challenge_remover",
    "challenge_resolver",
    "retention_worker",
    "challenge_runtime",
  ];
  for (const [i, role] of roles.entries()) {
    for (const [j, fn] of functions.entries()) {
      const [result] = await db`select has_function_privilege(
        ${role}, ${fn}, 'EXECUTE') as allowed`;
      assert.equal(result.allowed, i === j);
    }
    const [grants] = await db`select
      has_table_privilege(${role}, 'public.challenges', 'SELECT') as browse,
      has_table_privilege(${role}, 'public.challenges', 'DELETE') as erase,
      has_table_privilege(${role}, 'public.removal_receipts', 'SELECT,INSERT,UPDATE,DELETE') as receipts`;
    assert.equal(grants.browse, role === "challenge_runtime");
    assert.equal(grants.erase, false);
    assert.equal(grants.receipts, false);
  }
  console.log("Runtime, worker, resolver and removal grants are isolated.");
}

async function resolveCase(reference: string, token: string, other: string) {
  const resolver = await login("challenge_resolver");
  assert.equal(cli("resolve", resolver).status, 2);
  await assert.rejects(runMaintenance("resolve", resolver), /Interactive/);
  const resolve = (locator: string, confirm = `RESOLVE ${reference}`) => {
    const answers = [reference, locator, confirm];
    return runMaintenance("resolve", resolver, async () => answers.shift()!);
  };
  const locator = fingerprint(token);
  assert.equal(await resolve(locator, ""), "Cancelled");
  assert.equal(await resolve(locator, `RESOLVE ${randomUUID()}`), "Cancelled");
  for (const invalid of [
    token,
    locator.slice(1),
    `${locator},${fingerprint(other)}`,
    fingerprint(token.toLowerCase()),
    fingerprint("C".repeat(26)),
  ]) {
    assert.equal(await resolve(invalid), "Unresolved; escalate");
  }
  return resolve(locator);
}

async function removal() {
  const operator = await login("challenge_remover");
  await db`revoke execute on function public.remove_one_challenge(uuid,uuid,text,timestamptz) from challenge_remover`;
  let prompts = 0;
  const denied = () =>
    runMaintenance("remove", operator, async () => {
      prompts++;
      return "";
    });
  await assert.rejects(denied, /access denied/);
  assert.equal(prompts, 0);
  await db`grant execute on function public.remove_one_challenge(uuid,uuid,text,timestamptz) to challenge_remover`;
  const [permissions] = await db`select
    has_table_privilege('challenge_remover','public.challenges','DELETE') as direct_delete,
    has_table_privilege('challenge_remover','public.challenges','SELECT') as browse`;
  assert.equal(permissions.direct_delete, false);
  assert.equal(permissions.browse, false);
  assert.equal(cli("remove", operator).status, 2); // no TTY
  await assert.rejects(runMaintenance("remove", operator), /Interactive/);

  const names = { en: "Test", de: "Test", fr: "Test", it: "Test" };
  await insertCategory({ slug: "test", names });
  await insertCatalogueIngredient({
    slug: "example",
    categorySlug: "test",
    names,
  });
  const catalogue = await getCatalogue();
  const create = (letter: string) =>
    createChallengeWithCourses({
      shareToken: letter.repeat(26),
      courses: ["A", "B"].map((name) => ({
        name,
        illustrationId: "tomato",
        ingredients: [
          { kind: "catalogue", slug: "example" },
          { kind: "custom", name: "Fictional" },
        ],
      })),
    });
  const target = await create("A");
  const other = await create("B");
  const control = await getChallengeByShareToken(other.shareToken);
  const ref = randomUUID();
  const resolved = await resolveCase(ref, target.shareToken, other.shareToken);
  assert.equal(resolved, target.id);
  console.log(
    "Exact private match, ambiguous evidence, no match and refusal passed.",
  );
  const expiry = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
  function request(id: string, confirm = `REMOVE ${id}`) {
    const answers = [ref, id, "privacy", expiry, confirm];
    return runMaintenance("remove", operator, async () => answers.shift()!);
  }
  await assert.rejects(request(`${target.id},${other.id}`), /Invalid case/);
  assert.equal(await request(target.id, ""), "Cancelled");
  assert.equal(await request(target.id, `REMOVE ${other.id}`), "Cancelled");
  assert.equal(await request(randomUUID()), "Not found");
  assert.ok(await getChallengeByShareToken(target.shareToken));
  assert.equal(await request(resolved), "Removed");
  assert.equal(await request(target.id), "Not found");
  assert.equal(await getChallengeByShareToken(target.shareToken), null);
  // Reusing the case makes the receipt fail AFTER the delete. Cascades must roll back.
  await assert.rejects(request(other.id), { code: "23505" });
  assert.deepEqual(await getChallengeByShareToken(other.shareToken), control);
  assert.deepEqual(await getCatalogue(), catalogue);
  const [counts] =
    await db`select (select count(*)::int from courses) as courses,
    (select count(*)::int from course_ingredients) as ingredients`;
  assert.equal(counts.courses, 2);
  assert.equal(counts.ingredients, 4);
  const receipts = await db`select * from removal_receipts`;
  assert.equal(receipts.length, 1);
  assert.deepEqual(Object.keys(receipts[0]).sort(), [
    "case_id",
    "expires_at",
    "reason",
    "removed_at",
  ]);
  assert.equal(receipts[0].case_id, ref);
  assert.equal(receipts[0].reason, "privacy");
  console.log(
    "Operator permissions, cancellation, exact removal, rollback and minimal receipt passed.",
  );
  return { operator, target: other.id };
}

async function retention() {
  const worker = await login("retention_worker");
  // Local diagnostics only; the hosted setup creates no monitor.
  await db`create role retention_monitor nologin`;
  const monitor = await login("retention_monitor");
  await db`grant execute on function public.privacy_cleanup_status() to retention_monitor`;
  const [permissions] = await db`select
    has_function_privilege('retention_monitor','public.run_privacy_cleanup()','EXECUTE') as can_purge,
    has_function_privilege('retention_worker','public.remove_one_challenge(uuid,uuid,text,timestamptz)','EXECUTE') as can_remove`;
  assert.equal(permissions.can_purge, false);
  assert.equal(permissions.can_remove, false);
  await db`insert into rate_limit_windows (ip_hash,window_start,hits) values
    (repeat('a',64),now()-interval '4 hours',1),(repeat('b',64),now(),7)`;
  await db`insert into removal_receipts values
    (gen_random_uuid(),'privacy',now()-interval '2 days',now()-interval '1 day')`;
  assert.equal(cli("purge", worker, "wrong.invalid").status, 1);
  await db`grant select on public.challenges to retention_worker`;
  assert.equal(cli("purge", worker).status, 1);
  await db`revoke select on public.challenges from retention_worker`;
  const alert = cli("check", monitor);
  assert.equal(alert.status, 1);
  assert.match(
    alert.stderr,
    /missing cleanup heartbeat; stale rate-limit windows; expired case receipts/,
  );
  assert.doesNotMatch(alert.stderr, /[a-f0-9]{64}/);
  const results: string[] = [];
  const stop = new Error("fixture complete");
  await assert.rejects(
    schedule(
      "purge",
      async () => {
        results.push(await runMaintenance("purge", worker));
      },
      async (ms) => {
        assert.equal(ms, 3600000);
        if (results.length === 2) throw stop;
        await delay(10); // compress the interval, not the database clock
      },
    ),
    stop,
  );
  assert.deepEqual(results, [
    "Expired windows removed: 1",
    "Expired windows removed: 0",
  ]);
  assert.equal(cli("check", monitor).status, 0);
  const manual = cli("purge", worker);
  assert.equal(manual.status, 0);
  assert.equal(manual.stdout.trim(), "Expired windows removed: 0");
  const [active] =
    await db`select count(*)::int as n, sum(hits)::int as hits from rate_limit_windows`;
  assert.equal(active.n, 1);
  assert.equal(active.hits, 7);
  const [receipts] = await db`select count(*)::int as n from removal_receipts`;
  assert.equal(receipts.n, 1);
  await db`update cleanup_heartbeat set succeeded_at=now()-interval '2 hours'`;
  assert.match(cli("check", monitor).stderr, /missing cleanup heartbeat/);
  await db`insert into rate_limit_windows (ip_hash,window_start) values (repeat('c',64),now()-interval '5 hours')`;
  const overlap = await Promise.all([
    runMaintenance("purge", worker),
    runMaintenance("purge", worker),
  ]);
  assert.deepEqual(overlap.sort(), [...results].sort());
  assert.equal(cli("check", monitor).status, 0);
  console.log(
    "Scheduled cleanup, missed-run and stale-row alerts, recovery and overlapping runs passed.",
  );
}

// Clone only the disposable cluster. PostgreSQL templates model independent
// branches and a frozen recovery point; this is not a Neon retention test.
async function rehearseRestore({
  operator,
  target,
}: Awaited<ReturnType<typeof removal>>) {
  assert.equal(base.pathname, "/cooking_challenge");
  const admin = postgres(new URL("/postgres", base).href, { max: 1 });
  try {
    await admin`create database fixture_branch template cooking_challenge allow_connections false`;
    await admin`revoke connect on database fixture_branch from public`;
    await admin`grant connect on database fixture_branch to challenge_remover`;
    await admin`alter database fixture_branch allow_connections true`;
    await admin`create database fixture_snapshot template cooking_challenge allow_connections false`;
    await admin`revoke connect on database fixture_snapshot from public`;
    const record = {
      target,
      ref: randomUUID(),
      expiry: new Date(Date.now() + 172800000).toISOString().slice(0, 10),
    };

    async function reconcile(name: string) {
      const url = new URL(`/${name}`, base);
      const isolated = postgres(url.href);
      try {
        const [before] =
          await isolated`select count(*)::int as n from challenges where id=${record.target}`;
        assert.equal(before.n, 1);
        const answers = [
          record.ref,
          record.target,
          "privacy",
          record.expiry,
          `REMOVE ${record.target}`,
        ];
        assert.equal(
          await runMaintenance(
            "remove",
            new URL(url.pathname, operator).href,
            async () => answers.shift()!,
          ),
          "Removed",
        );
        const [after] = await isolated`select
          (select count(*)::int from challenges) as challenges,
          (select count(*)::int from courses) as courses,
          (select count(*)::int from course_ingredients) as ingredients,
          (select count(*)::int from catalogue_ingredients) as catalogue`;
        assert.deepEqual(
          { ...after },
          { challenges: 0, courses: 0, ingredients: 0, catalogue: 1 },
        );
      } finally {
        await isolated.end();
      }
    }
    await reconcile("cooking_challenge");
    await reconcile("fixture_branch");
    // A pre-deletion copy still contains the row. Keep restored data offline
    // and reapply the independent case register before allowing any access.
    await admin`create database fixture_restore template fixture_snapshot allow_connections false`;
    await admin`revoke connect on database fixture_restore from public`;
    await admin`grant connect on database fixture_restore to challenge_remover`;
    await admin`alter database fixture_restore allow_connections true`;
    const [access] = await admin`select has_database_privilege(
      'retention_worker', 'fixture_restore', 'CONNECT') as worker`;
    assert.equal(access.worker, false);
    await reconcile("fixture_restore");
    await admin`drop database fixture_snapshot`;
    console.log(
      "Offline branch, frozen snapshot and restore reconciliation passed.",
    );
  } finally {
    await admin.end();
  }
}

let restoreCase: Awaited<ReturnType<typeof removal>>;
try {
  for (let attempt = 0; ; attempt++) {
    try {
      await db`select 1`;
      break;
    } catch {
      if (attempt >= 30) throw new Error("Disposable PostgreSQL not ready");
      await delay(250);
    }
  }
  const [cluster] = await db`show data_directory`;
  assert.equal(cluster.data_directory, "/tmp/privacy-fixture");
  await migrateDatabase();
  await verifyRoles();
  restoreCase = await removal();
  await retention();
} finally {
  await closeDatabase();
  await db.end();
}
await rehearseRestore(restoreCase);
