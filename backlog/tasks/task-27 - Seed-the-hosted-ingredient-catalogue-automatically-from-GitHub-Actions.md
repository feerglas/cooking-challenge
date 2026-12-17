---
id: TASK-27
title: Seed the hosted ingredient catalogue automatically from GitHub Actions
status: Done
assignee:
  - '@developer'
created_date: '2026-12-15T11:04:36Z'
updated_date: '2026-12-17T15:26:05Z'
labels:
  - database
  - infrastructure
dependencies:
  - TASK-26
documentation:
  - decision-1
  - doc-3
type: enhancement
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The hosted Neon databases (the shared preview branch and the main production branch) have the schema applied by the migrations, but no catalogue rows: npm run db:seed seeds only the local db container, and TASK-22 added hosted migration commands without a hosted seed path. The creator flow reads categories and catalogue ingredients from Postgres, so Preview and Production need the 11 categories and 103 ingredients written before that feature is exercised, and the Product Owner should not have to seed either branch by hand.

The Product Owner asked on 15 December 2026 for the seed to happen automatically in the GitHub Actions workflow associated with the deployment, rather than through manual hosted commands. The seed is the existing idempotent slug-keyed upsert in scripts/seed.ts: a repeat run updates the catalogue in place and never duplicates rows, deletes catalogue rows or touches ingredients a challenge creator typed in for a course. Preview deployments share Neon's preview branch and production uses main, so the workflow must seed the matching branch for each change. GitHub Actions triggers the job on pull requests and pushes to main from the same events as the Vercel deployment, so it runs beside the deploy rather than strictly before or after it; because the seed depends on the manually migrated schema, not the deployment, and the upsert is idempotent, the short window between a deploy going live and its rows landing heals within the same run. Credentials stay out of the repository as GitHub Actions secrets, never in a Vercel build: decision-1 keeps schema migrations as deliberate pre-release steps, never during a Vercel build and never concurrently, and this ticket does not change that rule. Migrations remain the manual pre-release step of TASK-22; only the seed is automated.

The Product Owner's one-time part, recorded here because no agent can do it: add two repository secrets in GitHub Actions, named PREVIEW_DATABASE_URL and PROD_DATABASE_URL, each holding the pooled DATABASE_URL value already present in .env.preview and .env.prod respectively (the Neon pooled connection, :6543). Only DATABASE_URL is needed because the seed reads it alone; DIRECT_URL is the migrations variable and stays out of CI with the manual migrations. A missing secret is an empty connection string that fails loudly rather than silently seeding the wrong database.

