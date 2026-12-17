---
id: DRAFT-32
title: Allow exceptional operator-only challenge removal
status: Draft
assignee: []
created_date: '2026-12-17T07:41:11Z'
updated_date: '2026-12-17T08:46:26Z'
labels:
  - outline
  - security
  - backend
dependencies: []
documentation:
  - decision-6
  - decision-5
  - decision-1
  - doc-3
  - DRAFT-10
  - DRAFT-29
  - DRAFT-37
  - doc-7
  - DRAFT-36
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Product Owner explicitly approved the decision-1 amendment on 17 December 2026 (TASK-34). A sent challenge cannot be edited or revoked by creators, recipients or any public route. Links do not expire routinely. The sole exceptional write after creation is an authorized operator deleting the entire challenge for a verified privacy, abuse, safety or retention need. A removed link no longer retrieves content. Approval covers the architecture only; this draft is not promoted or implemented.

Prefer a small authenticated operator command over a public admin interface. DRAFT-36 owns rate-limit cleanup. DRAFT-37 owns privacy requests, FADP 19(3)–(5)/20 indirect notice and exception decisions, retention reviews and residual copies. This operation must support prompt removal under that procedure without waiting for the sharing UI. Do not read or delete existing submissions during development.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 With synthetic records, only an authenticated and authorized operator can confirm an exceptional deletion. Cancellation, missing targets and failures cannot remove unrelated data. No public edit, delete or revocation path exists.
- [ ] #2 The challenge and dependent courses and ingredients are removed atomically. Tests prove rollback on failure, no change to the catalogue or other challenges, and a lookup returns no content after deletion. DRAFT-10 tests the HTTP view separately.
- [ ] #3 Record only necessary case metadata with a retention rule; never record raw links, tokens or content in the audit entry. Hand off residual-copy and restore handling to DRAFT-37.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [ ] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Security review comment #25 (revision/security/2,4,5) incorporated 17 Dec 2026: scheduler evidence/monitoring and snapshot/indefinite-until-expiry handling added to scope/ACs.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T07:41:17Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): ordinary immutability/non-expiring links retained, exceptional operator removal + privacy request procedure + bounded rate-limit cleanup. Required before F3 clears/public launch.

---

author: @developer
created: 2026-12-17T08:40:29Z

---

The proposed exception above would qualify the no-revocation rule and replace the absolute no-delete statement under What this means in practice in decision-1. Explicit PO acceptance of this change is required before implementation. No approved scope was silently changed.

---

author: @developer
created: 2026-12-17T08:46:26Z

---

PO approval of the decision-1 exception was given directly in chat on 17 December 2026 and recorded on TASK-34. This satisfies the architectural prerequisite in the earlier comment only.

---
<!-- COMMENTS:END -->
