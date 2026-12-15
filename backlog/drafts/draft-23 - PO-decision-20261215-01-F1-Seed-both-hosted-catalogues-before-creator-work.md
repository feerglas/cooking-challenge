---
id: DRAFT-23
title: PO decision 20261215-01/F1 - Seed both hosted catalogues before creator work?
status: Draft
assignee: []
created_date: '2026-12-15T14:56:02Z'
updated_date: '2026-12-15T14:58:05Z'
labels:
  - po-decision
dependencies: []
documentation:
  - doc-7
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
doc-7 20261215-01/F1

Approve the order TASK-26 (CI, complete) → TASK-27 (hosted seeding) → TASK-25 (creator)? Replace the stale DRAFT-11 dependency. Recommended: yes, to avoid an empty picker.

Separate PO action: set PREVIEW_DATABASE_URL and PROD_DATABASE_URL in GitHub Actions before the workflow runs. Confirm setup separately; never paste values here. Both catalogues still need verification.

Reply in a comment or tell Build: Approve; Decline + reason; or Defer + reason and revisit date or trigger. Include the key in chat. Do not promote this decision card to a task.
<!-- SECTION:DESCRIPTION:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Independent reviews resolved, then tech-lead delivery review including doc-7 (small: reviewer and developer completeness check); verify applicable holds before merge
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-15T14:56:02Z

---

doc-7 20261215-01/F1 — Decision requested; no approval recorded.

---

created: 2026-12-15T14:58:04Z

---

Approved by the PO

---
<!-- COMMENTS:END -->
