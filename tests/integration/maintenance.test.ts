import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { beforeAll, expect, test, vi } from "vitest";
import {
  createChallengeWithCourses,
  getCatalogue,
  getChallengeByShareToken,
} from "@/db";
import { runMaintenance } from "@/db/maintenance";
import { schedule } from "@/maintenance/schedule";
import { fingerprint } from "../../scripts/report-fingerprint.mjs";
import { addCatalogueFixture } from "./database";
import { answers, expiry, remove, setupOperators } from "./operators";

const { sql, connection } = setupOperators();
beforeAll(addCatalogueFixture);

function cli(job: string, url: string, host = "test-db") {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/privacy.ts", job],
    {
      encoding: "utf8",
      timeout: 10_000,
      env: {
        PATH: process.env.PATH,
        NODE_ENV: "test",
        PRIVACY_DATABASE_URL: url,
        PRIVACY_EXPECTED_HOST: host,
      },
    },
  );
}

function menu(letter: string) {
  return createChallengeWithCourses({
    shareToken: letter.repeat(26),
    courses: ["First", "Second"].map((name) => ({
      name,
      illustrationId: "tomato",
      ingredients: [
        { kind: "custom", name: "Sea salt" },
        { kind: "catalogue", slug: "tomato" },
      ],
    })),
  });
}

test("only the designated role can invoke each operation; no operator can browse or delete data", async () => {
  const routines = {
    challenge_remover:
      "public.remove_one_challenge(uuid,uuid,text,timestamptz)",
    challenge_resolver: "public.resolve_privacy_report(text)",
    retention_worker: "public.run_privacy_cleanup()",
    retention_monitor: "public.privacy_cleanup_status()",
  };
  for (const user of [...Object.keys(routines), "challenge_runtime"]) {
    for (const [owner, routine] of Object.entries(routines)) {
      const [permission] =
        await sql`select has_function_privilege(${user}, ${routine}, 'EXECUTE') as permitted`;
      expect(permission.permitted, `${user}: ${routine}`).toBe(owner === user);
    }
    const runtime = user === "challenge_runtime";
    const grants =
      await sql`select table_name, privilege_type from information_schema.table_privileges
      where grantee = ${user} and table_schema = 'public' order by table_name, privilege_type`;
    const expected: Record<string, string[]> = runtime
      ? {
          catalogue_ingredients: ["INSERT", "SELECT", "UPDATE"],
          categories: ["INSERT", "SELECT", "UPDATE"],
          challenges: ["INSERT", "SELECT"],
          course_ingredients: ["INSERT", "SELECT"],
          courses: ["INSERT", "SELECT"],
          rate_limit_windows: ["DELETE", "INSERT", "SELECT", "UPDATE"],
        }
      : {};
    expect(
      grants.map((row) => `${row.table_name}:${row.privilege_type}`).sort(),
    ).toEqual(
      Object.entries(expected)
        .flatMap(([table, privileges]) =>
          privileges.map((p) => `${table}:${p}`),
        )
        .sort(),
    );
    const [effective] = await sql`select
      has_table_privilege(${user}, 'public.challenges', 'SELECT') as browse,
      has_table_privilege(${user}, 'public.challenges', 'DELETE') as erase,
      has_table_privilege(${user}, 'public.removal_receipts', 'SELECT,INSERT,UPDATE,DELETE') as receipts`;
    expect(effective).toEqual({
      browse: runtime,
      erase: false,
      receipts: false,
    });
  }
});

test("operator commands require a terminal and check grants before asking for case information", async () => {
  for (const [job, role] of [
    ["remove", "challenge_remover"],
    ["resolve", "challenge_resolver"],
  ] as const) {
    expect(cli(job, connection(role)).status).toBe(2);
    await expect(runMaintenance(job, connection(role))).rejects.toThrow(
      /Interactive/,
    );
  }
  const prompt = vi.fn();
  await sql`revoke execute on function public.remove_one_challenge(uuid,uuid,text,timestamptz) from challenge_remover`;
  try {
    await expect(
      runMaintenance("remove", connection("challenge_remover"), prompt),
    ).rejects.toThrow(/access denied/);
    expect(prompt).not.toHaveBeenCalled();
  } finally {
    await sql`grant execute on function public.remove_one_challenge(uuid,uuid,text,timestamptz) to challenge_remover`;
  }
}, 30_000);

test("resolution requires one exact, case-sensitive fingerprint and explicit case approval", async () => {
  const target = await menu("A");
  const other = await menu("B");
  const ref = randomUUID();
  const resolve = (evidence: string, confirmation = `RESOLVE ${ref}`) =>
    runMaintenance(
      "resolve",
      connection("challenge_resolver"),
      answers(ref, evidence, confirmation),
    );
  const exact = fingerprint(target.shareToken);
  expect(await resolve(exact, "")).toBe("Cancelled");
  expect(await resolve(exact, `RESOLVE ${randomUUID()}`)).toBe("Cancelled");
  for (const evidence of [
    target.shareToken,
    exact.slice(1),
    `${exact},${fingerprint(other.shareToken)}`,
    fingerprint(target.shareToken.toLowerCase()),
    fingerprint("C".repeat(26)),
  ]) {
    expect(await resolve(evidence)).toBe("Unresolved; escalate");
  }
  expect(await resolve(exact)).toBe(target.id);
});

