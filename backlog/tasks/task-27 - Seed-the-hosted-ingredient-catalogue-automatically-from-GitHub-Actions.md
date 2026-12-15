---
id: TASK-27
title: Seed the hosted ingredient catalogue automatically from GitHub Actions
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-15T11:04:36Z'
updated_date: '2026-12-15T15:18:30Z'
labels:
  - database
  - infrastructure
dependencies:
  - TASK-26
documentation:
  - decision-1
  - doc-3
type: enhancement
ordinal: 2000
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
- [ ] #1 A GitHub Actions workflow automatically runs the seed for pull requests against Neon's preview branch and for pushes to main against Neon's main branch on the same events as the Vercel deployment, with no manual seed command required of the Product Owner
- [ ] #2 After the workflow runs, each target branch holds all 11 categories and 103 catalogue ingredients from data/ingredients.json with all four language names; a repeat run neither duplicates nor deletes rows
- [ ] #3 The workflow runs the unmodified seed, and any failure — absent tables, refused connection or missing secret — marks the run red visibly, proven by a deliberately failing run on a scratch branch
- [ ] #4 The workflow reads PREVIEW_DATABASE_URL or PROD_DATABASE_URL from GitHub Actions secrets, each holding the pooled DATABASE_URL from .env.preview or .env.prod; DIRECT_URL is not added to CI and no secret or credential is committed
- [ ] #5 Seeding never runs inside a Vercel build, and decision-1 keeps migrations as the deliberate preview-first manual step, never during a build and never concurrently
- [ ] #6 Automated checks cover the workflow configuration and seed invocation, and the local npm run db:seed behavior is unchanged
- [ ] #7 README and decision-1 record the automatic seeding behavior, the two secret names and the Product Owner's one-time secret setup, and no documentation still says hosted seeding is manual
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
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
<!-- COMMENTS:END -->
