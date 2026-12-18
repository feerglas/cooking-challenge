import postgres from "postgres";

// Operator jobs never import the application's connection or share its pool.
const permissions = {
  check: ["retention_monitor", "public.privacy_cleanup_status()"],
  purge: ["retention_worker", "public.run_privacy_cleanup()"],
  remove: [
    "challenge_remover",
    "public.remove_one_challenge(uuid,uuid,text,timestamptz)",
  ],
  resolve: ["challenge_resolver", "public.resolve_privacy_report(text)"],
} as const;
type Job = keyof typeof permissions;
type Prompt = (question: string) => Promise<string>;
type Status = {
  last_run_seconds: number | null;
  oldest_window_seconds: number | null;
  overdue_receipts: boolean;
};

function connect(url: URL, role: string) {
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    url.username !== role ||
    !url.password ||
    !url.hostname ||
    url.pathname.length < 2 ||
    url.search ||
    url.hash
  ) {
    throw new Error("Dedicated direct connection required");
  }
  const local = ["db", "test-db", "privacy-test-db"].includes(url.hostname);
  return postgres(url.href, {
    max: 1,
    ssl: local ? false : "verify-full",
    connect_timeout: 10,
    connection: { statement_timeout: 30_000 },
    prepare: false,
    onnotice: false,
  });
}

async function authorize(sql: postgres.Sql, role: string, routine: string) {
  const [access] = await sql<{ allowed: boolean }[]>`
    select session_user = ${role} and session_user = current_user
      and has_function_privilege(${routine}, 'EXECUTE')
      and not exists (
        select 1 from (values ('public.challenges'), ('public.removal_receipts'),
          ('public.rate_limit_windows')) as protected(relation)
        where has_table_privilege(relation, 'SELECT,INSERT,UPDATE,DELETE')
      ) as allowed`;
  if (!access.allowed) throw new Error("Maintenance access denied");
}

export function alertsFor(status: Status): string[] {
  const alerts: string[] = [];
  if (status.last_run_seconds === null || status.last_run_seconds > 90 * 60) {
    alerts.push("missing cleanup heartbeat");
  }
  // Two hours of retention plus one cleanup interval and 15 minutes of slack.
  if ((status.oldest_window_seconds ?? 0) > 195 * 60) {
    alerts.push("stale rate-limit windows");
  }
  if (status.overdue_receipts) alerts.push("expired case receipts");
  return alerts;
}

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

async function resolve(sql: postgres.Sql, host: string, ask: Prompt) {
  const caseId = await ask("Independently authorized case UUID: ");
  if (!uuid.test(caseId)) return "Cancelled";
  const fingerprint = await ask("Exact SHA-256 fingerprint only (no link): ");
  if (!/^[0-9a-f]{64}$/.test(fingerprint)) return "Unresolved; escalate";
  const answer = await ask(
    `Verify approval and locator on ${host}. Type RESOLVE followed by the case UUID, or Enter to cancel: `,
  );
  if (answer !== `RESOLVE ${caseId}`) return "Cancelled";

  const [match] = await sql<{ id: string | null }[]>`
    select public.resolve_privacy_report(${fingerprint}) as id`;
  return match.id ?? "Unresolved; escalate";
}

async function remove(sql: postgres.Sql, host: string, ask: Prompt) {
  const caseId = await ask("Approved case UUID: ");
  const id = await ask("Internal challenge UUID only (no link): ");
  const reason = await ask(
    "Verified reason (privacy/abuse/safety/retention): ",
  );
  const expiry = await ask("Receipt expires at UTC midnight on (YYYY-MM-DD): ");
  const midnight = new Date(`${expiry}T00:00:00Z`);
  if (
    !uuid.test(caseId) ||
    !uuid.test(id) ||
    caseId.toLowerCase() === id.toLowerCase() ||
    !["privacy", "abuse", "safety", "retention"].includes(reason) ||
    !Number.isFinite(midnight.getTime()) ||
    midnight.toISOString().slice(0, 10) !== expiry
  ) {
    throw new Error("Invalid case");
  }
  const answer = await ask(
    `Permanently remove this challenge and all courses on ${host}. Type REMOVE followed by the target UUID, or Enter to cancel: `,
  );
  if (answer !== `REMOVE ${id}`) return "Cancelled";

  const [result] = await sql<{ removed: boolean }[]>`
    select public.remove_one_challenge(${id}::uuid, ${caseId}::uuid,
      ${reason}, ${midnight.toISOString()}::timestamptz) as removed`;
  return result.removed ? "Removed" : "Not found";
}

export async function runMaintenance(
  job: Job,
  connection: string,
  ask?: Prompt,
): Promise<string> {
  const [role, routine] = permissions[job];
  const url = new URL(connection);
  const sql = connect(url, role);
  try {
    await authorize(sql, role, routine);
    switch (job) {
      case "purge": {
        const [result] =
          await sql`select public.run_privacy_cleanup() as total`;
        return `Expired windows removed: ${result.total}`;
      }
      case "check": {
        const [status] = await sql<
          Status[]
        >`select * from public.privacy_cleanup_status()`;
        const alerts = alertsFor(status);
        return alerts.length
          ? `ALERT: ${alerts.join("; ")}`
          : "Cleanup healthy";
      }
      case "resolve":
      case "remove":
        if (!ask) throw new Error("Interactive terminal required");
        return job === "resolve"
          ? await resolve(sql, url.hostname, ask)
          : await remove(sql, url.hostname, ask);
    }
  } finally {
    await sql.end({ timeout: 5 });
  }
}
