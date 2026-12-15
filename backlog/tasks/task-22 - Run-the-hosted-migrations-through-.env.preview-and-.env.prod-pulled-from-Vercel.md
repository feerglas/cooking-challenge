---
id: TASK-22
title: >-
  Run the hosted migrations through .env.preview and .env.prod, pulled from
  Vercel
status: Done
assignee:
  - '@developer'
created_date: '2026-12-15T07:39:56Z'
updated_date: '2026-12-15T08:51:29Z'
labels:
  - database
dependencies:
  - TASK-19
documentation:
  - decision-1
  - decision-2
type: enhancement
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pre-release migration step decision-1 defines — apply the committed migrations to Neon's preview branch first, then main, never during a Vercel build, never concurrently — today means pointing DIRECT_URL at a branch by hand and running `npm run db:migrate`. On 15 December 2026 the Product Owner rejected that shape: they will not run such commands themselves. Instead they will create two git-ignored files at the repository root, `.env.preview` and `.env.prod`, each carrying all four hosted variables (DATABASE_URL, DIRECT_URL, SITE_URL and RATE_LIMIT_SALT) for its environment, so those files become the hosted reference beside `.env.local`, the local one.

This ticket turns each branch's migration into one command that reads its file: `npm run db:migrate:preview` and `npm run db:migrate:prod`. Both are environment-agnostic, like every other routed npm script: from the repository root they start the one-off dev container (decision-2), and from an agent session they run inside it once the Neon host is allowed in the sandbox network policy — the deliberate escape hatch decision-1 already records. The order stays law: preview first, then prod, never during a Vercel build, never concurrently. Each migrate command takes DIRECT_URL from its file alone: a file that exists without DIRECT_URL refuses before anything runs, and the ambient local DIRECT_URL the dev container carries is never a fallback — a partial file must not quietly migrate the local database while the operator believes they touched preview.

Reading the four variables out of dashboards by hand is not wanted either — the Product Owner asked for the pull on 15 December 2026. The Vercel CLI joins the pinned toolchain as a devDependency under the settle window, runnable through the dev container like everything else. After a one-time `vercel login` and a one-time `vercel link` — whose `.vercel/repo.json` — the repository link the CLI writes, naming the one project — carries only project identity and is committed, so a fresh clone keeps the pull path — `npm run env:pull:preview` and `npm run env:pull:prod` write the two files straight from the linked project's variables: the Neon integration's DATABASE_URL and DIRECT_URL, TASK-18's hand-set SITE_URL and RATE_LIMIT_SALT. A variable marked Sensitive in the dashboard is never returned by a pull — Secret values are write-only in Vercel, so the CLI keeps what the file already holds or writes a placeholder — and the README says how the Product Owner checks each file carries all four real values and completes any placeholder by hand. The one-time login must survive one-off containers, so the CLI's auth state is kept on a named volume, like the Playwright browser cache before it.

The Product Owner's part, stated here because no agent can do it: the one-time browser login to Vercel, the one-time link of this repository to the Vercel project, and — when the in-session path is used — allowing the Neon host and vercel.com in the sandbox network policy. Writing the two files is then one pull command each, from the repository root or inside a session; hand-copying from the Neon branch pages remains the fallback. Nothing secret is committed: `.env.example` stays the local template, the two hosted files are git-ignored, and the new migrate commands refuse with a message naming the missing file instead of silently doing nothing.

Out of scope: schema changes, the seed and the catalogue content, the pages that will query these tables, CI automation — a pipeline that migrates is not this ticket, and nothing migrates during a Vercel build either way — and the Vercel projects' configuration (TASK-17): this ticket reads their variables, it does not change them.

