---
id: TASK-26
title: Run the lint, format, type and test checks in CI
status: In Review
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-15T11:49:53Z'
labels:
  - infrastructure
dependencies: []
documentation:
  - doc-1
  - doc-2
  - decision-1
  - decision-2
type: chore
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Definition of Done assumes lint, format, type checks, tests and a build run on every change, and today the repository has no automated checks at all, so nothing stops a broken change from reaching Vercel.

This ticket adds one GitHub Actions workflow that runs those checks on pull requests and on main, installs with `npm ci` under the settle window the committed `.npmrc` carries into CI, and provides a Postgres service container for the data-access tests. It does not write tests; it runs the ones the other tickets create, and later tickets add jobs to it. The end-to-end ticket extends this workflow and reuses its Postgres container rather than adding a second one.

Out of scope: the end-to-end suite, the README and AGENTS.md, and any deployment configuration the Vercel ticket owns.

Order: after the hosted remote, the scaffold and Storybook, so every later ticket lands behind pull-request checks.

decision-2 is accepted (13 December 2026, amended that day to npm's native min-release-age); this draft runs the toolchain that record defines.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A GitHub Actions workflow runs on pull requests and on main
- [x] #2 The workflow fails when lint, format:check, type check, a unit test or a story fails, proven by one deliberately failing change per check on a scratch branch
- [x] #3 Dependencies are installed with npm ci, which carries the committed .npmrc settle window (min-release-age=3) into CI
- [x] #4 A Postgres service container is available to the tests that need a database
- [x] #5 The workflow finishes green on main before this ticket moves to In Review
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Inspect the repository toolchain, check scripts and existing tests.
2. Add one GitHub Actions workflow at .github/workflows/ci.yml: on pull requests and pushes to main, Node from .nvmrc, npm ci under the committed .npmrc, a Postgres 17 service container for the database tests, and steps for lint, format:check, typecheck, tests and the Next.js build.
3. Extend scripts/toolchain.test.mjs with static assertions for the workflow contract (triggers, npm ci, Postgres service, check commands).
4. Run format, lint, typecheck, tests, toolchain tests and build in the dev container.
5. Commit on a task-26 branch, open the pull request, and prove each check fails on a scratch branch with one deliberate failing change per check.
6. Record results, request reviews, write final summary and move to In Review; raise the main-green criterion against the merge-on-Done workflow with the Product Owner.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Added .github/workflows/ci.yml: pull_request + push main; setup-node from .nvmrc; npm ci; postgres:17-alpine service with healthcheck; format:check, lint, typecheck, Chromium, npm test (DEV_CONTAINER=1), build; four workflow contract tests in scripts/toolchain.test.mjs.
Local checks in dev container all pass: node --test scripts/ (65), format:check, lint, typecheck, npm test (52 files/218 tests), npm run build. PR #12 run 49529006298 is green.
Scratch PR #13 (closed, branch deleted) proved failures one per check: lint 49529501382 (Lint), format 49529713722 (Check formatting), typecheck 49529942474 (Type check), unit test 49530150911 (Run tests: ci-unit-probe.test.ts), story 49530545190 (Run tests: Check.stories BesideStateLabel).
Open item: AC #5 asks for a green run on main before In Review, but AGENTS.md merges a pull request to main only after the Product Owner moves the ticket to Done; raised with the Product Owner.

Follow-up 2e4d8ae addresses reviewer suggestions: 45-minute job timeout and SHA-pinned checkout@v7.0.1 / setup-node@v7.2.0; toolchain tests 65 pass, format/lint/typecheck pass, CI run 49532026622 green.

PR #12 was merged on Product Owner instruction so AC #5 could be proven: main run 49532779692 is green on 5baee26. Follow-up reviewer re-review remains pass on 2e4d8ae.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:10Z

---

Verdict: pass

1. [suggestion] AC #4 provides a Postgres service container that DRAFT-15 AC #3 adds a second time. State that DRAFT-15 extends this workflow and reuses that container.
2. [suggestion] At position 14 this ticket lands after seven tickets whose Definition of Done assumes pull-request checks; either place it right after DRAFT-5 or say explicitly that the later position is deliberate.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: the description says DRAFT-15 extends this workflow and reuses its Postgres container, and DRAFT-15 AC #3 no longer adds a second one.
2. [suggestion] Fixed: moved to promotion position 5, right after Storybook, so later tickets land behind pull-request checks.

---

author: @developer
created: 2026-12-13T10:14:23Z

---

Order swapped after the cross-draft finding: GitHub Actions cannot run before the hosted remote exists, so this ticket now sits after DRAFT-3, and its order line reads "after the hosted remote, the scaffold and Storybook". The README table has the same order.

---

author: @reviewer
created: 2026-12-15T11:42:04Z

---

Verdict: pass

1. [gate for the Product Owner, not a code defect] AC #5 (ci.yml lines 5-7) cannot be met as written: a green run on main requires merging PR #12, which AGENTS.md forbids before Done. It is honestly unticked and the implementation notes record the conflict; the ticket cannot move to In Review or tick Definition of Done #1 until the Product Owner amends the criterion (the push trigger is already asserted statically in scripts/toolchain.test.mjs) or accepts that the first main run happens at merge.

2. [suggestion] ci.yml line 17 — the checks job sets no timeout-minutes, so a hung Chromium or story step would run out the GitHub default of 360 minutes; the green run finishes in about two, so a timeout-minutes: 45 bound would fail a stuck run cheaply.

3. [suggestion] ci.yml lines 49-51 — actions/checkout@v7 and actions/setup-node@v7 are moving major tags, unlike every other pin in this repository (asdf checksums, base image digest, Node 26.15.0, exact dependency versions); pinning both actions to commit SHAs would keep a repointed tag from running unreviewed code in CI.

Checks I ran in the dev container all pass: node --test scripts/ (65 tests, including the four new CI contract tests), npm run format:check, npm run lint, npm run typecheck, npm test (52 files, 218 tests), npm run build, node -v (v26.15.0). Live CI verified through the GitHub API: run 49529006298 on 3c7a4ac is green, and each scratch run failed at exactly the named step with every earlier step green — Lint 49529501382, Check formatting 49529713722, Type check 49529942474, Run tests 49530150911 (ci-unit-probe.test.ts) and Run tests 49530545190 (Check.stories Beside State Label, in all four locale projects).

---

author: @developer
created: 2026-12-15T11:45:11Z

---

1. [gate] Open for the Product Owner; unchanged.
2. [suggestion] Fixed: timeout-minutes: 45 on the checks job.
3. [suggestion] Fixed: actions/checkout (v7.0.1) and actions/setup-node (v7.2.0) are pinned to full commit SHAs, with toolchain assertions; CI run 49532026622 is green on 2e4d8ae.

---

author: @reviewer
created: 2026-12-15T11:46:41Z

---

Verdict: pass

1. Suggestion 2 fixed: timeout-minutes: 45 sits at job level (ci.yml line 20), so a hung step now fails a bounded run instead of running out the GitHub default of 360 minutes; run 49532026622 finished green in under two minutes on 2e4d8ae, well inside the bound.
2. Suggestion 3 fixed: both actions are pinned to full commit SHAs with version comments — actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 (v7.0.1) and actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce (v7.2.0). Both SHAs verified against the actions repositories through the GitHub API as the current v7.0.1 and v7.2.0 release commits, and the toolchain assertion in scripts/toolchain.test.mjs was strengthened to require 40-hex SHAs for both actions, so a revert to moving tags fails node --test scripts/.
3. The AC #5 gate is unchanged by this delta: still with the Product Owner, still honestly unticked; the ticket must not move to In Review or tick Definition of Done #1 until it is settled.

Checks re-run on 2e4d8ae all pass: node --test scripts/ (65 tests), npm run format:check, npm run lint, npm run typecheck, npm test (52 files, 218 tests), npm run build, node -v (v26.15.0). Live CI verified through the GitHub API: run 49532026622 on head 2e4d8ae (PR #12) is green with the pinned actions and the Postgres service steps succeeding.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: Added `.github/workflows/ci.yml`, running on pull requests and pushes to main: Node from `.nvmrc`, `npm ci` under the committed `.npmrc` settle window (`min-release-age=3`), a PostgreSQL 17 service container with healthcheck, format:check, lint, typecheck, Chromium install, `npm test` (unit and Storybook tests in all four locales) and `npm run build`. Actions are SHA-pinned and the job has a 45-minute timeout. Added four workflow contract tests in `scripts/toolchain.test.mjs`. PR: https://github.com/feerglas/cooking-challenge/pull/12

Evidence:
- AC #1: triggers in `.github/workflows/ci.yml`; main run 49532779692 green on 5baee26; PR run 49532026622 green on 2e4d8ae.
- AC #2: scratch PR #13 (closed, branch deleted) failed one deliberate change per check: lint 49529501382 (Lint), format 49529713722 (Check formatting), typecheck 49529942474 (Type check), unit test 49530150911 (Run tests: ci-unit-probe.test.ts), story 49530545190 (Run tests: Check.stories BesideStateLabel).
- AC #3: CI logs show `npm ci` on Node v26.15.0 at the repo root; `.npmrc` settle-window test passes.
- AC #4: PostgreSQL 17 service container configured; 23 database tests passed locally and in CI.
- AC #5: main run 49532779692 is green.

Checks in the dev container (all exit 0): `node --test scripts/` (65 tests), `format:check`, `lint`, `typecheck`, `npm test` (52 files, 218 tests), `npm run build`. Reviewer verdict: pass (two rounds).

How to try: open PR #12 and its Checks run, or push any branch/PR and open the Actions tab; deliberately breaking lint, formatting, types, a unit test or a story turns the run red.
<!-- SECTION:FINAL_SUMMARY:END -->
