---
id: DRAFT-27
title: >-
  PO decision 20261216-01/F5a - Accept full-database CI seed credentials or
  require a least-privilege Neon role?
status: Draft
assignee: []
created_date: '2026-12-16T11:16:06Z'
updated_date: '2026-12-16T11:16:19Z'
labels:
  - po-decision
dependencies: []
documentation:
  - doc-7
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
doc-7 20261216-01/F5a

The security suggestion on TASK-27 to limit CI seed credentials to a least-privilege Neon role was answered "Not fixed" without an explicit Product Owner decline, deferral or scope decision. TASK-27 is Done and merged; its CI seed job uses the full application DATABASE_URL. Recommended: provision a dedicated least-privilege Neon role for CI seeding (or explicitly track that provisioning); if you instead accept the current credential scope, record the decision and scope. Affected: TASK-27. Gate: before closing the TASK-27 review record and before the next release check relying on CI seeding. Manual action: if adding a role, provide the role credentials as the seed secret without posting values in chat or tickets.

Reply on this card or in chat with the full key 20261216-01/F5a: Approve; Decline + reason; or Defer + reason and revisit date or trigger. Do not promote this decision card to a task.
<!-- SECTION:DESCRIPTION:END -->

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
created: 2026-12-16T11:16:19Z

---

doc-7 20261216-01/F5a — Pending PO decision on the least-privilege Neon role suggestion for CI seed credentials; see this card for the question and recommendation.

---
<!-- COMMENTS:END -->
