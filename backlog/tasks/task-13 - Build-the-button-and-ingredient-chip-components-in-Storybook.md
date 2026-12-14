---
id: TASK-13
title: Build the button and ingredient-chip components in Storybook
status: To Do
assignee: []
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-14T12:50:04Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
  - doc-6
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-1 names the base components, and the design proposal fixes what they look like. This is the first of three component tickets: the two form primitives the creator flow uses everywhere, built in Storybook before any page exists.

The components are presentational: data arrives through props, and neither fetches data or calls a server action, because Storybook cannot render async Server Components or provide server actions.

Out of scope: CourseCard, IngredientPicker, LocaleSwitcher and ShareLinkPanel (the next two component tickets), the pages, and any data fetching.

Order: after the design proposal and Storybook. The creator flow needs this ticket.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Button and IngredientChip exist in src/components with a colocated .stories.tsx
- [ ] #2 Every story imports its labels from messages/*.json, and no literal user-visible string appears in a component or story
- [ ] #3 Stories cover the states the design proposal defines for these two components, including disabled and limit reached
- [ ] #4 No story overflows horizontally at 360 px in German and French
- [ ] #5 Neither component fetches data or calls a server action; data arrives through props only
- [ ] #6 The approved design proposal is linked from Documentation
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
created: 2026-12-13T10:00:01Z

---

Verdict: pass

1. [suggestion] DRAFT-1 AC #1 requires the design proposal to be linked from every interface ticket, and DRAFT-12 and DRAFT-13 carry that as an acceptance criterion; this draft does not. Add it, so doc-1 item 5 is visible on this ticket too.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #6 links the approved design proposal from Documentation.

---
<!-- COMMENTS:END -->
