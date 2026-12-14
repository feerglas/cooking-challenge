---
id: DRAFT-21
title: Design the course illustration chooser and the extended character roster
status: Draft
assignee: []
created_date: '2026-12-14T13:31:09Z'
updated_date: '2026-12-14T13:34:44Z'
labels:
  - design
dependencies: []
references:
  - docs/setup.md#ui-designer
documentation:
  - doc-3
  - doc-4
  - doc-5
  - doc-6
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Product Owner's refinement of 14 December 2026 (TASK-12, comment 10) gave every course a decorative character: the creator picks one from the roster the application ships, or leaves the course on Auto, the default, which the creation write resolves once so the stored challenge never changes its characters. DRAFT-9 requires the chooser to be a labelled component with a Storybook story inside the course fieldset; DRAFT-7 stores the chosen id; DRAFT-10 shows the stored character on the shared view.

None of that can be promoted yet: the chooser is a new visual pattern with no approved mockup, so doc-1 item 5 blocks DRAFT-9, and the six characters approved in doc-6 cover only the challenge view while the roster must grow to at least twelve. This ticket is that missing design work.

The deliverable: the extended character artwork and chooser mockups under docs/design/ - the chooser closed and open in the course-card context, Auto default, a character picked, focus, both themes - plus a doc-6 update that carries the accepted roster and chooser states so the interface drafts build from one source. The design also settles how the stored character renders on the challenge view: inside CourseCard, beside it in the page, or as its own component.

Only the ui-designer role writes mockup HTML (docs/setup.md#ui-designer). Every run - creating, revising, or inspecting renders - is authorized individually by the Product Owner beforehand, never one blanket approval; the developer renders every revision at the five doc-4 viewports and the ui-designer inspects the renders.

Out of scope: component and route code, the schema (DRAFT-7 criterion 7), the creation write, and any change to the flows, layout or wording of doc-5 except deviations listed for the Product Owner to accept or refuse.

Order: promote before DRAFT-9 and before the chooser component ticket. No code-side dependency: the artwork can be drawn while the base components are built.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Mockup HTML under docs/design/ shows the chooser in the course-card context in its states - Auto default, closed and open, a character picked, focus visible - in the light and the dark theme
- [ ] #2 The roster offers at least twelve characters including the six approved in doc-6, and the Product Owner accepts the final set with the mockups
- [ ] #3 On acceptance doc-6 grows with the extended roster and the chooser states, so the interface drafts build from one source
- [ ] #4 Every ui-designer run was authorized individually by the Product Owner beforehand, and the ticket records each run
- [ ] #5 The final mockups were rendered at all five doc-4 viewports and inspected by the ui-designer from the renders, and the final HTML paths, opening instructions and inspection result are linked on the ticket
- [ ] #6 Any deviation from a rule of doc-5 or doc-6 is listed on the ticket for the Product Owner to accept or refuse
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
created: 2026-12-14T13:34:44Z

---

Archived 14 December 2026 by the developer: superseded before promotion. This draft was filed to commission the illustration design work, but a concurrent session produced it directly - docs/design/course-illustrations.html, ui-designer-inspected at all five doc-4 viewports in both themes, with the roster, chooser copy and deviations proposed for the Product Owner on DRAFT-9 (comments 5 and 6). The remaining recording step - growing doc-6 with the accepted design - moved into DRAFT-22, the chooser component ticket, so the board carries one ticket for the missing component instead of two.

---
<!-- COMMENTS:END -->
