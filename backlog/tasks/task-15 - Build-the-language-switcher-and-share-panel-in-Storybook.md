---
id: TASK-15
title: Build the language switcher and share panel in Storybook
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-15T06:51:19Z'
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
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The design proposal names the components, and decision-1 fixes the first set. This is the third component ticket: the language switcher every page shows, and the share panel the creator sees once a challenge exists.

Both are presentational. The switcher changes the locale through next-intl and the mocked router the Storybook setup provides; the story asserts the target locale, and the real switch is verified by the end-to-end test in DRAFT-15. The panel receives the finished link as a prop and never builds it.

Out of scope: the pages, data fetching, and the components in the other two component tickets.

Order: after the design proposal and Storybook. The share view needs ShareLinkPanel.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 LocaleSwitcher and ShareLinkPanel exist in src/components with a colocated .stories.tsx
- [x] #2 The LocaleSwitcher story switches between en, de, fr and it and renders the translated copy
- [x] #3 The ShareLinkPanel story shows a long token URL without horizontal overflow at 360 px and labels the copy action
- [x] #4 Every story imports its labels from messages/*.json
- [x] #5 Neither component fetches data; the link arrives as a prop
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
1. Extend the Storybook preview decorator with the framework router mocks (createNavigation + useRouter returning the shared mock router), so a story can assert the locale the switcher navigates to.
2. Build presentational LocaleSwitcher: the doc-6 disclosure (current language name, ui edge, CSS chevron, aria-expanded, aria-controls, the Language: {name} label) opening a radiogroup menu of the four native names - 44 px options, active in the selected fill with the Check, roving tabindex and arrow-key movement, switching through next-intl router push. Colocated CSS, no motion (doc-6 gives the menu none).
3. Build presentational ShareLinkPanel: the success-bordered aside with its heading, the link as a prop in a wrapping url block (user-select all), the full-width share-family Copy link button that becomes Copied with the Check, each announced by an aria-live polite region, and the copy-failed message; cc-copy-confirm under the reduced-motion guard.
4. Add the wording keys to all four catalogues (informal du, tu, tu; language names in their own language everywhere).
5. Stories for every doc-5 state with play functions asserting the switch targets, the announced copy states and the five-viewport overflow walk.
6. Checks in the dev container; reviews (reviewer, ux, security - the panel renders the share link); answer findings; one PR; In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Definition of Ready checked 14 Dec 2026: all seven items pass - docs/design/components.html (LocaleSwitcher with all four active languages and ShareLinkPanel, light and dark) with its inspection recorded in doc-6, doc-5 fixes the copy, TASK-2/5/12/13/14 provide the foundation, no open questions; decision-4 added to Documentation for the colocated-CSS convention.

Built on stacked branch task-15-language-switcher-and-share-panel (on TASK-14). LocaleSwitcher: the doc-6 disclosure (ui edge, CSS chevron down/up, Language: {name} aria-label) opening the radiogroup menu - 44 px options in their own names from the catalogues (identical in all four, doc-5: a language is always named in itself), the active option in the selected fill with the Check, roving tabindex with arrows and Home/End, focus landing on the checked option on open, no motion (doc-6 gives the menu none). Switching pushes the next-intl pathname with the target locale - first draft pushed a pre-prefixed path and next-intl doubled it (/en/en), caught by the Switches story assertion; the story now asserts the mock router receives each of /en /de /fr /it. ShareLinkPanel: success-bordered aside, link as a prop in the wrapping select-all block, share-family Copy link becoming Copied with the Check under cc-copy-confirm, aria-live polite feedback region carrying the failed message; plays stub navigator.clipboard deterministically. Preview decorator now initializes the framework router mocks (createNavigation + useRouter to the shared mock). One-off hang of a full-suite run (frozen output, 3 GiB container) killed and not reproducible; the suite runs 145/145 in 7 s. Checks in the dev container, all exit 0: format:check, lint (0 problems), typecheck, node --test scripts/ (30), npm test (145: node 5, 35 stories x 4 locales), next build.

Final-state record, superseding the earlier 145/35 line above (the suite grew by the FocusVisible story and the fidelity round landed): npm test 149/149 (node 5, 36 stories x 4 locales) in 7.5s; format:check, lint 0 problems, typecheck, node --test scripts/ 30 pass, next build - all exit 0 in the dev container.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:15Z

---

Verdict: pass

1. [suggestion] AC #2 asks the Storybook story to switch the locale, but DRAFT-6 AC #5 provides only a mocked next/navigation, so the story can assert the target, not a real switch. Name where the real switch is verified: DRAFT-5 covers the cookie at / and DRAFT-15 does not cover locale, so today nothing does.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed elsewhere: DRAFT-15 AC #5 now switches the interface language in the real app and sees the translated copy, and this description points there. The story keeps asserting the target locale only.

---

author: @security
created: 2026-12-14T20:10:47Z

---

Verdict: pass

---

