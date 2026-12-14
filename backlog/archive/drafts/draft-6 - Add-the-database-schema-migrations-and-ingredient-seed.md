---
id: DRAFT-6
title: Add the database schema, migrations and ingredient seed
status: Draft
assignee: []
created_date: '2026-12-13T07:09:36Z'
updated_date: '2026-12-13T07:26:53Z'
labels:
  - database
dependencies: []
documentation:
  - doc-3
  - decision-1
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The brief's rules (1 to 10 courses, 1 to 5 ingredients per course, the same ingredient in several courses, a challenge frozen once the link is sent) have to live somewhere the application cannot silently break, and the shipped ingredient catalogue has to reach the database.

This ticket is the schema and its migrations, plus the seed that loads `data/ingredients.json` by stable slug so that a reseed never deletes an ingredient a creator added. Drizzle owns the schema; `drizzle-kit migrate` applies it against `DIRECT_URL`.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 drizzle.config.ts and committed migrations under drizzle/ create the schema for challenges, courses, catalogue ingredients and the per-course ingredient relation
- [ ] #2 npm run db:migrate applies the migrations to an empty database and is safe to run twice
- [ ] #3 The seed loads data/ingredients.json grouped by category, upserting by slug
- [ ] #4 Reseeding preserves an ingredient a creator added and never deletes one in use
- [ ] #5 Tests assert that 1 to 10 courses and 1 to 5 ingredients per course are enforced through the data-access module, and that an ingredient may repeat across courses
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
