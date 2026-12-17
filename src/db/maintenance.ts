// Private entry points for scripts/privacy.ts. Deliberately not re-exported
// by the application's data-access module. No ambient application connection.
import postgres from "postgres";

const jobs = {
  resolve: {
    login: "challenge_resolver",
    grant: "public.resolve_privacy_report(text)",
  },
  remove: {
    login: "challenge_remover",
    grant: "public.remove_one_challenge(uuid,uuid,text,timestamptz)",
  },
  purge: { login: "retention_worker", grant: "public.run_privacy_cleanup()" },
  check: {
    login: "retention_monitor",
    grant: "public.privacy_cleanup_status()",
  },
} as const;

type Job = keyof typeof jobs;
type Ask = (prompt: string) => Promise<string>;

const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

async function resolveReport(sql: postgres.Sql, ask: Ask, host: string) {
  const reference = await ask("Independently authorized case UUID: ");
  if (!uuid.test(reference)) return "Cancelled";
  const fingerprint = await ask("One exact SHA-256 fingerprint (no link): ");
  if (!/^[a-f0-9]{64}$/.test(fingerprint)) return "Unresolved; escalate";
  const confirmation = await ask(
    `Check controller approval and locator on ${host}. Type RESOLVE followed by the case UUID, or Enter to cancel: `,
  );
  if (confirmation !== `RESOLVE ${reference}`) return "Cancelled";

  const [row] = await sql<{ target: string | null }[]>`
    select public.resolve_privacy_report(${fingerprint}) as target`;
  return row.target ?? "Unresolved; escalate";
}

async function remove(sql: postgres.Sql, ask: Ask, host: string) {
  const reference = await ask("Approved case UUID: ");
  const target = await ask("One internal challenge UUID (not a share link): ");
  const reason = await ask(
    "Verified reason (privacy/abuse/safety/retention): ",
  );
  const expiry = await ask("Receipt expiry, UTC midnight (YYYY-MM-DD): ");
  const date = new Date(`${expiry}T00:00:00Z`);
  if (
    !uuid.test(reference) ||
    !uuid.test(target) ||
    reference.toLowerCase() === target.toLowerCase() ||
    !["privacy", "abuse", "safety", "retention"].includes(reason) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== expiry
  ) {
    throw new Error("Invalid case");
  }
  const confirmation = await ask(
    `Permanently remove one challenge and its courses on ${host}. Type REMOVE followed by the target UUID, or Enter to cancel: `,
  );
  if (confirmation !== `REMOVE ${target}`) return "Cancelled";

  const [row] = await sql<{ removed: boolean }[]>`
    select public.remove_one_challenge(${target}::uuid, ${reference}::uuid,
      ${reason}, ${date.toISOString()}::timestamptz) as removed`;
  return row.removed ? "Removed" : "Not found";
}

type Status = {
  last_run_seconds: number | null;
  oldest_window_seconds: number | null;
  overdue_receipts: boolean;
};

export function alertsFor(status: Status): string[] {
  const alerts: string[] = [];
  if (status.last_run_seconds === null || status.last_run_seconds > 90 * 60)
    alerts.push("missing cleanup heartbeat");
  // Two hours eligible age + one hourly period + 15 minutes of tolerance.
  if ((status.oldest_window_seconds ?? 0) > 195 * 60)
    alerts.push("stale rate-limit windows");
  if (status.overdue_receipts) alerts.push("expired case receipts");
  return alerts;
}

export async function runMaintenance(job: Job, connection: string, ask?: Ask) {
  const { login, grant } = jobs[job];
  const url = new URL(connection);
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    url.username !== login ||
    !url.password ||
    url.pathname.length <= 1 ||
    url.search ||
    url.hash
  )
    throw new Error("Dedicated direct connection required");

  const sql = postgres(connection, {
    max: 1,
    prepare: false,
    onnotice: false,
    connect_timeout: 10,
    ssl: ["db", "privacy-test-db"].includes(url.hostname)
      ? false
      : "verify-full",
    connection: { statement_timeout: 30_000 },
  });
  try {
    const [auth] = await sql<{ authorized: boolean }[]>`
      select session_user = ${login} and current_user = session_user
        and not has_table_privilege('public.challenges', 'SELECT,INSERT,UPDATE,DELETE')
        and not has_table_privilege('public.removal_receipts', 'SELECT,INSERT,UPDATE,DELETE')
        and not has_table_privilege('public.rate_limit_windows', 'SELECT,INSERT,UPDATE,DELETE')
        and has_function_privilege(${grant}, 'EXECUTE') as authorized`;
    if (!auth.authorized) throw new Error("Maintenance access denied");
    if (job === "remove" || job === "resolve") {
      if (!ask) throw new Error("Interactive terminal required");
      if (job === "resolve") return await resolveReport(sql, ask, url.hostname);
      return await remove(sql, ask, url.hostname);
    }
    if (job === "purge") {
      const [row] = await sql`select public.run_privacy_cleanup() as purged`;
      return `Expired windows removed: ${row.purged}`;
    }
    const [status] = await sql<
      Status[]
    >`select * from public.privacy_cleanup_status()`;
    const alerts = alertsFor(status);
    return alerts.length ? `ALERT: ${alerts.join("; ")}` : "Cleanup healthy";
  } finally {
    await sql.end({ timeout: 5 });
  }
}
