---
id: TASK-15
title: Build the language switcher and share panel in Storybook
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-14T20:10:09Z'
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
The design proposal names the components, and decision-1 fixes the first set. This is the third component ticket: the language switcher every page shows, and the share panel the creator sees once a challenge exists.

Both are presentational. The switcher changes the locale through next-intl and the mocked router the Storybook setup provides; the story asserts the target locale, and the real switch is verified by the end-to-end test in DRAFT-15. The panel receives the finished link as a prop and never builds it.

Out of scope: the pages, data fetching, and the components in the other two component tickets.

Order: after the design proposal and Storybook. The share view needs ShareLinkPanel.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 LocaleSwitcher and ShareLinkPanel exist in src/components with a colocated .stories.tsx
- [ ] #2 The LocaleSwitcher story switches between en, de, fr and it and renders the translated copy
- [ ] #3 The ShareLinkPanel story shows a long token URL without horizontal overflow at 360 px and labels the copy action
- [ ] #4 Every story imports its labels from messages/*.json
- [ ] #5 Neither component fetches data; the link arrives as a prop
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
<!-- COMMENTS:END -->
