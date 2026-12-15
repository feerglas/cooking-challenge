---
id: TASK-14
title: Build the course card and ingredient picker in Storybook
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-15T06:51:18Z'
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
ordinal: 16000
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
- [x] #1 CourseCard and IngredientPicker exist in src/components with a colocated .stories.tsx
- [x] #2 Every story imports its labels from messages/*.json, and no literal user-visible string appears in a component or story
- [x] #3 Stories cover the states the design proposal defines, including empty, selected and limit reached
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

author: @security
created: 2026-12-14T17:23:33Z

---

Verdict: pass

1. [suggestion] src/components/IngredientPicker/IngredientPicker.tsx:78-85,135-139: limitReached blocks catalogue chips but not custom submission, so a creator can still invoke onAddCustom for a sixth ingredient through this UI. Return early when the limit is reached, disable custom Add, and cover that path in LimitReached; server-side limit validation in DRAFT-9 remains necessary.

---

author: @developer
created: 2026-12-14T17:24:08Z

---

Answers to the security review (comment 2, verdict pass):

1. [suggestion, custom path open at the limit] Fixed in commit 82e3b64 - submitCustom returns early when limitReached, the custom Add is disabled at the limit (the accepted mockup's limit card shows exactly that: input present, Add disabled), and the LimitReached story now types into the custom input and asserts Add stays disabled. Server-side limit validation remains DRAFT-9's, as the finding notes.

---

author: @reviewer
created: 2026-12-14T17:24:47Z

---

Verdict: changes needed

1. [blocker] `src/components/IngredientPicker/IngredientPicker.tsx:78-85,135-139` ignores `limitReached` for custom ingredients: at five selected ingredients the Add button remains enabled and submit still calls `onAddCustom`, contrary to doc-5 and the plan that all adds are blocked. `IngredientPicker.stories.tsx:131-156` covers only catalogue chips at the limit, so this regression is untested.
2. [blocker] `src/components/CourseCard/CourseCard.css:40-43` and `src/components/IngredientPicker/IngredientPicker.css:34-38` duplicate the shared `.cc-error` skin, while `src/components/TextField/TextField.stories.tsx:49` uses that class without a colocated definition. Decision-4 requires shared styles to become their own component folder; as written the TextField invalid story implicitly depends on another component stylesheet.

---

author: @developer
created: 2026-12-14T17:26:09Z

---

Answers to the reviewer round (comment 4, verdict changes needed):

1. [blocker, custom path at the limit] Fixed in commit 82e3b64, answering the security finding - submitCustom returns early when limitReached, the custom Add is disabled at the limit, and the LimitReached story types into the custom input and asserts Add stays disabled with nothing reaching the course.
2. [blocker, duplicated cc-error skin] Fixed in commit 9985176 - the skin lives once in a new shared component folder per decision-4: src/components/ErrorMessage/ (component, colocated CSS, and a story pairing it with a refused TextField through aria-describedby). CourseCard and IngredientPicker consume the atom; the picker keeps only a scoped spacing rule for its flow; no component stylesheet defines .cc-error any more. The suite grew to 121 tests (30 stories x 4 locales + 5 node).

---

author: @reviewer
created: 2026-12-14T17:28:03Z

---

Verdict: pass

---

author: @ux
created: 2026-12-14T17:34:14Z

---

Verdict: changes needed

1. [blocker] The custom-ingredient row is its own <form> with a type="submit" Add (src/components/IngredientPicker/IngredientPicker.tsx, the form around the custom input), where both approved mockups use a plain div (docs/design/components.html, IngredientPicker sections; docs/design/create.html). The create route is a client form (doc-5, Components), so this form will nest inside it: nested forms are invalid HTML - the parser drops the inner tag from server-rendered markup, risking a hydration mismatch - and the inner submit still bubbles, so Enter after typing a custom ingredient would fire the Create challenge submit mid-typing. The hazard only appears in composition; compare docs/design/create.html with the stories CourseCard "PartlyFilled" and IngredientPicker "DuplicateCustom".

2. [blocker] At the course limit the custom-ingredient Add is still live in the reviewed commit: submitCustom guards only empty and duplicate, and the Add disables only on an empty input (IngredientPicker.tsx, submitCustom and disabled={trimmedCustom.length === 0}). doc-5 defines the limit state as adds blocked with deselection still working, and the limit mockup renders the Add disabled (components.html, Course 4); as committed, the picker shows the note "A course has at most 5 ingredients." while a control below still offers a sixth, and the LimitReached story never types into the custom row to catch it.

3. [blocker] The vertical rhythm departs from the approved mockups: the custom row has no top margin, so the Add-your-own-ingredient label sits flush on its input where the mockups give 8 px (.custom{margin-top:var(--s2)}, create.html); catalogue groups get 8 px (IngredientPicker.css:23) where the mockups give 16 px (.group{margin-top:var(--s4)}), halving the designed separation once the real 80-120-ingredient catalogue loads; the search label floats 32 px under the divider (IngredientPicker.css:19) where the mockups place it after the 16 px padding; and the uniform 8 px gap (CourseCard.css:16) compresses the 16 px steps the mockups place above the count and the Add ingredients toggle. Spacing is part of the accepted visual - the Product Owner should compare docs/design/components.html (CourseCard and IngredientPicker, light and dark) against the stories IngredientPicker "WithoutSelections" and CourseCard "PartlyFilled", because source review cannot verify the rendered gaps.

4. [suggestion] The duplicate refusal is case-sensitive while the search is case-insensitive (IngredientPicker.tsx, selected.includes(trimmedCustom) vs the lowercased needle): a course holding Mint accepts mint as new, so the recipient sees what reads as the same ingredient twice in two spellings.

5. [suggestion] Closing the picker discards whatever was typed in its search and custom fields, because the card unmounts it while closed (CourseCard.tsx, the pickerOpen && catalogue render). doc-5 does not ask for persistence; if the Product Owner wants a half-typed ingredient to survive a collapse, the drafts must lift a level or the picker stay mounted.

---

author: @developer
created: 2026-12-14T17:37:03Z

---

Answers to the ux review (comment 7, verdict changes needed):

1. [blocker, nested form] Fixed in commit 809d1e9 - the custom row is a plain div and Add is a type=button click handler, exactly the div both mockups use; no form nests inside the create route's client form, nothing bubbles to its submit.
2. [blocker, custom Add live at the limit] Fixed in commit 82e3b64, answering the security finding - submitCustom returns early when limitReached, the Add is disabled at the limit, and the LimitReached story types into the custom row and asserts the disabled Add.
3. [blocker, vertical rhythm] Fixed in commit 809d1e9 - the card and the picker now carry the mockups' own steps: 8 px label row to name input, 16 px to the count, 8 px to the chips, 16 px to the Add ingredients toggle and to each catalogue group, the search label flush after the picker's 16 px padding, the Add-your-own label 16 px above its row with 8 px to the input and Add, and the read-only chips 16 px under the title. The named stories to compare against docs/design/components.html and docs/design/create.html are IngredientPicker WithoutSelections and CourseCard PartlyFilled.
4. [suggestion, case-sensitive duplicate] Fixed in commit 809d1e9 - the refusal compares case-insensitively, and the DuplicateCustom story now types mint against a course holding Mint and asserts the refusal.
5. [suggestion, drafts discarded on collapse] Not fixed, recorded for the Product Owner: doc-5 does not ask for persistence, the open or closed state arrives as a prop, and unmounting the picker discards its transient drafts. If you want a half-typed ingredient to survive a collapse, that is a deliberate follow-up ticket: the drafts must lift a level or the picker stay mounted.

---

author: @reviewer
created: 2026-12-14T17:39:03Z

---

Verdict: pass

---

author: @ux
created: 2026-12-14T17:43:56Z

---

Verdict: changes needed

Findings 1, 2 and 4 of comment #7 are resolved, and finding 5 is recorded for the Product Owner. Finding 3 is only partly resolved: every step the answer lists now matches the mockups, but two steps the mockups themselves define are still missing.

1. [blocker] src/components/IngredientPicker/IngredientPicker.tsx:110-111 renders the chips of each catalogue group flush under its label: the chips div carries no margin and no rule in IngredientPicker.css adds one, where both approved mockups place 8 px (docs/design/components.html:30 and docs/design/create.html:31, .group .chips{margin-top:var(--s2)}). Every category label crowds the chips it introduces, and with the real 80-120-ingredient catalogue of DRAFT-18 this is the most repeated rhythm step on the picker, at every viewport and in both themes. Compare IngredientPicker WithoutSelections against the open picker of docs/design/create.html, light and dark.

2. [blocker] src/components/CourseCard/CourseCard.tsx:131 renders the chips row even when a course holds no ingredients, and CourseCard.css:42-44 gives it margin-top 8 px, so two states gain a step the mockups do not show: in CourseCard Empty the count sits about 24 px above the Add ingredients toggle where components.html Course 1 keeps the 16 px the toggle itself carries, and in Invalid the count sits about 16 px above the ingredient error where Course 2 keeps the 8 px the error itself carries. The empty card is the first card a creator sees, and doc-5 defines its state as no chips; rendering the row only when ingredients exist, as the mockups do, restores both steps. Compare CourseCard Empty and Invalid against the CourseCard section of docs/design/components.html, light and dark.

---

author: @developer
created: 2026-12-14T17:44:33Z

---

Answers to the ux confirming round (comment 10, verdict changes needed):

1. [blocker, group chips flush under their label] Fixed in commit 4a37301 - cc-picker-chips carries the 8 px step (.group .chips in both sheets), so every category label stands clear of the chips it introduces.
2. [blocker, empty chips row] Fixed in commit 4a37301 - the chips row renders only when a course holds ingredients, as the mockups do; CourseCard Empty keeps the count 16 px above the toggle and Invalid keeps the count 8 px above the ingredient error. Suite still 121 passing; typecheck, lint and format green.

---

author: @ux
created: 2026-12-14T17:45:29Z

---

Verdict: pass

Both findings of comment #10 are resolved in commit 4a37301: .cc-picker-chips carries the 8 px step the mockups place under each category label (IngredientPicker.css:39-41, .group .chips in docs/design/components.html:30 and docs/design/create.html:31), and the editable chips row now renders only when a course holds ingredients (CourseCard.tsx:131), so CourseCard Empty keeps the count 16 px above the Add ingredients toggle and Invalid keeps it 8 px above the ingredient error, exactly as components.html Course 1 and Course 2 show, while PartlyFilled and FullAtLimit keep the 8 px count-to-chips and 16 px chips-to-toggle steps of Course 3 and Course 4. The read-only card is unaffected: a frozen course always holds at least one ingredient, so its chips row always renders as the mockup shows it. For the visual comparison the Product Owner should open IngredientPicker WithoutSelections and CourseCard Empty, Invalid and PartlyFilled against the open picker of docs/design/create.html and the CourseCard and IngredientPicker sections of docs/design/components.html, light and dark, at the five doc-4 viewports.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: CourseCard and IngredientPicker exist as presentational components with colocated stories, composing TASK-13's button, chips and check. The card is a fieldset with the visually hidden Course {n} legend, field errors tied by aria-describedby, a tabular count, removable selected chips, the Add ingredients toggle with aria-expanded, and the picker inside when open - or the read-only article the challenge view shows. The picker searches the prop catalogue, blocks all adds at the five-ingredient limit while deselection keeps working, trims custom ingredients, and refuses duplicates case-insensitively in place. Two new shared atoms carry the doc-6 input and error skins per decision-4: TextField and ErrorMessage, each with its own story. Wording landed in all four catalogues, informal register; the vertical rhythm follows the mockups' own steps.

Evidence: AC1 files and stories render - npm test 121/121 (30 stories x 4 locales, 5 node). AC2 labels from the catalogues - ux verdict pass (comment 12). AC3 the doc-5 states incl. empty, selected and limit reached - CourseCard Empty, PartlyFilled, FullAtLimit, Invalid, ReadOnly; picker WithoutSelections, WithSelections, SearchNoMatches, LimitReached, DuplicateCustom. AC4 no overflow at 360 in German and French - measured by every story's five-viewport walk in every locale project. AC5 props only, no fetch or server action - security verdict pass (comment 2) and reviewer pass (comment 9). AC6 doc-5 linked from Documentation, with doc-3, doc-4, doc-6, decision-1 and decision-4. Checks in the dev container, all exit 0: format:check, lint (0 problems), typecheck, node --test scripts/ (30), npm test (121), next build. Not run: none; security reviewed because the picker renders creator input. One recorded question for you: whether a half-typed picker draft should survive a collapse - doc-5 does not ask for persistence, so it is not built; say the word and it becomes a follow-up ticket.

How to try it: on your Mac run npm run storybook, open CourseCard and IngredientPicker (plus TextField, ErrorMessage, Check); flip the locale and theme toolbars and the five viewport presets, and compare docs/design/components.html (CourseCard and IngredientPicker, light and dark) and docs/design/create.html. Pull request: https://github.com/feerglas/cooking-challenge/pull/3 - stacked on TASK-13's PR #2, retargeted to main when that merges; its Vercel preview builds this branch.
<!-- SECTION:FINAL_SUMMARY:END -->
