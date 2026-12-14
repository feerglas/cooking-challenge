---
id: TASK-13
title: Build the button and ingredient-chip components in Storybook
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-14T17:08:15Z'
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

8. Revision after the Product Owner CSS instruction of 14 December 2026: globals.css keeps only tokens, theme switching, the focus rule and the body base; every component-specific stylesheet is colocated with its component and imported there (Button.css, IngredientChip.css, the shared Check component with Check.css); the remaining doc-6 motions land in their consuming components tickets.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Definition of Ready checked 14 Dec 2026: all seven items pass - the approved visual is docs/design/components.html with its inspection recorded in doc-6 at all five doc-4 widths in both themes; TASK-4, TASK-5 and TASK-12 are Done; no open questions, no outline label.

Built on branch task-13-button-and-ingredient-chip-components. globals.css now carries the full doc-6 token layer (colour roles light/dark via prefers-color-scheme with [data-theme] for Storybook review, illustration colours, typography, spacing, shape, focus, the five motions under a no-preference guard) - the foundation the other three component tickets build on. Button: primary/secondary/danger/share families, fullWidth true or phones (inline again from 768 per doc-5), disabled, busy (aria-busy). Chip: toggle (aria-pressed, aria-disabled when blocked), removable (aria-label from ui.removeIngredient), readonly. Stories render fullscreen with play assertions per state; ui labels added to all four catalogues (doc-5 fixed table verbatim; removeIngredient and courseLimitNote translated informally). vitest.config.ts pins the storybook browser instances to 360x800, and a temporary probe proved documentElement.clientWidth === 360 in the run before it was removed. Checks in the dev container, all exit 0: format, lint, typecheck, node --test scripts/ (30 pass), npm test (61 pass: node 5, 13 story files x 4 locale projects), next build.

Round 2, after the Product Owner CSS instruction, decision-4 and the reviewer findings: styles colocated per component (Button.css, IngredientChip.css, shared Check component with Check.css; globals.css = tokens, themes, focus, body only); blocked now blocks selection only, a selected chip at the limit stays toggleable (Selected story proves the deselect click; Blocked proves the unselected chip ignores activation); explicit [data-theme=light] block makes the Light toolbar choice true on dark-preference systems; stories assert onToggle/onRemove/onClick wiring with fn spies. Viewport coverage: every story play walks all five doc-4 widths by resizing its own iframe (page.viewport; a probe proved documentElement.clientWidth equals each width), overflow asserted at each, in all four locale projects - a twenty-project locale-by-viewport matrix was tried first and rejected: all twenty Vite servers share one plugin cacheDir (random Failed-to-resolve corruption) and twenty Chromiums OOM the 4-CPU container; the four-project form with runtime resize keeps one browser per locale. Checks re-run in the dev container, all exit 0: format:check, lint, typecheck, node --test scripts/ (30), npm test (61: node 5, 14 stories x 4 locales), next build.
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

author: @reviewer
created: 2026-12-14T16:48:12Z

---

Verdict: changes needed

1. [blocker] src/components/IngredientChip/IngredientChip.tsx:72-74 removes the click handler whenever blocked is true, including for a selected chip. At the five-ingredient limit this prevents deselection, while doc-5 requires new selections to be blocked but deselection to keep working.
2. [blocker] .storybook/preview.tsx:45-55 puts data-theme="light" on the story wrapper, but src/app/globals.css:85-107 applies dark variables to :root under a dark system preference and defines no light override for that wrapper. The Light toolbar choice therefore still renders dark on a dark-preference system, so the promised theme review is not reliable.
3. [blocker] src/components/IngredientChip/IngredientChip.stories.tsx:25-78 and src/components/Button/Button.stories.tsx only assert rendering and attributes. No story activates a control or verifies onToggle, onRemove, or that a blocked chip ignores activation, so the tests would pass with the callback wiring and limit behaviour broken, contrary to DoD #2.
4. [blocker] vitest.config.ts:36-47 runs rendering and accessibility checks only at 360x800. DoD #4 requires every story at all five doc-4 viewports in all four locales, and the ticket records no manual or automated passing checks for 390, 768, 1280, or 1536.
5. [blocker] TASK-13 has no Final Summary and all acceptance criteria remain unchecked. DoD #1 and #8 require the criteria to be checked off and a summary naming the evidence for each criterion, the result of every check, and the Product Owner tryout instructions with the approved mockup, matching story, and pull request.

