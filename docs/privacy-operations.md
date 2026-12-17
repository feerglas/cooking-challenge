# Private maintenance

**Local rehearsal only.** TASK-37, TASK-38 and TASK-40 do not authorize hosted migrations, account provisioning, purchases, real deletions or release. F3 remains open. The developer maintains the jobs. The Swiss controller authorizes individual cases and owns incident escalation and the private case register.

## Rehearsal

From the project root run `sh scripts/check-privacy.sh` with the dev image available. The script creates a separate PostgreSQL 17 container with a temporary data directory, applies the migrations, uses disposable logins and fictional cases, then stops that container. It does not use hosted URLs. A name collision stops the exercise; do not reuse an existing database.

The exercise checks denial before authorization, cancellation, an unknown or repeated target, receipt failure after deletion, both cascading relationships, and preservation of another challenge and the catalogue. It then checks a missing heartbeat, overdue receipts and stale windows, runs two scheduled ticks with a compressed interval, simulates a missed run, and verifies concurrent recovery. The ordinary database tests cover the exact two-hour cutoff using a fixed transaction clock.

Finally it uses [PostgreSQL database templates](https://www.postgresql.org/docs/17/sql-createdatabase.html) to make an independent branch and a frozen, non-connectable snapshot of fictional records. After removing the remaining challenge from the source and branch, the exercise restores the older snapshot offline. The test must find the deleted row in the restored copy, reapply the case from an independent in-memory register and verify that no challenge rows or children remain while the catalogue survives. This models the controller's manual reconciliation; it is not automatic protection on Neon.

## Access boundaries

After separate approval, use the project's manual migration sequence before enabling any command. Provision three distinct non-owner, non-superuser logins with no shared credentials, role administration or table privileges. Allow only connection to the intended database, schema usage and execution of the indicated function:

- `challenge_remover`: `public.remove_one_challenge(uuid, uuid, text, timestamptz)` — restricted to the authorized operator.
- `retention_worker`: `public.run_privacy_cleanup()` — no arbitrary cutoff or target.
- `retention_monitor`: `public.privacy_cleanup_status()` — aggregate ages and an overdue flag only.

The migration grants none of these logins automatically. The [PostgreSQL functions](https://www.postgresql.org/docs/17/sql-createfunction.html#SQL-CREATEFUNCTION-SECURITY) use a fixed search path and revoke public execution. Keep their owner and migration credentials separate from runtime identities. Before hosted use, verify effective permissions for every role, including that the app cannot execute the functions or directly delete challenges. A database owner can bypass ordinary grants. Stop if runtime separation cannot be established.

Each process gets its own `PRIVACY_DATABASE_URL` from a protected runtime secret, never a command argument, the app, a checked-in file or a ticket. Use a direct PostgreSQL URI with the appropriate login, encoded password, explicit host and database, no query or fragment. The client verifies TLS outside local Compose. Never fall back to the application or migration URL. Run the following commands inside the pinned dev environment or separately approved equivalent.

## Exceptional removal

1. Verify the request, authority, target and necessity under the [privacy procedure](privacy-requests.md) (TASK-40). Possessing a link is not proof of identity. No batch, automatic expiry, editing, public revocation or lookup by partial text. If the target cannot be established by an authorized controller, stop. Do not forward a raw share link to the developer.
2. In a private interactive terminal without recording, run `node --import tsx scripts/privacy.ts remove`. Enter an independent opaque case UUID, one verified internal challenge UUID, `privacy`, `abuse`, `safety` or `retention`, and a future receipt expiry date (UTC midnight, `YYYY-MM-DD`). Check the environment and exact target before confirming. Enter cancels. No token or challenge content is needed.
3. Only `Removed` confirms a committed deletion. The [foreign keys](https://www.postgresql.org/docs/17/ddl-constraints.html#DDL-CONSTRAINTS-FK) remove the courses and their ingredients. A rejected receipt rolls everything back. If the target is missing or the connection fails, reconcile the original case and receipt before retrying. Never switch targets to work around a failure.
4. Keep only case reference, reason category, removal time and expiry in the receipt. The controller records the shortest justified reconciliation period per case and its deletion date before removal. The next successful cleanup deletes due receipts. If the job is unavailable, escalate and run the approved one-off cleanup. Do not retain receipts indefinitely.
5. Live removal is not erasure from backups. Keep a separate access-controlled minimum reconciliation record only while needed to prevent restoration. Before reopening any restored branch, hold access, reconcile removals and expired data against that register, verify absence, and document remaining provider copies and dates. Escalate unresolved copies or failed recovery to the controller. TASK-35 and TASK-40 own provider evidence and requester communication.

## Independent cleanup and monitoring

Deploy separately supervised processes only after approval. Use different credentials and independent failure reporting; a stopped worker cannot report its own absence.

- `node --import tsx scripts/privacy.ts purge --schedule` runs immediately, then one hour after each successful run. The usual write-time purge stays in place. A database transaction deletes windows **strictly older than two hours** from UTC window start, expires due receipts and updates a single success timestamp.
- `node --import tsx scripts/privacy.ts check --schedule` checks immediately, then every 15 minutes. Alert on a missing heartbeat or one older than 90 minutes, a window older than 195 minutes, or a receipt overdue by more than 75 minutes. No IPs, hashes, links or case IDs are emitted. An alert or failed run writes to stderr and exits nonzero. Route failures and either process stopping to the controller via an independent supervisor. Verify actual delivery before relying on it.
- On alert, the developer checks service availability, permissions and the last successful run. After resolving the cause, run `purge` then `check` without `--schedule` using their separate logins. Require `Cleanup healthy`, restart supervision and confirm the next heartbeat. Record dates and aggregate outcomes only. Escalate immediately if recovery fails, the monitor is down or data may exceed the proposed limit.

The normal target is eligibility after two hours and removal on the next successful run. In isolation a synthetic four-hour-old window was removed with no new creation; the active counter remained and the next tick removed zero rows. This is not a measured hosting guarantee. The proposed 48-hour ceiling remains unverified. [Vercel Hobby legacy cron](https://vercel.com/docs/cron-jobs/usage-and-pricing) is daily with hour-level precision and [does not retry failures](https://vercel.com/docs/cron-jobs/manage-cron-jobs). A missed run can exceed 48 hours. An existing supervised host could run these processes without a new subscription, but availability, cost, account isolation, external alert delivery and production timing still require confirmation. DRAFT-30 must verify deployment before any public retention claim.
