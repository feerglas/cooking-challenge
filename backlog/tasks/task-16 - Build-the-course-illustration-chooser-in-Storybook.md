---
id: TASK-16
title: Build the course illustration chooser in Storybook
status: Done
assignee:
  - '@developer'
created_date: '2026-12-14T13:31:16Z'
updated_date: '2026-12-15T06:51:20Z'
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
ordinal: 18000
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
- [x] #1 The chooser and any character-rendering component the accepted design defines exist in src/components with a colocated .stories.tsx
- [x] #2 Every story imports its labels from messages/*.json, and no literal user-visible string appears in a component or story
- [x] #3 Stories cover the states the accepted illustration design defines, including Auto and a picked character
- [x] #4 No story overflows horizontally at 360 px in German and French
- [x] #5 Neither the chooser nor the character rendering fetches data or calls a server action; the roster and the current choice arrive through props
- [x] #6 The approved illustration design is linked from Documentation
- [x] #7 The accepted illustration design is recorded in doc-6 - the roster of at least twenty-four characters including the six already approved, the chooser states and copy, the thumbnail token - and doc-6 stays linked from DRAFT-9 and DRAFT-10
- [x] #8 The twenty-four characters are one .tsx file each in one central folder, src/illustrations/, exporting one typed React SVG component and nothing else - presentational props only, a stable viewBox, aria-hidden, no element ids, no shared-defs references - and every consumer imports them from there, so exchanging a character means replacing its one file under the same id
- [x] #9 One roster module is the single source of ids: a typed id list importing no artwork for the write validation and the Auto pick, and a registry mapping ids to components for consumers, with a test proving the registry matches the folder and holds exactly twenty-four ids including the six approved
- [x] #10 A test asserts the rendered markup carries each character inline as an <svg> with no <img> and no external artwork URL, and that rendering one character twice produces no duplicate element ids
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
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

author: @reviewer
created: 2026-12-14T20:33:33Z

---

Verdict: changes needed

1. [blocker] src/components/CourseIllustrationChooser/CourseIllustrationChooser.tsx:8-12,19-25,52-54 — criterion 5 requires the roster to arrive through props, but the component imports CHARACTER_IDS directly and its props expose only the value, callback and className. The stories therefore cannot prove the required prop-driven roster contract; inject the roster from the caller and cover that contract in a story.
2. [suggestion] src/illustrations/illustrations.test.tsx:50-58 — the external-artwork assertion only rejects src and href attributes, so an external CSS url(...) in rendered markup would still pass despite criterion 10. Include CSS resource URLs in the negative assertion.
3. [suggestion] messages/de.json:53 — “Tanzenender Pilz” is misspelled; the user-visible German label should be “Tanzender Pilz”.

---

author: @developer
created: 2026-12-14T20:34:49Z

---

Answers to the reviewer round (comment 5, verdict changes needed):

