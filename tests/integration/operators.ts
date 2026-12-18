import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, expect } from "vitest";
import { runMaintenance } from "@/db/maintenance";
import { databaseUrl, setupDatabase } from "./database";

const logins = [
  "challenge_remover",
  "challenge_resolver",
  "retention_worker",
  "retention_monitor",
] as const;
type Login = (typeof logins)[number];

export function setupOperators() {
  const sql = setupDatabase();
  const connections = new Map<Login, string>();
  const connection = (name: Login) => {
    const url = connections.get(name);
    if (!url) throw new Error("Operator fixture not initialized");
    return url;
  };
  let provisioned = false;
  beforeAll(async () => {
    await sql.unsafe(await readFile("scripts/privacy-roles.sql", "utf8"));
    provisioned = true;
    // Monitoring is a local diagnostic; deployment grants do not include it.
    await sql`create role retention_monitor nologin`;
    await sql`grant execute on function public.privacy_cleanup_status() to retention_monitor`;
    const roles = await sql`select rolname, rolcanlogin from pg_roles
      where rolname in ('challenge_runtime','challenge_remover','challenge_resolver','retention_worker','retention_monitor')`;
    expect(roles).toHaveLength(5);
    expect(roles.every((role) => !role.rolcanlogin)).toBe(true);
    for (const role of logins) {
      const url = new URL(databaseUrl);
      url.username = role;
      url.password = randomBytes(24).toString("hex");
      const [statement] =
        await sql`select format('alter role %I login password %L', ${role}::text, ${url.password}::text) as ddl`;
      await sql.unsafe(statement.ddl);
      connections.set(role, url.href);
    }
  });
  afterAll(async () => {
    if (!provisioned) return;
    await sql`drop owned by challenge_runtime, challenge_remover, challenge_resolver, retention_worker, retention_monitor`;
    await sql`drop role challenge_runtime, challenge_remover, challenge_resolver, retention_worker, retention_monitor`;
  });
  return { sql, connection };
}

export function answers(...values: string[]) {
  return async () => {
    const value = values.shift();
    if (value === undefined) throw new Error("Unexpected prompt");
    return value;
  };
}

export const expiry = new Date(Date.now() + 2 * 86_400_000)
  .toISOString()
  .slice(0, 10);

export function remove(
  url: string,
  reference: string,
  id: string,
  confirmation = `REMOVE ${id}`,
) {
  return runMaintenance(
    "remove",
    url,
    answers(reference, id, "privacy", expiry, confirmation),
  );
}
