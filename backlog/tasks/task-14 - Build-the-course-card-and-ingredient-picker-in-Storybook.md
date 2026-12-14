---
id: TASK-14
title: Build the course card and ingredient picker in Storybook
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-14T17:22:11Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
  - doc-6
  - decision-4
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Build presentational IngredientPicker: search input, one group per catalogue category with wrapping toggle chips, Add your own ingredient with input and secondary Add; at the course limit adds are blocked while removal keeps working; a duplicate custom ingredient is refused with the localized message; the catalogue arrives through props. Colocated IngredientPicker.css, cc-picker-enter under the reduced-motion guard (decision-4).
2. Build presentational CourseCard: the editable fieldset with the visually hidden Course {n} legend, the name input with field errors, the count, selected chips as removable, the Add ingredients toggle with aria-expanded, the picker inside when open (open or closed arrives as a prop); the read-only article variant. Colocated CourseCard.css with cc-course-enter.
3. Add the doc-5 wording keys to all four catalogues (informal du, tu, tu).
4. Stories for every doc-5 state, fullscreen, using the shared viewport-walk helper; play functions assert states, handler wiring and overflow at all five widths in every locale project.
5. Checks in the dev container: format:check, lint, typecheck, npm test, next build; fix what fails.
6. Reviews on the stacked branch: reviewer, ux and security (the picker renders what the creator types); answer findings; one PR; In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Definition of Ready checked 14 Dec 2026: all seven items pass - same accepted-design basis as TASK-13 (docs/design/components.html, inspection recorded in doc-6), TASK-2/TASK-5/TASK-12 Done, no open questions, no outline label; decision-4 added to Documentation because the colocated-CSS convention now governs this ticket too.

Built on stacked branch task-14-course-card-and-ingredient-picker (on top of TASK-13). CourseCard: editable fieldset with the visually hidden Course {n} legend, name TextField with the field errors tied by aria-describedby, tabular count, selected chips as removable, the Add ingredients toggle with aria-expanded, the picker inside when open (open/closed a prop); read-only article variant for the challenge view; justAdded plays course-enter only for cards appended after first render, so nothing animates on page load (doc-6). IngredientPicker: search filters the prop catalogue, limit note + blocked chips at 5 while deselection keeps working, custom ingredient trimmed on add and refused in place when duplicate, Add disabled while empty. TextField is a new shared atom (the doc-6 input skin) with its own story, per decision-4 shared styles become component folders. New wording keys in all four catalogues, informal register. Test-run discovery: enter animations (opacity from 0) raced the visibility assertions, so the storybook projects now emulate reduced motion via the Playwright context - the guards are genuinely exercised and fresh mounts are visible at once. Checks in the dev container, all exit 0: format:check, lint (0 problems), typecheck, node --test scripts/ (30), npm test (117: node 5, 28 stories x 4 locales), next build.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:12Z

---

Verdict: pass

---
<!-- COMMENTS:END -->
