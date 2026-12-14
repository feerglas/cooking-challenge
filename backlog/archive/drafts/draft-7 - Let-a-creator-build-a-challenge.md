---
id: DRAFT-7
title: Let a creator build a challenge
status: Draft
assignee: []
created_date: '2026-12-13T07:09:36Z'
updated_date: '2026-12-13T07:26:54Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This is the first half of the product the brief describes: a creator opens the site without signing in and builds a challenge out of named courses, each pinned to ingredients chosen from the shipped catalogue or added by hand, then finishes it.

The flow is the first real page that composes the components from Storybook, and its server action enforces the brief's limits. Nothing is shared yet: the link, the frozen read-only view and the abuse controls are the next ticket, so this one must be reviewable without them.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A creator can build and submit a challenge with 1 to 10 named courses, each with 1 to 5 ingredients
- [ ] #2 Submitting zero or eleven courses, or a course with zero or six ingredients, is refused with a message in the active locale
- [ ] #3 An ingredient added by hand and not in the catalogue is stored and shown
- [ ] #4 The same ingredient can be chosen in two different courses
- [ ] #5 The flow uses only components that have a story and works at every viewport in doc-4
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