Order: after the CI workflow (TASK-26), which provides the GitHub Actions setup this extends; before TASK-25, the creator flow, merges to Production, because TASK-25 would otherwise serve a creator screen with an empty catalogue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A GitHub Actions workflow automatically runs the seed for pull requests against Neon's preview branch and for pushes to main against Neon's main branch on the same events as the Vercel deployment, with no manual seed command required of the Product Owner
- [x] #2 After the workflow runs, each target branch holds all 11 categories and 103 catalogue ingredients from data/ingredients.json with all four language names; a repeat run neither duplicates nor deletes rows
- [x] #3 The workflow runs the unmodified seed, and any failure — absent tables, refused connection or missing secret — marks the run red visibly, proven by a deliberately failing run on a scratch branch
- [x] #4 The workflow reads PREVIEW_DATABASE_URL or PROD_DATABASE_URL from GitHub Actions secrets, each holding the pooled DATABASE_URL from .env.preview or .env.prod; DIRECT_URL is not added to CI and no secret or credential is committed
- [x] #5 Seeding never runs inside a Vercel build, and decision-1 keeps migrations as the deliberate preview-first manual step, never during a build and never concurrently
- [x] #6 Automated checks cover the workflow configuration and seed invocation, and the local npm run db:seed behavior is unchanged
- [x] #7 README and decision-1 record the automatic seeding behavior, the two secret names and the Product Owner's one-time secret setup, and no documentation still says hosted seeding is manual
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
1. Extend .github/workflows/ci.yml with a seed job on the same pull_request and push-main triggers: pinned checkout/setup-node, npm ci, conditional preview (pull_request → secrets.PREVIEW_DATABASE_URL) and production (push → secrets.PROD_DATABASE_URL) seed steps that set DATABASE_URL and DEV_CONTAINER=1 and run the unchanged npm run db:seed, with no DIRECT_URL and no fallback between secrets.
2. Add workflow contract tests in scripts/toolchain.test.mjs: trigger coverage, branch-to-secret mapping with no fallback, unmodified seed invocation, missing secret fails loudly via existing DATABASE_URL guard, no seeding in the Vercel build script.
3. Update README and decision-1 with automatic hosted seeding, the two secret names, the Product Owner one-time secret setup, and no remaining claim that hosted seeding is manual.
4. Run format:check, lint, typecheck, tests (Vitest and scripts), and build in the dev container.
5. Commit on a task-27 branch, open the pull request, verify preview/main catalogue counts (11 categories, 103 ingredients with four locales) and idempotent repeat, and prove a failing seed on a scratch branch turns the workflow red.
6. Run required reviews (reviewer, security, architect for decision-1, tech-lead), write final summary, move to In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented on branch task-27-hosted-catalogue-seeding, PR #17 (commit b5cd8c2). Added the seed-catalogue job to .github/workflows/ci.yml on pull_request and push to main: pinned checkout/setup-node, npm ci, DEV_CONTAINER=1, conditional preview step using secrets.PREVIEW_DATABASE_URL and production step using secrets.PROD_DATABASE_URL, each running the unchanged npm run db:seed with no DIRECT_URL or cross-secret fallback. Added four workflow contract tests in scripts/toolchain.test.mjs and updated README and decision-1 with the automatic behavior, secret names and Product Owner one-time setup.
Checks in dev container all pass: node --test scripts/ (69 tests), npm run format:check, npm run lint, npm run typecheck, npm test (52 files, 218 tests), npm run build.
CI evidence: PR #17 run 49574898216 is green on attempt 1 and attempt 2 (repeat preview seed, count unchanged). Scratch push runs 49576325138 and 49576817290 are green, exercising the push-event production step with PROD_DATABASE_URL; probe query after each showed preview and prod both hold 11 categories and 103 catalogue ingredients, all 11 categories and 103 ingredients with all four locale names, unchanged after repeat. Deliberate failure scratch PR #18 run 49575693079 is red at Seed preview catalogue with the missing secret passing an empty DATABASE_URL and the seed failing loudly; PR #18 closed and both scratch branches deleted. Actual push-to-main run occurs on merge.

Review follow-up commit b94f4c4: checks job now runs node --test scripts/; preview seed skips fork pull requests while checks still run; README/decision-1 updated; PR #17 run 49579328991 green (toolchain tests + preview seed succeeded).
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T11:13:04Z

---

Verdict: changes needed

1. [blocker] Description / AC #4: the draft requires GitHub Actions secrets but never states the one-time part that creates them — who runs it, under which names, from what values — and only a repository collaborator can add secrets (GitHub UI or an authenticated `gh secret set`, docs.github.com/en/actions/security-guides/using-secrets-in-github-actions), so until that part is done the workflow is red on every run and the PO must see their part named the way TASK-22 named theirs. Pin the names too: the seed path reads DATABASE_URL alone (src/db/index.ts:37-48, README: "db:seed runs the TypeScript seed CLI ... against DATABASE_URL"), so one pooled URL per environment (values already in .env.preview and .env.prod) is enough, and DIRECT_URL — the migrations variable — stays out of CI with the manual migrations.

2. [suggestion] Description / AC #1: the Product Owner asked for the seed "before/after build&deploy happened", but a job on push and pull_request runs beside the Vercel deployment, not before or after it — Vercel triggers a deployment from the same commit or PR event (vercel.com/docs/deployments) and no GitHub-side mechanism orders a job after a Vercel build. The shape is still sound (the seed depends on the manually migrated schema, not the deployment, and the idempotent upsert makes the short window where a new deployment is live before its rows land heal within the same run), but the draft should say so, or the PO accepts an ordering the mechanism cannot deliver.