test("removal requires a distinct case, one target, a real UTC date and a matching confirmation", async () => {
  const url = connection("challenge_remover");
  const { id, shareToken } = await menu("A");
  const ref = randomUUID();
  await expect(remove(url, ref, `${id},${randomUUID()}`)).rejects.toThrow(
    "Invalid case",
  );
  await expect(remove(url, id.toUpperCase(), id)).rejects.toThrow(
    "Invalid case",
  );
  await expect(
    runMaintenance("remove", url, answers(ref, id, "privacy", "2031-02-29")),
  ).rejects.toThrow("Invalid case");
  expect(await remove(url, ref, id, "")).toBe("Cancelled");
  expect(await remove(url, ref, id, `REMOVE ${randomUUID()}`)).toBe(
    "Cancelled",
  );
  expect(await remove(url, ref, randomUUID())).toBe("Not found");
  expect(await getChallengeByShareToken(shareToken)).not.toBeNull();
  expect(await sql`select * from removal_receipts`).toHaveLength(0);
});

test("only the target cascades; a duplicate receipt rolls back the entire second delete", async () => {
  const url = connection("challenge_remover");
  const target = await menu("A");
  const other = await menu("B");
  const before = await getChallengeByShareToken(other.shareToken);
  const catalogue = await getCatalogue();
  const ref = randomUUID();
  expect(await remove(url, ref, target.id)).toBe("Removed");
  expect(await remove(url, ref, target.id)).toBe("Not found");
  expect(await getChallengeByShareToken(target.shareToken)).toBeNull();
  await expect(remove(url, ref, other.id)).rejects.toMatchObject({
    code: "23505",
  });
  expect(await getChallengeByShareToken(other.shareToken)).toEqual(before);
  expect(await getCatalogue()).toEqual(catalogue);
  expect(await sql`select * from courses`).toHaveLength(2);
  expect(await sql`select * from course_ingredients`).toHaveLength(4);
  const receipts = await sql`select * from removal_receipts`;
  expect(receipts).toHaveLength(1);
  expect({ ...receipts[0] }).toStrictEqual({
    case_id: ref,
    reason: "privacy",
    removed_at: expect.any(Date),
    expires_at: new Date(`${expiry}T00:00:00Z`),
  });
});

test("cleanup uses a strict two-hour window boundary at a fixed transaction time", async () => {
  await sql.begin(async (tx) => {
    await tx`insert into rate_limit_windows (ip_hash, window_start, hits)
      select repeat('a',64), now() - age * interval '1 second', hits
      from (values (7201,1), (7200,2), (7199,3), (0,4)) as sample(age,hits)`;
    for (const count of [1, 0]) {
      const [result] =
        await tx`select public.run_privacy_cleanup()::int as purged`;
      expect(result.purged).toBe(count);
      const rows =
        await tx`select hits from rate_limit_windows order by window_start`;
      expect(rows.map((row) => row.hits)).toEqual([2, 3, 4]);
    }
    const [status] = await tx`select * from public.privacy_cleanup_status()`;
    expect(status).toEqual({
      last_run_seconds: 0,
      oldest_window_seconds: 7200,
      overdue_receipts: false,
    });
  });
});

test("the CLI refuses a mismatched host and a worker with direct table grants", async () => {
  const url = connection("retention_worker");
  expect(cli("purge", url, "wrong.invalid").status).toBe(1);
  await sql`grant select on public.challenges to retention_worker`;
  try {
    expect(cli("purge", url).status).toBe(1);
    await expect(runMaintenance("purge", url)).rejects.toThrow(/access denied/);
  } finally {
    await sql`revoke select on public.challenges from retention_worker`;
  }
  expect(await sql`select * from cleanup_heartbeat`).toHaveLength(0);
}, 30_000);

test("scheduled, manual and overlapping purges recover monitoring without exposing hashes", async () => {
  const worker = connection("retention_worker");
  const monitor = connection("retention_monitor");
  const purge = () => runMaintenance("purge", worker);
  await sql`insert into rate_limit_windows (ip_hash,window_start,hits) values
    (repeat('a',64), now()-interval '4 hours', 1), (repeat('b',64), now(), 7)`;
  const active = randomUUID();
  await sql`insert into removal_receipts (case_id,reason,removed_at,expires_at) values
    (gen_random_uuid(),'privacy',now()-interval '2 days',now()-interval '1 day'),
    (${active},'safety',now(),now()+interval '1 day')`;
  const alert = cli("check", monitor);
  expect(alert.status).toBe(1);
  expect(alert.stderr).toContain(
    "missing cleanup heartbeat; stale rate-limit windows; expired case receipts",
  );
  expect(alert.stderr).not.toMatch(/[a-f0-9]{64}/);

  const runs: string[] = [];
  const stop = new Error("Two cycles complete");
  await expect(
    schedule(
      "purge",
      async () => {
        runs.push(await purge());
      },
      async (ms) => {
        expect(ms).toBe(3_600_000);
        if (runs.length === 2) throw stop;
      },
    ),
  ).rejects.toBe(stop);
  expect(runs).toEqual([
    "Expired windows removed: 1",
    "Expired windows removed: 0",
  ]);
  expect(cli("check", monitor).status).toBe(0);
  const manual = cli("purge", worker);
  expect(manual.status).toBe(0);
  expect(manual.stdout.trim()).toBe("Expired windows removed: 0");
  const counters = await sql`select hits from rate_limit_windows`;
  expect(counters.map((row) => row.hits)).toEqual([7]);
  const receipts = await sql`select case_id from removal_receipts`;
  expect(receipts.map((row) => row.case_id)).toEqual([active]);
  await sql`update cleanup_heartbeat set succeeded_at = now() - interval '2 hours'`;
  expect(cli("check", monitor).stderr).toContain("missing cleanup heartbeat");
  await sql`insert into rate_limit_windows (ip_hash, window_start) values (repeat('c',64), now()-interval '5 hours')`;
  expect((await Promise.all([purge(), purge()])).sort()).toEqual(
    [...runs].sort(),
  );
  expect(cli("check", monitor).status).toBe(0);
}, 60_000);
