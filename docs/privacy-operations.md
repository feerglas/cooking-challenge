# Private maintenance

**Hosted activation unverified.** Deploying the app does not provision private logins or activate cleanup. The developer operates the job; the Swiss controller authorizes individual cases and keeps the private register. This guide authorizes no migration, lookup, deletion, deployment or access change. See [outstanding checks](../TODO.md).

## Rehearsal

Run `./check integration` from the project root with [local dependencies](../README.md) ready. Use only disposable PostgreSQL 17, migrations and fictional records. Do not pass hosted credentials or substitute an existing database.

**17 December 2026, local only:** the original exercise passed role separation, excess-access and wrong-host refusal, ambiguous and missing locators, exact resolution, non-interactive refusal, cancellation, rollback on receipt conflict, both cascading relationships and preservation of another challenge and the catalogue. Compressed scheduled ticks, manual and concurrent cleanup preserved active counts. A synthetic four-hour-old window expired without traffic alongside a due receipt; a repeat removed zero windows. Database tests covered the strict two-hour boundary with a fixed transaction clock.

The restore exercise used [PostgreSQL database templates](https://www.postgresql.org/docs/17/sql-createdatabase.html) to make a branch and frozen, non-connectable snapshot. After removal from the source and branch, restoring the older snapshot offline **brought the deleted row back**. Reapplying the case from an independent register left no challenge rows or children and preserved the catalogue. This models [manual reconciliation](privacy-requests.md#recovery-and-requester-communication), not automatic protection on Neon.

## Access boundaries

After approval for **one environment**, apply the [manual migrations](../README.md) through `0002` as owner, Preview first. Run `scripts/privacy-roles.sql` once in that database as owner. This creates disabled roles using SQL, not [Neon administrator defaults](https://neon.com/docs/manage/roles). Stop on existing role names (including inherited branch roles) and reconcile grants before proceeding. Check effective permissions including inherited and PUBLIC privileges. Grant database connection if needed. Set unique passwords privately and enable only approved logins. Keep the owner separate; never run the app, CI seed or maintenance as owner.

- `challenge_runtime`: pooled web and catalogue seed access, including catalogue writes and rate counters; no deletion of challenges or access to private functions. On 17 December the owner chose to share the application identity with each environment's catalogue seed to avoid two more credentials. This accepts broader access than catalogue-only grants, not owner or maintenance access.
- `challenge_resolver`: `public.resolve_privacy_report(text)` — private exact resolution only.
- `challenge_remover`: `public.remove_one_challenge(uuid, uuid, text, timestamptz)` — restricted to the authorized operator.
- `retention_worker`: `public.run_privacy_cleanup()` — no arbitrary cutoff or target.

The [PostgreSQL functions](https://www.postgresql.org/docs/17/sql-createfunction.html#SQL-CREATEFUNCTION-SECURITY) use a fixed search path and revoke public execution. Verify each private role has only its own function, no direct table access, no privileged memberships or role administration. If the current application login is an owner, switching the application and corresponding seed secret together requires a separately approved cutover. Stop if separation cannot be established.

For each database command below, supply `PRIVACY_DATABASE_URL` and `PRIVACY_EXPECTED_HOST` **by name** from an isolated, protected environment for that one role and operation. Never put values in command arguments, app settings, project files or logs. Check both are populated first: the CLI only compares the hostname when the expected host is set. Use the independently verified direct hostname and a direct PostgreSQL URI with the exact login, encoded password, explicit host and database, no query or fragment. The client verifies TLS outside local Compose. No fallback to the application, seed or migration URL. Discard the environment after use.

Use a trusted, unrecorded interactive terminal. The fingerprint helper hides token input, but the operator prompts and outputs are visible. No piping, screen sharing or terminal captures.

## Resolve a verified report

1. The controller independently verifies authority and necessity under the [request procedure](privacy-requests.md). Record an independent case UUID, authorized environment and decision in the restricted register. A locator is **not** proof. Refuse unverified, conflicting or multiple targets. Never search by name, approximate time, IP, content or partial link.
2. If needed, the link holder runs the helper locally, offline, without credentials. Enter only the exact token, preserving case, not the URL or query. Enter alone cancels. Send only the resulting sensitive fingerprint through the private case channel. No developer needs the link.

   ```sh
   docker compose run --rm --no-deps dev node scripts/report-fingerprint.mjs
   ```

3. With **only** the resolver login, enter the approved case UUID and **one** 64-character lowercase hexadecimal fingerprint. Check the host and independent approval before confirming `RESOLVE <case UUID>`. Confirmation is an operator safeguard, not identity verification. The function compares [SHA-256 of the exact UTF-8 token](https://www.postgresql.org/docs/17/functions-binarystring.html) and returns only a unique internal UUID. No public endpoint, stored fingerprint index or browsing of submissions.

   ```sh
   docker compose run --rm --no-deps -e PRIVACY_DATABASE_URL -e PRIVACY_EXPECTED_HOST dev node --import tsx scripts/privacy.ts resolve
   ```

4. On cancellation, error, missing, ambiguous or conflicting evidence, **stop and escalate** to the controller without disclosing whether a record exists. Never try variants. Record a unique mapping only in the restricted register and dispose of the locator promptly. Matching does not authorize removal. If separately approved, hand off that one UUID and case reference to the removal operator.

## Exceptional removal

1. Obtain a **separate** controller decision under the [request procedure](privacy-requests.md) for one verified internal UUID. No batch, automatic expiry, editing, public revocation or lookup by partial text. If the target is uncertain, stop.
2. Switch to the remover login. Enter an independent opaque case UUID, a different internal challenge UUID, `privacy`, `abuse`, `safety` or `retention`, and a future receipt expiry date (UTC midnight, `YYYY-MM-DD`). Check the environment and exact target before typing `REMOVE <target UUID>`. Enter at confirmation cancels. No token or content needed.

   ```sh
   docker compose run --rm --no-deps -e PRIVACY_DATABASE_URL -e PRIVACY_EXPECTED_HOST dev node --import tsx scripts/privacy.ts remove
   ```

3. Only `Removed` confirms a committed deletion. The [foreign keys](https://www.postgresql.org/docs/17/ddl-constraints.html#DDL-CONSTRAINTS-FK) remove the courses and their ingredients. A rejected receipt rolls everything back. If the target is missing or the connection fails, reconcile the original case and receipt before retrying. Never switch targets to work around a failure.
4. Keep only case reference, reason category, removal time and expiry in the receipt. The controller records the shortest justified reconciliation period per case and its deletion date before removal. The next successful cleanup deletes due receipts. If the job is unavailable, escalate and run the approved one-off cleanup. Do not retain receipts indefinitely.
5. Live removal is not erasure from backups. Keep a separate access-controlled mapping only while needed to prevent restoration. Before reopening any restored branch, follow the [recovery procedure](privacy-requests.md#recovery-and-requester-communication). Report residual copies and failed checks to the controller.

## GitHub Actions cleanup

The [workflow](../.github/workflows/privacy-cleanup.yml) requests a one-shot purge at minute 23 each hour UTC on `main`, only for the selected environment. The transaction deletes receipts due at or before now and rate-limit windows **strictly older than two hours** from UTC window start, then updates one success timestamp. Permitted writes also purge old windows, not receipts. No challenge expires automatically.

1. After approval and role verification, create a [GitHub environment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) named `privacy-preview`, restricted to `main`. Set its environment secret `PRIVACY_DATABASE_URL` to the direct worker URI above and its variable `PRIVACY_EXPECTED_HOST` to that branch's exact hostname. Never set the secret globally or reuse the pooled seed secret.
2. Set the **repository variable** `PRIVACY_CLEANUP_TARGET` to `preview`. Use **Actions → Privacy cleanup → Run workflow** on `main`. Rehearse on authorized fictional data only. Verify an automatic run without traffic, actual timing, expiry of an old window and due receipt, active counts and safe repeat. Record redacted results in the [launch list](../TODO.md). A successful job alone does not show which rows expired. Clear the variable to stop future work; let running jobs finish before changing targets.
3. Only after separate Production approval, repeat configuration and verify operation for `privacy-production` with its own role and settings, selecting `production`. **Only one target runs at a time**: address residual Preview data separately. Never insert test records in Production. If a run fails, correct the host, access or availability problem before dispatching again. For an authorized manual fallback use only the isolated worker:

   ```sh
   docker compose run --rm --no-deps -e PRIVACY_DATABASE_URL -e PRIVACY_EXPECTED_HOST dev node --import tsx scripts/privacy.ts purge
   ```

The CLI reports the expired window count, not receipts. Repeating a purge does not reset active counts. On 17 December the owner chose Actions only; monitoring, missed-run checks, alerts and email integration were dropped. Do not provision a monitor or run a second scheduler.

No 48-hour guarantee. [GitHub schedules can be delayed or dropped](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows) and [disabled after public repository inactivity](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows). Check [runner billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) and [Neon compute](https://neon.com/docs/introduction/plans) before activation; each wake-up can consume compute.
