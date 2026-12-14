---
id: DRAFT-21
title: Build the illustration chooser component in Storybook
status: Draft
assignee: []
created_date: '2026-12-14T13:40:25Z'
updated_date: '2026-12-14T13:58:25Z'
labels:
  - frontend
dependencies: []
references:
  - docs/design/course-illustrations.html
documentation:
  - doc-4
  - doc-5
  - doc-6
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The illustration chooser is the seventh presentational component: the labelled disclosure inside each editable course card through which a creator sets the illustration of that course to one character from the shipped roster, or leaves it on Auto, the default. The design exists and passed its render inspection at its twelve-character size: docs/design/course-illustrations.html. The Product Owner refused that roster size on 14 December 2026: the twelve drawn characters stay and twelve additional characters get drawn, for a final roster of twenty-four, so the reference grows before this ticket builds from it.

This ticket builds the component and, per the recorded split on DRAFT-9, records the accepted design in doc-6: the twenty-four-character roster, the chooser section and the --thumb sizing token. The chooser follows the approved language (doc-6) and the fixed rules (doc-5): 20 px cards, lift shadow, pill options at 44 px, visible focus, nothing on hover, inside the Course {n} fieldset; the expanded roster uses the card available width in normal flow, not the language-menu 12rem width. The Auto option carries no thumbnail by design - the pick happens once, inside the creation write.

Out of scope: the creation write and its Auto resolution (DRAFT-9), the illustration column (DRAFT-7), the shared view (DRAFT-10), and drawing any new artwork - the roster ships with this component as inline SVG.

Order: after the Product Owner accepts the complete illustration design on DRAFT-9; alongside the other component tickets, before the creator flow composes it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The chooser renders closed and expanded, Auto the default marked by fill and checked state, every option 44 px with visible focus and check marks, in both themes
- [ ] #2 Every state has a Storybook story at all five doc-4 viewports in all four locales, with the rendering and accessibility checks passing
- [ ] #3 The twenty-four shipped characters render as 64 x 40 px thumbnails with their names as accessible labels, and the artwork stays aria-hidden decorative
- [ ] #4 The chooser works without hover, sits inside the course fieldset, and the expanded list uses the card width without horizontal scroll in any locale
- [ ] #5 The Auto option carries no thumbnail, and its helper copy ships translated per the doc-5 convention
- [ ] #6 doc-6 records the accepted chooser, the twenty-four-character roster and the --thumb token when this ticket builds them
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @cursor
created: 2026-12-14T13:58:25Z

---

Duplicate of the promoted TASK-16 (Build the course illustration chooser in Storybook), archived with that record. This draft was created because earlier comments on DRAFT-9 referenced a chooser component ticket that no file matched; the board had in fact promoted it as TASK-16. TASK-16 supersedes this draft: it also covers the character-rendering component the accepted design defines. Every DRAFT-21 reference in the DRAFT-9 and DRAFT-10 order lines is being repointed to TASK-16.

---
<!-- COMMENTS:END -->
