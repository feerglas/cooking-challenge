---
id: TASK-16
title: Build the course illustration chooser in Storybook
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-14T13:31:16Z'
updated_date: '2026-12-14T20:30:23Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
  - doc-6
  - decision-3
  - decision-4
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-13, TASK-14 and TASK-15 build the six components decision-1 names, which doc-5 said no screen needs anything beyond. The Product Owner's refinement of 14 December 2026 added a seventh: the chooser inside the course fieldset, which DRAFT-9 criterion 12 requires to be a labelled component with a Storybook story, with 44 px targets and no hover dependence. The three component tickets predate the refinement, so none of them covers it.

The design it needs exists and is accepted: docs/design/course-illustrations.html - the chooser closed and expanded inside a course card, Auto as the default, a picked character, the twenty-four-character sheet - inspected by the ui-designer at all five doc-4 viewports in both themes across six individually Product Owner-authorized runs, with the roster, the chooser copy and the deviations accepted by the Product Owner on DRAFT-9 (see its visual handoff, deviations and acceptance comments).

This is the fourth component ticket, same pattern as the other three: presentational, built and reviewed in Storybook before the creator flow composes it, data arriving through props. The artwork is an asset layer, not component markup, per the Product Owner instruction of 14 December 2026 and the architect and reviewer challenges that specification passed the same day. Every character is one .tsx file in one central folder, src/illustrations/, exporting one typed React SVG component and nothing else: presentational props only (a className; the size and the scene wash assigned by the consuming component, because the accepted design ties washes to position, not to the character), a stable 160 x 100 viewBox, aria-hidden, and self-contained - no element ids and no shared-defs sprite, so one character can render many times on a page without collisions. Character names never live in the artwork: they are option labels, keyed by roster id in messages/*.json under criterion 2. One roster module is the single source: a typed id list importing no artwork, so the server-side write validation and the Auto pick pull no components, and a registry beside it mapping ids to components for consumers; every list - chooser options, stories, the DRAFT-9 criterion 2 validation, the Auto pick - derives from that one module. Consumers import and render the components inline, so the artwork is part of the server-rendered page HTML, not an <img> asset: an <img>-loaded SVG cannot inherit the doc-6 theme tokens, and a loader for .svg imports would be a new dependency in two build systems. Twenty-four small path-based characters are about 20 KB of SVG source beside the React runtime - negligible, so no lazy-loading machinery. Ids are permanent: exchanging a character means new artwork under the same id, and an id is never removed, because stored challenges render their stored id for as long as links live. The ticket also covers the character rendering the accepted design defines - inside the chooser, inside CourseCard, or as its own component - because DRAFT-9 criterion 7 and DRAFT-10 criterion 4 compose pages only from components that have a story. And it records the accepted design in doc-6, so every later draft builds from one source, the way TASK-12 recorded the visual language there.

The specification is complete: the Product Owner accepted the illustration design on DRAFT-9 on 14 December 2026, and the outline label this ticket carried while the design waited is removed.

Out of scope: the pages, data fetching, the creation write, the six components in the other three component tickets, and any new mockup run (the approved set stands; a revision needs its own individually authorized run).

Order: after the illustration design acceptance recorded on DRAFT-9; before the creator flow (DRAFT-9).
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
- [ ] #8 The twenty-four characters are one .tsx file each in one central folder, src/illustrations/, exporting one typed React SVG component and nothing else - presentational props only, a stable viewBox, aria-hidden, no element ids, no shared-defs references - and every consumer imports them from there, so exchanging a character means replacing its one file under the same id
- [ ] #9 One roster module is the single source of ids: a typed id list importing no artwork for the write validation and the Auto pick, and a registry mapping ids to components for consumers, with a test proving the registry matches the folder and holds exactly twenty-four ids including the six approved
- [ ] #10 A test asserts the rendered markup carries each character inline as an <svg> with no <img> and no external artwork URL, and that rendering one character twice produces no duplicate element ids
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Generate the twenty-four character components from the accepted mockup: one .tsx file each in src/illustrations/ (self-contained paths, every use inlined, no element ids, stable 160x100 viewBox, aria-hidden, cc- classes), plus the artwork folder's own illustration.css (pen stroke, fills, washes, sizes).
2. roster.ts: the typed id list importing no artwork (single source for the write validation, the Auto pick, chooser options and stories), with the accepted wash sequence; registry.ts mapping ids to components.
3. CourseIllustration: the character rendering - thumb (64, pill), panel (112) and full (144) sizes with the scene washes.
4. CourseIllustrationChooser: the fieldset disclosure after the ingredient controls - Illustration label, Auto option with no thumbnail and the helper sentence, radiogroup of the roster with 44 px options and no hover dependence, the picked character's thumbnail and name on the trigger; the roster and the current choice arrive through props.
5. Add the wording to all four catalogues: illustration, auto, the helper sentence and the twenty-four character names as option labels (informal register; the mockup's own German and French samples reused).
6. Tests: the registry matches the folder and holds exactly twenty-four ids including the six approved; the markup test proves inline svg, no img, no external artwork URL, and no duplicate element ids when one character renders twice.
7. Record the accepted design in doc-6 (roster incl. the six approved, chooser states and copy, the thumbnail token) and add --thumb to the token layer.
8. Checks in the dev container; reviews (reviewer, ux; security not applicable - no user input, links, secrets or dependencies); answer findings; one PR; In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Definition of Ready checked 14 Dec 2026: all seven items pass - the accepted illustration design is docs/design/course-illustrations.html with its inspection recorded on DRAFT-9 (comments 14 and 15) across six individually Product Owner-authorized runs, verdict pass at all five doc-4 viewports in both themes; decision-3 (artwork architecture) and decision-4 (CSS convention) accepted; the outline label removed after the acceptance; no open questions. The scope is the largest of the four component tickets by design: the artwork layer is twenty-four files by the Product Owner's own instruction.

Built on stacked branch task-16-course-illustration-chooser (on TASK-15). The twenty-four characters were generated from the accepted mockup by a one-off script run in the dev container (kept outside the repo): every <use> inlined (spark, smile, weight, maraca with transforms preserved), colour classes renamed to the cc- vocabulary, var() presentation attributes converted to style objects - one .tsx file per character in src/illustrations/, no element ids, stable 160x100 viewBox, aria-hidden, all reviewed as ordinary source. illustration.css carries the artwork skin (pen, fills, washes, 64px pill thumb / 112px panel / 144px full). roster.ts is the single typed id source importing no artwork, with the accepted wash sequence; registry.ts maps ids to components. CourseIllustration renders a character at the three accepted sizes (Roster story renders the whole sheet from the roster); CourseIllustrationChooser is the fieldset disclosure - Auto default with no thumbnail and the helper sentence, 25-option radiogroup with 44px targets, roving tab stop with arrows/Home/End, Escape and outside-tap close, focus returned to the trigger after a pick. Copy and the twenty-four names landed in all four catalogues, the mockup's own German and French samples kept. --thumb 64px added to the token layer; doc-6 records the accepted design (roster table with washes, chooser states and copy, thumbnail token). Checks in the dev container, all exit 0: format:check, lint (0 problems), typecheck, node --test scripts/ (30), npm test (184: node 12 - incl. the registry and markup tests - 43 stories x 4 locales), next build.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @cursor
created: 2026-12-14T14:00:19Z

---

Product Owner instruction, 14 December 2026: the illustrations must be stored in a central folder in the app and referenced in code from there, so they can be exchanged easily when needed. Recorded and specified below as a new acceptance criterion and a description sentence; the mockup under docs/design/ is exempt by its own rules (standalone, self-contained HTML), this concerns the application implementation.

---

author: @architect
created: 2026-12-14T14:19:07Z

---

Verdict: pass

1. [suggestion] decision-3, Consequences, last bullet: the route-level assertion that the artwork appears in the server-rendered HTML is allocated to DRAFT-9 and DRAFT-10, but only DRAFT-10 criterion 7 carries it; no DRAFT-9 criterion asserts the artwork appears in the create screen HTML (criterion 9 covers the creator's ability to pick, criterion 10 what the write stores). Name the DRAFT-9 criterion that will carry it, or scope the sentence to DRAFT-10, so the allocated check has a home a later session can find.
2. [suggestion] DRAFT-9 criterion 11 says the roster offers "at least twenty-four" characters, while decision-3 and TASK-16 criterion 9 pin exactly twenty-four (the registry test asserts exactly twenty-four ids). A later twenty-fifth character would satisfy DRAFT-9 and fail the TASK-16 test, so align the wording or record that the slack is deliberate.

---

author: @cursor
created: 2026-12-14T14:20:21Z

---

Answers to the decision-3 review findings (comment 2, verdict pass):

1. [suggestion, route-level assertion home] Fixed - the writing architect amended decision-3: the route-level artwork assertion belongs to the DRAFT-10 recipient view alone (criterion 7), and the consequences state why the create screen needs no such assertion - its artwork enters the DOM client-side through the same central components once the disclosure opens, so the TASK-16 component-level markup test already proves the pattern there.
2. [suggestion, at-least versus exactly twenty-four] Fixed - DRAFT-9 criterion 11 now says the shipped roster is exactly the twenty-four characters the Product Owner accepted with the chooser mockups, matching the TASK-16 registry test and decision-3. Adding a twenty-fifth character remains possible, as a deliberate ticket change rather than silent slack.

---

author: @cursor
created: 2026-12-14T14:22:33Z

---

decision-3 (Illustration artwork: central per-character components rendered inline) is accepted by the Product Owner saying so in chat on 14 December 2026 - the second of the two acceptance routes, direct statement rather than draft promotion. The record status is now accepted; the specification in this ticket and in DRAFT-9 and DRAFT-10 is the controlling one for the build.

---
<!-- COMMENTS:END -->
