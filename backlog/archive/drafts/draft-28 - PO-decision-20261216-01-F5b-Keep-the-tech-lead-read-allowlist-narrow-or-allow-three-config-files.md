---
id: DRAFT-28
title: >-
  PO decision 20261216-01/F5b - Keep the tech-lead read allowlist narrow or
  allow three config files?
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
doc-7 20261216-01/F5b

The tech-lead suggestion on TASK-29 to add explicit read allows for .nvmrc, .npmrc and .vercel/repo.json was answered "Not fixed" without an explicit Product Owner exception. The narrow allowlist makes future fresh-install/toolchain audits rely on developer-supplied evidence. Recommended: allow the tech-lead to read the three non-secret project files directly so audits can verify them. Alternative: keep the narrow allowlist and have the developer supply those files or evidence on request. Affected: TASK-29 and future delivery audits. Gate: before the next fresh-install/toolchain audit claim.

Reply on this card or in chat with the full key 20261216-01/F5b: Approve; Decline + reason; or Defer + reason and revisit date or trigger. Do not promote this decision card to a task.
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

doc-7 20261216-01/F5b — Pending PO decision on allowing tech-lead read access to .nvmrc, .npmrc and .vercel/repo.json; see this card for the question and recommendation.

---
<!-- COMMENTS:END -->