Order: after TASK-19, whose committed migrations these commands apply.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 npm run db:migrate:preview applies the committed migrations using DIRECT_URL from .env.preview, and npm run db:migrate:prod using DIRECT_URL from .env.prod; each takes DIRECT_URL from its file alone and refuses when the file exists without it, never falling back to the ambient local value
- [x] #2 Both migrate commands route through scripts/dev-tasks.sh into the dev container like npm run db:migrate, and each refuses with a message naming its missing env file before any migration runs
- [x] #3 The migrate commands are environment-agnostic: from the repository root they start the one-off dev container, and inside an agent session, with the Neon host allowed, they run drizzle-kit directly
- [x] #4 The Vercel CLI is a pinned devDependency installed under the settle window, and npm run env:pull:preview writes .env.preview and npm run env:pull:prod writes .env.prod from the linked project after a one-time login that survives one-off dev containers on a named volume, so each file then carries DATABASE_URL, DIRECT_URL, SITE_URL and RATE_LIMIT_SALT
- [x] #5 Behavioral tests cover the new wrapper branches - migrate and pull alike: their routing into the dev container and their per-environment arguments, and the missing-file refusal - the way scripts/dev-tasks.test.mjs covers the existing commands
- [x] #6 Every place that today teaches the hand-pointed step names the new commands: README's pre-release step, scripts/dev-tasks.sh's refusal message, drizzle.config.ts's comment, docs/setup.md, and .env.example, which documents the two hosted files and the pulls that write them; README also documents the one-time vercel login and link and how the Product Owner checks each pulled file carries the four variables, with the Sensitive-marked exception
- [x] #7 The hosted branches are migrated in the recorded order once the Product Owner has logged in and the files exist: preview first with its output quoted on the ticket, then prod, and a repeat run on either applies nothing
- [x] #8 decision-1 gains a dated amendment restating all three clauses of the rule it records - preview first then prod, never during a Vercel build, never concurrently - recording that hosted migrations run through .env.preview and .env.prod: from an agent session when the Neon host is allowed, otherwise from the repository root; and recording the two hosted files, their four variables and the pulls that write them in the record's Environment variables section, beside .env.local and .env.example
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Vercel CLI as an exact-pinned devDependency (69.1.0, resolved under the settle window) — installed. 2. compose.yaml: named volume vercel-cli at /root/.local/share/com.vercel.cli on the dev service, so the one-time login survives one-off containers. 3. scripts/dev-tasks.sh: four new branches — db:migrate:preview/db:migrate:prod take DIRECT_URL from their own env file alone (quoted or bare, last assignment wins), refuse naming the missing file, refuse when the file lacks DIRECT_URL instead of falling back to the ambient local value, and run drizzle-kit directly inside the container / one-off container outside; env:pull:preview/env:pull:prod run vercel env pull with --environment=preview/production --yes. 4. package.json: the four npm scripts, routed like the existing ones. 5. Tests: dev-tasks.test.mjs gains a vercel stub, DIRECT_URL recording and temp-cwd env-file fixtures covering routing, both refusals and the no-fallback proof; toolchain.test.mjs pins the routed-script list, the vercel devDependency, the auth volume and that .vercel is not git-ignored. 6. Docs: README (one-time login and link, the pulls, how to check the four variables with the Secret exception — Secret values are write-only, so a pull keeps the local value or writes a placeholder; the pre-release step with all three clauses), docs/setup.md, .env.example, drizzle.config.ts, dev-tasks.sh header and refusal message. 7. Amend decision-1: dated 15 December 2026 amendment restating preview first then prod, never during a Vercel build, never concurrently; hosted migrations through .env.preview/.env.prod — from an agent session when the Neon host is allowed, otherwise from the repository root; the two hosted files, their four variables and the pulls recorded in Environment variables beside .env.local and .env.example. 8. Checks: node --test scripts/, npm test, lint, typecheck, format:check, build. 9. Reviews by reviewer, security and architect; then the hosted migrations in order once the Product Owner has logged in, linked and the files exist (preview output quoted on the ticket), final summary, one branch and PR, In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented: vercel 69.1.0 (exact, settled) as devDep; vercel-cli volume on the dev service; four routed npm scripts; per-file DIRECT_URL extraction with both refusals; 11 new dev-tasks tests + 3 toolchain tests (56 pass); README/setup/.env.example/drizzle.config.ts reworded off the hand-pointed step; decision-1 amended (Context, Environment variables, migration bullets).

Hosted runs executed in-session 15 Dec (Neon hosts allowed): preview, then prod, then repeats that applied nothing. Link identity committed: .vercel/repo.json (a repository link; the CLI auto-added .vercel to .gitignore and it was removed again per the accepted decision).
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T07:44:08Z

---

Verdict: pass

1. [suggestion] AC #7 and the description's "order stays law" sentence restate decision-1's migration law as preview first and never during a Vercel build, dropping the row's third clause, "never concurrently" (decision-1, Database and migrations). The clause survives in the record itself, but a reader of the dated note alone could take two clauses for the whole rule; restate all three in AC #7 so the amendment cannot be read as narrowing it.

2. [suggestion] AC #6 sweeps README and .env.example but leaves other places still teaching the hand-pointed step this ticket retires: scripts/dev-tasks.sh line 68 (the db:migrate refusal ends "or point DIRECT_URL at the branch being migrated"), drizzle.config.ts lines 16-18 ("a hosted run exports the branch's direct connection string first") and docs/setup.md line 80 (names only npm run db:migrate as the pre-release step). Extend AC #6 to cover them, or name them out of scope, so the repository stops instructing the rejected practice anywhere.

---

author: @developer
created: 2026-12-15T07:45:27Z

---

