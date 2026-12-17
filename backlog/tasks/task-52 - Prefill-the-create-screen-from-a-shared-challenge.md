---
id: TASK-52
title: Prefill the create screen from a shared challenge
status: Done
assignee: []
created_date: '2026-12-14T13:04:43Z'
updated_date: '2026-12-17T17:07:55Z'
labels:
  - frontend
dependencies:
  - TASK-25
  - TASK-42
documentation:
  - doc-3
  - doc-5
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Whoever opens a shared link today lands on the frozen, read-only challenge view and can only read it (doc-3, doc-5): to build anything like it, they must retype every course and ingredient by hand. This ticket gives that view a second action, a Create-your-own button, which switches to the create screen with the courses and ingredients of the opened challenge already filled in, so a recipient can adapt the challenge and create one of their own instead of starting from an empty form.

Decided by the Product Owner on 14 December 2026: the shared link keeps opening the read-only view exactly as doc-3 decides, and the prefill happens through a button on that view, not through a new or changed link. The frozen challenge itself never changes, and whatever the recipient then creates follows the existing creation flow: it freezes as a new challenge with its own link.

Order: after the creator flow (TASK-25) and the share link and read-only challenge view (TASK-42), which must exist first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Opening the shared link still shows the frozen, read-only view decided in doc-3, unchanged by this feature
- [x] #2 A button on the read-only view switches to the create screen with the courses and ingredients of the opened challenge prefilled, and the recipient can edit them and create a new challenge with its own share link
- [x] #3 The recipient view shows Start from this challenge under the courses, in all four languages. The just-created view does not. The not-found screen keeps its empty Create your own challenge link.
- [x] #4 The link is /{locale}?from={token}. The create form is filled with course names, order, catalogue and custom ingredients, and each course illustration. The recipient can edit them and create a new challenge with its own link. The opened challenge stays unchanged.
- [x] #5 A language switch keeps the from query and any edits in memory. A reload restores the saved challenge and drops unsaved edits. The flow uses no cookie and no browser storage.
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

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5b — Prefill waits for creator and the promoted share view. Recheck the share task ID.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5e — Later work, not a prerequisite for starting the creator. The draft remains open.

---

author: @developer
created: 2026-12-17T07:42:55Z

---

TASK-34 revision (PO 17 Dec 2026): URL-only language change DRAFT-31 means the shared link opens in English by default unless the URL carries a locale, and the prefill flow must preserve the active localized URL/context without cookies or browser storage. Recheck this outline when DRAFT-31/DRAFT-10 are built; not implemented in TASK-34.

---

created: 2026-12-17T16:49:12Z

---

PO 17 Dec 2026: copy names, order, catalogue and custom ingredients, and the stored illustration. Recipient view only, under the courses, labelled Start from this challenge. Carry the source as /{locale}?from={token}.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The recipient view shows Start from this challenge under the courses in English, German, French and Italian. The link is /{locale}?from={token}. The create form fills course names, order, catalogue and custom ingredients, and each stored illustration. The just-created view stays copy-link only, and the not-found screen keeps its empty Create your own challenge link. A language switch keeps the query and unsaved edits in memory. A reload restores the saved challenge. Creating from the prefill writes a new token and leaves the original challenge unchanged. The route browser test and the Playwright spec cover this. npm run test:browser, lint, typecheck, 107 node tests and 79 script tests passed.
<!-- SECTION:FINAL_SUMMARY:END -->
