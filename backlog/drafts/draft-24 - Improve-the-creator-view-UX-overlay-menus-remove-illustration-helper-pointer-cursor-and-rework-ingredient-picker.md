---
id: DRAFT-24
title: >-
  Improve the creator view UX: overlay menus, remove illustration helper,
  pointer cursor and rework ingredient picker
status: Draft
assignee: []
created_date: '2026-12-16T07:15:28Z'
updated_date: '2026-12-16T07:32:38Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-9
type: enhancement
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up from the Product Owner's deep review of the creator view (`/[locale]`, TASK-25).

- The language switcher stays the existing dropdown, visually unchanged. Its open menu must be positioned absolutely relative to its trigger so opening or closing it does not shift the rest of the layout down.
- The illustration chooser keeps its existing design and visuals, visually unchanged. When opened, its list must be positioned absolutely relative to the chooser so the course card and page do not shift down, and the opened list must be scrollable so all options stay reachable.
- Remove the illustration helper sentence "Wir wählen einmal eine Figur aus, wenn du die Challenge erstellst." and its equivalents in all four locales. The Illustration label and Auto option stay.
- Interactive elements on the creator view should use `cursor: pointer`. The Product Owner stated this as their opinion and asked the team to challenge it if needed; confirm the rule with the team during design and record the outcome.
- The ingredient chooser usability is judged low: people will not understand how to use it. ui-designer should rework it into a clearer interaction; the rework may change or add user-facing copy.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Opening or closing the existing language-switcher dropdown moves no other element and changes no layout height at the five doc-4 viewports in all four locales; its open menu is positioned absolutely relative to its trigger, stays within the viewport and keeps its existing visual design and keyboard and outside-click behaviour
- [ ] #2 Opening or closing the existing illustration chooser shifts neither the course card nor surrounding content; its open list is positioned absolutely relative to the chooser, scrolls vertically when it does not fit the available space, causes no horizontal overflow at all five doc-4 viewports in all four locales, keeps its existing visual design and stays keyboard operable
- [ ] #3 The illustration helper sentence and its illustrationHelper keys are removed from all four message catalogues, with no remaining story or test references
- [ ] #4 Every interactive element on the creator view uses cursor: pointer where appropriate; the team confirms or challenges the Product Owner rule and the decision is recorded on this ticket
- [ ] #5 The ingredient chooser has a reworked design produced by ui-designer and approved by the Product Owner that makes searching, selecting and adding ingredients understandable
- [ ] #6 The built creator view implements the reworked ingredient chooser and passes the existing checks at all five doc-4 viewports in all four locales
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->