author: @reviewer
created: 2026-12-14T20:12:46Z

---

Verdict: changes needed

1. [blocker] src/components/LocaleSwitcher/LocaleSwitcher.tsx:53-66,103: Arrow handlers always calculate from the checked locale and tabIndex stays tied to it, so repeated arrows never advance beyond the same neighbour and the focused option never becomes the roving tab stop. The Expanded story at LocaleSwitcher.stories.tsx:89-98 checks only the first ArrowDown, leaving keyboard navigation broken after that move.
2. [blocker] src/components/LocaleSwitcher/LocaleSwitcher.stories.tsx:29-139: No story covers the focus-visible state required for LocaleSwitcher by doc-5 and promised by implementation plan item 5. The existing assertions check focus after opening, not a keyboard-entered focus-visible state, so the required Storybook state coverage is incomplete.

---

author: @developer
created: 2026-12-14T20:15:38Z

---

Answers to the reviewer round (comment 4, verdict changes needed):

1. [blocker, roving tabindex stuck] Fixed - the roving tab stop is a derived activeIndex: the checked option holds it while the menu is closed and no key has moved it, keyboard and focus events move it, arrows compute from wherever it stands (repeated ArrowDown walks the whole group and wraps), and closing hands it back. The Expanded story now presses ArrowDown twice and asserts the focus advances twice while the checked state stays put.
2. [blocker, no focus-visible story] Fixed - the FocusVisible story enters by keyboard: userEvent.tab lands on the disclosure, Enter opens it, focus lands on the checked option, and the story walks ArrowDown the full way around the group and back to the checked option. The suite is now 149 tests (36 stories x 4 locales + node).

---

author: @reviewer
created: 2026-12-14T20:17:10Z

---

Verdict: pass

---

author: @ux
created: 2026-12-14T20:18:29Z

---

Verdict: changes needed

1. [blocker] The disclosure renders 44 px tall where the approved design fixes 48: src/components/LocaleSwitcher/LocaleSwitcher.css:23 sets min-height: var(--target), but doc-6 fixes buttons at 48 px (--action) and the language button of docs/design/components.html (LocaleSwitcher section, closed and expanded, light and dark) and of docs/design/challenge.html inherits min-height:var(--action) from its button rule. The only control in the header comes out shorter than approved; open story Closed or Expanded beside the mockup to settle it by looking.

2. [blocker] The menu options round at 8 px where the approved design fixes a pill: src/components/LocaleSwitcher/LocaleSwitcher.css:56 sets border-radius: var(--corner), but doc-6 fixes buttons pill (--pill) and the mockup options inherit border-radius:var(--pill). The difference shows most on the active option, whose --primary edge is a capsule in the mockup and a rounded rectangle here; compare story Expanded with the expanded switchers in the same mockup.

3. [blocker] The URL block loses the breathing room the approved panel gives it: src/components/ShareLinkPanel/ShareLinkPanel.css:18 spaces every child at var(--s2) (8 px), while the approved .url carries margin:var(--s4) 0 var(--s3) (16 px above, 12 px below) in docs/design/components.html ShareLinkPanel and docs/design/challenge.html. The link is what the creator must read, select and copy, and the approved rhythm sets it apart from the sentences around it; compare stories Ready, Copied and CopyFailed with the mockup.

4. [suggestion] Choosing a language unmounts the focused option and focus drops to the body (src/components/LocaleSwitcher/LocaleSwitcher.tsx:50-54), so a keyboard user who switches language restarts tabbing from the page top. Handing focus back to the disclosure on close keeps that user in the header.

5. [suggestion] The menu closes only through the toggle or a selection (src/components/LocaleSwitcher/LocaleSwitcher.tsx:56-61); there is no Escape key and no tap outside. On a phone the open menu pushes the page down, so a reader who opens it by accident must reach back up to the header to close it.

6. [suggestion] The recorded suite result (145: node 5, 35 stories x 4 locales) predates the FocusVisible story added in e399000, so no recorded run covers that story; re-run and record the suite so the acceptance evidence matches the built state.

---

author: @developer
created: 2026-12-14T20:20:20Z

---

Answers to the ux review (comment 7, verdict changes needed):

1. [blocker, disclosure 44px] Fixed - the disclosure is min-height var(--action) like every button (doc-6).
2. [blocker, options 8px radius] Fixed - the options round at var(--pill) as the mockup options do; the active option's primary edge is the approved capsule.
3. [blocker, url spacing] Fixed - the panel drops the uniform 8px gap for the approved rhythm: the url block carries 16px above and 12px below, the sentences their own 8px, the error under the button its 8px.
4. [suggestion, focus lost after switching] Fixed - close() hands focus back to the disclosure, and the Switches story asserts the disclosure holds focus after every selection.
5. [suggestion, no Escape or outside close] Fixed - Escape closes the menu back onto the disclosure, a pointerdown outside closes it too, and the Expanded story asserts both.
6. [suggestion, stale suite record] Fixed - the suite re-run on the final state: 149/149 (node 5, 36 stories x 4 locales), 7.5s, plus lint 0 problems, typecheck, format:check and build all exit 0, as recorded in the notes.

