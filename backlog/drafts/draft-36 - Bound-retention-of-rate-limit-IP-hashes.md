---
id: DRAFT-36
title: Bound retention of rate-limit IP hashes
status: Draft
assignee: []
created_date: '2026-12-17T08:36:48Z'
updated_date: '2026-12-17T08:38:44Z'
labels:
  - outline
  - backend
  - security
dependencies: []
documentation:
  - decision-6
  - DRAFT-32
  - DRAFT-35
  - doc-7
type: enhancement
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Split from DRAFT-32. A permitted creation currently deletes old windows, so no further visits can mean indefinite retention. Keep write-time cleanup and add an independent scheduled backstop. Measure age from the UTC window start; aim to purge after 2h and propose 48h as the outside limit, not a current guarantee. Account for actual plan timing, missed runs and outages. No new paid service without approval.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Synthetic tests prove expiry with no new creations, boundary behaviour, preservation of active limits and safe repeated cleanup.
- [ ] #2 A scheduled run in a controlled environment, stale-row monitoring, missed-run alert and documented recovery demonstrate the proposed bound or identify the remaining blocker; never record IPs or hashes in the evidence.
- [ ] #3 Document target versus measured retention, scheduler owner and escalation. DRAFT-30 verifies the production schedule before a hard limit can be published; residual backups are separate.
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

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T08:38:44Z

---

doc-7 20261215-01/F3 — Rate-limit cleanup split from DRAFT-32. Production retention evidence belongs to DRAFT-30; no release authorized.

---
<!-- COMMENTS:END -->
