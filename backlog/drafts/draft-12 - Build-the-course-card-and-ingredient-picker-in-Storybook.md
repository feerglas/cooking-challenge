---
id: DRAFT-12
title: Build the course card and ingredient picker in Storybook
status: Draft
assignee: []
created_date: '2026-12-13T09:53:36Z'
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
The design proposal names the components, and decision-1 fixes the first set. This is the second component ticket: the two the creator uses to see a course and to choose its ingredients, built and reviewed in Storybook before the page exists.

The components are presentational: data arrives through props, and neither fetches data or calls a server action, because Storybook cannot render async Server Components or provide server actions.

Out of scope: the pages, data fetching, and the components in the other two component tickets.

Order: after the design proposal and Storybook. The creator-flow ticket needs this one.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 CourseCard and IngredientPicker exist in src/components with a colocated .stories.tsx
- [ ] #2 Every story imports its labels from messages/*.json, and no literal user-visible string appears in a component or story
- [ ] #3 Stories cover the states the design proposal defines, including empty, selected and limit reached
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
created: 2026-12-13T10:00:12Z

---

Verdict: pass

---
<!-- COMMENTS:END -->
