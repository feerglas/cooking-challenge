---
id: DRAFT-13
title: Build the language switcher and share panel in Storybook
status: Draft
assignee: []
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-14T12:50:04Z'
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
