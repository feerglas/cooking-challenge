---
id: TASK-28
title: Add the origin check and rate limiter to challenge creation
status: To Do
assignee: []
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-15T15:14:42Z'
labels:
  - security
dependencies:
  - TASK-19
documentation:
  - doc-3
  - decision-1
type: feature
ordinal: 2500
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Anonymous creation with no accounts makes the write path the thing to protect: every creation can be scripted, and a share link is the only secret. decision-1 fixes the shape of both controls.

This ticket adds the origin check and the Postgres-backed rate limiter to the creation path TASK-25 already built. The rate-limit table already exists from the completed schema TASK-19.

Out of scope: the share token and the read-only view, accounts, and blocking reads.

Prerequisite and paired release: this ticket builds on the TASK-25 creator flow on its branch, not on TASK-25 being Done, so no circular Done dependency is created. Creation stays disabled on every deployment from the first branch push, including a creator-only Preview, until both the origin check and the rate limiter are present. Target this controls PR at the TASK-25 creator branch; accept and integrate the controls there first, then verify the combined Preview and production-bound revision before merging the accepted creator PR to main. TASK-25 and TASK-28 land together, and the deployed commit contains both.

Order: after the creator flow (TASK-25) and schema (TASK-19), landing in the same change as TASK-25 so no deployment is ever unthrottled.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A write with a foreign or missing Origin is refused before any row is written
- [ ] #2 More than 10 creations in one hour from one client are refused, the 11th writes no row, and the limit is read from one exported constant
- [ ] #3 The table stores no readable IP address, only sha256(salt || ip), and a test proves it
- [ ] #4 A creation deletes rate-limit rows whose window ended more than one hour earlier, and a test asserts the purge
- [ ] #5 A refused request shows a translated message in the active locale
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
created: 2026-12-13T10:00:17Z

---

Verdict: pass

1. [suggestion] AC #4 "never grow without bound" cannot be judged pass or fail. decision-1 fixes the observable behaviour: each insert of a new window deletes rows older than the window. State that instead.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #4 now says a creation deletes rate-limit rows whose window ended more than an hour earlier, and a test asserts the purge.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F2 — Paired release and prerequisite proposal awaits PO consent before work.

---

author: @developer
created: 2026-12-15T15:14:05Z

---

doc-7 20261215-01/F2 — PO approved documenting the TASK-25 creator prerequisite, linking schema TASK-19 and the paired release plan; creation stays disabled from the first branch push including creator-only Preview until both controls are present. No Done dependency on TASK-25.

---
<!-- COMMENTS:END -->
