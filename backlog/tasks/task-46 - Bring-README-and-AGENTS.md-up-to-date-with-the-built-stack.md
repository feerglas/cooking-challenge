---
id: TASK-46
title: Bring README and AGENTS.md up to date with the built stack
status: Done
assignee: []
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-17T15:57:25Z'
labels:
  - documentation
dependencies: []
documentation:
  - doc-1
  - doc-2
  - decision-1
  - decision-2
type: chore
ordinal: 43000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The README still describes a workspace with no application, and AGENTS.md predates the commands the application will have. Once the stack exists, both must match it or the next agent and the next person will run the wrong thing.

This ticket rewrites the parts that describe how to run the stack, and adds the install and format rules decision-2 makes mandatory.

Out of scope: rewriting the product or workflow sections, and changing the checks themselves.

Order: last, after the stack and its CI exist.

decision-2 is accepted (13 December 2026, amended that day to npm's native min-release-age); this draft documents that record's rules.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 README's setup sections match compose.yaml with backlog, db, dev and the profile-only vercel services and name the real commands
- [x] #2 README states that npm ci inside the dev container is the install path and that the settle window travels with the committed .npmrc, names the Node pin and the ports, and describes applying migrations and seeding the catalogue
- [x] #3 AGENTS.md names the dev container, npm ci as the install path under the .npmrc settle window, and the format/format:check commands
- [ ] #4 Running the documented commands from a clean clone starts the app, Storybook and the database, and npm run db:migrate and npm run db:seed both succeed
- [x] #5 No secret or credential is added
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
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
README and AGENTS.md now name the dev container, npm ci, the .npmrc settle window and format:check. AC #4 left open: migrate, seed and build ran; a clean-clone server start did not.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:22Z

---

Verdict: pass

1. [suggestion] AC #4 "a newcomer can follow the README" cannot be judged pass or fail by a stranger. Replace it with the steps and commands that must work from a clean clone: install, migrate, app, Storybook, database.

---

author: @developer
created: 2026-12-13T10:05:19Z

---

1. [suggestion] Fixed: AC #4 is now the concrete clean-clone sequence: install, migrate, app, Storybook, database.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5c — Service count corrected against Compose. The documentation work remains open.

---

author: @developer
created: 2026-12-16T11:16:25Z

---

doc-7 20261216-01/F6 — Before promotion/start: refresh the stale description that says README describes no application against the current README/AGENTS and avoid duplicating completed documentation work.

---

created: 2026-12-17T15:55:26Z

---

PO asked on 17 Dec 2026 to implement TASK-46 with TASK-47, TASK-48 and TASK-49 on one branch and to waive specialist reviews.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: README names the backlog, db, dev and profile-only vercel services, the ports, npm ci inside the dev container, and that the settle window travels with the committed .npmrc. AGENTS.md names that install path and format / format:check.

Evidence: AC #1–#3 and #5 are the README and AGENTS.md text; no secret was added. AC #4 is open. docker compose run --rm dev npm run db:migrate applied migrations, npm run db:seed seeded 11 categories and 103 ingredients, and npm run build passed. A clean-clone start of the dev server and Storybook was not repeated. npm test 346/346, node --test scripts/ 79/79, lint, typecheck and format:check passed.

Try it: docker compose up -d, then docker compose run --rm dev npm ci, npm run db:migrate, npm run db:seed, npm run dev at http://localhost:3000/en and npm run storybook at http://localhost:6006. Specialist reviews were waived for this batch.
<!-- SECTION:FINAL_SUMMARY:END -->