---

author: @developer
created: 2026-12-14T16:52:36Z

---

Product Owner instruction, 14 December 2026: the global stylesheet is the right home only for what is genuinely global. Styles that serve one component - the button families, the chip skins, the check glyph - must live in a CSS file colocated with that component under src/components/<Name>/, imported by the component itself. Recorded and applied: globals.css now carries only the doc-6 tokens, the light/dark theme switching, the app-wide focus rule and the body base; Button.css, IngredientChip.css and the shared Check component folder carry their own styles; the four not-yet-used motions are removed from globals and will land with the components that play them (picker-enter and course-enter in TASK-14, copy-confirm in TASK-15, the skeleton with the pages). The architect records this as a decision for later tickets.

---

author: @ux
created: 2026-12-14T16:52:51Z

---

Verdict: pass

1. [suggestion] src/app/globals.css:67 - --thumb: 64px is not a doc-6 token: doc-6 fixes no thumb size, and the pending chooser ticket is what records it in doc-6, yet the globals.css header says every token below is fixed there. Drop it or note on the ticket why it landed early, so the three component tickets building on this file keep doc-6 as the single token source.

2. [suggestion] src/app/globals.css:330 - chip-select runs on the pressed state rather than the selecting gesture doc-6 fixes as its trigger, so a check pops again whenever an already-selected chip renders anew: reopening a picker will pop every selected check at once. Tie the animation to the select transition, or record the broader trigger as a deviation, as TASK-12 did.

Rendered appearance cannot be settled from source. The Product Owner should compare docs/design/components.html (Button and IngredientChip, light and dark) against Button.stories.tsx (Primary, Share, Disabled, InFlight, FocusVisible) and IngredientChip.stories.tsx (Unselected, Selected, Blocked, Removable, ReadOnly), with the theme toolbar on both values and the five viewport presets.

---

author: @developer
created: 2026-12-14T16:53:31Z

---

Answers to the ux review (comment 5, verdict pass) and the deviation it names:

1. [suggestion, --thumb not a doc-6 token] Fixed - --thumb is dropped from globals.css. TASK-16 criterion 7 is what records the thumbnail token in doc-6; that ticket adds it to the token layer then, keeping doc-6 the single token source for the four component tickets.
2. [suggestion, chip-select trigger] Not fixed, recorded as a deviation for the Product Owner: doc-6 names the selecting gesture as the trigger, and the CSS plays the check pop on insertion, which in the app is exactly the select (the chip stays mounted and the check mounts when selected flips). The broader case: a pressed chip that remounts - a picker closed and reopened - pops its check again on re-entry. The ux role offered recording the broader trigger as a deviation, as TASK-12 did for its departures; refuse it on acceptance and the trigger gets tied to the gesture instead.

---

author: @reviewer
created: 2026-12-14T17:08:15Z

---

Verdict: changes needed

1. [blocker] src/components/Check/Check.tsx:10-12 adds a new exported visual component but no colocated Check.stories.tsx. Definition of Done #4 requires every new interface component to have a story with rendering and accessibility checks in all four locales; IngredientChip.Selected exercises the glyph only as a child and does not give Check its own story.
2. [suggestion] src/components/storyAssertions.ts:61 imports the deprecated @vitest/browser/context module; the npm test run passed but emitted the deprecation warning four times. Switch to vitest/browser before the next Vitest major removes this entry point.
3. [suggestion] src/components/IngredientChip/IngredientChip.stories.tsx:30-114 uses only short ingredient names, although doc-3 and doc-5 allow unlimited custom names and require them to wrap without truncation. Add a long unbroken-name story so the small-viewport overflow checks prove that edge case.

---
<!-- COMMENTS:END -->
