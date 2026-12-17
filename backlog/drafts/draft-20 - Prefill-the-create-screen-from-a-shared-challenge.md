---
id: DRAFT-20
title: Prefill the create screen from a shared challenge
status: Draft
assignee: []
created_date: '2026-12-14T13:04:43Z'
updated_date: '2026-12-17T07:42:55Z'
labels:
  - outline
  - frontend
dependencies:
  - TASK-25
  - DRAFT-10
documentation:
  - doc-3
  - doc-5
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Whoever opens a shared link today lands on the frozen, read-only challenge view and can only read it (doc-3, doc-5): to build anything like it, they must retype every course and ingredient by hand. This ticket gives that view a second action, a Create-your-own button, which switches to the create screen with the courses and ingredients of the opened challenge already filled in, so a recipient can adapt the challenge and create one of their own instead of starting from an empty form.

Decided by the Product Owner on 14 December 2026: the shared link keeps opening the read-only view exactly as doc-3 decides, and the prefill happens through a button on that view, not through a new or changed link. The frozen challenge itself never changes, and whatever the recipient then creates follows the existing creation flow: it freezes as a new challenge with its own link.

Order: after the creator flow (TASK-25) and the share link and read-only challenge view (DRAFT-10), which must exist first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Opening the shared link still shows the frozen, read-only view decided in doc-3, unchanged by this feature
- [ ] #2 A button on the read-only view switches to the create screen with the courses and ingredients of the opened challenge prefilled, and the recipient can edit them and create a new challenge with its own share link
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
<!-- COMMENTS:END -->