Architect findings answered, 15 December 2026 (comment #1):

1. Fixed: the description's "order stays law" sentence and AC #8 (the amendment criterion) now restate all three clauses — preview first then prod, never during a Vercel build, never concurrently — so the amendment cannot be read as narrowing the rule.
2. Fixed: the documentation criterion now names every spot that teaches the hand-pointed step — README's pre-release section, scripts/dev-tasks.sh's refusal message, drizzle.config.ts's comment, docs/setup.md, and .env.example — so none survives the ticket teaching the retired flow.

Also added, at the Product Owner's request after the first review round: the Vercel CLI as a pinned devDependency, the one-time login and link, npm run env:pull:preview / npm run env:pull:prod writing the two files from the linked project, and the login-state volume that keeps a one-time login alive across one-off containers.

---

author: @architect
created: 2026-12-15T07:48:42Z

---

Verdict: pass

1. [suggestion] AC #4 "from the linked project": the one-time `vercel link` is unpinned. The description says `.vercel/project.json` "may be committed" without deciding, the Product Owner's part names only the login, and AC #6 documents the login but not the link — yet every pull depends on the link, and a fresh clone without a committed link file loses the pull path. Decide who links and whether the file is committed, and add the link step to AC #6 so the pull flow is reproducible from README alone.

2. [suggestion] AC #1/#2 key each migrate command to its env file but never pin where DIRECT_URL comes from when the file exists yet lacks it: the dev Compose service injects the local DIRECT_URL as an ambient variable into every container (compose.yaml:33-35), so an incomplete file — a pull that excluded a Sensitive-marked variable, or a partial hand-copy from the fallback — could fall back to the local URL and apply migrations to the local database while the operator believes they migrated preview, and the quoted output of AC #7 would not expose the wrong target. State that each command takes DIRECT_URL from its file alone and refuses when the file exists without it.

3. [suggestion] AC #8 amends decision-1 with only the migration half of the mechanism: the Environment variables section (last amended by TASK-18) would still describe only `.env.local` and `.env.example`, while the two hosted files, their four variables and the pull commands that write them — the ticket's own "hosted reference" — would live only in README. Extend the dated amendment to record the files and the pulls in that section too, so the accepted record keeps agreeing with the repository.

---

author: @developer
created: 2026-12-15T07:49:23Z

---

Architect findings answered, 15 December 2026 (comment #2):

1. Fixed: the link is now pinned — the Product Owner runs the one-time link beside the one-time login, and its .vercel/project.json carries only project identity and is committed, so a fresh clone keeps the pull path; the documentation criterion (AC #6) names the link too.
2. Fixed: AC #1 now states each migrate command takes DIRECT_URL from its file alone and refuses when the file exists without it, never falling back to the ambient local DIRECT_URL the dev container carries, and the description records why: a partial file must not quietly migrate the local database while the operator believes they touched preview.
3. Fixed: AC #8 extends the dated amendment to decision-1 to record the two hosted files, their four variables and the pulls that write them in the record's Environment variables section as well, beside .env.local and .env.example, so the record and the README cannot drift apart.

---

author: @security
created: 2026-12-15T08:09:56Z

---

Verdict: pass

1. [suggestion] compose.yaml:36-46 mounts the persistent Vercel credential into every dev-container command, so a compromised dependency or test could read and exfiltrate a token with account-wide access even when the command is unrelated to Vercel. Scope that volume to a dedicated service used only for login, link and env pulls, or otherwise mount it only for those commands.

---

author: @reviewer
created: 2026-12-15T08:10:08Z

---

Verdict: pass

---

author: @architect
created: 2026-12-15T08:17:14Z

---

Verdict: pass

1. [suggestion] Ticket description, the "Reading the four variables out of dashboards by hand" paragraph: it says a Sensitive-marked variable is "excluded from a pull until the documented flag is used", but this change delivers the opposite and no such flag exists — README's check step (Database, "Then check each pulled file"), the amended decision-1 and the env:pull comment in scripts/dev-tasks.sh all say Secret (Sensitive) values are write-only and never returned, completed by hand. The Product Owner will read the description while doing their one-time part, so raise the correction with them in the final summary (accepted text changes only on their say-so) rather than leave the ticket contradicting the record it amended.

2. [suggestion] decision-1's amendment, README's setup step 2 and docs/setup.md all state that .vercel/project.json "is committed", but the link file does not exist yet: no .vercel/ is in the tree while the two env files already sit beside it, and the one-time link is the Product Owner's pending part (AC #7 unchecked). End the final summary's how-to-try with committing the link file once they have linked, so the record's present-tense claim is true the day the ticket closes.

---

author: @developer
created: 2026-12-15T08:18:45Z

---

Review findings answered, 15 December 2026.

From the security review (comment #5):
1. Not fixed, filed as follow-up instead: the accepted specification pins the CLI as runnable through the one dev container (description: "runnable through the dev container like everything else"; AC #4: the login "survives one-off dev containers"), so a dedicated vercel-only service is outside this ticket. The exposure is bounded by the settle window, npm 11 denying install scripts by default, and, in agent sessions, the closed sandbox network blocking egress to hosts the policy does not allow. DRAFT-22 proposes the scoping; the Product Owner decides.

From the architect review (comment #7):
2. Not fixed in the accepted text, raised with the Product Owner instead: no flag exists that includes Secret (Sensitive) values in a pull — they are write-only in Vercel — so README, the decision-1 amendment and the wrapper comment record the real behavior (the pull keeps the local value or writes a placeholder, completed by hand). The description "until the documented flag is used" sentence will be corrected only on the Product Owner say-so, per the acceptance rule; it is raised with them now.
3. Agreed, planned: .vercel/project.json exists only once the Product Owner runs the one-time vercel link — nothing else creates it — and it will be committed on this ticket branch the moment it appears, so the record present-tense claim is true the day the ticket closes; the final summary how-to-try ends with that commit.

---

author: @developer
created: 2026-12-15T08:37:20Z

---

Product Owner decisions while re-adding the Vercel variables, 15 December 2026: all four variables (DATABASE_URL, DIRECT_URL, SITE_URL, RATE_LIMIT_SALT) are re-added to both environments as Config, not Sensitive, so the pulls write complete files with no placeholders. Preview SITE_URL is deliberately a placeholder (the production URL): every preview deployment has its own per-PR URL and its challenges live in the Neon preview branch, so a fixed origin cannot be the share-link origin there. The consequence is recorded on DRAFT-10: the share-link ticket must resolve the origin from VERCEL_URL in previews regardless of SITE_URL, with a dated note on decision-1 when implemented. Each environment carries its own fresh RATE_LIMIT_SALT (openssl rand -hex 32), safe because nothing depends on the old value and the hosted tables do not exist yet.

---

author: @developer
created: 2026-12-15T08:49:02Z

---

AC #7, the hosted migrations in the recorded order, run from this agent session with the Neon hosts allowed in the sandbox network policy on 15 December 2026 (the files were pulled by the Product Owner on their machine; the in-session path is the one the amendment records):

- npm run db:migrate:preview → "[✓] migrations applied successfully!" against DIRECT_URL from .env.preview (Neon preview branch ep-withered-cake-…eu-central-1.aws.neon.tech:5432).
- npm run db:migrate:prod → "[✓] migrations applied successfully!" against DIRECT_URL from .env.prod (ep-sweet-cherry-…eu-central-1.aws.neon.tech:5432).
- Repeat npm run db:migrate:preview → NOTICE 42P06 schema "drizzle" already exists, skipping; NOTICE 42P07 relation "__drizzle_migrations" already exists, skipping; "[✓] migrations applied successfully!" — no migration applied.
- Repeat npm run db:migrate:prod → the same two NOTICEs and the success line — no migration applied.

Both first runs went through scripts/dev-tasks.sh inside the dev container, each taking DIRECT_URL from its file alone (the reachability probes confirmed the connection targets were the files endpoints, never the local db). All four variables are Config in both Vercel environments, so the pulls wrote complete files with no placeholders.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: hosted migrations are two commands reading their own files. npm run db:migrate:preview / db:migrate:prod route through scripts/dev-tasks.sh like every npm script, take DIRECT_URL from .env.preview / .env.prod alone - refusing on a missing file or a missing value, never falling back to the local variable - and run drizzle-kit in the dev container (one-off from the repository root, direct in-session). npm run env:pull:preview / env:pull:prod write those files from the linked project through the Vercel CLI, pinned 69.1.0 under the settle window, its one-time login kept on the vercel-cli named volume; the link identity .vercel/repo.json is committed. decision-1 carries the dated amendment (all three clauses, the two hosted files in Environment variables); README, docs/setup.md, .env.example and drizzle.config.ts teach the new flow. No interface components, no mockup.
Evidence: 11 new wrapper tests (routing, per-environment arguments, both refusals, the no-fallback DIRECT_URL recording) inside 56 toolchain tests - pass; full suite 51 files / 206 tests, lint, typecheck, format:check and build - all exit 0, rerun on the final state. AC #7 ran live from this session with the Neon hosts allowed: preview [✓], prod [✓], repeats no-op (42P06/42P07 NOTICEs) - output quoted in comment #10. Not run in-session: a live env pull (needs vercel.com in the policy; the Product Owner ran both pulls from the repository root, and each file carries all four Config variables).
How to try: pull request https://github.com/feerglas/cooking-challenge/pull/7 - its Vercel preview builds unchanged, no page touches the database yet. From the repository root: npm run env:pull:preview, npm run db:migrate:preview (a repeat applies nothing), the same pair for prod; npm run db:migrate stays the local command. Leftover work: DRAFT-22 (auth-volume scoping, security review suggestion).
<!-- SECTION:FINAL_SUMMARY:END -->
