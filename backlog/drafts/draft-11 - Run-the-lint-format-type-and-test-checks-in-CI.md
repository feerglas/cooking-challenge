---
id: DRAFT-11
title: Run the lint, format, type and test checks in CI
status: Draft
assignee: []
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-13T18:04:29Z'
labels:
  - infrastructure
dependencies: []
documentation:
  - doc-1
  - doc-2
  - decision-1
  - decision-2
type: chore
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
- [ ] #1 A GitHub Actions workflow runs on pull requests and on main
- [ ] #2 The workflow fails when lint, format:check, type check, a unit test or a story fails, proven by one deliberately failing change per check on a scratch branch
- [ ] #3 Dependencies are installed with npm ci, which carries the committed .npmrc settle window (min-release-age=3) into CI
- [ ] #4 A Postgres service container is available to the tests that need a database
- [ ] #5 The workflow finishes green on main before this ticket moves to In Review
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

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
<!-- COMMENTS:END -->