---

author: @reviewer
created: 2026-12-14T20:22:26Z

---

Verdict: pass

---

author: @ux
created: 2026-12-14T20:24:30Z

---

Verdict: pass

All six findings of comment #7 are resolved in ea27468, verified in the source: the disclosure is min-height var(--action) (LocaleSwitcher.css:23) and the menu options round at var(--pill) (LocaleSwitcher.css:56), both as the approved button rule draws them (docs/design/components.html:35, docs/design/challenge.html:34), so the active option edge is the approved capsule; the panel url block carries margin var(--s4) 0 var(--s3) with the sentences and the copy-failed message at 8 px (ShareLinkPanel.css:24,34,39-41), the approved rhythm of components.html:63 and challenge.html:48; close() hands focus back to the disclosure (LocaleSwitcher.tsx:74), asserted by the Switches story after every selection (LocaleSwitcher.stories.tsx:156-160); Escape closes onto the disclosure and an outside pointerdown closes the menu (LocaleSwitcher.tsx:55-67,93-97), both asserted by the Expanded story with its dedicated outside target (stories 112-123).

1. [suggestion] The implementation notes still end with the stale run record npm test (145: node 5, 35 stories x 4 locales), written before e399000, while comment #8 records the final-state 149/149 and calls it recorded in the notes. The notes the Product Owner reads as acceptance evidence therefore cover neither the FocusVisible story nor ea27468; carry the 149/149 record into the notes or the final summary so one number documents the run that covers the built state.

Rendered appearance can only be settled by looking: open stories Closed, Expanded, Switches and FocusVisible beside the LocaleSwitcher section of docs/design/components.html (closed and the four expanded switchers, light and dark), and stories Ready, Copied and CopyFailed beside its ShareLinkPanel section and the just-created panel of docs/design/challenge.html.

---

author: @developer
created: 2026-12-14T20:24:41Z

---

Answers to the ux confirming round (comment 9, verdict pass, one suggestion):

1. [suggestion, stale suite record in the notes] Fixed - this comment and the appended note supersede the earlier 145/35 line in the implementation notes, which described the state before the FocusVisible story and the fidelity round. The final-state record: npm test 149/149 (node 5, 36 stories x 4 locales), 7.5s; format:check, lint (0 problems), typecheck, node --test scripts/ (30) and next build all exit 0 in the dev container.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: LocaleSwitcher and ShareLinkPanel exist as presentational components with colocated stories, composing TASK-13's button and check and TASK-14's error atom. The switcher is the doc-6 language disclosure - 48 px, ui edge, CSS chevron - opening a pill-option radiogroup of the four languages in their own names, the active option in the selected fill with the check; a roving tab stop carries the arrows, Home and End, Escape and an outside tap close the menu, and a selection navigates through the next-intl router and hands focus back to the disclosure. The panel is the success-bordered aside: the link arrives as a prop in the wrapping select-all block on the approved 16/12 rhythm, the share-family Copy link becomes Copied with its check, and the aria-live polite region announces copied and copy-failed. Wording landed in all four catalogues, informal register, language names in their own language everywhere.

Evidence: AC1 files and stories render - npm test 149/149 (36 stories x 4 locales, 5 node). AC2 the switcher story switches between en, de, fr and it - the Switches story asserts the mock router receives each of /en /de /fr /it in every locale project; the translated copy renders from the catalogues; the real switch is DRAFT-15's end-to-end test. AC3 the panel story shows the mockup's own long token URL, overflow-walked at all five doc-4 widths with no horizontal scroll at 360 in German and French, and labels the copy action from the catalogue. AC4 every story's labels come from messages/*.json - ux verdict pass. AC5 no fetching, the link arrives as a prop - security verdict pass (comment 3). AC6 doc-5 linked from Documentation, with doc-3, doc-4, doc-6, decision-1 and decision-4. Checks in the dev container, all exit 0: format:check, lint (0 problems), typecheck, node --test scripts/ (30), npm test (149), next build. Not run: none; security reviewed because the panel renders the share link. Reviews: reviewer pass (comment 9), ux pass (comment 10), security pass (comment 3).

How to try it: on your Mac run npm run storybook, open LocaleSwitcher and ShareLinkPanel; the ux round names the comparisons: Closed, Expanded, Switches and FocusVisible against the LocaleSwitcher section of docs/design/components.html, and Ready, Copied and CopyFailed against its ShareLinkPanel section and the just-created panel of docs/design/challenge.html, with the locale and theme toolbars and the five viewport presets. Pull request: https://github.com/feerglas/cooking-challenge/pull/4 - stacked on TASK-14's PR #3, retargeted to main when that merges; its Vercel preview builds this branch.
<!-- SECTION:FINAL_SUMMARY:END -->