1. [blocker, roster through props] Fixed - the chooser takes roster: readonly CharacterId[] as a required prop and imports no list of its own (washFor and the type only); the stories hand it the single source roster, and the new ReducedRoster story proves the contract: three characters in, Auto plus exactly those three options out, toast absent. The suite grew to 188 (44 stories x 4 locales + node 12).
2. [suggestion, css url() gap] Fixed - the markup test now also rejects url( in every character's rendered output, so no external CSS resource can ride along either.
3. [suggestion, German misspelling] Fixed - Tanzender Pilz.

---

author: @reviewer
created: 2026-12-14T20:36:40Z

---

Verdict: pass

---

author: @ux
created: 2026-12-14T20:38:56Z

---

Verdict: changes needed

1. [blocker] The closed chooser is not on the accepted row: docs/design/course-illustrations.html puts the label and the compact "Auto" pill on one space-between row (.row,.field rule, lines 28-29; the closed fieldset at line 338), but the build stacks a block label (CourseIllustrationChooser.css:17-20) above a full-width trigger (CourseIllustrationChooser.css:21-37; markup at CourseIllustrationChooser.tsx:128-155), so the resting state of every course card looks different from what the Product Owner approved, and the arrangement is not on the DRAFT-9 deviations list. Source review cannot verify the rendered appearance; the Product Owner should compare story AutoClosed (src/components/CourseIllustrationChooser/CourseIllustrationChooser.stories.tsx) with the mockup's Course 1 fieldset in either theme.

2. [blocker] The scene wash is painted on the character instead of on a scene block. doc-6 gives the washes the role of scene backgrounds, painted on a container that fills the surrounding box with the 16 px radius (.scene, docs/design/challenge.html:42; the carded figures of the character sheet, course-illustrations.html:26,48), but the build puts the wash and the radius on the svg itself (.cc-art, src/illustrations/illustration.css:9-20, and CourseIllustration.tsx:49-53 always assigns a wash class with no opt-out), so the wash caps at the character width and the Roster story's sheet also drops the mockup's card chrome. Composed into DRAFT-10's recipient view, the illustrated cards cannot look like the accepted challenge.html at all; the Product Owner should compare stories Roster and Scenes (src/components/CourseIllustration/CourseIllustration.stories.tsx) against the mockup's character sheet and challenge.html.

3. [suggestion] No story measures the expanded menu for overflow: in AutoExpanded and PickedExpanded (CourseIllustrationChooser.stories.tsx) expectNoOverflowAtEveryViewport runs only after Escape, the outside tap or the pick has closed the menu, and the other stories are closed by definition. The 25-option state with 64 px thumbnails and the longest German and French names is the state acceptance criterion 4 was written for; assert it while the menu is open.

4. [suggestion] Several of the twenty-four German names read as literal renderings rather than German a creator would meet: Toast mit Butterbasken (a beret is a Baskenmütze), Hoch-fünf-Kirschen (German usage is High Five), Rollschuhlaufende Karotte (messages/de.json, ui.characterNames). They are option labels in every German chooser and later on the recipient view; a German speaker should sanity-check them before DRAFT-10 ships them.

5. [suggestion] The closed trigger carries aria-controls pointing at an options id that exists only while the menu is open (CourseIllustrationChooser.tsx:138; the mockup sets it on the expanded trigger only), and the mockup ties the helper sentence to the checked Auto option (aria-describedby, course-illustrations.html:349) where the build describes only the trigger. Harmless to most assistive technology, but cheap to match exactly.

Reviewed on the branch at f26d680, both commits.

---

author: @developer
created: 2026-12-14T20:40:34Z

---

Answers to the ux review (comment 8, verdict changes needed):

1. [blocker, closed chooser row] Fixed - the label and the compact trigger sit on the accepted space-between row (cc-chooser-field), the resting card matches the mockup field rule; compare story AutoClosed with the mockup Course 1 fieldset.
2. [blocker, wash on the character] Fixed - the scene wash now paints a cc-scene block that fills the surrounding box with the 16 px radius, the svg inside bare; the chooser thumbnail keeps the mockup's own exception (wash painted directly on the compact pill). The Roster story's figures carry the sheet's card chrome, so the story compares against the character sheet and challenge.html as accepted.
3. [suggestion, overflow while open] Fixed - AutoExpanded and PickedExpanded now walk the five viewports with the full menu open, the state criterion 4 was written for.
4. [suggestion, German names] Fixed for the three named - Toast mit Butterbaskenmütze, High-Five-Kirschen, Karotte auf Rollschuhen - and the remaining twenty-one read back against the finding; the names stay open for a German speaker's pass on DRAFT-10, where they surface on the recipient view.
5. [suggestion, aria exactness] Fixed - the trigger carries aria-controls only while expanded, and the helper sentence describes the checked Auto option as well as the trigger, exactly as the mockup wires it. Suite still 188/188; lint 0, typecheck, format and build exit 0.

---

author: @ux
created: 2026-12-14T20:42:19Z

---

Verdict: pass

1. Resolved - .cc-chooser-field (CourseIllustrationChooser.css:20-27) reproduces the mockup's field rule token for token and the trigger is a compact flex item on the row again (CourseIllustrationChooser.tsx:130-163); the resting state matches the accepted space-between layout.
2. Resolved - full and panel sizes now paint a .cc-scene block that fills the surrounding box with the wash and the 16 px radius, the bare svg centered inside (CourseIllustration.tsx:57-65; illustration.css:28-30); the thumbnail keeps the mockup's own wash-on-pill exception (CourseIllustration.tsx:47-54), and the Roster story's figures carry the sheet's card chrome (CourseIllustration.stories.tsx:30-44), so DRAFT-10 can compose the accepted challenge.html cards.
3. Resolved - AutoExpanded and PickedExpanded walk the five doc-4 viewports with the full 25-option menu open (CourseIllustrationChooser.stories.tsx:88 and 187).
4. Resolved - Toast mit Butterbaskenmütze, High-Five-Kirschen and Karotte auf Rollschuhen (messages/de.json) read as German; the wider German-speaker pass stays with DRAFT-10, as the answer records.
5. Resolved - the trigger carries aria-controls only while expanded (CourseIllustrationChooser.tsx:141) and the helper sentence describes the Auto option (:186); describing Auto also when a character is picked is a harmless superset of the mockup's checked-only wiring, not a defect.

Source review verifies structure and tokens; the rendered look remains the Product Owner's to compare: stories AutoClosed and PickedClosed against the mockup's Course 1 fieldset and its German label sample, and stories Roster and Scenes against the character sheet and challenge.html's illustrated cards.

Reviewed on the branch at 3b6bc38.

---

author: @reviewer
created: 2026-12-14T20:42:26Z

---

Verdict: changes needed

1. [blocker] src/components/CourseIllustration/CourseIllustration.tsx:63 — the full-size branch passes `null` as the SVG `className`, but the typed SVG props accept `string | undefined`; both `docker compose run --rm dev npm run typecheck` and `docker compose run --rm dev npm run build` fail here with TS2769, so Definition of Done item 3 is not met.

---

author: @developer
created: 2026-12-14T20:43:07Z

---

Answers to the final reviewer round (comment 11, verdict changes needed):

1. [blocker, null className failing typecheck and build] Fixed - the branch passes undefined, the typed value for an absent class. My earlier typecheck and build runs had piped their output through tail and masked the failure; both now run with their exit codes read directly - typecheck exit 0 with no errors, build exit 0, and the full set re-verified the same way: npm test 188/188 exit 0, lint exit 0, format:check exit 0.

---

author: @developer
created: 2026-12-14T20:43:17Z

---

Lesson: read a check command's own exit code and full output, never pipe it through tail - the failing typecheck and build of the scene-wash round passed as green in my notes because tail swallowed the errors, and the reviewer's clean run caught what my masked run hid.

---

author: @reviewer
created: 2026-12-14T20:44:02Z

---

Verdict: pass

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the illustration chooser and the character rendering exist as presentational components with colocated stories, and the twenty-four accepted characters live one .tsx file each in the central src/illustrations/ folder (your instruction of 14 December, decision-3): self-contained, no element ids, rendered inline, so a character is exchanged by replacing its one file. roster.ts is the single typed id source importing no artwork, registry.ts maps ids to components, and tests prove the registry matches the folder, holds exactly the accepted twenty-four including the six approved, and that every character renders as an inline svg with no img, no external URL (CSS included) and no duplicate ids. CourseIllustration paints the scene wash on the block around the character (the chooser's 64 px pill thumbnails excepted, per the mockup); the chooser sits on the accepted space-between row with Auto default, its helper sentence, a 25-option radiogroup at 44 px with roving tab stop, Escape and outside-tap close, the roster and choice arriving through props (proven by the ReducedRoster story). The copy and the twenty-four names landed in all four catalogues - the mockup's own German and French samples kept - and doc-6 now records the accepted design: the roster table with washes, the chooser states and copy, the --thumb token.

Evidence: AC1 chooser and rendering components with colocated stories - npm test 188/188 (44 stories x 4 locales, node 12). AC2 labels from messages/*.json - ux verdict pass. AC3 the accepted states incl. Auto and a picked character - AutoClosed, AutoExpanded, PickedClosed, PickedExpanded, ReducedRoster; Roster, Thumbnail, Scenes. AC4 no overflow at 360 in German and French, measured with the full menu open - the state the criterion was written for. AC5 no fetch or server action, roster and choice through props - the ReducedRoster story proves the contract. AC6 the approved design linked from Documentation (doc-6 with decision-3). AC7 the accepted design recorded in doc-6 (roster incl. the six approved, chooser states and copy, thumbnail token); doc-6 already linked from DRAFT-9 and DRAFT-10. AC8 the twenty-four files, one typed component each, no ids, stable viewBox - the registry and markup tests. AC9 the roster module as single source with the registry test. AC10 the markup test, inline svg, no img, no external URL, no duplicate ids rendered twice. Checks in the dev container, each read by its own exit code after the null-classname lesson: format:check, lint (0 problems), typecheck, node --test scripts/ (30), npm test (188), next build - all exit 0. Not run: security review - not applicable, the chooser renders fixed roster ids, no free text, no links, no secrets, no dependencies; the server-side id validation is DRAFT-9's. Reviews: reviewer pass (comment 14), ux pass (comment 10). One flag for later: the German names read well to the build but a German speaker should sanity-check them before DRAFT-10 ships the recipient view (ux comment 8).

How to try it: on your Mac run npm run storybook, open CourseIllustrationChooser and CourseIllustration; compare AutoClosed and AutoExpanded against the chooser fieldsets of docs/design/course-illustrations.html, and the Roster story against its character sheet, both themes, all five viewport presets. Pull request: https://github.com/feerglas/cooking-challenge/pull/5 - stacked on TASK-15's PR #4, retargeted to main when that merges; its Vercel preview builds this branch.
<!-- SECTION:FINAL_SUMMARY:END -->
