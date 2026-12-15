---
id: TASK-13
title: Build the button and ingredient-chip components in Storybook
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-15T06:47:59Z'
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
ordinal: 15000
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
- [x] #1 Button and IngredientChip exist in src/components with a colocated .stories.tsx
- [x] #2 Every story imports its labels from messages/*.json, and no literal user-visible string appears in a component or story
- [x] #3 Stories cover the states the design proposal defines for these two components, including disabled and limit reached
- [x] #4 No story overflows horizontally at 360 px in German and French
- [x] #5 Neither component fetches data or calls a server action; data arrives through props only
- [x] #6 The approved design proposal is linked from Documentation
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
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

decision-4 (CSS architecture: global tokens, colocated component styles) is accepted by the Product Owner saying so in chat on 15 December 2026 - the second of the two acceptance routes, direct statement rather than draft promotion. The record status is now accepted; the specification it carries is the controlling one for TASK-14, TASK-15, TASK-16 and the page tickets.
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

author: @developer
created: 2026-12-14T17:09:53Z

---

Answers to the second reviewer round (comment 7, verdict changes needed):

1. [blocker, Check without a story] Fixed - src/components/Check/Check.stories.tsx adds the colocated story: the glyph beside the catalogue label that will carry it in TASK-15, asserting the label renders in the active locale, that the glyph is present and aria-hidden, and the five-viewport overflow walk. The suite grew to 69 tests (16 stories x 4 locales + 5 node).
2. [suggestion, deprecated import] Fixed - the resize helper imports vitest/browser, the supported entry point; the deprecation warning no longer appears in the run.
3. [suggestion, long unbroken name] Fixed - LongUnbrokenName in IngredientChip.stories.tsx: a 66-character unbroken custom ingredient as a removable chip, its accessible name the whole localized Remove sentence, overflow-walked at all five widths to prove overflow-wrap anywhere and no truncation (doc-3 has no cap, doc-5 wraps).

---

author: @architect
created: 2026-12-14T17:10:01Z

---

Verdict: changes needed

