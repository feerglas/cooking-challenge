---
id: TASK-16
title: Build the course illustration chooser in Storybook
status: To Do
assignee: []
created_date: '2026-12-14T13:31:16Z'
updated_date: '2026-12-14T13:58:56Z'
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
TASK-13, TASK-14 and TASK-15 build the six components decision-1 names, which doc-5 said no screen needs anything beyond. The Product Owner's refinement of 14 December 2026 added a seventh: the chooser inside the course fieldset, which DRAFT-9 criterion 12 requires to be a labelled component with a Storybook story, with 44 px targets and no hover dependence. The three component tickets predate the refinement, so none of them covers it.

The design it needs exists and is accepted: docs/design/course-illustrations.html - the chooser closed and expanded inside a course card, Auto as the default, a picked character, the twenty-four-character sheet - inspected by the ui-designer at all five doc-4 viewports in both themes across six individually Product Owner-authorized runs, with the roster, the chooser copy and the deviations accepted by the Product Owner on DRAFT-9 (see its visual handoff, deviations and acceptance comments).

This is the fourth component ticket, same pattern as the other three: presentational, built and reviewed in Storybook before the creator flow composes it, data arriving through props. It also covers the character rendering the accepted design defines - inside the chooser, inside CourseCard, or as its own component - because DRAFT-9 criterion 7 and DRAFT-10 criterion 4 compose pages only from components that have a story. And it records the accepted design in doc-6, so every later draft builds from one source, the way TASK-12 recorded the visual language there.

The specification is complete: the Product Owner accepted the illustration design on DRAFT-9 on 14 December 2026, and the outline label this ticket carried while the design waited is removed.

Out of scope: the pages, data fetching, the creation write, the six components in the other three component tickets, and any new mockup run (the approved set stands; a revision needs its own individually authorized run).

Order: after the Product Owner accepts the illustration design proposed on DRAFT-9 (comments 5 and 6); before the creator flow (DRAFT-9).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The chooser and any character-rendering component the accepted design defines exist in src/components with a colocated .stories.tsx
- [ ] #2 Every story imports its labels from messages/*.json, and no literal user-visible string appears in a component or story
- [ ] #3 Stories cover the states the accepted illustration design defines, including Auto and a picked character
- [ ] #4 No story overflows horizontally at 360 px in German and French
- [ ] #5 Neither the chooser nor the character rendering fetches data or calls a server action; the roster and the current choice arrive through props
- [ ] #6 The approved illustration design is linked from Documentation
- [ ] #7 The accepted illustration design is recorded in doc-6 - the roster of at least twenty-four characters including the six already approved, the chooser states and copy, the thumbnail token - and doc-6 stays linked from DRAFT-9 and DRAFT-10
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
