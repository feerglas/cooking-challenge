---
id: DRAFT-9
title: Wire continuous integration and document how to run the stack
status: Draft
assignee: []
created_date: '2026-12-13T07:09:36Z'
updated_date: '2026-12-13T07:26:55Z'
labels:
  - documentation
dependencies: []
documentation:
  - doc-3
  - decision-1
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Definition of Done assumes lint, type checks, tests and a build all run on every change, and that a newcomer can start the app, Storybook and the database from the README. Neither is true yet, and the repository has no automated checks at all, so nothing stops a broken change from reaching Vercel.

This ticket adds the GitHub Actions workflow (lint, format, type check, unit tests, stories, Playwright against a Postgres service container) and brings README and AGENTS.md up to date with the stack in decision-1, the ports, the commands and the migration step.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A GitHub Actions workflow runs on pull requests and on main
- [ ] #2 The workflow fails when lint, type check, a unit test or a story fails
- [ ] #3 Playwright runs the create-and-share flow against a local build with a Postgres service container
- [ ] #4 README documents starting the app, Storybook, the database and migrations, and names the ports
- [ ] #5 AGENTS.md points agents at decision-1 for the stack and adds no secrets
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