1. [blocker] decision-4 claims, in Context ("the cc- vocabulary of the accepted mockups"), Decision ("they mirror the accepted mockup CSS") and Alternatives 2-3 ("the accepted mockups and their inspection record speak in cc- classes"), that the cc- class names come from the accepted mockups; no cc- string exists anywhere in docs/design/*.html - the mockups speak their own short names (components.html:76 class="primary", :87 class="check" and class="remove"). The prefix is a TASK-13 convention the tests assert (IngredientChip.stories.tsx:58), and the collision-guard consequence leans on the false claim ("only the cc- prefix and the mockup vocabulary guard"); accepting the record would put a wrong justification into the accepted set. Reword to the honest basis: the mockups are the visual source, the cc- prefix is the application convention, and only the prefix guards collisions.

2. [suggestion] decision-4 Decision names the shipped keyframe prefixed (cc-chip-select in IngredientChip.css:41) but the four future ones in unprefixed doc-6 form (picker-enter and course-enter in TASK-14, copy-confirm in TASK-15, skeleton-breathe with the pages), while the first TASK-13 draft prefixed all five (cc-picker-enter, commit e254988) and keyframes share the global namespace the record says only the prefix guards. State one keyframe naming rule so TASK-14, TASK-15 and the page tickets need not guess.

3. [suggestion] decision-4 Alternative 3 rejects Tailwind utilities for component skins but never names what remains of the accepted decision-1 stack choice "Tailwind CSS 4": globals.css:1 keeps @import "tailwindcss", the scaffolded page (src/app/[locale]/page.tsx:17-29) and the story wrappers (Button.stories.tsx:29) are written in utilities, and the Decision placement rule names only src/components/<Name>/, never where a page's own styles live. One sentence fixing that boundary removes the question for the page tickets.

---

author: @reviewer
created: 2026-12-14T17:11:51Z

---

Verdict: changes needed

1. [blocker] backlog/decisions/decision-4 - CSS-architecture-global-tokens-colocated-component-styles.md:14,24,32,40-41 still claims that the cc- vocabulary comes from the accepted mockups, but no cc- string exists in docs/design/*.html. The false rationale and collision-guard claim from architect comment #9 remain unanswered, so Definition of Done items 5 and 7 are not met.

---

author: @architect
created: 2026-12-14T17:12:34Z

---

decision-4 amended after review comment #9:

1. [blocker] Amended: every mockup claim is now true - the mockups are the visual source the skins port, components.html speaks its own short names (class="primary", class="check", class="remove") and no cc- string exists in docs/design/, so the cc- prefix is an application convention TASK-13 introduced that alone guards collisions.
2. [suggestion] Amended: one keyframe rule - every keyframe the application defines is cc- prefixed (cc-chip-select now; cc-picker-enter and cc-course-enter with TASK-14, cc-copy-confirm with TASK-15, cc-skeleton-breathe with the pages), while doc-6 names the motion, not the identifier.
3. [suggestion] Amended: the boundary is stated - Tailwind utilities stay the tool for layout and spacing composition in JSX (decision-1 stands, globals.css keeps @import "tailwindcss"), a component skin reads in one colocated CSS file, and a page route places its own styles in a CSS file colocated with the route, imported by the page.

---

author: @developer
created: 2026-12-14T17:13:00Z

---

Answers to the third reviewer round (comment 10, verdict changes needed):

1. [blocker, decision-4 mockup claims] Fixed - the writing architect amended the record (commit a3f724d, with the amendment answering the three architect findings in comment 11): the mockups are now named as the visual source the skins port, not a naming source, with components.html's own short classes quoted; the cc- prefix is stated as an application convention TASK-13 introduced that alone guards collisions; the keyframe rule is one (every keyframe cc- prefixed) and the Tailwind boundary is stated for the page tickets. The reviewing architect is confirming the amended record.

---

author: @architect
created: 2026-12-14T17:14:25Z

---

Verdict: pass

1. [resolved] The mockup claims are now true in Context, Decision, Consequences and Alternatives 2-3: verified that no cc- string appears anywhere in docs/design/, that components.html speaks its own short names (:76 class="primary", :87 class="check" and class="remove"), and that the cited assertion still reads chip.querySelector(".cc-check") at IngredientChip.stories.tsx:58.
2. [resolved] One keyframe rule: every keyframe cc- prefixed - cc-chip-select matches the shipped IngredientChip.css:41, and cc-picker-enter, cc-course-enter, cc-copy-confirm, cc-skeleton-breathe match the first TASK-13 draft (commit e254988); "doc-6 names the motion, not the keyframe identifier" agrees with the unprefixed motion table of doc-6.
3. [resolved] The boundary is stated and matches the code: globals.css:1 keeps @import "tailwindcss" with the stack choice of decision-1 standing, the scaffolded page and story wrappers use utilities for layout only, skins read in colocated CSS, and the page-route rule names where page styles live.

---

author: @reviewer
created: 2026-12-14T17:14:56Z

---

Verdict: pass

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: Button and IngredientChip exist as presentational components with colocated stories - the first components on the accepted design. globals.css carries the doc-6 token layer only (colour roles light and dark, illustration colours, typography, spacing, shape, focus, body); per decision-4, your instruction of 14 December, component skins live in colocated CSS files - Button.css, IngredientChip.css, the shared Check component folder. The ui labels from doc-5's fixed table landed in all four catalogues. Every story runs in en, de, fr and it, and each play function walks its own iframe through the five doc-4 viewports asserting no horizontal overflow.

Evidence: AC1 files exist and render - npm test, 69/69 (16 stories x 4 locales, 5 node). AC2 labels from the catalogues - ux verdict pass (comment 5). AC3 all doc-5 states incl. disabled and limit reached - Button: Default, Primary, FullWidth, Danger, Share, Disabled, InFlight, FocusVisible; chip: Unselected, Selected (deselect still works at the limit), Blocked, Removable, ReadOnly, LongUnbrokenName. AC4 no overflow at 360 in German and French - measured by the viewport walk; a temporary probe proved each exact width before removal. AC5 props only, no fetch or server action - reviewer verdict pass (comment 14). AC6 doc-5 linked from Documentation, with doc-3, doc-4, doc-6, decision-1 and decision-4. Checks in the dev container, all exit 0: format:check, lint, typecheck, node --test scripts/ (30 pass), npm test (69 pass), next build. Not run: security review - not applicable, no user input, share links, secrets, database or dependencies. Reviews: reviewer pass (comment 14), ux pass (comment 5), architect pass on decision-4 (comment 13). Deviation awaiting your acceptance: a pressed chip that remounts (a picker closed and reopened) pops its check again; refuse it and the trigger gets tied to the gesture instead.

How to try it: on your Mac run npm run storybook, open Button, IngredientChip and Check; flip the locale and theme toolbars and the five viewport presets, and compare docs/design/components.html (Button and IngredientChip, light and dark). Pull request: https://github.com/feerglas/cooking-challenge/pull/2 - its Vercel preview builds this branch.
<!-- SECTION:FINAL_SUMMARY:END -->
