---
id: DRAFT-5
title: Build the first six base components in Storybook
status: Draft
assignee: []
created_date: '2026-12-13T07:09:36Z'
updated_date: '2026-12-13T07:26:53Z'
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
decision-1 names the first six base components and the rule that a page may only use a component that already has a story. This ticket builds those six in Storybook, reviewed at every viewport in doc-4 and in all four languages, before any page exists.

The components are presentational: data arrives through props, and none of them fetches data or calls a server action, because Storybook cannot render async Server Components or provide server actions. Pages compose them later.

Components: Button, CourseCard, IngredientChip, IngredientPicker, LocaleSwitcher, ShareLinkPanel.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each of Button, CourseCard, IngredientChip, IngredientPicker, LocaleSwitcher and ShareLinkPanel exists in src/components with a colocated .stories.tsx
- [ ] #2 Every story renders at every viewport in doc-4, in all four locales
- [ ] #3 Accessibility checks pass on every story
- [ ] #4 No component fetches data or calls a server action; data arrives through props only
- [ ] #5 The LocaleSwitcher story shows the rendered copy changing with the selected locale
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
