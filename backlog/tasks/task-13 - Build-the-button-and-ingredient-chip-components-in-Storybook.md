---
id: TASK-13
title: Build the button and ingredient-chip components in Storybook
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-14T16:45:31Z'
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Port the accepted doc-6 token layer into src/app/globals.css (colour roles light and dark, illustration colours, typography, spacing, shape, focus, the five motions with reduced-motion guards) - the foundation all four component tickets build on.
2. Build presentational Button (primary/secondary/danger/share families per doc-6, inline and full width, disabled, in flight with aria-busy) and IngredientChip (toggle unselected/selected/blocked via aria-pressed and aria-disabled, removable with the localized Remove {name}, read-only) in src/components: labels through next-intl, data and handlers through props, no fetch, no server action.
3. Add the ui labels the stories show to all four messages/*.json from doc-5's fixed main-action table; translate the remaining sentences informally (du, tu, tu).
4. Add a no-horizontal-overflow guard to .storybook/preview.tsx so every story in every locale run asserts the 360 px base case of AC #4; stories render fullscreen with play functions asserting each state.
5. Run the checks in the dev container: format:check, lint, typecheck, npm test, next build; fix what fails.
6. One branch task-13-*, one commit set; reviewer and ux review in parallel (security not applicable: no user input, share links, secrets or dependencies); answer findings; push one PR; In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Definition of Ready checked 14 Dec 2026: all seven items pass - the approved visual is docs/design/components.html with its inspection recorded in doc-6 at all five doc-4 widths in both themes; TASK-4, TASK-5 and TASK-12 are Done; no open questions, no outline label.

Built on branch task-13-button-and-ingredient-chip-components. globals.css now carries the full doc-6 token layer (colour roles light/dark via prefers-color-scheme with [data-theme] for Storybook review, illustration colours, typography, spacing, shape, focus, the five motions under a no-preference guard) - the foundation the other three component tickets build on. Button: primary/secondary/danger/share families, fullWidth true or phones (inline again from 768 per doc-5), disabled, busy (aria-busy). Chip: toggle (aria-pressed, aria-disabled when blocked), removable (aria-label from ui.removeIngredient), readonly. Stories render fullscreen with play assertions per state; ui labels added to all four catalogues (doc-5 fixed table verbatim; removeIngredient and courseLimitNote translated informally). vitest.config.ts pins the storybook browser instances to 360x800, and a temporary probe proved documentElement.clientWidth === 360 in the run before it was removed. Checks in the dev container, all exit 0: format, lint, typecheck, node --test scripts/ (30 pass), npm test (61 pass: node 5, 13 story files x 4 locale projects), next build.
<!-- SECTION:NOTES:END -->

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