3. [suggestion] AC #3, first clause: "the workflow seeds only after the target branch schema exists" names no mechanism and the offered proof cannot show it — the workflow cannot see a schema TASK-22 keeps migrated by hand outside CI, and the scratch-branch run still reaches the already-migrated preview branch through the fixed secret, so its deliberate failure can only be a broken catalogue or a refused connection. Word it as what is enforceable: the job runs the unmodified seed, which fails loudly when the tables are absent (an unset secret is an empty string and the module refuses without DATABASE_URL, docs.github.com), and any failure marks the run red; schema ordering stays the TASK-22 discipline AC #5 already records.

4. [suggestion] Order line: "before the creator flow is tested against Preview and Production" names no ticket, and the ticket it means — TASK-25, the only ticket in To Do with every prerequisite Done — is what a session picks up next while this draft sits behind the un-promoted DRAFT-11; if TASK-25 merges first, Production serves a creator flow whose picker holds no catalogue. Name TASK-25 in the order line and raise the promotion order with the Product Owner, since TASK-25's accepted text predates this draft and changes only on their say-so.

---

author: @developer
created: 2026-12-15T11:14:07Z

---

Answers to the architect review findings (comment 1):

1. [blocker, one-time secret setup] Fixed — the description and AC #4 now record the Product Owner's one-time part: add repository secrets `PREVIEW_DATABASE_URL` and `PROD_DATABASE_URL`, each holding the pooled `DATABASE_URL` from `.env.preview` or `.env.prod`; `DIRECT_URL` stays out of CI with manual migrations. AC #7 requires README and decision-1 to record the two names and the setup.
2. [suggestion, ordering] Fixed — the description and AC #1 now say the GitHub Actions job runs on the same `pull_request`/`push` events beside the Vercel deployment, not ordered before or after it, and explain why the manually migrated schema and idempotent upsert make that sound.
3. [suggestion, AC #3 schema clause] Fixed — AC #3 now claims only what is enforceable: the workflow runs the unmodified seed, and absent tables, a refused connection or a missing secret turn the run red visibly, proven on a scratch branch; schema ordering stays with TASK-22's discipline in AC #5.
4. [suggestion, order line] Fixed — the order line now names TASK-25 and the Production empty-catalogue risk; the promotion order is raised with the Product Owner.

---

author: @architect
created: 2026-12-15T11:15:16Z

---

Verdict: pass

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F1 — Hosted seed order and manual PO setup pending; see doc-7 before creator verification.

---

created: 2026-12-15T15:10:37Z

---

The PO confirms that PREVIEW_DATABASE_URL and PROD_DATABASE_URL are set on github as repository secrets

---

author: @security
created: 2026-12-15T15:37:10Z

---

Verdict: pass

1. [suggestion] .github/workflows/ci.yml:93-97: GitHub withholds repository secrets from fork pull requests, so an external contributor can make the hosted-seed job predictably red and obscure the useful CI result; skip only preview seeding when github.event.pull_request.head.repo.full_name differs from github.repository while retaining the unprivileged checks (https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions).
2. [suggestion] .github/workflows/ci.yml:93-102 and README.md:124: code executing in either seed step receives the full application DATABASE_URL, so a malicious same-repository change or compromised dependency could read share tokens or alter frozen challenges rather than only upsert the catalogue; use branch-scoped CI credentials for dedicated Neon roles granted only the catalogue-table privileges, following Neon least-privilege guidance (https://neon.com/docs/manage/roles) and GitHub credential-scoping guidance (https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions).

---

author: @architect
created: 2026-12-15T15:38:27Z

---

Verdict: pass

decision-1 carries three dated TASK-27 amendments (Context, Environment variables, Database and migrations) that agree with each other, with the README hosted-seeding, secret-setup and deployment sections, and with the repository at b5cd8c2: the seed-catalogue job in .github/workflows/ci.yml runs on pull_request and push to main, maps each event to its own secret (PREVIEW_DATABASE_URL, PROD_DATABASE_URL) with no cross-fallback, invokes the unchanged npm run db:seed (package.json and scripts/dev-tasks.sh untouched by the commit) and carries no DIRECT_URL, and scripts/toolchain.test.mjs enforces exactly those facts. Seeding stays out of the Vercel build (build is next build, no seed hooks, no vercel.json), and the manual preview-first migration rule stands unchanged in both documents.

External claims verified: an unset secret evaluates to an empty string and fork-triggered workflows receive no secrets, and the Settings - Secrets and variables - Actions path plus gh secret set match docs.github.com/en/actions/reference/encrypted-secrets; the pooled -pooler connection matches neon.com/docs/connect/connection-pooling. No remaining documentation (README, AGENTS.md, docs/) says hosted seeding is manual.

---

author: @reviewer
created: 2026-12-15T15:40:33Z

---

Verdict: pass

1. [suggestion] .github/workflows/ci.yml:58-69 — the checks job runs format:check, lint, typecheck, npm test and build but never `node --test scripts/`, so the four new contract tests guarding the seed wiring (scripts/toolchain.test.mjs:571-677) run only locally and at review gates. ci.yml now writes to both hosted databases on every pull request and push; a checks step for the toolchain tests would make the workflow self-checked on every change to it.
2. [suggestion] TASK-27 Implementation Notes — the DoD #8 final summary is still to be written; an infrastructure change has no page to open, so spell out there how the Product Owner tries the result: open PR #17 and watch the Seed hosted catalogue job go green beside the Vercel preview, then after acceptance watch the merge push run seed production, with the expected result of 11 categories and 103 ingredients.

---

author: @developer
created: 2026-12-15T15:44:41Z

---

Answers to the review findings (comments 6 and 8), 15 December 2026:

From security (comment #6):
1. [suggestion, fork pull requests] Fixed in b94f4c4: the preview seed step now runs only when `github.event.pull_request.head.repo.full_name == github.repository`, so fork pull requests skip preview seeding while the checks still run; documented in README and the decision-1 amendment and asserted by the toolchain test.
2. [suggestion, least-privilege database role] Not fixed: accepted AC #4 fixes `PREVIEW_DATABASE_URL` and `PROD_DATABASE_URL` to the pooled `DATABASE_URL` values already in `.env.preview` and `.env.prod` and confirmed by the Product Owner; branch-scoped Neon roles would change that accepted setup and need dedicated role provisioning and a Product Owner decision. Recorded as a residual risk in the final summary.

From reviewer (comment #8):
1. [suggestion, toolchain tests in CI] Fixed in b94f4c4: the checks job now runs `node --test scripts/` after `npm test`, and the workflow contract test asserts that step. PR #17 run 49579328991 is green with both the toolchain tests and Seed preview catalogue succeeding.
2. [suggestion, how to try] Fixed: the final summary records opening PR #17 and its Seed hosted catalogue job, then the post-merge push-to-main run, with the expected 11 categories and 103 ingredients.

---

author: @tech-lead
created: 2026-12-15T15:49:54Z

---

Verdict: pass

1. [suggestion] Release gate 20261215-01/F1 (scope: creator verification/release, not this PR's merge) — current evidence of the fix is present: PR #17 head a774f1a is green with the preview seed (run [49580256624](https://github.com/feerglas/cooking-challenge/actions/runs/49580256624)); scratch push runs [49576325138](https://github.com/feerglas/cooking-challenge/actions/runs/49576325138) and repeat [49576817290](https://github.com/feerglas/cooking-challenge/actions/runs/49576817290) ran the production seed and probed both branches at 11 categories / 103 ingredients with all four names; missing-secret PR #18 run [49575693079](https://github.com/feerglas/cooking-challenge/actions/runs/49575693079) failed red at Seed preview catalogue. TASK-27 merge is the remediation and is not blocked, but the actual push-to-main run happens only on merge and doc-7 still records no release clearance. Developer: after merge, confirm the push-to-main Seed hosted catalogue run is green and append that evidence to doc-7 F1; keep TASK-25 creator verification/release behind F1, F2 (paired TASK-25 + TASK-28 release) and F3 (privacy) until recorded.

2. [suggestion] TASK-27 Final Summary / DoD #8 — the answer to reviewer finding 2 says the final summary records how to try the result, but the ticket currently has no Final Summary section and DoD #8 is unchecked. Developer: write it before moving to In Review, covering the AC #1–#7 evidence (including run 49580256624 and the scratch probes), how to try the result (PR #17's Seed hosted catalogue job beside the Vercel preview, then the post-merge push-to-main run; expected 11 categories and 103 ingredients), and the deferred security residual risk (CI receives the full application `DATABASE_URL`; least-privilege Neon role is not in accepted AC #4).

---

author: @developer
created: 2026-12-15T15:50:11Z

---

Answers to the tech-lead findings (comment 9), 15 December 2026:

1. [suggestion, post-merge F1 evidence] Noted and planned: after the Product Owner accepts and PR #17 merges, I will confirm the push-to-main Seed hosted catalogue run is green and append that evidence to doc-7 F1; TASK-25 creator verification and release stay behind F1, F2 and F3.
2. [suggestion, final summary / DoD #8] Fixed: the Final Summary now records the AC #1–#7 evidence, how to try PR #17 and the post-merge run, and the deferred security residual risk.

---

created: 2026-12-15T16:02:29Z

---

Product Owner confirmed acceptance of TASK-27 in chat and moved it to Done on 15 December 2026.

---

author: @developer
created: 2026-12-15T16:07:25Z

---

doc-7 20261215-01/F1 — resolved after merge: PR #17 merged as e173fe8; push-to-main run 49584396373 green and Seed production succeeded with 11 categories and 103 ingredients; preview/prod counts verified earlier; TASK-25 remains behind F2 and F3.

---

author: @developer
created: 2026-12-16T11:16:26Z

---

doc-7 20261216-01/F5a — Pending PO decision on the least-privilege Neon role suggestion for CI seed credentials; see DRAFT-27.

---

author: @developer
created: 2026-12-17T15:26:05Z

---

20261216-01/F5a · 17 Dec 2026 · PO decision in chat: decline the security suggestion (TASK-27, 15:37 UTC, item 2) to introduce dedicated CI catalogue roles. Retain existing app credentials for Preview and Production seeding to avoid managing two additional credentials. PO explicitly accepts broader application data access by the seed jobs. This does not authorize owner, migration or maintenance privileges, any secret change, or a release. See https://neon.com/docs/manage/roles.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: Added a seed-catalogue job to .github/workflows/ci.yml on pull_request and push to main, beside the Vercel deployment. Same-repository pull requests seed the preview branch with PREVIEW_DATABASE_URL; pushes to main seed production with PROD_DATABASE_URL. Each runs the unchanged npm run db:seed with only DATABASE_URL, no cross-secret fallback and no DIRECT_URL. Added contract tests, ran node --test scripts/ in CI checks, amended README and decision-1, and recorded the Product Owner's one-time secret setup.

Evidence:
- AC #1: seed job on both workflow triggers; PR #17 run 49580256624 green with preview seed; scratch push runs 49576325138 and 49576817290 green.
- AC #2: hosted probes on both branches show 11 categories and 103 ingredients, all four locale names, unchanged after repeat seeds.
- AC #3: unmodified seed; missing-secret scratch PR #18 run 49575693079 red at Seed preview catalogue with DATABASE_URL is not set.
- AC #4: per-branch secrets only; no DIRECT_URL, env file or credential committed.
- AC #5: build stays next build with no seed hook; migrations remain manual preview-first, never during a build or concurrently in decision-1.
- AC #6: scripts/toolchain.test.mjs passes (69 tests); local db:seed unchanged and covered.
- AC #7: README and decision-1 document automatic seeding, secret names and one-time setup.

Checks in dev container: format:check, lint, typecheck, node --test scripts/ (69), npm test (52 files, 218 tests), build all pass. Reviews: reviewer, security, architect and tech-lead pass.

How to try: open PR #17 and watch Seed hosted catalogue run beside the Vercel preview; after acceptance and merge, watch the push-to-main run seed production. Expected: 11 categories and 103 ingredients in both branches. Residual risk: CI receives the full application DATABASE_URL; a dedicated least-privilege Neon role is outside accepted AC #4. After merge, confirm the push-to-main run and append doc-7 F1 evidence. PR: https://github.com/feerglas/cooking-challenge/pull/17
<!-- SECTION:FINAL_SUMMARY:END -->
